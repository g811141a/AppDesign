/* ---------- Meldungen und Sicherheitsabfragen ---------- */

// Kleines Fenster mit rundem x; Abfragen mit Entscheidung sind Sprechblasen (AD-Bean presentation, Art popover).
// Seit 4.11.0: { wide: true } – breiteres Fenster; { action: { label, icon, run } } – eine blaue Schaltfläche unter dem
// Text (z. B. ‚Abgleichbericht anzeigen‘, R-9.4): schließt das Fenster und führt run() aus.
/* ---------- AD-Bean alert: Hinweisfenster (seit 4.64.0, APD-138, R-10.8, R-1.13; Kennung alert seit 4.67.0, APD-136) ---------- */

// Seit 4.64.0 (APD-138, R-10.8, R-1.13): das Hinweisfenster ist eine AD-Bean (Fenster und Meldungen) auf <dialog id="msg">; ui.js legt sie
// einmal an (AD.alert); gezeigt wird sie über die AD-Bean presentation (Art alert). Seit 4.67.0 (APD-136, Zusammenarbeit 1 ‚Code englisch‘) heißt sie `alert` (ersetzt
// `hinweis`) – Namen nach Vorbild: Web `alert()` und `<dialog>` (`open`, `showModal()`, `close()`, Ereignis `close`), Apple *alert* (`title`, `message`).
// Eigenschaft fitFileName (Standard ein): steht ein Dateiname (.fname) im Text, wird das Fenster am iPad so breit, dass er in einer Zeile
// steht – mindestens die Grundbreite, höchstens die verfügbare Breite (Bildschirmbreite − 32 px, quer also breiter als hoch; R-10.8); darüber
// Umbruch nur nach einem Leerzeichen (.fw). Am iPhone bleibt die Breite aus design.css.
// Seit 4.70.2 (P-124/F-1, Nutzer 26.11.2026, Sitzung 0162 – arbeit/0162 AD-Bean alert – wie sie rechnet.md): eine Funktion layout() rechnet Breite,
// Höhe und Lage auf einmal – vorher Grundbreite aus design.css, Höchstbreite geborgt vom breiten Fenster (600 px), MutationObserver und Lage in
// placeDialogs. Verfügbare Fläche = sichtbarer Bereich (visualViewport) minus sichere Ränder und ein fester Rand ALERT_RAND (16 px) je Seite
// (ersetzt 32 px, 90vw und oben/unten 10 px). Breite = was der Inhalt braucht, mindestens 360 px × Textgröße (breit 600 px × Textgröße), höchstens die
// verfügbare Breite; Höhe = Inhalt, höchstens die verfügbare Höhe (darüber rollt der Text); die Bean zentriert in der Fläche. Der Inhalt ist vor dem
// Öffnen fertig: message ist HTML oder ein Element (z. B. Kästen der AD-Bean notice, vor showModal angelegt). Neu gerechnet bei resize (Drehen,
// Textgröße – textWechsel meldet resize), über placeDialogs (Tastatur, sichtbarer Bereich), wenn die AD-Bean notice im Fenster neu aufbaut, und
// wenn sich die Größe sonst ändert (ResizeObserver, im nächsten Bild – im Rückruf selbst meldete Safari eine ResizeObserver-Schleife).
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   Die App zeigt eine Meldung mit AD.presentation.present('alert', { title, message, wide, action }, { sourceItem }) – message: HTML oder Element
//   createAlert(dialog, { fitFileName = true }) – ui.js legt die eine Bean für #msg an
//   a.fitFileName (lesen und setzen) · a.open (nur lesen) · a.showModal(title, message, { wide, action, sourceItem }) → Promise · a.close() · a.on('close', fn) → abmelden
// CSS nur unter .ad-alert (Fenster), .ad-alert-wide, -form, -head, -message, -buttons, -button (seit 4.66.0 unter der Bean, APD-136 b1; englisch seit 4.67.0).
const ALERT_RAND = 16;
const alertLayouts = new Map();   // dialog → layout() jeder AD-Bean alert (AD-Bean notice ruft sie, ebenso jede neue Lage der Fenster)
viewport.on('dialogs', () => alertLayouts.forEach(layout => layout()));
function createAlert(dialog, { fitFileName = true } = {}) {
  const hoerer = { close: new Set() };
  let fertig = null;
  const bean = {
    get fitFileName() { return fitFileName; },
    set fitFileName(v) { fitFileName = !!v; layout(); },
    get open() { return !!dialog?.open; },
    // seit 5.14.0 (APD-149/J-10): das Hinweisfenster der Seite (#msg) liegt auf dem Stapel (AD-Bean presentation, Art alert) – sourceItem: Quelle, die der
    // Stapel tönt, bis es zu ist; ein zweites wartet, bis das offene zu ist (H-4; bis 5.17.0 ersetzte es das offene). Ein anderes Fenster zeigt die Bean ohne Stapel.
    showModal(title, message, opts = {}) {
      return dialog === msg ? presentation.present('alert', { title, message, wide: !!opts.wide, action: opts.action || null }, { sourceItem: opts.sourceItem || null }).result
        : showModal(title, message, opts);
    },
    [OHNE_STAPEL]: (title, message, opts) => showModal(title, message, opts),
    close() { fertig?.(); },
    on(name, fn) { const h = hoerer[name]; if (!h || typeof fn !== 'function') return () => {}; h.add(fn); return () => { h.delete(fn); }; },
  };
  if (!(dialog instanceof HTMLDialogElement)) { console.error('alert: dialog fehlt'); return bean; }
  dialog.dataset.adBean = 'alert';
  dialog.classList.add('ad-alert');
  // Verfügbare Fläche: sichtbarer Bereich (bei offener Tastatur darüber) minus sichere Ränder und ALERT_RAND je Seite
  function flaeche() {
    const vv = window.visualViewport, s = safeRand(), kb = kbOffen();
    const top = vv ? Math.max(0, scrollview.element ? Math.min(vv.offsetTop, scrollY) : vv.offsetTop) : 0;   // wie placeDialogs (APD-115/N-11)
    const links = s.left + ALERT_RAND, oben = s.top + ALERT_RAND, unten = (kb ? 0 : s.bottom) + ALERT_RAND;
    return { top, left: (vv ? vv.offsetLeft : 0) + links, oben,
      breite: Math.max(0, (vv ? vv.width : innerWidth) - links - s.right - ALERT_RAND),
      hoehe: Math.max(200, (vv ? vv.height : innerHeight) - oben - unten) };
  }
  // Breite, die der Inhalt braucht: der Dateiname in einer Zeile + Rand des Fensters um den Text; ohne Dateiname die Mindestbreite
  function braucht(minimum) {
    const n = fitFileName && dialog.querySelector('.fname');
    if (!n) return minimum;
    const probe = n.cloneNode(true);
    probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;display:inline-block;width:auto;left:0;top:0';
    n.parentNode.append(probe);
    const name = probe.getBoundingClientRect().width;
    probe.remove();
    return Math.ceil(name + dialog.getBoundingClientRect().width - n.getBoundingClientRect().width + 1);
  }
  function layout() {
    if (!dialog.open) return;
    const f = flaeche();
    dialog.style.setProperty('--msg-max', Math.round(f.hoehe) + 'px');
    if (isPhone()) { dialog.style.width = ''; dialog.style.maxWidth = ''; }   // iPhone: Breite aus design.css
    else {
      const t = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--f-body')) || 1;
      const grund = dialog.classList.contains('ad-alert-wide') ? 600 : 360, minimum = Math.max(grund, grund * t);
      dialog.style.width = Math.floor(Math.min(f.breite, Math.max(minimum, braucht(minimum)))) + 'px';
      dialog.style.maxWidth = 'none';
    }
    const b = dialog.getBoundingClientRect();
    dialog.style.margin = '0'; dialog.style.right = 'auto'; dialog.style.bottom = 'auto';
    dialog.style.left = Math.round(f.left + Math.max(0, (f.breite - b.width) / 2)) + 'px';
    dialog.style.top = Math.round(f.top + f.oben + Math.max(0, (f.hoehe - b.height) / 2)) + 'px';
  }
  alertLayouts.set(dialog, layout);
  addEventListener('resize', layout);
  if (window.ResizeObserver) new ResizeObserver(() => requestAnimationFrame(layout)).observe(dialog);
  function showModal(title, message, { wide = false, action = null } = {}) {
    return new Promise(resolve => {
      dialog.classList.toggle('ad-alert-wide', wide);
      dialog.innerHTML = `
      <form method="dialog" class="ad-alert-form">
        <div class="dlg-head ad-alert-head"><div class="hl"><button type="button" class="round" data-x aria-label="Schließen">${ic('x')}</button></div>
          <div class="mid"><h3 id="msgTitel">${esc(title)}</h3></div><div class="hr"></div></div>
        <div class="dlg-body"><div class="ad-alert-message" id="msgText">${message instanceof Node ? '' : message}</div>${action ? `<div class="ad-alert-buttons"><button type="button" class="primary ad-alert-button" data-act>${action.icon ? ic(action.icon) : ''}${esc(action.label)}</button></div>` : ''}</div>
      </form>`;
      if (message instanceof Node) dialog.querySelector('#msgText').append(message);
      const done = () => { fertig = null; if (dialog.open) dialog.close(); hoerer.close.forEach(fn => { try { fn(); } catch (e) { console.error(e); } }); resolve(); };
      fertig = done;
      if (action) dialog.querySelector('[data-act]').onclick = () => { done(); action.run(); };
      dialog.querySelector('[data-x]').onclick = done;
      dialog.oncancel = e => { e.preventDefault(); done(); };
      dialog.setAttribute('aria-labelledby', 'msgTitel');   // R-1.8 (V2): Name = Titel, Beschreibung = Text
      dialog.setAttribute('aria-describedby', 'msgText');
      if (!dialog.open) msgVorher = document.activeElement;   // R-1.8 (APD-112)
      showModalQuiet(dialog);
      layout();
    });
  }
  return bean;
}
const alert = createAlert(msg);
presenters.set('alert', {
  show: content => alert[OHNE_STAPEL](content.title, content.message, { wide: !!content.wide, action: content.action || null }),
  close: () => alert.close(),
});

/* ===== part ===== */
msg.addEventListener('close', unlockPage);
/* ===== part ===== */
msg.addEventListener('close', () => { const vorher = msgVorher; msgVorher = null;
  requestAnimationFrame(() => requestAnimationFrame(() => { if (!msg.open) fokusNachFenster('', vorher); })); });

