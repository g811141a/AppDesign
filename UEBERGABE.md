# Übergabe an die nächste Sitzung

**Stand 25.12.2026** · geschrieben in ‚AppDesign 0076‘, weil der Umsetzungsplan die Arbeitsgrenze überschreiten würde (Zusammenarbeitsmodell 0 Nr. 13). Gilt auf dem Zweig `bau-0063-nacht`, auf `main` steht eine ältere. Nächste Chatnummer: **0077**, danach 0078. Sitzungsgröße 0076: rund 430.000 Token, nie zusammengefasst.

## 1. Lagebild

- **Veröffentlicht (`main`):** AppDesign 5.27.0, Reiselogbuch 3.83.0 (lädt AppDesign 5.26.0), ReiseLogBuch-Import 1.6.0. Keine Version vorbereitet.
- **Kein Usertest offen.** `lagebild.mjs` meldet P-158 trotzdem: Er ist ‚alles ok‘ (Nutzer 25.12.2026, Sitzung AppDesign 0074, im Fenster) und wird mit der nächsten Version des Reiselogbuchs eingetragen.
- **Reiselogbuch ruht** bis Etappe 4. Ausnahme: Fehler, die Daten verlieren oder verfälschen.
- **Arbeitszweig `bau-0063-nacht`:** Zusammenarbeitsmodell 3.33.0 (freigegeben), Zentralkern-Architektur **1.0.0 (freigegeben 25.12.2026, Sitzung AppDesign 0077, im Fenster)** und Umsetzungsplan **1.0.0 (freigegeben 25.12.2026, Sitzung AppDesign 0077, im Chat)**. Alle Prüfungen der Dokumente grün, PDF neu gebaut.
- **Privates Repo `Kompendien`:** fünf Fachbücher. Nie von selbst holen, nur bei Bedarf und einzeln (dessen `CLAUDE.md`).
- 0076 ist beendet. 0077 ist die eine Hauptsitzung.

## 2. Nächster Schritt

1. **Erledigt in 0077:** Das Konzept ist als 1.0.0 freigegeben. Offen sind nur die fünf Fragen in 22.3, sie klären sich durch Versuche oder kurz vor dem jeweiligen Beginn.
2. **Erledigt in 0077:** Der Umsetzungsplan ist als 1.0.0 freigegeben (`arbeit/APD-149 0077 Etappe 1.md` bis `arbeit/APD-149 0077 Etappe 4.md`). Das Repo der Packliste heißt `PackListe`, angelegt wird es in Schritt 3.5.
3. **Schritt 0.6 entscheiden:** `arbeit/APD-149 0077 Schritt 0.6.md` liegt dem Nutzer vor. Danach die Frage nach einer Sicherung des Projekts, erst dann die Bau-Frage zu Etappe 1.

## 3. In 0076 erledigt

- **Speicher, Stil und Vergleich** nach dem Gutachten von Gemini (Nucleus/E-49): `arbeit/APD-149 0076 Ergebnis Speicher Stil Vergleich.md`. Endgültig Gelöschtes wird mit Zeitpunkt gemerkt, `write({ id: { deleted: Zeitpunkt } })`.
- **Typprüfung** (Nucleus/E-50): Der Versuch mit `decimal` benutzt den fertigen Prüfer von TypeScript. Der Nutzer ist dafür, will aber keine Abhängigkeit.
- **Fertige Werkzeuge** (Nucleus/E-51, Nucleus/E-53, Konzept 15.11): fast-check, Stryker, axe-core und Gitleaks gelten, der Prüfer von TypeScript und Oxlint sind Versuche. Nie ausgeliefert, feste Version, verzichtbar. Rangfolge: `arbeit/APD-149 0076 Werkzeuge Rangfolge.md`. Eingebaut ist noch nichts, das kommt in Schritt 1.3 und 2.3. Gitleaks fand in der Geschichte beider öffentlichen Repos kein Geheimnis.
- **Gleicher Zeitpunkt beim Abgleich** (Nucleus/E-52): feste Regel in `merge.js`, gefunden mit fast-check.
- **Die sechs technischen Festlegungen** in 22.2 gelten: `arbeit/APD-149 0076 Festlegungen 22.2.md`.
- **Nicht erneut vorschlagen:** jscpd, Stylelint, Biome als Formatierer, Zod und Ähnliche in der App, Regel für neue Browser-Versionen (Grok, Vorschlag C).

Die Regel ‚Alles zur Aufgabe mit einem Befehl‘ (21.8, `brief.mjs`) kommt erst mit Schritt 1.2 ins Zusammenarbeitsmodell, denn das Werkzeug gibt es noch nicht. Die Dokumente heißen erst ab Schritt 1.6 neu (`arbeit/APD-149 0075 Dokumentnamen.md`).

## 4. Sperre gegen das Zusammenfassen (Schritt 0.6, nicht gebaut, nicht erprobt)

- **Anlass:** 0063 wurde 22-mal automatisch zusammengefasst, ohne zu übergeben. `messung.mjs` wurde nur vor Auswahlfenstern gelesen, in der Diskussion nie. Der Nutzer will das auf keinen Fall mehr: übergeben, bevor gekürzt wird.
- **Laut Anleitung von Claude Code** (code.claude.com/docs/en/hooks): Ein Hook `PreCompact` mit Rückgabewert 2 verhindert das automatische Zusammenfassen, solange die harte Grenze des Modells nicht erreicht ist. Ist sie erreicht, scheitert die Anfrage. Hooks aus `.claude/settings.json` gelten auch in Hilfsagenten, und auch Hilfsagenten werden sonst automatisch zusammengefasst.
- **Neu gefunden in 0077:** Es gibt einen einfacheren Weg (Schalter `autoCompactEnabled`), und laut Anleitung kann schon bei rund 367.000 Token zusammengefasst werden: `arbeit/APD-149 0077 Schritt 0.6.md`. Bis die Sperre gilt, vorsichtshalber vor 330.000 Token übergeben.
- **Idee:** `werkzeug/context-guard.mjs` als Hook für `PreCompact` (sperren) und `PreToolUse` (ab der Arbeitsgrenze nur noch Sichern und Übergeben). Zuerst in einer eigenen Probe-Sitzung mit kleinem Fenster erproben, nur mit Ja des Nutzers.
- **Kette:** `lineage` zählt nur Sitzungen, die einander nacheinander gestartet haben (Grenze 8). 0063 (Tiefe 7) hat fünf nebeneinander gestartet, alle Tiefe 8. Öffnet der Nutzer selbst einen Chat, beginnt sie bei 0.

## 5. Danach

1. **Regeln nicht neu aufrollen:** Das Zusammenarbeitsmodell gilt 1:1, Änderungen nur, wenn der Betrieb es zeigt (Nutzer 25.12.2026, Sitzung AppDesign 0075, im Fenster).
2. Weitere Gutachten: jeden Punkt am Konzept und am Code prüfen, nicht nur nach Meinung urteilen.
3. Schritt 0.6, dann die Frage nach einer Sicherung des Projekts, erst dann Etappe 1.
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
AppDesign 0077 – Umsetzungsplan

Du bist die neue Hauptsitzung und übernimmst von AppDesign 0076. Arbeite im Repo g811141a/AppDesign auf dem Zweig bau-0063-nacht. Lies dort zuerst UEBERGABE.md (auf main steht eine ältere), dann die ganze README - Zusammenarbeit allgemein.md, den ganzen arbeit/umbau/Umsetzungsplan.md und in der README - Zentralkern-Architektur.md Kapitel 1, 15.11, 21 und 22. Beginne mit UEBERGABE.md, Abschnitt 2: Frag mich zuerst, ob das Konzept als 1.0.0 freigegeben ist oder ob ich noch Punkte habe. Danach besprechen wir den Umsetzungsplan, beginnend mit Etappe 1. Die Regeln des Zusammenarbeitsmodells gelten 1:1, roll sie nicht neu auf. Lies vor jeder Antwort deinen Kontextstand ab und übergib, bevor etwas gekürzt wird. Nichts bauen und nichts veröffentlichen ohne mein Ja. Antworte deutsch, per du, kurz und verständlich.
```
