# Lagebild – AppDesign 0023 (05.12.2026)

| Teil | Version |
|---|---|
| Reiselogbuch | **3.61.0** veröffentlicht, lädt Fassung **5.2.0** (`APP_VERSION`, `AD_NEEDED` in `index.html`) |
| AppDesign | **5.3.0** veröffentlicht (`AD_VERSION` in `v5/ui.js`); `v4/` bleibt 4.71.1 |
| Zusammenarbeit allgemein | 3.22.0 |
| `CLAUDE.md` | AppDesign 2.17.0 |

- **Offene Usertests:** keine (AppDesign und Reiselogbuch).
- **Nächste Version:** in beiden Repos keine Punkte bereit.
- **Backlog-Spitze AppDesign (Priorität 1):** APD-135 Konsolidierung 3 · APD-136 AD-Beans · **APD-142 Allgemeines aus der App nach AppDesign** · APD-148 Bean `backup` · APD-149 Steuer-Bean.
- **Reiselogbuch:** nur RLB-6 (Priorität 3).
- **Modell und Aufwand:** Opus 5.5 (`claude-opus-5-5`), Aufwand hoch – eingestellt (`get_session`) und tatsächlich (Sitzungsdatei: alle Aufrufe `"effort":"high"`) gleich; kein `model_fallback`; `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
- **Nutzungsgrenze:** 7-Tage-Fenster, ‚allowed_warning‘, setzt am **10.12.2026 um 07:00 UTC** zurück.
- **Sitzungskette:** Tiefe 5 von 8.
- **Hooks:** in den Einstellungsdateien keine (nur die Freigabe für `create_session`); dazu der Stop-Hook der Umgebung.
- **Repos:** AppDesign und ReiseLogBuch (`main`, Stand `6b533d5`) liegen nebeneinander, Verweise und `register_repo_root` erledigt.
- **Kontext:** 115.428 Token.

## Auftrag laut Starttext

APD-142 Schritt 1 – Bean `application` (Versionsprüfung, Start) nach 0 Nr. 25 klären. Grundlage: `arbeit/APD-142 0022 Bestandsaufnahme.md` (Abschnitte 1 und 5) und APD-142/J-2. Ergebnis: Möglichkeiten mit Empfehlung, Apple-Abgleich, Testfall-Liste, Schätzung der Prüfzeit, danach die Bau-Frage für AppDesign 5.4.0 mit der Reiselogbuch-Version, die die neue Fassung lädt.
