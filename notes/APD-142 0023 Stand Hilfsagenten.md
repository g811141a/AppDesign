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

- `tests/start.mjs` (APD-142/A-5: data-theme, scrollRestoration), `tests/offline.mjs` (APD-142/A-5: Anmeldung https genau einmal sw.js, http keine –
  aufgezeichnet über einen Ersatz für register), `tests/pruefseite.mjs` (APD-142/A-8: Vorlage nutzt die Bean).

## Gerade dran

- nichts – Bau fertig, Bericht an die Hauptsitzung.

## Nächste Schritte (Hauptsitzung)

1. CHANGELOG beider Repos (je Thema ‚AD-Bean: `application` (neu)‘, Testfälle /0 mit App- und AppDesign-Version), BACKLOG ‚Erledigt‘,
   Versionsgeschichten (Designrichtlinie allgemein 5.4.0, Reiselogbuch-Richtlinie, CLAUDE falls nötig) – doku-regeln ist erst dann grün.
2. Nach den Texten `node werkzeug/veroeffentlichen.mjs fassung`, committen, `stufe --app reiselogbuch` (voll erwartet), dann `los`.

## Prüfungen

| Prüfung | Browser | Ergebnis |
|---|---|---|
| version-regeln | chromium | grün |
| version-regeln | webkit | grün |
| alle.mjs --gegenprobe version (G-1) | chromium + webkit | beide rot mit passender Meldung (gewollt) |
| doku-regeln | chromium | rot, nur 2 Texte der Hauptsitzung: CHANGELOG /0 und erste Zeile der Versionsgeschichte der Designrichtlinie (5.4.0 fehlt) |
| schnittstelle-regeln | chromium | grün |
| start-regeln | chromium | grün |
| start-regeln | webkit | grün |
| offline-regeln | chromium | grün |
| offline-regeln | webkit | grün (ein Mal ‚Speicher verloren‘, Ansicht neu geprüft – bekannt) |
| bean-katalog | chromium | grün |
| bean-katalog | webkit | grün |
| bausteine-pruefseite (werte) | chromium | grün |
| bausteine-pruefseite (werte) | webkit | grün |
| ablauf-markierung-menues | chromium | grün |
| ablauf-markierung-menues | webkit | grün |
| ablauf-seitenleiste-kontextmenue | chromium | grün |
| ablauf-seitenleiste-kontextmenue | webkit | grün |
| lauf-selbsttest | chromium | grün |
