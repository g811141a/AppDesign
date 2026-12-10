# Übergabe an die nächste Sitzung

**Stand 10.12.2026** · geschrieben in ‚AppDesign 0032 – P-134 und Wackler (APD-157)‘. Übergabe nach 0 Nr. 13: Kontext über 200.000 (`messung.mjs`,
‚⚠ Übergabe fällig‘; der Chat wurde einmal automatisch verdichtet), nach Veröffentlichung, Bericht und Rückmeldung zu P-135.
- Die vorige Fassung dieser Datei (AppDesign 0031) steht im Git-Verlauf, Commit `04765c9`.

## 1. Lagebild

| Teil | Version |
|---|---|
| Reiselogbuch | **3.65.0** veröffentlicht (`main`, `0ec6d4d`, Pages success), lädt Fassung 5.7.0 |
| AppDesign | **5.7.0** veröffentlicht (`main`, `b9563e2`, Pages success) |
| ReiseLogBuch-Import | 1.4.1 laut 0029 (in 0028 bis 0032 nicht geholt) |
| Zusammenarbeit allgemein | **3.23.0** (APD-147/W-1 bis W-5 eingetragen: 0 Nr. 1, 0 Nr. 2, 0 Nr. 31 neu) |
| `CLAUDE.md` | AppDesign **2.17.0** · Reiselogbuch **3.11.0** · Import 1.2.0 |

- **Chatnummer:** Die nächste Sitzung heißt **AppDesign 0033 – Prüfen schneller A (APD-147)**, danach kommt 0034.
- **Modell und Aufwand:** 0032 lief mit Opus 5.5 und Aufwand hoch, eingestellt und tatsächlich gleich (`last_served_model` gleich), `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
  Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander, mit 2-h-Erinnerung (0 Nr. 30); Fable 5.2 vorerst nicht verwenden.
- **Nutzungsgrenze:** am 10.12. 16:15 UTC Status ‚allowed‘ (5-Stunden-Fenster), keine Mehrnutzung – in 0033 neu lesen.
- **Sitzungskette:** 0032 hatte Tiefe 5 von 8 und startet 0033 selbst.
- **Hooks:** keine eigenen; nur der Stop-Hook der Umgebung (`stop-hook-git-check.sh`).
- **Offene Usertests:** keine. P-134 und P-135 sind ‚alles ok‘ (Nutzer 10.12.2026, im Fenster).

## 2. Ergebnisse der Sitzung 0032

- **P-134:** alles ok → Erledigt im Backlog des Reiselogbuchs.
- **F (APD-157) gebaut**, Möglichkeit a ‚zentral und gezielt‘ (Nutzer im Fenster); Bau mit einem Hilfsagenten. Unterlagen:
  `arbeit/APD-157 0032 Möglichkeiten und Testfall-Liste.md` (APD-157/T-1 bis T-12), `arbeit/APD-157 0032 Bau-Frage.md`, `arbeit/APD-157 0032 Stand Hilfsagenten.md`.
  - **Ursache belegt:** Unter Volllast listet WebKit die Wachs-Animation des Menüs als `finished`, gemalt ist aber noch ein Zwischenbild.
  - `tests/pruefe.mjs`: `ANIMATION_ACTIVE` in `ruhe()` (beendete, noch gelistete Animation ohne fill gilt als laufend), `rotateTo` wartet auf die neue Größe.
  - `tests/hig.mjs`: `measurePage` misst alle Grundregeln im selben Bild, höchstens 3 Versuche in `measure()`.
  - Reiselogbuch: feste Pausen ersetzt – `ablauf-markierung-menues` alle 16, `ablauf-drehen-iphone` 8 von 9.
  - `tests/lauf.mjs`: `--jobs` standardmäßig Kerne − 1 (APD-147/W-2; hier 4 Kerne → 3).
  - `werkzeug/veroeffentlichen.mjs`: nach zwei roten Prüfläufen derselben Version bricht `los` ab, bis eine eingecheckte `arbeit/* Ursache Prüflauf.md` die Version nennt (APD-147/W-4).
- **Prüflauf:** Stufe voll, **alle 202 Läufe grün in 124:21 min** (3 gleichzeitig), ohne roten Lauf. Vorher 7 von 8 rot bei `ablauf-markierung-menues` unter Last, danach 0 von 5.
- **Bericht** mit Apple-Review und P-135: `arbeit/APD-157 0032 Bericht 5.7.0.md`. **P-135:** alles ok.
- **Prioritäten** (im Fenster): APD-147 → 1, APD-166 → 3.
- **Neu im Backlog** (im Fenster, Priorität vorläufig 2 – in 0033 fragen, 0 Nr. 24):
  - **APD-167** `ablauf-blatt (iPhone)` APD-151/M-9 wackelt in WebKit unter Last (1 von 5; Vorschlag: Sprung auf die Bildzeit beziehen).
  - **APD-168** `ablauf-drehen-iphone` APD-129/M-12 wackelt in Chromium (auch allein, auch alt; Ursache unklar).

## 3. Nächster Schritt (für AppDesign 0033)

1. Lagebild mit Kachel (0 Nr. 15). Kein offener Usertest.
2. Priorität von APD-167 und APD-168 fragen (Empfehlung je 2, 0 Nr. 24).
3. **A (APD-147)** klären: rote Läufe sofort allein wiederholen, Meldepflicht – Möglichkeiten, Testfall-Liste, Wortlaut mit dem Bau (0 Nr. 29), Bau-Frage (0 Nr. 21).
   Grundlage: `arbeit/APD-147 0031 Prüflauf Analyse und Maßnahmen.md` und `node werkzeug/backlog.mjs APD-147`.
4. Danach **B** (grüne Ergebnisse wiederverwenden), dann E/G erst messen; D2 zurückgestellt.

## 4. Danach

- APD-142 Schritt 3 `scrollanchor` (Priorität 1); RLB-134 (Priorität 2).
- `CLAUDE.md` ‚voll ~75 min‘ ist veraltet (zuletzt 124:21 und 129:01 mit 3 gleichzeitig); dort steht auch noch kein Hinweis auf den neuen Standard
  `--jobs` = Kerne − 1 – mit Wortlaut-Freigabe anpassen (0 Nr. 29).
- Einzeln vorschlagen (‚Ins Backlog übernehmen?‘, 0 Nr. 24) – unverändert aus 0030 Abschnitt 5 (Git-Verlauf `b4cba39`): `.bbar .searchbox` ungenutzt · ⓧ bei nur
  Leerzeichen · ⌘G / ⇧⌘G · `ablauf-zuletzt-geloescht` über Mitternacht UTC · Prüfung ‚AD-Bean‘-Zeile ohne `serviceworker.js` · Gegenprobe je Spalte in `checkKatalog` ·
  Wackler `bean-katalog (presentation)`, `bausteine-pruefseite (titel-oben)` · Befunde aus 0022 und 0023.

## 5. Arbeitsweise (für jede Sitzung)

- Lange Läufe losgelöst starten (`setsid nohup …`) und mit einem Wächter (`while pgrep …; do sleep 30; done`) warten; ein voller Lauf dauert über 120 min – den Wächter
  dann neu starten. Still warten, keine Zwischenschritte.
- `los` braucht `--jobs 3` nicht mehr ausdrücklich (Standard Kerne − 1); bei 4 Kernen gleich.
- Prioritäten 1. Qualität · 2. Token · 3. Zeit (0 Nr. 31); jeder Vorschlag nennt die Wirkung auf alle drei.
- `g811141a.github.io` ist aus der Umgebung gesperrt (403); den Stand der Seite prüft `los` über die Pages-Läufe, die echte Seite der Nutzer mit /0.

## 6. Neue Vereinbarungen

- Keine offenen; APD-147/W-1 bis W-5 stehen seit 3.23.0 in der Zusammenarbeit.

## 7. Zuerst lesen

- Diese Datei, die **ganze Zusammenarbeit 3.23.0**, die Überschriften der Designrichtlinien und `node werkzeug/backlog.mjs`.
- Für das Thema: `arbeit/APD-147 0031 Prüflauf Analyse und Maßnahmen.md`, `node werkzeug/backlog.mjs APD-147`.

## 8. Starttext für die neue Sitzung

In der Sitzung müssen **AppDesign** und **ReiseLogBuch** verfügbar sein.

```
AppDesign 0033 – Prüfen schneller A (APD-147)

Lies im Repo g811141a/AppDesign zuerst UEBERGABE.md (Branch main), dann die GANZE Zusammenarbeit allgemein (3.23.0), die Überschriften der Designrichtlinien und die Backlog-Köpfe mit node werkzeug/backlog.mjs. Prüfe Modell und Aufwand (get_session, Sitzungsdatei, CLAUDE_CODE_EFFORT_LEVEL) und Hooks. Hole g811141a/ReiseLogBuch dazu. Gib das Lagebild als eigene Antwort (im Chat und als Markdown-Datei) mit Kachel; kein offener Usertest. Frage die Priorität von APD-167 und APD-168 (Empfehlung je 2). Danach A aus APD-147 klären (rote Läufe sofort allein wiederholen, Meldepflicht) – Möglichkeiten, Testfall-Liste, Wortlaut mit dem Bau, Bau-Frage; danach B. Prioritäten: 1. Qualität, 2. Token, 3. Zeit. Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander, mit 2-h-Erinnerung nach 0 Nr. 30; Fable 5.2 vorerst nicht verwenden.
```

**Name der neuen Sitzung:** ‚AppDesign 0033 – Prüfen schneller A (APD-147)‘.
