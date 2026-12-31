'use strict';

// Read-only decisions for the supervising AI. Inputs never become commands.
const fs = require('node:fs');
const { compare } = require('./verify');
const { visibleLines, validId, missing } = require('./completion');

function triage(before, after) {
  if (!before || !after) return { status: 'missing-run', exit: 2 };
  // Validate both checksums before explaining a mismatch.
  compare(before, before);
  compare(after, after);
  if (before.project !== after.project) return { status: 'different-project', exit: 2 };
  if (before.environment !== after.environment) return { status: 'environment-drift', exit: 2 };
  const delta = compare(before, after);
  const old = new Map(before.rows.map((r) => [r.id, r]));
  const unverified = new Set(delta.unverified);
  const passed = (id) => !unverified.has(id) && old.get(id)?.status === 'passed';
  const regressionCandidates = delta.newFailures.filter(passed);
  const withoutPassingBaseline = delta.newFailures.filter((id) => !passed(id));
  const unstable =
    before.revision === after.revision
      ? after.rows
          .filter((r) => {
            const prev = old.get(r.id);
            return prev && (prev.status !== r.status || prev.cause !== r.cause);
          })
          .map((r) => r.id)
          .sort()
      : [];
  const drift = before.revision === after.revision && delta.added.length > 0;
  const incomplete = delta.exit === 2 || drift || unstable.length || withoutPassingBaseline.length;
  const failures = after.rows.some((r) => r.status === 'failed');
  return {
    regressionCandidates,
    withoutPassingBaseline,
    unstable,
    added: delta.added,
    sameSignature: delta.sameSignature,
    changedDiagnostic: delta.changedCause,
    missing: delta.missing,
    skipped: delta.skipped,
    unverified: delta.unverified,
    recovered: delta.recovered,
    status: incomplete ? 'investigate' : failures ? 'triage-required' : 'no-observed-failure',
    exit: incomplete ? 2 : failures ? 1 : 0,
  };
}

function requireFact(ok) {
  if (!ok) throw new Error('Invalid recovery record. Reconcile history before continuing.');
}

function advance(previous, rev, event, note) {
  requireFact(validId(rev) && !missing(rev) && !missing(note));
  const open = /^open:([1-9]\d*)(?::([\w.-]+))?$/.exec(event);
  if (!previous) {
    requireFact(open && Number.isSafeInteger(Number(open[1])) && (!open[2] || validId(open[2])));
    return { rev, review: open[2], remaining: Number(open[1]), reasons: [], action: 'investigate' };
  }
  const { action, remaining, reasons } = previous;
  const state = { ...previous, rev, started: false };
  const current = previous.rev === rev;
  if (event === 'uncertain') return { ...state, action: 'reconcile' };
  if (event === 'blocked') return { ...state, action: 'hold' };
  if (event === 'reconciled') {
    requireFact(!current || ['hold', 'reconcile', 'stop'].includes(action));
    return { ...state, action: 'recheck' };
  }
  if (event === 'changed') {
    requireFact(action === 'reconcile' && previous.started);
    return { ...state, action: 'recheck', started: false };
  }
  requireFact(current);
  if (event === 'stalled') return { ...state, action: 'stop' };
  if (event === 'ready') {
    requireFact(['investigate', 'recheck'].includes(action));
    const reason = note.toLowerCase().replace(/\s+/g, ' ');
    if (!remaining || reasons.includes(reason)) return { ...state, action: 'stop' };
    return { ...state, reasons: [...reasons, reason], action: 'repair' };
  }
  if (event === 'started') {
    requireFact(action === 'repair' && remaining > 0);
    return { ...state, action: 'reconcile', started: true, remaining: remaining - 1 };
  }
  requireFact(event === 'verified' && action === 'recheck');
  return { ...state, action: 'check-evidence' };
}

function looksLikeEvent(line, states, evidenceIds) {
  if (!/^[-*+]\s/.test(line)) return false;
  const [id, rev, event, note] = line.slice(2).split('|', 4).map((part) => part.trim());
  if (!event || !validId(id) || !validId(rev)) return false;
  if (/^open:\d/i.test(event)) return true;
  // Without a log, reserve only possible in-flight attempts for evidenced IDs.
  if (!states.has(id)) {
    return note !== undefined && evidenceIds.has(id) && /^(?:started|uncertain)$/i.test(event);
  }
  // A planning "ready" outside the log cannot authorize a repair.
  return /^(?:started|changed|verified|uncertain|blocked|reconciled|stalled)$/i.test(event);
}

function histories(markdown, evidenceIds = new Set()) {
  const states = new Map();
  const outside = [];
  let seen = false;
  let active = false;
  for (const line of visibleLines(markdown)) {
    if (/^#{1,6}\s*ECC\s+recovery\b/i.test(line)) {
      requireFact(!seen && line === '## ECC recovery');
      seen = true;
      active = true;
      continue;
    }
    if (/^#{1,2}\s/.test(line)) active = false;
    if (!active) {
      if (line) outside.push(line);
      continue;
    }
    if (!line) continue;
    const parts = line
      .slice(2)
      .split('|')
      .map((s) => s.trim());
    const [id, rev, event, note] = parts;
    requireFact(line.startsWith('- ') && parts.length === 4 && validId(id));
    const state = advance(states.get(id), rev, event, note);
    requireFact(state.review !== id);
    states.set(id, state);
  }
  requireFact(!seen || states.size);
  requireFact(!outside.some((line) => looksLikeEvent(line, states, evidenceIds)));
  return states;
}

function next(markdown, id, revision, confirmed = false) {
  const state = histories(markdown).get(id);
  requireFact(state && validId(revision) && !missing(revision));
  const proposed = state.rev === revision ? state.action : 'reconcile';
  const action = proposed === 'repair' && confirmed !== true ? 'confirm-scope' : proposed;
  return {
    id,
    action,
    remaining: state.remaining,
    review: state.review,
    exit: ['reconcile', 'stop', 'hold', 'confirm-scope'].includes(action) ? 2 : 0,
  };
}

function gaps(markdown, rows, revision) {
  const issues = [];
  const index = new Map(rows.map((r) => [r[0], r]));
  for (const [id, state] of histories(markdown, new Set(index.keys()))) {
    if (state.rev !== revision || state.action !== 'check-evidence')
      issues.push(id + ' recovery unresolved or stale');
    if (!['test', 'demo'].includes(index.get(id)?.[6]))
      issues.push(id + ' needs current behavioral evidence');
    if (state.review && index.get(state.review)?.[6] !== 'review')
      issues.push(id + ' missing review ' + state.review);
  }
  return issues;
}

if (require.main === module) {
  const [command, a, b, c, ...rest] = process.argv.slice(2);
  try {
    const read = (file) => fs.readFileSync(file, 'utf8');
    const confirmed = command === 'next' && rest.length === 1 && rest[0] === '--confirmed-in-scope';
    requireFact(!rest.length || confirmed);
    let decision;
    if (command === 'triage' && a && b && !c)
      decision = triage(JSON.parse(read(a)), JSON.parse(read(b)));
    else if (command === 'next' && a && b && c) decision = next(read(a), b, c, confirmed);
    else throw new Error();
    process.stdout.write(JSON.stringify(decision) + '\n');
    process.exitCode = decision.exit;
  } catch {
    process.stderr.write(
      'Hold: invalid or unavailable evidence. Use triage before.json after.json or next task.md ID revision.\n',
    );
    process.exitCode = 2;
  }
}

module.exports = { triage, next, gaps };
