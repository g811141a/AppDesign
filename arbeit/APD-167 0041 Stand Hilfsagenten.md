# APD-167 0041 Stand Hilfsagenten – Ursachen der Wackler APD-167, APD-168, APD-169

Sitzung AppDesign 0041 · Hilfsagent · nur Analyse (keine Änderung an Prüfungen, `v5/`, `index.html`, Werkzeugen)

## Erledigt

- Prüfumgebung eingerichtet (playwright 1.56.1 in `ReiseLogBuch/tests`, Chromium-Verweise 1194 → 1243); am Ende `package.json` und
  `package-lock.json` in `ReiseLogBuch/tests` gelöscht.
- Alle drei Wackler nachgestellt, Ursachen geklärt, Möglichkeiten und Testfall-Listen: `arbeit/APD-167 0041 Ursachen Wackler.md`.
- Versuchsskripte nur im Notizordner (`m9.mjs`, `m8.mjs`, `d12.mjs`, `d12x.mjs`, `safari-x.mjs`, `last.sh`) – nichts im Repo.

## Gerade dran

- nichts – Bericht an die Hauptsitzung.

## Nächste Schritte (Hauptsitzung)

1. Möglichkeiten auswählen (Empfehlungen in der Ergebnisdatei); APD-168 ist ein kleiner echter Fehler in `ui.js` (Gleiten beim Drehen).
2. APD-169: Messung iPhone quer am Gerät (APD-169/T-1) vor einer Änderung am Safari-Modell.

## Prüfungen mit Ergebnis

| Lauf | Bedingung | Ergebnis |
|---|---|---|
| `ablauf-blatt (iPhone)` WebKit (echt) | allein | grün, 7:20 min |
| `m9.mjs` Fazit iPhone hoch WebKit | allein, 3 + 20 | 0 über 60 px (größter Schritt 22–43 px) |
| `m9.mjs` Fazit iPhone hoch WebKit | Last, 20 + 25 | 1/20 (126 px), 2/25 (61, 80 px) |
| `ablauf-drehen-iphone` Chromium (echt) | allein, 20 | 2 rot (‚Bild 1/41 Kopf 12 statt 10‘) |
| `d12.mjs` Chromium | Last, 20 | 1 rot (Kopf 11,8) |
| `d12x.mjs` Zwischenphase 80 / 0 ms | je 5 | 4 rot / 0 rot |
| `d12x.mjs` 80 ms + nachgebildete Behebung | 5 | 0 rot |
| `m8.mjs` iPhone quer Text 53 WebKit | allein 3 + 20 | 0 + 4 rot |
| `m8.mjs` iPhone quer Text 53 WebKit | Last, 3 × 20 | 2, 2, 1 rot |
| `m8.mjs` mit Tastatur 100 ms nach dem Fokus | Last 2 × 20, allein 20 | 0, 0, 0 |
| `m8.mjs` Chromium | allein 20 | 0 |
