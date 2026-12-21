# APD-161 / APD-176 – Stand des Hilfsagenten (Sitzung AppDesign 0056)

## Erledigt

- **APD-176** in `tests/ablauf.mjs`: `oeffne` in `checkNavigation` wartet auf ‚Zeile sichtbar und ruhig‘ (höchstens 5 s), sonst Meldung ‚APD-61 Startliste nach <Schritt> nicht
  sichtbar‘ und geordnetes Ende von `checkNavigation` (bisherige Meldungen bleiben erhalten). Aufrufe `PRUEF_GEGENPROBE=navigation:startlisteSpaet | startlisteWeg | startlisteOhneWarten`.

## Prüfungen APD-176 (iPhone hoch hell, Text 53, nur diese Ansicht)

| Lauf | alter Stand | neuer Stand |
|---|---|---|
| ohne Eingriff, Chromium | grün, 36,8 s | grün, 37,0 s |
| ohne Eingriff, WebKit | grün, 40,2 s | grün, 37,4 s |
| APD-176/T-1 (Liste 1 s später), Chromium | **grün** (Playwright wartet selbst, 1,45 s je Klick) | grün (1027–1051 ms gewartet) |
| APD-176/T-1, WebKit | – | grün (1018–1044 ms gewartet) |
| APD-176/T-2 (Liste bleibt weg), Chromium | rot: Abbruch `locator.click` nach 30 s, bisherige Meldungen verloren | rot nach 5036 ms mit eigener Meldung |
| APD-176/T-2, WebKit | – | rot nach 5039 ms mit eigener Meldung |
| Gegenprobe `startlisteOhneWarten`, Chromium | – | rot, 14 Fehler (‚vor dem Antippen nicht sichtbar‘) |

Folgerung: Die Vermutung der Vorlage ‚Zurückgleiten endete unter Last später‘ erklärt den Wackler nicht – ein Klick von Playwright wartet selbst bis zu 30 s auf die Zeile.

## Gerade dran

- APD-161 in `ReiseLogBuch/tests/ablauf-feld-rollen.mjs`.

## Nächste Schritte

- APD-161/T-1 bis APD-161/T-10 bauen, Gegenprobe 4.71.1, Chromium und WebKit, danach `node tests/doku-regeln.mjs`.
