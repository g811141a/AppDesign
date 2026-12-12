# APD-142 Schritt 4 – Zwischenstand Bau AppDesign 5.11.0 mit Reiselogbuch 3.68.0

**Sitzung AppDesign 0040 · 12.12.2026** · Quellen: Bericht des Hilfsagenten (`arbeit/APD-142 0040 Stand Hilfsagenten.md`), `doku-regeln`, `schnittstelle.mjs`,
`veroeffentlichen.mjs stufe` dieser Sitzung.

## 1. Bau (Hilfsagent, fertig)

- **AppDesign `v5/ui.js`:** AD-Beans `storage` (`AD.createStorage`, Exemplar `AD.storage`) und `backup` (`AD.createBackup`), `createSync` mit `stamps` und
  `restoreStamps`; `ui.js` liest Darstellung und Glas aus `AD.storage` statt aus den globalen `db` und `save()`. Vorlage und Bean-Katalog nutzen beide Beans,
  neu `katalog/storage.js` und `katalog/backup.js`. Designrichtlinie im freigegebenen Wortlaut.
- **Reiselogbuch `index.html`:** 27 Zeilen dazu, 126 weg; Verhalten wie 3.67.0.
- **Prüfungen:** alle betroffenen grün in Chromium und WebKit (u. a. `hig` hell, dunkel, Text 53, `backup-regeln`, `start-regeln`, alle `ablauf-abgleich*`,
  `ablauf-backup-kachel`, `ablauf-verwerfen-abgleich`, `ablauf-glas`, `ablauf-p120`, `bausteine-pruefseite`, `bean-katalog`); kein Wackler. Jede neue Prüfung wird mit
  ihrer Gegenprobe rot.
- **Gegen den alten Stand:** APD-142/T-27, T-28, T-33, T-34 grün (das Verhalten gab es, die Prüfung hält es jetzt fest); APD-142/T-32, T-35, T-36 rot.

## 2. Was ich danach berichtigt bzw. geschrieben habe

- **Doppelte Nummern (mein Fehler):** Die Testfall-Liste 0040 hieß zuerst APD-142/T-1 bis T-17 und die offenen Punkte APD-142/W-1 bis W-11 – APD-142/T-1 bis T-11 (Liste 0037) und
  APD-142/W-1 bis W-5 (0038) waren schon vergeben. Jetzt APD-142/T-21 bis T-37 und APD-142/W-21 bis W-31: in den Arbeitsdateien, im Backlog und nur in den
  Zeilen, die dieser Bau neu geschrieben hat. Die Nummern aus 0037/0038 bleiben unverändert. Beide neuen Gegenproben von `schnittstelle.mjs` danach nachgeprüft: rot wie erwartet.
- **Texte:** CHANGELOG AppDesign 5.11.0, CHANGELOG Reiselogbuch 3.68.0 mit den Testfällen P-138 (P-138/0 bis P-138/3), Backlog beider Repos (APD-142, APD-148 in
  ‚Erledigt‘, APD-148 aus ‚in Klärung‘ entfernt, P-138 unter ‚Auf iPad und iPhone prüfen‘), Versionsgeschichte der Designrichtlinie.
- **`doku-regeln`:** alles in Ordnung (vorher 7 Fehler aus den noch fehlenden Texten).
- **Stufe** (`veroeffentlichen.mjs stufe`): voll – AppDesign geändert, `sw.js` und Prüfdateien geändert.

## 3. Zwei Stellen, die seit dem Bau nicht mehr stimmen (Wortlaut zur Freigabe, 0 Nr. 29)

### 3a. Designrichtlinie 15.20 Offline, Punkt ‚Zeile‘

**Alt:**
> … ‚Offline – alles bleibt auf diesem Gerät‘ (`.offl` im Fuß aus `backupTileHtml()`, den die App immer setzt); …

**Neu:**
> … ‚Offline – alles bleibt auf diesem Gerät‘ (`.offl` im Fuß aus `tileHtml()` der AD-Bean `backup`, den die App immer setzt); …

### 3b. Reiselogbuch `CLAUDE.md`, Punkt ‚Bedienung im Code‘ (3.11.0 → 3.12.0, Zeile in `CLAUDE Versionsgeschichte.md`)

**Alt:**
> … Abgleich `createSync`; Schnittstelle zu ui.js `db.settings.appearance`, `save()`, `render()`, `onDialogOpen()`.

**Neu:**
> … Abgleich `createSync`; Speichern und Backup über die AD-Beans `storage` und `backup`; Schnittstelle zu ui.js `render()`, `onDialogOpen()` (Darstellung und Glas
> liest ui.js aus `storage`).

- **Empfehlung:** freigeben und noch in 5.11.0 aufnehmen. Beide Stellen sind nur Text. Der Prüflauf bleibt derselbe (Stufe voll, ein Lauf).
- **Wirkung:** Qualität + (keine veraltete Beschreibung in der Fassung 5.11.0) · Token klein · Zeit: `los` startet erst nach deiner Antwort.

## 4. Danach

`los` im Hintergrund, Stufe voll, mit dem Standard `--jobs` (Kerne − 1 = 3); zuletzt dauerte der volle Lauf 137:43. Danach der Bericht mit allen Testfällen P-138.
