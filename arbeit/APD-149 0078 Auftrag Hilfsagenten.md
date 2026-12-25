# Gemeinsamer Auftrag für alle Hilfsagenten der Etappe 1

**Stand 25.12.2026** · Sitzung AppDesign 0078 · gilt für die Nacht, danach bis zum Ende der Etappe 1

**Freigegeben** (Nutzer 25.12.2026, im Chat und im Fenster): Etappe 1 mit Hilfsagenten · Austausch der Namen in den Regeltexten nach der Tabelle in `arbeit/APD-149 0078 Nacht 25.12.2026.md` (nur im Auftrag zu Schritt 1.6) · Oxlint oder eigene Prüfung vorläufig nach Messung · danach Vorbereiten, Etappe 2 nicht beginnen.

## Lesen, aber sparsam

- Nur diese Datei, deine Zeile in `arbeit/umbau/Umsetzungsplan.md` (Kapitel 4) und die genannten Kapitel in `README - Zentralkern-Architektur.md` (mit `grep -n '^##'` finden, dann nur den Abschnitt lesen). Nicht `UEBERGABE.md`, nicht die ganze Zusammenarbeit, nicht die ganze Designrichtlinie: Das Nötige steht hier.
- `v5/ui.js` hat über 500.000 Zeichen: nie ganz lesen, nur über Überschriften und Ausschnitte. Lange Ausgaben in eine Datei im Notizordner, davon nur das Nötige ansehen.
- Zusammengehörige Befehle in einem Aufruf.
- **Eigener Unterordner im Notizordner:** Den Notizordner teilen sich alle Agenten. Leg dir einen Ordner mit dem Namen deines Auftrags an und schreib nur dort hinein, sonst überschreibt ihr euch Hilfsdateien.

## Grenzen

- Arbeitsordner `/home/user/AppDesign`, Zweig `bau-0063-nacht`. **Nichts auf `main`, nie `veroeffentlichen.mjs los` oder `vorbereiten`, nie `… fassung`, kein Force-Push, kein neuer Zweig, kein Pull Request.**
- **Unverändert bleiben:** `v4/`, `v5/`, `fassung/`, das Repo ReiseLogBuch und alle Regeltexte (Designrichtlinie, Zusammenarbeit, `CLAUDE.md`). Fällt dir auf, dass eine Regel geändert werden müsste, schreib es in deine Stand-Datei.
- Ändere nur die Dateien deines Auftrags. Andere Agenten arbeiten gleichzeitig im selben Ordner.
- Keine Prüfung lockern, überspringen oder löschen. Keinen Eintrag der Bestandsliste streichen.
- Das Repo ist öffentlich: nichts Persönliches, keine Reisedaten, kein kopierter Text von Apple oder aus Büchern, nur eigene Zusammenfassungen mit Link.
- Keine Fragen an den Nutzer, kein Auswahlfenster. Offenes sammelst du in der Stand-Datei, mit Empfehlung. Keine weiteren Agenten oder Sitzungen starten.
- Zwei Sicherungen laufen mit: Das Zusammenfassen des Kontexts ist gesperrt, und die Bremse lässt ab der Arbeitsgrenze nur noch Sichern zu. Umgeh sie nicht. Kommt ihr Hinweis, sichere und ende.

## Qualität

- Prüfung zuerst, dann der Code. Zu jeder neuen Prüfung eine **Gegenprobe**, die rot wird.
- Nur Belegtes melden: Zahl oder Prüfergebnis nur, wenn du es gerade gemessen hast. Was nicht geprüft ist, nennst du so.
- Namen im Code und neue Dateinamen englisch, nach dem Vorbild der Web-Plattform, dann Apple. Kommentare, Meldungen und Doku deutsch, kurz und verständlich, in einfachen Anführungszeichen ‚…‘.
- Höchstens 3 Browser gleichzeitig auf der ganzen Maschine. Du darfst höchstens **einen** Browser zugleich starten.
- Playwright: `createRequire('/home/user/ReiseLogBuch/tests/')('playwright')` (1.56.1, Chromium und WebKit eingerichtet). Neue Werkzeuge in einen Ordner außerhalb der Repos installieren, mit fester Version; keine `package.json` und kein `node_modules` ins Repo.

## Sichern

- Stand-Datei `arbeit/APD-149 0078 Stand <Schritt>.md`: erledigt, gerade dran, nächste Schritte, Prüfungen mit Ergebnis, offene Fragen mit Empfehlung. Nach jedem fertigen Teilschritt, spätestens alle 20 bis 30 Minuten und vor jedem langen Lauf nachtragen.
- Danach nur die eigenen Dateien: `git add <Pfade>`, `git commit -m '…(APD-149)' -- <Pfade>`, `git push origin bau-0063-nacht`. Meldet Git eine Sperre (`index.lock`), kurz warten und noch einmal, die Sperre nie löschen. Wird der Push abgelehnt: `git fetch`, dann `git merge --no-edit FETCH_HEAD`.
- Commit-Nachrichten deutsch, ohne Namen eines Modells, am Ende die zwei Zeilen zur Herkunft, die dir deine Umgebung nennt.
- Vor dem letzten Commit: `node werkzeug/bestand.mjs --check` muss grün sein. Ist es wegen einer Datei eines anderen Agenten rot, nenn das.

## Meldung am Ende

Höchstens **15 Zeilen**: was fertig ist, Prüfungen mit Ergebnis, was nicht geprüft oder offen ist, Commit. Keine Ausgaben, kein Code.
