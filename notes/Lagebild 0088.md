# Lagebild – AppDesign 0088

**Stand 01.01.2027** · erzeugt mit `node tools/lagebild.mjs 0088`

## Versionen

| Teil | Version | Beleg |
|---|---|---|
| Reiselogbuch | nicht geholt | – |
| AppDesign | Arbeitsstand **5.27.0** (`AD_VERSION`), neueste Fassung **5.27.0**; `main` = `12c608d` (Merge vorbereitung-5.27.0: AppDesign 5.27.0); Pages-Lauf (12c608d) ‚success‘ | `v5/ui.js`, `fassung/`, `git`, `gh api` |
| Zusammenarbeit allgemein | **3.36.0** | Dateikopf |
| `CLAUDE.md` | AppDesign **2.21.0** | Dateiköpfe |

## Offene Usertests

- **Keine** (AppDesign: ‚Auf iPad und iPhone prüfen: keine‘).

## Backlog-Spitze

- **AppDesign – Nächste Version:** 0 Punkte bereit.
- **AppDesign, Priorität 1:** APD-149 Framework mit Steuer-Bean · APD-202 Mehrere Apps unter derselben Adresse · APD-147 Schneller prüfen · APD-136 AD-Beans – allgemeine Elemente gekapselt bauen · APD-142 Allgemeines aus der App nach AppDesign
- **AppDesign, Priorität 2:** APD-204, APD-205, APD-206, APD-207, APD-208, APD-209, APD-210

## Modell, Aufwand, Autocompact, Nutzungsgrenze

- **Modell:** `claude-opus-5-6` (eingestellt `claude-opus-5-6`)
- **Rückfall:** keiner (kein `model_fallback` in der Sitzungsdatei).
- **Aufwand:** eingestellt hoch (`CLAUDE_EFFORT`), tatsächlich hoch 12 von 12.
- `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
- **Automatisches Zusammenfassen:** aus (autoCompactEnabled), Bremse an der Arbeitsgrenze eingerichtet; mit get_session bestätigen (`autocompact_state`), wenn es den Wert nennt.
- **Zweite Sicherung:** Der Hook `PreCompact` lehnt jedes automatische Zusammenfassen ab.
- **Nutzungsgrenze, Schwelle:** (aus get_session ergänzen)

## Auffälligkeiten

- keine
