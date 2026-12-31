# Lagebild und Usertest P-149 – AppDesign 0074

**Stand 24.12.2026**

## Lagebild

| Teil | Version auf `main` | Pages |
|---|---|---|
| Reiselogbuch | 3.77.0 (25d54fe), lädt Fassung 5.20.0 | erfolgreich |
| AppDesign | 5.20.0 (2cc81b7) | erfolgreich |
| ReiseLogBuch-Import | 1.5.0 (fc85f64) | – |
| Zusammenarbeit | 3.31.0 | – |

- **Offener Usertest:** nur P-149, unten vollständig.
- **Nächste Version:** 5.21.0 / 3.78.0. Gebaut im Chat 0063 und laut 0063 auf dem veröffentlichten Stand (4018965 / ca75ee2), betroffene Prüfungen in beiden Browsern grün. Voller Prüflauf offen, zum Veröffentlichen nicht freigegeben, ebenso 5.22.0 bis 5.26.0.
- **Backlog, Priorität 1:** APD-136, APD-142, APD-147, APD-149. Reiselogbuch, Priorität 2: RLB-134, RLB-135.
- **Sitzung:** `claude-opus-5-6`, Aufwand high (eingestellt und tatsächlich), kein Rückfall. Nutzungsgrenze nicht erreicht, Rücksetzung 18:00 Uhr (Berlin). Arbeitsgrenze 500.000 Token. Sitzungskette 2 von 8.

## Bericht 5.20.0 / 3.77.0

Reiselogbuch 3.77.0, AppDesign 5.20.0 und ReiseLogBuch-Import 1.5.0 sind online, beide Pages-Läufe erfolgreich. Freigegeben hast du es im Chat 0068.

**Bitte die App auf iPhone und iPad ganz schließen und neu öffnen, erst dann testen.**

## Was sich ändert

- **Neues Reisemittel ‚🚌 Bus‘** zwischen Schiff und Wohnmobil, auch im Import.
- **Teilen-Menü:** Der graue Text unter ‚PDF (mit iOS 27 zurzeit nicht möglich)‘ hat wieder Abstand.
- **Drehen am iPad:** Der oberste Tag bleibt oben, auch bei großer Schrift. Zwei selbst gefundene Fehler, nur in der Prüfumgebung aufgetreten.
- **Ohne sichtbare Änderung:** Rollen, Offline-Hinweis, Großanzeige und ganzer Titel sind eigene AD-Beans.
- **Regeln:** Zusammenarbeit 3.31.0 ‚Fachlich direkt‘, Designrichtlinie 13 ‚Loslassen nicht gemeldet‘.
- **Enthalten:** die ganze Korrektur 5.19.3 / 3.76.3.

## Prüfungen

- **Voller Lauf:** alle 222 Läufe grün in Chromium und WebKit, ohne Wackler. Das Zeitlimit der Umgebung stoppte ihn nach zwei Stunden, danach lief der Rest.
- **Import 1.5.0:** Selbsttest grün mit dem Format von 3.77.0.
- **Früherer Wackler:** `ablauf-wischen` (iPad, WebKit) war im Lauf vom Chat 0067 unter Last einmal rot und allein grün. ‚Reiselogbuch löschen‘ war dort nach 178 ms statt etwa 250 ms voll groß. Im Lauf für die Veröffentlichung trat es nicht auf, die Ursache ist nicht geklärt. Im Backlog steht es noch nicht.
- **Nicht geprüft:** echte Geräte, dafür ist P-149.

## Apple-Review

- **Bus in der Zeile Reisemittel, Abstand im Menü, Position beim Drehen:** entspricht HIG.
- **HIG- und Regel-Prüfskript:** grün. Neue Screenshots gibt es nicht.

## Testfälle P-149

Testfälle P-149 (Schritt für Schritt, Zusammenarbeit allgemein 3.31.0). Link der App: https://g811141a.github.io/ReiseLogBuch/ – bitte in der **App vom Home-Bildschirm**,
zuerst die App ganz schließen und neu öffnen. Vor dem Wählen von ‚Bus‘ beide Geräte aktualisieren: Version 3.76.3 zeigt ihn nicht an, behält ihn aber; noch ältere
lassen ihn beim Sichern von ‚Reiselogbuch einstellen‘ weg.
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
