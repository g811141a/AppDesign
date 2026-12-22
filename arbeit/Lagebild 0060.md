# Lagebild – AppDesign 0060

**Stand 22.12.2026** · erzeugt mit `node werkzeug/lagebild.mjs 0060`

## Versionen

| Teil | Version | Beleg |
|---|---|---|
| Reiselogbuch | **3.73.0**, lädt Fassung **5.16.0** | `index.html`: `APP_VERSION`, `AD_NEEDED` |
| AppDesign | Arbeitsstand **5.16.0** (`AD_VERSION`), neueste Fassung **5.16.0**; `main` = `7b00269` (Übergabe 0054 → 0055 (Bau 5.16.0); Backlog: Entscheidungen d); Pages-Lauf (7b00269) ‚success‘ | `v5/ui.js`, `fassung/`, `git`, `gh api` |
| Reiselogbuch `main` | `0a6b1c7` (Backlog: P-143 geprüft – alles ok) | `git` |
| Zusammenarbeit allgemein | **3.29.0** | Dateikopf |
| `CLAUDE.md` | AppDesign **2.19.0** · Reiselogbuch **3.13.0** | Dateiköpfe |

## Offene Usertests

- ⚠ Offener Usertest Reiselogbuch: | P-144 | 2 | **Usertest Reiselogbuch 3.73.0 / AppDesign 5.16.0** – P-144/0 ‚Version prüfen‘ (App 3.73.0, AppDesign 5.16.0) auf iPad und iPhone, P-144/1 ‚Pfeil über der Tastatur am iPhone quer‘, P-144/2 ‚Pfeil zu einem langen Text‘ (AppDesign APD-161). Schritte: `CHANGELOG.md` 3.73.0 | prüfen |

## Backlog-Spitze

- **AppDesign – Nächste Version:** 0 Punkte bereit.
- **AppDesign, Priorität 1:** APD-135 Konsolidierung 3 über alle Repos · APD-136 AD-Beans – allgemeine Elemente gekapselt bauen · APD-142 Allgemeines aus der App nach AppDesign · APD-147 Schneller prüfen · APD-149 Framework mit Steuer-Bean
- **AppDesign, Priorität 2:** APD-139, APD-141, APD-155, APD-161
- **Reiselogbuch – Nächste Version:** 0 Punkte bereit.
- **Reiselogbuch, Priorität 2:** RLB-134, RLB-135

## Modell, Aufwand, Autocompact, Nutzungsgrenze

- **Modell:** `claude-opus-5-6` (eingestellt `claude-opus-5-6`)
- **Rückfall:** keiner (kein `model_fallback` in der Sitzungsdatei).
- **Aufwand:** eingestellt hoch (`CLAUDE_EFFORT`), tatsächlich hoch 48 von 48.
- `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
- **Autocompact:** an (`CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` = 92 %); Arbeitsgrenze 331.200 (messung.mjs).
- **Nutzungsgrenze, Schwelle:** Fünf-Stunden-Grenze ‚allowed‘, Rücksetzung 22.12.2026 um 02:50 UTC (get_session). Sitzungskette: Tiefe 5 von 8

## Auffälligkeiten

- ⚠ Offener Usertest Reiselogbuch:
