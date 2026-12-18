'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync, spawnSync } = require('node:child_process');
const { manage } = require('../worktree-db/manager');
const { checkDelivery, fixture } = require('../worktree-db/fixture');
const { docker } = require('../worktree-db/docker');

function sandbox(t) {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'ecc-db-test-'));
  t.after(() => fs.rmSync(base, { recursive: true, force: true }));
  const repo = path.join(base, 'origin');
  const git = (...args) => execFileSync('git', args, { cwd: base, stdio: 'pipe' });
  git('init', repo);
  git('-C', repo, '-c', 'user.name=Fixture', '-c', 'user.email=test@example.invalid',
    '-c', 'commit.gpgsign=false', 'commit', '--allow-empty', '-m', 'fixture');
  function add(name) {
    const dir = path.join(base, name);
    git('-C', repo, 'worktree', 'add', '--detach', dir);
    return dir;
  }
  const a = add('one with spaces');
  const b = add('two');
  const dbs = new Map();
  const engine = {
    find(id) { return dbs.has(id) ? id : null; },
    create(id) { dbs.set(id, { owner: id, running: true }); return id; },
    inspect(key) { return dbs.get(key); },
    start(key) { dbs.set(key, { ...dbs.get(key), running: true }); },
    stop(key) { dbs.set(key, { ...dbs.get(key), running: false }); },
    remove(key) { dbs.delete(key); },
    ready(key) { assert.ok(dbs.get(key).running); },
    sql(key, sql) { return key + sql; }
  };
  const run = (cwd, action, extra = {}) => manage(action, {
    cwd, root: repo, hookPath: cwd, state: path.join(base, 'state'), engine, ...extra
  });
  return { a, b, repo, git, add, dbs, run, engine };
}

test('CLI in a real Git worktree blocks skipped hooks and missing Docker without fallback', t => {
  const { a, repo } = sandbox(t);
  const cli = require.resolve('../worktree-db/cli');
  const home = path.dirname(repo);
  const gitPath = process.platform === 'win32' ? 'where.exe' : 'which';
  const git = execFileSync(gitPath, ['git'], { encoding: 'utf8' }).split(/\r?\n/)[0];
  const env = { HOME: home, USERPROFILE: home, SystemRoot: process.env.SystemRoot,
    PATH: path.dirname(git), PATHEXT: process.env.PATHEXT };
  const cmd = (action, hooks = {}) => spawnSync(process.execPath, [cli, '--docker', action], {
    cwd: a, encoding: 'utf8', env: { ...env, ...hooks }
  });
  assert.match(cmd('setup').stderr, /Orca setup/);
  assert.match(cmd('test').stderr, /setup/);
  const hook = { ORCA_ROOT_PATH: repo, ORCA_WORKTREE_PATH: a };
  if (['docker', 'docker.exe', 'docker.cmd', 'docker.bat'].some(f => fs.existsSync(path.join(env.PATH, f)))) return;
  const result = cmd('setup', hook);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Docker CLI unavailable/);
  assert.deepEqual(JSON.parse(cmd('list').stdout), []);
});

test('failed reservation can be archived and purged after checking Docker', t => {
  const { a, run, engine } = sandbox(t);
  const failed = { ...engine, create() { throw new Error('image unavailable'); } };
  assert.throws(() => run(a, 'setup', { engine: failed }), /image unavailable/);
  const [{ id }] = run(a, 'list');
  assert.equal(run(a, 'archive').pending, true);
  assert.throws(() => run(a, 'purge', { id, engine: { ...engine, find() { throw new Error('unknown'); } } }), /unknown/);
  assert.equal(run(a, 'purge', { id }).purged, true);
  assert.deepEqual(run(a, 'list'), []);
});

test('registered worktrees get independent stores, archive retains data and purge is scoped', t => {
  const { a, b, dbs, run } = sandbox(t);
  const first = run(a, 'setup');
  const other = run(b, 'setup');
  assert.notEqual(first.id, other.id);
  assert.equal(run(a, 'setup').id, first.id);
  assert.equal(dbs.size, 2);
  assert.equal(run(a, 'sql', { input: 'SELECT 1' }), first.id + 'SELECT 1');
  assert.throws(() => run(a, 'purge', { id: first.id }), /running/i);
  run(a, 'archive');
  assert.equal(run(a, 'status').running, false);
  assert.throws(() => run(a, 'sql'), /stopped/i);
  assert.equal(run(b, 'status').running, true);
  assert.equal(run(a, 'resume', { hookPath: undefined }).id, first.id);
  run(a, 'archive');
  assert.throws(() => run(b, 'purge', { id: first.id }), /owning worktree/);
  run(a, 'purge', { id: first.id });
  assert.equal(dbs.size, 1);
  assert.equal(run(b, 'status').running, true);
  assert.notEqual(run(a, 'setup').id, first.id);
});

test('refuse primary, mismatched hook, skipped setup, missing or foreign resource', t => {
  const { a, b, repo, run, dbs } = sandbox(t);
  assert.throws(() => run(repo, 'setup'), /primary/i);
  assert.throws(() => run(a, 'setup', { hookPath: undefined }), /Orca setup/);
  assert.throws(() => run(a, 'resume'), /setup/);
  assert.throws(() => run(a, 'setup', { hookPath: b }), /mismatch/i);
  assert.throws(() => run(a, 'setup', { root: b }), /mismatch/i);
  assert.throws(() => run(a, 'sql'), /setup/i);
  const { id } = run(a, 'setup');
  dbs.set(id, { owner: 'foreign', running: true });
  for (const action of ['setup', 'sql', 'archive', 'purge']) {
    assert.throws(() => run(a, action, { id }), /ownership/i);
  }
  assert.equal(dbs.get(id).running, true);
  dbs.delete(id);
  assert.throws(() => run(a, 'setup'), /missing/i);
});

test('interrupted creation retains ownership and recovers the same ID', t => {
  const { a, run, dbs, engine } = sandbox(t);
  const interrupted = { ...engine, create(id) { engine.create(id); throw new Error('interrupted'); } };
  assert.throws(() => run(a, 'setup', { engine: interrupted }), /interrupted/);
  const [pending] = run(a, 'list');
  assert.equal(pending.key, null);
  assert.throws(() => run(a, 'sql'), /incomplete/);
  const recovery = { ...engine, find: id => dbs.has(id) ? id : null,
    create() { throw new Error('duplicate creation'); } };
  assert.equal(run(a, 'setup', { engine: recovery }).id, pending.id);
});

test('reused path receives fresh identity and cannot purge active instance', t => {
  const { a, git, repo, add, run } = sandbox(t);
  const old = run(a, 'setup');
  run(a, 'archive');
  git('-C', repo, 'worktree', 'remove', a);
  add('one with spaces');
  assert.notEqual(run(a, 'setup').id, old.id);
  assert.equal(run(a, 'list').length, 2);
  run(a, 'purge', { id: old.id });
  assert.equal(run(a, 'status').running, true);
});

test('readiness failures are recoverable without a second container', t => {
  const { a, run, dbs, engine } = sandbox(t);
  const broken = { ...engine, ready() { throw new Error('offline'); } };
  assert.throws(() => run(a, 'setup', { engine: broken }), /offline/);
  assert.throws(() => run(a, 'sql', { engine: broken }), /offline|ready/);
  run(a, 'setup');
  assert.equal(dbs.size, 1);
});

test('consumer detects wrong position and dropped context independently', () => {
  const { args, context } = fixture;
  checkDelivery({ args, context }, true);
  checkDelivery({ args }, false);
  assert.throws(() => checkDelivery({ args, context: null }, true), /context/);
  assert.throws(() => checkDelivery({ args: [args[1], args[0], args[2]], context }, true), /arguments/);
});

test('real MySQL round trip in two isolated stores', { skip: process.env.ECC_RUN_MYSQL !== '1' }, t => {
  const { a, b, run } = sandbox(t);
  const call = (cwd, action, opts) => run(cwd, action, { engine: docker, ...opts });
  const created = new Map();
  try {
    for (const cwd of [a, b]) created.set(cwd, call(cwd, 'setup').id);
    call(a, 'test');
    call(a, 'sql', { input: 'CREATE TABLE probe(id INT);' });
    assert.equal(call(b, 'sql', { input: "SHOW TABLES LIKE 'probe';" }), '');
  } finally {
    for (const [cwd, id] of created) {
      call(cwd, 'archive');
      call(cwd, 'purge', { id });
    }
  }
});

test('Orca API setup guards scope, preserves files and maps all SQL roles', t => {
  const { prepare } = require('../worktree-db/edutalk');
  const { a, b, repo, run, engine } = sandbox(t);
  const env = path.join(a, '.env');
  const tree = { here: a, primary: repo };
  const check = () => prepare(tree, repo, path.dirname(a), {});
  assert.throws(() => prepare(tree, b, path.dirname(a), {}), /scope/);
  assert.throws(() => prepare(tree, repo, b, {}), /scope/);
  assert.throws(check, /ignored/);
  fs.writeFileSync(path.join(a, '.gitignore'), '.env\n');
  assert.throws(() => prepare(tree, repo, path.dirname(a), { DATABASE_URL: 'x' }), /override/);
  const alternate = path.join(a, '.env.testing');
  fs.writeFileSync(alternate, '');
  assert.throws(check, /override/);
  fs.unlinkSync(alternate);
  const login = { database: 'testdb', user: 'testuser', password: require('node:crypto').randomUUID() };
  const setup = () => run(a, 'setup', { engine: { ...engine, login: () => login },
    prepare: current => prepare(current, repo, path.dirname(a), {}) });
  assert.throws(() => run(a, 'setup', { engine: { ...engine, login: () => login },
    prepare: () => () => { throw new Error('Write failed'); } }), /Write failed/);
  assert.equal(run(a, 'list')[0].key, null);
  assert.ok(!JSON.stringify(setup()).includes(login.password));
  const content = fs.readFileSync(env, 'utf8');
  const vars = Object.fromEntries(content.trim().split('\n').map(line => line.split('=')));
  for (const suffix of ['', '_READ', '_OLD']) {
    assert.equal(vars['DB_HOST' + suffix], '127.0.0.1');
    assert.equal(vars['DB_DATABASE' + suffix], login.database);
    assert.ok(vars['DB_PASSWORD' + suffix] === login.password);
  }
  assert.equal(vars.ACTIVITY_LOGGER_DB_DATABASE, login.database);
  assert.equal(vars.MONGODB_HOST_CITIME, 'mongodb://127.0.0.1:1');
  assert.equal(vars.REDIS_PORT, '1');
  setup();
  assert.ok(fs.readFileSync(env, 'utf8') === content);
  fs.appendFileSync(env, 'DB_HOST=other\n');
  assert.throws(setup, /modified/);
  assert.ok(fs.readFileSync(env, 'utf8').endsWith('DB_HOST=other\n'));
  fs.linkSync(env, path.join(a, 'duplicate'));
  assert.throws(check, /unsafe/);
});

test('local MySQL: two worktrees, actual grants, fresh reads, archive and purge', {
  skip: !process.env.ECC_TEST_LARAGON_CLIENT
}, t => {
  const { configure, localEngine } = require('../worktree-db/mysql-local');
  const { a, b, repo, run } = sandbox(t);
  const config = path.join(path.dirname(repo), 'local.json');
  configure(config, process.env.ECC_TEST_LARAGON_CLIENT);
  const engine = localEngine(config);
  const call = (cwd, action, extra = {}) => run(cwd, action, { engine, ...extra });
  try {
    const cp = require('node:child_process');
    const original = cp.spawnSync;
    const interrupt = t.mock.method(cp, 'spawnSync', (exe, args, options) => {
      if (options?.input?.startsWith('CREATE DATABASE ')) return { status: 1, stderr: 'ERROR 9999' };
      return original(exe, args, options);
    });
    try {
      assert.throws(() => call(a, 'setup'), /9999/);
    } finally {
      interrupt.mock.restore();
    }
    const [pending] = call(a, 'list');
    assert.equal(pending.key, null);
    for (const cwd of [a, b]) {
      call(cwd, 'setup');
    }
    const first = call(a, 'status');
    assert.equal(first.id, pending.id);
    const second = call(b, 'status');
    assert.notEqual(first.database, second.database);
    assert.notEqual(first.user, second.user);
    assert.throws(() => run(a, 'status'), /provider/i);
    assert.equal(call(a, 'test').droppedContext, 'detected');
    assert.equal(call(a, 'sql', { input: 'SHOW TABLES' }), '');
    assert.throws(() => call(a, 'sql', { input: 'DROP PROCEDURE ecc_owner' }), /1370|1044/);
    call(a, 'sql', { input: 'CREATE TABLE testvalue(n INT); INSERT INTO testvalue VALUES (42);' });
    assert.equal(call(a, 'setup').id, first.id);
    assert.equal(call(a, 'sql', { input: 'SELECT n FROM testvalue' }), '42');
    assert.throws(() => call(b, 'sql', { input: 'SELECT n FROM ' + first.database + '.testvalue' }), /1142|1044/);
    assert.equal(call(b, 'sql', { input: "SHOW TABLES LIKE 'testvalue'" }), '');
    assert.throws(() => call(a, 'purge', { id: first.id }), /running/i);
    call(a, 'archive');
    assert.throws(() => call(a, 'sql', { input: 'SELECT 1' }), /stopped/i);
    assert.equal(call(b, 'status').running, true);
    call(a, 'resume');
    assert.equal(call(a, 'sql', { input: 'SELECT n FROM testvalue' }), '42');
    const bad = path.join(path.dirname(repo), 'wrong.json');
    fs.writeFileSync(bad, JSON.stringify({ ...JSON.parse(fs.readFileSync(config)), uuid: '00000000-0000-0000-0000-000000000000' }));
    assert.throws(() => run(a, 'status', { engine: localEngine(bad) }), /target|1242|configuration/i);
  } finally {
    const failures = [];
    for (const { here, id } of call(a, 'list')) {
      try {
        call(here, 'archive');
        call(here, 'purge', { id });
        assert.equal(engine.find(id), null);
      } catch (error) {
        failures.push(id + ': ' + error.message);
      }
    }
    assert.deepEqual(failures, []);
  }
});

test('Windows launcher install is repeatable, does not overwrite a changed launcher', {
  skip: process.platform !== 'win32'
}, t => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'ecc-launcher-'));
  t.after(() => fs.rmSync(home, { recursive: true, force: true }));
  const cli = require.resolve('../worktree-db/cli');
  const run = (...args) => spawnSync(process.execPath, [cli, ...args], {
    encoding: 'utf8', env: { ...process.env, USERPROFILE: home, HOME: home }
  });
  const launcher = path.join(home, '.personal-ecc', 'worktree-db', 'worktree-db.cmd');
  assert.equal(run('install-launcher').stdout.trim(), launcher);
  assert.equal(run('install-launcher').status, 0);
  assert.match(run('--help').stdout, /configure/);
  assert.match(run('purge').stderr, /Invalid arguments/);
  assert.match(run('status').stderr, /Configure/);
  fs.writeFileSync(launcher, 'user content');
  assert.equal(run('install-launcher').status, 1);
  assert.equal(fs.readFileSync(launcher, 'utf8'), 'user content');
});
