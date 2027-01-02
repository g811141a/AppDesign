// AppDesign · Prüfung von tools/layers.mjs, den Schichten in v6/ (Zentralkern-Architektur 15.10, Umsetzungsplan Schritt 1.3, APD-149/LA-1 bis APD-149/LA-8)
// Zu jeder Zeile der Tabelle in 15.10 ein eingebauter Verstoß in einem kleinen Baum auf Zeit; jeder muss rot werden und Datei, Zeile und richtigen Weg nennen.
// Aufruf: node tests/layers.mjs (braucht kein Playwright). Gegenproben, müssen rot werden:
//   --gegenprobe device   Gerätezugriffe nicht erkannt · --gegenprobe owner   fremde Namen nicht erkannt · --gegenprobe known   Neues zählt nicht · --gegenprobe scope   Gültigkeitsbereich nicht beachtet · --gegenprobe names   unbekannte und doppelte Namen nicht gemeldet · --gegenprobe classes   CSS-Klassen anderer Beans nicht erkannt
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const at = process.argv.indexOf('--gegenprobe'), broken = at >= 0 ? process.argv[at + 1] : null;
const root = fileURLToPath(new URL('../', import.meta.url)), dir = mkdtempSync(join(tmpdir(), 'layers-')), errors = [], check = (ok, text) => { if (!ok) errors.push(text); };
process.on('exit', () => rmSync(dir, { recursive: true, force: true }));
const WEAKER = { classes: ['beans.has(m[1]) && m[1] !== own', 'false'], names: ['errors.push(...nameErrors(root));', ''], device: ["from !== 'ports' && DEVICE.has(u.name)", 'false'], owner: ['!allowed(u.file, u.to, cards)', 'false'], known: ['now.length > before', 'false'], scope: ['new Set(globalScope.through.map(r => r.identifier))', '{ has: () => true, *[Symbol.iterator]() { const l = []; (function w(n) { if (!n || typeof n !== "object") return; if (n.type === "Identifier") l.push(n); for (const v of Object.values(n)) w(v); })(ast); yield* l; } }'] };
let code = readFileSync(`${root}tools/layers.mjs`, 'utf8');
if (broken) { const [from, to] = WEAKER[broken] ?? []; if (!from || !code.includes(from)) { console.error(`✗ layers: Gegenprobe ‚${broken}‘ gibt es nicht oder sie passt nicht mehr`); process.exit(2); } code = code.replace(from, () => to); }
writeFileSync(join(dir, 'layers.mjs'), code); cpSync(`${root}tools/external.mjs`, join(dir, 'external.mjs'));
const run = (...args) => { const r = spawnSync(process.execPath, [join(dir, 'layers.mjs'), ...args], { encoding: 'utf8' }); return { code: r.status, text: r.stdout + r.stderr }; };

// LA-1 der Stand im Repo
const now = run('--root', root, '--check'); check(now.code === 0, `APD-149/LA-1 v6/: ${now.text}`);

// Kleiner Baum: field nennt im Steckbrief notice und den Anschluss share, nicht alert und nicht storage
const TREE = { 'v6/base/html.js': 'const setHtml = () => {};', 'v6/base/text.js': 'const plural = n => n;', 'v6/flow/container.js': 'const createContainer = () => {};', 'v6/flow/launch.js': 'const launch = () => {};', 'v6/beans/alert/bean.js': 'const createAlert = () => {};', 'v6/beans/alert/layout.js': 'const alertLayouts = [];',
  'v6/beans/notice/bean.js': 'const createNotice = () => {};', 'v6/beans/field/bean.js': 'const createField = () => {};', 'v6/beans/field/bean.json': '{"requires":["notice"],"optional":[],"ports":["share"]}', 'v6/beans/field/bean.css': '.ad-field { width: 1px; }', 'v6/base/elements.css': '.ad-check { width: 1px; }', 'v6/ports/share/port.js': 'const shareFiles = () => {};', 'v6/ports/storage/port.js': 'const pageStorage = {};',
  'app/app.js': 'const app = AD.createContainer();', 'app/rules.js': 'const rules = {};', 'tools/layers.json': '{"exceptions":[],"known":{}}' };
let n = 0;
function tried(file, line, { module, list } = {}) {
  const base = join(dir, `tree-${++n}`), tree = { ...TREE }; if (list) tree['tools/layers.json'] = JSON.stringify(list);
  tree[file] += `\n${line}\n`;
  for (const [f, t] of Object.entries(tree)) { mkdirSync(dirname(join(base, f)), { recursive: true }); writeFileSync(join(base, f), module && f.endsWith('.js') ? t.replace(/^const/, 'export const') : t); }
  return { ...run('--root', base, '--app', join(base, 'app'), '--check'), base };
}
const FIELD = 'v6/beans/field/bean.js', APP = 'app/app.js', PORT = 'v6/ports/share/port.js', BASE = 'v6/base/html.js', FLOW = 'v6/flow/launch.js';
const red = (id, what, file, line, way, options) => { const r = tried(file, line, options), where = `${file.replace(/^(v6|app)\//, '')}:2 `; check(r.code === 1 && r.text.includes(where) && r.text.includes(way), `${id} ${what} wird nicht mit Datei, Zeile und Weg gemeldet: ${line} → ${r.text.trim().slice(0, 200)}`); };
const green = (id, what, file, line, options) => { const r = tried(file, line, options); check(r.code === 0, `${id} Fehlalarm, ${what}: ${line} → ${r.text.trim().slice(0, 200)}`); };

// LA-9 AD.createAlert kann innen anders heißen (openAlert im Ablauf): Es zählt, was dahinter steht
TREE['v6/base/namespace.js'] = '(function () { return { get createAlert() { return createAlert; } }; })();'; red('APD-149/LA-9', 'App ruft eine Bean über AD', APP, 'AD.createAlert();', 'unter beans.alert');
TREE['v6/base/namespace.js'] = '(function () { return { get createAlert() { return launch; } }; })();'; green('APD-149/LA-9', 'unter AD steht der Ablauf', APP, 'AD.createAlert();', { list: { exceptions: [{ file: 'base/namespace.js', to: ['flow'], why: 'setzt zusammen' }], known: {} } }); delete TREE['v6/base/namespace.js'];

// LA-2 je Zeile der Tabelle ein Verstoß: [Teil, Datei, Code, als Modul oder null, richtiger Weg]
for (const [what, file, line, module, way] of [
  ['App benutzt die Seite', APP, 'document.title;', null, 'eigene Ansicht liefert HTML (5.5)'], ['App benutzt window', APP, 'window.scrollTo(0, 0);', null, 'eigene Ansicht'], ['Fachregel benutzt die Seite', 'app/rules.js', 'document.title;', null, 'eigene Ansicht'], ['App benutzt das Gerät', APP, 'localStorage.a;', null, 'über den Ablauf'],
  ['App ruft eine Bean', APP, 'AD.createAlert();', "import { createAlert } from '../v6/beans/alert/bean.js';", 'unter beans.alert (5.5)'], ['App ruft einen Anschluss', APP, 'AD.shareFiles();', null, 'über den Ablauf'],
  ['Ablauf benutzt das Innere einer Bean', FLOW, 'alertLayouts.length;', "import { alertLayouts } from '../beans/alert/layout.js';", 'Schnittstelle in beans/alert/bean.js'], ['Ablauf benutzt das Gerät', FLOW, "fetch('a');", null, 'Anschluss network'], ['Ablauf ruft die App', FLOW, 'onDialogOpen();', null, 'Beschreibung der App'],
  ['Bean ruft den Ablauf', FIELD, 'launch();', "import { launch } from '../../flow/launch.js';", 'Ereignis melden'], ['Bean ruft die App', FIELD, 'onDialogOpen();', null, 'Ereignis melden'], ['Bean benutzt eine nicht genannte Bean', FIELD, 'createAlert();', "import { createAlert } from '../alert/bean.js';", 'unter requires oder optional nennen'],
  ['Bean benutzt einen nicht genannten Anschluss', FIELD, 'pageStorage.a;', "import { pageStorage } from '../../ports/storage/port.js';", 'unter ports nennen'], ['Bean benutzt das Gerät', FIELD, 'localStorage.a;', null, 'Anschluss storage'],
  ['Anschluss ruft eine Bean', PORT, 'createNotice();', "import { createNotice } from '../../beans/notice/bean.js';", 'Ergebnis zurückgeben'], ['Anschluss ruft den Ablauf', PORT, 'launch();', "import { launch } from '../../flow/launch.js';", 'Ergebnis zurückgeben'], ['Anschluss ruft die App', PORT, 'onSave();', null, 'Ergebnis zurückgeben'], ['Anschluss ruft einen anderen', PORT, 'pageStorage.a;', "import { pageStorage } from '../storage/port.js';", 'Ergebnis zurückgeben'],
  ['Grundlage benutzt eine Bean', BASE, 'createAlert();', "import { createAlert } from '../beans/alert/bean.js';", 'dorthin verschieben'], ['Grundlage benutzt einen Anschluss', BASE, 'shareFiles();', "import { shareFiles } from '../ports/share/port.js';", 'dorthin verschieben'], ['Grundlage benutzt den Ablauf', BASE, 'launch();', "import { launch } from '../flow/launch.js';", 'dorthin verschieben'], ['Grundlage benutzt das Gerät', BASE, 'navigator.share({});', null, 'Anschluss share'],
]) { red('APD-149/LA-2', what, file, line, way); if (module && file !== APP) red('APD-149/LA-2 (Module)', what, file, module, way, { module: true }); }

// LA-3 andere Schreibweisen derselben Zugriffe
for (const line of ['window.localStorage.a;', "window['localStorage'];", "globalThis.fetch('a');", 'window.navigator.share({});', 'navigator?.share({});', 'const { share } = navigator;', 'const { localStorage: a } = window;', "window.addEventListener('offline', () => {});", "document.execCommand('copy');", 'const nav = navigator;', '`${createAlert()}`;', 'const a = {}; a[createAlert];', 'const b = { createAlert };', 'AD.createAlert();']) red('APD-149/LA-3', 'die Schreibweise', FIELD, line, '');
for (const line of ["import('../alert/bean.js');", "export { createAlert } from '../alert/bean.js';"]) red('APD-149/LA-3 (Module)', 'die Schreibweise', FIELD, line, 'nennen (7.3)', { module: true });

// LA-4 Erlaubtes und gleiche Namen mit anderer Bedeutung bleiben grün
for (const [file, line, options] of [[FIELD, 'createNotice(); shareFiles(); setHtml(document.body);'], [FLOW, 'createAlert(); shareFiles(); createContainer(); plural(1);'], [APP, 'AD.launch(); AD.plural(1); rules.a;'], [PORT, "navigator.share({}); localStorage.a; fetch('a'); setHtml();"], [FIELD, "import { createNotice } from '../notice/bean.js';", { module: true }],
  [FIELD, '(createAlert => createAlert())(() => {});'], [FIELD, 'const o = { createAlert: 1, fetch() {} }; o.createAlert; o.fetch();'], [FIELD, "'createAlert localStorage'; // createAlert(); fetch()"], [FIELD, '{ const print = () => {}; print(); }'], [FIELD, "document.execCommand('delete'); navigator.maxTouchPoints; 'share' in navigator;"], [FIELD, "/createAlert/.test('');"]]) green('APD-149/LA-4', 'das ist erlaubt', file, line, options);

// LA-5 die Liste: Bekanntes ist grün, einer mehr rot, Behobenes muss heraus, --tidy nimmt nur heraus
const known = c => ({ exceptions: [], known: { 'beans/field/bean.js': { createAlert: c } } });
green('APD-149/LA-5', 'ein bekannter Verstoß', FIELD, 'createAlert();', { list: known(1) });
red('APD-149/LA-5', 'ein zweiter neben einem bekannten', FIELD, 'createAlert(); createAlert();', '2-mal, bekannt 1-mal', { list: known(1) });
const fixed = tried(FIELD, 'createAlert();', { list: known(2) }); check(fixed.code === 1 && /‚createAlert‘ ist behoben \(1 statt 2\)/.test(fixed.text), `APD-149/LA-5 ein behobener Verstoß bleibt unbemerkt: ${fixed.text}`);
run('--root', fixed.base, '--tidy'); check(run('--root', fixed.base, '--check').code === 0, 'APD-149/LA-5 nach --tidy ist die Liste nicht grün');
const fresh = tried(FIELD, 'createAlert();'); run('--root', fresh.base, '--tidy'); check(run('--root', fresh.base, '--check').code === 1, 'APD-149/LA-5 --tidy trägt einen neuen Verstoß ein');
// LA-6 Ausnahmen: nur mit Grund, nur solange gebraucht
const except = why => ({ exceptions: [{ file: 'beans/field/bean.js', names: ['localStorage'], why }], known: {} });
green('APD-149/LA-6', 'eine Ausnahme mit Grund', FIELD, 'localStorage.a;', { list: except('Notansicht') });
for (const [what, line, why, message] of [['ohne Grund', 'localStorage.a;', '', 'hat keinen Grund'], ['die niemand braucht', '', 'Notansicht', 'wird nicht mehr gebraucht'], ['für einen anderen Namen', 'sessionStorage.a;', 'Notansicht', '‚sessionStorage‘']]) { const r = tried(FIELD, line, { list: except(why) }); check(r.code === 1 && r.text.includes(message), `APD-149/LA-6 eine Ausnahme ${what} wird nicht gemeldet: ${r.text}`); }

// LA-7 unbekannte und doppelte Namen (15.5 Nr. 8): [was, Datei, Zeile dazu, Meldung]. Ein kleiner Katalog und die Liste der Namen unter AD kommen dazu
const NAMES = { 'v6/base/namespace.js': '(function () { return { get createAlert() { return createAlert; }, set createAlert(v) {} }; })();', 'catalog/index.html': '<style>:root { --a: 1px; }</style>\n<script>\nconst BEANS = [];\n</script>', 'catalog/alert.js': 'BEANS.push(AD.createAlert(null, { wide: true }));',
  'v6/beans/alert/bean.json': '{"settings":{"wide":{}}}', 'v6/beans/alert/bean.css': '.a { width: var(--a); }\n@keyframes turn { to { opacity: 1; } }' };
const named = (file, line) => { Object.assign(TREE, NAMES); const old = TREE[file]; if (line.startsWith('<')) TREE[file] = `${old}\n${line}`; const r = tried(file, line.startsWith('<') ? '' : line, { list: { exceptions: [{ file: 'base/namespace.js', to: ['beans'], why: 'nennt alle Namen' }], known: {} } }); TREE[file] = old; for (const f of Object.keys(NAMES)) delete TREE[f]; return r; };
const none = named('catalog/alert.js', ''); check(none.code === 0, `APD-149/LA-7 der unveränderte Baum ist nicht grün: ${none.text}`);
for (const [what, file, line, message] of [
  ['eine Funktion in zwei Dateien', FIELD, 'function createAlert() {}', 'v6/beans/field/bean.js:2 legt ‚createAlert‘ noch einmal an, zuerst v6/beans/alert/bean.js:1'], ['eine Funktion zweimal in einer Datei', FIELD, 'function a() {} function a() {}', 'v6/beans/field/bean.js:2 legt ‚a‘ noch einmal an'],
  ['eine innere Funktion zweimal', FIELD, 'const o = () => { function a() {} function a() {} };', '‚a‘ noch einmal'], ['eine Eigenschaft zweimal', FIELD, 'const o = { a: 1, b: 2, a: 3 };', '‚a‘ noch einmal'], ['eine Methode zweimal', FIELD, 'class A { a() {} a() {} }', '‚a‘ noch einmal'],
  ['ein unbekannter Name in v6/', FIELD, 'creatAlert();', '‚creatAlert‘'], ['ein unbekannter Name im Katalog', 'catalog/alert.js', 'BEANZ.push();', 'catalog/alert.js:2 benutzt ‚BEANZ‘'], ['ein unbekannter Name unter AD', 'catalog/alert.js', 'AD.createAlrt();', '‚AD.createAlrt‘, das gibt es nicht'],
  ['eine unbekannte Einstellung', 'catalog/alert.js', 'AD.createAlert(null, { wied: true });', '‚wied‘, das steht nicht in den Einstellungen von alert'], ['ein doppelter Name im Katalog', 'catalog/alert.js', 'function BEANS() {}', '‚BEANS‘ noch einmal'], ['ein Skript in index.html', 'catalog/index.html', '<script>BEANZ;</script>', 'catalog/index.html:5 benutzt ‚BEANZ‘'],
  ['eine unbekannte CSS-Variable', 'v6/beans/alert/bean.css', '.b { width: var(--b); }', 'v6/beans/alert/bean.css:3 benutzt ‚--b‘'], ['eine doppelte Bewegung', 'v6/beans/alert/bean.css', '@keyframes turn { to { opacity: 0; } }', '‚turn‘ noch einmal'],
]) { const r = named(file, line); check(r.code === 1 && r.text.includes(message), `APD-149/LA-7 ${what} wird nicht gemeldet: ${line} → ${r.text.trim().slice(0, 300)}`); }
for (const [file, line] of [[FIELD, 'const o = { get a() { return 1; }, set a(v) {} };'], [FIELD, 'class A { a() {} static a() {} }'], [FIELD, 'const o = () => { const n = 1; return () => { const n = 2; return n; }; };'], ['v6/beans/alert/bean.css', '.b { width: var(--b, 2px); }']]) { const r = named(file, line); check(r.code === 0, `APD-149/LA-7 Fehlalarm: ${line} → ${r.text.trim().slice(0, 300)}`); }

// LA-8 CSS-Klassen einer anderen Bean (7.6): im Aussehen und im Code, field nennt notice im Steckbrief und darf ihre Klassen trotzdem nicht benutzen
const CSS = 'v6/beans/field/bean.css', LOOK = 'v6/base/elements.css';
for (const [what, file, line, way] of [
  ['im Aussehen', CSS, '.ad-field .ad-notice-line { width: 2px; }', '‚.ad-notice-line‘: gehört zu beans/notice. Richtiger Weg: in beans/notice/bean.css regeln'], ['als Zustand', CSS, '.ad-field:not(.ad-alert) { width: 2px; }', '‚.ad-alert‘'], ['über das Attribut', CSS, '[class*="ad-alert-row"] { width: 2px; }', '‚.ad-alert-row‘'],
  ['mit querySelector', FIELD, "document.querySelector('.x > .ad-notice');", '‚.ad-notice‘: gehört zu beans/notice. Richtiger Weg: die Schnittstelle in beans/notice/bean.js benutzen'], ['mit classList', FIELD, "document.body.classList.contains('ad-notice-line');", '‚.ad-notice-line‘'], ['in HTML', FIELD, '`<b class="x ad-alert-row">${1}</b>`;', '‚.ad-alert-row‘'],
  ['im Anschluss', PORT, "document.querySelector('.ad-notice');", 'das Ergebnis zurückgeben'], ['im Ablauf', FLOW, "document.querySelector('.ad-notice');", 'Schnittstelle in beans/notice/bean.js'], ['in der Grundlage, Code', BASE, "document.querySelector('.ad-notice');", 'nach beans/notice/bean.css verschieben'], ['in der Grundlage, Aussehen', LOOK, '.ad-notice { width: 2px; }', 'nach beans/notice/bean.css verschieben'],
]) red('APD-149/LA-8', `eine CSS-Klasse einer anderen Bean ${what}`, file, line, way);
const lines = tried(FIELD, '`\n\n<b class="ad-alert">`;'); check(lines.text.includes('beans/field/bean.js:4 '), `APD-149/LA-8 falsche Zeile in einem langen Text: ${lines.text.trim().slice(0, 200)}`);
for (const [file, line] of [[CSS, '.ad-field-clear .ad-check, .ad-fieldset, .x-ad-notice { width: 2px; }'], [CSS, '/* .ad-notice */ .ad-field { --ad-notice-height: 2px; }'], [FIELD, "document.querySelector('.ad-field, .ad-checks'); // .ad-notice"], [FIELD, "document.body.style.setProperty('--ad-notice-height', '2px');"], [FIELD, "'ad-notices ad-noticeboard';"], [LOOK, '.ad-checks { width: 2px; }']]) green('APD-149/LA-8', 'keine Klasse einer anderen Bean', file, line);
// dieselbe Liste wie bei den Schichten: Bekanntes grün, einer mehr rot, Überholtes muss heraus
const classes = (file, c) => ({ exceptions: [], known: { [file]: { '.ad-notice': c } } }), look = 'beans/field/bean.css';
green('APD-149/LA-8', 'eine bekannte Klasse', CSS, '.ad-notice { width: 2px; }', { list: classes(look, 1) });
red('APD-149/LA-8', 'eine zweite neben einer bekannten', CSS, '.ad-notice { width: 2px; } .ad-notice b { width: 2px; }', '2-mal, bekannt 1-mal', { list: classes(look, 1) });
for (const [file, line, name] of [[CSS, '.ad-field { width: 2px; }', look], [FIELD, "document.querySelector('.ad-field');", 'beans/field/bean.js']]) {
  const old = tried(file, line, { list: classes(name, 1) }); check(old.code === 1 && old.text.includes(`${name}: ‚.ad-notice‘ ist behoben (0 statt 1)`), `APD-149/LA-8 ein überholter Eintrag bleibt unbemerkt: ${old.text}`);
  run('--root', old.base, '--tidy'); check(run('--root', old.base, '--check').code === 0, 'APD-149/LA-8 nach --tidy ist die Liste nicht grün');
}

if (errors.length) { console.error(errors.map(e => `✗ layers: ${e}`).join('\n')); process.exit(1); }
console.log(`✓ layers: ${now.text.trim().replace(/^✓ layers: /, '')}, ${n} eingebaute Fälle stimmen (APD-149/LA-1 bis LA-8)`);
