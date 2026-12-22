# `field` und APD-166 – Stand (Sitzung AppDesign 0063)

**Zweig:** `bau-0063-field` in AppDesign (aus `vorbereitung-5.17.0`, 75a50dc) und ReiseLogBuch (aus `vorbereitung-3.74.0`, 5367eca). Texte: `arbeit/APD-136 field 0063 Textentwurf.md`.

## Fertig

- AD-Bean `field` mit Katalogseite, Vorlage und Reiselogbuch umgestellt.
- APD-166 in der Vorlage.

## Geprüft

| Was | Chromium | WebKit |
|---|---|---|
| Hörer in `ui.js`: gleiche Reihenfolge vor und nach dem Umzug (154) | ja | ja |
| APD-136/Y-29 gegen den Stand davor | rot, wie verlangt | läuft nur einmal |
| APD-136/Y-25 mit der Gegenprobe `katalog:kreuzAus` | rot, wie verlangt | nicht gelaufen |
| APD-136/Y-23 bis APD-136/Y-26, nur die Bean `field` | grün | grün |
| APD-166/T-1 bis APD-166/T-3 | grün | grün |
| APD-166 mit der Gegenprobe `pruefseite:alterFilter` | APD-166/T-1 und APD-166/T-2 rot, wie verlangt | nicht gelaufen |
| Gegenprobe `schnittstelle:oldField` | rot, wie verlangt | nicht gelaufen |
| Gegenproben `pruefseite:keinX`, `pruefseite:kleinAmAnfang` und `pruefseite:enterBleibt` | rot, wie verlangt | nicht gelaufen |
| Voller Prüflauf in der Wegwerfkopie, mit dem Wortlaut aus dem Textentwurf | 101 von 102 Läufen grün | 101 von 102 Läufen grün |

Rot ist im vollen Prüflauf in beiden Browsern nur `bean-katalog`, und dort nur `quicklook`. Dieselben Meldungen kommen im Ausgangsstand (unten).

## Auffällig

- **`doku-regeln`** meldet auf dem Zweig, dass `field` nicht in der Liste der Designrichtlinie 15 steht. Mit dem Wortlaut aus dem Textentwurf ist es grün.
- **`bean-katalog` ist schon im Ausgangsstand in beiden Browsern rot,** nur bei `quicklook`. In beiden: APD-149/S-41 (`@page` liest zusätzlich ‚20pt‘) und R-3.1 (Antippfläche ‚Link in einem neuen Fenster‘ zu niedrig). In Chromium dazu R-5.4. Die Prüfumgebung hat Chromium 159 statt 153.
- **`.invalid`** steht nicht in der Suche nach alten Klassen, weil das Wort auch in Adressen vorkommt (`example.invalid` in `tests/lagebild.mjs`).
