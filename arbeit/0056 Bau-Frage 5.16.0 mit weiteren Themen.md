# Bau-Frage: weitere Themen in AppDesign 5.16.0 (Sitzung AppDesign 0056)

**Stand 21.12.2026** · Du willst zu 5.16.0 etwas dazunehmen. Nichts ist veröffentlicht. Gebaut wird erst nach deinem ‚Ja‘, und zwar nur auf den Vorbereitungs-Zweigen. Ob es danach auf `main` geht, frage ich getrennt.

## Was zur Auswahl steht

Möglichkeit und Testfall-Liste hast du für Paket A und Paket C am 21.12.2026 (Sitzung AppDesign 0054) schon entschieden.

### Paket A: APD-175 + APD-165 (Empfohlen)

- **APD-175:** `backlog.mjs` gibt auch einzelne Schritte eines Themas aus (z. B. `APD-135/B-3.3`). Heute meldet es dafür ‚steht in keinem Backlog‘. Testfälle APD-175/T-1 bis T-3 mit Gegenprobe.
- **APD-165:** `vorbereiten --fassung` liest die Texte der Fassung aus `origin/main` statt still den Arbeitsstand zu nehmen, nennt ein fehlendes `--app` und sagt ‚schon veröffentlicht‘ nur, wenn es stimmt. Testfälle APD-165/T-1 bis T-3 mit Gegenprobe. Dazu startet `los` den Selbsttest auch, wenn sich nur `tests/offline.mjs` geändert hat (ein Fall im Selbsttest).
- **Dateien:** `werkzeug/backlog.mjs`, `tests/doku.mjs`, `werkzeug/veroeffentlichen.mjs`, `werkzeug/veroeffentlichen-selbsttest.mjs`. Am Gerät ändert sich nichts, kein neuer Testfall (User).
- **Umsetzung:** Hauptsitzung, geschätzt 10–15 min mit knapper Vorprüfung. Der volle Prüflauf wird nicht merklich länger.
- **Grund:** Es sind Werkzeuge wie die vier Themen, die schon in 5.16.0 stecken, und du sparst einen eigenen vollen Prüflauf (zuletzt 121:52 min).

### Paket B: APD-182

- `lagebild.mjs` warnt, wenn die Sitzungsdatei zur Kennung fehlt und es deshalb die neueste andere liest. Heute geschieht das still.
- **Möglichkeit:** eine, einfacher Einbau: ‚⚠ Datei zur Kennung fehlt – neueste genommen‘ unter ‚Auffälligkeiten‘.
- **Testfälle (automatisch):** APD-182/T-1 Datei fehlt → Warnung steht da; APD-182/T-2 Datei da → keine Warnung; Gegenprobe: ohne die Warnung ist APD-182/T-1 rot.
- **Umsetzung:** Hauptsitzung, `werkzeug/lagebild.mjs` und `tests/lagebild.mjs`, geschätzt 5 min. Priorität 3, bisher nicht beobachtet.

### Paket C: APD-176 + APD-161

- **APD-176:** Die Prüfung `ablauf-navigation` wartet, bis die Startliste sichtbar ist, statt sofort zu klicken (Wackler in WebKit). Testfälle APD-176/T-1 und T-2 mit Gegenprobe.
- **APD-161:** Neue Prüfung für den Feldwechsel mit Tastatur zu einem Feld über dem oberen Rand, iPhone hoch und quer, iPad quer. Testfälle APD-161/T-1 bis T-10 mit Gegenprobe.
- **Usertest:** P-144 bekommt einen weiteren Testfall (User): ‚Pfeil über der Tastatur am iPhone quer‘.
- **Umsetzung:** Hilfsagent (Vorlage APD-161), geschätzt 30–45 min, davon das meiste Prüfläufe. Der volle Prüflauf wird 30–60 s je Browser länger.
- **Risiko:** Findet die neue Prüfung am Rollen einen echten Fehler, hält das 5.16.0 auf. Deshalb empfehle ich Paket C für die nächste Version.

APD-166 (Kacheln mit ‚0 Treffer‘) ist nicht dabei: Es soll mit dem nächsten Vorlage-Thema kommen. Willst du es trotzdem, schreib es im Chat.

## Regeln

- **Anzahl der Themen:** 5.16.0 hat vier Themen, die Regel nennt höchstens zwei (0 Nr. 8). Mit Paket A wären es sechs. Das ist vertretbar, weil es kleine Werkzeug-Themen mit eigenen Testfällen sind. Wird der Prüflauf rot, ist die Suche nach der Ursache aber aufwendiger.
- **Wortlaut:** Keine Regel ändert sich.
- **AD-Bean:** keine, weil nur Werkzeuge und Prüfungen betroffen sind.
- **Prüflauf:** Stufe voll, erst nach deinem getrennten ‚Ja‘ zur Veröffentlichung.

## Vorprüfungen vor `los`

- **a) voll:** neue Prüfungen rot gegen 5.15.0, danach in Chromium und WebKit grün, Gegenproben. Bei Paket A rund 5 min mehr, bei Paket C deutlich mehr.
- **b) knapp (Empfohlen):** nur rot gegen 5.15.0 in einem Browser. Das Grün zeigt der volle Prüflauf.
- **c) keine.**

## Fragen im Fenster

1. Welche Pakete kommen dazu (mehrere möglich)?
2. Soll ich AppDesign 5.16.0 mit den gewählten Paketen bauen (nur Vorbereitungs-Zweige, Prüflauf später Stufe voll)?
3. Welche Vorprüfungen?

## Entscheidung (Nutzer 21.12.2026, Sitzung AppDesign 0056, im Fenster)

1. Paket A, B und C kommen in 5.16.0.
2. Bauen: ‚Ja‘, nur auf den Vorbereitungs-Zweigen. Für `main` gibt es weiter kein ‚Ja‘.
3. Vorprüfungen: knapp.
