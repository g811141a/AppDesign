/* ---------- AD-Bean largecontentviewer: Großanzeige der Leisten-Schaltflächen (seit 5.20.0 als Bean, APD-136 Paket 4, R-2.6, R-1.10, R-1.13) ---------- */

// R-2.6 (seit 4.48.0, APD-104 Variante A, Testfall-Liste arbeit/APD-104 Testfall-Liste.md L-1 bis L-9): Großanzeige für Leisten-Schaltflächen wie
// Apple (WWDC19 Session 261) – ab der Textgröße AX1 (html.ts-ax) zeigt langes Drücken (R-3.5: still, 0,6 s) auf eine Schaltfläche einer Leiste
// (Kopfzeile, Fenster-Kopfzeile, Seitenleiste, schwebende Schaltflächen) Icon und Namen groß in der Mitte des Bildschirms; gleitet der Finger über
// die Schaltflächen, wechselt die Anzeige; Loslassen über einer Schaltfläche löst sie aus, daneben schließt sie nur. Unter AX1 und bei kurzem Antippen
// nichts davon. Esc und Drehen schließen sie ohne Auslösen. Die Anzeige ist nur zu sehen (aria-hidden) – VoiceOver nennt jede Schaltfläche (R-1.8).
// Solange sie offen ist, rollt die Seite nicht mit (touchmove), damit Safari den Finger nicht übernimmt.
// Name nach Vorbild (Zusammenarbeit 1): UIKit UILargeContentViewerInteraction.
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App muss nichts tun:
//   createLargecontentviewer(root, { items }) – ui.js legt die eine Bean der Seite an (AD.largecontentviewer); root: Ort der Anzeige ohne offenes Fenster
//     (document.body), items: Selektor der Schaltflächen aller Leisten
//   l.current (nur lesen) – die gezeigte Schaltfläche oder null
// CSS nur unter .ad-largecontentviewer.
let largeContentClick = false;   // die Großanzeige löst gerade eine Schaltfläche aus – die Klicksperre der AD-Bean highlight (oben) lässt diesen Klick durch
const BAR_ITEMS = ':is(.ad-navigationbar, .bbar, .dlg-head, .side-head, #side .ad-searchfield, .ad-scrollview-buttons) button';
function createLargecontentviewer(root, { items = BAR_ITEMS } = {}) {
  let press = null, view = null, clickLockUntil = 0;   // press: { button, x0, y0, open, timer }
  const label = k => (k.getAttribute('aria-label') || k.textContent || '').trim();
  function buttonAt(x, y) {
    const k = document.elementFromPoint(x, y)?.closest?.(items);
    return k && k.getClientRects().length && !k.closest('[inert]') ? k : null;
  }
  function removeView() {
    view?.remove(); view = null;
    if (press?.button) press.button.classList.remove('highlighted');
  }
  function hide() { if (!press) return; clearTimeout(press.timer); removeView(); press = null; }
  function show(k) {
    if (press.button && press.button !== k) press.button.classList.remove('highlighted');
    press.button = k; pressScale(k); k.classList.add('highlighted');
    const host = k.closest('dialog') || root;
    if (!view || view.parentNode !== host) {
      view?.remove();
      view = document.createElement('div');
      view.className = 'ad-largecontentviewer';
      view.setAttribute('aria-hidden', 'true');
      host.append(view);
    }
    const svg = k.querySelector('svg');
    view.innerHTML = (svg ? svg.outerHTML : '') + `<span>${esc(label(k))}</span>`;
    // in der Mitte des sichtbaren Bereichs – gemessen und nachgerückt, falls der Rahmen (Fenster) selbst verschoben ist
    view.style.left = view.style.top = '0px';
    const vv = window.visualViewport, h = vv ? vv.height : innerHeight, top = vv ? vv.offsetTop : 0;
    const r0 = view.getBoundingClientRect();
    view.style.left = Math.round((innerWidth - r0.width) / 2 - r0.left) + 'px';
    view.style.top = Math.round(top + Math.max(12, (h - r0.height) / 2) - r0.top) + 'px';
  }
  addEventListener('pointerdown', e => {
    hide();
    const k = e.target.closest?.(items);
    if (!k || !e.isPrimary || e.button > 0 || !document.documentElement.classList.contains('ts-ax')) return;
    press = { button: null, x0: e.clientX, y0: e.clientY, open: false, timer: setTimeout(() => {
      if (!press || gesture.active('column', 'window') || !k.isConnected) { press = null; return; }
      press.open = true; clickLockUntil = Infinity;   // der Klick nach dem Loslassen gehört der Großanzeige
      highlight.clear();   // die Rückmeldung beim Berühren übernimmt die Großanzeige (seit 5.12.0 über die AD-Bean highlight)
      show(k);
    }, 600) };
  }, true);
  addEventListener('pointermove', e => {
    if (!press) return;
    if (!press.open) { if (Math.hypot(e.clientX - press.x0, e.clientY - press.y0) > LANG_WEG) hide(); return; }
    const k = buttonAt(e.clientX, e.clientY);
    if (k && k !== press.button) show(k);
  }, true);
  function release(e) {
    if (!press) return;
    clearTimeout(press.timer);
    if (!press.open) { press = null; return; }
    const k = e.type === 'pointerup' ? buttonAt(e.clientX, e.clientY) : null;
    removeView(); press = null;
    clickLockUntil = performance.now() + 400;
    // seit 4.50.0 (APD-108): eigener Klick – die Sperre ‚Wischen tippt nie an‘ (clickLock der AD-Bean highlight) gilt für ihn nicht, der Finger glitt über die Schaltflächen
    if (k && !k.disabled) { largeContentClick = true; try { highlight.click(k); } finally { largeContentClick = false; } }
  }
  addEventListener('pointerup', release, true);
  addEventListener('pointercancel', release, true);
  addEventListener('click', e => {
    if (largeContentClick || performance.now() >= clickLockUntil) return;
    clickLockUntil = 0; e.preventDefault(); e.stopImmediatePropagation();
  }, true);
  addEventListener('touchmove', e => { if (press?.open && e.cancelable) e.preventDefault(); }, { passive: false, capture: true });
  addEventListener('contextmenu', e => { if (document.documentElement.classList.contains('ts-ax') && e.target.closest?.(items)) e.preventDefault(); }, true);
  addEventListener('scroll', () => { if (press && !press.open) hide(); }, { capture: true, passive: true });
  // Esc bei offener Anzeige schließt nur sie (am iPhone sonst auch ‚zurück‘) – die Stelle dieser Anmeldung bleibt: vor Menü und Fenster
  addEventListener('keydown', e => { if (!press || !istAbbruch(e)) return; if (press.open) verbrauchen(e); hide(); clickLockUntil = performance.now() + 400; }, true);
  { let width = innerWidth; addEventListener('resize', () => { if (innerWidth !== width) hide(); width = innerWidth; }); }
  if (root instanceof Element) root.dataset.adBean = 'largecontentviewer';
  return { get current() { return press?.open ? press.button : null; } };
}
const largecontentviewer = createLargecontentviewer(document.body);

