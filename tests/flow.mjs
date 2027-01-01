// AppDesign · tests/flow.mjs – prüft den Ablauf v6/flow/ an der ganzen Seite (Zentralkern-Architektur 6, Umsetzungsplan Schritt 2.4, APD-149)
//   node tests/flow.mjs [<aufgabe> …]         ohne Namen: alle mit v6/flow/tests/<aufgabe>.mjs, dazu v6/flow/test.mjs (ohne Browser)
//     --browser webkit      statt chromium    --view iPad | iPhone    nur diese Ansicht    --theme dark    statt light
//     --step '<Teil des Namens>|<noch einer>'   nur diese Fälle bzw. Gegenproben, so laufen Teile nebeneinander
//     --countercheck        Gegenproben aus faults: Jeder eingebaute Fehler muss rot werden, und zwar an der genannten Stelle
//     --list                nur die Namen    --times  Dauer je Fall    --jobs <n>  so viele Fälle zugleich in dem einen Browser, sonst Kerne − 1
//     --root <Ordner>       anderes AppDesign statt dieses
// v6/flow/tests/<aufgabe>.mjs exportiert:
//   cases    { '<Name>': Funktion oder { run, …Angaben } }   run({ page, open, url, t, view, phone, browser, root }), page ist frisch geöffnet
//              Angaben: app      Code der App als Text oder Funktion, läuft nach ui.js wie app.js einer App
//                       head     HTML im Kopf der Seite, vor allem anderen, z. B. die Notansicht
//                       rescue   Angaben für createRescue: rescue.js steht im Kopf der Seite, wie in der index.html einer App
//                       uiJs     anderer Text statt ui.js, z. B. ein Syntaxfehler, null: Die Datei fehlt
//                       without  Beans, die im Paket fehlen, z. B. ['backup']
//                       views    nur diese Ansichten, sonst iPad und iPhone
//                       folder   Ordner einer App in AppDesign, z. B. 'template/v6': die ganze App statt der Prüfseite, zusammengesetzt von tools/assemble.mjs. Dazu
//                                change: { file, find, replace } in einer ihrer Dateien, z. B. ein Fehler in app.js
//              open(Angaben) öffnet eine weitere Seite im selben Browser-Profil, { old: true } mit ui.js der Fassung aus v6/order.json, für alt gegen neu
//              t.same(Name, ist, soll) · t.errors() gibt die bisherigen Fehler der Seite und der Konsole zurück. Was niemand abholt, macht den Fall rot
//   faults   { '<Name>': { file, find, replace, expect, step, view } }   file: Datei in v6/, expect: Text, der in einer Meldung vorkommen muss, step: Name des Falls, der es merkt, view: in welcher Ansicht, sonst die erste des Falls
// Das Innere des Ablaufs steht der Prüfung unter window.__flow offen (INNER unten), die ausgelieferte Datei hat das nicht
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { cpus } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { Script } from 'node:vm';
import { assemble, assembleApp, readParts } from '../tools/assemble.mjs';

const stop = text => { console.error(`✗ ${text}`); process.exit(1); };
const argv = process.argv.slice(2), take = n => { const i = argv.indexOf(n); return i < 0 ? null : argv.splice(i, 2)[1]; }, flag = n => { const i = argv.indexOf(n); return i >= 0 && !!argv.splice(i, 1); };
const root = resolve(take('--root') ?? fileURLToPath(new URL('../', import.meta.url))), browserName = take('--browser') ?? 'chromium', onlyView = take('--view'), theme = take('--theme') ?? 'light', step = take('--step');
const jobs = Number(take('--jobs') ?? Math.max(1, cpus().length - 1)), counter = flag('--countercheck'), list = flag('--list'), times = flag('--times');
const LIMIT_MS = 30000, FRAME = 'base/namespace.js', VIEWS = { iPad: { viewport: { width: 1180, height: 820 } }, iPhone: { viewport: { width: 390, height: 844 } } };
const INNER = ['createFlow', 'createContainer', 'define', 'flowTasks', 'ownBeans', 'BRIEFS', 'PAGE_BEANS', 'ELEMENT_BEANS', 'OPTION_BEANS', 'LOADED_BEANS', 'FIELD_TYPES', 'storagePort', 'updatePort'];
if (onlyView && !VIEWS[onlyView]) stop(`--view ${onlyView}: nur ${Object.keys(VIEWS).join(' oder ')}`);
if (!['light', 'dark'].includes(theme)) stop(`--theme ${theme}: nur light oder dark`);
const dir = join(root, 'v6/flow/tests'), all = readdirSync(dir).filter(f => f.endsWith('.mjs')).map(f => f.slice(0, -4)).sort(), names = argv.length ? argv : all;
for (const n of names) if (!all.includes(n)) stop(`v6/flow/tests/${n}.mjs fehlt`);
const wanted = name => !step || step.split('|').some(s => name.includes(s));
const source = JSON.parse(readFileSync(join(root, 'v6/order.json'), 'utf8')).source;

// Was eine Seite bekommt, unter einer eigenen Adresse. So laufen Fälle mit verschiedenem ui.js nebeneinander
const pieces = new Map(), pages = [];
function piecesOf(without = []) {
  const key = without.join(); if (!pieces.has(key)) { const { outputs, errors } = readParts(join(root, 'v6'), { without }); if (errors.length) throw new Error(errors.join('\n')); pieces.set(key, outputs); }
  return pieces.get(key);
}
function addressOf({ app, head = '', without, old = false, rescue, uiJs, folder, change, fault }) {
  const key = JSON.stringify([String(app), head, without, old, rescue, uiJs === undefined, uiJs, folder, change, fault]), known = pages.findIndex(p => p.key === key); if (known >= 0) return `/${known}/`;
  const files = { '': `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>Prüfapp</title>${head}${rescue ? '<!--rescue-->' : ''}<link rel="stylesheet" href="design.css"></head><body><div id="side"></div><div id="app"></div><dialog id="dlg"></dialog><dialog id="msg"></dialog><script src="ui.js"></script>${app ? '<script src="app.js"></script>' : ''}</body></html>` };
  if (old) for (const f of ['ui.js', 'design.css']) files[f] = readFileSync(join(root, source, f), 'utf8');
  else {
    const outputs = piecesOf(without), copy = f => outputs[f].map(p => ({ ...p })), parts = copy('ui.js'), own = copy('rescue.js'), last = parts.at(-1); if (last.path !== FRAME) throw new Error(`${FRAME} steht nicht am Ende von ui.js`);
    if (fault) {   // eine Datei kann in beiden stehen, z. B. base/merge.js
      const hits = [parts, own].map(list => list.filter(p => p.path === fault.file && p.text.includes(fault.find))).filter(hit => hit.length); if (!hits.length || hits.some(hit => hit.length !== 1 || hit[0].text.split(fault.find).length !== 2)) throw new Error(`Stelle der Gegenprobe fehlt oder ist nicht eindeutig: ${fault.file}, ${fault.find}`);
      for (const [hit] of hits) hit.text = hit.text.replace(fault.find, () => fault.replace);
    }
    files['ui.js'] = `${assemble(parts.slice(0, -1))}\nwindow.__flow = { ${INNER.join(', ')} };\n${last.text}`; files['design.css'] = assemble(outputs['design.css']);
    if (rescue) { const text = assemble(own); try { new Script(text); } catch (e) { throw new Error(`rescue.js ist kein gültiger Code: ${e.message}`); } files[''] = files[''].replace('<!--rescue-->', () => `<script>${text}\ncreateRescue(${JSON.stringify(rescue)});</script>`); }
    try { new Script(files['ui.js']); } catch (e) { throw new Error(`${fault ? `Gegenprobe in ${fault.file} ist` : 'ui.js ist'} kein gültiger Code: ${e.message}`); }   // sonst wäre alles rot, auch ohne dass eine Prüfung etwas merkt
    if (folder) {
      const whole = assembleApp(join(root, folder), { 'ui.js': [...parts.slice(0, -1), { text: `\nwindow.__flow = { ${INNER.join(', ')} };\n` }, last], 'design.css': outputs['design.css'], 'rescue.js': own }); if (whole.errors.length) throw new Error(whole.errors.join('\n'));
      delete files['ui.js']; delete files['design.css']; Object.assign(files, whole.files, { '': whole.files['index.html'].replace('<head>', () => `<head>${head}`) });
      if (change) { if (files[change.file].split(change.find).length !== 2) throw new Error(`Stelle fehlt oder ist nicht eindeutig: ${change.file}, ${change.find}`); files[change.file] = files[change.file].replace(change.find, () => change.replace); }
    }
    if (uiJs === null) delete files['ui.js']; else if (uiJs !== undefined) files['ui.js'] = uiJs;
  }
  if (app) files['app.js'] = typeof app === 'function' ? `(${app})();` : app;
  return `/${pages.push({ key, files }) - 1}/`;
}
const TYPES = { '': 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json' };
const server = createServer((q, r) => {
  const [, n, file] = /^\/(\d+)\/([\w./]*)/.exec(q.url) ?? [], text = pages[n]?.files[file];
  r.writeHead(text === undefined ? 404 : 200, { 'content-type': `${TYPES[file?.split('.')[1] ?? '']}; charset=utf-8`, 'cache-control': 'no-store' }); r.end(text);
});

// Ein Fall in einer Ansicht: { found, count }
async function runCase(browser, url, name, spec, view, fault) {
  const { run, ...given } = typeof spec === 'function' ? { run: spec } : spec, found = [], noise = []; let count = 0, timer;
  const phone = view === 'iPhone', context = await browser.newContext({ locale: 'de-DE', timezoneId: 'Europe/Berlin', colorScheme: theme, hasTouch: true, ...VIEWS[view] });
  const open = async (options = {}) => {
    const page = await context.newPage(); page.setDefaultTimeout(10000);
    page.on('pageerror', e => noise.push(e.message)); page.on('console', m => { if (m.type() === 'error') noise.push(m.text()); });
    await page.goto(url + addressOf({ ...options, fault })); return page;
  };
  const show = v => { try { return JSON.stringify(v) ?? String(v); } catch { return String(v); } };
  const t = { same(what, got, want) { count++; if (!isDeepStrictEqual(got, want)) found.push(`${what}: ${show(got)} statt ${show(want)}`); }, errors: () => noise.splice(0) };
  try { await Promise.race([(async () => run({ page: await open(given), open, url, t, view, phone, browser: browserName, root }))(), new Promise((_, no) => { timer = setTimeout(() => no(new Error(`nach ${LIMIT_MS / 1000} s nicht fertig`)), LIMIT_MS); })]); }
  catch (e) { found.push(`bricht ab, ${e.message.split('\n')[0]}`); } finally { clearTimeout(timer); await context.close(); }
  found.push(...noise.map(n => `Fehler der Seite: ${n}`));
  if (!count) found.push('nichts geprüft');
  return { found, count };
}

let red = 0, done = 0; const report = (ok, text, more = []) => { done++; if (!ok) red++; console.log(`${ok ? '✓' : '✗'} ${text}${more.map(m => `\n    ${m.slice(0, 1500)}`).join('')}`); };
const work = [], tasks = {}; for (const n of names) tasks[n] = await import(pathToFileURL(join(dir, `${n}.mjs`)));
for (const [n, { cases = {}, faults = {} }] of Object.entries(tasks)) {
  if (counter) {
    if (!Object.keys(faults).length) report(false, `${n}: keine Gegenprobe`);
    for (const [title, fault] of Object.entries(faults)) if (wanted(title)) { const spec = cases[fault.step]; if (spec) work.push({ n, title, fault, name: fault.step, spec, view: onlyView ?? fault.view ?? spec.views?.[0] ?? 'iPad' }); else report(false, `${n} · Gegenprobe ‚${title}‘: den Fall ‚${fault.step}‘ gibt es nicht`); }
  } else for (const [name, spec] of Object.entries(cases)) for (const view of spec.views ?? Object.keys(VIEWS)) if (wanted(name) && (!onlyView || view === onlyView)) work.push({ n, name, spec, view });
}
if (list) { console.log(work.map(w => `${w.n} · ${w.title ?? `${w.name} · ${w.view}`}`).join('\n')); process.exit(0); }
if (!counter && !argv.length && !step) { const r = spawnSync(process.execPath, [join(root, 'v6/flow/test.mjs')], { encoding: 'utf8' }); report(!r.status, 'ohne Browser: v6/flow/test.mjs', r.status ? (r.stdout + r.stderr).split('\n').filter(l => l && !l.startsWith('✓')) : []); }
if (!work.length) { server.close(); stop('kein Fall passt zu diesen Angaben'); }

const load = createRequire(process.env.PLAYWRIGHT_FROM ?? join(root, '../ReiseLogBuch/tests/'))('playwright'), browser = await load[browserName].launch(), began = Date.now();
await new Promise(ok => server.listen(0, ok)); const url = `http://localhost:${server.address().port}`, queue = [...work];
try {
  await Promise.all(Array.from({ length: jobs }, async () => {
    for (let w; (w = queue.shift());) {
      const at = Date.now(); let r; try { if (w.fault) addressOf({ ...w.spec, fault: w.fault }); r = await runCase(browser, url, w.name, w.spec, w.view, w.fault); }   // zuerst die Stelle: Fehlt sie, ist die Gegenprobe veraltet und nicht rot
       catch (e) { r = { found: [e.message], broken: true }; }
      const time = times ? ` (${((Date.now() - at) / 1000).toFixed(1)} s)` : '';
      if (!w.fault) report(!r.found.length, `${w.n} · ${w.name} · ${w.view}: ${r.count ?? 0} Zusicherungen${time}`, r.found);
      else { const hit = !r.broken && r.found.some(f => f.includes(w.fault.expect)); report(hit, `${w.n} · Gegenprobe ‚${w.title}‘ ${hit ? 'wird rot' : 'bleibt unbemerkt'}${time}`, hit ? [] : r.found); }
    }
  }));
} finally { await browser.close(); server.close(); }
console.log(`${red ? '✗' : '✓'} Ablauf, ${browserName}: ${done} ${counter ? 'Gegenproben' : 'Fälle'}, ${red ? `${red} ${counter ? 'nicht erkannt' : 'rot'}` : counter ? 'jede wird rot' : 'alle grün'}, ${((Date.now() - began) / 1000).toFixed(0)} s`); process.exitCode = red ? 1 : 0;
