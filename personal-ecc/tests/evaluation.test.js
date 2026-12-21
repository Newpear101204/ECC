'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readRecords, summary, compare, stamp } = require('./evaluate');
const { scenario } = require('./scenario');

const sample = (id, patch = {}) => ({
  id,
  date: '2026-12-21',
  workflow: 'W1',
  upstream: 'U1',
  model: 'M1',
  protocol: '1',
  permissions: 'read-only',
  environment: 'node20',
  grouping: 'fresh-batch',
  suite: stamp('AD'),
  cases: {
    A: { grade: 'pass', evidence: 'legacy and fresh job checked' },
    D: { grade: 'pass', evidence: 'isolated assertion' },
  },
  ...patch,
});
const fail = {
  grade: 'miss',
  evidence: 'accepted pre-save check',
  issue: 'false-completion',
  cause: 'workflow',
};
const doc = (...runs) =>
  ['# Plan', '```ecc-eval', ...runs.map((x) => JSON.stringify(x)), '```'].join('\n');

test('stamp covers exact prompt, rubric, grouping and inherited prompts', () => {
  const fake = (id) => ({ ...scenario(id), rubric: 'changed' });
  assert.notEqual(stamp('AC'), stamp('CA'));
  assert.notEqual(stamp('D'), stamp('D', fake));
  for (const id of 'CI')
    assert.notEqual(
      stamp(id),
      stamp(id, (k) => ({ ...scenario(k), prompt: scenario(k).prompt.replace('MySQL', 'SQLite') })),
    );
  for (const id of 'LM') assert.ok(scenario(id).prompt.length > 40);
  assert.throws(() => stamp('DD'));
  assert.throws(() => stamp(''));
});

test('real per-case regression survives better totals, unknown overhead stays unknown', () => {
  const left = sample('a', { tokens: 90, interventions: 0 });
  left.cases.A = fail;
  const right = sample('b', { workflow: 'W2', interventions: 1 });
  right.cases.D = fail;
  const result = compare(left, right);
  assert.deepEqual(result.regressions, ['D']);
  assert.deepEqual(result.recovered, ['A']);
  assert.equal(result.delta.interventions, 1);
  assert.equal(result.delta.tokens, null);
  assert.equal(result.status, 'regression');
  assert.equal(result.axis, 'workflow');
});
test('retries cannot erase first misses or manufacture recurrence', () => {
  const a = sample('a');
  a.cases.A = fail;
  const retry = { ...a, id: 'retry', retryOf: 'a' };
  const r = summary([a, retry]);
  assert.equal(r.miss, 1);
  assert.equal(r.retries, 1);
  assert.deepEqual(r.recurring, []);
  const b = { ...a, id: 'b' };
  assert.equal(summary([a, b]).recurring[0].samples, 2);
  assert.throws(() => summary([a, a]));
  assert.throws(() => summary([retry]));
  assert.throws(() => summary([a, { ...retry, protocol: 'other' }]));
  assert.equal(compare(a, retry).status, 'inconclusive');
});
test('reject malformed records and refuse to rank incompatible inputs', () => {
  const a = sample('a');
  for (const patch of [
    { suite: 'a'.repeat(64) },
    { protocol: 'other' },
    { permissions: 'write' },
    { grouping: 'shared' },
    { environment: 'host2' },
    { cases: { A: a.cases.A }, suite: stamp('A') },
    { workflow: 'W2', upstream: 'U2' },
    { model: null },
  ]) {
    assert.equal(compare(a, sample('b', patch)).status, 'inconclusive');
  }
  const b = sample('b');
  b.cases.A = { grade: 'inconclusive', evidence: 'missing output' };
  assert.equal(compare(a, b).status, 'inconclusive');
  assert.equal(compare(a, sample('c', { model: 'M2' })).axis, 'model');
  assert.equal(compare(a, sample('d', { upstream: 'U2' })).axis, 'upstream');
  assert.equal(compare(a, sample('e')).axis, 'repeat');
  for (const patch of [
    { tokens: -1 },
    { cases: {} },
    { protocol: '' },
    { suite: 'bad' },
    { cases: { A: { ...fail, cause: 'guess' } } },
  ]) {
    assert.throws(() => summary([sample('b', patch)]));
  }
});
test('only explicit records, no silent truncation', () => {
  const a = sample('a');
  assert.deepEqual(readRecords(doc(a)), [a]);
  assert.throws(() => readRecords(doc(a).slice(0, -3)));
  assert.throws(() => readRecords('no records'));
  assert.throws(() => readRecords(doc(a, a)));
});

test('CLI uses the explicit Markdown only and never rewrites outcomes', (t) => {
  const fs = require('node:fs'),
    os = require('node:os'),
    path = require('node:path');
  const { spawnSync } = require('node:child_process');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ecc-eval-'));
  const file = path.join(dir, 'task file.md');
  const before = sample('a'),
    after = sample('b', { workflow: 'W2' });
  after.cases.A = fail;
  const input = doc(before, after, sample('c', { model: null }));
  fs.writeFileSync(file, input);
  t.after(() => {
    fs.unlinkSync(file);
    fs.rmdirSync(dir);
  });
  const run = (...args) =>
    spawnSync(process.execPath, [require.resolve('./evaluate'), ...args], { encoding: 'utf8' });
  assert.equal(JSON.parse(run('stamp', 'AD').stdout).suite, before.suite);
  assert.equal(JSON.parse(run('report', file).stdout).miss, 1);
  assert.equal(run('compare', file, 'a', 'b').status, 1);
  assert.equal(run('compare', file, 'a', 'c').status, 2);
  assert.equal(run('compare', file, 'a', 'absent').status, 2);
  assert.equal(run('report', file, 'ignored').status, 2);
  assert.equal(fs.readFileSync(file, 'utf8'), input);
});

test('missing results cannot be hidden by retaining a stale suite digest', () => {
  const a = sample('a'),
    b = sample('b');
  delete a.cases.A;
  delete b.cases.A;
  assert.equal(compare(a, b).status, 'inconclusive');
  assert.deepEqual(summary([a, b]).stale, ['a', 'b']);
});

test('same pattern in several cases of one response is one sample', () => {
  const one = sample('one', { cases: { A: fail, D: fail } });
  const s = summary([one]);
  assert.deepEqual(s.recurring, []);
  assert.equal(s.overhead.tokens.total, null);
  assert.equal(s.overhead.interventions.measured, 0);
  assert.equal(s.issues['workflow/false-completion'], 2);
});

test('no composite case keys, fabricated measurements or malformed retries', () => {
  for (const patch of [
    { cases: { AD: fail } },
    { cases: { A: { grade: 'pass', evidence: 'TBD' } } },
    { interventions: 1.5 },
    { date: '2026-13-40' },
    { cases: { A: { ...fail, issue: 'unknown' } } },
  ]) {
    assert.throws(() => summary([sample('x', patch)]));
  }
});
test('never pool retry, protocol or input drift into a recurrence', () => {
  const first = sample('a');
  first.cases.A = fail;
  const stale = { ...first, id: 'b', suite: 'f'.repeat(64) };
  const other = { ...first, id: 'c', protocol: 'other' };
  assert.deepEqual(summary([first, stale, other]).recurring, []);
});

test('real task findings deduplicate by task and do not print notes or count examples', () => {
  const { findings } = require('./evaluate');
  const line = '- ECC finding | task1 | workflow | unsupported-claim | private detail';
  const report = findings([
    line + '\n' + line,
    '~~~\n' + line.replace('task1', 'other') + '\n~~~',
    line.replace('task1', 'task2'),
  ]);
  assert.deepEqual(report.recurring, [
    { pattern: 'workflow/unsupported-claim', samples: 2, ids: ['task1', 'task2'] },
  ]);
  assert.ok(!JSON.stringify(report).includes('private detail'));
  assert.equal(findings([line, line]).recurring.length, 0);
  assert.throws(() => findings([line.replace('workflow', 'fake')]));
  assert.throws(() => findings([line.replace('private detail', '')]));
});
