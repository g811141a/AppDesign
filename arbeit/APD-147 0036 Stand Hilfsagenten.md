# APD-147 B: Stand Hilfsagent (AppDesign 0036, Version 5.9.0)

**Stand 10.12.2026** · Auftrag: Möglichkeit 1 ‚Lesespur‘ mit Testfall-Liste APD-147/T-13 bis T-28 (`arbeit/APD-147 0036 B Möglichkeiten und Testfall-Liste.md`).

## Erledigt

- `tests/read-trace.mjs` (neu): Vorlademodul, über `NODE_OPTIONS=--import=…` in jedem Prüfprozess und seinen Node-Kindprozessen; Spur je Lauf in
  `tests/out/lesespur/<Lauf>.txt` (gelesen, Ordner gelistet, selbst geschrieben).
- `tests/lauf.mjs`: Prüfsumme je Lauf, Ablage `tests/out/gruen.json`, Schalter `--gruen-uebernehmen`, Ausgabe ‚= übernommen: … (grün am …)‘ und
  ‚davon N übernommen‘, Liste `tests/out/uebernommen.json`.
- `tests/lauf-selbsttest.mjs`: APD-147/T-13 bis T-27 und die Gegenprobe ohne Lesespur (`PRUEF_LESESPUR_AUS=1`).
- `werkzeug/veroeffentlichen.mjs`: `los` gibt `--gruen-uebernehmen` an `tests/alle.mjs` (App-Repo, Probe-Prüflauf, Stufe Text), nennt ‚N übernommen‘;
  gruen.json der Probe-Kopie bleibt als `tests/out/gruen-probe.json` im App-Repo.
- `werkzeug/veroeffentlichen-selbsttest.mjs`: APD-147/T-28 (drei Prüfungen), APD-128/M-16 angepasst (einziger Parameter jetzt `--gruen-uebernehmen`).

## Prüfungen

- `node tests/lauf-selbsttest.mjs`: alles in Ordnung (mit Gegenprobe: ohne Lesespur werden APD-147/T-15 und T-16 rot).
- `node werkzeug/veroeffentlichen-selbsttest.mjs`: alle neuen Fälle grün; rot nur APD-5/E-1 (doku.mjs) – siehe offene Punkte.

## Gerade dran / nächste Schritte

- Echter Versuch im Reiselogbuch (`ablauf-suche-menue`, zweimal, dann `doku-regeln`), danach `tests/out/gruen.json` dort löschen.
- Offener Punkt für die Hauptsitzung: `arbeit/APD-147 0036 B Möglichkeiten und Testfall-Liste.md` Zeile 53 nennt die Fälle 15 und 16 ohne Elternnummer (statt ‚APD-147/T-15 und T-16‘) –
  doku-regeln meldet APD-78/S-2 (betrifft auch APD-5/E-1 im Veröffentlichungs-Selbsttest).
