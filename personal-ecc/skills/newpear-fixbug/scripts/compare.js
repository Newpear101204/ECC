'use strict';

// Compare existing ECC captures only. No project access or command execution.
const fs = require('node:fs');
const { compare } = require('../../newpear-work/scripts/verify');

const hold = reason => ({ exit: 2, status: 'inconclusive', reason });

function inspectPair(before, after, faulty, current, targets) {
  if (!Array.isArray(targets) || !targets.length || new Set(targets).size !== targets.length ||
      targets.some(id => typeof id !== 'string' || !id.trim())) {
    return hold('Supply distinct expected failing test IDs');
  }
  if (faulty === current || before?.revision !== faulty || after?.revision !== current) {
    return hold('Check the faulty and integrated revisions');
  }
  let delta;
  try {
    delta = compare(before, after);
  } catch {
    return hold('Invalid or incomparable reports. Check integrity, scope and environment');
  }
  const failed = report => report.rows.filter(row => row.status === 'failed').map(row => row.id);
  const baseline = new Set(failed(before));
  const noRed = targets.filter(id => !baseline.has(id));
  const remaining = failed(after);
  const evidence = { targets, noRed, remaining, delta };
  if (noRed.length || delta.exit === 2) {
    return { ...evidence, ...hold('Check baseline failures, missing IDs, skips and unverified execution') };
  }
  return remaining.length
    ? { ...evidence, exit: 1, status: 'triage-required' }
    : { ...evidence, exit: 0, status: 'candidate-only' };
}

module.exports = { inspectPair };

if (require.main === module) {
  const [oldFile, newFile, faulty, current, ...targets] = process.argv.slice(2);
  const read = file => {
    if (!file?.endsWith('.json') || !fs.lstatSync(file).isFile()) throw new Error();
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  };
  try {
    const result = inspectPair(read(oldFile), read(newFile), faulty, current, targets);
    process.stdout.write(JSON.stringify(result) + '\n');
    process.exitCode = result.exit;
  } catch {
    process.stderr.write('Supply readable before.json after.json faultyRevision currentRevision testID [testID ...]\n');
    process.exitCode = 2;
  }
}
