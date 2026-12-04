# Übergabe an die nächste Sitzung

**Stand 04.12.2026** · geschrieben in ‚AppDesign 0013 – Bau v5/ fertigstellen, Teil 2 (AppDesign 5.0.0, Reiselogbuch 3.60.0)‘ bei Kontext 205.224 (`messung.mjs`). Das Thema ist abgeschlossen, und der Nutzer hat ‚Übergabe an 0014‘ gewählt.
- Vorige Fassung dieser Datei (AppDesign 0012): Git-Verlauf, Commit `c9a4c69`.

## 1. Lagebild

| Teil | Version |
|---|---|
| Reiselogbuch | **3.60.0** veröffentlicht (`dd2856c`, Backlog danach `760ae38`) |
| AppDesign | **5.0.0** veröffentlicht (`8484e68`, Backlog danach `e60663f`); Arbeitsstand `v5/`, `v4/` bleibt auf 4.71.1 |
| Zusammenarbeit allgemein | 3.21.0 |
| `CLAUDE.md` | AppDesign 2.15.0 · Reiselogbuch 3.10.0 |

- **Chatnummer:** Die nächste Sitzung heißt **AppDesign 0014 – Backlog-Vorschläge und Sparvorschläge (APD-158, APD-159)**, danach 0015.
- **Modell und Aufwand:**
  - 0013 lief mit Opus 5.5, Aufwand hoch, ohne `model_fallback`. `CLAUDE_CODE_EFFORT_LEVEL` war ungesetzt.
  - Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander, mit 2-h-Erinnerung (0 Nr. 30); Fable 5.2 vorerst nicht.
- **Nutzungsgrenze:** 5-Stunden-Fenster, Status ‚allowed‘, setzt am 04.12.2026 um 20:40 UTC zurück.
- **Sitzungskette:** 0013 hatte `lineage` Tiefe 4 von 8 und startet 0014 selbst.
- **Hooks:** nur der Stop-Hook der Umgebung.
- **Einstellungen:** `"autoContinueAtUsageLimit"` und `"idleCompaction"` sind weiter nicht gesetzt. Nicht wieder versuchen, außer der Nutzer erlaubt es ausdrücklich.
- **Container:** Der Arbeitsprozess ist in 0013 mehrmals neu gestartet. Repos, Playwright und die Chromium-Verweise blieben erhalten, der laufende `los` auch.
- **Offene Usertests:** keine (P-130 ist erledigt).

## 2. Ergebnisse der Sitzung 0013

- **Fund `ablauf-feld-rollen` behoben** (Hilfsagent; Bericht als letzter Abschnitt in `arbeit/APD-149 0011 Berichte Hilfsagenten.md`, Stand-Datei `arbeit/APD-151 0013 Stand Hilfsagenten.md`):
  - **Ursache:** Seit APD-151 ist der Fensterinhalt am iPhone quer mit Tastatur nur noch 74 px hoch. Beim Feldwechsel rollte Chromium selbst um −12 px. Der Hörer `focusin` (V-3) rollte bei einem Wert ≤ 0 nie; erst `viewportResized` → `feldZeigen` rollte nach, noch einmal −25 px.
  - **Berichtigung in `v5/ui.js`:** `focusin` ruft `feldZeigen` sofort auf, wenn das Feld mit Schatten über den oberen Rand reicht. `feldZeigen` behält bei einem zu hohen Textfeld die Cursorzeile oben, wie `noetig`.
  - **Prüfungen:** grün gegen 3.59.3 mit 4.71.1; Sammellauf 22 von 22 grün; Gegenprobe `fenster:M-18` rot. Dieselbe Lücke am iPhone hoch und am iPad quer (Feld ‚Kommentar‘) ist mitbehoben.
- **`los` voll:** 200 von 200 Läufen grün in 95:56, beide Pages-Läufe ‚success‘. Damit sind **AppDesign 5.0.0 und Reiselogbuch 3.60.0 veröffentlicht**.
- **Usertest P-130:** alles in Ordnung (Nutzer 04.12.2026, im Fenster).
- **Entscheidung (Nutzer 04.12.2026, im Fenster):** Ein Feld mit oben abgeschnittenem Schatten rollt beim Feldwechsel bis unter den Schatten – so lassen. Steht im AppDesign-Backlog beim Eintrag APD-151 unter ‚Erledigt‘.
- Die lokalen Vorbereitungs-Zweige sind gelöscht.

## 3. Nächster Schritt (für AppDesign 0014)

1. Lagebild als eigene Antwort mit Kachel (0 Nr. 15).
2. **Drei Vorschläge einzeln fürs Backlog** (0 Nr. 24: ‚Ins Backlog übernehmen?‘ und Priorität, mit Empfehlung):
   1. Ein robusteres `sideMenuRow()` im Reiselogbuch: Es nimmt die Kachel des offenen Menüs statt der ersten blauen.
   2. Eine Prüfung ‚nach Abbrechen ist keine Kachel blau‘ (`ablauf-zuletzt-geloescht`).
   3. Eine Prüfung ‚Feldwechsel mit Tastatur zu einem Feld über dem oberen Rand‘. Ein Hilfsskript dazu gab es nur im Notizordner von 0013, es ist verloren.
3. Danach **APD-158 und APD-159** (Priorität 1, Sparvorschläge) nach 0 Nr. 25 klären.

## 4. Danach

- APD-142 mit der Bestandsaufnahme `index.html` → Beans auf Stand v5/; APD-147 (Priorität 2).
- Weitere Priorität 1: APD-135, APD-136, APD-148, APD-149.

## 5. Neue Vereinbarungen

- Keine neuen Regeln.

## 6. Zuerst lesen

- Diese Datei.
- Die **ganze Zusammenarbeit 3.21.0**.
- Die Überschriften der Designrichtlinien.
- Die Backlog-Köpfe; im AppDesign-Backlog APD-158 und APD-159.
- Mehr erst bei Bedarf (0 Nr. 15).

## 7. Starttext für die neue Sitzung

In der Sitzung müssen **AppDesign** und **ReiseLogBuch** verfügbar sein.

```
AppDesign 0014 – Backlog-Vorschläge und Sparvorschläge (APD-158, APD-159)

Lies im Repo g811141a/AppDesign zuerst UEBERGABE.md (Branch main), dann die GANZE Zusammenarbeit allgemein (3.21.0), die Überschriften der Designrichtlinien und die Backlog-Köpfe. Prüfe Modell und Aufwand (get_session, Sitzungsdatei, CLAUDE_CODE_EFFORT_LEVEL) und Hooks; hole g811141a/ReiseLogBuch dazu (Branch main) und richte die Tests ein wie in der AppDesign-CLAUDE.md unter ‚Arbeitsumgebung‘. Lagebild als eigene Antwort (im Chat und als Markdown-Datei) mit Kachel; danach nach UEBERGABE.md Abschnitt 3: die drei Vorschläge einzeln fürs Backlog fragen, dann APD-158 und APD-159 klären. Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander, mit 2-h-Erinnerung nach 0 Nr. 30; Fable 5.2 vorerst nicht verwenden.
```

**Name der neuen Sitzung:** ‚AppDesign 0014 – Backlog-Vorschläge und Sparvorschläge (APD-158, APD-159)‘.
