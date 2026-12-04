# Übergabe an die nächste Sitzung

**Stand 04.12.2026** · geschrieben in ‚AppDesign 0020 – Usertest P-131‘. Übergeben mit Zustimmung des Nutzers (Fenster ‚Eintragen und übergeben‘), weil Bau und Prüflauf über 200.000 Token kämen; laut `messung.mjs` war der Kontext zuletzt 168.418 Token groß.
- Die vorige Fassung dieser Datei (AppDesign 0019) steht im Git-Verlauf, Commit `dea17ab`.

## 1. Lagebild

| Teil | Version |
|---|---|
| Reiselogbuch | **3.61.0** veröffentlicht, lädt Fassung 5.2.0 |
| AppDesign | **5.2.0** veröffentlicht; Arbeitsstand `v5/`, `v4/` bleibt auf 4.71.1 |
| ReiseLogBuch-Import | 1.4.1 (in 0020 nicht geholt) |
| Zusammenarbeit allgemein | 3.22.0 |
| `CLAUDE.md` | AppDesign 2.16.0 · Reiselogbuch 3.10.0 · Import 1.2.0 |

- **Chatnummer:** Die nächste Sitzung heißt **AppDesign 0021 – AppDesign 5.3.0**, danach kommt 0022.
- **Modell und Aufwand:** 0020 lief mit Opus 5.5 und Aufwand hoch, eingestellt wie tatsächlich, ohne `model_fallback`. `CLAUDE_CODE_EFFORT_LEVEL` ist ungesetzt.
  - Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander. Fable 5.2 vorerst nicht verwenden.
- **Nutzungsgrenze:** 7-Tage-Fenster, ‚allowed_warning‘, setzt am **10.12.2026 um 07:00 UTC** zurück.
- **Sitzungskette:** 0020 hatte Tiefe 2 von 8.
- **Hooks:** in den Einstellungsdateien keine; nur der Stop-Hook der Umgebung.
- **Offene Usertests:** **keine**.

## 2. Ergebnisse der Sitzung 0020

- **Usertest P-131: alles ok** (Nutzer 04.12.2026, im Fenster). Er steht im Reiselogbuch-Backlog unter ‚Erledigt‘ (ReiseLogBuch `main`, Commit `6b533d5`).
- **APD-164 neu** (Priorität 2): `vorbereiten` hebt eine App auf eine schon veröffentlichte Fassung (die Lücke aus 0019).
- **APD-164 und APD-163 geklärt und bereit** in ‚0. Nächste Version‘ des AppDesign-Backlogs, für **AppDesign 5.3.0** (nur Werkzeug). Alles steht in `arbeit/APD-164 APD-163 0020 Klärung.md`:
  - **APD-164, Möglichkeit a:** `vorbereiten --app reiselogbuch=X.Y.Z --fassung A.B.C` ohne `--ad`, also `F = X || opt('--fassung') || appFassung(a)`.
    - Abbrüche: Die Fassung liegt nicht auf `origin/main`, sie ist nicht neuer als die Fassung der App, oder `--ad` und `--fassung` kommen zusammen.
    - Der Hinweis in `aeltereFassungen` nennt beide Wege.
    - Testfall-Liste APD-164/V-1 bis V-6, V-6 ist die Gegenprobe `VEROEFF_GEGENPROBE=fassung`.
  - **APD-163, Möglichkeit a:** Vor `removeProbe` kommen `tests/out/wackelt-*.txt` der Kopie ins App-Repo nach `tests/out/`, auch bei rotem Probe-Prüflauf. Die Zusammenfassung bzw. die Abbruchmeldung nennt die Dateien.
    - Testfall-Liste APD-163/W-1 bis W-4, W-4 ist die Gegenprobe `VEROEFF_GEGENPROBE=wackler`.
  - **Wortlaut `CLAUDE.md`** (Abschnitt ‚Veröffentlichen‘) mit Ja freigegeben (0 Nr. 29). Er wird mit dem Bau eingetragen (`CLAUDE.md` 2.17.0).
  - AD-Bean: keine, weil nur das Werkzeug.
- **Messung:** `node werkzeug/veroeffentlichen-selbsttest.mjs` grün, 68 Fälle in 217 s (vor der Änderung). Die Schätzung mit den 10 neuen Fällen: 30–60 s länger.
- **Nicht gelaufen:** `doku-regeln`, weil die Prüfungen nicht eingerichtet waren. Geändert wurden in 0020 nur `BACKLOG.md` (beide Repos) und die neue Arbeitsdatei.

## 3. Nächster Schritt (für AppDesign 0021)

1. Lagebild mit Kachel (0 Nr. 15) als eigene Antwort.
2. Dann die **Bau-Frage** (0 Nr. 21): ‚Soll ich Version AppDesign 5.3.0 mit APD-164 und APD-163 erstellen (Prüflauf voll)?‘
   - Ohne vorbereitete App führt `los` den Probe-Prüflauf voll in einer Kopie des Reiselogbuchs aus. Das Reiselogbuch bleibt auf 5.2.0.
3. Nach dem Ja:
   - Zweig `vorbereitung-5.3.0` anlegen und `vorbereiten --ad 5.3.0` ausführen.
   - Umsetzen durch einen Hilfsagenten (0 Nr. 30, Stand-Datei `arbeit/APD-164 0021 Stand Hilfsagenten.md`).
   - Texte schreiben: CHANGELOG mit ‚AD-Bean: keine, weil …‘ je Thema, Backlog, `CLAUDE.md` 2.17.0 mit Versionsgeschichte.
   - Danach `fassung`, `stufe`, `los`. Die Tests nach der AppDesign-`CLAUDE.md` einrichten (‚Arbeitsumgebung‘).

## 4. Danach

- APD-142 mit der Bestandsaufnahme `index.html` → Beans auf Stand v5/; APD-147 (Priorität 2).
- Punkte mit Priorität 1: APD-135, APD-136, APD-148, APD-149.
- Die AppDesign-`CLAUDE.md` schätzt ‚voll ~75 min‘. Gemessen wurden 103 min (0018) und 95 min (0019). Den Wortlaut nur nach 0 Nr. 29 ändern.

## 5. Neue Vereinbarungen

- Keine neue Regel. Der Wortlaut der `CLAUDE.md` zu APD-164 ist freigegeben und wird mit 5.3.0 eingetragen (Abschnitt 2).

## 6. Zuerst lesen

- Diese Datei, die **ganze Zusammenarbeit 3.22.0**, die Überschriften der Designrichtlinien und `node werkzeug/backlog.mjs`.
- `arbeit/APD-164 APD-163 0020 Klärung.md`. Alles Weitere erst bei Bedarf (0 Nr. 15).

## 7. Starttext für die neue Sitzung

In der Sitzung müssen **AppDesign** und **ReiseLogBuch** verfügbar sein.

```
AppDesign 0021 – AppDesign 5.3.0

Lies im Repo g811141a/AppDesign zuerst UEBERGABE.md (Branch main), dann die GANZE Zusammenarbeit allgemein (3.22.0), die Überschriften der Designrichtlinien, die Backlog-Köpfe mit node werkzeug/backlog.mjs und arbeit/APD-164 APD-163 0020 Klärung.md. Prüfe Modell und Aufwand (get_session, Sitzungsdatei, CLAUDE_CODE_EFFORT_LEVEL) und Hooks. Hole g811141a/ReiseLogBuch dazu (Branch main). Gib das Lagebild als eigene Antwort (im Chat und als Markdown-Datei) mit Kachel; das Fenster stellt die Bau-Frage für AppDesign 5.3.0 mit APD-164 und APD-163 (Prüflauf voll, Probe-Prüflauf). Danach nach UEBERGABE.md Abschnitt 3. Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander, mit 2-h-Erinnerung nach 0 Nr. 30; Fable 5.2 vorerst nicht verwenden.
```

**Name der neuen Sitzung:** ‚AppDesign 0021 – AppDesign 5.3.0‘.
