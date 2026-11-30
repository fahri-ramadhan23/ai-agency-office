import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  confirmTask,
  createTask,
  exportPublicSnapshot,
  getOfficeState,
  recordAgentEvent,
} from './db.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '..', 'dist');
const PORT = Number(process.env.PORT || 4177);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

const sseClients = new Set();

function broadcastSse(payload) {
  const data = `data: ${JSON.stringify(payload)}\n\n`;
  for (const res of sseClients) {
    try {
      res.write(data);
    } catch {
      sseClients.delete(res);
    }
  }
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(data));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1e6) req.destroy();
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function serveStatic(reqPath, res) {
  const safePath = path.normalize(reqPath === '/' ? '/index.html' : reqPath).replace(/^(\.\.[/\\])+/, '');
  const filePath = path.join(DIST_DIR, safePath);
  if (!filePath.startsWith(DIST_DIR) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404);
    res.end('Not found. Jalankan npm run build terlebih dahulu.');
    return;
  }
  const ext = path.extname(filePath);
  res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
}

export function startOfficeServer(port = PORT) {
  exportPublicSnapshot();

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url || '/', `http://127.0.0.1:${port}`);

    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      });
      res.end();
      return;
    }

    if (req.method === 'GET' && url.pathname === '/api/state') {
      sendJson(res, 200, getOfficeState());
      return;
    }

    if (req.method === 'GET' && url.pathname === '/api/events') {
      res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
        'Access-Control-Allow-Origin': '*',
      });
      res.write(`data: ${JSON.stringify({ type: 'init', state: getOfficeState() })}\n\n`);
      sseClients.add(res);
      req.on('close', () => sseClients.delete(res));
      return;
    }

    if (req.method === 'POST' && url.pathname === '/api/tasks') {
      try {
        const body = await readJsonBody(req);
        const result = createTask(body);
        broadcastSse({ type: 'update', ...result });
        sendJson(res, 201, result);
      } catch (err) {
        sendJson(res, 400, { error: String(err) });
      }
      return;
    }

    const confirmMatch = url.pathname.match(/^\/api\/tasks\/(\d+)\/confirm$/);
    if (req.method === 'POST' && confirmMatch) {
      try {
        const body = await readJsonBody(req);
        const decision = body.decision === 'deferred' ? 'deferred' : 'approved';
        const result = confirmTask(Number(confirmMatch[1]), decision);
        broadcastSse({ type: 'update', ...result });
        sendJson(res, 200, result);
      } catch (err) {
        sendJson(res, 400, { error: String(err) });
      }
      return;
    }

    if (req.method === 'POST' && url.pathname === '/api/agent-event') {
      try {
        const body = await readJsonBody(req);
        const result = recordAgentEvent(body);
        broadcastSse({ type: 'update', ...result });
        sendJson(res, 201, result);
      } catch (err) {
        sendJson(res, 400, { error: String(err) });
      }
      return;
    }

    serveStatic(url.pathname, res);
  });

  server.listen(port, '0.0.0.0', () => {
    console.log(`FAHRI AGENT OFFICE (SQLite + SSE) aktif di http://127.0.0.1:${port} (LAN: http://172.16.0.127:${port})`);
  });
  return server;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  startOfficeServer();
}
