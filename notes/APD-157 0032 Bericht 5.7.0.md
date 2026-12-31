# Bericht AppDesign 5.7.0 · Reiselogbuch 3.65.0

Sitzung AppDesign 0032 · 10.12.2026

## Ergebnis

- Prüflauf Stufe voll: **alle 202 Läufe grün** (Chromium und WebKit, 3 gleichzeitig, 124:21 min). Kein Lauf war rot, es gab keine Wiederholung.
- AppDesign 5.7.0 ist auf main (Commit b9563e2), der Pages-Lauf meldet ‚success‘.
- Reiselogbuch 3.65.0 ist auf main (Commit 0ec6d4d), der Pages-Lauf meldet ‚success‘. Das Reiselogbuch lädt jetzt Fassung 5.7.0.
- Die lokalen Vorbereitungs-Zweige sind gelöscht.

## Änderungen

**APD-157: Wackler in den Prüfungen** (Möglichkeit a: zentral und gezielt)
- **Ursache (belegt):** Unter Volllast meldet WebKit die Animation, mit der das Menü aufgeht, schon als beendet. Auf dem Bildschirm steht aber noch ein Zwischenbild.
- **`ruhe()`:** Eine beendete Animation, die noch gelistet ist, gilt als laufend.
- **`measure()`:** Misst alle Grundregeln im selben Bild und versucht es höchstens dreimal.
- **Nach dem Drehen:** Die Prüfung wartet, bis die neue Größe da ist.
- **Feste Pausen:** In `ablauf-markierung-menues` sind alle 16 Pausen durch Warten auf einen Zustand ersetzt, in `ablauf-drehen-iphone` 8 von 9.
- **`los`:** Läuft standardmäßig mit höchstens Kerne − 1 Läufen gleichzeitig. Nach zwei roten Prüfläufen derselben Version startet `los` erst wieder, wenn eine Datei `arbeit/… Ursache Prüflauf.md` mit dieser Version eingecheckt ist.

**APD-147: Regeln W-1 bis W-5** (Zusammenarbeit 3.23.0)
- **0 Nr. 1:** neu ‚Messen nach einer Bewegung‘ und ‚Fehlverhalten der Prüfungen‘.
- **0 Nr. 2:** höchstens Kerne − 1 Läufe gleichzeitig, kein blinder Neustart.
- **0 Nr. 31:** neu ‚Prioritäten‘ (Qualität vor Token vor Zeit), dazu ein Eintrag im Kasten ‚Immer‘.

## Apple-Review

- Nur die Prüfungen und die Werkzeuge haben sich geändert. An der Oberfläche der App ändert sich nichts. Das **entspricht HIG**, es gibt keine Abweichung.
- Das HIG-Prüfskript und das Regel-Prüfskript sind grün: alle `hig`-Läufe, `kontextmenue-regeln`, `version-regeln` und `doku-regeln`.

## Fehlverhalten der Prüfungen (APD-147/W-5)

Im vollen Prüflauf hat nichts gewackelt. Zwei Beobachtungen des Hilfsagenten sind aber noch offen:

1. **`ablauf-blatt (iPhone)`, APD-151/M-9 in WebKit:**
   - Mit 4 Läufen gleichzeitig war die Prüfung 1 von 5 Mal rot. Sie meldet ‚mehr als 60 px Sprung je Bild‘, wenn die Tastatur zugeht.
   - Im alten Stand war sie 0 von 4 Mal rot. Ob die Änderung das verursacht hat, ist nicht belegt.
   - **Vermutung (nicht geprüft):** Unter Last fallen Bilder aus. Dann ist der Weg zwischen zwei gemessenen Bildern größer, obwohl die Bewegung gleichmäßig ist.
   - **Vorschlag:** Den Sprung auf die Zeit zwischen den Bildern beziehen, statt eine feste Grenze je Bild zu prüfen.
2. **`ablauf-drehen-iphone`, APD-129/M-12 in Chromium:**
   - Gemeldet wird ‚Bild 1 Kopf 12 statt 10‘.
   - Die Prüfung wackelt auch allein und schon im alten Stand (1 von 10). Die Ursache ist unklar.
   - **Vorschlag:** einen Punkt im Backlog anlegen, um die Ursache zu klären.

## Usertest P-135

Link der App: https://g811141a.github.io/ReiseLogBuch/ – bitte in der **App vom Home-Bildschirm** prüfen. Zuerst die App ganz schließen und neu öffnen. Am Gerät ändert sich sonst nichts.

**P-135/0 – Version prüfen**
1. Auf iPhone und iPad die App ganz schließen (vom unteren Rand nach oben wischen und wegschieben) und mit Netz neu öffnen. Steht danach noch die alte Version da, die App noch einmal ganz schließen und neu öffnen.
2. In der Startliste (iPhone) bzw. Seitenleiste (iPad) ‚Reiselogbücher‘ oben auf ‚…‘ (Mehr) tippen.
3. Erwartet auf beiden Geräten: unten grau ‚Reiselogbuch · Version 3.65.0 · erstellt am … · AppDesign 5.7.0‘ und kein Fenster ‚Neue Version wird geladen‘. Automatisch geprüft in `version-regeln` und `ablauf-markierung-menues`.

Bitte die App neu starten wie in Schritt 1.

**Bitte zuerst alle Testfälle des Usertests prüfen – neue Punkte setze ich erst um, wenn der Usertest erledigt und gefundene Fehler beseitigt sind.**

## Danach

Die Übergabe ist fällig. Nach deiner Rückmeldung schreibe ich `UEBERGABE.md` und starte AppDesign 0033. Nächstes Thema ist A aus APD-147, dann B.
