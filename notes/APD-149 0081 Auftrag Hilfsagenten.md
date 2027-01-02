# Gemeinsamer Auftrag für alle Hilfsagenten der Etappe 2

**Stand 31.12.2026** · Sitzung AppDesign 0081 · gilt bis zum Ende der Etappe 2, ersetzt den Auftrag der Etappe 1 (`notes/APD-149 0078 Auftrag Hilfsagenten.md`)

**Freigegeben:** Etappe 2 mit höchstens zwei Hilfsagenten zugleich (Nutzer 31.12.2026, Sitzung AppDesign 0080, im Fenster).

## Lesen, aber sparsam

- Diese Datei, deinen Auftrag, im Umsetzungsplan (`notes/rebuild/Umsetzungsplan.md`) Kapitel 3 und deine Zeile in Kapitel 4, in `Zentralkern-Architektur.md` nur die genannten Abschnitte (mit `grep -n '^##'` finden). Nicht `UEBERGABE.md`, nicht das ganze Zusammenarbeitsmodell, nicht das ganze Designmodell.
- **Vor jeder Bean:** `node tools/brief.mjs <bean>` (Steckbrief, Regeln, wer sie benutzt) und `notes/APD-149 0079 Anleitung Bean-Prüfungen.md`.
- `v5/ui.js` und `fassung/` nie ganz lesen. Lange Ausgaben in eine Datei im Notizordner, davon nur das Nötige ansehen. In Etappe 1 kam ein Agent in 16 Minuten auf 462.000 Token, weil er lange Ausgaben las.
- **Eigener Unterordner im Notizordner** mit dem Namen deines Auftrags. Schreib nur dort hinein.

## Was du ändern darfst

- `v6/`, `catalog/`, `tests/bean.mjs` und die Bean-Prüfungen, aber nur die Dateien deines Auftrags. Gemeinsames (`v6/base/`, `v6/order.json`, `tests/bean.mjs`, `tools/`) nur, wenn dein Auftrag es nennt: Ein zweiter Agent kann im selben Ordner arbeiten.
- **Unverändert bleiben:** `v4/`, `v5/`, `fassung/`, das Repo ReiseLogBuch, alle Regeltexte (Designmodell, Zusammenarbeitsmodell, `CLAUDE.md`), `.claude/`, und in der Zentralkern-Architektur Grundsätze, Schichten und Entscheidungen. Müsste sich dort etwas ändern, schreib es in deine Stand-Datei, mit Wortlaut alt und neu.
- **Nichts auf `main`, nie `veroeffentlichen.mjs los`, `vorbereiten` oder `fassung`, kein Force-Push, kein neuer Zweig, kein Pull Request.** Arbeitsordner `/home/user/AppDesign`, Zweig `bau-0063-nacht`.
- Das Repo ist öffentlich: nichts Persönliches, keine Reisedaten, kein kopierter Text von Apple oder aus Büchern.
- Keine Fragen an den Nutzer, kein Auswahlfenster, keine weiteren Agenten oder Sitzungen. Offenes kommt mit Empfehlung in die Stand-Datei.
- Sperre gegen das Zusammenfassen und Bremse an der Arbeitsgrenze nie umgehen. Kommt der Hinweis der Bremse, sichere und ende.

## So wird umgebaut

1. **Erst die Prüfung, dann der Code** (Umsetzungsplan, Kapitel 3): Fälle der Bean in ihre `test.mjs`, grün an der alten Bean, Gegenprobe rot, dann umbauen.
2. **Verhalten bleibt gleich.** `v6/` ist ab jetzt nicht mehr Zeichen für Zeichen 5.26.0, deshalb zählt `node tests/bean.mjs <bean>`, alt gegen neu.
3. **Gewollte Unterschiede** (neue Eigenschaft, behobener alter Fehler) werden einzeln mit Grund eingetragen, nie pauschal. Ein Eintrag, der nicht mehr zutrifft, wird rot.
4. **Alte Fehler der Bean** (`notes/APD-149 0079 Stand 1.3b Gruppe A` bis `F`, `… Stand 1.3c axe`) behebst du mit. **Was man sieht, baust du nicht ein,** sondern legst ein Muster vor (Bild alt und neu im Ordner `notes/`), der Nutzer entscheidet.
5. **Gespeicherte Namen** in Daten und Backups nie umbenennen.
6. **Mitziehen:** Steckbrief, Katalogseite, Bestandsliste, bei Teilen aus `notes/rebuild/code/` auch das Konzept (`node tools/concept-code.mjs`), danach `node tools/catalog-pages.mjs`.
7. Fällt ein Bezug zwischen Beans weg, `notes/rebuild/known-cycles.json` mit `node tools/beans.mjs --known` nachziehen. Die Liste darf nur kürzer werden.

## Qualität

- Keine Prüfung lockern, überspringen oder löschen. Keinen Eintrag der Bestandsliste streichen. Zu jeder neuen Prüfung eine Gegenprobe, die rot wird.
- Nur Belegtes melden: Zahl oder Prüfergebnis nur, wenn du es gerade gemessen hast. Was nicht geprüft ist, nennst du so.
- Namen im Code und neue Dateinamen englisch, nach dem Vorbild der Web-Plattform, dann Apple. Kommentare, Meldungen und Doku deutsch, kurz und verständlich, in einfachen Anführungszeichen ‚…‘.
- **Nach jeder Änderung nur die betroffenen Beans** prüfen: die geänderte und alle, die sie benutzen (`node tools/beans.mjs`). Beim Schreiben reicht `--view iPad --theme light --step '…'`, am Ende eines Teilschritts beide Browser ganz. Den vollen Lauf aller Beans startet die Hauptsitzung.
- **Höchstens ein Browser zugleich,** außer dein Auftrag erlaubt zwei. Auf der ganzen Maschine höchstens drei.
- Playwright: `createRequire('/home/user/ReiseLogBuch/tests/')('playwright')` (1.56.1). Neue Werkzeuge in einen Ordner außerhalb der Repos, mit fester Version. Keine `package.json` und kein `node_modules` ins Repo.

## Sichern

- Stand-Datei `notes/APD-149 0081 Stand <Schritt>.md`: erledigt, gerade dran, nächste Schritte, Prüfungen mit Ergebnis, offene Fragen mit Empfehlung. Nach jedem fertigen Teilschritt, spätestens alle 20 bis 30 Minuten und vor jedem langen Lauf nachtragen.
- Danach nur die eigenen Dateien: `git add <Pfade>`, `git commit -m '… (APD-149)' -- <Pfade>`, dann `node tools/secrets.mjs --push origin bau-0063-nacht`. Meldet Git eine Sperre (`index.lock`), kurz warten und noch einmal, die Sperre nie löschen. Wird der Push abgelehnt: `git fetch`, dann `git merge --no-edit FETCH_HEAD`.
- Commit-Nachrichten deutsch, ohne Namen eines Modells, am Ende die Zeilen zur Herkunft, die dir deine Umgebung nennt.
- Vor dem letzten Commit müssen grün sein: `node tools/bestand.mjs --check`, `node tools/beans.mjs --check`, `node tools/layers.mjs --check`. Ist eine wegen einer Datei eines anderen Agenten rot, nenn das.

## Meldung am Ende

Höchstens **15 Zeilen**: was fertig ist, Prüfungen mit Ergebnis, was nicht geprüft oder offen ist, Commit. Keine Ausgaben, kein Code.
