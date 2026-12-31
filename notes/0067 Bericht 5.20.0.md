# Bericht AppDesign 5.20.0 / Reiselogbuch 3.77.0 – fertig, noch nicht veröffentlicht

## Was sich ändert

- **Neues Reisemittel ‚🚌 Bus‘** zwischen Schiff und Wohnmobil, auch im Import (1.5.0).
- **Teilen-Menü:** Der graue Text unter ‚PDF (mit iOS 27 zurzeit nicht möglich)‘ hat wieder Abstand.
- **Drehen am iPad:** Der oberste Tag bleibt oben, auch bei großer Schrift. Zwei selbst gefundene Fehler, nur in der Prüfumgebung aufgetreten.
- **Ohne sichtbare Änderung:** Rollen, Offline-Hinweis, Großanzeige und ganzer Titel sind eigene AD-Beans.
- **Regeln:** Zusammenarbeit 3.31.0 ‚Fachlich direkt‘, Designrichtlinie 13 ‚Loslassen nicht gemeldet‘.

## Prüfungen

- **Voller Lauf:** alle 218 Prüfungen grün in Chromium und WebKit.
- **Ein Wackler:** `ablauf-wischen` (iPad, WebKit) war unter Last rot und allein grün. ‚Reiselogbuch löschen‘ war dort nach 178 ms statt etwa 250 ms voll groß.
- **Fehler gefunden und behoben:** Beim Übernehmen von 5.19.2 blieb ein alter Name stehen. Ab der Schriftgröße AX1 hätte ⓧ einen Skriptfehler ausgelöst. Danach lief der volle Lauf noch einmal ganz.
- **Import 1.5.0:** Selbsttest grün mit dem Format von 3.77.0.

## Apple-Review

- **Bus in der Zeile Reisemittel, Abstand im Menü, Position beim Drehen:** entspricht HIG.
- **HIG- und Regel-Prüfskript:** grün. Neue Screenshots habe ich nicht gemacht.

## Entscheidung: Datenverlust-Fälle

Gemeldet von den Sitzungen 0069 und 0072, schon in 3.76.2 enthalten. Fall 1 und 2 habe ich nicht nachgeprüft, Fall 3 am Code gelesen.

1. **Eintragen und Löschen auf zwei Geräten:** Ein Gerät trägt etwas ein, das andere löscht dieselbe Reise. Nach dem Abgleich fehlt die Eingabe, auch nach dem Wiederherstellen.
2. **Unlesbarer Datenbestand:** Die App startet leer und überschreibt ihn beim nächsten Speichern.
3. **Nur mit ‚Bus‘:** Sichert ein Gerät mit 3.76.2 oder älter ‚Reiselogbuch einstellen‘, fällt ‚Bus‘ weg, nach dem Abgleich womöglich auch auf dem anderen Gerät.

**Dazu ein Fehler von mir, schon in 3.76.2 veröffentlicht:** Bei sehr großer Schrift (ab AX1) leert das ⓧ der Suche beim kurzen Antippen mit dem Finger nicht. Am Code bestätigt. 5.20.0 enthält ihn ebenfalls.

**a) Zuerst die Korrektur 5.19.3 / 3.76.3 (Empfehlung):** Sie behebt die Datenverlust-Fälle und das ⓧ. Laut 0063 ist sie lokal fast fertig, in Chromium grün, WebKit läuft noch. 5.20.0 braucht danach einen neuen vollen Lauf, rund zwei Stunden.

**b) Zuerst 5.20.0:** ist geprüft und verschlimmert nichts, enthält aber die bekannten Fehler. Vor dem Wählen von ‚Bus‘ müssen beide Geräte 3.77.0 haben.

In beiden Fällen brauche ich für die Korrektur ein eigenes Ja, die Bau-Frage dazu stellt dir 0063. Bis dahin: vorher ein Backup machen und keine Reise löschen, an der auf dem anderen Gerät noch etwas eingetragen wurde.

## Testfälle P-149 (nach der Veröffentlichung)

Testfälle P-149 (Schritt für Schritt, Zusammenarbeit allgemein 3.31.0). Link der App: https://g811141a.github.io/ReiseLogBuch/ – bitte in der **App vom Home-Bildschirm**,
zuerst die App ganz schließen und neu öffnen. Vor dem Wählen von ‚Bus‘ beide Geräte aktualisieren: Eine ältere Version kennt ihn nicht und lässt ihn beim Sichern von ‚Reiselogbuch einstellen‘ weg.
Für /4 bis /7 ein langes Reiselogbuch nehmen (mindestens 14 Tage mit Einträgen).

**P-149/0 – Version prüfen**
1. Auf iPhone und iPad die App ganz schließen (vom unteren Rand nach oben wischen und wegschieben) und mit Netz neu öffnen; steht danach noch die alte Version da,
   die App noch einmal ganz schließen und neu öffnen.
2. In der Startliste (iPhone) bzw. Seitenleiste (iPad) ‚Reiselogbücher‘ oben auf ‚…‘ (Mehr) tippen.
3. Erwartet auf beiden Geräten: unten grau ‚Reiselogbuch · Version 3.77.0 · erstellt am … · AppDesign 5.20.0‘ und kein Fenster ‚Neue Version wird geladen‘. Automatisch geprüft in
   `version-regeln`.

**P-149/1 – Reisemittel ‚Bus‘ wählen**
1. Am iPhone im Hochformat, hell, ein Reiselogbuch öffnen und im Mehr-Menü ‚Reiselogbuch einstellen‘ antippen.
2. Bei ‚Reisemittel‘ nach links wischen. Erwartet: ‚🚌 Bus‘ steht zwischen ‚🚢 Schiff‘ und ‚🚐 Wohnmobil‘.
3. ‚🚌 Bus‘ und dann das Häkchen antippen.
4. Erwartet: Im Kopf steht bei ‚Reisemittel:‘ auch ‚🚌 Bus‘. Automatisch geprüft in `ablauf-reisemittel-zeile`.

**P-149/2 – ‚Bus‘ in der Vorschau**
1. Am iPad im Querformat, hell, ein Reiselogbuch öffnen, in ‚Reiselogbuch einstellen‘ ‚🚌 Bus‘ wählen und das Häkchen antippen.
2. ‚Teilen‘ und dann ‚Vorschau‘ antippen.
3. Erwartet: ‚🚌 Bus‘ steht auch dort bei ‚Reisemittel:‘. Automatisch geprüft in `ablauf-reisemittel-zeile`.

**P-149/3 – Abstand im Teilen-Menü**
1. Am iPhone im Hochformat, hell, ein Reiselogbuch öffnen und ‚Teilen‘ antippen.
2. Erwartet: Unter ‚PDF (mit iOS 27 zurzeit nicht möglich)‘ steht der graue Text mit sichtbarem Abstand, wie unter ‚HTML‘. Automatisch geprüft in `hig`.

**P-149/4 – Rollen und Griff**
1. Am iPhone im Hochformat, hell, das lange Reiselogbuch öffnen und nach unten rollen.
2. Den Griff am rechten Rand halten und nach unten ziehen.
3. Erwartet: Der Inhalt springt mit, links neben dem Griff steht der Tag. Automatisch geprüft in `bausteine-pruefseite`.

**P-149/5 – Titel antippen**
1. Am iPhone im Hochformat, hell, im langen Reiselogbuch in die Mitte rollen und oben den Titel antippen.
2. Erwartet: Der Inhalt rollt ganz nach oben. Automatisch geprüft in `bausteine-pruefseite`.

**P-149/6 – Drehen**
1. Am iPad im Querformat, hell, im langen Reiselogbuch in die Mitte rollen und den obersten Tag merken.
2. Das iPad ins Hochformat drehen. Erwartet: Derselbe Tag steht oben.
3. Zurück ins Querformat drehen.
4. Erwartet: Derselbe Tag steht oben. Automatisch geprüft in `hig` und `ablauf-zuletzt-geloescht`.

**P-149/7 – Fenster mit Tastatur**
1. Am iPhone im Hochformat, dunkel, im langen Reiselogbuch in die Mitte rollen, einen Tag antippen und in ‚Verlauf‘ tippen, bis die Tastatur da ist.
2. Das Fenster mit dem x schließen.
3. Erwartet: Die Liste steht noch an derselben Stelle. Automatisch geprüft in `ablauf-liste-still`.

**P-149/8 – Ohne Netz**
1. Am iPhone im Hochformat, hell, die Startliste zeigen und den Flugmodus einschalten.
2. Erwartet: Unten erscheint kurz ‚Du bist offline‘, danach steht unten grau ‚Offline – alles bleibt auf diesem Gerät‘.
3. Den Flugmodus ausschalten. Erwartet: ‚Wieder online‘ erscheint, die graue Zeile ist weg. Automatisch geprüft in `bean-katalog` und `offline-regeln`.

**P-149/9 – Drehen bei großer Schrift**
1. Am iPad in den Einstellungen unter ‚Anzeige & Helligkeit‘ › ‚Textgröße‘ den Regler ganz nach rechts schieben, die App ganz schließen und neu öffnen.
2. Das iPad im Hochformat halten, hell, mit eingeblendeter Seitenleiste das lange Reiselogbuch öffnen, in die Mitte rollen und den obersten Tag merken.
3. Ins Querformat drehen. Erwartet: Derselbe Tag steht oben.
4. Zurück ins Hochformat drehen. Erwartet: Derselbe Tag steht oben. Danach die Textgröße zurückstellen. Automatisch geprüft in `ablauf-drehen-luecke`.


Bitte zuerst alle Testfälle des Usertests prüfen – neue Punkte setze ich erst um, wenn der Usertest erledigt und gefundene Fehler beseitigt sind.
