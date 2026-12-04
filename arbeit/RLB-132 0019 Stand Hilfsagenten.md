# RLB-132 – Stand Hilfsagent (Sitzung AppDesign 0019)

**04.12.2026 21:00** · ReiseLogBuch Zweig `vorbereitung-3.61.0` · nach 0 Nr. 30 · Auftrag: `arbeit/RLB-132 0018 Klärung.md`

## Erledigt

- RLB-132 Möglichkeit a: `sideMenuRow()` in `ReiseLogBuch/index.html` nimmt bei offenem Menü bzw. offener Sprechblase die zuletzt gehaltene Quelle aus
  `AD.sourcehighlight.heldItems`, die eine Kachel der Seitenleiste ist; nicht mehr im Dokument → Kachel mit derselben `data-id`. Ohne Menü/Sprechblase `null`.
- RLB-132/T-1 und RLB-132/T-2 in `tests/ablauf-seitenleiste-drehen.mjs` (Schleife von RLB-128/T-4 und RLB-128/T-5 erweitert, iPad quer → hoch → quer,
  oberste Kachel zusätzlich gehalten, Liste 600 px gerollt).
- RLB-133/T-1 (iPad quer hell: Esc, ‚Abbrechen‘, ⌘., Eingabe→Esc, Wischen→‚Abbrechen‘; iPhone hoch dunkel: Esc, ‚Abbrechen‘, ⌘., Wischen→‚Abbrechen‘) und
  RLB-133/T-2 (iPad: Kontextmenü, drehen, ‚Endgültig löschen‘, ‚Abbrechen‘, zurückdrehen) in `tests/ablauf-zuletzt-geloescht.mjs`.

## Gerade dran

- Lauf `ablauf-seitenleiste-drehen` Chromium und WebKit (Liste 600 px), Gegenprobe RLB-133/T-2 gegen 3.59.3 (Kopie `gegenprobe-3.59.3.html`, `git show dd78c29:index.html`,
  lädt Fassung 4.71.1; nicht committet, wird danach gelöscht). tests/README.md ergänzt.

## Nächste Schritte

- Gegenprobe RLB-133/T-2 gegen Reiselogbuch 3.59.3 mit AppDesign 4.71.1.
- WebKit-Läufe beider Prüfungen, tests/README.md, `doku-regeln`, `version-regeln`, Bericht.

## Prüfungen

- `ablauf-seitenleiste-drehen` Chromium (mit Liste 400 px für RLB-132): grün, 3:05 min.
- Gegenprobe RLB-132 (Liste 400 px, Chromium): nur RLB-132/T-1 rot (2. Drehen: `daneben:false, sichtbar:false`), RLB-132/T-2 blieb grün – die mittlere
  Kachel passte noch knapp ins Bild. Darum Liste für RLB-132 auf 600 px gerollt.
- Gegenprobe RLB-132 (Liste 600 px, Chromium, Kopie mit der alten Zeile): 3 Fehler – RLB-132/T-1 1. und 2. Drehen, RLB-132/T-2 2. Drehen, je
  `daneben:false, sichtbar:false`. Sonst nichts rot.
- `ablauf-zuletzt-geloescht` Chromium: grün.
