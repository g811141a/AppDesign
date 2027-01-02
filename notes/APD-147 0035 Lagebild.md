# Lagebild – AppDesign 0035 – Prüfen schneller zählen (APD-147)

**Stand 10.12.2026, 20:56 UTC**

## Versionen

| Teil | Version | Quelle |
|---|---|---|
| Reiselogbuch | **3.66.0** (`main`, `dd0f383`), lädt Fassung 5.8.0 | Backlog-Kopf, `git log` |
| AppDesign | **5.8.0** (`main`, `fa5adf1` = `origin/main`) | Backlog-Kopf, `git fetch` |
| Zusammenarbeit allgemein | **3.24.0** | Dateikopf |
| `CLAUDE.md` AppDesign | **2.18.0** | Dateikopf |

## Offene Usertests

- **Keine** (AppDesign und Reiselogbuch: ‚Auf iPad und iPhone prüfen: keine‘).

## Backlog-Spitze

- **Nächste Version:** in beiden Repos keine Punkte bereit.
- **AppDesign, Priorität 1:** APD-135 Konsolidierung 3 · APD-136 AD-Beans gekapselt · APD-142 Allgemeines nach AppDesign ·
  **APD-147 Schneller prüfen** (Thema dieser Sitzung) · APD-148 Bean `backup` · APD-149 Steuer-Bean.
- **AppDesign, Priorität 2:** APD-139, APD-141, APD-150, APD-155, APD-161, APD-167, APD-168.
- **Reiselogbuch:** RLB-134 (2) Quartierliste · RLB-6 (3).

## Modell, Aufwand, Grenze, Hooks

- **Modell:** Opus 5.5 (`claude-opus-5-5`) – eingestellt (`session_context.model`) und tatsächlich (`last_served_model`, alle 14 Aufrufe der
  Sitzungsdatei) gleich, **kein Rückfall**.
- **Aufwand:** eingestellt **hoch** (`effort_level`), tatsächlich hoch (alle Aufrufe `"effort":"high"`), `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
- **Nutzungsgrenze:** Status ‚allowed‘ (5-Stunden-Fenster, Rücksetzung 22:20 UTC), keine Mehrnutzung.
- **Hooks:** keine eigenen; nur der Stop-Hook der Umgebung (`stop-hook-git-check.sh`).
- **Sitzungskette:** Tiefe 8 von 8 – diese Sitzung kann keine weitere starten; bei der Übergabe gebe ich den Starttext für einen neuen Chat aus.

## Repos

- AppDesign angehängt (HEAD lose auf `fa5adf1`), ReiseLogBuch dazugeholt und geklont (`dd0f383`).

## Nächster Schritt

- **APD-147 zählen** (keine Regeländerung, kein Bau): jeden der 202 Läufe des vollen Prüflaufs 5.8.0 als ‚Bean‘ oder ‚App‘ einordnen,
  Zeiten zusammenzählen – Ergebnis in `arbeit/APD-147 0035 Zählung.md`. Danach mit dir über B, E und eine Regel zum Ausmustern entscheiden.
- Plan: ich zähle selbst in der Hauptsitzung (Lesen und Einordnen, kein Code ändern – nach 0 Nr. 30 kein Hilfsagent nötig; spart Token).
