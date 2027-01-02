# APD-169/T-1 – Auswertung der Messung am iPhone quer

**Stand 13.12.2026** · Sitzung AppDesign 0041
- Messung: `arbeit/APD-169/messung-2026-12-13-0007.txt` (enthält keine Texte, Messmodus 15.21).
- Gerät: iPhone, iOS 18_7, Safari 27.2, Home-Bildschirm, quer (`innerHeight` 402).
- Stand: Reiselogbuch 3.68.0, AppDesign 5.11.0.

## Ergebnis: Zeit vom Antippen bis zur Tastatur

| Feld | `focus` (ms) | `vv resize` (ms) | Abstand |
|---|---|---|---|
| ‚Ort‘ (`fPlace`) | 30757 | 30885 | **128 ms** |
| ‚Ort‘ | 49420 | 49520 | **100 ms** |
| ‚Ort‘ | 54028 | 54129 | **101 ms** |
| ‚Programm‘ (`fProgram`) | 68818 | 68919 | **101 ms** |
| ‚Ort‘ | 78272 | 78371 | **99 ms** |

- Die Tastatur kommt am Gerät auch quer **99–128 ms nach dem Antippen**, nie im ersten Bild. Das passt zum Hochformat (95–110 ms, APD-127/W-3).
- Das Prüf-Modell öffnet sie quer aber im nächsten Bild (`SAFARI['iPhone quer']` ohne `aufVerzug`). Genau dann rollt WebKit das Feld über den Rand.
- **APD-169 ist also kein Fehler der App, sondern eine Abweichung des Modells.** Möglichkeit 1 passt: `aufVerzug: 100` für iPhone quer.

## Zwei weitere Abweichungen des Modells (Befund aus derselben Messung)

Nach 0 Nr. 20 wird jede Abweichung vom Gerät im Safari-Modell korrigiert.

| | Gerät (gemessen) | Modell heute (`tests/safari.mjs`) |
|---|---|---|
| Höhe der Tastatur quer | `innerHeight` 402 → sichtbare Höhe 110, also **292 px** (alle 5 Male gleich) | `tastatur: 276` |
| Verschiebung durch Safari bei offener Tastatur | `scrollY` und `offsetTop` **37 px** bei ‚Ort‘, **26 px** bei ‚Programm‘; `ui.js` gleicht sie aus (`--vv-top` danach 0, Kopf bei 0) | `fokusSchub: 0` (*Vermutung:* Das ist der Wert für diese Verschiebung. Beim Bau prüfe ich das im Code nach) |

Im Hochformat verschiebt Safari nichts (APD-127/W-6). Quer tut es das. Die App kommt damit schon zurecht: Der Kopf steht nach dem Ausgleich bei 0. Im Modell fehlt dieser Fall aber, die Prüfungen sehen ihn also nicht.

## Möglichkeiten für den Umfang von APD-169

| | Was | Qualität · Token · Zeit |
|---|---|---|
| **a (Empfohlen)** | `aufVerzug: 100` **und** Tastaturhöhe 292 **und** die Verschiebung durch Safari quer im Modell nachbilden. Jede Änderung bekommt eine Gegenprobe, und die Messdatei wird mit `abspielen.mjs` nachgespielt (0 Nr. 20) | Qualität am höchsten, weil das Modell dann dem Gerät entspricht · Token mittel · Zeit: Prüfungen in iPhone quer können neue Funde zeigen |
| b | Nur `aufVerzug: 100` (behebt den Wackler) | Qualität hoch · Token gering · Zeit gering. Die beiden anderen Abweichungen kämen als neuer Backlog-Punkt |

## Testfall-Liste (Ergänzung zu APD-169/T-1 bis T-5)

| Nr. | Testfall (automatisch) |
|---|---|
| APD-169/T-6 | Nur bei a: Modell iPhone quer mit Tastatur 292 px und Verschiebung 37 px. M-8 und `checkTastaturStill` sind in allen Fenstern aus `ablauf-blatt` und `ablauf-fenster` grün, und der Kopf steht nach dem Ausgleich bei 0 |
| APD-169/T-7 | Nur bei a: `abspielen.mjs` spielt `arbeit/APD-169/messung-2026-12-13-0007.txt` nach. Das Modell ergibt dieselben Werte (`vh` 110, `sy` 37 bzw. 26, Verzug etwa 100 ms) |
