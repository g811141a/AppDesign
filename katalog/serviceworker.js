// Bean-Katalog (AppDesign katalog/, APD-140, seit 4.65.0) – AD-Bean `serviceworker` (Service Worker: Offline-Speicher und Netzmeldung; seit 5.5.0, APD-142).
// Kennung, Bereich, Anlegen, Schnittstelle (properties, readOnly, methods, events) und Regeln wie in der Liste der AD-Beans (Designrichtlinie 15);
// checkBeans (R-1.13, tests/doku.mjs) vergleicht beides. Wer die Bean ändert, zieht diese Datei in derselben AppDesign-Version nach.
// Ohne demo: die Bean läuft im Service Worker (v5/serviceworker.js, kein DOM) und hat nichts zum Ausprobieren – die Seite zeigt stattdessen unter
// ‚Einbinden‘ die sw.js der App (code; Muster arbeit/APD-142 0025 Muster serviceworker.md Abschnitt 3).
'use strict';
catalogBean({
  id: 'serviceworker', name: 'Service Worker', area: 'Dienste', icon: 'wifi-off', since: '5.5.0', section: '11, 15.20',
  abstract: 'Der gemeinsame Teil des Service Workers: Die App startet auch ohne Netz, holt eine neue Version sofort, wartet auf ein hängendes Netz höchstens 3 Sekunden und meldet der Seite, ob sie offline arbeitet. Die sw.js der App hat nur 5 Zeilen.',
  create: 'AD.createServiceWorker({ cache, fassung, files })',
  properties: [['cache', 'Pflicht', 'Name des Speichers mit der App-Version, z. B. reiselogbuch-3.63.0 – eine neue Version legt einen neuen Speicher an und löscht die alten.'],
    ['fassung', 'Pflicht', 'Pfad der eigenen Fassung (AD_FASSUNG), z. B. ../AppDesign/fassung/5.5.0/ – daraus kommen ui.js und design.css.'],
    ['files', 'Pflicht', 'Eigene Dateien der App, z. B. ./, index.html, manifest.json und die Icons.']],
  readOnly: [['timeout', 'Frist für das Netz: 3000 ms – danach kommt die App aus dem Speicher.'], ['stored', 'Alle Dateien im Speicher: files, dazu ui.js und design.css der eigenen Fassung.']],
  methods: [],
  events: [],
  rules: [['R-1.5', 'Offline'], ['R-10.3', 'Versionskopplung'], ['R-1.13', 'AD-Beans']],
  history: [['5.24.0', 'Nennt der Seite auf { version: ‚?‘ } die Version, die im Speicher bereitliegt (APD-195).'],
    ['5.5.0', 'Neu als AD-Bean in serviceworker.js der Fassung (APD-142, Muster AppDesign 0025): der gemeinsame Teil der sw.js des Reiselogbuchs bis 3.62.0 mit demselben Verhalten und denselben Nachrichten; ui.js und design.css nimmt die Bean selbst in den Speicher; nach einem Update bleibt kein alter Speicher stehen.']],
  howTo: 'Nichts zum Ausprobieren – die Bean läuft im Service Worker der App, nicht auf der Seite. So sieht die sw.js der App aus (Reiselogbuch 3.63.0); die Seite meldet sich mit { netz: ‚?‘ } bzw. { netz: ‚pruefe‘ } und bekommt { netz: ‚an‘ | ‚aus‘, id } zurück (15.20).',
  code: `// Offline-Speicher der App (R-1.5): der gemeinsame Teil kommt aus der festen Fassung – AD-Bean serviceworker (Designrichtlinie 11, 15).
const CACHE = 'reiselogbuch-3.63.0';
const AD_FASSUNG = '../AppDesign/fassung/5.5.0/';
importScripts(AD_FASSUNG + 'serviceworker.js');
AD.createServiceWorker({ cache: CACHE, fassung: AD_FASSUNG, files: ['./', 'index.html', 'manifest.json', 'icon-180.png', 'icon-512.png'] });`,
});
