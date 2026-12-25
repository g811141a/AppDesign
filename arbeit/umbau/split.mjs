// AppDesign · arbeit/umbau/split.mjs – zerlegt ui.js, design.css und serviceworker.js einer Fassung in die Ordner von v6/ (Umsetzungsplan Schritt 1.1, APD-149).
//   node arbeit/umbau/split.mjs --module <Ordner> --out <Ordner> [--from fassung/5.26.0]   schreibt die Stücke und order.json nach <Ordner>
//   node arbeit/umbau/split.mjs --module <Ordner> --report                                  zeigt nur, welche Stelle wohin kommt
// <Ordner> bei --module: außerhalb der Repos, darin npm install espree@10.4.0. Zusammensetzen und Vergleichen: werkzeug/assemble.mjs (ohne Zusatzpakete).
// Geschnitten wird nur am Zeilenanfang zwischen zwei Anweisungen bzw. CSS-Regeln: jedes Stück ist für sich gültiger Code. Kommentare gehören zu dem, was folgt.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PART } from '../../werkzeug/assemble.mjs';

const argv = process.argv.slice(2), arg = n => { const i = argv.indexOf(n); return i < 0 ? null : argv[i + 1]; };
const root = fileURLToPath(new URL('../../', import.meta.url)), from = arg('--from') ?? 'fassung/5.26.0', out = arg('--out');
if (!arg('--module') || (!out && !argv.includes('--report'))) { console.error('Aufruf: node arbeit/umbau/split.mjs --module <Ordner mit espree> --out <Ordner> | --report'); process.exit(1); }
const espree = createRequire(resolve(arg('--module'), 'x.js'))('espree');

// ---------- Wohin: Code ----------
// Kurzform: ‚field‘ = beans/field/bean.js · ‚base:html‘ = base/html.js · ‚port:share‘ = ports/share/port.js · ‚presentation:popover‘ = beans/presentation/popover.js
// Ohne Eintrag unter NAMES gilt der Abschnitt: ‚AD-Bean x‘ kommt zu x, die übrigen stehen hier (Umsetzungsplan Kapitel 6).
const SECTIONS = { Kopf: 'base:namespace', Icons: 'base:icons', Hilfen: 'base:html', Bedienungshilfen: 'base:focus', 'Speicher der Seite': 'port:storage', 'Rahmen und Rollbereich': 'scrollview',
  'Menüs und Sprechblasen': 'menu', 'Backup erstellen und laden': 'backup', 'Abgleich zwischen Geräten': 'port:sync', 'Meldungen und Sicherheitsabfragen': 'alert', Dialoge: 'sheet', iPhone: 'base:layout',
  'Fenster in der Mitte': 'sheet', 'Tastatur und sichtbarer Bereich': 'keyboardlayoutguide', Messmodus: 'measure', 'Namensraum AD': 'base:namespace' };
// Namen, die nicht zu ihrem Abschnitt gehören
const NAMES = {
  'base:motion': 'bewegungRuhig gleitWert GLEIT_AUF_MS GLEIT_FEDER gleitFeder',
  'base:safearea': 'randEigen randOben',
  'base:contentunavailable': 'contentUnavailableHtml searchUnavailableHtml',
  'base:text': 'graphemeSeg graphemes isEmoji',
  'base:calendar': 'calendar',
  'base:html': 'setHtml',
  'base:focus': 'BEWEG_TASTEN FOKUSBAR focus dlgVorher wiederFinden fokusNachFenster fokusZurueck sperreAusser tastenStapel OHNE_STAPEL verbrauchen istAbbruch',
  'base:floatingnotice': 'sideFootRect placeFloatingNotice keepPlaced',
  'port:share': 'fileNameHtml SHARE_RESULT shareResultText shareFiles',
  'port:files': 'MIME downloadFile',
  sheet: 'dlg sheetDirty growAll showModalQuiet',
  alert: 'msg',
  emojibar: 'emojis',
  decimal: 'thousands money formatEuro',
  searchfield: 'foldMerk fold QUOTES searchWords findsAll findsAny akzente mitAkzent EMOJI_REST markWords searchfields searchCancelHtml',
  quicklook: 'outputCss',
  recentlydeleted: 'recentlyDeletedDays recentlyDeletedLeft',
  'presentation:popover': 'choosePopInner popNr',
};
// Anweisungen ohne Namen gehören zu dem, was davor steht – außer diesen (Anfang der Anweisung)
const STATEMENTS = [
  ["addEventListener('resize', () => { if (randOben())", 'base:safearea'],
  ['scrollview[SCROLLVIEW_PART].listen', 'scrollview'],
  ['field[FIELD_LISTEN]()', 'field'],
  ["dlg.addEventListener('input', refreshOk)", 'sheet'],
  ["msg.addEventListener('close'", 'alert'],
  ["dlg.addEventListener('close', () => {\n  dlgFest", 'sheet'],
  ["document.addEventListener('touchmove', e => {\n  const a = document.activeElement;\n  if (!a?.matches?.('.ad-searchfield-input')", 'searchfield'],
  ["document.addEventListener('keydown', e => {\n  if (e.key !== 'Escape' || e.defaultPrevented || !navApp", 'splitview'],
  ["window.addEventListener('resize', () => placeDialogs(", 'keyboardlayoutguide'],
];

// ---------- Wohin: CSS ----------
// Jeder Selektor wird von rechts gelesen: die erste Klasse (oder id) mit einem Besitzer entscheidet. Alle Selektoren einer Regel ein Besitzer: dorthin.
// Mehrere: base/shared.css. Keiner: base/elements.css. Regeln, die ein ganzes Medium umfassen, werden als Ganzes betrachtet (geschnitten wird nie in einer Regel).
const CLASSES = {
  menu: 'menu mi layer zu-geist',
  'presentation:popover': 'pop schleier mit-loch schleier-loch',
  sheet: 'dlg-head dlg-body dlg-foot sheet-scrim sheet-ghost sheet-dragging #dlg',
  sidebarlist: 'side-row side-head side-list side-sec side-foot #sideHide',
  splitview: '#side docked nav-schleier pnav-head',
  scrollview: 'rolle #app locked',
  navigationbar: '#bar',
  quicklook: '#printout',
  liveregion: 'live-region',
  longpress: 'lifted lift-layer',
  highlight: 'highlighted highlight-fade',
  emojibar: 'emoji-row strip',
  backup: 'bhint',
  keyboardlayoutguide: 'gleitet',
  'base:contentunavailable': 'leer',
  'base:components': 'grp round box kv ilist irow step step-head step-num head-check head-checks check chip chips swlist mic bbar bnote ltitle lcount saved dates pair ict az-n',
};
// Kleine Bausteine: sie entscheiden nur, wenn links davon kein Besitzer steht
const SMALL = 'ic fname muted spacer hint warn'.split(' ');
// Regeln, bei denen der Sinn und nicht der letzte Selektor entscheidet (Anfang des Selektors)
const RULES = [
  [/^:root(\.ad-appearance-dark)?$|^:root, \.box$|^html\[data-ts=|^:root, html\[data-ts=|^@media \(prefers-contrast: more\) \{ :root /, 'base:tokens'],
  [/^html\.nav-|^html\.wischt /, 'splitview'],
  [/^:root\.ad-appearance-reduced-transparency/, 'appearance'],
  [/highlighted|highlight-fade/, 'highlight'],
  [/^\.lifted|^@media \(prefers-reduced-motion: reduce\) \{ \.lifted/, 'longpress'],
  [/^:is\(\.dlg-head h3, \.ad-navigationbar-title\)$/, 'expansiontooltip'],
  [/^@media print \{ html, body \{\}/, 'quicklook'],
  [/:has\((> )?#app > \.rolle\)/, 'scrollview'],
  [/^input\.ad-decimal-field/, 'decimal'],
  [/ \.dlg-head \.grp /, 'sheet'],
];
const BEANS = [...readFileSync(`${root}README - Designrichtlinie allgemein.md`, 'utf8').split('**Liste der AD-Beans**')[1].split('### 15.1 ')[0].matchAll(/^\| `([a-z]+)` \|/gm)].map(m => m[1]);

const path = (key, ext) => { const [a, b] = key.split(':'); return a === 'base' ? `base/${b}.${ext}` : a === 'port' ? `ports/${b}/port.${ext}` : `beans/${a}/${b && ext === 'js' ? b : 'bean'}.${ext}`; };
const invert = o => new Map(Object.entries(o).flatMap(([key, names]) => names.split(' ').map(n => [n, key])));

// ---------- Schneiden ----------
// nodes: { start, end } der Anweisungen bzw. Regeln, headers: Stellen, an denen ein Abschnitt beginnt. Ergebnis: Stücke, deren Grenzen am Zeilenanfang liegen.
function cut(text, nodes) {
  const lineStart = i => text.lastIndexOf('\n', i - 1) + 1, lineEnd = i => { const e = text.indexOf('\n', i); return e < 0 ? text.length : e + 1; }, units = [];
  for (const n of nodes) {
    const last = units.at(-1);
    if (last && lineStart(n.start) < last.end) { last.end = Math.max(last.end, lineEnd(n.end - 1)); last.nodes.push(n); continue; }   // zwei auf einer Zeile
    let start = last?.end ?? 0; if (last) while (/^[ \t]*\n/.test(text.slice(start, lineEnd(start)))) start = lineEnd(start);          // Leerzeilen danach gehören noch dazu
    if (last) last.end = start;
    units.push({ start, end: lineEnd(n.end - 1), nodes: [n] });
  }
  units.at(-1).end = text.length;
  return units;
}

function splitCode(text) {
  const ast = espree.parse(text, { ecmaVersion: 2024, range: true, comment: true }), wrapper = ast.body.at(-1), body = wrapper.declarations[0].init.callee.body.body;
  const own = invert(NAMES), used = new Set(), open = text.indexOf('\n', text.indexOf('const AD = (() => {')) + 1;
  // Ein Abschnitt, der nur aus seiner Überschrift besteht (danach gleich die nächste), ist ein eigenes Stück
  const headers = [...text.matchAll(/^\/\* -{3,} (.*?) -{3,} \*\/$/gm)].map(m => ({ start: m.index, end: m.index + m[0].length, title: m[1] }));
  const nodes = [{ start: 0, end: open, key: 'base:namespace' }];
  body.forEach((b, i) => {
    const before = i ? body[i - 1].range[1] : open, h = headers.filter(x => x.start > before && x.start < b.range[0]);
    h.slice(0, -1).forEach(x => nodes.push({ ...x, headerOnly: true }));
    nodes.push({ start: b.range[0], end: b.range[1], node: b });
  });
  const section = i => { const h = headers.filter(x => x.start <= i).at(-1); if (!h) return SECTIONS.Kopf; const bean = /^AD-Bean ([a-z]+):/.exec(h.title); if (bean) return bean[1];
    const k = Object.keys(SECTIONS).find(k => h.title.startsWith(k)); if (!k) throw new Error(`Abschnitt ‚${h.title}‘ hat keinen Platz`); return SECTIONS[k]; };
  let last = null, lastSection = null;
  for (const n of nodes) {
    if (n.key) { last = n.key; lastSection = SECTIONS.Kopf; continue; }
    const here = section(n.start), src = text.slice(n.start, n.end), names = !n.node ? [] : n.node.type === 'FunctionDeclaration' ? [n.node.id.name]
      : n.node.type === 'VariableDeclaration' ? n.node.declarations.flatMap(d => d.id.type === 'Identifier' ? [d.id.name] : []) : null;
    const rule = STATEMENTS.findIndex(([s]) => src.startsWith(s)), named = names?.find(x => own.has(x));
    if (rule >= 0) used.add(rule); if (named) names.forEach(x => used.add(x));
    n.key = rule >= 0 ? STATEMENTS[rule][1] : named ? own.get(named) : names === null && n.node.type !== 'ReturnStatement' && here === lastSection ? last : here;
    n.what = names?.join(', ') || src.split('\n')[0].slice(0, 90);
    last = n.key; lastSection = here;
  }
  const unused = [...own.keys(), ...STATEMENTS.keys()].filter(k => !used.has(k)); if (unused.length) throw new Error(`Zuordnung ohne Stelle im Code: ${unused.join(', ')}`);
  return { units: cut(text, nodes), ext: 'js' };
}

function splitCss(text) {
  const own = invert(CLASSES), nodes = [], shared = [];
  // Oberste Ebene: Regeln und Blöcke mit { … }, Kommentare übersprungen
  for (let i = 0; i < text.length;) {
    if (/\s/.test(text[i])) { i++; continue; }
    if (text.startsWith('/*', i)) { i = text.indexOf('*/', i) + 2; continue; }
    let depth = 0, j = i; for (; ; j++) { if (text.startsWith('/*', j)) { j = text.indexOf('*/', j) + 1; continue; } if (text[j] === '{') depth++; else if (text[j] === '}' && --depth === 0) break; }
    nodes.push({ start: i, end: j + 1 }); i = j + 1;
  }
  const strip = s => s.replace(/\/\*[\s\S]*?\*\//g, ' ');
  const top = (s, sep) => { const r = ['']; let d = 0; for (const c of s) { if ('(['.includes(c)) d++; if (')]'.includes(c)) d--; if (!d && sep.test(c)) r.push(''); else r[r.length - 1] += c; } return r.map(x => x.trim()).filter(Boolean); };
  const ownerOf = name => { if (own.has(name)) return own.get(name); const m = /^ad-([a-z]+)/.exec(name); return m && m[1] !== 'appearance' && BEANS.includes(m[1]) ? m[1] : null; };
  // Besitzer eines Selektors: Teile von rechts; :is und :where zählen mit jeder Möglichkeit, :not und :has nicht
  function owners(selector) {
    for (const part of top(selector, /[\s>+~]/).reverse()) {
      const plain = part.replace(/:(?:not|has|is|where)\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)/g, ''), found = [...plain.matchAll(/\.([\w-]+)|(#[\w-]+)/g)].map(m => ownerOf(m[1] ?? m[2])).filter(Boolean);
      if (found.length) return new Set([found.at(-1)]);
      const inner = [...part.matchAll(/^[^:]*:(?:is|where)\((.*)\)[^()]*$/g)].flatMap(m => top(m[1], /,/)).map(owners);
      if (inner.length && inner.some(s => s.size)) return new Set(inner.flatMap(s => s.size ? [...s] : ['base:elements']));
      if (/(^|[^\w-])dialog\b/.test(plain)) return new Set(['sheet']);
    }
    return new Set(SMALL.some(c => new RegExp(`\\.${c}(?![\\w-])`).test(selector)) ? ['base:components'] : []);
  }
  for (const n of nodes) {
    const raw = strip(text.slice(n.start, n.end)), at = /^@(media|container|supports)/.test(raw), body = raw.slice(raw.indexOf('{') + 1, -1);
    const selectors = at ? [...body.matchAll(/([^{}]+)\{[^{}]*\}/g)].map(m => m[1].replace(/\s+/g, ' ').trim()) : [raw.slice(0, raw.indexOf('{')).replace(/\s+/g, ' ').trim()];
    n.what = at ? `${raw.slice(0, raw.indexOf('{')).trim()} { ${selectors.join(' {} ')} {} }` : selectors[0];
    const rule = RULES.find(([re]) => re.test(n.what)); if (rule) { n.key = rule[1]; continue; }
    if (raw.startsWith('@keyframes')) { n.key = 'base:components'; continue; }
    const set = new Set(selectors.flatMap(s => top(s, /,/)).flatMap(s => { const o = owners(s); return o.size ? [...o] : ['base:elements']; }));
    n.key = set.size === 1 ? [...set][0] : 'base:shared'; if (set.size > 1) { n.owners = [...set].sort(); shared.push(n); }
  }
  return { units: cut(text, nodes), ext: 'css', shared };
}

// ---------- Schreiben ----------
const read = f => readFileSync(`${root}${from}/${f}`, 'utf8'), files = new Map(), order = {}, report = [];
for (const [file, split] of [['ui.js', splitCode], ['design.css', splitCss]]) {
  const text = read(file), { units, ext } = split(text), pieces = [];
  if (text.includes(PART)) throw new Error(`Die Marke kommt in ${file} selbst vor`);
  for (const u of units) {
    const keys = new Set(u.nodes.map(n => n.key)); if (keys.size > 1) { if (ext === 'js') throw new Error(`Eine Zeile, zwei Plätze: ${u.nodes.map(n => n.what).join(' | ')}`); u.nodes[0].key = 'base:shared'; }
    const target = path(u.nodes[0].key, ext), piece = text.slice(u.start, u.end);
    for (const n of u.nodes) report.push(`${file}:${text.slice(0, n.start).split('\n').length}\t${target}\t${n.what ?? ''}${n.owners ? `\t[${n.owners.join(', ')}]` : ''}`);
    if (pieces.at(-1)?.target === target) pieces.at(-1).text += piece; else pieces.push({ target, text: piece });
  }
  if (pieces.map(p => p.text).join('') !== text) throw new Error(`${file}: beim Schneiden ist etwas verloren gegangen`);
  for (const p of pieces) files.set(p.target, files.has(p.target) ? files.get(p.target) + PART + p.text : p.text);
  order[file] = pieces.map(p => p.target);
}
files.set('beans/serviceworker/bean.js', read('serviceworker.js')); order['serviceworker.js'] = ['beans/serviceworker/bean.js'];

if (argv.includes('--report')) console.log(report.join('\n'));
if (out) {
  for (const [f, t] of files) { mkdirSync(dirname(resolve(out, f)), { recursive: true }); writeFileSync(resolve(out, f), t); }
  writeFileSync(resolve(out, 'order.json'), JSON.stringify({ source: from, files: order }, null, 2) + '\n');
  console.log(`✓ Zerlegt: ${files.size} Dateien aus ${Object.values(order).map(o => o.length).join(' + ')} Stücken`);
}
