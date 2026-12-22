'use strict';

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

const present = s => typeof s === 'string' && !!s.trim();
function ready(row, dest) {
  if (!row || !present(dest) || row.target !== dest || !/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/i.test(row.revision) ||
      row.merge?.verified !== true || row.merge.source !== row.revision ||
      row.merge.target !== dest || !present(row.merge.receipt)) return false;
  if (!present(row.summary) || !present(row.tester)) return false;
  const { checks, required } = row;
  if (!Array.isArray(checks) || !Array.isArray(required) || !required.length ||
      !required.includes('Review') || !required.some(id => id !== 'Review') ||
      new Set(checks.map(c => c.name)).size !== checks.length ||
      !required.every(id => present(id) && checks.some(c => c.name === id))) return false;
  return checks.every(c => present(c.name) && c.status === 'passed' &&
    c.revision === row.revision && present(c.evidence));
}

function handoff(item, results, destinations, integration) {
  validate(item);
  const rows = item.repos.map(repo => {
    const matches = results.filter(r => r.id === item.id && r.repo === repo);
    const result = matches[0];
    const complete = matches.length === 1 && ready(result, destinations[repo]);
    return { repo, complete, revision: result?.revision, target: destinations[repo],
      checks: result?.checks, summary: result?.summary, tester: result?.tester,
      gaps: result?.gaps, merge: result?.merge?.receipt };
  });
  const integrated = rows.length === 1 || (integration?.id === item.id && integration.status === 'passed' &&
    present(integration.evidence) && rows.every(r => integration.revisions?.[r.repo] === r.revision));
  const proposeDevDone = !item.uncertain?.length && results.length === rows.length && integrated &&
    rows.every(row => row.complete && Array.isArray(row.gaps) && !row.gaps.length);
  return { id: item.id, draftOnly: true, rows,
    integration: rows.length > 1 && integrated ? integration : undefined, proposeDevDone };
}

module.exports = { branch, plan, mode, handoff };
