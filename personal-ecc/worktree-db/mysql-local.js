'use strict';

const { createHmac } = require('node:crypto');
const { configure, clientFor } = require('./local-client');

function names(id) {
  if (!/^[a-f0-9]{32}$/.test(id)) throw new Error('Invalid local identity.');
  // Alphanumeric names avoid wildcard semantics in database-level GRANT.
  return { database: 'eccwt' + id, user: 'ew' + id.slice(0, 30) };
}

function localEngine(file) {
  const client = clientFor(file);
  const digest = (id, purpose) => createHmac('sha256', client.key()).update(purpose + id).digest('hex');
  const login = id => ({ ...names(id), password: 'W!5' + digest(id, 'login') });
  const account = id => "'" + names(id).user + "'@'127.0.0.1'";
  const admin = client.admin;

  function inspect(id, allowPartial = false) {
    const { database, user } = names(id);
    const [exists, locked, owner] = admin(
      "SELECT EXISTS(SELECT 1 FROM information_schema.schemata WHERE schema_name='" + database + "')," +
      "COALESCE((SELECT account_locked FROM mysql.user WHERE User='" + user + "' AND Host='127.0.0.1'),'-')," +
      "COALESCE((SELECT ATTRIBUTE->>'$.ecc' FROM information_schema.user_attributes " +
      "WHERE USER='" + user + "' AND HOST='127.0.0.1'),'-')").split('\t');
    if (exists === '0' && locked === '-' && owner === '-') return null;
    if (allowPartial && exists === '0' && locked === 'Y' && owner === digest(id, 'owner')) {
      return { owner: id, running: false, accountOnly: true };
    }
    if (exists !== '1' || !['Y', 'N'].includes(locked) || owner !== digest(id, 'owner')) {
      throw new Error('Local ownership mismatch or partial creation. Manual reconciliation required.');
    }
    const marker = admin("SELECT ROUTINE_COMMENT FROM information_schema.routines WHERE ROUTINE_SCHEMA='" +
      database + "' AND ROUTINE_NAME='ecc_owner' AND ROUTINE_TYPE='PROCEDURE'");
    if (marker !== digest(id, 'marker')) throw new Error('Local database ownership mismatch.');
    return { owner: id, running: locked === 'N' };
  }

  function create(id) {
    const { database } = names(id);
    const current = inspect(id, true);
    if (!current) {
      admin("CREATE USER " + account(id) + " IDENTIFIED BY '" + login(id).password +
        "' ACCOUNT LOCK ATTRIBUTE '{\"ecc\":\"" + digest(id, 'owner') + "\"}'");
    }
    if (!current || current.accountOnly) {
      admin('CREATE DATABASE ' + database + ' CHARACTER SET utf8mb4');
      // The schema user may reset tables, but has no ALTER ROUTINE privilege.
      admin('CREATE PROCEDURE ' + database + ".ecc_owner() COMMENT '" +
        digest(id, 'marker') + "' SQL SECURITY INVOKER SELECT 1");
    }
    if (!current?.running) {
      admin('GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, DROP, INDEX, REFERENCES, CREATE TEMPORARY TABLES ' +
        'ON ' + database + '.* TO ' + account(id));
    }
    return id;
  }

  function available(id) {
    if (!inspect(id)?.running) throw new Error('Local account unavailable.');
    const { database, user } = names(id);
    const grants = admin('SHOW GRANTS FOR ' + account(id)).split('\n');
    if (grants.length !== 2 || !grants.some(g => g.startsWith('GRANT USAGE ON *.* TO ')) ||
        !grants.some(g => g.includes(' ON `' + database + '`.* TO ') && !g.includes('WITH GRANT OPTION'))) {
      throw new Error('Unexpected local privileges. Refusing query.');
    }
    const result = client.query('SELECT DATABASE(), CURRENT_USER()', login(id));
    if (result !== database + '\t' + user + '@127.0.0.1') throw new Error('Unexpected local user.');
  }

  function remove(id) {
    const current = inspect(id, true);
    if (current?.running !== false) throw new Error('Only archived databases can be removed.');
    const { database, user } = names(id);
    const active = admin("SELECT COUNT(*) FROM information_schema.processlist WHERE USER='" +
      user + "' OR DB='" + database + "'");
    if (active !== '0') throw new Error('Local database has active sessions.');
    if (!current.accountOnly) admin('DROP DATABASE ' + database);
    admin('DROP USER ' + account(id));
  }

  return {
    provider: 'laragon', preflight: client.preflight, create, inspect, remove, login,
    find: id => inspect(id, true) ? id : null,
    recover: create,
    verifyRemoval: id => inspect(id, true),
    start: id => admin('ALTER USER ' + account(id) + ' ACCOUNT UNLOCK'),
    stop: id => admin('ALTER USER ' + account(id) + ' ACCOUNT LOCK'),
    ready: available,
    describe: id => ({ ...names(id), host: '127.0.0.1', port: 3306 }),
    sql: (id, input) => client.query(input, login(id))
  };
}

module.exports = { configure, localEngine, names };
