# APD-142 Schritt 2 – Bau-Frage (AppDesign 0030)

**Stand 05.12.2026**

## Was gebaut würde

- **AppDesign 5.6.0** mit **Reiselogbuch 3.64.0**, Thema APD-142 Schritt 2: AD-Bean **`searchfield` (neu)**.
- Grundlage: Muster `arbeit/APD-142 0029 Muster searchfield.md`, Antworten **F-1 a** (die Bean rollt nach oben und setzt den Fokus auf ‚Mehr‘; die
  Liste rollt die App selbst) und **F-2 a** (Klassen `.ad-searchfield…`), Muster und Testfall-Liste ok, Wortlaut W-1 bis W-5 genehmigt
  (`arbeit/APD-142 0030 Wortlaut searchfield.md`).
- Aussehen und Verhalten bleiben gleich (Q-12: Bilder mit 3.63.0 und 3.64.0 müssen Pixel für Pixel gleich sein).
- Eingetragen in ‚0. Nächste Version‘ in beiden Backlogs (je 1 Punkt bereit).

## Prüflauf

- **Voll**, weil sich `v5/ui.js`, `v5/design.css`, `tests/` und der Code der App ändern. Das Skript (`stufe`) schlägt die Stufe vor; vorher wird nicht
  zusätzlich geprüft (0 Nr. 2).
- Testfälle (automatisch): keine neue Prüfdatei; 4 erweitert (Q-9 bis Q-11, Q-13), 8 laufen unverändert mit den neuen Klassennamen, Q-12 einmalig.
  Schätzung: der volle Lauf wird etwa 2–3 min länger. Die letzten vollen Läufe dauerten 94–106 min (laut Übergabe).

## Ablauf nach ‚Ja‘

1. `vorbereiten --ad 5.6.0 --app reiselogbuch=3.64.0` (Zweige `vorbereitung-5.6.0` und `vorbereitung-3.64.0`), Wortlaut W-1 bis W-5 eintragen.
2. **Hilfsagent** (Opus 5.5, Aufwand hoch, nur einer) baut Bean, Katalogseite, Vorlage, App und Prüfungen und prüft während der Arbeit nur die
   betroffenen Prüfungen. Er sichert den Stand in `arbeit/APD-142 0030 Stand Hilfsagenten.md`, ruft `fassung` auf, committet und pusht nach jedem
   Teilschritt. Dazu eine **Erinnerung alle 2 h** (0 Nr. 30).
3. Ich werte den Bericht aus und schreibe CHANGELOG mit Testfällen (P-n), Backlog und Versionsgeschichten. Danach laufen `fassung`, `stufe` und `los`
   im Hintergrund.
4. Bericht mit Usertest erst, wenn beide Pages-Läufe fertig sind.

- **Kontext:** Ist ‚⚠ Übergabe fällig‘ (ab 200.000) erreicht, übergebe ich erst nach dem laufenden Schritt, nie mitten im Bau oder Prüflauf (0 Nr. 13).
