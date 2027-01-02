# Bau-Frage: AppDesign 5.12.1 / Reiselogbuch 3.69.1 mit APD-147/M-3 und APD-135/B-3.3 (AppDesign 0043)

**Stand 17.12.2026** · Das APD-Thema ist geklärt: APD-135/B-3.3, Möglichkeit b. Wie vereinbart folgt jetzt die Bau-Frage (Backlog `ed33b69`).

## Inhalt der Version

| Punkt | Was | Wer | Dauer (geschätzt) |
|---|---|---|---|
| P-139/1 | Korrektur gewählte Kachel, fertig auf den Zweigen | – | – |
| APD-172 | Zusammenarbeit 3.27.0, fertig auf dem Zweig | – | – |
| R-1.8 | Wortlaut präzisiert (Designrichtlinie 17, reiner Text) | ich | etwa 5 min |
| APD-147/M-3 | feste Wartezeiten durch Warten auf den Zustand ersetzen (`tests/pruefe.mjs`, `ablauf.mjs`, `hig.mjs`, `katalog.mjs`), Testfall-Liste APD-147/T-29 bis T-34 | Hilfsagent 1 (Opus 5.5, hoch) | 1,5–2,5 h |
| APD-135/B-3.3 | reine Doppelungen streichen (24 Aufrufe in `regeln-ablauf`, `ablauf-beruehren`, `kontextmenue-regeln`), neue Gegenprobe `katalog:gesperrt`, dazu APD-135/T-14 (`schnittstelle-regeln` mit `ALTE_KLASSEN`), Testfall-Liste APD-135/T-14, T-17 bis T-27 | Hilfsagent 2 (Opus 5.5, hoch), **nach** Hilfsagent 1, weil beide `katalog.mjs` ändern | 1–1,5 h |

- **Versionsnummer:** die vorbereitete 5.12.1 / 3.69.1. Es ändern sich nur Prüfungen und Text, Usertest P-140 bleibt wörtlich gültig. Die Fassung 5.12.1 wird mit `fassung` neu geschrieben (noch nicht veröffentlicht).
- **Zweige:** Vorher führe ich `main` in beide Vorbereitungs-Zweige und führe die Backlogs zusammen (UEBERGABE 0042 Abschnitt 3).
- **Prüflauf:** Stufe voll.
- **AD-Bean:** keine, nur Prüfungen und Text.
- **Usertest:** P-140 wie vorbereitet. Nichts davon zeigt sich am Gerät.
- **Wer setzt um (0 Nr. 30):** zwei Hilfsagenten einzeln nacheinander, je mehr als 3 Dateien bzw. 30 min. Die Texte (CHANGELOG mit Nachweis-Tabelle, Backlog, Versionsgeschichten, R-1.8) schreibe ich selbst. Erinnerung alle 2 h.

## 0 Nr. 8: drei Themen (Frage 2)

Eine Version hat höchstens 2 Themen. Hier sind es drei: P-139/1 (Korrektur), APD-147 und APD-135. R-1.8 und APD-172 sind reiner Text.
- **Ja zur Abweichung (Empfohlen):** Alle drei ändern nur Prüfungen bzw. eine CSS-Zeile, und ein voller Lauf prüft alles auf einmal. Getrennt bräuchte jede Version ihren eigenen vollen Lauf (etwa 2 h).
- **Nein:** APD-135/B-3.3 kommt in eine eigene Version danach.

## Vorprüfungen vor `los` (Frage 3)

| | Was | Dauer (geschätzt) |
|---|---|---|
| **a voll (Empfohlen)** | alle Gegenproben der Testfall-Listen rot (APD-147/T-29 bis T-33, APD-135/T-14, T-17 bis T-25, T-27); Stichprobe der Messung (9 Läufe) und die 3 geänderten Prüfdateien der App in Chromium und WebKit, mit Zeit je Lauf (APD-147/T-34) | 60–75 min |
| b knapp | nur die Gegenproben, in Chromium | 25–30 min |
| c keine | – | 0 |

Ich empfehle a, weil M-3 das Warten vor jeder Messung ändert und B-3.3 Prüfungen streicht. Ein Fehler zeigt sich sonst erst im vollen Lauf, nach bis zu 2 h.

## Zeitplan (geschätzt)

| Schritt | Dauer |
|---|---|
| Zweige | 10 min |
| Hilfsagent 1 | 1,5–2,5 h |
| Hilfsagent 2 | 1–1,5 h |
| Vorprüfung a | 60–75 min |
| Texte | 20 min |
| Prüflauf voll | 105–137 min |
| Pages | 2 min |
| **Zusammen** | **etwa 5,5–7,5 h** |

Am Ende stelle ich dir Usertest P-140.

**Bau-Frage:** Soll ich Version AppDesign 5.12.1 / Reiselogbuch 3.69.1 mit P-139/1, APD-172, R-1.8, APD-147/M-3 und APD-135/B-3.3 erstellen (Prüflauf Stufe voll)?

---

Nächste Version AppDesign: 5 Punkte bereit (APD-172, P-139/1, APD-147/M-3, R-1.8, APD-135/B-3.3) · Reiselogbuch: 1 Punkt bereit (P-139/1) · Offen im Backlog: AppDesign APD-135 Schritt 4, APD-136, APD-142, APD-149 (Prio 1), APD-147 b/c; Reiselogbuch RLB-134, RLB-135.
