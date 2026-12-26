# Umsetzungsplan: Etappe 3 ‚Beweisen‘

**Stand 25.12.2026** · Sitzung AppDesign 0077 · zum Besprechen, noch keine Bau-Frage

## Worum es geht

Eine neue, kleine App zeigt, dass das Framework hält, was das Konzept verspricht: die **Packliste**. Erst wenn sie läuft, kommt das Reiselogbuch an die Reihe. Es bleibt auch in dieser Etappe auf seiner Fassung 5.26.0.

## Die acht Schritte

| Schritt | Was geschieht | Was du davon hast |
|---|---|---|
| **3.1 Stile** | Zwei Formen und zwei Farbkombinationen, feste Stufen für Abstände, neue Bean `badge` für Marken wie ‚bezahlt‘ | Du wählst das Aussehen je Gerät und App. Die Vorgabe sieht aus wie bisher |
| **3.2 Sprachen** | Alle Texte der Beans auf Deutsch und Englisch | Jede App kann beides. Dieselbe Aktion heißt überall gleich |
| **3.3 Werkzeuge** | Neue App anlegen, Paket und Testversion bauen, auf eine neue Fassung heben | Eine lauffähige leere App entsteht mit einem Befehl |
| **3.4 Mehrere Apps** | Jede App bekommt eigene Namen, eine eigene Datenbank und eigene Offline-Dateien | Zwei Apps unter derselben Adresse stören einander nicht. Heute würde das passieren (APD-202) |
| **3.5 Packliste** | Die erste App nach dem Zielbild | Eine App, die du benutzen kannst, und der Beweis für das Konzept |
| **3.6 Rückweg** | Eine fehlerhafte Version wird probeweise zurückgenommen | Sicherheit, dass deine Daten dabei vollständig bleiben |
| **3.7 Testversion** | Dieselbe App zusätzlich als ‚Packliste Test‘ | Du testest große Änderungen künftig mit einer Kopie, nie mit echten Daten |
| **3.8 Usertest** | Du prüfst die Packliste am Gerät | Bestätigung vor dem Umbau des Reiselogbuchs |

## Was sich sichtbar ändert

- **Abstände:** 244 von 282 passen schon in die festen Stufen. Die übrigen 38 verschieben sich leicht. Du siehst sie vorher im Bean-Katalog.
- **Neu zu wählen:** Form, Farben und Sprache. Die Bedienung bleibt immer nach Apple.

## Was du tun musst

1. **Packliste besprechen:** Was soll sie können? Du bekommst vorher ein Muster.
2. **Farben:** Die zweite Farbkombination kann aus deinem Style Guide kommen, wenn er bis dahin da ist. Sonst schlage ich eine vor.
3. **Die 38 Abstände** im Bean-Katalog ansehen und bestätigen.
4. **Usertest (3.8)** auf iPhone und iPad, mit Stil und Sprache, zuerst in der Testversion.
5. **Veröffentlichen:** Zum Testen muss die Packliste online sein. Dafür frage ich dich vorher extra.
6. **Regeltexte:** Ja zum neuen Wortlaut, gesammelt. In dieser Etappe sind es die meisten, z. B. ‚Apple ist der Vorgabe-Stil‘, Deutsch und Englisch, Bedeutung statt Farbton und das getrennte Veröffentlichen.
7. **Am Ende:** Antwort, ob du eine Sicherung des Projekts möchtest.

## Im Plan noch nicht geregelt

Jede App hat ihr eigenes Repo. Für die Packliste gibt es noch keins, und im Plan steht nicht, wann es angelegt wird. **Vorschlag:** in Schritt 3.5 als erste Handlung ergänzen, angelegt nur mit deinem Ja. Dabei klären wir auch den Namen, ob es öffentlich ist, und das Kürzel für ihr Backlog.

---

Nächste Version: 0 Punkte bereit · Offen im Backlog: APD-149, APD-136, APD-142, APD-147, APD-202 (Priorität 1), APD-204 (2), APD-70, APD-203 (3)
