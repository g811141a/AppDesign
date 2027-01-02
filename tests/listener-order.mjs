// AppDesign · tests/listener-order.mjs – Reihenfolge der Hörer für resize, scroll und visualViewport, alt gegen neu (Umsetzungsplan Schritt 2.2, Teil C, APD-149)
//   node tests/listener-order.mjs [--browser webkit] [--list] [--countercheck]
// alt = Fassung aus v6/order.json, neu = v6/ zusammengesetzt. Schreibt jede Anmeldung mit und jeden Lauf: beim Laden, beim Rollen, beim Drehen (mit Fenster, mit Meldung, mit Rand oben 0) und
// beim Öffnen und Schließen der Tastatur. Je Hörer dazu, was er stellt (setProperty, top, scrollTo). --list zeigt die Reihenfolge. --countercheck meldet den ersten Hörer zuletzt an: 0, wenn das rot wird, sonst 1.
// Merkt auch, wenn ein umgebautes Stück in v6/order.json an die falsche Stelle rutscht, das sieht tools/assemble.mjs --check nicht. Läuft rund 1,5 min, nach jedem Umbau, der Hörer anmeldet oder Stücke verschiebt.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { assemble, readParts } from '../tools/assemble.mjs';
import { safariModell } from './safari.mjs';

const root = fileURLToPath(new URL('../', import.meta.url)), argv = process.argv.slice(2), browserName = argv.includes('--browser') ? argv[argv.indexOf('--browser') + 1] : 'chromium';
const { source, outputs } = readParts(join(root, 'v6')), FILES = ['ui.js', 'design.css', 'serviceworker.js'], old = Object.fromEntries(FILES.map(f => [f, readFileSync(join(root, source, f), 'utf8')])), now = Object.fromEntries(FILES.map(f => [f, assemble(outputs[f])]));
const FIRST = "addEventListener('resize', () => { if (randOben()) placeDialogs(); drehRestWeg(); });";
if (argv.includes('--countercheck')) { if (now['ui.js'].split(FIRST).length !== 2) throw new Error('erster Hörer nicht gefunden'); now['ui.js'] = now['ui.js'].replace(FIRST, `addEventListener('load', () => ${FIRST.slice(0, -1)});`); }
const playwright = createRequire(process.env.PLAYWRIGHT_FROM ?? join(root, '../ReiseLogBuch/tests/'))('playwright');

function spy() {
  const log = window.__order = { added: [], runs: [] }, add = EventTarget.prototype.addEventListener, remove = EventTarget.prototype.removeEventListener, map = new WeakMap(); let current = null;
  const target = t => t === window ? 'window' : t === document ? 'document' : t === window.visualViewport ? 'visualViewport' : null;
  // Namen, die im Umbau andere wurden, zählen gleich
  const label = fn => (fn.name && fn.name !== 'handler' ? fn.name : String(fn).replace(/\s+/g, ' ').replace(/scrollview\.element|bean\.element|viewport\.element/g, 'ELEMENT').replace(/keepTurning\(\)|viewport\.turning/g, 'TURNING').replace(/navZug|navDrag/g, 'DRAG').replace(/z\?\.(aktiv|active)\b/g, 'z?.ACTIVE').replace(/measurement\?\.an|eventLog\.active/g, 'LOG')).slice(0, 110);
  EventTarget.prototype.addEventListener = function (type, fn, o) {
    const where = target(this ?? window); if (!where || !['resize', 'scroll'].includes(type) || typeof fn !== 'function') return add.call(this ?? window, type, fn, o);
    const capture = !!(typeof o === 'object' ? o?.capture : o), name = `${where} ${type}${capture ? ' (Einfangphase)' : ''}: ${label(fn)}`; log.added.push(name);
    const wrapped = function (e) { let d = log.runs.at(-1); if (!d || d.event !== e) { d = { event: e, kind: `${where} ${type}`, ran: [] }; log.runs.push(d); } const before = current; current = { name: label(fn), did: [] }; d.ran.push(current); try { return fn.call(this, e); } finally { current = before; } };
    map.set(fn, { ...map.get(fn), [`${where} ${type} ${capture}`]: wrapped }); return add.call(this ?? window, type, wrapped, o);
  };
  EventTarget.prototype.removeEventListener = function (type, fn, o) { const w = typeof fn === 'function' && map.get(fn)?.[`${target(this ?? window)} ${type} ${!!(typeof o === 'object' ? o?.capture : o)}`]; return remove.call(this ?? window, type, w || fn, o); };
  const note = text => current?.did.push(text), set = CSSStyleDeclaration.prototype.setProperty; CSSStyleDeclaration.prototype.setProperty = function (n, v, p) { if (/^--(safe|vv|dlg|msg|unten|fuss)/.test(n)) note(`${n} ${v}`); return set.call(this, n, v, p); };
  const scroll = window.scrollTo; window.scrollTo = (...a) => { note(`scrollTo ${JSON.stringify(a)}`); return scroll.apply(window, a); };
  const names = new Map(); for (const list of ['classList']) { const d = Object.getOwnPropertyDescriptor(Element.prototype, list); Object.defineProperty(Element.prototype, list, { configurable: true, get() { const l = d.get.call(this); names.set(l, this); return l; }, set: d.set }); }
  for (const m of ['remove', 'toggle', 'add']) { const real = DOMTokenList.prototype[m]; DOMTokenList.prototype[m] = function (...a) { if (['gleitet', 'phone', 'line'].includes(a[0])) note(`${m} ${a.join()}`); return real.apply(this, a); }; }
  window.__take = () => { const r = log.runs.splice(0).map(d => ({ kind: d.kind, ran: d.ran.map(x => `${x.name}${x.did.length ? ` → ${x.did.join(' · ')}` : ''}`) })); return r; };
}
const LIST = [];
async function scene(browser, files, device, bean) {
  const page = await browser.newPage({ viewport: device.size, screen: device.size, hasTouch: true, deviceScaleFactor: 1, locale: 'de-DE', timezoneId: 'Europe/Berlin' }), base = pathToFileURL(root).href; page.on('pageerror', e => console.log(`✗ Fehler der Seite: ${e.message}`));
  await page.addInitScript(spy); if (device.standalone) await page.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: true }));
  await page.route(/\/v5\/[^/]+$/, r => { const f = new URL(r.request().url()).pathname.split('/').pop(); return files[f] ? r.fulfill({ body: files[f], contentType: f.endsWith('.css') ? 'text/css; charset=utf-8' : 'text/javascript; charset=utf-8' }) : r.continue(); });
  await page.goto(new URL('catalog/index.html', base).href); await page.waitForFunction(() => window.__katalog); await page.click(`#side [data-bean="${bean}"]`); await page.waitForFunction(b => location.hash === `#${b}`, bean); await page.waitForTimeout(700);
  return page;
}
const take = page => page.evaluate(() => window.__take());
// Beim Drehen zählt das erste resize ganz, mit allem, was gestellt wird. Danach je Art von Ereignis, welche Hörer in welcher Reihenfolge laufen (wie oft ein Ereignis kommt, hängt an der Zeit)
const sequences = runs => [...new Set(runs.map(d => `${d.kind}: ${d.ran.map(x => x.split(' → ')[0]).join(' ‖ ')}`))].sort();
const first = (runs, kind) => runs.find(d => d.kind === kind && d.ran.length > 3)?.ran ?? [];
async function record(browser, files) {
  const out = {}, phone = { width: 402, height: 812 }, wide = { width: 812, height: 402 }, pad = { width: 1194, height: 802 }, tall = { width: 802, height: 1194 };
  for (const [name, size, other] of [['iPhone', phone, wide], ['iPad', pad, tall]]) for (const what of ['Seite', 'Fenster', 'Meldung']) {
    const page = await scene(browser, files, { size }, 'field'); if (what === 'Seite') out[`${name}: Anmeldungen beim Laden`] = await page.evaluate(() => window.__order.added);
    if (what === 'Seite') { await take(page); await page.evaluate(() => { document.querySelector('#app > .rolle').scrollTop = 100; }); await page.waitForTimeout(900); const r = await take(page); out[`${name}, Seite gerollt: erstes scroll`] = first(r, 'window scroll'); out[`${name}, Seite gerollt: Reihenfolgen`] = sequences(r); }
    if (what === 'Fenster') await page.getByRole('button', { name: 'Im Fenster öffnen', exact: true }).click(); if (what === 'Meldung') await page.evaluate(() => { AD.presentation.present('alert', { title: 'Hinweis', message: 'Text' }); }); await page.waitForTimeout(900);
    if (what === 'Fenster') await page.evaluate(() => document.querySelector('#dlg').classList.add('gleitet'));
    for (const [to, s] of [['gedreht', other], ['zurück', size]]) { await take(page); await page.setViewportSize(s); await page.waitForTimeout(900); const r = await take(page); out[`${name}, ${what}, ${to}: erstes resize`] = first(r, 'window resize'); out[`${name}, ${what}, ${to}: Reihenfolgen`] = sequences(r); }
    await page.close();
  }
  { // vom Home-Bildschirm: Fenster niedriger als der Bildschirm (--safe-top 0), Safari hat die Seite verschoben stehen lassen
    const page = await scene(browser, files, { size: wide, standalone: true }, 'field'); await page.evaluate(() => { const y = Object.getOwnPropertyDescriptor(window, 'scrollY') ?? Object.getOwnPropertyDescriptor(Window.prototype, 'scrollY'); Object.defineProperty(window, 'scrollY', { configurable: true, get: () => 62 }); window.__y = y; Object.defineProperty(screen, 'height', { configurable: true, get: () => 874 }); });
    await page.getByRole('button', { name: 'Im Fenster öffnen', exact: true }).click(); await page.waitForTimeout(900); await page.evaluate(() => document.activeElement?.blur()); await take(page); await page.setViewportSize(phone); await page.waitForTimeout(900); out['Home-Bildschirm, quer → hoch: erstes resize'] = first(await take(page), 'window resize'); await page.close(); }
  for (const [name, size] of [['iPhone hoch', phone], ['iPad quer', pad]]) for (const where of ['Seite', 'Fenster']) {
    const page = await scene(browser, files, { size }, 'field'); await safariModell(page, name, { auto: true }); if (where === 'Fenster') { await page.getByRole('button', { name: 'Im Fenster öffnen', exact: true }).click(); await page.waitForTimeout(900); }
    const field = where === 'Fenster' ? '#bkFiNote' : '#bkFiText'; await page.locator(field).evaluate(f => f.scrollIntoView({ block: 'end' })); await page.waitForTimeout(400); await take(page);
    await page.locator(field).tap(); await page.waitForTimeout(1200); const up = await take(page); out[`${name}, ${where}: Tastatur auf`] = sequences(up); out[`${name}, ${where}: Tastatur auf, gestellt`] = first(up.map(d => ({ ...d, ran: d.ran })), 'visualViewport resize');
    await page.evaluate(() => document.activeElement.blur()); await page.waitForTimeout(1200); const down = await take(page); out[`${name}, ${where}: Tastatur zu`] = sequences(down); out[`${name}, ${where}: Tastatur zu, gestellt`] = first(down, 'visualViewport resize'); await page.close();
  }
  return out;
}
const browser = await playwright[browserName].launch(); let red = 0;
const a = await record(browser, old), b = await record(browser, now); await browser.close();
for (const k of Object.keys(a)) {
  const same = a[k].length > 0 && JSON.stringify(a[k]) === JSON.stringify(b[k]);   // nichts aufgezeichnet ist kein Beweis
  if (!same) red++; console.log(`${same ? '✓' : '✗'} ${browserName} · ${k} (${a[k].length})${a[k].length ? '' : ' – nichts aufgezeichnet'}`);
  if (!same) for (let i = 0; i < Math.max(a[k].length, b[k].length); i++) if (a[k][i] !== b[k][i]) { console.log(`    alt ${i + 1}: ${a[k][i]}\n    neu ${i + 1}: ${b[k][i]}`); break; }
  if (argv.includes('--list')) console.log(a[k].map((x, i) => `    ${i + 1}. ${x}`).join('\n'));
}
console.log(red ? `✗ ${red} von ${Object.keys(a).length} Reihenfolgen anders` : `✓ alle ${Object.keys(a).length} Reihenfolgen gleich`); process.exit(argv.includes('--countercheck') ? (red ? 0 : 1) : red ? 1 : 0);
