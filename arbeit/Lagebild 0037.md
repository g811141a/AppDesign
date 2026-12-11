# Lagebild – AppDesign 0037 – Nächstes Thema wählen

**Stand 11.12.2026**

## Versionen

| Teil | Version | Beleg |
|---|---|---|
| Reiselogbuch | **3.66.0**, lädt Fassung **5.8.0** | `index.html`: `APP_VERSION`, `AD_NEEDED` |
| AppDesign | **5.9.0** veröffentlicht; `main` = `d78d998` (Übergabe 0037), Pages ‚success‘ | `backlog.mjs`, `git`, Pages-API |
| Zusammenarbeit allgemein | **3.25.0** | Dateikopf |
| `CLAUDE.md` | AppDesign **2.18.0** · Reiselogbuch **3.11.0** | Dateiköpfe |
| ReiseLogBuch-Import | nicht geholt (nicht nötig) | – |

## Offene Usertests

- **Keine** (AppDesign und Reiselogbuch: ‚Auf iPad und iPhone prüfen: keine‘).

## Backlog-Spitze

- **Nächste Version:** in beiden Repos keine Punkte bereit.
- **AppDesign, Priorität 1:** APD-135 Konsolidierung 3 · APD-136 AD-Beans · **APD-142 Allgemeines nach AppDesign** (Schritte 1, `sw.js`-Basis und 2 `searchfield` gebaut in 5.4.0 bis 5.6.0; **nächster Schritt 3 `scrollanchor`**) · APD-147 Schneller prüfen (B gebaut in 5.9.0) · APD-148 `backup` · APD-149 Steuer-Bean.
- **AppDesign, Priorität 2:** APD-139, APD-141, APD-150, APD-155, APD-161, APD-167, APD-168, APD-169 (drei Wackler-Prüfungen).
- **Reiselogbuch:** RLB-134 (2) Quartierliste, RLB-6 (3).

## Modell, Aufwand, Hooks, Nutzungsgrenze

- **Modell:** Opus 5.5 (`claude-opus-5-5`) – eingestellt, aktuell und zuletzt bedient gleich; kein Rückfall (`model_fallback` 0).
- **Aufwand:** eingestellt **hoch** (`get_session`), tatsächlich **hoch** (12 von 12 Modell-Aufrufen in der Sitzungsdatei); `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
- **Hooks:** keine eigenen; in den Einstellungen der Umgebung nur der **Stop-Hook** (`stop-hook-git-check.sh`). Einen SessionStart-Hook habe ich dort nicht gefunden (die Übergabe nannte ihn) – Vermutung: er läuft außerhalb dieser Einstellungen; ohne Wirkung auf die Arbeit.
- **Nutzungsgrenze:** Fünf-Stunden-Fenster, Status ‚erlaubt‘, keine Überziehung; Rücksetzung 11.12.2026 13:20 MEZ.
- **Sitzungskette:** Tiefe 1 von 8.

## Nächster Schritt

Thema wählen (UEBERGABE Abschnitt 3). Wirkung je Kandidat:

| Kandidat | Qualität | Token | Zeit |
|---|---|---|---|
| **APD-142 Schritt 3 `scrollanchor`** (Empfohlen, Priorität 1) | + Lage der Seitenleiste beim Drehen einmal in AppDesign gekapselt und geprüft, jede weitere App erbt sie | mittel: Klärung, Muster, Testfall-Liste, Hilfsagent für den Bau | 1–2 Sitzungen, voller Prüflauf (~70 min mit B) |
| APD-169 / APD-167 / APD-168 (Wackler) | + weniger Fehlalarme, verlässlichere Läufe | klein bis mittel je Wackler | kürzere Neustarts in künftigen `los` |
| APD-147 E bzw. B Variante b | + noch offen, erst mit Zahlen aus mehreren `los`-Läufen sinnvoll | jetzt Aufwand ohne Grundlage | später lohnender |
| RLB-134 Quartierliste | + sichtbare Verbesserung in der App | klein | eine kurze Version |
