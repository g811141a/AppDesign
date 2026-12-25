// Bean-Katalog (AppDesign katalog/, APD-140, seit 4.65.0) – AD-Bean `autosave` (Automatisch speichern und verwerfen, seit 5.26.0, APD-199).
// Kennung, Bereich, Anlegen, Schnittstelle (properties, readOnly, methods, events) und Regeln wie in der Liste der AD-Beans (Designrichtlinie 15);
// checkBeans (R-1.13, tests/doku.mjs) vergleicht beides. Wer die Bean ändert, zieht diese Datei in derselben AppDesign-Version nach.
// demo(el, log) baut ‚Ausprobieren‘ mit der echten Bean aus v5/. Geprüft in tests/katalog.mjs (APD-199/T-1 bis APD-199/T-5): #bkAsOpen öffnet das Fenster mit #bkAsText,
// gespeicherter Stand in #bkAsStand.
'use strict';
catalogBean({
  id: 'autosave', name: 'Automatisch speichern', area: 'Eingabe', icon: 'save', since: '5.26.0', section: '8',
  abstract: 'Ein Fenster zum Erfassen speichert von selbst: alle 10 s, sobald die App in den Hintergrund geht, und mit dem Häkchen. ‚Änderungen verwerfen‘ stellt den Stand vom Öffnen her. Nur ansehen ändert nichts.',
  create: 'AD.createAutosave(sheet, { value, save, revert, interval })',
  properties: [['value', '–', 'Pflicht: Funktion → Inhalt der Maske (Text, Objekt oder null).'],
    ['save', '–', 'Pflicht: Funktion (value), schreibt in die Daten der App und speichert; false = hat nicht geklappt.'],
    ['revert', '–', 'Funktion, stellt die Daten vom Öffnen her.'],
    ['interval', '10000', 'Abstand in Millisekunden.']],
  readOnly: [['edited', 'Anders als beim Öffnen – für dirty von presentation.'], ['hasUnsavedChanges', 'Anders als zuletzt gespeichert.']],
  methods: [['save()', 'Jetzt speichern, z. B. vor dem Blättern; true, wenn gespeichert wurde.']],
  events: [['save', 'Gespeichert – { value }.'], ['revert', 'Verworfen.']],
  rules: [['R-5.10', 'Automatisch speichern'], ['R-4.4', 'Häkchen und x'], ['R-1.8', 'VoiceOver'], ['R-1.13', 'AD-Beans']],
  history: [['5.26.0', 'Neu als AD-Bean (APD-199); bis dahin im Reiselogbuch für jedes Fenster einzeln gebaut.']],
  howTo: 'Das Fenster öffnen und etwas schreiben – nach 10 s steht unter dem Titel ‚Automatisch gespeichert um …‘ · mit x und ‚Änderungen verwerfen‘ steht wieder der alte Text da · öffnen und schließen, ohne etwas zu ändern, speichert nichts.',
  demo(el, log) {
    let text = 'Hafen'; const show = () => { el.querySelector('#bkAsStand').textContent = `Gespeichert: ${text || 'nichts'}`; };
    el.innerHTML = '<div class="bk-knoepfe bk-liste"><button type="button" id="bkAsOpen">Notiz bearbeiten</button></div><p class="hint" id="bkAsStand"></p>';
    el.querySelector('#bkAsOpen').onclick = () => {
      const before = text; let draft = null;
      const h = AD.presentation.present('sheet', `<form method="dialog">${AD.dlgHead('Notiz')}<div class="dlg-body"><div class="step"><label for="bkAsText">Text</label>
        <textarea id="bkAsText" placeholder="Etwas eingeben">${AD.esc(text)}</textarea></div></div></form>`, { sourceItem: '#bkAsOpen', dirty: () => !!draft?.edited });
      const f = h.el.querySelector('#bkAsText');
      draft = AD.createAutosave(h, { value: () => f.value.trim(), save: v => { text = v; show(); return true; }, revert: () => { text = before; show(); } });
      draft.on('save', ({ value }) => log('save', value)); draft.on('revert', () => log('revert'));
    };
    show();
    return () => { el.innerHTML = ''; };
  },
});
