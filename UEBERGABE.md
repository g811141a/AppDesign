# Übergabe an die nächste Sitzung

**Stand 21.12.2026** · geschrieben in ‚AppDesign 0053 – Bau 5.15.0‘. Übergabe auf Wunsch des Nutzers nach dem fertigen Thema (im Fenster, 21.12.2026); Kontext rund 280.000 (`messung.mjs`), Arbeitsgrenze 331.200.

Die vorige Fassung dieser Datei (AppDesign 0052) steht im Git-Verlauf, Commit `c0295ef`.

## 1. Lagebild

| Teil | Version |
|---|---|
| Reiselogbuch | **3.72.0** veröffentlicht (Fassung 5.15.0), `main` `c3e6111` (+ Backlog P-143 erledigt) |
| AppDesign | **5.15.0** veröffentlicht, `main` `665c508` (+ diese Datei, Backlog APD-181, Bericht) |
| Zusammenarbeit allgemein | **3.28.0** veröffentlicht (APD-177, APD-179, APD-180) |
| `CLAUDE.md` | AppDesign 2.18.0 · Reiselogbuch 3.13.0 |

- **Chatnummer:** nächste Sitzung **AppDesign 0054 – Vorarbeit**, danach 0055.
- **Modell und Aufwand (get_session):** `claude-opus-5-5`, Aufwand hoch, kein Rückfall. Umgebung ‚anthropic_cloud‘ mit WebKit.
- **Autocompact:** an, Schwelle 367.000 (`get_session`), Fenster 400.000 → Arbeitsgrenze **331.200** (`messung.mjs`).
- **⚠ Sitzungskette:** `lineage depth 7, limit 8` – **0054 ist die letzte selbst gestartete Sitzung**; 0054 schreibt am Ende die Übergabe und bittet den Nutzer, einen neuen Chat mit dem Starttext zu öffnen (2.5).
- **Nutzungsgrenze (21.12.2026 21:52 UTC):** Fünf-Stunden-Grenze ‚allowed‘, Rücksetzung 22.12.2026 03:50 MEZ; die Sieben-Tage-Grenze stand in 0053 auf ‚allowed_warning‘ mit Rücksetzung 24.12.2026 08:00 MEZ (Erinnerung 24.12. 08:05 steht, APD-180).
- **Offene Usertests:** keine (P-143 ‚alles ok‘, 21.12.2026).

## 2. Ergebnisse der Sitzung 0053

- **Wortlaut APD-179** in 0 Nr. 25 (‚bei mehr als 4 Fragen die Antwortzeile‘) freigegeben (20.12.2026, im Fenster); in der Versionsgeschichte vermerkt.
- **Gegenproben:** schnittstelle 11/11, katalog 14/14 rot wie verlangt; pruefseite: zwei Fälle wirkten nicht – `fenster:tauschVergessen` (Stelle nach dem Umbau von `refresh`; eine fehlende Stelle meldete nur der Teil ‚werte‘ – jetzt jeder Teil) und `titel-oben:hoererWindow` (seit 5.11.0 wirkungslos: Klick-Hörer der Kachel ‚Backup‘ am `document`, APD-142/W-27) – beide behoben, rot in Chromium und WebKit.
- **AppDesign 5.15.0 mit Reiselogbuch 3.72.0 veröffentlicht** (APD-149 Stufe 1, RLB-137, APD-177, APD-178, APD-179, APD-180): Prüflauf voll, alle 202 Läufe grün in 121:52, 1 Wackler `offline-regeln` WebKit → **APD-181** (Priorität 3, im Fenster). Bericht: `arbeit/APD-149 0053 Bericht 5.15.0.md`.
- **Usertest P-143:** alles ok (21.12.2026, im Fenster) – RLB-137 / P-142/4 bestätigt.
- **Lehre:** `stufe` gibt bei einem Fassungswechsel jede Prüfdatei einzeln aus – Ausgabe nur mit `tail -c` lesen (rund 10.000 Token zu viel gelesen).

## 3. Nächster Schritt (für AppDesign 0054 – Vorarbeit)

1. **Lagebild kurz** (`git fetch origin main && git branch -f main origin/main`, `node werkzeug/lagebild.mjs 0054`); kein offener Usertest → Arbeit beginnt sofort (0 Nr. 15).
2. **Vorarbeit nach 0 Nr. 25** (vom Nutzer angeordnet): die selbständigen Themen ohne Gestaltungs- oder Geräteentscheidung zuerst, je Priorität – **APD-173, APD-174, APD-175, APD-161** (Priorität 2), dann **APD-165, APD-166, APD-171, APD-176, APD-181** (Priorität 3); je Thema `arbeit/<Thema> 0054 Entscheidungsvorlage.md` (Befund mit Quellen, Bean-Katalog, Apple-Abgleich, Möglichkeiten mit Empfehlung; bei kleinen Themen Testfall-Liste, Wortlaut-Entwurf, Bau-Frage).
3. Entscheidungen gesammelt vorlegen (eine Datei, ein Fenster, bis 4 Fragen; bei mehr als 4 Fragen die Antwortzeile) – spätestens vor der Übergabe.
4. **Übergabe:** 0054 kann keine weitere Sitzung starten (`lineage`) – Übergabe schreiben und den Nutzer bitten, einen neuen Chat mit dem Starttext zu öffnen.

## 4. Danach

- APD-149 Stufe 2 (`quicklook`) bis 5, APD-142, APD-139, APD-141, APD-155, APD-136, APD-147; RLB-Themen erst nach den APD-Themen.
- Auffällig, nur genannt: R-3.3 nennt noch `setOpener(selector)`; toter Code `sideOver` im Reiselogbuch.

## 5. Arbeitsweise

- **Sparsam lesen:** gezielt Zeilen; Ausgaben von Prüfungen und Werkzeugen mit `tail`/`grep`, `stufe` mit `tail -c`.
- Jeden Wortlaut vor der Freigabe gegen `doku-regeln` prüfen.
- Das Reiselogbuch lädt die Prüfdateien aus `fassung/X.Y.Z/` – nach Änderungen an `tests/` in AppDesign erst `veroeffentlichen.mjs fassung`, dann im Reiselogbuch prüfen.
- Erinnerungen nach APD-180; `los` losgelöst (`setsid nohup … > <log> &`) mit Wächter; `doku-regeln` vor jedem Push von Backlog, `arbeit/`, `UEBERGABE.md`.

## 6. Neue Vereinbarungen

- Freigegeben in 0053: Wortlaut APD-179 in 0 Nr. 25 (steht in Zusammenarbeit 3.28.0); APD-181 ins Backlog, Priorität 3.

## 7. Zuerst lesen

- Diese Datei, die ganze Zusammenarbeit (3.28.0), die Überschriften der Designrichtlinien, `node werkzeug/backlog.mjs`; die Backlog-Einträge der Themen einzeln (`node werkzeug/backlog.mjs APD-n`).

## 8. Starttext für die neue Sitzung

```
AppDesign 0054 – Vorarbeit

Lies im Repo g811141a/AppDesign zuerst UEBERGABE.md (Branch main), dann die GANZE Zusammenarbeit allgemein (3.28.0), die Überschriften der Designrichtlinien und die Backlog-Köpfe mit node werkzeug/backlog.mjs. Hole g811141a/ReiseLogBuch dazu (Branch main). Vorarbeit nach 0 Nr. 25: die selbständigen Themen APD-173, APD-174, APD-175, APD-161, dann APD-165, APD-166, APD-171, APD-176, APD-181 je mit Entscheidungsvorlage, die Entscheidungen gesammelt vorlegen (UEBERGABE Abschnitt 3). 0054 ist die letzte selbst gestartete Sitzung (lineage). Sparsam lesen. An der Arbeitsgrenze 330.000 selbst übergeben. Prioritäten: 1. Qualität, 2. Token, 3. Zeit.
```

**Name der neuen Sitzung:** ‚AppDesign 0054 – Vorarbeit‘. **Umgebung:** dieselbe wie 0053 (mit WebKit).
