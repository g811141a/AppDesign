# Lagebild – AppDesign 0052

**Stand 19.12.2026** · erzeugt mit `node werkzeug/lagebild.mjs 0052`

## Versionen

| Teil | Version | Beleg |
|---|---|---|
| Reiselogbuch | **3.71.0**, lädt Fassung **5.14.0** | `index.html`: `APP_VERSION`, `AD_NEEDED` |
| AppDesign | Arbeitsstand **5.14.0** (`AD_VERSION`), neueste Fassung **5.14.0**; `main` = `facf565` (Übergabe 0051: lokale Nummern mit Elternnummer (doku-regeln)); Pages-Lauf (facf565) ‚success‘ | `v5/ui.js`, `fassung/`, `git`, `gh api` |
| Reiselogbuch `main` | `6a1f658` (Backlog: RLB-137 entschieden – mit AppDesign APD-149 Schritt) | `git` |
| Zusammenarbeit allgemein | **3.27.0** | Dateikopf |
| `CLAUDE.md` | AppDesign **2.18.0** · Reiselogbuch **3.13.0** | Dateiköpfe |

## Offene Usertests

- ⚠ Offener Usertest Reiselogbuch: | P-142 | 1 | **Reiselogbuch 3.71.0 mit AppDesign 5.14.0 – Menüs, Fenster, Sprechblasen und Meldungen über einen Stapel** (AppDesign APD-149 Schritt 1): P-142/0 Version prüfen, P-142/1 Mehr-Menü der Seitenleiste (iPad), P-142/2 Fenster aus dem Menü (iPad und iPhone), P-142/3 Kontextmenü an einem Reiselogbuch (iPad), P-142/4 Meldung nach dem Teilen (iPad), P-142/5 Messmodus über die Versionszeile (iPhone) – jeweils ‚wie vorher‘; Schritte im CHANGELOG 3.71.0. **Rückmeldung (19.12.2026, Sitzung AppDesign 0050): /0 bis /3 und /5 ok, /4 nicht ok** – Teilen während des Teilen-Menüs nicht blau → RLB-137 | prüfen |

## Backlog-Spitze

- **AppDesign – Nächste Version:** 2 Punkte bereit. APD-179 Vorarbeit und selbständige Übergabe · APD-177 Zusammenarbeit 0 Nr. 25: vor den Möglichkeiten im Bean-Katalog nachsehen
- **AppDesign, Priorität 1:** APD-135 Konsolidierung 3 über alle Repos · APD-136 AD-Beans – allgemeine Elemente gekapselt bauen · APD-149 Framework mit Steuer-Bean · APD-142 Allgemeines aus der App nach AppDesign · APD-147 Schneller prüfen
- **AppDesign, Priorität 2:** APD-139, APD-141, APD-155, APD-161, APD-173, APD-174, APD-175
- **Reiselogbuch – Nächste Version:** Keine Punkte bereit.
- **Reiselogbuch, Priorität 1:** RLB-137 P-142/4: Teilen ist nicht blau, solange das Teilen-Menü des Systems offen ist
- **Reiselogbuch, Priorität 2:** RLB-134, RLB-135

## Modell, Aufwand, Autocompact, Nutzungsgrenze

- **Modell:** `claude-opus-5-5` (eingestellt `claude-opus-5-5`)
- **Rückfall:** keiner (kein `model_fallback` in der Sitzungsdatei).
- **Aufwand:** eingestellt hoch (`CLAUDE_EFFORT`), tatsächlich hoch 53 von 53.
- `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
- **Autocompact:** an (`CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` = 92 %); Schwelle (aus get_session ergänzen).
- **Nutzungsgrenze, Schwelle:** (aus get_session ergänzen)

## Auffälligkeiten

- ⚠ Offener Usertest Reiselogbuch:
