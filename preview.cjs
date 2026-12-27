// 本地预览生产目录，只监听回环地址。
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, 'build');
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.css': 'text/css',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};
http
  .createServer((req, res) => {
    const name = req.url.split('?')[0];
    let file = path.resolve(root, '.' + (name === '/' ? '/index.html' : name));
    if (file.startsWith(root + path.sep) && !path.extname(file))
      file = path.join(root, 'index.html');
    if (
      !file.startsWith(root + path.sep) ||
      !fs.statSync(file, { throwIfNoEntry: false })?.isFile()
    ) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, {
      'Content-Type': mime[path.extname(file)] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    fs.createReadStream(file).pipe(res);
  })
  .listen(4174, '127.0.0.1', () => console.log('http://127.0.0.1:4174/'));
