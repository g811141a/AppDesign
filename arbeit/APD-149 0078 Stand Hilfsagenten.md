# Etappe 1: Stand der Hilfsagenten (Hauptsitzung führt diese Liste)

**Stand 26.12.2026, 00:30 UTC** · Sitzung AppDesign 0078

| Auftrag | Stand |
|---|---|
| 1.1 Ordner `v6/` | fertig, nachgeprüft |
| 1.2a Gerüst der Steckbriefe | fertig, nachgeprüft |
| 1.2 und 1.5 Gruppe 1 bis 6, alle 39 Beans | fertig, nachgeprüft |
| 1.2 und 1.5 Grundlage (rund 1.000 Sätze, noch ohne Ort) | offen |
| 1.3a Schichten, Oxlint, Gitleaks | fertig, nachgeprüft |
| 1.3b Prüfung je Bean, alt gegen neu, Bildvergleich, unbekannte und doppelte Namen | offen |
| 1.3c axe-core je Bean, Stryker | offen |
| 1.4 Safari-Modell | fertig |
| 1.2b Seiten ‚Regeln‘, ‚Dokumente‘, ‚Quellen‘ im Bean-Katalog | offen, nach den Steckbriefen |
| 1.6 Namen | offen, ganz zuletzt |

## Kleine Punkte für die Hauptsitzung

- Abweichung ‚Liste schmaler‘ (`.ilist`) von `sidebarlist` zur Grundlage, Forum-Beitrag 794998 von `splitview` zu `sheet`.
- Zuordnung in `distribute.mjs`: WWDC19-Video 261 zu `largecontentviewer`, drei Apple-Support-Seiten zum Reiselogbuch (RLB-121), ‚Mehrere Fenster‘ zu `storage`. Hauptort von R-3.2 zur Grundlage.
- R-3.3 (Farbregel) eher zur Grundlage als zu einer Bean, beim Auftrag ‚Grundlage‘ klären.
- Forum-Beitrag 694625 von `longpress` zu `highlight` (Zuordnung oben in `distribute.mjs`).
- Konzept 7.3 um `readOnly`, `required`, `defaultCode` und Regeln als Objekt ergänzen (nur Nachtrag, Nr. 33).

## Fragen für den Nutzer am Morgen

- Oxlint oder eigene Prüfung
- Wortlaut der Regeln, die sich mit Etappe 1 ändern
- `v6/` auf `main` erst nach einer Version mit der Korrektur in `tests/version.mjs`
- Plan Kapitel 5: Die Ringe sind größer als beschrieben (`arbeit/APD-149 0078 Stand 1.1.md`, `… Stand 1.2a.md`)
- `scope` für `menu`, `keyboardlayoutguide`, `measure`
- Zwei Unterschiede zu Apple stehen nicht in der Tabelle der bewussten Abweichungen (Designrichtlinie 16): langes Drücken 0,6 s statt 0,5 s, Tausenderpunkt schon beim Tippen. Aufnehmen?
- Doppelte Sätze in den Regeltexten (`… Stand 1.2 Gruppe 1.md`)
- Zwei weitere Abweichungen von Apple nur im Text, nicht in der Tabelle: Fenster am iPhone in der Mitte, gleichbleibende Reihenfolge im Kontextmenü
- Safari: sechs Erfahrungen ohne Messwert vom Gerät, zwei Zahlen in Designrichtlinie 13 veraltet (`… Stand 1.4.md`)
- ‚Löschen‘ fragt laut Designrichtlinie 15.4 immer, laut R-4.12 und R-7.10 bei ‚Zuletzt gelöscht‘ nicht: Satz in 15.4 ergänzen? (`… Stand 1.2 Gruppe 3.md`)
- Drei weitere Unterschiede zu Apple nur im Text: Pfeile an wischbaren Reihen am iPhone, kein Federn am Rand (R-2.1), Auswahl-Kapsel mit mehr Segmenten und mehreren Auswahlen (`… Stand 1.2 Gruppe 5.md`)
- ‚Neue Version wird geladen‘ hat kein Vorbild bei Apple und fehlt in der Tabelle der Abweichungen (`… Stand 1.2 Gruppe 6.md`)
- **Zwei Wackler in WebKit** (Meldepflicht, 0 Nr. 2): `kapsel-iphone` 2 von 3 rot (R-3.2, Pfeile am iPad), mit unverändertem 5.26.0 auch 1 von 2; `ablauf-abspielen` einmal rot, danach dreimal grün. Ins Backlog, mit welcher Priorität?
- Das Safari-Modell weicht an zwei Stellen von Messungen ab (Tastatur schließen am iPhone hoch, öffnen am iPad quer): beim nächsten Messen am Gerät klären (`… Stand 1.4.md`)

## Übergabe

0078 hat am 26.12.2026 an 0079 übergeben, als kein Hilfsagent mehr lief. Ab hier führt 0079 diese Liste.
