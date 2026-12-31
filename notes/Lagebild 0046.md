# Lagebild – AppDesign 0046

**Stand 18.12.2026** · erzeugt mit `node werkzeug/lagebild.mjs 0046`

## Versionen

| Teil | Version | Beleg |
|---|---|---|
| Reiselogbuch | **3.69.1**, lädt Fassung **5.12.1** | `index.html`: `APP_VERSION`, `AD_NEEDED` |
| AppDesign | Arbeitsstand **5.12.1** (`AD_VERSION`), neueste Fassung **5.12.1**; `main` = `657bc91` (Übergabe 0045: Bau 5.13.0 / 3.70.0 in AppDesign 0046 (Umgebu); Pages-Lauf (657bc91) ‚success‘ | `v5/ui.js`, `fassung/`, `git`, `gh api` |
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
- **Aufwand:** eingestellt hoch (`CLAUDE_EFFORT`), tatsächlich hoch 14 von 14.
- `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
- **Autocompact:** an (`CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` = 92 %). `get_session` nennt kein `autocompact_state`, aber das Kontextfenster: `max_tokens` 400.000 → Schwelle rechnerisch etwa 368.000 Token. ⚠ Sie liegt **unter** der Übergabe-Grenze 500.000 (0 Nr. 13): Die Sitzung wird vorher zusammengefasst. Empfehlung: Umsetzung im Hilfsagenten (ist so beauftragt) und Hauptsitzung knapp halten; nach einer Zusammenfassung meldet `messung.mjs` ‚⚠ Übergabe fällig‘.
- **Nutzungsgrenze:** Fünf-Stunden-Grenze, Status ‚allowed‘, keine Überziehung; nächste Rücksetzung 18.12.2026 12:20 UTC (`rate_limit_info.resetsAt` aus `get_session`).
- **Umgebung:** ‚anthropic_cloud‘, 4 Kerne (Standard `--jobs` 3); **WebKit vorhanden** (`/opt/pw-browsers/webkit-2215`), Chromium 1243 (Verweise auf 1194 nach `CLAUDE.md` nötig).

## Auffälligkeiten

- ⚠ Autocompact-Schwelle (etwa 368.000) unter der Übergabe-Grenze (500.000), siehe oben.
