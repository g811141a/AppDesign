# Lagebild – AppDesign 0038 – scrollanchor Wortlaut und Bau

**Stand 11.12.2026**

## Versionen

| Teil | Version | Beleg |
|---|---|---|
| Reiselogbuch | **3.66.0**, lädt Fassung **5.8.0** | `index.html`: `APP_VERSION`, `fassung/5.8.0/` |
| AppDesign | **5.9.0** veröffentlicht; `main` = `8e41480` (Übergabe 0038), Pages-Lauf dazu ‚in Arbeit‘ | `backlog.mjs`, `git`, Pages-API |
| Zusammenarbeit allgemein | **3.25.0** | Dateikopf |
| `CLAUDE.md` | AppDesign **2.18.0** · Reiselogbuch **3.11.0** | Dateiköpfe |
| ReiseLogBuch-Import | nicht geholt (nicht nötig) | – |

## Offene Usertests

- **Keine** (AppDesign und Reiselogbuch: ‚Auf iPad und iPhone prüfen: keine‘).

## Backlog-Spitze

- **Nächste Version:** in beiden Repos keine Punkte bereit.
- **AppDesign, Priorität 1:** APD-135 Konsolidierung 3 · APD-136 AD-Beans · **APD-142 Allgemeines nach AppDesign** (nächster Schritt 3 `scrollanchor`, Entscheidung APD-142/J-8: Möglichkeit a) · APD-147 Schneller prüfen · APD-148 `backup` · APD-149 Steuer-Bean.
- **AppDesign, Priorität 2:** APD-139, APD-141, APD-150, APD-155, APD-161, APD-167, APD-168, APD-169.
- **Reiselogbuch:** RLB-134 (2) Quartierliste, RLB-6 (3).

## Modell, Aufwand, Hooks, Nutzungsgrenze

- **Modell:** Opus 5.5 (`claude-opus-5-5`) – eingestellt, aktuell und zuletzt bedient gleich; kein Rückfall (kein `model_fallback`-Eintrag in der Sitzungsdatei).
- **Aufwand:** eingestellt **hoch** (`get_session`), tatsächlich **hoch** (15 von 15 Modell-Aufrufen in der Sitzungsdatei); `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
- **Hooks:** keine eigenen; in `launcher-settings.json` nur der **Stop-Hook** der Umgebung (`stop-hook-git-check.sh`).
- **Nutzungsgrenze:** Fünf-Stunden-Fenster, Status ‚erlaubt‘, keine Überziehung; Rücksetzung 11.12.2026 13:20 MEZ.
- **Sitzungskette:** Tiefe 2 von 8.
- **Prüfumgebung:** 4 Kerne (Standard `--jobs` 3); Playwright für die Prüfungen richte ich erst vor dem Bau ein.

## Nächster Schritt (Auftrag aus dem Starttext)

APD-142 Schritt 3 `scrollanchor` nach APD-142/J-8:

1. Schnittstelle festlegen und Wortlaut (Designrichtlinie 15 Liste der AD-Beans, 15.4, 13; Katalogdatei als Entwurf) – alt und neu in Datei und Chat, dann Ja/Nein.
2. Bau-Frage: AppDesign 5.10.0 mit Reiselogbuch 3.67.0, Stufe voll; Bau durch einen Hilfsagenten (Opus 5.5, Aufwand hoch, 2-h-Erinnerung).

| Wirkung | |
|---|---|
| Qualität | + Lage der Seitenleiste einmal in AppDesign gekapselt und geprüft; Vorlage und jede weitere App erben sie |
| Token | mittel: Ist-Stand lesen, Wortlaut, danach Hilfsagent für den Bau |
| Zeit | diese Sitzung: Wortlaut; Bau mit vollem Prüflauf (rund 130 min laut `CLAUDE.md`, mit übernommenen Ergebnissen kürzer) |
