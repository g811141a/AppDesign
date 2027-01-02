/* ---------- AD-Bean highlight: Rückmeldung beim Berühren und Klicksperre (seit 5.12.0, APD-135/B-3.3 Schritt 3, R-3.6, R-1.15, R-1.13) ---------- */

// R-3.6 (seit 4.48.0, APD-105 Variante C, Testfall-Liste arbeit/APD-105 Testfall-Liste.md B-1 bis B-8): Rückmeldung beim Berühren wie Apple –
// solange der Finger liegt, wird eine Schaltfläche blass (Klasse .highlighted: Icon und Text 35 %), eine Listen- oder Tabellenzeile grau
// (rows; Zeilen ohne <button> zählen, wenn die App ihnen ein onclick gibt). Schaltflächen sofort, in Rollbereichen (Liste,
// Smiley-Leiste, Kapsel – jede Fläche, die rollen kann) erst nach delay, damit beim Rollen nichts aufblitzt. Wandert der Finger
// mehr als allowableMovement oder rollt die Fläche, verschwindet sie, und der Klick danach löst nichts aus. Loslassen blendet in 0,15 s aus
// (.highlight-fade). Gesperrte Schaltflächen zeigen nichts. ‚Blau getönt = gedrückt‘ (.on, offenes Menü) bleibt davon unberührt.
// Seit 4.48.2 (APD-107 Variante C, Testfall-Liste arbeit/APD-107 Testfall-Liste.md S-1 bis S-13): eine Schaltfläche einer Leiste (items der AD-Bean largecontentviewer) hebt sich
// stattdessen als helle Fläche mit Schatten 1,3-fach über seine Kapsel (design.css); das Loslassen nach dem Abbruch ist gesperrt, wie lange
// der Finger auch liegt – Safari meldet beim Wegziehen in einer Leiste kein pointercancel und schickt beim Loslassen den Klick (Messung P-88/1:
// 843 ms nach dem Abbruch öffnete sich das Menü, die Sperre galt nur 600 ms).
// Seit 5.12.0 (APD-135/B-3.3 Schritt 3, Wortlaut arbeit/APD-135 0041 B-3.3 Schritt 3 Wortlaut Beans.md, Testfall-Liste APD-135/T-1 bis T-16): AD-Bean
// highlight mit der Klicksperre (clickLock, bis 5.11.0 klickSperre mit an, los, frei, aktiv, nimm) und dem eigenen Klick (click, bis 5.11.0 eigenKlick);
// Klassen englisch (.beruehrt → .highlighted, .beruehrt-aus → .highlight-fade, .tippziel → .tap-target). Namen nach Vorbild (Zusammenarbeit 1): UIKit
// UIControl.isHighlighted (Zustand ‚highlighted‘, ohne is) und allowableMovement wie bei der AD-Bean longpress.
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   createHighlight(root, { delay, rows, exclude, allowableMovement }) – ui.js legt die eine Bean der Seite an (AD.highlight); root: Grenze der Suche
//     nach dem berührten Element (document.body)
//   h.current (nur lesen) – das berührte Element oder null
//   h.cancel() – bricht ab, der Klick danach löst nichts aus · h.clear() – nimmt die Hervorhebung sofort weg
//   h.clickLock() → Sperre { begin(), end(), release(), active, take() } – Wischen tippt nie an (Erklärung unten) · h.click(element) – Klick von ui.js
//     selbst, ohne Sperre
const BERUEHR_VERZUG = 80;
const BERUEHR_ZEILE = '.side-row, .irow, .menu .mi, tr, .box, li';
const BERUEHR_NICHT = 'input, textarea, select, label, a, dialog, .layer, .nav-schleier, .menu .note';
// R-3.6 (seit 4.67.2, P-118/F-1 Variante B): Maß des Hebens aus der Breite – 1,3-fach, höchstens aber 24 px breiter (design.css --press-scale)
function pressScale(el) { const w = el.offsetWidth; if (w > 0) el.style.setProperty('--press-scale', Math.min(1.3, (w + 24) / w).toFixed(3)); }
// Ein Klick, den eine andere Bean selbst auslöst und der auch durch die Sperre nach einem abgebrochenen Berühren soll (die Großanzeige): active ist nur wahr,
// solange er läuft, auch nach einem Fehler darin. Wer selbst Klicks sperrt, fragt active und lässt ihn durch
let clickPassing = false;
const clickPass = {
  get active() { return clickPassing; },
  click(element) { clickPassing = true; try { highlight.click(element); } finally { clickPassing = false; } },
};
function createHighlight(root, { delay = BERUEHR_VERZUG, rows = BERUEHR_ZEILE, exclude = BERUEHR_NICHT, allowableMovement = LANG_WEG } = {}) {
  let beruehr = null, beruehrWeg = null, klickEigen = false;
  const beruehrZiel = t => {
    for (let el = t?.nodeType === 1 ? t : t?.parentElement; el && el !== root; el = el.parentElement) {
      if (el.matches('button')) return el.disabled || el.getAttribute('aria-disabled') === 'true' || el.closest('.menu .note') ? null : el;
      if (el.matches(exclude)) return null;
      if (typeof el.onclick === 'function' && el.matches(rows)) return el;
    }
    return null;
  };
  // Rollbereich: eine Fläche über dem Element ist zum Rollen gemacht (overflow auto/scroll – wie Apple auch, solange sie noch nicht voll
  // ist); eine feste oder haftende Leiste bzw. ein Fenster davor beendet die Suche (Leisten-Schaltflächen: sofort)
  const imRollbereich = el => {
    for (let p = el.parentElement; p && p !== root && p !== document.documentElement; p = p.parentElement) {
      const c = getComputedStyle(p);
      if (c.position === 'fixed' || c.position === 'sticky' || p.matches('dialog')) return false;
      if (/auto|scroll/.test(c.overflowY + ' ' + c.overflowX)) return true;
    }
    const d = document.scrollingElement;
    return !!d && d.scrollHeight > d.clientHeight + 1;
  };
  const beruehrAus = (sofort = false) => {
    const b = beruehr; if (!b) return;
    beruehr = null; clearTimeout(b.timer);
    const el = b.el;
    if (!el.classList.contains('highlighted')) return;
    if (!sofort) { el.classList.add('highlight-fade'); setTimeout(() => el.classList.remove('highlight-fade'), 200); }
    el.classList.remove('highlighted');
  };
  // der Klick nach einem abgebrochenen Berühren (gewandert, gerollt) löst nichts aus – nur dieser eine: gesperrt bis zum Loslassen, dann noch
  // 400 ms für den Klick, der ihm folgt (seit 4.48.2, APD-107/S-1, S-5); die Tastatur gibt sofort frei (S-6)
  const beruehrAbbruch = () => { if (!beruehr) return; beruehrWeg = { el: beruehr.el, bis: Infinity }; beruehrAus(true); };
  addEventListener('pointerdown', e => {
    beruehrAus(true); beruehrWeg = null;
    if (!e.isPrimary || e.button > 0) return;
    const el = beruehrZiel(e.target); if (!el) return;
    if (!el.matches('button')) el.classList.add('tap-target');   // R-3.6 (seit 4.48.1, APD-106): keine Textauswahl und Lupe beim Halten
    else pressScale(el);
    const an = () => { if (beruehr?.el === el && el.isConnected && !el.classList.contains('lifted')) { el.classList.remove('highlight-fade'); el.classList.add('highlighted'); } };
    beruehr = { el, x0: e.clientX, y0: e.clientY, timer: 0 };
    if (imRollbereich(el)) beruehr.timer = setTimeout(an, delay); else an();
  }, true);
  addEventListener('pointermove', e => {
    if (beruehr && Math.hypot(e.clientX - beruehr.x0, e.clientY - beruehr.y0) > allowableMovement) beruehrAbbruch();
  }, true);
  addEventListener('pointerup', () => beruehrAus(), true);
  addEventListener('pointercancel', () => beruehrAbbruch(), true);
  addEventListener('scroll', e => { if (beruehr && (e.target === document || e.target.contains?.(beruehr.el))) beruehrAbbruch(); }, { capture: true, passive: true });
  ['pointerup', 'pointercancel'].forEach(t => addEventListener(t, () => { if (beruehrWeg?.bis === Infinity) beruehrWeg.bis = performance.now() + 400; }, true));
  addEventListener('keydown', () => { beruehrWeg = null; }, true);
  addEventListener('click', e => {
    const w = beruehrWeg; beruehrWeg = null;
    if (w && performance.now() < w.bis && w.el.contains(e.target) && !clickPass.active) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
  const bean = {
    get current() { return beruehr?.el || null; },
    cancel() { beruehrAbbruch(); },
    clear() { beruehrAus(true); },
    // Seit 4.50.0 (APD-108, Testfall-Liste arbeit/APD-108 Testfall-Liste.md W-1 bis W-13; Designrichtlinie 13 ‚Klick nach dem Wischen‘): Safari
    // schickt nach dem Loslassen einen Klick an das Element unter dem Aufsetzen, auch nach weitem Weg, als eigene Aufgabe 1–4 ms nach pointerup –
    // nach einem setTimeout 0 (Messung APD-106, Fall 3). Eine Sperre ‚Wischen tippt nie an‘ gilt darum wie nach dem Abbruch oben: begin() bis zum
    // Loslassen, end() danach noch 400 ms für genau einen Klick (der erste verbraucht ihn: take()); das nächste Aufsetzen (release()) und jede Taste
    // geben frei. Klicks, die ui.js selbst auslöst (click(element), z. B. das x nach dem Ziehen des Fensters), sperrt sie nicht.
    clickLock() {
      let bis = 0;
      const s = { begin() { bis = Infinity; }, end() { if (bis === Infinity) bis = performance.now() + 400; }, release() { bis = 0; },
        get active() { return performance.now() < bis; },
        take() { if (klickEigen || performance.now() >= bis) return false; bis = 0; return true; } };
      addEventListener('keydown', s.release, true);
      return s;
    },
    click(element) { klickEigen = true; try { element.click(); } finally { klickEigen = false; } },
  };
  if (root instanceof Element) root.dataset.adBean = 'highlight';
  return bean;
}
const highlight = createHighlight(document.body);

