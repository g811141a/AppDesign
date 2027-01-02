# Auftrag: die vier Antworten aus Schritt 2.3 einbauen

**Stand 01.01.2027** · Sitzung AppDesign 0084 · ein Hilfsagent, vor Schritt 2.4. Dazu gilt der gemeinsame Auftrag (`notes/APD-149 0081 Auftrag Hilfsagenten.md`) und der Abschnitt ‚Arbeitsplatz‘ aus `notes/APD-149 0083 Auftrag 2.3 Anschlüsse.md`.

**Entschieden** (Nutzer 01.01.2027, Sitzung AppDesign 0084, im Fenster, Vorlage mit Bildern: `notes/APD-149 0083 Fragen aus 2.3.html`): alle vier Empfehlungen. Die Uhr nur in `v6/`, keine Korrekturversion der heutigen App.

**Lesen:** die Vorlage, `notes/APD-149 0083 Stand 2.3 Teil S2.md` (‚Uhren und Zeitzonen‘, ‚Muster‘), `… Teil S1.md` (‚Vorschläge‘), `… Teil G.md` (‚Muster‘), Zentralkern-Architektur 11.5 und 11.7, `notes/APD-149 0081 Anleitung Umbau.md`.

**Dateien:** `v6/ports/sync/`, `v6/beans/storage/`, `v6/beans/backup/`, `v6/beans/pathmonitor/`, `v6/base/floatingnotice.js`, `v6/base/errors.js`, `v6/base/checkdata.js` (nur der Kopf), dazu Steckbriefe, Katalogseiten, `tests/generated.mjs`, `v6/order.json`. Sonst arbeitet währenddessen niemand in `v6/`.

Je Punkt zuerst die Prüfung, rot am heutigen Stand, dann der Code. Jeder gewollte Unterschied steht einzeln mit Grund in `changes`.

## 1. Falsch gehende Uhr

- `stamp` in `ports/sync/port.js` vergibt Zeitpunkte mit `changedAt(bisheriger Zeitpunkt, jetzt)` aus `base/days.js`, für jedes Feld, jeden Unterpunkt und für das Löschen.
- Die Prüfung aus S2 hält den heutigen Verlust fest und wird dabei rot. Sie wird umgedreht: Die Änderung auf dem Gerät mit nachgehender Uhr bleibt.
- Auch prüfen: dreimal hintereinander ändern, zurücknehmen mit `restoreStamps`, endgültig löschen nach einer Änderung aus der Zukunft. Das Format der Daten bleibt gleich.

## 2. Hinweise beim Laden eines Backups

- **a) Uhr:** liegt das Backup mehr als 5 Minuten in der Zukunft (`clockIsOff`), steht der Hinweis in der Abfrage. Wortlaut und Aussehen wie im Muster `notes/APD-149 0083 Muster Uhr geht falsch.png`.
- **b) Datei prüfen:** `readBackup` benutzt `checkData`. Sind Angaben falsch, kommt vor der Abfrage das Fenster aus `notes/APD-149 0083 Muster Datei prüfen.png` mit ‚Ohne sie weiter‘ und ‚Abbrechen‘. ‚Abbrechen‘ ändert nichts.
- **c) Datei nicht lesbar:** neuer Text aus demselben Bild, unten.
- `checkData` nennt nur, was falsch ist. Hier entsteht, was ‚Ohne sie weiter‘ weglässt. Es gilt: Der Text im Fenster sagt genau, was danach fehlt. Lege fest, was bei jedem Grund (`type`, `missing`, `twice`, `future`) geschieht, und schreib es als Tabelle in die Stand-Datei.
- Fälle: eine, zwei und viele falsche Angaben (das Fenster rollt, die Schaltflächen bleiben erreichbar), Eintrag ohne Titel, `null` unter den Gelöschten, größte Schrift am iPhone. Für Lagen, die das Muster nicht zeigt, den Wortlaut nach demselben Aufbau bilden und in der Stand-Datei zum Ansehen vorlegen.

## 3. Meldungen zum Speicher

| Lage | Titel | Text |
|---|---|---|
| a) Daten werden unlesbar, während die App offen ist | ‚Daten nicht lesbar‘ | ‚Der gespeicherte Text konnte nicht gelesen werden. Dein Stand in diesem Fenster ist gespeichert, eine Kopie des alten Texts bleibt auf diesem Gerät.‘ |
| b) Backup passt nicht in den Speicher | ‚Nicht gespeichert‘ | ‚Das Backup passt nicht in den Speicher. Deine bisherigen Daten sind unverändert.‘ |
| c) Speichern scheitert sonst | ‚Nicht gespeichert‘ statt ‚Speichern fehlgeschlagen‘ | unverändert |
| d) Vorschau fehlt | ‚Abgleichbericht‘ | steht schon im Code, jetzt freigegeben |

- a) erscheint nur, wenn wirklich gespeichert ist, sonst gilt c). Die Meldung kommt je Ereignis einmal.
- Der neue Titel steht an mehreren Stellen in `test.mjs`, Steckbrief und Katalog von `storage` und `backup`. `tests/backup.mjs` und `tests/pruefseite.mjs` prüfen 5.27.0 und bleiben, wie sie sind.
- Der Titel muss am schmalsten iPhone ganz zu lesen sein, als fester Fall.

## 4. Offline-Meldung

- Antippen schließt sie auch über einem offenen Fenster. Schließt das Fenster zuerst, verschwindet sie entweder mit ihm oder bleibt bedienbar stehen, nie unsichtbar oder gesperrt. Dieser Fall ist noch nicht geprüft.
- `placeFloatingNotice` misst die Schaltflächen, statt mit 72 px zu rechnen. Bleiben daneben weniger als 200 px, rückt die Meldung darüber. Die Karte ‚Neue Version‘ benutzt dieselbe Funktion und wird mitgeprüft.
- Fälle: größte Schrift, 700 px breit mit Seitenleiste, quer und hoch, hell und dunkel.

## Fertig, wenn

- `tests/bean.mjs storage backup pathmonitor application notice quicklook` in beiden Browsern grün ist und `--countercheck all` der geänderten ganz rot
- `tests/ports.mjs sync storage` mit `--countercheck`, `v6/base/test.mjs`, `tests/generated.mjs` und `tests/abgleich.mjs` mit einer Kopie des Reiselogbuchs das erwartete Ergebnis haben
- `bestand`, `beans`, `layers`, `assemble`, `catalog-pages` mit `--check` grün sind
- je geänderter Meldung ein Bild aus der fertigen Bean neben dem Muster in `notes/` liegt
- Stand-Datei `notes/APD-149 0084 Stand Antworten aus 2.3.md`, Commit und Push fertig sind
