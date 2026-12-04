# Übergabe an die nächste Sitzung

**Stand 04.12.2026** · geschrieben in ‚AppDesign 0019 – Reiselogbuch 3.61.0‘. Übergeben wird ohne Rückfrage, weil die Sitzung automatisch zusammengefasst wurde (0 Nr. 13). Laut `get_session` war der Kontext zuletzt rund 200.000 Token groß.
- Die vorige Fassung dieser Datei (AppDesign 0018) steht im Git-Verlauf, Commit `ba6ddd1`.

## 1. Lagebild

| Teil | Version |
|---|---|
| Reiselogbuch | **3.61.0** veröffentlicht, lädt Fassung 5.2.0 (main `f17252b`, Pages ‚success‘) |
| AppDesign | **5.2.0** veröffentlicht; Arbeitsstand `v5/`, `v4/` bleibt auf 4.71.1 |
| ReiseLogBuch-Import | 1.4.1 |
| Zusammenarbeit allgemein | 3.22.0 |
| `CLAUDE.md` | AppDesign 2.16.0 · Reiselogbuch 3.10.0 · Import 1.2.0 |

- **Chatnummer:** Die nächste Sitzung heißt **AppDesign 0020 – Usertest P-131**, danach kommt 0021.
- **Modell und Aufwand:** 0019 lief mit Opus 5.5 und Aufwand hoch, eingestellt wie tatsächlich, ohne `model_fallback`. `CLAUDE_CODE_EFFORT_LEVEL` ist ungesetzt.
  - Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander. Fable 5.2 vorerst nicht verwenden.
- **Nutzungsgrenze:** 7-Tage-Fenster, ‚allowed_warning‘, setzt am **10.12.2026 um 07:00 UTC** zurück.
- **Sitzungskette:** 0019 hatte Tiefe 1 von 8 (von 0018 gestartet).
- **Hooks:** in den Einstellungsdateien keine; nur der Stop-Hook der Umgebung.
- **Prüfumgebung:** Chromium 158 (Verweise 1194 → 1243), WebKit 26.0, 4 Kerne.
- **Offene Usertests:** **P-131** (Reiselogbuch 3.61.0). Der Bericht mit allen Testfällen wurde in 0019 gegeben. Die Testfälle stehen im Reiselogbuch-CHANGELOG 3.61.0.

## 2. Ergebnisse der Sitzung 0019

- **Reiselogbuch 3.61.0 veröffentlicht:** Fassung 5.0.0 → 5.2.0, RLB-132 und RLB-133. Beide Punkte stehen im Reiselogbuch-Backlog unter ‚Erledigt‘, P-131 steht unter ‚Auf iPad und iPhone prüfen‘.
  - **RLB-132:** `sideMenuRow()` nimmt die zuletzt gehaltene Kachel der Seitenleiste aus `AD.sourcehighlight.heldItems`. Nach einem Neuaufbau findet sie die Kachel über `data-id`.
  - **Prüfungen:** RLB-132/T-1, T-2 und RLB-133/T-1, T-2. Die Gegenproben waren rot. Einzelheiten stehen im CHANGELOG.
  - Die Umsetzung hat ein Hilfsagent gemacht (Stand-Datei `arbeit/RLB-132 0019 Stand Hilfsagenten.md`).
- **Prüflauf voll:** 200 Läufe grün in 94:53 min. Ein Wackler: `ablauf-fenster (Text 53) · webkit`, unter Last rot, allein grün.
  - Abweichung: `#fPlace` steht mit Fokus 4 px über dem oberen Rand des Inhalts (R-4.6, APD-72/D-10).
- **Lücke im Werkzeug:** `vorbereiten --app reiselogbuch=X` ohne `--ad` hebt die Fassung der App nicht. In 0019 habe ich sie von Hand gehoben (Pfade, `AD_NEEDED`, README, PROMPT, BACKLOG-Kopf, Designrichtlinie Reiselogbuch).
  - Ein Backlog-Punkt dazu wurde noch nicht angelegt. Er soll in 0020 vorgeschlagen werden.

## 3. Nächster Schritt (für AppDesign 0020)

1. Lagebild mit Kachel (0 Nr. 15) als eigene Antwort.
   - Das Fenster fragt nach der Rückmeldung zu **P-131/0, P-131/1 und P-131/2**. Diese Frage ist aus 0019 offen (0 Nr. 13).
   - Bei Usertest-Rückmeldungen gibt es keine Empfehlung.
2. Rückmeldung eintragen: Backlog und CHANGELOG nach 2.3 bzw. 0 Nr. 11. Fehler werden zuerst beseitigt.
3. Danach als Startfrage vorschlagen:
   - den Backlog-Punkt zur Lücke in `vorbereiten`;
   - APD-163 oder ein Thema mit Priorität 1.

## 4. Danach

- APD-142 mit der Bestandsaufnahme `index.html` → Beans auf Stand v5/; APD-147 (Priorität 2); APD-163.
- Weitere Punkte mit Priorität 1: APD-135, APD-136, APD-148, APD-149.
- Die AppDesign-`CLAUDE.md` schätzt ‚voll ~75 min‘. Gemessen wurden 103 min (0018) und 95 min (0019). Den Wortlaut nur nach 0 Nr. 29 ändern.

## 5. Neue Vereinbarungen

- Keine neue Regel.

## 6. Zuerst lesen

- Diese Datei, die **ganze Zusammenarbeit 3.22.0**, die Überschriften der Designrichtlinien und `node werkzeug/backlog.mjs`.
- Den neuesten Eintrag im CHANGELOG des Reiselogbuchs (3.61.0, Testfälle P-131). Alles Weitere erst bei Bedarf (0 Nr. 15).

## 7. Starttext für die neue Sitzung

In der Sitzung müssen **AppDesign** und **ReiseLogBuch** verfügbar sein.

```
AppDesign 0020 – Usertest P-131

Lies im Repo g811141a/AppDesign zuerst UEBERGABE.md (Branch main), dann die GANZE Zusammenarbeit allgemein (3.22.0), die Überschriften der Designrichtlinien und die Backlog-Köpfe mit node werkzeug/backlog.mjs. Prüfe Modell und Aufwand (get_session, Sitzungsdatei, CLAUDE_CODE_EFFORT_LEVEL) und Hooks. Hole g811141a/ReiseLogBuch dazu (Branch main) und lies dort den neuesten CHANGELOG-Eintrag (3.61.0, Testfälle P-131). Richte die Tests nur ein, wenn sie gebraucht werden (AppDesign-CLAUDE.md, ‚Arbeitsumgebung‘). Gib das Lagebild als eigene Antwort (im Chat und als Markdown-Datei) mit Kachel; das Fenster fragt nach der Rückmeldung zu P-131/0, P-131/1 und P-131/2 (offen aus 0019). Danach nach UEBERGABE.md Abschnitt 3. Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander, mit 2-h-Erinnerung nach 0 Nr. 30; Fable 5.2 vorerst nicht verwenden.
```

**Name der neuen Sitzung:** ‚AppDesign 0020 – Usertest P-131‘.
