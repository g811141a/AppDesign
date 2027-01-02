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

- Q-9: Teil ‚suche‘ in `pruefseite.mjs` (`ablaufSuche`, Gegenprobe `pruefseite:umlauf`), im Reiselogbuch `alle.mjs` Teil `suche`; `checkListSearch` mit
  `hits: null` und `both: false` (die Vorlage hat kein ‚N Treffer‘ je Kachel und kein RLB-92).
- `design.css`: `small mark` in Textfarbe, `small mark.ad-searchfield-current` schwarz (Kontrast R-10.2 in der Vorlage – Unterpunkte stehen in `small`).
- Q-10: `katalog.mjs` `searchfieldAusprobieren`.
- Q-11: `schnittstelle.mjs` `sucheNurBean` (App und Vorlage), Gegenprobe `schnittstelle:markCss`.

- Reiselogbuch-Prüfungen, die alte Namen der App nutzten (`hitMarks`, `openTripSearch`, `openListSearch`, `listTerm`, `listOpen`, `searchTerm`,
  `searchOpen`), auf `tripSearch` bzw. `listSearch` umgestellt: `ablauf-bedienung`, `ablauf-beruehren`, `ablauf-jahre`, `ablauf-leer`, `ablauf-wischen`,
  `ablauf-zuletzt-geloescht`.
- Q-12 erledigt: 4 Bilder × hell und dunkel × Chromium und WebKit, alt (3.63.0, Fassung 5.5.0) gegen neu – alle 16 Paare Pixel für Pixel gleich (0 Pixel);
  dazu die berechneten Stile aller Elemente der Suchzeilen und der ersten Treffer in 5 Ansichten × 2 Browsern gleich (0 Unterschiede).
  Skripte: Notizordner `q12.mjs`, `q12-dunkel.mjs`, `stile.mjs` (nicht im Repo).

- Teilauftrag (Entscheidung des Nutzers): `small mark` bleibt; die Vorlage erfüllt 15.4 ‚Suche in der Liste‘ ganz – je Kachel ‚N Treffer‘ (gezählt wie
  ‚1 von N‘ im Eintrag) und beide Suchfelder offen = 1:1 (`both()`, wie im Reiselogbuch); Vorlage 446 → 453 Zeilen. `checkListSearch` wieder ohne
  `hits: null` und `both: false` (Optionen entfernt), `pruefseite.mjs` Teil `suche` ruft es wie die App auf.

## Gerade dran

- Fertig – Bericht an die Hauptsitzung.

## Prüfungen (Ergebnis)

| Prüfung | Browser | Ergebnis |
|---|---|---|
| doku-regeln | Chromium | nur Texte der Hauptsitzung offen (CHANGELOG, BACKLOG, UEBERGABE, Versionsgeschichte) |
| schnittstelle-regeln, version-regeln | Chromium | grün |
| ablauf-suche-tabelle | Chromium, WebKit | grün |
| Gegenprobe suche:sprung (ablauf-suche-tabelle) | Chromium, WebKit | rot (2 Fehler je Browser) – wie verlangt |
| bausteine-pruefseite Teil suche | Chromium, WebKit | grün |
| Gegenprobe pruefseite:umlauf | Chromium | rot (2 Fehler) – wie verlangt |
| bean-katalog | Chromium | grün (2:06 min) |
| schnittstelle-regeln | Chromium, WebKit | grün; Gegenprobe schnittstelle:markCss rot – wie verlangt |
| Lauf `alle.mjs --nur` (version-regeln, bausteine-pruefseite alle 10 Teile, ablauf-suche-tabelle/-woerter/-liste (3 Teile)/-menue/-iphone, ablauf-bedienung, hig (8 Teile), ablauf-tastatur-still, ablauf-abspielen, ablauf-beruehren, ablauf-bausteine, kapsel-iphone, regeln-ablauf, ablauf-feld-tastatur, ablauf-iphone (3 Teile), bean-katalog (2 Teile)) | Chromium, WebKit | 80 Läufe grün in 45:22; ablauf-beruehren und ablauf-bedienung (Chromium) erst rot, weil sie vor der Umstellung der Testdateien starteten – allein wiederholt grün |
| Lauf `alle.mjs --nur` ablauf-jahre, ablauf-leer, ablauf-wischen (3 Teile), ablauf-zuletzt-geloescht | Chromium, WebKit | 12 Läufe grün in 13:10 |
| Q-12 Bilder und Stile | Chromium, WebKit | gleich |
| Nach dem Teilauftrag: Lauf `alle.mjs --nur` bausteine-pruefseite (10 Teile), schnittstelle-regeln, bean-katalog (2 Teile) | Chromium, WebKit | 27 Läufe grün in 09:11 |
| Gegenprobe pruefseite:umlauf (nach dem Teilauftrag) | Chromium, WebKit | rot (2 Fehler je Browser) – wie verlangt |
