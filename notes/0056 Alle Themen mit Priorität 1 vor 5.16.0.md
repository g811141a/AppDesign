# Alle Themen mit Priorität 1 vor 5.16.0? (Sitzung AppDesign 0056)

**Stand 22.12.2026** · Frage des Nutzers: ‚Kannst du ausnahmsweise alle offenen APD Themen mit Priorität 1 vor dem bau erledigen?‘

## Antwort

**Davon rate ich deutlich ab.** Die fünf Themen sind keine Einzelpunkte, sondern Vorhaben über viele Versionen. In einem Zug vor 5.16.0 geht das nur mit einem deutlich höheren Fehlerrisiko in der App.

## Was noch offen ist (aus dem Backlog)

| Thema | Offen | Was fehlt |
|---|---|---|
| APD-149 Framework mit Steuer-Bean | Stufen 2 bis 5: `quicklook`; `navigationbar` und `splitview`; `decimal` mit Datum und Eingabehilfen; Smiley-Leiste und Hinweisleiste | je Stufe Schnittstelle, Testfall-Liste, Wortlaut, Bau-Frage |
| APD-142 Allgemeines aus der App | Schritt 5 `quicklook`, Mehr-Schaltfläche mit Menü, Lage der Seitenleiste beim Drehen, die Teile aus APD-142/J-13 | läuft großteils in den Stufen von APD-149 mit |
| APD-136 AD-Beans | Umbau der übrigen bestehenden Elemente | läuft mit APD-135, APD-142 und APD-149 mit, endet erst mit ihnen |
| APD-135 Konsolidierung 3 | weitere Schritte nach Schritt 4 (5.13.0); als Nächstes nennt das Backlog APD-149 | hängt an APD-149 |
| APD-147 Schneller prüfen | Prüfungen den Beans zuordnen, mehr Läufe gleichzeitig, grüne Ergebnisse über Versionen hinweg | je eine Entscheidung von dir |

## Was dagegen spricht

1. **0 Nr. 8 (höchstens 2 Themen je Version):** 5.16.0 hat mit den Paketen A bis C schon acht. Bisher sind das nur Werkzeuge und Prüfungen. Die fünf Themen bauen dagegen `ui.js` und das Reiselogbuch um. Wird dann etwas rot oder am Gerät falsch, lässt sich die Ursache kaum eingrenzen.
2. **0 Nr. 12 und 13 (ein Thema je Sitzung, Arbeitsgrenze):** Allein Stufe 1 von APD-149 lief über die Sitzungen 0051 bis 0053 und war eine eigene Version (5.15.0). Diese Sitzung ist schon nahe an der Arbeitsgrenze.
3. **0 Nr. 22 (erst prüfen, dann Neues):** Du würdest alle Umbauten auf einmal am Gerät prüfen, statt Stufe für Stufe.
4. **0 Nr. 25 und 29:** Schnittstellen und Wortlaute brauchen deine Entscheidung. Ganz ohne Rückfragen geht es also auch mit einer Ausnahme nicht.
5. 5.16.0 würde so lange liegen bleiben. Die besseren Werkzeuge daraus würden gerade beim Umbau helfen.

## Möglichkeiten

- **a) 5.16.0 zuerst, dann Vorarbeit zu Priorität 1 (Empfohlen):** Ich schließe Paket C ab und frage dich nach der Veröffentlichung. Danach bereite ich die Themen mit Priorität 1 am Stück vor, ohne Zwischenfenster (Vorarbeit, 0 Nr. 25). Du entscheidest gesammelt in einem Fenster, gebaut wird in kleinen Versionen, als Erstes APD-149 Stufe 2. Qualität: am besten, jede Stufe wird einzeln geprüft. Token und Zeit: mehrere volle Prüfläufe (zuletzt je 121:52 min).
- **b) Erst Vorarbeit zu Priorität 1, 5.16.0 wartet:** Ich bereite die Themen zuerst vor, gebaut wird davon noch nichts. Danach entscheidest du über 5.16.0 und die Reihenfolge. Qualität: wie a. Zeit: 5.16.0 kommt später.
- **c) Trotzdem alles vor 5.16.0 umsetzen (Umsetzungspflicht):** Ich setze alle fünf Themen in neuen Sitzungen um, 5.16.0 wartet bis zum Schluss. Schnittstellen, Testfall-Listen und Wortlaute lege ich dir trotzdem vor. Qualität: hohes Risiko. Zeit und Token: Die Dauer kann ich nicht seriös schätzen, sicher ist es viel mehr als eine Sitzung.

In jedem Fall geht erst nach einem eigenen ‚Ja‘ etwas auf `main`. Die weitere Arbeit übernimmt die nächste Sitzung (AppDesign 0057), sobald diese die Arbeitsgrenze erreicht.

## Entscheidung (Nutzer 22.12.2026, Sitzung AppDesign 0056, im Fenster)

Möglichkeit b: ‚Nein, erst Vorarbeit‘. Die Themen mit Priorität 1 werden nur vorbereitet (Vorarbeit, 0 Nr. 25), gebaut wird davon noch nichts. Die Veröffentlichung von 5.16.0 und 3.73.0 wartet, bis die Entscheidungen gesammelt vorliegen. Das Fertigstellen von Paket C auf den Vorbereitungs-Zweigen bleibt davon unberührt.
