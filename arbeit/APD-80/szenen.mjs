// APD-80: Szenen für Bilder und Messung – erfundene Reise, App nur gelesen (ReiseLogBuch/index.html mit fester Fassung)
import { createRequire } from 'node:module';
import { css } from './varianten.mjs';
// WebKit: PRUEF_PW=<Ordner mit node_modules/playwright 1.56.1>/ (passt zu webkit-2215)
export const pw = createRequire(process.env.PRUEF_PW || import.meta.url)('playwright');
export const APP = new URL('../../../ReiseLogBuch/index.html', import.meta.url).href;
const tag = (n, o) => ['2026-05-' + String(n).padStart(2, '0'), o];
export const reise = { id: 'a', title: 'Rundreise Portugal', participants: 'Anna, Ben', start: '2026-05-04', end: '2026-05-12', transport: ['flug', 'pkw', 'zug'], moodColumn: true, kmColumn: true, foodColumn: true,
  quarterColumn: true, quarterList: true, priceOn: true, fazit: '😊 Eine runde Reise\nGern wieder', kosten: 1480, days: Object.fromEntries([
    tag(4, { weather: '☀️', program: 'Ankunft in Lissabon\nSpaziergang durch die Altstadt', comment: '😊 Schöner Beginn', km: 6.5, food: '🍽️ Gasthaus am Hafen – gut', quarter: 'Hotel Muster', place: 'Lissabon, Portugal', price: 98 }),
    tag(5, { weather: '🌤', program: 'Museum und Aussichtspunkt\nFahrt mit der Straßenbahn', comment: '😊 Abwechslungsreich', km: 9, food: '🍽️ Kleine Küche – sehr gut', sameQuarter: true }),
    tag(6, { weather: '🌦', program: 'Zugfahrt nach Porto\nBrücke und Uferweg', comment: '😐 Am Nachmittag Regen', km: 4.5, quarter: 'Pension Beispiel', place: 'Porto, Portugal', price: 74 })]) };
export const weitere = [['b', 'Wandern in den Dolomiten', '2026-07-11', '2026-07-18'], ['c', 'Nordseeküste', '2025-08-02', '2025-08-09'], ['d', 'Städtereise Prag', '2025-04-10', '2025-04-13'], ['e', 'Winter in Lappland', '2025-01-18', '2025-01-25'],
  ['f', 'Radtour am Donauufer', '2024-06-14', '2024-06-20']].map(([id, title, start, end]) => ({ id, title, participants: 'Anna, Ben', start, end, transport: ['pkw'], days: {} }));
export const GERAETE = { 'iPhone hoch': { viewport: { width: 402, height: 812 }, isMobile: true, deviceScaleFactor: 3 }, 'iPad quer': { viewport: { width: 1194, height: 802 }, deviceScaleFactor: 2 } };
// nur für weitere.mjs
export const WEITERE_GERAETE = { 'iPhone quer': { viewport: { width: 874, height: 402 }, isMobile: true, deviceScaleFactor: 2 }, 'iPad hoch': { viewport: { width: 834, height: 1162 }, deviceScaleFactor: 1 } };
export const SZENEN = ['Liste', 'Reiselogbuch', 'Fenster des Tages', 'Menü'];
export async function seite(b, geraet, { variante = 'heute', dark = true, more = false, scale } = {}) {
  const p = await b.newPage({ hasTouch: true, ...(GERAETE[geraet] || WEITERE_GERAETE[geraet]), ...(scale ? { deviceScaleFactor: scale } : {}), colorScheme: dark ? 'dark' : 'light', ...(more ? { contrast: 'more' } : {}) });
  p.fehler = []; p.on('pageerror', e => p.fehler.push(e.message));
  await p.clock.setFixedTime(new Date('2026-05-05T18:30:00'));
  await p.goto(APP);
  await p.evaluate(x => localStorage.setItem('reiselogbuch.v1', JSON.stringify({ settings: { lastBackup: Date.now() }, trips: x })), [reise, ...weitere]);
  await p.reload(); await p.waitForTimeout(500);
  await variantenSetzen(p, variante);
  return p;
}
export const variantenSetzen = (p, id) => p.evaluate(c => { let s = document.getElementById('apd80'); if (!s) { s = document.createElement('style'); s.id = 'apd80'; document.head.append(s); } s.textContent = c; }, css(id));
export const ruhe = async p => { await p.waitForTimeout(700); await p.waitForFunction(() => !document.getAnimations().some(a => a.playState === 'running'), null, { timeout: 5000 }).catch(() => {}); };
export async function szene(p, name, geraet) {
  const iphone = geraet.startsWith('iPhone');
  if (name === 'Liste') { if (!iphone) await p.evaluate(() => showTrip('b')); await ruhe(p); return; }
  await p.evaluate(() => showTrip('a')); await ruhe(p);
  if (name === 'Fenster des Tages') { await p.evaluate(() => openDayDialog(getTrip('a'), '2026-05-05')); await ruhe(p); }
  if (name === 'Menü') { await p.click('#mainMore'); await ruhe(p); }
}
