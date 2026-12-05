# Übergabe an die nächste Sitzung

**Stand 05.12.2026** · geschrieben in ‚AppDesign 0021 – AppDesign 5.3.0‘. Übergeben mit Zustimmung des Nutzers (Fenster ‚Übergabe an 0022‘), weil das Thema abgeschlossen ist; laut `messung.mjs` war der Kontext zuletzt 179.277 Token groß.
- Die vorige Fassung dieser Datei (AppDesign 0020) steht im Git-Verlauf, Commit `1620d33`.

## 1. Lagebild

| Teil | Version |
|---|---|
| Reiselogbuch | **3.61.0** veröffentlicht, lädt Fassung 5.2.0 |
| AppDesign | **5.3.0** veröffentlicht (`main` `b0e2ed9`, Pages ‚success‘); Arbeitsstand `v5/`, `v4/` bleibt auf 4.71.1 |
| ReiseLogBuch-Import | 1.4.1 (in 0020 und 0021 nicht geholt) |
| Zusammenarbeit allgemein | 3.22.0 |
| `CLAUDE.md` | AppDesign **2.17.0** · Reiselogbuch 3.10.0 · Import 1.2.0 |

- **Chatnummer:** Die nächste Sitzung heißt **AppDesign 0022 – Nächstes Thema**, danach kommt 0023.
- **Modell und Aufwand:** 0021 lief mit Opus 5.5 und Aufwand hoch, eingestellt wie tatsächlich, ohne `model_fallback`. `CLAUDE_CODE_EFFORT_LEVEL` ist ungesetzt.
  - Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander. Fable 5.2 vorerst nicht verwenden.
- **Nutzungsgrenze:** 7-Tage-Fenster, ‚allowed_warning‘, setzt am **10.12.2026 um 07:00 UTC** zurück.
- **Sitzungskette:** 0021 hatte Tiefe 3 von 8.
- **Hooks:** in den Einstellungsdateien keine; nur der Stop-Hook der Umgebung.
- **Offene Usertests:** **keine** (zu 5.3.0 keiner, weil sich keine App ändert).

## 2. Ergebnisse der Sitzung 0021

- **AppDesign 5.3.0 veröffentlicht** mit APD-164 (`vorbereiten --app name=X.Y.Z --fassung A.B.C`) und APD-163 (Wackler-Ausgaben des Probe-Prüflaufs retten). Umgesetzt durch einen Hilfsagenten (`arbeit/APD-164 0021 Stand Hilfsagenten.md`); Selbsttest 78 Fälle grün in 207 s. `CLAUDE.md` 2.17.0. Bericht: `arbeit/APD-164 0021 Bericht 5.3.0.md`.
- **Probe-Prüflauf voll:** alle 200 Läufe grün in 94:59, 1 Wackler (`ablauf-markierung-menues` · WebKit = APD-157). Seine Ausgabe hat APD-163 gesichert: `arbeit/APD-157 0021 Wackler-Ausgabe.txt`, vermerkt bei APD-157.
- **Erster `los` rot im Vorlauf** (`doku-regeln`, APD-78/S-1): im CHANGELOG standen in Folgezeilen Nummern ohne `APD-164/`. Lehre: jede Zeile, die eine lokale Nummer (V-, W- …) nennt, braucht die Themennummer davor – vor `los` einmal `node tests/doku-regeln.mjs` im Reiselogbuch laufen lassen.
- **APD-165 neu** (Priorität 3, Nutzer 05.12.2026, im Fenster): Feinschliff `vorbereiten --fassung` (drei Auffälligkeiten des Hilfsagenten).

## 3. Nächster Schritt (für AppDesign 0022)

1. Lagebild mit Kachel (0 Nr. 15) als eigene Antwort.
2. Keine Punkte bereit, keine offenen Usertests – Startfrage (0 Nr. 19) ‚Was möchtest du als Nächstes tun?‘ mit Empfehlung aus Abschnitt 4.

## 4. Danach

- APD-142 mit der Bestandsaufnahme `index.html` → Beans auf Stand v5/; APD-147 (Priorität 2).
- APD-157 (Wackler Menü im Aufgehen) hat jetzt eine neue Messung.
- Punkte mit Priorität 1: APD-135, APD-136, APD-148, APD-149.
- Die AppDesign-`CLAUDE.md` schätzt ‚voll ~75 min‘. Gemessen wurden 103 min (0018), 95 min (0019) und 94:59 (0021, Probe-Prüflauf). Den Wortlaut nur nach 0 Nr. 29 ändern.

## 5. Neue Vereinbarungen

- Keine neue Regel.

## 6. Zuerst lesen

- Diese Datei, die **ganze Zusammenarbeit 3.22.0**, die Überschriften der Designrichtlinien und `node werkzeug/backlog.mjs`. Alles Weitere erst bei Bedarf (0 Nr. 15).

## 7. Starttext für die neue Sitzung

In der Sitzung müssen **AppDesign** und **ReiseLogBuch** verfügbar sein.

```
AppDesign 0022 – Nächstes Thema

Lies im Repo g811141a/AppDesign zuerst UEBERGABE.md (Branch main), dann die GANZE Zusammenarbeit allgemein (3.22.0), die Überschriften der Designrichtlinien und die Backlog-Köpfe mit node werkzeug/backlog.mjs. Prüfe Modell und Aufwand (get_session, Sitzungsdatei, CLAUDE_CODE_EFFORT_LEVEL) und Hooks. Hole g811141a/ReiseLogBuch dazu (Branch main). Gib das Lagebild als eigene Antwort (im Chat und als Markdown-Datei) mit Kachel; das Fenster stellt die Startfrage ‚Was möchtest du als Nächstes tun?‘ (0 Nr. 19) mit Empfehlung nach UEBERGABE.md Abschnitt 4. Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander, mit 2-h-Erinnerung nach 0 Nr. 30; Fable 5.2 vorerst nicht verwenden.
```

**Name der neuen Sitzung:** ‚AppDesign 0022 – Nächstes Thema‘.
