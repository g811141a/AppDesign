# AppDesign 0025 – Lagebild

**Stand 05.12.2026** · Sitzung ‚AppDesign 0025 – Versuch Stufe 2 und Muster `serviceworker`‘

## Versionen

| Teil | Version |
|---|---|
| Reiselogbuch | **3.62.0** veröffentlicht, lädt Fassung **5.4.0** (`main` Commit `0a528da`) |
| AppDesign | **5.4.0** veröffentlicht; danach nur `arbeit/`, Backlog und Übergabe (`main` Commit `1704258`, Pages-Lauf erfolgreich) |
| ReiseLogBuch-Import | 1.4.1 (nicht geholt) |
| Zusammenarbeit allgemein | 3.22.0 |
| `CLAUDE.md` | AppDesign 2.17.0 |

## Modell, Aufwand, Grenze, Hooks

- **Modell:** Opus 5.5 (`claude-opus-5-5`), eingestellt und tatsächlich gleich; kein Rückfall (`model_fallback`) in der Sitzungsdatei.
- **Aufwand:** hoch – eingestellt (`get_session`) und tatsächlich (Sitzungsdatei: alle Aufrufe `high`); `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
- **Nutzungsgrenze:** 7-Tage-Fenster, Status **Warnung** (`allowed_warning`), Rücksetzung **10.12.2026 07:00 UTC**.
- **Sitzungskette:** Tiefe 7 von 8 – die übernächste Sitzung (0027) kann nicht mehr von einer Sitzung aus gestartet werden.
- **Hooks:** in den Einstellungsdateien keine; nur der Stop-Hook der Umgebung.

## Offene Usertests

Keine.

## Offene Rückmeldung: Versuch in Safari, Stufe 2

Stufe 1 (V/1–V/4) war am iPhone alles ok. Stufe 2 ist hochgeladen (Commit `d120ac0`: `sw.js` und `index.html` auf `basis-2`, Cache `versuch-apd142-2`); der Pages-Lauf danach war erfolgreich.

**Link:** https://g811141a.github.io/AppDesign/arbeit/APD-142/app/

**V/5 – Update auf eine neue Basis (iPhone)**
1. ‚Versuch SW‘ ganz schließen (vom unteren Rand nach oben wischen und wegschieben) und mit Netz vom Home-Bildschirm öffnen; falls noch ‚Basis: 1‘ steht, ein zweites Mal ganz schließen und öffnen.
2. Erwartet: ‚Service Worker: steuert die Seite‘ · ‚Basis: 2‘ · ‚Netz: an‘ · ‚Datei der Basis in der Seite: 2‘.
3. ‚Versuch SW‘ ganz schließen, Flugmodus ein, vom Home-Bildschirm öffnen.
4. Erwartet: ‚Basis: 2‘ · ‚Netz: aus‘ · ‚Datei der Basis in der Seite: 2‘. Danach Flugmodus aus.

Rückmeldung kurz, z. B. ‚V/5: alles ok‘ oder ‚V/5 nicht ok – Basis 1‘.

## Backlog-Spitze

- **AppDesign 5.4.0:** keine Punkte bereit. Priorität 1: **APD-142** (`sw.js`-Basis nach J-5, Versuch läuft; danach `searchfield`, `scrollanchor`), APD-135, APD-136, APD-148, APD-149.
- **Reiselogbuch 3.62.0:** keine Punkte bereit; RLB-6 (Priorität 3).

## Danach (wenn V/5 ok)

APD-142 nach 0 Nr. 25 weiter: Muster der AD-Bean `serviceworker` (`AD.createServiceWorker({ cache, fassung, files })`) mit Testfall-Liste, Wortlaut Designrichtlinie 11 und 15.20 zur Freigabe, dann die Bau-Frage AppDesign 5.5.0 mit Reiselogbuch 3.63.0 (Prüflauf voll); Umsetzung über einen Hilfsagenten (Opus 5.5, Aufwand hoch, mit 2-h-Erinnerung).
