# Übergabe an die nächste Sitzung

**Stand 11.12.2026** · geschrieben in ‚AppDesign 0037 – Nächstes Thema wählen‘. Übergabe nach 0 Nr. 13 auf Vorschlag (Kontext 163.454 vor dem
nächsten Schritt; Wortlaut und Bau mit leerem Kontext), Nutzer im Fenster: ‚Ja, jetzt übergeben‘.
- Die vorige Fassung dieser Datei (AppDesign 0036) steht im Git-Verlauf, Commit `d78d998`.

## 1. Lagebild

| Teil | Version |
|---|---|
| Reiselogbuch | **3.66.0** veröffentlicht, lädt weiter die Fassung 5.8.0 (heben nur nach Rückfrage) |
| AppDesign | **5.9.0** veröffentlicht; danach auf `main` nur Lagebild, Arbeitsdatei, Backlog und diese Übergabe |
| ReiseLogBuch-Import | **1.4.1** (in 0036 und 0037 nicht geholt) |
| Zusammenarbeit allgemein | **3.25.0** |
| `CLAUDE.md` | AppDesign **2.18.0** · Reiselogbuch **3.11.0** · Import 1.2.0 |

- **Chatnummer:** Die nächste Sitzung heißt **AppDesign 0038 – scrollanchor Wortlaut und Bau**, danach kommt 0039.
- **Modell und Aufwand:** 0037 lief mit Opus 5.5 und Aufwand hoch, eingestellt und tatsächlich gleich, kein Rückfall, `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
  Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander, mit 2-h-Erinnerung (0 Nr. 30). Fable 5.2 vorerst nicht verwenden.
- **Sitzungskette:** 0037 hatte Tiefe 1 von 8 und startet 0038 selbst mit `create_session` (Starttext Abschnitt 8).
- **Hooks:** keine eigenen; in `launcher-settings.json` steht nur der Stop-Hook der Umgebung (einen SessionStart-Hook fand 0037 dort nicht).
- **Offene Usertests:** keine.
- **Nutzungsgrenze:** in 0037 ‚erlaubt‘; in 0038 neu lesen.

## 2. Ergebnisse der Sitzung 0037

- Lagebild: `arbeit/Lagebild 0037.md`.
- **Thema gewählt** (Nutzer im Fenster): APD-142 Schritt 3 `scrollanchor`.
- **Möglichkeiten mit Testfall-Liste** geschrieben: `arbeit/APD-142 0037 Möglichkeiten scrollanchor.md` (Ist-Stand mit Zeilen, Möglichkeiten a/b/c,
  Testfall-Liste APD-142/T-1 bis T-11 – Nummern gelten nur in dieser Datei –, Gegenproben, Testfälle (User)).
- **APD-142/J-8 (Nutzer 11.12.2026, im Fenster):** Möglichkeit **a** – eine AD-Bean `scrollanchor` für eine Liste, die App legt sie an
  (`AD.createScrollanchor(list, { rows, current, insetBottom })`, `hold(change)`, `restore()`, `reset()`, `reveal(row)`, nur lesen `top`, `turning`),
  Erkennung fürs Drehen aus `ui.js` (`keepTurned`), die Vorlage nutzt sie auch; Verhalten bleibt wie Reiselogbuch 3.66.0. Im Backlog bei APD-142 eingetragen.
- Ergänzt im Backlog-Eintrag APD-142: ‚Schritt 2 gebaut in AppDesign 5.6.0‘ (fehlte).

## 3. Nächster Schritt (für AppDesign 0038)

1. Lagebild mit Kachel (0 Nr. 15). Kein offener Usertest.
2. **Schnittstelle und Wortlaut** für `scrollanchor` festlegen (0 Nr. 29: alt und neu in Datei und Chat, dann Ja/Nein):
   - Zeile `scrollanchor` in der Liste der AD-Beans (Designrichtlinie 15; Vorbild die Zeilen `serviceworker` und `searchfield`).
   - Hinweis in 15.4 (Seitenleiste, technisch) und 13 (Eintrag ‚Feste Elemente bekommen ihre neue Größe erst nach `resize`‘: Prüfung/Ort jetzt die Bean).
   - Katalogdatei `katalog/scrollanchor.js` (Vorbild `katalog/searchfield.js`) gilt als Entwurf bis zum Bau.
   - Offen zu klären: ob die Bean `insetBottom` als Selektor oder Funktion nimmt; wie `hold(change)` mit `keepPlace` von `ui.js` zusammenspielt.
   - Prüfen, ob die Vorlage R-8.1 für die Liste heute erfüllt (T-10) – in 0037 nicht geprüft.
3. **Bau-Frage** (0 Nr. 21): AppDesign 5.10.0 mit Reiselogbuch 3.67.0, Stufe voll; Bau durch einen Hilfsagenten (0 Nr. 30).

## 4. Danach

- Einzeln vorschlagen (‚Ins Backlog übernehmen?‘, 0 Nr. 24) – unverändert aus 0030 Abschnitt 5 (Git-Verlauf `b4cba39`):
  - `.bbar .searchbox` ungenutzt
  - ⓧ bei nur Leerzeichen
  - ⌘G / ⇧⌘G
  - `ablauf-zuletzt-geloescht` über Mitternacht UTC
  - Prüfung ‚AD-Bean‘-Zeile ohne `serviceworker.js`
  - Gegenprobe je Spalte in `checkKatalog`
  - Befunde aus 0022 und 0023
- Aus 0034, einzeln vorschlagen: Haupt-`README.md` Z. 21 und `tests/README.md` Z. 175 beschreiben die Wiederholung noch allgemein.
- Aus 0035, einzeln vorschlagen: `bean-katalog` prüft den Arbeitsstand `AppDesign/katalog/`, nicht die Fassung der App. Wichtig für E und B.
- Aus 0036, einzeln vorschlagen: `tests/README.md` und Haupt-`README.md` nennen B (‚übernommen‘, `gruen.json`, `gruen-probe.json`) noch nicht.
- Später (aus 0037, Möglichkeit c): das Gedächtnis des Inhalts (`KEEP_SEL`, `rememberTop`) auf `scrollanchor` – erst, wenn a läuft.

## 5. Arbeitsweise (für jede Sitzung)

- Lange Läufe losgelöst starten (`setsid nohup …`), Ausgabe in `werkzeug/out/`, mit einem Wächter (`while pgrep …; do sleep 30; done`, `timeout` 7200000) warten.
- **Neustart des Containers:** Er beendet laufende Prozesse. Danach mit `pgrep` und dem Log prüfen; `los` derselben Version einfach neu starten – grüne Ergebnisse
  werden übernommen (B). Vorher die Prüfumgebung prüfen (Playwright 1.56.1 in `ReiseLogBuch/tests/node_modules`, Chromium-Verweise 1194 → 1243).
- Prioritäten 1. Qualität · 2. Token · 3. Zeit (0 Nr. 31); jeder Vorschlag nennt die Wirkung auf alle drei.
- `g811141a.github.io` ist aus der Umgebung gesperrt (403); den Stand prüft `los` über die Pages-Läufe, die echte Seite der Nutzer mit /0.

## 6. Neue Vereinbarungen

- Keine Regeländerung in 0037.

## 7. Zuerst lesen

- Diese Datei, die **ganze Zusammenarbeit 3.25.0**, die Überschriften der Designrichtlinien und `node werkzeug/backlog.mjs`.
- Dann `arbeit/APD-142 0037 Möglichkeiten scrollanchor.md` und `arbeit/APD-142 0022 Bestandsaufnahme.md` Abschnitt 4; Code Reiselogbuch `index.html`
  (Block ‚Die Liste der Seitenleiste … behält beim Neuaufbau ihre Position‘ und `sideRestore`), `v5/ui.js` (`KEEP_SEL` bis `resize`-Hörer, `keepTurned`).

## 8. Starttext für die neue Sitzung

Erste Nachricht der neuen Sitzung (Claude startet sie mit `create_session`; scheitert das, öffnet der Nutzer einen neuen Chat in derselben Umgebung und fügt ein):

```
AppDesign 0038 – scrollanchor Wortlaut und Bau

Lies im Repo g811141a/AppDesign zuerst UEBERGABE.md (Branch main), dann die GANZE Zusammenarbeit allgemein (3.25.0), die Überschriften der Designrichtlinien und die Backlog-Köpfe mit node werkzeug/backlog.mjs. Prüfe Modell und Aufwand (get_session, Sitzungsdatei, CLAUDE_CODE_EFFORT_LEVEL) und Hooks. Hole g811141a/ReiseLogBuch dazu. Gib das Lagebild als eigene Antwort (im Chat und als Markdown-Datei) mit Kachel; kein offener Usertest. Danach APD-142 Schritt 3 scrollanchor weiter nach APD-142/J-8 (Möglichkeit a, arbeit/APD-142 0037 Möglichkeiten scrollanchor.md): Schnittstelle und Wortlaut (alt und neu, Ja/Nein), dann Bau-Frage für AppDesign 5.10.0 mit Reiselogbuch 3.67.0, Stufe voll. Keine Regeländerung ohne Wortlaut und Ja, kein Bau ohne Bau-Frage. Prioritäten: 1. Qualität, 2. Token, 3. Zeit. Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander, mit 2-h-Erinnerung nach 0 Nr. 30; Fable 5.2 vorerst nicht verwenden.
```

**Name der neuen Sitzung:** ‚AppDesign 0038 – scrollanchor Wortlaut und Bau‘.
