// Prüft den Code aus der Zentralkern-Architektur, der einen Browser braucht: Fehlerprotokoll, Speicher, Stile, Notansicht. In Chromium und WebKit, rund 10 Sekunden
//   node arbeit/umbau/code/browser.mjs <Ordner mit node_modules/playwright>     ohne Angabe: ../ReiseLogBuch/tests
import http from 'node:http'; import { readFileSync, existsSync } from 'node:fs'; import a from 'node:assert/strict'; import { createRequire } from 'node:module'; import { resolve } from 'node:path'; import { fileURLToPath } from 'node:url';
const at = f => fileURLToPath(new URL(f, import.meta.url)), read = f => existsSync(at(f)) ? readFileSync(at(f), 'utf8') : '';
const pw = createRequire(resolve(process.argv[2] ?? at('../../../../ReiseLogBuch/tests')) + '/')('playwright');
const code = read('rescue.js');
const page=k=>`<!doctype html><meta name=viewport content="width=device-width"><body><p>…</p><script>${code}\nconst R=createRescue({app:'packliste',version:'1.0.0',wait:300});</script>`+
 ({gesund:`<script>R.ready();document.body.textContent='läuft'</script>`,harmlos:`<script>setTimeout(()=>{R.ready();document.body.textContent='läuft'},100);throw new Error('egal')</script>`,
  fehler:`<script>throw new Error('Geheim Müller')</script>`,datei:`<script src="fehlt.js"></script>`,promise:`<script>Promise.reject(new TypeError('x'))</script>`,leer:`<body>leer`}[k]);
const css = { 'base': ':root{--r:1px}', 'form/round': ':root{--r:20px}', 'form/soft': ':root{--r:9px}', 'color/apple': ':root{--c:blue}', 'color/slate': ':root{--c:teal}' };
const server = http.createServer((q, r) => {
  const k = q.url.slice(1).split('?')[0], sheet = /^lib\/(?:styles\/)?(.+)\.css$/.exec(k)?.[1], send = (type, text) => { r.writeHead(200, { 'content-type': `${type}; charset=utf-8` }); r.end(text); };
  if (sheet) return css[sheet] ? setTimeout(() => send('text/css', css[sheet]), 60) : (r.writeHead(404), r.end());
  if (k === 'stile') return send('text/html', `<!doctype html><head>${read('head.html')}<script>${read('appearance.js')}</script></head><body>x`);
  if (k === 'daten') return send('text/html', `<!doctype html><body><button id="x">x</button><script>${read('journal.js')}\n${read('store.js')}</script>`);
  if (k === 'fehlt.js') { r.writeHead(404); return r.end(); }
  send('text/html', page(k));
}).listen(0), u = `http://localhost:${server.address().port}/`;
let red = 0;
const parts = {
  'Fehlerprotokoll': [['journal.js'], async p => {
    await p.goto(u + 'daten');
    a.deepEqual(await p.evaluate(async () => {
      const j = createJournal({ storage: localStorage, app: 'packliste', version: '1.0.0', limit: 3 }), x = document.getElementById('x');
      x.onclick = () => { throw new TypeError('Geheim: Anna'); }; x.click(); Promise.reject(new RangeError('x')); await new Promise(r => setTimeout(r, 60));
      const types = j.read().map(e => e.type).sort(), secret = localStorage['packliste.journal'].includes('Anna'); for (let i = 0; i < 5; i++) j.add(new Error('n'));
      return [types, secret, j.read().length];
    }), [['RangeError', 'TypeError'], false, 3]);
  }],
  'Speicher': [['store.js'], async p => {
    await p.goto(u + 'daten');
    const open = `new Promise(ok => { const r = indexedDB.open('packliste', 1); r.onupgradeneeded = () => r.result.createObjectStore('entries'); r.onsuccess = () => ok(r.result); })`;
    a.deepEqual(await p.evaluate(`(async () => { const db = await ${open}, s = createStore({ db, area: localStorage, app: 'packliste' }); await s.write({ a: { t: 1 }, b: { t: 2 } });
      const got = [await s.read('a'), await s.read('b'), (await s.read('c')) ?? null, localStorage['packliste.pending'] ?? null]; localStorage['packliste.pending'] = JSON.stringify({ z: { t: 5 }, b: null }); return got; })()`), [{ t: 1 }, { t: 2 }, null, null]);
    await p.reload();   // beendet, bevor die Datenbank fertig war: der nächste Start holt es nach
    a.deepEqual(await p.evaluate(`(async () => { const s = createStore({ db: await ${open}, area: localStorage, app: 'packliste' }); await s.recover(); await Promise.all([s.write({ q: 1 }), s.write({ w: 2 })]);
      return [await s.read('z'), (await s.read('b')) ?? null, await s.read('q'), await s.read('w'), localStorage['packliste.pending'] ?? null]; })()`), [{ t: 5 }, null, 1, 2, null]);
  }],
  'Stile': [['head.html', 'appearance.js'], async p => {
    await p.goto(u + 'stile'); await p.waitForLoadState(); const now = () => p.evaluate(() => ['--r', '--c'].map(v => getComputedStyle(document.documentElement).getPropertyValue(v)));
    a.deepEqual(await now(), ['20px', 'blue']);
    const select = list => p.evaluate(async l => { window.styles ??= createStyles({ app: 'packliste', choices: { form: ['round', 'soft', 'lost'], color: ['apple', 'slate'] }, path: 'lib/styles/', storage: localStorage }); return Promise.all(l.map(x => styles.select(...x))); }, list);
    await select([['color', 'slate']]); a.deepEqual(await now(), ['20px', 'teal']);
    await select([['form', 'lost']]); a.deepEqual(await now(), ['20px', 'teal']);                        // Datei fehlt: alles bleibt
    await select([['form', 'soft'], ['form', 'round'], ['form', 'soft']]); a.deepEqual(await now(), ['9px', 'teal']);   // schnell umgeschaltet: der letzte gilt
    await p.goto(u + 'stile'); await p.waitForLoadState(); a.deepEqual(await now(), ['9px', 'teal']);      // Neustart
  }],
  'Notansicht': [['rescue.js'], async p => {
  const auf=async k=>{await p.goto(u+k);await p.waitForTimeout(500);return p.evaluate(()=>document.body.innerText)}, fs = { readFileSync };
  await p.goto(u+'gesund');await p.evaluate(async()=>{localStorage.clear();for(const d of await indexedDB.databases())await new Promise(ok=>{indexedDB.deleteDatabase(d.name).onsuccess=ok})});
  a.equal(await auf('gesund'),'läuft');a.equal(await auf('harmlos'),'läuft');
  for(const k of ['datei','promise','fehler'])a.match(await auf(k),/konnte nicht starten[\s\S]*Backup sichern/);
  await p.evaluate(()=>{delete Navigator.prototype.canShare});
  const lade=async t=>{const [d]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:t}).click()]);return JSON.parse(fs.readFileSync(await d.path(),'utf8'))};
  a.deepEqual((await lade('Backup sichern')).entries,{});a.equal(await p.evaluate(async()=>(await indexedDB.databases()).length),0);
  await p.evaluate(()=>new Promise(d=>{localStorage.setItem('packliste.settings','{"a":1}');localStorage.setItem('andere.x','1');const r=indexedDB.open('packliste',3);r.onupgradeneeded=()=>r.result.createObjectStore('entries');r.onsuccess=()=>{const t=r.result.transaction('entries','readwrite');t.objectStore('entries').put({title:'Grüße 👋'},'k3f9');t.oncomplete=()=>{r.result.close();d()}}}));
  a.doesNotMatch(await p.evaluate(()=>document.body.innerText),/noch auf diesem/);a.match(await auf('fehler'),/noch auf diesem Gerät/);await p.evaluate(()=>{delete Navigator.prototype.canShare});
  const x=await lade('Backup sichern');a.deepEqual(x.entries,{k3f9:{title:'Grüße 👋'}});a.deepEqual(x.local,{'packliste.settings':'{"a":1}'});
  const l=await lade('Protokoll teilen');a.equal(l.errors[0].type,'Error');a.ok(!JSON.stringify(l).includes('Müller'));
  }],
};
await Promise.all(['chromium', 'webkit'].map(async n => {
  const b = await pw[n].launch();
  for (const [name, [files, run]] of Object.entries(parts)) {
    if (files.some(f => !existsSync(at(f)))) { console.log(`– ${n} ${name}: übersprungen, umgezogen`); continue; }
    const c = await b.newContext({ locale: 'de-AT', acceptDownloads: true, viewport: { width: 390, height: 844 } });
    try { await run(await c.newPage()); console.log(`✓ ${n} ${name}`); } catch (e) { red++; console.log(`✗ ${n} ${name}: ${e.message.replace(/\s*\n\s*/g, ' ').slice(0, 400)}`); }
    await c.close();
  }
  await b.close();
}));
server.close(); process.exitCode = red ? 1 : 0;
