# Sichtung der 20 Themen unter ‚Später‘ (Sitzung AppDesign 0061)

**Stand 22.12.2026** · gelesen an 5.16.1 und 3.73.1. Ergebnis: **7 streichen, 3 gehen in anderen auf, 10 bleiben später.** ‚Jetzt bauen‘ schlage ich für keines vor.

‚Streichen‘ heißt: Der Punkt verschwindet aus ‚Später‘, die Idee bleibt in `arbeit/` und in der Git-Geschichte lesbar. Taucht der Bedarf auf, wird er neu eingetragen.

| Thema | Vorschlag | Grund |
|---|---|---|
| APD-62 Großer Titel rastet ein | streichen | Keine App nutzt den großen Titel. Der Punkt ist seit 06.11.2026 zurückgestellt |
| APD-44 Tab-Leiste | streichen | Keine App hat gleichrangige Bereiche |
| APD-46 Haftende Abschnittsköpfe | bleibt später | Sinnvoll, sobald eine zweite lange Liste ihn braucht |
| APD-47 Aufklappbare Abschnitte | bleibt später | Kommt am ehesten mit einem langen Einstellungsfenster |
| APD-48 Umsortieren per Ziehen | bleibt später | Kein Bedarf, solange keine Liste eine eigene Reihenfolge hat |
| APD-49 Fortschrittsanzeige | bleibt später | Erst, wenn etwas über 1 s dauert. Gemessen ist das nicht |
| APD-50 Segment-Steuerung | streichen | Die Bean `segmentedcontrol` gibt es seit 5.13.0. Was fehlt, ist nur das Umschalten von Ansichten, und das braucht keine App |
| APD-51 Stepper und Schieberegler | streichen | Kein Bedarf, der Eintrag nennt selbst das Feld von Safari als Lösung |
| APD-52 Lange Listen schonend bauen | bleibt später | Erst ab mehreren hundert Einträgen spürbar |
| APD-53 Zähler, Plaketten, Chips | streichen | Kein Bedarf, rote Plaketten widersprechen R-3.3 |
| APD-55 Inhalt unter Glas-Leisten | bleibt später | Braucht ein Muster am Gerät und deinen Geschmack |
| APD-56 Format beim Tippen | geht in APD-149 auf | Wird `decimal` in Stufe 4. Telefon, Uhrzeit und IBAN braucht keine App |
| APD-57 Suche unten auf dem iPhone | bleibt später | Hängt an einer App-Hülle, die es nicht gibt |
| APD-58 Gemeinsame Bewegungswerte | geht in APD-136 auf | Beim Umzug von `splitview` und `scrollview` gehen ohnehin alle Bewegungen durch die Hand |
| APD-59 Regel ‚ohne Ruckeln‘ | bleibt später | Für die Navigation erfüllt. Eine allgemeine Regel lohnt erst nach `scrollview` |
| APD-60 Fotos ansehen | bleibt später | Erst mit einer App, die Fotos hat |
| APD-32 ‚Problem melden‘ | streichen | Der Messmodus (R-1.6) schreibt schon eine Datei für Claude |
| APD-1 Startseite aller Apps | streichen | Es gibt nur eine App. Mit der zweiten neu eintragen |
| APD-80 Kontrast dunkel | bleibt später | Von dir ausdrücklich zuletzt gewünscht (15.11.2026) |
| APD-160 Nacharbeiten aus dem Bau von `v5/` | geht in APD-136 auf | Der wichtige Teil kommt mit Paket 3, siehe unten |

## APD-160 im Einzelnen

| Teil | Vorschlag |
|---|---|
| 1 Drehprüfung mit vielen Einträgen auch bei großer Schrift | mit `scrollview` (Paket 3), dort wird das Drehen ohnehin voll geprüft |
| 2 Alte Namen ‚Blatt‘ in Regeln und Code | nach `scrollview` als Rest von APD-136. In `v5/ui.js` steht ‚blatt‘ noch in 118 Zeilen |
| 3 Tote Gegenproben `PRUEF_V=alt` | ist dasselbe wie RLB-135 im Reiselogbuch, hier streichen |
| 4 Überholte Skripte in `arbeit/APD-149/` | nichts tun, der Ordner ist Ablage |

APD-160 kann damit geschlossen werden, Teil 1 und 2 stehen danach bei APD-136.
