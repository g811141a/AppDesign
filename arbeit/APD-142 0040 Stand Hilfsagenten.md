# APD-142 0040 – Stand Hilfsagent (Bau AppDesign 5.11.0 mit Reiselogbuch 3.68.0, AD-Beans `storage` und `backup`)

## Erledigt
- Designrichtlinie allgemein im freigegebenen Wortlaut (APD-142/J-11): 1, 14 (Schnittstelle von ui.js), Liste in 15 (Zeilen `storage`, `backup` nach
  `serviceworker`), 15.4 (Satz zum Speicher), 15.18 (Satz ‚Änderungen verwerfen‘ angehängt, eigene Zeile), 15.19 Technisch.
- `v5/ui.js`: AD-Beans `storage` (`createStorage`, `AD.storage` = erstes Exemplar der Seite) und `backup` (`createBackup`) nach der Schnittstelle;
  `createSync` mit `stamps(item)` und `restoreStamps(item, stamps)`; Darstellung und Glas über `AD.storage` (APD-142/W-21, ohne storage ‚auto‘, Glas ein);
  `backupMenuEntries` und `glassFromBackup` entfallen; Kopfkommentar angepasst.
- `v5/schnittstelle.json`: app + `createBackup`, `createStorage`, `storage`; − `backupFileOf`, `backupLastText`, `backupMenuEntries`, `backupTileHtml`,
  `backupToday`, `glassFromBackup`, `readBackup`; pruefungen + `backupFileOf`, `backupTileHtml`, `readBackup` (nutzen pruefseite.mjs, backup.mjs, Katalog-Fuß).
- Vorlage: storage + backup, `store.save()`, Erinnerung nach ‚HTML‘ (`backup.remind`), `store.noteItem()` im Mehr-Menü, kein `importFile`, kein persist.
- Reiselogbuch `index.html`: storage + backup wie im Wortlaut (`save()` bleibt als Hülle `store.save()`), `sync.stamps`/`sync.restoreStamps`, kein
  `importFile`, `localStorage`, `SYNC_STAMPS`, `storagePersistent`, `saveBackup`, `showBackupReminder`, `backupFile`.
- Katalog: `katalog/index.html` legt `storage` an (adkatalog.v1, übernimmt das alte Format), lädt `storage.js` und `backup.js` (neu).
- Prüfungen geschrieben: APD-142/T-21, APD-142/T-22 (`katalog.mjs`), APD-142/T-27, APD-142/T-32 (`backup.mjs`: `checkBackupGeraet`, `checkSpeicherVoll`, Hilfe `backupLaden`),
  APD-142/T-28 (RLB `backup-regeln.mjs`), APD-142/T-33 (RLB `start-regeln.mjs`), APD-142/T-34 (`start.mjs` `checkPersist`, aus `start-regeln.mjs`), APD-142/T-35 (`pruefseite.mjs`
  `vorlageBackup`, Teil werte, mit Gegenproben werte:speicher, werte:geraet), APD-142/T-36 (`schnittstelle.mjs` `backupNurBean`, `keinGlobalesDb`, Gegenproben
  schnittstelle:backup, schnittstelle:globaldb). Mindestseite ohne `db`/`save`.
- RLB-Prüfungen an die Schnittstelle angepasst: `mergeData(` → `sync.merge(`, `backupFile()` → `AD.backupFileOf('Reiselogbuch', db)`,
  `localStorage.setItem(…); lastSnap = snapshot(…)` → `store.replace(db)` (ablauf-abgleich*, -fremdtext, -glas, -jahre, -sperre, -verwerfen-abgleich,
  -zuletzt-geloescht).
- `node werkzeug/veroeffentlichen.mjs fassung` gelaufen.

## Gegen den alten Stand (Reiselogbuch 3.67.0, Vorlage und ui.js wie 5.10.0; neue Prüfdateien vorher in fassung/5.11.0/tests kopiert), Chromium
- `backup-regeln`: 1 Fehler – nur APD-142/T-32 ‚AD.storage.save() ergibt "AD.storage fehlt"‘; APD-142/T-27, APD-142/T-28 und der Teil von APD-142/T-32 über die Oberfläche grün.
- `start-regeln`: alles in Ordnung (APD-142/T-33 alter Schlüssel, APD-142/T-34 persist – das Verhalten gab es schon).
- `bausteine-pruefseite` (werte): 3 Fehler – Satz zum Speicher fehlt in der Vorlage, keine Erinnerung nach ‚HTML‘, AD.storage fehlt (APD-142/T-32); checkBackup
  der Vorlage (iPad quer, iPhone hoch) und APD-142/T-27 grün.
- APD-142/T-36 (Funktionen direkt auf die alten Dateien): rot – index.html 3.67.0: localStorage, readBackup, importFile, SYNC_STAMPS; Vorlage: localStorage,
  readBackup, importFile; ui.js: globales db und save().

## Gerade dran
- fertig – Bericht an die Hauptsitzung.

## Nächste Schritte (Hauptsitzung)
- CHANGELOG (/0 mit App- und AppDesign-Version), Versionsgeschichte der Designrichtlinie 5.11.0, Backlog APD-142/APD-148 (backlog.mjs), Testfall-Nummern
  in der Wortlaut-Datei mit Elternnummer – das sind die übrigen Meldungen von doku-regeln.

## Prüfungen (neuer Stand)
- Vorlauf (RLB, Chromium): version-regeln, schnittstelle-regeln grün; doku-regeln 7 Fehler – nur Texte der Hauptsitzung (CHANGELOG /0, Wortlaut-Datei
  Nummern der Testfälle ohne Elternnummer, Versionsgeschichte Designrichtlinie, backlog.mjs APD-142, APD-148). Dabei behoben: checkKatalog las Ereignisse mit Klammern
  (`load` (`{ choice }`) → ‚choice‘) – jetzt ohneKlammern wie die anderen Spalten.
- Chromium (werkzeug/out/neu1): alle grün – hig hell, dunkel, dunkel Text 53; ablauf-wischen iPad, iPhone, Zuletzt; ablauf-zuletzt-geloescht,
  bausteine-pruefseite werte, start-regeln, backup-regeln, ablauf-abgleich, -abgleich-faelle, -abgleich-ui, -backup-kachel, -verwerfen-abgleich, -glas,
  -fremdtext, -sperre, -p120 (alle 6 Teile), -markierung-menues, -seitenleiste-kontextmenue, -iphone, -jahre, -gesamt, -preis-km, -texte-ablaeufe,
  regeln-ablauf, abgleich-regeln – außer bean-katalog (4 Fehler: Fehler der neuen Prüfung – Protokollzeile hat ‚ · Zusatz‘, includes statt startsWith;
  behoben, Lauf folgt).
- `node tests/schnittstelle.mjs ../ReiseLogBuch` (ohne Browser): alles in Ordnung; Gegenproben backup und globaldb rot wie erwartet.
- WebKit (werkzeug/out/neu1w, vor dem Abbruch): grün – hig hell; ablauf-wischen iPad, iPhone, Zuletzt; ablauf-zuletzt-geloescht, bausteine-pruefseite
  werte, bean-katalog, start-regeln, backup-regeln, ablauf-abgleich, -abgleich-faelle, -iphone, -jahre, -p120 (alle 6 Teile), -seitenleiste-kontextmenue,
  -markierung-menues, -gesamt, -texte-ablaeufe, regeln-ablauf. (Bei bausteine-pruefseite in WebKit meldete der Proxy 20 abgelehnte Verbindungen zu
  pruefseite.test:443 – die Prüfung war grün; Vermutung: Anfragen, die p.route in WebKit nicht abfängt.)

## Gegenproben (Chromium, werkzeug/out/gegenproben; von Hand in der Kopie /home/user/gp)
- APD-142/T-28a (load baut immer nur neu auf): backup-regeln rot – ‚nach Ersetzen wie beim Start (Rollstand 1555) – ist top 4325‘.
- APD-142/T-28b (load beginnt immer wie beim Start): backup-regeln rot – ‚nach Abgleichen bleibt die Ansicht – ist top 1555‘.
- APD-142/T-30 (sync.restoreStamps ohne Wirkung): ablauf-verwerfen-abgleich rot (V-1, V-2, V-3).
- APD-142/T-33 (ohne formerKeys): start-regeln rot (Seitenleiste leer, reiselogbuch.v1 ohne Reiselogbücher).
- APD-142/T-34 (storage fordert keinen dauerhaften Speicher an): start-regeln rot (persist() 0-mal, persisted() nicht gefragt, falscher Satz).
- APD-142/T-21, T-22 (replace speichert nicht; Kachel nicht gebunden): bean-katalog rot (3 Fehler).
- pruefseite:speicher (APD-142/T-32) rot; pruefseite:geraet (APD-142/T-27) rot (nach ‚Ersetzen‘ – nach ‚Abgleichen‘ bleibt lastBackup ohnehin, Fall 18).
- schnittstelle:backup und schnittstelle:globaldb (APD-142/T-36) rot.

## Nach dem Neustart (14:10 UTC)
- Chromium-Verweise aus CLAUDE.md standen noch; Playwright 1.56.1 in ReiseLogBuch/tests noch da.
- Chromium (out/neu2c): bean-katalog, start-regeln grün. WebKit (out/neu2w): hig dunkel, dunkel Text 53, ablauf-backup-kachel, -preis-km, -sperre,
  -glas, -abgleich-ui, -verwerfen-abgleich, -fremdtext, abgleich-regeln, bean-katalog, start-regeln grün.
- version-regeln WebKit grün, schnittstelle-regeln grün; doku-regeln 7 Fehler – nur Texte der Hauptsitzung (siehe Nächste Schritte).
- Wackler: keiner (jede Prüfung beim ersten Lauf grün; bean-katalog war wegen eines Fehlers der neuen Prüfung rot, nach der Korrektur grün).
