#!/usr/bin/env node
import http from 'node:http';
import { readFile, realpath } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = fileURLToPath(new URL('../', import.meta.url));
const routes = new Map([
  ['/showcase/', '/showcase/index.html'],
  ['/showcase/index.html', '/showcase/index.html'],
  ['/showcase/showcase.css', '/showcase/showcase.css'],
  ['/showcase/showcase.js', '/showcase/showcase.js'],
  ['/examples/vanilla/', '/examples/vanilla/index.html'],
  ['/examples/vanilla/index.html', '/examples/vanilla/index.html'],
  ['/src/css/base.css', '/src/css/base.css'],
]);
const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
};

export function createShowcaseServer() {
  return http.createServer(async (req, res) => {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'no-store');
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return;
    }

    const [urlPath] = req.url.split('?', 1);
    if (urlPath === '/') {
      res.writeHead(302, { Location: '/showcase/' }).end();
      return;
    }
    if (urlPath === '/favicon.ico') {
      res.writeHead(204).end();
      return;
    }

    const asset = routes.get(urlPath) ??
      (/^\/dist\/(?:themes\/)?[\w-]+(?:\.min)?\.(?:css|js)$/.test(urlPath) ? urlPath : null);
    if (!asset) {
      res.writeHead(404).end('Not found');
      return;
    }

    const filename = path.join(rootDir, asset);
    let body;
    try {
      if (await realpath(filename) !== filename) {
        res.writeHead(404).end('Not found');
        return;
      }
      body = await readFile(filename);
    } catch {
      res.writeHead(404).end('Not found');
      return;
    }

    res.writeHead(200, { 'Content-Type': mimeTypes[path.extname(filename)] }).end(body);
  });
}

if (process.argv[1] && await realpath(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 4173);
  const server = createShowcaseServer();
  server.listen(port, '127.0.0.1', () => {
    console.log(`web-themes showcase running at http://127.0.0.1:${server.address().port}`);
  });
}
