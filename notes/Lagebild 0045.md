# Lagebild – AppDesign 0045

**Stand 18.12.2026** · erzeugt mit `node werkzeug/lagebild.mjs 0045`

## Versionen

| Teil | Version | Beleg |
|---|---|---|
| Reiselogbuch | **3.69.1**, lädt Fassung **5.12.1** | `index.html`: `APP_VERSION`, `AD_NEEDED` |
| AppDesign | Arbeitsstand **5.12.1** (`AD_VERSION`), neueste Fassung **5.12.1**; `main` = `b174dec` (Übergabe 0044: Nummer mit Elternnummer (APD-135/B-3.3)); Pages-Lauf (b174dec) ‚success‘ | `v5/ui.js`, `fassung/`, `git`, `gh api` |
| Reiselogbuch `main` | `579a2ad` (Backlog: RLB-136 Gegenprobe bedienung:esc (bereit, Möglichke) | `git` |
| Zusammenarbeit allgemein | **3.27.0** | Dateikopf |
| `CLAUDE.md` | AppDesign **2.18.0** · Reiselogbuch **3.12.0** | Dateiköpfe |

## Offene Usertests

- **Keine** (AppDesign und Reiselogbuch: ‚Auf iPad und iPhone prüfen: keine‘).

## Backlog-Spitze

- **AppDesign – Nächste Version:** Keine Punkte bereit.
- **AppDesign, Priorität 1:** APD-135 Konsolidierung 3 über alle Repos · APD-136 AD-Beans – allgemeine Elemente gekapselt bauen · APD-149 Framework mit Steuer-Bean · APD-142 Allgemeines aus der App nach AppDesign · APD-147 Schneller prüfen
- **AppDesign, Priorität 2:** APD-139, APD-141, APD-150, APD-155, APD-161, APD-173
- **Reiselogbuch – Nächste Version:** 1 Punkt bereit. RLB-136 Gegenprobe `bedienung:esc` prüft nichts
- **Reiselogbuch, Priorität 2:** RLB-134, RLB-135

## Modell, Aufwand, Autocompact, Nutzungsgrenze

- **Modell:** ⚠ **Sonnet 5.5** (`claude-sonnet-5-5`, Angabe der Sitzung selbst). UEBERGABE 0044: 0044 lief mit **Opus 5.5, Aufwand hoch**. Die neue Sitzung hat das Modell also nicht übernommen.
- **Aufwand:** nicht lesbar – `get_session` gibt es in dieser Umgebung nicht (Werkzeugsuche ohne Treffer), die Sitzungsdatei fehlt, `CLAUDE_CODE_EFFORT_LEVEL` ist ungesetzt.
- **Autocompact:** an (`CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` = 80 %, `lagebild.mjs`). ⚠ UEBERGABE 0044 nannte 92 %. Die Schwelle in Token ist nicht ablesbar (kein `get_session`).
- **Nutzungsgrenze:** nicht lesbar (kein `get_session`).
- **Kontextstand:** `node werkzeug/messung.mjs` meldet ‚keine Sitzungsdaten gefunden‘ – kein Wert, nichts geschätzt.
- **Hilfsagenten:** nach der Vereinbarung nur Opus 5.5, Aufwand hoch, einzeln nacheinander; Fable 5.2 nicht.

## Auffälligkeiten

- ⚠ Modell Sonnet 5.5 statt Opus 5.5 (Aufwand unbekannt).
- ⚠ `get_session` fehlt: Aufwand, Nutzungsgrenze, Autocompact-Schwelle und Kontextstand sind nicht belegt.
- ⚠ Autocompact 80 % laut Umgebung, 92 % laut UEBERGABE 0044.
- Der Backlog-Eintrag APD-135 ist hinter 5.12.1 zurück (siehe `arbeit/APD-135 0045 Schritt 4 Möglichkeiten.md`, Abschnitt 1).
