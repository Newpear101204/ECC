'use strict';
const { bindings, mismatch, present } = require('./criteria');
const { proofGap, integrationGap } = require('./boundaries');

// Provider-neutral decisions. Only the coordinator supplies trusted control facts.
function validate(item) {
  if (!item || typeof item.id !== 'string' || !/^[a-z0-9][a-z0-9_-]{0,95}$/i.test(item.id) ||
      !['feature','bug'].includes(item.type) || !Array.isArray(item.repos) ||
      !item.repos.length || new Set(item.repos).size !== item.repos.length ||
      item.repos.some(r => typeof r !== 'string' || !/^[a-z0-9][a-z0-9-]*$/.test(r)))
    throw Error('Resolve work item, workflow and repository set first');
}

function branch(item) {
  validate(item);
  return (item.type === 'bug' ? 'fix-bug/' : 'feature/') + item.id;
}

function plan(item, inventory, approved = []) {
  const name = branch(item);
  if (item.repos.length > 1 && (!Array.isArray(approved) || approved.length !== item.repos.length ||
      !item.repos.every(r => approved.includes(r)))) throw Error('Confirm exact multi-repo scope');
  return item.repos.map(repo => {
    const fact = Object.hasOwn(inventory, repo) && inventory[repo];
    if (item.uncertain?.includes(repo))
      return { repo, status: 'hold', reason: 'Reconcile pending operation before retry' };
    return { ...(fact || { status: 'hold', reason: 'Missing workspace facts' }), repo, branch: name };
  });
}

function mode(facts) {
  if (facts.uncertain) return 'hold';
  const required = ['independent', 'contract', 'supervised', 'isolated', 'fresh'];
  return !facts.direct && required.every(k => facts[k] === true) ? 'C' : 'A';
}

function ready(row, dest) {
  if (!row || !present(dest) || row.target !== dest || !present(row.revision) ||
      !/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/i.test(row.revision)) return false;
  if (!present(row.summary) || !present(row.tester)) return false;
  return row.checks.every(c => present(c.name) && c.status === 'passed' &&
    c.revision === row.revision && present(c.evidence));
}

function checkEvidence(criteria, result, inputGaps) {
  const checks = Array.isArray(result?.checks) ? result.checks : [];
  const pathGaps = [];
  const gaps = new Set(inputGaps);
  if (checks.some(c => c?.name === 'Review' && c.source !== 'review')) gaps.add('Review');
  for (const criterion of criteria) {
    const check = checks.find(c => c?.name === criterion.id);
    if (check?.expected !== criterion.expected) gaps.add(criterion.id);
    const reason = proofGap(criterion.path,check?.proof,check?.source);
    if (reason) pathGaps.push({id:criterion.id,reason});
  }
  return {inputGaps:[...gaps],pathGaps};
}

function merged(result, target) {
  return result.merge?.verified === true && result.merge.source === result.revision &&
    result.merge.target === target && present(result.merge.receipt);
}

function handoff(item, results, destinations, integration) {
  validate(item);
  let baseline;
  try { baseline = bindings(item); } catch { baseline = null; }
  const rows = item.repos.map(repo => {
    const matches = results.filter(r => r?.id === item.id && r.repo === repo);
    const result = matches.length === 1 ? matches[0] : undefined;
    const criteria = baseline ? item.criteria.filter(c => c.repo === repo) : [];
    const {inputGaps,pathGaps} = checkEvidence(criteria,result,mismatch(result,baseline?.checks[repo]));
    if (matches.length > 1) inputGaps.push('duplicate result');
    const verified = matches.length === 1 && !inputGaps.length && !pathGaps.length && ready(result, destinations[repo]) &&
      Array.isArray(result.gaps) && !result.gaps.length;
    const complete = verified && merged(result,destinations[repo]);
    return { repo, complete, verified, inputGaps, pathGaps, revision: result?.revision, target: destinations[repo],
      checks: result?.checks, summary: result?.summary, tester: result?.tester,
      gaps: result?.gaps, merge: result?.merge?.receipt };
  });
  const integrationIssue = integrationGap(item,rows,baseline,integration);
  const settled = item.uncertain === undefined || (Array.isArray(item.uncertain) && !item.uncertain.length);
  const readyForMR = settled && results.length === rows.length && !integrationIssue &&
    rows.every(row => row.verified);
  const proposeDevDone = readyForMR && rows.every(row => row.complete);
  return { id: item.id, draftOnly: true, rows, readyForMR,
    integrationIssue, integration: integrationIssue ? undefined : integration, proposeDevDone };
}

function inputs(item) {
  validate(item);
  return bindings(item);
}
module.exports = { branch, plan, mode, handoff, inputs };
