'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawnSync } = require('node:child_process');
const { makeReport } = require('../skills/newpear-work/scripts/verify');
const { inspectPair } = require('../skills/newpear-fixbug/scripts/compare');

const oldRev = 'a'.repeat(64);
const currentRev = 'b'.repeat(64);
const env = 'e'.repeat(64);
function report(revision, cases, environment = env) {
  const rows = Object.entries(cases).map(([id, status]) => ({
    id, status, execution: status === 'skipped' ? 'not-run' : 'executed', cause: status === 'failed' ? 'c'.repeat(64) : '',
  }));
  return makeReport({ project: 'admin', revision, environment }, rows,
    [Number(rows.some(row => row.status === 'failed'))]);
}
const before = report(oldRev, { sender: 'failed', legacy: 'passed' });
const after = report(currentRev, { sender: 'passed', legacy: 'passed' });
const inspect = (a, b, ids = ['sender']) => inspectPair(a, b, oldRev, currentRev, ids);

test('only a matching transition is a candidate and never automatic verification', () => {
  const result = inspect(before, after);
  assert.equal(result.exit, 0);
  assert.equal(result.status, 'candidate-only');
  assert.deepEqual(result.targets, ['sender']);
  assert.equal(inspect(before, after, ['legacy']).exit, 2);
  assert.equal(inspect(before, after, ['sender', 'absent']).exit, 2);
  assert.equal(inspect(before, after, ['sender', 'sender']).exit, 2);
  assert.equal(inspect(before, after, []).exit, 2);
});

test('block stale, identical, reversed, damaged or incomparable captures', () => {
  assert.equal(inspect(after, before).exit, 2);
  assert.equal(inspectPair(before, before, oldRev, oldRev, ['sender']).exit, 2);
  assert.equal(inspectPair(before, after, oldRev, 'f'.repeat(64), ['sender']).exit, 2);
  assert.equal(inspect(before, { ...after, rows: [] }).exit, 2);
  assert.equal(inspect(before, report(currentRev, { sender: 'passed' }, 'd'.repeat(64))).exit, 2);
});

test('a targeted pass cannot hide lost coverage, new failures or unresolved failures', () => {
  const changed = cases => inspect(before, report(currentRev, cases));
  assert.equal(changed({ sender: 'passed' }).exit, 2);
  assert.equal(changed({ sender: 'passed', legacy: 'skipped' }).exit, 2);
  assert.equal(changed({ sender: 'failed', legacy: 'passed' }).exit, 1);
  assert.equal(changed({ sender: 'passed', legacy: 'failed' }).exit, 1);
  const debt = { sender: 'failed', legacy: 'failed' };
  const result = inspect(report(oldRev, debt), report(currentRev, { ...debt, sender: 'passed' }));
  assert.equal(result.exit, 1);
  assert.deepEqual(result.remaining, ['legacy']);
});

test('offline CLI reads only supplied reports, returns diagnostics and never changes captures', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bug-pair-'));
  const files = ['old.json', 'current.json'].map(name => path.join(dir, name));
  t.after(() => {
    for (const file of files) if (fs.existsSync(file)) fs.unlinkSync(file);
    fs.rmdirSync(dir);
  });
  const run = (...args) => spawnSync(process.execPath, [
    require.resolve('../skills/newpear-fixbug/scripts/compare'), ...args,
  ], { encoding: 'utf8' });
  const args = [...files, oldRev, currentRev, 'sender'];
  assert.equal(run(...args).status, 2);
  [before, after].forEach((item, i) => fs.writeFileSync(files[i], JSON.stringify(item)));
  const done = run(...args);
  assert.equal(done.status, 0);
  assert.equal(JSON.parse(done.stdout).status, 'candidate-only');
  assert.equal(run(...args, 'missing').status, 2);
  assert.deepEqual(files.map(f => JSON.parse(fs.readFileSync(f, 'utf8'))), [before, after]);
});
