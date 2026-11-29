const assert = require('assert');
const events = require('../src/events');
const core = require('../src/core');

const base = { eventId: 'E1', fullName: 'Aigerim Sadykova', email: 'a@example.com', seats: '1' };
const tests = [
  ['X01 seats "2abc" rejected', function () {
    assert.strictEqual(core.createRegistry(events).request(Object.assign({}, base, { seats: '2abc' })).code, 'INVALID_SEATS');
  }],
  ['X02 seats "2.5" rejected', function () {
    assert.strictEqual(core.createRegistry(events).request(Object.assign({}, base, { seats: '2.5' })).code, 'INVALID_SEATS');
  }],
  ['X03 name of 1 character rejected', function () {
    assert.strictEqual(core.createRegistry(events).request(Object.assign({}, base, { fullName: 'A' })).code, 'INVALID_NAME');
  }],
  ['X04 name of 2 characters accepted (boundary)', function () {
    assert.strictEqual(core.createRegistry(events).request(Object.assign({}, base, { fullName: 'Al' })).code, 'OK');
  }],
  ['X05 name of 40 characters accepted, 41 rejected (boundary)', function () {
    const r = core.createRegistry(events);
    assert.strictEqual(r.request(Object.assign({}, base, { fullName: 'a'.repeat(40) })).code, 'OK');
    assert.strictEqual(core.createRegistry(events).request(Object.assign({}, base, { fullName: 'a'.repeat(41) })).code, 'INVALID_NAME');
  }],
  ['X06 email longer than 60 characters rejected', function () {
    const email = 'a'.repeat(54) + '@ex.com';
    assert.strictEqual(core.createRegistry(events).request(Object.assign({}, base, { email: email })).code, 'INVALID_EMAIL');
  }],
  ['X07 email with HTML characters rejected', function () {
    assert.strictEqual(core.createRegistry(events).request(Object.assign({}, base, { email: '<b>x</b>@example.com' })).code, 'INVALID_EMAIL');
  }],
  ['X08 unknown event and prototype keys rejected', function () {
    const r = core.createRegistry(events);
    ['E9', '__proto__', 'constructor'].forEach(function (id) {
      assert.strictEqual(r.request(Object.assign({}, base, { eventId: id })).code, 'UNKNOWN_EVENT');
    });
  }],
  ['X09 confirmation numbers have no gaps after a rejected request', function () {
    const r = core.createRegistry(events);
    r.request(Object.assign({}, base, { email: 'x1@example.com', seats: '9' }));
    assert.strictEqual(r.request(Object.assign({}, base, { email: 'x2@example.com' })).confirmation, 'E1-001');
    assert.strictEqual(r.request(Object.assign({}, base, { email: 'x3@example.com' })).confirmation, 'E1-002');
  }],
  ['X10 exact fill then one more is FULL', function () {
    const r = core.createRegistry(events);
    assert.strictEqual(r.request(Object.assign({}, base, { email: 'y1@example.com', seats: '4' })).code, 'OK');
    assert.strictEqual(r.request(Object.assign({}, base, { email: 'y2@example.com', seats: '1' })).remaining, 0);
    assert.strictEqual(r.request(Object.assign({}, base, { email: 'y3@example.com', seats: '1' })).code, 'FULL');
  }],
  ['X11 accented and apostrophe names accepted', function () {
    const r = core.createRegistry(events);
    assert.strictEqual(r.request(Object.assign({}, base, { fullName: "Айгерим О'Нил-Садыкова", email: 'z1@example.com' })).code, 'OK');
  }]
];

let failed = 0;
tests.forEach(function (t) {
  try {
    t[1]();
    console.log('PASS ' + t[0]);
  } catch (e) {
    failed++;
    console.log('FAIL ' + t[0] + ' | ' + e.message.split('\n')[0]);
  }
});
console.log('EXTRA SUITE: ' + (tests.length - failed) + ' passed, ' + failed + ' failed (' + tests.length + ' tests)');
process.exit(failed === 0 ? 0 : 1);
