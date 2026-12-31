/* ---------- Tastatur und sichtbarer Bereich ---------- */

// Das Fenster steht still, bis der Klick da ist (Fund 0069/F-1, R-4.4): Beim Drücken verliert das Feld den Fokus, und das beim Schreiben gewachsene Fenster rückte sofort in
// die Mitte. Der Klick ging dann neben die Schaltfläche, Häkchen und Kästchen brauchten einen zweiten Tipp (iPad mit angeschlossener Tastatur; ist die Bildschirmtastatur
// offen, blieb es schon stehen). Safari schickt mousedown, mouseup und click am Touchscreen erst nach pointerup, darum endet es mit dem Klick, spätestens 400 ms danach.
let dlgPressed = false, dlgPressTimer = 0;
const endDlgPress = () => { clearTimeout(dlgPressTimer); if (!dlgPressed) return; dlgPressed = false; if (dlg.open) placeDialogs(); };
dlg.addEventListener('pointerdown', () => { clearTimeout(dlgPressTimer); dlgPressed = true; }, true);
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { if (dlgPressed) { clearTimeout(dlgPressTimer); dlgPressTimer = setTimeout(endDlgPress, 400); } }, true);
addEventListener('click', () => { if (dlgPressed) setTimeout(endDlgPress); }, true);

// Bei offener Tastatur verkleinert und verschiebt Safari den sichtbaren Bereich. Kopfzeile, Tabellenkopf
// und alle Fenster richten sich danach: die Kopfzeilen bleiben sichtbar, nur der Inhalt scrollt.
// Seit 4.28.1 (APD-36, Safari-Eigenheit APD-36/S-3): Höhe der Seite ohne Tastatur = innerHeight + scrollY – verschiebt Safari den sichtbaren
// Bereich, wird innerHeight um genau so viel kleiner. Daraus der Abstand der Tastatur vom unteren Rand (Kapsel) und ob sie offen ist.
// Mit Rollbereich rollt die Seite selbst nie – scrollY ist dann nur Safaris Verschiebung (ohne Rollbereich rollt das Fenster).
function seitenHoehe() { return innerHeight + (scrollview.element ? Math.max(0, scrollY) : 0); }
function kbOffen() { return !!window.visualViewport && visualViewport.height < seitenHoehe() - 80; }
// Felder, die eine Tastatur öffnen (Datum, Uhrzeit, Auswahl und Schalter öffnen keine)
const FELD = 'textarea, input:not([type=date],[type=time],[type=datetime-local],[type=month],[type=checkbox],[type=radio],[type=button],[type=submit],[type=reset],[type=range],[type=color],[type=file],[type=hidden]):not([readonly])';
let dlgFest = 0;   // seit 4.28.1: Höhe des Fensters vor dem Antippen (seit 5.0.0 auch am iPhone, APD-151) – der Platz unter dem Inhalt macht es nicht höher
// R-1.7 (seit 4.29.0, APD-63): sichere Ränder in px – aus den Variablen --safe-… (design.css), über ein unsichtbares Element gelesen
let safeEl = null;
function safeRand() {
  if (!safeEl) { safeEl = document.createElement('div'); safeEl.setAttribute('aria-hidden', 'true');
    safeEl.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:var(--safe-top) var(--safe-right) var(--safe-bottom) var(--safe-left)';
    document.body.append(safeEl); }
  const c = getComputedStyle(safeEl);
  return { top: parseFloat(c.paddingTop) || 0, bottom: parseFloat(c.paddingBottom) || 0, left: parseFloat(c.paddingLeft) || 0, right: parseFloat(c.paddingRight) || 0 };
}
function drehRestWeg() {
  if (window.visualViewport && scrollY > 0 && (scrollview.element || document.documentElement.scrollHeight <= innerHeight + 1) && !kbOffen() && !document.activeElement?.matches?.(FELD)) scrollTo(0, 0);
}
// Abstand des Fensters über der offenen Tastatur: 10 px; ist der sichtbare Bereich sehr niedrig (iPhone quer, etwa 120 px), 0 – sonst passten ein Feld
// und seine Fokus-Umrandung nicht mehr in den Inhalt (R-4.5; seit 5.0.0, APD-151/M-8, M-20 – bis 4.71.1 reichte das Blatt dort unter die Tastatur)
const kbAbstand = h => h < 200 ? 0 : 10;
// turning (seit 5.12.0, APD-168): aufgerufen vom resize beim Drehen (keepTurning) – das Fenster steht sofort an der neuen Lage, ein Gleiten (.gleitet) endet
function placeDialogs({ turning = false } = {}) {
  const vv = window.visualViewport;
  // APD-129 (seit 4.59.1, Messung 14.11.2026 arbeit/APD-129/messung-2026-11-14-0948.txt, iPhone vom Home-Bildschirm): nach dem Zurückdrehen auf hoch
  // lässt Safari die Seite um die Statusleiste verschoben (scrollY und offsetTop 62) – ohne Tastatur. Mit Rollbereich rollt die Seite nie; ohne
  // Tastatur und ohne Feld mit Fokus zurück auf 0, sonst stünde die App 62 px tiefer, als Safari die Antippflächen rechnet (Designrichtlinie 13).
  // Ohne Rollbereich (iPhone-Startliste) ebenso, wenn die Seite gar nicht rollen kann
  randOben();
  drehRestWeg();
  // APD-115/N-11 (Messung 07.11.2026): beim Schließen der Tastatur setzt Safari scrollY sofort auf 0, meldet offsetTop aber noch bis zu 400 ms
  // alt (iPhone) – mit Rollbereich ist scrollY nur Safaris Verschiebung, darum zählt der kleinere Wert
  const top = vv ? Math.max(0, scrollview.element ? Math.min(vv.offsetTop, scrollY) : vv.offsetTop) : 0;
  const h = vv ? vv.height : innerHeight;
  const root = document.documentElement.style;
  const dTop = top - (placeDialogs.top ?? top); placeDialogs.top = top;
  root.setProperty('--vv-top', top + 'px');
  // APD-28 (B1): der Rahmen ist so hoch wie der sichtbare Bereich und endet über der Tastatur.
  root.setProperty('--vv-h', Math.round(h) + 'px');
  // Abstand der Tastatur vom unteren Rand: die untere Leiste (iPhone) und die Kapsel bleiben darüber sichtbar.
  root.setProperty('--vv-bottom', Math.max(0, Math.round(seitenHoehe() - top - h)) + 'px');
  // Fenster (seit 4.29.0, 3 APD-63/S-6; seit 5.0.0 auch am iPhone, APD-151): oben und unten mindestens 10 px, aber nie unter Statusleiste oder
  // Home-Leiste (bei offener Tastatur liegt die Home-Leiste unter ihr)
  const s = safeRand(), oben = Math.max(10, s.top), unten = kbOffen() ? kbAbstand(h) : Math.max(10, s.bottom);
  const max = h - oben - unten;
  // seit 5.0.0 (APD-151/M-8, M-20): das Fenster steht bei offener Tastatur über ihr, auch am iPhone quer (sichtbar etwa 126 px) – bis 4.71.1 war es
  // mindestens 200 px hoch und reichte dort unter die Tastatur; jetzt mindestens so hoch wie Kopf und eine Zeile (80 px)
  root.setProperty('--dlg-max', Math.max(80, dlgFest ? Math.min(max, dlgFest) : max) + 'px');
  // Die Meldung (#msg, AD-Bean alert) stellt sich seit 4.70.2 (P-124/F-1) selbst (layout(): Breite, Höhe, Lage) – hier nur das Fenster (#dlg)
  [dlg].forEach(d => {
    if (!d.open) return;
    // Fenster im sichtbaren Bereich zentrieren (bei offener Tastatur oberhalb der Tastatur). Seit 4.28.1 (APD-36): steht es dort
    // schon ganz, bleibt es stehen – auch nach dem Schließen der Tastatur, solange ein Feld darin den Fokus hat.
    d.style.margin = '0 auto';
    d.style.bottom = 'auto';
    if (turning && d.classList.contains('gleitet')) { clearTimeout(viewportResized.t); d.classList.remove('gleitet', 'runter'); }   // APD-168: beim Drehen nicht gleiten
    // APD-115/N-11: eine Verschiebung durch Safari (offsetTop ändert sich) gleicht das Fenster im selben Augenblick aus – gleiten (.gleitet) nur
    // für den Rest (Tastatur auf und zu); sonst springt es erst mit Safari weg und gleitet dann zurück
    if (dTop && d.style.top) { const g = d.classList.contains('gleitet'); d.classList.remove('gleitet');
      d.style.top = Math.round(parseFloat(d.style.top) + dTop) + 'px'; void d.offsetHeight; if (g) d.classList.add('gleitet'); }
    const jetzt = parseFloat(d.style.top), ganz = jetzt >= top + oben - 1 && jetzt + d.offsetHeight <= top + h - unten + 1;
    // solange im Fenster gedrückt wird, bleibt es ebenso stehen (dlgPressed)
    if (ganz && (dlgPressed || kbOffen() || d.contains(document.activeElement) && document.activeElement.matches(FELD))) return;
    // Mitte (R-4.6, seit 5.0.0 auch am iPhone hoch und quer, APD-151 – Gegenprobe APD-151/M-18 setzt es hier am iPhone wieder unten an)
    d.style.top = Math.round(top + oben + Math.max(0, (h - oben - unten - d.offsetHeight) / 2)) + 'px';
  });
  alertLayouts.forEach(layout => layout());
}
placeDialogs();   // --vv-h (Höhe des Rahmens, APD-28) gleich beim Start
// Seit 4.9.1 (R-4.5): wächst ein Fenster nach dem Öffnen (Inhalt, Textfelder), wird es neu platziert –
// es ragt nie über den Bildschirm hinaus.
if (window.ResizeObserver) new ResizeObserver(() => { if (dlg.open) placeDialogs(); }).observe(dlg);   // #msg: eigener ResizeObserver der AD-Bean alert (seit 4.70.2)

// R-4.5 Tastatur ohne Springen (seit 4.28.1, APD-36, Testfall-Liste arbeit/APD-36 Testfall-Liste.md Abschnitt 8, Muster 9 am Gerät 10 von 10 still).
// Safari verschiebt den sichtbaren Bereich (und mit ihm alle Leisten), wenn das Feld beim Fokus unter der künftigen Tastatur liegt,
// und liest diese Lage beim Fokus, bevor die App etwas tun kann (Designrichtlinie 13, APD-36/S-1, APD-36/S-7). Deshalb:
// - Die Berührung bleibt bei Safari. Sobald ein Feld den Fokus hat (focusin), rollt sein Bereich (Inhalt bzw. Fenster) es in die obere
//   Hälfte des künftig sichtbaren Bereichs; ist die Tastatur noch zu, bekommt es danach sofort einen neuen Fokus (blur + focus, noch
//   in der Berührung) – Safari liest die Lage dann neu und verschiebt nichts (APD-36/S-8). Bei offener Tastatur (Feld wechseln) kein neuer
//   Fokus: die Tastatur würde flackern. Die Ereignisse des neuen Fokus sieht die App nicht (sonst z. B. ‚Pflichtfeld‘ beim ersten Antippen).
// - Der Klick, den Safari danach an derselben Stelle auslöst, trifft dort jetzt etwas anderes – er wird unterdrückt.
// - Safari stellt den Inhalt beim Erscheinen der Tastatur auf den Stand vor dem Rollen zurück (APD-36/S-9, nur im Inhalt): die App rollt ihn
//   im scroll-Ereignis sofort wieder hin (Rückstellung, solange das Feld den Fokus hat, höchstens 1,5 s; Wischen beendet sie).
// - Platz unter dem Inhalt: beim Antippen so viel wie nötig, bei jeder Meldung von Safari genau so viel, dass der Rollstand bleibt;
//   nach dem Schließen der Tastatur schrumpft er beim Rollen wieder (nur der Platz, nie scrollTop – das bräche das sanfte Rollen ab).
// - Die Tastaturhöhe vor dem ersten Öffnen ist geschätzt (am Gerät gemessen) und wird je Gerät, Lage und Tastaturart gemerkt.
// Nur bei Berührung oder offener Tastatur – am Rechner mit Maus rollt nichts vorab.
const SCHAETZUNG = { 'iPhone hoch text': 403, 'iPhone hoch ziffern': 376, 'iPhone quer text': 276, 'iPhone quer ziffern': 232,
  'iPad quer text': 428, 'iPad quer ziffern': 428, 'iPad hoch text': 340, 'iPad hoch ziffern': 340 };
const KB_SPEICHER = 'appdesign.tastatur';
let kbGemerkt = {}; try { kbGemerkt = JSON.parse(localStorage.getItem(KB_SPEICHER) || '{}') || {}; } catch {}
const kbSchluessel = f => `${Math.min(screen.width, screen.height) < 500 ? 'iPhone' : 'iPad'} ${innerWidth > seitenHoehe() ? 'quer' : 'hoch'} ${
  /^(decimal|numeric)$/.test(f.getAttribute('inputmode') || '') ? 'ziffern' : 'text'}`;
const kbHoehe = f => kbGemerkt[kbSchluessel(f)] ?? SCHAETZUNG[kbSchluessel(f)] ?? Math.round(seitenHoehe() / 2);
function kbMerken(f) {
  const k = kbSchluessel(f), h = Math.round(seitenHoehe() - visualViewport.height);
  if (kbGemerkt[k] === h) return;
  kbGemerkt[k] = h;
  try { localStorage.setItem(KB_SPEICHER, JSON.stringify(kbGemerkt)); } catch {}
}
const behaelter = f => f.closest('.dlg-body, #app > .rolle');
// Platz unter dem Inhalt: --platz verlängert den Platzhalter am Ende (::after, design.css) – ein Innenabstand machte den Bereich selbst
// höher als seinen Platz (APD-33)
const platzVon = c => parseFloat(c?.style.getPropertyValue('--platz')) || 0;
const reserveSpace = (c, px) => { c.style.setProperty('--platz', Math.max(0, Math.ceil(px)) + 'px'); };
// genau so viel Platz, dass der Rollstand bleibt
function knapp(c) {
  const y = c.scrollTop;
  reserveSpace(c, y + c.clientHeight - (c.scrollHeight - platzVon(c)));
  c.scrollTop = y;
}
// rollen, notfalls mit Platz darunter
function scrollBy(c, d) {
  d = Math.round(d);
  if (!d) return;
  const fehlt = c.scrollTop + d - (c.scrollHeight - c.clientHeight);
  if (fehlt > 0) reserveSpace(c, platzVon(c) + fehlt);
  c.scrollTop += d;
}
// seit 4.32.2 (APD-73, P-69/3 quer): wie weit Fokus-Umrandung und Schatten des Felds über seine Oberkante reichen (berechneter Stil) –
// so viel Abstand hält es zum oberen Rand seines Bereichs, sonst schneidet der Rollbereich sie ab (bis 5.20.0 Schatten 25 px, seit 5.21.0 nach oben nur die feine Linie)
function fokusRand(f) {
  const c = getComputedStyle(f);
  let n = c.outlineStyle !== 'none' ? (parseFloat(c.outlineWidth) || 0) + (parseFloat(c.outlineOffset) || 0) : 0;
  for (const s of c.boxShadow === 'none' ? [] : c.boxShadow.replace(/\([^)]*\)/g, '').split(',')) {
    if (/inset/.test(s)) continue;
    const [, y = 0, blur = 0, spread = 0] = (s.match(/-?[\d.]+px/g) || []).map(parseFloat);
    n = Math.max(n, blur + spread - y);
  }
  return Math.ceil(n);
}
// ---------- Seit 4.56.0 (APD-115/V-3, R-4.5): wie Apple nur so weit rollen, dass das Feld über der Tastatur liegt ----------
// - einzeilig bzw. passt das Feld ganz: es endet 16 px über der Tastatur (im Inhalt 28 px – Safari verschiebt sonst, APD-36/S-5 ABSTAND 24);
// - mehrzeilig und zu hoch: die Zeile mit dem Cursor und eine halbe Zeile darunter (beim Aktivieren die letzte, R-5.11 – seit 4.57.0, APD-126/W-6);
// - Feld wechseln bei offener Tastatur genauso (ganz sichtbar: nichts) – den Fokus setzt ui.js dann selbst (APD-115/W-4, unten bei ‚touchend‘);
// - nie höher als Umrandung und Schatten unter dem oberen Rand des Bereichs (fokusRand). ≤ 0: nichts rollen.
const zeilenHoehe = f => { const s = getComputedStyle(f), lh = parseFloat(s.lineHeight); return Number.isFinite(lh) ? lh : parseFloat(s.fontSize) * 1.45; };
// Zeile mit dem Cursor (Bildschirm): Spiegel mit dem Text bis zum Cursor
function cursorZeile(f, y) {
  const r = f.getBoundingClientRect(), s = getComputedStyle(f), lh = zeilenHoehe(f), pt = parseFloat(s.paddingTop) + parseFloat(s.borderTopWidth);
  if (y != null && y >= r.top && y <= r.bottom) {
    const n = Math.max(0, Math.floor((y - r.top - pt) / lh));
    return { top: r.top + pt + n * lh, bottom: r.top + pt + (n + 1) * lh, lh };
  }
  const m = document.createElement('div');
  for (const k of ['boxSizing', 'width', 'fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
    'borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth', 'borderStyle', 'textIndent', 'wordSpacing', 'tabSize']) m.style[k] = s[k];
  Object.assign(m.style, { position: 'absolute', visibility: 'hidden', top: '0', left: '-9999px', whiteSpace: 'pre-wrap', overflowWrap: 'break-word', height: 'auto' });
  m.textContent = f.value.slice(0, f.selectionEnd ?? f.value.length);
  const mark = document.createElement('span'); mark.textContent = '\u200b'; m.appendChild(mark);
  document.body.appendChild(m);
  const top = r.top + parseFloat(s.borderTopWidth) + mark.offsetTop - f.scrollTop;
  m.remove();
  return { top, bottom: top + lh, lh };
}
function noetig(f, c) {
  const offen = kbOffen(), kb = offen ? seitenHoehe() - visualViewport.height : kbHoehe(f), sichtbar = seitenHoehe() - kb;
  const r = f.getBoundingClientRect(), b = c.getBoundingClientRect(), rand = Math.max(4, fokusRand(f)), d = c.closest('dialog');
  const abstand = d ? 16 : 28;
  // Fenster: es gleitet mit der Tastatur in die Mitte darüber (placeDialogs) – zählt dort; Safari liest die Lage aber jetzt (APD-36/S-7)
  let dy = 0, untenNachher = Math.min(sichtbar, b.bottom);
  if (d && !offen) {
    const s = safeRand(), o = Math.max(10, s.top), dr = d.getBoundingClientRect(), u = kbAbstand(sichtbar), dh = Math.min(d.offsetHeight, sichtbar - o - u);   // wie placeDialogs bei offener Tastatur
    const neu = o + Math.max(0, (sichtbar - o - u - dh) / 2);
    dy = neu - dr.top; untenNachher = Math.min(sichtbar, neu + dh - (dr.bottom - b.bottom));
  }
  const oben = b.top + dy + rand, unten = untenNachher - abstand, jetzt = Math.min(sichtbar, b.bottom) - (d ? 0 : abstand);
  let n;
  if (f.tagName === 'TEXTAREA' && r.height > unten - oben) {
    const z = cursorZeile(f);   // seit 4.57.0 (APD-126/W-6): beim Aktivieren die letzte Zeile – der Cursor steht am Ende (R-5.11)
    n = Math.min(z.bottom + z.lh / 2 + dy - unten, z.top + dy - oben);
  } else if (r.height > unten - oben) n = r.top + dy - oben;
  else n = Math.max(r.bottom + dy - unten, r.bottom - jetzt);
  return n;
}
// Feld ganz über der Tastatur (R-4.5, seit 4.28.0): 16 px darüber; reicht der Platz nicht, oben unter Kopf- bzw. Suchzeile mit Platz für
// Umrandung und Schatten (seit 4.32.2, fokusRand).
// Rahmen und Fenster enden über der Tastatur – Feld und Bereich werden gegeneinander gemessen (Safari wie Chromium). Gleitet das
// Fenster noch, zählt seine neue Lage.
function feldZeigen(f) {
  const c = behaelter(f);
  if (!c) return;
  const d = f.closest('dialog'), dy = d ? (parseFloat(d.style.top) || 0) - d.getBoundingClientRect().top : 0;
  const r = f.getBoundingClientRect(), b = c.getBoundingClientRect(), oben = b.top + dy, unten = b.bottom + dy - 16, ro = r.top + dy, ru = r.bottom + dy;
  const rand = fokusRand(f);
  if (f.tagName === 'TEXTAREA' && r.height > unten - oben - rand) {
    // APD-115 V-3: mehrzeilig, passt nicht ganz – die Zeile mit dem Cursor und eine halbe Zeile darunter über der Tastatur
    // Reicht der Platz nicht für beides (am iPhone quer, Inhalt etwa 74 px), bleibt die Zeile mit dem Cursor oben unter Umrandung und Schatten – wie
    // noetig (seit 5.0.0, APD-151); sonst rollte jeder Aufruf wieder anders, ein zweiter Schub bei der nächsten Meldung von Safari
    const z = cursorZeile(f), zo = z.top + dy, zu = z.bottom + z.lh / 2 + dy, u = Math.min(unten, visualViewport.offsetTop + visualViewport.height - 16);
    if (zu > u) scrollBy(c, Math.min(zu - u, zo - oben - rand)); else if (zo < oben + rand) scrollBy(c, zo - oben - rand);
  }
  else if (r.height > unten - oben - rand) { if (Math.abs(ro - oben - rand) > 1) scrollBy(c, ro - oben - rand); }
  else if (ru > unten) scrollBy(c, ru - unten);
  // seit 5.21.0 (APD-186): höchstens so weit, dass das Feld 16 px über dem Ende bleibt – sonst folgte bei wenig Platz ein zweiter Schub (‚ru > unten‘)
  else if (ro < oben + rand) scrollBy(c, ro - oben - Math.min(Math.max(16, rand), unten - oben - r.height));
}
let tap = null, neuFokus = false, touchedAt = -1e9, scrolled = null, fieldHold = null, kbWar = false, nachKb = null;
// die Ereignisse des neuen Fokus nicht an die App weitergeben (Safari-Modell und Safari selbst lesen die Lage vorher, auf window)
['focusout', 'blur', 'focusin', 'focus'].forEach(t => document.addEventListener(t, e => { if (neuFokus) e.stopImmediatePropagation(); }, true));
// jede neue Berührung bzw. jeder Klick mit Maus oder Trackpad beginnt hier (pointerdown kommt vor dem Fokus) – erst der Klick derselben
// Berührung, die das Feld fokussiert hat, wird unterdrückt
addEventListener('touchstart', e => { touchedAt = performance.now(); scrolled = null; fieldHold = null; tap = { y: e.touches?.[0]?.clientY, t: touchedAt }; }, { capture: true, passive: true });
addEventListener('pointerdown', e => { scrolled = null; fieldHold = null; if (e.pointerType !== 'touch') tap = { y: e.clientY, t: performance.now() }; }, { capture: true, passive: true });
// seit 5.24.0 (R-4.7): auch jede Taste – ⌘. gleich nach dem Rollen zum Feld löst das x aus, dieser Klick gehört zu keiner Berührung
addEventListener('keydown', () => { scrolled = null; }, true);
addEventListener('touchend', e => {
  if (!kbOffen() || e.changedTouches?.length !== 1 || !tap || performance.now() - tap.t > 800) return;
  const f = e.target.closest?.(FELD), t = e.changedTouches[0];
  if (!f || f === document.activeElement || Math.abs(t.clientY - tap.y) > 10) return;   // nur Antippen, kein Rollen
  if (!behaelter(f)) return;
  e.preventDefault(); f.focus({ preventScroll: true }); eventLog.write(`W-4 ${messId(f)} Fokus selbst`);
}, { capture: true, passive: false });
addEventListener('focusout', () => { if (!neuFokus) fieldHold = null; }, true);
document.addEventListener('focusin', e => {
  const f = e.target;
  if (!f.matches?.(FELD) || !kbOffen() && performance.now() - touchedAt > 1500) return;
  const c = behaelter(f);
  if (!c) return;
  const n = noetig(f, c);
  eventLog.write(`V-3 ${messId(f)} rollt ${Math.round(n)}`);
  // seit 5.0.0 (APD-115/M-7, APD-151): Feld wechseln bei offener Tastatur, das neue Feld reicht mit Umrandung und Schatten über den oberen Rand des
  // Bereichs (am iPhone quer endet das Fenster an der Tastatur, sein Inhalt ist nur etwa 74 px hoch) – gleich hier zurückrollen wie feldZeigen, im
  // selben Schub wie das Rollen des Browsers beim Fokus; sonst rollte erst die nächste Meldung von Safari (viewportResized) es zurück, ein zweiter Schub
  // seit 5.16.0 (APD-161/T-10): vorher den Cursor ans Ende (APD-126/W-2 setzt ihn sonst erst danach) – feldZeigen rollt bei einem zu hohen Textfeld zur
  // Cursorzeile, mit dem Cursor am Anfang folgte ein zweiter Schub; eine Auswahl durch die App (select() vor focus()) setzt Safari danach trotzdem
  if (n <= 0) {
    if (kbOffen() && f.getBoundingClientRect().top < c.getBoundingClientRect().top + fokusRand(f) - 1) { textInput.moveToEnd(f); feldZeigen(f); }
    return;
  }
  if (c.closest('dialog') === dlg && !dlgFest) { dlgFest = Math.round(dlg.offsetHeight); placeDialogs(); }
  reserveSpace(c, seitenHoehe());   // reichlich – gleich danach wieder knapp
  c.scrollTop += n;
  knapp(c);
  scrolled = { f, t: performance.now() };
  fieldHold = { f, c, y: c.scrollTop, bis: performance.now() + 1500 };
  if (kbOffen()) return;
  neuFokus = true;
  try { f.blur(); f.focus({ preventScroll: true }); } finally { neuFokus = false; }
  eventLog.write(`neu fokussiert ${messId(f)}${document.activeElement === f ? '' : ' Fokus weg'}`);
}, true);
addEventListener('click', e => {
  const g = scrolled;
  scrolled = null;
  if (!g || performance.now() - g.t > 1000 || g.f.contains(e.target)) return;
  e.preventDefault(); e.stopImmediatePropagation();
  eventLog.write(`klick unterdrückt ${messId(e.target)} (Feld ${messId(g.f)})`);
}, true);
// Rückstellung (APD-36/S-9) und Platz schrumpft (nach dem Schließen der Tastatur, ohne Feld mit Fokus im Bereich)
addEventListener('scroll', e => {
  const c = e.target, h = fieldHold;
  if (h && c === h.c) {
    if (performance.now() > h.bis || document.activeElement !== h.f) fieldHold = null;
    else if (c.scrollTop < h.y - 20) { const alt = Math.round(c.scrollTop); c.scrollTop = h.y; eventLog.write(`zurückgestellt ${messId(h.f)} ${alt} → ${Math.round(c.scrollTop)}`); return; }
  }
  if (!c.style?.getPropertyValue('--platz') || !c.matches?.('.dlg-body, #app > .rolle') || kbOffen() || c.contains(document.activeElement)) return;
  const pad = platzVon(c), n = Math.ceil(c.scrollTop + c.clientHeight - (c.scrollHeight - pad));
  if (n <= 0) {
    c.style.removeProperty('--platz');
    eventLog.write(`platz weg ${messId(c)}`);
    if (dlgFest && c.closest('dialog') === dlg) { dlgFest = 0; placeDialogs(); }
  } else if (n < pad) reserveSpace(c, n);
}, { capture: true, passive: true });
document.addEventListener('input', e => {
  const f = e.target;
  if (f.tagName !== 'TEXTAREA' || !kbOffen() || document.activeElement !== f) return;
  requestAnimationFrame(() => { const c = behaelter(f); if (!c) return;
    const d = f.closest('dialog'), dy = d ? (parseFloat(d.style.top) || 0) - d.getBoundingClientRect().top : 0;
    const b = c.getBoundingClientRect(), unten = Math.min(b.bottom + dy, visualViewport.offsetTop + visualViewport.height) - 16, z = cursorZeile(f), zu = z.bottom + z.lh / 2 + dy;
    if (zu > unten) { scrollBy(c, zu - unten); eventLog.write(`V-3 Cursor ${messId(f)} ${Math.round(zu - unten)}`); } });
});
// Jede Meldung von Safari (Tastatur auf und zu, sichtbarer Bereich verschoben): Rahmen und Fenster neu stellen, ohne dass ein Inhalt
// rutscht – vor dem Wachsen des Rahmens Platz geben, sonst kürzt der Browser den Rollstand. Das Fenster gleitet mit (R-1.12).
// Schließt die Tastatur (iPad: Tastatur-Taste), gibt das Feld den Fokus ab – erneutes Antippen ist dann ein gewöhnliches.
function viewportResized() {
  const cs = [scrollview.element, dlg.open ? dlg.querySelector('.dlg-body') : null].filter(Boolean), y = cs.map(c => c.scrollTop);
  const offen = kbOffen(), f = document.activeElement, feld = f?.matches?.(FELD) ? f : null;
  // R-1.12 (seit 4.57.0, APD-127/B-2): hoch (Tastatur auf) mit der Feder 0,5 s, runter (.runter, Tastatur zu) ease-in-out 0,25 s (design.css).
  // APD-168 (seit 5.12.0, Möglichkeit 1 in arbeit/APD-167 0041 Ursachen Wackler.md, Testfall-Liste APD-168/T-1 bis T-6): gleiten nur mit der Tastatur – wenn
  // sie auf- oder zugeht oder offen ist (Safari verschiebt dann den sichtbaren Bereich); beim Drehen ändert sich nur die Größe, dann nicht. Bis 5.11.0 glitt
  // das Fenster in der kurzen Zwischenphase des Drehens (iPhone vom Home-Bildschirm quer → hoch) Richtung Zwischenlage und von dort zurück. Ein Gleiten,
  // das schon läuft (Tastatur eben zu, Safari meldet die Verschiebung später), läuft weiter.
  if (dlg.open && (offen || kbWar !== offen)) { dlg.classList.add('gleitet'); dlg.classList.toggle('runter', !offen); clearTimeout(viewportResized.t); viewportResized.t = setTimeout(() => dlg.classList.remove('gleitet', 'runter'), GLEIT_AUF_MS + 50); }
  // APD-115/N-13: wächst der Rahmen (Tastatur geht zu), bekommt jeder Rollbereich vorher Platz – sonst nur, wo schon Platz steht; Platz bei jeder
  // Meldung bräche das sanfte Rollen ab (‚Nach oben‘ bei offener Tastatur, APD-36/B-8)
  const waechst = kbWar && !offen, mit = cs.map(c => waechst || platzVon(c) > 0);
  cs.forEach((c, i) => { if (mit[i]) reserveSpace(c, 2000); });
  placeDialogs();
  cs.forEach((c, i) => { if (mit[i]) { c.scrollTop = y[i]; knapp(c); } });
  if (offen && feld) { kbMerken(feld); feldZeigen(feld); }
  if (kbWar && !offen) {
    if (feld) feld.blur();
    if (nachKb) { const fn = nachKb; nachKb = null; fn(); }
  }
  if (!offen) trimDialogSpace();
  kbWar = offen;
}
// R-4.5 (seit 5.0.0, APD-151/M-19, Aufgefallen Nr. 1 im Muster APD-151): nach dem Schließen der Tastatur ist das Fenster wieder so hoch wie vorher,
// ohne leeren Platz unter dem Inhalt. Der Platz, den viewportResized beim Wachsen des Rahmens gibt (APD-115/N-13), machte es bis 4.71.1 bildschirmhoch
// (Safari-Modell, iPad hoch: 454 → 1160 px) – passt der Inhalt ohne ihn, fällt er sofort weg, und das Fenster gleitet zurück in die Mitte (placeDialogs).
// Langer Inhalt behält ihn, bis er beim Rollen schrumpft (wie bisher); ein Feld mit Fokus behält ihn ebenso.
function trimDialogSpace() {
  const c = dlg.open ? dlg.querySelector('.dlg-body') : null, a = document.activeElement, pl = c ? platzVon(c) : 0;
  if (!pl || kbOffen() || (dlg.contains(a) && a.matches?.(FELD)) || c.scrollHeight - pl > c.clientHeight + 1) return;
  c.style.removeProperty('--platz');
  eventLog.write(`platz weg ${messId(c)} (Tastatur zu)`);
  dlgFest = 0;
  placeDialogs();
}
if (window.visualViewport) ['resize', 'scroll'].forEach(t => visualViewport.addEventListener(t, viewportResized));
// APD-115/N-11: beim Schließen kommt Safaris ‚scroll‘ der Seite (scrollY 0) bis zu 400 ms vor ‚vv resize‘ – mit Rollbereich sofort neu stellen
addEventListener('scroll', e => { if (scrollview.element && (e.target === document || e.target === window) && Math.max(0, scrollY) !== placeDialogs.top) viewportResized(); }, { passive: true });
// Seit 4.28.1 (APD-36, 6n): ‚Nach oben / Ans Ende‘ bei offener Tastatur – das Antippen schließt die Tastatur; gerollt wird erst danach
// (sonst bricht der Ausgleich beim Schließen das sanfte Rollen ab und es braucht ein zweites Antippen), spätestens nach 600 ms.
function nachTastatur(fn) {
  if (!kbOffen()) return fn();
  nachKb = fn;
  setTimeout(() => { if (nachKb === fn) { nachKb = null; fn(); } }, 600);
}

/* ===== part ===== */
// Bei jedem resize stellt ui.js die Fenster selbst neu (placeDialogs; seit 4.64.0, APD-135/B-4.2 – bis dahin die erste Zeile im resize-Hörer
// der App). Als letzter Hörer von ui.js beim Laden: er läuft wie bisher nach allen anderen von ui.js und direkt vor dem der App.
// Seit 5.12.0 (APD-168): beim Drehen (keepTurning, Erkennung der AD-Bean scrollanchor – ihr resize-Hörer läuft vorher) ohne Gleiten.
window.addEventListener('resize', () => placeDialogs({ turning: keepTurning() }));

