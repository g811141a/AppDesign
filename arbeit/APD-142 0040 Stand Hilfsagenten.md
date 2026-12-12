# APD-142 0040 – Stand Hilfsagent (Bau AppDesign 5.11.0 mit Reiselogbuch 3.68.0, AD-Beans `storage` und `backup`)

## Erledigt
- Designrichtlinie allgemein im freigegebenen Wortlaut (APD-142/J-11): 1, 14 (Schnittstelle von ui.js), Liste in 15 (Zeilen `storage`, `backup` nach
  `serviceworker`), 15.4 (Satz zum Speicher), 15.18 (Satz ‚Änderungen verwerfen‘ angehängt, eigene Zeile), 15.19 Technisch.
- `v5/ui.js`: AD-Beans `storage` (`createStorage`, `AD.storage` = erstes Exemplar der Seite) und `backup` (`createBackup`) nach der Schnittstelle;
  `createSync` mit `stamps(item)` und `restoreStamps(item, stamps)`; Darstellung und Glas über `AD.storage` (W-1, ohne storage ‚auto‘, Glas ein);
  `backupMenuEntries` und `glassFromBackup` entfallen; Kopfkommentar angepasst.
- `v5/schnittstelle.json`: app + `createBackup`, `createStorage`, `storage`; − `backupFileOf`, `backupLastText`, `backupMenuEntries`, `backupTileHtml`,
  `backupToday`, `glassFromBackup`, `readBackup`; pruefungen + `backupFileOf`, `backupTileHtml`, `readBackup` (nutzen pruefseite.mjs, backup.mjs, Katalog-Fuß).
- Vorlage: storage + backup, `store.save()`, Erinnerung nach ‚HTML‘ (`backup.remind`), `store.noteItem()` im Mehr-Menü, kein `importFile`, kein persist.
- Reiselogbuch `index.html`: storage + backup wie im Wortlaut (`save()` bleibt als Hülle `store.save()`), `sync.stamps`/`sync.restoreStamps`, kein
  `importFile`, `localStorage`, `SYNC_STAMPS`, `storagePersistent`, `saveBackup`, `showBackupReminder`, `backupFile`.
- Katalog: `katalog/index.html` legt `storage` an (adkatalog.v1, übernimmt das alte Format), lädt `storage.js` und `backup.js` (neu).
- Prüfungen geschrieben: APD-142/T-1, APD-142/T-2 (`katalog.mjs`), APD-142/T-7, APD-142/T-12 (`backup.mjs`: `checkBackupGeraet`, `checkSpeicherVoll`, Hilfe `backupLaden`),
  APD-142/T-8 (RLB `backup-regeln.mjs`), APD-142/T-13 (RLB `start-regeln.mjs`), APD-142/T-14 (`start.mjs` `checkPersist`, aus `start-regeln.mjs`), APD-142/T-15 (`pruefseite.mjs`
  `vorlageBackup`, Teil werte, mit Gegenproben werte:speicher, werte:geraet), APD-142/T-16 (`schnittstelle.mjs` `backupNurBean`, `keinGlobalesDb`, Gegenproben
  schnittstelle:backup, schnittstelle:globaldb). Mindestseite ohne `db`/`save`.
- RLB-Prüfungen an die Schnittstelle angepasst: `mergeData(` → `sync.merge(`, `backupFile()` → `AD.backupFileOf('Reiselogbuch', db)`,
  `localStorage.setItem(…); lastSnap = snapshot(…)` → `store.replace(db)` (ablauf-abgleich*, -fremdtext, -glas, -jahre, -sperre, -verwerfen-abgleich,
  -zuletzt-geloescht).
- `node werkzeug/veroeffentlichen.mjs fassung` gelaufen.

## Gegen den alten Stand (Reiselogbuch 3.67.0, Vorlage und ui.js wie 5.10.0; neue Prüfdateien vorher in fassung/5.11.0/tests kopiert), Chromium
- `backup-regeln`: 1 Fehler – nur APD-142/T-12 ‚AD.storage.save() ergibt "AD.storage fehlt"‘; APD-142/T-7, APD-142/T-8 und der Teil von APD-142/T-12 über die Oberfläche grün.
- `start-regeln`: alles in Ordnung (APD-142/T-13 alter Schlüssel, APD-142/T-14 persist – das Verhalten gab es schon).
- `bausteine-pruefseite` (werte): 3 Fehler – Satz zum Speicher fehlt in der Vorlage, keine Erinnerung nach ‚HTML‘, AD.storage fehlt (APD-142/T-12); checkBackup
  der Vorlage (iPad quer, iPhone hoch) und APD-142/T-7 grün.
- APD-142/T-16 (Funktionen direkt auf die alten Dateien): rot – index.html 3.67.0: localStorage, readBackup, importFile, SYNC_STAMPS; Vorlage: localStorage,
  readBackup, importFile; ui.js: globales db und save().

## Gerade dran
- WebKit-Lauf (2 gleichzeitig) und Gegenproben von Hand (Kopie /home/user/gp, 1 gleichzeitig); danach bean-katalog Chromium noch einmal.

## Nächste Schritte
- AppDesign doku, schnittstelle, katalog, backup, abgleich, pruefseite, start; RLB 19 Dateien + hig (Chromium und WebKit); Gegenproben von Hand
  (APD-142/T-8, APD-142/T-10, APD-142/T-13, APD-142/T-14) und über lauf (pruefseite:speicher, :geraet, schnittstelle:backup, :globaldb).
- tests/README.md, README.md wo die geänderten Prüfungen beschrieben sind.

## Prüfungen (neuer Stand)
- Vorlauf (RLB, Chromium): version-regeln, schnittstelle-regeln grün; doku-regeln 7 Fehler – nur Texte der Hauptsitzung (CHANGELOG /0, Wortlaut-Datei
  T-1/T-2 ohne Elternnummer, Versionsgeschichte Designrichtlinie, backlog.mjs APD-142, APD-148). Dabei behoben: checkKatalog las Ereignisse mit Klammern
  (`load` (`{ choice }`) → ‚choice‘) – jetzt ohneKlammern wie die anderen Spalten.
- Chromium (werkzeug/out/neu1): alle grün – hig hell, dunkel, dunkel Text 53; ablauf-wischen iPad, iPhone, Zuletzt; ablauf-zuletzt-geloescht,
  bausteine-pruefseite werte, start-regeln, backup-regeln, ablauf-abgleich, -abgleich-faelle, -abgleich-ui, -backup-kachel, -verwerfen-abgleich, -glas,
  -fremdtext, -sperre, -p120 (alle 6 Teile), -markierung-menues, -seitenleiste-kontextmenue, -iphone, -jahre, -gesamt, -preis-km, -texte-ablaeufe,
  regeln-ablauf, abgleich-regeln – außer bean-katalog (4 Fehler: Fehler der neuen Prüfung – Protokollzeile hat ‚ · Zusatz‘, includes statt startsWith;
  behoben, Lauf folgt).
- `node tests/schnittstelle.mjs ../ReiseLogBuch` (ohne Browser): alles in Ordnung; Gegenproben backup und globaldb rot wie erwartet.
