# Usertest P-148 – Reiselogbuch 3.76.0 / AppDesign 5.19.0

Testfälle P-148 (Schritt für Schritt, Zusammenarbeit allgemein 3.30.0). Link der App: https://g811141a.github.io/ReiseLogBuch/ – bitte in der **App vom Home-Bildschirm**,
zuerst die App ganz schließen und neu öffnen. Vorher ein Reiselogbuch ‚Test‘ anlegen und in ‚Reiselogbuch einstellen‘ ‚Spalte 🚶🏽‍♂️km ‚Gegangene Kilometer‘‘ und ‚Preis der Quartiere erfassen‘ einschalten.

**P-148/0 – Version prüfen**
1. Auf iPhone und iPad die App ganz schließen (vom unteren Rand nach oben wischen und wegschieben) und mit Netz neu öffnen; steht danach noch die alte Version da,
   die App noch einmal ganz schließen und neu öffnen.
2. In der Startliste (iPhone) bzw. Seitenleiste (iPad) ‚Reiselogbücher‘ oben auf ‚…‘ (Mehr) tippen.
3. Erwartet auf beiden Geräten: unten grau ‚Reiselogbuch · Version 3.76.0 · erstellt am … · AppDesign 5.19.0‘ und kein Fenster ‚Neue Version wird geladen‘. Automatisch geprüft in
   `version-regeln`.

**P-148/1 – Punkt gilt als Komma**
1. Am iPhone im Hochformat, hell, ‚Test‘ öffnen, einen Tag antippen und unter ‚Quartier‘ in das Feld ‚Preis‘ tippen.
2. ‚12.50‘ eingeben. Zeigt die Tastatur keinen Punkt, den Text ‚12.50‘ aus einer anderen App kopieren und einfügen.
3. Neben das Feld tippen.
4. Erwartet: Im Feld steht ‚12,50‘, rechts daneben ‚€‘. Automatisch geprüft in `bean-katalog`.

**P-148/2 – Kilometer**
1. Am iPhone im Hochformat, hell, denselben Tag öffnen und zu ‚Gegangene Kilometer‘ rollen.
2. Erwartet: Im leeren Feld steht hellgrau ‚0,0‘, rechts daneben ‚km‘.
3. ‚12,5‘ eingeben, den Cursor vor die 1 setzen und ‚3‘ tippen.
4. Erwartet: Es bleibt bei ‚12,5‘. Automatisch geprüft in `ablauf-preis-km`.

**P-148/3 – Datum einstellen**
1. Am iPad im Querformat, hell, ‚Test‘ öffnen und im Mehr-Menü ‚Reiselogbuch einstellen‘ antippen.
2. Auf das Datum bei ‚Bis‘ tippen und einen späteren Tag wählen.
3. Erwartet: Das Datum steht ganz im Feld, daneben das Kalender-Icon.
4. Das Häkchen antippen. Erwartet: In der Kachel links steht das neue Ende in der Form TT.MM.JJJJ. Automatisch geprüft in `bean-katalog`.

**P-148/4 – Leeren und Vorschlag antippen**
1. Am iPhone im Hochformat, hell, einen Tag öffnen, bei ‚Verlauf‘ etwas eingeben und rechts im Feld auf das ⓧ tippen.
2. Einen Vorschlag bei ‚Verlauf‘ antippen.
3. Erwartet: Der Vorschlag steht im Feld, und rechts ist wieder das ⓧ zu sehen, kein Pfeil. Automatisch geprüft in `bean-katalog`.

**P-148/5 – Smiley-Leiste**
1. Am iPhone im Hochformat, hell, einen Tag öffnen und bei ‚Wie war was?‘ einen Smiley antippen.
2. Erwartet: Der Smiley steht im Feld.
3. Einen anderen Smiley der Leiste etwa 1 Sekunde drücken.
4. Erwartet: Eine Sprechblase fragt mit rotem ‚Entfernen‘ nach. ‚Abbrechen‘ antippen, der Smiley bleibt in der Leiste. Automatisch geprüft in `ablauf-smiley-leiste`.

**P-148/6 – Hinweis ‚gesperrt‘**
1. Am iPad im Hochformat, hell, mit eingeblendeter Seitenleiste ‚Test‘ lange drücken, ‚Reiselogbuch sperren‘ antippen und ‚Test‘ öffnen.
2. Erwartet: Der Hinweis ‚Dieses Reiselogbuch ist gesperrt.‘ steht über der Vorschau, ‚Entsperren‘ unter dem Text, das x ganz im Kasten.
3. Die Vorschau nach oben schieben. Erwartet: Der Hinweis bleibt unter der Kopfzeile stehen.
4. ‚Entsperren‘ antippen. Erwartet: Die Tabelle mit den Tagen erscheint. Automatisch geprüft in `ablauf-zuletzt-geloescht` und `ablauf-sperre`.

**P-148/7 – Hinweis ‚gelöscht‘**
1. Am iPhone im Hochformat, hell, ‚Test‘ in der Startliste lange drücken und ‚Reiselogbuch löschen‘ antippen.
2. Unten ‚Zuletzt gelöscht‘ und dann ‚Test‘ antippen.
3. Erwartet: Der Hinweis sieht aus wie der bei ‚gesperrt‘, mit Papierkorb; ‚Wiederherstellen‘ steht unter dem Text.
4. ‚Wiederherstellen‘ antippen. Erwartet: ‚Test‘ ist offen und steht wieder in der Startliste. Automatisch geprüft in `ablauf-zuletzt-geloescht`.

**P-148/8 – Sehr große Schrift**
1. Am iPhone in den Einstellungen unter Bedienungshilfen › Anzeige & Textgröße › Größerer Text den Regler ganz nach rechts schieben, die App ganz schließen und neu öffnen.
2. ‚Test‘ öffnen und bei ‚Gesamtausgaben‘ ‚4850‘ eingeben, dann neben das Feld tippen.
3. Erwartet: ‚4.850,00‘ steht ganz in der Seite, nichts ragt über den Rand. Danach die Schriftgröße zurückstellen. Automatisch geprüft in `bean-katalog`.

**P-148/9 – Feld leeren beim ersten Tippen**
1. Tastatur geschlossen: Am iPhone im Hochformat, hell, einen Tag öffnen und bei ‚Verlauf‘ in das Feld mit Text tippen. Sofort, noch während die Tastatur aufgeht, rechts im Feld einmal auf
   das ⓧ tippen.
2. Erwartet: Das Feld ist gleich leer, und an derselben Stelle steht ein Pfeil. Erscheint ein Menü zum Kopieren oder Löschen? Erwartet: nein.
3. Auf den Pfeil tippen. Erwartet: Der Text steht wieder da, die Tastatur bleibt offen.
4. Tastatur offen: Etwa 3 Sekunden warten und einmal auf das ⓧ tippen.
5. Erwartet: wie in Schritt 2. Erscheint jetzt ein Menü zum Kopieren oder Löschen? Erwartet: nein.
6. Mit drei Fingern nach links wischen. Erwartet: Der Text steht wieder da. Automatisch geprüft in `regeln-ablauf`, außer dem Menü und den drei Fingern.

**P-148/10 – Gesperrtes Reiselogbuch drehen**
1. Am iPad im Querformat, hell, mit eingeblendeter Seitenleiste ein gesperrtes Reiselogbuch öffnen.
2. Ins Hochformat drehen.
3. Erwartet: Die Seitenleiste ist noch da. Im Hinweis ‚gesperrt‘ stehen ‚Entsperren‘ und das x unter dem Text.
4. Mit dem Finger auf der Vorschau nach links wischen. Erwartet: Die Vorschau rollt seitlich.
5. Zurück ins Querformat drehen. Erwartet: ‚Entsperren‘ und das x stehen neben dem Text. Automatisch geprüft in `ablauf-zuletzt-geloescht`.

**P-148/11 – Offenes Reiselogbuch drehen**
1. Am iPad im Querformat, hell, mit eingeblendeter Seitenleiste ein Reiselogbuch öffnen, das nicht gesperrt ist. Erwartet: Die Tage stehen in einer Tabelle.
2. Ins Hochformat drehen. Erwartet: Die Seitenleiste ist noch da, und die Tage stehen als Kästen untereinander.
3. Zurück ins Querformat drehen. Erwartet: Die Tage stehen wieder in der Tabelle. Automatisch geprüft in `ablauf-zuletzt-geloescht`.
