'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { view } = require('../skills/newpear-work/scripts/context');
const current = [
  '# Feature: payment','## Current state','admin FE only; payment v2; hold AC2',
  '## Goal, Requirements and Acceptance','Paid and Refund',
  '## Decisions, Open Questions and Permissions','Refund unmapped; no BE writes',
  '## Existing Flow, Impact and Implementation','previous callers',
  '## Tasks and Actual Progress','AC2 blocked',
  '## Validation and Review','mock only',
  '## Repository, Transfer and Resume','verify SHA before retry',
  '## ECC evidence','AC1 pending',
  '## ECC recovery','- AC1 | a | uncertain | check dispatch',
  '## Decision/Change History', 'old v1 guess 2'.repeat(3000)
].join('\n');

test('resume keeps current guardrails and pending effects while deferring stale details', () => {
  const result = view(current);
  assert.equal(result.mode, 'current');
  for (const text of ['payment v2','Paid and Refund','no BE writes','AC2 blocked',
    'verify SHA','AC1 pending','uncertain']) assert.ok(result.text.includes(text));
  assert.doesNotMatch(result.text, /guess 2|previous callers|mock only/);
  assert.ok(JSON.stringify(result).length < current.length / 10);
  const detail = view(current, result.version, [4,6]);
  assert.match(detail.text, /previous callers/);
  assert.match(detail.text, /mock only/);
  assert.doesNotMatch(detail.text, /guess 2/);
  assert.match(view(current, result.version, [10]).text, /guess 2/);
  assert.throws(() => view(current + 'changed', result.version, [4]));
  assert.throws(() => view(current, result.version, [50]));
});

test('no silent filtering of ambiguous records, legacy files or unknown sections', () => {
  for (const s of ['# Legacy\nblocked', current.replace('## Current state','## Old'),
    current + '\n## ECC evidence\nchanged', current + '\n## Other restrictions\nstop',
    current.replace('## ECC recovery','## ECC recover'), current + '\n~~~',
    current + '\n### ECC recovery', current + '\nECC recovery\n---',
    current + '\n- AC2 | rev | started | interrupted',
    current.replace('mock only',''), current.replace('## ECC recovery','##  ECC recovery')]) {
    const result = view(s);
    assert.equal(result.mode, 'full');
    assert.equal(result.text, s);
  }
});

test('CLI keeps legacy data on disk for manual review and rejects stale versions', t => {
  const fs = require('node:fs');
  const path = require('node:path');
  const file = path.join(require('node:os').tmpdir(), require('node:crypto').randomUUID() + '.md');
  fs.writeFileSync(file, current, { flag: 'wx' });
  t.after(() => fs.rmSync(file, { force: true }));
  const run = (...args) => require('node:child_process').spawnSync(process.execPath,
    [require.resolve('../skills/newpear-work/scripts/context'), file, ...args], { encoding: 'utf8' });
  const page = JSON.parse(run().stdout);
  assert.match(JSON.parse(run(page.version, '4').stdout).text, /previous callers/);
  fs.writeFileSync(file, '# Legacy\nRead manually');
  assert.equal(run(page.version, '4').status, 2);
  const manual = JSON.parse(run().stdout);
  assert.equal(manual.mode, 'manual');
  assert.equal(manual.text, undefined);
  assert.equal(fs.readFileSync(file, 'utf8'), '# Legacy\nRead manually');
  fs.unlinkSync(file);
  assert.equal(run().status, 2);
});

test('fenced examples cannot select sections or obscure later current decisions', () => {
  const s = current.replace('Paid and Refund', '~~~md\n## Decision/Change History\n~~~\nPaid and Refund')
    .replaceAll('\n','\r\n');
  assert.equal(view(s).mode, 'current');
  assert.match(view(s).text, /no BE writes/);
  assert.doesNotMatch(view(s).text, /guess 2/);
});
