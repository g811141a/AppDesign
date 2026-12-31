# So wird die nächste Bean umgebaut

**Stand 31.12.2026** · Schritt 2.1 (APD-149) · Muster: `v6/beans/decimal/` · Prüfungen schreiben: `notes/APD-149 0079 Anleitung Bean-Prüfungen.md`

## Vorgehen

1. **Lesen:** `node tools/brief.mjs <bean>`, `bean.js`, `test.mjs`, `handle.mjs`, dazu die alten Fehler der Bean (`notes/APD-149 0079 Stand 1.3…`).
2. **Zeilen merken, bevor du etwas änderst:** `node tools/assemble.mjs --lines beans/<bean>/bean.js` und dasselbe für `bean.css`. Die Ausgabe kommt fertig unter `rebuilt` in `v6/order.json`, dazu ein `why`. Ist die Datei erst geändert, bricht `--lines` ab.
3. **Fremdes herausnehmen:** Was andere brauchen, zieht zuerst um, noch unverändert. `assemble.mjs --check` bleibt dabei grün und beweist, dass nichts verloren ging. Was die App ohne Bean braucht, gehört nach `base/text.js` oder `base/calendar.js`, mehr darf sie aus der Grundlage nicht benutzen (Zentralkern-Architektur 4.1).
4. **Ein Stück je Datei:** Trennzeile entfernen, die übrigen Nennungen in `order.json` streichen. Beim Aussehen vorher ansehen, welche Regeln zwischen den Stücken stehen: Trifft eine dasselbe Element gleich stark, zählt die Reihenfolge.
5. **Prüfung zuerst:** neue Fälle in `test.mjs`. Bei einem Eingabefeld genügt für die gemeinsame Prüfung eine Zeile: `field: { value, typed, shown }`, bei Datum oder Auswahl dazu `enter`. 31 Zusicherungen und 25 Gegenproben laufen dann von selbst mit (`tests/fields.mjs`).
6. **Umbauen,** beim Schreiben mit `--view iPad --theme light --step '…'` prüfen, die Feldprüfung allein mit `--step Eingabefeld`.
7. **Gewollte Unterschiede** einzeln in `changes` eintragen, der Text genau wie in der Meldung:
   `{ text: 'bkDcMoney: Name ‚error‘ ist neu', why: '7.9' }` oder fürs Bild `{ picture: '.ad-decimal-unit', why: 'Muster vom …' }`, auf Wunsch mit `steps`, `view`, `theme`, `browser`.
8. **Nachziehen:** Steckbrief, Katalogseite, `notes/rebuild/bestand.json` (Einträge der Bean auf `umgezogen` mit Beleg), dann der Reihe nach
   `node notes/rebuild/dependencies.mjs --module ~/.cache/appdesign-tools/parser-1`, `node tools/beans.mjs --known`, `node tools/bestand.mjs`, `node tools/catalog-pages.mjs`.
9. **Am Ende:** beide Browser ganz, beide mit `--countercheck all`, die Beans, die sie benutzen, `tests/assemble.mjs`, `tests/beans.mjs` und die Werkzeuge mit `--check`.

## Dauer

Bei `decimal` lagen zwischen Beginn und erstem gesichertem Umbau 18 Minuten eines Agenten, nach den Zeiten der Dateien etwa so verteilt:

| Teil | Dauer | Bei der nächsten Bean |
|---|---|---|
| Lesen (Auftrag, Konzept, Steckbrief, Code, Werkzeuge) | 3 min | gleich |
| Werkzeuge: gewollte Unterschiede, `rebuilt`, gemeinsame Feldprüfung mit Gegenproben | 6 min | entfällt |
| Code, Aussehen und Steckbrief | 3 min | je nach Größe, `decimal` hat 140 Zeilen |
| Eigene Prüfungen und Katalogseite | 3 min | gleich |
| Läufe in beiden Browsern, Konzept mit PDF, Bestandsliste | 3 min | Konzept nur, wenn ein Teil aus `notes/rebuild/code/` kommt |

Danach kamen Muster, Griff und die letzten Läufe dazu. **Läufe von `decimal`,** Chromium und WebKit nebeneinander: 68 s und 106 s, alle Gegenproben 36 s und 155 s. In dieser Zeit lässt sich die Doku schreiben.

## Fallen

- **Neue Schaltflächen im Katalog** verschieben die Seite auch für alt. Deshalb muss die Vorführung mit alter und neuer Bean gleich aussehen. Bei `decimal` macht sie auf der alten Bean dasselbe von Hand (Attribut, `AD.field.setError`). Das beweist nebenbei, dass die neuen Namen genau das alte Aussehen haben.
- **Nur neu vorhandenes Verhalten** gehört auf eine eigene Seite: `side === 'neu' && onDevice({}, async page => { … })`. Auf der gemeinsamen Seite rollt sonst nur eine der beiden.
- **`getElementById` und `document.activeElement`** stecken in vielen Prüfungen. Prüfungen, die nur den Griff benutzen, überstehen einen Umbau eher.
- **Gegenproben mit `both`** suchen denselben Text in alt und neu. Die Zeile muss im Umbau stehen bleiben, oder die Gegenprobe braucht eine andere Stelle.
- **Ereignisse abmelden:** `addEventListener(…, { signal })` mit einem `AbortController` je Bean. `disconnect()` ist dann eine Zeile, und keine Abmeldung wird vergessen.
- **Sperren mit Cursor im Feld:** erst `blur()`, dann `disabled` oder `readOnly`. Sonst bleibt die Zahl halb fertig stehen.
- **`field` schreibt beim Einfügen selbst ins Feld,** auch in eines nur zum Lesen (Text mit doppelten Leerzeichen oder einem am Rand). `decimal` fängt es ab, für reine Textfelder gehört es in `field` behoben.
- **Prüfungen, die Namen einer Bean fest nennen:** `tests/beans.mjs`, `tests/assemble.mjs` und `tools/mutation.json` brechen, wenn sich Abhängigkeit, Name oder Zahl der Stücke ändert.
- **`ui.js` läuft nur auf einer Seite mit `#side`, `#app`, `#dlg` und `#msg`.** Eine leere Seite zum Probieren braucht diese vier.
