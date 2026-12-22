// Bean-Katalog (AppDesign katalog/, APD-140, seit 4.65.0) – AD-Bean `datepicker` (Datumsfeld, seit 5.19.0, APD-149 Stufe 4, R-5.1).
// Kennung, Bereich, Anlegen, Schnittstelle (properties, readOnly, methods, events) und Regeln wie in der Liste der AD-Beans (Designrichtlinie 15);
// checkBeans (R-1.13, tests/doku.mjs) vergleicht beides. Wer die Bean ändert, zieht diese Datei in derselben AppDesign-Version nach.
// demo(el, log) baut ‚Ausprobieren‘ mit der echten Bean aus v5/ und gibt eine Abmelde-Funktion zurück.
// Geprüft in tests/katalog.mjs (APD-149/S-78): #bkDpDate, Bean in el.__datepicker.
'use strict';
catalogBean({
  id: 'datepicker', name: 'Datumsfeld', area: 'Eingabe', icon: 'calendar', since: '5.19.0', section: '8',
  abstract: 'Safaris Datumsfeld mit unserem Kalender-Icon. Es ist so breit wie das Datum, auch nach einer Änderung und mit größerer Schrift.',
  create: 'AD.createDatepicker(element, { … })',
  properties: [['value', "''", 'Das Datum als JJJJ-MM-TT; setzen meldet nichts.'], ['minimumDate', "''", 'Frühestes Datum.'], ['maximumDate', "''", 'Spätestes Datum.'],
    ['id', "''", 'Kennung des Eingabefelds.'], ['label', "''", 'Name für VoiceOver.']],
  readOnly: [['element', 'Das Eingabefeld.']],
  methods: [],
  events: [['change', 'Das Datum hat sich geändert oder ist leer – { value }.']],
  rules: [['R-5.1', 'Datums- und Zahlenfelder'], ['R-1.13', 'AD-Beans']],
  history: [['5.19.0', 'Neu als AD-Bean (APD-149 Stufe 4); ersetzt die eigene Lösung im Reiselogbuch und eine Klasse in design.css.']],
  howTo: 'Auf das Datum tippen und ein anderes wählen',
  demo(el, log) {
    el.innerHTML = '<div class="bk-felder"><div><span id="bkDpBox"></span></div></div>';
    const p = el.__datepicker = AD.createDatepicker(el.querySelector('#bkDpBox'), { value: '2026-03-05', id: 'bkDpDate', label: 'Datum' });
    return p.on('change', ({ value }) => log('change', value || 'leer'));
  },
});
