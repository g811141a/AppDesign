# Lagebild – AppDesign 0039 – scrollanchor Bau 5.10.0

**Stand 11.12.2026**

## Versionen

| Teil | Version | Beleg |
|---|---|---|
| Reiselogbuch | **3.66.0**, lädt Fassung **5.8.0** | `index.html`: `APP_VERSION`, `fassung/5.8.0/` |
| AppDesign | **5.9.0** veröffentlicht (`AD_VERSION`); `main` = `dd944eb` (Übergabe 0039), Pages-Lauf dazu ‚in Arbeit‘ | `backlog.mjs`, `v5/ui.js`, `git`, Pages-API |
| Zusammenarbeit allgemein | **3.25.0** | Dateikopf |
| `CLAUDE.md` | AppDesign **2.18.0** · Reiselogbuch **3.11.0** | Dateiköpfe |
| ReiseLogBuch-Import | nicht geholt (für den Bau nicht nötig) | – |

## Offene Usertests

- **Keine** (AppDesign und Reiselogbuch: ‚Auf iPad und iPhone prüfen: keine‘).

## Backlog-Spitze

- **AppDesign – Nächste Version: 1 Punkt bereit:** APD-142 Schritt 3, AD-Bean `scrollanchor` (bereit seit 11.12.2026).
- **AppDesign, Priorität 1:** APD-135 Konsolidierung 3 · APD-136 AD-Beans · APD-142 Allgemeines nach AppDesign · APD-147 Schneller prüfen · APD-148 `backup` · APD-149 Steuer-Bean.
- **AppDesign, Priorität 2:** APD-139, APD-141, APD-150, APD-155, APD-161, APD-167, APD-168, APD-169.
- **Reiselogbuch:** keine Punkte bereit; RLB-134 (2) Quartierliste, RLB-6 (3).

## Modell, Aufwand, Hooks, Nutzungsgrenze

- **Modell:** Opus 5.5 (`claude-opus-5-5`) – eingestellt, aktuell und zuletzt bedient gleich; kein Rückfall (kein `model_fallback`-Eintrag in der Sitzungsdatei).
- **Aufwand:** eingestellt **hoch** (`get_session`), tatsächlich **hoch** (13 von 13 Modell-Aufrufen in der Sitzungsdatei); `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
- **Hooks:** keine eigenen; in `launcher-settings.json` nur der **Stop-Hook** der Umgebung (`stop-hook-git-check.sh`).
- **Nutzungsgrenze:** Fünf-Stunden-Fenster, Status ‚erlaubt‘, keine Überziehung; Rücksetzung 11.12.2026 13:20 MEZ.
- **Sitzungskette:** Tiefe 3 von 8.
- **Prüfumgebung:** 4 Kerne (Standard `--jobs` 3); Playwright richte ich beim Vorbereiten ein.

## Nachtrag aus 0038 (Commit `12adf08`, nach dem Start dieser Sitzung)

- **APD-170/J-2 (Nutzer 11.12.2026):** gilt sofort – Übergabe erst nach dem Thema bzw. ab 500.000 oder nach einer Zusammenfassung; kein Halt nach dem Lagebild bei Auftrag ohne offenen Usertest.
- **Neue Bau-Frage Ja:** 5.10.0 / 3.67.0 bekommt APD-170 als zweites Thema (Zusammenarbeit 3.26.0, `messung.mjs` `GRENZE = 500000`, `tests/messung.mjs`), Stufe voll.

## Nächster Schritt (Auftrag aus dem Starttext, Ja zur Bau-Frage liegt vor)

Bau von **AppDesign 5.10.0 mit Reiselogbuch 3.67.0** – APD-142 Schritt 3, AD-Bean `scrollanchor` (neu), Prüflauf **Stufe voll**:

1. Vorbereiten: Zweige `vorbereitung-5.10.0` in beiden Repos, `veroeffentlichen.mjs vorbereiten`, Prüfumgebung.
2. Bau durch **einen** Hilfsagenten (Opus 5.5, Aufwand hoch, Stand-Datei, 2-h-Erinnerung) nach dem freigegebenen Wortlaut (`arbeit/APD-142 0038 Wortlaut scrollanchor.md`) und der Testfall-Liste (`arbeit/APD-142 0037 Möglichkeiten scrollanchor.md` Abschnitt 3); APD-142/T-10 zuerst gegen die heutige Vorlage.
3. Texte (CHANGELOG mit Testfällen, Backlog, Versionsgeschichten), `fassung`, `stufe`, `los` (voll, rund 130 min).
4. Bericht mit Usertest.
