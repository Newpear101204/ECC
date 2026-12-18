'use strict';

const childProcess = require('node:child_process');
const { randomBytes } = require('node:crypto');

const image = 'mysql:8.4.5';
const label = 'personal-ecc.worktree';
function invoke(args, { input, env = {} } = {}) {
  const clean = Object.fromEntries(Object.entries(process.env).filter(([key]) =>
    !/^(DOCKER_|MYSQL_)/i.test(key)));
  const result = childProcess.spawnSync('docker', ['--context', 'default', ...args], {
    cwd: __dirname, encoding: 'utf8', timeout: 120000, windowsHide: true,
    input, env: { ...clean, ...env }
  });
  if (result.error?.code === 'ENOENT') throw new Error('Docker CLI unavailable. No fallback.');
  if (result.error || result.status !== 0) {
    throw new Error('Docker ' + args[0] + ' failed. Check local engine, image and resource state.');
  }
  return result.stdout.trimEnd();
}

function localOnly() {
  const endpoint = invoke(['context', 'inspect', 'default', '--format', '{{.Endpoints.docker.Host}}']);
  if (!['npipe:////./pipe/docker_engine', 'unix:///var/run/docker.sock'].includes(endpoint)) {
    throw new Error('Expected the default local Docker daemon.');
  }
}

function create(id) {
  localOnly();
  const key = invoke(['create', '--network', 'none', '--name', 'ecc-db-' + id,
    '--label', label + '=' + id, '--env', 'MYSQL_DATABASE=ecc_test',
    '--env', 'MYSQL_USER=ecc_test', '--env', 'MYSQL_PASSWORD', '--env', 'MYSQL_ROOT_PASSWORD',
    image], { env: { MYSQL_PASSWORD: randomBytes(32).toString('hex'),
      MYSQL_ROOT_PASSWORD: randomBytes(32).toString('hex') } });
  if (!/^[0-9a-f]{64}$/.test(key)) throw new Error('Invalid Docker response.');
  return key;
}

function find(id) {
  localOnly();
  const result = invoke(['ps', '-a', '--no-trunc', '--filter', 'label=' + label + '=' + id,
    '--format', '{{.ID}}']);
  if (result && !/^[a-f0-9]{64}$/.test(result)) throw new Error('Ambiguous DB ownership.');
  return result || null;
}

function inspect(key) {
  localOnly();
  const [info] = JSON.parse(invoke(['inspect', '--type', 'container', key]));
  const owner = info.Config.Labels?.[label];
  if (info.Id !== key || info.Name !== '/ecc-db-' + owner || info.Config.Image !== image ||
      info.HostConfig.NetworkMode !== 'none' || info.HostConfig.Privileged ||
      info.Mounts.length !== 1 || info.Mounts[0].Destination !== '/var/lib/mysql' ||
      info.Mounts[0].Type !== 'volume') throw new Error('Container isolation or identity mismatch.');
  return { owner, running: info.State.Running };
}

function sql(key, input) {
  if (typeof input !== 'string' || !input.trim()) throw new Error('Expected SQL on stdin.');
  return invoke(['exec', '-i', key, 'sh', '-c',
    'MYSQL_PWD="$MYSQL_PASSWORD" exec mysql --no-defaults --protocol=TCP --host=127.0.0.1 --user=ecc_test --database=ecc_test --batch --raw --skip-column-names --binary-mode --local-infile=0'], { input });
}

function ready(key) {
  const end = Date.now() + 90000;
  while (Date.now() < end) {
    try {
      if (sql(key, 'SELECT DATABASE(), SUBSTRING_INDEX(CURRENT_USER(),\'@\',1)') === 'ecc_test\tecc_test') return;
    } catch (error) {
      if (!error.message.startsWith('Docker exec failed')) throw error;
    }
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 1000);
  }
  throw new Error('MySQL readiness timeout. No fallback.');
}

const docker = { preflight: localOnly, find, create, inspect, ready, sql,
  start: key => invoke(['start', key]),
  stop: key => invoke(['stop', key]),
  remove: key => invoke(['rm', '--volumes', key]) };

module.exports = { docker };
