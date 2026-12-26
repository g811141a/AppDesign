/* ---------- AD-Bean longpress: Langes Drücken (seit 5.12.0, APD-135/B-3.3 Schritt 3, R-3.5, R-1.15, R-3.6, R-1.13) ---------- */

// R-3.5 (seit 4.33.0, APD-76): langes Drücken gilt nur, solange der Finger still steht – wandert er mehr als allowableMovement oder rollt die
// Fläche um ihn herum (Smiley-Leiste seitlich ziehen), ist es abgebrochen (wie Apple). Safari meldet beim Ziehen der Leiste kein
// pointercancel – vorher fragte die Leiste nach 0,6 s, ob das Smiley unter dem Finger entfernt werden soll.
// Seit 4.48.0 (APD-105, R-3.5 ‚Anheben‘): ab liftDelay hebt sich der Eintrag an (Klasse .lifted: wächst, Schatten; ‚Bewegung reduzieren‘:
// nur Schatten) und senkt sich bei Abbruch wieder; löst das lange Drücken aus, senkt er sich und die Rückmeldung beim Berühren endet (AD-Bean highlight).
// Seit 4.48.1 (APD-106 Variante C, R-3.5): langes Drücken, das etwas entfernt (Smiley), löst erst nach 1000 ms aus (minimumPressDuration: 1000;
// Apple: Kontextmenü nach etwa 0,5 s; länger, weil Entfernen nicht rückgängig zu machen ist – Nutzer 01.11.2026). In der Kapsel hebt sich
// das Zeichen auf einem hellen Kreis mit Schatten als eigene Ebene (.lift-layer, sichtbar mit .up, beim Senken .gone) über die Leiste – die
// Kapsel schneidet sonst ab.
// Seit 4.48.2 (APD-107/S-7): der Kreis hängt im offenen Fenster (wie die Großanzeige) – an body lag er hinter dem modalen Fenster (P-88/4);
// gemessen und nachgerückt, falls das Fenster selbst verschoben ist.
// Seit 5.12.0 (APD-135/B-3.3 Schritt 3, Wortlaut arbeit/APD-135 0041 B-3.3 Schritt 3 Wortlaut Beans.md, Testfall-Liste APD-135/T-1 bis T-16): AD-Bean
// longpress, ersetzt onLongPress(btn, onLong, onTap, { entfernen }); Klassen englisch (.hebt → .lifted, .schwebt/.hoch/.weg → .lift-layer/.up/.gone).
// Namen nach Vorbild (Zusammenarbeit 1): UIKit UILongPressGestureRecognizer mit minimumPressDuration und allowableMovement.
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   createLongpress(element, { minimumPressDuration, allowableMovement, liftDelay }) – je Element (AD.createLongpress)
//   l.disconnect() – nimmt alle Hörer ab
//   l.on('longpress', ({ element }) => …) – Frist erreicht · l.on('tap', ({ element }) => …) – kurz angetippt; on gibt eine Abmelde-Funktion zurück
const LANG_WEG = 10, LANG_HEBEN = 150, LANG_DAUER = 600;
function createLongpress(element, { minimumPressDuration = LANG_DAUER, allowableMovement = LANG_WEG, liftDelay = LANG_HEBEN } = {}) {
  const hoerer = { longpress: new Set(), tap: new Set() }, btn = element, weg = [];
  const melde = name => hoerer[name].forEach(fn => { try { fn({ element }); } catch (e) { console.error(e); } });
  const bean = {
    disconnect() { if (!(btn instanceof Element)) return; stop(); weg.forEach(([ev, fn]) => btn.removeEventListener(ev, fn)); weg.length = 0; delete btn.dataset.adBean; },
    on(name, fn) { const h = hoerer[name]; if (!h || typeof fn !== 'function') return () => {}; h.add(fn); return () => { h.delete(fn); }; },
  };
  if (!(btn instanceof Element)) { console.error('longpress: element fehlt'); return bean; }
  let timer = null, heben = null, ebene = null;
  let fired = false, x0 = 0, y0 = 0;
  const rollt = e => { if (e.target.contains?.(btn)) stop(); };
  const senken = () => {
    btn.classList.remove('lifted');
    if (ebene) { const e = ebene; ebene = null; e.classList.add('gone'); setTimeout(() => e.remove(), 200); }
  };
  const anheben = () => {
    btn.classList.add('lifted');
    if (!btn.closest('.ad-segmentedcontrol')) return;
    const r = btn.getBoundingClientRect(), d = Math.max(44, Math.min(r.width, r.height));
    ebene = document.createElement('div');
    ebene.className = 'lift-layer'; ebene.setAttribute('aria-hidden', 'true');
    ebene.style.cssText = `left:${r.left + r.width / 2 - d / 2}px;top:${r.top + r.height / 2 - d / 2}px;width:${d}px;height:${d}px;font-size:${getComputedStyle(btn).fontSize}`;
    ebene.textContent = btn.textContent;
    (btn.closest('dialog') || document.body).append(ebene);
    const r1 = ebene.getBoundingClientRect(), x1 = r.left + r.width / 2 - d / 2, y1 = r.top + r.height / 2 - d / 2;
    if (Math.abs(r1.left - x1) > 0.5 || Math.abs(r1.top - y1) > 0.5) { ebene.style.left = `${2 * x1 - r1.left}px`; ebene.style.top = `${2 * y1 - r1.top}px`; }
    requestAnimationFrame(() => requestAnimationFrame(() => ebene?.classList.add('up')));
  };
  function stop() { clearTimeout(timer); clearTimeout(heben); timer = heben = null; senken(); removeEventListener('scroll', rollt, true); }
  const hoere = (ev, fn) => { btn.addEventListener(ev, fn); weg.push([ev, fn]); };
  hoere('pointerdown', e => {
    stop();
    fired = false; x0 = e.clientX; y0 = e.clientY;
    addEventListener('scroll', rollt, { capture: true, passive: true });
    heben = setTimeout(() => { heben = null; if (!navZug?.aktiv && !swipeZieht) anheben(); }, liftDelay);
    timer = setTimeout(() => { stop(); if (navZug?.aktiv || swipeZieht) return; fired = true; highlight.clear(); melde('longpress'); }, minimumPressDuration);   // seit 4.30.0: nicht während einer Wischgeste (APD-61)
  });
  hoere('pointermove', e => { if (timer && Math.hypot(e.clientX - x0, e.clientY - y0) > allowableMovement) stop(); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => hoere(ev, stop));
  hoere('contextmenu', e => e.preventDefault());
  hoere('click', e => {
    e.preventDefault();
    if (fired) { fired = false; return; }
    melde('tap');
  });
  btn.dataset.adBean = 'longpress';
  return bean;
}

