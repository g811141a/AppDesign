# Übergabe an die nächste Sitzung

**Stand 11.12.2026** · geschrieben in ‚AppDesign 0036 – Prüfen schneller entscheiden (APD-147)‘. Übergabe nach 0 Nr. 13: `messung.mjs` zeigte
‚⚠ Übergabe fällig‘ nach der Veröffentlichung von AppDesign 5.9.0 und dem Bericht.
- Die vorige Fassung dieser Datei (AppDesign 0035) steht im Git-Verlauf, Commit `538d930`.

## 1. Lagebild

| Teil | Version |
|---|---|
| Reiselogbuch | **3.66.0** veröffentlicht, lädt weiter die Fassung 5.8.0 (heben nur nach Rückfrage) |
| AppDesign | **5.9.0** veröffentlicht (`main`, `f9c8ce9`, Pages ‚success‘); danach auf `main` nur Bericht, Backlog und diese Übergabe |
| ReiseLogBuch-Import | **1.4.1** (in 0036 nicht geholt) |
| Zusammenarbeit allgemein | **3.25.0** |
| `CLAUDE.md` | AppDesign **2.18.0** · Reiselogbuch **3.11.0** · Import 1.2.0 |

- **Chatnummer:** Die nächste Sitzung heißt **AppDesign 0037 – Nächstes Thema wählen**, danach kommt 0038.
- **Modell und Aufwand:** 0036 lief mit Opus 5.5 und Aufwand hoch, eingestellt und tatsächlich gleich, kein Rückfall, `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
  Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander, mit 2-h-Erinnerung (0 Nr. 30). Fable 5.2 vorerst nicht verwenden.
- **Sitzungskette:** 0036 hatte Tiefe 0 von 8 und startet 0037 selbst mit `create_session` (Starttext Abschnitt 8). In der Übergabe 0035 stand ‚Der Nutzer öffnet …‘ nur wegen Tiefe 8 von 8 – den Satz bei jeder Übergabe nach der aktuellen Tiefe schreiben.
- **Hooks:** keine eigenen, nur SessionStart- und Stop-Hook der Umgebung.
- **Offene Usertests:** keine.
- **Nutzungsgrenze:** in 0037 neu lesen.

## 2. Ergebnisse der Sitzung 0036

- **APD-147 entschieden** (`arbeit/APD-147 0036 Entscheidung B E Ausmustern.md`):
  - B Variante a: grüne Ergebnisse nur innerhalb derselben Version wiederverwenden.
  - E zurückgestellt, bis B läuft. Danach über B Variante b (über Versionen) entscheiden.
  - Kein Ausmustern doppelter App-Prüfungen; nach B neu bewerten.
- **Wortlaut APD-147/W-6 und W-7 freigegeben** (`arbeit/APD-147 0036 B Wortlaut.md`), jetzt in Zusammenarbeit 3.25.0, 0 Nr. 2 ‚Grüne Ergebnisse gelten weiter‘.
- **Gebaut mit AppDesign 5.9.0:** Möglichkeit 1 ‚Lesespur‘ (`arbeit/APD-147 0036 B Möglichkeiten und Testfall-Liste.md`, APD-147/T-13 bis T-28).
  - `tests/read-trace.mjs` (neu), `tests/lauf.mjs` mit `tests/out/gruen.json` und `--gruen-uebernehmen` (nur `los`).
  - Probe-Prüflauf: `gruen.json` wird als `tests/out/gruen-probe.json` im App-Repo gesichert.
- **Bewährt im echten Fall:** Der erste `los` brach beim Neustart des Containers ab. Der zweite brauchte für alle 202 Läufe 69:34; 89 davon wurden übernommen.
- **Lücke gefunden und behoben:** `los` hätte die liegengebliebene Kopie gelöscht, ohne ihre grünen Ergebnisse zu sichern. Behoben, mit Testfall
  ‚APD-147/T-28 nach Abbruch‘ und Gegenprobe.
- **Wackler** `ablauf-fenster (Text 53) · webkit` (R-4.5 APD-151/M-8 `#fPlace` bei offener Tastatur): neu im Backlog als **APD-169** (Priorität 2).
- Bericht: `arbeit/APD-147 0036 Bericht 5.9.0.md`. Lokaler Zweig `vorbereitung-5.9.0` gelöscht; auf GitHub bleibt er (403).

## 3. Nächster Schritt (für AppDesign 0037)

1. Lagebild mit Kachel (0 Nr. 15). Kein offener Usertest.
2. **Nächstes Thema mit dem Nutzer wählen** (im Fenster, je mit Wirkung auf Qualität, Token und Zeit). Meine Empfehlung: **APD-142 Schritt 3 `scrollanchor`**
   (Priorität 1).
   - Weitere Kandidaten: APD-147 E bzw. B Variante b (erst sinnvoll, wenn B in einigen `los`-Läufen Zahlen geliefert hat), RLB-134,
     APD-167, APD-168, APD-169 (je Priorität 2).
3. Danach Möglichkeiten mit Testfall-Liste (0 Nr. 1, 25); bauen nur nach Bau-Frage (0 Nr. 21).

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
- Neu aus 0036, einzeln vorschlagen: `tests/README.md` und Haupt-`README.md` nennen B (‚übernommen‘, `gruen.json`, `gruen-probe.json`) noch nicht.
  Nicht geprüft, ob ein Absatz fehlt.

## 5. Arbeitsweise (für jede Sitzung)

- Lange Läufe losgelöst starten (`setsid nohup …`), Ausgabe in `werkzeug/out/`, mit einem Wächter (`while pgrep …; do sleep 30; done`, `timeout` 7200000) warten.
- **Neustart des Containers:** Er beendet laufende Prozesse. Danach mit `pgrep` und dem Log prüfen; `los` derselben Version einfach neu starten – grüne Ergebnisse
  werden übernommen (B). Vorher die Prüfumgebung prüfen (Playwright 1.56.1 in `ReiseLogBuch/tests/node_modules`, Chromium-Verweise 1194 → 1243).
- Prioritäten 1. Qualität · 2. Token · 3. Zeit (0 Nr. 31); jeder Vorschlag nennt die Wirkung auf alle drei.
- `g811141a.github.io` ist aus der Umgebung gesperrt (403); den Stand prüft `los` über die Pages-Läufe, die echte Seite der Nutzer mit /0.

## 6. Neue Vereinbarungen

- Zusammenarbeit 3.25.0: 0 Nr. 2 ‚Grüne Ergebnisse gelten weiter‘ (APD-147/W-6, W-7).

## 7. Zuerst lesen

- Diese Datei, die **ganze Zusammenarbeit 3.25.0**, die Überschriften der Designrichtlinien und `node werkzeug/backlog.mjs`.
- Erst wenn das Thema gewählt ist: der Backlog-Punkt (`node werkzeug/backlog.mjs APD-142`) und seine Arbeitsdateien.

## 8. Starttext für die neue Sitzung

Erste Nachricht der neuen Sitzung (Claude startet sie mit `create_session`; scheitert das, öffnet der Nutzer einen neuen Chat in derselben Umgebung und fügt ein):

```
AppDesign 0037 – Nächstes Thema wählen

Lies im Repo g811141a/AppDesign zuerst UEBERGABE.md (Branch main), dann die GANZE Zusammenarbeit allgemein (3.25.0), die Überschriften der Designrichtlinien und die Backlog-Köpfe mit node werkzeug/backlog.mjs. Prüfe Modell und Aufwand (get_session, Sitzungsdatei, CLAUDE_CODE_EFFORT_LEVEL) und Hooks. Hole g811141a/ReiseLogBuch dazu. Gib das Lagebild als eigene Antwort (im Chat und als Markdown-Datei) mit Kachel; kein offener Usertest. Danach mit mir das nächste Thema wählen (UEBERGABE Abschnitt 3; deine Empfehlung APD-142 Schritt 3 scrollanchor) – je mit Wirkung auf Qualität, Token und Zeit; keine Regeländerung ohne Wortlaut und Ja, kein Bau ohne Bau-Frage. Prioritäten: 1. Qualität, 2. Token, 3. Zeit. Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander, mit 2-h-Erinnerung nach 0 Nr. 30; Fable 5.2 vorerst nicht verwenden.
```

**Name der neuen Sitzung:** ‚AppDesign 0037 – Nächstes Thema wählen‘.
