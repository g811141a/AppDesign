# Soll ich AppDesign 5.19.2 / Reiselogbuch 3.76.2 bauen?

## Was wir wissen

- Nach einem Neustart geht das ⓧ überall, auch mit unverändertem Code. Der Fehler entsteht erst im Lauf der Benutzung.
- In diesem Zustand meldet Safari das Loslassen am ⓧ nicht: 0 von 36 Mal. Das Aufsetzen des Fingers kam 36 von 36 Mal an, andere Schaltflächen gingen 15 von 15 Mal.
- Nur das ⓧ hält die Berührung beim Aufsetzen an (seit 5.19.0, von mir, aufgrund einer falschen Vermutung). Das passt dazu, dass nur das ⓧ betroffen ist, ist aber nicht bewiesen.
- **Nicht bekannt ist, was die App in diesen Zustand bringt.** Die Behebung ist deshalb so gebaut, dass sie auch in diesem Zustand wirkt.

## Was sich ändert

1. **ⓧ und Pfeil in allen Textfeldern:** Die Sonderbehandlung aus 5.19.0 entfällt. Sie wirken beim Loslassen. Meldet Safari kein Loslassen, wirken sie 0,3 Sekunden nach dem Aufsetzen, und das Zeichen wird wieder klein.
   Neu dadurch: Wer länger als 0,3 Sekunden drückt, löst schon beim Drücken aus. Der Pfeil holt den Text zurück.
2. **ⓧ der Suchfelder:** Es löst über dieselbe Stelle im Code aus. Damit läuft es überall gleich ab.
3. **Neue Prüfung:** Deine Messung als feste Prüfung für jede Feldart und die Suchfelder. Sie muss gegen 5.19.1 rot sein.

## Erprobt (außerhalb des Repos, Gesamtausgaben)

- Deine Messung nachgebildet: 5.19.1 wirkt 0 von 6 Mal sofort, die Behebung 6 von 6, in Chromium und WebKit.
- Normales Tippen von 15 bis 1000 ms, Finger weggezogen, Maus bzw. Trackpad, Klick wie mit VoiceOver: jedes Mal genau eine bzw. keine Wirkung.
- Am Gerät ist die Behebung noch nicht erprobt.

## Testfälle

- Test 1 bis 3 Messung nachgebildet: ⓧ, Pfeil, sechsmal abwechselnd; jedes Tippen wirkt, nichts bleibt groß.
- T-4 dieselbe Folge in einzeiligem und mehrzeiligem Feld, Betrag, Feld im Fenster und Suchfeld.
- T-5 Tippdauer 15, 60, 100, 200, 290, 310, 500, 1000 ms: genau eine Wirkung.
- T-6 Finger mehr als 10 px gewandert: keine Wirkung, wieder klein.
- T-7 Fokus und Tastatur bleiben; Maus, Eingabetaste und VoiceOver wirken genau einmal.
- T-8 B-12 bis B-17 (P-147/6, P-148) bleiben grün.
- Usertest am Gerät: ⓧ direkt nach dem Neustart und nach längerer Benutzung.

## Prüfung und Ablauf

- Stufe voll, weil sich `ui.js` ändert (rund 130 min). Vorprüfungen, Empfehlung voll: neue Prüfung rot gegen 5.19.1, danach die betroffenen in Chromium und WebKit, Gegenproben.
- Gebaut wird in 0067, ohne Hilfsagenten, weil diese Sitzung zu lang ist. Vor dem Veröffentlichen kommt eine eigene Frage.
- Danach 5.20.0 / 3.77.0.
