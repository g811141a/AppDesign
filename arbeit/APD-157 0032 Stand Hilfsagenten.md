# APD-157 – Stand Hilfsagent (Sitzung 0032)

Stand 10.12.2026 · Auftrag: Möglichkeit a, Testfall-Liste APD-157/T-1 bis APD-157/T-12 (`arbeit/APD-157 0032 Möglichkeiten und Testfall-Liste.md`)

## Erledigt

- Prüfumgebung: Playwright 1.56.1 in `ReiseLogBuch/tests`, Chromium-Verweise 1194 → 1243.
- Nachstellen (WebKit, 4 gleichzeitig, gegen den unveränderten Stand) – `arbeit/APD-157 0032 Nachstellen.txt`: `ablauf-markierung-menues` 3 von 5 rot
  (Zwischenmaß des Mehr-Menüs), `hig (Text 23)` 0 von 6, `ablauf-blatt (iPhone)` 0 von 4, `ablauf-drehen-iphone` 0 von 6.
- AppDesign `tests/hig.mjs`: `measurePage` prüft im selben Aufruf (Bild), dass keine Animation läuft, misst alle Grundregeln in diesem Aufruf;
  `measure()` höchstens 3 Versuche; `createCheck({ frameCheck })`, `measure(…, { beforeMeasure })`.
- AppDesign `tests/pruefseite.mjs`: `checkMeasureAfterSettle` (APD-157/T-3, Teil ‚menue‘), Gegenprobe `noFrameCheck` (APD-157/T-4).
- AppDesign `tests/pruefe.mjs`: `rotateTo` (dreht, wartet auf resize mit der neuen Größe und Lage über zwei Bilder gleich); Gegenproben `menue300` (APD-157/T-2) und
  `drehsprung` (APD-157/T-8) in `GEGENPROBEN_MASSE`.
- AppDesign `tests/lauf.mjs`: `--jobs` Standard Kerne − 1 (APD-157/T-10).
- AppDesign `werkzeug/veroeffentlichen.mjs`: rote Prüfläufe je Version (`werkzeug/out/rote-prueflaeufe.json`), Sperre nach zwei roten
  (APD-157/T-11, APD-157/T-12).
- Reiselogbuch: `ablauf-markierung-menues.mjs` und `ablauf-drehen-iphone.mjs` auf Warten auf den Zustand umgestellt.

## Gerade dran

- APD-157/T-9 zweiter Anlauf (je 5× WebKit unter Volllast, ab 13:09). Der erste Anlauf (12:48) war rot: ablauf-markierung-menues 3 von 5 trotz
  Messen im selben Aufruf. Ursache belegt (Diagnose): WebKit listet die Animation unter Volllast schon als ‚finished‘, Maße und transform stehen aber noch
  auf dem letzten gezeichneten Bild (Menü 79 px, scale 0,23, finished/657 ms). Seitdem gilt eine beendete Animation ohne fill, die noch in
  getAnimations() steht, als laufend (`ANIMATION_ACTIVE`, ruhe, rotateTo, measurePage). Danach 4 gleichzeitig nur ablauf-markierung-menues: 0 von 8 rot
  (vorher 7 von 8).

## Nächste Schritte

1. APD-157/T-9 auswerten; dazu allein und Chromium.
2. Bericht.

## Prüfungen mit Ergebnis

| Prüfung | Ergebnis |
|---|---|
| `node tests/lauf-selbsttest.mjs` (mit APD-157/T-10) | grün |
| APD-157/T-1, APD-157/T-7 allein (`--jobs 1`), Chromium und WebKit | grün; ablauf-drehen-iphone Chromium M-12 wackelt (auch im alten Stand 1 von 10 allein) |
| Gegenproben `--gegenprobe masse --nur menue300,drehsprung` (APD-157/T-2, APD-157/T-8) | alle 4 Läufe rot mit der passenden Meldung |
| `bausteine-pruefseite` Teil menue, Chromium und WebKit allein (mit APD-157/T-3) | grün (2:42 bzw. 2:46) |
| Gegenprobe `--gegenprobe pruefseite --nur noFrameCheck` (APD-157/T-4) | beide Läufe rot mit der passenden Meldung |
| Kurzprobe APD-157/T-3/T-4 je 3× je Browser | mit Prüfung kein Fund; ohne: ‚R-4.9 Menü 68 px breit statt 340‘ |
| `werkzeug/veroeffentlichen-selbsttest.mjs` | APD-157/T-11 und APD-157/T-12 grün; rot nur APD-5/E-1 (Doku-Stand der Hauptsitzung) und APD-162/F-1 (App vorbereitet, CHANGELOG 3.65.0 fehlt noch) |
| `doku-regeln` (Reiselogbuch) | rot – Texte der Hauptsitzung in Arbeit (CHANGELOG /0, BACKLOG doppelt, Versionsgeschichte Designrichtlinie, P-134) |
| `version-regeln` (Reiselogbuch) | grün |
