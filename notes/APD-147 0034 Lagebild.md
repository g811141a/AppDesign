# Lagebild – AppDesign 0034 – Prüfen schneller A bauen (APD-147)

Stand 10.12.2026, 16:54 UTC

## Versionen

| Teil | Version | Beleg |
|---|---|---|
| Reiselogbuch | **3.65.0**, lädt Fassung 5.7.0 | `index.html` (`APP_VERSION`, `AD_NEEDED`), `main` `503c001` |
| AppDesign | **5.7.0** | `v5/ui.js` `AD_VERSION`; Pages-Lauf für den Übergabe-Commit `6ba515b` läuft gerade (nur Texte) |
| ReiseLogBuch-Import | 1.4.1 laut 0029 (nicht geholt – für A nicht nötig) | `UEBERGABE.md` |
| Zusammenarbeit allgemein | **3.23.0** | Dateikopf |
| `CLAUDE.md` | AppDesign **2.17.0** · Reiselogbuch **3.11.0** | Dateiköpfe |

## Offene Usertests

- Keine (AppDesign und Reiselogbuch: ‚Auf iPad und iPhone prüfen: keine‘).

## Backlog-Spitze

- **Nächste Version:** keine Punkte bereit (beide Repos).
- **Priorität 1 (AppDesign):** APD-135, APD-136, APD-142, **APD-147 Schneller prüfen** (Thema dieser Sitzung), APD-148, APD-149.
- **Priorität 2:** APD-139, APD-141, APD-150, APD-155, APD-161, APD-167, APD-168 · RLB-134.
- **Priorität 3:** APD-70, APD-156, APD-165, APD-166 · RLB-6.

## Modell, Aufwand, Nutzungsgrenze, Hooks

- **Modell:** Opus 5.5 (`claude-opus-5-5`) – eingestellt und tatsächlich gleich (`get_session`: `session_context.model`, `last_served_model`), kein Rückfall.
- **Aufwand:** hoch – eingestellt (`effort_level`) und tatsächlich (`"effort":"high"` in der Sitzungsdatei) gleich; `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
- **Nutzungsgrenze:** Status ‚allowed‘, 5-Stunden-Fenster, Rücksetzung 17:00 UTC, keine Mehrnutzung.
- **Sitzungskette:** Tiefe 7 von 8 – diese Sitzung kann 0035 noch starten, danach öffnest du den Chat selbst.
- **Hooks:** keine eigenen; nur der Stop-Hook der Umgebung (`stop-hook-git-check.sh`).
- **Repos:** AppDesign und ReiseLogBuch (`main` `503c001`) liegen nebeneinander unter `/home/user`.

## Nächster Schritt (laut Starttext)

1. A aus APD-147 (Möglichkeit a, Meldepflicht M-1 und M-2): **Wortlaut alt/neu** für Zusammenarbeit 0 Nr. 2 und AppDesign-`CLAUDE.md` zur Freigabe.
2. Bau-Frage: AppDesign 5.8.0 mit Reiselogbuch 3.66.0 (Prüflauf Stufe voll).
3. Bau mit einem Hilfsagenten (Opus 5.5, Aufwand hoch, 2-h-Erinnerung), Veröffentlichen, Bericht; danach B.

Prioritäten: 1. Qualität · 2. Token · 3. Zeit.
