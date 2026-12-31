# Lagebild – AppDesign 0076

**Stand 25.12.2026** · erzeugt mit `node werkzeug/lagebild.mjs 0076`

## Versionen

| Teil | Version | Beleg |
|---|---|---|
| Reiselogbuch | **3.83.0**, lädt Fassung **5.26.0** | `index.html`: `APP_VERSION`, `AD_NEEDED` |
| AppDesign | Arbeitsstand **5.27.0** (`AD_VERSION`), neueste Fassung **5.27.0**; `main` = `12c608d` (Merge vorbereitung-5.27.0: AppDesign 5.27.0); Pages-Lauf (12c608d) ‚success‘ | `v5/ui.js`, `fassung/`, `git`, `gh api` |
| Reiselogbuch `main` | `c85842b` (Merge vorbereitung-3.83.0: Reiselogbuch 3.83.0) | `git` |
| Zusammenarbeit allgemein | **3.33.0** | Dateikopf |
| `CLAUDE.md` | AppDesign **2.21.0** · Reiselogbuch **3.13.0** | Dateiköpfe |

## Offene Usertests

Keiner. P-158 steht im Backlog des Reiselogbuchs noch auf ‚prüfen‘, ist aber **alles ok** (Nutzer 25.12.2026, Sitzung AppDesign 0074, im Fenster; `UEBERGABE.md` auf `vorarbeit-prio1`). Eingetragen wird es mit der nächsten Version des Reiselogbuchs. P-147, P-148, P-154 und P-155 sind geprüft, das Werkzeug listet sie trotzdem.

## Backlog-Spitze

- **AppDesign – Nächste Version:** 0 Punkte bereit.
- **AppDesign, Priorität 1:** APD-149 Framework mit Steuer-Bean · APD-202 Mehrere Apps unter derselben Adresse · APD-147 Schneller prüfen · APD-136 AD-Beans – allgemeine Elemente gekapselt bauen · APD-142 Allgemeines aus der App nach AppDesign
- **AppDesign, Priorität 2:** APD-204
- **Reiselogbuch – Nächste Version:** 0 Punkte bereit.

## Modell, Aufwand, Autocompact, Nutzungsgrenze

- **Modell:** `claude-opus-5-6` (eingestellt `claude-opus-5-6`)
- **Rückfall:** keiner (kein `model_fallback` in der Sitzungsdatei).
- **Aufwand:** eingestellt hoch (`CLAUDE_EFFORT`), tatsächlich hoch 57 von 57.
- `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
- **Autocompact:** an (`CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` = 92 %); Kontextfenster 1.000.000, daraus 920.000; Arbeitsgrenze 500.000.
- **Nutzungsgrenze:** in Ordnung (`allowed`, `get_session`).

## Auffälligkeiten

- Keine, die eine Entscheidung braucht.
