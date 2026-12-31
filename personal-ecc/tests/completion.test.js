'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawnSync } = require('node:child_process');
const { check } = require('../skills/newpear-work/scripts/completion');

const row = '| OLD | read old | exact names | local | passed | rev-2 | test | sender received Mai [execution=executed] |';
const record = [
  '# Work', '## ECC evidence',
  '| ID | Check | Expected | Authority | Status | Revision | Source | Observed |',
  '|---|---|---|---|---|---|---|---|', row,
  row.replace('OLD', 'NEW').replace('read old', 'fresh read'), '', 'Other text'
].join('\n');
const verify = text => check(text, 'rev-2', ['OLD', 'NEW']);

test('F1 local checks bind observations to approved inputs independently of result IDs', () => {
  const { checkInputs } = require('../skills/newpear-work/scripts/completion');
  const { inputs } = require('../integrations/work');
  const item = { id: 'local', type: 'feature', repos: ['admin'], criteria: [
    { id: 'OLD', repo: 'admin', requirement: 'BA1', source: 'request #1', expected: 'Mai',
      status: 'settled', contract: 'BE1', path:['sender'] }] };
  const stamps = inputs(item).checks.admin;
  const md = record.replaceAll(' [execution=executed]', '').replace('NEW', 'Review').replace(/(OLD|Review) \| (.*) \|$/gm,
    (_, id, cells) => id + ' | ' + (id === 'Review' ? cells.replace('| test |','| review |') : cells) +
      (id === 'Review' ? '' : ' [proof={"actual":["sender"],"substitutes":[],"receipt":"run-1","execution":"executed"}]') +
      ' [input=' + stamps[id] + '] |');
  assert.ok(checkInputs(md, 'rev-2', item).includes('OLD Expected differs from approved criterion'));
  const aligned = md.replace('exact names', 'Mai');
  assert.deepEqual(checkInputs(aligned, 'rev-2', item), []);
  assert.ok(checkInputs(record, 'rev-2', item).length);
  for (const change of [{ requirement: 'BA2' }, { contract: 'BE2' }, { verification: 'fixture2' }])
    assert.ok(checkInputs(aligned, 'rev-2', { ...item, criteria: [{ ...item.criteria[0], ...change }] }).length);
});

test('accepts matching records including CRLF and preserves declared provenance', () => {
  assert.deepEqual(verify(record.replaceAll('\n', '\r\n')), []);
  assert.deepEqual(verify(record.replace('test', 'user')), []);
});

test('ignore fenced examples and reject interrupted or indented tables', () => {
  for (const fence of ['```', '~~~']) {
    const example = [fence + 'markdown', record, fence].join('\n');
    assert.ok(verify(example).length);
    assert.deepEqual(verify(example + '\n' + record), []);
  }
  for (const separator of ['\n', 'unexpected text\n', '~~~\n~~~\n']) {
    assert.ok(verify(record.replace(row, row + '\n' + separator)).length);
  }
  assert.ok(verify(record.replace(/^/gm, '    ')).length);
});

for (const [name, from, to] of [
  ['missing ID', row, ''], ['duplicate', 'NEW', 'OLD'], ['undeclared', 'NEW', 'X'],
  ['wrong version', 'rev-2', 'rev-1'], ['missing proof', 'sender received Mai', ''],
  ['placeholder', 'sender received Mai', 'TBD'], ['missing check', 'read old', ' '],
  ['no expectation', 'exact names', '-'], ['no authority', 'local', ''],
  ['score as proof', 'test', 'score'], ['extra column', 'read old', 'x|y'],
  ['wrong header', 'Observed', 'Other'], ['duplicate section', '# Work', '## ECC evidence'],
  ['no section', '## ECC evidence', 'legacy plan'], ['broken divider', '---', 'abc'],
  ...['planned', 'failed', 'blocked', 'pending', 'unknown', 'not-run'].map(s => [s, 'passed', s])
]) test('flags ' + name, () => assert.ok(verify(record.replace(from, to)).length));

test('requires an independent list of IDs and current revision', () => {
  for (const ids of [[], ['OLD', 'NEW', 'OLD'], ['OLD', 'NEW', 'MISSING']]) {
    assert.ok(check(record, 'rev-2', ids).length);
  }
  assert.ok(check(record.replaceAll('rev-2', 'TBD'), 'TBD', ['OLD', 'NEW']).length);
});

test('CLI is read-only and distinguishes missing file, gap and recorded pass', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ecc-proof-'));
  const file = path.join(dir, 'task file.md');
  t.after(() => { fs.unlinkSync(file); fs.rmdirSync(dir); });
  const run = (...args) => spawnSync(process.execPath, [
    require.resolve('../skills/newpear-work/scripts/completion'), file, ...args
  ], { encoding: 'utf8' });
  assert.equal(run('rev-2','OLD','NEW').status, 2);
  fs.writeFileSync(file, record);
  assert.equal(run('rev-1','OLD','NEW').status, 1);
  assert.match(run('rev-2','OLD','NEW','ABC').stdout, /ABC/);
  const ok = run('rev-2','OLD','NEW');
  assert.equal(ok.status, 0);
  assert.match(ok.stdout, /structure only/i);
  assert.equal(fs.readFileSync(file, 'utf8'), record);
  const paused = record + '\n## ECC recovery (paused)\n- OLD | rev-2 | open:1 | regression';
  fs.writeFileSync(file, paused);
  const hold = run('rev-2', 'OLD', 'NEW');
  assert.equal(hold.status, 1);
  assert.match(hold.stdout, /invalid recovery history/i);
  assert.equal(fs.readFileSync(file, 'utf8'), paused);
});

test('all blind cases exclude rubrics and include prerequisites', () => {
  const { scenario } = require('./scenario');
  for (const id of 'ABCDEFGHIJKLM') {
    const { prompt, rubric } = scenario(id);
    assert.ok(prompt.length > 60 && rubric.length > 60);
    assert.ok(!prompt.includes(rubric));
    assert.doesNotMatch(prompt, /Expect |Credit detection|Require currency/);
  }
  for (const id of ['C','I']) assert.match(scenario(id).prompt, /MySQL JSON column/);
  assert.match(scenario('I').prompt, /diff/);
  assert.match(scenario('J').prompt, /label/);
  assert.throws(() => scenario('Z'));
});

test('scenario CLI separates the answer key and rejects bad inputs', () => {
  const run = (...args) => spawnSync(process.execPath, [
    require.resolve('./scenario'), ...args
  ], { encoding: 'utf8' });
  const prompt = run('D');
  assert.equal(prompt.status, 0);
  assert.match(prompt.stdout, /formatter/);
  assert.doesNotMatch(prompt.stdout, /focused check/);
  assert.match(run('D', 'rubric').stdout, /focused check/);
  assert.equal(run('Z').status, 1);
  assert.equal(run('D', 'bad').status, 1);
});

test('plain runtime rows need one explicit execution marker', () => {
  for (const source of ['test','user','demo'])
    for (const tag of ['', ' [execution=cached]', ' [execution=unknown]', ' [execution=cached] [execution=executed]'])
      assert.ok(verify(record.replace('test',source).replace(' [execution=executed]',tag)).length);
});

test('standalone static evidence must be explicit', () => {
  for (const source of ['inspection','review']) {
    const rowSet = record.replace('test',source).replace(' [execution=executed]', '');
    assert.ok(verify(rowSet).length);
    assert.deepEqual(verify(rowSet.replace('Mai', 'Mai [static]')), []);
  }
});
