# APD-147 A – rote Läufe sofort allein wiederholen, Meldepflicht

Sitzung AppDesign 0033, 10.12.2026 · Grundlage: `arbeit/APD-147 0031 Prüflauf Analyse und Maßnahmen.md`, `tests/lauf.mjs`, `werkzeug/veroeffentlichen.mjs`.

## Heute (`tests/lauf.mjs`, Zusammenarbeit 0 Nr. 2)

- Bis zu Kerne − 1 Läufe gleichzeitig (hier 3), die längsten zuerst.
- Ein roter Lauf wird nur vorgemerkt. **Ab dem dritten roten Lauf** beendet `lauf.mjs` alle übrigen, und **keiner** der roten wird allein wiederholt.
- Ohne Abbruch läuft am **Ende** jeder rote einmal allein: grün → ‚⚠ wackelt‘ (gilt als grün, Ausgabe in `tests/out/wackelt-…txt`), wieder rot → Fehler.
- **Folge (0031):** Drei Läufe für 5.6.0 hatten je genau 3 rote, alle allein grün. Abgebrochen wurde jedes Mal, bevor ein Wackler erkannt war. Jeder Abbruch kostete einen
  ganzen Lauf (52, 66 und 88 min).
- **Meldung:** `los` nennt Wackler in der Schlusszeile. Ob sie in Bericht und Backlog kommen, ist heute nur Selbstkontrolle (W-5).

## Möglichkeiten

### a – Sofort allein, der Lauf hält kurz an (Empfohlen)

- **Was sie kann:** Wird ein Lauf unter Last rot, startet `lauf.mjs` keine neuen Läufe mehr. Die laufenden laufen zu Ende, dann läuft der rote **allein**
  (ohne Last), danach geht es normal weiter. Grün heißt ‚⚠ wackelt‘ wie heute. Wieder rot heißt **bestätigt rot**. Abgebrochen wird erst **ab dem dritten bestätigt
  roten** Lauf. Wackler führen also nie mehr zum Abbruch, und ein echter Fehler ist sofort bestätigt, nicht erst nach 2 h.
- **Einbau:** `tests/lauf.mjs` (Warteschlange ‚allein‘ vor den übrigen Läufen; die Wiederholung am Ende entfällt), Selbsttest `tests/lauf-selbsttest.mjs`.
  Keine AD-Bean, weil das ein Werkzeug der Prüfungen ist, kein Baustein der Apps.
- **Neue Testfälle (automatisch):** 9 im Selbsttest von `lauf.mjs` (T-1 bis T-9), keine neue Prüfung der App.
- **Dauer des vollen Prüflaufs:** ohne Wackler unverändert. Je Wackler kommt die Wartezeit dazu, bis die laufenden Läufe fertig sind. Die Wiederholung selbst kostet schon heute
  ihre Zeit. Laut 0031 dauern 72 Läufe unter 1 min, 62 zwischen 1 und 3 min, 44 zwischen 3 und 5 min und 4 über 5 min (längster 7,6 min). Schätzung: 1–3 min je Wackler,
  höchstens rund 8 min. Bei 3 Wacklern sind das etwa 5–10 min statt eines ganzen neuen Laufs (rund 2 h).
- **Qualität** gleich wie heute („allein grün“ = Wackler, gemeldet), dazu wird ein echter Fehler früher bestätigt. **Token:** spart (keine vergeblichen Läufe, weniger
  Auswertung). **Zeit:** spart stark bei Wacklern, wenige Minuten mehr je Wackler.

### b – Wiederholung am Ende, Abbruch nur noch im Vorlauf

- **Was sie kann:** Wie heute, nur ohne den Abbruch ab dem dritten roten Lauf. Alle Läufe laufen durch, am Ende wird jeder rote einmal allein wiederholt.
- **Einbau:** `tests/lauf.mjs` (Abbruch-Grenze weg, `--alle` wird überflüssig), Selbsttest. Kleiner als a.
- **Neue Testfälle (automatisch):** 4 (T-3, T-4 geändert, T-7, T-8).
- **Dauer:** ohne Fehler gleich wie a. Bei einem **echten** Fehler kommt die Meldung erst nach dem ganzen Lauf (rund 2 h statt nach Minuten).
- **Qualität** gleich. **Token:** gleich (warten ist billig). **Zeit:** schlechter als a, sobald es einen echten Fehler gibt.

## Meldepflicht

| | Was | Prüfung |
|---|---|---|
| **M-1** | Jeder Wackler steht im Bericht (0 Nr. 11) und im Backlog: als neuer Punkt nach 0 Nr. 24 oder beim vorhandenen Punkt ergänzt (wie oft, welche Version) | Selbstkontrolle |
| **M-2 (Empfohlen, zusätzlich zu M-1)** | `los` merkt sich die Wackler in `werkzeug/out/wackler.json` (von Git ignoriert, wie die Zähldatei der roten Läufe). Das nächste `vorbereiten` bricht ab, solange ein Wackler in keinem offenen Backlog-Punkt steht (Name der Prüfung mit Teil und Browser in derselben Zeile). Am Schluss nennt `los` die Pflicht. | `veroeffentlichen.mjs` mit Selbsttest und Gegenprobe |

Grenze von M-2: Die Merkdatei gilt nur im selben Container. Startet die nächste Version in einer neuen Sitzung, stehen die Wackler nur noch in Übergabe und Bericht.

## Testfall-Liste (automatisch) – für a mit M-2

Alle mit Schein-Tests, also ohne Browser. Sie erweitern die vorhandenen Selbsttests und kommen nicht als neue Prüfung in den Prüflauf der App.

| Nr. | Fall | Erwartet | Datei |
|---|---|---|---|
| T-1 | rot unter Last, allein grün | ‚⚠ wackelt‘ steht **vor** dem Ende der übrigen Läufe; Rückgabewert 0; Schlusszeile ‚davon 1 wackelt‘ | `lauf-selbsttest.mjs` (ersetzt APD-85/W-9 ‚am Ende‘) |
| T-2 | rot unter Last, allein wieder rot | ‚allein wieder rot (bestätigt)‘, der Lauf geht weiter; am Ende Rückgabewert 1 mit den Fehlerzeilen | `lauf-selbsttest.mjs` |
| T-3 | drei Wackler und weitere Läufe | **kein Abbruch**, alle Läufe grün, ‚davon 3 wackelt‘, Rückgabewert 0; Gegenprobe: mit der alten Grenze wäre es rot gewesen | `lauf-selbsttest.mjs` |
| T-4 | drei bestätigt rote | Abbruch ab dem dritten bestätigt roten, übrige beendet bzw. nicht gestartet, Rückgabewert 1, ‚Abbruch ab dem 3. bestätigt roten Lauf‘ | `lauf-selbsttest.mjs` (ändert APD-85/W-4) |
| T-5 | **wirklich allein** | Jeder Schein-Test schreibt Start und Ende. Während der Wiederholung läuft kein anderer Lauf, und vorher gestartete sind fertig. Gegenprobe: ohne Anhalten wird T-5 rot | `lauf-selbsttest.mjs` |
| T-6 | zwei Läufe gleichzeitig rot | beide nacheinander allein wiederholt, keiner doppelt | `lauf-selbsttest.mjs` |
| T-7 | `--alle` | kein Abbruch, rote sofort allein wiederholt, Schluss nennt Fehler und Wackler getrennt | `lauf-selbsttest.mjs` (ändert APD-85/W-5) |
| T-8 | Zeitgrenze überschritten | zählt wie rot und wird sofort allein wiederholt | `lauf-selbsttest.mjs` (ändert APD-85/W-8) |
| T-9 | Gegenprobe, Dauer, Browserwechsel | Gegenprobe ohne Wiederholung (APD-85/W-6); die Dauer der Wiederholung ersetzt nicht die unter Last (W-10); die Wiederholung eines Chromium-Laufs ist fertig, bevor WebKit beginnt (APD-11) | `lauf-selbsttest.mjs` |
| T-10 | M-2: Wackler nicht im Backlog | `vorbereiten` bricht ab und nennt den Wackler; nichts geändert | `veroeffentlichen-selbsttest.mjs` |
| T-11 | M-2: Wackler im offenen Backlog-Punkt | `vorbereiten` läuft; Gegenprobe: derselbe Name nur unter ‚Erledigt‘ → Abbruch | `veroeffentlichen-selbsttest.mjs` |
| T-12 | M-2: `los` mit Wacklern | `werkzeug/out/wackler.json` geschrieben, Schluss nennt ‚Meldepflicht: Bericht und Backlog (0 Nr. 2)‘; ohne Wackler wird die Datei geleert | `veroeffentlichen-selbsttest.mjs` |

Was nur das Gerät zeigt: nichts. Die Änderung betrifft nur die Prüfwerkzeuge, einen Usertest gibt es nur mit /0 ‚Version prüfen‘.

## Was mit in die Version kommt (Vorschlag)

- **AppDesign 5.8.0:** a und M-2, Wortlaut in Zusammenarbeit 0 Nr. 2 (alt/neu lege ich mit der Bau-Frage vor), `tests/README.md` und die Kopfkommentare von `lauf.mjs`.
- **Reiselogbuch 3.66.0 auf Fassung 5.8.0 heben** (Rückfrage nach R-10.3): Die App nutzt `lauf.mjs` direkt aus dem AppDesign-Ordner. Ihre `tests/README.md` und
  `tests/alle.mjs` beschreiben noch ‚am Ende einmal allein‘ – das wird angepasst. Ohne App liefe `los` als Probe-Prüflauf (auch voll), und die Texte der App
  blieben bis zur nächsten App-Version veraltet.
- **AppDesign-`CLAUDE.md`** (aus der Übergabe): ‚voll ~75 min‘ ist veraltet (zuletzt 124:21 und 129:01 min mit 3 gleichzeitig), und der Standard `--jobs` = Kerne − 1
  fehlt. Den Wortlaut lege ich mit der Bau-Frage vor.
- **Bau:** mit einem Hilfsagenten (0 Nr. 30, Opus 5.5, Aufwand hoch, 2-h-Erinnerung). Prüflauf **voll**, weil Werkzeuge und Fassung neu sind.

## Entscheidung (Nutzer 10.12.2026, Sitzung AppDesign 0033, im Fenster)

- **Möglichkeit a** (sofort allein, der Lauf hält kurz an; Abbruch ab dem dritten bestätigt roten Lauf).
- **Meldepflicht M-1 und M-2.**
- **Reiselogbuch 3.66.0** mitbauen, auf Fassung 5.8.0 heben (Texte `tests/README.md`, `tests/alle.mjs`).
- **AppDesign-`CLAUDE.md`:** Dauer des vollen Laufs und Standard `--jobs` = Kerne − 1 mit in die Version.
- Offen: Wortlaut alt/neu (Zusammenarbeit 0 Nr. 2, `CLAUDE.md`) nach 0 Nr. 29, dann Bau-Frage (0 Nr. 21) – in AppDesign 0034 (Übergabe wegen Kontext).
