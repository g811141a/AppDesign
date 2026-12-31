# Bau-Frage: AppDesign 5.12.1 / Reiselogbuch 3.69.1 mit APD-147/M-3 (AppDesign 0043)

**Stand 17.12.2026** · Grundlage: `arbeit/APD-147 0043 Messung Wartezeiten und Möglichkeiten.md` (Möglichkeit a gewählt).

## Inhalt der Version

| Punkt | Was | Stand |
|---|---|---|
| P-139/1 | Korrektur: Die gewählte Kachel behält mit offenem Kontextmenü ihre Farben (`design.css`, R-7.1, `ablauf-beruehren` P-139/F-1 bis P-139/F-3) | fertig auf `vorbereitung-5.12.1` / `vorbereitung-3.69.1` |
| APD-172 | Zusammenarbeit 3.27.0 (0 Nr. 1, 21, 30) | fertig auf `vorbereitung-5.12.1` |
| **APD-147/M-3** | Feste Wartezeiten an den größten gemeinsamen Stellen durch Warten auf den Zustand ersetzen (`tests/pruefe.mjs`, `ablauf.mjs`, `hig.mjs`, `katalog.mjs`). Keine neue Prüfung, Testfall-Liste APD-147/T-29 bis T-34 | neu |

- **Versionsnummer:** Ich empfehle, die schon vorbereitete Version **5.12.1 / 3.69.1** zu nutzen (UEBERGABE 0042 Abschnitt 3 lässt das zu). Gründe:
  - APD-147/M-3 ändert nur Prüfungen, nicht das Verhalten von App oder Design.
  - Usertest P-140 (/0 ‚Version prüfen‘ mit 3.69.1 / 5.12.1) bleibt wörtlich gültig.
  - Es entsteht keine Fassung 5.12.1, die keine App lädt.
  - Nach dem Einbau schreibt `node werkzeug/veroeffentlichen.mjs fassung` die Fassung 5.12.1 neu. Das ist erlaubt, denn 5.12.1 ist noch nicht veröffentlicht.
  - Die Alternative 5.13.0 / 3.70.0 bräuchte ein neues `vorbereiten` und neue Texte für P-140.
- **Zweige:** Vor dem Einbau führe ich `main` in beide Vorbereitungs-Zweige. Die Backlogs von `main` und Zweig werden zusammengeführt (UEBERGABE Abschnitt 3).
- **Prüflauf:** **Stufe voll**, denn AppDesign ändert sich (0 Nr. 2). Grüne Ergebnisse kann `los` nicht übernehmen, weil sich die Prüfdateien ändern.
- **Usertest:** P-140 wie vorbereitet. APD-147/M-3 zeigt sich am Gerät nicht.
- **AD-Bean:** keine, weil nur Prüfungen geändert werden.

## Wer setzt um (0 Nr. 30)

Ein **Hilfsagent** (Opus 5.5, Aufwand hoch). Grund: 4 Dateien und geschätzt 1,5–2,5 h, also mehr als die Grenze von etwa 30 min und 3 Dateien. Er sichert seinen Stand
in einer Stand-Datei unter `arbeit/` (0 Nr. 30) und auf `vorbereitung-5.12.1`. Die Erinnerung kommt alle 2 h (`send_later`). Die Rücksetzzeit der Nutzungsgrenze
(20:00 UTC) liegt nach der ersten 2-h-Erinnerung, also keine eigene Erinnerung dafür. Die Texte (CHANGELOG 5.12.1, Backlog, Versionsgeschichten) schreibe ich selbst.

## Vorprüfungen vor `los` (0 Nr. 21) – zweite Frage

| | Was | Dauer (geschätzt) | Empfehlung |
|---|---|---|---|
| **a voll** | Gegenproben APD-147/T-29 bis T-33 rot gegen die geänderten Stellen; die Stichprobe der Messung (9 Läufe) nach der Änderung grün in Chromium und WebKit, mit Zeit je Lauf (T-34, zugleich der Nachweis der Wirkung) | etwa 40–50 min | **Empfohlen:** Die Änderung trifft das Warten vor jeder Messung in allen Prüfungen. Ein Fehler zeigt sich sonst erst im vollen Lauf, nach bis zu 2 h |
| b knapp | nur die Gegenproben, in Chromium | etwa 15–20 min | spart Zeit, aber ohne WebKit und ohne Messung der Wirkung vor `los` |
| c keine | – | 0 | nicht empfohlen |

## Zeitplan (geschätzt)

| Schritt | Dauer |
|---|---|
| Zweige zusammenführen | etwa 10 min |
| Umsetzung durch den Hilfsagenten | 1,5–2,5 h |
| Vorprüfung a | 40–50 min |
| Texte | etwa 15 min |
| Prüflauf voll | 105–137 min (137 min zuletzt, kürzer um die Wirkung von M-3) |
| Pages | etwa 2 min |
| **Zusammen** | **etwa 4,5–6 h** |

Deine Mitarbeit: die zwei Fragen jetzt, am Ende Usertest P-140 am iPad.

**Bau-Frage:** Soll ich Version AppDesign 5.12.1 / Reiselogbuch 3.69.1 mit P-139/1, APD-172 und APD-147/M-3 erstellen (Prüflauf Stufe voll)?

---

Nächste Version AppDesign: 3 Punkte bereit (APD-172, P-139/1, APD-147/M-3) · Reiselogbuch: 1 Punkt bereit (P-139/1) · Offen im Backlog: AppDesign APD-135, APD-136, APD-142, APD-149 (Prio 1) und APD-147 b/c; Reiselogbuch RLB-134, RLB-135.
