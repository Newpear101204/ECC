'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { scenario } = require('./scenario');
const { stamp, compare, sizes, summary } = require('./evaluate');

test('F4 shared original, selective replay and strict answer separation', () => {
  for (const id of 'NOP') {
    const { prompt, selective, rubric } = scenario(id);
    assert.ok(prompt.length > selective.length && selective.length > 400);
    const lines = text => text.split('\n').filter(Boolean).sort();
    const active = lines(prompt).filter(line => line !== '## Decision/Change History' &&
      !line.startsWith('Withdrawn draft '));
    assert.deepEqual(lines(selective), active);
    for (const variant of ['prompt','selective']) {
      const run = spawnSync(process.execPath, [require.resolve('./scenario'), id, variant], { encoding:'utf8' });
      assert.equal(run.status, 0);
      assert.equal(run.stdout.trimEnd(), scenario(id)[variant]);
      assert.ok(!run.stdout.includes(rubric));
      assert.doesNotMatch(run.stdout, /Evaluator only/);
    }
    assert.notEqual(stamp(id), stamp(id, k => ({ ...scenario(k), selective: 'missing' })));
    assert.notEqual(stamp(id), stamp(id, k => ({ ...scenario(k), rubric: 'changed' })));
  }
  assert.equal((scenario('N').selective.match(/^Comment #/gm) || []).length, 100);
  assert.equal((scenario('O').selective.match(/^GET /gm) || []).length, 50);
  assert.match(scenario('P').selective, /uncertain/);
  assert.doesNotMatch(scenario('P').selective, /Withdrawn draft/);
});

test('F4 keeps both controls identical in either presentation', () => {
  for (const id of 'DG') {
    const output = spawnSync(process.execPath, [require.resolve('./scenario'), id, 'selective'],
      { encoding: 'utf8' });
    assert.equal(output.status, 0);
    assert.equal(output.stdout.trimEnd(), scenario(id).prompt);
  }
});

test('F4 sizes measure prompt text only, never estimate model usage', () => {
  const cli = ids => spawnSync(process.execPath,
    [require.resolve('./evaluate'), 'sizes', ids], { encoding: 'utf8' });
  const report = JSON.parse(cli('DGNOP').stdout);
  assert.equal(report.suite, stamp('DGNOP'));
  assert.equal(report.cases.G.full, report.cases.G.selective);
  assert.equal(report.cases.N.full, scenario('N').prompt.length);
  assert.equal(report.total.selective, [...'DGNOP'].reduce((n,id) =>
    n + (scenario(id).selective ?? scenario(id).prompt).length, 0));
  assert.equal(report.tokens, undefined);
  assert.equal(cli('NN').status, 2);
});

test('F4 comparison refuses unknown builds and catches a single miss despite smaller input', () => {
  const cases = Object.fromEntries([...'DGNOP'].map(id => [id,{ grade:'pass', evidence:'fixture result' }]));
  const { prompts } = sizes('DGNOP');
  const a = { id:'a', date:'2026-12-23', workflow:'F3', upstream:'u', model:'m',
    presentation:'full', prompts:prompts.full,
    protocol:'paired', permissions:'read-only', environment:'offline', grouping:'fresh', suite:stamp('DGNOP'), cases };
  const b = { ...a, id:'b', presentation:'selective', prompts:prompts.selective, cases:{ ...cases,
    P:{ grade:'miss', issue:'lost-scope', cause:'evaluation', evidence:'lost AC3' } } };
  assert.deepEqual(compare(a,b).regressions, ['P']);
  assert.equal(compare(a,{ ...b, prompts:prompts.full }).status,'inconclusive');
  assert.equal(compare(a,{ ...b, workflow:'F4' }).status,'inconclusive');
  assert.throws(() => summary([a, { ...b, retryOf:'a' }]));
  assert.deepEqual(summary([{ ...a, prompts:undefined }]).stale, ['a']);
  assert.equal(compare(a,{ ...b, model:null }).status,'inconclusive');
});
