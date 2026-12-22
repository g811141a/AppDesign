# Stand der Hauptsitzung AppDesign 0061 (für Übergabe und Zusammenfassen)

**Stand 22.12.2026, 17:50 UTC**

| Version | Zweige | Stand |
|---|---|---|
| 5.16.1 / 3.73.1 | – | veröffentlicht. Usertest P-145 gestellt, **Rückmeldung offen** |
| 5.17.0 / 3.74.0 | `vorbereitung-5.17.0`, `vorbereitung-3.74.0` | fertig, durchgesehen, `CLAUDE.md` 2.20.0 eingesetzt. **Voller Prüflauf ohne Veröffentlichen grün, 202 von 202 in 91:38.** P-145 ok → `node werkzeug/veroeffentlichen.mjs los --app reiselogbuch --jobs 4` übernimmt die grünen Ergebnisse |
| 5.18.0 / 3.75.0 | `vorbereitung-5.18.0`, `vorbereitung-3.75.0` | zusammengeführt mit allen Texten, `doku-regeln` grün. Sitzung 0062 hat drei Rückschritte behoben (`bau-0062-stufe3`), voller Prüflauf dort je Browser 102 von 102 grün. Zusammenführung, Fassung und CHANGELOG liegen nur bei 0062, das Hochladen wartet auf das Ja des Nutzers in der Sitzung 0062. Offen für den Nutzer: Vorschau am iPad hoch 960 px breit und seitlich wischbar. Usertest P-147 |
| 5.19.0 / 3.76.0 | `bau-0063-stufe4`, `bau-0064-stufe5` | Stufe 4 gebaut, voller Prüflauf bei 0063. `emojibar` baut 0064 |
| 5.20.0 / 3.77.0 | `bau-0064-pakete` | Paket 4 gebaut. `scrollview` erst, wenn 5.18.0 grün ist, dann 0064 den Stand nennen |

- **Entscheidungen des Nutzers:** `arbeit/0061 Entscheidungen Vorarbeit.md` (Ja zur Veröffentlichung von 5.17.0 bis 5.20.0, jeweils nach grünem Prüflauf und Rückmeldung zur vorigen Version).
- **Offen für den Nutzer:** `arbeit/0061 Fragen aus den Bau-Sitzungen.md`.
- **Dem Nutzer noch zu nennen:** `splitview.show` bekam zusätzlich `{ animated }`. In der Designrichtlinie wurden auch nicht einzeln aufgeführte alte Namen nachgezogen (15.17, Zeile `presentation`).
- **Selbst gefundene Fehler für den Bericht zu 5.19.0** (0063): Nach dem ⓧ und einem Vorschlag ersetzte ‚Rückgängig‘ den Vorschlag durch den alten Text. Smiley ganz am Anfang vor einer
  leeren Zeile machte eine Leerzeile zu viel.
- **Nutzungsgrenze:** Alle Sitzungen teilen sich eine Grenze je fünf Stunden, am 22.12.2026 war sie nach gut einer Stunde zu viert erreicht.
