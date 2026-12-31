'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { makeReport } = require('../skills/newpear-work/scripts/verify');
const { check } = require('../skills/newpear-work/scripts/completion');
const { triage, next } = require('../skills/newpear-work/scripts/recovery');

function report(cases, revision = 'a', environment = '1') {
  const rows = Object.entries(cases).map(([id, value]) => ({
    id,
    execution: value === '-' ? 'not-run' : 'executed',
    status: value === '-' ? 'skipped' : value ? 'failed' : 'passed',
    cause: value === '-' ? '' : value.repeat(64),
  }));
  return makeReport(
    { project: 'admin', revision: revision.repeat(64), environment: environment.repeat(64) },
    rows,
    [Number(rows.some((r) => r.status === 'failed'))],
  );
}

test('C1 distinguishes evidence without inferring cause or scope from count', () => {
  const a = report({ ok: '', unrun: '-', old: 'a', diff: 'a', gone: 'a', fixed: 'c', skip: '' });
  const b = report({ ok: 'a', unrun: 'a', old: 'a', diff: 'b', added: 'a', fixed: '', skip: '-' }, 'b');
  const r = triage(a, b);
  assert.deepEqual(r.regressionCandidates, ['ok']);
  assert.deepEqual(r.withoutPassingBaseline, ['added', 'unrun']);
  assert.deepEqual(r.sameSignature, ['old']);
  assert.deepEqual(r.changedDiagnostic, ['diff']);
  assert.deepEqual(r.missing, ['gone']);
  assert.deepEqual(r.skipped, ['skip', 'unrun']);
  assert.deepEqual(r.recovered, ['fixed']);
  assert.equal(r.exit, 2);
});
test('C1 mismatched inputs and corruption never imply a fix', () => {
  const a = report({ a: '' });
  assert.equal(triage(a, report({ a: 'b' }, 'b', '2')).status, 'environment-drift');
  assert.throws(() => triage(a, { ...a, environment: 'f'.repeat(64) }));
  assert.equal(
    triage(
      a,
      makeReport(
        { project: 'exam-client', revision: 'a'.repeat(64), environment: a.environment },
        a.rows,
        a.exits,
      ),
    ).exit,
    2,
  );
  assert.equal(triage(null, a).exit, 2);
  assert.equal(triage(a, a).exit, 0);
});
test('C1 unstable on same source, same signature on both runs still needs triage', () => {
  const bad = report({ a: 'b' }),
    good = report({ a: '' });
  assert.deepEqual(triage(bad, good).unstable, ['a']);
  assert.equal(triage(bad, good).exit, 2);
  assert.equal(triage(bad, bad).exit, 1);
});

const start = '- AC1 | v1 | open:2:R1 | observable wrong recipient';
const ready = '- AC1 | v1 | ready | confirmed mapping bug, scoped and authorized';
const attempt = '- AC1 | v1 | started | replace lookup';
const changed = '- AC1 | v2 | changed | mapping corrected';
const verified = '- AC1 | v2 | verified | sender received exact code';
const log = (...events) => ['## ECC recovery', start, ...events].join('\n');
const record = (events, source = 'review', rev = 'v2') =>
  events +
  '\n\n## ECC evidence\n| ID | Check | Expected | Authority | Status | Revision | Source | Observed |\n' +
  '|---|---|---|---|---|---|---|---|\n' +
  '| AC1 | sender check | correct code | local | passed | v2 | test | expected code [execution=executed] |\n' +
  '| R1 | inspect | old and new | local | passed | ' +
  rev +
  ' | ' +
  source +
  ' | non-author verified [static] |';
const decide = (events, v = 'v1') => next(events, 'AC1', v).action;

test('C2 only explicit fresh cause, scope and authority permit a bounded attempt', () => {
  assert.equal(decide(log()), 'investigate');
  assert.equal(decide(log(ready)), 'confirm-scope');
  assert.equal(next(log(ready), 'AC1', 'v1', true).action, 'repair');
  assert.equal(next(log(ready), 'AC1', 'v2', true).action, 'reconcile');
  for (const reason of [
    'outside scope',
    'missing permission',
    'business decision',
    'no runner',
    'weak assertion',
  ]) {
    assert.equal(decide(log(ready, '- AC1 | v1 | blocked | ' + reason)), 'hold');
  }
  assert.equal(
    decide(log(ready, attempt, changed, '- AC1 | v2 | stalled | same symptom'), 'v2'),
    'stop',
  );
  assert.equal(decide(log(ready, attempt, changed, ready.replace('v1', 'v2')), 'v2'), 'stop');
  const second = log(
    ready,
    attempt,
    changed,
    '- AC1 | v2 | ready | traced a missing decoder',
    '- AC1 | v2 | started | fix decoder',
    '- AC1 | v3 | changed | new decoder',
  );
  assert.equal(decide(second, 'v3'), 'recheck');
  assert.equal(decide(second + '\n- AC1 | v3 | ready | traced a third cause', 'v3'), 'stop');
  assert.equal(decide(second + '\n- AC1 | v3 | verified | consumer correct', 'v3'), 'check-evidence');
});
test('C3 interruption stops replay and stale evidence cannot close a repair', () => {
  const interrupted = log(ready, attempt);
  assert.equal(decide(interrupted), 'reconcile');
  assert.equal(decide(interrupted, 'v2'), 'reconcile');
  assert.equal(decide(log(ready, '- AC1 | v1 | uncertain | timeout')), 'reconcile');
  assert.equal(
    decide(log(ready, attempt, '- AC1 | v2 | reconciled | change already present'), 'v2'),
    'recheck',
  );
  assert.equal(decide(log(ready, attempt, changed), 'v2'), 'recheck');
  const done = log(ready, attempt, changed, verified);
  assert.equal(decide(done, 'v3'), 'reconcile');
  assert.deepEqual(check(record(done), 'v2', ['AC1', 'R1']), []);
  for (const ev of [
    record(interrupted),
    record(done, 'test'),
    record(done, 'review', 'v1'),
    record(done).replace('v2 | test', 'v2 | inspection'),
    record(log(ready, attempt, changed)),
  ]) {
    assert.ok(check(ev, 'v2', ['AC1', 'R1']).length);
  }
});
test('C3 malformed histories do not grant a retry or completion', () => {
  for (const text of [
    log(verified),
    log(ready, attempt, ready),
    log(ready, attempt, changed, verified.replace('v2', 'v1')),
    log().replace('open:2', 'open:0'),
    log(start),
    log('malformed'),
    log(ready, attempt, changed, '- AC1 | v2 | verified | -'),
  ]) {
    assert.ok(check(record(text), 'v2', ['AC1', 'R1']).length);
  }
});

test('same-revision discovery drift is inconclusive even for extra passing tests', () => {
  const before = report({ a: '' });
  const after = report({ a: '', b: '' });
  assert.equal(triage(before, after).exit, 2);
  assert.deepEqual(triage(before, after).added, ['b']);
  assert.equal(triage(before, report({ a: '', b: '' }, 'b')).exit, 0);
});
test('uncertain or blocked attempts cannot become confirmed changes without reconciliation', () => {
  const timeout = log(ready, attempt, '- AC1 | v1 | uncertain | response lost', changed, verified);
  assert.ok(check(record(timeout), 'v2', ['AC1', 'R1']).length);
  const paused = log(ready, attempt, '- AC1 | v1 | blocked | authority revoked');
  assert.equal(decide(paused), 'hold');
  assert.throws(() => decide(paused + '\n' + ready));
  assert.equal(
    next(paused + '\n- AC1 | v1 | reconciled | inspected, no write, still failed', 'AC1', 'v1')
      .remaining,
    1,
  );
});
test('legacy prose and code examples impose no new recovery log', () => {
  const example = '~~~md\n' + log(ready, attempt) + '\n~~~';
  assert.deepEqual(check(record(example), 'v2', ['AC1', 'R1']), []);
  assert.ok(
    check(record(log(ready, attempt, changed, verified) + '\n## ECC recovery'), 'v2', ['AC1', 'R1'])
      .length,
  );
});

test('misplaced recovery records block both handoff and a new repair', () => {
  const done = log(ready, attempt, changed, verified);
  for (const text of [
    log(ready, attempt).replace('## ECC recovery', '## ECC recovery (paused)'),
    log().replace('## ECC recovery', '### ecc Recovery'),
    log().replace('## ECC recovery', '## Progress'),
    done + '\n## Notes\n' + attempt,
    done + '\n## ECC recovery (pending)',
    start + '\n' + done,
    log(ready) + '\n## Next\n' + attempt,
    '## Progress\n' + attempt,
  ]) {
    const doc = record(text);
    assert.ok(check(doc, 'v2', ['AC1', 'R1']).length, text);
    assert.throws(() => next(doc, 'AC1', 'v1', true), undefined, text);
  }
});

test('non-recovery Markdown stays usable alongside a completed repair', () => {
  assert.equal(decide(log() + '\n## Notes\n' + ready), 'investigate');
  const notes = ['## Notes', '- code | owner | test | ok', '- Design notes | main AI | ready',
    '- AC1 | v3 | ready | implementation queued',
    '- UI | v1 | ready | implementation queued', '- UI | v1 | ready',
    'Mention ECC recovery here.',
    '```md', '## ECC recovery (paused)', attempt, '```'].join('\n');
  for (const doc of [notes, log(ready, attempt, changed, verified) + '\n' + notes]) {
    assert.deepEqual(check(record(doc).replaceAll('\n', '\r\n'), 'v2', ['AC1', 'R1']), []);
  }
});
