'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { isReadQuery } = require('../hooks/read-query');

test('accepts routine reads with identifiers, literals, joins and aggregates', () => {
  for (const query of [
    'SHOW TABLES', 'SHOW CREATE TABLE `jobs`', 'DESCRIBE app.jobs', 'DESC `app`.`jobs`',
    "SELECT COUNT(DISTINCT j.id), MIN(n), MAX(n), SUM(n), AVG(n), COUNT(*) FROM jobs j",
    "SELECT `order`, `some-id` FROM `jobs` WHERE name IN ('it''s ready', 'đã xong', 'FOR UPDATE')",
    "select DATE(j.created_at), JSON_EXTRACT(j.payload, '$.items[0].id') from jobs j " +
      "left join owners o on o.id = j.owner_id where o.id not in (1, 2) and (j.n >= 1 or j.n != 0)",
    'SELECT j.id FROM jobs j WHERE EXISTS (SELECT 1 FROM items i WHERE i.job = j.id)',
    'SELECT * FROM (SELECT id FROM jobs WHERE id IN (SELECT id FROM items)) t LIMIT 2',
    'SELECT (SELECT COUNT(*) FROM jobs) AS n',
  ]) assert.equal(isReadQuery(query), true, query);
});

test('rejects unknown, quoted and schema-qualified calls even in nested expressions', () => {
  for (const expr of [
    'fn(id)', 'fn (id)', '`fn`(id)', '`max`(id)', 'db.max(id)', 'db . DATE(id)',
    '`db`.JSON_EXTRACT(a,b)', 'db . IN (id)', 'COUNT(DISTINCT fn(id))',
    'DATE((SELECT SLEEP(1)))', "JSON_EXTRACT(LOAD_FILE('x'), '$')", 'GET_LOCK(1,1)',
    'id IN (SELECT fn(id) FROM jobs)', '1 + custom_fn(1)',
  ]) assert.equal(isReadQuery('SELECT ' + expr), false, expr);
});

test('rejects writes, locks, comments, multiple statements and unsupported syntax', () => {
  for (const query of [
    'DELETE FROM jobs', 'UPDATE jobs SET n=0', 'INSERT INTO jobs VALUES (1)',
    'SELECT (DELETE FROM jobs)', 'SELECT 1; SELECT 2', "SELECT 'x'INTO OUTFILE 'file'",
    'SELECT @x:=1', 'SELECT id INTO @x FROM jobs', 'SELECT 1 UNION SELECT 2',
    'SELECT COUNT(*)FOR SHARE', "SELECT 'x'FOR UPDATE", 'SELECT `id`LOCK IN SHARE MODE',
    'SELECT * FROM (SELECT * FROM jobs FOR UPDATE) j', 'SELECT 1 PROCEDURE ANALYSE()',
    'SELECT 1 /* comment */', 'SELECT 1 /*!50000 FOR UPDATE */', 'SELECT 1 -- comment',
    'SELECT 1 # comment', "SELECT 'bad", "SELECT 'a\\'b'", 'SELECT `bad', 'SELECT COUNT(',
    'SELECT )(', '', null, 'SELECT ' + '('.repeat(32000), 'SELECT ' + 'a'.repeat(32768),
  ]) assert.equal(isReadQuery(query), false, String(query).slice(0, 80));
});
