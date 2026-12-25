'use strict';

const { inspect } = require('node:util');

// Node's own test runner emits a synthetic file result when no tests ran.
module.exports = async function* report(events) {
  const parents = [];
  const rows = [];
  for await (const { type, data } of events) {
    if (type === 'test:start') {
      parents.length = data.nesting;
      parents.push(data.name);
    }
    if (type !== 'test:pass' && type !== 'test:fail') continue;
    const status = data.skip || data.todo ? 'skipped' : type === 'test:pass' ? 'passed' : 'failed';
    if (data.details.error?.failureType === 'subtestsFailed') continue;
    rows.push({
      name: [...parents.slice(0, data.nesting), data.name].join(' > '),
      status,
      diagnostic: status === 'failed' ? inspect(data.details.error, { depth: 4 }) : '',
      file: data.file,
      synthetic:
        data.name === data.file ||
        !data.line ||
        (data.details.error?.failureType === 'testCodeFailure' && !data.column),
    });
  }
  yield JSON.stringify(rows);
};
