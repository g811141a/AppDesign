/* ---------- Bedienungshilfen (seit 4.35.0, APD-43 Teil 1: R-1.8 VoiceOver, R-4.7 Hardware-Tastatur, R-5.3, R-3.4) ---------- */

/* ===== part ===== */
// R-3.4 / R-4.7 (K6, K9): der Fokusring steht nur bei Bedienung mit der Tastatur – html.tastatur ab einer Taste zum Bewegen
// (Tab, Pfeile, Esc, Eingabe, Leertaste …), weg bei jeder Berührung bzw. jedem Klick. Textfelder haben nie einen Ring (design.css):
// `:focus-visible` trifft bei ihnen auch beim Antippen zu (gemessen in WebKit und Chromium), der Cursor zeigt den Fokus.
const BEWEG_TASTEN = /^(Tab|Escape|Enter|ArrowUp|ArrowDown|ArrowLeft|ArrowRight|Home|End|PageUp|PageDown| )$/;
addEventListener('keydown', e => { if (BEWEG_TASTEN.test(e.key) && !(e.key === ' ' && e.target.matches?.('input, textarea'))) document.documentElement.classList.add('tastatur'); }, true);
addEventListener('pointerdown', () => document.documentElement.classList.remove('tastatur'), true);
// Fokus ohne Rollen (R-7.3); Ziele, die sonst keinen Fokus nehmen (Kopfzeile, Titel), bekommen tabindex -1 (nicht mit Tab erreichbar)
const FOKUSBAR = 'button:not(:disabled), a[href], input:not(:disabled):not([type=hidden]), textarea:not(:disabled), select:not(:disabled), [tabindex]:not([tabindex="-1"])';
function focus(el) {
  if (!el?.isConnected || !el.getClientRects().length || el.closest('[inert]')) return false;
  if (!el.matches('button, a[href], input, textarea, select, [tabindex]')) el.tabIndex = -1;
  el.focus({ preventScroll: true });
  return document.activeElement === el;
}
// V5, V6: nach Menü bzw. Sprechblase zurück auf ihre Schaltfläche; gibt es sie nicht mehr, auf die Kopfzeile (Fenster bzw. Seite)
// R-1.8 (seit 4.50.1, APD-112): nach dem Schließen eines Fensters bzw. einer Meldung zurück auf die Schaltfläche bzw. die Zeile, die es
// öffnete (sel: gemerkte Schaltfläche, sonst das Element, das beim Öffnen den Fokus hatte) – baut die App neu auf, das neue Element mit derselben
// Kennung; gibt es keins: die Kopfzeile des Fensters darunter bzw. der Seite. Hat die App bzw. der Browser den Fokus schon sinnvoll gesetzt
// (ein Element außerhalb geschlossener Fenster) oder ist ein Menü bzw. eine Sprechblase offen, bleibt er dort. Ring nur mit der Tastatur (K6).
let dlgVorher = null, msgVorher = null;
function wiederFinden(el) {
  if (!el || el === document.body) return null;
  if (el.isConnected) return el.closest('dialog:not([open])') ? null : el;
  const key = el.id ? '#' + CSS.escape(el.id) : el.dataset?.id ? `.${CSS.escape(el.classList[0] || '')}[data-id="${CSS.escape(el.dataset.id)}"]`
    : el.dataset?.day ? `[data-day="${CSS.escape(el.dataset.day)}"]` : '';
  return key ? document.querySelector(key) : null;
}
function fokusNachFenster(sel, vorher) {
  const a = document.activeElement;
  if (a && a !== document.body && a.isConnected && !a.closest('dialog:not([open])')) return;
  if (document.querySelector('.menu, .pop')) return;
  const k = (sel && document.querySelector(sel)) || wiederFinden(vorher);
  if (k && focus(k)) return;
  if (dlg.open) focus(dlg.querySelector('.dlg-head h3') || dlg);
  else focus(document.querySelector('#app .ad-navigationbar, .ad-navigationbar'));
}
// anchor: die Schaltfläche, wie sie jetzt auf der Seite steht. Wer sie nach einem Neuaufbau wiederfinden muss, tut das vorher (liveAnchor in menu)
function returnFocus(anchor, host) {
  if (anchor && focus(anchor)) return;
  if (host?.matches?.('dialog[open]')) focus(host.querySelector('.dlg-head h3') || host);
  else focus(document.querySelector('#app .ad-navigationbar, .ad-navigationbar'));
}
// R-1.4 (V7): bei offenem Menü und offener Sprechblase ist alles außerhalb für VoiceOver und Tastatur gesperrt (inert) – die übrigen
// Teile des Fensters bzw. der Seite; frei bleiben genau die übergebenen Teile und alles, was danach dazukommt (Untermenü).
function lockAround(host, free) {
  const locked = [...host.children].filter(c => !free.includes(c) && !c.inert && c.tagName !== 'SCRIPT' && c.tagName !== 'STYLE');
  locked.forEach(c => { c.inert = true; });
  return () => locked.forEach(c => { c.inert = false; });
}
const fokusZurueck = returnFocus;   // alter Name, nur noch in flow/feedback.js und flow/progress.js
// R-4.7: Tasten für das oberste Menü bzw. die oberste Sprechblase – solange eins offen ist, bekommt es jede Taste zuerst
const tastenStapel = [];
// der Stapel zeigt das Hinweisfenster der Seite selbst (AD-Bean alert, showModal ohne Eintrag auf dem Stapel) – nur innen, nicht in der Schnittstelle
const OHNE_STAPEL = Symbol('ohne Stapel');
document.addEventListener('keydown', e => { const h = tastenStapel.at(-1); if (h && !e.defaultPrevented) h(e); }, true);
const verbrauchen = e => { e.preventDefault(); e.stopImmediatePropagation(); };
const istAbbruch = e => e.key === 'Escape' || (e.metaKey && e.key === '.');

