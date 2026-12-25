# Übergabe an die nächste Sitzung

**Stand 25.12.2026** · geschrieben in ‚AppDesign 0077‘, weil Schritt 0.6 die vorsichtige Grenze von 330.000 Token überschreiten würde (Zusammenarbeitsmodell 0 Nr. 13). Gilt auf dem Zweig `bau-0063-nacht`, auf `main` steht eine ältere. Nächste Chatnummer: **0078**, danach 0079. Sitzungsgröße 0077: rund 300.000 Token, nie zusammengefasst.

## 1. Lagebild

- **Veröffentlicht (`main`):** AppDesign 5.27.0, Reiselogbuch 3.83.0 (lädt AppDesign 5.26.0), ReiseLogBuch-Import 1.6.0. Keine Version vorbereitet.
- **Kein Usertest offen.** `lagebild.mjs` meldet P-158, wenn das Reiselogbuch geklont ist: Er ist ‚alles ok‘ (Nutzer 25.12.2026, Sitzung AppDesign 0074, im Fenster) und wird mit der nächsten Version des Reiselogbuchs eingetragen.
- **Reiselogbuch ruht** bis Etappe 4. Ausnahme: Fehler, die Daten verlieren oder verfälschen.
- **Freigegeben am 25.12.2026 (Sitzung AppDesign 0077):** Zentralkern-Architektur **1.0.0** (im Fenster) und Umsetzungsplan **1.0.0** (im Chat). Dazu Zusammenarbeitsmodell 3.33.0. Alles liegt auf `bau-0063-nacht`, nicht auf `main`. Prüfungen der Dokumente grün, PDF neu gebaut.
- **Noch kein Ja** zu Etappe 1 und zum Anlegen des Repos `PackListe` (Schritt 3.5).
- **Privates Repo `Kompendien`:** fünf Fachbücher. Nie von selbst holen, nur bei Bedarf und einzeln (dessen `CLAUDE.md`).
- 0077 ist beendet. 0078 ist die eine Hauptsitzung.

## 2. Nächster Schritt (freigegeben, sofort beginnen)

**Schritt 0.6: Sperre gegen das Zusammenfassen, Möglichkeit a** (Nutzer 25.12.2026, Sitzung AppDesign 0077, im Fenster: ‚Ja, a: Schalter und Bremse‘). Vorschlag und Quellen: `arbeit/APD-149 0077 Schritt 0.6.md`. Das Ja gilt für den Bau auf `bau-0063-nacht` und für **zwei Probe-Sitzungen**, jede auf einem eigenen Probe-Zweig.

1. **Schalter:** `autoCompactEnabled: false` in `.claude/settings.json`. Der vorhandene Eintrag unter `permissions` bleibt.
2. **Bremse:** `werkzeug/context-guard.mjs` als Hook `PreToolUse`. Ab der Arbeitsgrenze lässt sie nur noch Sichern und Übergeben zu, mit Selbsttest und Gegenprobe. Den Kontextstand liest `messung.mjs` schon aus der Sitzungsdatei, dessen Rechnung wiederverwenden.
3. **`messung.mjs`:** Die Arbeitsgrenze rechnet mit einem Fenster von 1.000.000. Laut Anleitung liegt die Vorgabe für dieses Modell bei 400.000, gekürzt würde bei rund 367.000. Klären und berichtigen, auch `tests/messung.mjs`.
4. **Proben mit kleinem Fenster** (`autoCompactWindow: 100000` in der `settings.json` des Probe-Zweigs): Ohne Sperre muss gekürzt werden, sonst beweist die Probe nichts. Mit Sperre darf nicht gekürzt werden, und die Bremse greift, auch bei einem Hilfsagenten. Vorher klären, ob die Bremse in der Probe eine eigene, kleine Grenze braucht. Echtes Kürzen erkennt man in der Sitzungsdatei am Eintrag mit `subtype` gleich `compact_boundary`; die bloße Textsuche zählt auch eigene Befehle mit.
5. **Danach:** Ergebnis zeigen, Wortlaut für Zusammenarbeitsmodell 0 Nr. 13 zum Ja vorlegen, Schritt 0.6 im Umsetzungsplan nachziehen (neuer Weg, erledigt) mit Version, Änderungsverlauf und PDF.
6. **Dann fragen:** zuerst nach der Sicherung des Projekts (Konzept 16.5, Antwort in die Tabelle in Kapitel 1 des Plans), dann die Bau-Frage zu Etappe 1.

**Bis die Sperre gilt:** vorsichtshalber vor 330.000 Token übergeben. Das ist dem Nutzer so gesagt.

## 3. In 0077 erledigt

- Konzept und Umsetzungsplan freigegeben und eingetragen, alle vier Etappen besprochen: `arbeit/APD-149 0077 Etappe 1.md` bis `arbeit/APD-149 0077 Etappe 4.md`.
- Schritt 3.5 ergänzt: Zuerst wird das Repo `PackListe` angelegt, nur mit Ja. Beim Nachsehen am 25.12.2026 gab es unter den Repos des Nutzers noch keins. Offen sind Kürzel fürs Backlog und ob es öffentlich ist. Die App heißt weiter ‚Packliste‘.
- Vor Schritt 3.5 bekommt der Nutzer ein Muster und bespricht, was die Packliste können soll. Die zweite Farbkombination (3.1) kann aus seinem Style Guide kommen.
- Alle Entscheidungen im Wortlaut: `arbeit/APD-149 0063 Konzept Entscheidungen.md`.
- **Nicht erneut vorschlagen:** jscpd, Stylelint, Biome als Formatierer, Zod und Ähnliche in der App, Regel für neue Browser-Versionen (Grok, Vorschlag C).

Die Regel ‚Alles zur Aufgabe mit einem Befehl‘ (21.8, `brief.mjs`) kommt erst mit Schritt 1.2 ins Zusammenarbeitsmodell, denn das Werkzeug gibt es noch nicht. Die Dokumente heißen erst ab Schritt 1.6 neu (`arbeit/APD-149 0075 Dokumentnamen.md`).

## 4. Hintergrund zu Schritt 0.6

- **Anlass:** 0063 wurde 22-mal automatisch zusammengefasst, ohne zu übergeben. Der Nutzer will das auf keinen Fall mehr: übergeben, bevor gekürzt wird.
- **Kürzen in Pausen:** Claude Code kann ein langes Gespräch auch kürzen, wenn es etwa eine Stunde ruht. Laut Anleitung betrifft das Terminal, VS Code und Desktop, Cloud-Sitzungen nennt sie dort nicht. Der Schalter aus Abschnitt 2 stellt auch das ab.
- **Kette:** `lineage` zählt nur Sitzungen, die einander nacheinander gestartet haben (Grenze 8). 0077 hatte Tiefe 2, 0078 hat also 3. Öffnet der Nutzer selbst einen Chat, beginnt sie neu.

## 5. Danach

1. **Regeln nicht neu aufrollen:** Das Zusammenarbeitsmodell gilt 1:1, Änderungen nur, wenn der Betrieb es zeigt (Nutzer 25.12.2026, Sitzung AppDesign 0075, im Fenster).
2. **Etappe 1** erst nach Schritt 0.6, der Antwort zur Sicherung und einem eigenen Ja. Dann gilt ein Ja je Etappe (Zusammenarbeitsmodell 0 Nr. 32).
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
AppDesign 0078 – Sperre gegen das Zusammenfassen

Du bist die neue Hauptsitzung und übernimmst von AppDesign 0077. Arbeite im Repo g811141a/AppDesign auf dem Zweig bau-0063-nacht. Hol ihn zuerst frisch (git fetch origin bau-0063-nacht, dann vorspulen), der lokale Stand kann veraltet sein. Lies dort zuerst UEBERGABE.md (auf main steht eine ältere), dann die ganze README - Zusammenarbeit allgemein.md, arbeit/APD-149 0077 Schritt 0.6.md und im arbeit/umbau/Umsetzungsplan.md Kapitel 1 und die Etappen 0 und 1. Konzept und Umsetzungsplan sind als 1.0.0 freigegeben. Beginne sofort mit UEBERGABE.md, Abschnitt 2: Bau die Sperre gegen das Zusammenfassen (Schritt 0.6, Möglichkeit a) auf dem Arbeitszweig und erprobe sie mit den zwei freigegebenen Probe-Sitzungen. Zeig mir danach das Ergebnis und den Wortlaut für Nr. 13. Dann frag mich nach der Sicherung des Projekts und erst danach, ob Etappe 1 beginnt. Die Regeln des Zusammenarbeitsmodells gelten 1:1, roll sie nicht neu auf. Lies vor jeder Antwort deinen Kontextstand ab und übergib vor 330.000 Token, solange die Sperre nicht gilt. Nichts veröffentlichen ohne mein Ja. Antworte deutsch, per du, kurz und verständlich.
```
