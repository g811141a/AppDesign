# Übergabe an die nächste Sitzung

**Stand 12.12.2026** · geschrieben in ‚AppDesign 0039 – scrollanchor Bau 5.10.0‘. Übergabe nach 0 Nr. 13: Das Thema ist abgeschlossen (5.10.0 veröffentlicht,
Bericht gegeben, Usertest P-137 ok), und die Sitzung wurde zusammengefasst (`messung.mjs`: ‚⚠ Übergabe fällig‘). Kontext 125.354.
- Die vorige Fassung dieser Datei (AppDesign 0038) steht im Git-Verlauf, Commit `4a41632`.

## 1. Lagebild

| Teil | Version |
|---|---|
| Reiselogbuch | **3.67.0** veröffentlicht (Commit `fe8dd6d`), lädt Fassung 5.10.0 |
| AppDesign | **5.10.0** veröffentlicht (Commit `b569c7e`). Danach auf `main` nur Backlog, Bericht und diese Übergabe |
| ReiseLogBuch-Import | **1.4.1** (seit 0036 nicht geholt) |
| Zusammenarbeit allgemein | **3.26.0** |
| `CLAUDE.md` | AppDesign **2.18.0** · Reiselogbuch **3.11.0** · Import 1.2.0 |

- **Chatnummer:** Die nächste Sitzung heißt **AppDesign 0040 – nächstes Thema**, danach kommt 0041.
- **Modell und Aufwand:** 0039 lief mit Opus 5.5 und Aufwand hoch, eingestellt und tatsächlich gleich, kein Rückfall, `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
- **Sitzungskette:** 0039 hat Tiefe 3 von 8 und startet 0040 selbst mit `create_session` (Starttext in Abschnitt 8).
- **Autocompact:** an, Schwelle 784.000. Sie liegt über der Grenze für die Übergabe (500.000), deshalb keine Empfehlung.
- **Hooks:** keine eigenen, nur der Stop-Hook der Umgebung.
- **Offene Usertests:** keine. P-137 ist ok (Nutzer 12.12.2026, im Fenster).
- **Nutzungsgrenze:** zuletzt ‚erlaubt‘. In 0040 neu lesen.
- **Backlog:** Für die nächste Version ist in AppDesign und im Reiselogbuch kein Punkt bereit.

## 2. Ergebnisse der Sitzung 0039

- **AppDesign 5.10.0 und Reiselogbuch 3.67.0 sind veröffentlicht**, beide Pages-Läufe meldeten ‚success‘.
  - APD-142 Schritt 3: AD-Bean `scrollanchor`.
  - APD-170: Zusammenarbeit 3.26.0, `messung.mjs` mit 500.000, das neue Werkzeug `werkzeug/lagebild.mjs`.
  - Gebaut vom Hilfsagenten: `arbeit/APD-142 0039 Stand Hilfsagenten.md`.
  - Bericht: `arbeit/APD-142 0039 Bericht 5.10.0.md`.
- **Prüflauf voll:** 202 Läufe grün in 137:43. Zwei Wackler, beide schon bekannt und im Backlog ergänzt:
  - APD-168: `ablauf-drehen-iphone` · Chromium.
  - APD-167: `ablauf-blatt (iPhone)` · WebKit.
- **Usertest P-137: alles in Ordnung** (Nutzer 12.12.2026, im Fenster). Im Backlog des Reiselogbuchs unter ‚Erledigt‘ eingetragen.
- **Hinweise des Hilfsagenten** (im Bericht):
  - APD-142/W-4 ist nicht ganz genau: Eine geänderte Textgröße löst `resize` ohne `turning` aus. Das Ergebnis ist dasselbe.
  - In 0 Nr. 25 ist ein Punkt nach ‚die Empfehlung zuerst‘ dazugekommen.
  - Die Gegenprobe zu RLB-129/T-1 machte RLB-129/T-6 rot statt RLB-129/T-1.
  - Diese drei kommen nicht von selbst ins Backlog. Sie werden nach 0 Nr. 24 einzeln vorgeschlagen (Abschnitt 4).
- Lagebild: `arbeit/Lagebild 0039.md`.

## 3. Nächster Schritt (für AppDesign 0040)

1. Lagebild mit `node werkzeug/lagebild.mjs 0040`, ergänzen aus `get_session` (Nutzungsgrenze, Autocompact), mit Kachel (0 Nr. 15). Kein Usertest ist offen,
   und der Starttext enthält keinen Bauauftrag. Deshalb fragt die Kachel nach dem nächsten Thema.
2. **Empfehlung für das nächste Thema:** APD-142 Schritt 4, die AD-Beans `backup` und `storage`.
   - Das ist die nächste Stufe in der Reihenfolge APD-142/J-2. Ab Schritt 4 gilt dort Priorität 2.
   - APD-148 (‚AD-Bean `backup` – alle Backup-Funktionen in AppDesign‘, Priorität 1) überschneidet sich damit.
   - Erster Schritt sind Möglichkeiten mit einer Testfall-Liste, wie in 0037 für `scrollanchor`. Dafür gibt es keine Bau-Frage.
   - Andere Themen mit Priorität 1 in Klärung: APD-135, APD-136, APD-147, APD-149.
   - Kleinere Punkte mit Priorität 2: die drei Wackler APD-167, APD-168 und APD-169.

## 4. Danach

- Einzeln vorschlagen (‚Ins Backlog übernehmen?‘, 0 Nr. 24) – unverändert aus 0030 Abschnitt 5 (Git-Verlauf `b4cba39`):
  - `.bbar .searchbox` ist ungenutzt.
  - ⓧ bei einer Suche aus nur Leerzeichen.
  - ⌘G / ⇧⌘G.
  - `ablauf-zuletzt-geloescht` über Mitternacht UTC.
  - Prüfung der ‚AD-Bean‘-Zeile ohne `serviceworker.js`.
  - Gegenprobe je Spalte in `checkKatalog`.
  - Befunde aus 0022 und 0023.
- Aus 0034: Haupt-`README.md` Z. 21 und `tests/README.md` Z. 175 beschreiben die Wiederholung noch allgemein.
- Aus 0035: `bean-katalog` prüft den Arbeitsstand `AppDesign/katalog/`, nicht die Fassung der App.
- Aus 0036: `tests/README.md` und Haupt-`README.md` nennen B (‚übernommen‘, `gruen.json`, `gruen-probe.json`) noch nicht.
- Später (aus 0037, Möglichkeit c): das Gedächtnis des Inhalts (`KEEP_SEL`, `rememberTop`) auf `scrollanchor` umstellen. Die Bean läuft jetzt.
- Aus 0039: die drei Hinweise des Hilfsagenten (Abschnitt 2).
  - Wortlaut APD-142/W-4 schärfen (Textgröße).
  - Die Erwartung zur Gegenprobe RLB-129/T-1 im Plan berichtigen.
  - Jede Bean registriert einen eigenen `resize`-Hörer. Das ist für mehrere Listen auf einer Seite zu prüfen.

## 5. Arbeitsweise (für jede Sitzung)

- Lange Läufe losgelöst starten (`setsid nohup …`), Ausgabe nach `werkzeug/out/`. Darauf mit einem Wächter warten (`while pgrep …; do sleep 30; done`, `timeout` 7200000).
  Endet der Wächter nach 2 h, läuft `los` weiter: Dann den Wächter neu starten.
- **Neustart des Containers:** beendet laufende Prozesse. Danach mit `pgrep` und dem Log prüfen. Die Chromium-Verweise neu anlegen (`CLAUDE.md`).
  `los` derselben Version neu starten, grüne Ergebnisse werden übernommen (B).
- Prioritäten: 1. Qualität · 2. Token · 3. Zeit (0 Nr. 31). Jeder Vorschlag nennt die Wirkung auf alle drei.
- `g811141a.github.io` ist aus der Umgebung gesperrt (403). Den Stand prüft `los` über die Pages-Läufe.
- Nummern von Testfällen und Wortlaut immer mit dem übergeordneten Punkt schreiben (z. B. APD-142/T-10). Sonst wird `doku-regeln` rot (APD-78/S-1, S-2).

## 6. Neue Vereinbarungen

- Keine neuen. APD-170 steht seit 5.10.0 in der Zusammenarbeit 3.26.0: Übergabe nach dem Thema, die Grenze 500.000 und das Lagebild per Werkzeug.

## 7. Zuerst lesen

- Diese Datei, die **ganze Zusammenarbeit 3.26.0**, die Überschriften der Designrichtlinien und `node werkzeug/backlog.mjs`.
- Für die Empfehlung: die Zeilen APD-142 (APD-142/J-2) und APD-148 im Backlog, sowie `arbeit/APD-142 0022 Auswertung.md` (Blöcke `backup` und `storage`).

## 8. Starttext für die neue Sitzung

```
AppDesign 0040 – nächstes Thema

Lies im Repo g811141a/AppDesign zuerst UEBERGABE.md (Branch main), dann die GANZE Zusammenarbeit allgemein (3.26.0), die Überschriften der Designrichtlinien und die Backlog-Köpfe mit node werkzeug/backlog.mjs. Hole g811141a/ReiseLogBuch dazu. Gib das Lagebild mit node werkzeug/lagebild.mjs 0040, ergänzt aus get_session (Modell, Aufwand, Nutzungsgrenze, Autocompact), als eigene Antwort im Chat und als Markdown-Datei, mit Kachel. Es ist kein Usertest offen, und für die nächste Version ist kein Punkt bereit: Frage in der Kachel nach dem nächsten Thema, mit der Empfehlung aus UEBERGABE Abschnitt 3 (APD-142 Schritt 4 backup und storage zusammen mit APD-148, zuerst Möglichkeiten mit Testfall-Liste). Prioritäten: 1. Qualität, 2. Token, 3. Zeit. Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander, mit 2-h-Erinnerung nach 0 Nr. 30; Fable 5.2 vorerst nicht verwenden.
```

**Name der neuen Sitzung:** ‚AppDesign 0040 – nächstes Thema‘.
