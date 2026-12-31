// AppDesign · tests/bean.mjs – prüft eine Bean im Bean-Katalog, alt gegen neu (Zentralkern-Architektur 7.2, 15.1, 15.3, 15.5, 15.7, Umsetzungsplan Schritt 1.3, APD-149)
//   node tests/bean.mjs <bean> [<bean> …]      ohne Namen: alle Beans. Ohne eigene Prüfung v6/beans/<bean>/test.mjs wird nur die Seite im Katalog geöffnet
//     --browser webkit      statt chromium    --view iPad | iPhone    --theme light | dark    --step '<Teil des Namens>|<noch einer>'   nur dieser Teil, so laufen Teile nebeneinander; 'geöffnet' = nur die geöffnete Seite
//     --countercheck <name> | all             Gegenproben aus test.mjs: 0, wenn genau die erwarteten Prüfungen rot werden, sonst 1
//                           ebenso die Gegenproben zur gemeinsamen Prüfung der Eingabefelder (FAULTS in tests/fields.mjs)
//                           invisible: '<Grund>' in test.mjs = nichts Eigenes zu sehen, dann ohne die Gegenprobe zum Bild
//                           names: [...] in test.mjs = weitere Eigenschaften aus objects vergleichen, die nicht im Steckbrief stehen
//                           changes: [...] in test.mjs = gewollte Unterschiede zu alt, jeder einzeln mit Grund (siehe wantedChanges)
//     --jobs <n>            so viele Teile zugleich in dem einen Browser, sonst so viele wie Kerne
//     --times               Dauer je Schritt
//     --out <Ordner>        Bilder und lange Listen, sonst tools/out/bean (nicht im Repo)
// alt = fassung/<source aus v6/order.json>, neu = v6/ zusammengesetzt. Beide öffnen denselben Katalog in demselben Browser, umgeleitet sind nur ui.js, design.css und serviceworker.js aus v5/.
// Jeder Schritt läuft auf beiden mit denselben Eingaben. Vier Prüfungen, jede kann allein rot werden:
//   Prüfung    die Zusicherungen aus test.mjs, auf alt und neu; dazu Fehler der Seite und jeder Netzaufruf
//   Vergleich  nach jedem Schritt: Ereignisse, öffentliche Eigenschaften, Fokus, Speicher, Aufbau der Seite mit Attributen, Lage, Größe und Bewegung, Rollen und Namen für VoiceOver
//   Bild       nach jedem Schritt Bildpunkt für Bildpunkt, weicht nur das Bild ab, nach neuem Zeichnen noch einmal; bei Abweichung alt, neu und Unterschied nebeneinander als PNG
//   Bedienungshilfen  nach jedem Schritt auf neu: Namen für VoiceOver, Rollen und Kontrast mit axe-core, Ausnahmen mit Grund in tests/accessibility.json, Näheres in tests/accessibility.mjs
//   Eingabefeld  einmal je Browser auf neu, wenn test.mjs einen Eintrag field hat: verhält es sich wie jedes Eingabefeld? (tests/fields.mjs)
// Die Uhr steht auf CLOCK, der Zufall ist fest. Gewartet wird auf einen Zustand: keine Bewegung, kein kurzer Zeitgeber offen, alles zweimal gleich.
// Anleitung für die nächste Bean: notes/APD-149 0079 Anleitung Bean-Prüfungen.md
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { availableParallelism } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { assemble, readParts } from '../tools/assemble.mjs';
import { createAccessibility } from './accessibility.mjs';
import { textGroesseSetzen } from './ablauf.mjs';
import { FAULTS, TEXTS, checkField } from './fields.mjs';
import { pruefung, rotateTo } from './pruefe.mjs';

const root = fileURLToPath(new URL('../', import.meta.url)), FILES = ['ui.js', 'design.css', 'serviceworker.js'], TYPE = { js: 'text/javascript', css: 'text/css' };
const CLOCK = Date.UTC(2026, 10, 19, 13, 7, 30);   // Donnerstag, 19.11.2026, 14:07:30 in Berlin
const VIEWS = { iPad: 'iPad quer', iPhone: 'iPhone hoch' }, THEMES = { light: 'hell', dark: 'dunkel' }, KINDS = { test: 'Prüfung', compare: 'Vergleich', picture: 'Bild', accessibility: 'Bedienungshilfen', field: 'Eingabefeld' };
const SETTLE_MS = 60, SETTLE_MAX_MS = 6000, SHOWN = 12;

// ---------- In der Seite ----------
// Was kein Standbild zeigt: Bewegung und Bedienung
const STYLE = ['transition-property', 'transition-duration', 'transition-timing-function', 'transition-delay', 'animation-name', 'animation-duration', 'cursor', 'pointer-events', 'touch-action', 'user-select', '-webkit-user-select', 'overflow-x', 'overflow-y', 'overscroll-behavior-y', 'position', 'z-index'], MOTION = 'Bewegung und Bedienung';
// Vor allen Skripten: feste Uhr, fester Zufall, Zeitgeber in der Hand der Prüfung. Bis 1 s laufen sie echt, und read() wartet auf sie. Bis 3 s (z. B. Schaltflächen, die sich nach
// einer Ruhezeit ausblenden) zieht read() sie vor. Längere und alle setInterval laufen nur mit t.elapse(ms), auch die Uhr geht nur dann weiter.
function prepare(clock) {
  const RealDate = Date; window.Date = class extends RealDate { constructor(...a) { if (a.length) super(...a); else super(clock); } static now() { return clock; } };
  let seed = 1, next = 1e9; Math.random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const set = window.setTimeout, clear = window.clearTimeout, clearEvery = window.clearInterval, open = new Map(), held = new Map(), fire = (id, t) => { if (t.every) t.at += t.every; else held.delete(id); t.fn(); };
  window.setTimeout = (fn, ms = 0, ...args) => {
    if (ms > 1000) { held.set(++next, { fn: () => fn(...args), at: clock + ms, soon: ms <= 3000 }); return next; }
    const id = set(() => { open.delete(id); fn(...args); }, ms); open.set(id, `${ms} ms`); return id;
  };
  window.setInterval = (fn, ms, ...args) => { held.set(++next, { fn: () => fn(...args), at: clock + ms, every: ms }); return next; };
  const frame = window.requestAnimationFrame.bind(window), cancel = window.cancelAnimationFrame.bind(window); window.__frame = () => new Promise(frame);
  window.requestAnimationFrame = fn => { const id = frame(t => { open.delete(`b${id}`); fn(t); }); open.set(`b${id}`, 'nächstes Bild'); return id; }; window.cancelAnimationFrame = id => { open.delete(`b${id}`); cancel(id); };
  window.clearTimeout = id => { open.delete(id); held.delete(id); clear(id); }; window.clearInterval = id => { held.delete(id); clearEvery(id); };
  const due = () => [...held].sort(([, a], [, b]) => a.at - b.at);
  window.__timers = { open, soon: () => { const l = due().filter(([, t]) => t.soon); l.forEach(([id, t]) => { if (held.has(id)) fire(id, t); }); return l.length; },
    elapse: ms => { const end = clock + ms; for (let d; (d = due()[0]) && d[1].at <= end;) { clock = Math.max(clock, d[1].at); fire(...d); } clock = end; } };
  // Beim Drehen steht performance.now, höchstens 5 s: scrollview hält die Lage der Listen bis 600 ms nach dem resize fest, auf einer langsamen Seite wäre das sonst vor dem Umbau vorbei
  const now = Performance.prototype.now, real = window.__now = () => now.call(performance); let still = null; Performance.prototype.now = () => still !== null && real() - still < 5000 ? still : real();
  window.__turn = { begin: () => { still = real(); }, end: async () => { const until = still + 650; still = null; while (real() < until) await window.__frame(); } };
  // Kurz warten: ein Bild, dann kein kurzer Zeitgeber und kein angefordertes Bild mehr offen. Auch in page.evaluate benutzbar, das spart Wege in langen Falltabellen
  window.__idle = async () => { do await window.__frame(); while (open.size); };
}
// Nach dem Laden: Ereignisse mitschreiben, ungekürzt (das Protokoll im Katalog zeigt nur die letzten sechs)
function record() {
  const events = window.__events = [], show = window.protokoll;
  window.protokoll = (text, more = '') => { events.push(more ? `${text} · ${more}` : text); show(text, more); };
}
// Alles Lesbare der Seite, sobald sie ruht: { state, tree, unsettled }
async function readPage({ objects, names, min, max, STYLE, MOTION }) {
  const frame = window.__frame, label = e => e.tagName.toLowerCase() + (e.id ? `#${e.id}` : ''), where = e => { const l = []; for (; e && e !== document.documentElement; e = e.parentElement) l.unshift(label(e)); return l.join(' > '); };
  const plain = (v, depth = 0) => v instanceof Element ? `‹${where(v)}›` : typeof v === 'function' ? '‹Funktion›' : v instanceof Date ? v.toISOString() : v instanceof Set || v instanceof Map ? plain([...v], depth)
    : v && typeof v === 'object' ? depth > 4 ? '‹tief›' : Array.isArray(v) ? v.map(x => plain(x, depth + 1)) : Object.fromEntries(Object.keys(v).sort().map(k => [k, plain(v[k], depth + 1)])) : v === undefined ? '‹undefined›' : v;
  const styleOf = (e, pseudo) => { const c = getComputedStyle(e, pseudo); if (pseudo && (c.content === 'none' || c.content === 'normal')) return null; return STYLE.map(k => c.getPropertyValue(k)).join(' | '); };
  const PROPS = ['value', 'checked', 'indeterminate', 'disabled', 'selectionStart', 'selectionEnd', 'open', 'inert', 'hidden'];
  // Leeres class zählt wie keins: Es bleibt stehen, wenn das Leuchten beim Antippen (highlight) an und wieder aus ging, und das hängt unter Last an der echten Dauer des Tippens
  const node = (e, base) => {
    const r = e.getBoundingClientRect(), n = v => Math.round(v * 100) / 100, props = {}, text = [...e.childNodes].filter(c => c.nodeType === 3).map(c => c.data).join('·').replace(/\s+/g, ' ').trim();
    for (const k of PROPS) { let v; try { v = e[k]; } catch {} if (v !== undefined && v !== null && v !== false && typeof v !== 'object') props[k] = v; }
    if (e.scrollTop) props.scrollTop = n(e.scrollTop); if (e.scrollLeft) props.scrollLeft = n(e.scrollLeft);
    for (const s of ['', '::before', '::after']) { const v = styleOf(e, s || undefined); if (v) props[MOTION + s] = v; }
    return { label: label(e), text, box: [n(r.left - base.left), n(r.top - base.top), n(r.width), n(r.height)], attributes: Object.fromEntries([...e.attributes].filter(a => a.name !== 'class' || a.value).map(a => [a.name, a.name === 'style' ? a.value.split(/;\s*/).filter(Boolean).sort().join('; ') : a.value]).sort(([a], [b]) => a < b ? -1 : 1)), props,
      children: e instanceof SVGElement ? [e.innerHTML] : [...e.children].filter(c => !/^(SCRIPT|STYLE)$/.test(c.tagName)).map(c => node(c, r)) };
  };
  const collect = () => {
    const found = objects ? (0, eval)(`(${objects})`)() : {}, state = { Ereignisse: [...window.__events] };
    for (const [name, o] of Object.entries(found)) {
      const all = new Set(); for (let p = o; p && p !== Object.prototype && p !== Function.prototype; p = Object.getPrototypeOf(p)) for (const k of Object.getOwnPropertyNames(p)) if (k !== 'constructor' && !k.startsWith('_')) all.add(k);
      state[`${name}: öffentliche Namen`] = [...all].sort(); for (const k of names) if (k in o) state[`${name}.${k}`] = plain(o[k]);
    }
    const a = document.activeElement; Object.assign(state, { Fokus: a ? where(a) : null, Adresse: location.search + location.hash, Verlauf: history.length, Titel: document.title, Speicher: Object.fromEntries(Object.keys(localStorage).sort().map(k => [k, localStorage[k]])) });
    return { state, tree: node(document.documentElement, { left: 0, top: 0 }) };
  };
  // WebKit lädt ein Vergleichsbild (loading="lazy") weit unten auf der Katalogseite erst beim Rollen, darauf wird nicht gewartet
  const onScreen = i => { const r = i.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.width > 0; };
  // Liegt der Finger still auf der gezogenen Seite (nav-zieht) bzw. dem gezogenen Blatt (sheet-dragging), ruht sie. Gleitet sie von selbst (nav-faehrt, sheet-gliding), nie
  const moving = l => l.contains('nav-faehrt') || l.contains('sheet-gliding') || [...l].some(c => c.startsWith('nav-')) && !l.contains('nav-zieht');
  const { open, soon } = window.__timers, busy = () => open.size ? `Zeitgeber offen (${[...open.values()].join(', ')})` : document.getAnimations().some(a => a.effect?.getTiming().iterations !== Infinity && (a.playState === 'running' || a.pending || a.playState === 'finished' && !/forwards|both/.test(a.effect?.getTiming().fill))) ? 'Bewegung läuft'
    : [...document.images].some(i => !i.complete && (i.loading !== 'lazy' || onScreen(i))) ? 'Bild lädt' : moving(document.documentElement.classList) ? 'Wechsel läuft' : '';
  const start = window.__now(); let last = null, since = 0;
  await frame(); await frame();
  for (;;) {
    const wait = busy(), now = window.__now(), text = wait ? null : JSON.stringify(collect());
    if (text !== null && text === last && now - since >= min) { if (!soon()) return { text }; last = null; }
    if (now - start > max) return { text: text ?? JSON.stringify(collect()), before: last, unsettled: wait || 'die Seite ändert sich immer weiter' };
    else if (text !== last) { last = text; since = now; }
    await frame(); await frame();
  }
}
// Alles neu zeichnen, ohne etwas zu ändern: für zwei Bilder andere Farben auf jedem Element, danach wieder wie vorher
async function repaint() {
  const style = document.createElement('style'), frames = async () => { await window.__frame(); await window.__frame(); };
  style.textContent = '*, *::before, *::after, *::backdrop { color: #123 !important; background-color: #456 !important; outline-color: #789 !important; border-color: #abc !important; transition: none !important; }';
  document.head.append(style); await frames(); style.remove(); await frames();
}
// Zwei Bilder Punkt für Punkt: { count, inside, box, sheet } – sheet: alt, neu und Unterschied nebeneinander als PNG. areas: je gewolltem Unterschied seine Flächen,
// was darin abweicht, zählt in inside statt in count und ist im Unterschied blau
async function comparePictures([a, b, areas]) {
  const load = async d => { const i = new Image(); i.src = `data:image/png;base64,${d}`; await i.decode(); return i; }, [x, y] = [await load(a), await load(b)], w = Math.max(x.width, y.width), h = Math.max(x.height, y.height);
  const pixels = i => { const c = new OffscreenCanvas(w, h).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, w, h); }, p = pixels(x), q = pixels(y), d = new ImageData(w, h), box = [w, h, 0, 0], inside = areas.map(() => 0); let count = 0;
  for (let i = 0; i < p.data.length; i += 4) {
    const other = p.data[i] !== q.data[i] || p.data[i + 1] !== q.data[i + 1] || p.data[i + 2] !== q.data[i + 2] || p.data[i + 3] !== q.data[i + 3], grey = 200 + (p.data[i] + p.data[i + 1] + p.data[i + 2]) / 14;
    const px = i / 4 % w, py = Math.floor(i / 4 / w), at = other ? areas.findIndex(l => l.some(([left, top, right, bottom]) => px >= left && px < right && py >= top && py < bottom)) : -1;
    d.data.set(at >= 0 ? [0, 130, 255, 255] : other ? [220, 0, 0, 255] : [grey, grey, grey, 255], i);
    if (at >= 0) inside[at]++; else if (other) { count++; box[0] = Math.min(box[0], px); box[1] = Math.min(box[1], py); box[2] = Math.max(box[2], px); box[3] = Math.max(box[3], py); }
  }
  if (!count) return { count, inside };
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 3 * w + 40; c.height = h; g.fillStyle = '#08f'; g.fillRect(0, 0, c.width, h); g.drawImage(x, 0, 0); g.drawImage(y, w + 20, 0); g.putImageData(d, 2 * w + 40, 0);
  return { count, inside, box, size: [x.width, x.height, y.width, y.height], sheet: c.toDataURL('image/png').split(',')[1] };
}

// ---------- Vergleichen: jede Abweichung als eine Zeile ----------
const show = v => { const s = typeof v === 'string' ? `‚${v}‘` : v === undefined ? 'nichts' : JSON.stringify(v); return s.length > 160 ? `${s.slice(0, 160)}…` : s; };
// Welche Einträge gehören zusammen (längste gemeinsame Folge)? Paare [a, b], null: nur auf einer Seite
function align(a, b, same) {
  const n = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1)), out = [];
  for (let i = a.length - 1; i >= 0; i--) for (let k = b.length - 1; k >= 0; k--) n[i][k] = same(a[i], b[k]) ? n[i + 1][k + 1] + 1 : Math.max(n[i + 1][k], n[i][k + 1]);
  let i = 0, k = 0; while (i < a.length || k < b.length) if (i < a.length && k < b.length && same(a[i], b[k])) out.push([a[i++], b[k++]]); else if (k >= b.length || i < a.length && n[i + 1][k] >= n[i][k + 1]) out.push([a[i++], null]); else out.push([null, b[k++]]);
  return out;
}
function differences(a, b, path, out) {
  const at = [...path, a.label].slice(-4).join(' > ');
  if (a.text !== b.text) out.push(`${at}: Text ${show(b.text)} statt ${show(a.text)}`);
  if (String(a.box) !== String(b.box)) out.push(`${at}: Lage und Größe [${b.box}] statt [${a.box}]`);
  for (const f of ['attributes', 'props']) for (const k of new Set([...Object.keys(a[f]), ...Object.keys(b[f])])) if (a[f][k] !== b[f][k]) {
    const x = a[f][k], y = b[f][k], u = k.startsWith(MOTION) && x && y ? x.split(' | ') : null, v = y?.split?.(' | ');
    if (u) STYLE.forEach((n, i) => { if (u[i] !== v[i]) out.push(`${at}${k.slice(MOTION.length)}: ${n} ${show(v[i])} statt ${show(u[i])}`); }); else out.push(`${at}: ${k} ${show(y)} statt ${show(x)}`);
  }
  for (const [x, y] of align(a.children, b.children, (x, y) => typeof x === typeof y && (typeof x === 'string' || x.label === y.label))) {
    if (x && y) { if (typeof x === 'string') { if (x !== y) out.push(`${at}: Zeichnung ${show(y)} statt ${show(x)}`); } else differences(x, y, [...path, a.label], out); }
    else out.push(`${at}: ${x ? `${x.label ?? show(x)} fehlt` : `${y.label ?? show(y)} ist neu`}`);
  }
  return out;
}
function compareStates(a, b) {
  const out = [];
  if (a.text !== b.text) {
    const x = JSON.parse(a.text), y = JSON.parse(b.text);
    for (const k of new Set([...Object.keys(x.state), ...Object.keys(y.state)])) {
      let u = x.state[k], v = y.state[k], n = 0; if (isDeepStrictEqual(u, v)) continue;
      const [, object, name] = /^(.*)\.(\w+)$/.exec(k) ?? [], NAMES = ': öffentliche Namen', has = s => s.state[object + NAMES]?.includes(name);
      if (k.endsWith(NAMES) && u && v) { const o = k.slice(0, -NAMES.length); for (const m of v) if (!u.includes(m)) out.push(`${o}: Name ‚${m}‘ ist neu`); for (const m of u) if (!v.includes(m)) out.push(`${o}: Name ‚${m}‘ fehlt`); continue; }
      if (name && has(x) !== has(y) && (u === undefined || v === undefined)) continue;   // gibt es nur auf einer Seite, der Name ist schon gemeldet
      if (Array.isArray(u) && Array.isArray(v)) { while (n < u.length && n < v.length && isDeepStrictEqual(u[n], v[n])) n++; u = u.slice(n); v = v.slice(n); }   // nur ab der ersten Abweichung
      out.push(`${k}${n ? ` ab Nr. ${n + 1}` : ''}: ${show(v)} statt ${show(u)}`);
    }
    differences(x.tree, y.tree, [], out);
  }
  if (a.aria !== b.aria) for (const [x, y] of align(a.aria.split('\n'), b.aria.split('\n'), (x, y) => x === y)) if (!x || !y) out.push(`VoiceOver: ${(x ?? y).trim()} ${x ? 'fehlt' : 'ist neu'}`);
  return out;
}

// Gewollte Unterschiede, changes in test.mjs: { text: '<Zeile, wie der Vergleich sie meldet>' oder picture: '<Selektor, dort darf das Bild abweichen>', why: '<Grund>' },
// dazu auf Wunsch steps: [Namen], view, theme, browser, sonst gilt der Eintrag überall. Wo er gilt, muss der Unterschied auftreten: Ein überholter Eintrag wird rot.
function wantedChanges(bean, changes, steps) {
  for (const c of changes) {
    const bad = !c.why ? 'why fehlt' : !c.text === !c.picture ? 'gebraucht wird text oder picture' : c.steps?.find(s => !steps.includes(s));
    if (bad) throw new Error(`${bean}: gewollter Unterschied ‚${c.text ?? c.picture}‘: ${c.why && bad !== 'gebraucht wird text oder picture' ? `Schritt ‚${bad}‘ gibt es nicht` : bad}`);
  }
  return (view, theme, step) => changes.filter(c => (!c.steps || c.steps.includes(step)) && (c.view ?? view) === view && (c.theme ?? theme) === theme && (c.browser ?? browserName) === browserName);
}

// ---------- Ablauf ----------
const argv = process.argv.slice(2), option = n => { const i = argv.indexOf(`--${n}`); if (i < 0) return null; if (!argv[i + 1]) throw new Error(`--${n} braucht einen Wert`); return argv.splice(i, 2)[1]; };
const pick = (name, value, all) => { if (value && !all.includes(value)) { console.error(`✗ bean: --${name} ${value} gibt es nicht (${all.join(', ')})`); process.exit(2); } return value ? [value] : all; };
const times = argv.includes('--times') && !!argv.splice(argv.indexOf('--times'), 1);
const browserName = pick('browser', option('browser') ?? 'chromium', ['chromium', 'webkit'])[0], views = pick('view', option('view'), Object.keys(VIEWS)), themes = pick('theme', option('theme'), Object.keys(THEMES)), only = option('step'), jobs = Number(option('jobs') ?? availableParallelism()), counter = option('countercheck'), out = resolve(option('out') ?? join(root, 'tools/out/bean'));
const withTest = readdirSync(join(root, 'v6/beans')).filter(b => existsSync(join(root, 'v6/beans', b, 'test.mjs'))), known = readdirSync(join(root, 'v6/beans')), shown = b => withTest.includes(b) || existsSync(join(root, 'catalog', `${b}.js`));
const all = !argv.length, beans = all ? counter ? withTest : known.filter(shown) : argv, hidden = known.filter(b => !shown(b));
for (const b of beans) if (!known.includes(b) || !shown(b) || counter && !withTest.includes(b)) { console.error(`✗ bean: ${known.includes(b) ? `${b} hat keine Prüfung v6/beans/${b}/test.mjs${counter ? '' : ' und keine Seite im Katalog'}` : `${b} gibt es nicht`}`); process.exit(2); }
const loadTest = async bean => withTest.includes(bean) ? (await import(pathToFileURL(join(root, 'v6/beans', bean, 'test.mjs')).href)).default : { steps: [], counterchecks: {} };

const { source, outputs, errors } = readParts(join(root, 'v6')); if (errors.length) { console.error(errors.map(e => `✗ bean: ${e}`).join('\n')); process.exit(1); }
const OLD = Object.fromEntries(FILES.map(f => [f, readFileSync(join(root, source, f), 'utf8')])), NEW = Object.fromEntries(FILES.map(f => [f, assemble(outputs[f])]));
process.env.PRUEF_BROWSER = browserName;
let accessibility; try { accessibility = createAccessibility(browserName); } catch (e) { console.error(`✗ bean: ${e.message}`); process.exit(1); }   // ohne axe-core nie grün
const require = createRequire(process.env.PLAYWRIGHT_FROM ?? join(root, '../ReiseLogBuch/tests/')), run = pruefung('bean', require('playwright')), browser = await run.browser();
let comparer = null;

// Eine Seite mit der Bean: side = alt oder neu, files = was sie statt v5/ lädt
async function open(bean, side, files, view, theme, test, card, fail, device = {}) {
  const page = await run.seite(browser, VIEWS[view], { theme, deviceScaleFactor: 2, locale: 'de-DE', timezoneId: 'Europe/Berlin', ...device }), served = new Set(), base = pathToFileURL(root).href;
  page.on('pageerror', e => fail('test', `Fehler der Seite: ${e.message.split('\n')[0]}`, side));
  page.on('console', m => { if (m.type() === 'error') fail('test', `Fehler in der Konsole: ${m.text().split('\n')[0]}`, side); });
  page.on('request', r => { if (!r.url().startsWith(base) && !/^(data|blob|about):/.test(r.url())) fail('test', `Netzaufruf ${r.url()}`, side); });
  await page.addInitScript(prepare, CLOCK);
  await page.route(/\/v5\/[^/]+$/, r => { const f = new URL(r.request().url()).pathname.split('/').pop(); if (!files[f]) return r.continue(); served.add(f); return r.fulfill({ body: files[f], contentType: `${TYPE[f.split('.').pop()]}; charset=utf-8` }); });
  await page.goto(new URL('catalog/index.html', base).href);
  await page.waitForFunction(() => window.__katalog); await page.evaluate(record);
  // Die Vergleichsbilder gehören zum Katalog, nicht zur Bean: WebKit verkleinert sie nach dem Drehen nicht immer gleich. Platz und Namen bleiben
  await page.addStyleTag({ content: '.bk-picture img { opacity: 0; }' });
  if (!served.has('ui.js') || !served.has('design.css')) throw new Error(`der Katalog lädt nicht ${side}, sondern v5/ (umgeleitet: ${[...served].join(', ') || 'nichts'})`);
  const shown = test.catalog ?? bean;   // Bean ohne eigene Seite im Katalog: catalog nennt die Seite, auf der man sie sieht
  await page.click(`#side [data-bean="${shown}"]`);
  await page.waitForFunction(b => location.hash === `#${b}` && (document.querySelector('#bkProbe')?.children.length || document.querySelector('#bkCode')?.textContent), shown, { timeout: 8000 });
  const names = [...Object.keys(card.settings), ...Object.keys(card.readOnly ?? {}), ...test.names ?? []].map(k => k.match(/^\w+/)[0]), read = () => page.evaluate(readPage, { objects: test.objects ? String(test.objects) : null, names, min: SETTLE_MS, max: SETTLE_MAX_MS, STYLE, MOTION });
  return { side, page, read };
}
// Warten, bis die Seite ruht; sonst steht in der Meldung, was sich noch ändert
async function rest(read, fail, side) {
  const r = await read(); if (r.unsettled) fail('test', `kommt nicht zur Ruhe: ${r.unsettled}${r.before && r.before !== r.text ? `, ${compareStates({ text: r.before }, r).slice(0, 3).join(', ')}` : ''}`, side);
  return r;
}
const shoot = page => page.screenshot({ animations: 'disabled', caret: 'hide' }), place = r => `${r.count} Bildpunkte anders, von ${r.box[0] / 2}, ${r.box[1] / 2} bis ${r.box[2] / 2}, ${r.box[3] / 2} px`;
async function compareShots([a, b], areas = []) { if (a.equals(b)) return { count: 0, inside: areas.map(() => 0) }; comparer ??= await browser.newPage(); return comparer.evaluate(comparePictures, [...[a, b].map(p => p.toString('base64')), areas]); }
// Flächen eines gewollten Unterschieds auf einer Seite, in Bildpunkten
const areaOf = (page, selector) => page.evaluate(s => [...document.querySelectorAll(s)].map(e => { const r = e.getBoundingClientRect(), n = devicePixelRatio; return [Math.floor(r.left * n), Math.floor(r.top * n), Math.ceil(r.right * n), Math.ceil(r.bottom * n)]; }), selector);
// Zustand und Bild einer ruhenden Seite
async function snapshot({ side, page, read }, fail) {
  const { text } = await rest(read, fail, side);
  return { text, aria: await page.locator('body').ariaSnapshot(), picture: await shoot(page) };
}

// Alle Schritte in einer Ansicht: Liste { kind, step, text, side }. axe: Bedienungshilfen prüfen, exceptions: weitere Ausnahmen dafür
async function check(bean, view, theme, { files = NEW, old = OLD, steps: wanted = only ? only.split('|') : null, folder, axe = true, exceptions, changes: more = [] }) {
  const dir = join(root, 'v6/beans', bean), test = await loadTest(bean), session = accessibility.session({ bean, view, theme }, exceptions), card = JSON.parse(readFileSync(join(dir, 'bean.json'), 'utf8')), found = [];
  const steps = [['geöffnet', async () => {}], ...test.steps].filter(([name, , { dark = true } = {}]) => (dark || theme === 'light') && (!wanted || wanted.some(w => name.includes(w))));
  const wantedIn = wantedChanges(bean, [...test.changes ?? [], ...more], ['geöffnet', ...test.steps.map(([name]) => name)]); const agreed = new Set();
  if (wanted && !steps.length) throw new Error(`${bean} hat keinen Schritt ‚${wanted}‘ in ${VIEWS[view]} ${THEMES[theme]}`);
  let step = 'öffnen'; const fail = (kind, text, side) => found.push({ kind, step, text, side });
  const sides = await Promise.all([open(bean, 'alt', old, view, theme, test, card, fail), open(bean, 'neu', files, view, theme, test, card, fail)]);
  if (axe) await accessibility.prepare(sides[1].page);
  for (const [name, action] of steps) {
    step = name; const began = Date.now();
    await Promise.all(sides.map(async ({ side, page, read }) => {
      const ok = (what, right) => { if (!right) fail('test', what, side); }, settle = () => rest(read, fail, side);
      // Erst ruhen, dann weiter: Nach neuer Größe oder Schrift stellt AppDesign die Lage bis zu 350 ms später noch einmal ein
      const resize = async (width, height) => { await page.evaluate(() => window.__turn.begin()); const m = await rotateTo(page, { width, height }); if (m) fail('test', m, side); await settle(); await page.evaluate(() => window.__turn.end()); }, textSize = async size => { await textGroesseSetzen(page, size); await settle(); };
      const elapse = async ms => { await page.evaluate(ms => window.__timers.elapse(ms), ms); await settle(); };
      const idle = () => page.evaluate(() => window.__idle()), is = (what, actual, expected) => { if (!isDeepStrictEqual(actual, expected)) fail('test', `${what}: ist ${show(actual)}, soll ${show(expected)}`, side); };
      // Seite angehalten (zu, abgestürzt) oder ein Schritt, der nicht geht: rot, der nächste läuft trotzdem
      try { await action({ side, page, is, ok, idle, settle, resize, textSize, elapse, view, theme, phone: view === 'iPhone', browser: browserName, events: () => page.evaluate(() => window.__events.splice(0)),
        onDevice: async (device, work) => { const other = await open(bean, side, side === 'alt' ? old : files, view, theme, test, card, fail, device); try { await other.read(); return await work(other.page); } finally { await other.page.close(); } } }); } catch (e) { fail('test', `Schritt bricht ab: ${e.message.split('\n')[0]}`, side); }
    }));
    const acted = Date.now(), [a, b] = await Promise.all(sides.map(s => snapshot(s, fail))), taken = Date.now();
    if (axe) try { for (const text of await session.examine(sides[1].page)) fail('accessibility', text, 'neu'); } catch (e) { fail('accessibility', `axe-core bricht ab: ${e.message.split('\n')[0]}`, 'neu'); }
    if (times) console.log(`  ${VIEWS[view]} ${THEMES[theme]} · ${name}: Schritt ${acted - began} ms, Zustand und Bild ${taken - acted} ms, Bedienungshilfen ${Date.now() - taken} ms`);
    const changes = compareStates(a, b), agreedHere = wantedIn(view, theme, name), gone = c => `gewollter Unterschied kommt nicht mehr vor: ‚${c.text ?? c.picture}‘ (${c.why})`; agreedHere.forEach(c => agreed.add(c.text ?? c.picture));
    for (const c of agreedHere) if (c.text) { const i = changes.indexOf(c.text); if (i < 0) fail('compare', gone(c)); else changes.splice(i, 1); }
    for (const text of changes) fail('compare', text);
    const places = agreedHere.filter(c => c.picture), areas = await Promise.all(places.map(async c => (await Promise.all(sides.map(s => areaOf(s.page, c.picture)))).flat()));
    let r = await compareShots([a.picture, b.picture], areas);
    // Nur das Bild weicht ab: WebKit lässt unter Last manchmal auf einer Seite einen Rest stehen, z. B. vom Fokusrahmen (APD-208). Beide neu zeichnen und noch einmal vergleichen; ein echter Unterschied bleibt
    if (r.count && !changes.length) {
      const first = r; await Promise.all(sides.map(s => s.page.evaluate(repaint))); for (const s of sides) await rest(s.read, fail, s.side);
      r = await compareShots(await Promise.all(sides.map(s => shoot(s.page))), areas);
      if (!r.count) console.log(`  ${bean} · ${browserName} · ${VIEWS[view]} ${THEMES[theme]} · ${name}: Bild wich einmal ab (${place(first)}), neu gezeichnet gleich`);
    }
    places.forEach((c, i) => { if (!r.inside[i]) fail('picture', gone(c)); });
    if (r.count) { const file = join(folder, `${bean} ${browserName} ${VIEWS[view]} ${THEMES[theme]} ${name}.png`.replace(/[^\p{L}\p{N}. -]+/gu, '_')); mkdirSync(folder, { recursive: true }); writeFileSync(file, Buffer.from(r.sheet, 'base64')); fail('picture', `${place(r)} → ${file}`); }
  }
  if (axe) for (const text of session.stale(steps.map(([name]) => name))) { step = 'Ausnahmen'; fail('accessibility', text, 'neu'); }
  await Promise.all(sides.map(s => s.page.close()));
  return { found, steps: steps.length, agreed, ...session.count };
}
// Die gemeinsame Prüfung aller Eingabefelder (tests/fields.mjs), fault: Name einer Gegenprobe. Ergebnis: Namen der Zusicherungen, die nicht stimmen, und Fehler der Seite
async function checkInput(bean, fault, files = NEW) {
  const test = await loadTest(bean), card = JSON.parse(readFileSync(join(root, 'v6/beans', bean, 'bean.json'), 'utf8')), problems = [], { page } = await open(bean, 'neu', files, views[0], themes[0], test, card, (kind, text) => problems.push(text));
  try { return { red: await checkField(page, { create: `create${bean[0].toUpperCase()}${bean.slice(1)}`, ...test.field }, fault && FAULTS[fault].fault), problems }; } catch (e) { return { red: [], problems: [...problems, `bricht ab: ${e.message.split('\n')[0]}`] }; } finally { await page.close(); }
}
// Gleiche Meldung auf beiden Seiten nur einmal; mehr als SHOWN je Schritt stehen in einer Datei
function report(bean, view, theme, found, folder) {
  const groups = new Map(); for (const f of found) { const k = `${f.kind}|${f.step}|${f.text}`; (groups.get(k) ?? groups.set(k, { ...f, sides: new Set() }).get(k)).sides.add(f.side); }
  const bySteps = new Map(); for (const g of groups.values()) { const k = `${g.step}|${g.kind}`; bySteps.set(k, [...bySteps.get(k) ?? [], g]); }
  for (const list of bySteps.values()) {
    const lines = list.map(g => `✗ ${bean} · ${browserName} · ${VIEWS[view]} ${THEMES[theme]} · ${g.step} · ${KINDS[g.kind]}${g.kind === 'test' ? ` (${[...g.sides].sort().join(' und ')})` : ''}: ${g.text}`); console.log(lines.slice(0, SHOWN).join('\n'));
    if (lines.length > SHOWN) { const file = join(folder, `${bean} ${browserName} ${VIEWS[view]} ${THEMES[theme]} ${list[0].step} ${KINDS[list[0].kind]}.txt`.replace(/[^\p{L}\p{N}. -]+/gu, '_')); mkdirSync(folder, { recursive: true }); writeFileSync(file, `${lines.join('\n')}\n`); console.log(`  … und ${lines.length - SHOWN} weitere → ${join(folder, file.split('/').pop())}`); }
  }
  return groups.size;
}
// Eingebauter Unterschied: { file, from, to } in v6/, both: auch in alt, dann darf nur die Prüfung rot werden
function broken({ file, from, to, both }) {
  if (!file) return {};   // Gegenprobe nur mit einer Ausnahme zu viel (exceptions)
  const change = (text, what) => { if (text.split(from).length !== 2) throw new Error(`‚${from}‘ steht ${text.split(from).length - 1}-mal in ${what}, die Gegenprobe braucht es genau einmal`); return text.replace(from, () => to); };
  const name = file.endsWith('.css') ? 'design.css' : 'ui.js', at = outputs[name].findIndex(p => p.path === file && p.text.includes(from)); change(outputs[name].filter(p => p.path === file).map(p => p.text).join(''), file);
  return { files: { ...NEW, [name]: assemble(outputs[name].map((p, i) => i === at ? { ...p, text: change(p.text, file) } : p)) }, old: both ? { ...OLD, [name]: change(OLD[name], `${source}/${name}`) } : OLD };
}

// Unabhängige Teile, jobs davon zugleich in demselben Browser
const inParallel = (list, work) => { const rest = [...list]; return Promise.all(Array.from({ length: jobs }, async () => { while (rest.length) await work(rest.shift()); })); };

let red = 0;
try {
  for (const bean of beans) {
    const folder = join(out, bean, counter ? 'countercheck' : 'run', `${browserName}${views.length > 1 ? '' : ` ${views[0]}`}${themes.length > 1 ? '' : ` ${themes[0]}`}`), begin = Date.now(); rmSync(folder, { recursive: true, force: true });
    if (counter) {
      const { counterchecks: all, invisible } = await loadTest(bean), withField = !!(await loadTest(bean)).field, faults = !withField ? [] : counter === 'all' ? Object.keys(FAULTS) : Object.keys(FAULTS).filter(n => n === counter), names = counter === 'all' ? Object.keys(all) : faults.length ? [] : [counter];
      if (counter === 'all') for (const k of ['test', 'compare', 'picture']) if (!(k === 'picture' && invisible) && !Object.values(all).some(c => String(c.red) === k)) { red++; console.log(`✗ ${bean}: keine Gegenprobe, bei der nur ‚${KINDS[k]}‘ rot wird`); }
      await inParallel(names, async name => {
        const c = all[name], view = c?.view ?? views[0], theme = c?.theme ?? themes[0], bad = text => { red++; console.log(`✗ ${bean} · Gegenprobe ‚${name}‘: ${text}`); }; if (!c) return bad(`gibt es nicht (${Object.keys(all).join(', ')})`);
        let files; try { files = broken(c); } catch (e) { return bad(e.message); }
        const { found } = c.red.includes('field') ? { found: (await checkInput(bean, null, files.files)).red.map(n => ({ kind: 'field', step: KINDS.field, text: TEXTS[n] })) } : await check(bean, view, theme, { ...files, steps: c.steps, folder: join(folder, name), axe: c.red.includes('accessibility'), exceptions: c.exceptions, changes: c.changes }), got = Object.keys(KINDS).filter(k => found.some(f => f.kind === k)), words = l => l.map(k => KINDS[k]).join(', ');
        if (!isDeepStrictEqual(got, Object.keys(KINDS).filter(k => c.red.includes(k)))) { report(bean, view, theme, found, join(folder, name)); return bad(`rot in ${words(got) || 'keiner Prüfung'}, soll ${words(c.red) || 'keiner'}`); }
        console.log(`✓ ${bean} · ${browserName} · Gegenprobe ‚${name}‘: ${got.length ? `rot in ${words(got)}, z. B. ${found[0].step}: ${found[0].text.slice(0, 160)}` : 'grün, wie es sein soll'}`);
      });
      // Gegenproben zur gemeinsamen Prüfung der Eingabefelder: je eingebautem Fehler genau die genannten Zusicherungen, und jede Zusicherung kommt vor
      if (faults.length) {
        const never = counter !== 'all' ? [] : Object.keys(TEXTS).filter(n => !Object.values(FAULTS).some(f => f.red.includes(n))); if (never.length) { red++; console.log(`✗ ${bean} · ${KINDS.field}: keine Gegenprobe zu ${never.join(', ')}`); }
        let good = 0; await inParallel(faults, async name => {
          const { red: got, problems } = await checkInput(bean, name), want = FAULTS[name].red; if (!problems.length && isDeepStrictEqual([...got].sort(), [...want].sort())) { good++; return; }
          red++; console.log(`✗ ${bean} · ${browserName} · ${KINDS.field}, Gegenprobe ‚${name}‘: rot ist ${got.join(', ') || 'nichts'}, soll ${want.join(', ')}${problems.length ? ` · ${problems.join(' · ')}` : ''}`);
        });
        console.log(`${good === faults.length ? '✓' : ' '} ${bean} · ${browserName} · ${KINDS.field}: ${good} von ${faults.length} Gegenproben wie erwartet`);
      }
      console.log(`  Dauer ${((Date.now() - begin) / 1000).toFixed(0)} s`);
    } else {
      const withField = !!(await loadTest(bean)).field && (!only || only.split('|').some(w => KINDS.field.includes(w)));
      let count = 0, bad = 0, excused = 0, undecided = 0; const agreed = new Set();
      await inParallel([...withField ? [{}] : [], ...themes.flatMap(theme => views.map(view => ({ theme, view })))], async ({ theme, view }) => {
        if (!view) { const { red, problems } = await checkInput(bean); for (const text of [...red.map(n => TEXTS[n]), ...problems]) { bad++; console.log(`✗ ${bean} · ${browserName} · ${KINDS.field}: ${text}`); } return; }
        if (only === KINDS.field) return;
        const r = await check(bean, view, theme, { folder }); count += r.steps; r.agreed.forEach(x => agreed.add(x)); excused += r.excused; undecided += r.undecided; bad += report(bean, view, theme, r.found, folder); });
      if (bad) red++;
      console.log(`${bad ? '✗' : '✓'} ${bean} · ${browserName} · ${views.map(v => VIEWS[v]).join(', ')} · ${themes.map(t => THEMES[t]).join(', ')}: ${count} Schritte, ${bad ? `${bad} Abweichungen` : `${count ? `alles in Ordnung, v6/ gleich wie ${source}${agreed.size ? ` bis auf ${agreed.size} gewollte Unterschiede` : ''}` : 'nicht verglichen'}`}${withTest.includes(bean) ? withField ? `, ${Object.keys(TEXTS).length} Zusicherungen für Eingabefelder` : '' : ', nur geöffnet, keine eigene Prüfung'}, Bedienungshilfen ${excused} Funde ausgenommen, ${undecided} Kontraste offen, ${((Date.now() - begin) / 1000).toFixed(0)} s`);
    }
  }
  if (all && !counter) {
    if (hidden.length) console.log(`  ohne Seite im Katalog und ohne eigene Prüfung, nicht geprüft: ${hidden.join(', ')}`);
    if (!only && views.length > 1 && themes.length > 1) for (const text of accessibility.unused()) { red++; console.log(`✗ ${browserName} · Bedienungshilfen: ${text}`); }
  }
} catch (e) { red++; console.log(`✗ bean: ${e.message}`); }
await browser.close();
process.exit(red ? 1 : 0);
