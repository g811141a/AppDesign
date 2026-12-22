// Bean-Katalog (AppDesign katalog/, APD-140, seit 4.65.0) – AD-Bean `dateformatter` (Datumstexte, seit 5.19.0, APD-149 Stufe 4, R-10.7).
// Kennung, Bereich, Anlegen, Schnittstelle (properties, readOnly, methods, events) und Regeln wie in der Liste der AD-Beans (Designrichtlinie 15);
// checkBeans (R-1.13, tests/doku.mjs) vergleicht beides. Wer die Bean ändert, zieht diese Datei in derselben AppDesign-Version nach.
// demo(el, log) baut ‚Ausprobieren‘ mit der echten Bean aus v5/ und gibt eine Abmelde-Funktion zurück.
// Geprüft in tests/katalog.mjs (APD-149/S-80).
'use strict';
catalogBean({
  id: 'dateformatter', name: 'Datumstexte', area: 'Dienste', icon: 'calendar', since: '5.19.0', section: '10',
  abstract: 'Schreibt Datum und Uhrzeit überall gleich, in der Zeitzone des Geräts. Mit Tagen rechnet die App selbst.',
  create: 'AD.dateformatter',
  properties: [], readOnly: [],
  methods: [['string(date, style, { separator })', 'Text zum Datum. date: JJJJ-MM-TT, Zeitpunkt in ms oder Date; ohne gültiges Datum leer. style: date, dayMonth, weekday, full, time, dateTime, file oder fileTime. separator steht bei dateTime zwischen Datum und Uhrzeit, sonst ‚ um ‘.']],
  events: [],
  rules: [['R-10.7', 'Schreibweisen'], ['R-1.13', 'AD-Beans']],
  history: [['5.19.0', 'Neu als AD-Bean (APD-149 Stufe 4); ersetzt fünf Stellen in ui.js und fünf Funktionen im Reiselogbuch.']],
  howTo: 'Ein anderes Datum wählen – alle Formen ändern sich',
  demo(el, log) {
    const STYLES = ['date', 'dayMonth', 'weekday', 'full', 'time', 'dateTime', 'file', 'fileTime'];
    el.innerHTML = '<div class="bk-felder"><div><span id="bkDfBox"></span></div></div><div class="ilist" id="bkDfList"></div>';
    const show = value => { el.querySelector('#bkDfList').innerHTML = STYLES.map(s => `<div class="irow bk-zeile"><span class="t"><b>${AD.esc(AD.dateformatter.string(value ? `${value}T14:07` : '', s) || '–')}</b><small>${s}</small></span></div>`).join(''); };
    const p = AD.createDatepicker(el.querySelector('#bkDfBox'), { value: '2026-03-05', id: 'bkDfDate', label: 'Datum' });
    show(p.value);
    return p.on('change', ({ value }) => { show(value); log('string', AD.dateformatter.string(value, 'full') || 'leer'); });
  },
});
