# APD-147: Wo die Zeit hängt – Messung und Möglichkeiten (AppDesign 0043)

**Stand 17.12.2026** · Messung ohne Änderung am Repo und ohne Bau. Werkzeug: ein Messmodul im Notizordner (`node --import`). Es zählt jeden
`waitForTimeout` mit Dauer und Aufrufstelle und dazu die Browserstarts. Gemessen gegen Reiselogbuch 3.69.0 mit Fassung 5.12.0, je 3 Läufe gleichzeitig. Alle Läufe waren grün.

## Kurz

- **Ein voller Lauf wartet vor allem.** In der Stichprobe (9 Läufe, 2.219 s) sind **61 % der Wandzeit kurze feste Wartezeiten** (unter 1 s). Das ist eine
  obere Grenze, denn manche laufen neben anderer Arbeit her.
- **Die Rechner sind dabei halb leer.** Bei 3 gleichzeitigen Läufen war die CPU zu 70–80 % (Chromium) bzw. 50 % (WebKit dabei) untätig (`vmstat`).
  `hig` braucht in WebKit fast genauso lange wie in Chromium (277 s gegen 263 s). Die Zeit hängt also am Warten, nicht am Rechnen.
- **Browser wiederverwenden (APD-147 G) lohnt nicht.** Ein Browserstart kostet 0,05–0,9 s je Lauf, bei 202 Läufen zusammen unter 2 min Browserzeit.
- **Wenige gemeinsame Stellen in AppDesign verbrauchen den Großteil.** Sie liegen in `tests/` und gelten für jede App (Tabelle unten).

## Stichprobe (Wandzeit je Lauf)

| Lauf | Browser | Dauer | kurze feste Wartezeit | Anteil |
|---|---|---:|---:|---:|
| `hig` hell | Chromium | 263 s | 214 s | 81 % |
| `hig` hell | WebKit | 277 s | 215 s | 77 % |
| `hig` Text 53 | Chromium | 221 s | 178 s | 81 % |
| `ablauf-navigation` | Chromium | 255 s | 194 s | 76 % |
| `ablauf-navigation` | WebKit | 257 s | 192 s | 75 % |
| `ablauf-blatt` iPad | Chromium | 282 s | 135 s | 48 % |
| `ablauf-wischen` iPad | Chromium | 363 s | 43 s | 12 % |
| `bausteine-pruefseite` werte | Chromium | 50 s | 33 s | 66 % |
| `bean-katalog` | Chromium | 251 s | 151 s | 60 % |
| **Summe** | | **2.219 s** | **1.353 s** | **61 %** |

## Die größten Stellen (3 Läufe mit Aufrufstelle: `hig` hell, `ablauf-navigation`, `bean-katalog`, zusammen 765 s)

| Stelle (AppDesign `tests/`, gleich in Fassung 5.12.0) | Was dort wartet | Zeit | Art |
|---|---|---:|---|
| `pruefe.mjs` `ruhe()` (Z. 144) | ‚ruhig?‘ alle 100 ms, zweimal gleich nötig – vor jeder Messung | 107 s | Abfrage im 100-ms-Takt |
| `ablauf.mjs` `checkNavigation` → `ruhig` (Z. 1662) | ‚Navigation fertig?‘ alle 100 ms, wartet immer erst 100 ms | 67 s | Abfrage im 100-ms-Takt |
| `katalog.mjs` (Z. 291, 292) | nach dem Öffnen jeder Bean fest 900 ms | 85 s | feste Pause |
| `hig.mjs` `rotate` (Z. 981) | nach jedem Drehen fest 700 ms (hin und zurück) | 46 s | feste Pause – `rotateTo` in `pruefe.mjs` wartet schon auf den Zustand |
| `hig.mjs` `safe` (Z. 1185, 1227) | 120 ms nach dem Setzen der Ränder, danach ohnehin `ruhe()` | 22 s | feste Pause |
| `ablauf.mjs` `checkNavigation` (Z. 1683, 1686, 1708) | Pausen nach dem Ziehen | 29 s | feste Pause |
| `ablauf.mjs` `checkNavigation` (Z. 1681) | Fingerbewegung in 16-ms-Schritten | 43 s | **gewollt** (Tempo des Fingers) – bleibt |

Zusammen: Abfragen im 100-ms-Takt **174 s (23 %)**, feste Pausen **182 s (24 %)**, gewollte Fingerbewegung 43 s (6 %).

## Möglichkeiten

| | Was | Wie eingebaut | Neue Testfälle (automatisch) | Wirkung auf den vollen Lauf |
|---|---|---|---|---|
| **a** (Empfohlen) | **Feste Wartezeiten an den größten gemeinsamen Stellen durch Warten auf den Zustand ersetzen** (APD-147/M-3, gezielt) | In AppDesign `tests/`: `ruhe()` und `ruhig` prüfen in jedem Bild statt alle 100 ms und verlangen weiter eine Mindest-Ruhezeit von 100 ms (WebKit setzt Fenster unter Last bis zu 100 ms spät), `rotate` nutzt `rotateTo`, Katalog und `safe` warten mit `warteBis` bzw. `navFertig`. Keine neue Prüfdatei | keine neue Prüfung. Testfall-Liste APD-147/T-29 bis T-34 (unten) mit Gegenproben an jeder geänderten Stelle | **Vermutung:** etwa 15–25 % kürzer (137 → etwa 105–115 min), weil die ersetzten Wartezeiten knapp die Hälfte ausmachen und der Zustand meist früher erreicht ist. Nach dem Bau gemessen mit derselben Stichprobe |
| b | **a, danach 4 statt 3 Läufe gleichzeitig versuchen** | wie a; dann ein voller Lauf mit `--jobs 4` und Vergleich der Wackler | wie a | dazu bis etwa 25 % (Vermutung aus der freien CPU). **Berührt 0 Nr. 2** (‚höchstens Kerne − 1‘) – nur mit Wortlaut nach 0 Nr. 29 |
| c | nur 4 gleichzeitige Läufe | Standard von `--jobs` ändern | keine | bis etwa 25 % (Vermutung). **Risiko:** genau das ergab unter Volllast in 5.6.0 drei rote Läufe an Wacklern (APD-147, 0031). Nicht empfohlen |

**Nicht vorgeschlagen:** eine eigene Stufe für ‚nur CSS‘. CSS wirkt über die Kaskade auf alle Ansichten. Der Fehler P-139/1 entstand genau so, durch zwei
Regeln mit verschiedener Spezifität. Welche Prüfungen betroffen sind, lässt sich nicht sicher bestimmen.

### Wirkung auf die drei Prioritäten (0 Nr. 31)

| | Qualität | Token | Zeit |
|---|---|---|---|
| **a** | gleich oder besser: 0 Nr. 1 verlangt ohnehin das Warten auf den Zustand, und unter Last zu kurze Pausen sind die bekannte Ursache von Wacklern. Risiko: Eine zu schwache Bedingung misst zu früh. Dagegen schützen die Gegenproben APD-147/T-29 bis T-33 | ein Bau mit Hilfsagent (siehe unten), danach weniger Token je Prüflauf | −15 bis −25 % je vollem Lauf (Vermutung) |
| b | wie a; mehr Last kann wieder Wackler bringen | wie a, dazu ein Vergleichslauf | dazu bis −25 % (Vermutung) |
| c | Risiko Wackler (belegt in 5.6.0) | fast nichts | bis −25 % (Vermutung) |

### Testfall-Liste zu a (APD-147/T-29 bis T-34)

- **APD-147/T-29** `ruhe()` pro Bild: Ein Fenster, das erst 100 ms nach dem Öffnen an seinen Platz springt, wird abgewartet und nicht zu früh gemessen. Gegenprobe: ohne Mindest-Ruhezeit wird die Messung rot.
- **APD-147/T-30** `ruhe()`: Eine laufende Animation gilt weiter als unruhig. Die bestehenden Nachweise APD-157/T-3 und T-4 bleiben rot.
- **APD-147/T-31** `checkNavigation` `ruhig`: Gemessen wird erst nach dem Ende der Navigation. Neue Gegenprobe: `ruhig` ohne Warten misst mitten in der Navigation und wird rot.
- **APD-147/T-32** `hig` `rotate` mit `rotateTo`: Die Gegenproben `drehen:beside`, `drehen:oben` und `drehen:springt` (APD-154/T-9 bis T-11) bleiben rot.
- **APD-147/T-33** Katalog und `safe`: Bean-Seite bzw. Ränder sind angekommen, bevor gemessen wird. Die Gegenproben `--gegenprobe katalog` und R-1.7 bleiben rot.
- **APD-147/T-34** Messung vorher/nachher mit derselben Stichprobe (9 Läufe), Zeit je Lauf im Bericht. Danach der volle Lauf in `los`, ohne neue Wackler.

### Wer setzt um (0 Nr. 30)

Ein **Hilfsagent** (Opus 5.5, Aufwand hoch). Es geht um 4 Dateien (`pruefe.mjs`, `ablauf.mjs`, `hig.mjs`, `katalog.mjs`), dazu die Gegenproben. Das sind mehr als 3 Dateien und
mehr als 30 min (geschätzt 1,5–2,5 h ohne Prüflauf). Gebaut wird als **AppDesign 5.13.0**. 5.12.1 / 3.69.1 kommt mit (Korrektur P-139/1, Zusammenarbeit 3.27.0).
Der volle Prüflauf dieser Version zeigt die Wirkung gleich mit. Die Bau-Frage kommt erst nach deiner Wahl, mit Wortlaut, falls nötig (bei a keiner).
