'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { discover, selection, localBins, regular } = require('./discovery');

function runtimeFor(runner, root, php, execute) {
  if (runner === 'phpunit')
    return execute(root, php, ['-r', 'echo PHP_VERSION,json_encode(get_loaded_extensions());']).stdout;
  if (runner === 'pytest')
    return execute(root, process.env.ECC_PYTHON || 'python', [
      '-I',
      '-B',
      '-c',
      'import sys,pytest,importlib.metadata as m,hashlib; print(sys.version,pytest.__version__,hashlib.sha256(repr(sorted((d.name,d.version) for d in m.distributions())).encode()).hexdigest())',
    ]).stdout.trim();
  return process.version;
}

function installed(root, top, hash) {
  if (!regular(root, 'package.json')) return [];
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  const names = Object.keys({
    ...pkg.dependencies,
    ...pkg.devDependencies,
    ...pkg.optionalDependencies,
  }).sort();
  return names
    .filter((name) => /^(?:@[\w.-]+\/)?[a-z0-9_][\w.-]*$/i.test(name))
    .map((name) => {
      const file = 'node_modules/' + name + '/package.json';
      const dir = [root, top].find((folder) => regular(folder, file));
      return [name, dir ? hash(fs.readFileSync(path.join(dir, file))) : null];
    });
}

function prepare(root, php, [runner, ...requested], tools) {
  const { identity, execute, hash } = tools;
  const profile = discover(root);
  const files = selection(root, profile, runner, requested);
  const top = fs.realpathSync(execute(root, 'git', ['rev-parse', '--show-toplevel']).stdout.trim());
  const runtime = runtimeFor(runner, root, php, execute);
  const dependencies = [
    localBins[runner],
    ...[
      'node_modules/vitest/package.json',
      'node_modules/jest/package.json',
      'vendor/composer/installed.json',
      '.env',
      '.env.local',
      '.env.test',
      '.env.test.local',
    ].filter((f) => regular(root, f)),
  ].filter(Boolean);
  const config = [...profile.files, ...dependencies].map((f) => [
    f,
    hash(fs.readFileSync(path.join(root, f))),
  ]);
  for (let dir = path.dirname(root); dir !== root && root !== top; dir = path.dirname(dir)) {
    for (const f of [
      'package.json',
      'pnpm-lock.yaml',
      'yarn.lock',
      'package-lock.json',
      'pyproject.toml',
      'composer.lock',
    ]) {
      if (regular(dir, f))
        config.push([path.relative(root, path.join(dir, f)), hash(fs.readFileSync(path.join(dir, f)))]);
    }
    if (dir === top || dir === path.dirname(dir)) break;
  }
  const env = Object.keys(process.env)
    .filter((k) =>
      /^(NODE_ENV|NODE_OPTIONS|CI|TZ|LANG|LC_ALL|VITE_.*|TEST_.*|PYTEST_.*|VITEST.*|JEST_.*)$/.test(k),
    )
    .sort()
    .map((k) => [k, hash(process.env[k])]);
  const code = ['verify.js', 'discovery.js', 'adapters.js', 'node-reporter.cjs', 'pytest-report.py'].map(
    (f) => hash(fs.readFileSync(path.join(__dirname, f))),
  );
  const environment = hash(
    JSON.stringify([
      profile.project,
      runner,
      files,
      config,
      installed(root, top, hash),
      runtime,
      process.platform,
      process.arch,
      env,
      code,
    ]),
  );
  return { project: profile.project, runner, files, runtime, environment, ...identity(top) };
}

function structured(root, runner, files, tools) {
  const { execute, ensure, vitest } = tools;
  const args =
    runner === 'vitest'
      ? [localBins.vitest, 'run', '--no-cache', '--reporter=json', ...files]
      : [localBins.jest, '--runInBand', '--no-cache', '--json', '--runTestsByPath', ...files];
  const run = execute(root, process.execPath, args, true);
  const data = JSON.parse(run.stdout);
  ensure(
    !data.numRuntimeErrorTestSuites && !data.wasInterrupted && data.testResults.length === files.length,
  );
  const suites = data.testResults.map((suite) => ({
    ...suite,
    message:
      runner === 'jest' && suite.assertionResults.some((a) => a.status === 'failed')
        ? ''
        : suite.message,
    assertionResults: suite.assertionResults.map((a) => ({
      ...a,
      failureMessages: a.failureMessages ?? [],
    })),
  }));
  return { rows: vitest({ ...data, testResults: suites }, root, run.status), exits: [run.status] };
}

function single(root, runner, file, tools) {
  const { execute, ensure, result, normalize } = tools;
  const python = runner === 'pytest';
  const reporter = pathToFileURL(path.join(__dirname, 'node-reporter.cjs')).href;
  const run = python
    ? execute(
        root,
        process.env.ECC_PYTHON || 'python',
        ['-I', '-B', path.join(__dirname, 'pytest-report.py'), file],
        true,
      )
    : execute(root, process.execPath, ['--test', '--test-reporter=' + reporter, file], true);
  const data = JSON.parse(python ? run.stdout.split('\nECC_PYTEST=').at(-1) : run.stdout);
  const rows = data.map((item) => {
    ensure(
      !item.synthetic &&
        item.name &&
        (python
          ? item.name.startsWith(file + '::')
          : path.resolve(root, item.file) === path.resolve(root, file)),
      'Incomplete or empty test file',
    );
    return result(
      python ? item.name : file + '::' + item.name,
      item.status,
      normalize(item.diagnostic, root),
    );
  });
  ensure(rows.length && rows.some((r) => r.status === 'failed') === Boolean(run.status));
  return { rows, exit: run.status };
}

function capture(root, php, info, tools) {
  const { runner, files } = info;
  if (runner === 'phpunit') return tools.runChecks('edutalk-api', root, php, files);
  if (runner === 'vitest' || runner === 'jest') {
    const report = structured(root, runner, files, tools);
    tools.ensure(
      files.every((file) => report.rows.some((r) => r.id.startsWith(file + '::'))),
      'Missing reviewed files',
    );
    return report;
  }
  const checks = [];
  for (const file of files) {
    try {
      checks.push(single(root, runner, file, tools));
    } catch (error) {
      process.stderr.write(
        JSON.stringify({ incomplete: true, stoppedAt: file, completed: checks }) + '\n',
      );
      throw error;
    }
  }
  return { rows: checks.flatMap((c) => c.rows), exits: checks.map((c) => c.exit) };
}

module.exports = { prepare, capture };
