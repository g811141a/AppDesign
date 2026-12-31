# Lagebild – AppDesign 0044

**Stand 18.12.2026** · erzeugt mit `node werkzeug/lagebild.mjs 0044`

## Versionen

| Teil | Version | Beleg |
|---|---|---|
| Reiselogbuch | **3.69.1**, lädt Fassung **5.12.1** | `index.html`: `APP_VERSION`, `AD_NEEDED` |
| AppDesign | Arbeitsstand **5.12.1** (`AD_VERSION`), neueste Fassung **5.12.1**; `main` = `c996888` (Übergabe 0043 → 0044 und Bericht 5.12.1 / 3.69.1 (Usertest P); Pages-Lauf (c996888) ‚in_progress‘ (nur Doku-Commit der Übergabe) | `v5/ui.js`, `fassung/`, `git`, `gh api` |
| Reiselogbuch `main` | `1ed735a` (Merge vorbereitung-3.69.1: Reiselogbuch 3.69.1) | `git` |
| Zusammenarbeit allgemein | **3.27.0** | Dateikopf |
| `CLAUDE.md` | AppDesign **2.18.0** · Reiselogbuch **3.12.0** | Dateiköpfe |

## Offene Usertests

- ⚠ Offener Usertest Reiselogbuch: | P-140 | 1 | **Reiselogbuch 3.69.1 mit AppDesign 5.12.1 – gewählte Kachel behält mit offenem Kontextmenü ihre Farben** (Rückmeldung P-139/1, AppDesign R-7.1): P-140/0 Version prüfen, P-140/1 Gewählte Kachel mit Kontextmenü (iPad); Schritte im CHANGELOG 3.69.1 | prüfen |

## Backlog-Spitze

- **AppDesign – Nächste Version:** Keine Punkte bereit.
- **AppDesign, Priorität 1:** APD-135 Konsolidierung 3 über alle Repos · APD-136 AD-Beans – allgemeine Elemente gekapselt bauen · APD-149 Framework mit Steuer-Bean · APD-142 Allgemeines aus der App nach AppDesign · APD-147 Schneller prüfen
- **AppDesign, Priorität 2:** APD-139, APD-141, APD-150, APD-155, APD-161, APD-173
- **Reiselogbuch – Nächste Version:** Keine Punkte bereit.
- **Reiselogbuch, Priorität 2:** RLB-134, RLB-135

## Modell, Aufwand, Autocompact, Nutzungsgrenze

- **Modell:** `claude-opus-5-5` (eingestellt `claude-opus-5-5`)
- **Rückfall:** keiner (kein `model_fallback` in der Sitzungsdatei).
- **Aufwand:** eingestellt hoch (`CLAUDE_EFFORT`), tatsächlich hoch 14 von 14.
- `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
- **Autocompact:** an (`CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` = 92 %). `get_session` liefert diesmal kein `autocompact_state` (keine Schwelle), nur `context_usage.max_tokens` = 400.000. **Vermutung:** gilt der Prozentsatz für diese 400.000, liegt die Schwelle bei etwa 368.000 – unter der Übergabegrenze von 500.000 (0 Nr. 13). Empfehlung: nichts ändern; eine Zusammenfassung meldet `messung.mjs` ohnehin mit ‚⚠ Übergabe fällig‘, dann wird übergeben.
- **Nutzungsgrenze:** ‚allowed‘ im 5-h-Fenster, keine Überziehung; Rücksetzung 18.12.2026 06:10 UTC (07:10 Uhr) (`get_session`, `rate_limit_info`).
- **Sitzungskette:** Tiefe 8 von 8 (`get_session`, `lineage`) – diese Sitzung kann 0045 voraussichtlich nicht selbst starten; dann neuer Chat mit dem Starttext (2.5).
- **Kontext:** 120.145 (`messung.mjs`).

## Auffälligkeiten

- ⚠ Offener Usertest Reiselogbuch: **P-140** (Testfälle unten).
- ⚠ Autocompact-Schwelle aus `get_session` nicht ablesbar (siehe oben, Vermutung ≈ 368.000).
- ⚠ Sitzungskette an der Grenze (Tiefe 8 von 8).

## Usertest P-140 – Testfälle (wörtlich aus `arbeit/0043 Bericht 5.12.1.md`)

Bitte zuerst die App neu starten. Link der App: https://g811141a.github.io/ReiseLogBuch/ – bitte in der **App vom Home-Bildschirm**, zuerst die App ganz schließen und neu öffnen.

**P-140/0 – Version prüfen**
1. Auf iPhone und iPad die App ganz schließen (vom unteren Rand nach oben wischen und wegschieben) und mit Netz neu öffnen; steht danach noch die alte Version da, die App noch einmal ganz schließen und neu öffnen.
2. In der Startliste (iPhone) bzw. Seitenleiste (iPad) ‚Reiselogbücher‘ oben auf ‚…‘ (Mehr) tippen.
3. Erwartet auf beiden Geräten: unten grau ‚Reiselogbuch · Version 3.69.1 · erstellt am … · AppDesign 5.12.1‘ und kein Fenster ‚Neue Version wird geladen‘. Automatisch geprüft in `version-regeln`.

**P-140/1 – Gewählte Kachel mit Kontextmenü (iPad)**
1. iPad quer, hell; in der Seitenleiste ‚Reiselogbücher‘ ein Reiselogbuch antippen, so dass seine Kachel blau ist.
2. Diese blaue Kachel gedrückt halten, bis ihr Kontextmenü offen ist. Erwartet: Titel und kleiner Text der Kachel bleiben weiß und gut lesbar, die Kachel bleibt blau.
3. Das Menü schließen (daneben tippen). Erwartet: Die Kachel sieht aus wie vorher. Dasselbe in dunkel. Automatisch geprüft in `ablauf-beruehren` (P-139/F-1 bis P-139/F-3).

Bitte zuerst alle Testfälle des Usertests prüfen – neue Punkte setze ich erst um, wenn der Usertest erledigt und gefundene Fehler beseitigt sind.
