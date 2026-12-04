# APD-158 und APD-159 – Stand Hilfsagent (AppDesign 0015)

Auftrag: Bau AppDesign 5.1.0 – Werkzeug `werkzeug/backlog.mjs` (APD-158), `checkBacklogHeads` in `tests/doku.mjs` mit Gegenprobe
`--gegenprobe backlog`, Grenze 200.000 (APD-159), Wortlaut der Zusammenarbeit nach `arbeit/APD-158 0014 Klärung.md`.

## Erledigt

- APD-159: `werkzeug/messung.mjs` `GRENZE = 200000`; `tests/messung.mjs` APD-20/H-2/K-3 auf 199.999 nicht fällig / 200.000 fällig.
- Wortlaut Zusammenarbeit: 0 Nr. 13, 15, 19, 30, 2.2, 2.4 (**Lesen:**-Absatz) genau nach der Klärung; Kopfzeile, Version und
  Versionsgeschichte unverändert (macht die Hauptsitzung).

## Gerade dran

- `werkzeug/backlog.mjs` (APD-158).

## Nächste Schritte

1. `werkzeug/backlog.mjs` bauen und von Hand prüfen.
2. `checkBacklogHeads` (APD-158/T-1 bis T-5) in `tests/doku.mjs`, Gegenprobe `--gegenprobe backlog` in `tests/lauf.mjs`.
3. Prüfen: `doku`-Prüfung gegen den Arbeitsstand, Gegenproben `backlog` und `schema`.

## Prüfungen

- `node tests/messung.mjs` → ‚messung: alles in Ordnung‘ (rc 0).
- `node tests/messung.mjs --gegenprobe` → ‚messung (Gegenprobe): 3 Fehler‘ (rc 0 = wie erwartet rot).
