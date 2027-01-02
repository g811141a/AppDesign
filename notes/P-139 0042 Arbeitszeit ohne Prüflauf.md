# Arbeitszeit der CSS-Korrektur ohne Prüflauf (AppDesign 0042)

**Stand 17.12.2026**

Die CSS-Zeile selbst ist in Sekunden geändert. Die übrige Zeit geht für das, was 0 Nr. 1 und 0 Nr. 9 bei einem Fehler vom Gerät verlangen:

| Schritt | Dauer | Grundlage |
|---|---|---|
| Neue Prüfschritte in `ablauf-beruehren` schreiben (gewählte Kachel lange drücken, Farben vorher und nachher vergleichen) | etwa 5 min | Schätzung |
| Prüfung gegen den veröffentlichten Stand 3.69.0: muss **rot** sein (Chromium und WebKit) | etwa 4,5 min | belegt: `ablauf-beruehren` dauert 2:09 (Chromium) und 2:13 (WebKit) |
| CSS-Zeile ändern, `vorbereiten`, `fassung` | etwa 1–2 min | Schätzung |
| Prüfung nach der Korrektur: muss **grün** sein (Chromium und WebKit) | etwa 4,5 min | belegt wie oben |
| Texte: CHANGELOG mit Usertest P-140, Backlog, R-7.1, Versionsgeschichten, `doku-regeln` (2 s) | etwa 5 min | Schätzung |
| **Zusammen** | **etwa 20 min**, davon gut 9 min reine Laufzeit der Prüfungen | |

- Die **30–45 min** von vorhin galten mit **Hilfsagent**: Er muss sich erst einlesen. Ohne Hilfsagent sind es die 20 min oben.
- Den eigentlichen Unterschied macht der volle Prüflauf (etwa 137 min). Das steht in `arbeit/P-139 0042 Warum so lange.md`.
