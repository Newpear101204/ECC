'use strict';

// Compare evidence against the coordinator's reconciled inputs, never a worker list.
const { createHash } = require('node:crypto');
const { validPath, present } = require('./boundaries');
const versioned = value => present(value) && !/^(?:latest|current|https?:\/\/\S+)$/i.test(value);
const stamp = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');

function criterionStamp(item, c) {
  const versions = c.verification === undefined ? [] : [c.verification];
  if (![c.source,c.expected].every(present) || ![c.requirement,c.contract,...versions].every(versioned))
    throw Error('Check criterion scope, decisions and input versions');
  return stamp([item.id,item.type,c.repo,c.id,c.source,c.expected,c.requirement,c.contract,c.path,...versions]);
}

function bindings(item) {
  const { criteria, repos } = item;
  if ((repos.length > 1 || item.integrationPath !== undefined) &&
      (!validPath(item.integrationPath) || item.integrationPath.length < 2))
    throw Error('Define the required integration path');
  if (!Array.isArray(criteria) || !criteria.length ||
      (item.gaps !== undefined && (!Array.isArray(item.gaps) || item.gaps.length)))
    throw Error('Missing accepted criteria or unresolved inputs');
  const groups = new Map(repos.map(repo => [repo, new Map()]));
  for (const c of criteria) {
    const group = groups.get(c?.repo);
    if (!group || !validPath(c.path) || !present(c.id) || !/^[a-z0-9][a-z0-9_.-]*$/i.test(c.id) ||
        /^review$/i.test(c.id) || group.has(c.id) || c.status !== 'settled')
      throw Error('Check criterion scope, decisions and input versions');
    group.set(c.id, criterionStamp(item, c));
  }
  const checks = Object.fromEntries([...groups].sort().map(([repo, group]) => {
    if (!group.size) throw Error('Uncovered repository');
    const entries = [...group].sort();
    return [repo, Object.fromEntries([...entries, ['Review', stamp([entries,item.integrationPath])]])];
  }));
  return { checks, integration: stamp([checks,item.integrationPath]) };
}

function mismatch(row, expected) {
  if (!expected) return ['baseline'];
  const { checks, required } = row || {};
  const ids = Object.keys(expected);
  if (!Array.isArray(checks) || !Array.isArray(required)) return ids;
  const missing = ids.filter(id => {
    const matches = checks.filter(c => c?.name === id);
    return !required.includes(id) || matches.length !== 1 || matches[0].input !== expected[id];
  });
  if (required.length !== ids.length || checks.length !== ids.length) missing.push('scope');
  return missing;
}

module.exports = { bindings, mismatch, present };
