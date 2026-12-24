'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createServer } = require('../server.js');

const ROOT = path.resolve(__dirname, '..');

test('portal.html inline scripts and JSON-LD parse cleanly', () => {
  const html = fs.readFileSync(path.join(ROOT, 'portal.html'), 'utf8');
  assert.match(html, /rel="canonical"/);
  assert.match(html, /name="twitter:card"/);
  assert.match(html, /property="og:title"/);

  let jsonLdCount = 0;
  let jsCount = 0;
  for (const m of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const attrs = m[1] || '';
    const body = m[2] || '';
    if (/application\/ld\+json/i.test(attrs)) {
      const parsed = JSON.parse(body);
      assert.ok(parsed['@context']);
      jsonLdCount++;
    } else if (body.trim()) {
      new vm.Script(body, { filename: 'portal.html' });
      jsCount++;
    }
  }
  assert.equal(jsonLdCount, 1);
  assert.equal(jsCount, 1);
});

test('HTTP server serves portal, SEO/GEO files with security headers and blocks traversal/methods', async () => {
  const srv = createServer();
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const { port } = srv.address();
  const base = `http://127.0.0.1:${port}`;
  try {
    const home = await fetch(`${base}/`);
    assert.equal(home.status, 200);
    assert.equal(home.headers.get('x-content-type-options'), 'nosniff');

    const rob = await fetch(`${base}/robots.txt`);
    assert.equal(rob.status, 200);
    assert.match(await rob.text(), /User-agent:/i);

    const llm = await fetch(`${base}/llms.txt`);
    assert.equal(llm.status, 200);
    assert.match(await llm.text(), /# PORTAL/);

    const blocked = await fetch(`${base}/server.js`);
    assert.equal(blocked.status, 404);

    const badMethod = await fetch(`${base}/`, { method: 'POST' });
    assert.equal(badMethod.status, 405);
  } finally {
    await new Promise((r) => srv.close(r));
  }
});
