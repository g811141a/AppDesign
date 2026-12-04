# RLB-132 – Stand Hilfsagent (Sitzung AppDesign 0019)

**04.12.2026 21:09** · ReiseLogBuch Zweig `vorbereitung-3.61.0` · nach 0 Nr. 30 · Auftrag: `arbeit/RLB-132 0018 Klärung.md`

## Erledigt

- RLB-132 Möglichkeit a: `sideMenuRow()` in `ReiseLogBuch/index.html` nimmt bei offenem Menü bzw. offener Sprechblase die zuletzt gehaltene Quelle aus
  `AD.sourcehighlight.heldItems`, die eine Kachel der Seitenleiste ist; nicht mehr im Dokument → Kachel mit derselben `data-id`. Ohne Menü/Sprechblase `null`.
- RLB-132/T-1 und RLB-132/T-2 in `tests/ablauf-seitenleiste-drehen.mjs` (Schleife von RLB-128/T-4 und RLB-128/T-5 erweitert, iPad quer → hoch → quer,
  oberste Kachel zusätzlich gehalten, Liste 600 px gerollt).
- RLB-133/T-1 (iPad quer hell: Esc, ‚Abbrechen‘, ⌘., Eingabe→Esc, Wischen→‚Abbrechen‘; iPhone hoch dunkel: Esc, ‚Abbrechen‘, ⌘., Wischen→‚Abbrechen‘) und
  RLB-133/T-2 (iPad: Kontextmenü, drehen, ‚Endgültig löschen‘, ‚Abbrechen‘, zurückdrehen) in `tests/ablauf-zuletzt-geloescht.mjs`.

## Gerade dran

- nichts – Auftrag fertig, Bericht an die Hauptsitzung. Kopien `gegenprobe-*.html` gelöscht.

## Nächste Schritte (Hauptsitzung)

- CHANGELOG 3.61.0 (dann wird `doku-regeln` grün), Backlog, Versionsgeschichten; Abweichung bei der Gegenprobe RLB-133/T-2 (eigenes Skript statt
  Prüfdatei, rot nur über ‚Kachel blau neben der Sprechblase‘) bestätigen lassen; Stufe und `los`.

## Prüfungen

- `ablauf-seitenleiste-drehen` Chromium (mit Liste 400 px für RLB-132): grün, 3:05 min.
- Gegenprobe RLB-132 (Liste 400 px, Chromium): nur RLB-132/T-1 rot (2. Drehen: `daneben:false, sichtbar:false`), RLB-132/T-2 blieb grün – die mittlere
  Kachel passte noch knapp ins Bild. Darum Liste für RLB-132 auf 600 px gerollt.
- Gegenprobe RLB-132 (Liste 600 px, Chromium, Kopie mit der alten Zeile): 3 Fehler – RLB-132/T-1 1. und 2. Drehen, RLB-132/T-2 2. Drehen, je
  `daneben:false, sichtbar:false`. Sonst nichts rot.
- `ablauf-seitenleiste-drehen` Chromium (Liste 600 px): grün (20:57–21:00).
- `ablauf-seitenleiste-drehen` WebKit (erster Lauf, parallel zu 2 anderen): 1 Abweichung der Grundregeln, nicht in den neuen Fällen – R-6.6 ‚Tabelle im
  schmalen Inhalt (461 px) statt Kästen: table.days‘ bei RLB-128/T-1 quer → hoch → quer, 1. Drehen (hoch). Zweiter Lauf grün (Wackler, nicht in den neuen Fällen).
- Gegenprobe RLB-133/T-2 gegen Reiselogbuch 3.59.3 mit AppDesign 4.71.1: **mit der Prüfdatei selbst nicht machbar** – 3.59.3/4.71.1 kennt den Namensraum
  `AD` noch nicht (kam mit 5.0.0); die Prüfdatei und die Bausteine der Fassung 5.2.0 (`zu`, `AD.isPhone`, Grundregeln in `hig.mjs`) rufen `AD.…` → jeder
  Ablauf bricht ab (`ReferenceError: AD is not defined`, 7 Fehler). Darum vorübergehendes Skript (Notizordner, nicht im Repo) mit wörtlich denselben Schritten
  und Prüfungen von RLB-133/T-2 und den Prüfbausteinen der Fassung, die die App lädt; Ausgangslage direkt gesetzt (a, b, d gelöscht, ‚Zuletzt gelöscht‘
  offen, Toskana gewählt). Ergebnis Chromium: gegen 3.59.3/4.71.1 rot – 1 Fehler: `RLB-133/T-2 nach dem Drehen: Sprechblase ‚Endgültig löschen‘ neben
  Australien, die Kachel blau – ist {"kachel":true,"offen":true,"blau":false,"daneben":true}`; nach ‚Abbrechen‘ war dort keine Kachel blau. Gegen 3.61.0
  (Fassung 5.2.0) mit demselben Skript grün.
- Endstand (Code wie im Commit e2bd005):
  - `ablauf-seitenleiste-drehen` Chromium grün 3:05 min (20:57–21:00), WebKit grün 3:20 min (21:02–21:05, zweiter Lauf).
  - `ablauf-zuletzt-geloescht` Chromium grün 3:07 min (21:05–21:08), WebKit grün 3:13 min (21:02–21:05).
  - Gegenprobe RLB-132 WebKit (Kopie mit der alten Zeile): dieselben 3 Fehler wie in Chromium (RLB-132/T-1 1. und 2. Drehen, RLB-132/T-2 2. Drehen).
  - Gegenprobe RLB-133/T-2 WebKit (Skript): gegen 3.59.3/4.71.1 rot mit demselben Fehler (`blau:false`), gegen 3.61.0 grün.
  - `doku-regeln` Chromium: 1 Fehler – ‚Zusammenarbeit 2.3 CHANGELOG: /0 nennt nicht App- und AppDesign-Version‘ (CHANGELOG 3.61.0 fehlt noch, schreibt die Hauptsitzung).
  - `version-regeln` Chromium: grün.
