# Lagebild – AppDesign 0047

**Stand 18.12.2026** · erzeugt mit `node werkzeug/lagebild.mjs 0047`

## Versionen

| Teil | Version | Beleg |
|---|---|---|
| Reiselogbuch | **3.70.0**, lädt Fassung **5.13.0** | `index.html`: `APP_VERSION`, `AD_NEEDED` |
| AppDesign | Arbeitsstand **5.13.0** (`AD_VERSION`), neueste Fassung **5.13.0**; `main` = `e1f60f9` (Übergabe 0046: Bau 5.13.0 / 3.70.0 umgesetzt und vorgeprüft ); Pages-Lauf (e1f60f9) ‚queued‘ | `v5/ui.js`, `fassung/`, `git`, `gh api` |
| Reiselogbuch `main` | `579a2ad` (Backlog: RLB-136 Gegenprobe bedienung:esc (bereit, Möglichke) | `git` |
| Zusammenarbeit allgemein | **3.27.0** | Dateikopf |
| `CLAUDE.md` | AppDesign **2.18.0** · Reiselogbuch **3.12.0** | Dateiköpfe |

## Offene Usertests

- **Keine** (AppDesign und Reiselogbuch: ‚Auf iPad und iPhone prüfen: keine‘).

## Backlog-Spitze

- **AppDesign – Nächste Version:** Keine Punkte bereit.
- **AppDesign, Priorität 1:** APD-135 Konsolidierung 3 über alle Repos · APD-136 AD-Beans – allgemeine Elemente gekapselt bauen · APD-149 Framework mit Steuer-Bean · APD-142 Allgemeines aus der App nach AppDesign · APD-147 Schneller prüfen
- **AppDesign, Priorität 2:** APD-139, APD-141, APD-150, APD-155, APD-161, APD-173, APD-174, APD-175
- **Reiselogbuch – Nächste Version:** 1 Punkt bereit. RLB-136 Gegenprobe `bedienung:esc` prüft nichts
- **Reiselogbuch, Priorität 2:** RLB-134, RLB-135

## Modell, Aufwand, Autocompact, Nutzungsgrenze

- **Modell:** `claude-opus-5-5` (eingestellt `claude-opus-5-5`)
- **Rückfall:** keiner (kein `model_fallback` in der Sitzungsdatei).
- **Aufwand:** eingestellt hoch (`CLAUDE_EFFORT`), tatsächlich hoch 20 von 20.
- `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
- **Autocompact:** an (`CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` = 92 %); Schwelle (aus get_session ergänzen).
- **Nutzungsgrenze, Schwelle:** (aus get_session ergänzen)

## Auffälligkeiten

- keine
