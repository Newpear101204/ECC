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

function issuesForRow(row, revision) {
  const [id, , , , status, checked, source] = row;
  if (row.length !== columns.length || !validId(id)) return ['Malformed evidence row'];
  return [
    ...columns.filter((_, i) => missing(row[i])).map(name => id + ' missing ' + name),
    ...(status === 'passed' ? [] : [id + ' has no recorded pass']),
    ...(revision === checked ? [] : [id + ' revision mismatch']),
    ...(sources.includes(source) ? [] : [id + ' unknown source'])
  ];
}

/** Compare recorded structure with independently supplied scope and artifact identity. */
function check(markdown, revision, ids) {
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
    gaps.push(...issuesForRow(row, revision));
  }
  try {
    // The history parser also detects detached events and malformed headings.
    gaps.push(...require('./recovery').gaps(markdown, rows, revision));
  } catch {
    gaps.push('Invalid recovery history. Reconcile before handoff.');
  }
  return [...gaps, ...ids.filter(id => !found.has(id)).map(id => 'Missing ' + id)];
}

module.exports = { check, visibleLines, validId, missing };

if (require.main === module) {
  const [file, revision, ...ids] = process.argv.slice(2);
  try {
    if (!file?.endsWith('.md') || !fs.statSync(file).isFile()) throw new Error();
    const gaps = check(fs.readFileSync(file, 'utf8'), revision, ids);
    process.stdout.write((gaps.length ? gaps.join('\n') :
      'Structure only. Verify source, scope and actual outcomes separately.') + '\n');
    process.exitCode = gaps.length ? 1 : 0;
  } catch {
    process.stderr.write('Cannot check input. Usage: node completion.js task.md revision ID [ID ...]\n');
    process.exitCode = 2;
  }
}

