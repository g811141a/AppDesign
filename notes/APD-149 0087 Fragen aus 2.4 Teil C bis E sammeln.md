# Fragen an den Nutzer aus Schritt 2.4, Teil C bis E (Sammlung)

**Stand 01.01.2027** · Sitzung AppDesign 0087 · wird nach Teil E gesammelt vorgelegt, mit Bildern. Nichts davon ist entschieden.

| Nr. | Frage | Empfehlung | Quelle |
|---|---|---|---|
| 1 | Anzeige bei Vorgängen über 10 Sekunden: A Karte unten, der Kreis füllt sich, B mit Balken, C Fenster in der Mitte | A, mit ‚12 von 40 Einträgen‘ und ‚Abbrechen‘ | Muster Längere Vorgänge, C1 |
| 2 | Uhr geht um weniger als die Frist vor: Schutz vor zu frühem Löschen schon ab 7 Tagen Abstand | ja, es wird nur später aufgeräumt | C1, Offen 1 |
| 3 | Notansicht: vier neue Sätze und die englischen Texte (**stehen schon im Code**) | so übernehmen | Muster Notansicht, C2 |
| 4 | Start hängt ohne Fehler: Notansicht nach 15 Sekunden zeigen | ja, sie geht wieder weg, wenn die App doch noch fertig wird | C2, Offen 1 |
| 5 | Unvollständiges Backup der Notansicht: vor ‚Ersetzen‘ darauf hinweisen | ja, Wortlaut fehlt noch | C2, Offen 2 |
| 6 | ‚Über diese App‘, technische Auskunft, Hinweis nach drei gleichen Fehlern: Aufbau und Wortlaute | so übernehmen, mit den Fenstern von AppDesign | Muster Über diese App, C2 |
| 7 | Fotos sind in keinem Backup | vor der ersten App mit Fotos entscheiden, jetzt nichts | C2, Offen 3 |
| 8 | Hinweise der Navigation: Eintrag nicht da, Eintrag gelöscht, App in einem anderen Fenster schon neuer | so übernehmen. Der dritte überschneidet sich mit ‚Noch nicht gespeichert‘ (freigegeben, Nr. 1 aus A und B): nur einer von beiden zugleich | Muster Hinweise der Navigation, D |
| 9 | Ein langer Titel im Hinweisfenster ist am iPhone abgeschnitten, z. B. ‚Noch nicht gespei…‘ | in zwei Zeilen umbrechen. Das sieht man auch in den heutigen Apps, sobald sie auf 6.0.0 sind | Bild Antworten A und B, Offen 5 |
| 10 | Ist auch `localStorage` voll, rät die Bean `storage` nach ‚Backup erstellen‘ noch einmal zum Backup | in Apps mit Beschreibung weglassen | Stand Antworten A und B, Offen 3 |

Wortlaute für die Zentralkern-Architektur stehen in den Stand-Dateien C1, C2 und D unter ‚Vorschläge für die Zentralkern-Architektur‘.
