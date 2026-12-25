# Übergabe an die nächste Sitzung

**Stand 25.12.2026** · fortgeschrieben in ‚AppDesign 0075‘ (Zusammenarbeitsmodell 0 Nr. 16), die Sitzung läuft noch. Gilt auf dem Zweig `bau-0063-nacht`, auf `main` steht eine ältere. Nächste Chatnummer: **0076**.

## 1. Lagebild

- **Veröffentlicht (`main`):** AppDesign 5.27.0, Reiselogbuch 3.83.0 (lädt AppDesign 5.26.0), ReiseLogBuch-Import 1.6.0. Kein Usertest offen, keine Version vorbereitet.
- **Reiselogbuch ruht** bis Etappe 4. Ausnahme: Fehler, die Daten verlieren oder verfälschen.
- **Arbeitszweig `bau-0063-nacht`:** Zusammenarbeitsmodell 3.33.0 (Wortlaut freigegeben 25.12.2026), Zentralkern-Architektur 0.25.0 und Umsetzungsplan 0.4.20, beide Entwurf und **nicht freigegeben**. Alle Prüfungen der Dokumente grün, PDF neu gebaut.
- **Privates Repo `Kompendien`:** fünf Fachbücher. Nie von selbst holen, nur bei Bedarf und einzeln (dessen `CLAUDE.md`).
- 0075 ist die eine Hauptsitzung: Sie bereitet die Freigabe vor und veröffentlicht später auch.

## 2. In 0075 erledigt

- **Zusammenarbeitsmodell 3.33.0** eingesetzt, mit APD-149/Z-1 bis APD-149/Z-3. Das Arbeitsmodell steht nur noch dort, im Konzept stehen Verweise.
- **Namen der Dokumente entschieden:** ohne ‚README - ‘, Designrichtlinie wird Designmodell. Beide Titel sind schon neu, Dateien und alle Verweise werden umbenannt in Schritt 1.6 (`arbeit/APD-149 0075 Dokumentnamen.md`).
- **Neu im Plan:** Schritt 0.6 (Sperre gegen das Zusammenfassen), Seite ‚Dokumente‘ in 1.2.
- **`werkzeug/sentences.mjs` berichtigt:** Nummer und Datum in der Kopfzeile ‚Version … · Stand …‘ dürfen sich ändern, vorher wäre jede neue Version rot geworden.

Die Regel ‚Alles zur Aufgabe mit einem Befehl‘ (21.8, `brief.mjs`) kommt erst mit Schritt 1.2 ins Zusammenarbeitsmodell, denn das Werkzeug gibt es noch nicht.

## 3. Sperre gegen das Zusammenfassen (Schritt 0.6, nicht gebaut, nicht erprobt)

- **Anlass:** 0063 wurde 22-mal automatisch zusammengefasst, ohne zu übergeben. `messung.mjs` wurde nur vor Auswahlfenstern gelesen, in der Diskussion nie. Der Nutzer will das auf keinen Fall mehr: übergeben, bevor gekürzt wird.
- **Laut Anleitung von Claude Code** (code.claude.com/docs/en/hooks): Ein Hook `PreCompact` mit Rückgabewert 2 verhindert das automatische Zusammenfassen, solange die harte Grenze des Modells nicht erreicht ist. Ist sie erreicht, scheitert die Anfrage. Hooks aus `.claude/settings.json` gelten auch in Hilfsagenten, und auch Hilfsagenten werden sonst automatisch zusammengefasst.
- **Idee:** `werkzeug/context-guard.mjs` als Hook für `PreCompact` (sperren) und `PreToolUse` (ab der Arbeitsgrenze nur noch Sichern und Übergeben). Zuerst in einer eigenen Probe-Sitzung mit kleinem Fenster erproben, nur mit Ja des Nutzers.
- **Kette:** `lineage` zählt nur Sitzungen, die einander nacheinander gestartet haben (Grenze 8). 0063 (Tiefe 7) hat fünf nebeneinander gestartet, alle Tiefe 8. Öffnet der Nutzer selbst einen Chat, beginnt sie bei 0.

## 4. Danach

1. **Regeln nicht neu aufrollen:** Das Zusammenarbeitsmodell gilt 1:1, Änderungen nur, wenn der Betrieb es zeigt (Nutzer 25.12.2026, Sitzung AppDesign 0075, im Fenster).
2. Der Nutzer bespricht zuerst noch das Konzept weiter. Danach den Umsetzungsplan, beginnend mit Etappe 1 (vorgestellt am 25.12.2026, Antwort offen). Konzept und Plan als 1.0.0: am 25.12.2026 noch nicht freigegeben.
3. Freigabe von Konzept 1.0.0 (mit 22.2) und Umsetzungsplan. Danach die Frage nach einer Sicherung des Projekts, erst dann Etappe 1.
4. Nächste AppDesign-Version nur mit Ja des Nutzers in der Sitzung, die `los` startet. Dabei: Konzept und Plan, Werkzeuge `sentences.mjs` und `concept-code.mjs`, APD-203, APD-204, die Dateien `0074 …` und `Lagebild 0074.md` vom Zweig `vorarbeit-prio1`.

Vom Nutzer kommen später: Style Guide mit Farbkombinationen, Zweck und Einsatzort der Kommerzanwendung, eine echte Ausschreibung zum Testen des Imports.

## 5. So wird an den Dokumenten gearbeitet

- **Quelle ist die `.md` im Repo.** Neue Version: Kopfzeile, Änderungsverlauf, APD-149 im Backlog, `arbeit/APD-149 0063 Konzept Entscheidungen.md`.
- **PDF:** Ordner außerhalb der Repos mit `npm install marked@18 mermaid@13 pdf-lib@1.17.1 playwright@1.56.1`, dann `node werkzeug/architektur.mjs --module <Ordner>`. Die Dateien mit Version im Namen liegen danach in `<Ordner>/ausgabe/`, nur diese bekommt der Nutzer. Vorher jede geänderte Seite ansehen.
- **Prüfen:** `node werkzeug/architektur.mjs --check`, `node werkzeug/bestand.mjs --check`; `node werkzeug/veroeffentlichen.mjs probe`, dann in `../.probe-reiselogbuch` `node tests/{doku,version,schnittstelle}-regeln.mjs`, danach `… probe --loeschen`.
- **Nächste freie Nummern:** Nucleus/E-48, APD-205, RLB-143, P-159.

## 6. Grenzen, die weiter gelten

- Auf `main` und mit `los` nichts ohne Ja des Nutzers in derselben Sitzung. Keine Pull Requests, keine Force-Pushes. Keine Prüfung lockern.
- Regeltexte nur nach Ja zum Wortlaut. Neue Sitzungen und Hilfsagenten nur, wenn der Nutzer es will.
- AppDesign ist öffentlich: nichts Persönliches, keine Reisedaten, kein Text aus Büchern oder von Apple. Alte Git-Geschichte nicht bereinigen, nicht erneut fragen.
- Erfahrungen aus 0060 bis 0074 stehen in `UEBERGABE.md` auf `vorarbeit-prio1`, Abschnitt 5: vor der nächsten Veröffentlichung lesen.

## 7. Starttext

```
AppDesign 0076 – Zusammenarbeitsmodell und Konzept

Du bist die neue Hauptsitzung und übernimmst von AppDesign 0075. Arbeite im Repo g811141a/AppDesign auf dem Zweig bau-0063-nacht. Lies dort zuerst UEBERGABE.md (auf main steht eine ältere), dann die ganze README - Zusammenarbeit allgemein.md und in der README - Zentralkern-Architektur.md Kapitel 1 und 21. Mach bei UEBERGABE.md, Abschnitt 4 weiter. Die Regeln des Zusammenarbeitsmodells gelten 1:1, roll sie nicht neu auf. Lies vor jeder Antwort deinen Kontextstand ab und übergib, bevor etwas gekürzt wird. Nichts veröffentlichen ohne mein Ja. Antworte deutsch, per du, kurz und verständlich.
```
