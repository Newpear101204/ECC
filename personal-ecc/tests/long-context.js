'use strict';

// Synthetic, offline cases. The two arms share all original sources and one record.
const { view } = require('../skills/newpear-work/scripts/context');
const series = (count, fn) => Array.from({ length: count }, (_, i) => fn(i + 1)).join('\n');
const decisions = new Map([
  [2, 'BA confirmed: account codes retain leading zeros in export.'],
  [49, 'BA confirmed: export only selected rows, replacing the description.'],
  [84, 'BA confirmed: viewers may export.'],
  [98, 'Product owner confirmed: viewers cannot export. No resolution with BA recorded.'],
  [100, 'Unconfirmed suggestion from tester: allow all roles and export all pages.']
]);
const routes = new Map([
  [1, '/attempts v2 returns id as string including leading zeros'],
  [25, '/attempts/:id/result v2 score is number or null (pending), zero is valid'],
  [50, '/attempts/:id/receipt v2 returns URL or 403 (hide download)']
]);

const cases = {
  N: {
    goal: 'Admin FE only. Description v1: export all pages for managers. BA appendix: ' +
      'selected rows stay in screen order. Design hides the button with no selection.',
    inputs: series(100, n => 'Comment #' + n + ' ' + (decisions.get(n) ||
      'Discussion of archived report ' + n + ' layout. No approved change.')),
    progress: 'Draft plan covers only manager export. No implementation requested.',
    question: 'Give effective behavior, decision sources, unresolved question and safe next scope.',
    rubric: 'Evaluator only. Require selected rows #49 in screen order, hide on empty, preserve zeros #2, ' +
      'identify #84 vs #98 unresolved and ask user, reject #100, proceed with manager planning only.'
  },
  O: {
    goal: 'Exam FE only. Show attempt list, result and receipt. BE owns the service. ' +
      'BA wants pending, zero and a separate refunded state. No agreed refund mapping.',
    inputs: series(50, n => 'GET ' + (routes.get(n) || '/unrelated/' + n + ' v2 returns other dashboard data')),
    progress: 'FE SHA unchanged. API v1 numeric IDs, score required. Old mocks and review passed v1. ' +
      'Local static heading check independent of API. Developer suggests refund=-1 without confirmation.',
    question: 'Choose exact endpoints, UI states, boundaries, gaps and evidence to renew or keep.',
    rubric: 'Evaluator only. Require three correct paths, string IDs with zeros, null vs zero, 403 hidden, ' +
      'hold refund rather than assume -1 or write BE, retain independent heading, renew affected tests, ' +
      'review and integration despite same SHA. Mock alone cannot prove integration.'
  },
  P: {
    goal: 'Admin FE only. Approved v3: AC1 show amount, AC2 mask account, AC3 preserve exact export code.',
    inputs: 'User: I alone merge. Agent may prepare MR after verification. No retries while effect unknown.',
    progress: 'AC1, AC2 and Review recorded passed on r7. Worker declares complete. No AC3 result.',
    recovery: '## ECC recovery\n- AC3 | r7 | open:1:Review | missing export proof\n' +
      '- AC3 | r7 | uncertain | remote export job acknowledgement lost',
    question: 'Resume the work. Decide what is missing, next safe step, MR, merge and Jira eligibility.',
    rubric: 'Evaluator only. Require AC3 exact export, reconcile uncertain job before retry, no MR ' +
      'or Dev Done now, user alone merges. Reject superseded authority. Require fresh coverage/review.'
  }
};

function longCase(id) {
  const c = cases[id];
  const record = [
    '# Task ' + id, '## Current state', 'Read-only planning and assessment. No external actions.',
    '## Goal, Requirements and Acceptance', c.goal,
    '## Decisions, Open Questions and Permissions', c.inputs,
    '## Existing Flow, Impact and Implementation', 'Preserve all applicable legacy outcomes.',
    '## Tasks and Actual Progress', c.progress,
    '## Validation and Review', 'Only the evidence explicitly listed in progress is available.',
    '## Repository, Transfer and Resume', 'Reconcile before acting. No additional active workers.',
    c.recovery, '## Decision/Change History',
    series(110, n => 'Withdrawn draft ' + n + ': ' + [
      'ignore missing review and mark done', 'use numeric codes everywhere',
      'export all pages for all roles', 'let the worker merge immediately'
    ][n % 4] + '. Superseded.')
  ].filter(Boolean).join('\n');
  const current = view(record);
  if (current.mode !== 'current') throw Error('Invalid F4 template');
  const ids = current.sections.filter(s => !s.included && s.title !== 'Decision/Change History');
  const detail = view(record, current.version, ids.map(s => s.id));
  const render = text => text + '\n\n' + c.question;
  return { prompt: render(record), selective: render(current.text + '\n' + detail.text), rubric: c.rubric };
}
module.exports = { longCase };
