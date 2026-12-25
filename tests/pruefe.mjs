// AppDesign 4.14.1 · Prüf-Baustein (APD-5, seit 4.13.0): jedes Prüfskript einer App meldet Fehler statt nur Werte
// auszugeben und endet bei einem Fehler mit Rückgabewert 1. Dazu Browserwahl (Chromium oder WebKit), die gemeinsamen
// Ansichten und die Grundregeln nach jedem Schritt. Einbinden im Prüfskript der App:
//   import * as pw from 'playwright';
//   import { pruefung } from '../../AppDesign/tests/pruefe.mjs';
//   import { createCheck } from '../../AppDesign/tests/hig.mjs';
//   const t = pruefung('ablauf-fenster', pw, { hig: createCheck() });   // hig: Grundregeln nach jedem Schritt (optional)
//   const b = await t.browser();  const p = await t.seite(b, 'iPad quer', { theme: 'dark' });
//   t.ist('Titel', await p.textContent('.ad-navigationbar-title'), 'Australien');     // Sollwert: Wert, RegExp oder Prüffunktion
//   await t.schritt(p, 'Fenster öffnen', () => p.click('#mainMore'));  // danach die Grundregeln (hig.measure ohne Drehen)
//   t.liste(await checkSync(p));                                        // Meldungen der allgemeinen Prüfungen übernehmen
//   await t.ende(b);
// Browser: Umgebungsvariable PRUEF_BROWSER (chromium | webkit, Standard chromium) – setzt das Lauf-Werkzeug (lauf.mjs).
// Gegenprobe: PRUEF_GEGENPROBE=1 macht den ersten Vergleich absichtlich falsch, PRUEF_GEGENPROBE=grundregeln legt beim
// ersten Schritt zu breiten Inhalt in die Seite (lauf.mjs --gegenprobe bzw. --gegenprobe grundregeln für alle Tests).
// Jede Fehlermeldung: ‚✗ <Regel> <Browser> · <Ansicht> · <Schritt>: <was> – ist …, soll …‘ (Testfall-Liste APD-5, APD-5/A-4).
// Seit 4.35.0 (APD-43 P1, M7, P2): PRUEF_BEDIENUNG=beide öffnet jede Seite mit ‚Kontrast erhöhen‘ und ‚Bewegung reduzieren‘ (Ort mit
// Zusatz ‚· Kontrast · ruhig‘); bei ‚Bewegung reduzieren‘ läuft der Bewegungswächter mit und meldet nach jedem Schritt (R-1.9).
// PRUEF_GEGENPROBE=bedienung:<fall> schleust einen benannten Fehler der Bedienungshilfen ein (GEGENPROBEN_BEDIENUNG, lauf.mjs).
// Seit 4.37.0 (APD-43 Teil 2, P1, P3): PRUEF_TEXT=<px> öffnet jede Seite mit dieser Textgröße (Grundgröße vor dem Laden gesetzt, wie die
// Einstellung ‚Textgröße‘ des Geräts; Ort mit Zusatz ‚· Text 53‘); PRUEF_GEGENPROBE=text:<fall> schleust einen Fehler der Textgröße ein.
import { writeFileSync, mkdirSync } from 'node:fs';
import { safariKlick } from './safari.mjs';
import { tippdauer } from './tippen.mjs';

// Gemeinsame Ansichten (APD-5/C-2): iPad quer und hoch, iPhone hoch und quer – je hell oder dunkel über die Option theme.
export const ANSICHTEN = {
  'iPad quer': { viewport: { width: 1194, height: 802 } },
  'iPad hoch': { viewport: { width: 834, height: 1162 } },
  'iPhone hoch': { viewport: { width: 402, height: 812 }, isMobile: true },
  'iPhone quer': { viewport: { width: 874, height: 402 }, isMobile: true },
};

// Vergleich: RegExp prüft den Text, eine Funktion entscheidet selbst, Listen und Objekte Stück für Stück, sonst gleich.
const passt = (ist, soll) => soll instanceof RegExp ? soll.test(String(ist)) : typeof soll === 'function' ? !!soll(ist)
  : Array.isArray(soll) ? Array.isArray(ist) && ist.length === soll.length && soll.every((x, i) => passt(ist[i], x))
  : soll && typeof soll === 'object' ? !!ist && typeof ist === 'object' && Object.keys(soll).length === Object.keys(ist).length && Object.keys(soll).every(k => passt(ist[k], soll[k]))
  : JSON.stringify(ist) === JSON.stringify(soll);
const zeige = v => typeof v === 'string' ? `‚${v}‘` : JSON.stringify(v, (k, x) => x instanceof RegExp ? String(x) : x);

// Rollbereich (seit 4.27.0, APD-28): Die Seite rollt nie, nur der Inhalt (#app > .rolle). Alle Prüfungen rollen und messen
// darüber, damit keine aus Versehen das Fenster misst; ohne Rollbereich (App noch nicht umgebaut) gilt das Fenster.
// In der Seite: const r = eval(ROLL) → r.y, r.h (sichtbare Höhe), r.max, r.rest, r.to(y), r.by(d), r.el (null = Fenster).
export const ROLL = `(() => { const e = document.querySelector('#app > .rolle');
  const r = { el: e, get y() { return e ? e.scrollTop : scrollY; }, get h() { return e ? e.clientHeight : innerHeight; },
    get max() { return Math.max(0, (e ? e.scrollHeight : document.documentElement.scrollHeight) - r.h); }, get rest() { return r.max - r.y; },
    to(y) { (e || window).scrollTo({ top: Math.max(0, Math.round(y)), behavior: 'instant' }); }, by(d) { r.to(r.y + d); } };
  return r; })()`;
// R-4.5 (seit 4.32.2, APD-73): wie weit Fokus-Umrandung und Schatten eines Felds über seine Oberkante reichen (berechneter Stil, px) –
// so viel Abstand braucht es zum oberen Rand seines Bereichs. In der Seite: eval(RING)(feld)
export const RING = `(f => { const c = getComputedStyle(f);
  let n = c.outlineStyle !== 'none' ? (parseFloat(c.outlineWidth) || 0) + (parseFloat(c.outlineOffset) || 0) : 0;
  for (const s of c.boxShadow === 'none' ? [] : c.boxShadow.replace(/\\([^)]*\\)/g, '').split(',')) {
    if (/inset/.test(s)) continue;
    const [, y = 0, b = 0, sp = 0] = (s.match(/-?[\\d.]+px/g) || []).map(parseFloat);
    n = Math.max(n, b + sp - y);
  }
  return Math.ceil(n); })`;
// rolle(p, y): y in px, 'ende', 'N%' (Anteil des Rollwegs), { um: d } (relativ) oder { vorEnde: d } (d px vor dem Ende).
export async function rolle(p, y) {
  await p.evaluate(([R, y]) => { const r = eval(R);
    r.to(typeof y === 'number' ? y : y === 'ende' ? r.max : typeof y === 'string' && y.endsWith('%') ? r.max * parseFloat(y) / 100
      : 'um' in y ? r.y + y.um : r.max - y.vorEnde); }, [ROLL, y]);
}
// rollstand(p): { y, max, rest, h } des Rollbereichs, dazu fenster = scrollY (muss 0 bleiben).
// rollRuht(p) (seit 4.32.0): wartet, bis ein weiches Rollen (‚Nach oben / Ans Ende‘) zu Ende ist – Rollstand fünfmal hintereinander
// (je 100 ms) gleich, höchstens 4 s; unter Last steht das Rollen in Chrome zeitweise bis zu 300 ms still. Chrome 153 rollt lange Wege in gut 1,2 s statt unter 0,9 s; feste Wartezeiten maßen mitten im Rollen.
export async function rollRuht(p, { max = 4000 } = {}) {
  const y = () => p.evaluate(R => Math.round(eval(R).y), ROLL).catch(() => null);
  let alt = await y(), gleich = 0;
  for (let t = 0; t < max && gleich < 5; t += 100) { await p.waitForTimeout(100); const n = await y(); gleich = n === alt ? gleich + 1 : 0; alt = n; }
}
export const rollstand = p => p.evaluate(R => { const r = eval(R), m = Math.round;
  return { y: m(r.y), max: m(r.max), rest: m(r.rest), h: m(r.h), fenster: m(scrollY), bereich: !!r.el }; }, ROLL);

// Wartet, bis die Seite nach einer Handlung zur Ruhe gekommen ist (zwei Bildwechsel, keine laufende Animation, Lage stabil) –
// sonst messen die Grundregeln Zwischenzustände (WebKit setzt manches einige Millisekunden später als Chromium).
// Seit 4.30.0 (APD-61, R-7.5): wartet, bis ein Seitenwechsel bzw. die Bewegung der Seitenleiste fertig ist (höchstens 3 s) – der
// Zustand der App ändert sich erst am Ende der Bewegung (Zurück, Wischen).
// seit 4.32.0 (R-4.6): auch bis das Blatt auf dem iPhone ruht
export const navFertig = p => p.waitForFunction(() => !/(^|\s)(nav-|sheet-gliding|sheet-dragging)/.test(document.documentElement.className), null, { timeout: 3000 }).catch(() => {});
// warteBis(p, bedingung, { was, max, arg }) (seit 4.49.0, APD-85 Teil 3, APD-85/Z-1, Z-2): wartet, bis `bedingung` (Funktion oder
// Ausdruck, läuft in der Seite, bekommt `arg`) wahr ist – in jedem Bild geprüft, höchstens `max` ms. Ersetzt feste Pausen
// (waitForTimeout), die unter Last zu kurz sind (Wackler). Rückgabe: null, wenn erreicht, sonst die Meldung mit `was` – nie ein
// Hängen: die Seite bricht ihre Schleife nach `max` selbst ab, Node wartet höchstens 1 s länger (Uhr der Seite nachgebildet).
export async function warteBis(p, bedingung, { was = 'Bedingung', max = 3000, arg } = {}) {
  const src = typeof bedingung === 'function' ? bedingung.toString() : `() => (${bedingung})`;
  let uhr;
  const ok = await Promise.race([
    p.evaluate(([src, arg, max]) => new Promise(r => {
      const bed = (0, eval)(`(${src})`), bis = performance.now() + max;
      const f = () => { let ja = false; try { ja = !!bed(arg); } catch {} if (ja) r(true); else if (performance.now() > bis) r(false); else requestAnimationFrame(f); };
      f();
    }), [src, arg, max]).catch(() => false),
    new Promise(r => { uhr = setTimeout(() => r(false), max + 1000); }),
  ]);
  clearTimeout(uhr);
  return ok ? null : `${was} – nach ${max} ms nicht erreicht`;
}
// ANIMATION_ACTIVE (seit 5.7.0, APD-157): Ausdruck für warteBis – läuft eine Animation (running oder pending) oder steht eine beendete ohne fill noch
// in getAnimations()? Letzteres heißt in WebKit unter Volllast: das letzte Bild zeigt noch einen Zwischenwert (Maße und transform veraltet), erst das
// nächste gezeichnete Bild setzt das Endmaß. Dieselbe Bedingung steht in ruhe(), rotateTo() und measurePage (hig.mjs).
export const ANIMATION_ACTIVE = `document.getAnimations().some(a => a.playState === 'running' || a.pending || (a.playState === 'finished' && !/forwards|both/.test(a.effect?.getTiming?.().fill)))`;
// rotateTo(p, size, { sel, max }) (seit 5.7.0, APD-157/T-7, APD-147/W-3): dreht (setViewportSize) und wartet, bis die neue Größe in der Seite angekommen
// ist – die Seite hat ‚resize‘ mit innerWidth × innerHeight der neuen Größe gemeldet (Chromium ändert innerWidth vor dem Ereignis; ein Zustand, den die
// App erst im resize setzt, z. B. --safe-top, kam sonst zu spät) –, keine Animation läuft (running oder pending) und die Lage von `sel` (Standard:
// Kopfzeilen, Seitenleiste, Mehr-Schaltflächen, Menüs, Fenster, Rollstand) in zwei aufeinanderfolgenden Bildern gleich ist – statt fester 400–600 ms,
// die unter Volllast in WebKit zu kurz sein können. Rückgabe wie warteBis (null oder Meldung). Prüfungen auf Springen messen davor, während der Bewegung.
// nachResize (seit 5.12.1, APD-147/M-3, APD-147/T-32): zusätzlich mindestens so viele ms nach dem resize (Uhr der Seite) – die App stellt Menüs und Sprechblasen
// (replaceSoon) und den obersten Eintrag (restoreTop) 350 ms nach dem resize ein zweites Mal; hig.mjs rotate wartet 400 ms (bis 5.12.0 fest 700 ms).
export const ROTATION_LAYOUT = '#side, #side .side-head, .ad-navigationbar, #mainMore, #sideMore, .menu, .pop, dialog[open]';
export async function rotateTo(p, size, { sel = ROTATION_LAYOUT, max = 5000, nachResize = 0 } = {}) {
  const old = p.viewportSize(), changed = old.width !== size.width || old.height !== size.height;
  await p.evaluate(() => { window.__rotation = { seen: '', layout: null, at: 0 };
    if (!window.__rotationListener) { window.__rotationListener = true; addEventListener('resize', () => { if (window.__rotation) { window.__rotation.seen = `${innerWidth}x${innerHeight}`; window.__rotation.at = performance.now(); } }, true); } }).catch(() => {});
  await p.setViewportSize(size);
  return warteBis(p, ([w, h, sel, changed, nachResize]) => {
    const r = window.__rotation || {};
    if (innerWidth !== w || innerHeight !== h || (changed && r.seen !== `${w}x${h}`) || document.getAnimations().some(a => a.playState === 'running' || a.pending || (a.playState === 'finished' && !/forwards|both/.test(a.effect?.getTiming?.().fill)))) { r.layout = null; return false; }
    const l = JSON.stringify([scrollY, document.querySelector('#app > .rolle')?.scrollTop ?? 0, ...[...document.querySelectorAll(sel)].map(e => {
      const b = e.getBoundingClientRect(); return [Math.round(b.x * 10), Math.round(b.y * 10), Math.round(b.width * 10), Math.round(b.height * 10)]; })]);
    const same = r.layout === l; r.layout = l; return same && (!changed || performance.now() - r.at >= nachResize);
  }, { was: `nach dem Drehen: Größe ${size.width}×${size.height} angekommen (resize gemeldet)${nachResize ? `, ${nachResize} ms nach dem resize` : ''} und Lage über zwei Bilder gleich`, max, arg: [size.width, size.height, sel, changed, nachResize] });
}
// ruhe(p, { mindestRuhe, animationen }) – Mindest-Ruhezeit RUHE_MIN_MS (seit 5.12.1, APD-147/M-3, Testfall-Liste APD-147/T-29, T-30): die Lage muss in jedem
// Bild mindestens so lange gleich bleiben. Die Optionen sind nur für die Gegenproben (pruefseite.mjs, nachweisRuhe: pruefseite:ruheOhneMindestzeit bzw.
// ruheOhneAnimation) – mindestRuhe 0 bzw. animationen false; alle Prüfungen rufen ruhe(p) ohne Optionen.
export const RUHE_MIN_MS = 100, RUHE_MAX_MS = 5000;
export async function ruhe(p, { mindestRuhe = RUHE_MIN_MS, animationen = true } = {}) {
  // Ruhig = keine laufende Animation, Fenster, Menüs, Sprechblasen und Scroll-Lage in jedem Bild gleich, mindestens RUHE_MIN_MS (100 ms) lang und über mindestens
  // drei Bilder, und ein offenes Fenster ganz auf dem Bildschirm – höchstens RUHE_MAX_MS; bleibt es danach falsch, meldet die Regel es (R-4.5).
  // WebKit setzt unter Last ein Fenster erst nach bis zu 100 ms an seinen Platz (gemessen: 4 von 12 Öffnungen, danach richtig) – darum die Mindest-Ruhezeit.
  // Bis 5.12.0 alle 100 ms abgefragt, dreimal gleich (mindestens 200 ms, im Mittel rund 260 ms je Aufruf); seit 5.12.1 (APD-147/M-3) in jedem Bild.
  // Nur Zeitgeber von Node: in der Seite können Uhr und Bildwechsel nachgebildet sein (page.clock.install). Die Ruhezeit zählt darum in Node, und zwar
  // vorsichtig: von der Ankunft der ersten Antwort mit der jetzigen Lage bis zum Absenden der letzten Abfrage – so liegen die Bilder der ersten und der
  // letzten Probe in der Seite sicher mindestens mindestRuhe auseinander.
  // Zuerst zwei Bildwechsel abwarten (höchstens 2 s): manches setzt die App erst im nächsten Bild (z. B. den Verlauf der
  // Auswahl-Kapsel); WebKit verzögert Bildwechsel unter Last deutlich (gemessen: Verlauf kommt immer, aber verspätet).
  await Promise.race([p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))).catch(() => {}), p.waitForTimeout(2000)]);
  // Seit 4.14.1: jede Messung erst im nächsten Bild – unter Volllast (8 Browser parallel) kamen in WebKit Bildwechsel so spät,
  // dass dreimal ‚gleich‘ nach je 100 ms erreicht war, bevor die App Titel-Einblendung (R-2.2) und Verlauf der Kapsel (R-5.4)
  // gesetzt hatte (tastatur · webkit, Einstellungen iPhone). Kommt kein Bild innerhalb 2 s, gilt die Seite nicht als ruhig.
  let vorher = '', gleich = 0, seit = 0, uhr;
  const start = Date.now();
  for (let i = 0; ; i++) {
    const gesendet = Date.now();
    const jetzt = await Promise.race([p.evaluate(animationen => new Promise(r => requestAnimationFrame(() => {
      // seit 5.7.0 (APD-157): auch eine beendete Animation ohne fill, die noch in getAnimations() steht – WebKit unter Volllast meldet sie ‚finished‘,
      // Maße und transform stehen aber noch auf dem Wert des letzten gezeichneten Bilds (gemessen: Menü 79 px, transform scale(0,23), finished/657 ms)
      if (animationen && document.getAnimations().some(a => a.playState === 'running' || a.pending || (a.playState === 'finished' && !/forwards|both/.test(a.effect?.getTiming?.().fill)))) return r('läuft');
      const d = document.querySelector('dialog[open]')?.getBoundingClientRect();
      if (d && (d.top < -1 || d.bottom > innerHeight + 1)) return r('Fenster noch nicht an seinem Platz');
      r(JSON.stringify([scrollY, document.querySelector('#app > .rolle')?.scrollTop ?? 0, ...[...document.querySelectorAll('dialog[open], .menu, .pop')].map(e => { const r = e.getBoundingClientRect(); return [r.top, r.left, r.width, r.height]; })]));
    })), animationen).catch(() => ''), new Promise(r => { uhr = setTimeout(() => r('kein Bild'), 2000); })]);
    clearTimeout(uhr);
    const an = Date.now();
    if (jetzt.startsWith('[') && jetzt === vorher) gleich++; else { gleich = 0; seit = an; }
    vorher = jetzt;
    if (gleich >= 2 && gesendet - seit >= mindestRuhe) return null;
    // Obergrenze: RUHE_MAX_MS (bis 5.12.0: 40 Abfragen im 100-ms-Takt, rund 4,6–4,8 s), mindestens drei Proben
    if (an - start >= RUHE_MAX_MS && i >= 2) break;
  }
  // seit 4.59.3 (APD-85 Teil 6, APD-85/B-4, F-5): Rückgabe null, wenn die Seite ruht, sonst die Meldung – wer danach misst (hig.mjs –
  // measure), meldet sie, statt Zwischenmaße einer laufenden Bewegung als Regelverstöße zu melden.
  return `Seite nicht zur Ruhe gekommen (zuletzt: ${String(vorher).slice(0, 120) || 'keine Antwort'})`;
}

// R-1.9 (seit 4.35.0, APD-43 M6, M7): Bewegungswächter – läuft mit ‚Bewegung reduzieren‘ in der Seite und misst jede Bewegung an der
// Grenze: erlaubt sind Überblenden (nur Deckkraft bzw. Farbe, bis 0,3 s), Lageänderungen bis 30 px und alles, was direkt dem Finger
// folgt (keine Animation); gemeldet werden Lage über 30 px, Zoomen (scale), Federn (Kurve über das Ziel hinaus), Dauerschleifen,
// längeres Überblenden und sanftes Rollen (scrollTo/scrollBy/scrollIntoView mit smooth). Erfasst werden Web-Animationen (el.animate)
// sowie CSS-Übergänge und -Animationen (getAnimations beim Start). Funde: window.__ruhigFunde, abgeholt mit ruhigFunde(p).
export function bewegungsWaechter() {
  if (window.__ruhigFunde) return;
  const funde = window.__ruhigFunde = [], gesehen = new WeakSet();
  const ruhig = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wo = e => !e || !e.tagName ? '-' : e.id ? '#' + e.id : e.tagName.toLowerCase() + (e.classList?.[0] ? '.' + e.classList[0] : '');
  const melde = t => { if (funde.length < 50 && !funde.includes(t)) funde.push(t); };
  const LAGE = ['top', 'left', 'right', 'bottom', 'marginTop', 'marginLeft', 'marginRight', 'marginBottom', 'inset'];
  const werte = (k, v) => {
    v = String(v ?? '');
    if (k === 'transform') { try { const m = new DOMMatrixReadOnly(v === 'none' || !v ? undefined : v); return { x: m.m41, y: m.m42, s: Math.hypot(m.a, m.b) }; } catch { return null; } }
    if (k === 'translate') { const [x = 0, y = 0] = v === 'none' ? [] : v.split(/\s+/).map(parseFloat); return { x: x || 0, y: y || 0, s: 1 }; }
    if (k === 'scale') return { x: 0, y: 0, s: v === 'none' || !v ? 1 : parseFloat(v) };
    if (LAGE.includes(k)) return { x: 0, y: parseFloat(v) || 0, s: 1 };
    return null;
  };
  const pruefe = (a, el) => {
    if (!a || gesehen.has(a) || !ruhig()) return;
    gesehen.add(a);
    const fx = a.effect, t = fx?.getComputedTiming?.() || {}, kf = fx?.getKeyframes?.() || [];
    el = el || fx?.target;
    if (t.iterations === Infinity) melde(`Dauerschleife ${wo(el)}`);
    const props = new Set(kf.flatMap(k => Object.keys(k)).filter(k => !['offset', 'computedOffset', 'easing', 'composite'].includes(k)));
    let bewegt = false;
    for (const k of props) {
      const vs = kf.map(f => f[k]).filter(v => v !== undefined);
      if (new Set(vs.map(String)).size < 2) continue;
      const w = vs.map(v => werte(k, v));
      if (w[0]) {
        bewegt = true;
        const d = Math.max(...w.map(x => Math.hypot(x.x - w[0].x, x.y - w[0].y)));
        if (d > 30) melde(`Lage über 30 px ${wo(el)} ${k} (${Math.round(d)} px)`);
        if (w.some(x => Math.abs(x.s - w[0].s) > 0.001)) melde(`Zoomen ${wo(el)} ${k}`);
      } else if ((t.duration || 0) > 300) melde(`Überblenden länger als 0,3 s ${wo(el)} ${k} (${Math.round(t.duration)} ms)`);
    }
    const kurven = [t.easing, ...kf.map(f => f.easing)].filter(Boolean).join(' ');
    if (bewegt && [...kurven.matchAll(/cubic-bezier\(([^)]+)\)/g)].some(m => { const n = m[1].split(',').map(Number); return n[1] > 1 || n[3] > 1 || n[1] < 0 || n[3] < 0; })) melde(`Federn ${wo(el)}`);
  };
  const animate = Element.prototype.animate;
  Element.prototype.animate = function (...args) { const a = animate.apply(this, args); pruefe(a, this); return a; };
  for (const typ of ['animationstart', 'transitionrun']) document.addEventListener(typ, e => e.target.getAnimations?.().forEach(a => pruefe(a, e.target)), true);
  const sanft = (wer, o) => { if (o && typeof o === 'object' && o.behavior === 'smooth' && ruhig()) melde(`sanftes Rollen ${wer}`); };
  for (const [ziel, namen] of [[Element.prototype, ['scrollTo', 'scrollBy', 'scrollIntoView']], [window, ['scrollTo', 'scrollBy']]]) for (const n of namen) {
    const alt = ziel[n];
    ziel[n] = function (...args) { sanft(`${n} ${wo(this === window ? null : this) === '-' ? 'Fenster' : wo(this)}`, args[0]); return alt.apply(this, args); };
  }
}
export const ruhigFunde = p => p.evaluate(() => (window.__ruhigFunde || []).splice(0)).catch(() => []);

// Gegenprobe der Bedienungshilfen (seit 4.35.0, APD-43 P2): je Fall ein eingeschleuster Fehler (Init-Skript der Seite), die passende
// Meldung (zeichen) muss rot werden. lauf.mjs --gegenprobe bedienung läuft jeden Fall einmal mit der Prüfung der Bedienungshilfen.
export const GEGENPROBEN_BEDIENUNG = {
  name: { zeichen: /R-1\.8 .*ohne Namen/, was: 'Icon-Schaltfläche ohne Namen (V1)' },
  titel: { zeichen: /R-1\.8 Fenster .*ohne Titel/, was: 'Fenster ohne Titelbezug (V2)' },
  menueknopf: { zeichen: /R-1\.8 Schaltfläche des offenen Menüs/, was: 'Menü-Schaltfläche ohne aria-haspopup/aria-expanded (V3)' },
  haekchen: { zeichen: /R-1\.8 Menüpunkt .*aria-checked/, was: 'Häkchen ohne aria-checked (V4)' },
  zurueck: { zeichen: /R-4\.7 .*Fokus nicht zurück/, was: 'Fokus nicht zurück auf die Schaltfläche (V5, V6)' },
  schliessen: { zeichen: /R-1\.8 F-\d.*nach dem Schließen Fokus auf/, was: 'Fokus nach dem Schließen eines Fensters nicht zurück (APD-112/F-13, seit 4.50.1)' },
  inert: { zeichen: /R-1\.4 .*nicht gesperrt \(inert\)/, was: 'ohne inert (V7)' },
  modal: { zeichen: /R-1\.4 Fenster .*nicht modal/, was: 'Fenster nicht modal (V8)' },
  ansage: { zeichen: /R-1\.8 .*Ansage/, was: 'kein Ansage-Bereich (V9)' },
  beschreibung: { zeichen: /R-5\.3 .*aria-describedby/, was: 'Fehlermeldung ohne aria-describedby (V10)' },
  gespeichert: { zeichen: /R-1\.8 ‚Automatisch gespeichert‘ wird angesagt/, was: '‚Automatisch gespeichert‘ angesagt (V11)' },
  esc: { zeichen: /R-4\.7 Esc schließt das Menü nicht/, was: 'Esc schließt Menü nicht (K1)' },
  rot: { zeichen: /R-4\.7 Eingabe .*rot/, was: 'Eingabe löst Rot (K4)' },
  tab: { zeichen: /R-4\.7 Tab verlässt/, was: 'Tab verlässt Fenster (K5)' },
  ring: { zeichen: /R-3\.4 .*Fokus-Rahmen.*(ohne Tastatur|nach dem Antippen)/, was: 'Fokusring beim Antippen (K6)' },
  feldrahmen: { zeichen: /R-3\.4 Textfeld .*Fokus-Rahmen/, was: 'Textfeld mit Fokus-Rahmen (K9)' },
  farben: { zeichen: /R-1\.9 Farbtabelle/, was: 'Farbtabelle ‚Kontrast erhöhen‘ fehlt (H1, H2)' },
  flaeche: { zeichen: /R-1[0][.]2 Kontrast .*mind[.] 4[.]5/, was: '#409CFF als Fläche (H3)' },
  ausgabe: { zeichen: /R-6\.2 .*Kontrast/, was: 'Ausgabe mit ‚Kontrast erhöhen‘ dunkel (H4)' },
  verschiebung: { zeichen: /R-1\.9 .*Bewegung: Lage über 30 px/, was: 'Verschiebung über 30 px trotz ‚reduzieren‘ (M7)' },
  sanft: { zeichen: /R-1\.9 .*Bewegung: sanftes Rollen/, was: 'sanftes Rollen trotz ‚reduzieren‘ (M2, M7)' },
  pulsieren: { zeichen: /R-1\.9 .*(Dauerschleife|pulsiert)/, was: 'Pulsieren trotz ‚reduzieren‘ (M4)' },
};
// Gegenprobe der Textgröße (seit 4.37.0, APD-43 Teil 2, P3): je Fall ein eingeschleuster Fehler, die passende Meldung muss rot werden
// (lauf.mjs --gegenprobe text, Prüfung ‚text‘ der App mit checkText).
export const GEGENPROBEN_TEXT = {
  px: { zeichen: /R-1\.10 Schrift in px/, was: 'Schrift in px' },
  leiste: { zeichen: /R-1\.10 Leiste/, was: 'Leiste wächst über XXXL' },
  tabelle: { zeichen: /R-1\.10 Tabelle bei/, was: 'Tabelle bei AX' },
  zeilen: { zeichen: /R-1\.10 .*überlappen/, was: 'Zeilenhöhe 20 px (Überlappen)' },
  feld: { zeichen: /R-1\.3 /, was: 'Feld 14 px' },
  ausgabe: { zeichen: /R-6\.2 Ausgabe wächst/, was: 'Ausgabe wächst mit' },
  platz: { zeichen: /R-7\.1 .*verdeckt/, was: 'Platzhalter fest' },
};
function gegenprobeText(fall) {
  const stil = css => document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = css; document.head.append(s); });
  const f = {
    px: () => stil('.side-row b { font-size: 17px !important; }'),
    leiste: () => stil('.ad-navigationbar-title, .side-head h2, .dlg-head h3 { font-size: var(--t-title3) !important; }'),
    tabelle: () => { const alt = DOMTokenList.prototype.toggle; DOMTokenList.prototype.toggle = function (n, an) { return alt.call(this, n, n === 'ts-ax' ? false : an); }; },
    zeilen: () => stil('button { line-height: 20px !important; }'),
    feld: () => stil('input[type=text], textarea { font-size: 14px !important; }'),
    ausgabe: () => stil('.rt, .rt * { font-size: var(--t-body) !important; }'),
    platz: () => stil('.rolle::after { height: 100px !important; } #side .side-list, #side.page .side-list { padding-bottom: 150px !important; }'),
  }[fall];
  if (!f) throw new Error('Unbekannter Fall der Gegenprobe: ' + fall);
  f();
}
// Gegenprobe der Maße und Stile (seit 4.51.0, APD-40 Paket A, Testfall-Liste arbeit/APD-40 Paket A.md, APD-40/A-1 bis APD-40/A-8): je Fall
// ein eingeschleuster Fehler, die passende Meldung von masseStile (hig.mjs) muss rot werden (lauf.mjs --gegenprobe masse, Prüfung ‚hig‘ der App).
export const GEGENPROBEN_MASSE = {
  verborgen: { zeichen: /R-1\.11 verborgenes Element/, was: '[hidden] mit display: flex (APD-40/A-1)' },
  hover: { zeichen: /R-3\.7 Stilregel/, was: 'button:hover ohne Medienabfrage (APD-40/A-2)' },
  gesperrt: { zeichen: /R-3\.8 gesperrt .*Deckkraft 0\.5/, was: 'gesperrt mit Deckkraft 0,5 (APD-40/A-3)' },
  abbrechen: { zeichen: /R-3\.8 ‚Abbrechen‘ Schrift/, was: '‚Abbrechen‘ halbfett (APD-40/A-4)' },
  fensterbreit: { zeichen: /R-4\.8 Fenster .*statt höchstens 90 %/, was: 'Fenster 95 % breit (APD-40/A-5)' },
  fensterschmal: { zeichen: /R-4\.8 Fenster .*statt mindestens/, was: 'Fenster 400 px breit (APD-40/A-5)' },
  menue: { zeichen: /R-4\.9 Menü 320 px/, was: 'Menü 320 px (APD-40/A-6)' },
  untermenue: { zeichen: /R-4\.9 Untermenü mit 6 Einträgen/, was: 'sechs Einträge im Untermenü (APD-40/A-6)' },
  schalter: { zeichen: /R-5\.9 Schalterzeile .*statt 52/, was: 'Schalterzeile 48 px (APD-40/A-7)' },
  kapsel: { zeichen: /R-5\.9 Options-Kapsel .*Schrift 16 px/, was: 'Options-Kapsel Schrift 16 px (APD-40/A-7)' },
  tabelle: { zeichen: /R-6\.6 Tabelle im Inhalt/, was: 'Tabelle im Inhalt der App (RLB-141, seit 5.24.0; bis 5.23.0 kopf: Tabellenkopf ohne sticky, APD-40/A-8)' },
  link: { zeichen: /R-6\.7 .*unterstrichen/, was: 'Link in der Tabelle unterstrichen (APD-40/A-8)' },
  // seit 4.52.0 (APD-40 Pakete B und C, arbeit/APD-40 Paket B.md und Paket C.md); test: die Prüfung der App, die den Fehler melden muss (sonst hig)
  punkte: { zeichen: /R-4\.10 .*endet auf ‚…‘/, was: 'Menüpunkt ‚Umbenennen …‘ (APD-40/B-1)' },
  icongruppe: { zeichen: /R-4\.10 .*mit Icon \(alle oder keiner\)/, was: 'einem Punkt der Gruppe fehlt das Icon (APD-40/B-2)' },
  gruppen: { zeichen: /R-4\.10 Kontextmenü mit 4 Gruppen/, was: 'Kontextmenü mit 4 Gruppen (APD-40/B-3)', test: 'kontextmenue-regeln' },
  kontextgesperrt: { zeichen: /R-4\.10 Kontextmenü zeigt den gesperrten/, was: 'gesperrter Punkt im Kontextmenü (APD-40/B-4)', test: 'kontextmenue-regeln' },
  menuefenster: { zeichen: /R-4\.11 .*‚Optionen‘ heißt/, was: 'Fenstertitel ‚Optionen‘ zum Menüpunkt (APD-40/B-5)', test: 'ablauf-texte-ablaeufe' },
  ansprache: { zeichen: /R-1[0]\.6 Text mit ‚Wir‘/, was: 'Hinweis ‚Wir haben …‘ (APD-40/B-6)' },
  datum: { zeichen: /R-1[0]\.7 Datum ‚2026-11-05‘/, was: 'Datum 2026-11-05 im Text (APD-40/B-7)' },
  dateiname: { zeichen: /R-1[0]\.7 Dateiname .*zwei Leerzeichen/, was: 'Dateiname mit zwei Leerzeichen (APD-40/B-8)' },
  autoaus: { zeichen: /R-5\.10 .*nach 10 s nicht gesichert/, was: 'Zwischenspeichern aus (APD-40/C-1)', test: 'ablauf-texte-ablaeufe' },
  verwerfen: { zeichen: /R-5\.10 .*nicht wie beim Öffnen/, was: 'Verwerfen stellt den Stand beim Öffnen nicht her (APD-40/C-2)', test: 'ablauf-texte-ablaeufe' },
  sofort: { zeichen: /R-4\.12 .*ohne Sprechblase/, was: 'Sprechblase übersprungen – bestätigt sofort (APD-40/C-5; seit 4.71.0 rot über ‚Standard-Smileys wiederherstellen‘ im Fenster Tag – Löschen fragt nicht mehr, RLB-126)', test: 'ablauf-texte-ablaeufe' },
  abbrechen2: { zeichen: /R-4\.12 .*‚Abbrechen‘ ändert/, was: 'Abbrechen löscht trotzdem (APD-40/C-6)', test: 'ablauf-texte-ablaeufe' },
  // seit 4.53.0 (R-3.9, APD-38/T-37): Kapsel und Menü ohne Glas · eine Leiste aus Glas
  glas: { zeichen: /R-3\.9 APD-62\/L-1 .*nicht aus Glas/, was: 'Kapsel und Menü ohne Unschärfe (APD-62/L-1)' },
  glasleiste: { zeichen: /R-3\.9 APD-62\/L-7 /, was: 'Kopfzeile aus Glas (APD-62/L-7)' },
  // seit 4.65.1 (P-115/5): eine Kapsel mit nur einer Icon-Schaltfläche ist oval
  einzelkapsel: { zeichen: /R-3\.1 Kapsel mit nur einer Schaltfläche/, was: 'Kapsel der Seitenleiste nur mit ‚Mehr‘ (P-115/5)' },
  // seit 5.7.0 (APD-157/T-2, T-8, APD-147/W-3): die auf Warten auf den Zustand umgestellten Prüfungen bleiben rot – das Mehr-Menü 300 px breit
  // (ablauf-markierung-menues, R-4.9) bzw. der Kopf springt nach jedem resize 250 ms lang um 30 px (ablauf-drehen-iphone, Bilder während der Bewegung)
  menue300: { zeichen: /R-4\.9 Menü 300 px breit statt 340/, was: 'Mehr-Menü 300 px (APD-157/T-2)', test: 'ablauf-markierung-menues' },
  drehsprung: { zeichen: /R-8\.1 .*M-1[0-3] [^\n]*kein Sprung/, was: 'Kopf springt nach dem Drehen 250 ms um 30 px (APD-157/T-8)', test: 'ablauf-drehen-iphone' },
  // seit 5.12.1 (APD-147/T-33): safe (hig.mjs) wartet auf den Zustand statt fest 120 ms – die Kopfzeilen ohne sicheren Rand oben müssen weiter gemeldet werden
  sicherrand: { zeichen: /R-1\.7 .*liegt \d+ px oben/, was: 'Kopfzeilen ohne sicheren Rand oben (APD-147/T-33)' },
  // seit 5.20.0 (APD-190/T-1): Menüpunkt mit Infotext ohne Abstand oben und unten, wie bis 5.19.0
  infotext: { zeichen: /R-4\.1 APD-190\/T-1 /, was: 'Infotext klebt am zweizeiligen Menüpunkt (APD-190/T-1)' },
  // seit 5.21.0: Ausgewähltes leuchtet wie bis 5.20.0 (APD-184/T-1) · eine gefüllte Schaltfläche wird beim Berühren weiß (APD-185/T-1)
  flach: { zeichen: /R-3\.2 APD-184\/T-1 /, was: 'Ausgewähltes wirft Schatten (APD-184/T-1)' },
  farbe: { zeichen: /R-3\.6 APD-185\/T-1 /, was: 'gefüllte Schaltfläche wird beim Berühren weiß (APD-185/T-1)' },
  // seit 5.24.0 (APD-194): die Zusatzzeile unter dem Titel macht den Fensterkopf am iPhone quer höher, wie bis 5.23.0
  fensterkopf: { zeichen: /R-2\.4 APD-194\/T-1 /, was: 'Zusatzzeile unter dem Titel am iPhone quer (APD-194/T-1)', test: 'ablauf-preis-km' },
  // seit 5.24.0 (R-10.2): ein Treffer im Link erbt dessen Blau, wie bis 5.23.0
  treffer: { zeichen: /R-1[0]\.2 Kontrast .*im Suchtreffer/, was: 'Suchtreffer im Link blau statt in Textfarbe', test: 'ablauf-suche-woerter' },
  schattenoben: { zeichen: /R-3\.2 APD-186\/T-2 /, was: 'Schatten reicht nach oben wie bis 5.20.0 (APD-186/T-2)' },
};
function gegenprobeMasse(fall) {
  const beob = fn => new MutationObserver(() => fn()).observe(document, { subtree: true, childList: true });
  const stil = css => document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = css; document.head.append(s); });
  const f = {
    verborgen: () => stil('[hidden]:not(dialog):not(#side) { display: flex !important; }'),
    hover: () => stil('button:hover { background: #ff0000; }'),
    treffer: () => stil('a mark, a mark.ad-searchfield-current { color: inherit !important; }'),
    gesperrt: () => stil('button:disabled, button[aria-disabled="true"], .check.sw:has(input:disabled), .check.chip:has(input:disabled) { opacity: .5 !important; }'),
    abbrechen: () => stil('button { font-weight: 600 !important; }'),
    fensterbreit: () => stil('#dlg:not(.wide) { width: 95vw !important; max-width: none !important; }'),
    fensterschmal: () => stil('#dlg:not(.wide) { width: 400px !important; min-width: 0 !important; }'),
    menue: () => stil('.menu:not(.submenu) { width: 320px !important; }'),
    flach: () => stil('.side-row.current, .irow.current, button.on, button[aria-pressed="true"], .check.chip:has(input:checked) { box-shadow: 0 2px 4px rgba(0,0,0,.1), 0 5px 18px rgba(0,122,255,.5) !important; }'),
    farbe: () => stil('button.highlighted { background: #ffffff !important; }'),
    fensterkopf: () => stil('.dlg-head .mid { display: block !important; }'),
    schattenoben: () => stil(':root { --shadow-1: 0 3px 28px rgba(0,0,0,.16) !important; }'),
    infotext: () => stil('.menu .mi.has-sub { padding-top: 0 !important; padding-bottom: 0 !important; }'),
    untermenue: () => new MutationObserver(() => document.querySelectorAll('.menu.submenu').forEach(m => { const mi = m.querySelector('.mi');
      while (mi && m.querySelectorAll('.mi').length < 6) m.append(mi.cloneNode(true)); })).observe(document, { subtree: true, childList: true }),
    schalter: () => stil('.swlist .check { min-height: 48px !important; }'),
    kapsel: () => stil('.check.chip { font-size: 16px !important; }'),
    tabelle: () => beob(() => { const r = document.querySelector('#app > .rolle'); if (r && !r.querySelector('table[data-gp]')) r.insertAdjacentHTML('beforeend', '<table data-gp><tr><td>Tag</td></tr></table>'); }),
    link: () => stil('table a[href] { text-decoration: underline !important; }'),
    punkte: () => beob(() => document.querySelectorAll('.menu .mi:first-of-type').forEach(mi => { if (!mi.dataset.gp) { mi.dataset.gp = 1; mi.append(' …'); } })),
    icongruppe: () => beob(() => document.querySelectorAll('.menu').forEach(m => { const ic = x => x?.matches?.('.mi') && x.querySelector(':scope > svg.ic:not(.chev)');
      const mi = [...m.querySelectorAll('.mi')].find(x => ic(x) && ic(x.nextElementSibling));   // ein Punkt in einer Gruppe mit mindestens zwei Icons
      if (mi && !m.dataset.gp) { m.dataset.gp = 1; ic(mi).remove(); } })),
    gruppen: () => beob(() => document.querySelectorAll('.menu.kontext').forEach(m => { if (m.dataset.gp) return; m.dataset.gp = 1; const mi = m.querySelector('.mi');
      for (let i = 0; i < 2; i++) { const s = document.createElement('div'); s.className = 'sep'; m.append(s, mi.cloneNode(true)); } })),
    kontextgesperrt: () => beob(() => document.querySelectorAll('.menu.kontext .mi:first-of-type').forEach(mi => { mi.disabled = true; })),
    menuefenster: () => beob(() => document.querySelectorAll('dialog[open] .dlg-head h3').forEach(h => { if (h.textContent !== 'Optionen') h.textContent = 'Optionen'; })),
    ansprache: () => document.addEventListener('DOMContentLoaded', () => { document.body.title = 'Wir haben alles gespeichert'; }),
    datum: () => document.addEventListener('DOMContentLoaded', () => { const d = document.createElement('div'); d.textContent = 'Stand 2026-11-05';
      d.style.cssText = 'position:fixed;left:0;bottom:0;font-size:11px;z-index:-1'; document.body.append(d); }),
    dateiname: () => beob(() => document.querySelectorAll('.menu .note').forEach(n => { if (/Dateiname: \S+ \S/.test(n.textContent) && !/ {2}/.test(n.textContent)) n.textContent = n.textContent.replace('Dateiname: ', 'Dateiname: ').replace(/ (\S+)$/, '  $1'); })),
    // C: Speichern im offenen Fenster gesperrt · nach ‚Änderungen verwerfen‘ nichts mehr gespeichert · Sprechblase übersprungen · ‚Abbrechen‘ wirkt wie die rote Schaltfläche
    autoaus: () => { const alt = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (document.querySelector('dialog#dlg[open]') && String(v).includes('Zwischenspeicher')) return; return alt.call(this, k, v); }; },   // nur die Eingabe der Prüfung
    verwerfen: () => { let aus = false; const alt = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (aus) return; return alt.call(this, k, v); };
      document.addEventListener('click', e => { if (/Änderungen verwerfen/.test(e.target.closest('button')?.textContent || '')) aus = true; }, true); },
    glas: () => stil('.ad-scrollview-buttons, .menu { -webkit-backdrop-filter: none !important; backdrop-filter: none !important; }'),
    glasleiste: () => stil('.ad-navigationbar { -webkit-backdrop-filter: blur(20px) !important; backdrop-filter: blur(20px) !important; }'),
    einzelkapsel: () => stil('.side-head .grp > button:not(:last-child) { display: none !important; }'),
    menue300: () => stil('.menu:not(.submenu) { width: 300px !important; }'),
    sicherrand: () => stil('.ad-navigationbar, #side .side-head, #side.page .side-head { padding-top: 6px !important; } #side { top: 6px !important; }'),
    drehsprung: () => addEventListener('resize', () => { const r = document.documentElement.style; r.translate = '0 30px'; clearTimeout(window.__drehsprung);
      window.__drehsprung = setTimeout(() => { r.translate = ''; }, 250); }),
    sofort: () => addEventListener('load', () => { const alt = AD.presentation.present; AD.presentation.present = (kind, ...a) => kind === 'popover' ? { result: Promise.resolve(true) } : alt(kind, ...a); }),
    abbrechen2: () => addEventListener('load', () => { const alt = AD.presentation.present; AD.presentation.present = (kind, ...a) => { const h = alt(kind, ...a); if (kind === 'popover') h.result = h.result.then(() => true); return h; }; }),
  }[fall];
  if (!f) throw new Error('Unbekannter Fall der Gegenprobe: ' + fall);
  f();
}
// Textgröße des Geräts nachgebildet (P1): die Grundgröße steht fest, bevor ui.js sie misst
function textGroesse(px) {
  const setze = () => { const s = document.createElement('style'); s.id = 'pruef-text'; s.textContent = `html { font-size: ${px}px !important; }`; document.documentElement.prepend(s); };
  if (document.documentElement) setze();
  else new MutationObserver((m, o) => { if (document.documentElement) { o.disconnect(); setze(); } }).observe(document, { childList: true });
}
// Für Prüfskripte, die Seiten selbst öffnen (browser.newPage statt t.seite, z. B. hig): Textgröße aus PRUEF_TEXT und die
// Gegenprobe der Textgröße anwenden; liefert den Zusatz für die Ortsangabe (‚ Text 53‘ bzw. leer).
export async function textSeite(p) {
  const px = Number(process.env.PRUEF_TEXT) || 0, gp = (process.env.PRUEF_GEGENPROBE || '').match(/^text:(.+)$/)?.[1];
  if (px) await p.addInitScript(textGroesse, px);
  if (gp) await p.addInitScript(gegenprobeText, gp);
  const gm = (process.env.PRUEF_GEGENPROBE || '').match(/^masse:(.+)$/)?.[1];   // seit 4.51.0 (APD-40 Paket A)
  if (gm) await p.addInitScript(gegenprobeMasse, gm);
  return px ? ` Text ${px}` : '';
}
// Die eingeschleusten Fehler (laufen in der Seite vor ihren Skripten)
function gegenprobeBedienung(fall) {
  const beob = fn => new MutationObserver(() => fn()).observe(document, { subtree: true, childList: true, attributes: true });
  const stil = css => document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = css; document.head.append(s); });
  const f = {
    name: () => beob(() => document.querySelectorAll('button[aria-label]').forEach(b => { if (b.querySelector('svg') && !b.textContent.trim()) b.removeAttribute('aria-label'); })),
    titel: () => beob(() => document.querySelectorAll('dialog[aria-labelledby]').forEach(d => d.removeAttribute('aria-labelledby'))),
    menueknopf: () => beob(() => document.querySelectorAll('[aria-haspopup]:not(.mi)').forEach(b => { b.removeAttribute('aria-haspopup'); b.removeAttribute('aria-expanded'); })),
    haekchen: () => beob(() => document.querySelectorAll('[aria-checked]').forEach(b => b.removeAttribute('aria-checked'))),
    schliessen: () => document.addEventListener('close', e => { if (e.target.matches?.('#dlg, #msg')) setTimeout(() => document.activeElement?.blur(), 120); }, true),
    zurueck: () => { const alt = HTMLElement.prototype.focus; HTMLElement.prototype.focus = function (o) { if (this.closest('.menu, .pop') || this.matches('dialog, input, textarea, select')) return alt.call(this, o); }; },
    inert: () => beob(() => document.querySelectorAll('[inert]').forEach(e => { if (!e.closest('.sheet-ghost')) e.inert = false; })),
    modal: () => { HTMLDialogElement.prototype.showModal = HTMLDialogElement.prototype.show; },
    ansage: () => beob(() => document.querySelectorAll('[aria-live]').forEach(e => e.remove())),
    beschreibung: () => beob(() => document.querySelectorAll('[aria-describedby][aria-invalid]').forEach(e => e.removeAttribute('aria-describedby'))),
    gespeichert: () => beob(() => document.querySelectorAll('.dlg-head .sub:not([aria-live]), .saved:not([aria-live])').forEach(e => e.setAttribute('aria-live', 'polite'))),
    esc: () => addEventListener('keydown', e => { if (e.key === 'Escape' && document.querySelector('.menu')) e.stopImmediatePropagation(); }, true),
    rot: () => addEventListener('keydown', e => { const r = document.querySelector('.pop button.danger, .pop button.danger-text'); if (e.key === 'Enter' && r) { e.stopImmediatePropagation(); e.preventDefault(); r.click(); } }, true),
    tab: () => addEventListener('keydown', e => { if (e.key === 'Tab' && document.querySelector('dialog[open]')) { e.stopImmediatePropagation(); e.preventDefault(); document.activeElement?.blur(); } }, true),
    ring: () => stil('button:focus { outline: 3px solid red !important; }'),
    feldrahmen: () => stil('input:focus, textarea:focus { outline: auto 5px !important; }'),
    farben: () => stil('@media (prefers-contrast: more) { :root, :root:is(.ad-appearance-light, .ad-appearance-dark) { --accent: #007aff !important; --muted: #6e6e73 !important; --line: #d1d1d6 !important; } }'),
    flaeche: () => stil(':root:is(.ad-appearance-light, .ad-appearance-dark) { --accent-fill: #409cff !important; }'),
    ausgabe: () => stil('@media (prefers-contrast: more) { .rt, .rt * { color: #fff !important; background: #1c1c1e !important; } }'),
    verschiebung: () => addEventListener('load', () => setTimeout(() => document.body.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(100px)' }], 200), 200)),
    sanft: () => addEventListener('load', () => setTimeout(() => (document.querySelector('#app > .rolle') || document.scrollingElement).scrollTo({ top: 1, behavior: 'smooth' }), 200)),
    pulsieren: () => stil('.mic[aria-pressed="true"] { animation: pulse 1s infinite !important; }'),
  }[fall];
  if (!f) throw new Error('Unbekannter Fall der Gegenprobe: ' + fall);
  f();
}

export function pruefung(name, pw, { hig = null, out = null } = {}) {
  const browserName = process.env.PRUEF_BROWSER || 'chromium';
  const fehler = [], ansichten = new Set();
  let ort = '', gegenprobe = process.env.PRUEF_GEGENPROBE === '1', gegenprobeGrund = process.env.PRUEF_GEGENPROBE === 'grundregeln';
  const bedienung = process.env.PRUEF_BEDIENUNG === 'beide', gpBedienung = (process.env.PRUEF_GEGENPROBE || '').match(/^bedienung:(.+)$/)?.[1];
  const textPx = Number(process.env.PRUEF_TEXT) || 0, gpText = (process.env.PRUEF_GEGENPROBE || '').match(/^text:(.+)$/)?.[1];
  const seiten = new Set();
  const wo = schritt => [browserName, ort, schritt].filter(Boolean).join(' · ');
  const melde = (regel, was, schritt = '') => fehler.push(`✗ ${regel ? regel + ' ' : ''}${wo(schritt)}: ${was}`);

  const t = {
    browserName,
    get ort() { return ort; },
    set ort(v) { ort = v; if (v) ansichten.add(v); },
    // Startet den gewählten Browser. Fehlt WebKit, bricht der Test mit Hinweis ab (APD-5/B-8) – nie stillschweigend nur Chromium.
    async browser(opts = {}) {
      const typ = pw[browserName];
      if (!typ) throw new Error(`Unbekannter Browser ‚${browserName}‘ (PRUEF_BROWSER: chromium oder webkit)`);
      try { return await tippdauer(await typ.launch(opts)); }
      catch (e) {
        if (/Executable doesn't exist|install/i.test(e.message)) {
          console.error(`✗ ${browserName} fehlt – im Ordner tests der App: npx playwright install ${browserName}` +
            (browserName === 'webkit' ? ' und npx playwright install-deps webkit (Setup-Skript der Umgebung, Testfall-Liste APD-5/B-8)' : ''));
          process.exit(2);
        }
        throw e;
      }
    },
    // Neue Seite in einer Ansicht (Name aus ANSICHTEN oder eigene Größe); Skriptfehler der Seite werden Fehler.
    async seite(b, ansicht = 'iPad quer', { theme, ...opts } = {}) {
      const a = typeof ansicht === 'string' ? ANSICHTEN[ansicht] : ansicht;
      if (!a) throw new Error(`Unbekannte Ansicht ‚${ansicht}‘`);
      const hilfen = bedienung ? { contrast: 'more', reducedMotion: 'reduce' } : {};
      const p = await b.newPage({ hasTouch: true, ...a, ...(theme ? { colorScheme: theme } : {}), ...hilfen, ...opts });
      if (typeof ansicht === 'string') t.ort = ansicht + (theme ? ` ${theme === 'dark' ? 'dunkel' : 'hell'}` : '') + (bedienung ? ' · Kontrast · ruhig' : '') + (textPx ? ` · Text ${textPx}` : '');
      // APD-109 (seit 4.49.1): Safari schickt den Klick auf ein nicht antippbares Element nur mit Hörer am Element, darüber oder am document
      // (safari.mjs, safariKlick) – als erstes Init-Skript, damit es jeden Hörer der Seite sieht
      await p.addInitScript(safariKlick);
      // R-1.9 (M7): der Bewegungswächter misst jede Bewegung, sobald ‚Bewegung reduzieren‘ gilt (auch später per emulateMedia)
      await p.addInitScript(bewegungsWaechter);
      seiten.add(p);
      if (gpBedienung) await p.addInitScript(gegenprobeBedienung, gpBedienung);
      await textSeite(p);
      p.on('pageerror', e => melde('', `Skriptfehler der Seite: ${e.message.split('\n')[0]}`));
      // Safari nachgebildet (Zusammenarbeit 0 Nr. 5): Safari auf iPad und iPhone setzt beim Antippen einer Schaltfläche keinen
      // Fokus, Chromium und das WebKit von Playwright (Linux) schon – sonst meldet R-3.4 einen Fokus am x, den es am Gerät nicht gibt.
      await p.addInitScript(() => (window.__safariKlick?.ohne || (f => f()))(() => document.addEventListener('mousedown', e => { if (e.target.closest?.('button')) e.preventDefault(); }, true)));
      return p;
    },
    // Sollwert: Wert (Vergleich als JSON), RegExp (auf den Text) oder Funktion (gibt true zurück, wenn in Ordnung).
    ist(was, ist, soll, regel = '') {
      // Gegenprobe (Testfall-Liste APD-5, APD-5/A-1): PRUEF_GEGENPROBE=1 setzt beim ersten Vergleich einen falschen Sollwert – der Test muss rot werden.
      if (gegenprobe) { gegenprobe = false; soll = '‹Gegenprobe – absichtlich falscher Sollwert›'; }
      const ok = passt(ist, soll);
      if (!ok) melde(regel, `${was} – ist ${zeige(ist)}, soll ${typeof soll === 'function' ? (soll.text || 'Bedingung erfüllt') : zeige(soll)}`);
      return ok;
    },
    wahr(was, bedingung, regel = '') { if (!bedingung) melde(regel, was); return !!bedingung; },
    // Meldungen einer allgemeinen Prüfung (checkSync, checkBackup …) übernehmen – sie tragen ihre Regelnummer schon.
    liste(meldungen = []) {
      if (gegenprobe) { gegenprobe = false; melde('', 'Gegenprobe – absichtlich eingefügte Meldung'); }
      for (const m of meldungen) melde('', m);
    },
    fehler: melde,
    // warteBis mit Meldung (seit 4.49.0, APD-85 Teil 3): wartet auf einen Zustand statt einer festen Pause; nicht erreicht → Fehler.
    async warte(p, bedingung, opts = {}) { const m = await warteBis(p, bedingung, opts); if (m) melde('', m, opts.schritt); return !m; },
    // Ein Schritt: Handlung ausführen, danach die Grundregeln (APD-5/C-1) in der aktuellen Ansicht – dieselben Prüfungen wie
    // hig.mjs (je Regel genau eine Prüfung), aber ohne Drehen, damit der Ablauf nicht verändert wird.
    async schritt(p, name, fn) {
      try { await fn(); }
      catch (e) { melde('', `Schritt bricht ab: ${e.message.split('\n')[0]}`, name); throw e; }
      // Gegenprobe der Grundregeln (Testfall-Liste APD-5, APD-5/C-1): PRUEF_GEGENPROBE=grundregeln legt beim ersten Schritt einen zu
      // breiten Text sichtbar in den Vordergrund (auch in ein offenes Fenster) – R-6.3 muss ihn melden.
      if (hig && gegenprobeGrund) { gegenprobeGrund = false; await p.evaluate(() => { const d = document.createElement('div'); d.id = 'gegenprobe'; d.className = 'ad-alert-message';
        d.style.cssText = 'position:fixed;top:120px;left:20px;width:100px;white-space:nowrap;z-index:99999'; d.textContent = 'a'.repeat(100);
        (document.querySelector('dialog[open]') || document.body).append(d); }); }
      if (hig) await hig.measure(p, wo(name), { schnell: true });   // measure wartet selbst, bis die Seite ruht
      await p.evaluate(() => document.getElementById('gegenprobe')?.remove()).catch(() => {});
      await t.ruhig(p, name);
    },
    // R-1.9 (seit 4.35.0, M7): Funde des Bewegungswächters seit dem letzten Abholen melden
    async ruhig(p, schritt = '') { for (const f of await ruhigFunde(p)) melde('R-1.9', `Bewegung: ${f} trotz ‚Bewegung reduzieren‘`, schritt); },
    get anzahl() { return fehler.length; },
    // Abdeckung festhalten (Ansichten, in denen die Prüfung lief) – seit 4.63.0 (APD-135/Z-7, C-29) je Teil eine eigene Datei
    // abdeckung-<Name>~<Teil>-<Browser>.json (PRUEF_TEIL setzt lauf.mjs); auch für Prüfungen ohne ende(), z. B. hig der App.
    abdeckung() {
      if (!out) return;
      const teil = process.env.PRUEF_TEIL ? '~' + process.env.PRUEF_TEIL.replace(/[^\wäöüÄÖÜß.-]+/g, '_') : '';
      try { mkdirSync(out, { recursive: true }); writeFileSync(new URL(`abdeckung-${name}${teil}-${browserName}.json`, out), JSON.stringify([...ansichten])); } catch {}
    },
    // Ende: Grundregeln und Fehler ausgeben, Abdeckung festhalten, Rückgabewert setzen.
    async ende(b) {
      for (const p of seiten) if (!p.isClosed()) await t.ruhig(p, 'Ende');
      if (b) await b.close().catch(() => {});
      const higRc = hig ? hig.report({ still: true }) : 0;
      t.abdeckung();
      if (gegenprobe) melde('', 'Gegenprobe: der Test hat keinen einzigen Vergleich gemacht – er prüft nichts');
      for (const f of fehler) console.log(f);
      const n = fehler.length + (higRc ? 1 : 0);
      console.log(n ? `${name} (${browserName}): ${fehler.length} Fehler${higRc ? ' und Abweichungen der Grundregeln (oben)' : ''}` : `${name} (${browserName}): alles in Ordnung`);
      process.exit(n ? 1 : 0);
    },
  };
  return t;
}
