# APD-169/T-1 – Messung am iPhone quer: Zeit vom Antippen bis zur Tastatur

**Stand 12.12.2026** · Sitzung AppDesign 0041

## Bericht

Die Ursachen der drei Wackler sind geklärt, und du hast die Möglichkeiten gewählt.

**Bereit für die nächste Version** (2 Punkte):
- APD-135/B-3.3 Schritt 3 mit den AD-Beans `highlight`, `longpress` und `liveregion`.
- Die Wackler APD-167 und APD-168.

**APD-169 braucht zuerst eine Zahl vom Gerät.** Im Prüf-Modell erscheint die Tastatur am iPhone quer gleich im ersten Bild nach dem Antippen. Dann rollt WebKit das Feld manchmal über den oberen Rand. Im Hochformat hast du am 08.11.2026 gemessen, dass die Tastatur 95–110 ms nach dem Antippen kommt (APD-127/W-3). Für quer gibt es noch keine Messung.

Es ist keine neue Version zu prüfen, und offene Usertests gibt es keine.

## Schritte (iPhone, Reiselogbuch vom Home-Bildschirm, quer, hell)

1. Prüfe die Version: In der Startliste die Mehr-Schaltfläche (`ellipsis`) antippen. **Erwartet:** Die graue Versionszeile nennt Reiselogbuch 3.68.0 und AppDesign 5.11.0.
2. Im selben Menü **lange** auf die graue Versionszeile drücken. **Erwartet:** Das Menü bleibt offen, und ‚Messung starten‘ (`activity`) erscheint.
3. ‚Messung starten‘ antippen. **Erwartet:** Das Menü schließt sich, auf dem Bildschirm ist kein Zeichen zu sehen.
4. iPhone **quer** halten. Ein Reiselogbuch öffnen und einen Tag antippen. **Erwartet:** Das Fenster des Tages öffnet sich.
5. Ins Feld ‚Ort‘ tippen. **Erwartet:** Die Tastatur erscheint. Dann die Tastatur schließen.
6. Schritt 5 noch zweimal wiederholen, dazu einmal mit einem anderen Feld, zum Beispiel ‚Programm‘.
7. Das Fenster schließen und zurück zur Startliste. Dort die Mehr-Schaltfläche antippen und ‚Messung beenden und teilen‘ (`circle-stop`) wählen. **Erwartet:** Das Teilen-Menü bietet `messung-JJJJ-MM-TT-hhmm.txt` an.
8. Die Datei hier im Chat anhängen.

## Danach

- Ich lese aus der Datei die Zeit vom Antippen (`focus`) bis zur Meldung der Tastatur (`visualViewport` resize).
- Kommt die Tastatur wie im Hochformat etwa 100 ms später, trage ich den Wert als `aufVerzug` für iPhone quer ins Safari-Modell ein. APD-169 kommt dann mit in die nächste Version.
- Kommt sie gleich im ersten Bild, ist es ein echter Fehler. Dann ist Möglichkeit 2 dran: `ui.js` richtet das Feld nach dem Öffnen ein zweites Mal aus. Dazu frage ich dich vorher.
