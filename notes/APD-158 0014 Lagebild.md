# Lagebild – AppDesign 0014

**Stand 04.12.2026** · Sitzung ‚AppDesign 0014 – Backlog-Vorschläge und Sparvorschläge (APD-158, APD-159)‘

## Versionen

| Teil | Version | Beleg |
|---|---|---|
| Reiselogbuch | **3.60.0** veröffentlicht | `APP_VERSION`, `AD_NEEDED = '5.0.0'` in `index.html` |
| AppDesign | **5.0.0** veröffentlicht | `AD_VERSION` in `v5/ui.js`; `v4/` bleibt auf 4.71.1 |
| Zusammenarbeit allgemein | 3.21.0 | Kopf der Datei |
| `CLAUDE.md` | AppDesign 2.15.0 · Reiselogbuch 3.10.0 | Kopf der Dateien |

- Pages AppDesign: Lauf für den Übergabe-Commit `d39dbbd` läuft gerade (`in_progress`).

## Offene Usertests

- **Keine** (P-130 erledigt; ‚Auf iPad und iPhone prüfen‘ ist in beiden Backlogs leer).

## Backlog-Spitze

- **Nächste Version:** AppDesign 0 Punkte bereit · Reiselogbuch keine Punkte bereit.
- **Priorität 1 (AppDesign):** APD-135 Konsolidierung 3 · APD-136 AD-Beans · APD-148 AD-Bean `backup` · APD-149 Framework mit
  Steuer-Bean · **APD-158** Backlog beim Start nur mit Titelzeilen lesen · **APD-159** Kürzere Sitzungen.
- **Priorität 2:** APD-139, APD-141, APD-142, APD-147, APD-150, APD-155, APD-157.
- **Reiselogbuch:** nur RLB-6 (Priorität 3).

## Modell, Aufwand, Grenzen

- **Modell:** Opus 5.5 (`session_context.model` und `last_served_model` = `claude-opus-5-5`), kein `model_fallback`.
- **Aufwand:** eingestellt hoch (`effort_level`), tatsächlich hoch (15 von 15 Modell-Aufrufen in der Sitzungsdatei);
  `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
- **Nutzungsgrenze:** 5-Stunden-Fenster, Status ‚allowed‘, setzt heute um 20:40 UTC zurück.
- **Sitzungskette:** `lineage` Tiefe 5 von 8.
- **Hooks:** in den Einstellungsdateien keine (nur die Freigabe für `create_session`); der Stop-Hook kommt von der Umgebung.

## Arbeitsumgebung

- ReiseLogBuch geklont (`main`, `760ae38`), Verweise `appdesign` und `reiselogbuch`, beide Repos registriert.
- Prüfungen eingerichtet: Playwright 1.56.1; Chromium **158** (die `CLAUDE.md` nennt 153) über die Verweise auf Revision 1243,
  WebKit 26.0 – beide Browser starten.

## Plan dieser Sitzung (UEBERGABE.md Abschnitt 3)

1. Drei Vorschläge einzeln fürs Backlog (0 Nr. 24):
   1. robusteres `sideMenuRow()` im Reiselogbuch (Kachel des offenen Menüs statt der ersten blauen);
   2. Prüfung ‚nach Abbrechen ist keine Kachel blau‘ (`ablauf-zuletzt-geloescht`);
   3. Prüfung ‚Feldwechsel mit Tastatur zu einem Feld über dem oberen Rand‘ (das Hilfsskript aus 0013 ist verloren).
2. Danach APD-158 und APD-159 nach 0 Nr. 25 klären.
