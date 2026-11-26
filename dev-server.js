// Local preview server. Weather requests use the existing public API so no
// credential needs to be stored in the browser or in this checkout.
const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');

const files = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/index.html', ['index.html', 'text/html; charset=utf-8']],
  ...['style.css', 'icons.css', 'design.css', 'motion.css', 'light-theme.css'].map((name) => [`/${name}`, [name, 'text/css; charset=utf-8']]),
  ...['app.js', 'mood.js'].map((name) => [`/js/${name}`, [`js/${name}`, 'text/javascript; charset=utf-8']]),
]);

http.createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');
  if (request.method !== 'GET') { response.writeHead(405).end(); return; }
  if (url.pathname === '/api/weather') {
    try {
      const upstream = new URL('https://cred-inspired-weather-dashboard.vercel.app/api/weather');
      upstream.searchParams.set('city', url.searchParams.get('city') || '');
      const result = await fetch(upstream, { signal: AbortSignal.timeout(10000) });
      response.writeHead(result.status, { 'Content-Type': result.headers.get('content-type') || 'application/json', 'Cache-Control': 'no-store' });
      response.end(await result.text());
    } catch {
      response.writeHead(503, { 'Content-Type': 'application/json' });
      response.end(JSON.stringify({ error: { message: 'Unable to reach the weather service.' } }));
    }
    return;
  }
  const file = files.get(url.pathname);
  if (!file) { response.writeHead(404).end('Not found'); return; }
  try {
    const contents = await fs.readFile(path.join(__dirname, file[0]));
    response.writeHead(200, { 'Content-Type': file[1], 'Cache-Control': 'no-store' });
    response.end(contents);
  } catch {
    response.writeHead(500).end('Unable to load the page');
  }
}).listen(4173, '127.0.0.1', () => console.log('Local dashboard: http://127.0.0.1:4173'));
