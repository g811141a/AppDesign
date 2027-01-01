# Auftrag: Antworten aus 2.4 Teil C bis E einbauen, zwei Teile

**Stand 01.01.2027** · Sitzung AppDesign 0088 · dazu gilt der gemeinsame Auftrag (`notes/APD-149 0081 Auftrag Hilfsagenten.md`).

**Freigegeben:** Der Nutzer hat am 01.01.2027 (Sitzung 0087, im Fenster) alle 12 Empfehlungen aus `notes/APD-149 0087 Fragen aus 2.4 Teil C bis E.html` angenommen, die Wortlaute dort und in den genannten Mustern gelten. Was du darüber hinaus sichtbar machen müsstest, baust du nicht ein, sondern nennst es mit Empfehlung in der Stand-Datei.

**Reihenfolge:** erst Teil 1, dann Teil 2, je ein Agent, nie beide zugleich.

## Gilt für beide Teile

- **Lesen:** den gemeinsamen Auftrag, diesen Auftrag bis zum Ende deines Teils, die Köpfe der genannten Dateien, in den Stand-Dateien `notes/APD-149 0084 Stand 2.4 Teil C1`, `C2`, `D`, `E` nur die Abschnitte ‚Muster‘ und ‚Für Teil …‘. Muster als Bild ansehen.
- **Die heutigen Apps merken nichts,** außer bei Frage 8. Alles hinter `AD.` bleibt gleich.
- **Nicht anfassen,** dort arbeitet die Hauptsitzung: `v6/ports/storage/store.js`, `v6/flow/data.js`, `v6/flow/persistence.js`, `v6/flow/usedays.js`, `v6/flow/schedule.js`, `v6/flow/tests/data.mjs`, `v6/flow/tests/clock.mjs`. Brauchst du dort etwas, schreib es in die Stand-Datei und melde es am Ende.
- **Frage 2** (7 Tage) macht die Hauptsitzung, **Frage 12** kommt erst in Schritt 3.2, **Frage 3** steht schon im Code.
- **Prüfen:** je Zusage ein Fall in `v6/flow/tests/<aufgabe>.mjs` und eine Gegenprobe. Beim Schreiben `node tests/flow.mjs <aufgabe> --view iPad --step '…'`, am Ende die geänderten Aufgaben in Chromium und WebKit, iPad und iPhone, mit Gegenproben. Geänderte Beans mit `tests/bean.mjs` in beiden Browsern.
- **Höchstens ein Browser zugleich** (`--jobs 1`): Die Hauptsitzung lässt nebenher den langen Lauf aller Beans laufen. Eine Prüfung, die nur unter Last rot ist, einzeln wiederholen und in der Stand-Datei nennen.
- **Bilder** vom fertigen Stand (iPad und iPhone, hell) neben dem freigegebenen Muster, ein Blatt je Teil: `notes/APD-149 0088 Bild Antworten C bis E Teil <n>.png`. Jedes Bild selbst ansehen.
- **Stand-Datei:** `notes/APD-149 0088 Stand Antworten C bis E Teil <n>.md`, mit den Abschnitten Erledigt, Geprüfte Fälle mit Gegenprobe, Entscheidungen, Offen mit Empfehlung, Vorschläge für die Zentralkern-Architektur (Wortlaut alt und neu), Prüfungen.
- **Vor dem letzten Commit** zusätzlich zum gemeinsamen Auftrag: `node v6/flow/test.mjs`, `node tests/layers.mjs`, `node tests/beans.mjs`, und `node tools/mutation.mjs <teil>` für jeden geänderten Teil ohne Browser.

## Teil 1: was der Ablauf neu anzeigt

1. **Längere Vorgänge (Frage 1, Variante A).** Muster `notes/APD-149 0084 Muster Längere Vorgänge.png`, Wortlaute in `Stand 2.4 Teil C1`, ‚Muster‘. Nach 1 Sekunde ersetzt der Kreis das Symbol der Schaltfläche, ihr Text bleibt. Nach 10 Sekunden eine Karte unten, derselbe Kreis füllt sich, ‚Backup wird geladen‘, ‚12 von 40 Einträgen‘, ‚Abbrechen‘, danach ‚Wird abgebrochen …‘. Man kann weiterarbeiten. VoiceOver sagt es beim Erscheinen und am Ende an, nicht bei jedem Schritt. Grundlage ist `runTask` in `v6/flow/task.js`. Zeigen muss es heute nur ‚Backup laden‘, gebaut wird es aber so, dass jeder Vorgang es benutzen kann. Ist etwas in einem Zug nicht abbrechbar (das Schreiben in die Datenbank geschieht ganz oder gar nicht), bleibt das so.
2. **‚Über diese App‘, technische Auskunft und Hinweis nach drei gleichen Fehlern (Frage 6).** Muster `notes/APD-149 0084 Muster Über diese App.png`, Daten aus `v6/flow/about.js` und `app.journal.on('repeat', …)`. Mit den Fenstern und Schaltflächen von AppDesign. Geteilt wird auf den Tipp hin ohne `await` davor.
3. **Hinweise der Navigation (Frage 7).** Muster `notes/APD-149 0084 Muster Hinweise der Navigation.png`, Wortlaute in `Stand 2.4 Teil D`. Eingesetzt mit der Hinweisleiste wie in `v6/flow/feedback.js`. Steht schon ‚Noch nicht gespeichert‘ da, kommt der Hinweis ‚Diese App ist schon neuer‘ nicht dazu.

## Teil 2: kleinere Antworten

**Zuerst: Lücken aus der Nachprüfung von Teil 1.** 16 eigene eingebaute Fehler, 9 blieben unbemerkt. Der Code ist nach dem Lesen richtig, es fehlen Fälle. Je einen Fall (oder eine Zusicherung in einem vorhandenen) und eine Gegenprobe ergänzen:

| Eingebauter Fehler, den keine Prüfung bemerkt | Stelle |
|---|---|
| Endet ein Vorgang zwischen 1 und 10 Sekunden, bleibt der Kreis an der Schaltfläche stehen | `progress.js`, `hideRing?.()` in `finally` |
| Ein fertiger Vorgang, der noch auf die Karte wartete, bekommt sie danach trotzdem | `progress.js`, `waiting.delete(job)` in `finally` |
| Verschwindet die Karte, während ‚Abbrechen‘ den Fokus hat, ist der Fokus verloren | `progress.js`, `fokusZurueck` in `remove` |
| Technische Auskunft: ‚Letzte Umstellung … von‘ nennt das neue statt das alte Format | `aboutpage.js`, `info.raised.from` |
| Technische Auskunft: Dauer des Starts zehnfach | `aboutpage.js`, `info.launch / 1000` |
| Technische Auskunft: Anzahl gleicher Fehler immer ‚1-mal‘ | `aboutpage.js`, `e.count` |
| ‚Über diese App‘ nennt ‚Letztes Backup‘ auch in einer App ohne die Bean `backup` | `aboutpage.js` |
| Fehler von gestern zählen für ‚heute schon ein Hinweis‘ mit | `feedback.js`, `often()` |
| Ein Link auf einen gelöschten Eintrag verliert dessen Kennung, ‚Zuletzt gelöscht‘ öffnet ihn dann nicht | `navigation.js`, `resolve` |

Danach die Punkte:

1. **Start hängt ohne Fehler (Frage 4):** Die Notansicht erscheint nach 15 Sekunden auch ohne Fehler. Wird die App doch noch fertig, geht sie wieder weg. `v6/flow/rescue.js`.
2. **Unvollständiges Backup (Frage 5):** Nennt die Datei unter `unreadable`, was fehlt, steht vor ‚Ersetzen‘: ‚In diesem Backup fehlt ein Teil deiner Daten, er war beim Sichern nicht lesbar. Mit ‚Ersetzen‘ ginge er auch hier verloren.‘
3. **Langer Titel im Hinweisfenster (Frage 8):** Der Titel der Bean `alert` bricht in zwei Zeilen um. Das sieht man auch in den heutigen Apps, also als gewollter Unterschied mit Grund unter `changes`.
4. **Doppelter Rat zum Backup (Frage 9):** In einer App mit Beschreibung zeigt `storage` nach ‚Backup erstellen‘ nicht noch einmal ‚Nicht gespeichert … Bitte ein Backup erstellen.‘ In den heutigen Apps bleibt es.
5. **Suche auch im Titel (Frage 11),** neue Vorlage: Eine Packliste ‚Schweiz‘ wird gefunden, auch wenn das Wort in keinem Unterpunkt steht.
6. **Unterpunkt löschen (Frage 10): nur das Muster, nicht einbauen.** ‚Löschen‘ im Menü beim langen Drücken auf die Zeile, iPad und iPhone, hell, mit Wortlauten und einem Satz, wie Apple es löst. `notes/APD-149 0088 Muster Unterpunkt löschen.png`.
7. **Fehlender Fall:** Räumt das Fenster seine Beans beim Schließen nicht auf (`group.close()` in `v6/flow/form.js`), merkt das keine Prüfung. Fall und Gegenprobe ergänzen.
