// AppDesign · tools/assemble.mjs – setzt ui.js, design.css, serviceworker.js und rescue.js aus den Stücken in v6/ zusammen (Umsetzungsplan Schritt 1.1, APD-149; Erklärung in v6/README.md).
//   node tools/assemble.mjs --check          Rückgabewert 1, wenn das Ergebnis nicht Zeichen für Zeichen der Fassung in v6/order.json (source) gleicht,
//                                               ein Stück fehlt oder übrig ist oder eine Datei in v6/ nicht genannt wird. Umgebaute Dateien stehen in order.json unter rebuilt
//   node tools/assemble.mjs --lines <Datei>  vor dem Umbau: welche Zeilen der Fassung diese Datei ersetzt, fertig für rebuilt
//   node tools/assemble.mjs --out <Ordner>   schreibt die zusammengesetzten Dateien nach <Ordner>
//   node tools/assemble.mjs --app <Ordner der App> --out <Ordner>   schreibt eine ganze App dorthin: ihre Dateien, ui.js und design.css nach lib/, rescue.js in index.html.
//                                               Vorstufe zum Paket einer App (14.3, Schritt 3.3): Noch stehen alle Beans darin. So läuft template/v6, ohne dass Erzeugtes im Repo steht
//   dazu --root <Ordner>                        anderes AppDesign statt dieses (für die Prüfung tests/assemble.mjs)
// Prüfung: node tests/assemble.mjs (mit Gegenproben)
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Marke zwischen zwei Stücken derselben Datei, gültig in JavaScript und CSS
export const PART = '/* ===== part ===== */\n';
// Dateien in v6/, die kein Stück sind
const OTHER = f => ['README.md', 'order.json', 'base/sources.json', 'base/test.mjs'].includes(f) || /^beans\/[a-z]+\/(bean\.json|test\.mjs|handle\.mjs)$|^ports\/[a-z]+\/(test|memory)\.mjs$|^flow\/(test|tests\/[a-z]+)\.mjs$/.test(f);
// Stelle in flow/briefs.js, an der die Steckbriefe stehen sollen: nur, was der Ablauf zur Laufzeit braucht, aus bean.json jeder Bean in ui.js. So gibt es keine zweite Liste
const BRIEFS = '{/* Steckbriefe */}';
function briefs(v6, paths) {
  const ids = [...new Set(paths.flatMap(p => /^beans\/([^/]+)\//.exec(p)?.[1] ?? []))].sort(), setting = ({ default: value, required, values }) => ({ default: value, required, values });
  const line = id => { const { scope, requires, optional, settings } = JSON.parse(readFileSync(join(v6, `beans/${id}/bean.json`), 'utf8')); return `  ${id}: ${JSON.stringify({ scope, requires, optional, settings: Object.fromEntries(Object.entries(settings).map(([n, s]) => [n, setting(s)])) })},`; };
  return `{\n${ids.map(line).join('\n')}\n}`;
}

// Liefert je Ergebnisdatei ihre Stücke in Reihenfolge: { source, outputs: { 'ui.js': [{ path, text }] }, errors }
// without: Beans, die fehlen sollen, als wären sie nicht im Paket einer App (14.3), z. B. für tests/flow.mjs
export function readParts(v6, { without = [] } = {}) {
  const { source, files, rebuilt = {} } = JSON.parse(readFileSync(join(v6, 'order.json'), 'utf8')), errors = [], pieces = new Map(), used = new Map(), outputs = {};
  for (const f of readdirSync(v6, { recursive: true }).map(f => f.replaceAll('\\', '/')).sort()) if (statSync(join(v6, f)).isFile() && !OTHER(f)) pieces.set(f, readFileSync(join(v6, f), 'utf8').split(PART));
  for (const [name, order] of Object.entries(files)) {
    outputs[name] = []; const here = new Map();   // eine Datei darf in mehreren Ergebnissen stehen, z. B. base/merge.js in ui.js und rescue.js, in jedem beginnt sie von vorn
    for (const path of order) {
      const n = here.get(path) ?? 0, text = pieces.get(path)?.[n]; here.set(path, n + 1); used.set(path, Math.max(used.get(path) ?? 0, n + 1));
      if (text === undefined) errors.push(pieces.has(path) ? `${path}: Stück ${n + 1} fehlt, die Datei hat nur ${pieces.get(path).length}` : `${path} steht in order.json, fehlt aber`);
      else outputs[name].push({ path, text });
    }
  }
  for (const [path, list] of pieces) {
    const n = used.get(path) ?? 0;
    if (!n) errors.push(`${path} steht nicht in order.json`); else if (n < list.length) errors.push(`${path}: ${list.length} Stücke, in order.json nur ${n}`);
    if (list.some(t => !t)) errors.push(`${path}: ein Stück ist leer`);
  }
  for (const id of without) if (!existsSync(join(v6, `beans/${id}`))) errors.push(`without: die Bean ${id} gibt es nicht`);
  if (without.length) for (const name of Object.keys(outputs)) outputs[name] = outputs[name].filter(p => !without.some(id => p.path.startsWith(`beans/${id}/`)));
  if (!errors.length) for (const p of outputs['ui.js'] ?? []) if (p.path === 'flow/briefs.js') { if (p.text.split(BRIEFS).length !== 2) errors.push(`${p.path}: die Stelle ${BRIEFS} fehlt oder steht doppelt`); else try { const text = briefs(v6, outputs['ui.js'].map(x => x.path)); p.text = p.text.replace(BRIEFS, () => text); } catch (e) { errors.push(`${p.path}: ein Steckbrief ist nicht lesbar, ${e.message}`); } }
  return { source, rebuilt, outputs, errors };
}
export const assemble = parts => parts.map(p => p.text).join('');

// Eine ganze App: { files: { '<Pfad>': Text }, errors }. app: ihr Ordner mit index.html, darin die Stelle RESCUE, an der rescue.js steht. outputs: aus readParts, auch geändert, z. B. für eine Gegenprobe
// Kennung und Version stehen in index.html noch einmal, denn die Notansicht läuft auch ohne app.js. Hier fällt auf, wenn beides nicht zusammenpasst
const RESCUE = '/* rescue.js */', APP_FILE = /^(index\.html|(app|rules|sw)\.js|manifest\.json|texts\/[a-z]+\.json)$/;
export function assembleApp(app, outputs) {
  const files = {}, errors = [], text = name => assemble(outputs[name]);
  for (const f of readdirSync(app, { recursive: true }).map(f => f.replaceAll('\\', '/')).sort()) if (APP_FILE.test(f)) files[f] = readFileSync(join(app, f), 'utf8');
  for (const f of ['index.html', 'app.js']) if (files[f] === undefined) errors.push(`${f} fehlt`);
  if (errors.length) return { files, errors };
  const given = (name, where) => new RegExp(`\\b${name}: '([^']+)'`).exec(files[where])?.[1], ui = text('ui.js'), version = /const AD_VERSION = '([^']+)'/.exec(ui)?.[1];
  if (files['index.html'].split(RESCUE).length !== 2) errors.push(`index.html: die Stelle ${RESCUE} fehlt oder steht doppelt`);
  if (given('app', 'index.html') !== given('id', 'app.js') || given('version', 'index.html') !== given('version', 'app.js')) errors.push('index.html: createRescue nennt eine andere Kennung oder Version als app.js');
  if (given('requires', 'app.js') !== version) errors.push(`app.js: requires nennt ${given('requires', 'app.js')}, v6/ ist ${version}`);
  files['index.html'] = files['index.html'].replace(RESCUE, () => text('rescue.js')); files['lib/ui.js'] = ui; files['lib/design.css'] = text('design.css');
  return { files, errors };
}

// Umgebaute Dateien (rebuilt in order.json): { '<Datei>': { why, replaces: { 'ui.js': [[von, bis], …] } } }, Zeilen der Fassung, die es dafür nicht mehr gibt.
// Verglichen wird die Fassung ohne diese Zeilen mit dem Ergebnis ohne diese Dateien. So bleibt jedes andere Stück Zeichen für Zeichen geprüft
const lines = text => text.split(/(?<=\n)/), startOf = (parts, i) => parts.slice(0, i).reduce((n, p) => n + lines(p.text).length, 0);
function rangesOf(name, rebuilt) { return Object.values(rebuilt).flatMap(r => r.replaces?.[name] ?? []).sort((a, b) => a[0] - b[0]); }
function checkRebuilt(rebuilt, outputs, old) {
  const errors = [], paths = new Set(Object.values(outputs).flat().map(p => p.path));
  for (const [path, { why, replaces } = {}] of Object.entries(rebuilt)) {
    if (!paths.has(path)) errors.push(`${path} steht unter rebuilt, aber in keiner Reihenfolge`);
    if (!why || !Object.keys(replaces ?? {}).length) errors.push(`${path}: rebuilt braucht why und replaces`);
    for (const name of Object.keys(replaces ?? {})) if (old[name] === undefined) errors.push(`${path}: ${name} gibt es nicht`);
    // Ist das Ergebnis auch ohne diesen Eintrag gleich, ist an der Datei nichts umgebaut
    const { [path]: _, ...others } = rebuilt; if (Object.keys(old).every(f => !difference(f, outputs[f], old[f], others))) errors.push(`${path} steht unter rebuilt, ist aber unverändert`);
  }
  for (const name of Object.keys(old)) rangesOf(name, rebuilt).forEach(([from, to], i, all) => { if (!(from >= 1 && to >= from && to <= lines(old[name]).length) || i && from <= all[i - 1][1]) errors.push(`rebuilt: Zeilen ${from} bis ${to} von ${name} gibt es nicht oder doppelt`); });
  return errors;
}

// Erste Abweichung mit Datei und Zeile, damit man sie findet
function difference(name, all, whole, rebuilt) {
  const ranges = rangesOf(name, rebuilt), parts = all.filter(p => !rebuilt[p.path]), kept = lines(whole).map((l, i) => [l, i + 1]).filter(([, n]) => !ranges.some(([from, to]) => n >= from && n <= to)), expected = kept.map(([l]) => l).join('');
  const text = assemble(parts); if (Buffer.from(text).equals(Buffer.from(expected))) return null;
  let i = 0; while (i < text.length && text[i] === expected[i]) i++;
  let end = 0; const at = parts.find(p => (end += p.text.length) > i) ?? parts.at(-1), line = kept[expected.slice(0, i).split('\n').length - 1]?.[1] ?? 'Ende';
  return `${name} weicht ab Zeile ${line} ab (Stück aus ${at?.path}): ${JSON.stringify(text.slice(i, i + 50))} statt ${JSON.stringify(expected.slice(i, i + 50))}`;
}

function main() {
  const argv = process.argv.slice(2), arg = n => { const i = argv.indexOf(n); return i < 0 ? null : argv[i + 1]; };
  const root = arg('--root') ? resolve(arg('--root')) : fileURLToPath(new URL('../', import.meta.url)), out = arg('--out');
  if (!argv.includes('--check') && !out && !arg('--lines')) { console.error('Aufruf: node tools/assemble.mjs --check | --lines <Datei> | --out <Ordner>'); return 1; }
  const { source, rebuilt, outputs, errors } = readParts(join(root, 'v6')), names = Object.keys(outputs), files = Object.keys(rebuilt);
  if (argv.includes('--check') || arg('--lines')) {
    // Ein Ergebnis, das die Fassung noch nicht hat, ist neu, wenn alles darin unter rebuilt steht, z. B. rescue.js
    const old = Object.fromEntries(names.flatMap(f => existsSync(join(root, source, f)) ? [[f, readFileSync(join(root, source, f), 'utf8')]] : outputs[f].every(p => rebuilt[p.path]) ? [[f, '']] : []));
    errors.push(...checkRebuilt(rebuilt, outputs, old));
    for (const f of ['ui.js', 'design.css', 'serviceworker.js']) if (!names.includes(f)) errors.push(`${f} fehlt in order.json`);
    for (const f of names) {
      if (old[f] === undefined) { errors.push(`${source}/${f} fehlt`); continue; }
      const d = difference(f, outputs[f], old[f], rebuilt); if (d) errors.push(d);
    }
  }
  if (errors.length) { console.error(errors.map(e => `✗ Zusammensetzen: ${e}`).join('\n')); return 1; }
  if (arg('--lines')) {
    const path = arg('--lines'), replaces = {}; if (rebuilt[path] || !names.some(f => outputs[f].some(p => p.path === path))) { console.error(`✗ Zusammensetzen: ${path} ${rebuilt[path] ? 'ist schon umgebaut' : 'gibt es nicht'}`); return 1; }
    // ohne die umgebauten Dateien gezählt, dann um die Zeilen verschoben, die es dafür nicht mehr gibt
    for (const f of names) { const same = outputs[f].filter(p => !rebuilt[p.path]), gone = rangesOf(f, rebuilt), shift = n => { for (const [from, to] of gone) if (from <= n) n += to - from + 1; return n; };
      const list = same.flatMap((p, i) => p.path === path ? [[shift(startOf(same, i) + 1), shift(startOf(same, i + 1))]] : []); if (list.length) replaces[f] = list; }
    console.log(`${JSON.stringify(path)}: { "why": "", "replaces": ${JSON.stringify(replaces)} }`); return 0;
  }
  if (arg('--app')) {
    const { files, errors: wrong } = assembleApp(resolve(arg('--app')), outputs); if (wrong.length || !out) { console.error((wrong.length ? wrong : ['--app braucht --out']).map(e => `✗ App zusammensetzen: ${e}`).join('\n')); return 1; }
    for (const [f, text] of Object.entries(files)) { mkdirSync(dirname(join(out, f)), { recursive: true }); writeFileSync(join(out, f), text); }
    console.log(`✓ App zusammengesetzt: ${Object.keys(files).join(', ')}`); return 0;
  }
  if (out) { mkdirSync(out, { recursive: true }); for (const f of names) writeFileSync(join(out, f), assemble(outputs[f])); }
  const count = names.reduce((n, f) => n + outputs[f].length, 0), paths = new Set(names.flatMap(f => outputs[f].map(p => p.path)));
  console.log(`✓ Zusammensetzen: ${names.join(', ')} aus ${count} Stücken in ${paths.size} Dateien${argv.includes('--check') ? `, Zeichen für Zeichen gleich wie ${source}${files.length ? `, umgebaut sind ${files.join(', ')}` : ''}` : ''}`);
  return 0;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exitCode = main();
