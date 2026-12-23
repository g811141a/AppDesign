# APD-124 – Testfall-Liste zu P-154/5 (AppDesign 5.19.2, Reiselogbuch 3.76.2)

**Stand 23.12.2026** · Sitzung AppDesign 0067. Bau freigegeben vom Nutzer am 23.12.2026 in der Sitzung AppDesign 0066, im Fenster (Prüflauf voll, Vorprüfungen voll, Suchfelder ohne Pfeil).

## Gemessen (iPad quer, App vom Home-Bildschirm, 3.76.1 / 5.19.1)

- 36 Berührungen von ⓧ und Pfeil: Das Aufsetzen kam jedes Mal an, das Loslassen nie. 15 andere Berührungen endeten alle normal.
- 18 von 36 Berührungen wirkten, immer erst mit der nächsten Berührung.
- Nach einem Neustart der App ging alles, auch mit unverändertem Code. Was die App in diesen Zustand bringt, ist nicht bekannt.
- Nur ⓧ und Pfeil hielten die Berührung beim Aufsetzen an (`touchstart`, seit 5.19.0). Dass dies den Fehler auslöst, ist eine Vermutung.

## Testfälle (automatisch)

| Nr. | Fall | Erwartet | Prüfung |
|---|---|---|---|
| APD-124/B-12 | iOS nimmt das Tippen als Text-Geste und verschluckt den Klick | das ⓧ leert trotzdem. Geändert: Das angenommene Menü wird nicht mehr geprüft, es setzte das Anhalten von `touchstart` voraus | `checkClearTouch` |
| APD-124/B-18 | Messung nachgebildet: Loslassen fehlt, das Ende kommt erst vor dem nächsten Aufsetzen; sechsmal abwechselnd ⓧ und Pfeil, einzeilig, mehrzeilig, Betrag, im Fenster | jedes Tippen wirkt genau einmal, nichts bleibt groß, der Fokus bleibt | `checkMissingEnd` |
| APD-124/B-19 | Tippdauer 15, 60, 100, 200, 290, 310, 500 und 1000 ms | genau eine Wirkung | `checkTouchDuration` |
| APD-124/B-20 | Finger 40 px gewandert | keine Wirkung, wieder klein | `checkTouchDuration` |
| APD-124/B-21 | Maus, Maus gleich nach dem Finger, Klick ohne Zeiger wie von VoiceOver | genau eine Wirkung | `checkTouchDuration` |
| APD-124/B-22 | ⓧ der Suchfelder, Loslassen fehlt | leer, wieder klein, Fokus bleibt | `checkSearchClearTouch` |
| APD-124/B-23 | ⓧ der Suchfelder, mit dem Finger getippt | leer, Fokus bleibt | `checkSearchClearTouch` |
| APD-124/B-24 | Sehr große Schrift (AX1), ⓧ der Suche in der Seitenleiste 0,75 s gedrückt | nach 0,5 s nichts, dann die Großanzeige, Loslassen darüber leert | `bausteine-pruefseite`, Teil grossanzeige |

Nur am Gerät prüfbar: der Zustand nach längerer Benutzung, Bearbeiten-Menü, Tastatur nach dem ⓧ im Suchfeld – Usertest P-155.
