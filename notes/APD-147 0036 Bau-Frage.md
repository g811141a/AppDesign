# Bau-Frage: AppDesign 5.9.0 – APD-147 B (AppDesign 0036)

**Stand 10.12.2026**

## Was gebaut würde

- **APD-147 B, Möglichkeit 1 Lesespur:** Startet `los` dieselbe Version noch einmal (nach Rot oder Abbruch), übernimmt `lauf.mjs` grüne Ergebnisse
  mit gleicher Prüfsumme. Wackler, rote Prüfungen, Vorlauf und Gegenproben laufen immer neu.
- Testfall-Liste APD-147/T-13 bis T-28, Gegenprobe ohne Lesespur (`arbeit/APD-147 0036 B Möglichkeiten und Testfall-Liste.md`).
- Zusammenarbeit 3.25.0 mit dem freigegebenen Wortlaut APD-147/W-6 und W-7 (`arbeit/APD-147 0036 B Wortlaut.md`).
- AD-Bean: keine, weil nur Werkzeug (`tests/lauf.mjs`, `werkzeug/veroeffentlichen.mjs`) und Zusammenarbeit.

## Wie

- Den Bau macht ein Hilfsagent (0 Nr. 30): Opus 5.5, Aufwand hoch, einzeln, Stand-Datei `arbeit/APD-147 0036 Stand Hilfsagenten.md`, 2-h-Erinnerung.
- Danach schreibe ich CHANGELOG, Backlog und Versionsgeschichten und starte `los`.

## Stufe und App

- **Empfohlen: nur AppDesign 5.9.0, Reiselogbuch bleibt auf Fassung 5.8.0.** `los` ohne `--app` prüft dann AppDesign 5.9.0 voll in einer Kopie des
  Reiselogbuchs (Probe-Prüflauf, rund 130 min). Es gibt keine neue App-Version und keinen Usertest am Gerät. B wirkt im Reiselogbuch ab der
  nächsten App-Version, die die Fassung hebt (fast jede, Zählung 0035).
- Mit dem Reiselogbuch: 3.66.1 auf Fassung 5.9.0, Prüflauf voll. Das braucht einen Usertest mit /0 ‚Version prüfen‘, obwohl sich an der App nichts ändert.

## Kontext

- Stand jetzt rund 160.000. Der Bau läuft im eigenen Kontext des Hilfsagenten. Bericht und `los` dürften diese Sitzung über 200.000 bringen. Dann
  übergebe ich nach dem fertigen Schritt (0 Nr. 13), nicht mitten im Bau.
