# APD-162 – Einbau fertig, Bau-Frage AppDesign 5.2.0

**04.12.2026** · Sitzung AppDesign 0017 · Quelle: Bericht des Hilfsagenten, `arbeit/APD-162 0017 Stand Hilfsagenten.md`, Zweig `vorbereitung-5.2.0`

## Bericht des Hilfsagenten

- **Einbau** in `werkzeug/veroeffentlichen.mjs`, wie in der Testfall-Liste beschrieben:
  - Ohne vorbereitete App legt `los` die Kopie `.probe-reiselogbuch/` mit `fassung/5.2.0/` und `AD_NEEDED` 5.2.0 an.
  - Darin läuft `tests/alle.mjs` voll, mit derselben Wackler-Regel wie sonst. Ist die Probe rot, wird nichts veröffentlicht.
  - Die Kopie wird danach immer gelöscht.
- **Selbsttest** `werkzeug/veroeffentlichen-selbsttest.mjs`:
  - grün mit 68 Fällen, davon 6 neue zu APD-162 (F-1 bis F-3); F-4 erweitert einen vorhandenen Fall;
  - Gegenprobe: Ohne das Ersetzen der Fassung wird nur F-1 rot.
- **Echtprobe** (Kopie Reiselogbuch 3.60.0 mit Fassung 5.2.0, nur Chromium):
  - grün: `schnittstelle-regeln`, `version-regeln` und `ablauf-leer`;
  - rot: `doku-regeln` mit 1 Fehler. In der Versionsgeschichte der Designrichtlinie fehlte die Zeile 5.2.0. Die Zeile habe ich inzwischen mit den Texten nachgetragen.
- **ReiseLogBuch** ist unverändert, und es liegt keine Kopie mehr herum.

## Abweichungen von der freigegebenen Testfall-Liste (zur Bestätigung)

1. **Mehr Ersetzungen in der Kopie.** Mit nur `index.html`, `sw.js`, `tests/` und `AD_NEEDED` war `doku-regeln` in der Kopie rot, und das lag allein an der Kopie (12 Fehler). Deshalb ersetzt die Kopie zusätzlich:
   - die Versionsstellen der Doku wie bei `vorbereiten`: README-Tabelle und Links (R-10.4), Versionszeile in `PROMPT.md` und die eigene Designrichtlinie;
   - im CHANGELOG nur den Block /0 der neuesten Version;
   - dazu kommt ein leeres `git init` ohne Commit, weil `checkSchema` das Backlog nur aus Ordnern mit `.git` liest (sonst 127 Fehler).

   Danach blieb nur der echte Fehler (Zeile 5.2.0 fehlte). **Empfehlung: übernehmen.** Sonst wäre jeder Probe-Prüflauf rot, obwohl die Fassung in Ordnung ist.
2. **Neuer Handbefehl `probe [--app name] [--loeschen]`.** Er legt nur die Kopie an bzw. löscht sie. Damit lässt sich eine rote Probe von Hand mit einzelnen Prüfungen nachsehen. Das war nicht besprochen.
   **Empfehlung: behalten.** Er ist klein, `los` ruft ihn nicht auf, und er hilft bei der Fehlersuche.

## Texte (geschrieben, auf dem Zweig)

- **CHANGELOG 5.2.0:** APD-162 mit Selbsttestfällen, `CLAUDE.md` 2.16.0, Tokenvergleich und ‚AD-Bean: keine, weil nur ein Werkzeug geändert wird‘. Usertest: keiner, weil sich keine App ändert.
- **Backlog:** APD-162 steht unter ‚Erledigt‘ (5.2.0).
- **Versionsgeschichte Designrichtlinie:** 5.2.0 ohne Regeländerung.
- **Stufe:** Das Skript schlägt **voll** vor, weil AppDesign geändert ist. `los` läuft ohne `--app` und ist damit der erste echte Probe-Prüflauf (rund 75 min, Schätzung aus der `CLAUDE.md`).

## Tokenvergleich (`arbeit/APD-162 0017 Tokenvergleich.md`)

Die Werte stammen aus der letzten Ergebnis-Meldung jeder Sitzung, zum Listenpreis, Modell Opus 5.5.

| Sitzung | USD | Cache gelesen | Cache geschrieben | Ausgabe | Hilfsagenten |
|---|---|---|---|---|---|
| 0011 | 151,82 | 238,7 Mio. | 16,92 Mio. | 727.043 | ja |
| 0012 | 20,03 | 40,1 Mio. | 1,50 Mio. | 131.114 | ja |
| 0013 | 15,83 | 18,5 Mio. | 1,63 Mio. | 91.079 | ja |
| 0014 | 4,84 | 9,7 Mio. | 0,20 Mio. | 63.740 | nein (Vermutung) |
| 0015 | 6,96 | 14,4 Mio. | 0,38 Mio. | 80.939 | ja |
| 0016 | 2,66 | 4,0 Mio. | 0,16 Mio. | 27.601 | nein |

- **Zählen die Hilfsagenten mit?** Ja, das ist belegt (0015, 0013). Für die Hilfsagenten gibt es keine eigenen Einträge, ihr Verbrauch steckt in der Summe.
- **Gilt eine Meldung für die ganze Sitzung?** Ja, die Werte laufen über die ganze Sitzung weiter, auch über Neustarts (belegt). Die letzte Meldung ist also die Summe der Sitzung.
- **Hilfsagent dieser Sitzung:** 368.301 Token, 91 Werkzeugaufrufe, rund 39 min.

## Hinweis zu 0 Nr. 30

Die 2-h-Erinnerung ließ sich nicht anlegen, weil diese Sitzung auf Tiefe 8 von 8 steht und deshalb keine Erinnerungen anlegen darf. Der Hilfsagent ist inzwischen fertig.
