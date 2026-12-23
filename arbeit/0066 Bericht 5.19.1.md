# Bericht – Reiselogbuch 3.76.1 / AppDesign 5.19.1 ist veröffentlicht

Stand 23.12.2026, Sitzung AppDesign 0066.

3.76.1 / 5.19.1 behebt, was du in P-148 gemeldet hast: ⓧ und Pfeil bleiben im Feld, und eingefügte Preise stimmen. Beide Pages-Läufe sind erfolgreich, die neuen Versionen stehen auf `main`. Der volle Prüflauf war mit allen 216 Läufen grün, in Chromium und WebKit. Die Seite selbst kann ich von hier nicht öffnen, das prüfst du mit P-154/0.

**Bitte die App auf iPhone und iPad ganz schließen und neu öffnen.** Steht danach noch die alte Version da, noch einmal schließen und öffnen.

## Alle Änderungen

| Änderung | HIG |
|---|---|
| ⓧ und Pfeil bleiben an ihrer Stelle, auch wenn der Finger länger darauf liegt; alle Textfelder an iPhone und iPad (P-148/9) | ⓧ im Feld: entspricht. Pfeil: weicht ab, Apple hat kein solches Symbol (dein Wunsch, APD-124) |
| ⓧ steht wieder im Feld, wenn du gleich nach dem ⓧ einen Vorschlag antippst (P-148/4) | entspricht |
| Eingefügter Preis: ‚12.50‘ über ‚12.000,00‘ ergibt 12,50; passt ein Betrag nicht zum alten, ersetzt er ihn ganz (P-148/1) | in unserer HIG-Checkliste nicht geregelt, gilt nach R-5.1 |
| Satz- und Anführungszeichen am Rand stören beim Einfügen nicht mehr | in unserer HIG-Checkliste nicht geregelt, gilt nach R-5.1 |
| Das ⓧ lässt die Zwischenablage in Ruhe | entspricht, bei Apple leert das ⓧ nur |
| Regeln R-5.1, R-5.6, 15.11 und 16 angepasst, Wortlaut von dir freigegeben | – |
| Prüflauf: sieben fehlende Teile von `ablauf-p120` aufgenommen (P-122/F-1 bis P-124/F-2) | – |

**Apple-Review:** `hig` ist in allen 16 Läufen grün, `regeln-ablauf` in beiden Browsern.

## Warum die Fehler durchgerutscht sind

- **ⓧ und Pfeil:** Die Prüfungen tippten kürzer als 80 ms. Erst danach hebt sich die Schaltfläche und rutschte weg. Jetzt liegt der Finger in der Prüfung 130 ms auf.
- **Preis:** Die Prüfung hat nur über einen Betrag eingefügt, der anders begann als der neue.
- **Zwischenablage:** Das war so gewünscht, und keine Prüfung hat kopiert, geleert und dann eingefügt.
- **Sieben Teile von `ablauf-p120`:** Sie fehlten in der Liste und liefen im vollen Lauf nie mit. Jetzt sind sie dabei und grün.

**Wackler:** im zweiten vollen Lauf keine. Der erste war bei `ablauf-preis-km` rot, weil die Prüfung gegen den Bildschirm statt gegen das Feld gemessen hat. Sie ist berichtigt.

## Offene Usertests

Nur **P-154**, alle Schritte unten. P-147 und P-148 brauchst du nicht noch einmal zu prüfen: Was dort nicht in Ordnung war, ist behoben und in P-148 von dir bestätigt oder in P-154 enthalten. Die iPhone-Punkte aus P-148 stehen in P-154, weil dein iPhone dabei noch mit 3.75.0 lief.

Testfälle P-154 (Schritt für Schritt, Zusammenarbeit allgemein 3.30.0). Link der App: https://g811141a.github.io/ReiseLogBuch/ – bitte in der **App vom Home-Bildschirm**,
zuerst die App ganz schließen und neu öffnen. Vorher ein Reiselogbuch ‚Test‘ anlegen und in ‚Reiselogbuch einstellen‘ ‚Spalte 🚶🏽‍♂️km ‚Gegangene Kilometer‘‘ und ‚Preis der Quartiere erfassen‘ einschalten.

**P-154/0 – Version prüfen**
1. Auf iPhone und iPad die App ganz schließen (vom unteren Rand nach oben wischen und wegschieben) und mit Netz neu öffnen; steht danach noch die alte Version da,
   die App noch einmal ganz schließen und neu öffnen.
2. In der Startliste (iPhone) bzw. Seitenleiste (iPad) ‚Reiselogbücher‘ oben auf ‚…‘ (Mehr) tippen.
3. Erwartet auf beiden Geräten: unten grau ‚Reiselogbuch · Version 3.76.1 · erstellt am … · AppDesign 5.19.1‘ und kein Fenster ‚Neue Version wird geladen‘.
4. Steht auf einem Gerät eine andere Version, bitte nicht weiter testen und die Versionszeile schreiben. Automatisch geprüft in `version-regeln`.

**P-154/1 – Preis mit Punkt**
1. In einer anderen App, zum Beispiel Notizen, 12.50 schreiben und kopieren, nur die Zahl ohne Anführungszeichen.
2. Am iPhone im Hochformat, hell, ‚Test‘ öffnen, einen Tag antippen und unter ‚Quartier‘ in das leere Feld ‚Preis‘ tippen.
3. Einfügen und neben das Feld tippen. Erwartet: ‚12,50‘.
4. In das Feld tippen, mit dem ⓧ leeren, 12000 eingeben und neben das Feld tippen. Erwartet: ‚12.000,00‘.
5. In das Feld tippen, ohne etwas auszuwählen einfügen und neben das Feld tippen. Erwartet: ‚12,50‘.
6. Noch einmal 12000 eingeben und neben das Feld tippen. In das Feld tippen, das ⓧ antippen, einfügen und neben das Feld tippen.
7. Erwartet: ‚12,50‘. Steht etwas anderes da, bitte schreiben, was vorher im Feld stand und wie du eingegeben hast. Automatisch geprüft in `ablauf-preis-km` und `bean-katalog`.

**P-154/2 – ⓧ und Pfeil in Preis und Kilometer**
1. Am iPhone im Hochformat, hell, denselben Tag öffnen, in das Feld ‚Preis‘ mit Betrag tippen und das ⓧ antippen.
2. Erwartet: Das Feld ist leer, und an derselben Stelle steht ein Pfeil. Außerhalb des Felds steht nichts.
3. Den Pfeil antippen. Erwartet: Der Betrag steht wieder da, daneben das ⓧ.
4. Dasselbe bei ‚Gegangene Kilometer‘ mit ‚12,5‘. Automatisch geprüft in `ablauf-preis-km`.

**P-154/3 – Verlauf leeren und zurückholen**
1. Am iPhone im Hochformat, hell, einen Tag öffnen, bei ‚Verlauf‘ in das Feld mit Text tippen und das ⓧ antippen. Erwartet: Das Feld ist leer, an derselben Stelle steht der Pfeil.
2. Den Pfeil antippen. Erwartet: Der Text steht wieder da, die Tastatur bleibt offen, kein Menü zum Einsetzen.
3. Das ⓧ etwa eine halbe Sekunde drücken und loslassen. Erwartet: wie in Schritt 1.
4. Mit drei Fingern nach links wischen. Erwartet: Der Text steht wieder da. Automatisch geprüft in `regeln-ablauf`, außer dem Menü und den drei Fingern.

**P-154/4 – Leeren und Vorschlag antippen**
1. Am iPhone im Hochformat, hell, bei ‚Verlauf‘ etwas eingeben, das ⓧ antippen und sofort danach einen Vorschlag.
2. Erwartet: Der Vorschlag steht im Feld, und rechts ist das ⓧ zu sehen.
3. Noch einmal, diesmal zwischen dem ⓧ und dem Vorschlag etwa 2 Sekunden warten. Erwartet: wie in Schritt 2. Automatisch geprüft in `regeln-ablauf`.

**P-154/5 – Andere Felder am iPad**
1. Am iPad im Querformat, hell, ‚Test‘ öffnen, bei ‚Gesamtausgaben‘ einen Betrag eingeben und das ⓧ antippen, dann den Pfeil.
2. Erwartet: Das Feld wird leer, dann steht der Betrag wieder da; ⓧ und Pfeil stehen immer an derselben Stelle im Feld.
3. Dasselbe im Mehr-Menü unter ‚Reiselogbuch einstellen‘ beim Titel und im Fazit. Automatisch geprüft in `regeln-ablauf`.

**P-154/6 – Kilometer**
1. Am iPhone im Hochformat, hell, denselben Tag öffnen und zu ‚Gegangene Kilometer‘ rollen.
2. Erwartet: Im leeren Feld steht hellgrau ‚0,0‘, rechts daneben ‚km‘.
3. ‚12,5‘ eingeben, den Cursor vor die 1 setzen und ‚3‘ tippen.
4. Erwartet: Es bleibt bei ‚12,5‘. Automatisch geprüft in `ablauf-preis-km`.

**P-154/7 – Smiley-Leiste**
1. Am iPhone im Hochformat, hell, einen Tag öffnen und bei ‚Wie war was?‘ einen Smiley antippen.
2. Erwartet: Der Smiley steht im Feld.
3. Einen anderen Smiley der Leiste etwa 1 Sekunde drücken.
4. Erwartet: Eine Sprechblase fragt mit rotem ‚Entfernen‘ nach. ‚Abbrechen‘ antippen, der Smiley bleibt in der Leiste. Automatisch geprüft in `ablauf-smiley-leiste`.

**P-154/8 – Hinweis ‚gelöscht‘**
1. Am iPhone im Hochformat, hell, ‚Test‘ in der Startliste lange drücken und ‚Reiselogbuch löschen‘ antippen.
2. Unten ‚Zuletzt gelöscht‘ und dann ‚Test‘ antippen.
3. Erwartet: Der Hinweis sieht aus wie der bei ‚gesperrt‘, mit Papierkorb; ‚Wiederherstellen‘ steht unter dem Text.
4. ‚Wiederherstellen‘ antippen. Erwartet: ‚Test‘ ist offen und steht wieder in der Startliste. Automatisch geprüft in `ablauf-zuletzt-geloescht`.

**P-154/9 – Sehr große Schrift**
1. Am iPhone in den Einstellungen unter Bedienungshilfen › Anzeige & Textgröße › Größerer Text den Regler ganz nach rechts schieben, die App ganz schließen und neu öffnen.
2. ‚Test‘ öffnen und bei ‚Gesamtausgaben‘ ‚4850‘ eingeben, dann neben das Feld tippen.
3. Erwartet: ‚4.850,00‘ steht ganz in der Seite, nichts ragt über den Rand. Danach die Schriftgröße zurückstellen. Automatisch geprüft in `bean-katalog`.

Bitte zuerst alle Testfälle des Usertests prüfen – neue Punkte setze ich erst um, wenn der Usertest erledigt und gefundene Fehler beseitigt sind.

## Eine Frage dazu: Hinweis auf eine neue Version

Bei P-148 lief dein iPhone unbemerkt noch mit der alten Version. Heute sagt die App nichts, wenn eine neue bereitliegt, sie erscheint erst nach dem Neustart. Soll ein Hinweis in der App ins Backlog?

**Empfehlung: ja, mit Priorität 2.** Er verhindert, dass du eine alte Version testest, eilt aber nicht, solange P-154/0 die Version prüft.

## Backlog

- **Nächste Version:** 0 Punkte bereit. Fertig gebaut und noch nicht voll geprüft sind 5.20.0 / 3.77.0 (mit Bus und Import) bis 5.24.0 / 3.81.0. 5.20.0 ist nach deinem P-154 dran.
- **Offen im Backlog:** AppDesign APD-136, APD-142, APD-147, APD-149 (Priorität 1), APD-139, APD-183 (2), APD-70 (3); Reiselogbuch RLB-134, RLB-135 (2), RLB-6 (3).
- **Schon entschieden bei 0063:** Fensterkopf am iPhone quer und elf Regeltexte, beides ist in 5.24.0 eingebaut.
