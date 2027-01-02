# Bau v5/ – offene Entscheidungen nach den Hilfsagenten 1 bis 4

**03.12.2026** · Sitzung AppDesign 0011 · Grundlage: `arbeit/APD-149 0011 Berichte Hilfsagenten.md`

Alle vier Aufträge sind gebaut, alle Prüfungen sind grün außer `hig` (siehe E-1).

| Nr. | Punkt | Vorschlag |
|---|---|---|
| E-1 | **Fehler im Reiselogbuch, gefunden von der neuen Drehprüfung (APD-154):** am iPad hoch in ‚Zuletzt gelöscht‘ erst Kontextmenü und Sprechblase an der obersten Kachel, drehen; dann Kontextmenü an der untersten Kachel, nach quer drehen → die Kachel liegt außerhalb der Liste, das Menü bleibt offen (R-8.1, 15.6). Folge: `hig` rot, `los` geht so nicht. | **In diesem Bau berichtigen** (Hilfsagent, Reiselogbuch 3.60.0) – die Prüfung bleibt; Alternative: den Schritt APD-154/T-3 vorerst herausnehmen und den Fehler als RLB-Korrektur in den Backlog |
| E-2 | **iPhone quer, drei Ergänzungen von APD-151** über die freigegebene Liste hinaus: Fenster direkt an der Tastatur, wenn sichtbar < 200 px; Höchsthöhe des Fensters mindestens 80 statt 200 px; Abstand zur Aussparung (R-1.7). Ohne sie lag das Fenster quer unter der Tastatur bzw. in der Aussparung. | **übernehmen**, am Gerät in P-130 |
| E-3 | **Abweichungen im Wortlaut**, nötig durch v5/: J-1 ‚baut auf `v5/` auf‘ statt `v4/`; Stand 4.71.1 statt 4.71.0; Bean-Exemplare heißen `AD.alert` und `AD.sourcehighlight`; `ICONS` und `popoverMargins` neu im Teil `pruefungen`; der leere Ordner `katalog/entwurf/` entfällt, bis es wieder einen Entwurf gibt. | **bestätigen** |
| E-4 | **Zusammenarbeit 0 Nr. 2**, Teil Prüfung: der freigegebene Wortlaut sagt ‚jede Stelle genau einmal in `v4/`‘, geprüft wird im Arbeitsstand. | neu: ‚jede Stelle genau einmal im Arbeitsstand (heute `v5/`)‘ |

## Für später (Backlog, keine Entscheidung jetzt)

- Große Schrift (Text 33, 53, AX5): die Drehprüfung mit vielen Einträgen (`sideMany`) läuft vorerst nur ohne große Schrift; APD-154/T-4 (kein Platz daneben) ist damit nicht abgedeckt.
- ‚Blatt‘ steht noch in R-1.8, R-1.9, R-4.13 und 13; innere Namen `blatt…` und Klassen `html.blatt` u. a. bleiben, weil Prüfungen sie lesen.
- Tote Gegenproben `PRUEF_V=alt` im Reiselogbuch (`ablauf-feld-cursor`, `regeln-ablauf`).
- `arbeit/APD-149/muster-pruefen.mjs` und `entwurf-regeln.mjs`: Teile S und L überholt.

## Entscheidungen des Nutzers (03.12.2026, Sitzung AppDesign 0011, im Fenster)

- **E-1:** im Bau berichtigen – ein Hilfsagent berichtigt den Fehler in Reiselogbuch 3.60.0, die Prüfung APD-154/T-3 bleibt (nächste Sitzung AppDesign 0012).
- **E-2:** übernehmen – die drei Ergänzungen am iPhone quer bleiben, am Gerät in P-130.
- **E-3:** bestätigt – alle fünf Abweichungen bleiben wie gebaut.
- **E-4:** ja – 0 Nr. 2 sagt jetzt ‚jede Stelle genau einmal im Arbeitsstand (heute `v5/`)‘; eingetragen in Zusammenarbeit 3.21.0.
