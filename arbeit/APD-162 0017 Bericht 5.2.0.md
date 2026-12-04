# Bericht AppDesign 5.2.0 – APD-162 Probe-Prüflauf

**04.12.2026** · Sitzung AppDesign 0017 · Quelle: Ausgabe von `veroeffentlichen.mjs los` (zweiter Lauf), GitHub-Actions-API, `git show origin/main:v5/ui.js`

## Bericht

AppDesign 5.2.0 ist veröffentlicht: Commit `b277523` auf main, Pages-Lauf ‚success‘ nach 109 s, und `AD_VERSION` auf main ist 5.2.0. `los` ohne App prüft jetzt mit dem Probe-Prüflauf: Es kopiert das Reiselogbuch mit Fassung 5.2.0 und lässt darin alle 200 Läufe in Chromium und WebKit laufen. Der Lauf war grün in 103:13 min, mit 2 Wacklern. Schon der erste `los` hat gezeigt, dass die Probe wirkt. Er brach im Vorlauf nach 1 s ab, weil im CHANGELOG die Nummern F-1 bis F-4 ohne ‚APD-162/‘ standen (APD-78/S-1). Nichts wurde veröffentlicht. Nach der Korrektur lief der zweite `los` durch. Ohne die Probe wäre dieser Fehler erst beim Heben des Reiselogbuchs aufgefallen. Das Reiselogbuch bleibt unverändert auf 3.60.0 mit Fassung 5.0.0.

## Alle Änderungen

- **`werkzeug/veroeffentlichen.mjs`:**
  - Probe-Prüflauf ohne vorbereitete App: Kopie `.probe-<name>/` neben AppDesign mit `fassung/X/`, `AD_NEEDED` X, den Doku-Versionen und einem leeren `git init`.
  - Darin läuft `tests/alle.mjs` voll. Ist die Probe rot, wird nichts veröffentlicht, und die Kopie wird danach immer gelöscht.
  - Die Zusammenfassung nennt die Probe.
  - Neuer Handbefehl `probe [--app] [--loeschen]`.
- **`werkzeug/veroeffentlichen-selbsttest.mjs`:** APD-162/F-1 bis APD-162/F-4, grün (68 Fälle).
- **AppDesign-`CLAUDE.md` 2.16.0:** Probe-Prüflauf im Punkt ‚Veröffentlichen‘.
- **Tokenvergleich** 0011 bis 0016: `arbeit/APD-162 0017 Tokenvergleich.md`. Hilfsagenten zählen mit, und eine Meldung enthält die Summe der ganzen Sitzung (belegt).
- **Texte:** CHANGELOG 5.2.0, APD-162 im Backlog unter ‚Erledigt‘, Versionsgeschichte der Designrichtlinie 5.2.0 (keine Regeländerung).

## Apple-Review

Keine Änderung an der App oder an `v5/`: Nur ein Werkzeug ist geändert, deshalb gibt es keinen HIG-Punkt. Das Prüfskript (alle Regeln des Katalogs im Reiselogbuch mit Fassung 5.2.0) ist grün.

## Auffällig

- **Wackler ohne Ausgabe:** Wackelten im Probe-Prüflauf `ablauf-drehen-iphone` (WebKit) und `ablauf-blatt (iPhone)` (WebKit), lagen ihre Ausgaben in `tests/out/` der Kopie. Die Kopie wird danach gelöscht, deshalb sind die Ausgaben weg.
  **Vorschlag für das Backlog (neues Thema APD-163, Priorität 2):** `wackelt-*.txt` vor dem Löschen der Kopie ins App-Repo nach `tests/out/` retten (ist nicht im Repo, wird ignoriert).
- **Dauer:** Der Prüflauf brauchte 103 min statt der in der `CLAUDE.md` geschätzten rund 75 min.

## Usertests

- Keine offenen Usertests. Zu 5.2.0 gibt es keinen, weil sich keine App ändert.

Bitte zuerst alle Testfälle des Usertests prüfen – neue Punkte setze ich erst um, wenn der Usertest erledigt und gefundene Fehler beseitigt sind. (Zurzeit ist keiner offen.)

Nächste Version: keine Punkte bereit · Offen im Backlog: Priorität 1 APD-135, APD-136, APD-148, APD-149; Reiselogbuch RLB-132, RLB-133.
