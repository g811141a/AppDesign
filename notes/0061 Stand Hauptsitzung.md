# Stand der Hauptsitzung AppDesign 0061 (für Übergabe und Zusammenfassen)

**Stand 23.12.2026, 08:00 UTC**

| Version | Zweige | Stand |
|---|---|---|
| 5.16.1 / 3.73.1 | – | veröffentlicht, P-145 bestanden |
| 5.17.0 / 3.74.0 | `main` | veröffentlicht 22.12.2026 (d942d14, fe96b73), Pages ‚success‘. P-146 bestanden (Nutzer im Chat ‚P-146 ok‘) |
| 5.18.0 / 3.75.0 | `main` | veröffentlicht 22.12.2026 (3734ff9, 34d070a), Pages ‚success‘. P-147: /0 bis /5 ok, /6 und /7 weichen ab (`arbeit/0061 P-147 Rueckmeldung.md`) |
| 5.19.0 / 3.76.0 | main 938a14a / 8c5038a | veröffentlicht 23.12.2026 07:57 UTC (Ja des Nutzers im Chat), 202 grün, 197 übernommen, Pages success. Usertest P-148 gestellt (`arbeit/0061 Usertest P-148.md`), Rückmeldung offen |
| 5.20.0 / 3.77.0 | `vorbereitung-5.20.0` (95a0c9c), `vorbereitung-3.77.0` (P-147 im Backlog erledigt), Import `vorbereitung-bus` (25d1a23, 1.5.0) | mit APD-192 und APD-193. Prüflauf in `/home/user/bau520` läuft weiter: Rest Chromium (`/home/user/vor-5.20.0-c2.log`), dann WebKit (`-w2.log`). Veröffentlichen erst nach der Rückmeldung zu P-148. Usertest P-149. Import zusammen mit 3.77.0 auf main |
| danach | `bau-0063-nacht` | 0063 baut über Nacht APD-184, 185, 187, 188, 191 und Muster für APD-186 (Ja des Nutzers in 0063: ‚alle fünf bauen, nichts veröffentlichen‘). Regeltexte nur als Entwurf |

- **Entscheidungen des Nutzers:** `arbeit/0061 Entscheidungen Vorarbeit.md` (Ja zur Veröffentlichung von 5.17.0 bis 5.20.0, jeweils nach grünem Prüflauf und Rückmeldung zur vorigen Version).
- **Offen für den Nutzer:** `arbeit/0061 Fragen aus den Bau-Sitzungen.md`.
- **Dem Nutzer noch zu nennen:** `splitview.show` bekam zusätzlich `{ animated }`. In der Designrichtlinie wurden auch nicht einzeln aufgeführte alte Namen nachgezogen (15.17, Zeile `presentation`).
- **Selbst gefundene Fehler für den Bericht zu 5.19.0** (0063): Nach dem ⓧ und einem Vorschlag ersetzte ‚Rückgängig‘ den Vorschlag durch den alten Text. Smiley ganz am Anfang vor einer
  leeren Zeile machte eine Leerzeile zu viel.
- **Nutzungsgrenze:** Alle Sitzungen teilen sich eine Grenze je fünf Stunden, am 22.12.2026 war sie nach gut einer Stunde zu viert erreicht.

- **5.21.0 / 3.78.0** (`bau-0063-nacht`, 6d72120 / 8892f52, 23.12.2026 06:40 UTC): fünf Nachtpunkte gebaut, nicht freigegeben, voller Lauf bei 0063 läuft neu. Den Bericht mit den offenen Freigaben gibt 0063 dem Nutzer dort.
- **Freigabe laut Sitzung 0063** (dort im Chat, 23.12.2026, ‚Ja, alle fünf Punkte frei‘, gemeldet 07:40 UTC): Regeltexte zu APD-184/185/187, APD-186, RLB-134, APD-189, APD-139. Baut 0063 auf `bau-0063-nacht` (mit 5.20.0 zusammengeführt: fc8483b / 9bd2050), hier nicht parallel bauen. APD-189 und APD-139 werden eigene Versionen nach 5.21.0. Veröffentlichen ist damit nicht freigegeben.
- **Stand 0063, 23.12.2026 08:13 UTC (nichts veröffentlicht, nur der Bau ist frei):** 5.21.0 / 3.78.0 auf `bau-0063-nacht` (bff65dd / 53aa26c, voller Lauf läuft, P-150); 5.22.0 / 3.79.0 Suche APD-189 (1369b9b / eee1aff, P-151) und 5.23.0 / 3.80.0 geführte Erfassung APD-139 (030be8e / 585b0af, P-152) auf `bau-0063-field`. Wortlaute offen beim Nutzer in 0063. Nächste freie Nummern: 5.24.0 / 3.81.0, P-153 – vorgesehen für die Kacheln am iPad (`arbeit/0061 Kachelform iPad und Hinweise.md`, Ja des Nutzers offen).
