# Übergabe an die nächste Sitzung

**Stand 04.12.2026** · geschrieben in ‚AppDesign 0012 – Bau v5/ fertigstellen (AppDesign 5.0.0, Reiselogbuch 3.60.0)‘ bei Kontext 353.379 (`messung.mjs`, ‚⚠ Übergabe fällig‘).
- `los` ist rot: In `ablauf-feld-rollen` steht ein echter Fund. Nichts ist veröffentlicht, `main` ist in beiden Repos unverändert. Deshalb übergebe ich nach dem fehlgeschlagenen Schritt (0 Nr. 13).
- **Der Bau liegt auf den Vorbereitungs-Zweigen:** AppDesign `vorbereitung-5.0.0` (`06dba1a`), Reiselogbuch `vorbereitung-3.60.0` (`2670132`). Beide sind gepusht.
- Vorige Fassung dieser Datei (AppDesign 0011): Git-Verlauf, Commit `f3843de`.

## 1. Lagebild

| Teil | Version |
|---|---|
| Reiselogbuch | **3.59.3** veröffentlicht; **3.60.0** gebaut auf `vorbereitung-3.60.0`, nicht veröffentlicht |
| AppDesign | **4.71.1** veröffentlicht; **5.0.0** gebaut auf `vorbereitung-5.0.0` (Arbeitsstand `v5/`), nicht veröffentlicht |
| Zusammenarbeit allgemein | 3.20.0 auf `main`, **3.21.0** auf `vorbereitung-5.0.0` |
| `CLAUDE.md` | AppDesign 2.14.0 auf `main` (2.15.0 auf dem Zweig) · Reiselogbuch 3.10.0 |

- **Chatnummer:** Die nächste Sitzung heißt **AppDesign 0013 – Bau v5/ fertigstellen, Teil 2 (AppDesign 5.0.0, Reiselogbuch 3.60.0)**, danach 0014.
- **Modell und Aufwand:**
  - 0012 lief mit Opus 5.5, Aufwand hoch, ohne `model_fallback`. `CLAUDE_CODE_EFFORT_LEVEL` war ungesetzt.
  - Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander, mit 2-h-Erinnerung (0 Nr. 30); Fable 5.2 vorerst nicht.
- **Nutzungsgrenze:** 7 Tage, ‚allowed_warning‘, setzt am **10.12.2026 um 07:00 UTC** zurück.
- **Sitzungskette:** 0012 hatte `lineage` Tiefe 3 von 8 und startet 0013 selbst.
- **Hooks:** nur der Stop-Hook der Umgebung.
- **Einstellungen:** `"autoContinueAtUsageLimit": true` und `"idleCompaction": false` in `~/.claude/settings.json` sind **nicht gesetzt**. Die Rechteprüfung des Auto-Modus hat sie zweimal abgelehnt. Deshalb nicht wieder versuchen, außer der Nutzer erlaubt es ausdrücklich.
- **Container:** In 0012 ist er einmal neu gestartet. Dabei ging ein laufender `los` verloren. Repos, Playwright und die Chromium-Verweise blieben erhalten.
- **Offene Usertests:** keine; der nächste ist **P-130** mit diesem Bau (Testfälle stehen im CHANGELOG 3.60.0).

## 2. Ergebnisse der Sitzung 0012

- **APD-149/E-1 berichtigt** (Hilfsagent, Bericht in `arbeit/APD-149 0011 Berichte Hilfsagenten.md`, letzter Abschnitt):
  - Die Ursache lag in der AD-Bean `recentlydeleted` (`v5/ui.js`, ‚Endgültig löschen‘ hielt nach dem Neuaufbau der Liste das alte Element der Kachel). Jetzt wird die Kachel über `data-id` neu gesucht.
  - Im Reiselogbuch heißt das RLB-131. `index.html` ist unverändert.
  - Sammellauf: `hig` und vier `ablauf`-Prüfungen, 28 von 28 grün. Gegenprobe drehen:springt rot.
- **Texte fertig:**
  - CHANGELOG AppDesign 5.0.0 mit sieben Themen; CHANGELOG Reiselogbuch 3.60.0 mit Testfällen P-130/0 bis P-130/7.
  - Backlogs: 7 Punkte unter ‚Erledigt‘; APD-142 und APD-147 ergänzt; neu APD-158 und APD-159 (Priorität 1) und APD-160 (‚Später‘); im Reiselogbuch P-130 und RLB-131.
  - Versionsgeschichten; `PROMPT.md` ‚Fenster wie am iPad‘.
  - `doku-regeln`: alles in Ordnung.
- **Entscheidungen des Nutzers** (03.12.2026, im Fenster – `arbeit/APD-149 0012 Bau-Frage.md` Abschnitt 6):
  - **Bau-Frage Ja:** AppDesign 5.0.0 mit Reiselogbuch 3.60.0, Prüflauf voll.
  - **Wortlaut `PROMPT.md`:** freigegeben.
  - **APD-158, APD-159:** Priorität 1.
- **`los` (voll, 49:48, Abbruch ab dem 3. roten Lauf, 93 Läufe nicht mehr gestartet)** – drei rote Läufe:
  1. **`ablauf-feld-rollen` Chromium – echt rot, auch allein:** ‚iPhone quer hell: APD-115/M-7 (APD-115/W-4), Fenster geschoben, Ort vorher 31–77 px, Tastatur ab 117 (Pfeil): rollt in 2 Schüben (-12, -25 px) statt in einem‘.
     - Vermutung: Folge von APD-151 am iPhone quer (`kbAbstand` 0 px unter 200 px sichtbar, `--dlg-max` 80 px, `trimDialogSpace`, `--dlg-frei`).
     - Hilfsagent 3 hatte `ablauf-feld-rollen` nicht laufen lassen.
  2. **`ablauf-iphone (Text 53)` Chromium:** Zeitüberschreitung im Lauf, allein grün – wackelt (wie schon in 0011 unter Last).
  3. **`offline-regeln` WebKit:** ‚Prüfumgebung – Netzprozess abgestürzt, nicht prüfbar‘, allein grün – wackelt.

## 3. Nächster Schritt (für AppDesign 0013)

1. Lagebild als eigene Antwort mit Kachel (0 Nr. 15).
2. **Fund `ablauf-feld-rollen` beheben** mit einem Hilfsagenten (Opus 5.5, Aufwand hoch, 2-h-Erinnerung, Stand-Datei `arbeit/APD-149 0013 Stand Hilfsagenten.md`):
   - **Erst rot gegen alt:** Mit `fassung/4.71.1` und Reiselogbuch 3.59.3 ist die Prüfung vermutlich grün; das zeigen. Dann die Ursache in `v5/ui.js` bzw. `v5/design.css` suchen (iPhone quer, Fenster mit Tastatur, Feld wechseln Quartier → Ort).
   - **Beheben**, ohne die Prüfung abzuschwächen. Danach `fassung`, Commit, Push.
   - **Grün in Chromium und WebKit:** `ablauf-feld-rollen`, dazu `ablauf-fenster`, `ablauf-blatt`, `ablauf-tastatur-still`, `ablauf-feld-tastatur`, `ablauf-iphone` (alle Teile) und die Gegenprobe APD-151/M-18 (`fenster:M-18`).
   - **CHANGELOG AppDesign 5.0.0, Thema APD-151:** einen Satz ergänzen; ändert sich `ui.js`, gilt die Zeile ‚AD-Bean: …‘ dort schon.
3. **Bau-Frage:** Sie ist mit Ja beantwortet. Wird nur dieser Fund im Rahmen des Baus behoben, ist keine neue Frage nötig – im Lagebild nennen.
   - Dann `node werkzeug/veroeffentlichen.mjs stufe --app reiselogbuch` (voll) und `los --app reiselogbuch` im Hintergrund (etwa 90 min).
   - Zusätzlich `send_later` auf etwa 110 min, falls der Container neu startet.
4. Bericht nach 0 Nr. 11 mit P-130 und Kachel; danach die lokalen Vorbereitungs-Zweige löschen.

## 4. Danach

- APD-158 und APD-159 (Priorität 1, Sparvorschläge).
- APD-142 mit der Bestandsaufnahme `index.html` → Beans auf Stand v5/; APD-147 (Priorität 2).
- **Robusteres `sideMenuRow()`** im Reiselogbuch (nimmt die erste blaue Kachel statt der Kachel des offenen Menüs) – Vorschlag des Hilfsagenten, noch nicht im Backlog.
- Eine Prüfung ‚nach Abbrechen ist keine Kachel blau‘ (`ablauf-zuletzt-geloescht`) – Vorschlag, noch nicht im Backlog.

## 5. Neue Vereinbarungen

- Keine neuen Regeln. Freigegeben wurde der Wortlaut in `PROMPT.md` (App-Beschreibung, eingetragen auf `vorbereitung-3.60.0`).

## 6. Zuerst lesen

- Diese Datei.
- Die **ganze Zusammenarbeit 3.21.0 vom Zweig `vorbereitung-5.0.0`** (auf `main` steht 3.20.0).
- Die Überschriften der Designrichtlinien.
- Vom Zweig `vorbereitung-5.0.0`: `arbeit/APD-149 0012 Bau-Frage.md`, den letzten Abschnitt von `arbeit/APD-149 0011 Berichte Hilfsagenten.md` und die Stand-Datei `arbeit/APD-149 0012 Stand Hilfsagenten.md`.
- Mehr erst bei Bedarf (0 Nr. 15, APD-158).

## 7. Starttext für die neue Sitzung

In der Sitzung müssen **AppDesign** und **ReiseLogBuch** verfügbar sein.

```
AppDesign 0013 – Bau v5/ fertigstellen, Teil 2 (AppDesign 5.0.0, Reiselogbuch 3.60.0)

Lies im Repo g811141a/AppDesign zuerst UEBERGABE.md (Branch main), dann vom Branch vorbereitung-5.0.0 die GANZE Zusammenarbeit allgemein (3.21.0), die Überschriften der Designrichtlinien und die in UEBERGABE.md Abschnitt 6 genannten arbeit-Dateien. Prüfe Modell und Aufwand (get_session, Sitzungsdatei, CLAUDE_CODE_EFFORT_LEVEL) und Hooks; hole g811141a/ReiseLogBuch dazu (Branch vorbereitung-3.60.0) und richte die Tests ein wie in der AppDesign-CLAUDE.md unter ‚Arbeitsumgebung‘. Lagebild als eigene Antwort (im Chat und als Markdown-Datei) mit Kachel; danach nach UEBERGABE.md Abschnitt 3: den Fund in ablauf-feld-rollen (iPhone quer, rollt in 2 Schüben) mit einem Hilfsagenten beheben, stufe, los (Bau-Frage ist mit Ja beantwortet), Bericht mit Usertest P-130. Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander, mit 2-h-Erinnerung nach 0 Nr. 30; Fable 5.2 vorerst nicht verwenden.
```

**Name der neuen Sitzung:** ‚AppDesign 0013 – Bau v5/ fertigstellen, Teil 2 (AppDesign 5.0.0, Reiselogbuch 3.60.0)‘.
