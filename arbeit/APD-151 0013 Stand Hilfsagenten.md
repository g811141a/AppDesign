# APD-151 0013 – Stand Hilfsagent (ablauf-feld-rollen, zwei Schübe)

## Erledigt
- Fund bestätigt: `ablauf-feld-rollen`, nur ‚iPhone quer‘ (PRUEF_ANSICHT): Chromium rot (2 Schübe −12, −25 px, 0:55), WebKit grün (1:17 – dort rollt nichts, Ort bleibt 31–78 px, nur ℹ).
- Gegen alt (Reiselogbuch 3.59.3 = origin/main, Worktree /home/user/alt/ReiseLogBuch, fassung/4.71.1): Chromium grün (0:54). Dort ist das Fenster 200 px hoch und reicht unter die Tastatur (Inhalt bis 208 px, Tastatur ab 117) – ‚geschoben‘ rollt nicht (Inhalt am Ende), Ort bleibt 66–112 px und wird angetippt.
- Ursache (Messung mit Hilfsskript): neu endet der Inhalt an der Tastatur (43–117 px, 74 px hoch). ‚geschoben‘ bringt Ort auf 31–77 px, teils unter den Fensterkopf. Ort bekommt den Fokus (Pfeil = focus()): Schub 1 −12 px = Chromium rollt beim focus() selbst bis an den oberen Rand; focusin (V-3) rechnet noetig = −25 (Ort höher als der Platz → oben an Kopf + fokusRand), rollt aber bei n ≤ 0 nie; 30 ms später meldet das Safari-Modell eine Verschiebung (vv scroll, offsetTop 0 → 7), viewportResized → feldZeigen rollt −25 = Schub 2.

- Behebung in v5/ui.js (focusin-Hörer von V-3, Zeile ~3848): n ≤ 0, Tastatur offen und Feld reicht mit fokusRand über den oberen Rand des Bereichs → gleich feldZeigen(f), im selben Schub wie das Rollen des Browsers. Hilfsskript: jetzt ein scroll-Ereignis (−37 px), die spätere Meldung (vv scroll 0 → 7) rollt nichts mehr. fassung nachgezogen.

## Gerade dran
- Sammellauf Chromium/WebKit: ablauf-feld-rollen, ablauf-fenster, ablauf-blatt, ablauf-tastatur-still, ablauf-feld-tastatur, ablauf-iphone.

## Nächste Schritte
- fassung, Commit, Push; Sammellauf Chromium/WebKit; Gegenprobe fenster:M-18; CHANGELOG; Bericht.

## Prüfungen
- ablauf-feld-rollen iPhone quer, neu: Chromium rot 0:55, WebKit grün 1:17
- ablauf-feld-rollen iPhone quer, alt (3.59.3/4.71.1): Chromium grün 0:54
