'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');

const hash = (input) => createHash('sha256').update(input).digest('hex');
const locks = {
  'package-lock.json': 'npm',
  'npm-shrinkwrap.json': 'npm',
  'pnpm-lock.yaml': 'pnpm',
  'yarn.lock': 'yarn',
  'bun.lock': 'bun',
  'bun.lockb': 'bun',
  'composer.lock': 'composer',
  'uv.lock': 'uv',
  'poetry.lock': 'poetry',
  'Pipfile.lock': 'pipenv',
  'requirements.txt': 'pip',
};
const localBins = {
  vitest: 'node_modules/vitest/vitest.mjs',
  jest: 'node_modules/jest/bin/jest.js',
  phpunit: 'vendor/bin/phpunit',
};
const jsTest =
  /(?:\.(?:spec|test)|(?:^|\/)test(?:-[^/]*)?)\.[cm]?[jt]sx?$|(?:^|\/)(?:__tests__|tests?|spec)\/.+\.[cm]?[jt]sx?$/i;
const phpTest = /Test\.php$/;
const pyTest = /(?:^|\/)(?:test_[^/]+|[^/]+_test)\.py$/;
const configPattern =
  /^(?:(?:vitest|vite|jest|babel)\.config\.[\w]+|tsconfig.*\.json|phpunit\.xml(?:\.dist)?|pytest\.ini|tox\.ini|setup\.cfg|conftest\.py|pyproject\.toml|package\.json|composer\.json|\.nvmrc|\.node-version|\.python-version)$/;
const uniq = (items) => [...new Set(items)].sort();

function git(root, ...args) {
  return execFileSync('git', ['--no-optional-locks', '-c', 'core.fsmonitor=false', ...args], {
    cwd: root,
    encoding: 'utf8',
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe'],
    maxBuffer: 16 * 1024 * 1024,
  });
}

function regular(root, file) {
  const full = path.resolve(root, file);
  if (!fs.existsSync(full)) return false;
  const relative = path.relative(root, fs.realpathSync(full));
  return (
    !path.isAbsolute(relative) && !relative.startsWith('..' + path.sep) && fs.lstatSync(full).isFile()
  );
}

function metadata(root, files) {
  const read = (file) => (files.includes(file) ? fs.readFileSync(path.join(root, file), 'utf8') : '');
  const json = (file) => JSON.parse(read(file) || '{}');
  const pkg = json('package.json'),
    composer = json('composer.json');
  const dependencies = {
    ...pkg.dependencies,
    ...pkg.devDependencies,
    ...composer.require,
    ...composer['require-dev'],
  };
  const python = ['pyproject.toml', 'requirements.txt', 'pytest.ini', 'setup.cfg'].map(read).join('\n');
  const frameworks = [
    'vue',
    'react',
    'next',
    'nuxt',
    'express',
    '@angular/core',
    'laravel/framework',
    'symfony/framework-bundle',
  ]
    .filter((k) => Object.hasOwn(dependencies, k))
    .map((k) => k.split('/')[0]);
  const managers = files.map((file) => locks[file]).filter((v) => typeof v === 'string');
  if (files.includes('composer.json')) managers.push('composer');
  const declared = /^(npm|pnpm|yarn|bun)(?:@|$)/.exec(pkg.packageManager)?.[1];
  if (declared) managers.push(declared);
  const scripts = uniq(
    [...Object.keys(pkg.scripts || {}), ...Object.keys(composer.scripts || {})].filter((k) =>
      /^(test|unit|spec|check|ci)(?:[:_-][\w:.-]+)?$/.test(k),
    ),
  );
  const runners = ['vitest', 'jest'].filter(
    (k) => Object.hasOwn(dependencies, k) || files.some((f) => f.startsWith(k + '.config.')),
  );
  if (Object.hasOwn(dependencies, 'phpunit/phpunit') || files.some((f) => f.startsWith('phpunit.xml')))
    runners.push('phpunit');
  if (/\bpytest\b/i.test(python) || files.includes('pytest.ini')) runners.push('pytest');
  if (Object.values(pkg.scripts || {}).some((s) => /^node\s+--test(?:\s|$)/.test(s)))
    runners.push('node');
  return {
    frameworks: uniq([
      ...frameworks,
      ...['django', 'flask', 'fastapi'].filter((k) => new RegExp('\\b' + k + '\\b', 'i').test(python)),
    ]),
    managers: uniq(managers),
    declared,
    scripts,
    runners,
  };
}

function childManifest(root, file) {
  if (/\/(package\.json|composer\.json|pyproject\.toml)$/.test(file)) return true;
  if (!/\/setup\.(cfg|py)$/.test(file) || !regular(root, file)) return false;
  // Ignore test helpers and linter-only configs. Never import setup.py.
  const source = fs.readFileSync(path.join(root, file), 'utf8');
  return file.endsWith('.py')
    ? /^\s*(?:[\w.]+\.)?setup\s*\(/m.test(source)
    : /^\s*\[(?:metadata|options(?:\.[\w.]+)?)\]\s*$/im.test(source);
}

function discover(root) {
  const top = fs.realpathSync(git(root, 'rev-parse', '--show-toplevel').trim());
  const common = fs.realpathSync(path.resolve(root, git(root, 'rev-parse', '--git-common-dir').trim()));
  const relative = path.relative(top, root).split(path.sep).join('/');
  const paths = git(root, 'ls-files', '--cached', '--others', '--exclude-standard', '-z', '--', '.')
    .split('\0')
    .filter(
      (f) => f && !/(^|\/)(node_modules|vendor|dist|build|coverage|\.venv|\.git|__pycache__)\//.test(f),
    );
  const files = uniq(
    paths.filter(
      (f) =>
        !f.includes('/') &&
        (Object.hasOwn(locks, f) || configPattern.test(f) || f === 'setup.py') &&
        regular(root, f),
    ),
  );
  const packages = uniq(
    paths
      .filter((f) => childManifest(root, f))
      .map((f) => path.posix.dirname(f)),
  );
  const tests = uniq(
    paths.filter(
      (f) =>
        (jsTest.test(f) || phpTest.test(f) || pyTest.test(f)) &&
        !packages.some((pkg) => f.startsWith(pkg + '/')) &&
        regular(root, f),
    ),
  );
  const meta = metadata(root, files);
  const ancestors = [];
  for (let dir = root; dir !== top && path.dirname(dir) !== dir;) {
    dir = path.dirname(dir);
    for (const lock of Object.keys(locks)) if (regular(dir, lock)) ancestors.push(locks[lock]);
  }
  const managers = uniq([...meta.managers, ...ancestors]);
  const nodeTest = tests.some(
    (f) =>
      /\.[cm]?js$/.test(f) &&
      fs.statSync(path.join(root, f)).size < 500000 &&
      /['"]node:test['"]/.test(fs.readFileSync(path.join(root, f), 'utf8')),
  );
  const runners = uniq([...meta.runners, ...(nodeTest ? ['node'] : [])]);
  const missing = runners.filter((k) => localBins[k] && !regular(root, localBins[k]));
  const status = !tests.length
    ? 'no-tests'
    : !runners.length
      ? 'unsupported'
      : missing.length === runners.length
        ? 'missing-runner'
        : 'review-required';
  return {
    project: 'auto-' + hash(JSON.stringify([common, relative])),
    package: relative || '.',
    ...meta,
    managers,
    runners,
    missing,
    files,
    packages,
    tests,
    status,
  };
}

function selection(root, info, runner, files) {
  if (
    !info.runners.includes(runner) ||
    info.missing.includes(runner) ||
    !files.length ||
    uniq(files).length !== files.length
  )
    throw Error('Select one available adapter and explicit reviewed files');
  const pattern = { node: /\.[cm]?js$/, jest: jsTest, vitest: jsTest, phpunit: phpTest, pytest: pyTest }[
    runner
  ];
  for (const file of files) {
    if (
      !info.tests.includes(file) ||
      !pattern.test(file) ||
      !regular(root, file) ||
      !/^([\w@.][\w@. -]*\/)*[\w@.][\w@. -]*$/.test(file)
    )
      throw Error('Unsupported or unreviewed test path');
    if (
      runner === 'vitest' &&
      info.tests.some((other) => other !== file && other.toLowerCase().includes(file.toLowerCase()))
    )
      throw Error('Ambiguous Vitest filter');
  }
  return uniq(files);
}

module.exports = { discover, selection, localBins, regular };
