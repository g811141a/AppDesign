# APD-162 – Möglichkeiten der Umsetzung

**04.12.2026** · Sitzung AppDesign 0016 · nach 0 Nr. 25

## Befund (aus `werkzeug/veroeffentlichen.mjs`)

- `los` ohne `--app` nimmt nur die Apps, deren Version neuer ist als auf `origin/main`. Ist keine vorbereitet, schreibt es ‚ℹ Keine App vorbereitet – nur AppDesign X‘.
- Danach laufen nur die Selbsttests der Werkzeuge, die sich seit `main` geändert haben. `tests/alle.mjs` startet nur je vorbereiteter App. Ohne App gibt es also keinen Prüflauf, und `los` veröffentlicht trotzdem.
- Die Prüfskripte einer App laden fest ihre Fassung (z. B. `../../AppDesign/fassung/5.0.0/tests/doku.mjs`). Die neue Fassung lässt sich deshalb nur mit einer **Kopie der App** prüfen, in der die Fassung ersetzt ist. So hat es der Probe-Runner des Hilfsagenten in 0015 gemacht.

## a) Probe-Prüflauf über eine Kopie der App (Empfohlen)

- **Was sie kann:** `los` ohne vorbereitete App prüft AppDesign X trotzdem voll.
  - Für jede App aus `werkzeug/apps.json`, die neben AppDesign liegt, legt `los` eine Kopie im Arbeitsbereich neben AppDesign an (z. B. `.probe-reiselogbuch/`).
  - In der Kopie wird `fassung/<alt>/` durch `fassung/X/` ersetzt, in `index.html`, `sw.js` und `tests/`.
  - Dort läuft `node tests/alle.mjs`, voll in Chromium und WebKit, mit derselben Wackler-Regel wie sonst.
  - Ist die Probe rot, wird nichts veröffentlicht. Danach räumt `los` die Kopie weg. Das App-Repo selbst bleibt unverändert und wird nicht gehoben.
  - So hält `los` die Bau-Frage ‚Prüflauf voll‘ auch ohne App ein. Brüche in der neuen Fassung zeigen sich dann beim Bau, nicht erst beim Heben der App.
- **Einbau:** nur im Werkzeug `werkzeug/veroeffentlichen.mjs` (eine neue Funktion für die Probe), dazu eine Zeile in der Hilfe und in der AppDesign-`CLAUDE.md` (Wortlaut nach 0 Nr. 29).
  - AD-Bean: keine, weil nur ein Werkzeug geändert wird (kein `ui.js`, kein `design.css`).
- **Neue Testfälle (automatisch):** 3 Fälle im Selbsttest `werkzeug/veroeffentlichen-selbsttest.mjs`, keine neue Prüfdatei:
  1. Ohne App startet der Probe-Lauf mit `fassung/X/` in der Kopie.
  2. Ist die Probe rot, bricht `los` ab und veröffentlicht nichts.
  3. Danach sind die Kopie weg und das App-Repo unverändert.
- **Prüfzeit:** Der Selbsttest dauert ein paar Sekunden länger (Schätzung). Eine AppDesign-Version ohne App braucht künftig einen vollen Lauf, rund 75 min wie mit App. Bisher waren es nur wenige Minuten, dafür ohne Prüfung.

## b) Abbruch mit Hinweis

- **Was sie kann:** `los` ohne vorbereitete App bricht vor allem ab, ohne Prüfung und ohne Push: ‚Keine App vorbereitet – AppDesign X allein wird nicht geprüft. Mit einer App vorbereiten: `vorbereiten --ad X --app reiselogbuch=Y` (Heben nur nach Rückfrage).‘
- **Einbau:** wenige Zeilen in `veroeffentlichen.mjs`. AD-Bean: keine, weil nur ein Werkzeug geändert wird.
- **Neue Testfälle (automatisch):** 1 Fall im Selbsttest: Ohne App bricht `los` ab, nichts wird gepusht.
- **Prüfzeit:** keine Änderung. Der Nachteil: Jede AppDesign-Version braucht künftig eine App, die gehoben wird (immer mit Rückfrage). Eine reine Werkzeug-Version wie 5.1.0 ginge nicht mehr allein.

## Empfehlung

**a)**, weil sie die Lücke schließt, ohne dass du jedes Mal eine App heben musst. Sie macht genau das, was die Bau-Frage verspricht.

## Weiter

- Den Einbau macht ein Hilfsagent (0 Nr. 30), mit Opus 5.5, Aufwand hoch, 2-h-Erinnerung und Stand-Datei (angelegt in 0017 als `arbeit/APD-162 0017 Stand Hilfsagenten.md`). Er macht den genauen Tokenvergleich mit (0011, 0012, 0013, 0015).
- **Kontext:** Diese Sitzung steht schon nahe an der Übergabegrenze von 200.000. Wahrscheinlich übergebe ich nach deiner Entscheidung an 0017. Dort gibt es dann Testfall-Liste, Auftrag an den Hilfsagenten, Bau-Frage (AppDesign 5.2.0) und `los`.
