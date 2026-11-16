const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '127.0.0.1';
const ROOT_DIR = path.resolve(__dirname);
const ALLOWED_FILES = new Set(['portal.html']);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm'
};

const server = http.createServer((req, res) => {
  let reqPath;
  try {
    reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain' });
    res.end('400 Bad Request');
    return;
  }

  const rel = (reqPath === '/' || reqPath === '') ? 'portal.html' : reqPath.replace(/^\/+/, '');
  const resolved = path.resolve(ROOT_DIR, rel);
  const relCheck = path.relative(ROOT_DIR, resolved);

  if (
    relCheck.startsWith('..') ||
    path.isAbsolute(relCheck) ||
    !ALLOWED_FILES.has(relCheck.replace(/\\/g, '/'))
  ) {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('404 Not Found');
    return;
  }

  fs.readFile(resolved, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404 Not Found');
      return;
    }
    const ext = path.extname(resolved).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache'
    });
    res.end(data);
  });
});

server.listen(PORT, HOST, () => {
  console.log(`\n==============================================`);
  console.log(` PORTAL live server is running!`);
  console.log(` Local:   http://${HOST}:${PORT}/`);
  console.log(`==============================================\n`);
});
