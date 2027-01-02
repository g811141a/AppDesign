// AppDesign · tests/ports.mjs – prüft die Anschlüsse: eine Prüfung für alle Fassungen (Zentralkern-Architektur 10, Umsetzungsplan Schritt 2.3, APD-149)
//   node tests/ports.mjs [<anschluss> …]      ohne Namen: alle mit v6/ports/<name>/test.mjs
//     --browser webkit      statt chromium
//     --countercheck        Gegenproben aus faults: Jeder eingebaute Fehler muss rot werden, und zwar an der genannten Stelle
//     --root <Ordner>       anderes AppDesign statt dieses
// Zwei Fassungen je Anschluss: ‚Browser‘ ist port.js im zusammengesetzten ui.js auf einer echten Seite, ‚Arbeitsspeicher‘ ist memory.mjs, ohne Browser und nie ausgeliefert.
// test.mjs exportiert:
//   port       Name des Anschlusses im Code, z. B. 'sharePort'
//   contract   async (port, t, device) => { … } – der Vertrag, läuft in beiden Fassungen. Die Funktion wandert als Text in die Seite: nichts von außerhalb benutzen.
//                t.same(Name, ist, soll) · await t.fails(Name, () => Aufruf, Fehlername)
//                await device('<Lage>') stellt eine Lage her, z. B. ‚Speicher voll‘, und gibt zurück, was sie zurückgibt, z. B. was beim Gerät ankam
//   devices    { browser: { '<Lage>': () => { … } }, memory: { '<Lage>': port => { … } } } – je Lage, wie sie in dieser Fassung entsteht. Beide nennen dieselben Lagen
//   browser    { '<Name>': async ({ page, context, url, t }) => { … } } – nur, was allein der Browser zeigt. page ist frisch geöffnet
//   faults     { '<Name>': { file, find, replace, expect } } – file: Datei in v6/, expect: Text, der in einer Meldung vorkommen muss
// memory.mjs exportiert create() → neuer Anschluss
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { Script } from 'node:vm';
import { assemble, readParts } from '../tools/assemble.mjs';

const argv = process.argv.slice(2), take = n => { const i = argv.indexOf(n); return i < 0 ? null : argv.splice(i, 2)[1]; }, flag = n => { const i = argv.indexOf(n); return i >= 0 && !!argv.splice(i, 1); };
const root = resolve(take('--root') ?? fileURLToPath(new URL('../', import.meta.url))), browserName = take('--browser') ?? 'chromium', counter = flag('--countercheck');
const { outputs, errors } = readParts(join(root, 'v6')); if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
const LIMIT_MS = 60000, FRAME = 'base/namespace.js', all = readdirSync(join(root, 'v6/ports')).filter(n => existsSync(join(root, `v6/ports/${n}/test.mjs`))).sort(), names = argv.length ? argv : all;
for (const n of names) if (!all.includes(n)) { console.error(`✗ v6/ports/${n}/test.mjs fehlt`); process.exit(1); }

// ui.js mit eingebautem Fehler. Die Anschlüsse sind innen, die Prüfung bekommt sie über window.__ports
function script(port, fault) {
  const parts = outputs['ui.js'].map(p => ({ ...p })), last = parts.pop();
  if (last.path !== FRAME) throw new Error(`${FRAME} steht nicht am Ende von ui.js`);
  if (fault) { const hit = parts.filter(p => p.path === fault.file && p.text.includes(fault.find)); if (hit.length !== 1 || hit[0].text.split(fault.find).length !== 2) throw new Error(`Stelle der Gegenprobe fehlt oder ist nicht eindeutig: ${fault.file}`); hit[0].text = hit[0].text.replace(fault.find, () => fault.replace); }
  const text = `${assemble(parts)}\nwindow.__ports = { port: ${port}, ERROR_NAMES, ERROR_TEXTS };\n${last.text}`;
  try { new Script(text); } catch (e) { throw new Error(`${fault ? `Gegenprobe in ${fault.file} ist` : 'ui.js ist'} kein gültiger Code: ${e.message}`); }   // sonst wäre alles rot, auch ohne dass eine Prüfung etwas merkt
  return text;
}
// Werkzeuge der Prüfung, laufen in der Seite und hier. equal: Vergleich, in der Seite über den Text
function tools(ERROR_NAMES, equal) {
  const found = [], show = v => { try { return JSON.stringify(v) ?? String(v); } catch { return String(v); } };
  return { found, count: 0,
    same(name, got, want) { this.count++; if (!equal(got, want)) found.push(`${name}: ${show(got)} statt ${show(want)}`); },
    async fails(name, run, error) {
      this.count++; let e = null; try { await run(); } catch (x) { e = x; }
      if (!e) found.push(`${name}: kein Fehler, erwartet ${error}`); else if (e.name !== error) found.push(`${name}: ${e.name} (${e.message}) statt ${error}`);
      else if (!ERROR_NAMES.includes(e.name)) found.push(`${name}: ${e.name} steht nicht in base/errors.js`);
    } };
}
const inPage = `const sorted = (_, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(k => [k, v[k]])) : v, plain = v => v === undefined ? 'undefined' : JSON.stringify(v, sorted), makeTools = ${tools};`;

const load = createRequire(process.env.PLAYWRIGHT_FROM ?? join(root, '../ReiseLogBuch/tests/'))('playwright'), browser = await load[browserName].launch();
let served = '';
const server = createServer((q, r) => {
  const path = q.url.split('?')[0], send = (type, text) => { r.writeHead(200, { 'content-type': `${type}; charset=utf-8`, 'cache-control': 'no-store' }); r.end(text); };
  if (path === '/ui.js') return send('text/javascript', served);
  if (path === '/design.css') return send('text/css', assemble(outputs['design.css']));
  if (path === '/sw.js') return send('text/javascript', assemble(outputs['serviceworker.js']));
  if (path === '/') return send('text/html', '<!doctype html><html lang="de"><meta charset="utf-8"><title>Anschlüsse</title><link rel="stylesheet" href="design.css"><body><div id="side"></div><div id="app"></div><dialog id="dlg"></dialog><dialog id="msg"></dialog><script src="ui.js"></script>');
  r.writeHead(404); r.end();
}).listen(0), url = await new Promise(ok => server.on('listening', () => ok(`http://localhost:${server.address().port}/`)));

// Eine Fassung ganz: { found, count }
async function runBrowser(test, fault) {
  served = script(test.port, fault);
  const found = []; let count = 0;
  const open = async () => { const context = await browser.newContext({ locale: 'de-DE', timezoneId: 'Europe/Berlin' }), page = await context.newPage(); page.setDefaultTimeout(15000); page.on('pageerror', e => found.push(`Fehler der Seite: ${e.message}`)); await page.goto(url); return { context, page }; };
  // Eine Gegenprobe ist mit der erwarteten Meldung fertig. Ein Aufruf, der nie endet, hält den Lauf nicht an
  const done = () => fault && found.some(f => f.includes(fault.expect));
  const limited = run => { let timer; return Promise.race([run, new Promise((_, no) => { timer = setTimeout(() => no(new Error(`nach ${LIMIT_MS / 1000} s nicht fertig`)), LIMIT_MS); })]).finally(() => clearTimeout(timer)); };
  const one = async (name, run) => { if (done()) return; const { context, page } = await open(); try { await limited(run(page, context)); } catch (e) { found.push(`${name}: bricht ab, ${e.message.split('\n')[0]}`); } await context.close(); };
  await one('Vertrag', async page => {
    const devices = Object.entries(test.devices?.browser ?? {}).map(([k, f]) => `${JSON.stringify(k)}: ${f}`).join(',\n');
    const r = await page.evaluate(`(async () => { ${inPage}
      const t = makeTools(__ports.ERROR_NAMES, (a, b) => plain(a) === plain(b)), devices = { ${devices} };
      await (${test.contract})(__ports.port, t, async name => { if (!devices[name]) throw new Error('unbekannte Lage: ' + name); return devices[name](__ports.port); });
      return { found: t.found, count: t.count }; })()`);
    found.push(...r.found); count += r.count;
  });
  for (const [name, run] of Object.entries(test.browser ?? {})) await one(name, async (page, context) => { const t = tools(NAMES, isDeepStrictEqual); try { await run({ page, context, url, t }); } finally { found.push(...t.found.map(f => `${name}, ${f}`)); count += t.count; } });
  return { found, count };
}
async function runMemory(test, dir) {
  const { create } = await import(pathToFileURL(join(dir, 'memory.mjs'))), port = create(), t = tools(NAMES, isDeepStrictEqual), devices = test.devices?.memory ?? {};
  try { await test.contract(port, t, async name => { if (!devices[name]) throw new Error(`unbekannte Lage: ${name}`); return devices[name](port); }); } catch (e) { t.found.push(`Vertrag bricht ab: ${e.message}`); }
  return t;
}

// base/errors.js nennt dieselben Namen wie die Tabelle in Kapitel 10
const NAMES = new Function(`${readFileSync(join(root, 'v6/base/errors.js'), 'utf8')}; return ERROR_NAMES;`)();
const chapter = readFileSync(join(root, 'Zentralkern-Architektur.md'), 'utf8').split(/^## 10\. /m)[1].split(/^## /m)[0], listed = [...chapter.matchAll(/^\| `(\w+Error)` \|/gm)].map(m => m[1]);
let red = 0; const report = (ok, text, more = []) => { if (!ok) red++; console.log(`${ok ? '✓' : '✗'} ${text}${more.map(m => `\n    ${m}`).join('')}`); };
report(isDeepStrictEqual(NAMES, listed), 'Fehlernamen wie in der Zentralkern-Architektur 10', isDeepStrictEqual(NAMES, listed) ? [] : [`${NAMES} statt ${listed}`]);
if (!names.length) report(false, 'kein Anschluss hat eine test.mjs');
try {
  for (const name of names) {
    const dir = join(root, 'v6/ports', name), test = await import(pathToFileURL(join(dir, 'test.mjs')));
    const keys = o => Object.keys(o ?? {}).sort(); if (!isDeepStrictEqual(keys(test.devices?.browser), keys(test.devices?.memory))) report(false, `${name}: devices nennt je Fassung andere Lagen`);
    if (!counter) {
      for (const [label, run] of [['Browser', () => runBrowser(test)], ['Arbeitsspeicher', () => runMemory(test, dir)]]) { const { found, count } = await run(); report(!found.length && count > 0, `${name} · ${label === 'Browser' ? browserName : label}: ${count} Zusicherungen`, count ? found : ['nichts geprüft', ...found]); }
      continue;
    }
    if (!keys(test.faults).length) report(false, `${name}: keine Gegenprobe`);
    for (const [title, fault] of Object.entries(test.faults ?? {})) { const { found } = await runBrowser(test, fault), hit = found.some(f => f.includes(fault.expect)); report(hit, `${name} · Gegenprobe ‚${title}‘ ${hit ? 'wird rot' : 'bleibt unbemerkt'}`, hit ? [] : found); }
  }
} finally { await browser.close(); server.close(); }
console.log(red ? `✗ Anschlüsse: ${red} rot` : `✓ Anschlüsse: ${names.length} geprüft${counter ? ', jede Gegenprobe rot' : ''}`); process.exitCode = red ? 1 : 0;
