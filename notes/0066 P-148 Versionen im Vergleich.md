# P-148: ⓧ und Pfeil in 5.18.0, 5.19.0 und 5.19.1

**Stand 23.12.2026** · Sitzung AppDesign 0066 · WebKit, iPhone hoch 393 × 852 · Anlass: Hinweis von 0061, das iPhone lief bei P-148/1 noch mit 3.75.0 / 5.18.0

Werkzeug: `0061 P-148 Nachstellung.cjs` (viertes Argument = Tippdauer) mit 3.75.0 / 5.18.0 (3fbabde), 3.76.0 / 5.19.0 (d5c7ccf) und `bau-0062-stufe3` (5f7dcae / aa78c82). Tippdauer 20, 60, 80, 100, 130 und 200 ms,
bei 5.19.1 nur 20, 80 und 200 ms. Den Verlauf beim Drücken und Loslassen habe ich zusätzlich je Bild am Feld ‚Preis‘ gemessen, mit 20 und 130 ms.

| Tippdauer | 5.18.0 | 5.19.0 | 5.19.1 |
|---|---|---|---|
| 20 und 60 ms | ⓧ und Pfeil richtig; **nach dem Vorschlag steht der Pfeil statt des ⓧ** | alles richtig | alles richtig (20 ms) |
| ab 80 ms | Schaltfläche rutscht weg, solange der Finger liegt und bis das Hervorheben abgeklungen ist, danach steht sie wieder richtig; **der Tipp leert nicht und holt nichts zurück** | Tipp wirkt, aber **die Schaltfläche bleibt an der falschen Stelle** | alles richtig (80 und 200 ms) |

## Was daraus folgt

- **Gesichert:** Die CSS-Regel wirkt in 5.18.0 und in 5.19.0 falsch, nur mit anderen Folgen. 5.19.1 behebt beides.
- **P-148/4 (‚x fehlt‘):** passt genau zu 5.18.0 mit kurzem Tipp. 5.19.0 hatte das schon behoben (CHANGELOG 5.19.0, ‚Rückgängig nach dem ⓧ‘).
- **P-148/9 (Pfeil holt nichts zurück, Menü ‚Einsetzen‘):** passt zu beiden Versionen.
- **‚x außerhalb vom Feld‘:** passt zu 5.19.0 dauerhaft, zu 5.18.0 nur kurz beim Drücken.
- **Vermutung:** Alle iPhone-Punkte liefen mit 5.18.0. Belegt ist die Version nur für P-148/1.
- ‚5.19.0 hat den Pfeil kaputt gemacht‘ (0061) ist damit nicht haltbar: Ab 80 ms wirkte er auch in 5.18.0 nicht.
