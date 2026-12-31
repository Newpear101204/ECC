'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { command, repositories, destinations, buildRegistry, snapshot } = require('../integrations/orca');

const repo = Object.hasOwn(repositories, 'student-video-lesson') ? 'fixture-video' : 'student-video-lesson';
const drive = process.env.SystemDrive || 'C:';
const video = { kind: 'git', path: drive + '/edutalk/' + repo, id: 'video', defaultBranch: 'main' };
const admin = { kind: 'git', path: repositories.admin.path, id: 'admin1' };
const data = (...repos) => ({ repos, worktrees: [], truncated: false, totalCount: 0 });

test('inventory shows unconfigured Git roots without authorizing preview or delivery', () => {
  const fixture = data(video, admin, { ...video, path: drive + '/other', id: 'folder', kind: 'folder' });
  const rows = command(['--inventory'], fixture);
  assert.deepEqual(rows.filter(row => !row.configured).map(row => row.repo), [repo]);
  const found = rows.find(row => row.repo === repo);
  assert.equal(found.registered, true);
  assert.equal(found.path, video.path);
  assert.equal(found.id, video.id);
  assert.equal(found.live, null);
  assert.equal(found.beta, null);
  assert.equal(rows.find(row => row.repo === 'admin').registered, true);
  assert.equal(rows.find(row => row.repo === 'teacher').registered, false);
  const [decision] = command(['DEMO-42', 'feature', repo], fixture, assert.fail).rows;
  assert.equal(decision.status, 'hold');
  assert.match(decision.reason, /confirm.*live.*beta/i);
  assert.equal(decision.args, undefined);
  for (const live of [true, false]) assert.equal(destinations({ repos: [repo] }, live)[repo], null);
});

test('same name, path or selector never chooses a workspace', () => {
  for (const conflict of [
    { ...video, path: drive + '/other/ADMIN' },
    { ...video, displayName: 'Admin' },
    { ...video, path: admin.path.toUpperCase() + '/' },
    { ...video, id: admin.id },
  ]) {
    const fixture = data(admin, conflict);
    assert.equal(command(['--inventory'], fixture).find(row => row.configured && row.repo === 'admin').registered, false);
    const [decision] = command(['DEMO-42', 'bug', 'admin'], fixture, assert.fail).rows;
    assert.equal(decision.status, 'hold');
    assert.equal(decision.args, undefined);
  }
});

test('duplicate unconfigured names keep both candidates visible and unresolved', () => {
  const fixture = data(video, { ...video, id: 'other', path: drive + '/other/' + repo });
  const found = command(['--inventory'], fixture).filter(row => row.repo === repo);
  assert.equal(found.length, 2);
  assert.ok(found.every(row => !row.configured && !row.registered));
});

test('a partial repository list cannot establish unique identity', () => {
  assert.throws(() => snapshot(() => JSON.stringify({ ok: true, result: { repos: [admin], totalCount: 2 } })));
});

test('portable entries require unique names and roots and two explicit valid branches', () => {
  const row = { repo, path: 'edutalk/' + repo, live: 'release/live', beta: 'qa' };
  assert.deepEqual(buildRegistry([row])[repo], { live: row.live, beta: row.beta, path: video.path });
  for (const invalid of [{ beta: null }, { live: '' }, { live: '../branch' }, { beta: 'a b' },
    { path: '../other' }, { path: video.path }, { repo: '--option' }])
    assert.throws(() => buildRegistry([{ ...row, ...invalid }]));
  assert.throws(() => buildRegistry([row, { ...row, path: 'other/' + repo }]));
  assert.throws(() => buildRegistry([row, { ...row, repo: 'alias', path: row.path.toUpperCase() }]));
});
