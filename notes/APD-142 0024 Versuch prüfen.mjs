// Versuch APD-142 (Sitzung AppDesign 0024): prüft den Versuch arbeit/APD-142/ in Chromium und WebKit, bevor der Nutzer ihn bekommt.
// Eigener Webserver über dem Ordner neben AppDesign; Netz nachgebildet wie tests/offline.mjs (‚aus‘ = Abbruch, ‚haengt‘ = keine Antwort).
// Fälle: V/1 Einrichten (steuert, Basis 1, Speicher), V/3 ohne Netz neu öffnen, V/3b Netz hängt (≤ 4,5 s), V/4 Netz kommt zurück (≤ 15 s),
// V/5 Update auf Basis 2 (der Server liefert sw.js und index.html mit basis-2), danach ohne Netz.
// Aufruf: node 'arbeit/APD-142 0024 Versuch prüfen.mjs' [chromium|webkit]; Gegenprobe mit GEGENPROBE=1 (muss rot werden)
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { join, extname } from 'node:path';
const { chromium, webkit } = createRequire('/home/user/ReiseLogBuch/tests/')('playwright');

const root = fileURLToPath(new URL('../../', import.meta.url));
const TYP = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
let netz = 'an', stufe = 1;
const offen = new Set();
const server = createServer(async (req, res) => {
  if (netz === 'aus') return req.socket.destroy();
  if (netz === 'haengt') { offen.add(res); return; }
  let pfad = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (pfad.endsWith('/')) pfad += 'index.html';
  try {
    let body = await readFile(join(root, pfad));
    // Die Dateien stehen seit Stufe 2 auf basis-2; Stufe 1 bildet der Server nach (basis-2 → basis-1)
    if (stufe === 1 && /\/arbeit\/APD-142\/app\/(sw\.js|index\.html)$/.test(pfad))
      body = String(body).replaceAll('basis-2', 'basis-1').replaceAll('versuch-apd142-2', 'versuch-apd142-1');
    // Gegenprobe (GEGENPROBE=1): sw.js bindet eine fehlende Basis ein – V/1 muss rot werden
    if (process.env.GEGENPROBE && pfad.endsWith('/arbeit/APD-142/app/sw.js')) body = String(body).replace("'../basis-1/'", "'../basis-fehlt/'");
    res.writeHead(200, { 'content-type': TYP[extname(pfad)] || 'application/octet-stream', 'cache-control': 'no-cache' });
    res.end(req.method === 'HEAD' ? undefined : body);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/AppDesign/arbeit/APD-142/app/`;
const loesen = () => { for (const r of offen) r.socket?.destroy(); offen.clear(); };

const lesen = p => p.evaluate(() => window.__old ? null : Object.fromEntries(['sw', 'basis', 'netz', 'datei'].map(id => [id, document.getElementById(id)?.textContent]))).catch(() => null);
async function bis(p, ms, ok) {
  const ende = Date.now() + ms; let z = null;
  while (Date.now() < ende) { z = await lesen(p); if (z && ok(z)) return { z, ms: ms - (ende - Date.now()) }; await p.waitForTimeout(100); }
  return { z, ms: null };
}
// die alte Seite ist markiert und zählt nicht (WebKit lässt sie beim Neuöffnen stehen, wie tests/offline.mjs)
const oeffnen = (p, u) => p.evaluate(u => { window.__old = true; location.href = u; }, u).catch(() => {});

const fehler = [];
for (const [name, typ] of Object.entries({ chromium, webkit }).filter(([n]) => !process.argv[2] || process.argv[2] === n)) {
  netz = 'an'; stufe = 1;
  const E = t => fehler.push(`${name}: ${t}`);
  const browser = await typ.launch();
  const c = await browser.newContext({ serviceWorkers: 'allow' }), p = await c.newPage();
  try {
    await p.goto(url);
    let r = await bis(p, 10000, z => z.sw === 'steuert die Seite' && z.basis === '1' && z.netz === 'an' && z.datei === '1');
    if (r.ms === null) { E(`V/1 nach dem Einrichten nicht ‚steuert / 1 / an / 1‘ – gesehen ${JSON.stringify(r.z)}`); continue; }
    const speicher = await p.evaluate(async () => { const k = await caches.keys(); const c = await caches.open(k[0]); return { k, d: (await c.keys()).map(x => new URL(x.url).pathname) }; });
    const soll = ['/app/', '/app/index.html', '/app/manifest.json', '/basis-1/probe.js'];
    if (speicher.k.join() !== 'versuch-apd142-1' || !soll.every(s => speicher.d.some(d => d.endsWith(s)))) E(`V/1 Speicher ${JSON.stringify(speicher)}`);
    else console.log(`✓ ${name} V/1 eingerichtet, Speicher ${speicher.d.length} Dateien`);

    netz = 'aus'; await oeffnen(p, url);
    r = await bis(p, 6000, z => z.sw === 'steuert die Seite' && z.basis === '1' && z.netz === 'aus' && z.datei === '1');
    if (r.ms === null) E(`V/3 ohne Netz – gesehen ${JSON.stringify(r.z)}`); else console.log(`✓ ${name} V/3 ohne Netz nach ${r.ms} ms`);

    netz = 'haengt'; await oeffnen(p, url + '?start=1');
    r = await bis(p, 4500, z => z.basis === '1' && z.netz === 'aus' && z.datei === '1');
    if (r.ms === null) E(`V/3b Netz hängt – nicht in 4,5 s, gesehen ${JSON.stringify(r.z)}`); else console.log(`✓ ${name} V/3b Netz hängt, da nach ${r.ms} ms`);

    netz = 'an'; loesen();
    r = await bis(p, 15000, z => z.netz === 'an');
    if (r.ms === null) E(`V/4 Netz zurück – nach 15 s noch ${JSON.stringify(r.z)}`); else console.log(`✓ ${name} V/4 Netz wieder an nach ${r.ms} ms`);

    stufe = 2; await oeffnen(p, url);
    r = await bis(p, 10000, z => z.basis === '2' && z.datei === '2');
    if (r.ms === null) { await oeffnen(p, url); r = await bis(p, 10000, z => z.basis === '2' && z.datei === '2'); if (r.ms !== null) console.log(`ℹ ${name} V/5 Basis 2 erst beim zweiten Öffnen`); }
    if (r.ms === null) E(`V/5 Update – gesehen ${JSON.stringify(r.z)}`); else console.log(`✓ ${name} V/5 Basis 2 nach ${r.ms} ms`);
    // alter Speicher: höchstens 5 s warten; bleibt er, ist es ein Hinweis (gleiche Stelle in sw.js 3.62.0, siehe Stand-Datei), kein Fehler des Versuchs
    let k2 = [];
    for (let i = 0; i < 50; i++) { k2 = await p.evaluate(() => caches.keys()).catch(() => []); if (k2.join() === 'versuch-apd142-2') break; await p.waitForTimeout(100); }
    if (!k2.includes('versuch-apd142-2')) E(`V/5 neuer Speicher fehlt: ${k2}`);
    else if (k2.length > 1) console.log(`ℹ ${name} V/5 alter Speicher bleibt neben dem neuen: ${k2.join(', ')}`);

    netz = 'aus'; await oeffnen(p, url);
    r = await bis(p, 6000, z => z.basis === '2' && z.netz === 'aus' && z.datei === '2');
    if (r.ms === null) E(`V/5 danach ohne Netz – gesehen ${JSON.stringify(r.z)}`); else console.log(`✓ ${name} V/5 ohne Netz mit Basis 2 nach ${r.ms} ms`);
  } finally { netz = 'an'; loesen(); await c.close(); await browser.close(); }
}
server.closeAllConnections?.(); server.close();
if (fehler.length) { console.log(fehler.map(f => '✗ ' + f).join('\n')); process.exit(1); }
console.log('✓ Versuch APD-142 grün');
