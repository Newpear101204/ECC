'use strict';
const present = value => typeof value === 'string' && value.trim() === value &&
  value.length > 0 && !/^(?:unknown|pending|tbd|todo|null|none|n\/a|[-?.…]+|<.*>)$/i.test(value);

// One ordered path per outcome, one observed run. Never union separate mocks.
function validPath(path, empty = false) {
  return Array.isArray(path) && (empty || path.length > 0) &&
    new Set(path).size === path.length &&
    path.every(step => typeof step === 'string' && /^[a-z0-9][a-z0-9._-]*$/.test(step) &&
      !/^(?:unknown|pending|tbd|todo|null|none|mock|stub|not-applicable)$/.test(step));
}

function proofGap(path, proof, source) {
  if (!validPath(path)) return 'invalid required path';
  if (!validPath(proof?.actual) || !validPath(proof?.substitutes,true) ||
      !present(proof.receipt))
    return 'missing or invalid run evidence';
  if (!['test','demo','user'].includes(source) &&
      !(source === 'inspection' && path.length === 1 && path[0] === 'inspection'))
    return 'source cannot prove execution';
  if (source !== 'inspection' && proof.execution !== 'executed')
    return 'execution not established';
  const conflict = proof.substitutes.find(step => proof.actual.includes(step) || path.includes(step));
  if (conflict) return 'substituted: ' + conflict;
  let offset = 0;
  for (const step of path) {
    const index = proof.actual.indexOf(step, offset);
    if (index < 0) return 'missing or out of order: ' + step;
    offset = index + 1;
  }
  return null;
}

function integrationGap(item, rows, baseline, result) {
  if (!baseline) return 'baseline';
  if (!item.integrationPath && (result === null || result === undefined)) return null;
  if (!result || result.status !== 'passed') return 'missing or unsuccessful integration';
  if (!present(result.evidence)) return 'missing integration evidence';
  if (!item.integrationPath || result.id !== item.id || result.input !== baseline.integration ||
      !result.revisions || Object.keys(result.revisions).length !== rows.length ||
      !rows.every(r => r.revision && result.revisions[r.repo] === r.revision))
    return 'unbound or stale integration';
  if (result.gaps !== undefined && (!Array.isArray(result.gaps) || result.gaps.length))
    return 'unresolved integration gaps';
  return proofGap(item.integrationPath,result.proof,result.source);
}

module.exports = { present, validPath, proofGap, integrationGap };
