# Warum die Drehprüfung jedes Bild misst – AppDesign 0041

**Stand 12.12.2026** · Antwort auf deine Frage zu APD-168

## Kurz

Das Endbild allein würde den Fehler nicht zeigen, für den diese Prüfung gebaut wurde. Den hattest du am Gerät gesehen: Nach dem Drehen stand das Reiselogbuch **250–300 ms lang 62 px zu tief** und sprang dann an die richtige Stelle. Das Endbild war dabei richtig (APD-129 Teil 2, Gegenprobe APD-129/M-18 gegen 4.59.1: ‚250–300 ms um 62 px zu tief‘, `arbeit/APD-129 Teil 2 Befund und Testfall-Liste.md`). Eine Prüfung nur von Anfang und Ende wäre damals grün gewesen.

Deshalb gilt seit APD-157 die Regel 0 Nr. 1: ‚Prüfungen auf Springen oder Zittern messen absichtlich während der Bewegung.‘ Das Endbild prüft die Drehprüfung zusätzlich. Sie wartet dafür, bis Lage und Größe über zwei Bilder gleich sind.

## Dein Punkt stimmt aber für APD-168

- Der aktuelle Wackler ist **1–2 px in einem einzigen Bild (16 ms)**. Das sieht man am Gerät nicht (*Vermutung*, nicht gemessen).
- Die Prüfung verlangt in jedem Bild ±1 px. Das ist strenger, als das Auge braucht.
- Hinter den 2 px steckt trotzdem ein echtes Fehlverhalten: Das Fenster gleitet beim Drehen mit. Bei längerer Zwischenphase des Drehens waren es im Versuch bis zu 26 px (80 ms, 4 von 5 Läufen). Ob das Gerät so lange Zwischenphasen hat, wissen wir nicht. Gemessen ist einmal 27 ms.

## Möglichkeiten für APD-168

| | Was | Qualität · Token · Zeit |
|---|---|---|
| **a (Empfohlen)** | `ui.js`: beim Drehen nicht gleiten (wenige Zeilen). Die Prüfung bleibt bei ±1 px je Bild und bekommt einen zweiten Durchgang mit langer Zwischenphase (100 ms) | Qualität am höchsten, weil die Ursache behoben ist · Token gering · Zeit +1–2 s |
| b | Nur `ui.js` beheben, die Prüfung bleibt, wie sie ist | Qualität hoch · Token sehr gering · Zeit gleich |
| c | Nichts an `ui.js` ändern. Die Prüfung erlaubt je Bild ±4 px statt ±1. Der Sprung um 62 px bleibt rot, die 2 px nicht mehr | Qualität etwas geringer, weil das Mitgleiten bleibt und bei langer Zwischenphase sichtbar werden kann · Token sehr gering · Zeit gleich |

Für APD-167 und APD-169 gelten die Empfehlungen aus `arbeit/APD-167 0041 Ursachen Wackler.md` unverändert:
- APD-167: Die Prüfung erkennt gestockte Bilder.
- APD-169: Zuerst wird am iPhone quer gemessen.
