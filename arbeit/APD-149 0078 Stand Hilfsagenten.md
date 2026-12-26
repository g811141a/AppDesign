# Etappe 1: Stand der Hilfsagenten (Hauptsitzung führt diese Liste)

**Stand 26.12.2026** · geführt von Sitzung AppDesign 0079

| Auftrag | Stand |
|---|---|
| 1.1 Ordner `v6/` | fertig, nachgeprüft |
| 1.2a Gerüst der Steckbriefe | fertig, nachgeprüft |
| 1.2 und 1.5 Gruppe 1 bis 6, alle 39 Beans | fertig, nachgeprüft |
| 1.2 und 1.5 Grundlage: `sources.json` und Abweichungen; die rund 1.000 Sätze bleiben bis 4.5 in der Designrichtlinie | fertig, nachgeprüft (`… 0079 Stand 1.2 Grundlage.md`) |
| 1.3a Schichten, Oxlint, Gitleaks | fertig, nachgeprüft |
| 1.3b Teil 1: Gerüst mit `decimal`, `segmentedcontrol`, `alert` | fertig, nachgeprüft mit eigenen eingebauten Fehlern (`… 0079 Stand 1.3b.md`) |
| 1.3b Teil 2: übrige Beans in den Gruppen A bis F (`… 0079 Auftrag Bean-Prüfungen.md`) | B fertig, A, C und D laufen, E und F offen |
| 1.3c Stryker | fertig, nachgeprüft (`… 0079 Stand 1.3c Stryker.md`) |
| 1.3c axe-core je Bean | fertig, nachgeprüft (`… 0079 Stand 1.3c axe.md`) |
| 1.4 Safari-Modell | fertig |
| 1.2b Seiten ‚Regeln‘, ‚Dokumente‘, ‚Quellen‘ im Bean-Katalog | fertig, nachgeprüft (`… 0079 Stand 1.2b.md`), Bilder in `arbeit/APD-149 0079 Katalogseiten/` |
| 1.6 Namen | offen, ganz zuletzt |

## Kleine Punkte für die Hauptsitzung

- Konzept 7.3 um `readOnly`, `required`, `defaultCode` und Regeln als Objekt ergänzen, 13.4 um das Feld `app` (nur Nachtrag, Nr. 33).
- Für Etappe 2: `generated.mjs` (fast-check) in Schritt 2.3 einbinden, `create()` mit unbekannter Bean braucht in 2.4 eine eigene Meldung, `werkzeug/mutation.json` beim Umzug eines Teils nach `v6/` nachziehen.
- `veroeffentlichen-selbsttest.mjs` (18 min) nach 1.6 noch einmal ganz laufen lassen.
- Der Teil ‚iPhone‘ des Katalogs dauert 540 s, die Grenze in `alle.mjs` des Reiselogbuchs ist 600 s: mit der nächsten Fassung dort den eigenen Teil ‚pages‘ eintragen.
- Neue Version eines Dokuments: danach `node werkzeug/catalog-pages.mjs`, sonst ist die Dokumentprüfung rot.
- Safari 27.3 kann `closedby` für Fenster: beim Umbau von `sheet` und `presentation` ansehen (Etappe 2).

## Fragen für den Nutzer am Morgen

- Oxlint oder eigene Prüfung
- Wortlaut der Regeln, die sich mit Etappe 1 ändern (`arbeit/APD-149 0079 Wortlaut Regeln Etappe 1.md`); Empfehlung darin: 0 Nr. 2 und 10 erst mit Schritt 3.3 ändern
- Korrekturen an `v5/` während des Umbaus: kommen in derselben Version auch nach `v6/`? Steht nicht im Plan, Empfehlung ja
- `v6/` auf `main` erst nach einer Version mit der Korrektur in `tests/version.mjs`
- Plan Kapitel 5: Die Ringe sind größer als beschrieben (`arbeit/APD-149 0078 Stand 1.1.md`, `… Stand 1.2a.md`)
- Bereich, Zusammenfassung und `scope` für `menu`, `sheet`, `keyboardlayoutguide`, `measure`: Vorschläge in `… 0079 Stand 1.2 Grundlage.md`
- Abweichung von der HIG aufnehmen: eigene Einstellung für Hell und Dunkel (R-1.2)
- WebKit-Fehler 301994 (Streifen oben in der Home-Bildschirm-App) ist für iOS 27 wieder offen: am iPhone einmal ansehen
- R-10.6 (kein ‚wir‘ in sichtbaren Texten): 133 der 185 Zusammenfassungen auf der Seite ‚Quellen‘ sagen ‚Wir übernehmen …‘. Empfehlung: Ausnahme für diese Seite, der Katalog ist unser Arbeitsmittel und keine App
- Alter Fehler: Am iPhone steht das breite Hinweisfenster (`alert`) 4 px zu weit rechts, Rand 16 und 8 px. Empfehlung: beim Umbau von `alert` beheben
- **Sechs alte Fehler von axe-core gemeldet** (`… 0079 Stand 1.3c axe.md`): zweite Zeile der gewählten Zeile 3,04 : 1 dunkel, Trefferzahl im Suchfeld 4,39 : 1, Wert in der Menüzeile 4,19 : 1, Rollbereiche ohne Tastaturzugang, Titel am iPad keine Überschrift, Schalter im Menü mit falscher Rolle. Empfehlung: je beim Umbau der Bean beheben, die Kontraste vorher als Muster zeigen
- R-3.3 (Farbregel) wie R-3.2 teilen, Hauptort Grundlage, erst mit 4.5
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
