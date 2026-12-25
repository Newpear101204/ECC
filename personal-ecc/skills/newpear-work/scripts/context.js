'use strict';

// Read-only navigation for the canonical feature template. Never establishes authority.
const fs = require('node:fs');
const { createHash } = require('node:crypto');
const active = [
  'Current state', 'Goal, Requirements and Acceptance',
  'Decisions, Open Questions and Permissions', 'Tasks and Actual Progress',
  'Repository, Transfer and Resume'
];
const optional = ['Existing Flow, Impact and Implementation', 'Validation and Review',
  'Decision/Change History', 'ECC evidence', 'ECC recovery'];

function sections(lines) {
  const result = [];
  let fence;
  for (const [i, line] of lines.entries()) {
    const marker = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
    if (fence) {
      if (marker && marker[1].startsWith(fence) && !marker[2].trim()) fence = null;
      continue;
    }
    if (marker) { fence = marker[1]; continue; }
    if (/^\s*(?:#{1,6}\s*)?ECC\s+(?:evidence|recovery)\b/i.test(line) &&
        !/^## ECC (?:evidence|recovery)$/.test(line)) return [];
    if (/^\s*[-*+]\s+[^|]+\|[^|]+\|\s*(?:started|uncertain|open:)/i.test(line) &&
        result.at(-1)?.title !== 'ECC recovery') return [];
    if (/^## /.test(line)) {
      const title = line.slice(3);
      if (![...active,...optional].includes(title) || result.some(s => s.title === title)) return [];
      result.push({ id: result.length + 1, title, start: i });
    } else if (/^\s*#{1,2}(?:\s|$)/.test(line) && result.length) return [];
  }
  if (fence || active.some(name => !result.some(s => s.title === name))) return [];
  return result.map((s, i) => ({ ...s, end: result[i+1]?.start ?? lines.length }));
}

function view(text, expected, ids = []) {
  const version = createHash('sha256').update(text).digest('hex');
  const lines = text.split(/\r?\n/);
  const index = sections(lines);
  if ((expected !== undefined && (expected !== version || !ids.length)) ||
      ids.some(id => expected !== version || !index.some(s => s.id === id)))
    throw Error('Restart from current record');
  if (!index.length) return { mode: 'full', version, text };
  const chunks = index.map(s => lines.slice(s.start, s.end).join('\n'));
  if (chunks.some(c => !c.slice(c.indexOf('\n') + 1).trim() || !c.includes('\n')))
    return { mode: 'full', version, text };
  const shown = index.filter(s => ids.length ? ids.includes(s.id) :
    active.includes(s.title) || s.title.startsWith('ECC '));
  const body = shown.map(s => chunks[s.id - 1]);
  if (!ids.length) body.unshift(lines.slice(0, index[0].start).join('\n'));
  return { mode: ids.length ? 'detail' : 'current', version,
    sections: index.map(({ id,title }) => ({ id,title, included: shown.some(s => s.id === id) })),
    text: body.join('\n') };
}

module.exports = { view };
if (require.main === module) {
  try {
    const [file, version, ...ids] = process.argv.slice(2);
    if (!file.endsWith('.md') || !fs.statSync(file).isFile()) throw Error();
    const result = view(fs.readFileSync(file, 'utf8'), version, ids.map(Number));
    console.log(JSON.stringify(result.mode === 'full'
      ? { mode: 'manual', action: 'Read original sections and reconcile before continuing.' }
      : result));
  } catch {
    console.error('Cannot select current sections. Reopen the trusted Markdown and reconcile.');
    process.exitCode = 2;
  }
}
