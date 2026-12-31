# Bericht – Reiselogbuch 3.69.0 mit AppDesign 5.12.0 (AppDesign 0042)

**Stand 17.12.2026**

## Bericht

Reiselogbuch 3.69.0 und AppDesign 5.12.0 sind veröffentlicht. Laut `veroeffentlichen.mjs` sind alle 202 Läufe grün (davon 177 aus früheren Läufen dieser Version übernommen), und beide Pages-Läufe meldeten ‚success‘. Am Gerät soll alles bleiben wie in 3.68.0, nur rückt das Fenster beim Drehen nicht mehr mit. Bis zur Veröffentlichung brauchte es vier Starts von `los`. Gründe waren zwei Lücken in Prüfungen, ein Fehler in der Doku und ein Neustart des Containers. Die App war in keinem Fall die Ursache. Bitte die App vom Home-Bildschirm ganz schließen und neu öffnen.

## Alle Änderungen

- **APD-135/B-3.3 Schritt 3 (AppDesign):** AD-Beans `highlight`, `longpress` (ersetzt `onLongPress`) und `liveregion` (ersetzt `announce`). Das Reiselogbuch nutzt `AD.createLongpress` für die 2 Kacheln und die Smiley-Leiste.
- **APD-168:** Das Fenster gleitet beim Drehen nicht mehr mit (`ui.js`). Die Drehprüfung hat zusätzlich 100 ms Zwischenphase.
- **APD-167:** `checkSheet` erkennt gestockte Bilder.
- **APD-169:** Das Safari-Modell iPhone quer hat jetzt Tastatur 292 px und `aufVerzug` 100 ms, beides wie gemessen. `ablauf-abspielen` spielt die Messung nach (APD-169/T-7).
- **Korrekturen an Prüfungen in dieser Sitzung (0042):**
  - `ablauf-feld-rollen` APD-115/M-5 kennt jetzt die Rangfolge von `ui.js` bei knappem Platz. Am iPhone quer passen Schatten, Cursorzeile und halbe Zeile nicht zusammen über die Tastatur. Gegenprobe `PRUEF_M5`.
  - `ablauf-abspielen` APD-169/T-7 erlaubt ±60 ms statt ±30 ms beim Verzug von Fokus bis Tastatur (Möglichkeit b). Die Gegenproben mit `aufVerzug` 0 und 250 waren rot.
  - `UEBERGABE.md` Zeile 31: Die Unternummer ist aus den Dateinamen entfernt, sie hatte den Vorlauf abgebrochen.
- **Backlog:**
  - Neu RLB-135 (Priorität 2): Die Gegenproben `PRUEF_V=alt` greifen nicht mehr.
  - APD-172 (Zusammenarbeit 3.27.0, 0 Nr. 30) steht jetzt bereit unter ‚Nächste Version‘.

## Warum nichts zum Nutzer durchrutschte

Die Funde lagen alle in den Prüfungen selbst. M-5 war mit dem alten Modell nur zufällig grün, APD-169/T-7 maß die Verspätung des Hauptthreads mit. Beide sind vor der Veröffentlichung behoben.

## Apple-Review

- Die Änderungen an der Bedienung (Berühren, langes Drücken, Ansage) bleiben wie in 3.68.0. Sie entsprechen der HIG (Kontextmenü nach langem Drücken, Anheben beim Drücken wie in den Apple-Apps).
- Das Fenster beim Drehen entspricht der HIG: Die Lage bleibt ruhig, nichts springt.
- Das HIG- und Regel-Prüfskript `hig` ist in allen Teilen grün (Chromium und WebKit; 8 Teile in WebKit aus dem 3. Start übernommen, `hig (Text 23)` im 4. Start neu und grün).

## Wackler (0 Nr. 2)

- `hig (Text 23)` · WebKit: Im 3. Start war die Prüfung unter Last rot. Allein und im 4. Start war sie grün. Die Ausgabe des roten Versuchs ist nicht erhalten.
- Bisher steht der Wackler in keinem offenen Backlog-Punkt. Die Frage dazu steht im Fenster.

## Offene Usertests

### P-139 (Reiselogbuch 3.69.0 mit AppDesign 5.12.0)

Testfälle P-139 (Schritt für Schritt, Zusammenarbeit allgemein 3.26.0). Link der App: https://g811141a.github.io/ReiseLogBuch/ – bitte in der **App vom Home-Bildschirm**,
zuerst die App ganz schließen und neu öffnen. Am Gerät soll alles so bleiben wie in 3.68.0 – nur das Fenster rückt beim Drehen nicht mehr.

**P-139/0 – Version prüfen**
1. Auf iPhone und iPad die App ganz schließen (vom unteren Rand nach oben wischen und wegschieben) und mit Netz neu öffnen; steht danach noch die alte Version da,
   die App noch einmal ganz schließen und neu öffnen.
2. In der Startliste (iPhone) bzw. Seitenleiste (iPad) ‚Reiselogbücher‘ oben auf ‚…‘ (Mehr) tippen.
3. Erwartet auf beiden Geräten: unten grau ‚Reiselogbuch · Version 3.69.0 · erstellt am … · AppDesign 5.12.0‘ und kein Fenster ‚Neue Version wird geladen‘. Automatisch geprüft in
   `version-regeln`.

**P-139/1 – Berühren und langes Drücken einer Kachel (iPad)**
1. iPad quer, hell; Seitenleiste ‚Reiselogbücher‘ mit mindestens einem Reiselogbuch.
2. Eine Kachel kurz berühren und loslassen. Erwartet: Die Kachel wird beim Berühren grau, das Reiselogbuch öffnet sich.
3. Eine Kachel gedrückt halten. Erwartet: Sie hebt sich an, nach etwa 0,6 s öffnet sich ihr Kontextmenü.
4. Auf ‚…‘ (Mehr) oben drücken, den Finger zur Seite wegziehen und loslassen. Erwartet: Es öffnet sich nichts. Automatisch geprüft in `bean-katalog` (APD-135/T-2 bis APD-169/T-7) und
   `ablauf-beruehren`.

**P-139/2 – Smiley entfernen (iPhone)**
1. iPhone hochkant, hell; einen Tag öffnen, im Fenster des Tages die Smiley-Leiste.
2. Einen Smiley gedrückt halten. Erwartet: Er hebt sich auf einem hellen Kreis über die Leiste, nach etwa 1 s fragt die App, ob er entfernt werden soll.
3. Die Frage abbrechen, dann einen Smiley gedrückt halten und den Finger seitlich wegziehen. Erwartet: Er senkt sich wieder, keine Frage. Automatisch geprüft in `ablauf-smiley-leiste`.

**P-139/3 – Drehen mit offenem Fenster (iPhone, App vom Home-Bildschirm)**
1. iPhone hochkant; einen Tag öffnen (Fenster des Tages offen, keine Tastatur).
2. iPhone quer drehen, dann wieder hochkant.
3. Erwartet: Der Kopf des Fensters steht nach dem Zurückdrehen oben und rückt dabei nicht sichtbar nach unten und zurück. Automatisch geprüft in `ablauf-drehen-iphone`
   (APD-129/M-12, APD-168/T-2).

**P-139/4 – Feld bei offener Tastatur (iPhone quer)**
1. iPhone quer; einen Tag öffnen.
2. Ins Feld ‚Ort‘ tippen. Erwartet: Die Tastatur erscheint, das Feld ‚Ort‘ steht ganz sichtbar über der Tastatur, sein oberer Rand ist nicht abgeschnitten.
3. Die Tastatur schließen und dasselbe mit ‚Programm‘. Erwartet: ebenso. Automatisch geprüft in `ablauf-fenster` (APD-151/M-8) und `ablauf-abspielen` (APD-169/T-7).


---

Bitte zuerst alle Testfälle des Usertests prüfen – neue Punkte setze ich erst um, wenn der Usertest erledigt und gefundene Fehler beseitigt sind.

**Nächste Version AppDesign:** 1 Punkt bereit (APD-172 Zusammenarbeit 3.27.0). **Offen im Backlog:** AppDesign APD-135, APD-136, APD-142, APD-147, APD-149 (Priorität 1) · Reiselogbuch RLB-134, RLB-135 (Priorität 2).
