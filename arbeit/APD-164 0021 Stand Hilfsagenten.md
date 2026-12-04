# APD-164 und APD-163 – Stand Hilfsagent (Sitzung AppDesign 0021)

**04.12.2026** · AppDesign Zweig `vorbereitung-5.3.0` · nach 0 Nr. 30 · Auftrag: `arbeit/APD-164 APD-163 0020 Klärung.md`

## Erledigt

- Klärung, `werkzeug/veroeffentlichen.mjs` und `werkzeug/veroeffentlichen-selbsttest.mjs` gelesen. Gegenproben des Skripts: `VEROEFF_GEGENPROBE=<wert>`
  direkt an der Stelle im Skript, im Selbsttest als `pruefe(!fall({ VEROEFF_GEGENPROBE: … }))` (wie APD-138/D-18); `tests/doku.mjs` – `checkGegenproben`
  zählt nur die Tabellen der App-Prüfungen, nicht das Werkzeug.
- `tests/out/` ist im Reiselogbuch über `tests/.gitignore` (`out/`) ignoriert (geprüft mit `git check-ignore`).

## Gerade dran

- APD-164 (`--fassung`) im Skript.

## Nächste Schritte

- APD-163 (Wackler-Ausgaben vor `removeProbe` sichern) im Skript.
- Selbsttest: V-1 bis V-6 in Kopie 1 (D-4 erweitert um V-5), W-1/W-3 an F-1/F-2, W-2 und W-4 neu.
- Selbsttest ganz laufen lassen, Bericht.

## Prüfungen

- noch keine.
