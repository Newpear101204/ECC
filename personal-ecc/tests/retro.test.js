'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const reader = path.resolve(__dirname, '../skills/newpear-retro/scripts/read-session.js');
const current = '019b1234-5678-7890-abcd-000000000001';
const other = '019b1234-5678-7890-abcd-000000000002';

function message(role, text) {
  const type = role === 'assistant' ? 'output_text' : 'input_text';
  return { type: 'response_item', payload: { type: 'message', role, content: [{ type, text }] } };
}

function fixture(t, rows, metadataId = current) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'newpear-retro-'));
  t.after(() => fs.rmSync(home, { recursive: true, force: true }));
  const directory = path.join(home, 'sessions', '2026', '12', '25');
  fs.mkdirSync(directory, { recursive: true });
  function write(thread, id, records) {
    const file = path.join(directory, `rollout-2026-12-25T10-00-00-${thread}.jsonl`);
    const lines = [{ type: 'session_meta', payload: { id } }, ...records];
    fs.writeFileSync(file, lines.map(row => typeof row === 'string' ? row : JSON.stringify(row)).join('\n') + '\n');
    return file;
  }
  const file = write(current, metadataId, rows);
  write(other, other, [message('user', 'foreign-marker')]);
  function run(...args) {
    const result = spawnSync(process.execPath, [reader, ...args], {
      cwd: home, encoding: 'utf8', timeout: 10000,
      env: { CODEX_HOME: home, CODEX_THREAD_ID: current, HOME: home, USERPROFILE: home }
    });
    assert.ifError(result.error);
    assert.doesNotMatch(result.stdout + result.stderr, /foreign-marker|hidden-marker|secret-marker/);
    return result;
  }
  function read(...args) {
    const result = run(...args);
    assert.equal(result.status, 0, result.stderr);
    return JSON.parse(result.stdout);
  }
  return { file, read, run };
}

test('retro counts visible messages once and pages only sanitized conversation text', t => {
  const { file, read } = fixture(t, [
    message('user', 'Xin chào'),
    { type: 'event_msg', payload: { type: 'user_message', message: 'Xin chào' } },
    { type: 'response_item', payload: { type: 'reasoning', summary: [{ text: 'hidden-marker' }] } },
    { type: 'response_item', payload: { type: 'function_call_output', output: 'hidden-marker' } },
    message('developer', 'hidden-marker'),
    { type: 'compacted', payload: { message: 'hidden-marker' } },
    message('assistant', 'password=secret-marker')
  ]);
  const summary = read();
  assert.equal(summary.status, 'ok');
  assert.equal(summary.bytes, fs.statSync(file).size);
  assert.equal(summary.counts.user, 1);
  assert.equal(summary.counts.assistant, 1);
  assert.equal(summary.counts.compactions, 1);
  assert.doesNotMatch(JSON.stringify(summary), /Xin chào/);
  const page = read('--page', '1', '--bytes', String(summary.bytes), '--digest', summary.digest);
  assert.deepEqual(page.items.map(({ line, role }) => [line, role]), [[2, 'user'], [8, 'assistant']]);
  assert.equal(page.items[0].text, 'Xin chào');
  assert.equal(page.nextPage, null);
});

test('retro pages a fixed byte snapshot without including later messages', t => {
  const rows = Array.from({ length: 21 }, (_, index) => message('user', `Lượt ${index}`));
  const { file, read, run } = fixture(t, rows);
  const snapshot = read();
  const bytes = String(snapshot.bytes);
  fs.appendFileSync(file, JSON.stringify(message('assistant', 'hidden-marker')) + '\n');
  assert.equal(run('--page', '1', '--bytes', bytes).status, 1);
  const first = read('--page', '1', '--bytes', bytes, '--digest', snapshot.digest);
  const last = read('--page', '2', '--bytes', bytes, '--digest', snapshot.digest);
  assert.equal(first.items.length, 20);
  assert.equal(first.nextPage, 2);
  assert.equal(last.nextPage, null);
  assert.deepEqual([...first.items, ...last.items].map(item => item.text),
    rows.map(row => row.payload.content[0].text));
});

test('retro flags malformed rows and retains valid messages on both sides', t => {
  const { read } = fixture(t, [message('user', 'before'), '{"hidden-marker"', message('assistant', 'after')]);
  const summary = read();
  assert.equal(summary.status, 'partial');
  assert.equal(summary.counts.user, 1);
  assert.equal(summary.counts.assistant, 1);
  const page = read('--page', '1', '--bytes', String(summary.bytes), '--digest', summary.digest);
  assert.deepEqual(page.items.map(item => item.line), [2, 4]);
});

test('retro refuses a matching filename with foreign session metadata', t => {
  const { file, run } = fixture(t, [message('user', 'foreign-marker')], other);
  for (const args of [[], ['--page', '1', '--bytes', String(fs.statSync(file).size)]]) {
    const result = run(...args);
    assert.ok(result.status > 0, 'expected a controlled failure');
    assert.doesNotMatch(result.stderr, /MODULE_NOT_FOUND/);
  }
});

test('retro rejects ambiguous sources, forks and rewritten snapshots', t => {
  const { file, read, run } = fixture(t, [message('user', 'word-a')]);
  const snapshot = read();
  const args = ['--page', '1', '--bytes', String(snapshot.bytes), '--digest', snapshot.digest];
  assert.equal(read(...args).items[0].text, 'word-a');
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('word-a', 'word-b'));
  assert.equal(JSON.parse(run(...args).stdout).reason, 'snapshot-changed');
  const duplicate = file.replace('T10-', 'T11-');
  fs.copyFileSync(file, duplicate);
  assert.equal(JSON.parse(run().stdout).reason, 'ambiguous-thread');
  fs.unlinkSync(duplicate);
  fs.writeFileSync(file, JSON.stringify({ type: 'session_meta', payload: { id: current, forked_from_id: other } }));
  assert.equal(JSON.parse(run().stdout).reason, 'forked-thread');
  fs.unlinkSync(file);
  assert.equal(JSON.parse(run().stdout).reason, 'history-unavailable');
});

test('retro retains intentional repeats but marks rollback and incomplete evidence', t => {
  const { read } = fixture(t, [message('user', 'again'), message('user', 'again'),
    { type: 'event_msg', payload: { type: 'thread_rolled_back' } },
    { type: 'response_item', payload: { type: 'message', role: 'user', content: [{ type: 'input_image' }] } }]);
  const result = read();
  assert.equal(result.counts.user, 2);
  assert.equal(result.counts.rollbacks, 1);
  assert.equal(result.counts.omittedParts, 1);
  assert.equal(result.status, 'partial');
});

test('R4 preserves safe questions next to Orca image envelopes without exposing paths or images', t => {
  const image = [
    { type: 'input_text', text: '<image name=[Image #1] path="C:/Users/hidden-marker/image.png">' },
    { type: 'input_image', image_url: 'hidden-marker' },
    { type: 'input_text', text: '</image>' }
  ];
  const withImage = text => {
    const row = message('user', text);
    row.payload.content.push(...image);
    return row;
  };
  const { read } = fixture(t, [withImage('Which workspace?'), withImage('pwd=secret-marker')]);
  const snapshot = read();
  const page = read('--page', '1', '--bytes', String(snapshot.bytes), '--digest', snapshot.digest);
  assert.equal(page.items[0].text, 'Which workspace?');
  assert.equal(page.items[0].omittedParts, 1);
  assert.equal(page.items[1].withheld, true);
  assert.equal(snapshot.counts.omittedParts, 2);
  assert.equal(snapshot.counts.withheld, 1);
});

test('R4 never emits stray image paths, including wrapper whitespace', t => {
  const row = message('user', 'Safe caption');
  const tag = { type: 'input_text', text: '<image name=[Image #2] path="D:/Clients/hidden-marker/image.png">' };
  row.payload.content.push(tag, { type: 'input_image' }, { type: 'input_text', text: '</image>\n' });
  const { read } = fixture(t, [row, message('user', tag.text)]);
  const s = read();
  const page = read('--page', '1', '--bytes', String(s.bytes), '--digest', s.digest);
  assert.equal(page.items[0].text, 'Safe caption');
  assert.equal(page.items[1].withheld, true);
});
