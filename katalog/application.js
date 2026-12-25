// Bean-Katalog (AppDesign katalog/, APD-140, seit 4.65.0) – AD-Bean `application` (App: Versionsprüfung, Versionszeile und Start; seit 5.4.0, APD-142/J-3).
// Kennung, Bereich, Anlegen, Schnittstelle (properties, readOnly, methods, events) und Regeln wie in der Liste der AD-Beans (Designrichtlinie 15);
// checkBeans (R-1.13, tests/doku.mjs) vergleicht beides. Wer die Bean ändert, zieht diese Datei in derselben AppDesign-Version nach.
// demo(el, log) baut ‚Ausprobieren‘ mit der echten Bean aus v5/ und gibt eine Abmelde-Funktion zurück. Ohne echten Service Worker (serviceWorker '')
// und ohne launch() – der Katalog wendet seine Darstellung selbst an.
'use strict';
catalogBean({
  id: 'application', name: 'App', area: 'Dienste', icon: 'settings', since: '5.4.0', section: '11',
  abstract: 'Was jede App beim Start gleich braucht: Sie prüft die geladene AppDesign-Fassung (Fenster ‚Neue Version wird geladen‘, auch wenn danach im Skript ein Fehler kommt), liefert die Versionszeile fürs Mehr-Menü und startet die App – Darstellung, Anfang der Seite, Service Worker. Liegt eine neue Version bereit, bietet sie unten ‚Neu laden‘ an.',
  create: 'AD.createApplication({ name, version, built, requires, serviceWorker })',
  properties: [['name', 'Pflicht', 'Name der App, z. B. Reiselogbuch.'], ['version', 'Pflicht', 'Version der App (APP_VERSION).'],
    ['built', "''", 'Erstellt am (APP_BUILT); leer = die Versionszeile ohne ‚erstellt am‘.'], ['requires', 'Pflicht', 'Benötigte AppDesign-Fassung (AD_NEEDED).'],
    ['serviceWorker', "'sw.js'", "Service Worker, den launch() anmeldet (nur unter https); '' = keiner, z. B. die Vorlage."]],
  readOnly: [['loaded', 'Geladene Fassung – { script, style } von ui.js und design.css.'], ['outdated', 'Wahr, wenn eine andere Fassung geladen ist als requires.'],
    ['update', 'Version, die bereitliegt, sonst leer – die Karte ‚Neue Version‘ bietet sie an.']],
  methods: [['reload()', 'Lädt die App neu; false, solange ein Fenster, Menü oder Eingabefeld offen ist.'], ['launch()', 'Start: Darstellung anwenden, history.scrollRestoration = manual, Service Worker anmelden (nur unter https, updateViaCache none).'],
    ['versionItem()', 'Eintrag fürs Mehr-Menü: { note: ‚<name> · Version … · erstellt am … · AppDesign …‘, longPress: true } – langes Drücken schaltet den Messmodus frei.']],
  events: [['mismatch', 'Das Fenster ‚Neue Version wird geladen‘ erscheint – { requires, loaded }.'], ['update', 'Eine neue Version liegt bereit – { version }.']],
  rules: [['R-10.3', 'Versionskopplung'], ['R-10.10', 'Neue Version anbieten'], ['R-1.5', 'Service Worker'], ['R-1.13', 'AD-Beans']],
  history: [['5.24.0', 'Karte ‚Neue Version‘ mit ‚Neu laden‘: update, reload() und das Ereignis update (APD-195).'],
    ['5.4.0', 'Neu als AD-Bean (APD-142 Schritt 1, Entscheidungen APD-142/J-3 und APD-142/J-4): Versionsprüfung, Versionszeile und Start aus dem Reiselogbuch und der Vorlage übernommen; ein Text zum Schließen für alle Apps.']],
  howTo: 'Oben steht die Versionszeile dieser Seite. ‚Andere Fassung‘ legt eine zweite Bean an, die AppDesign 0.0.0 verlangt – das Fenster ‚Neue Version wird geladen‘ geht auf und meldet mismatch.',
  demo(el, log) {
    const a = AD.createApplication({ name: 'Bean-Katalog', version: AD.AD_VERSION, requires: AD.AD_VERSION, serviceWorker: '' });
    const zeile = (titel, text) => `<div class="irow bk-zeile"><span class="t"><b>${AD.esc(titel)}</b><small>${AD.esc(text)}</small></span></div>`;
    el.innerHTML = `<div class="ilist">${zeile('Versionszeile (versionItem)', a.versionItem().note)}${zeile('Geladen (loaded)', `ui.js ${a.loaded.script} · design.css ${a.loaded.style}`)}` +
      `${zeile('Andere Fassung? (outdated)', a.outdated ? 'ja' : 'nein')}` +
      `<button type="button" class="irow" id="bkAnders"><span class="t"><b>Andere Fassung</b></span>${AD.ic('chevron-right')}</button></div>`;
    const ab = [];
    el.querySelector('#bkAnders').onclick = () => {
      const b = AD.createApplication({ name: 'Bean-Katalog', version: '1.0.0', requires: '0.0.0', serviceWorker: '' });
      ab.push(b.on('mismatch', ({ requires, loaded }) => log(`mismatch – braucht ${requires}, geladen ${loaded.script} / ${loaded.style}`)));
    };
    ab.push(a.on('mismatch', () => log('mismatch')));
    return () => ab.forEach(f => f());
  },
});
