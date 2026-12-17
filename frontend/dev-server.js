const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.FRONTEND_PORT) || 5173;
const BACKEND_HOST = 'localhost';
const BACKEND_PORT = 5000;

const pagesDir = path.join(__dirname, 'src', 'pages');
const publicDir = path.join(__dirname, 'public');

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml'
};

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  // Proxy /api/* to backend on port 5000
  if (urlPath.startsWith('/api/')) {
    const proxy = http.request(
      { host: BACKEND_HOST, port: BACKEND_PORT, path: req.url, method: req.method, headers: req.headers },
      (pRes) => {
        res.writeHead(pRes.statusCode, pRes.headers);
        pRes.pipe(res);
      }
    );
    proxy.on('error', () => {
      res.writeHead(502, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, message: 'Backend server unavailable on port 5000' }));
    });
    req.pipe(proxy);
    return;
  }

  if (urlPath === '/') {
    res.writeHead(302, { Location: '/home/index.html' });
    res.end();
    return;
  }

  let filePath;
  if (urlPath.startsWith('/public/')) {
    filePath = path.join(publicDir, urlPath.slice('/public/'.length));
  } else {
    filePath = path.join(pagesDir, urlPath);
  }

  const resolved = path.resolve(filePath);
  const allowedBase = urlPath.startsWith('/public/') ? path.resolve(publicDir) : path.resolve(pagesDir);
  if (!resolved.startsWith(allowedBase) || !fs.existsSync(resolved) || fs.statSync(resolved).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not found');
    return;
  }

  const ext = path.extname(resolved).toLowerCase();
  res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
  fs.createReadStream(resolved).pipe(res);
});

server.listen(PORT, () => {
  console.log(`NepalPulse frontend dev server running at http://localhost:${PORT}`);
});
