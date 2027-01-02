# Lagebild – AppDesign 0042

**Stand 13.12.2026** · erzeugt mit `node werkzeug/lagebild.mjs 0042`

## Versionen

| Teil | Version | Beleg |
|---|---|---|
| Reiselogbuch | **3.69.0**, lädt Fassung **5.12.0** | `index.html`: `APP_VERSION`, `AD_NEEDED` |
| AppDesign | Arbeitsstand **5.12.0** (`AD_VERSION`), neueste Fassung **5.12.0**; `main` = `0b50d57` (Übergabe an AppDesign 0042 (Sitzung 0041: 5.12.0 gebaut, 1. ); Pages-Lauf (0b50d57) ‚in_progress‘ | `v5/ui.js`, `fassung/`, `git`, `gh api` |
| Reiselogbuch `main` | `a7aca2e` (Reiselogbuch 3.68.0: Usertest P-138 alles in Ordnung) | `git` |
| Zusammenarbeit allgemein | **3.26.0** | Dateikopf |
| `CLAUDE.md` | AppDesign **2.18.0** · Reiselogbuch **3.12.0** | Dateiköpfe |

## Offene Usertests

- ⚠ Offener Usertest Reiselogbuch: | P-139 | 1 | **Reiselogbuch 3.69.0 mit AppDesign 5.12.0 – AD-Beans `highlight`, `longpress`, `liveregion`; Fenster gleitet beim Drehen nicht mehr** (AppDesign APD-135/B-3.3 Schritt 3, APD-167, APD-168, APD-169): P-139/0 Version prüfen, P-139/1 Berühren und langes Drücken einer Kachel (iPad), P-139/2 Smiley entfernen (iPhone), P-139/3 Drehen mit offenem Fenster (iPhone), P-139/4 Feld bei offener Tastatur (iPhone quer); Schritte im CHANGELOG 3.69.0 | prüfen |

## Backlog-Spitze

- **AppDesign – Nächste Version:** Keine Punkte bereit.
- **AppDesign, Priorität 1:** APD-135 Konsolidierung 3 über alle Repos · APD-136 AD-Beans – allgemeine Elemente gekapselt bauen · APD-149 Framework mit Steuer-Bean · APD-142 Allgemeines aus der App nach AppDesign · APD-147 Schneller prüfen
- **AppDesign, Priorität 2:** APD-139, APD-141, APD-150, APD-155, APD-161
- **Reiselogbuch – Nächste Version:** Keine Punkte bereit.
- **Reiselogbuch, Priorität 2:** RLB-134

## Modell, Aufwand, Autocompact, Nutzungsgrenze

- **Modell:** `claude-opus-5-5` (eingestellt `claude-opus-5-5`)
- **Rückfall:** keiner (kein `model_fallback` in der Sitzungsdatei).
- **Aufwand:** eingestellt hoch (`CLAUDE_EFFORT`), tatsächlich hoch 12 von 12.
- `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
- **Autocompact:** an (`CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` = 80 %); Schwelle: `get_session` nennt diesmal keine (0041: 784.000, über der Übergabegrenze 500.000).
- **Nutzungsgrenze:** `allowed_warning`, 7-Tage-Fenster, Zurücksetzen 17.12.2026 07:00 UTC (`get_session`). Sitzungskette Tiefe 6 von 8.

## Auffälligkeiten

- ⚠ Offener Usertest Reiselogbuch:
