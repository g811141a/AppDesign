# Bericht AppDesign 5.1.0 (APD-158, APD-159) – AppDesign 0015

**Stand 04.12.2026, 17:15 UTC** · Quellen: Ausgabe von `veroeffentlichen.mjs los`, `git show origin/main`, GitHub-Actions-API, Bericht des Hilfsagenten (`arbeit/APD-158 0015 Stand Hilfsagenten.md`)

## Bericht

AppDesign 5.1.0 ist veröffentlicht: Commit `b51290e` auf `main`, der Pages-Lauf ist ‚success‘ (140 s). Auf `main` stehen `AD_VERSION = '5.1.0'` in `v5/ui.js` und `fassung/5.1.0/ui.js` und die Zusammenarbeit 3.22.0.
Das Reiselogbuch bleibt auf 3.60.0 und lädt weiter die Fassung 5.0.0. Eingebaut hat beides ein Hilfsagent (Opus 5.5, Aufwand hoch). Er hat 206.683 Token und 45 Werkzeugaufrufe gebraucht. Der Wortlaut entspricht genau der Klärung aus 0014.
**Abweichung:** Der volle Prüflauf ist **nicht** gelaufen. `los` ohne `--app` startet `tests/alle.mjs` nur für vorbereitete Apps. Ohne App liefen nur die Selbsttests (`lauf-selbsttest.mjs` und `messung.mjs` ‚alles in Ordnung‘), danach wurde gleich veröffentlicht (143 s). Das hat in 0014 niemand bemerkt, auch ich nicht vor dem Start.

## Alle Änderungen

**APD-158 – Backlog-Köpfe mit `werkzeug/backlog.mjs`**
- `werkzeug/backlog.mjs` (neu): gibt für jedes vorhandene Repo aus:
  - die Kopfzeile;
  - ‚Nächste Version‘ mit der Zeile ‚N Punkte bereit‘ und den bereiten Punkten;
  - die offenen Usertests mit der ganzen Zeile;
  - die Themen in Klärung je eine Zeile ‚Nr · Prio · Titel · Status‘;
  - ‚Später‘ nur mit Nummern.
  `… backlog.mjs APD-n` gibt einen Eintrag ganz aus. Eine unbekannte Nummer bricht mit einer Meldung und Rückgabewert 1 ab. Heute gibt das Werkzeug 1.960 Zeichen aus, die offenen Teile der Backlogs haben rund 35.000 Zeichen.
- `tests/doku.mjs`: `checkBacklogHeads` in `checkCollab` (APD-158/T-1 bis T-4).
- `tests/lauf.mjs`: Gegenprobe `--gegenprobe backlog` (APD-158/T-5).
- Zusammenarbeit 3.22.0: 0 Nr. 15, 0 Nr. 19 und 2.4 (Absatz ‚Lesen‘).
- `README.md` und `tests/README.md`: Werkzeug und Prüfung nachgetragen.

**APD-159 – Kürzere Sitzungen**
- `werkzeug/messung.mjs`: `GRENZE = 200000`.
- `tests/messung.mjs`: APD-20/H-2/K-3 – 199.999 ist nicht fällig, 200.000 ist fällig.
- Zusammenarbeit 3.22.0: 0 Nr. 13, 2.2 und 0 Nr. 30 (‚Hilfsagenten für große Umsetzung, mit Zwischenständen‘).

**Texte:** CHANGELOG 5.1.0, die Versionsgeschichten von Zusammenarbeit (3.22.0) und Designrichtlinie (5.1.0, keine Regeländerung) und das Backlog (APD-158 und APD-159 unter ‚Erledigt‘, ‚0.‘ leer).

## Prüfungen, die gelaufen sind

| Prüfung | Ergebnis |
|---|---|
| `tests/messung.mjs` / `--gegenprobe` | grün / rot wie erwartet (3 Fehler) |
| `doku-regeln` mit den Prüfungen des Arbeitsstands, gegen das Reiselogbuch | ‚alles in Ordnung‘. Davor 5 Fehler: T-n ohne ‚APD-158/‘ in einer Folgezeile, behoben |
| `--gegenprobe backlog` (Arbeitsstand) | ‚alle 1 Läufe wurden rot‘ |
| `--gegenprobe schema` | ‚alle 23 Läufe wurden rot‘ (unverändert) |
| `veroeffentlichen-selbsttest.mjs` | ‚alle Fälle grün‘ (62) |
| `lauf-selbsttest.mjs` | ‚alles in Ordnung‘ (Hilfsagent und `los`) |
| **Voller Prüflauf (alle Prüfungen, Chromium und WebKit)** | **nicht gelaufen** (siehe Abweichung) |

**Einordnung:** `ui.js` und `design.css` haben sich nur in der Versionszeile geändert. Keine App lädt 5.1.0. Ein voller Lauf über das Reiselogbuch hätte die Bausteine der Fassung 5.0.0 geprüft. Neu wären nur die geänderten Prüfdateien `lauf.mjs` und `doku.mjs` gewesen, und die sind durch die Läufe oben abgedeckt. Den vollen Lauf mit 5.1.0 bekommt das Reiselogbuch, sobald es auf 5.1.0 gehoben wird.

## Apple-Review

- Entfällt: Keine Oberfläche hat sich geändert, nur ein Werkzeug, Prüfungen und Regeln. Das HIG- und Regel-Prüfskript (`hig.mjs`) ist ohne vollen Lauf nicht gelaufen.

## Offene Usertests

- Keine. Zu 5.1.0 gibt es keinen Usertest, weil sich keine App ändert. Das Reiselogbuch zeigt weiter AppDesign 5.0.0. (Mein Lagebild nannte noch ‚/0 Version prüfen‘. Das war falsch.)

## Vorschlag neues Thema

- **APD-162 (Vorschlag) – `los` ohne App prüft nicht:** Ist nur AppDesign vorbereitet, soll `los` trotzdem einen Prüflauf starten, oder es bricht ab und nennt die Lücke. Ein Weg: die Prüfungen des Arbeitsstands über die Prüfskripte einer App laufen lassen, so wie der Hilfsagent mit seinem Probe-Runner. Dazu ein Fall im Selbsttest. Empfehlung: Priorität 1, weil die Bau-Frage sonst ‚voll‘ verspricht, ohne dass etwas läuft.

## Noch offen aus APD-159

- Den Tokenvergleich mit einer früheren Sitzung mache ich in der nächsten Sitzung. Diese Sitzung steht bei Kontext 188.782 und übergibt gleich (Grenze jetzt 200.000).

Bitte zuerst alle Testfälle des Usertests prüfen – neue Punkte setze ich erst um, wenn der Usertest erledigt und gefundene Fehler beseitigt sind. (Zu 5.1.0 gibt es keinen Usertest.)

Nächste Version AppDesign: keine Punkte bereit · Offen im Backlog: APD-135, APD-136, APD-148, APD-149 (Priorität 1); APD-139, APD-141, APD-142, APD-147, APD-150, APD-155, APD-157, APD-161, RLB-132, RLB-133 (Priorität 2).
