# Umsetzungsplan: Etappe 2 ‚Entkoppeln‘

**Stand 25.12.2026** · Sitzung AppDesign 0077 · zum Besprechen, noch keine Bau-Frage

## Worum es geht

Hier wird wirklich umgebaut. Danach ist jede Bean für sich allein brauchbar, und der Ablauf nimmt jeder App das Starten, Speichern und Abgleichen ab. **Bedienung und Gesten sollen sich anfühlen wie vorher.** Das Reiselogbuch bleibt weiter auf seiner Fassung 5.26.0.

## Die sechs Schritte

| Schritt | Was geschieht | Was du davon hast |
|---|---|---|
| **2.1 Probe mit `decimal`** | Das Zahlenfeld wird als erste Bean ganz umgebaut. Dabei zwei Versuche: Web Components und Typprüfung | Wir sehen an einer Bean, ob das Vorgehen taugt, bevor die übrigen folgen |
| **2.2 Ring auflösen** | Neun Beans, die einander im Kreis benutzen, werden getrennt, vor allem bei den Gesten | Eine Änderung an `field` betrifft 6 statt 24 Beans, an `splitview` 3 statt 24. Also weniger zu prüfen |
| **2.3 Anschlüsse** | Speicher, Dateien, Teilen und Netz nur noch über feste Anschlüsse. Der Speicher wechselt in die Datenbank des Browsers | Mehr Platz, auch für Fotos. Gespeichert wird ganz oder gar nicht, auch bei zwei offenen Fenstern |
| **2.4 Ablauf** | Starten, Speichern, Navigation und Fehler erledigt AppDesign. Dazu Fehlerprotokoll und Notansicht | Eine neue App braucht viel weniger Code. Startet eine App nicht, kommst du trotzdem an deine Daten |
| **2.5 Übrige Beans** | Alle anderen Beans nach demselben Muster, mit verständlichen Meldungen | Jede App lädt später nur, was sie braucht. Meldungen nennen Ergebnis, Grund und nächsten Schritt |
| **2.6 Usertest** | Du probierst die Gesten im Bean-Katalog | Sicherheit, dass sich am Gerät nichts verschlechtert hat |

## So bleibt das Verhalten gleich

Bei jeder Bean zieht zuerst die Prüfung um, dann der Code. Die alte und die neue Bean bekommen dieselben Eingaben und müssen dasselbe Ergebnis und dasselbe Bild liefern. Deine früheren Messungen vom Gerät werden nachgespielt.

## Was sich sichtbar ändert

Nur diese Punkte, und erst in Apps, die AppDesign 6 laden:

- **Abgleichen:** Das kleine Fenster nennt den Grund, z. B. dass ein Eintrag gelöscht bleibt (APD-204).
- **Uhr:** Geht eine Uhr falsch, kommt vor dem Abgleichen ein Hinweis.
- **Speichern:** Der Hinweis ‚Noch nicht gespeichert‘ bleibt stehen, bis es gelungen ist.
- **Notansicht:** Sie erscheint, wenn eine App nicht starten kann.

## Was du tun musst

1. **Usertest (2.6)** auf iPhone und iPad: wischen, lange drücken, ziehen, tippen, drehen, falls vorhanden auch mit angeschlossener Tastatur.
2. **Veröffentlichen:** Damit du den neuen Stand am Gerät testen kannst, muss er online sein. Dafür frage ich dich vorher extra.
3. **Zwei Entscheidungen** nach 2.1: Web Components und Typprüfung, jeweils mit gemessenem Aufwand und Nutzen.
4. **Regeltexte:** Ja zum neuen Wortlaut für die sichtbaren Änderungen oben und dafür, dass die Testfälle einer Bean in ihrem Steckbrief stehen.
5. **Am Ende:** Antwort, ob du eine Sicherung des Projekts möchtest.

## Das größte Risiko

Gesten können sich am Gerät anders anfühlen, obwohl alle Prüfungen grün sind. Darum kommt der Usertest schon hier und nicht erst beim Reiselogbuch. Deine Reisedaten sind in dieser Etappe nicht berührt, die ziehen erst in Etappe 4 um.

---

Nächste Version: 0 Punkte bereit · Offen im Backlog: APD-149, APD-136, APD-142, APD-147, APD-202 (Priorität 1), APD-204 (2), APD-70, APD-203 (3)
