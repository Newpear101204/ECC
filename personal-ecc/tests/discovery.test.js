'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawnSync, execFileSync } = require('node:child_process');
const cli = path.resolve(__dirname, '../skills/newpear-work/scripts/verify.js');

function fixture(t) {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'ecc-b4-'));
  t.after(() => {
    assert.equal(path.dirname(base), path.resolve(os.tmpdir()));
    assert.match(path.basename(base), /^ecc-b4-/);
    fs.rmSync(base, { recursive: true, force: true });
  });
  const root = path.join(base, 'new project');
  const write = (name, data) => {
    const f = path.join(root, name);
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, data);
  };
  write(
    'package.json',
    JSON.stringify({ name: 'new-app', scripts: { test: 'node --test', pretest: 'node bad.cjs' } }),
  );
  write('bad.cjs', "require('fs').writeFileSync('unexpected','ran')");
  write('package-lock.json', '{}');
  const git = (...args) =>
    execFileSync(
      'git',
      [
        '-c',
        'core.hooksPath=.disabled',
        '-c',
        'user.name=Test',
        '-c',
        'user.email=test@example.invalid',
        '-c',
        'commit.gpgsign=false',
        ...args,
      ],
      { cwd: root, stdio: 'pipe' },
    );
  const commit = () => {
    git('add', '.');
    git('commit', '-qm', 'local fixture');
  };
  git('init', '-q');
  commit();
  const { NODE_TEST_CONTEXT: _context, ...env } = process.env;
  const run = (...args) => spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8', env });
  const doctor = (dir = root) => JSON.parse(run('doctor', 'auto', dir).stdout);
  const capture = (dir, out, ...args) =>
    run('capture', 'auto', dir, path.join(base, out + '.json'), '--reviewed-local', ...args);
  return { root, base, write, doctor, run, capture, commit, git };
}

test('discovery does not execute package scripts, custom tests or empty projects', (t) => {
  const { root, write, doctor, capture } = fixture(t);
  assert.equal(doctor().status, 'no-tests');
  write(
    'package.json',
    JSON.stringify({ scripts: { test: 'node bad.cjs' }, dependencies: { vue: '3', vitest: '3' } }),
  );
  write('src/a.spec.ts', 'throw Error()');
  const info = doctor();
  assert.ok(info.frameworks.includes('vue') && info.managers.includes('npm'));
  assert.ok(info.runners.includes('vitest') && info.scripts.includes('test'));
  assert.ok(info.missing.includes('vitest'));
  assert.equal(capture(root, 'bad', 'vitest', 'src/a.spec.ts').status, 2);
  assert.ok(!fs.existsSync(path.join(root, 'unexpected')));
  write('package.json', '{');
  assert.equal(capture(root, 'invalid', 'node', 'bad.cjs').status, 2);
});

test('separate legacy Python packages without executing setup or hiding config-only suites', (t) => {
  const { root, write, doctor } = fixture(t);
  write('one/setup.py', "raise RuntimeError('never run setup')\nsetuptools.setup(name='one')");
  write('two/setup.cfg', '[metadata]\nname = demo\n[options]\npackages = find:\n');
  write('three/setup.cfg', '[flake8]\nmax-line-length = 88\n');
  write('tests/setup.py', 'def setup():\n    pass');
  for (const dir of ['one', 'two', 'three', 'tests']) write(dir + '/test_case.py', '');
  const inventory = doctor();
  assert.deepEqual(inventory.packages, ['one', 'two']);
  assert.deepEqual(inventory.tests, ['tests/test_case.py', 'three/test_case.py']);
  const child = doctor(path.join(root, 'one'));
  assert.deepEqual(child.tests, ['test_case.py']);
  assert.ok(child.files.includes('setup.py'));
});

test('new repo, independent worktree, regression and dependency drift', (t) => {
  const { base, root, write, doctor, git, capture, run, commit } = fixture(t);
  const file = 'test/unit.test.cjs';
  const code =
    "const test=require('node:test'); test('value',()=>require('node:assert/strict').equal(1,1))";
  write(file, code);
  commit();
  const other = path.join(base, 'other tree');
  git('worktree', 'add', '--detach', other, 'HEAD');
  assert.deepEqual(doctor().runners, ['node']);
  assert.equal(doctor().project, doctor(other).project);
  const before = capture(root, 'before', 'node', file);
  assert.equal(before.status, 0, before.stderr);
  fs.writeFileSync(path.join(other, file), code.replace('1,1', '1,2'));
  const after = capture(other, 'after', 'node', file);
  assert.equal(after.status, 1, after.stderr);
  const compare = (name) =>
    run('compare', path.join(base, 'before.json'), path.join(base, name + '.json'));
  const diff = compare('after');
  assert.equal(diff.status, 1, diff.stderr);
  assert.match(JSON.parse(diff.stdout).newFailures[0], /value/);
  write('package-lock.json', '{"version":"changed"}');
  assert.equal(capture(root, 'changed', 'node', file).status, 0);
  assert.equal(compare('changed').status, 2);
  assert.ok(!fs.existsSync(path.join(root, 'unexpected')));
});

test('explicit review and known relative test files only', (t) => {
  const { root, base, write, run, capture } = fixture(t);
  write('safe.test.js', "require('node:test')('skip',{skip:true},()=>{})");
  const out = path.join(base, 'rejected.json');
  assert.equal(run('capture', 'auto', root, out, 'node', 'safe.test.js').status, 2);
  for (const args of [
    [],
    ['node', '../bad.test.js'],
    ['node', '--help'],
    ['node', 'bad.cjs'],
    ['custom', 'safe.test.js'],
    ['node', 'safe.test.js', 'safe.test.js'],
  ]) {
    assert.equal(capture(root, 'rejected', ...args).status, 2);
    assert.ok(!fs.existsSync(out));
  }
  assert.equal(capture(root, 'skip', 'node', 'safe.test.js').status, 2);
  assert.equal(JSON.parse(fs.readFileSync(path.join(base, 'skip.json'))).rows[0].status, 'skipped');
});

test('mixed stack, custom commands and unsupported frameworks remain inspectable', (t) => {
  const { write, doctor } = fixture(t);
  write(
    'composer.json',
    JSON.stringify({ require: { 'laravel/framework': '*' }, 'require-dev': { 'phpunit/phpunit': '*' } }),
  );
  write('requirements.txt', 'pytest>=7\ndjango');
  write('tests/test_app.py', '');
  write('tests/Unit/AppTest.php', '');
  write(
    'package.json',
    JSON.stringify({
      dependencies: { react: '*', jest: '*' },
      scripts: { 'test:custom': 'rm something' },
    }),
  );
  const info = doctor();
  for (const tool of ['jest', 'phpunit', 'pytest']) assert.ok(info.runners.includes(tool));
  assert.ok(info.frameworks.includes('laravel') && info.frameworks.includes('react'));
  assert.ok(!JSON.stringify(info).includes('rm something'));
});

test('nested packages inherit lock evidence but never borrow test ownership', (t) => {
  const { base, root, write, doctor, capture } = fixture(t);
  write('packages/api/package.json', JSON.stringify({ scripts: { test: 'node --test' } }));
  write('packages/api/test/ping.test.js', "require('node:test')('ping',()=>{})");
  const child = path.join(root, 'packages/api');
  const info = doctor(child);
  assert.deepEqual(doctor().packages, ['packages/api']);
  assert.ok(!doctor().tests.some((file) => file.includes('packages/api')));
  assert.ok(info.managers.includes('npm'));
  assert.notEqual(info.project, doctor().project);
  assert.deepEqual(info.tests, ['test/ping.test.js']);
  assert.equal(capture(child, 'nested', 'node', info.tests[0]).status, 0);
  const result = path.join(base, 'nested.json');
  const inside = path.join(root, 'report.json');
  const rejected = spawnSync(process.execPath, [
    cli,
    'capture',
    'auto',
    child,
    inside,
    '--reviewed-local',
    'node',
    info.tests[0],
  ]);
  assert.equal(rejected.status, 2);
  assert.ok(!fs.existsSync(inside));
  assert.ok(fs.existsSync(result));
});

test('no false green on empty test source or unknown scripts', (t) => {
  const { write, doctor, capture, root, base } = fixture(t);
  write('test/empty.test.js', '// no actual cases');
  assert.equal(capture(root, 'empty', 'node', 'test/empty.test.js').status, 2);
  assert.ok(!fs.existsSync(path.join(base, 'empty.json')));
  write('package.json', JSON.stringify({ scripts: { test: 'node bad.cjs' } }));
  assert.equal(doctor().status, 'unsupported');
});

test('conflicting managers, namesakes and ignored runner setup', (t) => {
  const first = fixture(t);
  const second = fixture(t);
  assert.notEqual(first.doctor().project, second.doctor().project);
  first.write('yarn.lock', '');
  first.write(
    'package.json',
    JSON.stringify({ packageManager: 'yarn@1.22.22', devDependencies: { jest: '*' } }),
  );
  first.write('src/users.spec.js', 'throw Error()');
  const profile = first.doctor();
  assert.equal(profile.declared, 'yarn');
  assert.deepEqual(profile.managers, ['npm', 'yarn']);
  assert.equal(profile.status, 'missing-runner');
});

test('Jest and Vitest JSON protocol with fixed runner fixtures', (t) => {
  const { root, base, write, capture } = fixture(t);
  write('package.json', JSON.stringify({ devDependencies: { jest: '*', vitest: '*' } }));
  const file = 'src/parser.spec.js';
  write(file, '// protocol fixture');
  for (const [runner, bin] of [
    ['jest', 'jest/bin/jest.js'],
    ['vitest', 'vitest/vitest.mjs'],
  ]) {
    const payload = {
      numTotalTests: 1,
      numFailedTests: 1,
      success: false,
      testResults: [
        {
          name: path.join(root, file),
          message: runner === 'jest' ? 'diagnostic' : '',
          status: 'failed',
          assertionResults: [
            { fullName: 'parser rejects invalid', status: 'failed', failureMessages: ['wrong value'] },
          ],
        },
      ],
    };
    write(
      'node_modules/' + bin,
      'console.log(' + JSON.stringify(JSON.stringify(payload)) + ');process.exitCode=1',
    );
    const result = capture(root, runner, runner, file);
    assert.equal(result.status, 1, result.stderr);
    assert.equal(
      JSON.parse(fs.readFileSync(path.join(base, runner + '.json'))).rows[0].id,
      file + '::parser rejects invalid',
    );
  }
});
test('pytest result protocol rejects setup and wrong-file evidence', () => {
  const { capture } = require('../skills/newpear-work/scripts/adapters');
  const file = 'tests/test_sample.py';
  const run = (data) =>
    capture(
      '.',
      null,
      { runner: 'pytest', files: [file] },
      {
        execute: () => ({ status: 0, stdout: '\nECC_PYTEST=' + JSON.stringify(data) }),
        ensure: assert.ok,
        normalize: (s) => s,
        result: (id, status) => ({ id, status }),
      },
    );
  const item = { name: file + '::test_ok', status: 'passed', diagnostic: '' };
  assert.equal(run([item]).rows[0].id, item.name);
  assert.throws(() => run([]));
  assert.throws(() => run([{ ...item, name: 'other.py::test_ok' }]));
});
test('skipped baseline and changed ignored dependency manifest cannot go green', (t) => {
  const { root, write, capture, base, run } = fixture(t);
  write('.gitignore', 'node_modules/');
  write(
    'package.json',
    JSON.stringify({ scripts: { test: 'node --test' }, dependencies: { vue: '*' } }),
  );
  const file = 'a.test.js';
  write('node_modules/vue/package.json', '{"version":"1"}');
  write(file, "require('node:test')('a',{skip:true},()=>{})");
  assert.equal(capture(root, 'skip', 'node', file).status, 2);
  write(file, "require('node:test')('a',()=>{})");
  assert.equal(capture(root, 'pass', 'node', file).status, 0);
  write('node_modules/vue/package.json', '{"version":"2"}');
  assert.equal(capture(root, 'drift', 'node', file).status, 0);
  const compare = (a, b) => run('compare', path.join(base, a + '.json'), path.join(base, b + '.json'));
  assert.deepEqual([compare('skip', 'pass').status, compare('pass', 'drift').status], [2, 2]);
});

test('feature recovery across CLI sessions preserves the consumer assertion and never replays a write', (t) => {
  const { base, root, write, capture, commit } = fixture(t);
  const testFile = 'tests/send.test.cjs';
  const consumer =
    "require('node:test')('code survives',()=>require('node:assert/strict').equal(require('../format.cjs')('007'),'007'))";
  write(testFile, consumer);
  write('format.cjs', 'module.exports = s => s;');
  commit();
  const file = (name) => path.join(base, name);
  const command = (script, ...args) =>
    spawnSync(process.execPath, [path.join(path.dirname(cli), script + '.js'), ...args], {
      encoding: 'utf8',
    });
  const assess = (name, exit) => {
    const run = capture(root, name, 'node', testFile);
    assert.equal(run.status, exit, run.stderr);
    return JSON.parse(run.stdout).revision;
  };
  const before = assess('base', 0);
  write('format.cjs', 'module.exports = s => String(Number(s));');
  const bad = assess('bad', 1);
  const delta = command('recovery', 'triage', file('base.json'), file('bad.json'));
  assert.equal(delta.status, 1, delta.stderr);
  assert.deepEqual(JSON.parse(delta.stdout).regressionCandidates, [testFile + '::code survives']);
  const task = file('feature.md');
  fs.writeFileSync(task, '## ECC recovery\n');
  const event = (rev, status, note) =>
    fs.appendFileSync(task, '- AC1 | ' + rev + ' | ' + status + ' | ' + note + '\n');
  const decision = (rev) => JSON.parse(command('recovery', 'next', task, 'AC1', rev).stdout);
  event(bad, 'open:1:R1', 'code lost leading zero');
  event(bad, 'ready', 'numeric conversion isolated, authorized local mapping');
  assert.equal(decision(bad).action, 'confirm-scope');
  const confirmed = command('recovery', 'next', task, 'AC1', bad, '--confirmed-in-scope');
  assert.equal(JSON.parse(confirmed.stdout).action, 'repair');
  event(bad, 'started', 'preserve exact string');
  const fix = 'module.exports = s => String(s);';
  write('format.cjs', fix);
  // Simulate disconnect before the write acknowledgement.
  assert.equal(decision(bad).action, 'reconcile');
  assert.equal(fs.readFileSync(path.join(root, 'format.cjs'), 'utf8'), fix);
  const good = assess('fixed', 0);
  assert.notEqual(good, bad);
  assert.notEqual(good, before);
  assert.equal(decision(good).action, 'reconcile');
  event(good, 'reconciled', 'exact change present, no replay');
  assert.equal(decision(good).action, 'recheck');
  assert.equal(command('recovery', 'triage', file('base.json'), file('fixed.json')).status, 0);
  assert.equal(fs.readFileSync(path.join(root, testFile), 'utf8'), consumer);
  event(good, 'verified', 'exact consumer assertion passed unchanged');
  const table = (rev) =>
    '\n## ECC evidence\n| ID | Check | Expected | Authority | Status | Revision | Source | Observed |\n' +
    '|---|---|---|---|---|---|---|---|\n' +
    '| AC1 | send | 007 | local | passed | ' +
    good +
    ' | test | got 007 [execution=executed] |\n' +
    '| R1 | inspect | preserved | local | passed | ' +
    rev +
    ' | review | fixture reviewer [static] |\n';
  const history = fs.readFileSync(task, 'utf8');
  const completion = () => command('completion', task, good, 'AC1', 'R1');
  fs.writeFileSync(task, history + table(bad));
  assert.equal(completion().status, 1);
  fs.writeFileSync(task, history + table(good));
  assert.equal(completion().status, 0);
  assert.equal(command('recovery', 'next', task, 'unknown', good).status, 2);
});
