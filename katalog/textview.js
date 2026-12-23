// Bean-Katalog (AppDesign katalog/, APD-140, seit 4.65.0) – AD-Bean `textview` (Mehrzeiliges Textfeld, seit 5.19.0, APD-149 Stufe 4, R-5.2, R-4.5).
// Kennung, Bereich, Anlegen, Schnittstelle (properties, readOnly, methods, events) und Regeln wie in der Liste der AD-Beans (Designrichtlinie 15);
// checkBeans (R-1.13, tests/doku.mjs) vergleicht beides. Wer die Bean ändert, zieht diese Datei in derselben AppDesign-Version nach.
// demo(el, log) baut ‚Ausprobieren‘ mit der echten Bean aus v5/ und gibt eine Abmelde-Funktion zurück.
// Geprüft in tests/katalog.mjs (APD-149/S-83, APD-149/S-84): #bkTvText, #bkTvLine (Vorschlag), #bkTvEmpty (leere Zeile), #bkTvSymbol (Smiley); #bkTvOpen öffnet
// dasselbe im Fenster (#bkTwText, #bkTwLine, #bkTwEmpty, #bkTwSymbol), damit die neue Zeile unter dem Rand liegen kann.
'use strict';
catalogBean({
  id: 'textview', name: 'Mehrzeiliges Textfeld', area: 'Eingabe', icon: 'pencil', since: '5.19.0', section: '8',
  abstract: 'Vorschläge und Smileys in ein mehrzeiliges Textfeld setzen: ein Vorschlag kommt als neue Zeile ans Ende und ist danach zu sehen, ein Smiley steht neben anderen Smileys, sonst in einer neuen Zeile. ⓧ, Mitwachsen und Großbuchstabe kommen aus der Grundlage field.',
  create: 'AD.createTextview(textarea)',
  properties: [['text', 'Inhalt des Felds', 'Der Text; setzen lässt das Feld mitwachsen und meldet nichts.']],
  readOnly: [],
  methods: [['appendLine(text)', 'Vorschlag als neue Zeile nach der letzten, auch wenn der Cursor woanders steht; leerer Text hängt eine leere Zeile an, nie zwei.'],
    ['insertSymbol(symbol)', 'Smiley an der Stelle des Cursors: in einer leeren Zeile und hinter Smileys daneben, sonst in einer neuen Zeile.']],
  events: [['change', 'Der Text hat sich geändert, auch nach den beiden Methoden – { text }.']],
  rules: [['R-5.2', 'Texteingabe'], ['R-4.5', 'Eingabe bleibt sichtbar'], ['R-1.13', 'AD-Beans']],
  history: [['5.19.0', 'Neu als AD-Bean (APD-149 Stufe 4); bis dahin appendLine und insertEmoji im Reiselogbuch.']],
  howTo: 'Cursor irgendwo in den Text setzen, ‚Vorschlag‘ antippen – er steht als letzte Zeile · ‚Leere Zeile‘ zweimal antippen – es bleibt bei einer · Smiley antippen: neben Smileys, sonst in neuer Zeile · ‚Im Fenster öffnen‘: die neue Zeile rollt ins Bild',
  demo(el, log) {
    const html = p => `<textarea id="${p}Text" aria-label="Text" autocapitalize="sentences" placeholder="Etwas eingeben"></textarea>`;
    const buttons = p => `<button type="button" id="${p}Line">Vorschlag</button> <button type="button" id="${p}Empty">Leere Zeile</button> <button type="button" id="${p}Symbol">😋</button>`;
    const mount = (root, p) => {
      const t = AD.createTextview(root.querySelector(`#${p}Text`));
      t.on('change', ({ text }) => log('change', JSON.stringify(text)));
      [['Line', () => t.appendLine('Fahrt nach Sydney')], ['Empty', () => t.appendLine()], ['Symbol', () => t.insertSymbol('😋')]].forEach(([k, act]) => {
        const b = root.querySelector(`#${p}${k}`);
        b.addEventListener('mousedown', e => e.preventDefault());   // das Feld behält den Fokus, die Tastatur bleibt
        b.onclick = act; });
      return t;
    };
    el.innerHTML = `<div class="bk-felder"><div>${html('bkTv')}</div></div><div class="bk-knoepfe">${buttons('bkTv')} <button type="button" id="bkTvOpen">Im Fenster öffnen</button></div>`;
    mount(el, 'bkTv').text = 'Hafen am Morgen';
    el.querySelector('#bkTvOpen').onclick = () => {
      const h = AD.presentation.present('sheet', `<form method="dialog">${AD.dlgHead('Notiz')}<div class="dlg-body"><div class="step"><div class="bk-knoepfe">${buttons('bkTw')}</div>${html('bkTw')}</div></div></form>`,
        { sourceItem: '#bkTvOpen' });
      mount(h.el, 'bkTw').text = Array.from({ length: 30 }, (_, i) => `Zeile ${i + 1}`).join('\n');
    };
    return () => {};
  },
});
