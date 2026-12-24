// Tippen mit echter Dauer (seit 5.24.0, Sitzung AppDesign 0070): ein Finger liegt am Gerät rund 60 bis 200 ms auf, tap() von Playwright 0 ms. Die AD-Bean highlight hebt eine
// Schaltfläche in einem Rollbereich erst nach 80 ms – was dabei schiefgeht (P-148/9: ⓧ rutscht unter dem Finger weg, P-154/5: bleibt groß stehen), zeigte tap() nie.
//   fingerTipp(p, ziel, { ms, ende, nachgebildet, timeout }) – ziel: Selektor, Locator oder { x, y }. Wartet wie tap() von Playwright, bis das Ziel zu sehen ist, ruht und nichts
//     darüber liegt, setzt den Finger auf seine Mitte, hält ms (TIPP_MS = 130) und lässt los. Chromium: echte Berührung (CDP). WebKit kennt in Playwright kein längeres Tippen:
//     dort nachgebildete Ereignisse in Safaris Folge pointerdown, touchstart … pointerup, touchend, dann (KLICK_NACH ms später, sofern beide touch-Ereignisse nicht verhindert
//     sind) mousedown, Fokus, mouseup, click. nachgebildet: true auch in Chromium – nötig ab TIPP_LANG_AB ms, denn Chromium macht daraus ein langes Drücken ohne Klick, Safari nicht.
//     ende: false – Safari meldet das Loslassen nicht (Messung P-154/5, Modell wie checkMissingEnd in ablauf.mjs): pointerup kommt nie, touchend und Klick erst kurz vor dem nächsten
//     nachgebildeten Tippen, das als zweiter Finger zählt (isPrimary false); endeNach(p) holt sie ohne neues Tippen nach.
//     Zurück: was beim Halten zu sehen war (gemessen nach höchstens MESS_MS = 250 ms, denn ⓧ und Pfeil wirken nach 300 ms schon ohne Loslassen) – { gehoben: Klasse .highlighted am Ziel, unter: das Ziel liegt noch unter dem Finger, weg: px, die es seit dem Aufsetzen gewandert ist }.
//   tippdauer(browser) – pruefe.mjs ruft es für jeden Browser auf: in Chromium ist jedes click() und tap() auf einer Seite mit Touchscreen ein Finger, der TIPP_MS aufliegt; WebKit klickt
//     weiter mit der Maus (so laufen beide Wege). PRUEF_TIPPDAUER=<ms> stellt die Dauer für jeden Browser ein, 0 schaltet es ab. Eine Maus in Chromium: p.mouse.click(x, y). So fand
//     Sitzung 0070 zwei Fehler, die mit der Maus nicht zu sehen waren (ⓧ ab AX1, ⌘. gleich nach dem Fokus).
import { KLICK_NACH } from './safari.mjs';

export const TIPP_MS = 130, TIPP_LANG_AB = 450, MESS_MS = 250;
const WEG = 'nicht mehr in der Seite';
const wait = ms => new Promise(r => setTimeout(r, ms));
const sitzungen = new WeakMap();
const echtMoeglich = p => p.context().browser()?.browserType().name() === 'chromium';
const cdpVon = async p => { if (!sitzungen.has(p)) sitzungen.set(p, await p.context().newCDPSession(p)); return sitzungen.get(p); };

// Mitte des sichtbaren Teils (clientWidth/clientHeight, denn das Safari-Modell meldet mit offener Tastatur ein kleineres innerHeight); el bleibt in der Seite gemerkt, um es beim Halten zu messen
const punkt = el => { const r = [...el.getClientRects()].find(r => r.width && r.height) || el.getBoundingClientRect(); window.__tippZiel = el;
  const l = Math.max(0, r.left), o = Math.max(0, r.top), re = Math.min(document.documentElement.clientWidth, r.right), u = Math.min(document.documentElement.clientHeight, r.bottom); return { x: (l + re) / 2, y: (o + u) / 2 }; };
// Warten wie tap() von Playwright: zu sehen, nicht gesperrt, zwei Bilder an derselben Stelle, nichts liegt darüber. Nicht mit tap({ trial: true }): das schickt der Seite trotzdem
// pointerdown bis touchend, und die Hörer von ui.js am window sehen sie (gemessen in Chromium, Sitzung 0070).
const bereit = async (el, timeout) => {
  const bis = performance.now() + timeout, bild = () => new Promise(r => requestAnimationFrame(r)); let grund = '';
  for (let i = 0; ; i++) {
    const a = el.getBoundingClientRect(); await bild(); await bild(); const r = el.getBoundingClientRect();
    const k = [...el.getClientRects()].find(r => r.width && r.height), an = !k ? null : document.elementFromPoint((Math.max(0, k.left) + Math.min(document.documentElement.clientWidth, k.right)) / 2, (Math.max(0, k.top) + Math.min(document.documentElement.clientHeight, k.bottom)) / 2);
    const label = an?.closest?.('label')?.control;
    if (!el.isConnected) return 'nicht mehr in der Seite';   // WEG
    if (!k || getComputedStyle(el).visibility !== 'visible') grund = 'nicht zu sehen';
    else if (el.disabled) grund = 'gesperrt';
    else if (Math.abs(a.left - r.left) + Math.abs(a.top - r.top) + Math.abs(a.width - r.width) > 0.5) grund = 'bewegt sich';
    else if (!an) grund = 'außerhalb des Bilds';
    else if (!(el.contains(an) || label === el || (el.closest('button, a, label') && el.closest('button, a, label') === an.closest('button, a, label')))) grund = `verdeckt von ${an.tagName.toLowerCase()}${an.id ? '#' + an.id : ''}${typeof an.className === 'string' && an.className ? '.' + an.className.trim().split(/\s+/).join('.') : ''}`;
    else return '';
    if (performance.now() > bis) return grund;
    if (i % 5 === 4 && /außerhalb|verdeckt/.test(grund)) el.scrollIntoView({ block: ['center', 'end', 'start'][(i / 5 | 0) % 3] });
    await new Promise(r => setTimeout(r, 30));
  } };
const gehalten = ({ x, y, vor }) => { const el = window.__tippZiel; if (!el?.isConnected) return { gehoben: false, unter: false, weg: null };
  const r = el.getBoundingClientRect(), an = document.elementFromPoint(x, y);
  return { gehoben: el.classList.contains('highlighted'), unter: !!an && (el.contains(an) || an.contains(el)), weg: vor ? Math.round(Math.hypot(r.left + r.width / 2 - vor.x, r.top + r.height / 2 - vor.y)) : 0 }; };
const mitteZiel = () => { const r = window.__tippZiel?.getBoundingClientRect(); return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; };

// in der Seite: Ereignisse eines Fingers in Safaris Folge
async function fingerNachbilden({ x, y, ms, ende, KLICK_NACH, MESS_MS }) {
  const w = ms => new Promise(r => setTimeout(r, ms)), F = window.__tippen ||= { id: 700, offen: null };
  const touch = (typ, t, x, y, n) => { const e = new Event(typ, { bubbles: true, cancelable: true, composed: true }), l = { identifier: 1, target: t, clientX: x, clientY: y, pageX: x, pageY: y };
    Object.defineProperty(e, 'touches', { value: Array(n).fill(l) }); Object.defineProperty(e, 'changedTouches', { value: [l] }); return t.dispatchEvent(e); };
  F.klick ||= (t, x, y) => {   // Fokus und Klick wie nach einem Tippen in Safari
    const ziel = t.isConnected ? t : document.elementFromPoint(x, y); if (!ziel || !(window.__safariKlick?.antippbar(ziel) ?? true)) return;
    const o = { bubbles: true, cancelable: true, composed: true, clientX: x, clientY: y, detail: 1 };
    if (ziel.dispatchEvent(new MouseEvent('mousedown', o))) { const f = ziel.closest('input, textarea, select, button, a[href], [tabindex]'); if (f) { if (f !== document.activeElement) f.focus({ preventScroll: true }); } else document.activeElement?.blur?.(); }
    ziel.dispatchEvent(new MouseEvent('mouseup', o)); ziel.dispatchEvent(new MouseEvent('click', o)); };
  F.nachholen ||= async () => { const o = F.offen; F.offen = null; if (!o) return; if (touch('touchend', o.t, o.x, o.y, 0) && o.frei) F.klick(o.t, o.x, o.y); await w(5); };
  const zweiter = !!F.offen; await F.nachholen();
  const t = document.elementFromPoint(x, y) || document.body, id = ++F.id;
  const zeiger = typ => t.dispatchEvent(new PointerEvent(typ, { bubbles: true, cancelable: true, composed: true, pointerId: id, pointerType: 'touch', isPrimary: !zweiter, clientX: x, clientY: y, buttons: typ === 'pointerup' ? 0 : 1 }));
  zeiger('pointerdown'); const frei = touch('touchstart', t, x, y, zweiter ? 2 : 1);
  const messen = Math.min(ms, MESS_MS); await w(messen);
  const stand = window.__tippStand?.(); if (ms > messen) await w(ms - messen);
  if (!ende) { F.offen = { t, x, y, frei }; return stand; }
  zeiger('pointerup'); if (touch('touchend', t, x, y, 0) && frei) { await w(KLICK_NACH); F.klick(t, x, y); }
  return stand;
}
export const endeNach = p => p.evaluate(() => window.__tippen?.nachholen?.());

export async function fingerTipp(p, ziel, { ms = TIPP_MS, ende = true, nachgebildet = false, timeout = 4000 } = {}) {
  let z = ziel;
  if (typeof ziel === 'string' || ziel?.tap) {
    const l = typeof ziel === 'string' ? p.locator(ziel).first() : ziel;
    // wird die Stelle währenddessen neu aufgebaut, zählt wie bei tap() die neue
    for (const bis = performance.now() + timeout; ; await wait(50)) {
      const rest = Math.max(1, bis - performance.now()); let grund;
      try { await l.scrollIntoViewIfNeeded({ timeout: rest }); grund = await l.evaluate(bereit, rest, { timeout: rest + 1000 }); if (!grund) { z = await l.evaluate(punkt); break; } }
      catch (e) { if (performance.now() > bis || !/not attached|detached/.test(e.message)) throw e; continue; }
      if (performance.now() > bis || grund !== WEG) throw new Error(`fingerTipp: ${typeof ziel === 'string' ? ziel : l} ${grund}`);
    }
  } else await p.evaluate(({ x, y }) => { window.__tippZiel = document.elementFromPoint(x, y); }, z);
  const vor = await p.evaluate(mitteZiel), arg = { x: z.x, y: z.y, vor };
  if (ende && !nachgebildet && echtMoeglich(p)) {
    if (ms >= TIPP_LANG_AB) throw new Error(`fingerTipp: ${ms} ms – Chromium macht daraus ein langes Drücken, nachgebildet: true angeben`);
    const cdp = await cdpVon(p), send = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
    const t0 = performance.now(); await send('touchStart', [{ x: z.x, y: z.y }]);
    try { await wait(Math.max(0, Math.min(ms - 15, MESS_MS) - (performance.now() - t0))); const s = await p.evaluate(gehalten, arg).catch(() => null); await wait(Math.max(0, ms - (performance.now() - t0))); return s; }
    finally { await send('touchEnd', []); }
  }
  await p.evaluate(`window.__tippStand = () => (${gehalten})(${JSON.stringify(arg)})`);
  return p.evaluate(fingerNachbilden, { x: z.x, y: z.y, ms, ende, KLICK_NACH, MESS_MS });
}

export async function tippdauer(b) {
  const ms = process.env.PRUEF_TIPPDAUER ? Number(process.env.PRUEF_TIPPDAUER) : b.browserType().name() === 'chromium' ? TIPP_MS : 0; if (!ms) return b;
  const p = await b.newPage(), Frame = Object.getPrototypeOf(p.mainFrame()), Touch = Object.getPrototypeOf(p.touchscreen); await p.close();
  if (Frame.__tippdauer) return b;
  Frame.__tippdauer = true;
  for (const name of ['click', 'tap']) { const orig = Frame[name];
    Frame[name] = async function (sel, o = {}) {
      const q = this.page(), finger = await q.evaluate(() => navigator.maxTouchPoints > 0 || 'ontouchstart' in window).catch(() => false);
      if (!finger || o.trial || o.force || o.position || o.button || o.modifiers || o.clickCount || o.delay || this !== q.mainFrame()) return orig.call(this, sel, o);
      const l = this.locator(sel); if (o.strict && await l.count() > 1) throw new Error(`strict mode violation: ${sel}`);
      await fingerTipp(q, l.first(), { ms, timeout: o.timeout ?? 30000 });
    }; }
  Touch.tap = async function (x, y) { await fingerTipp(this._page, { x, y }, { ms }); };
  return b;
}
