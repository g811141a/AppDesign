// Bean-Katalog (AppDesign catalog/, APD-140, seit 4.65.0) – AD-Bean `field` (Eingabefeld, Grundlage, seit 5.18.0, APD-136 Paket 2, R-5.2, R-5.3, R-5.5, R-5.6, R-5.11).
// Kennung, Bereich, Anlegen, Schnittstelle (properties, readOnly, methods, events) und Regeln wie in der Liste der AD-Beans (Designmodell 15);
// checkBeans (R-1.13, tests/doku.mjs) vergleicht beides. Wer die Bean ändert, zieht diese Datei in derselben AppDesign-Version nach.
// demo(el, log) baut ‚Ausprobieren‘ mit der echten Bean aus v5/ (eine für die ganze Seite) und gibt eine Abmelde-Funktion zurück.
// Geprüft in tests/katalog.mjs (APD-136/Y-23 bis Y-26): #bkFiLine, #bkFiText, #bkFiMode, #bkFiInsert → #bkFiNew, #bkFiOpen → Fenster mit #bkFiTitle (Pflichtfeld,
// Meldung #bkFiWarn) und #bkFiNote. Den Großbuchstaben am Zeilenanfang setzt die Bean nur in Fenstern.
'use strict';
catalogBean({
  id: 'field', name: 'Eingabefeld (Grundlage)', area: 'Eingabe', icon: 'pencil', since: '5.18.0', section: '8, 15.11',
  abstract: 'Was jedes Textfeld von selbst macht, auch ein später eingefügtes: ⓧ zum Leeren und danach Rückgängig, Cursor am Ende, Mitwachsen, Großbuchstabe am Zeilenanfang (im Fenster), keine doppelten Leerzeichen, ‚Fertig‘ auf der Eingabetaste – dazu die Fehlermeldung unter dem Feld.',
  create: 'ui.js legt die eine Bean der Seite an (AD.field)',
  properties: [['clearButtonMode', "'whileEditing'", "ⓧ, solange das Feld den Fokus hat und etwas drinsteht; 'never' = kein ⓧ auf der Seite. Für ein einzelnes Feld: data-noclear."]],
  readOnly: [['active', 'Das Textfeld mit dem Fokus oder null.']],
  methods: [['setError(fields, element, text)', 'Meldung in element zeigen, Felder rot umranden, für VoiceOver verknüpfen und einmal ansagen; leerer Text nimmt alles weg. Ergebnis: true, solange ein Fehler steht.'],
    ['focusFirstInvalid(root)', 'Zum ersten fehlerhaften Feld rollen und es aktivieren; false, wenn keins fehlerhaft ist.'],
    ['sizeToFit(field)', 'Ein mehrzeiliges Feld so hoch wie sein Inhalt – nur nötig, wenn die App den Text selbst setzt.']],
  events: [['clear', 'Das ⓧ hat ein Feld geleert – { field }.'], ['undo', 'Rückgängig hat den Text zurückgeholt – { field }.']],
  rules: [['R-5.2', 'Texteingabe'], ['R-5.3', 'Fehlermeldungen'], ['R-5.5', 'Eingabetaste'], ['R-5.6', 'ⓧ in Textfeldern'], ['R-5.11', 'Cursor am Ende'], ['R-1.13', 'AD-Beans']],
  history: [['5.19.1', 'ⓧ und Pfeil bleiben beim Berühren an ihrer Stelle; das ⓧ schreibt nicht mehr in die Zwischenablage (P-148).'], ['5.18.0', 'Neu als AD-Bean (APD-136 Paket 2): Umzug ohne neues Verhalten; ersetzt AD.autoGrow, AD.setFieldError und AD.focusFirstInvalid.']],
  howTo: 'In ein Feld tippen – rechts erscheint das ⓧ, danach das Rückgängig · ‚ⓧ in Textfeldern‘ schaltet es ab und wieder ein · ‚Feld einfügen‘: das neue Feld kann dasselbe · ‚Im Fenster öffnen‘: Titel leeren, Häkchen – die Meldung steht rot darunter',
  demo(el, log) {
    const f = AD.field, name = x => x.labels?.[0]?.textContent || x.id;
    const row = (id, label, input) => `<div><label for="${id}">${label}</label>${input}</div>`;
    const line = (id, value = '') => `<input type="text" id="${id}" autocapitalize="sentences" value="${value}" placeholder="z. B. Sydney">`;
    const text = (id, value = '') => `<textarea id="${id}" autocapitalize="sentences" placeholder="Etwas eingeben">${value}</textarea>`;
    el.innerHTML = `<div class="bk-felder">${row('bkFiLine', 'Einzeilig', line('bkFiLine', 'Sydney und Umgebung'))}${row('bkFiText', 'Mehrzeilig', text('bkFiText'))}<div id="bkFiPlace"></div></div>
      <div class="bk-knoepfe"><button type="button" id="bkFiMode" aria-pressed="true">ⓧ in Textfeldern</button> <button type="button" id="bkFiInsert">Feld einfügen</button>
      <button type="button" id="bkFiOpen">Im Fenster öffnen</button></div>`;
    f.sizeToFit(el.querySelector('#bkFiText'));   // nur für v5/: dort ist das leere Feld sonst zwei Zeilen hoch. Fällt weg, sobald der Katalog v6/ lädt
    const mode = el.querySelector('#bkFiMode');
    mode.onclick = () => { f.clearButtonMode = f.clearButtonMode === 'never' ? 'whileEditing' : 'never';
      mode.setAttribute('aria-pressed', String(f.clearButtonMode !== 'never')); log('clearButtonMode', f.clearButtonMode); };
    el.querySelector('#bkFiInsert').onclick = () => { el.querySelector('#bkFiPlace').innerHTML = row('bkFiNew', 'Später eingefügt', line('bkFiNew')); log('Feld eingefügt'); };
    el.querySelector('#bkFiOpen').onclick = () => {
      const h = AD.presentation.present('sheet', `<form method="dialog">${AD.dlgHead('Eintrag bearbeiten')}<div class="dlg-body">
        <div class="step"><label for="bkFiTitle">Titel</label>${line('bkFiTitle', 'Sydney')}<div class="warn" id="bkFiWarn" hidden></div></div>
        <div class="step"><label for="bkFiNote">Notiz</label>${text('bkFiNote')}</div></div></form>`, { sourceItem: '#bkFiOpen' });
      const title = h.el.querySelector('#bkFiTitle'), warn = h.el.querySelector('#bkFiWarn');
      const check = () => f.setError(title, warn, title.value.trim() ? '' : 'Bitte einen Titel eingeben.');
      title.oninput = title.onblur = check;
      h.el.querySelector('#dlgOk').onclick = e => { if (check()) { e.preventDefault(); f.focusFirstInvalid(h.el); } };
    };
    const off = ['clear', 'undo'].map(k => f.on(k, ({ field }) => log(k, name(field))));
    return () => { off.forEach(x => x()); f.clearButtonMode = 'whileEditing'; };
  },
});
