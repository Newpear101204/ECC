'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { randomBytes } = require('node:crypto');
const childProcess = require('node:child_process');

// Protect the per-installation derivation key under the current Windows user.
function protect(value, decrypt = false) {
  const method = decrypt ? 'Unprotect' : 'Protect';
  const script = [
    "$ErrorActionPreference='Stop'",
    'Add-Type -AssemblyName System.Security',
    '$data=[Convert]::FromBase64String([Console]::ReadLine())',
    '$out=[Security.Cryptography.ProtectedData]::' + method + "($data,$null,'CurrentUser')",
    '[Console]::WriteLine([Convert]::ToBase64String($out))'
  ].join(';');
  const exe = path.join(process.env.SystemRoot, 'System32/WindowsPowerShell/v1.0/powershell.exe');
  const p = childProcess.spawnSync(exe, ['-NoProfile', '-NonInteractive', '-Command', script], {
    input: value + '\n', encoding: 'utf8', windowsHide: true, timeout: 15000, cwd: __dirname
  });
  if (p.status !== 0 || !p.stdout.trim()) throw new Error('Windows account protection failed.');
  return p.stdout.trim();
}

function run({ client, uuid }, sql, login) {
  if (!sql?.trim()) throw new Error('Expected SQL on stdin.');
  const args = ['--no-defaults', '--no-login-paths', '--protocol=TCP', '--host=127.0.0.1',
    '--port=3306', '--connect-timeout=4', '--skip-reconnect', '--local-infile=0',
    '--binary-mode', '--batch', '--raw', '--skip-column-names', '--default-character-set=utf8mb4'];
  if (uuid) {
    if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(uuid)) throw new Error('Invalid target UUID.');
    // Server evaluates this before accepting any stdin, including lifecycle SQL.
    const guard = "@@server_uuid='" + uuid + "' AND @@port=3306 AND @@global.read_only=0";
    args.push('--init-command=SELECT IF(' + guard + ',1,(SELECT 1 UNION ALL SELECT 2)) INTO @ecc_ok');
  }
  const env = { SystemRoot: process.env.SystemRoot, TEMP: os.tmpdir(), TMP: os.tmpdir() };
  if (login) {
    args.push('--user=' + login.user, '--database=' + login.database);
    env.MYSQL_PWD = login.password;
  } else {
    args.push('--user=root', '--skip-password');
  }
  const p = childProcess.spawnSync(client, args, { cwd: __dirname, input: sql + '\n', env,
    encoding: 'utf8', windowsHide: true, timeout: 30000, maxBuffer: 4 * 1024 * 1024 });
  if (p.status !== 0) {
    const code = /ERROR (\d+)/.exec(p.stderr || '')?.[1] || p.error?.code || 'unknown';
    throw new Error('Laragon MySQL error ' + code + '. Verify target and state before retrying.');
  }
  return p.stdout.trimEnd().replace(/\r\n/g, '\n');
}

function validateClient(client) {
  if (process.platform !== 'win32' || !client || !path.isAbsolute(client) ||
      !/^[a-z]:\\(?:[^\\]+\\)*laragon\\bin\\mysql\\[^\\]+\\bin\\mysql\.exe$/i.test(
        fs.realpathSync.native(client))) {
    throw new Error('Expected an absolute Laragon mysql.exe path on Windows.');
  }
}

function configure(file, client) {
  validateClient(client);
  const real = fs.realpathSync.native(client);
  const [uuid, base, port, version, admin] = run({ client: real },
    'SELECT @@server_uuid, @@basedir, @@port, VERSION(), CURRENT_USER()').split('\t');
  if (fs.realpathSync.native(base) !== path.dirname(path.dirname(real)) ||
      port !== '3306' || !/^8\./.test(version) || admin !== 'root@localhost') {
    throw new Error('Unexpected local Laragon target.');
  }
  const config = { client: real, uuid, secret: protect(randomBytes(32).toString('base64')) };
  preflight(config);
  fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  fs.writeFileSync(file, JSON.stringify(config), { flag: 'wx', mode: 0o600 });
  return { host: '127.0.0.1', port: 3306, version, provider: 'laragon' };
}

function preflight(config) {
  const ok = run(config, "SELECT @@global.mandatory_roles='' AND @@global.log_raw=0 " +
    "AND NOT EXISTS (SELECT 1 FROM performance_schema.replication_connection_configuration) " +
    "AND NOT EXISTS (SELECT 1 FROM performance_schema.threads WHERE NAME LIKE '%binlog_dump%')");
  if (ok !== '1') throw new Error('Local server has unexpected roles, logging or replication.');
}

function clientFor(file) {
  if (!fs.existsSync(file)) throw new Error('Configure the local Laragon target first.');
  const config = JSON.parse(fs.readFileSync(file, 'utf8'));
  validateClient(config.client);
  let secret;
  return {
    preflight: () => preflight(config),
    admin: sql => run(config, sql),
    query: (sql, login) => run(config, sql, login),
    key() {
      secret ??= Buffer.from(protect(config.secret, true), 'base64');
      if (secret.length !== 32) throw new Error('Invalid local configuration.');
      return secret;
    }
  };
}

module.exports = { configure, clientFor };
