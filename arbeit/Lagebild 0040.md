# Lagebild – AppDesign 0040

**Stand 12.12.2026** · erzeugt mit `node werkzeug/lagebild.mjs 0040`

## Versionen

| Teil | Version | Beleg |
|---|---|---|
| Reiselogbuch | **3.67.0**, lädt Fassung **5.10.0** | `index.html`: `APP_VERSION`, `AD_NEEDED` |
| AppDesign | Arbeitsstand **5.10.0** (`AD_VERSION`), neueste Fassung **5.10.0**; `main` = `2ce6e89` (Übergabe an AppDesign 0040 (Sitzung 0039: 5.10.0 veröffentli); Pages-Lauf (2ce6e89) ‚in_progress‘ | `v5/ui.js`, `fassung/`, `git`, `gh api` |
| Reiselogbuch `main` | `505ceac` (Reiselogbuch 3.67.0: Usertest P-137 alles in Ordnung) | `git` |
| Zusammenarbeit allgemein | **3.26.0** | Dateikopf |
| `CLAUDE.md` | AppDesign **2.18.0** · Reiselogbuch **3.11.0** | Dateiköpfe |

## Offene Usertests

- **Keine** (AppDesign und Reiselogbuch: ‚Auf iPad und iPhone prüfen: keine‘).

## Backlog-Spitze

- **AppDesign – Nächste Version:** Keine Punkte bereit.
- **AppDesign, Priorität 1:** APD-135 Konsolidierung 3 über alle Repos · APD-136 AD-Beans – allgemeine Elemente gekapselt bauen · APD-149 Framework mit Steuer-Bean · APD-148 AD-Bean `backup` – alle Backup-Funktionen in AppDesign · APD-142 Allgemeines aus der App nach AppDesign · APD-147 Schneller prüfen
- **AppDesign, Priorität 2:** APD-139, APD-141, APD-150, APD-155, APD-161, APD-167, APD-168, APD-169
- **Reiselogbuch – Nächste Version:** Keine Punkte bereit.
- **Reiselogbuch, Priorität 2:** RLB-134

## Modell, Aufwand, Autocompact, Nutzungsgrenze

- **Modell:** `claude-opus-5-5` (eingestellt `claude-opus-5-5`)
- **Rückfall:** keiner (kein `model_fallback` in der Sitzungsdatei).
- **Aufwand:** eingestellt hoch (`CLAUDE_EFFORT`), tatsächlich hoch 18 von 18.
- `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
- **Autocompact:** an (`CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` = 80 %); `get_session` liefert kein `autocompact_state`, das Fenster ist 1.000.000 (`context_usage.max_tokens`). Die Schwelle liegt damit bei rund 80 % davon, über der Grenze für die Übergabe (500.000) – keine Empfehlung.
- **Nutzungsgrenze:** ‚allowed‘ (Fenster 5 Stunden, keine Überziehung), nächste Rücksetzung 12.12.2026 15:10 Uhr (`get_session`).
- **Sitzungskette:** Tiefe 4 von 8 (`get_session`).
- **Kontext:** 119.401 (`messung.mjs`).

## Auffälligkeiten

- ⚠ **`lagebild.mjs` las beim ersten Lauf einen veralteten `origin/main`:** `4e9294a` (AppDesign 0032) statt `2ce6e89`. Das Werkzeug holt `main` nicht vorher (`git fetch`). Nach `git fetch origin main` stimmt die Zeile oben. Vorschlag: `lagebild.mjs` holt `main` vorher selbst; Frage dazu in der Kachel (0 Nr. 1, 24).
- Pages-Lauf zu `2ce6e89` (nur die Übergabe) lief beim Lesen noch.

## Nächstes Thema

Kein Usertest offen, für die nächste Version ist kein Punkt bereit, der Starttext enthält keinen Bauauftrag.

**Empfehlung (UEBERGABE Abschnitt 3): APD-142 Schritt 4 – AD-Beans `backup` und `storage`, zusammen mit APD-148.**
- Nächste Stufe der Reihenfolge APD-142/J-2 (ab Schritt 4 Priorität 2). APD-148 (AD-Bean `backup`, Priorität 1) überschneidet sich damit und wird in einem Zug geklärt.
- Erster Schritt: Möglichkeiten mit Testfall-Liste (wie 0037 für `scrollanchor`), Grundlage `arbeit/APD-142 0022 Auswertung.md` (Blöcke `backup` und `storage`) und Apple-Abgleich. Noch keine Bau-Frage.
- Wirkung: Qualität – heute liegen nur Teile ohne Bean in `ui.js`, der Ablauf (Teilen, Laden, Abgleichen) in der App (APD-148); als Bean wird er einmal geprüft und jede weitere App bekommt ihn gleich; Token – nur die Klärung, ein Hilfsagent erst beim Bau; Zeit – eine Sitzung für Möglichkeiten.

**Andere Themen:**
- Priorität 1 in Klärung: APD-135 Konsolidierung 3 · APD-136 AD-Beans gekapselt · APD-147 Schneller prüfen · APD-149 Steuer-Bean.
- Kleinere Punkte, Priorität 2: die Wackler APD-167, APD-168, APD-169.
- Reiselogbuch: RLB-134 Quartierliste (Priorität 2).

