# APD-151 0013 – Stand Hilfsagent (ablauf-feld-rollen, zwei Schübe)

## Erledigt
- Fund bestätigt: `ablauf-feld-rollen`, nur ‚iPhone quer‘ (PRUEF_ANSICHT): Chromium rot (2 Schübe −12, −25 px, 0:55), WebKit grün (1:17 – dort rollt nichts, Ort bleibt 31–78 px, nur ℹ).
- Gegen alt (Reiselogbuch 3.59.3 = origin/main, Worktree /home/user/alt/ReiseLogBuch, fassung/4.71.1): Chromium grün (0:54). Dort ist das Fenster 200 px hoch und reicht unter die Tastatur (Inhalt bis 208 px, Tastatur ab 117) – ‚geschoben‘ rollt nicht (Inhalt am Ende), Ort bleibt 66–112 px und wird angetippt.
- Ursache (Messung mit Hilfsskript): neu endet der Inhalt an der Tastatur (43–117 px, 74 px hoch). ‚geschoben‘ bringt Ort auf 31–77 px, teils unter den Fensterkopf. Ort bekommt den Fokus (Pfeil = focus()): Schub 1 −12 px = Chromium rollt beim focus() selbst bis an den oberen Rand; focusin (V-3) rechnet noetig = −25 (Ort höher als der Platz → oben an Kopf + fokusRand), rollt aber bei n ≤ 0 nie; 30 ms später meldet das Safari-Modell eine Verschiebung (vv scroll, offsetTop 0 → 7), viewportResized → feldZeigen rollt −25 = Schub 2.

- Behebung in v5/ui.js (focusin-Hörer von V-3, Zeile ~3848): n ≤ 0, Tastatur offen und Feld reicht mit fokusRand über den oberen Rand des Bereichs → gleich feldZeigen(f), im selben Schub wie das Rollen des Browsers. Hilfsskript: jetzt ein scroll-Ereignis (−37 px), die spätere Meldung (vv scroll 0 → 7) rollt nichts mehr. fassung nachgezogen.

- Sammellauf 1 (nur focusin-Änderung) `--alle --nur ablauf-feld-rollen,ablauf-fenster,ablauf-blatt,ablauf-tastatur-still,ablauf-feld-tastatur,ablauf-iphone`: alle 22 Läufe grün in 21:27.
- Gegenprobe APD-151/M-18 (`PRUEF_GEGENPROBE=fenster:M-18 PRUEF_BLATT=iPhone node tests/ablauf-blatt.mjs`): rot wie verlangt, Chromium 80 Fehler (7:31), WebKit 80 Fehler (7:14) – M-1 8×, M-10 5×, M-4 13×, M-9 10×, M-11 44×.
- Suche anderswo (Hilfsskript, Quartier/Ort → Feld über dem oberen Rand, Fokus wie Pfeil, vorher/neu, alle vier Ansichten): iPhone hoch und iPad quer gleiche Lücke für Kommentar (vorher blieb das Feld halb verdeckt bzw. rollte erst bei der nächsten Meldung); iPad hoch nicht erreichbar (Inhalt rollt nicht). Dabei gefunden: am iPhone quer Kommentar (Textfeld, zu hoch für 74 px) zwei Schübe [28, 4] schon vorher, mit der focusin-Änderung auch [−7, 4] – feldZeigen (Zweig mehrzeilig) rollte erst nach oben, beim nächsten Aufruf wieder nach unten. Behoben: feldZeigen nimmt wie noetig das Kleinere (oben gewinnt). Danach überall höchstens ein Schub.

- Sammellauf 2 (beide Änderungen): 22/22 grün in 21:58, ablauf-blatt (iPhone) WebKit wackelte unter Last (M-9), allein und dreimal gleichzeitig grün.
- Gegenprobe M-18 mit Endstand: rot (80 Fehler je Browser).
- CHANGELOG 5.0.0 APD-151: Punkt ‚Berichtigung‘ ergänzt. Bericht an ‚APD-149 0011 Berichte Hilfsagenten.md‘ angehängt. Worktree /home/user/alt entfernt.

## Gerade dran
- nichts – Auftrag fertig.

## Nächste Schritte
- Hauptsitzung: Offenes aus dem Bericht (Schatten-Fall bestätigen, ggf. Prüfung).

## Prüfungen
- ablauf-feld-rollen iPhone quer, neu vorher: Chromium rot 0:55, WebKit grün 1:17
- ablauf-feld-rollen iPhone quer, alt (3.59.3/4.71.1): Chromium grün 0:54
- Sammellauf 1: 22/22 grün, 21:27; Sammellauf 2: 22/22 grün, 21:58 (1 Wackler)
- Gegenprobe M-18: rot (Chromium 7:30, WebKit 7:14)
