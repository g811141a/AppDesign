# Was heißt ‚unklare Teile‘? (Sitzung AppDesign 0051)

**Eingetragen:** Reihenfolge mit Stufe 1 = a+ (APD-149/J-12 im Backlog).

**Mein Fehler:** ‚2022‘ war falsch – gemeint ist die **Bestandsaufnahme aus der Sitzung AppDesign 0022** (05.12.2026, `arbeit/APD-142 0022 Bestandsaufnahme.md`), nicht das Jahr. In der Analyse-Datei berichtigt.

**Was ‚unklar‘ dort heißt:** Ein Hilfsagent hat damals jeden Block von `index.html` eingeteilt in
- **Bean** – jede App bräuchte es (die Designrichtlinie schreibt es allgemein vor),
- **App** – Fachlogik des Reiselogbuchs,
- **unklar** – ‚allgemein beschrieben, aber nicht sicher in jeder App gebraucht, oder gemischt; braucht eine Entscheidung‘ (Zitat aus der Datei).

Entschieden wurde damals nur die Smiley-Leiste: ‚bleibt unklar, bis eine zweite App sie braucht‘ (APD-142, Auswertung 0022).

**Die vier Teile heute:**

| Nr. | Teil | warum unklar | warum ich jetzt Bean empfehle |
|---|---|---|---|
| K-10 | Datum: Datumsfeld so breit wie das Datum, Datumstexte | nicht jede App rechnet mit Tagen | Datumsformat ist allgemeine Regel (R-10.7), die Texte stehen doppelt in `ui.js` (`whenText`, `reportName`) |
| K-11 | Smiley-Leiste | nur das Reiselogbuch hat sie | Designrichtlinie 8 und 15.12 beschreiben sie allgemein (Sortierung nach Häufigkeit, Entfernen, Zurücksetzen) |
| K-12 | Eingabehilfen (Vorschlag als neue Zeile, Emoji einfügen) | nur bei Vorschlags-Chips gebraucht | Verhalten steht allgemein in R-4.5 und Designrichtlinie 8 |
| K-13 | Hinweisleiste der Sperre | gemischt: Sperre ist App, die Leiste allgemein | die Leiste (Text, Schaltfläche, x) ist ein allgemeines Element – die Sperre selbst bleibt App |

**Frage:** Diese vier auch als Beans (Stufen 4 und 5)? – Empfehlung ja: Wo die Designrichtlinie es allgemein beschreibt, gehört es nach AppDesign (R-1.13); die Logik des Reiselogbuchs bleibt App.
