import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const port = Number(process.env.PORT || 8768);
const host = process.env.WORKBENCH_HOST || '127.0.0.1';
const types = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2'
};

const server = createServer(async (request, response) => {
  try {
    const requestPath = new URL(request.url, `http://${host}:${port}`).pathname;
    const relativePath = requestPath === '/' ? 'index.html' : decodeURIComponent(requestPath.slice(1));
    const filePath = resolve(root, relativePath);
    const allowed = filePath.startsWith(root) && (relativePath === 'index.html'
      || ['app.js', 'combobox.js', 'customer-initials.js', 'styles.css'].includes(relativePath)
      || /^(images|fonts|icons)\//.test(relativePath));
    const type = types[extname(filePath)];
    if (!allowed || !type) {
      response.writeHead(404);
      response.end('Not found');
      return;
    }
    const data = await readFile(filePath);
    response.writeHead(200, { 'Content-Type': `${type}; charset=utf-8`, 'Cache-Control': 'no-store' });
    response.end(data);
  } catch {
    response.writeHead(404);
    response.end('Not found');
  }
});

server.listen(port, host, () => console.log(`Aopin preview listening on http://${host}:${port}`));
