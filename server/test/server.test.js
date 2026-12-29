const assert = require('node:assert/strict');
const http = require('node:http');
const { test } = require('node:test');
const { createFallbackReview } = require('../services/fallbackReview');
const { assertPublicUrl, isPublicAddress, startGuardedProxy } = require('../utils/networkGuard');
const { normalizeUrl } = require('../utils/validateUrl');

test('normalizeUrl adds https and drops credentials', () => {
  assert.equal(normalizeUrl(' example.com '), 'https://example.com/');
  assert.equal(normalizeUrl('http://user:pass@example.com/a?b=1'), 'http://example.com/a?b=1');
});

test('normalizeUrl rejects bad input', () => {
  for (const input of [undefined, null, 42, {}, '', '   ', 'foo', 'file:///etc/passwd', 'ftp://example.com', 'https://']) {
    assert.throws(() => normalizeUrl(input), { name: 'AuditError', status: 400 }, String(input));
  }
});

test('isPublicAddress only accepts public addresses', () => {
  for (const ip of ['8.8.8.8', '2606:4700:4700::1111']) assert.equal(isPublicAddress(ip), true, ip);
  for (const ip of ['127.0.0.1', '10.0.0.1', '172.16.0.1', '192.168.1.1', '169.254.169.254', '100.64.0.1', '0.0.0.0', '::1', 'fd00::1', 'fe80::1', '::ffff:127.0.0.1', '64:ff9b::7f00:1', 'nonsense']) {
    assert.equal(isPublicAddress(ip), false, ip);
  }
});

test('assertPublicUrl refuses private addresses, however they are written', async () => {
  for (const url of ['http://localhost:5000', 'http://127.0.0.1', 'http://2130706433', 'http://0x7f.1', 'http://[::1]', 'http://169.254.169.254/latest/meta-data']) {
    await assert.rejects(assertPublicUrl(url), { name: 'AuditError', status: 400 }, url);
  }
});

test('the proxy refuses to connect to a private address', async () => {
  const secret = http.createServer((req, res) => res.end('secret')).listen(0, '127.0.0.1');
  await new Promise((done) => secret.once('listening', done));
  const proxy = await startGuardedProxy();
  const { hostname, port } = new URL(proxy.url);
  const target = `127.0.0.1:${secret.address().port}`;

  const attempt = (options) => new Promise((done) => {
    const req = http.request({ hostname, port, ...options });
    req.on('response', () => done('reached'));
    req.on('connect', () => done('reached'));
    req.on('error', () => done('refused'));
    req.end();
  });
  try {
    assert.equal(await attempt({ path: `http://${target}/` }), 'refused');
    assert.equal(await attempt({ method: 'CONNECT', path: target }), 'refused');
  } finally {
    proxy.close();
    secret.close();
  }
});

test('fallback review has the shape the client expects', () => {
  const review = createFallbackReview({
    pageTitle: 'Test',
    meta: { description: '', viewport: '', totalMetaTags: 0 },
    headings: { total: 0, h1Count: 0, h1List: [] },
    buttons: { total: 1, withoutText: 1 },
    links: { total: 2, internal: 1, external: 1, empty: 1 },
    inputs: { total: 1, missingLabel: 1, missingPlaceholder: 1 },
    images: { total: 9, missingAlt: 9 },
    structure: { hasHeader: false, hasMain: false, navCount: 0, footerCount: 0 },
    performance: { weightKb: 9000, requests: 250 }
  });
  assert.equal(review.source, 'rules');
  for (const value of Object.values(review.scores)) assert.ok(Number.isInteger(value) && value >= 1 && value <= 10);
  assert.ok(review.scores.performance < 5);
  for (const issue of review.issues) assert.ok(['high', 'medium', 'low'].includes(issue.severity));
});
