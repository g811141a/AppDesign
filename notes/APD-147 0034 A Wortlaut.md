# APD-147 A – Wortlaut alt/neu (0 Nr. 29)

Sitzung AppDesign 0034, 10.12.2026 · Grundlage: Entscheidung in `arbeit/APD-147 0033 A Möglichkeiten und Testfall-Liste.md` (Möglichkeit a, M-1, M-2).

## W-1 – Zusammenarbeit 0 Nr. 2 (Regel, braucht dein ‚Ja‘) → Zusammenarbeit 3.24.0

**Alt** (Z. 84–87):

> … dann parallel mit **höchstens Kerne − 1 Läufen gleichzeitig** (unter Volllast erzeugt WebKit Fehlalarme; im
> Veröffentlichungs-Skript `--jobs`), die längsten zuerst, Abbruch ab dem dritten roten Lauf, jeder rote Lauf am
> Ende einmal allein – grün heißt ‚wackelt‘, wird gemeldet und seine Ausgabe bleibt in `tests/out/wackelt-<Name>-<Browser>.txt`;
> Gegenprobe `--gegenprobe`). **Kein blinder Neustart:** …

**Neu:**

> … dann parallel mit **höchstens Kerne − 1 Läufen gleichzeitig** (unter Volllast erzeugt WebKit Fehlalarme; im
> Veröffentlichungs-Skript `--jobs`), die längsten zuerst; **ein roter Lauf läuft sofort allein** (keine neuen Läufe, die laufenden laufen zu
> Ende, dann der rote ohne Last, dann weiter) – grün heißt ‚wackelt‘, seine Ausgabe bleibt in `tests/out/wackelt-<Name>-<Browser>.txt`; wieder rot
> heißt **bestätigt rot**; Abbruch ab dem dritten bestätigt roten Lauf; Gegenprobe `--gegenprobe`). **Jeder Wackler wird gemeldet:** im Bericht
> (Nr. 11) und im Backlog – beim vorhandenen Punkt ergänzt (wie oft, welche Version) oder als neuer Punkt (Frage nach Nr. 24). **Kein blinder Neustart:** …

**Prüfung – alt** (Z. 99–100):

> Prüfung: `lauf.mjs` (Selbsttest `tests/lauf-selbsttest.mjs`), Stufe `veroeffentlichen.mjs` (Selbsttest `werkzeug/veroeffentlichen-selbsttest.mjs`), …

**Prüfung – neu:**

> Prüfung: `lauf.mjs` (Selbsttest `tests/lauf-selbsttest.mjs`), Stufe und Meldepflicht `veroeffentlichen.mjs` (`los` merkt sich die Wackler,
> `vorbereiten` bricht ab, solange einer in keinem offenen Backlog-Punkt steht – nur im selben Container, sonst Selbstkontrolle; Selbsttest
> `werkzeug/veroeffentlichen-selbsttest.mjs`), …

Warum ‚beim vorhandenen Punkt ergänzt **oder** als neuer Punkt (Frage nach Nr. 24)‘: Nr. 24 verlangt für jeden neuen Punkt die Frage ‚Ins Backlog übernehmen?‘ – so
widersprechen sich die beiden Regeln nicht. Wird der neue Punkt abgelehnt, bleibt der Abbruch von `vorbereiten`; dann ergänze ich den Wackler beim Thema APD-147.

## W-2 – AppDesign-`CLAUDE.md` (Regeldatei, braucht dein ‚Ja‘) → `CLAUDE.md` 2.18.0

**a) Dauer des vollen Laufs – alt** (Z. 65):

> … erst AppDesign, dann die App, wartet auf Pages; voll ~75 min, Text deutlich kürzer).

**Neu:**

> … erst AppDesign, dann die App, wartet auf Pages; voll rund 130 min mit dem Standard `--jobs` = Kerne − 1, Text deutlich kürzer).

Beleg: 124:21 und 129:01 min bei den letzten vollen Läufen (Übergabe 0033, `UEBERGABE.md` Abschnitt 2).

**b) Gleichzeitige Browser – alt** (Z. 44–45):

> Es laufen höchstens so viele Browser wie Kerne, erst Chromium, dann WebKit; …

**Neu:**

> Es laufen höchstens Kerne − 1 Browser gleichzeitig (Standard `--jobs`, bei 4 Kernen 3), erst Chromium, dann WebKit; …

Beleg: `tests/lauf.mjs` Z. 26 und 51 (‚Standard seit 5.7.0: höchstens Kerne − 1, mindestens 1 – APD-147/W-2‘).

## Zur Info – Doku und Kommentare (keine Regeln, kommen mit dem Bau)

Gleicher Inhalt wie W-1, nur beschreibend:

| Datei | Alt | Neu |
|---|---|---|
| AppDesign `tests/README.md` Z. 91–93 | ‚ab dem dritten roten Lauf werden die übrigen beendet, jeder rote Lauf läuft am Ende einmal allein (Zusammenarbeit 0 Nr. 2)‘ | ‚ein roter Lauf läuft sofort allein (keine neuen Läufe, bis er fertig ist): grün = ‚⚠ wackelt‘, wieder rot = bestätigt rot; ab dem dritten bestätigt roten Lauf werden die übrigen beendet (Zusammenarbeit 0 Nr. 2)‘ |
| AppDesign `tests/lauf.mjs` Kopf Z. 3 und 27, Z. 142, 157–158, 200 | ‚Abbruch ab dem dritten roten Lauf‘, ‚am Ende jeder rote einmal allein‘ | sinngemäß wie oben (schreibt der Hilfsagent mit dem Code) |
| ReiseLogBuch `tests/README.md` Z. 9–10 | ‚ab dem dritten roten Lauf bricht es ab, jeder rote Lauf läuft am Ende einmal allein‘ | ‚ein roter Lauf läuft sofort allein (grün = wackelt, wieder rot = bestätigt rot), ab dem dritten bestätigt roten Lauf bricht es ab‘ |
| ReiseLogBuch `tests/alle.mjs` Z. 2–3 | ‚ab dem dritten roten Lauf werden die übrigen beendet, jeder rote Lauf läuft am Ende einmal allein‘ | ‚ein roter Lauf läuft sofort allein, ab dem dritten bestätigt roten werden die übrigen beendet‘ |

Versionsgeschichten (Zusammenarbeit 3.24.0, `CLAUDE.md` 2.18.0) bekommen je eine Zeile mit ‚Wortlaut bestätigt 10.12.2026, Sitzung AppDesign 0034‘.

## Entscheidung (Nutzer 10.12.2026, Sitzung AppDesign 0034, im Fenster)

- **W-1 und W-2 freigegeben:** ‚Ja, gilt auch für reiselogbuch-import repository‘.
- **ReiseLogBuch-Import** (1.4.1, `main` `1161b4c`, geholt in 0034): Die Regel steht in der Zusammenarbeit allgemein und gilt damit für alle Repos, auch für Import.
  Dort ist nichts zu ändern: Import prüft mit seinem eigenen `werkzeug/pruefen.mjs`, nacheinander, ohne `lauf.mjs` und ohne parallele Läufe; in `CLAUDE.md`,
  `README.md` und `werkzeug/` steht kein Text zu roten Läufen, Wacklern, Kernen oder der Dauer (`grep`). Import steht nicht in `werkzeug/apps.json`, also wirkt M-2
  (`vorbereiten`) dort nicht. Prüft Import später einmal über `lauf.mjs`, gilt 0 Nr. 2 dort ohne neue Regel.
