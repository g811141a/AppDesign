# P-148/1 – auf dem iPhone läuft eine andere Version

**Stand 23.12.2026** · Sitzung AppDesign 0065

Veröffentlicht ist Reiselogbuch 3.76.0 mit AppDesign 5.19.0. Zeigt dein iPhone ältere Nummern, erklärt das den Fehler wahrscheinlich: Bis 3.75.0 machte das Preisfeld aus 12.50 wirklich 1.250.

**Zuerst:** Schreib mir die zwei Nummern, die jetzt dort stehen. Daran sehe ich, was du bisher getestet hast und ob die App sich nicht richtig aktualisiert.

**Dann aktualisieren:**

1. Das iPhone hat Netz. Die App ganz schließen: vom unteren Rand nach oben wischen, halten und die App nach oben wegschieben.
2. Die App vom Home-Bildschirm neu öffnen und etwa 10 Sekunden warten.
   Erwartet: Erscheint ‚Neue Version wird geladen‘, warten, bis es weg ist.
3. Drei Punkte oben rechts, ganz unten im Menü nachsehen.
   Erwartet: 3.76.0 und 5.19.0. Steht noch die alte Version da, Schritt 1 und 2 einmal wiederholen.
4. 12.50 kopieren und im Feld ‚Preis‘ eines Tages ohne Preis einsetzen, dann neben das Feld tippen.
   Erwartet: 12,50.

Die App nicht vom Home-Bildschirm löschen, sonst können deine Daten weg sein.

**Was das für P-148 heißt:** Lief der ganze Usertest mit der alten Version, gelten auch die Punkte mit ‚ok‘ noch nicht für 3.76.0. Du musst sie aber jetzt nicht wiederholen. Mit 5.19.1 bekommst du ohnehin neue Testfälle, und ich nehme dort auf, was noch fehlt.
Die Fehler am ⓧ und beim Einsetzen, die wir in 3.76.0 gefunden haben, sind trotzdem echt und werden in 5.19.1 behoben.
