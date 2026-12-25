'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { sanitize, options } = require('../skills/newpear-retro/scripts/read-session');

test('scan before clipping and keep output bounded', () => {
  for (const marker of ['pwd=hunter2', 'passphrase: demo', 'OTP 123456', '098 123 4567', 'password=demo', 'Authorization: Bearer demo', 'api_key: demo',
    'https://example.invalid/private', 'test@example.invalid', '0123456789']) {
    assert.equal(sanitize('start ' + 'word '.repeat(800) + marker).text, '[withheld]');
  }
  const long = sanitize('start ' + 'word '.repeat(800) + 'end');
  assert.ok(long.clipped && long.text.length <= 1600 && long.text.endsWith('end'));
});

test('no alternate thread or implicit unbounded text dump', () => {
  for (const args of [['--path','other'], ['--page','1'], ['--page','0','--bytes','10'],
    ['--bytes','1e4'], ['--page','1','--bytes','1','--page','2']]) {
    assert.throws(() => options(args));
  }
});
