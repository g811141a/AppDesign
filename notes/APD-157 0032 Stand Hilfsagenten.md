# APD-157 – Stand Hilfsagent (Sitzung 0032)

Stand 10.12.2026, 13:55 · Auftrag: Möglichkeit a, Testfall-Liste APD-157/T-1 bis APD-157/T-12 (`arbeit/APD-157 0032 Möglichkeiten und Testfall-Liste.md`) –
**fertig, Bericht an die Hauptsitzung**

## Erledigt

- Nachstellen (WebKit, 4 gleichzeitig, unveränderter Stand) – `arbeit/APD-157 0032 Nachstellen.txt`: `ablauf-markierung-menues` 3 von 5 rot
  (Zwischenmaß des Mehr-Menüs), `hig (Text 23)` 0 von 6, `ablauf-blatt (iPhone)` 0 von 4, `ablauf-drehen-iphone` 0 von 6.
- Ursache `ablauf-markierung-menues` (belegt, Diagnose unter Volllast): WebKit listet die Wachsen-Animation schon als ‚finished‘ (currentTime 646–671 ms),
  Maße und transform stehen noch auf dem letzten gezeichneten Bild (Menü 79/323/328 px, scale 0,23 bis 0,96); `ruhe()` fragte nur nach ‚running‘.
- AppDesign `tests/pruefe.mjs`: `ANIMATION_ACTIVE` (running, pending, beendet ohne fill und noch gelistet) in `ruhe()`; `rotateTo` (dreht, wartet auf
  resize der neuen Größe und Lage über zwei Bilder gleich); Gegenproben `menue300` (APD-157/T-2) und `drehsprung` (APD-157/T-8) in `GEGENPROBEN_MASSE`.
- AppDesign `tests/hig.mjs`: `measurePage` prüft im selben Aufruf (Bild), dass keine Animation läuft, misst alle Grundregeln in diesem Aufruf;
  `measure()` höchstens 3 Versuche; `createCheck({ frameCheck })`, `measure(…, { beforeMeasure })`.
- AppDesign `tests/pruefseite.mjs`: `checkMeasureAfterSettle` (APD-157/T-3, Teil ‚menue‘), Gegenprobe `noFrameCheck` (APD-157/T-4).
- AppDesign `tests/lauf.mjs`: `--jobs` Standard Kerne − 1 (APD-157/T-10). `werkzeug/veroeffentlichen.mjs`: rote Prüfläufe je Version
  (`werkzeug/out/rote-prueflaeufe.json`), Sperre nach zwei roten ohne `arbeit/* Ursache Prüflauf.md` mit der Version (APD-157/T-11, APD-157/T-12).
- Reiselogbuch: `ablauf-markierung-menues.mjs` (16 feste Pausen) und `ablauf-drehen-iphone.mjs` (8 von 9) auf Warten auf den Zustand umgestellt.
  `hig.mjs` und `ablauf-blatt.mjs` unverändert (nicht nachgestellt, nichts geraten).

## Gerade dran

- nichts (Bericht).

## Nächste Schritte (Hauptsitzung)

1. Texte (CHANGELOG mit APD-157/T-1 bis APD-157/T-12, Backlog), dann `los`.
2. Offen: `ablauf-blatt (iPhone)` APD-151/M-9 (Fazit, iPhone hoch hell) wackelt unter Last (Vermutung: Schritt je Bild bei seltenen Bildern);
   `ablauf-drehen-iphone` Chromium M-12 (Bild 1 Kopf 12 statt 10, auch im alten Stand).

## Prüfungen mit Ergebnis

| Prüfung | Ergebnis |
|---|---|
| `node tests/lauf-selbsttest.mjs` (mit APD-157/T-10) | grün |
| `bausteine-pruefseite` Teil menue, Chromium und WebKit allein (mit APD-157/T-3) | grün (2:42 bzw. 2:46) |
| Gegenprobe `--gegenprobe pruefseite --nur noFrameCheck` (APD-157/T-4) | beide Läufe rot mit der passenden Meldung |
| Kurzprobe APD-157/T-3 und APD-157/T-4 je Browser | mit Prüfung kein Fund; ohne: ‚R-4.9 Menü 68 px breit statt 340‘ |
| Gegenproben `--gegenprobe masse --nur menue300,drehsprung` (APD-157/T-2, APD-157/T-8) | alle 4 Läufe rot mit der passenden Meldung |
| 4 × `ablauf-markierung-menues` gleichzeitig, WebKit, je 2 Runden | vorher (nur measurePage) 7 von 8 rot, nachher 0 von 8 |
| APD-157/T-9 WebKit, 4 gleichzeitig, 5 Runden | markierung 0/5, hig Text 23 0/5, drehen 0/5 rot; blatt iPhone 1/5 rot (APD-151/M-9) |
| APD-157/T-9 allein WebKit und Chromium | alle vier grün |
| `werkzeug/veroeffentlichen-selbsttest.mjs` | APD-157/T-11 und APD-157/T-12 grün; rot nur APD-5/E-1 (Texte der Hauptsitzung) und APD-162/F-1 (App vorbereitet, Texte 3.65.0 fehlen) |
| `doku-regeln` (Reiselogbuch) | rot nur mit Texten der Hauptsitzung (CHANGELOG /0, BACKLOG doppelt, Versionsgeschichte Designrichtlinie, P-134 in der Testfall-Liste) |
| `version-regeln` (Reiselogbuch) | grün |
