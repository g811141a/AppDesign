/* ---------- AD-Bean notice: Hinweis-Kasten (seit 4.70.0, P-122/F-2, R-3.10, R-1.13) ---------- */

// Seit 4.70.0 (P-122/F-2, R-3.10, Nutzer 22.11.2026, Sitzung 0159): Hinweis-Kasten für Ergebnisse und Erinnerungen – im Fenster wie im Hinweisfenster
// (AD-Bean alert). Text, darunter grau das Detail, darunter die Schaltflächenzeile, alles mittig; die App richtet nichts selbst aus. Ein Vorbild bei
// Apple gibt es nicht (HIG: kein Baustein für einen Hinweis-Kasten im Inhalt), Kennung nach der Aufgabe; Namen wie bei alert (`message`, `label`, `icon`).
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   createNotice(element, { message, detail, buttons, style, icon, closable, sticky }) – macht element (z. B. ein leeres <div class="step">) zum Hinweis-Kasten
//   n.message (HTML, lesen und setzen) · n.detail (HTML, Standard '') · n.buttons (Standard [], je { id, label, icon, primary }) – setzen baut neu auf
//   n.style ('box' = Kasten, mittig; 'bar' = Hinweisleiste; 'floating' = schwebende Karte unten) · n.icon (Symbol der Leiste) · n.closable (x ‚Hinweis ausblenden‘ in der Leiste) · n.sticky (Standard true; false: die Leiste rollt mit dem Inhalt weg) – ebenso
//   n.remove() · n.on('action', ({ id }) => …) → abmelden – eine Schaltfläche wurde angetippt · n.on('close', …) – das x wurde angetippt
// Seit 5.19.0 (APD-149 Stufe 5): Hinweisleiste (style 'bar'), z. B. ‚gesperrt‘ über einer Vorschau – Symbol, Text und Schaltfläche links in einer Zeile,
// rechts das x; sie steht beim Rollen unter der Kopfzeile fest. Vorbild TipView (TipKit: Symbol, Text, Schaltfläche, x). Nach close nimmt die Bean die
// Leiste weg, wenn die App sie nicht schon neu aufgebaut hat. Bis dahin baute das Reiselogbuch sie selbst (‚gesperrt‘).
// APD-195 (Entwurf): schwebende Karte (style 'floating') unten über der Seite, für einen Hinweis, der bleibt, bis man ihn antippt oder schließt – Text,
// Schaltfläche und x in einer Zeile, Lage wie die Meldung ‚Du bist offline‘ (placeFloatingNotice). Sie sperrt nichts; angesagt wird sie von dem, der sie zeigt.
// CSS nur unter .ad-notice (Kasten; .ad-notice.floating Karte; .ad-notice.bar Leiste mit .ad-notice-content, .ad-notice-icon, .ad-notice-text, .ad-notice-close) und
// .ad-notice-buttons (Schaltflächenzeile).
function createNotice(element, { message = '', detail = '', buttons = [], style = 'box', icon = '', closable = false, sticky = true } = {}) {
  const hoerer = { action: new Set(), close: new Set() };
  const stand = { message, detail, buttons, style, icon, closable, sticky };
  let stopPlacing = null;
  const melde = (name, info) => hoerer[name].forEach(fn => { try { fn(info); } catch (e) { console.error(e); } });
  function aufbauen() {
    if (!(element instanceof Element)) return;
    const karte = stand.style === 'floating', leiste = stand.style === 'bar' || karte;
    const knoepfe = (stand.buttons || []).map((b, i) => `<button type="button" data-i="${i}"${b.id ? ` id="${esc(b.id)}"` : ''}${b.primary ? ' class="primary"' : ''}>${b.icon ? ic(b.icon) : ''}${esc(b.label || '')}</button>`).join('');
    const text = `${stand.message || ''}${stand.detail ? `<div class="hint">${stand.detail}</div>` : ''}`, zeile = knoepfe ? `<div class="ad-notice-buttons">${knoepfe}</div>` : '';
    element.classList.toggle('bar', leiste && !karte);
    element.classList.toggle('floating', karte);
    element.classList.toggle('rolling', leiste && !karte && !stand.sticky);
    element.innerHTML = leiste ? `<div class="ad-notice-content"${karte ? '' : ' role="status"'}>${stand.icon ? `<span class="ad-notice-icon">${ic(stand.icon)}</span>` : ''}<div class="ad-notice-text">${text}</div>${zeile}${
      stand.closable ? `<button type="button" class="round ad-notice-close" aria-label="Hinweis ausblenden">${ic('x')}</button>` : ''}</div>` : text + zeile;
    element.querySelectorAll('.ad-notice-buttons button').forEach(x => x.onclick = () => melde('action', { id: stand.buttons[+x.dataset.i]?.id || '' }));
    stopPlacing?.(); stopPlacing = karte && element.isConnected ? keepPlaced(element, document.body, true) : null;
    const x = element.querySelector('.ad-notice-close');
    if (x) x.onclick = () => { melde('close'); if (x.isConnected) bean.remove(); };
    // seit 4.70.2 (P-124/F-1): steht der Kasten in einem offenen Hinweisfenster (AD-Bean alert), rechnet es Breite und Lage sofort neu
    const d = element.closest('dialog'); if (d?.open) alertLayouts.get(d)?.();
  }
  const bean = {
    get message() { return stand.message; }, set message(v) { stand.message = v || ''; aufbauen(); },
    get detail() { return stand.detail; }, set detail(v) { stand.detail = v || ''; aufbauen(); },
    get buttons() { return [...stand.buttons]; }, set buttons(v) { stand.buttons = Array.isArray(v) ? v : []; aufbauen(); },
    get style() { return stand.style; }, set style(v) { stand.style = ['bar', 'floating'].includes(v) ? v : 'box'; aufbauen(); },
    get icon() { return stand.icon; }, set icon(v) { stand.icon = v || ''; aufbauen(); },
    get closable() { return stand.closable; }, set closable(v) { stand.closable = !!v; aufbauen(); },
    get sticky() { return stand.sticky; }, set sticky(v) { stand.sticky = !!v; aufbauen(); },
    remove() { stopPlacing?.(); stopPlacing = null; element?.remove?.(); },
    on(name, fn) { const h = hoerer[name]; if (!h || typeof fn !== 'function') return () => {}; h.add(fn); return () => { h.delete(fn); }; },
  };
  if (!(element instanceof Element)) { console.error('notice: element fehlt'); return bean; }
  element.dataset.adBean = 'notice';
  element.classList.add('ad-notice');
  aufbauen();
  return bean;
}

