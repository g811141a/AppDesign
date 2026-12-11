# Übergabe an die nächste Sitzung

**Stand 11.12.2026** · geschrieben in ‚AppDesign 0038 – scrollanchor Wortlaut und Bau‘. Übergabe nach 0 Nr. 13 auf Vorschlag (Kontext 186.978 vor dem Bau),
Nutzer im Fenster zur Bau-Frage: ‚Ja, neue Sitzung‘.
- Die vorige Fassung dieser Datei (AppDesign 0037) steht im Git-Verlauf, Commit `8e41480`.

## 1. Lagebild

| Teil | Version |
|---|---|
| Reiselogbuch | **3.66.0** veröffentlicht, lädt die Fassung 5.8.0 |
| AppDesign | **5.9.0** veröffentlicht; danach auf `main` nur Lagebild, Wortlaut, Bau-Frage, Backlog und diese Übergabe |
| ReiseLogBuch-Import | **1.4.1** (in 0036 bis 0038 nicht geholt) |
| Zusammenarbeit allgemein | **3.25.0** |
| `CLAUDE.md` | AppDesign **2.18.0** · Reiselogbuch **3.11.0** · Import 1.2.0 |

- **Chatnummer:** Die nächste Sitzung heißt **AppDesign 0039 – scrollanchor Bau 5.10.0**, danach kommt 0040.
- **Modell und Aufwand:** 0038 lief mit Opus 5.5 und Aufwand hoch, eingestellt und tatsächlich gleich, kein Rückfall, `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
  Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander, mit 2-h-Erinnerung (0 Nr. 30). Fable 5.2 vorerst nicht verwenden.
- **Sitzungskette:** 0038 hatte Tiefe 2 von 8 und startet 0039 selbst mit `create_session` (Starttext Abschnitt 8).
- **Hooks:** keine eigenen; nur der Stop-Hook der Umgebung.
- **Offene Usertests:** keine.
- **Nutzungsgrenze:** in 0038 ‚erlaubt‘; in 0039 neu lesen.

## 2. Ergebnisse der Sitzung 0038

- Lagebild: `arbeit/Lagebild 0038.md`.
- **Schnittstelle und Wortlaut** `scrollanchor`: `arbeit/APD-142 0038 Wortlaut scrollanchor.md` (APD-142/W-1 bis W-5, Zeile der Liste in 15, 15.4 Technisch und neuer
  Absatz ‚Lage der Liste‘, 13 ‚Feste Elemente …‘ ein Satz und neuer Eintrag ‚Ein Drehen meldet mehrere `resize`‘, Hinweise für den Bau).
- **APD-142/J-9 (Nutzer 11.12.2026, im Fenster):** `insetBottom` als Selektor; Wortlaut **Ja**. Im Backlog bei APD-142 eingetragen.
- **Bau-Frage beantwortet (Nutzer 11.12.2026, im Fenster): ‚Ja‘** – AppDesign **5.10.0** mit Reiselogbuch **3.67.0**, AD-Bean `scrollanchor` (neu),
  Prüflauf **Stufe voll**, Bau in neuer Sitzung (`arbeit/APD-142 0038 Bau-Frage.md`). Backlog ‚0. Nächste Version‘: APD-142 Schritt 3, 1 Punkt bereit.
- Keine Regeländerung geschrieben – der freigegebene Wortlaut kommt im Bau in die Designrichtlinie.
- **Nachtrag (nach dem Start von 0039): APD-170 Sitzungen und Token** – auf Frage des Nutzers (zu viele Übergaben): `arbeit/APD-170 0038 Sitzungen und Token.md`.
  **APD-170/J-2 (Nutzer 11.12.2026, im Fenster):** Wortlaut M-1 bis M-3 **Ja** (Abschnitt 6 der Datei: 0 Nr. 13 Übergabe nach dem Thema, ab 500.000;
  Nr. 15 kein Halt nach dem Lagebild bei Auftrag; Nr. 25 kleines Thema in einem Fenster; 2.2) und **neue Bau-Frage Ja**: AppDesign 5.10.0 mit
  Reiselogbuch 3.67.0 bekommt APD-170 als **zweites Thema** (Zusammenarbeit 3.26.0, `messung.mjs` `GRENZE = 500000`, `tests/messung.mjs` 499.999/500.000).
  **APD-170/J-3:** Autocompact so lassen (Schwelle 784.000, `get_session` `autocompact_state`); 2.5 – das Lagebild nennt Autocompact und Schwelle (Wortlaut
  Abschnitt 8 der Datei, Ja) – ebenfalls in Zusammenarbeit 3.26.0.
  **APD-170/J-4, J-5:** Lagebild per Werkzeug `node werkzeug/lagebild.mjs <Chatnummer>` mit Prüfung `tests/lagebild.mjs` (Gegenprobe) – ebenfalls
  mit 5.10.0; Wortlaut 2.5 freigegeben (Abschnitt 9 der Datei). Bau durch den Hilfsagenten zusammen mit `messung.mjs`.

## 3. Nächster Schritt (für AppDesign 0039)

1. Lagebild mit Kachel (0 Nr. 15). Kein offener Usertest. Das Ja zum Bau liegt vor (Abschnitt 2) – keine neue Bau-Frage, außer der Inhalt ändert sich.
2. Vorbereiten: Zweige `vorbereitung-5.10.0` in beiden Repos, `node werkzeug/veroeffentlichen.mjs vorbereiten --ad 5.10.0 --app reiselogbuch=3.67.0`;
   Prüfumgebung einrichten (`CLAUDE.md`: Playwright 1.56.1, Chromium-Verweise).
3. **Bau durch einen Hilfsagenten** (0 Nr. 30: Opus 5.5, Aufwand hoch, Stand-Datei `arbeit/APD-142 0039 Stand Hilfsagenten.md`, 2-h-Erinnerung) nach
   `arbeit/APD-142 0038 Wortlaut scrollanchor.md` und der Testfall-Liste in `arbeit/APD-142 0037 Möglichkeiten scrollanchor.md` Abschnitt 3:
   - Bean in `v5/ui.js` (Verhalten genau wie Reiselogbuch 3.66.0 `index.html` Z. 1287–1365 und 2273–2310); Drehen-Erkennung: der `resize`-Hörer in ui.js
     setzt vor dem Übernehmen von `keepMeldW`/`keepMeldH` das Ende des Drehens (+ 600 ms); `hold(change)` im Drehen-Modus, solange `turning` gilt;
     eigener `resize`-Hörer und `ResizeObserver` der Bean ersetzen `sideRestore`.
   - Reiselogbuch: Block entfernen, `AD.createScrollanchor('#side .side-list', { insetBottom: '.side-foot .bhint' })`, `hold` statt `sideHold` (4×),
     `reset()` statt `sideScroll = 0` (6×), `restore()` statt `keepSideScroll()`.
   - Vorlage legt die Bean an; APD-142/T-10 **zuerst** gegen die heutige Vorlage laufen lassen und das Ergebnis berichten.
   - Gegenprobe `SPRUNG` (Reiselogbuch `tests/hig.mjs` Z. 41) nach `v5/ui.js` umziehen; neue Prüfungen APD-142/T-1, T-9, T-11.
   - `schnittstelle.json`, `katalog/scrollanchor.js`, Designrichtlinie im freigegebenen Wortlaut.
4. Dazu APD-170 (Abschnitt 2, Nachtrag): Zusammenarbeit 3.26.0 im freigegebenen Wortlaut, `messung.mjs` und `tests/messung.mjs` (kleiner Schritt, Hauptsitzung oder Hilfsagent).
5. Hauptsitzung: CHANGELOG mit Testfällen (AD-Bean-Zeile ‚AD-Bean: `scrollanchor` (neu)‘), Backlog, Versionsgeschichten; `fassung`; `stufe`; `los` (voll).
6. Bericht nach 0 Nr. 11 mit Usertest. Übergabe erst danach (APD-170/J-2 gilt sofort, 0 Nr. 16), nicht wegen 200.000.

## 4. Danach

- Einzeln vorschlagen (‚Ins Backlog übernehmen?‘, 0 Nr. 24) – unverändert aus 0030 Abschnitt 5 (Git-Verlauf `b4cba39`): `.bbar .searchbox` ungenutzt ·
  ⓧ bei nur Leerzeichen · ⌘G / ⇧⌘G · `ablauf-zuletzt-geloescht` über Mitternacht UTC · Prüfung ‚AD-Bean‘-Zeile ohne `serviceworker.js` · Gegenprobe je
  Spalte in `checkKatalog` · Befunde aus 0022 und 0023.
- Aus 0034: Haupt-`README.md` Z. 21 und `tests/README.md` Z. 175 beschreiben die Wiederholung noch allgemein.
- Aus 0035: `bean-katalog` prüft den Arbeitsstand `AppDesign/katalog/`, nicht die Fassung der App.
- Aus 0036: `tests/README.md` und Haupt-`README.md` nennen B (‚übernommen‘, `gruen.json`, `gruen-probe.json`) noch nicht.
- Später (aus 0037, Möglichkeit c): das Gedächtnis des Inhalts (`KEEP_SEL`, `rememberTop`) auf `scrollanchor` – erst, wenn a läuft.

## 5. Arbeitsweise (für jede Sitzung)

- Lange Läufe losgelöst starten (`setsid nohup …`), Ausgabe in `werkzeug/out/`, mit einem Wächter (`while pgrep …; do sleep 30; done`, `timeout` 7200000) warten.
- **Neustart des Containers:** beendet laufende Prozesse; danach mit `pgrep` und dem Log prüfen; `los` derselben Version neu starten – grüne Ergebnisse
  werden übernommen (B). Vorher die Prüfumgebung prüfen.
- Prioritäten 1. Qualität · 2. Token · 3. Zeit (0 Nr. 31); jeder Vorschlag nennt die Wirkung auf alle drei.
- `g811141a.github.io` ist aus der Umgebung gesperrt (403); den Stand prüft `los` über die Pages-Läufe.
- Der Kontext beginnt in einer neuen Sitzung schon bei rund 120.000 (Systemtext und Pflichtlektüre) – für einen Bau früh übergeben.

## 6. Neue Vereinbarungen

- **APD-170/J-2 gilt sofort** (0 Nr. 16): Übergabe nach dem Thema bzw. ab 500.000 oder nach einer Zusammenfassung; kein Halt nach dem Lagebild,
  wenn der Starttext einen Auftrag hat und kein Usertest offen ist; kleines Thema in einem Fenster. In die Zusammenarbeit kommt es mit 5.10.0.

## 7. Zuerst lesen

- Diese Datei, die **ganze Zusammenarbeit 3.25.0**, die Überschriften der Designrichtlinien und `node werkzeug/backlog.mjs`.
- Dann `arbeit/APD-142 0038 Wortlaut scrollanchor.md` und `arbeit/APD-142 0037 Möglichkeiten scrollanchor.md` Abschnitt 3 (Testfall-Liste); den Code liest
  der Hilfsagent.

## 8. Starttext für die neue Sitzung

```
AppDesign 0039 – scrollanchor Bau 5.10.0

Lies im Repo g811141a/AppDesign zuerst UEBERGABE.md (Branch main), dann die GANZE Zusammenarbeit allgemein (3.25.0), die Überschriften der Designrichtlinien und die Backlog-Köpfe mit node werkzeug/backlog.mjs. Prüfe Modell und Aufwand (get_session, Sitzungsdatei, CLAUDE_CODE_EFFORT_LEVEL) und Hooks. Hole g811141a/ReiseLogBuch dazu. Gib das Lagebild als eigene Antwort (im Chat und als Markdown-Datei) mit Kachel; kein offener Usertest. Danach Bau von AppDesign 5.10.0 mit Reiselogbuch 3.67.0 (APD-142 Schritt 3, AD-Bean scrollanchor, Stufe voll) – das Ja zur Bau-Frage liegt vor (UEBERGABE Abschnitt 2, Nutzer 11.12.2026); Wortlaut freigegeben in arbeit/APD-142 0038 Wortlaut scrollanchor.md (APD-142/J-9). Bau durch einen Hilfsagenten nach UEBERGABE Abschnitt 3, dann Texte, los und Bericht. Prioritäten: 1. Qualität, 2. Token, 3. Zeit. Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander, mit 2-h-Erinnerung nach 0 Nr. 30; Fable 5.2 vorerst nicht verwenden.
```

**Name der neuen Sitzung:** ‚AppDesign 0039 – scrollanchor Bau 5.10.0‘.
