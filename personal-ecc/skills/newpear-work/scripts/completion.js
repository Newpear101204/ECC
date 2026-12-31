'use strict';

const fs = require('node:fs');

const heading = '## ECC evidence';
const columns = ['ID', 'Check', 'Expected', 'Authority', 'Status', 'Revision', 'Source', 'Observed'];
const sources = ['test', 'inspection', 'user', 'review', 'demo'];
const validId = id => /^[A-Za-z0-9][A-Za-z0-9_.-]*$/.test(id);
const missing = value => !value || /^(?:[-?.…]+|tbd|todo|unknown|pending|none|null|n\/a|<.*>)$/i.test(value);

function cells(line) {
  return line?.startsWith('|') && line.endsWith('|')
    ? line.slice(1, -1).split('|').map(cell => cell.trim()) : [];
}

function visibleLines(markdown) {
  let fence;
  return markdown.split(/\r?\n/).map(line => {
    const marker = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
    if (fence) {
      if (marker && marker[1].startsWith(fence) && !marker[2].trim()) fence = undefined;
      return '';
    }
    if (marker) fence = marker[1];
    return fence || /^(?: {4}|\t)/.test(line) ? '' : line.trim();
  });
}

function readTable(markdown) {
  const lines = visibleLines(markdown);
  const start = lines.indexOf(heading);
  if (start < 0 || start !== lines.lastIndexOf(heading)) return null;
  const header = cells(lines[start + 1]);
  const divider = cells(lines[start + 2]);
  if (header.length !== columns.length || divider.length !== columns.length ||
      columns.some((name, i) => header[i] !== name || !/^:?-{3,}:?$/.test(divider[i]))) return null;
  const rest = lines.slice(start + 3);
  const end = rest.findIndex(line => /^#{1,2} /.test(line));
  const section = rest.slice(0, end < 0 ? rest.length : end);
  const stop = section.findIndex(line => !line.startsWith('|'));
  if (stop >= 0 && section.slice(stop).some(line => line.includes('|'))) return null;
  return section.slice(0, stop < 0 ? section.length : stop).map(cells);
}

function issuesForRow(row, revision, bound) {
  const [id, , , , status, checked, source] = row;
  if (row.length !== columns.length || !validId(id)) return ['Malformed evidence row'];
  const runtime = ['test', 'user', 'demo'].includes(source);
  const observation = row[7].split('[execution=');
  const suffix = runtime ? ' [execution=executed]' : ' [static]';
  const detail = row[7].slice(0, -suffix.length).trim();
  const valid = bound
    ? observation.length === 1 && !row[7].includes('[static]')
    : row[7].endsWith(suffix) && !missing(detail) && !/\[(?:proof=|execution=|static\])/.test(detail);
  return [
    ...(valid ? [] : [id + ' missing observation or conflicting execution evidence']),
    ...columns.filter((_, i) => missing(row[i])).map(name => id + ' missing ' + name),
    ...(status === 'passed' ? [] : [id + ' has no recorded pass']),
    ...(revision === checked ? [] : [id + ' revision mismatch']),
    ...(sources.includes(source) ? [] : [id + ' unknown source'])
  ];
}

/** Compare recorded structure with independently supplied scope and artifact identity. */
function check(markdown, revision, ids) {
  return checkTable(markdown, revision, ids, false);
}

function checkTable(markdown, revision, ids, bound) {
  if (missing(revision) || !ids.length || ids.some(id => !validId(id)) ||
      new Set(ids).size !== ids.length) return ['Supply current revision and unique expected IDs'];
  const rows = readTable(markdown);
  if (!rows) return ['Expected one ECC evidence section with the documented header'];
  const expected = new Set(ids);
  const found = new Set();
  const gaps = [];
  for (const row of rows) {
    const [id] = row;
    if (!expected.has(id)) gaps.push('Unexpected criterion');
    if (found.has(id)) gaps.push('Duplicate criterion');
    found.add(id);
    gaps.push(...issuesForRow(row, revision, bound));
  }
  try {
    // The history parser also detects detached events and malformed headings.
    gaps.push(...require('./recovery').gaps(markdown, rows, revision));
  } catch {
    gaps.push('Invalid recovery history. Reconcile before handoff.');
  }
  return [...gaps, ...ids.filter(id => !found.has(id)).map(id => 'Missing ' + id)];
}

function parseProof(parts) {
  const raw = parts.length === 2 && parts[1].endsWith(']') ? parts[1].slice(0,-1) : '';
  // Proof keys are plain ASCII. Reject ambiguous overrides before JSON.parse.
  const keys = [...raw.matchAll(/"([^"]*)"\s*:/g)].map(match => match[1]);
  if (keys.some(key => key.includes('\\')) || new Set(keys).size !== keys.length)
    throw Error('Ambiguous proof');
  return JSON.parse(raw);
}

function checkInputs(markdown, revision, item, integration) {
  const { inputs } = require('../../../integrations/work');
  const { proofGap, integrationGap } = require('../../../integrations/boundaries');
  const baseline = inputs(item);
  if (item.repos.length !== 1) return ['Use per-repo and integrated delivery evidence'];
  const expected = baseline.checks[item.repos[0]];
  const gaps = checkTable(markdown, revision, Object.keys(expected), true);
  if (item.uncertain !== undefined && (!Array.isArray(item.uncertain) || item.uncertain.length))
    gaps.push('Uncertain effects');
  const issue = integrationGap(item,[{repo:item.repos[0],revision}],baseline,integration);
  if (issue) gaps.push(issue);
  for (const [id,,expectedCell,,,,source,observed] of readTable(markdown) || []) {
    const suffix = ' [input=' + expected[id] + ']';
    const observation = observed?.slice(0, -suffix.length) || '';
    const parts = observation.split(' [proof=');
    if (!observed?.endsWith(suffix) || missing(parts[0].trim()))
      gaps.push('Missing or stale observation for ' + id);
    if (id === 'Review') {
      if (source !== 'review') gaps.push('Review requires review evidence');
      continue;
    }
    const criterion = item.criteria.find(c => c.id === id);
    if (expectedCell !== criterion?.expected)
      gaps.push(id + ' Expected differs from approved criterion');
    const path = criterion?.path;
    try {
      const proof = parseProof(parts);
      const reason = proofGap(path,proof,source);
      if (reason) gaps.push(id + ': ' + reason);
    } catch { gaps.push('Malformed proof for ' + id); }
  }
  return gaps;
}

module.exports = { check, checkInputs, visibleLines, validId, missing };

if (require.main === module) {
  const [file, revision, ...ids] = process.argv.slice(2);
  try {
    if (!file?.endsWith('.md') || !fs.statSync(file).isFile()) throw new Error();
    const text = fs.readFileSync(file, 'utf8');
    const bound = ids.length === 1 && ids[0] === '--inputs';
    const data = bound && JSON.parse(fs.readFileSync(0, 'utf8'));
    const gaps = bound ? checkInputs(text, revision, data.item, data.integration)
      : check(text, revision, ids);
    process.stdout.write((gaps.length ? gaps.join('\n') :
      'Structure only. Verify source, scope and actual outcomes separately.') + '\n');
    process.exitCode = gaps.length ? 1 : 0;
  } catch {
    process.stderr.write('Cannot check input. Usage: node completion.js task.md revision ID [ID ...]\n');
    process.exitCode = 2;
  }
}

