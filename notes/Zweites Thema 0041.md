# Zweites Thema für AppDesign 5.12.0 – AppDesign 0041

**Stand 12.12.2026**
- Bereit in ‚0. Nächste Version‘ ist APD-135/B-3.3 Schritt 3 mit den AD-Beans `highlight`, `longpress` und `liveregion`. Der Wortlaut ist freigegeben.
- Du möchtest vor dem Bau noch ein Thema dazunehmen. Nach 0 Nr. 8 sind höchstens 2 Themen in einer Version erlaubt.

| | Thema | Passt dazu, weil … | Qualität · Token · Zeit |
|---|---|---|---|
| **a (Empfohlen)** | **Wackler APD-167, APD-168, APD-169** (`ablauf-blatt` und `ablauf-fenster` wackeln in WebKit unter Last, `ablauf-drehen-iphone` in Chromium; Priorität 2) | Diese Version ändert ohnehin Prüfungen und läuft voll. Ein stabiler Prüflauf schützt gerade diesen Bau. Ich kläre je Wackler die Ursache (0 Nr. 1, Fehlverhalten der Prüfungen) und schlage eine Behebung vor | Qualität hoch · Token mittel (Ursache je Prüfung lesen) · Zeit: kein zusätzlicher Prüflauf |
| b | **APD-142 Schritt 5 `quicklook` mit `openReport`** (zuerst Möglichkeiten mit Testfall-Liste, darin PDF quer oder hoch) | Es ist die nächste Stufe von APD-142 und ebenfalls eine Bean | Qualität hoch · Token hoch: braucht Möglichkeiten, eine Entscheidung zu quer oder hoch, vermutlich ein Muster und Wortlaut. Bei Kontext 280.000 droht eine Übergabe (ab 500.000) vor dem Bau · Zeit: deutlich später gebaut |
| c | **APD-171 `lagebild.mjs` holt `main` selbst** (Priorität 3) | Ein kleiner Werkzeug-Punkt, betrifft die App nicht | Qualität gering höher · Token gering · Zeit gering |

Meine Empfehlung ist a. Schritt 5 (b) lohnt sich als eigenes Thema in einer neuen Sitzung.
