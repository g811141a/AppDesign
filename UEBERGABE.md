# Übergabe an die nächste Sitzung

**Stand 05.12.2026** · geschrieben in ‚AppDesign 0024 – Usertest P-132 und `sw.js`-Basis‘. Automatische Übergabe nach 0 Nr. 13
(`messung.mjs`: Kontext 197.534 Token, Grenze etwa 200.000), nachdem Stufe 2 des Versuchs in Safari hochgeladen war.
- Die vorige Fassung dieser Datei (AppDesign 0023) steht im Git-Verlauf, Commit `0d90e0e`.

## 1. Lagebild

| Teil | Version |
|---|---|
| Reiselogbuch | **3.62.0** veröffentlicht, lädt Fassung **5.4.0**; danach nur Backlog (P-132 erledigt, Commit `0a528da`) |
| AppDesign | **5.4.0** veröffentlicht; danach nur `arbeit/`, Backlog und diese Datei (bis Commit `d120ac0` und der Übergabe) |
| ReiseLogBuch-Import | 1.4.1 (in 0020 bis 0024 nicht geholt) |
| Zusammenarbeit allgemein | 3.22.0 |
| `CLAUDE.md` | AppDesign **2.17.0** · Reiselogbuch 3.10.0 · Import 1.2.0 |

- **Chatnummer:** Die nächste Sitzung heißt **AppDesign 0025 – Versuch Stufe 2 und Muster `serviceworker`**, danach kommt 0026.
- **Modell und Aufwand:** 0024 lief mit Opus 5.5 und Aufwand hoch, eingestellt wie tatsächlich, ohne `model_fallback`; `CLAUDE_CODE_EFFORT_LEVEL`
  ungesetzt. Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander; Fable 5.2 vorerst nicht verwenden.
- **Nutzungsgrenze:** `get_session` lieferte in 0024 keine `rate_limit_info`; laut 0023 7-Tage-Fenster, Rücksetzung **10.12.2026 07:00 UTC**.
- **Sitzungskette:** 0024 hatte Tiefe 6 von 8.
- **Hooks:** in den Einstellungsdateien keine; nur der Stop-Hook der Umgebung.
- **Offene Usertests:** keine. P-132 alles in Ordnung (Nutzer 05.12.2026, im Fenster).
- **Offene Rückmeldung:** **Versuch in Safari, Stufe 2 (V/5)** – in der neuen Sitzung zuerst danach fragen (0 Nr. 13), ohne Empfehlung.

## 2. Ergebnisse der Sitzung 0024

- **P-132:** alles in Ordnung, im Backlog des Reiselogbuchs unter ‚Erledigt‘.
- **APD-142/J-5 (Nutzer 05.12.2026, im Fenster):** `sw.js`-Basis nach **Möglichkeit a**:
  - Der gemeinsame Teil kommt als eigene Datei der Fassung `serviceworker.js` (neue AD-Bean `serviceworker`), eingebunden mit `importScripts`.
  - Die `sw.js` der App nennt nur Cache-Name, Pfad der Fassung (`AD_FASSUNG`) und eigene Dateien.
  - Möglichkeiten, Safari-Quellen und Skizze: `arbeit/APD-142 0024 Klärung sw-Basis.md`.
- **Versuch in Safari:**
  - In AppDesign unter `arbeit/APD-142/` liegen `app/` mit `index.html`, `manifest.json` und `sw.js` (5 Zeilen) sowie `basis-1/` und `basis-2/` mit `serviceworker.js` und `probe.js`.
  - Prüfung: `node 'arbeit/APD-142 0024 Versuch prüfen.mjs'` – grün in Chromium und WebKit, Gegenprobe `GEGENPROBE=1` rot.
  - **Stufe 1 (V/1–V/4) am iPhone: alles ok** (Nutzer 05.12.2026, im Fenster).
  - **Stufe 2 hochgeladen** (Commit `d120ac0`, `sw.js` und `index.html` auf `basis-2`). Die Rückmeldung steht noch aus.
  - Schritte: `arbeit/APD-142 0024 Versuch Safari.md`.
- **Auffällig (einzeln vorschlagen, 0 Nr. 24):** Im ersten Prüflauf blieb in Chromium nach dem Update der alte Speicher neben dem neuen stehen, im zweiten nicht.
  - Vermutung: Der alte Service Worker legt mit `keep()` bzw. `merke()` noch eine Antwort in seinen Speicher, nachdem der neue ihn gelöscht hat.
  - Dieselbe Stelle steht in der `sw.js` des Reiselogbuchs 3.62.0.

## 3. Nächster Schritt (für AppDesign 0025)

1. Lagebild mit Kachel (0 Nr. 15). Darin die Rückmeldung zu **Stufe 2** erfragen, ohne Empfehlung. Die Schritte stehen vollständig in der Datei und im Chat:

   **V/5 – Update auf eine neue Basis (iPhone)**
   1. ‚Versuch SW‘ ganz schließen (vom unteren Rand nach oben wischen und wegschieben) und mit Netz vom Home-Bildschirm öffnen; falls noch ‚Basis: 1‘ steht, ein zweites Mal ganz schließen und öffnen.
   2. Erwartet: ‚Service Worker: steuert die Seite‘ · ‚Basis: 2‘ · ‚Netz: an‘ · ‚Datei der Basis in der Seite: 2‘.
   3. ‚Versuch SW‘ ganz schließen, Flugmodus ein, vom Home-Bildschirm öffnen.
   4. Erwartet: ‚Basis: 2‘ · ‚Netz: aus‘ · ‚Datei der Basis in der Seite: 2‘. Danach Flugmodus aus.

2. Nach ‚alles ok‘ weiter nach 0 Nr. 25 mit dem Muster für die AD-Bean `serviceworker`:
   - Schnittstelle `AD.createServiceWorker({ cache, fassung, files })`. Die Bean nimmt `ui.js` und `design.css` ihrer Fassung selbst in den Speicher.
   - Testfall-Liste (0 Nr. 1); Anpassungen in `veroeffentlichen.mjs`, `version.mjs`, `offline.mjs` und der Vorlage.
   - Wortlaut für Designrichtlinie 11 und 15.20 zur Freigabe (0 Nr. 29).
   - Dann die Bau-Frage: AppDesign 5.5.0 mit Reiselogbuch 3.63.0, Prüflauf voll.
   - Umsetzung über einen Hilfsagenten (0 Nr. 30).
3. Nach dem Bau den Versuch `arbeit/APD-142/` stehen lassen oder löschen – fragen.

## 4. Danach

- APD-142 Schritt 2 `searchfield`, 3 `scrollanchor` (Priorität 1).
- Einzeln vorschlagen (‚Ins Backlog übernehmen?‘, 0 Nr. 24):
  - Befunde aus 0022: `ui.js` liest globale Namen der App, `--bar-h`/`--side-w`, totes `sideOver`, Linkfarbe in `outputCss`.
  - Befunde aus 0023: kein Hinweis bei fehlender bzw. zu alter `ui.js`; Ereignis `mismatch` nicht automatisch geprüft; `tests/README.md` nennt die neuen Fälle von `version.mjs` und die Gegenprobe `version` nicht.
  - Befund aus 0024: der alte Speicher nach einem Update (Abschnitt 2).
- Die AppDesign-`CLAUDE.md` schätzt ‚voll ~75 min‘; gemessen wurden zuletzt 103, 95, 94:59 und 105:44 min. Den Wortlaut nur nach 0 Nr. 29 ändern.

## 5. Neue Vereinbarungen

- Keine neue Regel. Die Entscheidung APD-142/J-5 steht im Backlog von AppDesign.

## 6. Zuerst lesen

- Diese Datei, die **ganze Zusammenarbeit 3.22.0**, die Überschriften der Designrichtlinien und `node werkzeug/backlog.mjs`.
- Für den Versuch: `arbeit/APD-142 0024 Versuch Safari.md`.
- Für das Muster: `arbeit/APD-142 0024 Klärung sw-Basis.md`, `node werkzeug/backlog.mjs APD-142`, Designrichtlinie 11 und 15.20.
- Alles Weitere erst bei Bedarf (0 Nr. 15).

## 7. Starttext für die neue Sitzung

In der Sitzung müssen **AppDesign** und **ReiseLogBuch** verfügbar sein.

```
AppDesign 0025 – Versuch Stufe 2 und Muster serviceworker

Lies im Repo g811141a/AppDesign zuerst UEBERGABE.md (Branch main), dann die GANZE Zusammenarbeit allgemein (3.22.0), die Überschriften der Designrichtlinien und die Backlog-Köpfe mit node werkzeug/backlog.mjs. Prüfe Modell und Aufwand (get_session, Sitzungsdatei, CLAUDE_CODE_EFFORT_LEVEL) und Hooks. Hole g811141a/ReiseLogBuch dazu (Branch main). Gib das Lagebild als eigene Antwort (im Chat und als Markdown-Datei) mit Kachel und frage darin die Rückmeldung zu Stufe 2 des Versuchs in Safari ab (V/5, Schritte in UEBERGABE.md Abschnitt 3 und arbeit/APD-142 0024 Versuch Safari.md). Danach, wenn V/5 in Ordnung ist, APD-142 sw.js-Basis nach 0 Nr. 25 weiter klären: Muster der AD-Bean serviceworker mit Testfall-Liste, Wortlaut Designrichtlinie 11 und 15.20, Bau-Frage (AppDesign 5.5.0 mit Reiselogbuch 3.63.0) – Grundlage arbeit/APD-142 0024 Klärung sw-Basis.md und APD-142/J-5 im Backlog. Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander, mit 2-h-Erinnerung nach 0 Nr. 30; Fable 5.2 vorerst nicht verwenden.
```

**Name der neuen Sitzung:** ‚AppDesign 0025 – Versuch Stufe 2 und Muster `serviceworker`‘.
