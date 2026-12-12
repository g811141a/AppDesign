# Übergabe an die nächste Sitzung

**Stand 12.12.2026** · geschrieben in ‚AppDesign 0040 – nächstes Thema‘. Übergabe nach 0 Nr. 13, weil:
- das Thema abgeschlossen ist: 5.11.0 ist veröffentlicht, der Bericht gegeben und der Usertest P-138 ok;
- die Sitzung zusammengefasst wurde (`messung.mjs`: ‚⚠ Übergabe fällig‘). Kontext 109.321.

Die vorige Fassung dieser Datei (AppDesign 0039) steht im Git-Verlauf, Commit `2ce6e89`.

## 1. Lagebild

| Teil | Version |
|---|---|
| Reiselogbuch | **3.68.0** veröffentlicht (Commit `1676e81`), lädt Fassung 5.11.0. Danach auf `main` nur der Backlog (P-138 ok, `a7aca2e`) |
| AppDesign | **5.11.0** veröffentlicht (Commit `89fcb01`). Danach auf `main` nur der Bericht und diese Übergabe |
| ReiseLogBuch-Import | **1.4.1** (seit 0036 nicht geholt) |
| Zusammenarbeit allgemein | **3.26.0** |
| `CLAUDE.md` | AppDesign **2.18.0** · Reiselogbuch **3.12.0** · Import 1.2.0 |

- **Chatnummer:** Die nächste Sitzung heißt **AppDesign 0041 – nächstes Thema**, danach kommt 0042.
- **Modell und Aufwand:** 0040 lief mit Opus 5.5 und Aufwand hoch. Eingestellt und tatsächlich bedient waren gleich, es gab keinen Rückfall.
- **Sitzungskette:** 0040 hat Tiefe 4 von 8 und startet 0041 selbst mit `create_session` (Starttext in Abschnitt 8).
- **Autocompact:** an, Schwelle 784.000. Die Schwelle liegt über der Übergabegrenze von 500.000, deshalb keine Empfehlung.
- **Offene Usertests:** keine. P-138 ist ok (Nutzer 12.12.2026, im Fenster).
- **Nutzungsgrenze:** zuletzt ‚erlaubt‘ (5-h-Fenster). In 0041 neu lesen.
  - In 0040 hat der Hilfsagent die Grenze einmal erreicht.
  - Weiter ging es nach dem Zurücksetzen mit `SendMessage`.
- **Backlog:** Für die nächste Version ist in AppDesign und im Reiselogbuch kein Punkt bereit.

## 2. Ergebnisse der Sitzung 0040

- **AppDesign 5.11.0 und Reiselogbuch 3.68.0 sind veröffentlicht.** Beide Pages-Läufe meldeten ‚success‘.
  - Inhalt: APD-142 Schritt 4 mit APD-148, die AD-Beans `storage` und `backup`. Speichern und Backup liegen jetzt in AppDesign.
  - Entscheidungen:
    - APD-142/J-10: Möglichkeit a.
    - APD-142/J-11: Wortlaut APD-142/W-21 bis W-31 und Bau.
    - APD-142/J-12: Designrichtlinie 15.20 und Reiselogbuch `CLAUDE.md` 3.12.0.
  - Dateien in `arbeit/`:
    - `APD-142 0040 Möglichkeiten backup und storage.md` (Testfall-Liste APD-142/T-21 bis T-37)
    - `APD-142 0040 Wortlaut backup und storage.md`
    - `APD-142 0040 Stand Hilfsagenten.md`
    - `APD-142 0040 Zwischenstand Bau 5.11.0.md`
    - `APD-142 0040 Bericht 5.11.0.md`
- **Prüflauf voll:** 202 Läufe grün in 126:35, **keine Wackler**.
- **Usertest P-138: alles in Ordnung** (Nutzer 12.12.2026, im Fenster). Im Backlog des Reiselogbuchs unter ‚Erledigt‘ eingetragen.
- **Neu im Backlog:** APD-171 (Priorität 3), `lagebild.mjs` holt `main` vorher selbst. In 0040 zeigte das Lagebild zuerst einen veralteten `origin/main`.
- **Nummern:** Die Listen in 0040 beginnen bei APD-142/T-21 bzw. APD-142/W-21. Der Grund: APD-142/T-1 bis T-11 (0037) und APD-142/W-1 bis W-5 (0038) sind schon vergeben.
  - Vor jeder neuen Liste die vergebenen Nummern mit `grep` prüfen (2.4).
- Lagebild: `arbeit/Lagebild 0040.md`.

## 3. Nächster Schritt (für AppDesign 0041)

1. Lagebild mit `node werkzeug/lagebild.mjs 0041`, vorher `git fetch origin main` (APD-171 ist noch offen).
   - Ergänzen aus `get_session`: Modell, Aufwand, Nutzungsgrenze, Autocompact. Mit Kachel (0 Nr. 15).
   - Kein Usertest ist offen, und der Starttext enthält keinen Bauauftrag. Deshalb fragt die Kachel nach dem nächsten Thema.
2. **Empfehlung für das nächste Thema:** APD-142 Schritt 5, die AD-Bean `quicklook` mit `openReport`. Das ist die nächste Stufe in der Reihenfolge APD-142/J-2.
   - Offen ist laut Backlog-Zeile APD-142, ob das PDF quer oder hoch ausgegeben wird: Designrichtlinie 10 verlangt hoch, die App druckt quer. Das muss in die Möglichkeiten.
   - Erster Schritt sind Möglichkeiten mit einer Testfall-Liste, wie in 0037 und 0040. Dafür gibt es keine Bau-Frage.
   - Andere Themen mit Priorität 1 in Klärung: APD-135, APD-136, APD-147, APD-149.
   - Kleinere Punkte mit Priorität 2: die drei Wackler APD-167, APD-168 und APD-169.

## 4. Danach

- Einzeln vorschlagen (‚Ins Backlog übernehmen?‘, 0 Nr. 24). Unverändert aus 0030 Abschnitt 5 (Git-Verlauf `b4cba39`):
  - `.bbar .searchbox` ist ungenutzt.
  - ⓧ bei einer Suche aus nur Leerzeichen.
  - ⌘G / ⇧⌘G.
  - `ablauf-zuletzt-geloescht` über Mitternacht UTC.
  - Prüfung der ‚AD-Bean‘-Zeile ohne `serviceworker.js`.
  - Gegenprobe je Spalte in `checkKatalog`.
  - Befunde aus 0022 und 0023.
- Aus 0034: Haupt-`README.md` Z. 21 und `tests/README.md` Z. 175 beschreiben die Wiederholung noch allgemein.
- Aus 0035: `bean-katalog` prüft den Arbeitsstand `AppDesign/katalog/`, nicht die Fassung der App.
- Aus 0036: `tests/README.md` und das Haupt-`README.md` nennen B (‚übernommen‘, `gruen.json`, `gruen-probe.json`) noch nicht.
- Später (aus 0037, Möglichkeit c): das Gedächtnis des Inhalts (`KEEP_SEL`, `rememberTop`) auf `scrollanchor` umstellen.
- Aus 0039, Hinweise des Hilfsagenten:
  - Wortlaut APD-142/W-4 schärfen (Textgröße).
  - Die Erwartung zur Gegenprobe RLB-129/T-1 im Plan berichtigen.
  - Jede `scrollanchor` registriert einen eigenen `resize`-Hörer.
- Aus 0040:
  - Der Bean-Katalog fordert jetzt dauerhaften Speicher an (steht im CHANGELOG 5.11.0). Prüfen, ob das gewollt ist.
  - WebKit `bausteine-pruefseite`: Der Proxy lehnte 20 Verbindungen zu `pruefseite.test:443` ab, die Prüfung war trotzdem grün. Vermutung: `p.route` fängt sie vorher ab. Klären, ob die Prüfung so sauber ist.

## 5. Arbeitsweise (für jede Sitzung)

- **Lange Läufe:** losgelöst starten (`setsid nohup …`), die Ausgabe geht nach `werkzeug/out/`.
  - Darauf mit einem Wächter warten (`while pgrep …; do sleep 30; done`, `timeout` 7200000).
  - Endet der Wächter nach 2 h, läuft `los` weiter: dann den Wächter neu starten. In 0040 war das einmal nötig.
- **Neustart des Containers:** Er beendet laufende Prozesse.
  - Danach mit `pgrep` und dem Log prüfen.
  - Die Chromium-Verweise neu anlegen (`CLAUDE.md`).
  - `los` derselben Version neu starten. Grüne Ergebnisse werden übernommen (B).
- **Hilfsagent an der Nutzungsgrenze:** Er hält an. Nach dem Zeitpunkt des Zurücksetzens mit `SendMessage` fortsetzen.
- **Prioritäten:** 1. Qualität · 2. Token · 3. Zeit (0 Nr. 31). Jeder Vorschlag nennt die Wirkung auf alle drei.
- **Gesperrte Seite:** `g811141a.github.io` ist aus der Umgebung gesperrt (403). Den Stand prüft `los` über die Pages-Läufe.
- **Nummern:** Testfälle und Wortlaut immer mit dem übergeordneten Punkt schreiben (z. B. APD-142/T-21). Das gilt auch am Zeilenanfang in CHANGELOG- und `arbeit`-Dateien, sonst wird `doku-regeln` rot.

## 6. Neue Vereinbarungen

- Keine neuen Regeln.

## 7. Zuerst lesen

- Diese Datei, die **ganze Zusammenarbeit 3.26.0**, die Überschriften der Designrichtlinien und `node werkzeug/backlog.mjs`.
- Für die Empfehlung:
  - die Zeile APD-142 im Backlog (APD-142/J-2, offene Frage zu Schritt 5);
  - `arbeit/APD-142 0022 Auswertung.md` (Block `quicklook` / `openReport`);
  - Designrichtlinie 10 (Ausgabe).

## 8. Starttext für die neue Sitzung

```
AppDesign 0041 – nächstes Thema

Lies im Repo g811141a/AppDesign zuerst UEBERGABE.md (Branch main), dann die GANZE Zusammenarbeit allgemein (3.26.0), die Überschriften der Designrichtlinien und die Backlog-Köpfe mit node werkzeug/backlog.mjs. Hole g811141a/ReiseLogBuch dazu. Gib das Lagebild mit node werkzeug/lagebild.mjs 0041 (vorher git fetch origin main), ergänzt aus get_session (Modell, Aufwand, Nutzungsgrenze, Autocompact), als eigene Antwort im Chat und als Markdown-Datei, mit Kachel. Es ist kein Usertest offen, und für die nächste Version ist kein Punkt bereit: Frage in der Kachel nach dem nächsten Thema, mit der Empfehlung aus UEBERGABE Abschnitt 3 (APD-142 Schritt 5 quicklook mit openReport, zuerst Möglichkeiten mit Testfall-Liste, darin PDF quer oder hoch). Prioritäten: 1. Qualität, 2. Token, 3. Zeit. Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander, mit 2-h-Erinnerung nach 0 Nr. 30; Fable 5.2 vorerst nicht verwenden.
```

**Name der neuen Sitzung:** ‚AppDesign 0041 – nächstes Thema‘.
