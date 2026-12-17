# APD-147/M-3: Stand Hilfsagent 1 (AppDesign 0043)

**Stand 17.12.2026** · Zweig `vorbereitung-5.12.1` (AppDesign). Reiselogbuch unverändert. Messmodul: `/tmp/claude-0/s/674629289337/scratchpad/h1/`.

## Erledigt
- Umbau in `tests/` (Arbeitsstand) und `fassung/5.12.1/` (mit `fassung`):
  - `pruefe.mjs` `ruhe()`: in jedem Bild, Mindest-Ruhezeit 100 ms (`RUHE_MIN_MS`), Obergrenze 5 s (`RUHE_MAX_MS`); Optionen nur für Gegenproben
  - `pruefe.mjs` `rotateTo`: Option `nachResize`; `GEGENPROBEN_MASSE.sicherrand` (R-1.7)
  - `ablauf.mjs` `checkNavigation` → `ruhig` mit `warteBis`; Gegenprobe `navigation:ruhig` (`NAVIGATION_GEGENPROBEN`)
  - `hig.mjs` `rotate` → `rotateTo(…, { nachResize: 400 })`; `safe` → drei Bildwechsel, dann `ruhe()`
  - `katalog.mjs` → `beanDa`/`startlisteDa` (warteBis) statt 900 ms
  - `pruefseite.mjs` `nachweisRuhe` (APD-147/T-29, APD-147/T-30) im Teil werte; Gegenproben `pruefseite:ruheOhneMindestzeit`, `pruefseite:ruheOhneAnimation`; `lauf-selbsttest.mjs` Beispiele

## Prüfungen mit Ergebnis
- `bausteine-pruefseite` werte: Chromium grün, WebKit grün
- Gegenprobe `pruefseite:ruheOhneMindestzeit` (APD-147/T-29): Chromium rot, WebKit rot (richtige Meldung)
- Gegenprobe `pruefseite:ruheOhneAnimation` (APD-147/T-30): Chromium rot, WebKit rot (richtige Meldung)
- `ablauf-navigation`: Chromium grün, WebKit grün
- Gegenprobe `navigation:ruhig` (APD-147/T-31): Chromium rot, WebKit rot (‚nicht zurück in der Startliste‘, ‚Inhalt nicht offen‘); erster Versuch brach mit Timeout ab (ruhig wartete nirgends) – seitdem nur nach dem Wischen (ziehe)
- `drehen:beside`, `drehen:oben`, `drehen:springt` (APD-147/T-32): Chromium rot, WebKit rot, je mit der erwarteten Meldung
- `masse:sicherrand` (APD-147/T-33): Chromium rot (17× ‚R-1.7 … liegt N px oben‘)

## Gerade dran
- `masse:sicherrand` WebKit, `--gegenprobe katalog`, dann Stichprobe (APD-147/T-34)

## Nächste Schritte
1. Gegenprobe `navigation:ruhig` (APD-147/T-31) Chromium und WebKit; `ablauf-navigation` grün in beiden
2. `drehen:beside`, `drehen:oben`, `drehen:springt` (APD-147/T-32) Chromium und WebKit
3. `masse:sicherrand`, `--gegenprobe katalog` (APD-147/T-33) Chromium und WebKit
4. Stichprobe nachher (APD-147/T-34), `lauf-selbsttest`
