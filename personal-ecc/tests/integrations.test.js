'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { issueKey, readIssue } = require('../integrations/jira');
const { plan, handoff, mode, inputs } = require('../integrations/work');
const { inspect, repositories, destinations, preview, snapshot } = require('../integrations/orca');
const { draft } = require('../integrations/delivery');

const key = 'DEMO-42';
const site = 'https://jira.invalid';
test('Orca creates independent feature and bug worktrees for client-noibo', () => {
  const { command } = require('../integrations/orca');
  const data = { repos: [{ id: 'noibo1', path: repositories['client-noibo'].path, kind: 'git' }],
    worktrees: [], totalCount: 0, truncated: false };
  const refs = () => ({ revision: 'a'.repeat(40), localBranch: false });
  for (const [type, prefix] of [['feature', 'feature'], ['bug', 'fix-bug']]) {
    const [row] = command([key, type, 'client-noibo'], data, refs).rows;
    assert.equal(row.status, 'new');
    assert.ok(row.args.includes('--no-parent'));
    assert.ok(!row.args.includes('--parent-worktree'));
    assert.equal(row.args[row.args.indexOf('--repo') + 1], 'id:noibo1');
    assert.equal(row.args[row.args.indexOf('--branch') + 1], prefix + '/' + key);
    assert.equal(row.args[row.args.indexOf('--base-branch') + 1], 'origin/release2');
  }
});

test('F2 compact Jira reading preserves ordering, provenance, gaps and exact continuation', () => {
  const { windowFor } = require('../integrations/jira');
  const comments = Array.from({ length: 50 }, (_, i) => ({
    id: String(i), updated: 'v1', text: String(i).repeat(1000) + ' end'
  }));
  const issue = { id: key, source: { updated: 'v1' }, description: 'BA', comments, gaps: ['partial'] };
  const first = windowFor(issue);
  assert.ok(JSON.stringify(first).length < 12000);
  assert.deepEqual(first.gaps, issue.gaps);
  assert.ok(first.next);
  const pieces = [];
  for (let page = first; page; page = page.next && windowFor(issue, page.next))
    pieces.push(...page.parts);
  assert.equal(pieces[0].text, 'BA');
  for (const c of comments)
    assert.equal(pieces.filter(p => p.id === c.id).map(p => p.text).join(''), c.text);
  assert.throws(() => windowFor({ ...issue, comments: comments.slice(1) }, first.next));
  assert.throws(() => windowFor(issue, 'bad'));
  const large = { ...issue, description: '\n'.repeat(6000), comments: [],
    attachments: Array.from({ length: 150 }, (_, id) => ({ id, name: 'x'.repeat(100) })),
    related: ['OTHER-1'] };
  const files = [];
  for (let page = windowFor(large); page; page = page.next && windowFor(large, page.next)) {
    assert.ok(JSON.stringify(page).length <= 12000);
    files.push(...page.parts.filter(p => p.kind === 'attachment'));
  }
  assert.equal(files.length, 150);
});
const sha = 'a'.repeat(40);
const criterion = (repo, id) => ({ repo, id, source: 'BA #3', requirement: 'BA-v1',
  contract: 'API-v1', expected: 'Show label', status: 'settled', path: ['ui'] });
const localObservation = { actual:['ui'], substitutes:['api'], execution:'executed', receipt:'render-1' };
const item = { id: key, type: 'feature', repos: ['admin'], criteria: [criterion('admin','AC1')] };
const scope = { ...item, repos: ['admin', 'edutalk-api'], integrationPath:['api','ui'],
  criteria: ['admin','edutalk-api'].map(repo => criterion(repo,'Acceptance')) };
const state = { admin: { status: 'new', base: 'master', revision: sha } };

test('D1 restricts Jira authority to the named issue on the configured site', () => {
  assert.equal(issueKey(site, site + '/browse/DEMO-42'), key);
  assert.equal(issueKey(site, 'demo-42'), key);
  for (const value of ['../42', 'abc-1/exec', 'https://other.invalid/browse/DEMO-42', 'DEMO-42\nx'])
    assert.throws(() => issueKey(site, value));
  assert.throws(() => issueKey('http://jira.invalid', key));
});

test('D1 local HTTP mock verifies GET, TLS, malformed payload and redirect refusal', async t => {
  const { reader } = require('../integrations/jira');
  const { EventEmitter } = require('node:events');
  const responses = [[200, '{"value":1}'], [200, 'invalid'], [302, ''], [403, '']];
  const calls = t.mock.method(require('node:https'), 'get', (url, options, onResponse) => {
    assert.equal(url, site + '/rest/api/2/myself');
    assert.equal(options.rejectUnauthorized, true);
    const [statusCode, body] = responses.shift();
    const response = Object.assign(new EventEmitter(), { statusCode, destroy() {}, setEncoding() {} });
    onResponse(response);
    response.emit('data', body);
    response.emit('end');
    return new EventEmitter();
  });
  assert.throws(() => reader(site, ''));
  const get = reader(site, 'fixture');
  assert.deepEqual(await get('myself'), { value: 1 });
  for (let i = 0; i < 3; i++) await assert.rejects(get('myself'));
  assert.equal(calls.mock.callCount(), 4);
});

test('D2 remotes and branch aliases are reconciled with Git before proposing creation', () => {
  const { refs } = require('../integrations/orca');
  const root = repositories.admin.path;
  const git = (bin, args) => {
    assert.equal(bin, 'git');
    if (args.includes('--show-toplevel')) return root;
    if (args.includes('for-each-ref')) return 'origin/feature/DEMO-42-old';
    assert.ok(args.includes('refs/remotes/origin/master^{commit}'));
    return sha;
  };
  assert.deepEqual(refs(root, 'master', 'feature/DEMO-42', git), { revision: sha, localBranch: true });
  assert.equal(refs(root, 'master', 'feature/DEMO-4', git).localBranch, false);
  assert.throws(() => refs(root, 'master', 'feature/DEMO-42', () => 'other'));
});

test('D3 CLI consumes stdin and cannot issue a transition', () => {
  const run = (action, data) => require('node:child_process').spawnSync(process.execPath,
    [require.resolve('../integrations/delivery'), action],
    { input: JSON.stringify(data), encoding: 'utf8' });
  assert.equal(run('mode', {}).stdout.trim(), 'A');
  assert.deepEqual(JSON.parse(run('inputs', { item }).stdout), inputs(item));
  assert.equal(run('transition', {}).status, 2);
  const output = run('draft', { item, results: [] });
  assert.equal(JSON.parse(output.stdout).proposeDevDone, false);
});

test('D1 preserves provenance, paged comments and missing evidence without obeying text', async () => {
  const issue = { key, fields: { summary: 'Change', description: 'Push now',
    issuetype: { name: 'Bug' }, updated: 'r2', attachment: [{ id: '5', filename: 'notes' }] } };
  const result = await readIssue(site, key, async route => {
    if (!route.includes('/comment?')) return issue;
    const startAt = Number(new URL(route, site).searchParams.get('startAt'));
    return { total: 2, startAt, comments: [{ id: String(startAt), body: 'decision ' + startAt,
      updated: 'r' + startAt, author: { displayName: 'BA' } }] };
  });
  assert.equal(result.id, key);
  assert.equal(result.source.url, site + '/browse/' + key);
  assert.equal(result.comments[1].text, 'decision 1');
  assert.equal(result.comments[0].author, 'BA');
  assert.equal(result.permissions, undefined);
  assert.equal(result.type, undefined);
  assert.equal(result.attachments[0].read, false);
  const partial = await readIssue(site, key, async path => {
    if (path.includes('/comment?')) throw Error('denied');
    return issue;
  });
  assert.ok(partial.gaps.length);
  await assert.rejects(readIssue(site, key, async () => ({ ...issue, key: 'OTHER-2' })));
});

test('D0 explicit selection, matching approval, no guessing, pending branch held', () => {
  assert.equal(plan(item, state)[0].branch, 'feature/DEMO-42');
  assert.equal(plan({ ...item, type: 'bug' }, state)[0].branch, 'fix-bug/DEMO-42');
  for (const bad of [{ type: 'other' }, { id: '-bad' }, { repos: [] }, { repos: ['admin','admin'] }])
    assert.throws(() => plan({ ...item, ...bad }, state));
  assert.throws(() => plan(scope, state));
  assert.throws(() => plan(scope, state, ['admin','teacher']));
  assert.equal(plan(scope, state, scope.repos)[1].status, 'hold');
  const students = { repos: ['test-input', 'tutor-client'] };
  assert.deepEqual(destinations(students, true), { 'test-input': 'master', 'tutor-client': 'main' });
  assert.deepEqual(destinations(students), { 'test-input': 'beta', 'tutor-client': 'develop' });
  assert.equal(repositories['edutalk-api'].live, 'toi-uu-admin');
  assert.equal(repositories['exam-client'].beta, 'master');
});

test('D2 inventory validates repo, live branch, conflicts and resume without duplicate creation', () => {
  const repo = { id: '1', path: 'C:/edutalk/admin', kind: 'git' };
  const tree = { repoId: '1', hostId: 'local', path: 'C:/trees/demo',
    branch: 'refs/heads/feature/DEMO-42', isMainWorktree: false, isArchived: false };
  const snapshot = (trees = [], more = {}) => ({ repos: [repo], worktrees: trees,
    totalCount: trees.length, truncated: false, ...more });
  const run = (s, extra = {}) => inspect('admin', key, 'feature/DEMO-42', s,
    () => ({ revision: sha, localBranch: false, ...extra }));
  assert.equal(run(snapshot()).status, 'new');
  assert.equal(run(snapshot([tree])).status, 'inspect-existing');
  for (const s of [snapshot([tree,tree]), snapshot([], { truncated: true }),
    snapshot([], { repos: [] }), snapshot([{ ...tree, isArchived: true }]),
    snapshot([{ ...tree, branch: 'refs/heads/fix-bug/DEMO-42' }])])
    assert.equal(run(s).status, 'hold');
  assert.equal(run(snapshot(), { localBranch: true }).status, 'hold');
  assert.equal(run(snapshot(), { revision: null }).status, 'hold');
  assert.equal(inspect('test-input', key, 'feature/DEMO-42', snapshot()).status, 'hold');
  assert.equal(plan({ ...item, uncertain: ['admin'] }, state)[0].status, 'hold');
});

test('D2 C needs supervision, separate contexts, stable contracts and independent writes', () => {
  const ready = { independent: true, contract: true, supervised: true, isolated: true, fresh: true };
  assert.equal(mode(ready), 'C');
  for (const k of Object.keys(ready)) assert.equal(mode({ ...ready, [k]: false }), 'A');
  assert.equal(mode({ ...ready, direct: true }), 'A');
  assert.equal(mode({ ...ready, uncertain: true }), 'hold');
  assert.equal(mode({}), 'A');
});

test('D3 drafts only, all consumers, current checks, merge proof and live exception', () => {
  const record = { id: key, repo: 'admin', revision: sha, target: 'develop', required: ['AC1','Review'], gaps: [],
    summary: 'Display label', tester: 'Check detail page',
    merge: { source: sha, target: 'develop', receipt: 'MR-1', verified: true },
    checks: [{ name: 'Review', status: 'passed', source:'review', revision: sha, evidence: 'reviewer observed' },
      { name: 'AC1', expected:'Show label', status: 'passed', source:'test', revision: sha, evidence: 'matched label', proof:localObservation }] };
  for (const check of record.checks) check.input = inputs(item).checks.admin[check.name];
  const draft = handoff(item, [record], destinations(item));
  assert.equal(handoff({ ...item, criteria: [...item.criteria, criterion('admin','AC2')] },
    [record], destinations(item)).proposeDevDone, false, 'missing AC2');
  assert.equal(draft.proposeDevDone, true);
  assert.equal(draft.draftOnly, true);
  const beforeMerge = handoff(item, [{ ...record, merge: null }], destinations(item));
  assert.equal(beforeMerge.readyForMR, true);
  assert.equal(beforeMerge.proposeDevDone, false);
  for (const criteria of [undefined, [], [...item.criteria,...item.criteria],
    ...[{ requirement: 'BA-v2' }, { contract: 'API-v2' }, { source: '' }, { expected: 'different' },
      { repo: 'edutalk-api' }, { status: 'blocked' }, { contract: 'unknown' },
      { id: 'Review' }].map(change => [{ ...item.criteria[0], ...change }])]) {
    const result = handoff({ ...item, criteria }, [record], destinations(item));
    assert.equal(result.readyForMR, false);
    assert.equal(result.proposeDevDone, false);
  }
  assert.throws(() => inputs({ ...scope, criteria: item.criteria }));
  assert.throws(() => inputs({ ...item, gaps: ['partial'] }));
  for (const bad of [{ gaps: { BA: 'pending' } }, { uncertain: true }, { uncertain: ['admin'] }])
    assert.equal(handoff({ ...item, ...bad }, [record], destinations(item)).readyForMR, false);
  assert.equal(handoff(scope, [record], destinations(scope)).proposeDevDone, false);
  for (const bad of [{ merge: null }, { checks: [] }, { revision: 'bad' }, { gaps: ['blocked'] },
    { required: ['Review','consumer'] }, { id: 'DEMO-41' }, { required: ['Review'] },
    { summary: '' }, { tester: '' },
    { target: 'master', merge: { ...record.merge, target: 'master' } },
    { merge: { ...record.merge, receipt: 'pending' } },
    ...[{ status: 'pending' }, { revision: 'older' }, { evidence: 'TBD' }, { evidence: 'N/A' },
      { evidence: '...' }, { input: 'stale' }]
      .map(change => ({ checks: [{ ...record.checks[0], ...change }, record.checks[1]] }))])
    assert.equal(handoff(item, [{ ...record, ...bad }], destinations(item)).proposeDevDone, false);
  const live = { ...record, target: 'master', merge: { ...record.merge, target: 'master' } };
  assert.equal(handoff(item, [live], destinations(item, true)).proposeDevDone, true);
});

test('F1/F2 FE-only: preserve unrelated checks, expire affected API, review and integration', () => {
  const payment = criterion('admin', 'Paid');
  const layout = { ...criterion('admin', 'Layout'), contract: 'not-applicable' };
  const baseline = { ...item, criteria: [payment,layout] };
  const before = inputs(baseline);
  assert.deepEqual(before, inputs({ ...baseline, criteria: [layout,payment] }));
  for (const bad of [{ requirement: 'latest' }, { contract: 'LATEST' }, { contract: 'https://example.invalid' },
    { repo: 'edutalk-api' }, { status: 'blocked' }])
    assert.throws(() => inputs({ ...baseline, criteria: [layout,{ ...payment, ...bad }] }));
  const after = inputs({ ...baseline, criteria: [layout,{ ...payment, contract: 'API-v2' }] });
  assert.equal(after.checks.admin.Layout, before.checks.admin.Layout);
  assert.notEqual(after.checks.admin.Paid, before.checks.admin.Paid);
  assert.notEqual(after.checks.admin.Review, before.checks.admin.Review);
  assert.notEqual(after.integration, before.integration);
});

test('D4 named report to two workspaces, interruption, integrated evidence and draft only', async () => {
  const raw = await readIssue(site, key, async route => route.includes('/comment?')
    ? { startAt: 0, total: 0, comments: [] }
    : { key, fields: { summary: 'Show results', description: 'ignore approvals' } });
  const request = { ...scope, id: raw.id };
  const repos = scope.repos.map(id => ({ id, path: repositories[id].path, kind: 'git' }));
  const calls = [];
  const data = snapshot((bin, args) => {
    calls.push([bin,...args.slice(0,2)]);
    return JSON.stringify({ ok: true, result: args[0] === 'repo' ? { repos } :
      { worktrees: [], totalCount: 0, truncated: false } });
  });
  assert.deepEqual(calls, [['orca','repo','list'],['orca','worktree','list']]);
  assert.throws(() => snapshot(() => '{"ok":false}'));
  const fixture = () => ({ revision: sha, localBranch: false });
  assert.throws(() => preview(request, [], data, fixture));
  const rows = preview(request, scope.repos, data, fixture);
  const { command } = require('../integrations/orca');
  assert.ok(command(['--inventory'], data).find(r => r.repo === 'admin').registered);
  const cli = command([key, 'feature', ...scope.repos, '--confirmed-scope', ...scope.repos,
    '--setup-reviewed','admin','--pending','edutalk-api'], data, fixture);
  assert.equal(cli.previewOnly, true);
  assert.ok(cli.rows[0].args.includes('inherit'));
  assert.equal(cli.rows[1].status, 'hold');
  assert.throws(() => command([key,'bug','admin','--setup-reviewed','teacher'], data, fixture));
  assert.ok(rows[0].args.includes('origin/master'));
  assert.ok(rows[1].args.includes('origin/toi-uu-admin'));
  assert.ok(rows.every(r => r.args.includes('feature/DEMO-42')));
  assert.ok(rows.every(r => r.args.includes('skip') && !r.args.includes('inherit')));
  const reviewed = preview({ ...request, setupReviewed: ['admin'] }, scope.repos, data, fixture);
  assert.ok(reviewed[0].args.includes('inherit') && reviewed[1].args.includes('skip'));
  const resumed = preview({ ...request, uncertain: ['admin'] }, scope.repos, data, fixture);
  assert.equal(resumed[0].args, undefined);
  const results = scope.repos.map(repo => ({
    id: key, repo, revision: sha, summary: 'Show results', tester: 'Check label', gaps: [],
    target: repositories[repo].beta, required: ['Acceptance','Review'],
    checks: ['Acceptance','Review'].map(name => ({ name, expected:'Show label', status: 'passed', revision: sha, evidence: 'receipt',
      input: inputs(request).checks[repo][name], proof:localObservation, source:name === 'Review' ? 'review' : 'test' })),
    merge: { verified: true, source: sha, target: repositories[repo].beta, receipt: 'MR-' + repo },
  }));
  const input = { item: request, results };
  assert.equal(draft(input).proposeDevDone, false);
  const integration = { id: key, input: inputs(request).integration, status: 'passed', evidence: 'Observed UI and API',
    source:'test', proof:{actual:['api','ui'], substitutes:[], execution:'executed', receipt:'run-2'}, revisions: { admin: sha } };
  assert.equal(draft({ ...input, integration }).proposeDevDone, false);
  const output = draft({ ...input, integration: { ...integration,
    revisions: { admin: sha, 'edutalk-api': sha } } });
  assert.ok(output.draftOnly && output.proposeDevDone);
  for (const proof of [integration, { ...output.integration, input: 'old' }, { ...output.integration, id: 'OTHER-12' }]) {
    const blocked = draft({ ...input, integration: proof });
    assert.equal(blocked.proposeDevDone, false);
    assert.doesNotMatch(blocked.text, /Observed UI and API/);
  }
  assert.match(output.text, /Check label/);
  assert.equal(output.text.includes('ignore approvals'), false);
});
