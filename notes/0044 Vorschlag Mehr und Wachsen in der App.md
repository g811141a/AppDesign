# Vorschlag 2 – `checkMehrKnopf` und `checkWachsen`: keine Stichprobe mehr in der App

**Sitzung AppDesign 0044 · 18.12.2026** · Fund aus der Nachweis-Tabelle APD-135 (`arbeit/APD-135 0043 Baustein-Anteil Nachweis-Tabelle.md`, Zeilen 29, 177, 184, 279).

## Befund

- **Wo sie heute laufen:** Beide Funktionen (`tests/ablauf.mjs` Zeilen 2907 und 4558) ruft nur noch die Prüfseite auf (`tests/pruefseite.mjs`, Teile `menue` und
  `sprechblase`). Das geschieht auf der Vorlage mit neutralen Daten, in allen 4 Ansichten, mit Drehen, ‚Bewegung reduzieren‘ und Großanzeige.
  Die Prüfseite läuft im vollen Prüflauf der App über `bausteine-pruefseite.mjs` mit.
- **Bewusst so entschieden:** Mit 4.65.0 / Reiselogbuch 3.57.8 (APD-135/Q-10, bestätigt in Sitzung 0142) fielen die Aufrufe in `ablauf-markierung-menues` weg.
  Vorher wurde rot gegengeprüft: Die eingeschleusten Fehler `mehrWaagrecht`, `menueWaechstNicht` und `blaseWaechstNicht` wurden auf der Prüfseite in beiden
  Browsern rot (CHANGELOG 4.65.0).
- **Was keine Prüfung mehr zeigt:** ob die **App** ihre Menüs richtig verdrahtet. Sie öffnet sie selbst: `openMainMenu(anchor, …)` und
  `AD.openMenu(e.currentTarget, …, 'left')` (`index.html` Zeilen 842, 1101, 1252, 1291).
  Gibt die App z. B. eine falsche Schaltfläche als Anker mit, wächst das Menü aus der falschen Stelle, oder ‚Mehr‘ kippt nicht.
  Die App-Prüfungen öffnen die Menüs (`ablauf-markierung-menues`, `hig`) und prüfen danach die Grundregeln. **Vermutung:** Diese Fälle sehen die Grundregeln nicht.
- Eigenes CSS der App für Menüs oder die Mehr-Schaltflächen gibt es nicht (`index.html`, Suche nach `.menu`, `#mainMore`, `#sideMore`).
- **0 Nr. 2:** ‚Eine Bean wird einmal geprüft … der Prüflauf einer App-Version prüft das Ergebnis in der App.‘ Die Prüfseite deckt die Bean ab, das Ergebnis in der App prüft zurzeit niemand.

## Möglichkeiten

| | Was sie tut | Qualität | Token | Zeit (voller Lauf) |
|---|---|---|---|---|
| **a (Empfohlen)** | **Stichprobe in der App:** `ablauf-markierung-menues` ruft in iPad quer je einmal `checkMehrKnopf` und `checkWachsen` für `#mainMore` und `#sideMore` auf (die beiden Stellen, die die App selbst verdrahtet). | Prüft das Ergebnis in der App (0 Nr. 2) ohne Doppelung: Drehen, ‚Bewegung reduzieren‘, Großanzeige und die übrigen Ansichten bleiben auf der Prüfseite. | gering (1 Datei, etwa 6 Zeilen) | **Schätzung** +10 bis +20 s je Browser (die Prüfseite braucht für den ganzen Teil `menue` 106 s / 109 s in 4 Ansichten, CHANGELOG 4.65.0) |
| b | Keine Lücke: bleibt, wie in 0142 entschieden. Ich vermerke das nur bei APD-135 (Nachweis-Tabelle). | Unverändert; die Verdrahtung durch die App bleibt ungeprüft. | – | ±0 s |
| c | Alle früheren Aufrufe zurück (wie bis 3.57.7, alle Menüs, Sprechblase, alle Ansichten) | Doppelt zur Prüfseite; widerspricht APD-135 (Doppelungen streichen). | mittel | deutlich länger (vor 4.65.0 Teil von `ablauf-markierung-menues`; nicht gemessen) |

- **Wo:** nur in der Prüfung der App (Reiselogbuch, `tests/ablauf-markierung-menues.mjs`). AppDesign bleibt unverändert. **AD-Bean:** keine, weil nur eine Prüfung der App erweitert wird.
- **Neue Testfälle (automatisch):** keine neue Prüfdatei; die vorhandene Prüfung wird erweitert (0 Nr. 1).
- **Wer setzt um:** die Hauptsitzung selbst: 1 Datei, Schätzung etwa 20 min ohne Prüflauf (0 Nr. 30).

## Testfall-Liste (Möglichkeit a)

- **T-1:** `ablauf-markierung-menues` iPad quer: ‚Mehr‘ der Kopfzeile kippt und bleibt hervorgehoben, solange das Menü offen ist. Das Menü wächst aus `#mainMore` (`checkMehrKnopf`, `checkWachsen`).
- **T-2:** dasselbe für `#sideMore`, mit dem Untermenü ‚Darstellung‘.
- **T-3 (Gegenprobe):** Öffnet die App das Menü in einer Arbeitskopie mit falschem Anker (z. B. `#search` statt `#mainMore`), wird T-1 rot.
  Ein anderer Fehler: Bei waagrechter Mehr-Schaltfläche (Fehler `mehrWaagrecht` per Textersetzung) wird T-1 ebenfalls rot. Beides in Chromium und WebKit.
- Grün in Chromium und WebKit ohne eingeschleusten Fehler.

## Version (0 Nr. 8)

Zusammen mit **RLB-136** (bereit) wären das 2 Punkte zum selben Thema, Prüfungen der App: **Reiselogbuch 3.69.2**, Fassung 5.12.1 unverändert, keine AppDesign-Version.

- **Prüflauf voll**, weil sich Prüfdateien der App ändern (0 Nr. 2). **Schätzung** etwa 110–125 min (0043: 109 min mit 15 übernommenen Läufen; in einer neuen Version wird nichts übernommen).
- **Vorprüfungen vor `los`:**
  - **a) voll (Empfohlen), Schätzung etwa 30 min:**
    - Gegenproben RLB-136/T-1 und T-3 rot in Chromium und WebKit.
    - Danach `ablauf-bedienung` und `ablauf-markierung-menues` grün in beiden Browsern.
    - Die ganze Gegenprobe `bedienung` (RLB-136/T-3) läuft nur in Chromium.
  - **b) knapp, Schätzung etwa 12 min:** nur die Gegenproben RLB-136/T-1 und T-3 in Chromium.
  - **c) keine.**
- Usertest **P-141**, nur /0 ‚Version prüfen‘: Die Änderung betrifft nur Prüfungen, am Gerät ändert sich nichts.

## Backlog

- **Ins Backlog übernehmen?** Als neue Nummer (App, Priorität 2 wie RLB-136). Empfehlung: ja, mit Möglichkeit a, und zusammen mit RLB-136 als 3.69.2 bauen.
- **So macht es Apple:** nicht betroffen. Es geht nur um eine Prüfung.

---

Nächste Version 3.69.2: 1 Punkt bereit (RLB-136) · Offen im Backlog: RLB-134, RLB-135, RLB-6 (Reiselogbuch) · APD-135, APD-136, APD-142, APD-147, APD-149 (Priorität 1, AppDesign).

**Ergebnis (Nutzer 18.12.2026, im Fenster):** keine Stichprobe in der App; stattdessen Menü-Bean als Vermerk bei APD-142 (`arbeit/0044 Antwort Bean statt Stichprobe.md`). Bau-Frage 3.69.2: Nein.
