// AppDesign · tools/layers.mjs – prüft die Schichten: Benutzt ein Teil von v6/ nur, was ihm erlaubt ist? (Zentralkern-Architektur 4.1 und 15.10, Umsetzungsplan Schritt 1.3, APD-149)
//   node tools/layers.mjs --check          Rückgabewert 1 bei einem neuen Verstoß, bei einem behobenen, der noch in der Liste steht, und bei unbekannten oder doppelten Namen in v6/ und catalog/ (15.5 Nr. 8)
//   node tools/layers.mjs --count          Verstöße gezählt: wer benutzt was, fremde CSS-Klassen je Bean
//   node tools/layers.mjs --tidy           nimmt Behobenes aus der Liste; Neues trägt es nie ein
//   dazu --root <Ordner> (anderes AppDesign)  und --app <Ordner> (app.js und rules.js einer App mitprüfen)
// Bekannte Verstöße des alten Codes (Anzahl je Datei und Name) und Ausnahmen mit Grund: tools/layers.json.
// Vorläufig statt Oxlint, die Entscheidung trifft der Nutzer (notes/APD-149 0078 Oxlint oder eigene Prüfung.md). Prüfung mit Gegenproben: node tests/layers.mjs
// Dazu CSS-Klassen einer anderen Bean (.ad-<Bean>…), im Aussehen und im Code (7.6). Erkannt an ihrem Namen: Klassen ohne diesen Anfang (.side-row) und zusammengesetzte (`ad-${name}`) sieht die Prüfung nicht, die App prüft sie darauf nicht.
// Nicht erkannt: eval, Bezüge in Texten (<input type="file">). Ringe und den Vergleich mit dem Steckbrief prüft tools/beans.mjs.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, posix, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { npmPackages } from './external.mjs';

// ---------- Was erlaubt ist (4.1) ----------
const PORT = { storage: ['localStorage', 'sessionStorage', 'indexedDB', 'caches', 'cookieStore', 'document.cookie', 'navigator.storage'],
  files: ['FileReader', 'showOpenFilePicker', 'showSaveFilePicker', 'showDirectoryPicker'], share: ['navigator.share', 'navigator.canShare', 'URL.createObjectURL'], print: ['print'],
  clipboard: ['navigator.clipboard', "execCommand('copy')", "execCommand('cut')", "execCommand('paste')"], update: ['navigator.serviceWorker'],
  network: ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource', 'navigator.onLine', 'navigator.connection', 'navigator.sendBeacon', "addEventListener('online')", "addEventListener('offline')"] };
const DEVICE = new Map(Object.entries(PORT).flatMap(([port, names]) => names.map(n => [n, port])));
const WINDOW = ['window', 'globalThis', 'self', 'top', 'parent', 'frames'], PAGE = ['document', 'navigator', ...WINDOW];
const SEPARATE = 'beans/serviceworker/bean.js', FRAME = 'base/namespace.js';   // läuft getrennt von der Seite · umschließt alle anderen Dateien
const LAYERS = ['app', 'flow', 'beans', 'ports', 'base'];

const partOf = f => f.split('/').slice(0, /^(beans|ports)\//.test(f) ? 2 : 1).join('/'), layerOf = f => ['app.js', 'rules.js'].includes(f) ? 'app' : f.split('/')[0], idOf = f => f.split('/')[1];
function allowed(from, to, cards) {
  const a = layerOf(from), b = layerOf(to), card = cards[partOf(from)] ?? {};
  if (a === b && (a === 'app' || partOf(from) === partOf(to))) return true;
  if (a === 'app') return b === 'flow' || ['base/text.js', 'base/calendar.js'].includes(to);
  if (b === 'base') return true;
  if (a === 'flow') return b === 'ports' || b === 'beans' && to.endsWith('/bean.js');
  return a === 'beans' && (b === 'beans' ? [...card.requires ?? [], ...card.optional ?? []] : b === 'ports' ? card.ports ?? [] : []).includes(idOf(to));
}
function way(from, to) {
  const a = layerOf(from), b = layerOf(to);
  if (a === 'app') return b === 'beans' ? `im Ablauf einstellen, unter beans.${idOf(to)} (5.5)` : 'über den Ablauf';
  if (a === 'flow') return b === 'beans' ? `die Schnittstelle in beans/${idOf(to)}/bean.js benutzen` : 'die Beschreibung der App fragen';
  if (a === 'beans') return b === 'beans' || b === 'ports' ? `in bean.json unter ${b === 'beans' ? 'requires oder optional' : 'ports'} nennen (7.3)` : 'ein Ereignis melden';
  return a === 'ports' ? 'das Ergebnis zurückgeben' : 'dorthin verschieben, wo es gebraucht wird';
}

// ---------- Code lesen ----------
// Alle Dateien teilen sich einen Gültigkeitsbereich: Ein Name, den eine Datei benutzt, aber nicht selbst anlegt, gehört einer anderen Datei, dem Browser oder der App.
// Auch echte Module werden gelesen (import, export … from, import()), falls die Beans später welche werden.
function parser() {
  const load = npmPackages('parser-1', ['espree@10.4.0', 'eslint-scope@8.4.0', 'globals@16.5.0', 'acorn@8.19.2', 'acorn-jsx@5.3.2', 'eslint-visitor-keys@4.2.1', 'esrecurse@4.3.0', 'estraverse@5.3.0']);
  const espree = load('espree'), { analyze } = load('eslint-scope'), g = load('globals'), platform = new Set([g.browser, g.builtin, g.serviceworker].flatMap(Object.keys).concat('undefined'));
  const parse = (file, text) => {
    const sourceType = /^(import|export)\b/m.test(text) ? 'module' : 'script'; let ast;
    try { ast = espree.parse(text, { ecmaVersion: 'latest', sourceType, range: true, loc: true }); } catch (e) { throw new Error(`${file}:${e.lineNumber ?? '?'} ist kein gültiger Code: ${e.message}`); }
    return { ast, sourceType, manager: analyze(ast, { ecmaVersion: 2024, sourceType, childVisitorKeys: espree.VisitorKeys }) };
  };
  const walk = (n, visit) => { visit(n); for (const k of espree.VisitorKeys[n.type] ?? []) for (const c of [n[k]].flat()) if (c?.type) walk(c, visit); };
  return { parse, walk, platform, keys: espree.VisitorKeys };
}
function readUses(files) {
  const { parse, platform, keys } = parser();
  const literal = n => n?.type === 'Literal' ? String(n.value) : n?.type === 'TemplateLiteral' && !n.expressions.length ? n.quasis[0].value.cooked : null, key = n => n.computed ? literal(n.property) : n.property.name;
  const owner = new Map(), read = [], uses = [];
  for (const [file, text] of files) {
    const { ast, sourceType, manager: { globalScope } } = parse(file, text), top = file === FRAME ? [globalScope, globalScope.childScopes[0]] : [globalScope];
    if (file !== SEPARATE && sourceType === 'script') for (const v of top.flatMap(s => s.variables)) if (v.defs.length) owner.set(v.name, file);
    read.push({ file, ast, free: new Set(globalScope.through.map(r => r.identifier)) });
  }
  // Was hinter AD.<Name> steht, kann innen anders heißen: AD.createApplication ist openApplication aus flow/launch.js
  const behindAD = new Map([...(files.get(FRAME) ?? '').matchAll(/get (\w+)\(\) \{ return (\w+); \}/g)].map(([, name, inner]) => [name, inner]));
  for (const { file, ast, free } of read) {
    const add = (node, name, to) => uses.push({ file, line: node.loc.start.line, name, to });
    for (const id of free) add(id, id.name, file !== SEPARATE && owner.get(id.name) || (platform.has(id.name) ? 'platform' : 'unknown'));
    // window.navigator.share → ‚navigator.share‘; null, wenn der Anfang kein Name des Browsers ist
    const path = n => {
      if (n?.type === 'ChainExpression') return path(n.expression);
      if (n?.type === 'Identifier') return free.has(n) && !owner.has(n.name) ? (WINDOW.includes(n.name) ? '' : n.name) : null;
      const p = n?.type === 'MemberExpression' ? path(n.object) : null; return p === null || !key(n) ? null : p ? `${p}.${key(n)}` : key(n);
    };
    const visit = (n, up) => {
      if (n.type === 'MemberExpression') {
        if (path(n)) add(n.property, path(n), 'platform');
        const behind = behindAD.get(key(n)) ?? key(n); if (n.object.name === 'AD' && owner.has(behind)) add(n.property, `AD.${key(n)}`, owner.get(behind));
      } else if (n.type === 'VariableDeclarator' && n.id.type === 'ObjectPattern' && path(n.init) !== null) for (const p of n.id.properties) if (p.key) add(p, [path(n.init), p.key.name ?? p.key.value].filter(Boolean).join('.'), 'platform');
      // const n = navigator: ab hier wäre das Gerät nicht mehr zu erkennen
      if (n.name === 'navigator' && free.has(n) && !(up.type === 'MemberExpression' && up.object === n) && up.operator !== 'in' && up.id?.type !== 'ObjectPattern') add(n, 'navigator weitergegeben', 'alias');
      if (n.type === 'CallExpression') {
        const name = n.callee.type === 'MemberExpression' ? key(n.callee) : n.callee.name, call = `${name}('${literal(n.arguments[0])}')`; if (DEVICE.has(call)) add(n, call, 'platform');
      }
      if (/^(Import|Export)/.test(n.type) && literal(n.source)?.startsWith('.')) { const to = posix.join(posix.dirname(file), literal(n.source)); add(n, to, to); }
      for (const k of keys[n.type] ?? []) for (const c of [n[k]].flat()) if (c?.type) visit(c, n);
    };
    visit(ast);
  }
  return uses;
}

// ---------- CSS-Klassen einer anderen Bean (7.6) ----------
// files: Datei → Text, .css und .js aus v6/. Kommentare zählen nicht. Welcher Bean eine Klasse gehört, sagt ihr Name; Klassen aus der Grundlage (.ad-check) nennen keine Bean und sind erlaubt
const CLASS = /(?<![\w-])ad-([a-z]+)(?![a-z0-9_])[\w-]*/g;
function classUses(files, beans) {
  const { parse, walk } = parser(), uses = [];
  for (const [file, text] of files) {
    const own = layerOf(file) === 'beans' ? idOf(file) : null;
    const find = (text, line) => { for (const m of text.matchAll(CLASS)) if (beans.has(m[1]) && m[1] !== own) uses.push({ file, line: line + text.slice(0, m.index).split('\n').length - 1, name: `.${m[0]}`, owner: m[1] }); };
    if (file.endsWith('.css')) find(text.replace(/\/\*[\s\S]*?\*\//g, c => c.replace(/[^\n]/g, ' ')), 1);
    else walk(parse(file, text).ast, n => { if (n.type === 'Literal' && (typeof n.value === 'string' || n.regex)) find(n.raw, n.loc.start.line); else if (n.type === 'TemplateElement') find(n.value.raw, n.loc.start.line); });
  }
  return uses;
}
const classWay = ({ file, owner }) => owner === 'appearance' ? 'eine Farbe aus base/tokens.css benutzen, sie wechselt selbst zwischen hell und dunkel' : layerOf(file) === 'base' ? `das Aussehen nach beans/${owner}/bean.css verschieben, was alle brauchen, bekommt in der Grundlage einen eigenen Namen` : layerOf(file) === 'ports' ? 'das Ergebnis zurückgeben'
  : file.endsWith('.css') ? `in beans/${owner}/bean.css regeln und dort eine Einstellung oder CSS-Variable anbieten` : `die Schnittstelle in beans/${owner}/bean.js benutzen, was fehlt, dort als Eigenschaft, Methode oder Ereignis ergänzen`;

// ---------- Prüfen ----------
// Alle Verstöße, sortiert: { file, line, name, from, to, text }
export function violations(root, app) {
  const v6 = join(root, 'v6'), files = new Map(), styles = new Map(), beans = new Set(), cards = {}, found = [];
  for (const f of readdirSync(v6, { recursive: true }).map(f => f.replaceAll('\\', '/')).sort()) {
    if (f.endsWith('.js') && !f.endsWith('/catalog.js')) files.set(f, readFileSync(join(v6, f), 'utf8'));   // catalog.js: Vorführung im Bean-Katalog, kein Teil von AppDesign
    if (f.endsWith('.css')) styles.set(f, readFileSync(join(v6, f), 'utf8'));
    if (/^beans\/[^/]+\/./.test(f)) beans.add(idOf(f));
    if (/^beans\/[^/]+\/bean\.json$/.test(f)) cards[partOf(f)] = JSON.parse(readFileSync(join(v6, f), 'utf8'));
  }
  for (const u of classUses([...files, ...styles], beans)) found.push({ ...u, from: layerOf(u.file), to: 'class', text: `gehört zu beans/${u.owner}. Richtiger Weg: ${classWay(u)} (7.6)` });
  if (app) { for (const f of ['app.js', 'rules.js']) if (existsSync(join(app, f))) files.set(f, readFileSync(join(app, f), 'utf8')); if (!files.has('app.js')) throw new Error(`${app} hat keine app.js`); }
  for (const f of files.keys()) if (!LAYERS.includes(layerOf(f))) throw new Error(`v6/${f} gehört zu keiner Schicht (base, flow, beans, ports)`);
  for (const u of readUses(files)) {
    const from = layerOf(u.file), add = (to, text) => found.push({ ...u, from, to, text });
    if (u.name === 'AD') continue;   // was hinter AD. steht, ist schon einzeln geprüft
    if (u.to === 'unknown') add('app', `gehört zu keinem Teil von AppDesign. Stellt die App es bereit: ${from === 'beans' ? 'ein Ereignis melden' : way(u.file, 'app.js')}. Sonst ist es ein Tippfehler`);
    else if (u.to === 'alias') { if (from !== 'ports') add('device', 'direkt schreiben, z. B. navigator.language, sonst ist das Gerät nicht erkennbar'); }
    else if (u.to !== 'platform') { if (!allowed(u.file, u.to, cards)) add(layerOf(u.to), `gehört zu ${partOf(u.to)}. Richtiger Weg: ${way(u.file, u.to)}`); }
    else if (from !== 'ports' && DEVICE.has(u.name)) add('device', `ist das Gerät. Richtiger Weg: ${from === 'app' ? 'über den Ablauf' : `Anschluss ${DEVICE.get(u.name)}`}`);
    else if (from === 'app' && PAGE.includes(u.name)) add('page', 'ist die Seite. Richtiger Weg: Eine eigene Ansicht liefert HTML (5.5)');
  }
  return found.sort((a, b) => a.file < b.file ? -1 : a.file > b.file ? 1 : a.line - b.line);
}

// ---------- Unbekannte und doppelte Namen (15.5 Nr. 8) ----------
// Für v6/ und catalog/: Was der Browser erst beim Benutzen merkt oder gar nicht, z. B. eine zweite Funktion mit demselben Namen. Unbekannte Namen in v6/ meldet schon violations()
export function nameErrors(root) {
  const { parse, walk, platform } = parser(), errors = [], v6 = join(root, 'v6'), shop = join(root, 'catalog'), read = f => readFileSync(join(root, f), 'utf8');
  const list = (dir, end) => existsSync(dir) ? readdirSync(dir, { recursive: true }).map(f => f.replaceAll('\\', '/')).filter(f => end.test(f)).sort() : [];
  const code = { v6: list(v6, /\.js$/).map(f => [`v6/${f}`, read(`v6/${f}`)]), catalog: list(shop, /^[^/]+\.js$/).map(f => [`catalog/${f}`, read(`catalog/${f}`)]) }, page = existsSync(join(shop, 'index.html')) ? read('catalog/index.html') : '';
  // Skripte in index.html, mit Leerzeilen davor, damit die Zeilennummer stimmt
  for (const m of page.matchAll(/<script>([\s\S]*?)<\/script>/g)) code.catalog.push(['catalog/index.html', '\n'.repeat(page.slice(0, m.index).split('\n').length - 1) + m[1]]);
  const at = (file, n) => `${file}:${n.loc.start.line}`, keyOf = p => p.computed || !p.key ? null : String(p.key.name ?? p.key.value), cards = new Map(list(join(v6, 'beans'), /^[^/]+\/bean\.json$/).map(f => [f.split('/')[0], JSON.parse(read(`v6/beans/${f}`))]));
  const frame = code.v6.find(([f]) => f === `v6/${FRAME}`), known = new Set(); if (frame) walk(parse(...frame).ast, n => { if (n.type === 'Property' && n.kind === 'get') known.add(keyOf(n)); });
  for (const [group, files] of Object.entries(code)) {
    const first = new Map(), free = [];
    for (const [file, text] of files) {
      const { ast, manager, sourceType } = parse(file, text), top = file === `v6/${FRAME}` ? manager.globalScope.childScopes[0] : manager.globalScope;
      for (const scope of manager.scopes) for (const v of scope.variables) {
        const defs = v.defs.map(d => at(file, d.name));
        if (defs.length > 1) errors.push(`${defs[1]} legt ‚${v.name}‘ noch einmal an, zuerst ${defs[0]}`);
        if (defs.length && scope === top && sourceType === 'script' && file !== `v6/${SEPARATE}`) { if (first.has(v.name)) errors.push(`${defs[0]} legt ‚${v.name}‘ noch einmal an, zuerst ${first.get(v.name)}`); else first.set(v.name, defs[0]); }
      }
      for (const r of manager.globalScope.through) free.push([file, r.identifier]);
      walk(ast, n => {
        if (n.type === 'ObjectExpression' || n.type === 'ClassBody') { const seen = new Map(); for (const p of n.properties ?? n.body) { const k = keyOf(p), id = `${p.static ? 'static ' : ''}${k}${/^[gs]et$/.test(p.kind) ? ` ${p.kind}` : ''}`; if (k === null || k === undefined) continue; if (seen.has(id)) errors.push(`${at(file, p)} nennt ‚${k}‘ noch einmal, zuerst ${at(file, seen.get(id))}`); else seen.set(id, p); } }
        if (n.type === 'MemberExpression' && n.object.name === 'AD' && known.size && !n.computed && !known.has(n.property.name)) errors.push(`${at(file, n)} benutzt ‚AD.${n.property.name}‘, das gibt es nicht`);
        // AD.createDecimal(…, { … }): nur Einstellungen aus dem Steckbrief, eine unbekannte bliebe sonst ohne Wirkung
        if (n.type === 'CallExpression' && n.callee.object?.name === 'AD') { const id = /^create(\w+)$/.exec(n.callee.property.name)?.[1].toLowerCase(), o = n.arguments.at(-1); if (cards.has(id) && o?.type === 'ObjectExpression') for (const p of o.properties) if (keyOf(p) && !(keyOf(p) in cards.get(id).settings)) errors.push(`${at(file, p)} setzt ‚${keyOf(p)}‘, das steht nicht in den Einstellungen von ${id} (bean.json)`); }
      });
    }
    if (group === 'catalog') for (const [file, id] of free) if (id.name !== 'AD' && !first.has(id.name) && !platform.has(id.name)) errors.push(`${at(file, id)} benutzt ‚${id.name}‘, das gibt es nicht`);
  }
  // CSS: Variablen, die niemand setzt, und doppelte Bewegungen
  const styles = [...list(v6, /\.css$/).map(f => [`v6/${f}`, read(`v6/${f}`)]), ['catalog/index.html', page]], all = [...styles, ...code.v6, ...code.catalog].map(([, t]) => t).join('\n'), set = new Set([...all.matchAll(/(--[\w-]+)['"`]?\s*[:,]/g)].map(m => m[1])), motions = new Map();
  for (const [file, text] of styles) {
    const plain = text.replace(/\/\*[\s\S]*?\*\//g, c => c.replace(/[^\n]/g, ' ')), line = i => `${file}:${plain.slice(0, i).split('\n').length}`;
    for (const m of plain.matchAll(/var\((--[\w-]+)\)/g)) if (!set.has(m[1])) errors.push(`${line(m.index)} benutzt ‚${m[1]}‘, das niemand setzt`);
    for (const m of plain.matchAll(/@keyframes\s+([\w-]+)/g)) if (motions.has(m[1])) errors.push(`${line(m.index)} legt die Bewegung ‚${m[1]}‘ noch einmal an, zuerst ${motions.get(m[1])}`); else motions.set(m[1], line(m.index));
  }
  return errors;
}

// Vergleich mit der Liste: { errors, all, open } – open = Verstöße ohne die Ausnahmen, tidy = Liste ohne Behobenes
export function compare(all, { exceptions, known }) {
  const errors = [], used = new Set(), tidy = {}, count = {};
  const open = all.filter(v => { const e = exceptions.find(e => e.file === v.file && (e.names ? e.names.includes(v.name) : e.to.includes(v.to))); if (e) used.add(e); return !e; });
  for (const e of exceptions) { if (!e.why) errors.push(`Ausnahme für ${e.file} hat keinen Grund (why)`); if (!used.has(e)) errors.push(`Ausnahme für ${e.file} wird nicht mehr gebraucht: aus tools/layers.json nehmen`); }
  for (const v of open) ((count[v.file] ??= {})[v.name] ??= []).push(v);
  for (const file of new Set([...Object.keys(count), ...Object.keys(known)])) for (const name of new Set([...Object.keys(count[file] ?? {}), ...Object.keys(known[file] ?? {})])) {
    const now = count[file]?.[name] ?? [], before = known[file]?.[name] ?? 0;
    if (now.length > before) errors.push(`${file}:${[...new Set(now.map(v => v.line))].join(', ')} benutzt ‚${name}‘: ${now[0].text}${before ? ` (${now.length}-mal, bekannt ${before}-mal)` : ''}`);
    if (now.length < before) errors.push(`${file}: ‚${name}‘ ist behoben (${now.length} statt ${before}), mit node tools/layers.mjs --tidy aus der Liste nehmen`);
    if (Math.min(now.length, before)) (tidy[file] ??= {})[name] = Math.min(now.length, before);
  }
  return { errors, open, tidy };
}
const total = (known, classes) => Object.values(known).flatMap(Object.entries).filter(([name]) => classes === undefined || name.startsWith('.') === classes).reduce((a, [, n]) => a + n, 0);

function main() {
  const argv = process.argv.slice(2), value = o => argv.includes(o) ? argv[argv.indexOf(o) + 1] : null, root = resolve(value('--root') ?? fileURLToPath(new URL('../', import.meta.url))), file = join(root, 'tools/layers.json');
  const list = JSON.parse(readFileSync(file, 'utf8')), all = violations(root, value('--app')), { errors, open, tidy } = compare(all, list);
  if (argv.includes('--count')) {
    const NAME = { app: 'App', flow: 'Ablauf', beans: 'Beans', ports: 'Anschlüsse', base: 'Grundlage', device: 'Gerät', page: 'Seite' }, n = {}; for (const v of open) { const k = v.to === 'class' ? `CSS-Klassen ${v.file.endsWith('.css') ? 'im Aussehen' : 'im Code'}: ${v.from === 'base' ? 'Grundlage' : idOf(v.file)} → ${v.owner}` : `${NAME[v.from]} → ${NAME[v.to]}`; n[k] = (n[k] ?? 0) + 1; }
    console.log([...Object.entries(n).map(([k, c]) => `${k}: ${c}`), `zusammen ${open.length}, davon ${open.filter(v => v.to === 'class').length} CSS-Klassen, dazu ${all.length - open.length} durch Ausnahmen erlaubt`].join('\n'));
  } else if (argv.includes('--tidy')) {
    const lines = o => Object.entries(o).map(([f, names]) => `    ${JSON.stringify(f)}: ${JSON.stringify(names)}`).join(',\n');
    writeFileSync(file, `{\n  "exceptions": [\n${list.exceptions.map(e => `    ${JSON.stringify(e)}`).join(',\n')}\n  ],\n  "known": {\n${lines(tidy)}\n  }\n}\n`);
    console.log(`Bekannte Verstöße: ${total(list.known)} → ${total(tidy)}`);
  } else if (argv.includes('--check')) {
    errors.push(...nameErrors(root));
    if (errors.length) { console.error(errors.map(e => `✗ layers: ${e}`).join('\n')); process.exit(1); }
    console.log(`✓ layers: kein neuer Verstoß gegen die Schichten, ${total(list.known, false)} bekannte im alten Code, dazu ${total(list.known, true)} bekannte CSS-Klassen anderer Beans, kein unbekannter und kein doppelter Name`);
  } else { console.error('Aufruf: node tools/layers.mjs --check | --count | --tidy [--root <Ordner>] [--app <Ordner>]'); process.exit(1); }
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) { try { main(); } catch (e) { console.error(`✗ layers: ${e.message}`); process.exit(1); } }
