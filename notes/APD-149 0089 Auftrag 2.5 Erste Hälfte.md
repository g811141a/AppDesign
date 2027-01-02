# Auftrag: Schritt 2.5, erste Hälfte (Bedienung)

**Stand 02.01.2027** · Sitzung AppDesign 0089 · dazu gilt der gemeinsame Auftrag (`notes/APD-149 0081 Auftrag Hilfsagenten.md`) und für Beans `notes/APD-149 0081 Anleitung Umbau.md`.

**Freigegeben:** Etappe 2, die Reihenfolge und die Antworten unten (Nutzer 02.01.2027, im Fenster). Höchstens zwei Agenten zugleich.

## Gilt für alle Teile

- **Lesen:** den gemeinsamen Auftrag, dies hier bis zum Ende von ‚Gilt für alle Teile‘ und deinen Teil, dann nur, was dort steht.
- **Die heutigen Apps merken nichts,** außer bei behobenen Fehlern. Alles hinter `AD.` bleibt benutzbar, ein alter Name bleibt neben dem neuen bestehen.
- **Alte Fehler** deiner Beans stehen in `notes/APD-149 0079 Stand 1.3b Gruppe A` bis `F`, `… Stand 1.3c axe` und `notes/APD-149 0082 Stand 2.2 Teil A` bis `D` (mit `grep` nach dem Namen der Bean suchen). Was man sieht und was nicht eindeutig ein Fehler ist, baust du nicht ein, sondern legst ein Muster vor.
- **Meldungen** nach den vier Regeln (Zentralkern-Architektur 8.11). Ein neuer Wortlaut wird nicht eingebaut, sondern vorgeschlagen.
- **Fertig ist eine Bean,** wenn sie allein mit dem lädt, was ihr Steckbrief nennt, und ihre Einträge in den bekannten Listen von `tools/layers.mjs` weg sind, soweit sie an ihr liegen.
- **Ersetzte Beans gelten auch für andere Beans** (Antwort 3 c vom 01.01.2027): Holt sich deine Bean eine andere direkt, kommt sie künftig über den Container, wenn das ohne Folgen für die heutigen Apps geht. Sonst Vorschlag in die Stand-Datei.
- **Höchstens ein Browser zugleich** (`--jobs 1`), der zweite Agent und die Hauptsitzung brauchen die anderen.
- **Nach jedem Umbau,** der Hörer anmeldet oder Stücke verschiebt: `node tests/listener-order.mjs` in beiden Browsern.
- **Stand-Datei** `notes/APD-149 0089 Stand 2.5 Teil <n>.md` mit Erledigt, Geprüfte Fälle mit Gegenprobe, Entscheidungen, Offen mit Empfehlung, Vorschläge für die Zentralkern-Architektur (Wortlaut alt und neu), Prüfungen.
- **Arbeitsgrenze:** Ein Teil liegt an der oberen Grenze. Reicht es nicht, sichere nach einer fertigen Bean und ende, ein neuer Agent macht weiter.

## Teil 1: Antworten vom 02.01.2027 (nur `v6/flow/` und `v6/beans/backup/`)

1. **Unterpunkt löschen** nach `notes/APD-149 0088 Muster Unterpunkt löschen.png` (als Bild ansehen). Langes Drücken auf die Zeile, mit der Maus Rechtsklick, öffnet ‚Unterpunkt bearbeiten‘ und ‚Unterpunkt löschen‘ (rot, unten). Dann die Frage ‚‚Unterpunkt 2‘ löschen? Das kann nicht rückgängig gemacht werden.‘ mit ‚Unterpunkt löschen‘ und ‚Abbrechen‘. Das Wort kommt aus den Texten der App. Benutze, was es gibt (`longpress`, `menu`, `presentation`, der feste Weg eines Befehls in `v6/flow/command.js`). Scheitert das Speichern, gilt dasselbe wie bei jedem Befehl. In ‚Zuletzt gelöscht‘ und während des Suchens: in der Vorschau eines gelöschten Eintrags kein Menü, bei gefilterten Zeilen trifft es die richtige.
   - Fälle mindestens: iPad und iPhone · Tastatur und VoiceOver-Rollen wie bei der Liste · Abbrechen · letzter Unterpunkt (danach der leere Zustand) · Löschen während der Suche · inzwischen in einem anderen Fenster gelöscht · nach dem Abgleichen bleibt er gelöscht.
2. **Normales Backup nennt Unlesbares:** Lässt die laufende App einen unlesbaren Eintrag weg, schreibt sie `unreadable` in die Datei, im selben Format wie `v6/flow/rescuefile.js`. Beim Laden erscheint derselbe Satz vor ‚Ersetzen‘ (`v6/flow/backup.js`, `v6/beans/backup/report.js`). Ohne Unlesbares bleibt die Datei Zeichen für Zeichen wie heute.
3. **‚Start hängt‘ im geteilten Protokoll der Notansicht,** wenn sie ohne Fehler nach 15 Sekunden kommt. Kommt danach ein Fehler, stehen beide da.

Dateien: `v6/flow/`, `v6/beans/backup/`, ihre Prüfungen. `v6/beans/menu/`, `presentation/` und `v6/base/` gehören Teil 2, brauchst du dort etwas, schreib es in die Stand-Datei.

## Teil 2: `menu` und `presentation`

- **Umbau** nach der Anleitung. Menüs und Sprechblasen liegen künftig in `menu`, Abfragen bleiben bei `presentation` (Umsetzungsplan Kapitel 6).
- **`placeAt` hält den unteren Rand ein:**
  - APD-207 (`node tools/backlog.mjs APD-207`): Liegt die Schaltfläche nach dem Drehen unter dem Bildschirmrand, liegt auch ihr Menü bzw. ihre Sprechblase dort.
  - Neu gefunden: `fit` vergleicht mit `scrollHeight`, darin fehlt der Rahmen. Ist der Platz nur 0 bis 2 px kleiner als die ganze Höhe, ragt die Blase über den sicheren Rand (`notes/APD-149 0089 Stand Abschluss 2.4.md`). Dieselbe Rechnung steht im Vergleich `el.scrollHeight <= below`. Prüfung: unteren sicheren Rand in Schritten von 1 px verschieben, nie ragt etwas hinaus.
- **Weitere alte Fehler:** `aria-expanded` an einem Textfeld (`presentation`), Steckbrief 600 statt 640 px, Schatten des Menüs mit ‚Glas‘ aus (gehört zu `appearance`, nur wenn die Ursache hier liegt), `closedby` ansehen.
- **Alte Namen** in der Grundlage, die nur diese Beans benutzen (`OHNE_STAPEL`, `fokusZurueck`, `liveAnchor`), umbenennen, soweit keine andere Bean dadurch umgebaut werden muss.
- Die Hauptsitzung prüft danach das Reiselogbuch in einer Kopie.

Dateien: `v6/beans/menu/`, `v6/beans/presentation/`, `v6/base/` nur, soweit nötig, `v6/order.json`, ihre Katalogseiten. `v6/flow/` und `v6/beans/backup/` gehören Teil 1.

## Teil 3 bis 5, danach

| Teil | Beans | Besonders |
|---|---|---|
| 3 Gesten und Fenster | `sheet`, `splitview`, `swipeactions`, `longpress`, `scrollview` | zweiter Finger bricht ab wie `pointercancel`, `scrollview.open()` kurz nach dem Schließen, Dialoge aus Kapitel 6 nach `sheet`, `onDialogOpen` (die 2 bekannten Verstöße) |
| 4 Felder | `field`, `textview`, `decimal`, `datepicker`, `segmentedcontrol`, `emojibar`, `validation` | Namen nach 7.9, leeres Lesefeld nach Designmodell 8, `field.sizeToFit`, Aussehen ‚nur lesen‘ für alle, Wackler APD-210 |
| 5 Leisten und Meldungen | `navigationbar`, `searchfield`, `sidebarlist`, `commands`, `alert`, `notice`, `liveregion`, `guidedform` | alle Meldungen nach 8.11 (APD-204) |

Die Aufträge dazu ergänzt die Hauptsitzung, wenn Teil 1 und 2 nachgeprüft sind.
