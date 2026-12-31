# P-154/5 – drei kurze Proben in der echten App

Seite A der Testfassung war der unveränderte Code von 5.19.1 und ging. Der Fehler braucht also etwas, das nur deine echte App hat. Drei Proben grenzen das ein. Bei jeder reicht ‚groß‘ oder ‚geht‘.

1. **Neustart:** Reiselogbuch im App-Umschalter nach oben wegwischen und neu öffnen. Gleich zu ‚Gesamtausgaben‘, ins Feld tippen, dann viermal auf das Zeichen rechts. Bitte ohne Messung.
2. **Anderes Feld:** ‚…‘ oben rechts, ‚Reiselogbuch einstellen‘, in den Titel tippen, dann viermal auf das Zeichen rechts. Nach viermal steht der Titel wieder da.
3. **In Safari:** https://g811141a.github.io/ReiseLogBuch/ in Safari öffnen (nicht vom Home-Bildschirm). Dort ein neues Reiselogbuch ‚Probe‘ anlegen, bei Gesamtausgaben 100 eingeben, viermal auf das Zeichen rechts. Deine Reisen in der App vom Home-Bildschirm bleiben unberührt.

## Was daraus folgt

- 1 geht: Die App war in einem hängenden Zustand. Dann suche ich, was sie dorthin bringt.
- 1 groß, 2 geht: Es hängt am Feld Gesamtausgaben in deiner Reise.
- 1 und 2 groß, 3 geht: Es liegt an deinen Daten oder Einstellungen oder am Home-Bildschirm-Symbol.
- Alle drei groß: Es liegt an der veröffentlichten Seite selbst, also am Offline-Betrieb oder am App-Manifest. Das kann ich gezielt nachbauen.

## Symbol ‚Test ⓧ‘

Bitte noch nicht löschen, erst ein Backup im Reiselogbuch erstellen. Die Testfassung lag unter derselben Internetadresse wie die App, und ich kann von hier nicht prüfen, ob iPadOS beim Löschen des Symbols nur dessen eigene Daten entfernt.
