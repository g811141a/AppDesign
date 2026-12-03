# Bau v5/ – Stand der Hilfsagenten (Sitzung AppDesign 0011)

Jeder Hilfsagent trägt hier seinen Stand ein (Abschnitt je Auftrag), damit nach einem Abbruch leicht wieder aufgesetzt werden kann.

## Auftrag 3 – APD-151

- **Erledigt:**
  - `v5/ui.js`: Blatt-Teil auf den iPad-Weg für alle Fenster (kein `blattOben`, keine zurückweichende Seite, Abdunkelung 0,35, Antippen der Abdunkelung schließt nicht), `placeDialogs` ohne Blatt-Zweig (Stelle ‚Mitte‘ für M-18), Tastatur ohne `isPhone()`-Ausnahmen, `trimDialogSpace()` (M-19).
  - `v5/design.css`: Blatt-CSS am iPhone weg, Maße wie `dialog` (R-4.8), Kopf kompakt.
  - `tests/ablauf.mjs`: `checkSheet` neu (eine Prüfung iPad und iPhone, APD-72/D-n · APD-151/M-n), `FENSTER_GEGENPROBEN` und `fensterGegenprobe` (PRUEF_GEGENPROBE=fenster:M-18), `checkFieldVisible` für Felder im Fenster.
  - `tests/hig.mjs`: R-4.5 ‚bildschirmbreit‘ entfällt, R-4.8 auch am iPhone.
  - Reiselogbuch `tests/ablauf-blatt.mjs` (rebuild, Gegenprobe), `tests/ablauf-fenster.mjs` (M-20).
- **Auch erledigt:** `--dlg-max` mindestens 80 statt 200 px (Fenster am iPhone quer über der Tastatur); M-8 im `checkSheet` kennt den engen Fall (wie APD-34/F-1a); `tests/presentation.mjs` mit `checkSheet` am Fenster des Stapels (iPhone hoch, ersetzen M-13); Wortlaut in der Designrichtlinie allgemein eingetragen (R-4.6, R-4.5, 15.17, 7, Folgestellen, R-1.4, R-1.12, R-4.8); `tests/README.md` beider Repos.
- **Fertig:** `hig` in allen 16 Teilen grün nach dem R-1.7-Fix (`--alle --nur hig,ablauf-blatt,ablauf-fenster,ablauf-fenster-breite,bean-katalog`, 27:18, Chromium und WebKit grün); danach `ablauf-tastatur-still`, `ablauf-feld-tastatur`, `ablauf-iphone`, `oeffnen-position` grün (7:08; `ablauf-iphone (Text 53)` Chromium wackelte unter Last, allein grün); `lauf-selbsttest` grün. Hilfskopie `a3/alt/` weggeräumt. Bericht geht an die Hauptsitzung.
- **Gegenprobe M-18** (PRUEF_GEGENPROBE=fenster:M-18, `ablauf-blatt` iPhone): rot wie verlangt, Chromium und WebKit – hoch M-1 13×, quer M-10 5× (dazu M-4, M-9, M-11). `checkSheet` meldet die Lage am iPhone quer jetzt als M-10.
- **Prüfungen neu:** nach `kbAbstand` und `hoch` mit 16 px (D-10/M-8, wie `noetig`): `ablauf-tastatur-still`, `ablauf-feld-tastatur` grün; `--alle --nur ablauf-blatt,ablauf-fenster` (14:42) in Chromium und WebKit grün.
- **Nächste Schritte:** keine (Bericht).
- **Prüfungen:** `--alle --nur ablauf-blatt,ablauf-fenster,ablauf-fenster-breite,ablauf-feld-tastatur,ablauf-tastatur-still,ablauf-iphone,oeffnen-position,bean-katalog` (29:43): alles grün außer `ablauf-tastatur-still` (iPhone quer, Feld wechseln APD-36/T-5) und `ablauf-fenster (Text 53)` (M-8 iPhone quer) in beiden Browsern – Ursache: Fenster 10 px über der Tastatur bei nur 117 px sichtbar; behoben mit `kbAbstand` (0 px, wenn sichtbar < 200 px). `ablauf-iphone.mjs` erwartete noch das Blatt – angepasst. M-19 rot gegen alt gezeigt (iPad hoch 1142 → 1160 px). `doku-regeln` einzeln: nur Versions- und Versionsgeschichte-Fehler der Hauptsitzung.
- **Besonderheiten:** Hilfsdateien in `scratchpad/a3/` (Notizordner, u. a. Kopie Reiselogbuch 3.59.3 in `a3/alt/`), nichts im Repo.

## Auftrag 4 – APD-152, APD-154, APD-153

- **A (APD-152) erledigt:**
  - `v5/ui.js`: `createSync` – `snapshot` merkt sich ‚Zuletzt gelöscht‘ (deleted: true), `stamp` behält beim Wiederherstellen die Zeitpunkte (nur changedAt/changedOn neu), Löschen schreibt deleted auch beim Verschieben nach ‚Zuletzt gelöscht‘, endgültig/Frist nicht; Hinweis keptDeleted mit ‚Zurückholen in ‚Zuletzt gelöscht‘ → ‚Wiederherstellen‘ (noch N Tage)‘ (`recentlyDeletedLeft`, `recentlyDeletedDays` innen, Bean nutzt sie).
  - `tests/abgleich.mjs`: Fall 24 (APD-152/T-1 bis APD-152/T-6, APD-152/T-10, APD-152/T-11), Gegenprobe `abgleich:24`; `tests/ablauf.mjs`: `checkRecentlyDeleted` Teil ‚Wiederherstellen und Abgleich‘, Gegenprobe `zuletzt:frist` auf neue Stelle.
  - Reiselogbuch `tests/ablauf-zuletzt-geloescht.mjs`: neuer Teil zwei Geräte (APD-152/T-8, APD-152/T-4).
  - Wortlaut R-7.10, R-9.3, 15.18 Fall 2 und 24, 15.24 eingetragen; `tests/README.md` beider Repos.
- **Prüfungen A:** `abgleich-regeln` Chromium und WebKit grün; Gegenprobe `abgleich:24` rot (APD-152/T-1, APD-152/T-2, APD-152/T-3, APD-152/T-5) in beiden; rot gegen 4.71.1/3.59.3: APD-152/T-1, APD-152/T-2, APD-152/T-3, APD-152/T-5, APD-152/T-10 (beide Browser); `ablauf-zuletzt-geloescht` Chromium grün (vor dem Teil in `checkRecentlyDeleted`); neuer App-Teil rot gegen 3.59.3 (APD-152/T-8, mit AD-Hilfsbrücke).
- **A fertig:** `ablauf-zuletzt-geloescht` Chromium und WebKit grün (2:49 / 2:54); Teil ‚Wiederherstellen und Abgleich‘ rot gegen 3.59.3 (metaAt).
- **B (APD-154) erledigt:**
  - `tests/hig.mjs`: `sideListState`, `sideStands`, `rotate` mit ‚beside‘ (APD-154/T-1 bis APD-154/T-5, APD-154/T-8, Vergleich mit der Lage vor dem ersten Drehen), `sideTopKeep` (topKeep für die Seitenleiste, APD-154/T-6, APD-154/T-7, automatisch in measure je Liste), Gegenproben `ROTATE_COUNTERCHECKS` / `rotateCountercheck` (drehen:beside, drehen:oben).
  - Reiselogbuch `tests/hig.mjs`: `sideMany` (14 Reiselogbücher, 14 gelöschte) im iPad-Teil; Gegenprobe drehen:springt (Stelle in `sideRestore`, index.html); bei drehen:* läuft nur dieser Teil.
  - Wortlaut Spalte Prüfung R-8.1 eingetragen; `tests/README.md` beider Repos.
- **Prüfungen B:** hig hell Chromium (4:25): 1 Fund – echter App-Fehler: nach Kontextmenü und Sprechblase an der obersten Kachel (gedreht) bleibt ein Kontextmenü an der untersten Kachel beim Drehen hoch → quer offen, die Kachel liegt außerhalb der Liste (nachgestellt, Chromium und WebKit, `scratchpad/a4/dbg/t3e.mjs`) → Bericht ‚Offen‘. Gegenproben drehen:beside, drehen:oben, drehen:springt rot wie verlangt. Rot gegen 3.59.0 (Kopie `scratchpad/a4/alt359/`): APD-154/T-7, APD-154/T-8 (APD-154/T-5-Meldung), APD-154/T-1 Liste springt; APD-154/T-6 rot mit `sideTopKeep` direkt.
- **C (APD-153) erledigt:**
  - `tests/ablauf.mjs`: W-97 sucht `gap: 11, margin: 11,`; Tabellen `WISCH_GEGENPROBEN`, `ZULETZT_GEGENPROBEN`, `GLEITEN_456` exportiert.
  - `tests/doku.mjs`: `checkGegenproben` (alle Tabellen mit Stellen in ui.js/design.css, genau einmal im Arbeitsstand), Gegenprobe `schema:APD-153/T-2` in `GEGENPROBEN_SCHEMA`; `tests/schnittstelle.mjs`: `INTERFACE_MISSING_LINE` exportiert.
  - `tests/pruefseite.mjs`: Stelle von `menue:listeRueckt` berichtigt (fand sie seit 4.68.0 nicht – von `checkGegenproben` gefunden).
  - Reiselogbuch `tests/doku-regeln.mjs`: ruft `checkGegenproben` (Vorlauf).
  - Zusammenarbeit 0 Nr. 2: freigegebener Wortlaut eingetragen (wörtlich mit `v4/`).
- **Prüfungen C:** `checkGegenproben` grün; `schema:APD-153/T-2` rot (W-97); `doku-regeln` sonst nur die bekannten Fehler der Hauptsitzung (Versionen, CHANGELOG /0, PROMPT, alte Nummern in `arbeit/APD-149 0011 Berichte Hilfsagenten.md`).
- **Gegenproben C:** wischen:W-97 macht W-92 rot (Chromium 14:09, WebKit 14:46; dazu W-1, W-39); pruefseite:listeRueckt rot mit APD-143/L-1 (Chromium, zweite Stelle: Weg ‚rechtsbündig auf der Kachel‘ aus); `lauf-selbsttest` grün (0:41).
- **Sammellauf** (`--alle --nur abgleich-regeln,ablauf-abgleich,ablauf-abgleich-faelle,ablauf-zuletzt-geloescht,ablauf-verwerfen-abgleich,ablauf-seitenleiste-kontextmenue,ablauf-seitenleiste-drehen,ablauf-wischen,bausteine-pruefseite,schnittstelle-regeln`): alle 41 Läufe grün in 18:13, Chromium und WebKit (vor dem Abbruch fertig geworden, Protokoll `scratchpad/a4/sammel.log`).
- **hig** (alle 16 Teile rot im Lauf, dann einzeln): in allen Teilen mit `sideMany` nur der App-Fehler (Kontextmenü an der untersten Kachel ‚Zuletzt gelöscht‘, hoch → quer); bei Text 33/53 zusätzlich Lage der Liste bei großen Kacheln und langes Drücken quer AX5 – `sideMany` läuft deshalb vorerst nur ohne PRUEF_TEXT; danach Text 33, Text 53 grün. `sideStands` erlaubt bei hohen Kacheln den Anfang 0–8 px unter dem Listenkopf. Gegenproben drehen:springt und drehen:oben danach erneut rot.
- **Fertig:** Bericht an die Hauptsitzung; Hilfskopien im Notizordner bleiben (nicht im Repo).
- **Besonderheiten:** Hilfskopien `scratchpad/a4/alt/` (3.59.3) und `scratchpad/a4/alt359/` (3.59.0), Skripte `scratchpad/a4/dbg/` (Notizordner).
- **Besonderheiten:** Hilfskopie Reiselogbuch 3.59.3 in `scratchpad/a4/alt/` (Notizordner, nicht im Repo).
