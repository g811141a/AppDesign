# Vorschlag: Übergabe jetzt (Sitzung AppDesign 0051)

**Eingetragen und hochgeladen** (AppDesign `main` `4a9d2f6`, `doku-regeln` alles in Ordnung):
- APD-149/J-12: Reihenfolge in 5 Stufen, **Stufe 1 = a+** (Befehle und Stapel ganz in der App, auch Fenster und Sprechblasen; RLB-137; AppDesign 5.15.0 mit Reiselogbuch 3.72.0).
- APD-142/J-13: die unklaren Teile aus der Bestandsaufnahme 0022 werden auch Beans (Stufen 4 und 5).
- APD-178 (Priorität 3, `ALTE_NAMEN`).
- Arbeitsdateien: `arbeit/APD-149 0051 Möglichkeiten Schritt 2.md`, `… Alles über Beans.md`, `… Analyse App auf Beans.md`, `… Unklare Teile.md`.

**Warum jetzt übergeben:** Kontext 254.317, Arbeitsgrenze 330.000 (Starttext). Der nächste Schritt – Schnittstelle der neuen Eigenschaften von `commands` (L-1 bis L-6) und `presentation` (Inhalt ersetzen, `wide`, Ereignis beim Öffnen) mit Testfall-Liste für Stufe 1 – braucht `createPresentation`, `createCommands` und die vier Fenster der App im Einzelnen; das passt nicht mehr sicher unter die Grenze. Eine neue Sitzung beginnt mit vollem Platz.

**Nächste Sitzung:** ‚AppDesign 0052 – APD-149 Stufe 1 Schnittstelle‘ – Schnittstelle und Testfall-Liste (mit RLB-137/T-1 bis T-6), dann Wortlaut (Liste 15 `commands`, `presentation`; APD-177 schon freigegeben), dann Bau-Frage. Modell `claude-opus-5-5`, Aufwand hoch, dieselbe Umgebung.

**Offener Usertest:** P-142 (Reiselogbuch 3.71.0 / AppDesign 5.14.0) – /0 bis /3 und /5 ok, /4 nicht ok → RLB-137, kommt mit Stufe 1.
