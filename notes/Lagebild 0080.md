# Lagebild – AppDesign 0080

**Stand 31.12.2026** · erzeugt mit `node werkzeug/lagebild.mjs 0080`

## Versionen

| Teil | Version | Beleg |
|---|---|---|
| Reiselogbuch | **3.83.0** (ruht bis Etappe 4) | Merge `c85842b` auf `main` |
| AppDesign | Arbeitsstand **5.27.0** (`AD_VERSION`), neueste Fassung **5.27.0**; `main` = `12c608d` (Merge vorbereitung-5.27.0: AppDesign 5.27.0); Pages-Lauf (12c608d) ‚success‘ | `v5/ui.js`, `fassung/`, `git`, `gh api` |
| Zusammenarbeit allgemein | **3.36.0** | Dateikopf |
| `CLAUDE.md` | AppDesign **2.21.0** | Dateiköpfe |

## Offene Usertests

- **Keine** (AppDesign: ‚Auf iPad und iPhone prüfen: keine‘).

## Backlog-Spitze

- **AppDesign – Nächste Version:** 0 Punkte bereit.
- **AppDesign, Priorität 1:** APD-149 Framework mit Steuer-Bean · APD-202 Mehrere Apps unter derselben Adresse · APD-147 Schneller prüfen · APD-136 AD-Beans – allgemeine Elemente gekapselt bauen · APD-142 Allgemeines aus der App nach AppDesign
- **AppDesign, Priorität 2:** APD-204, APD-205, APD-206

## Modell, Aufwand, Autocompact, Nutzungsgrenze

- **Modell:** `claude-opus-5-6` (eingestellt `claude-opus-5-6`)
- **Rückfall:** keiner (kein `model_fallback` in der Sitzungsdatei).
- **Aufwand:** eingestellt hoch (`CLAUDE_EFFORT`), tatsächlich hoch 15 von 15.
- `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
- **Automatisches Zusammenfassen:** aus (autoCompactEnabled), Bremse an der Arbeitsgrenze eingerichtet; mit get_session bestätigen (`autocompact_state`), wenn es den Wert nennt.
- **Zweite Sicherung:** Der Hook `PreCompact` lehnt jedes automatische Zusammenfassen ab.
- **Nutzungsgrenze, Schwelle:** `get_session` nennt beide in dieser Sitzung nicht. Arbeitsgrenze laut `messung.mjs`: 500.000 Token. Kette: Tiefe 5 von 8.

## Auffälligkeiten

- keine
