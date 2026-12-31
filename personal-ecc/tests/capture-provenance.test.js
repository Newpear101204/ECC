'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { compare, makeReport, assertion, vitest } = require('../skills/newpear-work/scripts/verify');
const { inspectPair } = require('../skills/newpear-fixbug/scripts/compare');
const { triage } = require('../skills/newpear-work/scripts/recovery');

const faulty = 'a'.repeat(64);
const current = 'b'.repeat(64);
const info = { project: 'admin', environment: 'c'.repeat(64) };
const red = { id: 'target', execution: 'executed', status: 'failed', cause: 'e'.repeat(64) };
const green = { id: 'target', execution: 'executed', status: 'passed', cause: '' };
const before = (row) => makeReport({ ...info, revision: faulty }, [row], [1]);
const after = (row) => makeReport({ ...info, revision: current }, [row], [0]);

function signed(payload) {
  return { ...payload, checksum: createHash('sha256').update(JSON.stringify(payload)).digest('hex') };
}

function inconclusive(a, b) {
  const diff = compare(a, b);
  assert.equal(diff.exit, 2);
  assert.deepEqual(diff.recovered, []);
  assert.deepEqual(diff.unverified, ['target']);
  assert.equal(inspectPair(a, b, faulty, current, ['target']).status, 'inconclusive');
  assert.equal(triage(a, b).exit, 2);
  return diff;
}

test('trusted capture separates skipped checks from executed results', () => {
  const passed = assertion('success', 0, 'PASS', 'PASS');
  const failed = assertion('error', 1, 'AssertionError [ERR_ASSERTION]: mismatch', 'PASS');
  const [skip] = vitest({
    testResults: [{ name: 'fixture.ts', assertionResults: [
      { fullName: 'pending', status: 'pending', failureMessages: [] },
    ] }],
    numTotalTests: 1, numFailedTests: 0, success: true,
  }, '.', 0);
  assert.deepEqual([passed.execution, failed.execution, skip.execution], ['executed', 'executed', 'not-run']);
  const report = makeReport({ ...info, revision: current }, [passed, failed, skip], [1]);
  assert.equal(report.schema, 2);
  assert.deepEqual(report.executionCounts, { executed: 2, cached: 0, unknown: 0, 'not-run': 1 });
  assert.deepEqual(compare(before(red), after(green)).recovered, ['target']);
});

test('cached and unknown rows cannot establish red or green', () => {
  for (const execution of ['cached', 'unknown']) {
    const a = before({ ...red, execution });
    const b = after({ ...green, execution });
    assert.equal(inconclusive(a, after(green)).executionCounts.before[execution], 1);
    assert.equal(inconclusive(before(red), b).executionCounts.after[execution], 1);
    assert.equal(compare(b, b).exit, 2);
  }
});

test('unmarked legacy reports are unknown even when their checksum is valid', () => {
  const legacy = signed({ schema: 1, ...info, revision: current, rows: [{ id: green.id, status: green.status, cause: green.cause }], exits: [0] });
  assert.equal(inconclusive(before(red), legacy).executionCounts.after.unknown, 1);
  assert.equal(compare(legacy, legacy).exit, 2);
});

test('invalid execution labels, contradictory skips and stale counts fail closed', () => {
  for (const execution of ['invalid', null, 'not-run']) {
    assert.throws(() => after({ ...green, execution }));
  }
  assert.throws(() => after({ ...green, status: 'skipped', execution: 'executed' }));
  const { checksum: _checksum, ...payload } = after(green);
  assert.throws(() => compare(before(red), signed({ ...payload, rows: [{ id: green.id, status: green.status, cause: green.cause }] })));
  assert.throws(() => compare(before(red), signed({
    ...payload, rows: [{ ...green, execution: 'cached' }],
  })));
});

test('a status alone cannot establish execution', () => {
  inconclusive(before(red), after({ id:'target', status:'passed', cause:'' }));
});

test('runner replay signals override a pass at any level', () => {
  for (const level of [0, 1, 2]) {
    for (const flag of [{ cached:true }, { execution:'unknown' }, { execution:'cached' }]) {
      const a = { fullName:'target', status:'passed', failureMessages:[] };
      const suite = { name:'fixture.ts', assertionResults:[a] };
      const data = { testResults:[suite], numTotalTests:1, numFailedTests:0, success:true };
      Object.assign([data,suite,a][level],flag);
      assert.equal(vitest(data,'.',0)[0].execution,flag.execution || 'cached');
    }
  }
});
