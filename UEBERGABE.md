# Übergabe an die nächste Sitzung

**Stand 04.12.2026** · geschrieben in ‚AppDesign 0017 – APD-162 Probe-Prüflauf (AppDesign 5.2.0)‘ bei Kontext rund 195.000 (`messung.mjs`, Übergabegrenze 200.000). Übergeben wird nach dem Bericht zu 5.2.0.
- Vorige Fassung dieser Datei (AppDesign 0016): Git-Verlauf, Commit `a85dad0`.

## 1. Lagebild

| Teil | Version |
|---|---|
| Reiselogbuch | **3.60.0** veröffentlicht, lädt Fassung 5.0.0 (main `8b19b8b`) |
| AppDesign | **5.2.0** veröffentlicht (main `b277523`, Pages ‚success‘); Arbeitsstand `v5/`, `v4/` bleibt auf 4.71.1 |
| Zusammenarbeit allgemein | 3.22.0 |
| `CLAUDE.md` | AppDesign 2.16.0 · Reiselogbuch 3.10.0 |

- **Chatnummer:** Die nächste Sitzung heißt **AppDesign 0018 – Startfrage**, danach 0019.
- **Modell und Aufwand:** 0017 lief mit Opus 5.5, Aufwand hoch (eingestellt und tatsächlich), ohne `model_fallback`; `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt. Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander; Fable 5.2 vorerst nicht.
- **Nutzungsgrenze:** 7-Tage-Fenster, ‚allowed_warning‘, setzt am **10.12.2026 um 07:00 UTC** zurück.
- **Sitzungskette:** 0017 hatte Tiefe 8 von 8 und konnte weder eine Sitzung starten noch Erinnerungen (`send_later`) anlegen; die 2-h-Erinnerung nach 0 Nr. 30 fiel deshalb aus. **0018 öffnet der Nutzer selbst** (neuer Chat in derselben Umgebung, Starttext einfügen) – sie beginnt wieder bei Tiefe 1.
- **Hooks:** in den Einstellungsdateien keine; Stop-Hook der Umgebung.
- **Prüfumgebung:** Chromium (Verweise auf Revision 1243), WebKit, 4 Kerne.
- **Offene Usertests:** keine.

## 2. Ergebnisse der Sitzung 0017

- **AppDesign 5.2.0 veröffentlicht (APD-162 erledigt):** `los` ohne vorbereitete App prüft mit einem Probe-Prüflauf über eine Kopie der App (`.probe-<name>/`, `fassung/X/`, `AD_NEEDED`, Doku-Versionen, leeres `git init`); Handbefehl `probe [--app] [--loeschen]`; Selbsttest APD-162/F-1 bis F-4 (68 Fälle grün); `CLAUDE.md` 2.16.0. Testfall-Liste, Wortlaut, Ergänzungen und Bau-Frage im Fenster freigegeben.
- **Erster echter Probe-Prüflauf:** Der erste `los` brach nach 1 s im Vorlauf ab (im CHANGELOG fehlte ‚APD-162/‘ vor den Testfall-Nummern, APD-78/S-1) – nichts veröffentlicht. Der zweite: alle 200 Läufe grün in 103:13 min, 2 Wackler (WebKit: `ablauf-drehen-iphone`, `ablauf-blatt (iPhone)`).
- **Bericht:** `arbeit/APD-162 0017 Bericht 5.2.0.md` (dem Nutzer noch nicht im Fenster zur Rückmeldung vorgelegt – siehe 3.).
- **Tokenvergleich:** `arbeit/APD-162 0017 Tokenvergleich.md` – Hilfsagenten zählen in `modelUsage` mit, die letzte Ergebnis-Meldung enthält die Summe der ganzen Sitzung (belegt). 0011 151,82 USD · 0012 20,03 · 0013 15,83 · 0014 4,84 · 0015 6,96 · 0016 2,66. Hilfsagent 0017: 368.301 Token, 91 Werkzeugaufrufe.

## 3. Nächster Schritt (für AppDesign 0018)

1. Lagebild mit Kachel (0 Nr. 15), dazu den Bericht 5.2.0 (`arbeit/APD-162 0017 Bericht 5.2.0.md`) in Datei und Chat zeigen.
2. **Offene Frage aus 0017** (im Fenster stellen): Neues Thema **APD-163** ‚Wackler-Ausgaben des Probe-Prüflaufs retten‘ (die `tests/out/wackelt-*.txt` der Kopie gehen mit dem Löschen verloren; vorher ins App-Repo nach `tests/out/` kopieren) – ins Backlog übernehmen? Empfehlung: ja, Priorität 2. Dazu: Schätzung ‚voll ~75 min‘ in der `CLAUDE.md` – gemessen 103 min (nur nennen; Änderung des Wortlauts nur nach 0 Nr. 29).
3. Danach die Startfrage (0 Nr. 19).

## 4. Danach

- Reiselogbuch auf Fassung 5.2.0 heben (nur nach Rückfrage, 0 Nr. 10), am besten mit RLB-132 und RLB-133 – der Probe-Prüflauf hat gezeigt, dass 5.2.0 mit dem Reiselogbuch 3.60.0 grün ist.
- APD-142 mit der Bestandsaufnahme `index.html` → Beans auf Stand v5/; APD-147 (Priorität 2).
- Weitere Priorität 1: APD-135, APD-136, APD-148, APD-149.

## 5. Neue Vereinbarungen

- APD-162: Probe-Prüflauf (steht in der AppDesign-`CLAUDE.md` 2.16.0). Keine neue Regel in der Zusammenarbeit.

## 6. Zuerst lesen

- Diese Datei, die **ganze Zusammenarbeit 3.22.0**, die Überschriften der Designrichtlinien, `node werkzeug/backlog.mjs`.
- `arbeit/APD-162 0017 Bericht 5.2.0.md`. Mehr erst bei Bedarf (0 Nr. 15).

## 7. Starttext für die neue Sitzung

In der Sitzung müssen **AppDesign** und **ReiseLogBuch** verfügbar sein.

```
AppDesign 0018 – Startfrage

Lies im Repo g811141a/AppDesign zuerst UEBERGABE.md (Branch main), dann die GANZE Zusammenarbeit allgemein (3.22.0), die Überschriften der Designrichtlinien, die Backlog-Köpfe mit node werkzeug/backlog.mjs und arbeit/APD-162 0017 Bericht 5.2.0.md. Prüfe Modell und Aufwand (get_session, Sitzungsdatei, CLAUDE_CODE_EFFORT_LEVEL) und Hooks; hole g811141a/ReiseLogBuch dazu (Branch main) und richte die Tests ein wie in der AppDesign-CLAUDE.md unter ‚Arbeitsumgebung‘. Lagebild als eigene Antwort (im Chat und als Markdown-Datei) mit Kachel, dazu der Bericht 5.2.0; dann die offene Frage aus UEBERGABE.md Abschnitt 3 (APD-163 ins Backlog?) und danach die Startfrage. Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander, mit 2-h-Erinnerung nach 0 Nr. 30; Fable 5.2 vorerst nicht verwenden.
```

**Name der neuen Sitzung:** ‚AppDesign 0018 – Startfrage‘.
