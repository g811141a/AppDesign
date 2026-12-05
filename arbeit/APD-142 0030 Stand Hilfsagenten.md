# APD-142 Schritt 2 – Stand des Hilfsagenten (AppDesign 0030)

**Stand 05.12.2026** · Zweige `vorbereitung-5.6.0` (AppDesign) und `vorbereitung-3.64.0` (Reiselogbuch) · nach 0 Nr. 30

## Erledigt

- AD-Bean `searchfield` in `v5/ui.js` (`AD.createSearchfield`, Abschnitt ‚AD-Bean searchfield‘, `SEARCHFIELD_PAUSE`), `v5/schnittstelle.json`
  (`createSearchfield`), Selektoren in ui.js (Wischen schließt Tastatur, `NAV_EIGEN`, `GROSS_SEL`).
- `v5/design.css`: CSS nur unter `.ad-searchfield…`; `mark` und `mark.ad-searchfield-current` aus der App nach design.css.
- Reiselogbuch `index.html` auf zwei Exemplare umgestellt (−126 Zeilen), Vorlage `vorlage/index.html` (−81 Zeilen).
- Katalogseite `katalog/searchfield.js`, in `katalog/index.html` geladen.
- Selektoren der Prüfungen (AppDesign `ablauf.mjs`, `hig.mjs`, `safari.mjs`, `abspielen.mjs`; Reiselogbuch `ablauf-bausteine`, `ablauf-suche-menue`,
  `ablauf-suche-tabelle`, `ablauf-suche-woerter`).
- `doku.mjs`: geschachtelte Klammern in der Liste der AD-Beans (`ohneKlammern`), Gegenprobe-Tabelle `SUCHE_GEGENPROBEN` in `checkGegenproben`.
- Q-13: `SUCHE_GEGENPROBEN` und `searchfieldGegenprobe` in `ablauf.mjs`; `ablauf-suche-tabelle` mit stehender Uhr beim Tippen (sonst blieb die Gegenprobe grün).

## Gerade dran

- Q-9 (`pruefseite.mjs`), Q-10 (`katalog.mjs`), Q-11 (`schnittstelle.mjs`), danach betroffene Prüfungen, Q-12 Bilder.

## Prüfungen (Ergebnis)

| Prüfung | Browser | Ergebnis |
|---|---|---|
| doku-regeln | Chromium | nur Texte der Hauptsitzung offen (CHANGELOG, BACKLOG, UEBERGABE, Versionsgeschichte) |
| schnittstelle-regeln, version-regeln | Chromium | grün |
| ablauf-suche-tabelle | Chromium, WebKit | grün |
| Gegenprobe suche:sprung (ablauf-suche-tabelle) | Chromium, WebKit | rot (2 Fehler je Browser) – wie verlangt |
