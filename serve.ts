// Local preview server for The Tide Ledger (Node 22, standard library only).
// Serves game/ at http://localhost:8080 so the room can be played and
// screenshotted in a desktop browser exactly as the grader's static server
// would serve it. Not part of the hand-in; main.ts does that.

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const gameDir = fileURLToPath(new URL('./game/', import.meta.url));
const port = Number(process.env.PORT ?? 8080);

const contentTypes: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
};

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url ?? '/', 'http://localhost');
    const requested = url.pathname === '/' ? '/index.html' : url.pathname;
    const relative = normalize(decodeURIComponent(requested)).replace(/^(\.\.[/\\])+/, '');
    const filePath = join(gameDir, relative);
    if (!filePath.startsWith(gameDir)) throw new Error('outside game/');
    const body = await readFile(filePath);
    response.writeHead(200, {
      'content-type': contentTypes[extname(filePath)] ?? 'application/octet-stream',
      'cache-control': 'no-store',
    });
    response.end(body);
  } catch {
    response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    response.end('Not found in game/.');
  }
});

server.listen(port, () => {
  console.log(`The Tide Ledger is open at http://localhost:${port}/ (serving game/)`);
});
