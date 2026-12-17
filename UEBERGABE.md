# Übergabe an die nächste Sitzung

**Stand 17.12.2026** · geschrieben in ‚AppDesign 0042 – Prüflauf 5.12.0 rot‘. Das Thema ist abgeschlossen, Übergabe nach 0 Nr. 13 mit dem Ja des Nutzers (Kontext 423.526).

Die vorige Fassung dieser Datei (AppDesign 0041) steht im Git-Verlauf, Commit `0b50d57`.

## 1. Lagebild

| Teil | Version |
|---|---|
| Reiselogbuch | veröffentlicht **3.69.0** (Fassung 5.12.0, `main` `0180fac`); **3.69.1 vorbereitet** auf `vorbereitung-3.69.1` (`42033cf`), nicht veröffentlicht |
| AppDesign | veröffentlicht **5.12.0** (`main` `013f12a`); **5.12.1 vorbereitet** auf `vorbereitung-5.12.1` (`feb0def`), nicht veröffentlicht |
| ReiseLogBuch-Import | 1.4.1 (nicht geholt) |
| Zusammenarbeit allgemein | veröffentlicht **3.26.0**; **3.27.0 freigegeben und gilt schon** (Abschnitt 6), der Text steht auf `vorbereitung-5.12.1` |
| `CLAUDE.md` | AppDesign **2.18.0** · Reiselogbuch **3.12.0** |

- **Chatnummer:** Die nächste Sitzung heißt **AppDesign 0043 – nächstes Thema**, danach 0044.
- **Modell und Aufwand:** 0042 lief mit Opus 5.5, Aufwand hoch, ohne Rückfall.
- **Sitzungskette:** 0042 hat Tiefe 6 von 8.
- **Autocompact:** an, Schwelle 784.000 (`get_session`). Das liegt über der Übergabegrenze von 500.000.
- **Nutzungsgrenze:** zuletzt ‚allowed‘ im 5-h-Fenster (`get_session`, 17.12.2026).
- **Offene Usertests:** keiner veröffentlicht. P-140 entsteht erst mit 3.69.1 (CHANGELOG auf dem Zweig).

## 2. Ergebnisse der Sitzung 0042

- **Roter Prüflauf 5.12.0 / 3.69.0 geklärt und veröffentlicht.** Am Ende waren alle 202 Läufe grün, davon 177 übernommen. Der Weg dahin:
  1. **APD-115/M-5** (`ablauf-feld-rollen`): Die App war richtig. Mit der gemessenen Tastatur (292 px) passen Schatten, Cursorzeile und halbe Zeile nicht über die Tastatur. Die Prüfung kennt jetzt die Rangfolge von `ui.js` (Gegenprobe `PRUEF_M5`). Datei: `arbeit/APD-115 0042 Ursache Prüflauf.md`.
  2. **Abbruch im Vorlauf:** Eine Nummer ohne Elternnummer in `UEBERGABE.md` hatte ihn ausgelöst. Sie ist berichtigt.
  3. **Neustart des Containers** mitten im Lauf. Danach wackelte **APD-169/T-7** (`ablauf-abspielen`): Der Hauptthread ist nach dem Fokus 30–50 ms beschäftigt. Möglichkeit b: ±60 ms. Datei: `arbeit/APD-169 0042 Ursache Prüflauf.md`.
- **Usertest P-139:** /0, /2, /3 und /4 ok, **/1 nicht ok**. Langes Drücken auf die gewählte Kachel macht mit offenem Kontextmenü den kleinen Text grau, schon seit 3.68.0. Die Ursache ist die Spezifität in `design.css`.
- **Korrektur P-139/1 vorbereitet** als 5.12.1 / 3.69.1. Darin stecken die Zeile in `design.css`, R-7.1, `ablauf-beruehren` P-139/F-1 bis P-139/F-3 (Vorprüfung b rot wie erwartet), Usertest P-140 und die Zusammenarbeit 3.27.0 mit APD-172.
  - **Entscheidung des Nutzers:** nicht sofort veröffentlichen, sondern mit der nächsten Version, die ohnehin voll geprüft wird. Das weicht von 0 Nr. 8 ab, im Fenster entschieden.
  - Grund: Ein voller Prüflauf dauert etwa 137 min. Die Abweichung ‚ohne vollen Lauf‘ (0 Nr. 18) wurde nicht gewählt.
  - Dateien: `arbeit/P-139 0042 Korrektur gewählte Kachel.md`, `… Prüflauf-Frage 5.12.1.md`.
- **Backlog neu:**
  - RLB-135 (Gegenproben `PRUEF_V=alt` greifen nicht mehr, Priorität 2);
  - APD-173 (Wackler `hig (Text 23)` in WebKit, Priorität 2);
  - unter ‚Nächste Version‘: AppDesign APD-172 und P-139/1, Reiselogbuch P-139/1.

## 3. Nächster Schritt (für AppDesign 0043)

1. Lagebild mit `node werkzeug/lagebild.mjs 0043` (vorher `git fetch origin main`). Dann die Startfrage (0 Nr. 19). Es ist kein Usertest offen.
2. **Beim nächsten Bau, der voll geprüft wird, 5.12.1 / 3.69.1 mitnehmen:**
   - die Vorbereitungs-Zweige holen und `main` hineinführen;
   - mit `vorbereiten` auf die neue Version heben, oder 5.12.1 selbst als Version nutzen, wenn das neue Thema dazukommt;
   - dann veröffentlichen und Usertest P-140 stellen.
   - Achtung: Die Backlogs auf `main` und auf den Zweigen weichen ab. Beim Zusammenführen die Fassung von `main` (Punkte unter ‚Nächste Version‘) mit der des Zweigs (Erledigt-Zeilen 5.12.1 / 3.69.1, P-140) zusammenführen.
3. Mögliche Themen: APD-147 ‚Schneller prüfen‘ (würde volle Läufe nach kleinen CSS-Änderungen kürzen – Anlass in dieser Sitzung), APD-135 weiter, RLB-135.

## 4. Danach

- Die Punkte aus UEBERGABE 0041 Abschnitt 4 gelten weiter (Git-Verlauf `0b50d57`): APD-169 ‚Programm‘ 26 px, APD-135/T-14, R-1.8 präzisieren, APD-135 weiter. Jeweils einzeln vorschlagen.

## 5. Arbeitsweise

- Wie UEBERGABE 0041 Abschnitt 5.
- Neu (Zusammenarbeit 3.27.0, gilt schon):
  - Kleine Umsetzungen (bis etwa 30 min, bis 3 Dateien) macht die Hauptsitzung **ohne Hilfsagent**.
  - Die Bau-Frage fragt die **Vorprüfungen** ab (a voll, b knapp, c keine). Jede Frage zu Prüfungen nennt eine Empfehlung und eine geschätzte Dauer.
- `los` losgelöst starten (`setsid nohup …`), Wächter höchstens 2 h. Ein Neustart des Containers beendet `los`. Grüne Ergebnisse bleiben in `tests/out/gruen.json` und werden beim nächsten Start übernommen.
- Vor jedem `los` nach dem Zusammenführen mit `main` `doku-regeln` laufen lassen, denn die Übergabe auf `main` kann den Vorlauf abbrechen.

## 6. Neue Vereinbarungen

- **Zusammenarbeit 3.27.0** (Nutzer 17.12.2026, im Fenster). Wortlaut in `arbeit/0042 Workflow Hilfsagent und Vorprüfungen.md`, dazu der Zusatz ‚jede Frage zu Prüfungen mit Empfehlung und geschätzter Dauer‘. Eingetragen auf `vorbereitung-5.12.1`:
  - 0 Nr. 30: Hilfsagent nur, wenn er sich lohnt; Erinnerung auf die Rücksetzzeit (APD-172).
  - 0 Nr. 21: Vorprüfungen in der Bau-Frage.
  - 0 Nr. 1: Verweis auf Nr. 21.
- **R-7.1 ergänzt** (Nutzer 17.12.2026): Der blaue Eintrag behält Hintergrund und Schriftfarben, auch während sein Kontextmenü offen ist. Eingetragen auf `vorbereitung-5.12.1`.

## 7. Zuerst lesen

- Diese Datei, die ganze Zusammenarbeit (auf `main` 3.26.0, dazu Abschnitt 6 hier), die Überschriften der Designrichtlinien, `node werkzeug/backlog.mjs`.

## 8. Starttext für die neue Sitzung

```
AppDesign 0043 – nächstes Thema

Lies im Repo g811141a/AppDesign zuerst UEBERGABE.md (Branch main), dann die GANZE Zusammenarbeit allgemein (main 3.26.0, dazu die freigegebene 3.27.0 laut UEBERGABE Abschnitt 6), die Überschriften der Designrichtlinien und die Backlog-Köpfe mit node werkzeug/backlog.mjs. Hole g811141a/ReiseLogBuch dazu. Gib das Lagebild mit node werkzeug/lagebild.mjs 0043 (vorher git fetch origin main), ergänzt aus get_session (Modell, Aufwand, Nutzungsgrenze, Autocompact), als Markdown-Datei und im Chat, dann die Startfrage (0 Nr. 19). Beachte: AppDesign 5.12.1 / Reiselogbuch 3.69.1 (Korrektur P-139/1 mit Zusammenarbeit 3.27.0) liegt fertig auf den Zweigen vorbereitung-5.12.1 und vorbereitung-3.69.1 und wird mit der nächsten voll geprüften Version veröffentlicht (UEBERGABE Abschnitt 3). Prioritäten: 1. Qualität, 2. Token, 3. Zeit. Kleine Umsetzungen ohne Hilfsagent (Zusammenarbeit 3.27.0, 0 Nr. 30); Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander; Fable 5.2 vorerst nicht verwenden.
```

**Name der neuen Sitzung:** ‚AppDesign 0043 – nächstes Thema‘.
