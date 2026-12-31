# Lagebild – AppDesign 0015 – Bau AppDesign 5.1.0 (APD-158, APD-159)

**Stand 04.12.2026, 16:40 UTC** · Quellen: `UEBERGABE.md` (`3e98153`), beide `BACKLOG.md`, `get_session`, Sitzungsdatei, `messung.mjs`

## Versionen

| Teil | Version |
|---|---|
| Reiselogbuch | **3.60.0** (main `8b19b8b`) |
| AppDesign | **5.0.0** (main `3e98153`), Arbeitsstand `v5/`, `v4/` bleibt auf 4.71.1 |
| Zusammenarbeit allgemein | 3.21.0 |
| `CLAUDE.md` | AppDesign 2.15.0 |

## Offene Usertests

- Keine (AppDesign und Reiselogbuch: ‚Auf iPad und iPhone prüfen‘ leer).

## Backlog-Spitze

- **Nächste Version AppDesign: 2 Punkte bereit** – APD-158 (Backlog-Köpfe mit `werkzeug/backlog.mjs`), APD-159 (Übergabe ab 200.000, große Umsetzung an Hilfsagenten).
- Reiselogbuch: keine Punkte bereit.
- Offen, Priorität 1: APD-135, APD-136, APD-148, APD-149.
- Offen, Priorität 2: APD-139, APD-141, APD-142, APD-147, APD-150, APD-155, APD-157, APD-161, RLB-132, RLB-133.

## Modell, Aufwand, Grenzen

- **Modell:** Opus 5.5 (`claude-opus-5-5`), eingestellt und tatsächlich; kein `model_fallback` in der Sitzungsdatei.
- **Aufwand:** hoch, eingestellt (`get_session`) und tatsächlich (Sitzungsdatei, alle Aufrufe `"effort":"high"`); `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
- **Nutzungsgrenze:** 5-Stunden-Fenster, Status ‚allowed‘, setzt am 04.12.2026 um 20:40 UTC zurück.
- **Sitzungskette:** `lineage` Tiefe 6 von 8.
- **Kontext:** 123.624 nach dem Einlesen (`messung.mjs`).

## Umgebung

- **Hooks:** in den Einstellungsdateien keine (nur Freigabe `create_session`); Stop-Hook der Umgebung.
- **Reiselogbuch** dazugeholt (main `8b19b8b`), Verweise und `register_repo_root` für beide Repos erledigt.
- **Tests eingerichtet:** Playwright 1.56.1; Chromium 158.0.8127.36 (Verweise auf Revision 1243 angelegt) und WebKit 26.0 starten; 4 Kerne.

## Nächster Schritt (UEBERGABE.md Abschnitt 3)

1. Vorbereitungs-Zweig `vorbereitung-5.1.0`, `veroeffentlichen.mjs vorbereiten --ad 5.1.0` (nur AppDesign, Reiselogbuch bleibt 3.60.0).
2. Einbau durch **einen** Hilfsagenten (Opus 5.5, Aufwand hoch, 2-h-Erinnerung, Stand-Datei nach 0 Nr. 30): `werkzeug/backlog.mjs`, `checkBacklogHeads` mit APD-158/T-1 bis T-5, `GRENZE = 200000` mit APD-20/H-2/K-3, Wortlaut 0 Nr. 13, 15, 19, 30, 2.2 und 2.4 wie in `arbeit/APD-158 0014 Klärung.md`.
3. Hauptsitzung: CHANGELOG mit Testfällen, Versionsgeschichten, Backlog; `stufe` bestätigen (voll), dann `los` (Prüflauf voll, etwa 75 min).
4. Bericht (0 Nr. 11). Kein Usertest am Gerät nötig – die App ändert sich nicht (nur /0 Version prüfen).

Das Bau-Ja liegt vor (Nutzer 04.12.2026, Sitzung 0014: ‚Prüflauf Stufe voll, in 0015‘).
