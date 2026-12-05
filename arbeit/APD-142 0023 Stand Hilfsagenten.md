# APD-142 – Stand Hilfsagent Bau `application` (Sitzung AppDesign 0023)

**Stand 05.12.2026**

## Erledigt

- Vorbereitet: Zweige `vorbereitung-5.4.0` (AppDesign) und `vorbereitung-3.62.0` (ReiseLogBuch), `vorbereiten --ad 5.4.0 --app reiselogbuch=3.62.0`.
- Tests eingerichtet (playwright 1.56.1 in ReiseLogBuch/tests, Chromium-Verweise 1194 → 1243).
- `v5/ui.js`: AD-Bean `application` (`createApplication`) nach `createNotice`, im Namensraum AD; `v5/schnittstelle.json` (app).
- `katalog/application.js` (Bereich Dienste), `katalog/index.html` lädt sie.
- Designrichtlinie allgemein: Wortlaut 9.1, 9.2 (Abschnitt 11) und Zeile 9.3 (Liste der AD-Beans, 15) eingesetzt.
- `ReiseLogBuch/index.html` und `vorlage/index.html` auf die Bean umgestellt (kein `adLoaded` mehr).
- `tests/version.mjs`: APD-142/A-1 bis A-4, Lage der Bean direkt nach `AD_NEEDED`, Gegenprobe APD-142/G-1 (`GEGENPROBEN_VERSION`);
  `tests/lauf.mjs` `--gegenprobe version`; `tests/doku.mjs` `checkGegenproben` kennt die Stelle.

## Gerade dran

- Prüfungen `start.mjs` (A-5), `offline.mjs` (A-5, Anmeldung), `pruefseite.mjs` (A-8).

## Nächste Schritte

1. start.mjs, offline.mjs, pruefseite.mjs erweitern.
2. Betroffene Prüfungen einzeln laufen lassen (Chromium und WebKit), `lauf-selbsttest.mjs`.
3. Bericht an die Hauptsitzung.

## Prüfungen

| Prüfung | Browser | Ergebnis |
|---|---|---|
| version-regeln | chromium | grün |
| version-regeln | webkit | grün |
| alle.mjs --gegenprobe version (G-1) | chromium + webkit | beide rot mit passender Meldung (gewollt) |
