# APD-164 und APD-163 – Stand Hilfsagent (Sitzung AppDesign 0021)

**04.12.2026** · AppDesign Zweig `vorbereitung-5.3.0` · nach 0 Nr. 30 · Auftrag: `arbeit/APD-164 APD-163 0020 Klärung.md`

## Erledigt

- Klärung, `werkzeug/veroeffentlichen.mjs` und `werkzeug/veroeffentlichen-selbsttest.mjs` gelesen. Gegenproben des Skripts: `VEROEFF_GEGENPROBE=<wert>`
  direkt an der Stelle im Skript, im Selbsttest als `pruefe(!fall({ VEROEFF_GEGENPROBE: … }))` (wie APD-138/D-18); `tests/doku.mjs` – `checkGegenproben`
  zählt nur die Tabellen der App-Prüfungen, nicht das Werkzeug.
- `tests/out/` ist im Reiselogbuch über `tests/.gitignore` (`out/`) ignoriert (geprüft mit `git check-ignore`).

- APD-164 im Skript: `vorbereiten` – `--fassung` mit drei Abbrüchen (mit `--ad`; nicht auf `origin/main`; nicht neuer als die Fassung der App),
  `F = X || FA || altF` mit Gegenprobe `VEROEFF_GEGENPROBE=fassung`; Hinweis in `aeltereFassungen` nennt beide Wege; Kopf und Aufrufzeile ergänzt.
- APD-163 im Skript: `keepWobblyOutput(a)` (Gegenprobe `VEROEFF_GEGENPROBE=wackler`) im `finally` vor `removeProbe(a)`; Zeile in der
  Zusammenfassung bzw. an der Abbruchmeldung.
- Selbsttest: V-5 am Lauf von D-4, V-4/V-6/V-1/V-3 in Kopie 1 danach, V-2 nach APD-5/E-2; W-1 am Lauf von F-1, W-3 am Lauf von F-2, W-2 und W-4 neu.

## Gerade dran

- nichts – Auftrag fertig, Bericht an die Hauptsitzung.

## Nächste Schritte

- Hauptsitzung: CHANGELOG 5.3.0 mit Testfällen, Backlog, ggf. `stufe` und `los`.

## Prüfungen

- Selbsttest 1. Lauf: 78 Fälle, 77 grün, 196 s. Rot nur APD-5/E-1 (doku.mjs, APD-78/S-2): diese Stand-Datei nannte eine alte Nummer ohne
  Thema – behoben. Alle neuen Fälle V-1 bis V-6 und W-1 bis W-4 grün, beide Gegenproben (V-6, W-4) rot wie verlangt.
- Selbsttest 2. Lauf: 78 Fälle, alle grün, 207 s (vorher 68 Fälle in 217 s). ReiseLogBuch danach unverändert (`git status` leer), keine `.probe-*` übrig.
