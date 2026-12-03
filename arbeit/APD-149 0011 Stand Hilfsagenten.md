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
- **Gerade dran:** `hig` (16 Teile) war rot, nur R-1.7: das Fenster reichte am iPhone quer in die Aussparung (62 px). Behoben in `v5/design.css` (`--dlg-frei`: links und rechts mindestens die sicheren Ränder bzw. 12 px); R-4.8 in `masseStile` und `checkSheet` rechnet diese Grenze mit. Neuer Lauf `hig`, `ablauf-blatt`, `ablauf-fenster`, `bean-katalog`, `ablauf-fenster-breite` (`--alle`). `bean-katalog`, `ablauf-iphone`, `ablauf-fenster-breite`, `oeffnen-position` waren davor grün (beide Browser).
- **Gegenprobe M-18** (PRUEF_GEGENPROBE=fenster:M-18, `ablauf-blatt` iPhone): rot wie verlangt, Chromium und WebKit – hoch M-1 13×, quer M-10 5× (dazu M-4, M-9, M-11). `checkSheet` meldet die Lage am iPhone quer jetzt als M-10.
- **Prüfungen neu:** nach `kbAbstand` und `hoch` mit 16 px (D-10/M-8, wie `noetig`): `ablauf-tastatur-still`, `ablauf-feld-tastatur` grün; `--alle --nur ablauf-blatt,ablauf-fenster` (14:42) in Chromium und WebKit grün.
- **Nächste Schritte:** Gegenprobe M-18, `hig` im Hintergrund, Bericht.
- **Prüfungen:** `--alle --nur ablauf-blatt,ablauf-fenster,ablauf-fenster-breite,ablauf-feld-tastatur,ablauf-tastatur-still,ablauf-iphone,oeffnen-position,bean-katalog` (29:43): alles grün außer `ablauf-tastatur-still` (iPhone quer, Feld wechseln APD-36/T-5) und `ablauf-fenster (Text 53)` (M-8 iPhone quer) in beiden Browsern – Ursache: Fenster 10 px über der Tastatur bei nur 117 px sichtbar; behoben mit `kbAbstand` (0 px, wenn sichtbar < 200 px). `ablauf-iphone.mjs` erwartete noch das Blatt – angepasst. M-19 rot gegen alt gezeigt (iPad hoch 1142 → 1160 px). `doku-regeln` einzeln: nur Versions- und Versionsgeschichte-Fehler der Hauptsitzung.
- **Besonderheiten:** Hilfsdateien in `scratchpad/a3/` (Notizordner, u. a. Kopie Reiselogbuch 3.59.3 in `a3/alt/`), nichts im Repo.
