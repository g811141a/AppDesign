# Veröffentlichen: AppDesign 5.27.0 – AppDesign 0074

**Stand 25.12.2026**

## P-158

Alles ok, damit ist 3.83.0 abgeschlossen und kein Usertest mehr offen.

## Worum es bei 5.27.0 geht

Freigegeben hast du 5.27.0 laut 0063 schon dort, ‚wenn alles grün ist‘. Weil dieser Chat das Veröffentlichen ausführt, brauche ich dein Ja auch hier. An den Bausteinen ändert sich nichts, das Reiselogbuch bleibt auf 3.83.0 und einen Usertest gibt es nicht.

- **Bean-Katalog:** Zentralkern-Architektur (Entwurf 0.15.2) und Umsetzungsplan (Entwurf 0.4.8) als PDF unter ‚Grundlagen‘. Das Änderungslog zeigt die neueste Version immer oben.
- **Reisetagebuch:** Das echte in `VERLAUF.md` ist durch ein erfundenes ersetzt.
- **Zusammenarbeit 3.32.0:** Nr. 32 bis 34 (ein Ja je Etappe beim Umbau, Zentralkern-Architektur, Bean-Katalog), laut 0063 von dir freigegeben.
- **Bestandsliste und Werkzeuge** für den Umbau, dazu 52 Arbeitsdokumente aus früheren Chats.

## Datenschutz, hier geprüft

- **Privates Import-Repo:** In der öffentlichen Bestandsliste stehen daraus nur Dateinamen, Überschriften, Regelnummern und Prüfsummen, kein Text und keine Reisedaten.
- **52 Dokumente:** Eine Stichwortsuche nach Kontaktdaten und Gerätefotos fand nichts Privates. Das einzige Bild zeigt Testdaten.
- **Für alle lesbar:** Konzept und Plan nennen auch deine Vorhaben Kommerzanwendung und Desktop-Agent (Kapitel 18 und 19). Das Repo ist öffentlich.

## Prüfungen

- **Laut 0063:** alle 14 Läufe des Bean-Katalogs grün, Doku-, Versions- und Schnittstellen-Regeln grün.
- **Prüflauf:** Das Skript schlägt voll vor, weil sich der Bean-Katalog ändert. Er läuft in einer Kopie des Reiselogbuchs, geschätzt gut zweieinhalb Stunden wie letzte Nacht. Danach veröffentlicht er nur bei Grün.

## Wann

- **a) Mit dem endgültigen Stand (Empfehlung):** 0063 rechnet mit weiteren Textänderungen, weil du Konzept und Plan noch besprichst. Neue PDF machen die grünen Ergebnisse ungültig, dann liefe alles noch einmal. Ich starte, sobald 0063 den endgültigen Commit meldet.
- **b) Heutigen Stand (884ab7d) sofort:** Das echte Reisetagebuch ist früher von `main` weg. Spätere Änderungen an Konzept und Plan brauchen eine weitere Version mit eigenem Prüflauf.

## Backlog

Nächste Version 5.27.0: gebaut · Offen im Backlog: APD-136, APD-142, APD-147, APD-149 (Priorität 1). Die Entwicklung des Reiselogbuchs ruht laut 0063.
