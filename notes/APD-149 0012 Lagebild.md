# Lagebild – AppDesign 0012 – Bau v5/ fertigstellen (AppDesign 5.0.0, Reiselogbuch 3.60.0)

**Stand 03.12.2026**

## Versionen

| Teil | Version | Quelle |
|---|---|---|
| Reiselogbuch | **3.59.3** veröffentlicht (Pages ‚success‘, `182c4ae`); **3.60.0** gebaut auf `vorbereitung-3.60.0` (`de02654`), nicht veröffentlicht | GitHub-API, `index.html` (`APP_VERSION`) |
| AppDesign | **4.71.1** veröffentlicht (`main` = `f3843de`, Pages ‚success‘); **5.0.0** gebaut auf `vorbereitung-5.0.0` (`13930b4`, `AD_VERSION` in `v5/ui.js`), nicht veröffentlicht | GitHub-API, `v5/ui.js` |
| Zusammenarbeit allgemein | 3.20.0 auf `main`, **3.21.0** auf `vorbereitung-5.0.0` | Kopf der Datei |
| `CLAUDE.md` | AppDesign 2.14.0 auf `main` (2.15.0 auf dem Zweig) · Reiselogbuch 3.10.0 | `UEBERGABE.md` |

## Offene Usertests

- **Keine.** Der nächste ist **P-130** mit diesem Bau.

## Backlog-Spitze

- **AppDesign – Nächste Version 5.0.0: 7 Punkte gebaut:** APD-149/J-1, APD-152, APD-153, APD-151, APD-145, APD-149 (Beans), APD-154.
- **Vor `los` fehlt:** die Berichtigung APD-149/E-1 im Reiselogbuch. `hig` ist in allen Teilen mit `sideMany` rot (Kontextmenü an der untersten Kachel in ‚Zuletzt gelöscht‘, iPad hoch → quer).
- **Offen im Backlog AppDesign:**
  - Prio 1: APD-135, APD-136, APD-149, APD-148
  - Prio 2: APD-139, APD-141, APD-142, APD-150, APD-155, APD-157
  - Prio 3: APD-70, APD-147, APD-156 und weitere
- **Reiselogbuch:** offen RLB-6 (Prio 3).

## Modell, Aufwand, Umgebung

- **Modell:** Opus 5.5 (`claude-opus-5-5`). Eingestellt und tatsächlich gleich (`get_session`: `session_context.model`, `last_served_model`). In der Sitzungsdatei gibt es keinen Eintrag `model_fallback`.
- **Aufwand:** hoch. Eingestellt (`effort_level`) und tatsächlich gleich: alle Modell-Aufrufe in der Sitzungsdatei haben `"effort":"high"`. `CLAUDE_CODE_EFFORT_LEVEL` ist ungesetzt.
- **Hilfsagenten:** nur Opus 5.5 mit Aufwand hoch, einzeln nacheinander, mit 2-h-Erinnerung (0 Nr. 30); Fable 5.2 vorerst nicht.
- **Nutzungsgrenze:** 7 Tage, ‚allowed_warning‘, setzt am **10.12.2026 um 07:00 UTC** zurück.
- **Sitzungskette:** `lineage` Tiefe 3 von 8.
- **Hooks:** nur der Stop-Hook der Umgebung (`stop-hook-git-check.sh`, meldet ungesicherte Änderungen und nicht hochgeladene Zweige).
- **⚠ Einstellungen nicht gesetzt:** `"autoContinueAtUsageLimit": true` und `"idleCompaction": false` in `~/.claude/settings.json` hat die Rechteprüfung des Auto-Modus zweimal abgelehnt (Begründung: Eingriff in die Aufsicht). Ich versuche es nicht noch einmal. Wenn du es willst, kannst du die beiden Werte selbst setzen oder mir die Änderung ausdrücklich erlauben.
- **Prüfumgebung:** 4 Kerne, Playwright 1.56.1, Chromium 158.0.8127.36 (Verweise 1194 → 1243), WebKit 26.0. Beide Browser starten. `lauf-selbsttest` ist grün.
- **Repos:** AppDesign auf `vorbereitung-5.0.0`, ReiseLogBuch auf `vorbereitung-3.60.0`, beide unter `/home/user` mit kleingeschriebenen Verweisen.
- **Kontext:** 149.912 (`messung.mjs`).

## Nächster Schritt (UEBERGABE.md Abschnitt 3)

1. **APD-149/E-1 berichtigen** mit einem Hilfsagenten (Opus 5.5, Aufwand hoch, 2-h-Erinnerung): Reiselogbuch `index.html`, Seitenleiste beim Drehen mit offenem Menü.
   - `hig` vorher rot zeigen, danach grün in Chromium und WebKit.
   - Dazu `ablauf-seitenleiste-drehen` und `ablauf-seitenleiste-kontextmenue`; die Gegenprobe drehen:springt bleibt rot.
2. `doku-regeln`-Funde (alte Nummern in den Berichten der Hilfsagenten).
3. Texte: CHANGELOG 5.0.0 / 3.60.0 mit Usertest P-130, Backlogs, Versionsgeschichten.
4. `fassung`, Commit, `stufe` (voll erwartet), dann die **Bau-Frage**, danach `los` im Hintergrund.
5. Bericht mit P-130.
