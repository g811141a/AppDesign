# Bericht AppDesign 5.26.0 / Reiselogbuch 3.83.0 – veröffentlicht am 25.12.2026

AppDesign 5.26.0, Reiselogbuch 3.83.0 und Import 1.5.1 sind online, beide Pages-Läufe erfolgreich. Es ist die gemeinsame Veröffentlichung von 3.78.0 bis 3.83.0 mit einem Usertest für alles.

**Bitte zuerst auf beiden Geräten ein Backup erstellen, dann die App ganz schließen und neu öffnen, erst dann testen.**

## Selbst gefundener Fehler

- **Selbsttest des Veröffentlichungs-Skripts:** Er suchte im Reiselogbuch eine Zeile, die mit 3.83.0 nach AppDesign umgezogen ist, und stoppte das Veröffentlichen. Die App war nicht betroffen, darum gibt es keinen Testfall. Er läuft erst beim Veröffentlichen, deshalb fiel es beim Bauen nicht auf. Behoben, der ganze Selbsttest ist grün.

## Was sich ändert

- **Tage als Kacheln:** Am iPad stehen die Tage hoch und quer als Kacheln wie am iPhone, die Tabelle in der App entfällt. Vorschau, HTML und PDF bleiben Tabellen.
- **Gesperrte und gelöschte Reiselogbücher:** dieselben Kacheln, nur zum Lesen, mit Hinweis darüber. Gesperrt hat das normale Teilen-Menü, gelöscht hat keines.
- **Geführte Erfassung:** Ein neues Icon im Fenster eines Tages führt Schritt für Schritt durch dieselben Felder. Am iPhone steht der Titel dort ohne Jahr.
- **Schatten:** ein Schatten für alles, mit klarer Kante unten. Ausgewähltes liegt flach.
- **Dunkler Modus:** mehr Kontrast, hellere Links.
- **Menüs:** Sie beginnen genau unter der Kopfzeile.
- **Farbe beim Berühren:** ‚Löschen‘ beim Wischen bleibt rot, die Schaltfläche im Backup-Hinweis blau.
- **Quartierliste:** nur so breit wie ihre längste Zeile.
- **iPhone quer:** ‚Automatisch gespeichert um …‘ steht neben dem Titel, der Inhalt springt nicht mehr.
- **Zwei offene Fenster:** Sie überschreiben sich beim Speichern nicht mehr.
- **Abgleich:** Vor über 30 Tagen Gelöschtes kommt auf dem anderen Gerät nach ‚Zuletzt gelöscht‘, statt sofort zu verschwinden.
- **Beschädigte Daten:** Die App meldet ‚Daten nicht lesbar‘.
- **Zwei Reisen im selben Zeitraum:** Titel und andere Angaben lassen sich ändern.
- **Einzahl:** ‚1 Tag‘ statt ‚1 Tage‘.
- **Neue Version:** eine Karte mit ‚Neu laden‘, zum ersten Mal zu sehen bei der nächsten Version.
- **Ohne sichtbare Änderung:** Suche, automatisches Speichern, Pflichtfelder und Listen kommen aus AppDesign.
- **Bean-Katalog:** Änderungslog aller Beans und die Zentralkern-Architektur 0.2.0 als Entwurf.
- **Import 1.5.1:** Das Prüfwerkzeug liest auch die Kacheln, das Format bleibt gleich.

## Bilder

‚0074 Bilder 3.83.0.png‘, aus der Prüfumgebung mit erfundenen Daten: Tage als Kacheln am iPad, Startliste, geführte Erfassung und dunkler Modus am iPhone.

## Prüfungen

- **Voller Lauf:** alle 238 Läufe grün in Chromium und WebKit. Das Zeitlimit der Umgebung stoppte ihn nach zwei Stunden, danach lief der Rest.
- **Ein Wackler:** `ablauf-drehen-luecke` (Chromium) war unter Last einmal rot und allein grün. Beim Vorbereiten mit sehr großer Schrift stand oben der 12.08. statt des 20.08. Laut 0063 kam er schon früher vor. In einem offenen Backlog-Punkt steht er nicht, dazu frage ich dich nach dem Usertest.
- **Import 1.5.1:** Selbsttest grün gegen 3.83.0.
- **Nicht geprüft:** echte Geräte, dafür ist P-158.

## Apple-Review

- **Geführte Erfassung:** entspricht HIG ‚Sheets‘, ab der zweiten Seite steht links ‚Zurück‘ statt x.
- **HIG- und Regel-Prüfskript:** grün, hell und dunkel, auch mit Bedienungshilfen.

## Testfälle P-158

Testfälle P-158 (Schritt für Schritt, Zusammenarbeit allgemein 3.31.0), ein Usertest für 3.78.0 bis 3.83.0, geordnet nach Gerät. Link der App: https://g811141a.github.io/ReiseLogBuch/ – bitte in der
**App vom Home-Bildschirm**, vorher auf beiden Geräten ein Backup erstellen.

**P-158/0 – Version prüfen**
1. Auf iPhone und iPad die App ganz schließen (vom unteren Rand nach oben wischen und wegschieben) und mit Netz neu öffnen; steht danach noch die alte Version da,
   die App noch einmal ganz schließen und neu öffnen.
2. In der Startliste (iPhone) bzw. Seitenleiste (iPad) ‚Reiselogbücher‘ oben auf ‚…‘ (Mehr) tippen.
3. Erwartet auf beiden Geräten: unten grau ‚Reiselogbuch · Version 3.83.0 · erstellt am … · AppDesign 5.26.0‘ und kein Fenster ‚Neue Version wird geladen‘. Automatisch geprüft in
   `version-regeln`.

iPad im Querformat, hell – P-158/1 bis P-158/7:

**P-158/1 – Tage als Kacheln und Drehen**
1. Ein Reiselogbuch mit vielen erfassten Tagen öffnen und bis ans Ende rollen. Erwartet: Die Tage stehen als Kacheln untereinander, keine Tabelle; darunter Fazit, Gesamtausgaben, Quartierliste und Statistik.
2. Etwa zur Mitte rollen, sich den obersten Tag merken, ins Hochformat und wieder ins Querformat drehen.
3. Erwartet: Es bleiben Kacheln, und der gemerkte Tag steht nach jedem Drehen wieder oben. Automatisch geprüft in `ablauf-ein-aufbau`.

**P-158/2 – Mehr-Menüs unter der festen Leiste**
1. In der Mitte des Reiselogbuchs oben rechts kurz auf ‚…‘ (Mehr) tippen. Erwartet: Das Menü beginnt genau am Ende der Kopfzeile, dazwischen ist kein Streifen der Seite zu sehen.
2. Schließen und ‚…‘ noch einmal antippen, dabei den Finger etwa eine halbe Sekunde liegen lassen. Erwartet: Das Menü steht an derselben Stelle.
3. In der Seitenleiste auf ‚…‘ tippen. Erwartet: Auch dieses Menü beginnt genau am Ende des Kopfs. Automatisch geprüft in `ablauf-markierung-menues`.

**P-158/3 – Ausgewähltes liegt flach**
1. Ein Reiselogbuch in der Seitenleiste antippen. Erwartet: Es ist blau gefüllt, ohne Schatten und Leuchten. Die anderen haben ihren Schatten.
2. ‚Reiselogbuch einstellen‘ öffnen und bei ‚Reisemittel‘ eines einschalten. Erwartet: Es ist blau getönt mit Linie und liegt flach. Automatisch geprüft in `hig`.

**P-158/4 – Gesperrtes Reiselogbuch**
1. Ein Reiselogbuch lange drücken und ‚Reiselogbuch sperren‘ antippen, dann einen Tag antippen und oben auf Teilen tippen.
2. Erwartet: dieselben Kacheln mit dem Hinweis ‚Dieses Reiselogbuch ist gesperrt.‘ darüber; der Tag öffnet sich nicht; das Menü zeigt Vorschau, HTML und PDF.
3. Das Menü schließen und ‚Entsperren‘ antippen. Automatisch geprüft in `ablauf-sperre`.

**P-158/5 – Vorschau unverändert**
1. Oben auf Teilen und dann auf ‚Vorschau‘ tippen.
2. Erwartet: Die Vorschau zeigt wie bisher Tabellen mit Kopfzeile. Automatisch geprüft in `ablauf-gesamt`.

**P-158/6 – Titel bei gleichem Zeitraum**
1. Ein Reiselogbuch ‚Test A‘ anlegen und löschen, ein Reiselogbuch ‚Test B‘ mit demselben Zeitraum anlegen und ‚Test A‘ in ‚Zuletzt gelöscht‘ wiederherstellen.
2. ‚Test A‘ öffnen, ‚…‘ (Mehr) → ‚Reiselogbuch einstellen‘, den Titel ändern und das Häkchen antippen.
3. Erwartet: Das Fenster schließt, der neue Titel steht da. Automatisch geprüft in `ablauf-fehlersuche`.

**P-158/7 – iPad dunkel**
1. Das iPad auf dunkel stellen und Seitenleiste und Kacheln ansehen.
2. Erwartet: Kacheln und Leiste heben sich durch eine feine helle Linie ab. Automatisch geprüft in `hig`; ob es gefällt, siehst nur du.

iPhone im Hochformat, hell – P-158/8 bis P-158/13:

**P-158/8 – Schatten und ‚Löschen‘**
1. Die Startliste ansehen. Erwartet: Unter jeder Kachel und unter der Kapsel oben rechts steht eine klare Kante, darüber ist kein grauer Schein, nur eine feine Linie.
2. Ein Reiselogbuch nach links wischen, den Finger auf die rote Kapsel ‚Löschen‘ legen, liegen lassen, dann neben die Kapsel ziehen und loslassen.
3. Erwartet: Die Kapsel wächst, bleibt rot mit weißem Icon, weder sie noch ihr Schatten ist abgeschnitten, und es wird nichts gelöscht. Automatisch geprüft in `hig` (Farbe).

**P-158/9 – Gelöschtes Reiselogbuch**
1. Ein Reiselogbuch, das du nicht brauchst, lange drücken und ‚Reiselogbuch löschen‘ antippen, unten in der Liste ‚Zuletzt gelöscht‘ und dann dieses Reiselogbuch antippen.
2. Erwartet: dieselben Kacheln wie vorher, darüber der Hinweis mit ‚Wiederherstellen‘, oben kein Teilen; nichts lässt sich seitlich wischen außer der Zeile Reisemittel.
3. ‚Wiederherstellen‘ antippen. Automatisch geprüft in `ablauf-zuletzt-geloescht`.

**P-158/10 – Kacheln und Quartierliste**
1. Das Reiselogbuch aus P-158/1 öffnen und bis ans Ende rollen. Erwartet: Es sieht gleich aus wie am iPad.
2. Die ‚Quartierliste‘ ansehen. Erwartet: Sie ist nur so breit wie ihre längste Zeile, die Linien enden links und rechts vor dem Rand. Automatisch geprüft in `ablauf-ein-aufbau` und `ablauf-preis-km`.

**P-158/11 – Suche in allen**
1. In der Startliste auf ‚…‘ (Mehr) und ‚Suchen‘ tippen, ein Wort eingeben, das in mehreren Reiselogbüchern steht, und ein Reiselogbuch mit ‚N Treffer‘ antippen.
2. Erwartet: Das Reiselogbuch zeigt oben ‚1 von N‘ mit derselben Zahl. Automatisch geprüft in `ablauf-suche-zahl`.

**P-158/12 – Einen Tag geführt erfassen**
1. Einen leeren Tag antippen und oben das Icon mit den Ziffern 1 und 2 antippen.
2. Ein Wetter wählen, ‚Weiter‘, in das Feld ‚Verlauf‘ tippen, etwas schreiben und wieder ‚Weiter‘ antippen.
3. Erwartet: Die Tastatur bleibt offen, der Cursor steht im Feld ‚Wie war was?‘, und nichts springt oder flackert.
4. Bis zur Übersicht weitergehen, ‚Fertig‘ und dann das Häkchen antippen.
5. Erwartet: Der Tag zeigt alles, was du eingegeben hast. Die Werte sind automatisch geprüft in `ablauf-gefuehrt`, die Ruhe der Tastatur nur am Gerät.

**P-158/13 – Verwerfen**
1. Einen Tag öffnen, bei ‚Verlauf‘ etwas ergänzen und warten, bis ‚Automatisch gespeichert um …‘ erscheint.
2. x antippen und ‚Änderungen verwerfen‘ wählen, den Tag noch einmal öffnen.
3. Erwartet: Der Tag steht wieder da wie vor Schritt 1. Automatisch geprüft in `ablauf-fehlersuche`.

iPhone im Querformat, hell – P-158/14:

**P-158/14 – ‚Ort‘ bei offener Tastatur, Hinweis neben dem Titel**
1. Einen Tag öffnen, so rollen, dass ‚Ort‘ in der unteren Hälfte steht, und ‚Ort‘ antippen.
2. Erwartet: Das Feld steht ganz sichtbar über der Tastatur, oben ist nichts abgeschnitten, und die Kopfzeile bleibt stehen. Automatisch geprüft in `ablauf-abspielen`, am Gerät mit dem neuen Schatten noch nicht.
3. Bei ‚Gegangene Kilometer‘ etwas eintragen. Erwartet: ‚Automatisch gespeichert um …‘ erscheint oben neben dem Titel, und der Inhalt bleibt dabei stehen. Automatisch geprüft in `ablauf-preis-km`.

iPhone im Hochformat, dunkel – P-158/15:

**P-158/15 – Dunkler Modus**
1. Ein Reiselogbuch, einen Tag und danach das Mehr-Menü öffnen, einmal bei Tageslicht und einmal im dunklen Raum.
2. Erwartet: Kacheln, Fenster und Menü sind klar von der schwarzen Seite abgesetzt, blaue Links gut lesbar, nichts blendet. Automatisch geprüft in `hig`, außer dem Eindruck am Gerät.

Bitte zuerst alle Testfälle des Usertests prüfen – neue Punkte setze ich erst um, wenn der Usertest erledigt und gefundene Fehler beseitigt sind.

## Backlog

Nächste Version: 0 Punkte bereit · Offen im Backlog: APD-136, APD-142, APD-147, APD-149 (Priorität 1). 5.27.0 ist bei 0063 in Arbeit und kommt nur mit deinem Ja.
