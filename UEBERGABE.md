# Übergabe an die nächste Sitzung

**Stand 04.12.2026** · geschrieben in ‚AppDesign 0016 – Startfrage (Empfehlung APD-162)‘ bei Kontext rund 185.000 (`messung.mjs`, Übergabegrenze 200.000). Die Klärung von APD-162 ist abgeschlossen. Übergeben wird vor dem Bau, weil Testfall-Liste, Hilfsagent und `los` die Grenze überschreiten würden.
- Vorige Fassung dieser Datei (AppDesign 0015): Git-Verlauf, Commit `9b123bd`.

## 1. Lagebild

| Teil | Version |
|---|---|
| Reiselogbuch | **3.60.0** veröffentlicht, lädt Fassung 5.0.0 (main `8b19b8b`) |
| AppDesign | **5.1.0** veröffentlicht (Pages ‚success‘ für `9b123bd`); Arbeitsstand `v5/`, `v4/` bleibt auf 4.71.1 |
| Zusammenarbeit allgemein | 3.22.0 |
| `CLAUDE.md` | AppDesign 2.15.0 · Reiselogbuch 3.10.0 |

- **Chatnummer:** Die nächste Sitzung heißt **AppDesign 0017 – APD-162 Probe-Prüflauf (AppDesign 5.2.0)**, danach 0018.
- **Modell und Aufwand:** 0016 lief mit Opus 5.5, Aufwand hoch (eingestellt und tatsächlich), ohne `model_fallback`; `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt. Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander, mit 2-h-Erinnerung (0 Nr. 30); Fable 5.2 vorerst nicht.
- **Nutzungsgrenze:** 7-Tage-Fenster, ‚allowed_warning‘, setzt am **10.12.2026 um 07:00 UTC** zurück.
- **Sitzungskette:** 0016 hatte `lineage` Tiefe 7 von 8 und startet 0017 selbst (Tiefe 8). **0017 kann keine weitere Sitzung starten:** Für 0018 öffnet der Nutzer einen neuen Chat in derselben Umgebung und fügt den Starttext ein.
- **Hooks:** in den Einstellungsdateien keine; Stop-Hook der Umgebung.
- **Prüfumgebung:** Chromium 158 (Verweise auf Revision 1243 funktionieren), WebKit, 4 Kerne; Probe `ablauf-leer` in beiden grün.
- **Offene Usertests:** keine.

## 2. Ergebnisse der Sitzung 0016

- **Lagebild und Startfrage:** Der Nutzer hat APD-162 gewählt (im Fenster). Lagebild: `arbeit/APD-162 0016 Lagebild.md`.
- **APD-162 entschieden (Nutzer 04.12.2026, im Fenster): Möglichkeit a – Probe-Prüflauf über eine Kopie der App.** Die Einzelheiten stehen in `arbeit/APD-162 0016 Möglichkeiten.md` und im Backlog-Eintrag:
  - `los` ohne vorbereitete App legt für jede App aus `werkzeug/apps.json`, die neben AppDesign liegt, eine Kopie an und ersetzt darin `fassung/<alt>/` durch `fassung/X/` (in `index.html`, `sw.js` und `tests/`).
  - In der Kopie läuft `tests/alle.mjs` voll. Ist die Probe rot, wird nichts veröffentlicht.
  - Danach ist die Kopie weg, und das App-Repo bleibt unverändert.
  - Dazu kommen 3 Fälle im Selbsttest `werkzeug/veroeffentlichen-selbsttest.mjs`. AD-Bean: keine, weil nur ein Werkzeug geändert wird.
  - In die AppDesign-`CLAUDE.md` kommt eine Zeile. Den Wortlaut legt Claude dem Nutzer nach 0 Nr. 29 vor.
- **Tokenvergleich (vorläufig, aus `list_events`, Feld `modelUsage` der letzten Ergebnis-Meldung, Listenpreis):**
  - **0015:** 6,96 USD · 14,4 Mio. Cache gelesen · 0,38 Mio. Cache geschrieben · 81.000 Ausgabe.
  - **0013:** 15,83 USD · 18,5 Mio. Cache gelesen · 1,63 Mio. Cache geschrieben · 91.000 Ausgabe.
  - **Offen:** Zählt `modelUsage` den Hilfsagenten mit? Zählt die Meldung von 0013 die ganze Sitzung (sie stammt aus einem fortgesetzten Arbeitsprozess)? 0011 und 0012 sind noch nicht gelesen.
  - **Erkenntnis:** Eine einzige Ergebnis-Meldung von `list_events` kostet im Hauptkontext viele Token. Diese Sitzung stand schon nach dem Start bei rund 155.000. Den genauen Vergleich soll deshalb der Hilfsagent machen.

## 3. Nächster Schritt (für AppDesign 0017)

1. Lagebild als eigene Antwort mit Kachel (0 Nr. 15), Backlog-Köpfe mit `node werkzeug/backlog.mjs`.
2. Testfall-Liste zu APD-162 (0 Nr. 1, `arbeit/APD-162 Testfall-Liste.md`, Fälle wie in `arbeit/APD-162 0016 Möglichkeiten.md` a) und den Wortlaut der Zeile für die `CLAUDE.md` (0 Nr. 29) vorlegen, beides im Fenster freigeben lassen.
3. `vorbereiten --ad 5.2.0` (ohne `--app`) auf `vorbereitung-5.2.0`.
4. **Hilfsagent** (Opus 5.5, Aufwand hoch, 2-h-Erinnerung, Stand-Datei `arbeit/APD-162 0017 Stand Hilfsagenten.md`):
   - Probe-Prüflauf in `veroeffentlichen.mjs` und die Fälle im Selbsttest einbauen.
   - Dazu der genaue Tokenvergleich 0011, 0012, 0013 und 0015 aus den Ergebnis-Meldungen (`list_events`, `kinds: ["result"]`, je Arbeitsprozess die letzte Meldung). Klären, ob die Hilfsagenten mitgezählt sind. Ergebnis als Tabelle in den Bericht.
5. Texte (CHANGELOG 5.2.0, Backlog, Versionsgeschichten, `CLAUDE.md`-Zeile), `fassung`, `stufe`, Bau-Frage ‚Soll ich Version 5.2.0 mit APD-162 erstellen (Prüflauf voll)?‘.
6. `los` (ohne `--app`). Damit läuft APD-162 zum ersten Mal selbst: als Probe über die Kopie des Reiselogbuchs mit Fassung 5.2.0. Danach der Bericht.

## 4. Danach

- Reiselogbuch auf die neueste Fassung heben (nur nach Rückfrage, 0 Nr. 10), am besten mit RLB-132 und RLB-133.
- APD-142 mit der Bestandsaufnahme `index.html` → Beans auf Stand v5/; APD-147 (Priorität 2).
- Weitere Priorität 1: APD-135, APD-136, APD-148, APD-149.

## 5. Neue Vereinbarungen

- APD-162: Möglichkeit a (steht im Backlog). Keine neue Regel.

## 6. Zuerst lesen

- Diese Datei.
- Die **ganze Zusammenarbeit 3.22.0**.
- Die Überschriften der Designrichtlinien.
- Die Backlog-Köpfe mit `node werkzeug/backlog.mjs`, dazu `node werkzeug/backlog.mjs APD-162`.
- `arbeit/APD-162 0016 Möglichkeiten.md`.
- Mehr erst bei Bedarf (0 Nr. 15). **Sparsam bleiben:** keine Ergebnis-Meldungen anderer Sitzungen im Hauptkontext lesen, das macht der Hilfsagent.

## 7. Starttext für die neue Sitzung

In der Sitzung müssen **AppDesign** und **ReiseLogBuch** verfügbar sein.

```
AppDesign 0017 – APD-162 Probe-Prüflauf (AppDesign 5.2.0)

Lies im Repo g811141a/AppDesign zuerst UEBERGABE.md (Branch main), dann die GANZE Zusammenarbeit allgemein (3.22.0), die Überschriften der Designrichtlinien, die Backlog-Köpfe mit node werkzeug/backlog.mjs, den Eintrag node werkzeug/backlog.mjs APD-162 und arbeit/APD-162 0016 Möglichkeiten.md. Prüfe Modell und Aufwand (get_session, Sitzungsdatei, CLAUDE_CODE_EFFORT_LEVEL) und Hooks; hole g811141a/ReiseLogBuch dazu (Branch main) und richte die Tests ein wie in der AppDesign-CLAUDE.md unter ‚Arbeitsumgebung‘. Lagebild als eigene Antwort (im Chat und als Markdown-Datei) mit Kachel; danach nach UEBERGABE.md Abschnitt 3: Testfall-Liste und CLAUDE.md-Wortlaut zu APD-162 (Möglichkeit a, Probe-Prüflauf) freigeben lassen, vorbereiten --ad 5.2.0, Einbau und genauer Tokenvergleich mit einem Hilfsagenten, Texte, Bau-Frage, los, Bericht. Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander, mit 2-h-Erinnerung nach 0 Nr. 30; Fable 5.2 vorerst nicht verwenden. Diese Sitzung kann keine weitere starten (Tiefe 8 von 8).
```

**Name der neuen Sitzung:** ‚AppDesign 0017 – APD-162 Probe-Prüflauf (AppDesign 5.2.0)‘.
