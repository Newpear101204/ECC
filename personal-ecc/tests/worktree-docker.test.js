'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const cp = require('node:child_process');
const { docker } = require('../worktree-db/docker');
const { exercise } = require('../worktree-db/fixture');

const key = '1'.repeat(64);
const owner = 'a'.repeat(32);
const local = 'npipe:////./pipe/docker_engine';
const ok = stdout => ({ status: 0, stdout });

test('no fallback to unavailable or remote engine', t => {
  const fake = t.mock.method(cp, 'spawnSync', () => ({ error: { code: 'ENOENT' } }));
  assert.throws(() => docker.create(owner), /unavailable/);
  fake.mock.mockImplementation(() => ok('tcp://example.invalid:2375'));
  assert.throws(() => docker.create(owner), /local Docker/);
  assert.equal(fake.mock.callCount(), 2);
});

test('isolated creation, identity checks and stdin-only SQL', t => {
  const fake = t.mock.method(cp, 'spawnSync', (_, args) => ok(args[2] === 'context' ? local : key));
  assert.equal(docker.create(owner), key);
  const [, argv, options] = fake.mock.calls[1].arguments;
  assert.equal(argv[argv.indexOf('--network') + 1], 'none');
  assert.ok(!argv.includes('-p') && !argv.includes('--publish'));
  assert.ok(!argv.join(' ').includes(options.env.MYSQL_PASSWORD));
  const info = {
    Id: key, Name: '/ecc-db-' + owner, State: { Running: true },
    Config: { Image: argv.at(-1), Labels: { 'personal-ecc.worktree': owner } },
    HostConfig: { NetworkMode: 'none' }, Mounts: [{ Destination: '/var/lib/mysql', Type: 'volume' }]
  };
  const inspect = data => fake.mock.mockImplementation((_, args) =>
    ok(args[2] === 'context' ? local : JSON.stringify([data])));
  inspect(info);
  assert.deepEqual(docker.inspect(key), { owner, running: true });
  fake.mock.mockImplementation((_, args) => ok(args[2] === 'context' ? local : key));
  assert.equal(docker.find(owner), key);
  docker.start(key);
  docker.stop(key);
  docker.remove(key);
  assert.deepEqual(fake.mock.calls.at(-1).arguments[1].slice(2), ['rm', '--volumes', key]);
  for (const change of [{ Id: 'other' }, { Mounts: [] }, { HostConfig: { NetworkMode: 'bridge' } }]) {
    inspect({ ...info, ...change });
    assert.throws(() => docker.inspect(key), /mismatch/);
  }
  fake.mock.mockImplementation(() => ok('ecc_test\tecc_test\n'));
  docker.ready(key);
  docker.sql(key, "SELECT 'example';");
  const [, exec, opts] = fake.mock.calls.at(-1).arguments;
  assert.ok(exec.includes(key));
  assert.equal(opts.input, "SELECT 'example';");
  assert.ok(!exec.join(' ').includes('example'));
  fake.mock.mockImplementation(() => ({ status: 1, stderr: 'sensitive detail' }));
  assert.throws(() => docker.sql(key, 'SELECT 1'), /^Error: Docker exec failed/);
  assert.throws(() => docker.sql(key, ''), /SQL/);
});

test('synthetic consumer accepts both representations and rejects a lost field', () => {
  const data = { template: { time: '09:42', code: 'CODE-17', customer_name: 'Synthetic Name' } };
  const rows = ['STRING\t' + JSON.stringify(data),
    'OBJECT\t' + JSON.stringify({ ...data, context: { version: 1 } }),
    'OBJECT\t' + JSON.stringify(data)];
  const calls = [];
  const query = sql => {
    calls.push(sql);
    if (sql.startsWith('SELECT')) return rows[Number(sql.at(-1)) - 1];
    return '';
  };
  assert.equal(exercise(query).droppedContext, 'detected');
  assert.match(calls.at(-1), /^DROP TABLE probe_/);
  assert.throws(() => exercise(sql => sql.endsWith('id=2') ? rows[2] : query(sql)), /context/);
  assert.match(calls.at(-1), /^DROP TABLE probe_/);
});
