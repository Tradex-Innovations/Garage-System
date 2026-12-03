import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve('out'), base = process.env.NEXT_PUBLIC_BASE_PATH || '/Garage-System';
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.txt': 'text/plain', '.xml': 'application/xml', '.mp4': 'video/mp4' };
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
    const { size } = await stat(target);
    const headers = { 'Content-Type': types[path.extname(target)] || 'application/octet-stream', 'Accept-Ranges': 'bytes' };
    const range = request.headers.range;
    let start = 0, end = size - 1, status = 200;
    if (range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (!match || (!match[1] && !match[2])) { response.writeHead(416, { 'Content-Range': `bytes */${size}` }); response.end(); return; }
      start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
      end = match[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1;
      if (start > end || start >= size) { response.writeHead(416, { 'Content-Range': `bytes */${size}` }); response.end(); return; }
      status = 206; headers['Content-Range'] = `bytes ${start}-${end}/${size}`;
    }
    response.writeHead(status, { ...headers, 'Content-Length': end - start + 1 });
    if (request.method === 'HEAD') response.end();
    else createReadStream(target, { start, end }).on('error', () => response.destroy()).pipe(response);
  } catch { response.writeHead(404, { 'Content-Type': 'text/html' }); response.end(await readFile(path.join(root, '404.html')).catch(() => 'Not found')); }
});
server.listen(Number(process.env.PORT || 3013), '127.0.0.1', () => console.log(`Pages preview: http://127.0.0.1:${process.env.PORT || 3013}${base}/`));
