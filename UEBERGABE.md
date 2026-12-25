# Übergabe an die nächste Sitzung

**Stand 25.12.2026** · geschrieben in ‚AppDesign 0075‘, weil der nächste Schritt die Arbeitsgrenze überschreiten würde (Zusammenarbeitsmodell 0 Nr. 13). Gilt auf dem Zweig `bau-0063-nacht`, auf `main` steht eine ältere. Nächste Chatnummer: **0076**, danach 0077. Sitzungsgröße 0075: rund 440.000 Token, nie zusammengefasst.

## 1. Lagebild

- **Veröffentlicht (`main`):** AppDesign 5.27.0, Reiselogbuch 3.83.0 (lädt AppDesign 5.26.0), ReiseLogBuch-Import 1.6.0. Kein Usertest offen, keine Version vorbereitet.
- **Reiselogbuch ruht** bis Etappe 4. Ausnahme: Fehler, die Daten verlieren oder verfälschen.
- **Arbeitszweig `bau-0063-nacht`:** Zusammenarbeitsmodell 3.33.0 (Wortlaut freigegeben 25.12.2026), Zentralkern-Architektur 0.26.0 und Umsetzungsplan 0.4.21, beide Entwurf und **nicht freigegeben**. Alle Prüfungen der Dokumente grün, PDF neu gebaut.
- **Privates Repo `Kompendien`:** fünf Fachbücher. Nie von selbst holen, nur bei Bedarf und einzeln (dessen `CLAUDE.md`).
- 0075 ist beendet. 0076 ist die eine Hauptsitzung: Sie bereitet die Freigabe vor und veröffentlicht später auch.

## 2. Nächster Schritt (freigegeben, sofort beginnen)

**Drei Änderungen ins Konzept einarbeiten** (Nutzer 25.12.2026, im Fenster: ‚1, 2 und 3‘). Befund, Messwerte und Vorschläge: `arbeit/APD-149 0075 Gutachten Gemini.md`.

1. **Speicher neu fassen (11.2):** Entwurf `arbeit/APD-149 0075 Speicher Entwurf.js`, erprobt in Chromium und WebKit mit den drei Dateien `arbeit/APD-149 0075 Speicher Probe ….mjs` (starten in einem Ordner mit `playwright@1.56.1`, Pfade dort anpassen). Nach `arbeit/umbau/code/store.js` übernehmen, Block in 11.2 gleich ziehen, Text zu Fenstern, Fotos und Notiz anpassen. In `arbeit/umbau/code/browser.mjs` feste Fälle ergänzen: zwei Fenster, Eintrag mit 6 Mio Zeichen, Foto und gleich danach etwas anderes, Abbruch; jeweils rot gegen den alten Code. Noch zu klären: endgültig Gelöschtes darf eine alte Notiz beim Nachholen nicht wiederbringen.
2. **Stil ohne `document.write` (8.3, 8.4, 14.3):** alle angebotenen Stile in einer Datei, ein Merkmal an `<html>` wählt aus. Betrifft `head.html`, `appearance.js` und die Beispiele `form/`, `color/`. Noch nicht erprobt: in beiden Browsern prüfen, dass beim Start kein falscher Stil aufblitzt.
3. **Vergleich ohne Reihenfolge (11.3):** `merge.js`, `same` unabhängig von der Reihenfolge der Schlüssel, Prüffall in `check.mjs`.

Dann Konzept 0.27.0 mit Entscheidung Nucleus/E-49, Quellen und Erprobt (25), Plan nachziehen (2.3, 3.1), PDF, Prüfungen (Abschnitt 6).

## 3. In 0075 erledigt

- **Zusammenarbeitsmodell 3.33.0** eingesetzt, mit APD-149/Z-1 bis APD-149/Z-3. Es gilt **1:1**, die kürzere Neufassung entfällt.
- **Namen der Dokumente entschieden:** ohne ‚README - ‘, Designrichtlinie wird Designmodell. Beide Titel sind schon neu, Dateien und alle Verweise folgen in Schritt 1.6 (`arbeit/APD-149 0075 Dokumentnamen.md`).
- **Neu im Konzept:** Werkzeugliste und Übungsordner des Desktop-Agenten (19.5, 19.6), Prüfung der Schichten (15.10), Seite ‚Dokumente‘ (13.1).
- **Neu im Plan:** Schritt 0.6 (Sperre gegen das Zusammenfassen), Prüfung der Schichten in 1.3, 2.3 und 2.5.
- **Gutachten geprüft:** Grok (`arbeit/APD-149 0075 Bewertung Grok.md`), übernommen nur Vorschlag A. Die verpflichtende Typprüfung und die Regel für neue Browser-Versionen hat der Nutzer nicht übernommen, nicht erneut vorschlagen. Der Versuch mit `decimal` (22.3) bleibt.
- **`werkzeug/sentences.mjs` berichtigt:** Nummer und Datum in der Kopfzeile ‚Version … · Stand …‘ dürfen sich ändern.

Die Regel ‚Alles zur Aufgabe mit einem Befehl‘ (21.8, `brief.mjs`) kommt erst mit Schritt 1.2 ins Zusammenarbeitsmodell, denn das Werkzeug gibt es noch nicht.

## 4. Sperre gegen das Zusammenfassen (Schritt 0.6, nicht gebaut, nicht erprobt)

- **Anlass:** 0063 wurde 22-mal automatisch zusammengefasst, ohne zu übergeben. `messung.mjs` wurde nur vor Auswahlfenstern gelesen, in der Diskussion nie. Der Nutzer will das auf keinen Fall mehr: übergeben, bevor gekürzt wird.
- **Laut Anleitung von Claude Code** (code.claude.com/docs/en/hooks): Ein Hook `PreCompact` mit Rückgabewert 2 verhindert das automatische Zusammenfassen, solange die harte Grenze des Modells nicht erreicht ist. Ist sie erreicht, scheitert die Anfrage. Hooks aus `.claude/settings.json` gelten auch in Hilfsagenten, und auch Hilfsagenten werden sonst automatisch zusammengefasst.
- **Idee:** `werkzeug/context-guard.mjs` als Hook für `PreCompact` (sperren) und `PreToolUse` (ab der Arbeitsgrenze nur noch Sichern und Übergeben). Zuerst in einer eigenen Probe-Sitzung mit kleinem Fenster erproben, nur mit Ja des Nutzers.
- **Kette:** `lineage` zählt nur Sitzungen, die einander nacheinander gestartet haben (Grenze 8). 0063 (Tiefe 7) hat fünf nebeneinander gestartet, alle Tiefe 8. Öffnet der Nutzer selbst einen Chat, beginnt sie bei 0.

## 5. Danach

1. **Regeln nicht neu aufrollen:** Das Zusammenarbeitsmodell gilt 1:1, Änderungen nur, wenn der Betrieb es zeigt (Nutzer 25.12.2026, Sitzung AppDesign 0075, im Fenster).
2. Der Nutzer holt gerade Gutachten zum Konzept ein (Grok, Gemini) und bespricht es weiter. Jeden Punkt am Konzept und am Code prüfen, nicht nur nach Meinung urteilen. Danach den Umsetzungsplan, beginnend mit Etappe 1 (vorgestellt am 25.12.2026, Antwort offen). Konzept und Plan als 1.0.0: am 25.12.2026 noch nicht freigegeben.
3. Freigabe von Konzept 1.0.0 (mit 22.2) und Umsetzungsplan. Danach die Frage nach einer Sicherung des Projekts, erst dann Etappe 1.
4. Nächste AppDesign-Version nur mit Ja des Nutzers in der Sitzung, die `los` startet. Dabei: Konzept und Plan, Werkzeuge `sentences.mjs` und `concept-code.mjs`, APD-203, APD-204, die Dateien `0074 …` und `Lagebild 0074.md` vom Zweig `vorarbeit-prio1`.

Vom Nutzer kommen später: Style Guide mit Farbkombinationen, Zweck und Einsatzort der Kommerzanwendung, eine echte Ausschreibung zum Testen des Imports.

## 6. So wird an den Dokumenten gearbeitet

- **Quelle ist die `.md` im Repo.** Neue Version: Kopfzeile, Änderungsverlauf, APD-149 im Backlog, `arbeit/APD-149 0063 Konzept Entscheidungen.md`.
- **PDF:** Ordner außerhalb der Repos mit `npm install marked@18 mermaid@13 pdf-lib@1.17.1 playwright@1.56.1`, dann `node werkzeug/architektur.mjs --module <Ordner>`. Die Dateien mit Version im Namen liegen danach in `<Ordner>/ausgabe/`, nur diese bekommt der Nutzer. Vorher jede geänderte Seite ansehen.
- **Prüfen:** `node werkzeug/architektur.mjs --check`, `node werkzeug/bestand.mjs --check`; `node werkzeug/veroeffentlichen.mjs probe`, dann in `../.probe-reiselogbuch` `node tests/{doku,version,schnittstelle}-regeln.mjs`, danach `… probe --loeschen`.
- **Nächste freie Nummern:** Nucleus/E-49, APD-205, RLB-143, P-159.

## 7. Grenzen, die weiter gelten

- Auf `main` und mit `los` nichts ohne Ja des Nutzers in derselben Sitzung. Keine Pull Requests, keine Force-Pushes. Keine Prüfung lockern.
- Regeltexte nur nach Ja zum Wortlaut. Neue Sitzungen und Hilfsagenten nur, wenn der Nutzer es will.
- AppDesign ist öffentlich: nichts Persönliches, keine Reisedaten, kein Text aus Büchern oder von Apple. Alte Git-Geschichte nicht bereinigen, nicht erneut fragen.
- Erfahrungen aus 0060 bis 0074 stehen in `UEBERGABE.md` auf `vorarbeit-prio1`, Abschnitt 5: vor der nächsten Veröffentlichung lesen.

## 8. Starttext

```
AppDesign 0076 – Zentralkern-Architektur

Du bist die neue Hauptsitzung und übernimmst von AppDesign 0075. Arbeite im Repo g811141a/AppDesign auf dem Zweig bau-0063-nacht. Lies dort zuerst UEBERGABE.md (auf main steht eine ältere), dann die ganze README - Zusammenarbeit allgemein.md und in der README - Zentralkern-Architektur.md Kapitel 1 sowie 8.3, 8.4, 11.2, 11.3 und 21. Beginne sofort mit UEBERGABE.md, Abschnitt 2: Arbeite die drei freigegebenen Änderungen ins Konzept ein und zeig mir danach das Ergebnis. Danach besprechen wir das Konzept weiter und dann den Umsetzungsplan. Die Regeln des Zusammenarbeitsmodells gelten 1:1, roll sie nicht neu auf. Lies vor jeder Antwort deinen Kontextstand ab und übergib, bevor etwas gekürzt wird. Nichts veröffentlichen ohne mein Ja. Antworte deutsch, per du, kurz und verständlich.
```
