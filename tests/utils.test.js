const test = require('node:test');
const assert = require('node:assert/strict');
const { makeOrderId } = require('../src/utils');
test('order IDs use UniMart prefix, date and random suffix', () => {
  const id = makeOrderId();
  assert.match(id, /^UM-\d{8}-[A-F0-9]{8}$/);
});
test('order IDs are unique across consecutive calls', () => {
  assert.notEqual(makeOrderId(), makeOrderId());
});
