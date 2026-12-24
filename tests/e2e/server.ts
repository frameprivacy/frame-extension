import http from 'node:http';
import { URL } from 'node:url';

const PAGE = `<!doctype html><html><head><meta charset="utf-8"><title>Frame e2e</title></head>
<body>
<canvas id="c" width="8" height="8"></canvas>
<input id="email" type="email" autocomplete="email">
<script>
  const canvas = document.getElementById('c');
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'rgb(13,35,57)';
  ctx.fillRect(0, 0, 8, 8);
  window.__pixel = () => Array.from(ctx.getImageData(0, 0, 1, 1).data);
  window.__gpc = () => navigator.globalPrivacyControl === true;
</script>
</body></html>`;

export function startTestServer(port: number): Promise<http.Server> {
  const server = http.createServer((req, res) => {
    const url = new URL(req.url || '/', `http://${req.headers.host || '127.0.0.1'}`);
    if (url.pathname === '/echo') {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ path: url.pathname + url.search, gpc: req.headers['sec-gpc'] ?? null }));
      return;
    }
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(PAGE);
  });
  return new Promise((resolve) => {
    server.listen(port, '127.0.0.1', () => resolve(server));
  });
}
