'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { compare, vitest, makeReport, assertion, doctor } = require('../skills/newpear-work/scripts/verify');
const info = { project: 'exam-client', environment: 'f'.repeat(64), revision: 'a'.repeat(64) };
const row = (id, status = 'passed', cause = '') => ({ id, status, execution: status === 'skipped' ? 'not-run' : 'executed', cause });
const fail = (id, why = 'x') => row(id, 'failed', why.repeat(64).replaceAll('x', 'a'));
const report = (...rows) => makeReport(info, rows, [rows.some((r) => r.status === 'failed') ? 1 : 0]);

test('detect new failure even if total failures fall, preserve real recoveries', () => {
  const delta = compare(report(fail('a'), fail('b'), row('c')), report(fail('c'), row('b'), row('a')));
  assert.deepEqual(delta.newFailures, ['c']);
  assert.deepEqual(delta.recovered, ['a', 'b']);
  assert.equal(delta.exit, 1);
});
test('changed cause, skipped, new and removed tests stay visible', () => {
  const diff = compare(
    report(fail('a'), fail('b'), fail('c'), fail('d')),
    report(fail('a', 'b'), row('b', 'skipped'), fail('d'), row('e')),
  );
  assert.deepEqual(diff.changedCause, ['a']);
  assert.deepEqual(diff.skipped, ['b']);
  assert.deepEqual(diff.missing, ['c']);
  assert.deepEqual(diff.sameSignature, ['d']);
  assert.deepEqual(diff.added, ['e']);
  assert.deepEqual(diff.recovered, []);
  assert.equal(compare(report(row('a')), report(row('a', 'skipped'))).exit, 2);
  assert.equal(compare(report(row('a')), report(row('b'))).exit, 2);
  assert.equal(compare(report(fail('a')), report(fail('a'))).exit, 0);
});
test('invalid or incomparable inputs fail closed', () => {
  const baseline = report(row('a'));
  for (const patch of [
    { environment: 'b'.repeat(64) },
    { project: 'admin' },
    { rows: [] },
    { rows: [row('a'), row('a')] },
    { rows: [row('a', 'failed')] },
    { rows: [row('a', 'other')] },
    { exits: [1] },
    { revision: '' },
    { schema: 0 },
  ]) {
    assert.throws(() => compare(baseline, { ...baseline, ...patch }));
  }
});
test('Vitest identity includes file, preserves diagnostic differences but no raw log', () => {
  const suite = (file, msg) => ({
    name: path.resolve(file),
    status: 'failed',
    message: '',
    assertionResults: [{ fullName: 'suite test', status: 'failed', failureMessages: [msg] }],
  });
  const data = {
    numTotalTests: 2,
    numFailedTests: 2,
    success: false,
    testResults: [suite('a.ts', 'expected secret1'), suite('b.ts', 'expected secret2')],
  };
  const rows = vitest(data, process.cwd(), 1);
  assert.notEqual(rows[0].id, rows[1].id);
  assert.notEqual(rows[0].cause, rows[1].cause);
  assert.ok(!JSON.stringify(rows).includes('secret'));
  assert.throws(() => vitest({ ...data, numTotalTests: 3 }, process.cwd(), 1));
  assert.throws(() => vitest(data, process.cwd(), 0));
  assert.throws(() =>
    vitest(
      { ...data, testResults: [{ ...suite('a.ts', 'err'), message: 'collection failed' }] },
      process.cwd(),
      1,
    ),
  );
});
test('no success on setup failure or empty output', () => {
  assert.throws(() => assertion('a', 0, '', 'PASS'));
  assert.throws(() => assertion('a', 1, 'module missing', 'PASS'));
  assert.equal(assertion('a', 0, 'PASS', 'PASS').status, 'passed');
  assert.equal(assertion('a', 1, 'AssertionError [ERR_ASSERTION]: expected 1', 'PASS').status, 'failed');
  assert.throws(() => doctor('unsupported', process.cwd()));
  assert.throws(() => doctor('admin', process.cwd()));
});

test('real CLI captures a dirty fixture twice, preserves reports and refuses unsafe destinations', (t) => {
  const fs = require('node:fs');
  const os = require('node:os');
  const { spawnSync, execFileSync } = require('node:child_process');
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'ecc-B-'));
  t.after(() => {
    assert.equal(path.dirname(base), path.resolve(os.tmpdir()));
    assert.match(path.basename(base), /^ecc-B-/);
    fs.rmSync(base, { recursive: true, force: true });
  });
  const root = path.join(base, 'project with spaces');
  function write(file, content) {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), content);
  }
  for (const name of [
    'package-lock.json',
    'package.json',
    ...['esbuild', 'vue', 'typescript', '@vue/compiler-sfc'].map(
      (pkg) => 'node_modules/' + pkg + '/package.json',
    ),
  ])
    write(name, '{}');
  const a = 'tests/supplementary-booking-calendar.cjs';
  const b = 'tests/warranty-export-headers.cjs';
  const ok = "console.log('PASS: template compilation')";
  write(a, ok);
  write(b, "console.log('warranty-export-headers: ok')");
  const git = (...args) => execFileSync('git', args, { cwd: root, stdio: 'pipe' });
  git('init', '-q');
  git('add', '.');
  git(
    '-c',
    'user.name=Local Test',
    '-c',
    'user.email=test@example.invalid',
    '-c',
    'commit.gpgsign=false',
    '-c',
    'core.hooksPath=.no-hooks',
    'commit',
    '-qm',
    'fixture',
  );
  const run = (...args) =>
    spawnSync(process.execPath, [require.resolve('../skills/newpear-work/scripts/verify'), ...args], {
      encoding: 'utf8',
    });
  const before = path.join(base, 'before.json');
  const after = path.join(base, 'after.json');
  const capture = (file) => run('capture', 'admin', root, file, '--reviewed-local');
  assert.equal(run('doctor', 'admin', root).status, 0);
  assert.equal(run('capture', 'admin', root, before).status, 2);
  assert.equal(capture(path.join(root, 'bad.json')).status, 2);
  assert.equal(capture(before).status, 0);
  assert.equal(capture(before).status, 2);
  write(a, "require('node:assert/strict').equal(1,2)");
  assert.equal(capture(after).status, 1);
  const delta = run('compare', before, after);
  assert.equal(delta.status, 1);
  assert.deepEqual(JSON.parse(delta.stdout).newFailures, [a]);
  assert.notEqual(
    JSON.parse(fs.readFileSync(before)).revision,
    JSON.parse(fs.readFileSync(after)).revision,
  );
  write(a, ok);
  write(b, "throw new Error('setup failure')");
  const partial = capture(path.join(base, 'incomplete.json'));
  assert.equal(partial.status, 2);
  assert.equal(JSON.parse(partial.stderr.split('\n')[0]).completed[0].row.id, a);
  assert.ok(!fs.existsSync(path.join(base, 'incomplete.json')));
  write(b, "console.log('warranty-export-headers: ok')");
  write('notes.txt', 'untracked');
  assert.notEqual(
    JSON.parse(run('doctor', 'admin', root).stdout).revision,
    JSON.parse(fs.readFileSync(before)).revision,
  );
});

test('same failure text at another call site requires investigation', () => {
  const fingerprint = (line) =>
    assertion('a', 1, 'AssertionError [ERR_ASSERTION]: x\n    at test/file.js:' + line, 'PASS');
  assert.notEqual(fingerprint(1).cause, fingerprint(2).cause);
  const valid = report(row('a'), row('b'));
  assert.throws(() => compare(valid, { ...valid, rows: [row('a')] }));
});
