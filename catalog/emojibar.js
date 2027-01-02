// Bean-Katalog (AppDesign catalog/, APD-140, seit 4.65.0) – AD-Bean `emojibar` (Smiley-Leiste, seit 5.19.0, APD-149 Stufe 5).
// Kennung, Bereich, Anlegen, Schnittstelle (properties, readOnly, methods, events) und Regeln wie in der Liste der AD-Beans (Designmodell 15);
// checkBeans (R-1.13, tests/doku.mjs) vergleicht beides. Wer die Bean ändert, zieht diese Datei in derselben AppDesign-Version nach.
// demo(el, log) baut ‚Ausprobieren‘ mit der echten Bean aus v5/ und gibt eine Abmelde-Funktion zurück.
// Geprüft in tests/katalog.mjs (APD-149/S-90 bis APD-149/S-95): Leiste #bkEmoji, Feld #bkEmojiText, Stand #bkEmojiStand, Schaltflächen #bkEmojiCount, #bkEmojiRefresh.
'use strict';
catalogBean({
  id: 'emojibar', name: 'Smiley-Leiste', area: 'Eingabe', icon: 'hand', since: '5.19.0', section: '8, 15.12',
  abstract: 'Schnellauswahl von Smileys über einem Textfeld: antippen fügt ein, 1 s drücken entfernt aus der Leiste, ↺ stellt die Standard-Smileys wieder her. Oft benutzte stehen vorn; Zähler und entfernte Smileys gehören der App.',
  create: 'AD.createEmojibar(element, { defaults, usage, hidden, textview, label })',
  properties: [['defaults', '–', 'Pflicht: Smileys in Standardreihenfolge.'],
    ['usage', '–', 'Pflicht: Funktion, gibt das Objekt mit den Zählern der App.'],
    ['hidden', '–', 'Pflicht: Funktion, gibt die Liste der entfernten Smileys der App.'],
    ['textview', 'null', 'Die Bean textview, in die ein Tipp einfügt; null = nur select.'],
    ['label', "'Smileys'", 'Name der Leiste für VoiceOver.']],
  readOnly: [['items', 'Smileys in der gezeigten Reihenfolge.']],
  methods: [['count(before, after)', 'Zähler nach einer Textänderung anpassen; zeichnet nicht neu.'], ['refresh()', 'Neu zeichnen, die Lage der Leiste bleibt.']],
  events: [['select', 'Smiley angetippt – { symbol }.'], ['change', "Zähler oder entfernte Smileys geändert – { reason } 'remove' oder 'reset'; die App speichert."]],
  rules: [['R-3.5', 'Langes Drücken'], ['R-5.4', 'Auswahl-Kapsel und Wischzeile'], ['R-9.2', 'Backup laden'], ['R-1.13', 'AD-Beans']],
  history: [['5.19.0', 'Neu als AD-Bean (APD-149 Stufe 5); bis dahin im Reiselogbuch gebaut.']],
  howTo: 'Einen Smiley antippen – er steht im Feld · 1 s drücken – ‚Entfernen‘ oder ‚Abbrechen‘ · ↺ setzt zurück · ‚Zählen‘ übernimmt den Text in die Zähler, ‚Neu zeichnen‘ ordnet die Leiste danach.',
  demo(el, log) {
    const data = { usage: {}, hidden: [] };
    el.innerHTML = `<div class="step"><div id="bkEmoji"></div><textarea id="bkEmojiText" aria-label="Kommentar" placeholder="Smiley antippen, dann ein paar Worte dazu."></textarea>
      <div class="hint" id="bkEmojiStand"></div></div>
      <div class="bk-knoepfe bk-liste"><button type="button" id="bkEmojiCount">Zählen (count)</button><button type="button" id="bkEmojiRefresh">Neu zeichnen (refresh)</button></div>`;
    const ta = el.querySelector('#bkEmojiText'), textview = AD.createTextview(ta);
    AD.field.sizeToFit(ta);   // nur für v5/, siehe catalog/field.js
    const bar = AD.createEmojibar(el.querySelector('#bkEmoji'), { textview, label: 'Smileys Kommentar', usage: () => data.usage, hidden: () => data.hidden,
      defaults: ['🙂', '😊', '😉', '👍', '😋', '😌', '😏', '😳', '🤪', '🥶', '🤷🏻‍♂️', '☹️', '🤮', '🕗', '🍕', '🍔', '🥩', '🍷', '🍺', '☕️', '⭐️', '👎', '👌', '😕', '🚗', '🚆', '🚲', '🚢'] });
    let last = '';
    const show = () => { el.querySelector('#bkEmojiStand').textContent = `Zähler: ${Object.entries(data.usage).map(([m, n]) => `${m} ${n}`).join(', ') || 'leer'} · entfernt: ${data.hidden.join(' ') || 'keine'}`; };
    bar.on('select', ({ symbol }) => log('select', symbol));
    bar.on('change', ({ reason }) => { log('change', reason); if (reason === 'reset') last = ta.value; show(); });
    el.querySelector('#bkEmojiCount').onclick = () => { bar.count(last, ta.value); last = ta.value; log('count'); show(); };
    el.querySelector('#bkEmojiRefresh').onclick = () => { bar.refresh(); log('refresh', bar.items.slice(0, 5).join(' ')); };
    show();
  },
});
