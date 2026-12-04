# APD-158 und APD-159 – Stand Hilfsagent (AppDesign 0015)

Auftrag: Bau AppDesign 5.1.0 – Werkzeug `werkzeug/backlog.mjs` (APD-158), `checkBacklogHeads` in `tests/doku.mjs` mit Gegenprobe
`--gegenprobe backlog`, Grenze 200.000 (APD-159), Wortlaut der Zusammenarbeit nach `arbeit/APD-158 0014 Klärung.md`.

## Erledigt

- APD-159: `werkzeug/messung.mjs` `GRENZE = 200000`; `tests/messung.mjs` APD-20/H-2/K-3 auf 199.999 nicht fällig / 200.000 fällig.
- Wortlaut Zusammenarbeit: 0 Nr. 13, 15, 19, 30, 2.2, 2.4 (**Lesen:**-Absatz) genau nach der Klärung; Kopfzeile, Version und
  Versionsgeschichte unverändert (macht die Hauptsitzung).

- APD-158: `werkzeug/backlog.mjs` (Köpfe aller Repos, Einzelabruf, exportierte Funktionen); `tests/doku.mjs` `checkBacklogHeads`
  (APD-158/T-1 bis T-4, Unterprozess wie aus der App, aufgerufen in `checkCollab`), `GEGENPROBEN_BACKLOG` (APD-158/T-5);
  `tests/lauf.mjs` `--gegenprobe backlog`.

## Gerade dran

- nichts – Auftrag fertig, Bericht an die Hauptsitzung.

## Nächste Schritte (Hauptsitzung)

1. Kopfzeile, Version und Versionsgeschichte der Zusammenarbeit; Versionsgeschichte der Designrichtlinie (M-2); CHANGELOG, Backlog.
2. `werkzeug/backlog.mjs` in der Werkzeug-Tabelle von `README.md` nennen (fehlt dort, wie auch `messung.mjs`)?

## Prüfungen

- `node tests/messung.mjs` → ‚messung: alles in Ordnung‘ (rc 0).
- `node tests/messung.mjs --gegenprobe` → ‚messung (Gegenprobe): 3 Fehler‘ (rc 0 = wie erwartet rot).
- Probe-Lauf `doku-regeln` mit den Prüfungen des Arbeitsstands (Notizordner `probe/tests/doku-regeln.mjs`, dir = ReiseLogBuch) → nur
  ‚APD-135/M-2 Designrichtlinie allgemein: erste Zeile … ist 5.0.0, die Datei hat Version 5.1.0‘ (Versionsgeschichte schreibt die Hauptsitzung).
- Dasselbe mit `PRUEF_GEGENPROBE=backlog:APD-158/T-5` → zusätzlich ‚APD-158/T-1 AppDesign: APD-158 (Abschnitt 0.) steht 0-mal …‘ (rot wie erwartet).
- Probe über `lauf.mjs` des Arbeitsstands: `--gegenprobe backlog` → ‚alle 1 Läufe wurden rot‘; `--gegenprobe schema` → ‚alle 23 Läufe wurden rot‘.
- Von Hand verfälschtes Werkzeug (Titel 200, Zeile ‚Nächste Version‘ verändert, unbekannte Nummer rc 0) → APD-158/T-2, T-3, T-4 rot; danach zurückgesetzt.
- Reiselogbuch (Fassung 5.0.0): `node tests/doku-regeln.mjs` → nur dieselbe M-2-Meldung; `node tests/alle.mjs --gegenprobe schema --browser chromium`
  → ‚alle 23 Läufe wurden rot‘. `--gegenprobe backlog` kennt `lauf.mjs` der Fassung 5.0.0 nicht (startete die volle Gegenprobe, abgebrochen).
- `node werkzeug/veroeffentlichen-selbsttest.mjs` → ‚Selbsttest Veröffentlichungs-Skript: alle Fälle grün‘ (62 ✓).
- `node ../AppDesign/tests/lauf-selbsttest.mjs` (aus ReiseLogBuch) → ‚lauf-selbsttest: alles in Ordnung‘.
