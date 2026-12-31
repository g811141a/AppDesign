# 5.19.1 / 3.76.1: Zwischenstand und zwei Wortlaute

**Stand 23.12.2026** · Sitzung AppDesign 0065 · AppDesign 91d92b4, Reiselogbuch a48a3ec (`bau-0062-stufe3`)

## Zwischenstand

- Alle Punkte sind gebaut, der Code ist durchgesehen. Meine 19 Einsetz-Fälle zum Preisfeld ergeben in WebKit alle 12,50 (5.19.0: 11 davon falsch).
- Die betroffenen Prüfungen laufen noch bei 0062. Danach kommt der volle Prüflauf, dann die Frage nach dem Veröffentlichen.

## 1. R-5.1, Einsetzen ersetzt

Gebaut nach deinem ‚Ja, ersetzen‘, in der Regel steht es noch nicht. Ich hatte dir gesagt, dass sich kein Regeltext ändert. 0062 schlägt vor, es doch festzuhalten, und das halte ich für richtig: Die Regel beschreibt auch sonst, was das Feld annimmt.

- **Alt:** ‚ein getippter Punkt gilt als Komma, eine Ziffer über der Höchstzahl nimmt es nicht an‘
- **Neu:** ‚ein getippter Punkt gilt als Komma, ein eingefügter Betrag, der nicht zum vorhandenen passt, ersetzt ihn ganz, eine Ziffer über der Höchstzahl nimmt es nicht an‘

Das gilt auch für Ziffern ohne Komma: 50 hinter 1.250,00 eingesetzt ergibt 50.

## 2. Zusammenarbeit allgemein, Abschnitt 1 ‚Sprache und Ton‘

Deine Rückmeldung von eben, als neuer Punkt nach ‚Per du‘. Alter Text: keiner.

- **Neu:** ‚**Fachlich direkt:** Rückfragen setzen IT-Fachwissen voraus. Claude fragt nach dem Wert selbst (z. B. ‚Welche App- und AppDesign-Version läuft auf dem iPhone?‘), nicht nach der Stelle auf dem Bildschirm, und lässt Bedienschritte weg. Testfälle (User) bleiben Schritt für Schritt (2.3).‘

Dieser Text käme mit der nächsten Version der Zusammenarbeit, nicht in 5.19.1.

## 3. Gegentest P-148/1

Offen ist noch, welche App- und AppDesign-Version jetzt auf dem iPhone läuft und ob 12.50, eingesetzt in ein leeres Preisfeld, mit 3.76.0 / 5.19.0 12,50 ergibt.

## Entscheidungen (Nutzer im Fenster, 23.12.2026)

- **R-5.1:** Ja, kommt in 5.19.1 (0062 trägt es ein).
- **‚Fachlich direkt‘:** Ja, kommt mit der nächsten Version der Zusammenarbeit, spätestens beim Zusammenführen für 5.20.0. Noch nicht eingetragen.
- **Gegentest P-148/1:** iPhone mit 3.76.0 / 5.19.0, 12.50 ins leere Preisfeld ergibt 12,50. Das zuvor gemeldete 1.250,00 war falsch gedrückt.
- **Offen für später:** Hinweis in der App, wenn eine neue Version bereitliegt. Nach 5.19.1 den Nutzer fragen, ob und mit welcher Priorität ins Backlog.
