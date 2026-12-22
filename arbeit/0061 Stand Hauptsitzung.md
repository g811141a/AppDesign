# Stand der Hauptsitzung AppDesign 0061 (für Übergabe und Zusammenfassen)

**Stand 22.12.2026, 22:10 UTC**

| Version | Zweige | Stand |
|---|---|---|
| 5.16.1 / 3.73.1 | – | veröffentlicht, P-145 bestanden |
| 5.17.0 / 3.74.0 | `main` | AppDesign d942d14 auf main, App folgt durch `los` (`/home/user/los-5.17.0.log`). Danach Usertest P-146 |
| 5.18.0 / 3.75.0 | `vorbereitung-5.18.0` (7beb89e), `vorbereitung-3.75.0` (4efaba0) | vollständig, je Browser 102 von 102 grün bei 0062. Vorgezogener Prüflauf bei 0061 in `/home/user/bau518`, damit `los` ihn übernimmt. Veröffentlichen nach P-146. Usertest P-147 |
| 5.19.0 / 3.76.0 | `vorbereitung-5.19.0` (76dcbea), `vorbereitung-3.76.0` (98d6464) | von 0063 zusammengeführt mit Texten, je Browser 102 von 102 grün auf diesem Stand. Usertest P-148. Fragen 1 und 2: Ja des Nutzers. Satz in Designrichtlinie 4 eingesetzt (76dcbea). 5.18.0 wird noch einmal hineingeführt |
| 5.20.0 / 3.77.0 | `bau-0064-pakete` | Paket 4 je Browser 102 von 102 grün (vor 5.18.0). `scrollview` ist im Bau |

- **Entscheidungen des Nutzers:** `arbeit/0061 Entscheidungen Vorarbeit.md` (Ja zur Veröffentlichung von 5.17.0 bis 5.20.0, jeweils nach grünem Prüflauf und Rückmeldung zur vorigen Version).
- **Offen für den Nutzer:** `arbeit/0061 Fragen aus den Bau-Sitzungen.md`.
- **Dem Nutzer noch zu nennen:** `splitview.show` bekam zusätzlich `{ animated }`. In der Designrichtlinie wurden auch nicht einzeln aufgeführte alte Namen nachgezogen (15.17, Zeile `presentation`).
- **Selbst gefundene Fehler für den Bericht zu 5.19.0** (0063): Nach dem ⓧ und einem Vorschlag ersetzte ‚Rückgängig‘ den Vorschlag durch den alten Text. Smiley ganz am Anfang vor einer
  leeren Zeile machte eine Leerzeile zu viel.
- **Nutzungsgrenze:** Alle Sitzungen teilen sich eine Grenze je fünf Stunden, am 22.12.2026 war sie nach gut einer Stunde zu viert erreicht.
