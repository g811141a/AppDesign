# Lagebild – AppDesign 0028 (APD-142 Schritt 2 `searchfield`)

**Stand 05.12.2026**

## Versionen

| Teil | Version | Quelle |
|---|---|---|
| Reiselogbuch | **3.63.0**, lädt Fassung **5.5.0** (`main` `09f9093`) | `index.html` `APP_VERSION`, `AD_NEEDED` |
| AppDesign | **5.5.0** (`main` `80bb796`, danach nur `arbeit/` und Übergabe) | `v5/ui.js` `AD_VERSION` |
| Zusammenarbeit allgemein | 3.22.0 | Dateikopf |
| Designrichtlinie allgemein | 5.5.0 | Dateikopf |
| `CLAUDE.md` | AppDesign 2.17.0 · Reiselogbuch 3.11.0 | Dateiköpfe |

## Offene Usertests und Rückmeldungen

- **Offene Usertests:** keine (beide Backlogs: ‚Auf iPad und iPhone prüfen: keine‘).
- **Offene Rückmeldung:** keine.

## Backlog-Spitze (`node werkzeug/backlog.mjs`)

- **Nächste Version:** in beiden Repos keine Punkte bereit.
- **AppDesign, Priorität 1:** APD-135 Konsolidierung 3 · APD-136 AD-Beans · **APD-142 Allgemeines aus der App nach AppDesign** (heute Schritt 2 `searchfield`) · APD-148 AD-Bean `backup` · APD-149 Steuer-Bean.
- **AppDesign, Priorität 2:** APD-139, APD-141, APD-147, APD-150, APD-155, APD-157, APD-161 · Priorität 3: APD-70, APD-156, APD-165 · Später: 20.
- **Reiselogbuch:** RLB-134 Quartierliste (2) · RLB-6 (3).

## Modell, Aufwand, Nutzungsgrenze

- **Modell:** Opus 5.5 – eingestellt (`session_context.model`) und tatsächlich (`last_served_model`) gleich; kein `model_fallback` in der Sitzungsdatei.
- **Aufwand:** eingestellt **hoch** (`effort_level`), tatsächlich **hoch** (9 Modell-Aufrufe mit `"effort":"high"` in der Sitzungsdatei); `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
- **Nutzungsgrenze:** 7-Tage-Fenster, Status **Warnung** (`allowed_warning`), Rücksetzung **10.12.2026 07:00 UTC**.
- **Sitzungskette:** Tiefe 1 von 8.

## Hooks

- In den Einstellungsdateien (`~/.claude/settings.json`, `.claude/settings.json`) keine Hooks, nur die Freigabe für `create_session`.
- In dieser Sitzung bisher keine Hook-Meldung in der Sitzungsdatei. Laut Übergabe hat die Umgebung den SessionStart-Hook und den Stop-Hook (Git-Prüfung).

## Arbeitsumgebung

- ReiseLogBuch geklont (`main` `09f9093`), Verweise `appdesign` und `reiselogbuch` angelegt, Repo angemeldet.

## Heute

**APD-142 Schritt 2 `searchfield`** nach 0 Nr. 25: Eintrag lesen, Möglichkeiten der Umsetzung (AD-Bean), Apple-Abgleich, Muster mit Testfall-Liste. Gebaut wird erst nach der Bau-Frage mit ‚Ja‘.
