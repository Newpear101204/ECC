'use strict';

const { execFileSync } = require('node:child_process');
const path = require('node:path');
const { branch, plan } = require('./work');

const hold = reason => ({ status: 'hold', reason });
const norm = value => path.win32.normalize(value).replace(/\\$/, '').toLowerCase();

function validBranch(value) {
  return typeof value === 'string' && /^[\w][\w./-]*$/.test(value) && !value.includes('..') &&
    value.split('/').every(part => part && !part.startsWith('.') && !part.endsWith('.lock')) &&
    !value.endsWith('.') && value !== 'HEAD';
}

function buildRegistry(entries) {
  const profiles = entries.map(({ repo, path: relative, live, beta }) => {
    if (typeof repo !== 'string' || !/^[a-z0-9][a-z0-9-]*$/.test(repo) ||
        typeof relative !== 'string' || !relative.split('/').every(p => /^[\w-][\w.-]*$/.test(p) && !p.endsWith('.')) ||
        !validBranch(live) || !validBranch(beta)) throw Error('Invalid Orca mapping');
    return [repo, { live, beta, path: (process.env.SystemDrive || 'C:') + '/' + relative }];
  });
  if (new Set(profiles.map(([repo]) => repo)).size !== profiles.length ||
      new Set(profiles.map(([, p]) => norm(p.path))).size !== profiles.length)
    throw Error('Duplicate Orca mapping');
  return Object.fromEntries(profiles);
}

const repositories = buildRegistry(require('./orca-repositories.json'));

function registration(repo, profile, repos) {
  const matches = repos.filter(r => norm(r.path) === norm(profile.path));
  const [root] = matches;
  if (matches.length !== 1 || root.kind !== 'git' || !root.id || (root.hostId && root.hostId !== 'local') ||
      repos.some(r => r !== root && r.id === root.id)) return null;
  const names = r => [path.win32.basename(r.path), r.displayName, r.name]
    .filter(Boolean).map(name => name.toLowerCase());
  const aliases = new Set([repo, ...names(root)]);
  if (repos.some(r => r !== root && names(r).some(name => aliases.has(name)))) return null;
  return root;
}

function inventory(repos) {
  const configured = Object.entries(repositories).map(([repo, profile]) => ({
    repo, ...profile, configured: true, registered: !!registration(repo, profile, repos),
  }));
  const paths = new Set(configured.map(row => norm(row.path)));
  const discovered = repos.filter(r => r.kind === 'git' && !paths.has(norm(r.path)))
    .map(root => {
      const repo = path.win32.basename(root.path).toLowerCase();
      return { repo, id: root.id, path: root.path, displayName: root.displayName,
        live: null, beta: null, configured: false,
        registered: !Object.hasOwn(repositories, repo) && !!registration(repo, root, repos) };
    });
  return [...configured, ...discovered];
}

function run(binary, args) {
  return execFileSync(binary, args, { encoding: 'utf8', timeout: 15000, windowsHide: true,
    shell: false, maxBuffer: 8 * 1024 * 1024, stdio: ['ignore','pipe','pipe'] });
}

function snapshot(execute = run) {
  function list(kind) {
    const args = [kind, 'list', '--environment', 'local', '--json'];
    const data = JSON.parse(execute('orca', args));
    if (data.ok !== true || !data.result || data.result.truncated ||
        data.result.hostScope?.omittedHostIds?.length) throw Error('Incomplete inventory');
    return data.result;
  }
  const { repos, totalCount: repoCount } = list('repo');
  if (!Array.isArray(repos) || (repoCount !== undefined && repoCount !== repos.length))
    throw Error('Incomplete repository inventory');
  const { worktrees, totalCount, truncated } = list('worktree');
  return { repos, worktrees, totalCount, truncated };
}

function refs(root, live, name, execute = run) {
  const git = (...args) => execute('git', ['--no-optional-locks', '-c', 'core.fsmonitor=false',
    '-C', root, ...args]).trim();
  if (norm(git('rev-parse', '--show-toplevel')) !== norm(root)) throw Error('Root mismatch');
  const revision = git('rev-parse', '--verify', 'refs/remotes/origin/' + live + '^{commit}');
  const names = git('for-each-ref', '--format=%(refname:short)', 'refs/heads', 'refs/remotes')
    .toLowerCase().split(/\r?\n/);
  const ticket = name.split('/')[1].toLowerCase();
  const marker = new RegExp('(^|[^a-z0-9_])' + ticket + '(?![a-z0-9])');
  return { revision, localBranch: names.some(n => marker.test(n)) };
}

function inspect(repo, key, name, data, git = refs, setupReviewed = false) {
  const profile = Object.hasOwn(repositories, repo) && repositories[repo];
  if (!profile?.live) return hold('Ask the user to confirm repository, live and beta branches before configuration');
  if (data.truncated !== false || data.totalCount !== data.worktrees.length)
    return hold('Incomplete workspace inventory');
  const root = registration(repo, profile, data.repos);
  if (!root) return hold('Verify unique Orca registration, name and exact root');
  const expected = 'refs/heads/' + name;
  const marker = new RegExp('(^|[^A-Z0-9_])' + key + '(?![A-Z0-9])', 'i');
  const trees = data.worktrees.filter(t => t.repoId === root.id &&
    [t.branch,t.displayName,t.path,JSON.stringify(t.linkedItems)].some(v => v && marker.test(v)));
  if (trees.length) {
    const tree = trees[0];
    if (trees.length !== 1 || tree.isArchived !== false || tree.isMainWorktree !== false ||
        tree.hostId !== 'local' || tree.branch !== expected || !tree.path)
      return hold('Ambiguous, inactive or conflicting worktree');
    return { status: 'inspect-existing', path: tree.path, id: tree.id, base: profile.live };
  }
  try {
    const facts = git(root.path, profile.live, name);
    if (facts.localBranch !== false || !/^[a-f0-9]{40}$/.test(facts.revision))
      return hold('Verify existing branch or live ref');
    return { status: 'new', base: profile.live, revision: facts.revision,
      args: ['worktree','create','--environment','local','--repo','id:' + root.id,
        '--no-parent','--name',key,'--branch',name,'--base-branch','origin/' + profile.live,
        '--setup',setupReviewed === true ? 'inherit' : 'skip','--json'] };
  } catch { return hold('Check local Git root, origin and live ref'); }
}

function preview(item, approved, data = snapshot(), git = refs) {
  const name = branch(item);
  const inventory = Object.fromEntries(item.repos.map(repo => [repo, inspect(repo, item.id, name,
    data, git, Array.isArray(item.setupReviewed) && item.setupReviewed.includes(repo))]));
  return plan(item, inventory, approved);
}

function destinations(item, live = false) {
  return Object.fromEntries(item.repos.map(r =>
    [r, Object.hasOwn(repositories, r) ? repositories[r][live ? 'live' : 'beta'] : null]));
}

function command([id,type,...args], data = snapshot(), git = refs) {
  if (id === '--inventory') return inventory(data.repos);
  const repos = [], approved = [], setupReviewed = [], uncertain = [];
  let group = repos;
  for (const arg of args) {
    if (arg === '--confirmed-scope') group = approved;
    else if (arg === '--setup-reviewed') group = setupReviewed;
    else if (arg === '--pending') group = uncertain;
    else group.push(arg);
  }
  if (![...setupReviewed,...uncertain].every(r => repos.includes(r))) throw Error();
  const rows = preview({ id, type, repos, setupReviewed, uncertain }, approved, data, git);
  return { previewOnly: true, multiRepo: repos.length > 1, rows };
}

module.exports = { buildRegistry, repositories, snapshot, inspect, preview, destinations, refs, command };
if (require.main === module) {
  try {
    const result = command(process.argv.slice(2));
    console.log(JSON.stringify(result));
    if (result.rows?.some(r => r.status === 'hold')) process.exitCode = 2;
  } catch {
    console.error('Cannot verify Orca inventory or input. Hold workspace changes.');
    process.exitCode = 2;
  }
}
