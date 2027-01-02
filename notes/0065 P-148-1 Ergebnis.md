# P-148/1 – Ursache geklärt

**Stand 23.12.2026** · Sitzung AppDesign 0065

- **Ursache:** Auf deinem iPhone lief beim Test 3.75.0 / 5.18.0. In dieser Version macht das Preisfeld aus 12.50 immer 1.250. Behoben ist das in 3.76.0.
- **Auch die anderen Punkte am iPhone** galten vermutlich der alten Version: das fehlende ⓧ (P-148/4), der Pfeil (P-148/9) und das x außerhalb des Felds. In 3.76.0 sitzen ⓧ und Pfeil in der Prüfumgebung trotzdem falsch, die Korrektur 5.19.1 bleibt also nötig.
- **Warum die App alt geblieben ist:** Sie holt eine neue Version nur beim Neustart. Liegt sie im Hintergrund, bleibt die alte stehen, und kein Hinweis sagt es dir. Vermutung: So war es hier. Einen Fehler beim Aktualisieren habe ich im Code nicht gefunden.
- **Messseite:** brauchst du nicht mehr, außer 3.76.0 zeigt wieder 1.250,00.

## Gegentest am iPhone

1. App ganz schließen (vom unteren Rand nach oben wischen, halten, nach oben wegschieben) und mit Netz neu öffnen.
2. Drei Punkte oben rechts antippen. Erwartet ganz unten im Menü: 3.76.0 und 5.19.0. Steht noch 3.75.0 da, Schritt 1 einmal wiederholen.
3. 12.50 in einer anderen App kopieren.
4. Einen Tag ohne Preis öffnen, in das Feld ‚Preis‘ tippen, ‚Einsetzen‘ wählen, neben das Feld tippen.
   Erwartet: 12,50.

## Wie es weitergeht

- 0062 baut 5.19.1 / 3.76.1 fertig, dann voller Prüflauf, dann frage ich dich nach dem Veröffentlichen.
- Der Usertest P-154 nimmt die iPhone-Punkte aus P-148 noch einmal auf, weil dein ‚ok‘ der alten Version galt. Jetzt musst du nur den Gegentest machen.
- **Mein Vorschlag für später:** Die App zeigt von selbst einen Hinweis, wenn eine neue Version bereitliegt. Dazu frage ich dich nach 5.19.1.
