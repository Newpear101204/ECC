'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test } = require('node:test');
const yaml = require('js-yaml');
const { setupPersonalEcc } = require('../setup');

test('personal profile installs coordinators alongside all standalone bug stages', t => {
  const repoRoot = path.resolve(__dirname, '../..');
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ecc-entrypoint-install-'));
  t.after(() => {
    assert.equal(path.dirname(path.resolve(root)), path.resolve(os.tmpdir()));
    assert.ok(path.basename(root).startsWith('ecc-entrypoint-install-'));
    fs.rmSync(root, { recursive: true, force: true });
  });
  const options = { repoRoot, codexHome: path.join(root, 'codex'), skillsDir: path.join(root, 'skills') };
  const preview = setupPersonalEcc({ ...options, dryRun: true });
  assert.ok(preview.skills.includes('newpear-work'));
  assert.ok(preview.skills.includes('ecc-view'));
  for (const name of ['newpear-fixbug', 'bug-intake', 'bug-diagnose', 'bug-plan', 'bug-fix', 'bug-review']) {
    assert.equal(preview.skills.filter(skill => skill === name).length, 1, name);
  }
  assert.equal(fs.existsSync(options.codexHome), false);
  const installed = setupPersonalEcc(options);
  assert.deepEqual(installed.skills, preview.skills);
  for (const name of ['newpear-work', 'ecc-view', 'newpear-fixbug']) {
    const source = path.join(repoRoot, 'personal-ecc/skills', name);
    const destination = path.join(options.skillsDir, name);
    assert.equal(fs.realpathSync(destination), fs.realpathSync(source));
    const body = fs.readFileSync(path.join(destination, 'SKILL.md'), 'utf8');
    const frontmatter = yaml.load(body.match(/^---\r?\n([\s\S]*?)\r?\n---/)[1]);
    assert.equal(frontmatter.name, name);
    if (name === 'newpear-work' || name === 'newpear-fixbug') {
      const link = body.match(/\]\(([^)]+phase-coordination\.md)#fresh-context-for-every-subagent\)/);
      assert.ok(link, name + ' must route to the shared dispatch policy');
      const policy = path.resolve(fs.realpathSync(destination), link[1]);
      assert.equal(policy, path.join(repoRoot, 'personal-ecc/references/phase-coordination.md'));
      const shared = fs.readFileSync(policy, 'utf8');
      assert.match(shared, /^### Fresh context for every subagent\r?$/m);
      assert.match(shared, /fork_turns="none"/);
    }
    assert.equal(typeof frontmatter.description, 'string');
    const metadata = yaml.load(fs.readFileSync(path.join(destination, 'agents/openai.yaml'), 'utf8'));
    assert.ok(metadata.interface.default_prompt.includes(`$${name}`));
    assert.ok(metadata.interface.short_description.length >= 25 && metadata.interface.short_description.length <= 64);
    assert.notEqual(metadata.policy?.allow_implicit_invocation, false);
  }
  assert.equal(setupPersonalEcc(options).changed, false);
});

test('rename retires only old links owned by this checkout', t => {
  const repoRoot = path.resolve(__dirname, '../..');
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'newpear-migration-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const options = { repoRoot, codexHome: path.join(root, 'codex'), skillsDir: path.join(root, 'skills') };
  fs.mkdirSync(options.skillsDir);
  const old = path.join(options.skillsDir, 'ecc-work');
  const foreign = path.join(options.skillsDir, 'ecc-retro');
  const type = process.platform === 'win32' ? 'junction' : 'dir';
  const legacy = path.join(options.codexHome, 'skills', 'bug-work');
  fs.mkdirSync(path.dirname(legacy), { recursive: true });
  fs.symlinkSync(path.join(repoRoot, 'personal-ecc/skills/bug-work'), legacy, type);
  fs.symlinkSync(path.join(repoRoot, 'personal-ecc/skills/ecc-work'), old, type);
  fs.symlinkSync(path.join(root, 'unrelated'), foreign, type);
  fs.mkdirSync(path.join(options.skillsDir, 'bug-work'));
  setupPersonalEcc({ ...options, dryRun: true });
  assert.ok(fs.lstatSync(old).isSymbolicLink());
  setupPersonalEcc(options);
  assert.equal(fs.lstatSync(old, { throwIfNoEntry: false }), undefined);
  assert.equal(fs.lstatSync(legacy, { throwIfNoEntry: false }), undefined);
  assert.ok(fs.lstatSync(foreign).isSymbolicLink());
  assert.ok(fs.statSync(path.join(options.skillsDir, 'bug-work')).isDirectory());
  assert.equal(setupPersonalEcc(options).changed, false);
});
