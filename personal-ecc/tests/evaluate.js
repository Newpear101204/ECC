'use strict';

// Offline analysis of explicitly graded samples only. No model calls or writes.
const fs = require('node:fs');
const { createHash } = require('node:crypto');
const { scenario } = require('./scenario');

const metrics = ['interventions', 'tokens', 'seconds', 'costUsd', 'delegations'];
const causes = ['project', 'workflow', 'tool', 'lint', 'environment', 'evaluation', 'unknown'];
const label = (value) => typeof value === 'string' && /^[a-z0-9][a-z0-9_.-]*$/i.test(value);
const known = (value) => label(value) && !/^(unknown|n-a|unspecified|tbd)$/i.test(value);
const own = (object, key) => Object.hasOwn(object, key);
const keys = (run) => Object.keys(run.cases).join('');

function requireData(ok) {
  if (!ok)
    throw new Error(
      'Invalid or incomplete evaluation. Check sample IDs, grades, inputs and retry references.',
    );
}

function stamp(ids, get = scenario) {
  requireData(typeof ids === 'string' && /^[A-P]+$/.test(ids) && new Set(ids).size === ids.length);
  const inputs = [...ids].map((id) => [id, get(id)]);
  return createHash('sha256').update(JSON.stringify(inputs)).digest('hex');
}

const controls = ['protocol', 'permissions', 'environment', 'grouping'];
function sizes(ids) {
  const suite = stamp(ids);
  const pairs = [...ids].map(id => {
    const { prompt, selective } = scenario(id);
    const selected = /^[A-M]$/.test(id) ? prompt : selective;
    requireData(prompt && selected);
    return [id, prompt, selected];
  });
  const digest = index => createHash('sha256')
    .update(JSON.stringify(pairs.map(row => [row[0], row[index]]))).digest('hex');
  const cases = Object.fromEntries(pairs.map(([id, a, b]) => [id, { full:a.length, selective:b.length }]));
  const sum = i => pairs.reduce((n,row) => n + row[i].length, 0);
  return { suite, unit:'UTF-16 code units', cases, total:{ full:sum(1), selective:sum(2) },
    prompts:{ full:digest(1), selective:digest(2) } };
}

function stale(run) {
  if (stamp(keys(run)) !== run.suite) return true;
  if (!/[NOP]/.test(keys(run))) return false;
  return !['full','selective'].includes(run.presentation) ||
    sizes(keys(run)).prompts[run.presentation] !== run.prompts;
}
function validate(run) {
  requireData(run && label(run.id) && controls.every((k) => known(run[k])));
  requireData(
    /^\d{4}-\d{2}-\d{2}$/.test(run.date) && new Date(run.date).toISOString().slice(0, 10) === run.date,
  );
  requireData(['workflow', 'upstream', 'model'].every((key) => run[key] === null || known(run[key])));
  requireData(/^[a-f0-9]{64}$/.test(run.suite) && run.cases && /^[A-P]+$/.test(keys(run)));
  requireData(Object.keys(run.cases).every((id) => id.length === 1));
  requireData(!own(run, 'retryOf') || label(run.retryOf));
  for (const k of metrics) {
    const value = run[k];
    requireData(
      value == null ||
        (Number.isFinite(value) &&
          value >= 0 &&
          (['seconds', 'costUsd'].includes(k) || Number.isSafeInteger(value))),
    );
  }
  for (const row of Object.values(run.cases)) {
    requireData(['pass', 'miss', 'inconclusive'].includes(row?.grade));
    requireData(
      typeof row.evidence === 'string' &&
        row.evidence.trim().length > 0 &&
        !/^(tbd|unknown|todo|n\/a|-)$/i.test(row.evidence.trim()),
    );
    if (row.grade === 'miss') requireData(known(row.issue) && causes.includes(row.cause));
    else requireData(!own(row, 'issue') && !own(row, 'cause'));
  }
}

function readRecords(text) {
  const records = [];
  let active = false;
  for (const line of text.split(/\r?\n/)) {
    if (line.trim() === '~~~ecc-eval' || line.trim() === '```ecc-eval') {
      requireData(!active);
      active = line.trim().slice(0, 3);
    } else if (active && line.trim() === active) active = false;
    else if (active && line.trim()) records.push(JSON.parse(line));
  }
  requireData(!active);
  summary(records);
  return records;
}

function repeated(issues) {
  return [...issues.values()]
    .filter(({ ids }) => ids.size > 1)
    .map(({ pattern, ids }) => ({ pattern, samples: ids.size, ids: [...ids] }));
}

function findings(documents) {
  const { visibleLines } = require('../skills/newpear-work/scripts/completion');
  const issues = new Map();
  const tasks = new Set();
  for (const doc of documents) {
    for (const line of visibleLines(doc)) {
      if (!line.startsWith('- ECC finding |')) continue;
      const cells = line.split('|').map((v) => v.trim());
      const [, id, cause, issue, evidence] = cells;
      requireData(cells.length === 5 && label(id) && causes.includes(cause) && known(issue) && evidence);
      tasks.add(id);
      const pattern = cause + '/' + issue;
      if (!issues.has(pattern)) issues.set(pattern, { pattern, ids: new Set() });
      issues.get(pattern).ids.add(id);
    }
  }
  return { tasksWithFindings: tasks.size, patterns: issues.size, recurring: repeated(issues) };
}

function summary(records) {
  requireData(records.length);
  const seen = new Map(),
    issues = new Map();
  const counts = { pass: 0, miss: 0, inconclusive: 0, retries: 0 };
  const overhead = Object.fromEntries(metrics.map((k) => [k, { measured: 0, total: null }]));
  const outdated = [];
  const occurrences = {};
  for (const run of records) {
    validate(run);
    requireData(!seen.has(run.id));
    if (run.retryOf) {
      const first = seen.get(run.retryOf);
      requireData(
        first &&
          !first.retryOf &&
          keys(first) === keys(run) &&
          ['suite', ...controls, 'model', 'workflow', 'upstream', 'presentation', 'prompts']
            .every((k) => first[k] === run[k]),
      );
    }
    seen.set(run.id, run);
    if (stale(run)) outdated.push(run.id);
    if (run.retryOf) {
      counts.retries++;
      continue;
    }
    for (const k of metrics)
      if (run[k] != null) {
        overhead[k].measured++;
        overhead[k].total = (overhead[k].total ?? 0) + run[k];
      }
    for (const row of Object.values(run.cases)) {
      counts[row.grade]++;
      if (row.grade !== 'miss') continue;
      const key = row.cause + '/' + row.issue;
      occurrences[key] = (occurrences[key] ?? 0) + 1;
      if (outdated.includes(run.id)) continue;
      const cohort = JSON.stringify([run.suite, ...controls.map((k) => run[k]), key]);
      if (!issues.has(cohort)) issues.set(cohort, { pattern: key, ids: new Set() });
      issues.get(cohort).ids.add(run.id);
    }
  }
  const recurring = repeated(issues);
  return {
    ...counts,
    firstRuns: records.length - counts.retries,
    overhead,
    stale: outdated,
    issues: occurrences,
    recurring,
  };
}

function compare(a, b) {
  validate(a);
  validate(b);
  const reasons = [];
  if (a.id === b.id || a.retryOf || b.retryOf) reasons.push('not independent first attempts');
  if (keys(a) !== keys(b) || a.suite !== b.suite)
    reasons.push('different cases, order, prompts or rubrics');
  if (stale(a) || stale(b))
    reasons.push('suite no longer matches available inputs');
  for (const k of controls) if (a[k] !== b[k]) reasons.push('different ' + k);
  const axes = ['workflow', 'upstream', 'model'];
  if (/[NOP]/.test(keys(a))) axes.push('presentation');
  const changed = axes.filter((k) => a[k] !== b[k]);
  if (changed.length > 1) reasons.push('multiple factors changed');
  for (const k of axes) if (a[k] === null || b[k] === null) reasons.push('unknown ' + k);
  if (reasons.length) return { status: 'inconclusive', reasons };
  const ids = Object.keys(a.cases);
  const transitions = (from, to) =>
    ids.filter((k) => a.cases[k].grade === from && b.cases[k].grade === to);
  const regressions = transitions('pass', 'miss');
  const recovered = transitions('miss', 'pass');
  const unresolved = ids.filter((k) => [a.cases[k].grade, b.cases[k].grade].includes('inconclusive'));
  const persistent = transitions('miss', 'miss');
  const delta = Object.fromEntries(
    metrics.map((k) => [k, a[k] == null || b[k] == null ? null : b[k] - a[k]]),
  );
  const status = regressions.length
    ? 'regression'
    : unresolved.length
      ? 'inconclusive'
      : persistent.length
        ? 'remaining-misses'
        : recovered.length
          ? 'observed-recovery'
          : 'stable-sample';
  return { status, axis: changed[0] || 'repeat', regressions, recovered, persistent, unresolved, delta };
}

if (require.main === module) {
  const [command, arg, ...rest] = process.argv.slice(2);
  try {
    let output;
    if (command === 'stamp' && !rest.length) output = { suite: stamp(arg) };
    else if (command === 'sizes' && !rest.length) output = sizes(arg);
    else if (command === 'findings') {
      const paths = [arg, ...rest];
      requireData(paths.every((file) => file?.endsWith('.md')));
      output = findings(paths.map((file) => fs.readFileSync(file, 'utf8')));
    } else {
      requireData(['report', 'compare'].includes(command) && arg?.endsWith('.md'));
      const records = readRecords(fs.readFileSync(arg, 'utf8'));
      if (command === 'report' && !rest.length) output = summary(records);
      else {
        requireData(command === 'compare' && rest.length === 2);
        output = compare(...rest.map((id) => records.find((r) => r.id === id)));
      }
    }
    process.stdout.write(JSON.stringify(output, null, 2) + '\n');
    if (output.status === 'inconclusive') process.exitCode = 2;
    if (['regression', 'remaining-misses'].includes(output.status)) process.exitCode = 1;
  } catch {
    process.stderr.write(
      'Check evaluation data. Use stamp IDs, sizes IDs, report file.md or compare file.md first second.\n',
    );
    process.exitCode = 2;
  }
}
module.exports = { readRecords, stamp, sizes, summary, compare, findings };
