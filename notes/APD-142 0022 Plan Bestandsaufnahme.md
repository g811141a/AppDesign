# APD-142 – Plan Bestandsaufnahme `index.html` → Beans (Sitzung AppDesign 0022)

**Stand 05.12.2026**

## Ausgangslage (aus dem Backlog und den Arbeitsdateien)

- **Auftrag** (APD-149/V-3, V-4, Nutzer 03.12.2026, im Fenster): nach dem Bau von `v5/` die Bestandsaufnahme `index.html` → Beans neu auf Stand `v5/`. Jeder Block wird eingeteilt in Bean / bleibt in der App / unklar, mit Begründung. Eine Bean gibt es nur bei sicherer Wiederverwendung. Dabei werden die gemeinsamen Grundwerte (Gestaltung, Texte, Meldungen, Datenbeschreibungen) mit geprüft und ‚Lage der Seitenleiste beim Drehen behalten‘ als Bean (`sideRestore`, `ResizeObserver`). Die Priorität von APD-142 wird geprüft.
- **Alter Befund:** APD-135/U-14 bis U-25 vom 17.11. (vor APD-145 und `v5/`) – rund 450 allgemeine Zeilen, davon rund 175 eindeutig (`arbeit/APD-135 Befund U Bausteine ui.js.md`, Abschnitt 3).
- **Reihenfolge der Versionen** (APD-142/J-1, Nutzer 21.11.2026): 1. Versionsprüfung (U-14) und `sw.js` (U-21), 2. Suchzeile (U-16), 3. Backup-Ablauf (U-18), 4. Ausgabe/PDF (U-19), dann der Rest; jede neue Bean unter `AD`.
- **Umfang heute:** `index.html` 2449 Zeilen, `sw.js` 69 Zeilen; `v5/ui.js` 4542 Zeilen, `v5/design.css` 931 Zeilen (gezählt mit `wc -l`).

## Ergebnis (eine Datei, nichts gebaut)

`arbeit/APD-142 0022 Bestandsaufnahme.md` mit:

1. **Tabelle je Block** von `index.html` (Skript und `<style>`) und `sw.js`: Nr. (APD-142/B-n) · Stelle (Zeilen) · Umfang · was · Einteilung **Bean / App / unklar** · Begründung · welche Bean (bestehende mit neuer Eigenschaft oder neue Kennung, R-1.13) · alte Nummer U-n, falls vorhanden.
2. **Vergleich mit U-25:** was `v5/` seit dem 17.11. schon übernommen hat, was neu dazukam.
3. **Grundwerte (V-4):** Gestaltung, Texte, Meldungen, Datenbeschreibungen – was die App selbst festlegt, was AppDesign schon hat; Bezug zu APD-58, APD-70, APD-136.
4. **`sideRestore`:** Ist-Stand in App und `v5/`, Vorschlag als Bean.
5. **Vorschlag:** Reihenfolge der Versionen (J-1 bestätigen oder anpassen) und die Priorität von APD-142, je mit Schätzung der Zeilen und der Prüfungen.

## Vorgehen

- Ein **Hilfsagent** (Opus 5.5, Aufwand hoch) liest `index.html`, `sw.js`, `v5/ui.js`, `v5/schnittstelle.json`, `v5/design.css` und den alten Befund und schreibt die Datei. Er ändert keinen Code und führt keine Prüfung aus. Er sichert seinen Stand in `arbeit/APD-142 0022 Stand Hilfsagenten.md` (0 Nr. 30), dazu kommt eine Erinnerung alle 2 h.
- **Warum Hilfsagent:** Die Hauptsitzung steht bei Kontext rund 125.000 von 200.000; allein `index.html` und `ui.js` zu lesen würde die Übergabe nötig machen.
- Danach werte ich das Ergebnis aus und stelle es dir mit den Entscheidungen im Fenster vor (je Block eine Einteilung, die Reihenfolge, die Priorität).
