# AppDesign als Framework – Gesamtkonzept (Sitzung AppDesign 0063)

**Stand 24.12.2026** · Zur Besprechung, nichts gebaut. Fasst die Konzepte Nucleus und ‚Bean einmal prüfen‘ zusammen und geht ihnen vor. Vorbilder mit Fundstellen: `arbeit/APD-149 0063 Java-Vorbilder und Ziele.md`.

## 1. Ziel

Neue Apps entstehen schnell aus fertig geprüften Beans. Fehlende Beans lassen sich jederzeit andocken. Eine native App ist vorerst kein Thema, der Weg dorthin bleibt aber offen (Nutzer 24.12.2026, im Chat).

## 2. Vier Schichten

| Schicht | Inhalt | Kennt den Browser? | Später in nativer Hülle | Später neu in Swift |
|---|---|---|---|---|
| **1. App** (Nucleus) | Name, Daten, Fachregeln, Einstellungen der Beans | nein | bleibt | Datenmodell, Regeln und Prüffälle als Vorlage |
| **2. Ablauf** | verbindet alles: speichern, neu zeichnen, Navigation | nein | bleibt | neu |
| **3. Beans** | Liste, Suche, Fenster, Felder, Ausgabe … | ja | bleiben | neu, mit gleichen Namen und Regeln |
| **4. Anschlüsse** | Speicher, Dateien, Teilen, Netz, Anmeldung | ja, nur hier | je Anschluss eine native Fassung | neu |

Die App steht oben und entscheidet. Der Ablauf ruft sie, nicht umgekehrt. Schicht 1 und 2 sprechen Geräte nur über die Anschlüsse an.

## 3. Andockregel für jede Bean

Eine Bean bringt mit: Name und Zweck · was sie braucht (keine Ringe) · Einstellungen mit Vorgaben · Ereignisse · eigenes, abgeschirmtes Aussehen · eigene Prüfungen und einen Prüf-Griff · eine Seite im Katalog.
Sie meldet sich selbst an. Legt die App eine eigene an, tritt die Vorgabe zurück. Dieselbe Regel gilt für Anschlüsse.

## 4. Prüfen

- **AppDesign** prüft seine Beans und ihr Zusammenspiel selbst. Bei einer Änderung laufen die geänderte Bean und alle, die von ihr abhängen.
- **Fachregeln** einer App laufen ohne Browser, also in Sekunden.
- **Die App** prüft im Browser nur ihre Einstellungen und die wichtigsten Abläufe.

## 5. Nativ mitdenken – fünf Regeln

1. Schicht 1 und 2 enthalten keine Browser-Namen. Das lässt sich automatisch prüfen.
2. Gerätefunktionen gibt es nur über Anschlüsse.
3. Das Datenformat ist beschrieben und hat eine Version, damit jede spätere App es lesen kann.
4. Beans und Eigenschaften heißen wie bei Apple, das ist schon heute Regel.
5. Prüffälle der Fachregeln stehen als Daten da (Eingabe, erwartetes Ergebnis) und sind damit in jeder Sprache nutzbar.

Mehraufwand heute: gering, denn die Regeln 1, 2 und 5 braucht es ohnehin für schnelle Prüfungen.

## 6. Weg

1. Vorbereitete Versionen bis 3.83.0 veröffentlichen.
2. Schichten und Andockregel an wenigen Beans erproben, zuerst am Dezimalfeld, dabei Web Components testen.
3. **Reise-Packliste** als zweite App bauen. Was klemmt, wird im Framework verbessert.
4. Prüfungen vom Reiselogbuch nach AppDesign umziehen, dann getrennt veröffentlichen.
5. Reiselogbuch schrittweise umstellen.

Später und getrennt: Kommerzanwendung (Server mit Spring Boot, Oberfläche AppDesign), Desktop-Agent (Mac-Hülle mit Dateizugriff). Ihre Beans und Anschlüsse entstehen erst, wenn sie gebaut werden.
