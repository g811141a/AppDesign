# Übergabe an die nächste Sitzung

**Stand 25.12.2026** · geschrieben in ‚AppDesign 0077‘ kurz vor der Arbeitsgrenze, Schritt 0.6 ist gebaut (Zusammenarbeitsmodell 0 Nr. 13). Gilt auf dem Zweig `bau-0063-nacht`, auf `main` steht eine ältere. Nächste Chatnummer: **0078**, danach 0079. Sitzungsgröße 0077: rund 450.000 Token, nie zusammengefasst.

## 0. Nachtrag aus 0078 (laufend, gilt vor allem Folgenden)

- **Sperre und Bremse geprüft:** gelten in 0078, auch mit angehängtem ReiseLogBuch (`arbeit/APD-149 0078 Sperre geprüft, Fragen vor Etappe 1.md`).
- **Zweite Sicherung `PreCompact`:** erprobt und eingebaut, Zusammenarbeitsmodell 3.35.0. In einer frischen Sitzung noch nachsehen, ob `~/.claude/settings.json` den Hook aus der Umgebung enthält.
- **Sicherung des Projekts:** 25.12.2026, dem Nutzer übergeben. In die Tabelle in Kapitel 1 des Plans kommt sie mit dessen nächster Version.
- **Etappe 1 läuft mit Hilfsagenten, selbständig über Nacht** (Ja des Nutzers 25.12.2026). Was gilt: `arbeit/APD-149 0078 Nacht 25.12.2026.md` und `arbeit/APD-149 0078 Auftrag Hilfsagenten.md`. Stand je Schritt: `arbeit/APD-149 0078 Stand <Schritt>.md`. Reihenfolge: 1.1 und 1.4, dann 1.2 zusammen mit 1.5 (je Gruppe von Beans) und 1.3, zuletzt 1.6. In der Nacht kein Auswahlfenster, Fragen sammeln.
- Der Zweig `probe-0078-precompact` ist erledigt und nicht zu übernehmen.

## 1. Lagebild

- **Veröffentlicht (`main`):** AppDesign 5.27.0, Reiselogbuch 3.83.0 (lädt AppDesign 5.26.0), ReiseLogBuch-Import 1.6.0. Keine Version vorbereitet.
- **Kein Usertest offen.** `lagebild.mjs` meldet P-158, wenn das Reiselogbuch geklont ist: Er ist ‚alles ok‘ (Nutzer 25.12.2026, Sitzung AppDesign 0074, im Fenster) und wird mit der nächsten Version des Reiselogbuchs eingetragen.
- **Reiselogbuch ruht** bis Etappe 4. Ausnahme: Fehler, die Daten verlieren oder verfälschen.
- **Freigegeben am 25.12.2026 (Sitzung AppDesign 0077):** Zentralkern-Architektur **1.0.0** (im Fenster) und Umsetzungsplan **1.0.0** (im Chat), heute 1.1.0. Dazu Zusammenarbeitsmodell **3.34.0** mit Sperre und Bremse (Wortlaut im Chat freigegeben). Alles liegt auf `bau-0063-nacht`, nicht auf `main`. Prüfungen der Dokumente grün, PDF neu gebaut.
- **Noch kein Ja** zu Etappe 1 und zum Anlegen des Repos `PackListe` (Schritt 3.5).
- **Privates Repo `Kompendien`:** fünf Fachbücher. Nie von selbst holen, nur bei Bedarf und einzeln (dessen `CLAUDE.md`).
- 0077 ist beendet. 0078 ist die eine Hauptsitzung.

## 2. Nächster Schritt (sofort beginnen)

1. **Sperre in dieser frischen Sitzung prüfen.** Seit dem 25.12.2026 trägt auch das Setup-Skript der Umgebung ‚Standard‘ Schalter und Bremse ein (vom Nutzer bestätigt, noch unbewiesen). Prüfen: `~/.claude/settings.json` enthält beides, `get_session` meldet unter `autocompact_state` ‚enabled: false‘. Dann ReiseLogBuch mit Schreibrecht anhängen (`add_repo`) und nachsehen, ob beides noch gilt. Ob die Bremse wirkt: ein vorübergehender Hook in `.claude/settings.local.json` nur für `Glob` mit `CONTEXT_GUARD_LIMIT=20000`, danach die Datei löschen (so in 0077 gemacht). Gilt es nicht, die Ursache suchen und melden.
2. **Laufender Auftrag** (Nutzer 25.12.2026, Sitzung AppDesign 0077, im Chat): ‚immer wieder überlegen wie wir verhindern können, dass kontext komprimiert und verloren geht. falls deine überlegungen erfolgreich ausgetestet sind passen wir das zusammenarbeitsmodell an. melde dich dann bitte‘. Also: Ideen erproben, dann melden, Wortlaut vorlegen. Die Grenzen selbst sind ausgelotet und bleiben (rund 90 % der Schwelle, höchstens 500.000), nicht neu aufrollen. Ideen, noch nicht geprüft: große Werkzeug-Ausgaben begrenzen (in 0077 kosteten einzelne Ausgaben von `list_events` und `get_session` viel Platz), beim Start selbsttätig prüfen, ob das Kürzen aus ist.
3. **Fragen:** zuerst nach der Sicherung des Projekts (Konzept 16.5, Antwort in die Tabelle in Kapitel 1 des Plans), dann die Bau-Frage zu Etappe 1.
4. **Vorschlagen:** Im Selbsttest `werkzeug/veroeffentlichen-selbsttest.mjs` sind acht Fälle rot (APD-147/T-35 bis APD-147/T-38 und APD-147/T-41, Prüfstufe ‚Werkzeug‘), auch auf dem Stand vor Schritt 0.6 (`374ebe1`). Meldung: ‚Reiselogbuch (Fassung 5.26.0) ist neuer als AppDesign 5.27.0‘, aus `veroeffentlichen.mjs`, Vergleich der Commit-Zeiten. Ursache offen. Ohne Behebung bricht `los` ab, sobald das Skript geändert ist, und das ist es seit Schritt 0.6. Vor der nächsten Veröffentlichung klären und ins Backlog, mit Frage nach der Priorität.

## 3. In 0077 erledigt

- **Schritt 0.6:** Schalter `autoCompactEnabled: false` und Bremse `werkzeug/context-guard.mjs` in `.claude/settings.json`, Selbsttest `tests/context-guard.mjs` mit drei Gegenproben, `lagebild.mjs` meldet eine fehlende Sperre. Proben und Wortlaut: `arbeit/APD-149 0077 Ergebnis Schritt 0.6.md`. Beim Umbenennen der Ordner (Schritt 1.6) den Pfad in `.claude/settings.json` mitziehen, die Umgebung kennt `tools` schon.
- **`version-regeln` ist auf dem Arbeitszweig rot:** `tests/` weicht von der veröffentlichten Fassung 5.27.0 ab. Löst sich mit der nächsten Version, nie mit `… fassung` für 5.27.0.
- Die Zweige `probe-0-6-ohne-sperre` und `probe-0-6-mit-sperre` auf GitHub sind erledigt und nicht zu übernehmen. Beide Probe-Sitzungen sind zu Ende.
- Konzept und Umsetzungsplan freigegeben und eingetragen, alle vier Etappen besprochen: `arbeit/APD-149 0077 Etappe 1.md` bis `arbeit/APD-149 0077 Etappe 4.md`.
- Schritt 3.5 ergänzt: Zuerst wird das Repo `PackListe` angelegt, nur mit Ja. Beim Nachsehen am 25.12.2026 gab es unter den Repos des Nutzers noch keins. Offen sind Kürzel fürs Backlog und ob es öffentlich ist. Die App heißt weiter ‚Packliste‘.
- Vor Schritt 3.5 bekommt der Nutzer ein Muster und bespricht, was die Packliste können soll. Die zweite Farbkombination (3.1) kann aus seinem Style Guide kommen.
- Alle Entscheidungen im Wortlaut: `arbeit/APD-149 0063 Konzept Entscheidungen.md`.
- **Nicht erneut vorschlagen:** jscpd, Stylelint, Biome als Formatierer, Zod und Ähnliche in der App, Regel für neue Browser-Versionen (Grok, Vorschlag C).

Die Regel ‚Alles zur Aufgabe mit einem Befehl‘ (21.8, `brief.mjs`) kommt erst mit Schritt 1.2 ins Zusammenarbeitsmodell, denn das Werkzeug gibt es noch nicht. Die Dokumente heißen erst ab Schritt 1.6 neu (`arbeit/APD-149 0075 Dokumentnamen.md`).

## 4. Hintergrund zur Sperre

- **Anlass:** 0063 wurde 22-mal automatisch zusammengefasst, ohne zu übergeben. Der Nutzer will das auf keinen Fall mehr.
- **Grenze der `settings.json` im Repo:** Laut Anleitung gilt sie nur, solange die Sitzung mit einem Repo arbeitet. Darum steht beides auch in der Umgebung.
- **Kette:** `lineage` zählt nur Sitzungen, die einander nacheinander gestartet haben (Grenze 8). 0077 hatte Tiefe 2, 0078 hat also 3. Öffnet der Nutzer selbst einen Chat, beginnt sie neu.

## 5. Danach

1. **Regeln nicht neu aufrollen:** Das Zusammenarbeitsmodell gilt 1:1, Änderungen nur, wenn der Betrieb es zeigt (Nutzer 25.12.2026, Sitzung AppDesign 0075, im Fenster).
2. **Etappe 1** erst nach der Antwort zur Sicherung und einem eigenen Ja. Dann gilt ein Ja je Etappe (Zusammenarbeitsmodell 0 Nr. 32).
3. Weitere Gutachten: jeden Punkt am Konzept und am Code prüfen, nicht nur nach Meinung urteilen.
4. Nächste AppDesign-Version nur mit Ja des Nutzers in der Sitzung, die `los` startet. Dabei: Konzept und Plan, Werkzeuge `sentences.mjs` und `concept-code.mjs`, APD-203, APD-204, die Dateien `0074 …` und `Lagebild 0074.md` vom Zweig `vorarbeit-prio1`.

Vom Nutzer kommen später: Style Guide mit Farbkombinationen, Zweck und Einsatzort der Kommerzanwendung, eine echte Ausschreibung zum Testen des Imports.

## 6. So wird an den Dokumenten gearbeitet

- **Quelle ist die `.md` im Repo.** Neue Version: Kopfzeile, Änderungsverlauf, APD-149 im Backlog, `arbeit/APD-149 0063 Konzept Entscheidungen.md`.
- **PDF:** Ordner außerhalb der Repos mit `npm install marked@18 mermaid@13 pdf-lib@1.17.1 playwright@1.56.1`, dann `node werkzeug/architektur.mjs --module <Ordner>`. Die Dateien mit Version im Namen liegen danach in `<Ordner>/ausgabe/`, nur diese bekommt der Nutzer. Vorher jede geänderte Seite ansehen.
- **Prüfen:** `node werkzeug/architektur.mjs --check`, `node werkzeug/bestand.mjs --check`; `node werkzeug/veroeffentlichen.mjs probe`, dann in `../.probe-reiselogbuch` `node tests/{doku,version,schnittstelle}-regeln.mjs`, danach `… probe --loeschen`.
- **Vorher einrichten:** ReiseLogBuch neben AppDesign klonen (öffentlich, zum Lesen genügt das), dort in `tests` `npm install playwright@1.56.1` und `package.json` samt `package-lock.json` löschen. Verweise für Chromium nach `CLAUDE.md`.
- **Nummern der Entscheidungen immer mit Präfix** (`Nucleus/E-4`), sonst wird `doku-regeln` rot.
- **Code des Konzepts:** nach Änderungen in `arbeit/umbau/code/` erst `node werkzeug/concept-code.mjs --write`, dann PDF. Prüfen mit `check.mjs`, `browser.mjs <Ordner>` (auch `--gegenprobe`) und `generated.mjs <Ordner mit fast-check>`.
- **Nächste freie Nummern:** Nucleus/E-54, APD-205, RLB-143, P-159.

## 7. Grenzen, die weiter gelten

- Auf `main` und mit `los` nichts ohne Ja des Nutzers in derselben Sitzung. Keine Pull Requests, keine Force-Pushes. Keine Prüfung lockern.
- Regeltexte nur nach Ja zum Wortlaut. Neue Sitzungen und Hilfsagenten nur, wenn der Nutzer es will.
- AppDesign ist öffentlich: nichts Persönliches, keine Reisedaten, kein Text aus Büchern oder von Apple. Alte Git-Geschichte nicht bereinigen, nicht erneut fragen.
- Erfahrungen aus 0060 bis 0074 stehen in `UEBERGABE.md` auf `vorarbeit-prio1`, Abschnitt 5: vor der nächsten Veröffentlichung lesen.

## 8. Starttext

```
AppDesign 0078 – Sperre prüfen, dann Etappe 1

Du bist die neue Hauptsitzung und übernimmst von AppDesign 0077. Arbeite im Repo g811141a/AppDesign auf dem Zweig bau-0063-nacht. Hol ihn zuerst frisch (git fetch origin bau-0063-nacht, dann vorspulen), der lokale Stand kann veraltet sein. Lies dort zuerst UEBERGABE.md (auf main steht eine ältere), dann die ganze README - Zusammenarbeit allgemein.md und den arbeit/umbau/Umsetzungsplan.md. Konzept und Umsetzungsplan sind freigegeben. Beginne sofort mit UEBERGABE.md, Abschnitt 2: Prüf zuerst, ob die Sperre gegen das Zusammenfassen und die Bremse in deiner frischen Sitzung gelten, auch mit angehängtem ReiseLogBuch, und melde mir das Ergebnis. Dann frag mich nach der Sicherung des Projekts und danach, ob Etappe 1 beginnt. Such weiter nach Wegen, wie kein Kontext verloren geht, erprobe sie und melde dich, bevor das Zusammenarbeitsmodell angepasst wird. Die Regeln und Grenzen darin gelten 1:1, roll sie nicht neu auf. Nichts bauen und nichts veröffentlichen ohne mein Ja. Antworte deutsch, per du, kurz und verständlich.
```
