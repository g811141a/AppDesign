# APD-142 – Stand des Hilfsagenten (Sitzung AppDesign 0026, Bau `serviceworker`)

Stand 05.12.2026 · AppDesign `vorbereitung-5.5.0`, Reiselogbuch `vorbereitung-3.63.0`

## Erledigt

- `v5/serviceworker.js` (AD-Bean `serviceworker`, `AD.createServiceWorker({ cache, fassung, files })`, nur lesen `timeout` 3000 und `stored`,
  `AD_VERSION`; Verhalten wie `sw.js` 3.62.0, Nachrichten wörtlich gleich; vor `put` `caches.has(cache)`)
- Reiselogbuch `sw.js` mit 5 Zeilen wie Muster Abschnitt 3
- `katalog/serviceworker.js` (Dienste, ohne ‚Ausprobieren‘; `katalog/index.html` zeigt bei einer Bean ohne `demo` den Abschnitt ‚Einbinden‘ mit `code`)
- `werkzeug/veroeffentlichen.mjs`: `vorbereiten` setzt `AD_FASSUNG` in `sw.js` (alter Aufbau weiter möglich) und `AD_VERSION` in `v5/serviceworker.js`;
  `fassungQuellen` (tests/version.mjs) nimmt `serviceworker.js` mit; Probe-Kopie ersetzt `fassung/X/` in `sw.js` schon bisher
- `tests/version.mjs` S-1, Gegenprobe S-2 (`version:fassung`); `checkFassungen` prüft `AD_VERSION` von `serviceworker.js`
- `tests/offline.mjs` S-4 (je Ansicht), S-5 (Update im Browser einmal + später Abruf mit der echten Bean in node:vm), Gegenprobe S-6 (`offline:S-6`)
- `tests/lauf.mjs`: `--gegenprobe offline` (neu, wie `version`)
- `tests/doku.mjs` `checkBeans` liest `serviceworker.js` (S-7), Anlegen ohne Rücksicht auf Groß/Klein; `checkKatalog` ‚Nur lesen‘ ohne Klammern
- `tests/schnittstelle.mjs`: `sw.js` darf nur `AD.createServiceWorker` (SW_NAMEN)
- `tests/katalog.mjs` Z-2: Bean ohne ‚Ausprobieren‘ zeigt ‚Einbinden‘
- `vorlage/index.html`: Kommentar mit den 5 Zeilen

- Selbsttest `veroeffentlichen-selbsttest.mjs`: V-1 und F-1 nachgezogen (AD_FASSUNG), neu APD-142/S-8 (AD_VERSION in `v5/serviceworker.js`)
- `tests/README.md` (S-1 bis S-9, Gegenproben `version:fassung`, `--gegenprobe offline`)
- Texte mit Nummern ohne Elternnummer behoben (doku-regeln war rot): `UEBERGABE.md` Z. 31, 34, 44, 75 (S-n → APD-142/S-n),
  `arbeit/APD-142 0023 Bericht 5.4.0.md` Z. 21, 22 (zwei Nummern der Reihe A ohne Elternnummer → mit APD-142/)

## Gerade dran

- fertig – Bericht an die Hauptsitzung

## Prüfungen bisher

- offline-regeln Chromium (alle Ansichten): ‚offline-regeln (chromium): alles in Ordnung‘
- S-4/S-5 (eine Ansicht) Chromium und WebKit grün; S-5 ohne `caches.has` von Hand rot (später Abruf), danach zurück
- Gegenprobe offline (S-6) Chromium: ‚alle 1 Läufe wurden rot – jeder mit der passenden Meldung‘
- version-regeln Chromium und WebKit: ‚alles in Ordnung‘; Gegenprobe version (G-1, S-2) beide Browser: ‚alle 4 Läufe wurden rot – jeder mit der passenden Meldung‘
- schnittstelle-regeln: ‚alles in Ordnung‘; doku-regeln: ‚alles in Ordnung‘ (nach der Textbehebung)
- bean-katalog Chromium und WebKit: ‚alles in Ordnung‘
- offline-regeln Chromium und WebKit (alle Ansichten, S-3 bis S-5): ‚alles in Ordnung‘; Gegenprobe offline beide Browser: ‚alle 2 Läufe wurden rot – jeder mit der passenden Meldung‘
- lauf-selbsttest: ‚alles in Ordnung‘
- veroeffentlichen-selbsttest: ‚alle Fälle grün‘ (79 Fälle, darunter APD-142/S-8, APD-164/V-1, APD-162/F-1)
- Prüfstufe: nur CACHE in sw.js geändert → Stufe Text; AD_FASSUNG geändert → voll (‚sw.js außerhalb von CACHE geändert‘)

## Auffällig

- Anlegen heißt `createServiceWorker` (Muster, Liste 15), die Regel W-72 verlangte `create<Kennung>` = `createServiceworker` – `checkBeans` vergleicht jetzt ohne Groß/Klein
- Liste 15 ‚Nur lesen‘ mit Klammern – `checkKatalog` entfernt sie jetzt wie bei Eigenschaften
- `CLAUDE.md` des Reiselogbuchs (Zeile 26) und `README.md` von AppDesign (Zeile 51) beschreiben noch die Dateiliste in `sw.js` – nicht geändert (Hauptsitzung)
