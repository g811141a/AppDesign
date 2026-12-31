# Wortlaut zu APD-186 (Schatten) und RLB-134 (Liste) – freigegeben

Sitzung AppDesign 0063 · 23.12.2026 · **freigegeben und eingesetzt in 5.21.0** (Nutzer 23.12.2026, Sitzung AppDesign 0063, im Chat: ‚Ja, alle zwölf Regeltexte so einsetzen‘). Der Bau ist freigegeben und fertig (Nutzer 23.12.2026, im Chat), nichts veröffentlicht.

| Nr. | Stelle | Neuer Wortlaut |
|---|---|---|
| 1 | R-3.2, erster Satz | **Schweben und Kapseln:** alle Schaltflächen und Suchfelder schweben. Das Licht kommt gerade von oben: oben kein Schatten, nur eine feine Linie, unten eine klare Kante. Alles wirft denselben Schatten – je höher, desto länger: Schaltflächen, Kacheln und Felder, darüber Menüs und Gedrücktes, ganz oben Fenster. |
| 2 | R-3.2, Zusatz | Schattenwerte stehen nur im gemeinsamen Design, nie in einer App. |
| 3 | R-3.6 | Gefüllte Schaltflächen behalten beim Berühren ihre Farbe, auch im Schatten. |
| 4 | Abschnitt 1, ‚Bewusst verworfen‘ | ‚harte, schmale Schatten‘ entfällt. |
| 5 | Abschnitt 15.17, Liste | nur so breit wie die breiteste Zeile, höchstens so breit wie der Inhalt; Haarlinien links und rechts eingerückt. |
| 6 | Abschnitt 16, bewusste Abweichungen | Liste schmaler als bei Apple: dort gehen eingerückte Listen über die ganze Breite (Quelle noch offen). |

Dazu ohne neue Aussage: in den Abschnitten 2, 4, 9, 15.1, 15.4, 15.11 und 15.16 die neuen Namen und Werte statt `--float`, `--table-shadow`, `--glow-accent` und `--glow-danger`; in 15.16 entfällt bei
‚ein‘ der Schein (folgt aus ‚Ausgewähltes liegt flach‘).

| Neu | hell | dunkel | Verwendung |
|---|---|---|---|
| `--shadow-line` | `0 0 0 .5px rgba(0,0,0,.10)` | `0 0 0 .5px rgba(255,255,255,.14)` | feine Linie, steckt in 1 bis 3 |
| `--shadow-1` | `0 2px 2px rgba(0,0,0,.10), 0 9px 16px -7px rgba(0,0,0,.30)` | `.5`, `.8` | Schaltfläche, Kachel, Feld, Tabelle |
| `--shadow-2` | `0 3px 3px rgba(0,0,0,.08), 0 18px 28px -10px rgba(0,0,0,.34)` | `.5`, `.85` | Menü, Sprechblase, Gedrücktes |
| `--shadow-3` | `0 5px 6px rgba(0,0,0,.08), 0 32px 48px -16px rgba(0,0,0,.42)` | `.5`, `.9` | Fenster |
| `--shadow-accent`, `--shadow-danger` | Form 1 ohne Linie in `rgba(0,122,255,.60)` bzw. `rgba(215,0,21,.60)` | `rgba(10,132,255,.60)` bzw. `rgba(215,0,21,.60)` | blau und rot gefüllte Schaltflächen; mit `-2` am Ende die Form 2, wenn sie gedrückt sind |
