'use strict';

// Read-only doctor and comparison. Capture executes reviewed repository code.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');

const hash = (data) => crypto.createHash('sha256').update(data).digest('hex');
const digest = (value) => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const projects = {
  'exam-client': [
    'yarn.lock',
    'vitest.config.ts',
    'vite.config.ts',
    'package.json',
    'node_modules/vitest/package.json',
    'node_modules/vitest/vitest.mjs',
    'node_modules/jsdom/package.json',
  ],
  admin: [
    'package-lock.json',
    'package.json',
    'node_modules/esbuild/package.json',
    'node_modules/vue/package.json',
    'node_modules/typescript/package.json',
    'node_modules/@vue/compiler-sfc/package.json',
  ],
  'edutalk-api': [
    'composer.lock',
    'composer.json',
    'vendor/bin/phpunit',
    'vendor/composer/installed.json',
  ],
};
const specs = [
  'plugins/__tests__/echo',
  'stores/__tests__/supervision',
  'services/__tests__/supervision-realtime',
].map((file) => 'src/' + file + '.spec.ts');
const scripts = ['tests/supplementary-booking-calendar.cjs', 'tests/warranty-export-headers.cjs'];
const units = [
  'tests/Unit/TeachingReport/TestScoreEligibilityTest.php',
  'tests/Unit/Zalo/FinalExamOverallScaleTest.php',
];
const scope = { 'exam-client': specs, admin: scripts, 'edutalk-api': units };

function ensure(ok, message = 'Incomplete or invalid evidence') {
  if (!ok) throw new Error(message);
}

const executionTypes = ['executed', 'cached', 'unknown', 'not-run'];
const runExecution = (status) => (status === 'skipped' ? 'not-run' : 'executed');

function countExecution(rows) {
  return Object.fromEntries(
    executionTypes.map((type) => [type, rows.filter((row) => row.execution === type).length]),
  );
}

function validate(r) {
  ensure(
    [1, 2].includes(r?.schema) &&
      (Object.hasOwn(projects, r.project) || /^auto-[a-f0-9]{64}$/.test(r.project)) &&
      digest(r.revision) &&
      digest(r.environment),
  );
  ensure(Array.isArray(r.rows) && r.rows.length && Array.isArray(r.exits) && r.exits.length);
  ensure(r.exits.every((n) => n === 0 || n === 1));
  const seen = new Set();
  for (const item of r.rows) {
    ensure(typeof item?.id === 'string' && item.id.trim() && !seen.has(item.id));
    ensure(['passed', 'failed', 'skipped'].includes(item.status));
    if (r.schema === 2) {
      ensure(executionTypes.includes(item.execution));
      ensure((item.status === 'skipped') === (item.execution === 'not-run'));
    }
    ensure(item.status === 'failed' ? digest(item.cause) : item.cause === '');
    seen.add(item.id);
  }
  ensure(r.rows.some((t) => t.status === 'failed') === r.exits.includes(1));
  const { checksum, ...payload } = r;
  ensure(checksum === hash(JSON.stringify(payload)), 'Report changed or incomplete');
  // Check the original payload before interpreting legacy observations.
  const rows =
    r.schema === 1
      ? r.rows.map((row) => ({ ...row, execution: row.status === 'skipped' ? 'not-run' : 'unknown' }))
      : r.rows;
  const counts = countExecution(rows);
  if (r.schema === 2) ensure(executionTypes.every((key) => counts[key] === r.executionCounts?.[key]));
  return { rows, counts };
}

// Only for fresh runner observations. Read persisted evidence through validate.
function makeReport(info, observations, exits) {
  const rows = observations.map((row) => ({ execution: row.status === 'skipped' ? 'not-run' : 'unknown', ...row }));
  const payload = {
    ...info,
    schema: 2,
    at: new Date().toISOString(),
    rows,
    exits,
    executionCounts: countExecution(rows),
  };
  const report = { ...payload, checksum: hash(JSON.stringify(payload)) };
  validate(report);
  return report;
}

function compare(before, after) {
  const baseline = validate(before);
  const current = validate(after);
  ensure(
    before.project === after.project && before.environment === after.environment,
    'Incomparable project, scope, dependencies, configuration or runtime',
  );
  const old = new Map(baseline.rows.map((r) => [r.id, r]));
  const now = new Map(current.rows.map((r) => [r.id, r]));
  const observed = [...baseline.rows, ...current.rows];
  const uniqueIds = (predicate) => [...new Set(observed.filter(predicate).map((r) => r.id))].sort();
  const unverified = uniqueIds((r) => r.execution !== 'executed');
  const select = (predicate) =>
    current.rows
      .filter((r) => predicate(r, old.get(r.id)))
      .map((r) => r.id)
      .sort();
  const failed = (r) => r?.status === 'failed';
  const newFailures = select((r, b) => failed(r) && !failed(b));
  const changedCause = select((r, b) => failed(r) && failed(b) && r.cause !== b.cause);
  const missing = [...old.keys()].filter((id) => !now.has(id)).sort();
  const skipped = uniqueIds((r) => r.status === 'skipped');
  return {
    executionCounts: { before: baseline.counts, after: current.counts },
    unverified,
    newFailures,
    changedCause,
    missing,
    skipped,
    assessment:
      'Observed differences only. Check environment equivalence and causes before attribution.',
    sameSignature: select((r, b) => failed(r) && r.cause === b?.cause),
    recovered: select(
      (r, b) => r.status === 'passed' && failed(b) && r.execution === 'executed' && b.execution === 'executed',
    ),
    added: select((r, b) => !b),
    exit: missing.length || unverified.length ? 2 : newFailures.length || changedCause.length ? 1 : 0,
  };
}

function result(id, status, diagnostic = '') {
  ensure(status !== 'failed' || diagnostic.trim());
  const summary = diagnostic.replaceAll('\r', '').trim();
  return { id, status, execution: runExecution(status), cause: status === 'failed' ? hash(summary) : '' };
}

function normalize(text, root) {
  return text.replaceAll(root, '<root>').replaceAll(root.split(path.sep).join('/'), '<root>');
}

function runnerExecution(status, levels) {
  if (status === 'skipped') return 'not-run';
  if (levels.some(r => r.cached === true || r.execution === 'cached')) return 'cached';
  if (levels.some(r => (r.execution !== undefined && r.execution !== 'executed') ||
      (r.cached !== undefined && r.cached !== false))) return 'unknown';
  return 'executed';
}

function vitest(data, root, exit) {
  const rows = data.testResults.flatMap((suite) => {
    const file = path.relative(root, suite.name).split(path.sep).join('/');
    ensure(
      file &&
        !file.startsWith('..') &&
        !path.isAbsolute(file) &&
        !suite.message &&
        suite.assertionResults.length,
      'Incomplete Vitest suite',
    );
    const items = suite.assertionResults.map((a) => {
      ensure(a.fullName && ['passed', 'failed', 'pending', 'skipped', 'todo'].includes(a.status));
      const status = ['passed', 'failed'].includes(a.status) ? a.status : 'skipped';
      const row = result(file + '::' + a.fullName, status, normalize(a.failureMessages.join('\n'), root));
      return { ...row, execution: runnerExecution(status, [data, suite, a]) };
    });
    ensure((suite.status === 'failed') === items.some((t) => t.status === 'failed'));
    return items;
  });
  const failures = rows.filter((r) => r.status === 'failed').length;
  ensure(
    data.numTotalTests === rows.length &&
      data.numFailedTests === failures &&
      data.success === !failures &&
      exit === Number(Boolean(failures)),
  );
  return rows;
}

function assertion(id, exit, text, marker) {
  if (!exit && text.includes(marker)) return result(id, 'passed');
  ensure(
    exit === 1 && /AssertionError \[ERR_ASSERTION\]|Failures: 1,/.test(text),
    'Setup, test discovery or runtime error in ' + id,
  );
  return result(id, 'failed', text.split(/AssertionError \[ERR_ASSERTION\]|1\) /).at(-1));
}

function execute(root, bin, args, allowFailures = false) {
  const run = spawnSync(bin, args, {
    cwd: root,
    shell: false,
    encoding: 'utf8',
    timeout: 90000,
    maxBuffer: 32 * 1024 * 1024,
    windowsHide: true,
  });
  ensure(
    !run.error && (run.status === 0 || (allowFailures && run.status === 1)),
    'Command unavailable, interrupted or failed. Inspect the approved command locally.',
  );
  return run;
}

function identity(root) {
  const git = (...args) => execute(root, 'git', args).stdout;
  ensure(!git('rev-parse', '--show-prefix').trim(), 'Choose the repository root');
  const head = git('rev-parse', 'HEAD').trim();
  const untracked = git('ls-files', '--others', '--exclude-standard', '-z').split('\0').filter(Boolean);
  const files = untracked.map((file) => {
    const full = path.join(root, file);
    ensure(fs.lstatSync(full).isFile(), 'Untracked non-file in scope');
    return [file, hash(fs.readFileSync(full))];
  });
  const diff = git('diff', '--no-ext-diff', '--no-textconv', '--binary', 'HEAD', '--');
  return { head, revision: hash(JSON.stringify([head, diff, files])) };
}

function doctor(project, root, php = 'php') {
  ensure(Object.hasOwn(projects, project), 'Unknown project');
  const read = (file) => fs.readFileSync(path.join(root, file));
  const config = projects[project].map((file) => hash(read(file)));
  for (const file of scope[project]) ensure(fs.statSync(path.join(root, file)).isFile());
  const runtime =
    project === 'edutalk-api' ? execute(root, php, ['-r', 'echo PHP_VERSION;']).stdout : process.version;
  const env = Object.keys(process.env)
    .filter((k) => /^(NODE_ENV|NODE_OPTIONS|TZ|LANG|CI|LC_ALL|VITE_.*|VITEST.*|TEST_.*)$/i.test(k))
    .sort()
    .map((k) => [k, hash(process.env[k])]);
  const local =
    project === 'exam-client'
      ? ['.env', '.env.local', '.env.test', '.env.test.local'].map((file) =>
          fs.existsSync(path.join(root, file)) ? hash(read(file)) : null,
        )
      : [];
  const extensions =
    project === 'edutalk-api'
      ? execute(root, php, [
          '-r',
          'echo json_encode([get_loaded_extensions(),ini_get("date.timezone"),ini_get("precision")]);',
        ]).stdout
      : Intl.DateTimeFormat().resolvedOptions().timeZone;
  const environment = hash(
    JSON.stringify([
      project,
      scope[project],
      runtime,
      process.platform,
      process.arch,
      config,
      env,
      local,
      extensions,
      hash(fs.readFileSync(__filename)),
    ]),
  );
  return { project, runtime, environment, ...identity(root) };
}

function runChecks(project, root, php, selectedUnits = units) {
  if (project === 'exam-client') {
    const run = execute(
      root,
      process.execPath,
      [projects[project][5], 'run', '--no-cache', '--reporter=json', ...specs],
      true,
    );
    const data = JSON.parse(run.stdout);
    const rows = vitest(data, root, run.status);
    ensure(
      specs.every((file) => rows.some((t) => t.id.startsWith(file + '::'))) &&
        data.testResults.length === specs.length,
      'Unexpected or missing Vitest files',
    );
    return { rows, exits: [run.status] };
  }
  const jobs =
    project === 'admin'
      ? scripts.map((id, i) => ({
          id,
          bin: process.execPath,
          args: [id],
          marker: i ? 'warranty-export-headers:' : 'PASS: template compilation',
        }))
      : selectedUnits.flatMap((file) => {
          const code = fs.readFileSync(path.join(root, file), 'utf8');
          const names = [...code.matchAll(/public\s+function\s+(test_\w+)\s*\(/g)];
          ensure(names.length, 'No supported PHPUnit methods');
          return names.map(([, name]) => ({
            id: file + '::' + name,
            bin: php,
            args: [
              'vendor/bin/phpunit',
              '--no-configuration',
              '--do-not-cache-result',
              '--colors=never',
              '--filter',
              '/::' + name + '$/',
              file,
            ],
            marker: 'OK (1 test,',
          }));
        });
  const checks = [];
  for (const { id, bin, args, marker } of jobs) {
    try {
      const run = execute(root, bin, args, true);
      const row = assertion(id, run.status, normalize(run.stdout + run.stderr, root), marker);
      checks.push({ exit: run.status, row });
    } catch {
      process.stderr.write(
        JSON.stringify({ incomplete: true, stoppedAt: id, completed: checks }) + '\n',
      );
      throw new Error('Check incomplete. Verify setup and side effects before retrying.');
    }
  }
  return { rows: checks.map((c) => c.row), exits: checks.map((c) => c.exit) };
}

function main([action, arg, target, out, approval, ...selection]) {
  if (action === 'compare') {
    const read = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
    const diff = compare(read(arg), read(target));
    process.stdout.write(JSON.stringify(diff) + '\n');
    return diff.exit;
  }
  ensure(['doctor', 'capture'].includes(action), 'Use doctor, capture or compare');
  const root = fs.realpathSync(target);
  const php = process.env.ECC_PHP || 'php';
  const auto = arg === 'auto';
  if (action === 'doctor') {
    const inventory = auto
      ? require('./discovery').discover(root)
      : { ...doctor(arg, root, php), scope: scope[arg] };
    process.stdout.write(JSON.stringify(inventory) + '\n');
    return 0;
  }
  ensure(
    approval === '--reviewed-local' && out?.endsWith('.json'),
    'Review local commands and specify a new JSON file',
  );
  const file = path.join(fs.realpathSync(path.dirname(out)), path.basename(out));
  const outputRoot = auto
    ? fs.realpathSync(execute(root, 'git', ['rev-parse', '--show-toplevel']).stdout.trim())
    : root;
  const relative = path.relative(outputRoot, file);
  ensure(
    (relative.startsWith('..' + path.sep) || path.isAbsolute(relative)) && !fs.existsSync(file),
    'Choose a new file outside the project',
  );
  const tools = { identity, execute, hash, result, ensure, normalize, vitest, runChecks };
  const adapters = auto ? require('./adapters') : null;
  const inspect = () => (auto ? adapters.prepare(root, php, selection, tools) : doctor(arg, root, php));
  const info = inspect();
  const { rows, exits } = auto ? adapters.capture(root, php, info, tools) : runChecks(arg, root, php);
  const report = makeReport(info, rows, exits);
  const after = inspect();
  ensure(
    info.revision === after.revision && info.environment === after.environment,
    'Inputs changed during capture',
  );
  fs.writeFileSync(file, JSON.stringify(report, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
  const failed = rows.filter((t) => t.status === 'failed').length;
  const skipped = rows.filter((t) => t.status === 'skipped').length;
  const { executionCounts } = report;
  const summary = { ...info, total: rows.length, failed, skipped, executionCounts };
  process.stdout.write(JSON.stringify(summary) + '\n');
  return executionCounts.executed !== rows.length ? 2 : failed ? 1 : 0;
}

if (require.main === module) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (error) {
    process.stderr.write(
      (error.code || error instanceof SyntaxError
        ? 'Unavailable or invalid input. Check the profile and local files.'
        : error.message) + '\n',
    );
    process.exitCode = 2;
  }
}

module.exports = { compare, vitest, makeReport, assertion, doctor };
