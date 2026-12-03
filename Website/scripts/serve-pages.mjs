import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve('out'), base = process.env.NEXT_PUBLIC_BASE_PATH || '/Garage-System';
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.txt': 'text/plain', '.xml': 'application/xml' };
const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://localhost');
    if (url.pathname !== base && !url.pathname.startsWith(`${base}/`)) { response.writeHead(404); response.end(); return; }
    let target = path.resolve(root, `.${decodeURIComponent(url.pathname.slice(base.length) || '/')}`);
    if (target !== root && !target.startsWith(`${root}${path.sep}`)) { response.writeHead(403); response.end(); return; }
    if ((await stat(target)).isDirectory()) {
      if (!url.pathname.endsWith('/')) { response.writeHead(308, { Location: `${url.pathname}/${url.search}` }); response.end(); return; }
      target = path.join(target, 'index.html');
    }
    response.writeHead(200, { 'Content-Type': types[path.extname(target)] || 'application/octet-stream' });
    response.end(await readFile(target));
  } catch { response.writeHead(404, { 'Content-Type': 'text/html' }); response.end(await readFile(path.join(root, '404.html')).catch(() => 'Not found')); }
});
server.listen(Number(process.env.PORT || 3013), '127.0.0.1', () => console.log(`Pages preview: http://127.0.0.1:${process.env.PORT || 3013}${base}/`));
