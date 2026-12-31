# Etappe 1: Stand der Hilfsagenten (Hauptsitzung führt diese Liste)

**Stand 31.12.2026** · geführt von Sitzung AppDesign 0080

| Auftrag | Stand |
|---|---|
| 1.1 Ordner `v6/` | fertig, nachgeprüft |
| 1.2a Gerüst der Steckbriefe | fertig, nachgeprüft |
| 1.2 und 1.5 Gruppe 1 bis 6, alle 39 Beans | fertig, nachgeprüft |
| 1.2 und 1.5 Grundlage: `sources.json` und Abweichungen; die rund 1.000 Sätze bleiben bis 4.5 im Designmodell | fertig, nachgeprüft (`… 0079 Stand 1.2 Grundlage.md`) |
| 1.3a Schichten, Oxlint, Gitleaks | fertig, nachgeprüft |
| 1.3b Teil 1: Gerüst mit `decimal`, `segmentedcontrol`, `alert` | fertig, nachgeprüft mit eigenen eingebauten Fehlern (`… 0079 Stand 1.3b.md`) |
| 1.3b Teil 2: übrige Beans in den Gruppen A bis F (`… 0079 Auftrag Bean-Prüfungen.md`) | alle sechs fertig; ein Lauf über alle Beans zusammen steht aus |
| 1.3c Stryker | fertig, nachgeprüft (`… 0079 Stand 1.3c Stryker.md`) |
| 1.3c axe-core je Bean | fertig, nachgeprüft (`… 0079 Stand 1.3c axe.md`) |
| 1.4 Safari-Modell | fertig |
| 1.2b Seiten ‚Regeln‘, ‚Dokumente‘, ‚Quellen‘ im Bean-Katalog | fertig, nachgeprüft (`… 0079 Stand 1.2b.md`), Bilder in `notes/APD-149 0079 Katalogseiten/` |
| 1.6 Namen | umbenannt und geprüft (`… 0080 Stand 1.6.md`). Offen: `CLAUDE.md` und `.claude/settings.json`, sie warten auf das Ja des Nutzers in der Sitzung. Danach `node tools/rename-paths.mjs --write` |
| Abschluss | PDF gebaut. Voller Lauf aller Beans: 149 von 152 Teilen sofort grün, `field` behoben, `presentation` und `textview` wackeln. Selbsttest des Veröffentlichens 125 Fälle grün. Dokumentprüfung bis auf `CLAUDE.md` grün. Bericht: `… 0080 Bericht Etappe 1.md` |

## Kleine Punkte für die Hauptsitzung

- Zentralkern-Architektur 1.1.0 und Umsetzungsplan 1.2.0 sind geschrieben, ihre PDF im Katalog sind veraltet: nach 1.6 einmal neu bauen.
- Für Etappe 2: `generated.mjs` (fast-check) in Schritt 2.3 einbinden, `create()` mit unbekannter Bean braucht in 2.4 eine eigene Meldung, `tools/mutation.json` beim Umzug eines Teils nach `v6/` nachziehen.
- `veroeffentlichen-selbsttest.mjs` (18 min) nach 1.6 noch einmal ganz laufen lassen.
- Der Teil ‚iPhone‘ des Katalogs dauert 540 s, die Grenze in `alle.mjs` des Reiselogbuchs ist 600 s: mit der nächsten Fassung dort den eigenen Teil ‚pages‘ eintragen.
- `v6/` auf `main` erst nach einer Version mit der Korrektur in `tests/version.mjs`, die das Reiselogbuch lädt.
- Neue Version eines Dokuments: danach `node tools/catalog-pages.mjs`, sonst ist die Dokumentprüfung rot.
- Gegenprobe zu D: Deckt `keyboardlayoutguide` die Fälle APD-151/M-8 und M-9 (Fenster über der Tastatur) ab? `sheet` verweist dorthin, namentlich genannt ist dort nur M-19.
- **Wackler `textview`, ‚Fenster zu‘, Chromium, iPad quer dunkel:** am 31.12.2026 einmal im vollen Lauf rot, danach dreimal allein grün. Auf der neuen Seite war der Schnellroll-Griff zu sehen, auf der alten nicht: Beim Schließen des Fensters kam nur auf einer Seite ein Roll-Ereignis an. Vorschlag: vor dem Vergleich warten, bis der Griff wieder weg ist, und den Rollstand beider Seiten angleichen. Ursache noch nicht nachgestellt.
- **Wackler `presentation`, ‚Zwei Hinweise‘, WebKit, iPad quer hell:** am 26. und am 31.12.2026 je einmal nur im Bild rot, beide Male dieselben 352 Bildpunkte (373 bis 416,5 und 369 bis 370,5 px). Es ist ein Rest des blauen Fokusrahmens an der Zeile ‚Zwei Hinweise‘, der am 31.12.2026 auf der alten Seite (5.26.0) stehen blieb. Aufbau, Fokus und Lage sind gleich, vermutlich zeichnet WebKit die Stelle nicht neu. Vorschlag: Weicht nur das Bild ab, beide Seiten einmal ganz neu zeichnen lassen und noch einmal vergleichen. Ein echter Unterschied bleibt rot, die Gegenproben zum Bild belegen es.
- Safari 27.3 kann `closedby` für Fenster: beim Umbau von `sheet` und `presentation` ansehen (Etappe 2).

## Entschieden am 26.12.2026 (Nutzer, im Fenster)

- **Eigene Prüfung der Schichten,** nicht Oxlint (Nucleus/E-54).
- **Wortlaut der Regeln** 1 bis 5 eingesetzt, Zusammenarbeitsmodell 3.36.0. 0 Nr. 2 und 10 ändern sich im Übrigen erst mit Schritt 3.3.
- **Alte Fehler** beim Umbau ihrer Bean beheben, Sichtbares vorher als Muster. Sie stehen in den Stand-Dateien zu 1.3b und 1.3c.
- **Zwei Wackler** im Backlog: APD-205 und APD-206, Priorität 2.

## Entschieden am 31.12.2026 (Nutzer, Sitzung AppDesign 0080, im Fenster)

- **Zwei Fehler beim Speichern** (`storage`, `backup`): beim Umbau in Etappe 2 beheben, keine eigene Korrekturversion.
- **Menü und Sprechblase nach dem Drehen am iPhone:** im Backlog als APD-207, Priorität 2.

## Noch offene Fragen (Wortlaut später gesammelt vorlegen)

- Bereich, Zusammenfassung und `scope` für `menu`, `sheet`, `keyboardlayoutguide`, `measure`: Vorschläge in `… 0079 Stand 1.2 Grundlage.md`
- Abweichung von der HIG aufnehmen: eigene Einstellung für Hell und Dunkel (R-1.2)
- WebKit-Fehler 301994 (Streifen oben in der Home-Bildschirm-App) ist für iOS 27 wieder offen: am iPhone einmal ansehen
- R-10.6 (kein ‚wir‘ in sichtbaren Texten): 133 der 185 Zusammenfassungen auf der Seite ‚Quellen‘ sagen ‚Wir übernehmen …‘. Empfehlung: Ausnahme für diese Seite, der Katalog ist unser Arbeitsmittel und keine App
- R-3.3 (Farbregel) wie R-3.2 teilen, Hauptort Grundlage, erst mit 4.5
- Zwei Unterschiede zu Apple stehen nicht in der Tabelle der bewussten Abweichungen (Designmodell 16): langes Drücken 0,6 s statt 0,5 s, Tausenderpunkt schon beim Tippen. Aufnehmen?
- Doppelte Sätze in den Regeltexten (`… Stand 1.2 Gruppe 1.md`)
- Zwei weitere Abweichungen von Apple nur im Text, nicht in der Tabelle: Fenster am iPhone in der Mitte, gleichbleibende Reihenfolge im Kontextmenü
- Safari: sechs Erfahrungen ohne Messwert vom Gerät, zwei Zahlen in Designmodell 13 veraltet (`… Stand 1.4.md`)
- ‚Löschen‘ fragt laut Designmodell 15.4 immer, laut R-4.12 und R-7.10 bei ‚Zuletzt gelöscht‘ nicht: Satz in 15.4 ergänzen? (`… Stand 1.2 Gruppe 3.md`)
- Drei weitere Unterschiede zu Apple nur im Text: Pfeile an wischbaren Reihen am iPhone, kein Federn am Rand (R-2.1), Auswahl-Kapsel mit mehr Segmenten und mehreren Auswahlen (`… Stand 1.2 Gruppe 5.md`)
- ‚Neue Version wird geladen‘ hat kein Vorbild bei Apple und fehlt in der Tabelle der Abweichungen (`… Stand 1.2 Gruppe 6.md`)
- Das Safari-Modell weicht an zwei Stellen von Messungen ab (Tastatur schließen am iPhone hoch, öffnen am iPad quer): beim nächsten Messen am Gerät klären (`… Stand 1.4.md`)

## Übergabe

0079 hat am 31.12.2026 an 0080 übergeben, als kein Hilfsagent mehr lief. Gemeinsamer Auftrag für neue Hilfsagenten: `notes/APD-149 0078 Auftrag Hilfsagenten.md`. Ab hier führt 0080 diese Liste.
