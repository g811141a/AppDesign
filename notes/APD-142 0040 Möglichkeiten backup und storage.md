# APD-142 Schritt 4 mit APD-148 – AD-Beans `backup` und `storage`: Möglichkeiten und Testfall-Liste

**Sitzung AppDesign 0040 · 12.12.2026** · Grundlage: APD-142/J-2 (Schritt 4, Kennungen `backup` und `storage` bestätigt), APD-148,
`arbeit/APD-142 0022 Bestandsaufnahme.md` (B-15 bis B-19, B-83 bis B-86, Abschnitt 5 Schritt 4), Code Reiselogbuch 3.67.0 (`index.html`),
`v5/ui.js` 5.10.0, `vorlage/index.html`, Designrichtlinie 15.19, R-9.1 bis R-9.4.


> **Nummern (berichtigt in Sitzung 0040):** Die Testfall-Liste beginnt bei T-21 und die offenen Punkte des Wortlauts bei W-21, weil APD-142/T-1 bis T-11 (Liste 0037, `scrollanchor`) und APD-142/W-1 bis W-5 (0038) schon vergeben sind.

## 1. Ist-Stand (aus dem Code dieser Sitzung)

- **`ui.js` hat heute nur Einzelteile ohne Bean:** `backupFileOf`, `backupLastText`, `backupToday`, `backupTileHtml`, `backupMenuEntries`, `readBackup`,
  `shareFiles`, `shareResultText`, `glassFromBackup` (Z. 1493–1632, 589) und `createSync` (Z. 1675).
- **Den Ablauf schreibt die App selbst** – im Reiselogbuch und in der Vorlage fast Zeile für Zeile gleich:
  - **Speichern** (`index.html` Z. 301–321): `load()` mit `localStorage` (Schlüssel `reiselogbuch.v1`, beim ersten Start der alte `reisetagebuch.v1`),
    `save()` mit Zeitstempel (`sync.stamp`) und der Meldung ‚Speichern fehlgeschlagen‘, `db`, `lastSnap`. Vorlage Z. 74–84, gleiche Meldung.
  - **Dauerhafter Speicher** (Z. 2182–2186): `navigator.storage.persist()` beim Start, das Ergebnis `storagePersistent` steuert den Hinweis im Mehr-Menü
    (Z. 1311–1312). Vorlage Z. 444 ohne Hinweis.
  - **Backup erstellen** (Z. 2106–2135): `saveBackup` (Teilen, `lastBackup`, Neuaufbau, Fenster ‚Backup‘, Fokus auf ‚Mehr‘) und `showBackupReminder`
    (Erinnerung nach einer Ausgabe). Vorlage Z. 367–379 ohne Erinnerung.
  - **Backup laden** (Z. 2140–2174): eigenes `<input type="file">`, `readBackup` → `sync.ask` → Abgleichen oder Ersetzen → Gerätewerte behalten
    (`lastBackup`, `lastTrip`, Glas) → speichern → Neuaufbau → `sync.showResult`. Vorlage Z. 381–410.
  - **Zeitstempel nach ‚Änderungen verwerfen‘** (Z. 243–250, RLB-118): Die App kennt dafür innere Felder von `createSync` (`dayAt`, `metaAt`,
    `changedAt`, `changedOn`, B-17).
- **`ui.js` liest globale Namen der App:** `db.settings` und `save()` für Darstellung und Glas (Z. 7, 578–594) – ein Rest der alten Schnittstelle neben `AD`
  (Befund 0022).
- **Lücken in den Prüfungen** (grep in `AppDesign/tests` und `ReiseLogBuch/tests`):
  - Für ‚Speichern fehlgeschlagen‘ gibt es keine Prüfung.
  - Dass `lastBackup` beim Laden bleibt und welche Ansicht nach dem Laden kommt, prüft nach meiner Suche niemand.
  - Für die Übernahme des alten Schlüssels `reisetagebuch.v1` gibt es keine Prüfung.
  - Ob `persist()` angefordert wird, prüft niemand (geprüft wird nur der Text des Hinweises).
  - Den Backup-Ablauf der Vorlage prüft niemand: `tests/backup.mjs` nutzt nur das Reiselogbuch (`backup-regeln.mjs`); `pruefseite.mjs` prüft an der
    Vorlage nur Bausteine (`backupFileOf`, `backupTileHtml`, `readBackup`), nicht den Ablauf (nachgetragen beim Wortlaut, Sitzung 0040).
- **Verhalten bleibt gleich:** Schritt 4 ist ein Umzug ohne neues Verhalten (wie Schritt 2 und 3). Deshalb nur ein kurzer Apple-Abgleich:
  - 15.19 nennt die Vorbilder (HIG ‚Activity views‘ für das Teilen-Menü, ‚File management‘ für die Dateien-App).
  - Vorbild der Kennung `storage` ist die Web-Plattform (Web Storage, `navigator.storage`, Bestandsaufnahme B-19).
  - `backup` hat kein direktes Vorbild und ist nach der Aufgabe benannt (B-84).
  - R-9.1 bis R-9.4 gelten unverändert.

## 2. Möglichkeiten

### a) Zwei AD-Beans: `storage` für Laden und Speichern, `backup` für den ganzen Backup-Ablauf (Empfohlen)

- **Kann:** alles, was App und Vorlage heute tun. Dazu kommt:
  - `ui.js` liest die Daten über `storage` statt über die globalen Namen `db` und `save()`.
  - Die App kennt keine inneren Felder von `createSync` mehr.
  - Die Vorlage bekommt die Backup-Erinnerung und den Hinweis zum Speicher.
- **Einbau** (Entwurf, die Schnittstelle lege ich im nächsten Schritt fest):
  - **`storage`:** `AD.createStorage({ key, formerKeys, normalize, sync })`.
    - Nur lesen: `data`, `persisted`.
    - Methoden: `save()` (stempelt, schreibt, meldet ‚Speichern fehlgeschlagen‘ und gibt `false` zurück), `replace(data)` (nach ‚Ersetzen‘),
      `note()` (Hinweis fürs Mehr-Menü).
    - Fordert den dauerhaften Speicher selbst an, beim ersten Anlegen.
    - Es gibt eine Speicher-Bean je App; `ui.js` nutzt sie für Darstellung und Glas.
  - **`backup`:** `AD.createBackup({ app, storage, sync, list, perDevice })`. `perDevice` sind die Werte je Gerät, z. B. `['lastTrip']`;
    `lastBackup` und Glas kennt die Bean selbst.
    - Nur lesen: `last`, `today`.
    - Methoden: `create(anchor, { inBox })`, `open(anchor)` (eigene Dateiauswahl), `menuItems(anchor)`, `tileHtml(empty)`, `remind(box)`.
    - Ereignisse: `change` (nach einem Backup, die App baut die Liste neu) und `load` (`{ choice }`, die App baut wie heute die Ansicht bzw. den Start neu).
  - **`createSync` bekommt zwei Methoden** für RLB-118: `stamps(item)` und `restoreStamps(item, stamps)`.
  - Die gespeicherten Namen bleiben (R-9.2, Abschnitt 1 der Zusammenarbeit): `reiselogbuch.v1`, `settings.lastBackup`, Felder im Backup.
  - Die Vorlage nutzt beide Beans.
  - Dazu kommen die Katalogdateien `katalog/storage.js` und `katalog/backup.js`, zwei Zeilen in der Liste der AD-Beans (15) und die Abschnitte 15.19 und 11
    (Speicherhinweis).
- **Umfang** (Schätzung, nach Bestandsaufnahme Abschnitt 5):
  - `index.html`: rund 130 Zeilen weg.
  - Vorlage: rund 55 Zeilen weg.
  - `ui.js`: rund 110 Zeilen dazu. Die heutigen Einzelteile wandern in die Beans; was andere Teile nutzen (`shareFiles`, `shareResultText`), bleibt.
- **Neue Testfälle (automatisch):** 6 (Abschnitt 3: T-21, T-22, T-32, T-33, T-35, T-36). T-27, T-28 und T-34 erweitern vorhandene Prüfungen, die übrigen
  laufen unverändert.
- **Voller Prüflauf:** rund 2–3 min länger (Schätzung: zwei Katalog-Prüfungen, Speicher voll, alter Schlüssel und die Backup-Prüfung der Vorlage in
  Chromium und WebKit).
- **Wirkung:**
  - Qualität **+**: Backup und Speichern stehen an einer Stelle, die Vorlage und jede neue App erben sie. Die Lücken in den Prüfungen (Abschnitt 1) werden geschlossen.
    Der Rest der alten globalen Schnittstelle (`db`, `save()`) fällt weg.
  - Token **mittel**: ein Hilfsagent für Bau und Prüfen.
  - Zeit **mittel**: eine Version, Stufe voll.

### b) Eine AD-Bean `backup`, die auch Laden und Speichern übernimmt

- **Kann:** wie a, aber `load`, `save` und `persist` sind Teil von `backup`.
- **Umfang** (Schätzung): wie a, eine Katalogdatei weniger.
- **Wirkung:**
  - Qualität **±**: Speichern gehört nicht zum Backup. Die Darstellung und jede Eingabe brauchen `save()` auch ohne Backup, und die bestätigte Kennung
    `storage` (APD-142/J-2) bliebe leer.
  - Token und Zeit **mittel**, wie a.

### c) Nur `backup` jetzt (APD-148), `storage` später als eigener Schritt

- **Kann:** den Backup-Ablauf wie a. Laden, Speichern, `persist` und die globalen Namen in `ui.js` bleiben in der App.
- **Umfang** (Schätzung): `index.html` rund 95 Zeilen weg, `ui.js` rund 80 dazu, 4 neue Testfälle.
- **Wirkung:**
  - Qualität **±**: `backup` braucht `save()` und `db` der App. Die Schnittstelle von `backup` ändert sich mit `storage` ein zweites Mal, und dieselben
    19 Prüfdateien des Reiselogbuchs laufen zweimal betroffen.
  - Token **klein jetzt, insgesamt größer**.
  - Zeit **zwei Versionen statt einer**.

## 3. Testfall-Liste (für Möglichkeit a)

Gerät × Lage × Handlung × Daten. Nach jeder Handlung gelten die Grundregeln (`pruefe.mjs`).

| Nr. | Gerät, Lage | Handlung | Daten | Prüfung |
|---|---|---|---|---|
| T-21 | – | Bean `storage` im Katalog ausprobieren: anlegen mit eigenem Schlüssel, `save`, neu laden, `replace`, `note` | 3 Einträge | **neu** `katalog.mjs` – `storageAusprobieren` |
| T-22 | – | Bean `backup` im Katalog ausprobieren: Kachel, Menüeinträge, `create` (Fenster ✅), `open` (Abfrage) | 3 Einträge | **neu** `katalog.mjs` – `backupAusprobieren` |
| T-23 | iPad quer und hoch, iPhone | Backup erstellen über Kachel und Mehr-Menü: Teilen, Fenster ✅ bzw. ⚠️ bei Abbruch, Kachel weg ohne Bewegung, Fokus auf ‚Mehr‘, ‚Letztes Backup …‘ | leer, viele | vorhanden AppDesign `backup.mjs` über ReiseLogBuch `backup-regeln.mjs`, `ablauf-backup-kachel.mjs` |
| T-24 | iPad, iPhone | Backup-Erinnerung nach einer Ausgabe: Kasten im Hinweisfenster, ‚Backup erstellen‘ im Kasten, danach das Ergebnis statt der Erinnerung | viele | vorhanden `ablauf-p120.mjs` |
| T-25 | iPad, iPhone | Backup laden: Abfrage mit Zeitpunkt, Gerät, neuer/älter; Abbrechen ändert nichts; unlesbare Datei ⚠️ | viele | vorhanden `backup.mjs` (`backup-regeln.mjs`) |
| T-26 | iPad, iPhone | Abgleichen und Ersetzen mit Ergebnis und Abgleichbericht; Fälle 1–24 | viele | vorhanden `abgleich.mjs`, `ablauf-abgleich.mjs`, `ablauf-abgleich-faelle.mjs`, `ablauf-abgleich-ui.mjs` |
| T-27 | iPad, iPhone | Werte je Gerät bleiben beim Laden: `lastBackup`, zuletzt verwendetes Reiselogbuch, Glas | viele | vorhanden: Glas `ablauf-glas.mjs`, zuletzt verwendetes Reiselogbuch `start-regeln.mjs` (RLB-88 S7, S8); **erweitert** `backup.mjs`: `lastBackup` bleibt nach Abgleichen und Ersetzen (dafür fand ich keine Prüfung) |
| T-28 | iPad | Nach dem Laden: Abgleichen bleibt in der Ansicht, Ersetzen beginnt wie beim Start | viele | **erweitert** `backup-regeln.mjs` (dafür fand ich keine Prüfung) |
| T-29 | iPad | Backup einer älteren Version mit ‚Ersetzen‘ laden | Datei `alt-3.59.3.json` | vorhanden `backup.mjs` – `checkBackupAlt` (APD-145/T-8) |
| T-30 | iPad | ‚Änderungen verwerfen‘ nach automatischem Sichern stellt die Zeitstempel zurück (RLB-118), jetzt über `createSync.restoreStamps` | 1 Reiselogbuch | vorhanden `ablauf-verwerfen-abgleich.mjs` |
| T-31 | iPad, iPhone | Sperre, ‚Zuletzt gelöscht‘, fremder Text im Backup | viele | vorhanden `ablauf-sperre.mjs`, `ablauf-zuletzt-geloescht.mjs`, `ablauf-fremdtext.mjs` |
| T-32 | iPad | Speicher voll: `save` scheitert, Fenster ‚Speichern fehlgeschlagen‘ mit dem Text, Rückgabe `false`, Daten im Speicher unverändert | 1 Eintrag, `setItem` wirft `QuotaExceededError` | **neu** `backup.mjs` – `checkSpeicherVoll` (Gegenprobe: Meldung entfernt → rot) |
| T-33 | iPad | Erster Start mit dem alten Schlüssel `reisetagebuch.v1`: Daten werden übernommen und unter `reiselogbuch.v1` gespeichert | 2 Reiselogbücher | **neu** `start-regeln.mjs` – alter Schlüssel (Gegenprobe: `formerKeys` leer → rot) |
| T-34 | iPad | Dauerhafter Speicher: `persist()` wird beim Start genau einmal angefordert (nicht, wenn schon `persisted`); der Hinweis im Mehr-Menü folgt dem Ergebnis | `navigator.storage` nachgebildet | **erweitert** AppDesign `start.mjs` (Anforderung); Text vorhanden `ablauf-markierung-menues.mjs`, `ablauf-seitenleiste-kontextmenue.mjs` |
| T-35 | iPad, iPhone | Vorlage: Backup erstellen und laden wie T-23 und T-25 | 3 Einträge | **neu** `pruefseite.mjs` ruft `checkBackup` für die Vorlage auf |
| T-36 | – | Die App nutzt nur die Schnittstelle: kein `localStorage`, `readBackup`, `importFile`, `SYNC_STAMPS` in `index.html` und Vorlage; `ui.js` liest kein globales `db` und kein `save()` mehr | – | **neu** `schnittstelle.mjs` – `backupNurBean` (Gegenprobe: alter Block bleibt → rot); Liste ↔ `ui.js` ↔ Katalog `doku.mjs` – `checkBeans` (läuft ohnehin) |
| T-37 | iPad, iPhone | Darstellung und Glas umschalten, neu laden: Wert bleibt (jetzt über `storage`) | – | vorhanden `ablauf-glas.mjs`, Darstellung in `ablauf-markierung-menues.mjs` |

- **Gegenprobe für die Beans:**
  - Gerätewerte in `backup` nicht mehr zurückgesetzt → T-27 rot.
  - `restoreStamps` ohne Wirkung → T-30 rot.
  - Meldung in `storage.save` entfernt → T-32 rot.
- **Testfälle (User) am Gerät** (das kann nur das Gerät zeigen):
  - Backup über das Teilen-Menü in iCloud Drive sichern.
  - Das Backup am anderen Gerät mit ‚Abgleichen‘ laden.
  - Die Erinnerung nach einem PDF.
  - Verhalten wie Reiselogbuch 3.67.0.

## 4. Wie es weitergeht

1. Du wählst die Möglichkeit (Empfehlung a).
2. Ich lege die Schnittstelle beider Beans fest, dazu den Wortlaut für die Liste in 15, 15.19 und 11, zur Freigabe alt und neu (0 Nr. 29).
3. Danach kommt die Bau-Frage: AppDesign 5.11.0 mit Reiselogbuch 3.68.0, Stufe voll. Den Bau übernimmt ein Hilfsagent (Opus 5.5, Aufwand hoch,
   2-h-Erinnerung, 0 Nr. 30).

## 5. Entscheidung

- **APD-142/J-10 (Nutzer 12.12.2026, Sitzung AppDesign 0040, im Fenster):** Möglichkeit **a** – zwei AD-Beans `storage` und `backup`, zusammen mit
  APD-148. Nächster Schritt: Schnittstelle und Wortlaut (0 Nr. 29), dann Bau-Frage (0 Nr. 21).
