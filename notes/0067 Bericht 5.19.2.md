# Bericht AppDesign 5.19.2 / Reiselogbuch 3.76.2 – gebaut, noch nicht veröffentlicht

## Was sich ändert

- **ⓧ und Pfeil im Textfeld (P-154/5):** Sie wirken jetzt auch, wenn Safari das Loslassen nicht meldet, dann 0,3 s nach dem Aufsetzen. Das Zeichen wird danach wieder klein. Gilt in allen Textfeldern.
- **ⓧ der Suchfelder:** läuft über dieselbe Stelle, weiter ohne Pfeil.
- **Neu dadurch:** Wer länger als 0,3 s drückt, löst schon beim Drücken aus. Der Pfeil holt den Text zurück.

## Was offen ist

- **Am iPad noch nicht erprobt.** Nachgebildet ist die Messung von deinem iPad: 36 Berührungen, bei keiner kam das Loslassen an.
- **Der Auslöser ist unbekannt.** Nach einem Neustart der App ging alles, auch mit 5.19.1. Wichtig ist deshalb P-155/2 (nach längerer Benutzung).
- **Symbol ‚Test ⓧ‘:** bitte erst nach einem Backup löschen. Es hat dieselbe Internetadresse wie die App, und ich habe nicht geprüft, was das Löschen mit den Daten macht.

## Prüfungen

- **Voller Lauf:** alle 218 Prüfungen grün in Chromium und WebKit, keine Wackler. Er lief in zwei Stücken, weil ein Befehl hier höchstens 2 Stunden laufen darf.
- **Gegen den Code von 5.19.1:** Die neue Prüfung wird in beiden Browsern rot.
- **Gegenproben:** Alle 6 schlagen an. Eine (‚verspäteter Klick wirkt noch einmal‘) tat das zuerst nicht, weil die Prüfung zu kurz wartete. Das ist behoben.
- **Geänderte Prüfung:** APD-124/B-12 verlangt nicht mehr, dass `touchstart` angehalten wird, denn das macht der Code nicht mehr. Dass das ⓧ leert, prüft sie weiter.
- **`bean-katalog`** läuft jetzt in mehr Teilen, weil ein Lauf mit den neuen Prüfungen über 10 Minuten dauerte. Weggefallen ist nichts.

## Beim Bauen dazugekommen (stand nicht im Entwurf)

- Kommt der Klick einer Berührung verspätet nach, wirkt er nicht noch einmal.
- Bei sehr großer Schrift (ab AX1) wirkt das ⓧ der Suche in der Seitenleiste weiter erst beim Klick. Sonst käme die Großanzeige beim langen Drücken nie.

## Apple-Review

| Punkt | Ergebnis |
|---|---|
| ⓧ und Pfeil wirken beim Loslassen, Finger weggezogen: nichts | entspricht HIG (wie `touchUpInside`) |
| Länger als 0,3 s gedrückt: wirkt schon beim Drücken | weicht ab, weil Safari das Loslassen nicht zuverlässig meldet |
| ⓧ der Suche | entspricht HIG, beim langen Drücken dieselbe Abweichung |
| HIG- und Regel-Prüfskript (`hig`, alle Teile) | grün |

Screenshots gibt es keine, weil sich am Aussehen nichts ändert.

## Vorschlag für die Designrichtlinie, Abschnitt 13 (käme erst mit 5.20.0)

Alter Text: keiner. Neuer Punkt:

> **Loslassen nicht gemeldet:** Safari kann in der Web-App am iPad in einen Zustand kommen, in dem es das Ende einer Berührung von ⓧ und Pfeil im Textfeld nicht meldet, das Aufsetzen aber schon (Messung P-154/5, 23.12.2026: 36 von 36 Berührungen; nach einem Neustart der App weg, Auslöser unbekannt). ⓧ und Rückgängig wirken darum spätestens 0,3 s nach dem Aufsetzen (`touchUpInside`, R-5.6).

## Testfälle P-155 (nach der Veröffentlichung)

Testfälle P-155 (Schritt für Schritt, Zusammenarbeit allgemein 3.30.0). Link der App: https://g811141a.github.io/ReiseLogBuch/ – bitte in der **App vom Home-Bildschirm**,
nicht über das Symbol ‚Test ⓧ‘. Vorher ein Reiselogbuch ‚Test‘ mit ein paar Tagen anlegen und bei ‚Gesamtausgaben‘ 4850 eingeben.

**P-155/0 – Version prüfen**
1. Auf iPhone und iPad die App ganz schließen (vom unteren Rand nach oben wischen und wegschieben) und mit Netz neu öffnen; steht danach noch die alte Version da,
   die App noch einmal ganz schließen und neu öffnen.
2. In der Startliste (iPhone) bzw. Seitenleiste (iPad) ‚Reiselogbücher‘ oben auf ‚…‘ (Mehr) tippen.
3. Erwartet auf beiden Geräten: unten grau ‚Reiselogbuch · Version 3.76.2 · erstellt am … · AppDesign 5.19.2‘ und kein Fenster ‚Neue Version wird geladen‘.
4. Steht auf einem Gerät eine andere Version, bitte nicht weiter testen und die Versionszeile schreiben. Automatisch geprüft in `version-regeln`.

**P-155/1 – ⓧ und Pfeil gleich nach dem Neustart**
1. Am iPad im Querformat, hell, die App ganz schließen, neu öffnen und ‚Test‘ öffnen.
2. In das Feld ‚Gesamtausgaben‘ tippen und zehnmal nacheinander kurz auf die Stelle mit ⓧ und Pfeil tippen, jedes Mal etwa eine Sekunde warten.
3. Erwartet: Jedes Tippen wirkt. Das Feld wird abwechselnd leer und wieder ‚4.850,00‘, das Zeichen wird danach wieder klein, die Tastatur bleibt offen, und es erscheint kein Menü zum Einsetzen.
   Automatisch geprüft in `bean-katalog`, außer dem Menü.

**P-155/2 – ⓧ und Pfeil nach längerer Benutzung**
1. Am iPad im Querformat, hell, die App einen Tag lang ganz normal benutzen und nicht schließen. Zwischendurch auch zu anderen Apps wechseln, das iPad sperren und drehen.
2. ‚Test‘ öffnen, in das Feld ‚Gesamtausgaben‘ tippen und wieder zehnmal auf die Stelle mit ⓧ und Pfeil tippen, jedes Mal etwa eine Sekunde warten.
3. Erwartet: Jedes Tippen wirkt, das Zeichen wird danach wieder klein.
4. Wirkt ein Tippen nicht, die App bitte nicht schließen und schreiben, was du davor gemacht hast. Automatisch nachgebildet in `regeln-ablauf` und `bean-katalog`.

**P-155/3 – Länger drücken**
1. Am iPad im Querformat, hell, in das Feld ‚Gesamtausgaben‘ mit Betrag tippen und den Finger etwa eine Sekunde auf dem ⓧ lassen.
2. Erwartet: Das Feld wird schon beim Drücken leer, das Zeichen wird klein und zum Pfeil. Beim Loslassen passiert nichts mehr.
3. Den Pfeil kurz antippen. Erwartet: ‚4.850,00‘ steht wieder da. Automatisch geprüft in `bean-katalog`.

**P-155/4 – Finger wegziehen**
1. Am iPad im Querformat, hell, in das Feld ‚Gesamtausgaben‘ mit Betrag tippen, den Finger auf das ⓧ setzen, sofort etwa zwei Zentimeter wegziehen und loslassen.
2. Erwartet: Der Betrag bleibt stehen, das ⓧ ist wieder klein. Die Seite darf dabei rollen. Automatisch geprüft in `bean-katalog`.

**P-155/5 – ⓧ der Suche**
1. Am iPad im Querformat, hell, in ‚Test‘ auf ‚…‘ (Mehr) und ‚Suchen‘ tippen, ein Wort eingeben und die Tastatur mit ihrer Taste unten rechts schließen.
2. Das ⓧ im Suchfeld antippen. Erwartet: Das Suchfeld ist leer, der Cursor steht darin, und die Tastatur geht auf.
3. Dasselbe in der Seitenleiste über ‚…‘ (Mehr) und ‚Suchen‘. Automatisch geprüft in `regeln-ablauf`, außer der Tastatur.

**P-155/6 – ⓧ und Pfeil am iPhone**
1. Am iPhone im Hochformat, hell, einen Tag öffnen und bei ‚Verlauf‘ in das Feld mit Text tippen.
2. Sechsmal nacheinander auf die Stelle mit ⓧ und Pfeil tippen, jedes Mal etwa eine Sekunde warten.
3. Erwartet: Jedes Tippen wirkt, abwechselnd leer und wieder der Text, die Tastatur bleibt offen, und es erscheint kein Menü zum Einsetzen. Automatisch geprüft in `regeln-ablauf`, außer dem Menü.

Bitte zuerst alle Testfälle des Usertests prüfen – neue Punkte setze ich erst um, wenn der Usertest erledigt und gefundene Fehler beseitigt sind.

## Wie es weitergeht

- **5.20.0 / 3.77.0:** 5.19.2 ist übernommen, der volle Lauf ist gestartet. Veröffentlicht wird 5.20.0 erst nach grünem Lauf und deiner Rückmeldung zu P-155.
- **Nächste Version:** 0 Punkte bereit. Neu im Backlog von AppDesign: APD-194 (Inhalt springt am iPhone quer, wenn im Fensterkopf ‚Automatisch gespeichert um …‘ erscheint). Priorität 2 ist mein Vorschlag.
