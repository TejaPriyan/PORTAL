'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

fs.copyFileSync(path.join(ROOT, 'portal.html'), path.join(DIST, 'index.html'));
fs.copyFileSync(path.join(ROOT, 'portal.html'), path.join(DIST, 'portal.html'));

for (const f of ['favicon.svg', 'robots.txt', 'sitemap.xml', 'llms.txt']) {
  const src = path.join(ROOT, f);
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(DIST, f));
}

console.log('Built static PORTAL bundle in dist/');
