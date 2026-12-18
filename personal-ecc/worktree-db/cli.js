#!/usr/bin/env node
'use strict';

const path = require('node:path');
const os = require('node:os');
const fs = require('node:fs');
const { manage } = require('./manager');
const { docker } = require('./docker');
const { configure, localEngine } = require('./mysql-local');

function installLauncher(state) {
  const launcher = path.join(state, 'worktree-db.cmd');
  if (process.platform !== 'win32' || /[%!\r\n]/.test(process.execPath + __filename)) {
    throw new Error('Unsupported Windows launcher path.');
  }
  fs.mkdirSync(state, { recursive: true, mode: 0o700 });
  const script = '@echo off\r\n"' + process.execPath + '" "' + __filename + '" %*\r\nexit /b %errorlevel%\r\n';
  if (!fs.existsSync(launcher)) fs.writeFileSync(launcher, script, { flag: 'wx' });
  if (fs.readFileSync(launcher, 'utf8') !== script) throw new Error('Existing launcher differs. Inspect before replacing.');
  return launcher;
}

function main() {
  const useDocker = process.argv[2] === '--docker';
  const [action, id, ...extra] = process.argv.slice(useDocker ? 3 : 2);
  const state = path.join(os.homedir(), '.personal-ecc', 'worktree-db');
  const config = path.join(state, 'laragon.json');
  if (action === 'install-launcher' && !id && !useDocker) return installLauncher(state);
  if (!useDocker && action === 'configure' && id && !extra.length) return JSON.stringify(configure(config, id));
  if (!action || action === '--help') {
    return 'worktree-db: configure <absolute mysql.exe> | install-launcher | [--docker] setup | resume | status | sql | test | archive | list | purge <exact-id>';
  }
  if (extra.length || (action === 'purge') !== Boolean(id)) throw new Error('Invalid arguments. See --help.');
  const cwd = process.cwd();
  const hook = action === 'setup';
  const api = !useDocker && action === 'setup-edutalk';
  const result = manage(api ? 'setup' : action, {
    state, cwd, engine: useDocker || action === 'list' ? docker : localEngine(config), id,
    prepare: api ? require('./edutalk').prepare : undefined,
    root: api ? 'C:/laragon/www/edutalk-api' : hook ? process.env.ORCA_ROOT_PATH : undefined,
    hookPath: api ? cwd : hook ? process.env.ORCA_WORKTREE_PATH : undefined,
    input: action === 'sql' ? fs.readFileSync(0, 'utf8') : undefined
  });
  return typeof result === 'string' ? result : JSON.stringify(result, null, 2);
}

try {
  process.stdout.write(main() + '\n');
} catch (error) {
  process.stderr.write('worktree-db: ' + error.message + '\n');
  process.exitCode = 1;
}
