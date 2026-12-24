# P-149 ok, Frage zum Wackler `ablauf-wischen` – AppDesign 0074

**Stand 24.12.2026**

## Stand

- **P-149:** alles ok, in der Übergabe eingetragen und an 0063 gemeldet. Im Backlog kommt er mit der nächsten Version nach ‚Erledigt‘.
- **5.21.0 / 3.78.0:** Die geänderte Prüfung `ablauf-abspielen` (APD-169/T-7) habe ich gelesen, nicht laufen lassen. Sie ist nachvollziehbar: Mit dem alten Schatten gelten deine Messwerte vom iPhone unverändert. Mit dem neuen muss das Feld ganz über der Tastatur stehen und darf sich höchstens so weit verschieben wie gemessen.
- **Lücke im Usertest P-150:** Der neue Abstand des Felds zur Tastatur ist am iPhone quer nicht gemessen, und kein Testfall prüft ihn. Ich habe 0063 dafür einen Testfall P-150/7 vorgeschlagen.
- **Veröffentlichen:** 5.21.0 bis 5.26.0 bleiben ohne Freigabe. Die Frage ‚einzeln oder gemeinsam‘ stellt dir 0063.

## Wackler `ablauf-wischen` (iPad, WebKit)

- **Was war:** Im Prüflauf für 5.20.0 im Chat 0067 einmal rot unter Last, allein grün. ‚Reiselogbuch löschen‘ war beim Durchwischen nach 178 ms statt etwa 250 ms voll groß.
- **Danach:** Im Lauf für die Veröffentlichung (0068) trat es nicht auf.
- **Ursache:** nicht geklärt. Vermutung: Die Zeitmessung der Prüfung verschiebt sich unter Last, die App selbst ist nicht betroffen.
- **Regel:** Jeder Wackler kommt nach Rückfrage ins Backlog (Zusammenarbeit 0 Nr. 2 und 24).
- **Vorschlag:** als eigener Punkt mit Priorität 3. Er kam einmal vor, und am Gerät ist P-149 ok. Tritt er wieder auf, ergänze ich ihn dort.
- **So macht es Apple:** entfällt, es geht nur um eine Prüfung.

## Backlog

Nächste Version 5.21.0: 0 Punkte bereit · Offen im Backlog: APD-136, APD-142, APD-147, APD-149 (Priorität 1)
