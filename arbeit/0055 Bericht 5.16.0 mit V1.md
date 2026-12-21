# Bericht AppDesign 5.16.0 und Reiselogbuch 3.73.0 – Sitzung AppDesign 0055

**Stand 21.12.2026** · fertig gebaut auf `vorbereitung-5.16.0` (AppDesign) und `vorbereitung-3.73.0` (Reiselogbuch), **noch nicht veröffentlicht**. `main` ist in beiden Repos unverändert (AppDesign 5.15.0, Reiselogbuch 3.72.0).

## Bericht

Zu den Werkzeugen Lagebild und Messung sind die zwei Wackler-Themen dazugekommen, und das Reiselogbuch lädt die Fassung 5.16.0. Alle 13 neuen Testfälle sind grün, die Gegenproben werden rot, wie sie sollen. Die Doku-Prüfung ist grün. Den Speicherverlust habe ich zusätzlich in Chromium nachgestellt: Die alte Prüfung wird nach zwei Verlusten rot, die neue besteht im dritten Versuch. In WebKit habe ich das nicht nachgestellt; dort läuft die Prüfung im vollen Prüflauf, der zu `los` gehört und noch aussteht.

## Alle Änderungen

1. **APD-174:** `messung.mjs` und `lagebild.mjs` melden ‚in dieser Umgebung nicht messbar‘, wenn es keine Sitzungsdatei gibt. Fehlt nur die Datei zur Kennung, sagt `messung.mjs` das.
2. **APD-171:** `lagebild.mjs` holt `main` beider Repos vorher selbst, sonst ‚⚠ main nicht geholt‘.
3. **APD-173:** Die Ausgabe eines roten Laufs liegt sofort in `tests/out/rot-….txt`, mit Zeitpunkt. Wird die Wiederholung grün, wird daraus `wackelt-….txt`.
4. **APD-181:** `offline.mjs` prüft eine Ansicht nach verlorenem Speicher bis zu dreimal, mit 2 s Pause. Eine weiße Seite bei gefülltem Speicher bleibt sofort rot.
5. **Regeln (freigegeben):** Zusammenarbeit 3.29.0 (0 Nr. 2 und 2.2), AppDesign-`CLAUDE.md` 2.19.0.
6. **Reiselogbuch 3.73.0:** nur die Fassung 5.16.0. `ui.js`, `design.css` und `serviceworker.js` sind bis auf die Versionsstellen gleich.
7. **Backlog:** APD-171, APD-173, APD-174 und APD-181 unter ‚Erledigt‘, APD-182 neu (Priorität 3), Usertest P-144 im Reiselogbuch.

## Prüfergebnisse der neuen Themen

| Testfall | Stand 5.15.0 | 5.16.0 |
|---|---|---|
| APD-173/T-1 Ausgabe vor der Wiederholung da | rot | grün |
| APD-173/T-2 allein grün → `wackelt-…` | grün (bleibt so) | grün |
| APD-173/T-3 bestätigt rot → `rot-…` bleibt | rot | grün |
| APD-181/T-1 zweimal verloren | rot (in Chromium nachgestellt) | grün |
| APD-181/T-2 dreimal verloren | nicht verglichen (schon nach zwei rot) | grün |
| APD-181/T-3 weiße Seite, Speicher gefüllt | nicht verglichen (Verhalten unverändert) | grün |

Die sieben Testfälle zu APD-174 und APD-171 stehen in `arbeit/0055 Bericht 5.16.0.md`.

## Auffälliges

- `los` startet den Selbsttest, der APD-181 prüft, nur, wenn sich `tests/lauf.mjs` ändert. Diesmal ist das so. Ändert später nur jemand `tests/offline.mjs`, läuft er nicht mit. Behebung: ein Eintrag in `werkzeug/veroeffentlichen.mjs`; ich schlage vor, das in APD-165 (Feinschliff an demselben Werkzeug) mitzunehmen.
- **Apple-Review:** entfällt, keine Oberfläche geändert.

## Usertest nach der Veröffentlichung

**P-144/0 – Version prüfen** (iPad und iPhone)
1. App ganz schließen und mit Netz neu öffnen; steht noch die alte Version da, noch einmal.
2. In der Startliste (iPhone) bzw. Seitenleiste (iPad) ‚Reiselogbücher‘ oben auf ‚…‘ (Mehr) tippen.
3. Erwartet auf beiden Geräten: ‚Reiselogbuch · Version 3.73.0 · erstellt am … · AppDesign 5.16.0‘ und kein Fenster ‚Neue Version wird geladen‘.

Jetzt noch nicht testen: Online ist weiter 3.72.0. Andere offene Usertests gibt es nicht.

## Veröffentlichen

`los` macht den vollen Prüflauf (alle Prüfungen in Chromium und WebKit, zuletzt 121:52 min), lädt danach erst AppDesign, dann das Reiselogbuch auf `main` hoch und wartet auf Pages. Ist der Prüflauf rot, wird nichts veröffentlicht.

## Fragen im Fenster

1. Soll ich AppDesign 5.16.0 und Reiselogbuch 3.73.0 jetzt auf `main` veröffentlichen (Prüflauf Stufe voll)?
2. Die Lücke beim Selbsttest in APD-165 mit aufnehmen?
