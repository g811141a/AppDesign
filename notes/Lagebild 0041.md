# Lagebild – AppDesign 0041

**Stand 12.12.2026** · erzeugt mit `node werkzeug/lagebild.mjs 0041`

## Versionen

| Teil | Version | Beleg |
|---|---|---|
| Reiselogbuch | **3.68.0**, lädt Fassung **5.11.0** | `index.html`: `APP_VERSION`, `AD_NEEDED` |
| AppDesign | Arbeitsstand **5.11.0** (`AD_VERSION`), neueste Fassung **5.11.0**; `main` = `981d2c5` (Übergabe an AppDesign 0041 (Sitzung 0040: 5.11.0 veröffentli); Pages-Lauf (981d2c5) ‚success‘ | `v5/ui.js`, `fassung/`, `git`, `gh api` |
| Reiselogbuch `main` | `a7aca2e` (Reiselogbuch 3.68.0: Usertest P-138 alles in Ordnung) | `git` |
| Zusammenarbeit allgemein | **3.26.0** | Dateikopf |
| `CLAUDE.md` | AppDesign **2.18.0** · Reiselogbuch **3.12.0** | Dateiköpfe |

## Offene Usertests

- **Keine** (AppDesign und Reiselogbuch: ‚Auf iPad und iPhone prüfen: keine‘).

## Backlog-Spitze

- **AppDesign – Nächste Version:** Keine Punkte bereit.
- **AppDesign, Priorität 1:** APD-135 Konsolidierung 3 über alle Repos · APD-136 AD-Beans – allgemeine Elemente gekapselt bauen · APD-149 Framework mit Steuer-Bean · APD-142 Allgemeines aus der App nach AppDesign · APD-147 Schneller prüfen
- **AppDesign, Priorität 2:** APD-139, APD-141, APD-150, APD-155, APD-161, APD-167, APD-168, APD-169
- **Reiselogbuch – Nächste Version:** Keine Punkte bereit.
- **Reiselogbuch, Priorität 2:** RLB-134

## Modell, Aufwand, Autocompact, Nutzungsgrenze

- **Modell:** `claude-opus-5-5` (eingestellt `claude-opus-5-5`)
- **Rückfall:** keiner (kein `model_fallback` in der Sitzungsdatei).
- **Aufwand:** eingestellt hoch (`CLAUDE_EFFORT`), tatsächlich hoch 12 von 12.
- `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
- **Autocompact:** an (`CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` = 80 %, Kontextfenster laut `get_session` 1.000.000). `get_session` liefert diesmal keinen `autocompact_state`, die Schwelle ist daher nicht belegt; 0040 meldete 784.000. Beides liegt über der Übergabegrenze 500.000 – keine Empfehlung.
- **Nutzungsgrenze:** ‚erlaubt‘ (5-h-Fenster, keine Überziehung), Zurücksetzen 13.12.2026 00:10 UTC (`get_session`, `rate_limit_info`).
- **Sitzungskette:** Tiefe 5 von 8 (`get_session`).
- **Kontext:** 118.769 (`messung.mjs`).

## Auffälligkeiten

- keine

## Nächstes Thema (Startfrage, 0 Nr. 19)

Kein Usertest offen, für die nächste Version ist kein Punkt bereit.

- **a) APD-142 Schritt 5 (Empfohlen):** AD-Bean `quicklook` mit `openReport` – nächste Stufe in der Reihenfolge APD-142/J-2. Zuerst Möglichkeiten mit Testfall-Liste, darin die offene Frage PDF quer oder hoch (Designrichtlinie 10 verlangt hoch, die App druckt quer). Keine Bau-Frage in diesem Schritt.
  - Qualität: setzt die begonnene Reihe fort, klärt einen bekannten Widerspruch vor dem Bau.
  - Token: mittel – Lesen von Auswertung 0022, Designrichtlinie 10 und dem Code der App.
  - Zeit: eine Arbeitsdatei, kein Prüflauf.
- **b) Ein anderes Thema mit Priorität 1:** APD-135, APD-136, APD-147 oder APD-149.
- **c) Die drei Wackler (Priorität 2):** APD-167, APD-168, APD-169.
- **Reiselogbuch:** RLB-134 (Priorität 2), Quartierliste.

