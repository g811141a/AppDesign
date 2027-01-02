/* ---------- AD-Bean emojibar: Smiley-Leiste (seit 5.19.0, APD-149 Stufe 5, umgebaut in Schritt 2.5; R-3.5, R-5.4, R-1.13) ---------- */

// Schnellauswahl von Smileys über einem mehrzeiligen Feld: eine Zeile zum Wischen (AD-Bean segmentedcontrol), rechts daneben ↺. Antippen fügt ein, 1 s drücken fragt ‚Entfernen‘
// (AD-Bean longpress), ↺ fragt ‚Zurücksetzen‘. Schnittstelle, Regeln und Vorbilder stehen im Steckbrief (bean.json). element ist ein leerer Platz, je Leiste eine Bean.
// Die Daten gehören der App und stehen in ihrem Backup (R-9.2): Die Bean ändert nur den Inhalt von usage() und hidden() und meldet change, die App speichert.
// CSS: .ad-emojibar steht am Element; Form und Maße wie jede einzeilige Leiste mit Kapsel (.emoji-row.strip, z. B. Wetter)
const emojis = text => graphemes(text).filter(isEmoji);
function createEmojibar(element, { defaults, usage, hidden, textview = null, label = 'Smileys' } = {}) {
  const listeners = { select: new Set(), change: new Set() };
  const emit = (name, info) => listeners[name].forEach(fn => { try { fn(info); } catch (e) { console.error(e); } });
  let items = [], presses = [];   // presses: langes Drücken je Smiley, nach jedem Zeichnen neu
  // nach Häufigkeit, noch nie benutzte dahinter in Standardreihenfolge; entfernte fehlen
  const ordered = () => {
    const n = usage(), gone = new Set(hidden()), at = m => { const i = defaults.indexOf(m); return i < 0 ? 999 : i; };
    return [...new Set([...Object.keys(n), ...defaults])].filter(m => !gone.has(m) && (defaults.includes(m) || n[m] > 0))
      .sort((a, b) => (n[b] || 0) - (n[a] || 0) || at(a) - at(b));
  };
  const ask = (sourceItem, message, action) => presentation.present('popover', { message, buttons: [{ label: action, cls: 'danger', value: true }, { label: 'Abbrechen', value: false }] },
    { sourceItem }).result.then(v => v === true);
  const strip = () => element.querySelector('[data-m]')?.parentElement;   // die Rollfläche der Kapsel, ohne Smileys keine
  function draw() {
    const left = strip()?.scrollLeft || 0;
    presses.splice(0).forEach(p => p.disconnect());
    items = ordered();
    element.innerHTML = segmentedcontrol.html(items.map(m => `<button type="button" data-m="${esc(m)}">${esc(m)}</button>`).join(''), element.id ? { id: `${element.id}Strip` } : {})
      + `<button type="button" class="reset" aria-label="Standard-Smileys wiederherstellen">${ic('rotate-ccw')}</button>`;
    if (items.length) strip().scrollLeft = left;
    segmentedcontrol.refresh(element);
    // R-3.5: Entfernen erst nach 1 s
    element.querySelectorAll('[data-m]').forEach(b => {
      const symbol = b.dataset.m, press = createLongpress(b, { minimumPressDuration: 1000 });
      presses.push(press);
      press.on('longpress', async () => {
        if (!await ask(b, `${esc(symbol)} aus der Schnellauswahl entfernen?`, 'Entfernen')) return;
        if (!hidden().includes(symbol)) hidden().push(symbol);
        delete usage()[symbol];
        emit('change', { reason: 'remove' });
        draw();
      });
      press.on('tap', () => { textview?.insertSymbol(symbol); emit('select', { symbol }); });
    });
    element.querySelector('.reset').onclick = async e => {
      if (!await ask(e.currentTarget, 'Standard-Smileys wiederherstellen und alle Zähler auf null setzen?', 'Zurücksetzen')) return;
      const n = usage(); Object.keys(n).forEach(m => { delete n[m]; });
      hidden().length = 0;
      emit('change', { reason: 'reset' });
      draw();
    };
  }
  const bean = {
    get defaults() { return [...defaults]; }, get usage() { return usage; }, get hidden() { return hidden; },
    get textview() { return textview; }, set textview(v) { textview = v || null; },
    get label() { return label; }, set label(v) { label = v || 'Smileys'; element.setAttribute('aria-label', label); },
    get items() { return [...items]; },
    count(before, after) {
      const n = usage(), diff = {};
      emojis(after).forEach(m => { diff[m] = (diff[m] || 0) + 1; });
      emojis(before).forEach(m => { diff[m] = (diff[m] || 0) - 1; });
      for (const [m, d] of Object.entries(diff)) {
        if (!d) continue;
        n[m] = Math.max(0, (n[m] || 0) + d);
        if (!n[m]) delete n[m];
        if (d > 0) { const gone = hidden(); for (let i = gone.length - 1; i >= 0; i--) if (gone[i] === m) gone.splice(i, 1); }
      }
    },
    refresh() { draw(); },
    // Ende (7.4): alles abgemeldet, die Leiste bleibt zu sehen
    disconnect() { presses.splice(0).forEach(p => p.disconnect()); Object.values(listeners).forEach(l => l.clear()); const reset = element?.querySelector?.('.reset'); if (reset) reset.onclick = null; },
    on(name, fn) { const h = listeners[name]; if (!h || typeof fn !== 'function') return () => {}; h.add(fn); return () => { h.delete(fn); }; },
  };
  if (!(element instanceof Element) || !Array.isArray(defaults) || typeof usage !== 'function' || typeof hidden !== 'function') {
    console.error('emojibar: element, defaults, usage oder hidden fehlt'); return bean; }
  element.dataset.adBean = 'emojibar';
  element.classList.add('ad-emojibar', 'emoji-row', 'strip');
  element.setAttribute('role', 'group'); element.setAttribute('aria-label', label);
  draw();
  return bean;
}

