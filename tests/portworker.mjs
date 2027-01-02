// AppDesign · tests/portworker.mjs – eigener kleiner Server mit der echten Bean serviceworker, für die Anschlüsse network und update (tests/ports.mjs, Umsetzungsplan Schritt 2.3, APD-149)
//   await withWorker({ context, url }, async ({ page, server }) => { … })
// page ist geöffnet und wird vom Service Worker bedient. ui.js, design.css und die Bean kommen von url, also mit dem eingebauten Fehler einer Gegenprobe.
// server.stop() und start(): Netz weg und wieder da, am selben Port · hang: antwortet nicht mehr · version und page: Version in sw.js und in index.html
import { createServer } from 'node:http';

export async function withWorker({ context, url }, run) {
  const get = async f => (await fetch(url + f)).text(), files = { '/ui.js': ['text/javascript', await get('ui.js')], '/design.css': ['text/css', await get('design.css')], '/serviceworker.js': ['text/javascript', await get('sw.js')] }, html = await get('');
  let http = null, port = 0;
  const server = {
    hang: false, version: '1.0.0', page: '1.0.0',
    async start() {
      http = createServer((q, r) => {
        if (server.hang) return;
        const path = q.url.split('?')[0], [type, text] = files[path] ?? (path === '/' ? ['text/html', html.replace('<title>', `<title>${server.page} `)] : path === '/sw.js' ? ['text/javascript', `importScripts('serviceworker.js');\nAD.createServiceWorker({ cache: 'probe-${server.version}', fassung: './', files: ['./'] });`] : []);
        if (!type) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': `${type}; charset=utf-8`, 'cache-control': 'no-store' }); r.end(text);
      });
      await new Promise((ok, no) => http.once('error', no).listen(port, ok)); port = http.address().port;
    },
    async stop() { http.closeAllConnections(); await new Promise(ok => http.close(ok)); },
  };
  await server.start(); const page = await context.newPage(); page.setDefaultTimeout(15000);
  try {
    const at = `http://localhost:${port}/`; await page.goto(at);
    await page.evaluate(async () => { const taken = new Promise(ok => navigator.serviceWorker.addEventListener('controllerchange', ok, { once: true })); await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }); if (!navigator.serviceWorker.controller) await taken; });
    await run({ page, server });
  } finally { server.hang = false; await page.close(); if (http.listening) await server.stop(); }
}
