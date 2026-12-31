'use strict';

// R1 reads a fixed byte prefix. No provider calls, transcript copies or session selector.
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const { createHash } = require('node:crypto');
const { TextDecoder } = require('node:util');

const { observeTool, summarize } = require('./tool-outcomes');
const PAGE = 20;
const LIMIT = 16 * 1024 * 1024;
const decoder = new TextDecoder('utf-8', { fatal: true });

function check(ok, code) {
  if (!ok) throw Object.assign(new Error(code), { reason: code });
}

function options(args) {
  const opts = {};
  for (let i = 0; i < args.length; i += 2) {
    const flag = args[i];
    const value = args[i + 1];
    check(['--page', '--bytes', '--digest'].includes(flag) &&
      !Object.hasOwn(opts, flag.slice(2)), 'invalid-options');
    if (flag === '--digest') {
      check(/^[a-f0-9]{64}$/.test(value), 'invalid-digest');
      opts.digest = value;
    } else {
      check(/^[1-9]\d*$/.test(value) && Number.isSafeInteger(Number(value)), 'invalid-number');
      opts[flag.slice(2)] = Number(value);
    }
  }
  check(args.length === 0 || (opts.page && opts.bytes && opts.digest), 'snapshot-required');
  return opts;
}

async function locate() {
  const id = process.env.CODEX_THREAD_ID;
  check(/^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(id), 'no-current-thread');
  const home = process.env.CODEX_HOME || path.join(os.homedir(), '.codex');
  check(path.isAbsolute(home), 'invalid-home');
  const root = path.join(await fs.realpath(home), 'sessions');
  const matches = [];
  async function visit(dir, depth) {
    check((await fs.realpath(dir)) === dir, 'redirected-directory');
    for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
      const target = path.join(dir, entry.name);
      if (depth < 3 && (depth ? /^\d{2}$/ : /^\d{4}$/).test(entry.name) && entry.isDirectory()) {
        await visit(target, depth + 1);
      } else if (depth === 3 && entry.name.startsWith('rollout-') && entry.name.endsWith('-' + id + '.jsonl')) {
        check(entry.isFile(), 'unsafe-source');
        matches.push(target);
      }
    }
  }
  await visit(root, 0);
  check(matches.length === 1, matches.length ? 'ambiguous-thread' : 'history-unavailable');
  const file = matches[0];
  check(await fs.realpath(file) === file, 'redirected-source');
  return { file, id };
}

function sanitize(text) {
  const secret = /password|passwd|secret|authorization|bearer\s|token\b|api[ _-]?key|cookie\s*[:=]|-----BEGIN|:\/\/|@|\d{7}|[\w-]{32}|(?:[a-z]:\\|\/)(?:users|home)\b|mật khẩu/iu;
  const sensitive = /\b(?:pwd|passphrase|otp|pin|credential|access[_ -]?key)\b|(?:\d[ .()-]{0,3}){9}\d|mã xác thực/iu;
  if (secret.test(text) || sensitive.test(text) || /<image\b/iu.test(text)) {
    return { text: '[withheld]', withheld: true };
  }
  const clean = text.replace(/[\p{Cc}\p{Cf}]/gu, ch => ch === '\n' || ch === '\t' ? ch : ' ');
  if (clean.length <= 1600) return { text: clean };
  return { text: clean.slice(0, 790) + '\n[omitted]\n' + clean.slice(-790), clipped: true };
}

function withoutImageWrappers(content) {
  const kept = [];
  for (let i = 0; i < content.length; i++) {
    const part = content[i];
    if (part?.type === 'input_text' && typeof part.text === 'string' &&
        /^<image name=\[Image #\d+\] path="[^"\r\n]+">$/.test(part.text.trim()) &&
        content[i + 1]?.type === 'input_image' && content[i + 2]?.type === 'input_text' &&
        typeof content[i + 2].text === 'string' && content[i + 2].text.trim() === '</image>') {
      kept.push(content[i + 1]);
      i += 2;
    } else kept.push(part);
  }
  return kept;
}

function message(state, payload, timestamp) {
  const { role, content } = payload;
  if (role !== 'user' && role !== 'assistant') return;
  if (!Array.isArray(content)) { state.counts.malformed++; return; }
  const visible = role === 'user' ? withoutImageWrappers(content) : content;
  const parts = visible.filter(x => x?.type === (role === 'user' ? 'input_text' : 'output_text')
    && typeof x.text === 'string');
  const c = state.counts;
  const omittedParts = visible.length - parts.length;
  c.omittedParts += omittedParts;
  const raw = parts.map(x => x.text).join('\n');
  if (!raw.trim()) { c.empty++; return; }
  const safe = sanitize(raw);
  if (safe.withheld) c.withheld++;
  if (safe.clipped) c.clipped++;
  const index = c.user + c.assistant;
  c[role]++;
  if (state.page !== Math.floor(index / PAGE) + 1) return;
  const time = typeof timestamp === 'string' && /^\d{4}-\d\d-\d\dT/.test(timestamp) &&
    Number.isFinite(Date.parse(timestamp)) ? new Date(timestamp).toISOString() : null;
  state.items.push({ line: state.lines, role, time, segment: c.compactions, omittedParts, ...safe });
}

function countEvent(c, type) {
  if (type === 'task_started') c.started++;
  if (type === 'task_complete') c.completed++;
  if (type === 'turn_aborted') c.aborted++;
  if (type === 'thread_rolled_back') c.rollbacks++;
}

function record(state, row, id) {
  const p = row?.payload;
  if (state.lines === 1 || row?.type === 'session_meta') {
    check(state.lines === 1 && row?.type === 'session_meta' && p?.id === id, 'identity-mismatch');
    check(!p.forked_from_id, 'forked-thread');
    return;
  }
  const c = state.counts;
  if (!p || typeof p !== 'object' || typeof row.type !== 'string') { c.malformed++; return; }
  if (row.type === 'compacted') c.compactions++;
  if (row.type === 'event_msg') return countEvent(c, p.type);
  if (row.type !== 'response_item') return;
  if (p.type === 'message') message(state, p, row.timestamp);
  if (['function_call','custom_tool_call','function_call_output','custom_tool_call_output'].includes(p.type))
    observeTool(state, p);
}

function consume(state, line, id) {
  state.lines++;
  let row;
  try { row = JSON.parse(decoder.decode(line)); }
  catch {
    check(state.lines > 1, 'invalid-header');
    state.counts.malformed++;
    return;
  }
  record(state, row, id);
}

async function scan(handle, bytes, state, id) {
  const hash = createHash('sha256');
  let chunks = [], size = 0;
  for await (const block of handle.createReadStream({ start: 0, end: bytes - 1, autoClose: false })) {
    hash.update(block);
    state.bytes += block.length;
    let start = 0;
    while (start < block.length) {
      const end = block.indexOf(10, start);
      const part = block.subarray(start, end < 0 ? block.length : end);
      size += part.length;
      if (size <= LIMIT) chunks.push(part);
      if (end < 0) break;
      consume(state, size > LIMIT ? Buffer.alloc(0) : Buffer.concat(chunks, size), id);
      chunks = [];
      size = 0;
      start = end + 1;
    }
  }
  if (size) consume(state, size > LIMIT ? Buffer.alloc(0) : Buffer.concat(chunks, size), id);
  check(state.bytes === bytes && state.lines > 0, 'short-read');
  return hash.digest('hex');
}

async function read(opts) {
  const { file, id } = await locate();
  const handle = await fs.open(file, 'r');
  try {
    const stat = await handle.stat();
    const bytes = opts.bytes || stat.size;
    check(stat.isFile() && bytes > 0 && bytes <= stat.size, 'invalid-snapshot');
    const counts = { user: 0, assistant: 0, compactions: 0, malformed: 0, calls: 0, outputs: 0,
      started: 0, completed: 0, aborted: 0, rollbacks: 0, omittedParts: 0, empty: 0, withheld: 0, clipped: 0 };
    const state = { pairs:new Map(), counts, lines: 0, bytes: 0, page: opts.page, items: [] };
    const digest = await scan(handle, bytes, state, id);
    check(!opts.digest || digest === opts.digest, 'snapshot-changed');
    const pages = Math.ceil((counts.user + counts.assistant) / PAGE);
    check(!opts.page || opts.page <= pages, 'page-out-of-range');
    const partial = counts.malformed || counts.rollbacks || counts.empty || !pages;
    return { status: partial ? 'partial' : 'ok', bytes, digest, lines: state.lines, counts, pages, ...summarize(state, PAGE),
      ...(opts.page ? { page: opts.page, items: state.items, nextPage: opts.page < pages ? opts.page + 1 : null } : {}) };
  } finally { await handle.close(); }
}

module.exports = { sanitize, options };
if (require.main === module) {
  Promise.resolve().then(() => read(options(process.argv.slice(2))))
    .then(result => console.log(JSON.stringify(result)))
    .catch(error => {
      console.log(JSON.stringify({ status: 'blocked', reason: error.reason || 'read-failed' }));
      process.exitCode = 1;
    });
}
