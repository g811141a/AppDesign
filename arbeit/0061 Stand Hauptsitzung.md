# Stand der Hauptsitzung AppDesign 0061 (für Übergabe und Zusammenfassen)

**Stand 23.12.2026, 01:25 UTC**

| Version | Zweige | Stand |
|---|---|---|
| 5.16.1 / 3.73.1 | – | veröffentlicht, P-145 bestanden |
| 5.17.0 / 3.74.0 | `main` | veröffentlicht 22.12.2026 (d942d14, fe96b73), Pages ‚success‘. P-146 bestanden (Nutzer im Chat ‚P-146 ok‘) |
| 5.18.0 / 3.75.0 | `main` | veröffentlicht 22.12.2026 (3734ff9, 34d070a), Pages ‚success‘. P-147: /0 bis /5 ok, /6 und /7 weichen ab (`arbeit/0061 P-147 Rueckmeldung.md`) |
| 5.19.0 / 3.76.0 | `vorbereitung-5.19.0` (380b323), `vorbereitung-3.76.0` (018ed1d) | mit Behebungen zu P-147/6 und P-147/7. Voller Prüflauf ohne Veröffentlichen bei 0061 in `/home/user/bau519`: Chromium vollständig grün, WebKit nach einem Neustart der Umgebung in zwei Teilen (Protokolle `vor-5.19.0-teil1.log` und `-teil2.log`), alle 202 grün um 03:09 UTC, 1 Wackler: `bean-katalog` WebKit lief unter Last in die Zeitgrenze von 10 min, allein grün in 9:11 (in 5.20.0 geteilt). Grün **und** Ja des Nutzers → dort im AppDesign-Ordner `los --app reiselogbuch --jobs 4`. `hig (Text 23)` WebKit kann wackeln (APD-192). Usertest P-148 |
| 5.20.0 / 3.77.0 | `vorbereitung-5.20.0` (b8dead4), `vorbereitung-3.77.0` (2db719e), Import `vorbereitung-bus` (25d1a23, 1.5.0) | mit 5.19.0, APD-192 und APD-193. Voller Prüflauf ohne Veröffentlichen bei 0061 in `/home/user/bau520` seit 07:12 UTC (`/home/user/vor-5.20.0.log`). Veröffentlichen erst nach der Rückmeldung zu P-148. Usertest P-149. Import zusammen mit 3.77.0 auf main |
| danach | `bau-0063-nacht` | 0063 baut über Nacht APD-184, 185, 187, 188, 191 und Muster für APD-186 (Ja des Nutzers in 0063: ‚alle fünf bauen, nichts veröffentlichen‘). Regeltexte nur als Entwurf |

- **Entscheidungen des Nutzers:** `arbeit/0061 Entscheidungen Vorarbeit.md` (Ja zur Veröffentlichung von 5.17.0 bis 5.20.0, jeweils nach grünem Prüflauf und Rückmeldung zur vorigen Version).
- **Offen für den Nutzer:** `arbeit/0061 Fragen aus den Bau-Sitzungen.md`.
- **Dem Nutzer noch zu nennen:** `splitview.show` bekam zusätzlich `{ animated }`. In der Designrichtlinie wurden auch nicht einzeln aufgeführte alte Namen nachgezogen (15.17, Zeile `presentation`).
- **Selbst gefundene Fehler für den Bericht zu 5.19.0** (0063): Nach dem ⓧ und einem Vorschlag ersetzte ‚Rückgängig‘ den Vorschlag durch den alten Text. Smiley ganz am Anfang vor einer
  leeren Zeile machte eine Leerzeile zu viel.
- **Nutzungsgrenze:** Alle Sitzungen teilen sich eine Grenze je fünf Stunden, am 22.12.2026 war sie nach gut einer Stunde zu viert erreicht.

- **5.21.0 / 3.78.0** (`bau-0063-nacht`, 6d72120 / 8892f52, 23.12.2026 06:40 UTC): fünf Nachtpunkte gebaut, nicht freigegeben, voller Lauf bei 0063 läuft neu. Den Bericht mit den offenen Freigaben gibt 0063 dem Nutzer dort.
- **Freigabe laut Sitzung 0063** (dort im Chat, 23.12.2026, ‚Ja, alle fünf Punkte frei‘, gemeldet 07:40 UTC): Regeltexte zu APD-184/185/187, APD-186, RLB-134, APD-189, APD-139. Baut 0063 auf `bau-0063-nacht` (mit 5.20.0 zusammengeführt: fc8483b / 9bd2050), hier nicht parallel bauen. APD-189 und APD-139 werden eigene Versionen nach 5.21.0. Veröffentlichen ist damit nicht freigegeben.
