// Prüft den Code aus der Zentralkern-Architektur, der einen Browser braucht: Stile. In Chromium und WebKit, rund 10 Sekunden. Gebaut sind der Speicher (node tests/ports.mjs storage), Fehlerprotokoll und Notansicht (node tests/flow.mjs journal rescue)
//   node notes/rebuild/code/browser.mjs <Ordner mit node_modules/playwright> [--gegenprobe]     ohne Ordner: ../ReiseLogBuch/tests
//   --gegenprobe baut in jeden Teil aus ‚bugs‘ einen Fehler ein, der rot werden muss
import http from 'node:http'; import { readFileSync, existsSync } from 'node:fs'; import a from 'node:assert/strict'; import { createRequire } from 'node:module'; import { resolve } from 'node:path'; import { fileURLToPath } from 'node:url';
const args = process.argv.slice(2), counter = args.includes('--gegenprobe'), folder = args.find(x => !x.startsWith('--'));
const at = f => fileURLToPath(new URL(f, import.meta.url)), source = f => existsSync(at(f)) ? readFileSync(at(f), 'utf8') : '';
let bug = null;   // eingebauter Fehler: [Datei, Stelle, Ersatz]
const read = f => { const text = source(f); if (bug?.[0] !== f) return text; a.ok(text.includes(bug[1]), `Stelle der Gegenprobe fehlt in ${f}`); return text.replace(bug[1], () => bug[2]); };
const pw = createRequire(resolve(folder ?? at('../../../../ReiseLogBuch/tests')) + '/')('playwright');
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
  r.writeHead(404); r.end();
}).listen(0), u = `http://localhost:${server.address().port}/`;
let red = 0;
const parts = {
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
