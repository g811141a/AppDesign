// Bean-Katalog (AppDesign katalog/, APD-140, seit 4.65.0) – AD-Bean `validation` (Pflichtfelder prüfen, seit 5.26.0, APD-200).
// Kennung, Bereich, Anlegen, Schnittstelle (properties, readOnly, methods, events) und Regeln wie in der Liste der AD-Beans (Designrichtlinie 15);
// checkBeans (R-1.13, tests/doku.mjs) vergleicht beides. Wer die Bean ändert, zieht diese Datei in derselben AppDesign-Version nach.
// demo(el, log) baut ‚Ausprobieren‘ mit der echten Bean aus v5/. Geprüft in tests/katalog.mjs (APD-200/T-1 bis APD-200/T-4): #bkVaOpen öffnet das Fenster mit #bkVaTitle
// (#bkVaTitleWarn) und der Auswahl #bkVaKind (#bkVaKindWarn).
'use strict';
catalogBean({
  id: 'validation', name: 'Pflichtfelder prüfen', area: 'Eingabe', icon: 'list-checks', since: '5.26.0', section: '8, 15.11',
  abstract: 'Prüft die Angaben eines Fensters. Eine Meldung steht rot unter ihrem Feld, aber erst nach einer Eingabe; das Häkchen zeigt alle fehlenden Angaben und springt zur ersten. Ohne Änderung schließt es einfach.',
  create: 'AD.createValidation(root, { rules, unchanged })',
  properties: [['rules', '–', 'Pflicht: { Name: { fields, message, text, after } } – text ist eine Funktion → Meldung, leer = in Ordnung; after nennt eine Regel, deren Eingabe genügt.'],
    ['unchanged', '–', 'Funktion, true = nichts geändert, das Häkchen schließt ohne Prüfung.']],
  readOnly: [['isValid', 'Alles in Ordnung, ohne Meldungen zu zeigen.']],
  methods: [['validate()', 'Prüfen und Meldungen zeichnen; true = alles in Ordnung.'], ['touch(name)', 'Die Angabe wurde geändert, ihre Meldung darf erscheinen.']],
  events: [],
  rules: [['R-5.3', 'Fehlermeldungen'], ['R-4.4', 'Häkchen und x'], ['R-1.8', 'VoiceOver'], ['R-1.9', 'Bewegung reduzieren'], ['R-1.13', 'AD-Beans']],
  history: [['5.26.0', 'Neu als AD-Bean (APD-200); bis dahin in Reiselogbuch und Vorlage einzeln gebaut.']],
  howTo: 'Das Fenster öffnen, etwas schreiben und wieder löschen – die Meldung erscheint · das Häkchen zeigt auch die fehlende Auswahl · ist alles ausgefüllt, schließt es.',
  demo(el, log) {
    el.innerHTML = '<div class="bk-knoepfe bk-liste"><button type="button" id="bkVaOpen">Neuer Ausflug</button></div>';
    el.querySelector('#bkVaOpen').onclick = () => {
      let dirty = () => false;
      const h = AD.presentation.present('sheet', `<form method="dialog">${AD.dlgHead('Neuer Ausflug')}<div class="dlg-body"><div class="step"><label for="bkVaTitle">Titel</label>
        <input type="text" id="bkVaTitle" placeholder="z. B. Hafen"><div class="warn" id="bkVaTitleWarn" hidden></div></div>
        <div class="step"><label>Art</label><div class="chips">${AD.segmentedcontrol.html(['Wandern', 'Stadt', 'Strand'].map(x => `<button type="button" data-kind="${x}">${x}</button>`).join(''), { id: 'bkVaKind' })}</div>
        <div class="warn" id="bkVaKindWarn" hidden></div></div></div></form>`, { sourceItem: '#bkVaOpen', dirty: () => dirty() });
      const f = h.el.querySelector('#bkVaTitle'), kind = AD.segmentedcontrol.control(h.el.querySelector('#bkVaKind'), { attribute: 'kind' });
      dirty = () => Boolean(f.value || kind.selection.length);
      const form = AD.createValidation(h.el, { rules: { title: { fields: f, message: '#bkVaTitleWarn', text: () => f.value.trim() ? '' : 'Bitte einen Titel eingeben.' },
        kind: { message: '#bkVaKindWarn', text: () => kind.selection.length ? '' : 'Bitte mindestens eine Art wählen.' } } });
      kind.on('change', ({ value, selected }) => { log(selected ? 'gewählt' : 'abgewählt', value); if (selected) form.validate(); else form.touch('kind'); });
      h.on('dismiss', ({ returnValue }) => log('dismiss', returnValue === 'ok' ? `${f.value} · ${kind.selection.join(', ')}` : 'abgebrochen'));
    };
    return () => { el.innerHTML = ''; };
  },
});
