# Übergabe an die nächste Sitzung

**Stand 05.12.2026** · geschrieben in ‚AppDesign 0025 – Versuch Stufe 2 und Muster `serviceworker`‘. Übergabe nach 0 Nr. 13 vor dem Bau
(`messung.mjs`: Kontext 179.071 Token; ein Bau mit vollem Prüflauf passt nicht mehr hinein).
- Die vorige Fassung dieser Datei (AppDesign 0024) steht im Git-Verlauf, Commit `1704258`.

## 1. Lagebild

| Teil | Version |
|---|---|
| Reiselogbuch | **3.62.0** veröffentlicht, lädt Fassung **5.4.0** (`main` Commit `0a528da`) |
| AppDesign | **5.4.0** veröffentlicht; danach nur `arbeit/`, Backlog und diese Datei |
| ReiseLogBuch-Import | 1.4.1 (in 0020 bis 0025 nicht geholt) |
| Zusammenarbeit allgemein | 3.22.0 |
| `CLAUDE.md` | AppDesign **2.17.0** · Reiselogbuch 3.10.0 · Import 1.2.0 |

- **Chatnummer:** Die nächste Sitzung heißt **AppDesign 0026 – Bau `serviceworker` (AppDesign 5.5.0, Reiselogbuch 3.63.0)**, danach kommt 0027.
- **Modell und Aufwand:** 0025 lief mit Opus 5.5 und Aufwand hoch, eingestellt und tatsächlich gleich, ohne `model_fallback`; `CLAUDE_CODE_EFFORT_LEVEL`
  ungesetzt. Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander; Fable 5.2 vorerst nicht verwenden.
- **Nutzungsgrenze:** 7-Tage-Fenster, Status Warnung (`allowed_warning`), Rücksetzung **10.12.2026 07:00 UTC**.
- **Sitzungskette:** 0025 hatte Tiefe 7 von 8. **0026 hat Tiefe 8 und kann 0027 nicht mehr selbst starten** – dann öffnet der Nutzer einen neuen Chat in derselben Umgebung und fügt den Starttext ein (2.5).
- **Hooks:** in den Einstellungsdateien keine; nur der Stop-Hook der Umgebung.
- **Offene Usertests:** keine.
- **Offene Rückmeldung:** keine.

## 2. Ergebnisse der Sitzung 0025

- **Versuch in Safari:** Stufe 1 und 2 (V/1–V/5) am iPhone alles ok (Nutzer 05.12.2026, im Fenster), im Backlog eingetragen.
- **APD-142/J-6 (Nutzer 05.12.2026, im Fenster):**
  - Muster und Schnittstelle der AD-Bean `serviceworker` bestätigt: `AD.createServiceWorker({ cache, fassung, files })`, nur lesen `timeout`, `stored`.
  - Befund ‚alter Speicher nach dem Update‘ wird in der Bean mit behoben (APD-142/S-5).
  - Der Versuch `arbeit/APD-142/basis-2/` gilt als Entwurf (Designrichtlinie 14); die Katalogdatei entsteht beim Bau.
  - Wortlaut für Designrichtlinie 11, 14, 15.20, R-1.13, R-10.3 und Liste 15 freigegeben.
  - Alles in `arbeit/APD-142 0025 Muster serviceworker.md` (Schnittstelle 2, `sw.js` 3, Verhalten 4, Anpassungen 5, Testfall-Liste APD-142/S-1 bis APD-142/S-9 in 6, Wortlaut 7).
- **Bau-Frage mit ‚Ja‘ beantwortet (Nutzer 05.12.2026, im Fenster):** AppDesign 5.5.0 mit Reiselogbuch 3.63.0, Prüflauf voll (`arbeit/APD-142 0025 Bau-Frage.md`).
  Im Backlog unter ‚0. Nächste Version‘ (1 Punkt bereit).

## 3. Nächster Schritt (für AppDesign 0026)

1. Lagebild mit Kachel (0 Nr. 15). Der Bau ist schon freigegeben – im Fenster nur bestätigen lassen, dass es losgehen soll.
2. Vorbereitungs-Zweige `vorbereitung-5.5.0` (AppDesign) bzw. `vorbereitung-3.63.0` (Reiselogbuch) und
   `node werkzeug/veroeffentlichen.mjs vorbereiten --ad 5.5.0 --app reiselogbuch=3.63.0`.
3. Umsetzung über **einen** Hilfsagenten (0 Nr. 30: Opus 5.5, Aufwand hoch, Stand-Datei `arbeit/APD-142 0026 Stand Hilfsagenten.md`, alle 2 h `send_later`)
   nach dem Muster, Abschnitte 3 bis 7, mit allen Testfällen APD-142/S-1 bis APD-142/S-9 und den Gegenproben APD-142/S-2 und APD-142/S-6.
4. Texte (CHANGELOG mit Testfällen P-133, Zeile ‚AD-Bean: `serviceworker` (neu)‘, Backlog, Versionsgeschichten), `… fassung`, committen,
   `… stufe --app reiselogbuch`, dann `… los --app reiselogbuch` im Hintergrund.
5. Bericht mit Usertest P-133 (/0 Version prüfen; Update von 3.62.0, Start ohne Netz, Netz kommt zurück – iPad und iPhone).
6. Danach fragen, ob der Versuch `arbeit/APD-142/` gelöscht wird.

## 4. Danach

- APD-142 Schritt 2 `searchfield`, 3 `scrollanchor` (Priorität 1).
- Einzeln vorschlagen (‚Ins Backlog übernehmen?‘, 0 Nr. 24):
  - Befunde aus 0022: `ui.js` liest globale Namen der App, `--bar-h`/`--side-w`, totes `sideOver`, Linkfarbe in `outputCss`.
  - Befunde aus 0023: kein Hinweis bei fehlender bzw. zu alter `ui.js`; Ereignis `mismatch` nicht automatisch geprüft; `tests/README.md` nennt die neuen Fälle von `version.mjs` und die Gegenprobe `version` nicht.
- Die AppDesign-`CLAUDE.md` schätzt ‚voll ~75 min‘; gemessen wurden zuletzt 103, 95, 94:59 und 105:44 min. Den Wortlaut nur nach 0 Nr. 29 ändern.

## 5. Neue Vereinbarungen

- Keine neue Regel. Die Entscheidung APD-142/J-6 und der freigegebene Wortlaut stehen im Backlog bzw. in der Musterdatei; der Wortlaut kommt mit dem Bau in die Designrichtlinie.

## 6. Zuerst lesen

- Diese Datei, die **ganze Zusammenarbeit 3.22.0**, die Überschriften der Designrichtlinien und `node werkzeug/backlog.mjs`.
- Für den Bau: `arbeit/APD-142 0025 Muster serviceworker.md`, `arbeit/APD-142/basis-2/serviceworker.js`, `node werkzeug/backlog.mjs APD-142`.
- Alles Weitere erst bei Bedarf (0 Nr. 15).

## 7. Starttext für die neue Sitzung

In der Sitzung müssen **AppDesign** und **ReiseLogBuch** verfügbar sein.

```
AppDesign 0026 – Bau serviceworker (AppDesign 5.5.0, Reiselogbuch 3.63.0)

Lies im Repo g811141a/AppDesign zuerst UEBERGABE.md (Branch main), dann die GANZE Zusammenarbeit allgemein (3.22.0), die Überschriften der Designrichtlinien und die Backlog-Köpfe mit node werkzeug/backlog.mjs. Prüfe Modell und Aufwand (get_session, Sitzungsdatei, CLAUDE_CODE_EFFORT_LEVEL) und Hooks. Hole g811141a/ReiseLogBuch dazu (Branch main). Gib das Lagebild als eigene Antwort (im Chat und als Markdown-Datei) mit Kachel. Die Bau-Frage AppDesign 5.5.0 mit Reiselogbuch 3.63.0 (AD-Bean serviceworker, Prüflauf voll) ist in AppDesign 0025 mit Ja beantwortet: vorbereiten, Umsetzung nach arbeit/APD-142 0025 Muster serviceworker.md (Abschnitte 3 bis 7, Testfälle APD-142/S-1 bis APD-142/S-9) über einen Hilfsagenten, Texte, fassung, stufe, los, Bericht mit Usertest P-133. Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander, mit 2-h-Erinnerung nach 0 Nr. 30; Fable 5.2 vorerst nicht verwenden.
```

**Name der neuen Sitzung:** ‚AppDesign 0026 – Bau `serviceworker` (AppDesign 5.5.0, Reiselogbuch 3.63.0)‘.
