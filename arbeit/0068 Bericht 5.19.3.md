# Bericht AppDesign 5.19.3 / Reiselogbuch 3.76.3 – veröffentlicht am 24.12.2026

## Stand

Reiselogbuch 3.76.3 und AppDesign 5.19.3 sind online, beide Pages-Läufe erfolgreich. Freigegeben hast du es mit ‚Ja‘ im Chat 0063 und noch einmal hier im Fenster.

**Bitte die App auf iPhone und iPad ganz schließen und neu öffnen, erst dann testen.** Beide Geräte brauchen 3.76.3.

## Was sich ändert

- **App schnell verlassen:** Tag und Fazit werden sofort gespeichert, wenn die App in den Hintergrund geht, nicht erst nach 10 Sekunden.
- **Tag nur ansehen:** ändert nichts mehr, auch nicht bei älteren Wettersymbolen und ‚Quartier wie Vortag‘.
- **Abgleichen nach dem Löschen:** ‚Zuletzt gelöscht‘ enthält auch, was das andere Gerät vorher eingetragen hat.
- **Älteres Backup:** Geleertes kommt damit nicht mehr zurück.
- **Quartier:** Ein neueres geht vor ein älteres ‚wie Vortag‘.
- **Sperre:** Es zählt der neuere Stand beider Geräte.
- **Beschädigte Daten:** Heile Reiselogbücher bleiben sichtbar, der alte Stand wird beiseitegelegt. Eine Backup-Datei mit einem unbrauchbaren Eintrag wird mit Meldung abgelehnt.
- **Neuere Versionen:** ‚🚌 Bus‘ und andere unbekannte Angaben bleiben beim Bearbeiten erhalten.
- **ⓧ der Suche:** wirkt auch bei sehr großer Schrift.
- **ⓧ im Textfeld:** löst nichts anderes mehr aus, wenn der Inhalt nachrückt.
- **Häkchen:** wirkt mit angeschlossener Tastatur beim ersten Tippen.

## Prüfungen

- **Voller Lauf:** alle 222 Läufe grün in Chromium und WebKit, ohne Wackler. Er lief in zwei Teilen, weil das Zeitlimit der Umgebung den ersten nach zwei Stunden stoppte. Die grünen Ergebnisse gelten weiter.
- **Gegenprobe:** Die Prüfungen zu den neun Fehlern der Fehlersuche sind gegen 3.76.2 rot.
- **Nicht geprüft:** echte Geräte und iCloud, dafür ist P-156.

## Apple-Review

- **Bedienung:** entspricht HIG, das Aussehen ändert sich nicht.
- **HIG- und Regel-Prüfskript:** grün. Neue Screenshots gibt es nicht.

## Warum die Prüfungen die Fehler vorher übersahen

- **App schnell verlassen:** Eine Prüfung schickte die App zwar in den Hintergrund, achtete aber nur auf Ansicht und Lage, nicht auf noch ungespeicherten Text.
- **Nur ansehen:** Geprüft war, dass sich ein Tag ohne Änderung schließen lässt, nicht, ob seine Daten danach gleich sind.
- **Abgleichen:** Geprüft waren einzelne Fälle, nicht zufällig gemischte Abläufe auf zwei Geräten. Das macht jetzt `ablauf-abgleich-gewuerfelt`.
- **ⓧ der Suche:** Bei sehr großer Schrift war nur langes Drücken geprüft, nicht kurzes Tippen.

## Testfälle P-156

Testfälle P-156 (Schritt für Schritt, Zusammenarbeit allgemein 3.30.0). Link der App: https://g811141a.github.io/ReiseLogBuch/ – bitte in der **App vom Home-Bildschirm**.
Vorher auf beiden Geräten ein Backup erstellen. Getestet wird nur mit einem Reiselogbuch ‚Test‘ mit ein paar Tagen, das auf beiden Geräten gleich ist.

**P-156/0 – Version prüfen**
1. Auf iPhone und iPad die App ganz schließen (vom unteren Rand nach oben wischen und wegschieben) und mit Netz neu öffnen; steht danach noch die alte Version da,
   die App noch einmal ganz schließen und neu öffnen.
2. In der Startliste (iPhone) bzw. Seitenleiste (iPad) ‚Reiselogbücher‘ oben auf ‚…‘ (Mehr) tippen.
3. Erwartet auf beiden Geräten: unten grau ‚Reiselogbuch · Version 3.76.3 · erstellt am … · AppDesign 5.19.3‘ und kein Fenster ‚Neue Version wird geladen‘. Automatisch geprüft in `version-regeln`.

**P-156/1 – App sofort verlassen**
1. Am iPhone im Hochformat, hell, in ‚Test‘ einen Tag öffnen, bei ‚Verlauf‘ ‚Probe‘ schreiben und sofort, ohne Häkchen, zum Home-Bildschirm wischen.
2. Die App im App-Umschalter wegschieben und neu öffnen.
3. Erwartet: ‚Probe‘ steht im Tag. Automatisch geprüft in `ablauf-fehlersuche`.

**P-156/2 – Eintragen und Löschen auf zwei Geräten**
1. Am iPhone im Hochformat, hell, in ‚Test‘ bei einem Tag ‚Vom iPhone‘ in ‚Verlauf‘ schreiben und mit dem Häkchen schließen. Noch nicht abgleichen.
2. Am iPad im Querformat, hell, ‚Test‘ löschen und ein Backup erstellen.
3. Am iPhone dieses Backup laden und ‚Abgleichen‘ antippen, dann ‚Zuletzt gelöscht‘ öffnen, ‚Test‘ antippen und ‚Wiederherstellen‘.
4. Erwartet: ‚Test‘ ist wieder da, mit ‚Vom iPhone‘ im Tag. Automatisch geprüft in `ablauf-fehlersuche` und `ablauf-abgleich-gewuerfelt`.

**P-156/3 – Nur ansehen**
1. Am iPad im Querformat, hell, in ‚Test‘ einen Tag öffnen, 15 Sekunden warten und mit dem Häkchen schließen.
2. Erwartet: ‚Automatisch gespeichert‘ erscheint nicht, und der Tag sieht aus wie vorher. Automatisch geprüft in `ablauf-fehlersuche`.

Bitte zuerst alle Testfälle des Usertests prüfen – neue Punkte setze ich erst um, wenn der Usertest erledigt und gefundene Fehler beseitigt sind.

**Nächste Version 3.77.0 / 5.20.0 (‚Bus‘):** kommt nach deiner Rückmeldung zu P-156 und braucht dann einen neuen vollen Prüflauf.
