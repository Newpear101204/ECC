'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { randomBytes } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { exercise } = require('./fixture');

const validId = value => typeof value === 'string' && /^[a-f0-9]{32}$/.test(value);
const canonical = name => fs.realpathSync.native(path.resolve(name));

function checkout({ cwd, root, hookPath }) {
  const git = (...args) => execFileSync('git', args, {
    cwd, encoding: 'utf8', windowsHide: true, timeout: 15000,
    env: Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^GIT_/i.test(k)))
  });
  const here = canonical(cwd);
  const trees = git('worktree', 'list', '--porcelain', '-z').split('\0\0')
    .filter(Boolean).map(row => row.split('\0')[0].slice('worktree '.length));
  const primary = canonical(trees[0]);
  if (here === primary) throw new Error('Primary checkout is excluded.');
  if ((root && canonical(root) !== primary) || (hookPath && canonical(hookPath) !== here)) {
    throw new Error('Orca path mismatch.');
  }
  const metadata = canonical(git('rev-parse', '--absolute-git-dir').trimEnd());
  const common = canonical(git('rev-parse', '--path-format=absolute', '--git-common-dir').trimEnd());
  if (path.dirname(metadata) !== path.join(common, 'worktrees') ||
      !trees.slice(1).some(tree => fs.existsSync(tree) && canonical(tree) === here) ||
      canonical(path.join(here, '.git')) !== canonical(fs.readFileSync(path.join(metadata, 'gitdir'), 'utf8').trimEnd())) {
    throw new Error('Expected a registered linked worktree root.');
  }
  return { here, primary, marker: path.join(metadata, 'personal-ecc-db-id') };
}

function readRecord(state, id) {
  if (!validId(id)) throw new Error('Expected exact worktree DB identifier.');
  const file = path.join(state, id + '.json');
  const record = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (record.id !== id || (record.key !== null && !/^[a-f0-9]{32,64}$/.test(record.key)) ||
      typeof record.here !== 'string' || typeof record.marker !== 'string') {
    throw new Error('Invalid ownership record.');
  }
  return { file, record };
}

function reserve(state, tree, engine) {
  const id = randomBytes(16).toString('hex');
  const record = { ...tree, id, key: null, provider: engine.provider || 'docker' };
  fs.writeFileSync(path.join(state, id + '.json'), JSON.stringify(record), { flag: 'wx', mode: 0o600 });
  try {
    fs.writeFileSync(tree.marker, id, { flag: 'wx', mode: 0o600 });
  } catch (error) {
    fs.unlinkSync(path.join(state, id + '.json'));
    throw error;
  }
  return id;
}

function provision(engine, file, record) {
  const key = engine.recover ? engine.recover(record.id) : engine.find(record.id) || engine.create(record.id);
  const result = { ...record, key };
  verify(engine, result);
  const temp = file + '.' + randomBytes(8).toString('hex');
  fs.writeFileSync(temp, JSON.stringify(result), { flag: 'wx', mode: 0o600 });
  fs.renameSync(temp, file);
  return result;
}

function verify(engine, record) {
  if (!record.key) throw new Error('Setup incomplete. Retry the original Orca setup.');
  const actual = engine.inspect(record.key);
  if (!actual) throw new Error('Missing DB resource. Reconcile the local record before setup.');
  if (actual.owner !== record.id) throw new Error('Resource ownership mismatch.');
  return actual;
}

function matchProvider(engine, record) {
  if ((record.provider ?? 'docker') !== (engine.provider || 'docker')) throw new Error('DB provider mismatch.');
}

function purge({ state, id, engine, cwd }) {
  const { file, record } = readRecord(state, id);
  matchProvider(engine, record);
  const active = fs.existsSync(record.marker) && fs.readFileSync(record.marker, 'utf8') === id;
  const tree = active ? checkout({ cwd }) : null;
  if (active && Object.keys(tree).some(k => tree[k] !== record[k])) {
    throw new Error('Purge must run from the owning worktree before removal.');
  }
  const key = record.key || engine.find(id);
  if (key) {
    const resource = engine.verifyRemoval ? engine.verifyRemoval(key) : verify(engine, { ...record, key });
    if (resource?.owner !== id) throw new Error('Resource ownership mismatch.');
    if (resource.running) throw new Error('Cannot purge a running DB resource.');
    engine.remove(key);
  }
  if (active && fs.readFileSync(tree.marker, 'utf8') === id) fs.unlinkSync(tree.marker);
  fs.unlinkSync(file);
  return { id, purged: true };
}

function operate(action, options) {
  const { state, engine, input } = options;
  if (action === 'list') {
    return fs.readdirSync(state).filter(f => /^[a-f0-9]{32}\.json$/.test(f))
      .map(f => readRecord(state, f.slice(0, -5)).record);
  }
  if (action === 'purge') return purge(options);
  if (!['setup', 'resume', 'archive', 'status', 'sql', 'test'].includes(action)) throw new Error('Unknown action.');
  const tree = checkout(options);
  if (action === 'setup' && (!options.root || !options.hookPath)) {
    throw new Error('Orca setup requires both hook paths.');
  }
  const bind = action === 'setup' && options.prepare?.(tree);
  if (action === 'setup') engine.preflight?.();
  if (!fs.existsSync(tree.marker) && action !== 'setup') {
    if (action === 'archive') return { skipped: 'No worktree marker' };
    throw new Error('Run setup in the linked worktree first.');
  }
  const id = fs.existsSync(tree.marker) ? fs.readFileSync(tree.marker, 'utf8') : reserve(state, tree, engine);
  const { file, record } = readRecord(state, id);
  matchProvider(engine, record);
  if (Object.keys(tree).some(k => record[k] !== tree[k])) throw new Error('Worktree ownership mismatch.');
  if (action === 'archive' && !record.key) {
    // Provision persists the key before start. A pending allocation never started here.
    return { id, pending: true, next: 'Reconcile the reservation with list and purge.' };
  }
  // A failed environment write must not create or unlock a database.
  if (bind) bind(engine.login(id));
  const resolved = !record.key && action === 'setup' ? provision(engine, file, record) : record;
  const { key } = resolved;
  const { running } = verify(engine, resolved);
  const details = engine.describe?.(id) || {};
  if (action === 'status') return { id, running, ...details };
  if (action === 'archive') {
    if (running) engine.stop(key);
    return { id, running: false };
  }
  if (!running && !['setup', 'resume'].includes(action)) throw new Error('Stopped. Run resume first.');
  if (!running) engine.start(key);
  engine.ready(key);
  if (action === 'sql') return engine.sql(key, input);
  if (action === 'test') return exercise(sql => engine.sql(key, sql));
  return { id, ready: true, ...details };
}

function manage(action, options) {
  const { state } = options;
  fs.mkdirSync(state, { recursive: true, mode: 0o700 });
  const lock = path.join(state, '.lock');
  if (fs.existsSync(lock)) throw new Error('DB manager locked. Check for an active or interrupted command.');
  fs.mkdirSync(lock);
  try {
    return operate(action, options);
  } finally {
    fs.rmdirSync(lock);
  }
}

module.exports = { manage };
