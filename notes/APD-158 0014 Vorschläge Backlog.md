# Vorschläge fürs Backlog – AppDesign 0014

## Vorschlag 1: robusteres `sideMenuRow()` im Reiselogbuch

**Heute** (`index.html:1488`, seit 3.59.1, RLB-128):

```js
const sideMenuRow = () => document.querySelector('.menu, .pop') ? side.querySelector('.side-list [data-id].on') : null;
```

Ist ein Menü oder eine Sprechblase offen, nimmt die Funktion die **erste blaue Kachel** der Seitenleiste. `sideRestore()` und der
Neuaufbau beim Drehen (`sideAnchor`) halten diese Kachel im Bild.

**Warum ändern:** In 0012/0013 blieb nach dem Fehler in der Bean `recentlydeleted` eine zweite Kachel blau (z3). `sideMenuRow()` nahm
dann z3 statt der Kachel des offenen Menüs (z13), und z13 lag nach dem Drehen außerhalb des Bildes. Die Ursache ist in AppDesign 5.0.0
behoben, seitdem gibt es nur noch eine blaue Kachel. Die Funktion ist aber weiter darauf angewiesen, dass nie zwei Kacheln blau sind
(Bericht `arbeit/APD-149 0011 Berichte Hilfsagenten.md`, ‚Offen‘).

**Vorschlag:** Die Funktion fragt die Bean `presentation`, welche Kachel das offene Menü bzw. die Sprechblase geöffnet hat
(`AD.presentation.top?.source`; die Bean sucht die Kachel nach einem Neuaufbau selbst neu). Nur wenn diese Kachel in der Seitenleiste
steht, wird sie zurückgegeben. Genaue Umsetzung erst bei der Klärung (0 Nr. 25).

- **Gilt:** App (Reiselogbuch), neue Nummer **RLB-132**.
- **So macht es Apple:** Vermutung, in dieser Sitzung nicht belegt: In Dateien und Notizen bleibt die Zeile eines offenen Kontextmenüs
  beim Drehen sichtbar. Das kann die App schon (R-8.1). Der Vorschlag ändert nur, wie sie die Zeile intern findet, nicht das sichtbare Verhalten.
- **Prüfungen:** voraussichtlich keine neue; `hig` und `ablauf-seitenleiste-drehen` decken das Verhalten ab.
- **Empfehlung:** ins Backlog, **Priorität 3 (niedrig)**. Heute gibt es keinen sichtbaren Fehler. Das ist nur eine Absicherung,
  falls künftig wieder zwei Kacheln blau sind. Passt gut in die nächste Reiselogbuch-Version, die die Seitenleiste ohnehin anfasst.

**Entscheidung (Nutzer 04.12.2026, im Fenster):** ins Backlog als **RLB-132, Priorität 2**.

## Vorschlag 2: Prüfung ‚nach Abbrechen ist keine Kachel blau‘

**Lücke:** Bis AppDesign 4.71.1 blieb eine Kachel in ‚Zuletzt gelöscht‘ dauerhaft blau und gehalten, und zwar in diesem Ablauf: Kontextmenü
offen, drehen (die App baut die Seitenleiste neu auf), ‚Endgültig löschen‘, dann ‚Abbrechen‘ (R-3.3). In 5.0.0 ist das behoben. Eine eigene
Prüfung dafür gibt es aber nicht. Nur `hig` hat den Fehler indirekt gefunden: Die Kachel des offenen Menüs lag nach dem Drehen außerhalb
des Bildes (Bericht `arbeit/APD-149 0011 Berichte Hilfsagenten.md`, ‚Offen‘). `ablauf-zuletzt-geloescht` prüft nach ‚Abbrechen‘ heute
nur ‚nichts gelöscht, Kachel zu‘ (RLB-126/T-7) und dreht nur ohne offenes Menü (RLB-126/T-11).

**Vorschlag:** Die vorhandene Prüfung `ablauf-zuletzt-geloescht` wird erweitert, keine neue Datei (0 Nr. 1):
1. Nach jedem ‚Abbrechen‘, Esc und ⌘. der Abfrage ‚Endgültig löschen‘ (Hilfsfunktion `frage`, Wischen) zusätzlich: keine Kachel der
   Liste ist blau bzw. gehalten.
2. Neuer Schritt bei RLB-126/T-11: Kontextmenü an einer Kachel öffnen, drehen, ‚Endgültig löschen‘. Erwartet: die Sprechblase steht neben
   der Kachel. Dann ‚Abbrechen‘. Erwartet: keine Kachel blau, und nach erneutem Drehen bleibt keine Kachel blau.
3. Rot gegen Reiselogbuch 3.59.3 mit AppDesign 4.71.1 (`tests/alt-3.59.3.json`), grün gegen 3.60.0.

- **Gilt:** App-Prüfung (Reiselogbuch), neue Nummer **RLB-133**. Die Ursache lag in der AD-Bean `recentlydeleted`. Der Ablauf
  braucht aber den Neuaufbau der Seitenleiste beim Drehen, und den gibt es nur in der App.
- **Woran sich ‚blau‘ zeigt:** an der Klasse `on`, die `sourcehighlight` setzt. Ob die geöffnete Kachel in ‚Zuletzt gelöscht‘
  (iPad) dieselbe Klasse trägt, weiß ich nicht. Das kläre ich vor dem Einbau.
- **Aufwand:** 2–3 Testfälle (automatisch) in einer vorhandenen Datei. Schätzung: gut 10 s länger je Browser in diesem Lauf. Der
  volle Prüflauf wird kaum länger, weil die Läufe parallel laufen.
- **So macht es Apple:** Vermutung, in dieser Sitzung nicht belegt: Nach dem Abbrechen einer Löschabfrage ist keine Zeile mehr
  hervorgehoben. Das verlangt auch R-3.3.
- **Empfehlung:** ins Backlog, **Priorität 2 (mittel)**. Der Fehler ist schon einmal durchgerutscht, und heute deckt ihn nur `hig`
  indirekt ab. Am besten zusammen mit RLB-132 in einer Version, weil beide denselben Ablauf berühren.

**Entscheidung (Nutzer 04.12.2026, im Fenster):** ins Backlog als **RLB-133, Priorität 2**.

## Vorschlag 3: Prüfung ‚Feldwechsel mit Tastatur zu einem Feld über dem oberen Rand‘

**Lücke:** In 0013 wurde `v5/ui.js` an zwei Stellen berichtigt (R-4.5, V-3):
- `focusin` rollt ein Feld, das mit Umrandung und Schatten über den oberen Rand reicht, gleich beim Fokus zurecht.
- `feldZeigen` behält bei einem zu hohen Textfeld die Cursorzeile oben.

Gefunden hat das `ablauf-feld-rollen`, aber nur am iPhone quer und nur in Chromium. In WebKit blieb Ort halb verdeckt, die Prüfung
zeigte nur ℹ und war grün. Dieselbe Lücke am iPhone hoch und am iPad quer (Feld ‚Kommentar‘) zeigte nur ein Hilfsskript im Notizordner
von 0013. Das Skript ist verloren, und keine Prüfung deckt diesen Fall ab (Bericht `arbeit/APD-149 0011 Berichte Hilfsagenten.md`, letzter
Abschnitt, Punkt 4 und 7).

**Vorschlag:** Die vorhandene Prüfung `ablauf-feld-rollen` wird um den Fall des Hilfsskripts erweitert (0 Nr. 1):
1. Tastatur offen, den Inhalt so rollen, dass die Oberkante des Ziel-Feldes −10, 5 bzw. 40 px unter dem oberen Rand des Inhalts
   steht. Dann Fokus wie mit dem Pfeil über der Tastatur.
2. Ansichten: iPhone hoch, iPhone quer und iPad quer, in Chromium und WebKit. iPad hoch ist nicht erreichbar, weil der Inhalt dort
   nicht rollt.
3. Erwartet:
   - bei −10 px: in **einem** Schub bis unter Kopf und Schatten;
   - bei 5 px: ein Schub bis unter den Schatten (Entscheidung APD-151, Nutzer 04.12.2026);
   - bei 40 px: kein Rollen;
   - Textfeld zu hoch (iPhone quer): höchstens ein Schub, die Cursorzeile bleibt oben.
4. WebKit muss rot werden statt nur ℹ: Ein halb verdecktes Feld ist ein Fehler.
5. Rot gegen AppDesign 4.71.1 (dort blieb das Feld bei −10 px halb verdeckt), grün gegen 5.0.0.

- **Gilt:** allgemein (Tastaturverhalten von `ui.js` für alle Fenster, R-4.5). Neue Nummer **APD-161**. Die Prüfung liegt im
  Reiselogbuch, weil `ablauf-feld-rollen` dort läuft.
- **Aufwand:** etwa 3 Ansichten × 3 Lagen plus das hohe Textfeld, also rund 10 Testfälle (automatisch) in einer vorhandenen Datei.
  Schätzung: 30–60 s länger je Browser (heute 3:33 Chromium, 4:21 WebKit). Der volle Prüflauf wird kaum länger, weil längere Läufe
  wie `ablauf-blatt` die Dauer bestimmen.
- **Dazu als Testfall (User) im nächsten passenden Usertest:** Pfeil über der Tastatur am iPhone quer, am Gerät noch nie geprüft.
- **So macht es Apple:** Vermutung, in dieser Sitzung nicht belegt: In Erinnerungen und Kontakte rollt das Ziel-Feld beim Wechsel mit
  dem Pfeil in einem Zug ganz ins Bild.
- **Empfehlung:** ins Backlog, **Priorität 2 (mittel)**. Die Berichtigung aus 5.0.0 ist für iPhone hoch und iPad quer heute
  ungeschützt, und WebKit meldet ein halb verdecktes Feld nicht als Fehler.

**Entscheidung (Nutzer 04.12.2026, im Fenster):** ins Backlog als **APD-161, Priorität 2**.
