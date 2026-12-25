'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { setupPersonalEcc } = require('../setup');

test('retro is explicitly selected and resolves its references from an installed skill', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'retro installed '));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const options = { repoRoot: path.resolve(__dirname, '../..'), codexHome: path.join(root, 'codex'),
    skillsDir: path.join(root, 'skills') };
  const result = setupPersonalEcc(options);
  assert.equal(result.skills.filter(name => name === 'newpear-retro').length, 1);
  assert.equal(setupPersonalEcc(options).changed, false);
  const skill = path.join(options.skillsDir, 'newpear-retro');
  const read = file => fs.readFileSync(path.join(skill, file), 'utf8');
  assert.match(read('agents/openai.yaml'), /allow_implicit_invocation: false/);
  assert.match(read('agents/openai.yaml'), /\$newpear-retro/);
  for (const name of ['evaluation-rubric.md', 'report-template.md']) {
    assert.ok(read('SKILL.md').includes('references/' + name));
    assert.ok(read('references/' + name).length);
  }
  const script = path.join(skill, 'scripts', 'read-session.js');
  const run = (...args) => spawnSync(process.execPath, [script, ...args], {
    cwd: root, encoding: 'utf8', env: { CODEX_HOME: options.codexHome, CODEX_THREAD_ID: id }
  });
  let id = '';
  const blocked = run();
  assert.equal(blocked.status, 1);
  assert.equal(JSON.parse(blocked.stdout).status, 'blocked');
  id = '019b1234-5678-7890-abcd-001122334455';
  const dir = path.join(options.codexHome, 'sessions', '2026', '12', '25');
  fs.mkdirSync(dir, { recursive: true });
  const messages = Array.from({ length: 21 }, (_, i) => ({ type: 'response_item',
    payload: { type: 'message', role: 'user', content: [{ type: 'input_text', text: 'case ' + i }] } }));
  fs.writeFileSync(path.join(dir, 'rollout-2026-12-25T09-00-00-' + id + '.jsonl'),
    [{ type: 'session_meta', payload: { id } }, ...messages].map(row => JSON.stringify(row)).join('\n'));
  const summary = JSON.parse(run().stdout);
  assert.equal(summary.pages, 2);
  const page = n => JSON.parse(run('--page', String(n), '--bytes', String(summary.bytes),
    '--digest', summary.digest).stdout);
  assert.equal(page(1).nextPage, 2);
  assert.equal(page(2).items[0].text, 'case 20');
  assert.equal(page(2).nextPage, null);
});
