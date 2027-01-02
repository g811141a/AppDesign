# Auftrag Schritt 2.3: Anschlüsse, drei Teilaufträge

**Stand 31.12.2026** · Sitzung AppDesign 0083 · ersetzt den Entwurf `notes/APD-149 0082 Auftrag 2.3 Anschlüsse.md`, geprüft gegen den Stand nach 2.2. Dazu gilt der gemeinsame Auftrag (`notes/APD-149 0081 Auftrag Hilfsagenten.md`).

**Neu gegenüber dem Entwurf:** Fehlernamen (`v6/base/errors.js`) und der Prüflauf für Anschlüsse (`tests/ports.mjs`) stehen schon. Teil S ist geteilt, weil ein Agent ihn nicht sicher unter der Arbeitsgrenze schafft. `measure` benutzt `shareFiles` ebenfalls. `AD.shareFiles` wird von Prüfungen ersetzt und muss das weiter können.

**Reihenfolge:** G und S1 zugleich, S2 nach S1.

**Lesen:** Zentralkern-Architektur 4.1, 10, 15.10, dazu S1: 11.2, 11.3, 11.7 · S2: 11.3, 11.5, 11.7 · `notes/APD-149 0081 Anleitung Umbau.md` · Kopf von `tests/ports.mjs` und `tests/bean.mjs` · S1 und S2: `notes/APD-149 0079 Stand 1.3b Gruppe E.md` ab ‚Kann etwas verloren gehen‘ · S2: `notes/APD-149 0081 Stand 2.2 Zweiter Ring.md`, ‚Rest für 2.3‘

## Arbeitsplatz

- **Eigener Klon** im Notizordner: `git clone --branch bau-0063-nacht https://github.com/g811141a/AppDesign <Notizordner>/<Teil>/AppDesign`. Nie in `/home/user/AppDesign` arbeiten, dort arbeitet die Hauptsitzung. Zwischenergebnisse in `<Notizordner>/<Teil>/`.
- **Playwright:** `PLAYWRIGHT_FROM=/home/user/ReiseLogBuch/tests/` vor jeden Lauf. `/home/user/ReiseLogBuch` nur lesen.
- **Parser:** Ordner für `dependencies.mjs --module` ist `~/.cache/appdesign-tools/parser-1`, er entsteht beim ersten `node tools/layers.mjs --check`.
- **Browser:** höchstens einer zugleich je Agent, `--jobs 2`.
- **Hochladen** aus dem Klon: `git fetch origin bau-0063-nacht && git merge --no-edit FETCH_HEAD`, dann `node tools/secrets.mjs --push origin bau-0063-nacht`. Konflikt in einer erzeugten Datei (`dependencies.json`, `known-cycles.json`, `layers.json`, Katalogseiten, Bestand): fremde Fassung nehmen und neu erzeugen, nie von Hand zusammenführen. In `order.json` beide Änderungen behalten, danach `assemble.mjs --check`.

## Der Vertrag, gilt für alle Teile

- **Dateien je Anschluss:** `v6/ports/<name>/port.js` (Browser, wird ausgeliefert), `memory.mjs` (ohne Browser, nur für Prüfungen) und `test.mjs` mit **einer** Prüfung für beide. Aufbau und Aufruf stehen im Kopf von `tests/ports.mjs`: `node tests/ports.mjs <name> [--browser webkit] [--countercheck]`. Fehlt dem Lauf etwas, sag es in der Stand-Datei. Kleine Ergänzungen darf Teil G selbst machen.
- **Name im Code:** `storagePort`, `sharePort`, `filesPort`, `printPort`, `networkPort`, `updatePort`. Alle Dateien teilen sich einen Bereich, `print` oder `storage` allein wären schon vergeben.
- **Ein Anschluss kennt nur die Grundlage.** Er gibt ein Ergebnis zurück oder wirft `portError('<Name>')` aus `base/errors.js`. Er zeigt nichts an. Unbekannte Fehler gehen unverändert weiter.
- **Texte** zu Fehlern stehen nur in `base/errors.js`, heutige bleiben wörtlich. Ein neuer Text kommt als Vorschlag in die Stand-Datei, nicht in den Code.
- **Immer asynchron,** mit einer Ausnahme bis 2.4: Was heute beim Start sofort gelesen wird, bekommt eine benannte sofortige Fassung mit einer Zeile, dass 2.4 sie ablöst.
- **Safari:** Teilen und Drucken gehen nur direkt aus einem Tipp heraus. Vor `navigator.share` steht kein `await`, auch keines in einer Zwischenfunktion.
- **Öffentliche Schnittstelle** (alles hinter `AD.`) bleibt gleich, auch das Ersetzen von `AD.shareFiles`. Apps ändern in 2.3 nichts.
- **`tools/layers.json`:** Jede gelöste Stelle verschwindet aus `known`. Keine neue Ausnahme.
- **Prüfen, ob es greift:** Zu jedem Anschluss mindestens eine Gegenprobe je Zusage des Vertrags, nicht nur eine insgesamt. Die Hauptsitzung baut danach eigene Fehler ein.

## Wem was gehört

| | G: Dateien, Teilen, Netz | S1: Speicher | S2: Abgleich und Backup |
|---|---|---|---|
| Anschlüsse | `files`, `share`, `print`, `network`, `update` | `storage` | `sync` |
| Beans | `application`, `pathmonitor`, `quicklook` (Drucken), `measure` (nur falls nötig) | `storage`, `keyboardlayoutguide` (nur `localStorage`) | `backup`, `quicklook` (nur die Anmeldung am Ende), `storage` (nur Fall B) |
| Grundlage | `shared.js` (Ergebnistext) | `days.js` (neu) | – |
| Konzept | – | `notes/rebuild/code/`, Blöcke in Kapitel 10 und 11 der Zentralkern-Architektur | – |

`order.json`, `layers.json`, `dependencies.json`, `bestand.json` ändert jeder in einem kurzen Schritt direkt vor dem Hochladen.

## Teil G

1. **`share`:** `sharePort.share(files)` gibt `shared` oder `downloaded` zurück und wirft sonst einen Fehler mit Namen. `shareFiles` bleibt als Funktion daneben und übersetzt in die vier heutigen Ergebnisse, die Beans benutzen sie weiter. `shareResultText`, `SHARE_RESULT` und `fileNameHtml` ziehen nach `base/shared.js`.
2. **`files`:** Herunterladen und Datei lesen. `ports/share` darf `ports/files` nicht benutzen (heute `MIME`, `downloadFile`), ein Anschluss kennt keinen anderen. Schlag die einfachste Lösung selbst fest und begründe sie in der Stand-Datei.
3. **`print`:** das Drucken aus `quicklook`, mit Aufräumen danach und dem Zeitgeber wie heute. Was zur Bean gehört (Inhalt, Seitentitel, Meldung), bleibt dort.
4. **`network`:** `navigator.onLine`, `online`, `offline` und die Fragen `netz` an den Service Worker. Laufende Nummer und Sperre alter Antworten bleiben erhalten. Fehlende Höchstwartezeiten als Vorschlag in die Stand-Datei.
5. **`update`:** Anmelden des Service Workers und die Frage nach der Version aus `application`.
6. **`clipboard`** und **`identity`** entfallen: Heute kopiert nichts, Anmeldung gehört zur Kommerzanwendung.
7. Die zwei alten Fehler von `pathmonitor` (Gruppe E, Nr. 1 und 2) sind sichtbar: nur als Muster mit Bild, nicht einbauen.

## Teil S1

1. **Aus dem Konzept nach `v6/`:** `storage.js` und `store.js` nach `ports/storage/`, `merge.js` in die Grundlage, `days.js` nach `base/days.js`, mit ihren Prüfungen aus `check.mjs`, `browser.mjs` und `generated.mjs`. Prüfe vorher, ob es Gleiches in `base/calendar.js` schon gibt, dann nur eine Fassung. Danach `index.json` (`built`), Blöcke aus dem Konzept durch den Pfad ersetzen, `node tools/concept-code.mjs --check`. Version und PDF des Konzepts macht die Hauptsitzung. `tools/mutation.json` nachziehen. fast-check über `tools/external.mjs` in fester Version.
2. **Datenbank:** zwei Fenster zugleich, großer Eintrag, Foto, Abbruch mitten im Schreiben, endgültig Gelöschtes kommt nicht wieder, unlesbare Daten bleiben als Kopie. In Chromium und WebKit, je mit Gegenprobe. Sie wird in 2.3 gebaut und geprüft, aber von keiner Bean benutzt.
3. **Bean `storage`** spricht nur noch mit dem Anschluss, auch für `navigator.storage`. Die Daten bleiben in `localStorage` unter denselben Schlüsseln, umgestellt wird in 2.4. Schreib auf, was die Umstellung braucht, auch die Übernahme vorhandener Daten.
4. **Fall A:** Wird der Speicher nach dem Start unlesbar, kommt vor dem Überschreiben eine Kopie. Zuerst eine Prüfung, die an der alten Bean rot ist. Der Unterschied kommt in `changes`.
5. **`keyboardlayoutguide`:** gemerkte Tastaturhöhe über den Anschluss. Gelesen wird schon beim Laden der Datei, der Anschluss muss in `order.json` also davor stehen.

## Teil S2

1. **`sync` ohne Beans:** Bericht, Abfrage und Ergebnisfenster ziehen nach `backup`, die Anmeldung `reportViewer` ebenso. **Kein neuer Ring:** `backup` ruft nie `createQuicklook`. Alle heutigen Methoden von `createSync` bleiben erreichbar (`tests/abgleich.mjs` und das Reiselogbuch benutzen sie), angemeldet von `backup`. Fehlt `quicklook`, sagt die Meldung das klar, statt abzubrechen.
2. **Fall B:** Scheitert das Speichern nach ‚Ersetzen‘ oder ‚Abgleichen‘, bleibt der alte Stand auch in der App, und es kommt nur die Fehlermeldung. Zuerst eine Prüfung, die an der alten Bean rot ist.
3. **Zusammenführen:** Das heutige `merge` von `sync` bleibt in Kraft, die 24 Fälle gelten. Vergleiche es mit `merge.js` (ausgedachte Fälle) und schreib jeden Unterschied auf, mit Empfehlung. Umgestellt wird nichts, was ein anderes Ergebnis liefert.
4. **Uhren und Zeitzonen** (11.7): mindestens drei Zeitzonen, Zeitumstellung, eine Uhr vor, eine nach. Die Meldung ‚Uhr geht falsch‘ nur als Muster mit Wortlaut.
5. **Datei zuerst ganz prüfen** (11.5): Prüf-Funktion mit Fällen. Was Benutzer davon neu sehen, nur als Muster.

## Fertig, wenn

- `node tools/layers.mjs --check` in `known` für die eigenen Dateien weder Gerätezugriffe in Beans noch Beans in Anschlüssen nennt
- `node tests/ports.mjs` für die eigenen Anschlüsse in beiden Browsern grün ist, `--countercheck` ganz rot
- die geänderten Beans und ihre Benutzer in beiden Browsern grün sind, dazu `--countercheck all` der geänderten, `tests/listener-order.mjs`, wenn Hörer oder Stücke verschoben sind, bei S2 `tests/abgleich.mjs` mit einer Kopie des Reiselogbuchs
- `bestand`, `beans`, `layers`, `assemble`, `catalog-pages` mit `--check` und ihre Prüfungen in `tests/` grün sind
- Stand-Datei `notes/APD-149 0083 Stand 2.3 Teil <G|S1|S2>.md`, Commit und Push fertig sind
