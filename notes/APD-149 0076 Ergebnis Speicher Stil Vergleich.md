# Ergebnis: Speicher, Stil und Vergleich im Konzept

**Stand 25.12.2026** · Sitzung AppDesign 0076 · Konzept 0.27.0, Umsetzungsplan 0.4.22, beide Entwurf

## Kurz

Die drei Änderungen, die du nach dem Gutachten von Gemini freigegeben hast, stehen im Konzept und sind in Chromium und WebKit (der Technik hinter Safari) erprobt. Dein heutiges Reiselogbuch ist nicht betroffen, veröffentlicht ist nichts.

## Was sich geändert hat

| | Vorher | Jetzt |
|---|---|---|
| **1. Speicher** (11.2) | Zwei Fenster, sehr große Einträge und Fotos konnten Daten verlieren | Lesen, Zusammenführen und Schreiben sind ein Vorgang. Jede Änderung hat ihre eigene Notiz, Fotos gehen direkt in die Datenbank |
| **2. Stil** (8.3, 8.4) | Jeder Stil war eine eigene Datei, die beim Wechsel nachgeladen wurde | Alle angebotenen Stile stehen in einer Datei, ein Merkmal am Dokument wählt aus. Der Wechsel wirkt sofort |
| **3. Vergleich** (11.3) | Gleiche Werte in anderer Reihenfolge galten als Konflikt | Sie gelten als gleich. In einer Liste zählt die Reihenfolge weiter |

## Was die Proben zeigen

| Fall | Neuer Code | Alter Code |
|---|---|---|
| Zwei Fenster ändern gleichzeitig denselben Eintrag, 20 Runden | alles erhalten | rot |
| Eintrag mit 6 Millionen Zeichen | gespeichert | rot |
| Foto und gleich danach etwas anderes | beides erhalten | rot, eigenes Speichern für Fotos gab es nicht |
| App wird mitten im Speichern beendet, 5-mal | der nächste Start holt alles nach | konnte er schon |
| Alte Notiz zu endgültig Gelöschtem | bleibt gelöscht | rot, der Zeitpunkt wurde nicht gemerkt |
| Start mit gewähltem Stil | kein Bild zeigt einen falschen Stil | konnte er schon |
| Gleiche Werte, andere Reihenfolge | kein Konflikt | rot |

Zu jedem Fall bei Speicher und Stil gibt es eine Gegenprobe mit eingebautem Fehler. Alle wurden in beiden Browsern gefunden.

## Von mir ergänzt

**Endgültig Gelöschtes kommt nicht wieder.** Diese Frage war noch offen. Die Datenbank merkt sich jetzt Kennung und Zeitpunkt. Eine ältere Notiz kann den Eintrag nicht zurückholen. Wurde er nach dem Löschen geändert, gilt die Änderung, so wie es schon beim Abgleichen festgelegt ist.

## Was bleibt

- **Kleine Lücke:** Ist ein Eintrag zu groß für die Notiz und wird die App genau in diesem Augenblick beendet, fehlt diese eine Änderung. So steht es auch im Konzept.
- **Nur im Browser erprobt,** nicht auf iPad oder iPhone. Das kommt mit dem Usertest der Packliste (Plan 3.8).
- **Eine App lädt immer alle Stile, die sie anbietet.** Das sind je wenige Zeilen.
