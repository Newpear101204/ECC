'use strict';

const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawnSync } = require('node:child_process');
const { randomBytes } = require('node:crypto');

function render({ user, password, database }, key) {
  const fields = { HOST: '127.0.0.1', PORT: 3306, DATABASE: database, USERNAME: user, PASSWORD: password };
  const roles = [['DB_', ''], ['DB_', '_READ'], ['DB_', '_OLD'], ['ACTIVITY_LOGGER_DB_', '']];
  return [
    'APP_ENV=testing', 'APP_KEY=base64:' + key, 'APP_DEBUG=false', 'APP_URL=http://localhost',
    'CACHE_DRIVER=array', 'SESSION_DRIVER=array', 'MAIL_MAILER=log', 'MAIL_DRIVER=log',
    'QUEUE_CONNECTION=database', 'DB_CONNECTION=mysql', 'DB_SOCKET=', 'DATABASE_URL=null',
    'REDIS_URL=null', 'REDIS_HOST=127.0.0.1', 'REDIS_PORT=1', 'REDIS_PASSWORD=null',
    'MONGODB_HOST=127.0.0.1', 'MONGODB_PORT=1', 'MONGODB_USERNAME=null', 'MONGOBD_PASSWORD=null',
    ...['HOST_CITIME', 'HOST_EXPORT_STUDENT', 'HOST_LOG_ACTIVITY', 'SOP_DSN']
      .map(name => 'MONGODB_' + name + '=mongodb://127.0.0.1:1'),
    ...roles.flatMap(([prefix, suffix]) => Object.entries(fields).map(([name, value]) =>
      prefix + name + suffix + '=' + value)), ''
  ].join('\n');
}

function prepare({ here, primary, marker }, root = 'C:/laragon/www/edutalk-api',
  parent = path.join(os.homedir(), 'orca/workspaces/edutalk-api'), env = process.env) {
  if (primary !== fs.realpathSync.native(root) || path.dirname(here) !== fs.realpathSync.native(parent)) {
    throw new Error('Outside edutalk-api Orca scope.');
  }
  if (Object.keys(env).some(k => /^(DB_|DATABASE_URL$|ACTIVITY_LOGGER_DB_|APP_CONFIG_CACHE$|MONGO|REDIS_)/i.test(k)) ||
      fs.existsSync(path.join(here, 'bootstrap/cache/config.php')) ||
      fs.readdirSync(here).some(f => /^\.env\.(?!example$)/i.test(f))) {
    throw new Error('Environment or config override detected. Inspect before setup.');
  }
  const gitEnv = Object.fromEntries(Object.entries(env).filter(([k]) => !/^GIT_/i.test(k)));
  const git = spawnSync('git', ['check-ignore', '-q', '--', '.env'], {
    cwd: here, env: { ...gitEnv, PATH: process.env.PATH, SystemRoot: process.env.SystemRoot },
    windowsHide: true, timeout: 10000
  });
  if (git.status !== 0) throw new Error('Expected an ignored, untracked .env.');
  const file = path.join(here, '.env');
  const stat = fs.lstatSync(file, { throwIfNoEntry: false });
  if (stat && (!stat.isFile() || stat.nlink !== 1 || !marker || !fs.existsSync(marker) || stat.size > 4096)) {
    throw new Error('Existing .env is unsafe to use.');
  }
  return login => {
    if (!stat) {
      fs.writeFileSync(file, render(login, randomBytes(32).toString('base64')), { flag: 'wx', mode: 0o600 });
      return;
    }
    const content = fs.readFileSync(file, 'utf8');
    const key = /^APP_KEY=base64:([A-Za-z0-9+/]{43}=)$/m.exec(content)?.[1];
    if (!key || content !== render(login, key)) throw new Error('Refusing modified .env.');
  };
}

module.exports = { prepare };
