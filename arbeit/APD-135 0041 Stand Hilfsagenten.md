# APD-135 0041 Stand Hilfsagenten – Bau AppDesign 5.12.0 / Reiselogbuch 3.69.0

Sitzung AppDesign 0041 · Hilfsagent (Umsetzung) · Zweige `vorbereitung-5.12.0` (AppDesign) und `vorbereitung-3.69.0` (Reiselogbuch).
Auftrag: APD-135/B-3.3 Schritt 3 (AD-Beans `highlight`, `longpress`, `liveregion`), APD-167, APD-168, APD-169 (Umfang a). Nicht: `los`, CHANGELOG,
BACKLOG, Versionsgeschichten (Hauptsitzung).

## Erledigt (Code)

- **APD-135:** `v5/ui.js` – `createHighlight` (AD.highlight, mit `clickLock()` und `click(element)`), `createLongpress` (AD.createLongpress, ersetzt
  onLongPress), `createLiveregion` (AD.liveregion, ersetzt announce); Großanzeige, Navigation, Wischaktionen, Fenster nutzen `highlight.clickLock()`
  (`begin/end/release/take`) bzw. `highlight.click()`; `v5/design.css` Klassen englisch; `v5/schnittstelle.json`; Katalog `katalog/highlight.js`,
  `longpress.js`, `liveregion.js` (+ `index.html`); `katalog/presentation.js`, `swipeactions.js`, `recentlydeleted.js`, `vorlage/index.html` auf
  AD.createLongpress; Designrichtlinie 15 (3 Zeilen), 1, 13, 15.12 (Wortlaut wörtlich); Prüfungen: `tests/katalog.mjs` (APD-135/T-2 bis T-8, T-16,
  Gegenproben GEGENPROBEN_KATALOG, APD-135/T-9), `tests/lauf.mjs` (`--gegenprobe katalog`), `tests/doku.mjs` (checkBeans/checkKatalog: ‚ui.js legt die eine
  Bean der Seite an (`AD.x`)‘, Namen in der Liste nur in Backticks; checkGegenproben mit GEGENPROBEN_KATALOG), Klassen in `tests/ablauf.mjs`,
  `tests/hig.mjs`; Reiselogbuch `index.html` (3× AD.createLongpress), `tests/ablauf-beruehren.mjs` (.lift-layer).
- **APD-167:** `tests/ablauf.mjs` checkSheet M-9 (gestockte Bilder, Übergang ≥ 150 ms, delay 0); FENSTER_GEGENPROBEN APD-167/T-2 bis T-4.
- **APD-168:** `v5/ui.js` viewportResized (gleiten nur mit Tastatur), placeDialogs({ turning }) aus dem resize-Hörer (keepTurning);
  `tests/safari.mjs` safariDrehenHoch { phase }; Reiselogbuch `tests/ablauf-drehen-iphone.mjs` zweite Durchgänge mit 100 ms.
- **APD-169:** `tests/safari.mjs` iPhone quer `tastatur: 292`, `aufVerzug: 100`; Verschiebung 37 px folgt aus der Regel ‚bis zur Mitte‘ (Versuch:
  Ort 36 px, Messung 37); FENSTER_GEGENPROBEN APD-169/T-3, T-4.

## Gerade dran

- nichts – Umsetzung fertig, Bericht an die Hauptsitzung.

## Nächste Schritte (Hauptsitzung)

1. CHANGELOG (mit Testfällen und Zeile ‚AD-Bean: …‘), Backlog, Versionsgeschichten (Designrichtlinie: Abschnitte 1, 13, 15, 15.12), dann `los` (Stufe voll).
2. Offen: APD-135/T-14 ohne eigene automatische Prüfung (nur grep dieser Sitzung); APD-169/T-7 nur ‚Ort‘ (‚Programm‘ 26 px nicht nachbildbar);
   Regelkatalog R-1.8 nennt noch `announce()` (Wortlaut nicht freigegeben); lauf-selbsttest APD-135/E-15 rot schon mit 5.11.0.

## Prüfungen mit Ergebnis

| Prüfung | Browser | Ergebnis |
|---|---|---|
| doku-regeln | Chromium | nur Texte der Hauptsitzung offen (CHANGELOG /0, BACKLOG APD-135 doppelt, Versionsgeschichte 5.12.0) – keine Meldung aus checkBeans/checkKatalog/checkGegenproben |
| schnittstelle-regeln | Chromium | grün |
| bean-katalog (1. Lauf) | Chromium | 4 Meldungen (R-10.6 ‚Klick‘ im Katalog, APD-135/T-7 am iPhone nach rechts gewischt = Zurück, APD-135/T-8 Mitschrift) – behoben |
| bean-katalog (2. Lauf) | Chromium, WebKit | grün, grün (Chromium etwa 4 min) |
| ablauf-drehen-iphone | Chromium, WebKit | grün, grün |
| Gegenprobe fenster:APD-168/T-2 | Chromium | rot wie erwartet (M-12 und APD-168/T-2: ‚Bild 1/40 Kopf 62 statt 10‘) |
| Versuch APD-169/T-7 (Notizordner x/t7.mjs) | Chromium | 874×402, Text xl: Ort Verzug 110–113 ms, sichtbar 110, scrollY 36 (Messung 37); Programm 0 statt 26 (Feldhöhe am Gerät unbekannt) |
| ablauf-abspielen (mit APD-169/T-7) | Chromium | grün (Messung im allgemeinen Nachspielen `aus: true`, eigener Block T-7) |
| `alle.mjs --gegenprobe katalog` (APD-135/T-9) | Chromium | alle 4 rot mit passender Meldung; beruehren macht T-2 und T-3 rot, klicksperre nur T-7 |
| ablauf-blatt (PRUEF_BLATT=iPhone) | Chromium, WebKit | grün, grün (vor dem Ausbau der Mitschrift M-9) |
| ablauf-beruehren, ablauf-smiley-leiste | Chromium, WebKit | grün |
| Gegenprobe fenster:APD-167/T-2 | Chromium | zuerst grün (Lücke: Sprung vor dem ersten Bild, auch bis 5.11.0) → M-9 schreibt die Lage vor dem Schließen mit; danach rot (‚größter Schritt 201 px‘) |
| Gegenprobe fenster:APD-167/T-3 | Chromium | rot (‚Übergang von 10 ms und 200 ms Verzögerung‘) |
| Gegenprobe fenster:APD-167/T-4 | Chromium | rot (M-9, dazu M-1/M-4/M-11 – die Stelle wirkt auch beim Öffnen) |
| Gegenproben fenster:APD-169/T-3, T-4 | Chromium | rot (M-8 iPhone quer: Feld 0 bzw. −35 px unter dem Rand statt 25) |
| ablauf-blatt (iPhone, nach Ausbau M-9) | Chromium, WebKit | grün, grün |
| ablauf-fenster, ablauf-fenster (Text 53), ablauf-tastatur-still | Chromium | grün (tastatur-still nimmt die neue Messung aus, sie beginnt hoch) |
| bausteine-pruefseite (alle 11 Teile), ablauf-bedienung, regeln-ablauf, ablauf-fenster | Chromium, WebKit | grün |
| bean-katalog (nach Umbenennen der Nummern), bean-katalog Teil presentation | Chromium, WebKit | grün |
| ablauf-wischen, ablauf-sperre, ablauf-navigation, ablauf-seitenleiste-kontextmenue, ablauf-zuletzt-geloescht, ablauf-iphone | Chromium | grün |
| ablauf-tastatur-still, ablauf-fenster (Text 53), ablauf-abspielen | WebKit | grün |
| doku-regeln | Chromium | nur noch die 5 Texte der Hauptsitzung (CHANGELOG /0, BACKLOG APD-135 doppelt ×3, Versionsgeschichte 5.12.0) |
| lauf-selbsttest | – | 1 Fehler APD-135/E-15 (erwartet 10 Fälle der Prüfseite, es sind 13) – ebenso mit fassung/5.11.0, nicht von diesem Bau |
