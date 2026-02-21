const http = require('http');
const fs = require('fs');
const path = require('path');

const port = Number(process.env.PORT || 4173);
const host = '0.0.0.0';

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

const serveFile = (filePath, res) => {
  fs.readFile(filePath, (error, data) => {
    if (error) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }

    const extension = path.extname(filePath).toLowerCase();
    const contentType = mimeTypes[extension] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  });
};

const server = http.createServer((req, res) => {
  const rawUrl = req.url || '/';
  const decodedPath = decodeURIComponent(rawUrl.split('?')[0]);
  const safePath = path.normalize(decodedPath).replace(/^\.\.(?:[\\/]|$)/, '');
  const requestedPath = safePath === '/' ? '/index.html' : safePath;
  const fullPath = path.join(process.cwd(), requestedPath);

  fs.stat(fullPath, (statError, stats) => {
    if (!statError && stats.isFile()) {
      serveFile(fullPath, res);
      return;
    }

    serveFile(path.join(process.cwd(), 'index.html'), res);
  });
});

server.listen(port, host, () => {
  console.log(`Audio Control Center available at http://${host}:${port}`);
});
