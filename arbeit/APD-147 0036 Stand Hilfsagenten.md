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

- `node tests/lauf-selbsttest.mjs`: alles in Ordnung, mit Gegenprobe (ohne Lesespur, `PRUEF_LESESPUR_AUS=1`, werden APD-147/T-15 und T-16 rot – der
  Selbsttest prüft das selbst).
- `node werkzeug/veroeffentlichen-selbsttest.mjs`: rot nur APD-5/E-1 (doku.mjs, wegen Zeile 53 der Möglichkeiten-Datei, s. u.); mit dieser Zeile
  testweise korrigiert (danach zurückgesetzt): alle Fälle grün, darunter APD-147/T-28 (los, Stufe Text, Probe-Prüflauf) und APD-128/M-16.
- Echter Versuch im Reiselogbuch (lauf aus dem Arbeitsstand, `--nur ablauf-suche-menue --browser chromium`): erster Lauf grün in 00:55, Spur mit
  `tests/ablauf-suche-menue.mjs` und `../AppDesign/fassung/5.8.0/tests/` (ablauf, hig, pruefe, safari); zweiter Lauf mit `--gruen-uebernehmen`:
  ‚= übernommen: ablauf-suche-menue · chromium (grün am 10.12.2026 23:06)‘, ‚Alle 1 Läufe grün in 00:00 – davon 1 übernommen‘. `doku-regeln` (Vorlauf,
  nie übernommen): rot nur mit APD-78/S-2 aus Zeile 53 der Möglichkeiten-Datei. Danach `tests/out/` im Reiselogbuch gelöscht, git status sauber.

## Offen (Hauptsitzung)

- `arbeit/APD-147 0036 B Möglichkeiten und Testfall-Liste.md` Zeile 53 nennt die Fälle 15 und 16 ohne Elternnummer (statt ‚APD-147/T-15 und T-16‘) –
  doku-regeln meldet APD-78/S-2; dadurch auch APD-5/E-1 im Veröffentlichungs-Selbsttest rot.
- Texte (Zusammenarbeit W-6/W-7, CHANGELOG, Backlog, Versionsgeschichten) schreibt die Hauptsitzung.
