# Lagebild – AppDesign 0036 – Prüfen schneller entscheiden (APD-147)

**10.12.2026, 21:50 UTC**

## Versionen

| Teil | Version |
|---|---|
| Reiselogbuch | **3.66.0** veröffentlicht (`main`, `dd0f383`), lädt Fassung 5.8.0 |
| AppDesign | **5.8.0** veröffentlicht; `main` danach nur Arbeitsdateien, Backlog, Übergabe (`538d930`) |
| ReiseLogBuch-Import | 1.4.1 laut Übergabe – in dieser Sitzung nicht geholt |
| Zusammenarbeit allgemein | **3.24.0** |
| `CLAUDE.md` | AppDesign **2.18.0** · Reiselogbuch **3.11.0** |

## Offene Usertests

- Keine (AppDesign und Reiselogbuch: ‚Auf iPad und iPhone prüfen: keine‘).

## Backlog-Spitze

- **Nächste Version:** in beiden Repos keine Punkte bereit.
- **AppDesign, Priorität 1:** APD-135 Konsolidierung 3 · APD-136 AD-Beans gekapselt · APD-142 Allgemeines nach AppDesign ·
  **APD-147 Schneller prüfen** (Thema dieser Sitzung) · APD-148 Bean `backup` · APD-149 Steuer-Bean.
- **AppDesign, Priorität 2:** APD-139, APD-141, APD-150, APD-155, APD-161, APD-167, APD-168.
- **Reiselogbuch:** RLB-134 (2) Quartierliste · RLB-6 (3) Ausschreibungstexte.

## Modell, Aufwand, Nutzungsgrenze, Hooks

- **Modell:** Opus 5.5 – eingestellt und tatsächlich gleich (`get_session`: `session_context.model` = `last_served_model`), kein Rückfall
  in der Sitzungsdatei.
- **Aufwand:** hoch – eingestellt (`effort_level`) und tatsächlich (alle Modell-Aufrufe der Sitzungsdatei `"effort":"high"`) gleich;
  `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
- **Nutzungsgrenze:** Status ‚allowed‘, 5-Stunden-Fenster, Rücksetzung 22:20 UTC, keine Mehrnutzung.
- **Hooks:** keine eigenen; nur die der Umgebung (SessionStart: Meldung bei Fehler im Setup-Skript, Stop: `stop-hook-git-check.sh`).
- **Sitzungskette:** Tiefe 0 von 8 (neu begonnen).

## Nächster Schritt

- Offene Frage aus 0035: Entscheidung über **E** (Bean einmal prüfen), **B** (grüne Ergebnisse wiederverwenden) und eine **Regel zum
  Ausmustern** doppelter App-Prüfungen – anhand von `arbeit/APD-147 0035 Zählung.md` (Kurz, 5, 6), je mit Wirkung auf Qualität, Token, Zeit.
