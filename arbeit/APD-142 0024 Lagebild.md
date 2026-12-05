# Lagebild – AppDesign 0024 · 05.12.2026

## Versionen

| Teil | Version |
|---|---|
| Reiselogbuch | **3.62.0** (Commit `3d896e7`, Pages ‚success‘), lädt Fassung **5.4.0** |
| AppDesign | **5.4.0** (Commit `4272036`); auf `main` danach nur der Übergabe-Commit `0d90e0e` (Pages-Lauf dazu läuft gerade) |
| Zusammenarbeit allgemein | 3.22.0 |
| `CLAUDE.md` | AppDesign 2.17.0 |
| ReiseLogBuch-Import | nicht geholt (nicht nötig) |

## Sitzung

- **Modell:** Opus 5.5 (`claude-opus-5-5`), eingestellt und tatsächlich gleich; kein Rückfall (`model_fallback`) in der Sitzungsdatei.
- **Aufwand:** eingestellt hoch (`get_session`), tatsächlich hoch (Sitzungsdatei, alle Aufrufe `"effort":"high"`); `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
- **Nutzungsgrenze:** `get_session` liefert diesmal keine `rate_limit_info` – weiß ich nicht. Laut Übergabe 0023: 7-Tage-Fenster, ‚allowed_warning‘, Rücksetzung 10.12.2026 07:00 UTC.
- **Sitzungskette:** Tiefe 6 von 8.
- **Hooks:** in den Einstellungsdateien nur der Stop-Hook der Umgebung (Git-Prüfung); sonst keine.
- **Repos:** AppDesign und ReiseLogBuch (`main`, `3d896e7`) liegen nebeneinander unter `/home/user`.

## Backlog-Spitze

- **Nächste Version:** in beiden Repos keine Punkte bereit.
- **Priorität 1 in Klärung (AppDesign):** APD-135 Konsolidierung 3 · APD-136 AD-Beans · **APD-142 Allgemeines aus der App nach AppDesign** (als Nächstes: `sw.js`-Basis, J-2) · APD-148 AD-Bean `backup` · APD-149 Steuer-Bean.
- **Reiselogbuch:** RLB-6 (Priorität 3).

## Offener Usertest

**P-132 – Reiselogbuch 3.62.0 mit AppDesign 5.4.0** (AD-Bean `application`, APD-142 Schritt 1). Link: https://g811141a.github.io/ReiseLogBuch/ – in der App vom Home-Bildschirm, vorher die App ganz schließen und neu öffnen.

**P-132/0 – Version prüfen**
1. Auf iPhone und iPad die App ganz schließen (vom unteren Rand nach oben wischen und wegschieben) und mit Netz neu öffnen.
2. In der Startliste (iPhone) bzw. Seitenleiste (iPad) ‚Reiselogbücher‘ oben auf ‚…‘ (Mehr) tippen.
3. Erwartet auf beiden Geräten: unten grau ‚Reiselogbuch · Version 3.62.0 · erstellt am … · AppDesign 5.4.0‘ und kein Fenster ‚Neue Version wird geladen‘.

**P-132/1 – Versionszeile schaltet den Messmodus frei (iPad)**
1. iPad quer, hell; in der Seitenleiste ‚Reiselogbücher‘ oben auf ‚…‘ (Mehr) tippen.
2. Die Versionszeile ‚Reiselogbuch · Version 3.62.0 · …‘ lange drücken.
3. Erwartet: Im Mehr-Menü erscheint der Eintrag zum Messmodus.

**P-132/2 – Start ohne Netz (iPhone)**
1. Auf dem iPhone die App einmal mit Netz öffnen und ganz schließen.
2. Flugmodus ein, die App vom Home-Bildschirm öffnen.
3. Erwartet: Die App startet aus dem Speicher mit der Startliste; unten steht ‚Offline – alles bleibt auf diesem Gerät‘. Danach den Flugmodus ausschalten.

Bitte zuerst alle Testfälle des Usertests prüfen – neue Punkte setze ich erst um, wenn der Usertest erledigt und gefundene Fehler beseitigt sind.

## Danach

Nach ‚P-132: alles ok‘: APD-142 `sw.js`-Basis nach 0 Nr. 25 klären (eigene Version), vorher ein Versuch in Safari (Bereich des Service Workers, offline) – Grundlage `arbeit/APD-142 0022 Bestandsaufnahme.md` (B-91, B-92) und APD-142/J-2.
