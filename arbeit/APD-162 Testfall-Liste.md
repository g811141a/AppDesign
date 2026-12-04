# APD-162 – Testfall-Liste: Probe-Prüflauf ohne vorbereitete App

**04.12.2026** · Sitzung AppDesign 0017 · nach 0 Nr. 1 · Entscheidung: Möglichkeit a (`arbeit/APD-162 0016 Möglichkeiten.md`)

## Was gebaut wird

- `los` ohne vorbereitete App: Für jede App aus `werkzeug/apps.json`, die neben AppDesign liegt, legt `los` eine Kopie **neben AppDesign** an
  (`.probe-<name>/`, damit `../AppDesign/…` und `../../AppDesign/…` gleich auflösen). Eine alte Kopie von einem abgebrochenen Lauf wird vorher gelöscht.
- In der Kopie wird `fassung/<alt>/` durch `fassung/X/` ersetzt, in `index.html`, `sw.js` und allen Dateien unter `tests/`. Dazu kommt
  `AD_NEEDED = '<alt>'` → `'X'` in `index.html`, damit die Versionsprüfung (R-10.3) zur Fassung passt.
- In der Kopie läuft `node tests/alle.mjs` **voll** (ohne `--nur`), mit derselben Wackler-Regel wie sonst (APD-85).
  Ist die Probe rot, folgt ‚Probe-Prüflauf <App> mit Fassung X rot – nichts veröffentlicht‘ und kein Push.
- Danach wird die Kopie gelöscht, auch bei Rot oder Abbruch. Das App-Repo bleibt unverändert und wird nicht gehoben.
- Die Zusammenfassung am Ende nennt die Probe, zum Beispiel ‚Probe-Prüflauf Reiselogbuch mit Fassung X: grün (App bleibt auf <alt>)‘.
- AD-Bean: keine, weil nur ein Werkzeug geändert wird (kein `ui.js`, kein `design.css`).

## Fälle (Testfall (automatisch), im Selbsttest `werkzeug/veroeffentlichen-selbsttest.mjs`)

Gerät, Lage, Darstellung und Handlung gibt es hier nicht, weil nur ein Werkzeug geändert wird. Die Daten sind: ohne App, mit App, Probe rot und Probe grün.

| Nr. | Fall | Erwartet | Prüfung |
|---|---|---|---|
| F-1 | `los` ohne vorbereitete App, Probe grün | Die nachgebildete `tests/alle.mjs` läuft in `.probe-reiselogbuch/` und ohne `--nur`. Zur Zeit des Laufs laden dort `index.html`, `sw.js` und `tests/` nur `fassung/X/`, und `AD_NEEDED` ist `X`. Danach veröffentlicht `los` AppDesign X, und die Zusammenfassung nennt die Probe. | neuer Fall im Selbsttest |
| F-2 | `los` ohne vorbereitete App, Probe rot (`SCHEIN_ROT=1`) | Es folgt ein Abbruch mit ‚… rot – nichts veröffentlicht‘, und `origin/main` beider Repos bleibt unverändert. | neuer Fall im Selbsttest |
| F-3 | nach F-1 und nach F-2 | `.probe-reiselogbuch/` gibt es nicht mehr. Im App-Repo sind `git status` leer und `HEAD` unverändert, und `index.html` lädt weiter `fassung/<alt>/`. | neuer Fall im Selbsttest |
| F-4 | `los` mit vorbereiteter App (wie bisher) | Es gibt keine Probe und keine Kopie, und der Prüflauf läuft wie bisher im App-Repo. | erweitert einen vorhandenen Fall (APD-5/E-4 bzw. der grüne Lauf), keine neue Prüfung |

- **Grundregeln:** Wie bisher läuft der Selbsttest selbst über `los` (Abschnitt 0 Nr. 9, geändertes Werkzeug → `veroeffentlichen-selbsttest.mjs`).
- **Testfall (User):** keiner. Das Werkzeug läuft nur in der Cloud, nicht am Gerät. Der Usertest P-n hat deshalb nur /0 ‚Version prüfen‘.
- **Prüfzeit:** Der Selbsttest dauert ein paar Sekunden länger (Schätzung). Eine AppDesign-Version ohne App braucht künftig einen vollen Lauf (rund 75 min, Schätzung aus der CLAUDE.md).

## Erster echter Lauf

- `los` für AppDesign 5.2.0 ist der erste Probe-Prüflauf: eine Kopie des Reiselogbuchs 3.60.0 mit Fassung 5.2.0.
- Weil 5.1.0 nie voll geprüft wurde (APD-162), zeigt dieser Lauf auch Brüche aus 5.1.0.

## Ergänzung beim Einbau (bestätigt 04.12.2026, Sitzung AppDesign 0017, im Fenster)

- Die Kopie bekommt zusätzlich die Versionsstellen der Doku wie bei `vorbereiten` (README R-10.4, `PROMPT.md`, eigene Designrichtlinie, im CHANGELOG der
  Block /0 der neuesten Version) und ein leeres `git init` – sonst wäre `doku-regeln` allein wegen der Kopie rot.
- Neuer Handbefehl `probe [--app name] [--loeschen]` (legt nur die Kopie an bzw. löscht sie) – bleibt.
