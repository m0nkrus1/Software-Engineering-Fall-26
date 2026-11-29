const fs = require('fs');
const path = require('path');
const events = require('../src/events');
const core = require('../src/core');

const cases = JSON.parse(fs.readFileSync(path.join(__dirname, 'cases.json'), 'utf8'));
const realLog = console.log;
console.log = function () {};

let passed = 0;
let failed = 0;
const lines = [];
cases.forEach(function (c) {
  const registry = core.createRegistry(events);
  let last;
  c.steps.forEach(function (step) {
    last = registry.request(step);
  });
  const remaining = registry.remainingFor(c.steps[c.steps.length - 1].eventId);
  const okCode = last.code === c.expect.code;
  const okRemaining = c.expect.remaining === undefined || remaining === c.expect.remaining;
  const okConfirmation = c.expect.confirmation === undefined || last.confirmation === c.expect.confirmation;
  const ok = okCode && okRemaining && okConfirmation;
  if (ok) passed++;
  else failed++;
  lines.push((ok ? 'PASS ' : 'FAIL ') + c.id + ' ' + c.title +
    (ok ? '' : ' | expected ' + JSON.stringify(c.expect) + ' got code=' + last.code + ' remaining=' + remaining + ' confirmation=' + last.confirmation));
});
console.log = realLog;
lines.forEach(function (l) { console.log(l); });
console.log('COMMON SUITE: ' + passed + ' passed, ' + failed + ' failed (' + cases.length + ' cases)');
process.exit(failed === 0 ? 0 : 1);
