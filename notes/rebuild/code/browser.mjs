// Prüft den Code aus der Zentralkern-Architektur, der einen Browser braucht: Fehlerprotokoll, Stile, Notansicht. In Chromium und WebKit, rund 10 Sekunden. Der Speicher ist gebaut: node tests/ports.mjs storage
//   node notes/rebuild/code/browser.mjs <Ordner mit node_modules/playwright> [--gegenprobe]     ohne Ordner: ../ReiseLogBuch/tests
//   --gegenprobe baut in jeden Teil aus ‚bugs‘ einen Fehler ein, der rot werden muss
import http from 'node:http'; import { readFileSync, existsSync } from 'node:fs'; import a from 'node:assert/strict'; import { createRequire } from 'node:module'; import { resolve } from 'node:path'; import { fileURLToPath } from 'node:url';
const args = process.argv.slice(2), counter = args.includes('--gegenprobe'), folder = args.find(x => !x.startsWith('--'));
const at = f => fileURLToPath(new URL(f, import.meta.url)), source = f => existsSync(at(f)) ? readFileSync(at(f), 'utf8') : '';
let bug = null;   // eingebauter Fehler: [Datei, Stelle, Ersatz]
const read = f => { const text = source(f); if (bug?.[0] !== f) return text; a.ok(text.includes(bug[1]), `Stelle der Gegenprobe fehlt in ${f}`); return text.replace(bug[1], () => bug[2]); };
const pw = createRequire(resolve(folder ?? at('../../../../ReiseLogBuch/tests')) + '/')('playwright');
const code = read('rescue.js');
const page=k=>`<!doctype html><meta name=viewport content="width=device-width"><body><p>…</p><script>${code}\nconst R=createRescue({app:'packliste',version:'1.0.0',wait:300});</script>`+
 ({gesund:`<script>R.ready();document.body.textContent='läuft'</script>`,harmlos:`<script>setTimeout(()=>{R.ready();document.body.textContent='läuft'},100);throw new Error('egal')</script>`,
  fehler:`<script>throw new Error('Geheim Müller')</script>`,datei:`<script src="fehlt.js"></script>`,promise:`<script>Promise.reject(new TypeError('x'))</script>`,leer:`<body>leer`}[k]);
const css = { 'base': () => ':root { --r-control: 1px; --accent: red; }',
  'styles': () => `:root[data-form="round"] { --r-control: 20px; } :root[data-color="apple"] { --accent: #007aff; }\n${read('form/soft.css')}\n${read('color/slate.css')}` };
// hält bei jedem gezeichneten Bild fest, welcher Stil gerade gilt
const watch = `<script>window.seen = []; (function look() { requestAnimationFrame(() => { const s = getComputedStyle(document.documentElement); seen.push(s.getPropertyValue('--r-control') + ' ' + s.getPropertyValue('--accent')); look(); }); })()</script>`;
const server = http.createServer((q, r) => {
  const k = q.url.slice(1).split('?')[0], sheet = /^lib\/(.+)\.css$/.exec(k)?.[1], send = (type, text) => { r.writeHead(200, { 'content-type': `${type}; charset=utf-8` }); r.end(text); };
  if (sheet) return css[sheet] ? setTimeout(() => send('text/css', css[sheet]()), 150) : (r.writeHead(404), r.end());
  if (k === 'stile') {   // der Rest der Seite kommt später, damit schon vorher gezeichnet wird
    r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); r.write(`<!doctype html><head>${read('head.html')}${watch}<script>${read('appearance.js')}</script></head><body><p>${'x '.repeat(2000)}</p>`);
    return setTimeout(() => r.end('<p>Ende</p>'), 400);
  }
  if (k === 'daten') return send('text/html', `<!doctype html><body><button id="x">x</button><script>${read('journal.js')}</script>`);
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
  'Stile': [['head.html', 'appearance.js'], async p => {
    const now = () => p.evaluate(() => { const s = getComputedStyle(document.documentElement); return s.getPropertyValue('--r-control') + ' ' + s.getPropertyValue('--accent'); });
    const start = async style => { await p.goto(u + 'stile'); await p.waitForLoadState(); a.equal(await now(), style); const seen = await p.evaluate(() => seen); a.ok(seen.length > 5, 'zu wenige Bilder'); a.deepEqual([...new Set(seen)], [style]); };
    const select = list => p.evaluate(l => { const styles = createStyles({ app: 'packliste', choices: { form: ['round', 'soft'], color: ['apple', 'slate'] }, storage: localStorage }); for (const x of l) styles.select(...x); return styles.value; }, list);
    await start('20px #007aff');
    a.deepEqual(await select([['color', 'slate']]), { form: 'round', color: 'slate' }); a.equal(await now(), '20px #0b6b78');
    await a.rejects(select([['form', 'lost']]), /wird nicht angeboten/); a.equal(await now(), '20px #0b6b78');
    await select([['form', 'soft'], ['form', 'round'], ['form', 'soft']]); await start('8px #0b6b78');   // Neustart: kein Bild zeigt einen anderen Stil
    await p.evaluate(() => document.documentElement.classList.add('ad-appearance-dark')); a.equal(await now(), '8px #5cc4d3');
    await p.evaluate(() => localStorage.setItem('packliste.style.form', 'lost')); await start('20px #0b6b78');   // wird nicht mehr angeboten: Vorgabe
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
// Je Teil ein eingebauter Fehler, den die Prüfung finden muss
const bugs = {
  'Stile': ['head.html', 'document.documentElement.dataset[kind] = names.includes(saved) ? saved : names[0];', "document.documentElement.dataset[kind] = names[0]; addEventListener('load', () => { document.documentElement.dataset[kind] = names.includes(saved) ? saved : names[0]; });"],
};
const browsers = Object.fromEntries(await Promise.all(['chromium', 'webkit'].map(async n => [n, await pw[n].launch()])));
const check = async (n, name) => {   // gibt die Fehlermeldung zurück, null heißt in Ordnung
  const c = await browsers[n].newContext({ locale: 'de-AT', acceptDownloads: true, viewport: { width: 390, height: 844 } });
  try { await parts[name][1](await c.newPage()); return null; } catch (e) { return e.message.replace(/\s*\n\s*/g, ' ').slice(0, 400); } finally { await c.close(); }
};
for (const name of Object.keys(counter ? bugs : parts)) {
  if (parts[name][0].some(f => !existsSync(at(f)))) { console.log(`– ${name}: übersprungen, umgezogen`); continue; }
  bug = counter ? bugs[name] : null;
  await Promise.all(Object.keys(browsers).map(async n => {
    const error = await check(n, name), ok = counter ? error : !error; if (!ok) red++;
    console.log(`${ok ? '✓' : '✗'} ${n} ${name}${counter ? error ? `: Fehler gefunden (${error.slice(0, 120)})` : ': eingebauter Fehler bleibt unbemerkt' : error ? `: ${error}` : ''}`);
  }));
}
await Promise.all(Object.values(browsers).map(b => b.close()));
server.close(); process.exitCode = red ? 1 : 0;
