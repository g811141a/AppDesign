# Übergabe an die nächste Sitzung

**Stand 10.12.2026** · geschrieben in ‚AppDesign 0031 – APD-142 Schritt 2 `searchfield` veröffentlichen‘. Übergabe nach 0 Nr. 13: Kontext über 220.000 (`messung.mjs`,
‚⚠ Übergabe fällig‘), nach Veröffentlichung und Bericht.
- Die vorige Fassung dieser Datei (AppDesign 0030) steht im Git-Verlauf, Commit `b4cba39`.

## 1. Lagebild

| Teil | Version |
|---|---|
| Reiselogbuch | **3.64.0** veröffentlicht (`main`, `3bbf98a`, Pages success) |
| AppDesign | **5.6.0** veröffentlicht (`main`, `080ddc9`, Pages success) |
| ReiseLogBuch-Import | 1.4.1 laut 0029 (in 0028 bis 0031 nicht geholt) |
| Zusammenarbeit allgemein | 3.22.0 (APD-147/W-1 bis W-5 genehmigt, noch nicht eingetragen – Abschnitt 6) |
| `CLAUDE.md` | AppDesign **2.17.0** · Reiselogbuch **3.11.0** · Import 1.2.0 |

- **Chatnummer:** Die nächste Sitzung heißt **AppDesign 0032 – P-134 und Wackler (APD-157)**, danach kommt 0033.
- **Modell und Aufwand:** 0031 lief mit Opus 5.5 und Aufwand hoch, eingestellt und tatsächlich gleich, ohne `model_fallback`; `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
  Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander, mit 2-h-Erinnerung (0 Nr. 30); Fable 5.2 vorerst nicht verwenden.
- **Nutzungsgrenze:** 7-Tage-Fenster, Status Warnung (`allowed_warning`), Rücksetzung 10.12.2026 07:00 UTC laut Stand 06.12. – in 0032 neu lesen.
- **Sitzungskette:** 0031 hatte Tiefe 4 von 8 und startet 0032 selbst.
- **Hooks:** keine eigenen; nur der Stop-Hook der Umgebung (`stop-hook-git-check.sh`).
- **Offene Usertests:** **P-134** (Reiselogbuch 3.64.0 · AppDesign 5.6.0), Testfälle P-134/0 bis P-134/3 im CHANGELOG des Reiselogbuchs und in
  `arbeit/APD-142 0031 Bericht 5.6.0.md`. Rückmeldung in 0032 zuerst einholen (0 Nr. 22).

## 2. Ergebnisse der Sitzung 0031

- **Veröffentlicht:** AppDesign 5.6.0 und Reiselogbuch 3.64.0 (APD-142 Schritt 2, AD-Bean `searchfield`). Bericht mit Apple-Review und P-134: `arbeit/APD-142 0031 Bericht 5.6.0.md`.
- **Prüfläufe:** Lauf 3 (4 gleichzeitig, 87:34 min) rot an `ablauf-markierung-menues`, `ablauf-blatt (iPhone)`, `hig (Text 23)` (alle WebKit); Lauf 4 mit
  `los --app reiselogbuch --jobs 3`: **alle 202 Läufe grün in 129:01 min**.
- **Befund:** `hig (Text 23)` in WebKit ist mit 4 gleichzeitigen Browsern auch bei 3.63.0 mit dessen eigenen Prüfdateien rot (6 von 6), allein und mit 3 gleichzeitig
  grün (5 von 5). Die anderen roten Prüfungen sind allein und unter Last grün (gegen 3.64.0 und `main`). Ursache der Wackler: Volllast + feste Wartezeiten.
- **Analyse und Entscheidungen** (Nutzer 10.12.2026, im Fenster): `arbeit/APD-147 0031 Prüflauf Analyse und Maßnahmen.md`; Backlog APD-147 und APD-157 ergänzt.
  Reihenfolge: **F** (Warten auf den Zustand an den vier Wacklern, APD-157) → **A** (rote Läufe sofort allein wiederholen, Meldepflicht) → **B** (grüne Ergebnisse
  wiederverwenden) → E/G erst messen → D2 (GitHub Actions) zurückgestellt; D1 verworfen.
- **Wortlaut genehmigt** (im Fenster): APD-147/W-1 Prioritäten (0 Nr. 31 neu), APD-147/W-2 höchstens Kerne − 1 gleichzeitig (0 Nr. 2), APD-147/W-3 Messen nach einer Bewegung (0 Nr. 1),
  APD-147/W-4 Kein blinder Neustart (0 Nr. 2), APD-147/W-5 Fehlverhalten der Prüfungen (0 Nr. 1); dazu mit F zu bauen: `los` bricht den dritten Start nach zwei roten Läufen ab,
  solange die Ursachen-Datei fehlt. Wortlaut: `arbeit/APD-147 0031 Wortlaut Regeln.md`.

## 3. Nächster Schritt (für AppDesign 0032)

1. Lagebild mit Kachel (0 Nr. 15); Rückmeldung zu **P-134** einholen (ohne Empfehlung, 2.1).
2. Bis APD-147/W-2 im Werkzeug gilt: **jeder `los` mit `--jobs 3`**.
3. **F (APD-157)** klären: Möglichkeiten, Testfall-Liste (vier Wackler, Gegenproben), dazu APD-147/W-1 bis W-5 in die Zusammenarbeit 3.23.0 und die Absicherung von APD-147/W-4 in
   `veroeffentlichen.mjs` (Selbsttest); Bau-Frage (0 Nr. 21) – Bau mit Hilfsagent (0 Nr. 30).
4. Priorität von APD-147 fragen (Empfehlung 1) und von APD-166 (Empfehlung 3) – 0 Nr. 24.
5. Danach A, dann B (Wortlaut je mit dem Bau, 0 Nr. 29).

## 4. Danach

- APD-142 Schritt 3 `scrollanchor` (Priorität 1); RLB-134 (Priorität 2).
- Einzeln vorschlagen (‚Ins Backlog übernehmen?‘, 0 Nr. 24) – unverändert aus 0030 Abschnitt 5 (Git-Verlauf `b4cba39`): `.bbar .searchbox` ungenutzt · ⓧ bei nur
  Leerzeichen · ⌘G / ⇧⌘G · `ablauf-zuletzt-geloescht` über Mitternacht UTC · Prüfung ‚AD-Bean‘-Zeile ohne `serviceworker.js` · Gegenprobe je Spalte in `checkKatalog` ·
  Wackler `bean-katalog (presentation)`, `bausteine-pruefseite (titel-oben)` · Befunde aus 0022 und 0023.
- `CLAUDE.md` ‚voll ~75 min‘ ist veraltet (zuletzt 87:34 mit 4, 129:01 mit 3 gleichzeitig) – mit APD-147/W-2 nach 0 Nr. 29 anpassen.

## 5. Arbeitsweise (aus 0031, für jede Sitzung)

- Lange Läufe losgelöst starten (`setsid nohup …`) und mit einem Wächter (`while pgrep …; do sleep 30; done`, höchstens 120 min) warten; still warten, keine Zwischenschritte.
- Prioritäten 1. Qualität · 2. Token · 3. Zeit; jeder Vorschlag nennt die Wirkung auf alle drei.

## 6. Neue Vereinbarungen

- APD-147/W-1 bis W-5 genehmigt, **noch nicht** in der Zusammenarbeit – mit F eintragen (Abschnitt 3).

## 7. Zuerst lesen

- Diese Datei, die **ganze Zusammenarbeit 3.22.0**, die Überschriften der Designrichtlinien und `node werkzeug/backlog.mjs`.
- Für das Thema: `arbeit/APD-147 0031 Wortlaut Regeln.md`, `arbeit/APD-147 0031 Prüflauf Analyse und Maßnahmen.md`, `node werkzeug/backlog.mjs APD-157`.

## 8. Starttext für die neue Sitzung

In der Sitzung müssen **AppDesign** und **ReiseLogBuch** verfügbar sein.

```
AppDesign 0032 – P-134 und Wackler (APD-157)

Lies im Repo g811141a/AppDesign zuerst UEBERGABE.md (Branch main), dann die GANZE Zusammenarbeit allgemein (3.22.0), die Überschriften der Designrichtlinien und die Backlog-Köpfe mit node werkzeug/backlog.mjs. Prüfe Modell und Aufwand (get_session, Sitzungsdatei, CLAUDE_CODE_EFFORT_LEVEL) und Hooks. Hole g811141a/ReiseLogBuch dazu. Gib das Lagebild als eigene Antwort (im Chat und als Markdown-Datei) mit Kachel und hole die Rückmeldung zu Usertest P-134 ein. Danach: F an den vier Wacklern (APD-157) klären – Möglichkeiten, Testfall-Liste, Wortlaut APD-147/W-1 bis W-5 (genehmigt, arbeit/APD-147 0031 Wortlaut Regeln.md) eintragen, Bau-Frage. Jeder los mit --jobs 3. Prioritäten: 1. Qualität, 2. Token, 3. Zeit. Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander, mit 2-h-Erinnerung nach 0 Nr. 30; Fable 5.2 vorerst nicht verwenden.
```

**Name der neuen Sitzung:** ‚AppDesign 0032 – P-134 und Wackler (APD-157)‘.
