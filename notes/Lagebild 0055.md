# Lagebild – AppDesign 0055

**Stand 21.12.2026** · erzeugt mit `node werkzeug/lagebild.mjs 0055`

## Versionen

| Teil | Version | Beleg |
|---|---|---|
| Reiselogbuch | **3.72.0**, lädt Fassung **5.15.0** | `index.html`: `APP_VERSION`, `AD_NEEDED` |
| AppDesign | Arbeitsstand **5.15.0** (`AD_VERSION`), neueste Fassung **5.15.0**; `main` = `7b00269` (Übergabe 0054 → 0055 (Bau 5.16.0); Backlog: Entscheidungen d); Pages-Lauf (7b00269) ‚success‘ | `v5/ui.js`, `fassung/`, `git`, `gh api` |
| Reiselogbuch `main` | `0a6b1c7` (Backlog: P-143 geprüft – alles ok) | `git` |
| Zusammenarbeit allgemein | **3.28.0** | Dateikopf |
| `CLAUDE.md` | AppDesign **2.18.0** · Reiselogbuch **3.13.0** | Dateiköpfe |

## Offene Usertests

- **Keine** (AppDesign und Reiselogbuch: ‚Auf iPad und iPhone prüfen: keine‘).

## Backlog-Spitze

- **AppDesign – Nächste Version:** 2 Punkte bereit (APD-171, APD-174 – Werkzeuge Lagebild und Messung; Bau-Frage in der nächsten Sitzung). APD-171 `lagebild.mjs` holt `main` vorher selbst · APD-174 `messung.mjs` und `lagebild.mjs` melden ‚in dieser Umgebung nicht messbar‘
- **AppDesign, Priorität 1:** APD-135 Konsolidierung 3 über alle Repos · APD-136 AD-Beans – allgemeine Elemente gekapselt bauen · APD-142 Allgemeines aus der App nach AppDesign · APD-147 Schneller prüfen · APD-149 Framework mit Steuer-Bean
- **AppDesign, Priorität 2:** APD-139, APD-141, APD-155, APD-161, APD-173, APD-175
- **Reiselogbuch – Nächste Version:** 0 Punkte bereit.
- **Reiselogbuch, Priorität 2:** RLB-134, RLB-135

## Modell, Aufwand, Autocompact, Nutzungsgrenze

- **Modell:** `claude-opus-5-6` (eingestellt `claude-opus-5-6`)
- **Rückfall:** keiner (kein `model_fallback` in der Sitzungsdatei).
- **Aufwand:** eingestellt hoch (`CLAUDE_EFFORT`), tatsächlich hoch 9 von 9.
- `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
- **Autocompact:** an (`CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` = 92 %); Fenster 400.000, Arbeitsgrenze **331.200** (`messung.mjs`).
- **Nutzungsgrenze** (`get_session`): Fünf-Stunden-Grenze ‚allowed‘, Rücksetzung 22.12.2026 03:50 MEZ; zur Sieben-Tage-Grenze steht dort nichts.
- **Sitzungskette** (`lineage`): Tiefe 0 von 8 – ich kann die nächste Sitzung wieder selbst starten.

## Auffälligkeiten

- Das Modell ist jetzt `claude-opus-5-6`; die Übergabe nannte `claude-opus-5-5`. Aufwand hoch wie bisher.
