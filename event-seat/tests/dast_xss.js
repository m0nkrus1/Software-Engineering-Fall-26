const path = require('path');
const { JSDOM } = require('jsdom');

const payload = '<img src=x onerror=alert(1)>';

JSDOM.fromFile(path.join(__dirname, '..', 'index.html'), {
  runScripts: 'dangerously',
  resources: 'usable'
}).then(function (dom) {
  return new Promise(function (resolve) {
    dom.window.addEventListener('load', function () { resolve(dom); });
  });
}).then(function (dom) {
  const doc = dom.window.document;
  const checks = [];
  doc.getElementById('name').value = payload;
  doc.getElementById('email').value = 'xss@example.com';
  doc.getElementById('seats').value = '1';
  doc.getElementById('request-form').dispatchEvent(new dom.window.Event('submit', { cancelable: true }));
  const result = doc.getElementById('result');
  const injected = result.querySelectorAll('img, script, svg, iframe').length;
  checks.push(['XSS-1 payload in name creates no HTML element in output', injected === 0, 'elements injected: ' + injected]);

  doc.getElementById('name').value = 'Aigerim Sadykova';
  doc.getElementById('email').value = '<b>x</b>@example.com';
  doc.getElementById('request-form').dispatchEvent(new dom.window.Event('submit', { cancelable: true }));
  checks.push(['XSS-2 HTML in email creates no HTML element in output', result.querySelectorAll('b, img, script').length === 0, 'output: ' + result.textContent]);

  let failed = 0;
  checks.forEach(function (c) {
    console.log((c[1] ? 'PASS ' : 'FAIL ') + c[0] + ' (' + c[2] + ')');
    if (!c[1]) failed++;
  });
  console.log('DAST-LITE: ' + (checks.length - failed) + ' passed, ' + failed + ' failed');
  dom.window.close();
  process.exit(failed === 0 ? 0 : 1);
});
