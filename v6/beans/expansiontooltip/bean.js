/* ---------- AD-Bean expansiontooltip: ganzer Titel beim langen Drücken (seit 5.20.0 als Bean, APD-136 Paket 4, R-2.5, R-1.13) ---------- */

// R-2.5 (seit 4.47.0, APD-101): gekürzter Titel – ist der Titel der Kopfzeile (15.3) bzw. der Fenster-Kopfzeile (15.8) mit ‚…‘ gekürzt,
// zeigt langes Drücken (R-3.5: still, 0,6 s) den ganzen Titel in einer Sprechblase direkt unter der Kopfzeile, Pfeil zur Mitte des Titels,
// Schrift wie der Titel, umgebrochen, ganz auf dem Bildschirm (R-4.5). Sie bleibt, bis man irgendwo tippt (dieser Tipp schließt nur sie),
// rollt, Esc drückt oder dreht. Ein ganz sichtbarer Titel und kurzes Antippen zeigen nichts. Apple zeigt hier die Großanzeige in der
// Mitte (Abweichung, Designrichtlinie 16). Für VoiceOver trägt der Titel selbst den ganzen Text (R-1.8) – die Blase ist nur zu sehen.
// Name nach Vorbild (Zusammenarbeit 1): AppKit NSControl.allowsExpansionToolTips – der ganze Text, wenn er gekürzt ist.
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App muss nichts tun:
//   createExpansiontooltip(root, { items }) – ui.js legt die eine Bean der Seite an (AD.expansiontooltip); root: Ort der Blase ohne offenes Fenster
//     (document.body), items: Selektor der Titel
//   e.current (nur lesen) – der Titel mit offener Blase oder null
// CSS nur unter .ad-expansiontooltip.
const TITLE_ITEMS = '.dlg-head h3, .ad-navigationbar-title';
function createExpansiontooltip(root, { items = TITLE_ITEMS } = {}) {
  const truncated = t => t.scrollWidth > t.clientWidth + 1 && +getComputedStyle(t).opacity > 0.5;
  let press = null, bubble = null, clickLockUntil = 0;
  function pressEnd() { if (press) { clearTimeout(press.timer); press = null; } }
  function hide() {
    const b = bubble; if (!b) return;
    bubble = null; b.el.remove();
    removeEventListener('resize', b.turned); tastenStapel.splice(tastenStapel.indexOf(b.keys) >>> 0, 1);
  }
  function show(t) {
    hide();
    const host = t.closest('dialog') || root;
    const el = document.createElement('div');
    el.className = 'ad-expansiontooltip';
    el.setAttribute('aria-hidden', 'true');
    el.textContent = t.textContent.trim();
    const c = getComputedStyle(t);
    el.style.font = c.font;
    host.append(el);
    // unter der ganzen Zeile des Titels (Schaltflächen daneben eingeschlossen), waagrecht mittig unter dem Titel, im Bildschirm gehalten
    const r = t.getBoundingClientRect(), row = t.closest('.dlg-head') || t.parentElement;
    const bottom = Math.max(r.bottom, ...[...row.querySelectorAll('button')].map(k => k.getBoundingClientRect())
      .filter(k => k.height && k.top < r.bottom && k.bottom > r.top).map(k => k.bottom));
    const { L, R } = popoverMargins(), w = el.offsetWidth, middle = r.left + r.width / 2;
    const left = Math.max(L, Math.min(middle - w / 2, innerWidth - R - w));
    el.style.left = left + 'px';
    el.style.top = (bottom + 10) + 'px';
    el.style.setProperty('--pfeil', Math.max(16, Math.min(w - 16, middle - left)) + 'px');
    const keys = e => { if (istAbbruch(e)) { verbrauchen(e); hide(); } };
    const width = innerWidth, turned = () => { if (innerWidth !== width) hide(); };
    addEventListener('resize', turned);
    tastenStapel.push(keys);
    bubble = { el, t, keys, turned };
  }
  // Ein Tipp bei offener Blase schließt nur sie: pointerdown schließt, der Klick danach (und das Fokussieren eines Felds) entfällt.
  addEventListener('pointerdown', e => {
    pressEnd();
    if (bubble) {
      if (bubble.el.isConnected) { hide(); clickLockUntil = performance.now() + 1000; return; }
      hide();
    }
    const t = e.target.closest?.(items);
    if (!t || !e.isPrimary || e.button > 0 || document.querySelector('.menu, .pop')) return;
    press = { t, x0: e.clientX, y0: e.clientY, timer: setTimeout(() => {
      press = null;
      if (gesture.active('column', 'window') || !t.isConnected || !truncated(t)) return;
      clickLockUntil = performance.now() + 1000;   // das Loslassen danach löst nichts aus
      show(t);
    }, 600) };
  }, true);
  addEventListener('pointermove', e => { if (press && Math.hypot(e.clientX - press.x0, e.clientY - press.y0) > LANG_WEG) pressEnd(); }, true);
  ['pointerup', 'pointercancel'].forEach(t => addEventListener(t, e => { pressEnd(); if (e.type === 'pointercancel') clickLockUntil = 0; }, true));
  addEventListener('mousedown', e => { if (performance.now() < clickLockUntil) e.preventDefault(); }, true);
  addEventListener('click', e => { if (performance.now() < clickLockUntil) { clickLockUntil = 0; e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  addEventListener('scroll', () => { pressEnd(); hide(); }, { capture: true, passive: true });
  if (root instanceof Element) root.dataset.adBean = 'expansiontooltip';
  return { get current() { return bubble?.el.isConnected ? bubble.t : null; } };
}
const expansiontooltip = createExpansiontooltip(document.body);

