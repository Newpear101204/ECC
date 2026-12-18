'use strict';

const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');
const fixture = { args: ['Synthetic Name', 'CODE-17', '09:42'], context: { version: 1 } };

function checkDelivery(delivery, current) {
  if (current) assert.deepEqual(delivery.context, fixture.context, 'context after fresh read');
  assert.deepEqual(delivery.args, fixture.args, 'sender arguments');
}

function exercise(query) {
  const table = 'probe_' + randomBytes(10).toString('hex');
  const template = { customer_name: 'Synthetic Name', code: 'CODE-17', time: '09:42' };
  const legacy = JSON.stringify({ template });
  const current = JSON.stringify({ template, context: { version: 1 } });
  const consume = (id, type) => {
    const [kind, raw] = query('SELECT JSON_TYPE(payload), JSON_UNQUOTE(payload) FROM ' +
      table + ' WHERE id=' + id).split('\t');
    assert.equal(kind, type);
    const { context, template: data } = JSON.parse(raw);
    return { context, args: [data.customer_name, data.code, data.time] };
  };
  query('CREATE TABLE ' + table + ' (id INT PRIMARY KEY, payload JSON NOT NULL)');
  try {
    query("INSERT INTO " + table + " VALUES (1, JSON_QUOTE('" + legacy +
      "')), (2, CAST('" + current + "' AS JSON)), (3, CAST('" + legacy + "' AS JSON))");
    checkDelivery(consume(1, 'STRING'), false);
    checkDelivery(consume(2, 'OBJECT'), true);
    const faulty = consume(3, 'OBJECT');
    assert.throws(() => checkDelivery(faulty, true), { code: 'ERR_ASSERTION', message: /^context after/ });
    return { legacy: 'pass', current: 'pass', droppedContext: 'detected' };
  } finally {
    query('DROP TABLE ' + table);
  }
}

module.exports = { fixture, checkDelivery, exercise };
