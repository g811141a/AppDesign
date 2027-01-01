# Stand: die vier Antworten aus Schritt 2.3

**01.01.2027** · Sitzung AppDesign 0086, Hilfsagent · Auftrag: `notes/APD-149 0084 Auftrag Antworten aus 2.3.md`

| Punkt | Stand |
|---|---|
| 1. Falsch gehende Uhr | fertig |
| 2. Hinweise beim Laden eines Backups | gerade dran |
| 3. Meldungen zum Speicher | offen |
| 4. Offline-Meldung | offen |

## 1. Falsch gehende Uhr

`stamp` in `v6/ports/sync/port.js` vergibt Zeitpunkte mit `changedAt`, zuerst rot (15 von 18 neuen Zusicherungen), dann behoben:

- **Feld und Unterpunkt:** neuer als der bisherige Zeitpunkt desselben Felds, auch wenn ältere Daten nur einen Zeitpunkt für alles haben.
- **Eintrag und Löschen:** neuer als alles, was hier über den Eintrag bekannt ist. `snapshot` merkt sich dafür je Eintrag den letzten Zeitpunkt (nur im Arbeitsspeicher, das Format der Daten bleibt gleich).
- **Wiederherstellen** ist neuer als das Löschen davor, **neu Angelegtes mit einer gelöschten Kennung** ebenso. Beides verlangte der Auftrag nicht, ginge aber mit nachgehender Uhr sonst verloren.
- **Folge ohne falsche Uhr:** Wird ein Feld in derselben Millisekunde zweimal gespeichert, bekommt das zweite Mal einen um 1 ms späteren Zeitpunkt. Ebenso Löschen direkt nach dem Ändern, das steht in `v6/beans/storage/test.mjs`.
- **Unlesbarer Zeitpunkt davor:** Es gilt die Uhrzeit.
