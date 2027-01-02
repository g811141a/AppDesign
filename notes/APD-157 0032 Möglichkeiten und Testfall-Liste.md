# APD-157 – Warten auf den Zustand an den vier Wacklern (F)

Stand 10.12.2026 · Sitzung AppDesign 0032 · Grundlage: `arbeit/APD-147 0031 Prüflauf Analyse und Maßnahmen.md`, Wortlaut `arbeit/APD-147 0031 Wortlaut Regeln.md`

Usertest P-134 ist alles ok (Nutzer, im Fenster) – im Backlog des Reiselogbuchs unter ‚Erledigt‘ (`c6a55b8`).

## 1. Was ich im Code gefunden habe

- **Die vier Wackler** aus dem Bau von 5.6.0, alle in WebKit unter Volllast (4 Browser auf 4 Kernen): `ablauf-markierung-menues`, `hig (Text 23)`,
  `ablauf-blatt (iPhone)`, `ablauf-drehen-iphone`. Sie waren allein grün und mit 3 gleichzeitig ebenfalls grün.
- **Genaue Meldung bekannt nur für `ablauf-markierung-menues`** (`arbeit/APD-157 0021 Wackler-Ausgabe.txt`): Das Mehr-Menü der Seitenleiste war
  268,1 statt 340 px breit, die Einträge 36,3 statt 46 px hoch. Beides ist **79 %** der vollen Größe. Gemessen wurde also mitten im Wachsen: Das Menü wächst in
  0,35 s von 20 % auf 100 % (`wachsen()` in `v5/ui.js`, R-4.13).
- **Die Lücke:** `hig.measure()` ruft zuerst `ruhe()` auf (`tests/pruefe.mjs`), also ‚keine laufende Animation, Lage dreimal gleich‘. Erst danach misst es in
  einem **eigenen** Aufruf. Beginnt das Wachsen erst nach ‚ruhig‘, etwa weil WebKit unter Last den Klick spät verarbeitet, misst die Prüfung ein
  Zwischenmaß. Davor wartet die Prüfdatei nach dem Klick nur fest 150 ms (`ablauf-markierung-menues.mjs` Zeile 39).
- **Die anderen drei:** Ihre Meldungen aus den Läufen von 0030/0031 sind nicht gesichert (`tests/out/` wurde nicht abgelegt). In `ablauf-drehen-iphone`
  stehen nach dem Drehen feste Wartezeiten von 400–600 ms (9 Stellen), in `ablauf-markierung-menues` 16 Stellen. `ablauf-blatt` wartet über `ruhe()`
  und Hilfen aus `ablauf.mjs`. Was dort genau wackelt, weiß ich nicht – ich stelle es zuerst nach.
- **Gleichzeitigkeit:** `lauf.mjs` startet heute so viele Läufe gleichzeitig, wie es Kerne gibt (`--jobs`, Standard `cpus().length`). APD-147/W-2 verlangt höchstens Kerne − 1.

## 2. Möglichkeiten der Umsetzung (0 Nr. 25)

### a) Zentral und gezielt (Empfohlen)

1. **Nachstellen:** Die vier Prüfungen laufen in WebKit unter Volllast (4 gleichzeitig) gegen 3.64.0, je mehrmals. Die Ausgabe wird in `arbeit/` gesichert. So
   kennen wir die genaue Meldung. Gelingt das Nachstellen nicht, frage ich nach (0 Nr. 1).
2. **Zentral in AppDesign** (`tests/pruefe.mjs`, `tests/hig.mjs`): `measure()` prüft **im selben Bild, in dem es misst**, dass keine Animation läuft. Läuft
   eine, wartet es erneut auf `ruhe()` (Obergrenze, danach Meldung ‚nicht zur Ruhe gekommen‘ wie heute). Das schließt die Lücke für alle Messungen in
   allen Prüfungen, nicht nur bei den vier.
3. **In den vier Prüfdateien:** Feste Wartezeiten vor einer Messung werden durch Warten auf den Zustand ersetzt. Beispiele: ‚Menü ist da‘ nach dem Klick,
   ‚neue Breite angekommen und Lage über zwei Bilder gleich‘ nach dem Drehen, ‚Blatt an seinem Platz‘. Prüfungen auf Springen oder Zittern messen weiter
   während der Bewegung (APD-147/W-3).
4. **`lauf.mjs`:** Standard höchstens Kerne − 1 gleichzeitig (APD-147/W-2), mit Selbsttest. Danach braucht `los` kein `--jobs 3` mehr.
5. **`veroeffentlichen.mjs`:** Die Absicherung von APD-147/W-4 kommt dazu. `los` merkt sich rote Läufe je Version. Ein dritter Start nach zwei roten bricht vor dem
   Prüflauf ab, solange `arbeit/<Thema> <Chatnummer> Ursache Prüflauf.md` fehlt. Dazu kommt ein Selbsttest.
6. **Regeln:** APD-147/W-1 bis W-5 kommen in die Zusammenarbeit 3.23.0, wie genehmigt.

- **Qualität:** besser – die Hauptursache der Fehlalarme wird an einer Stelle für alle Messungen behoben; jede Umstellung mit Gegenprobe.
- **Token:** einmalig mittel (ein Hilfsagent, Opus 5.5, Aufwand hoch, 0 Nr. 30); danach weniger rote Läufe, also weniger Auswertung.
- **Zeit:** Voller Prüflauf mit Kerne − 1 so lang wie zuletzt mit `--jobs 3` (129:01 min). Die neuen Prüfungen ändern die Dauer kaum (Schätzung ±1 min).
  Gegenproben laufen nur mit `--gegenprobe`. Jeder vermiedene rote Lauf spart einen ganzen Lauf.
- **Neue Testfälle (automatisch):** 12 (unten), davon 4 Gegenproben und 3 Fälle im Selbsttest.
- **Version:** AppDesign **5.7.0** (`tests/`, Werkzeuge, Zusammenarbeit 3.23.0) und Reiselogbuch **3.65.0** – Hebung Fassung 5.6.0 → 5.7.0, weil die Prüfdateien
  der App die Prüfhilfen aus der festen Fassung laden. Stufe voll. AD-Bean: keine, weil nur Prüfungen und Werkzeuge geändert werden (`ui.js` und
  `design.css` bleiben).

### b) Nur in den vier Prüfdateien

Schritte 1, 3, 4, 5 und 6 wie a, aber `measure()` bleibt unverändert.
- **Qualität:** Die vier werden ruhiger. Die Lücke ‚ruhig, dann misst ein eigener Aufruf‘ bleibt aber in allen anderen Messungen; der nächste Wackler kommt anderswo.
- **Token:** etwas weniger als a.
- **Zeit:** wie a.

### c) Alle festen Wartezeiten schrittweise (871 Stellen)

- **Qualität:** am gründlichsten, aber viele Stellen auf einmal, also das größte Risiko neuer Fehler.
- **Token:** hoch – mehrere Hilfsagenten-Durchgänge.
- **Zeit:** Der volle Lauf würde vermutlich kürzer; wie viel, weiß ich nicht, das muss erst gemessen werden (APD-147/M-3).
- Nach Priorität 1 bis 3 erst nach a, wenn die Messung es rechtfertigt.

## 3. Testfall-Liste zu a (Testfall (automatisch), nur in dieser Datei gültig)

| Nr. | Gerät · Lage · Darstellung | Handlung | Erwartet (feste Prüfung) |
|---|---|---|---|
| T-1 | iPad hoch hell, WebKit, 4 gleichzeitig | Mehr-Menü der Seitenleiste öffnen, messen (`ablauf-markierung-menues`) | R-4.9 Menü 340 px, Einträge 46 px; kein Zwischenmaß |
| T-2 | wie T-1 | **Gegenprobe:** Menü absichtlich 300 px breit | R-4.9 rot |
| T-3 | iPad quer hell, Chromium und WebKit, allein | Wachsen beginnt absichtlich erst 400 ms nach dem Klick (nach ‚ruhig‘), dann `measure()` | misst das Endmaß, kein R-4.9-Fund; zeigt die Lücke ohne Last nach |
| T-4 | wie T-3 | **Gegenprobe:** Prüfung ‚im selben Bild keine Animation‘ abgeschaltet | Zwischenmaß wird gemeldet (rot) – die neue Prüfung wirkt |
| T-5 | iPad, Text 23 dunkel, WebKit, 4 gleichzeitig | `hig (Text 23)` nachstellen, Ursache auf Warten auf den Zustand umstellen | grün; Meldung des Nachstellens gesichert |
| T-6 | iPhone hoch, WebKit, 4 gleichzeitig | `ablauf-blatt (iPhone)` nachstellen, umstellen | grün; Meldung gesichert |
| T-7 | iPhone hoch ↔ quer, Chromium und WebKit, 4 gleichzeitig | `ablauf-drehen-iphone`: nach dem Drehen warten, bis die neue Breite angekommen ist und die Lage über zwei Bilder gleich bleibt (statt 400–600 ms) | grün; oberster Eintrag bleibt (Grundregel nach dem Drehen) |
| T-8 | wie T-7 | **Gegenprobe:** Sprung des obersten Eintrags beim Drehen eingebaut | rot – Prüfung auf Springen misst weiter während der Bewegung |
| T-9 | alle vier, WebKit | je 5× unter Volllast (4 gleichzeitig), dazu allein und in Chromium | alle grün |
| T-10 | Selbsttest `lauf.mjs` | ohne `--jobs` | höchstens Kerne − 1 gleichzeitig |
| T-11 | Selbsttest `veroeffentlichen.mjs` | zwei rote `los` derselben Version, dritter Start ohne Ursachen-Datei | Abbruch vor dem Prüflauf mit Meldung; **Gegenprobe:** mit Ursachen-Datei läuft er |
| T-12 | Selbsttest `veroeffentlichen.mjs` | neue Version nach zwei roten der alten | Zähler beginnt bei 0 |

Nach jedem Schritt gelten die Grundregeln (`pruefe.mjs`), unverändert. Kein Testfall (User): am Gerät ändert sich nichts. Den Usertest P-135 gibt es deshalb nur mit /0 ‚Version prüfen‘.

## 4. Danach

- **Bau-Frage** (0 Nr. 21) mit der gewählten Möglichkeit; Bau mit Hilfsagent (0 Nr. 30: Opus 5.5, Aufwand hoch, einzeln, Stand-Datei, 2-h-Erinnerung).
- Dann A (rote Läufe sofort allein wiederholen), dann B (grüne Ergebnisse wiederverwenden) – Wortlaut je mit dem Bau.
- Noch offen aus der Übergabe: Priorität von APD-147 (Empfehlung 1) und APD-166 (Empfehlung 3) – frage ich mit der Bau-Frage.
