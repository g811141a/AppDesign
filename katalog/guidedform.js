// Bean-Katalog (AppDesign katalog/, APD-140, seit 4.65.0) – AD-Bean `guidedform` (Geführte Erfassung, seit 5.23.0, APD-139).
// Kennung, Bereich, Anlegen, Schnittstelle (properties, readOnly, methods, events) und Regeln wie in der Liste der AD-Beans (Designrichtlinie 15);
// checkBeans (R-1.13, tests/doku.mjs) vergleicht beides. Wer die Bean ändert, zieht diese Datei in derselben AppDesign-Version nach.
// demo(el, log) baut ‚Ausprobieren‘ mit der echten Bean aus v5/ und gibt eine Abmelde-Funktion zurück.
// Geprüft in tests/katalog.mjs (APD-139/T-1 bis APD-139/T-6, T-9): #bkGfOpen → Fenster mit #bkGfName, #bkGfPlace (Seite 1), #bkGfNote (Seite 2), #bkGfCode mit Meldung
// #bkGfWarn (Seite 3, nur mit #bkGfThird).
'use strict';
catalogBean({
  id: 'guidedform', name: 'Geführte Erfassung', area: 'Eingabe', icon: 'list-ordered', since: '5.23.0', section: '8, 15.10',
  abstract: 'Führt Seite für Seite durch ein vorhandenes Formular im Fenster. Gezeigt werden die vorhandenen Felder mit allem, was sie können; die Maske bleibt unverändert. Eine Übersicht zeigt, was ausgefüllt und was noch leer ist.',
  create: 'AD.createGuidedform(form, { pages, active })',
  properties: [['pages', '–', 'Pflicht: Liste der Seiten { title, hint, elements, when, value } – elements: Selektoren oder Elemente; when: Funktion, gibt es die Seite gerade; value: Funktion → Text für die Übersicht.'],
    ['active', 'aus', 'Geführte Ansicht ein oder aus, wie das Icon in der Kopfzeile.']],
  readOnly: [['index', 'Gezeigte Seite ab 0; −1 = Übersicht oder aus.'], ['count', 'Zahl der Seiten, die es gerade gibt.']],
  methods: [['next()', 'Weiter; nach der letzten Seite die Übersicht. Mit einem Fehler auf der Seite bleibt sie stehen.'], ['back()', 'Zurück; aus der Übersicht zur letzten Seite.'],
    ['show(index)', 'Zu einer Seite springen.'], ['overview()', 'Übersicht aller Seiten.']],
  events: [['change', 'Andere Seite – { index }.'], ['complete', '‚Fertig‘ in der Übersicht; danach steht wieder die Maske da.']],
  rules: [['R-1.8', 'VoiceOver'], ['R-1.12', 'Bewegung'], ['R-3.3', 'Jede Farbe hat eine Bedeutung'], ['R-4.5', 'Tastatur ohne Springen'], ['R-4.6', 'Fenster'], ['R-5.3', 'Fehlermeldungen'],
    ['R-5.5', 'Eingabetaste'], ['R-5.10', 'Automatisches Speichern'], ['R-1.13', 'AD-Beans']],
  history: [['5.23.0', 'Neu als AD-Bean (APD-139).']],
  howTo: '‚Im Fenster öffnen‘, oben das Icon ‚Geführt erfassen‘ antippen · ‚Weiter‘ bzw. ‚Überspringen‘ und ‚Zurück‘ · ‚Schritt 1 von 3‘ öffnet die Übersicht, eine Zeile springt zur Seite · auf der dritten Seite eine Ziffer eintippen – ‚Weiter‘ bleibt stehen · ‚Dritte Seite‘ vorher ausschalten',
  demo(el, log) {
    let third = true, guided = null;
    el.innerHTML = `<div class="bk-knoepfe"><button type="button" id="bkGfThird" aria-pressed="true">Dritte Seite</button> <button type="button" id="bkGfOpen">Im Fenster öffnen</button></div>`;
    el.querySelector('#bkGfThird').onclick = e => { third = !third; e.currentTarget.setAttribute('aria-pressed', String(third)); log('when', third ? 'dritte Seite ja' : 'dritte Seite nein'); };
    el.querySelector('#bkGfOpen').onclick = () => {
      const step = (n, id, label, html) => `<div class="step"><div class="step-head"><label for="${id}"><span class="step-num">${n}</span>${label}</label></div>${html}</div>`;
      const line = (id, placeholder, name = '') => `<input type="text" id="${id}" placeholder="${placeholder}"${name && ` aria-label="${name}"`}>`;
      const h = AD.presentation.present('sheet', `<form method="dialog">${AD.dlgHead('Ausflug')}<div class="dlg-body">
        ${step(1, 'bkGfName', 'Ziel', line('bkGfName', 'z. B. Hafen') + `<div style="margin-top:12px">${line('bkGfPlace', 'z. B. Sydney', 'Ort')}</div>`)}
        ${step(2, 'bkGfNote', 'Notiz', '<textarea id="bkGfNote" autocapitalize="sentences" placeholder="Etwas eingeben"></textarea>')}
        ${step(3, 'bkGfCode', 'Kennwort', line('bkGfCode', 'nur Buchstaben') + '<div class="warn" id="bkGfWarn" hidden></div>')}</div></form>`, { sourceItem: '#bkGfOpen' });
      const code = h.el.querySelector('#bkGfCode');
      code.oninput = () => AD.field.setError(code, h.el.querySelector('#bkGfWarn'), /\d/.test(code.value) ? 'Bitte nur Buchstaben eingeben.' : '');
      guided = AD.createGuidedform(h.el.querySelector('form'), { pages: [
        { title: 'Ziel', hint: 'Wohin geht es?', elements: ['#bkGfName', '#bkGfPlace'] },
        { title: 'Notiz', hint: 'Was ist geplant?', elements: ['#bkGfNote'] },
        { title: 'Kennwort', hint: 'Nur Buchstaben.', elements: ['#bkGfCode', '#bkGfWarn'], when: () => third }] });
      guided.on('change', ({ index }) => log('change', String(index)));
      guided.on('complete', () => log('complete'));
    };
    return () => { AD.presentation.stack.filter(h => h.kind === 'sheet').forEach(h => h.dismiss()); };
  },
});
