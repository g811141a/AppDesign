# Auftrag: Prüfungen für die übrigen Beans (Schritt 1.3b, Teil 2)

**Stand 26.12.2026** · Sitzung AppDesign 0079 · gilt für jeden Agenten einer Gruppe

**Lesen, in dieser Reihenfolge:** `arbeit/APD-149 0078 Auftrag Hilfsagenten.md` (gemeinsame Regeln, gelten weiter), `arbeit/APD-149 0079 Anleitung Bean-Prüfungen.md` ganz, als Muster `v6/beans/segmentedcontrol/test.mjs` und `handle.mjs`. Dann beginnen.

**Ziel:** Jede Bean der Gruppe bekommt `test.mjs` und `handle.mjs`. In Etappe 2 wird sie umgebaut, und nur diese Prüfung merkt, ob sich dabei etwas ändert. Entscheidend ist deshalb, dass jeder sichtbare Zustand und jede Bedienung vorkommt.

| Gruppe | Beans |
|---|---|
| A Eingabe | `field`, `textview`, `datepicker`, `dateformatter`, `validation`, `autosave`, `keyboardlayoutguide` |
| B Navigation | `searchfield`, `navigationbar`, `commands`, `expansiontooltip`, `largecontentviewer`, `highlight`, `longpress` |
| C Listen | `sidebarlist`, `splitview`, `scrollanchor`, `swipeactions`, `recentlydeleted`, `scrollview` |
| D Fenster | `menu`, `presentation`, `sheet` (begonnen), `sourcehighlight`, `notice`, `liveregion` |
| E Dienste | `backup`, `storage`, `quicklook`, `application`, `pathmonitor` |
| F Inhalt | `emojibar`, `guidedform`, `appearance`, `measure` |

`serviceworker` bleibt bei `tests/offline.mjs`.

**Je Bean fertig, wenn:**
1. Jede Zeile in `rules` des Steckbriefs hat eine Zusicherung oder in `test.mjs` den Verweis, wo sie geprüft wird.
2. Chromium und WebKit, iPad quer und iPhone hoch, sind zweimal hintereinander grün.
3. Die Gegenproben `rule`, `structure`, `appearance` und `behaviour` werden genau so rot wie erwartet. Hat eine Bean nichts Sichtbares, entfällt `appearance`, mit einem Satz Begründung.
4. Der Commit ist hochgeladen, die Stand-Datei `arbeit/APD-149 0079 Stand 1.3b Gruppe <Buchstabe>.md` nachgetragen. **Nach jeder einzelnen Bean**, denn die Nutzungsgrenze kann jederzeit unterbrechen.

**Laufzeit:** Jeder Befehl soll in etwa einer Minute fertig sein. Beim Schreiben nur einen Ausschnitt laufen lassen (`--view`, `--theme`, `--step`). Die vollen Läufe nach Browser und Gerät geteilt aufrufen, längere im Hintergrund. Nichts weglassen, um Zeit zu sparen.

**Auslastung:** Es arbeiten bis zu drei Agenten gleichzeitig, jeder mit höchstens **einem** Browser. Immer `--jobs 2`. Wird WebKit einmal rot, weil die Seite nicht zur Ruhe kommt, allein wiederholen und den Wackler in der Stand-Datei nennen, nie die Prüfung lockern.

**Grenzen:** Eigene Dateien sind nur die Ordner deiner Beans und deine Stand-Datei. `tests/bean.mjs` gehört dem Agenten für axe-core: Brauchst du dort etwas, mach eine kleine, allgemeine Ergänzung, prüf danach `segmentedcontrol`, sichere sofort und nenn sie in der Meldung. Code und Aussehen der Beans änderst du nie. Alte Fehler kommen in die Stand-Datei, mit Messwert und Empfehlung.

**Meldung am Ende:** höchstens 12 Zeilen: Beans mit Dauer, Wackler, gefundene alte Fehler, Offenes, Commit.
