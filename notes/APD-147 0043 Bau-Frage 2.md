# Bau-Frage neu: AppDesign 5.12.1 / Reiselogbuch 3.69.1 (AppDesign 0043)

**Stand 17.12.2026** · Wie gewünscht nach dem nächsten Thema neu gestellt (‚Vergiss das Nein …‘, Backlog `850625f`).

## Ergebnis der Punkte aus UEBERGABE 0041

| | Punkt | Ergebnis |
|---|---|---|
| 1 | Safari-Modell bei ‚Programm‘ iPhone quer (26 px) | verworfen, nicht eingetragen |
| 2 | Prüfung für APD-135/T-14 (keine alten CSS-Klassen) | als Nachtrag zu APD-135 eingetragen (`0c41ac2`) |
| 3 | R-1.8 präzisieren | Wortlaut freigegeben, unter ‚Nächste Version‘ (`0c41ac2`) |
| 4 | APD-135 weiter (Baustein-Anteil der App streichen, dann Schritt 4) | steht schon so im Backlog bei APD-135, kein neuer Eintrag nötig |

Die Punkte aus UEBERGABE 0040 Abschnitt 4 gelten weiter. Ich schlage sie einzeln vor, wenn du sie als Thema wählst.

## Inhalt der Version

| Punkt | Was | Wer | Dauer (geschätzt) |
|---|---|---|---|
| P-139/1 | Korrektur gewählte Kachel (fertig auf den Zweigen) | – | – |
| APD-172 | Zusammenarbeit 3.27.0 (fertig auf dem Zweig) | – | – |
| R-1.8 | Wortlaut präzisiert (Designrichtlinie, reiner Text) | ich | etwa 5 min |
| APD-147/M-3 | feste Wartezeiten durch Warten auf den Zustand ersetzen (`pruefe.mjs`, `ablauf.mjs`, `hig.mjs`, `katalog.mjs`), Testfall-Liste APD-147/T-29 bis T-34 | **Hilfsagent** (Opus 5.5, hoch): 4 Dateien, mehr als 30 min | 1,5–2,5 h |
| APD-135/T-14 *(Frage 3)* | `schnittstelle-regeln` meldet alte CSS-Klassen, mit Gegenprobe | ich: 1 Datei | 20–30 min |

- **Versionsnummer:** die vorbereitete 5.12.1 / 3.69.1. Gründe wie in `arbeit/APD-147 0043 Bau-Frage.md`: Usertest P-140 bleibt gültig, es entsteht keine ungenutzte Fassung.
- **Prüflauf:** Stufe voll (AppDesign ändert sich).
- **0 Nr. 8:**
  - Themen sind P-139/1 und APD-147. R-1.8 ist reiner Text wie APD-172.
  - APD-135/T-14 gehört zum Thema APD-135, ist aber nur eine kleine Ergänzung einer vorhandenen Prüfung. Deshalb steht es einzeln zur Wahl (Frage 3). Ohne APD-135/T-14 bleibt die Version bei 2 Themen.
- **Usertest:** P-140 wie vorbereitet. M-3, R-1.8 und APD-135/T-14 zeigen sich am Gerät nicht.
- **AD-Bean:** keine, nur Prüfungen und Text.

## Vorprüfungen vor `los` (Frage 2)

| | Was | Dauer (geschätzt) |
|---|---|---|
| **a voll (Empfohlen)** | Gegenproben APD-147/T-29 bis T-33 (und APD-135/T-14) rot; Stichprobe der Messung (9 Läufe) in Chromium und WebKit mit Zeit je Lauf (T-34) | 40–50 min |
| b knapp | nur die Gegenproben, in Chromium | 15–20 min |
| c keine | – | 0 |

Empfehlung a, weil M-3 das Warten vor jeder Messung in allen Prüfungen ändert. Ein Fehler zeigt sich sonst erst im vollen Lauf, nach bis zu 2 h. Beim ersten Mal hattest du b gewählt.

## Zeitplan (geschätzt)

Zweige zusammenführen 10 min · Umsetzung 1,5–2,5 h (Hilfsagent, APD-135/T-14 und R-1.8 gleichzeitig durch mich) · Vorprüfung a 40–50 min bzw. b 15–20 min · Texte 15 min · Prüflauf voll 105–137 min · Pages 2 min · **zusammen etwa 4,5–6 h**.

**Bau-Frage:** Soll ich Version AppDesign 5.12.1 / Reiselogbuch 3.69.1 mit P-139/1, APD-172, R-1.8 und APD-147/M-3 erstellen (Prüflauf Stufe voll)?

---

Nächste Version AppDesign: 4 Punkte bereit (APD-172, P-139/1, APD-147/M-3, R-1.8) · Reiselogbuch: 1 Punkt bereit (P-139/1) · Offen im Backlog: AppDesign APD-135 (mit APD-135/T-14), APD-136, APD-142, APD-149 (Prio 1), APD-147 b/c; Reiselogbuch RLB-134, RLB-135.
