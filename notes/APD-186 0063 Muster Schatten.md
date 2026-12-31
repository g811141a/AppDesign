# APD-186 – Muster ‚Ein Schatten für alles‘ (Sitzung AppDesign 0063, 22.12.2026)

**Nur Muster, nichts gebaut.** Bilder: links heute, rechts neu. Aufgenommen in WebKit der Prüfumgebung, nicht am Gerät.

- `APD-186 0063 Muster Menü hell.png`, `APD-186 0063 Muster Fenster hell.png`, `APD-186 0063 Muster Fenster dunkel.png`, `APD-186 0063 Muster iPhone hell.png`

## Werte

| Ebene | hell | dunkel |
|---|---|---|
| Linie (überall außer farbig) | `0 0 0 .5px rgba(0,0,0,.10)` | `0 0 0 .5px rgba(255,255,255,.14)` |
| 1 Schaltfläche, Kachel, Feld | `0 2px 2px rgba(0,0,0,.10), 0 9px 16px -7px rgba(0,0,0,.30)` | `… .5`, `… .8` |
| 2 Menü, Sprechblase, gedrückt | `0 3px 3px rgba(0,0,0,.08), 0 18px 28px -10px rgba(0,0,0,.34)` | `… .5`, `… .85` |
| 3 Fenster | `0 5px 6px rgba(0,0,0,.08), 0 32px 48px -16px rgba(0,0,0,.42)` | `… .5`, `… .9` |
| Blau, Rot | Ebene 1 ohne Linie, in `rgba(0,122,255,.60)` bzw. `rgba(215,0,21,.60)` | noch festzulegen |

Ebene 1 und die Farben sind die Probewerte aus Sitzung 0064, Ebene 2 und 3 sind mein Vorschlag.

## Was man sieht

- **Hell:** Der graue Schein über Schaltflächen und Kacheln ist weg, unten steht eine klare Kante.
- **Dunkel:** fast kein Unterschied, dort trennt die feine Linie.
- **Fenster am iPad:** Der Schatten ist auf dem abgedunkelten Grund kaum zu sehen.

## Noch offen

- Dein Ja zum Bau und zu den Werten, danach der Wortlaut (R-3.2, R-3.6, Abschnitte 1, 2 und 4).
- `swipeactions` schneidet Schatten noch ab (eigener Schritt, in WebKit zu prüfen).
