# Übergabe an die nächste Sitzung

**Stand 25.12.2026** · geschrieben in ‚AppDesign 0063‘, weil der Kontext an der Arbeitsgrenze war (Zusammenarbeit 0 Nr. 13). Gilt auf dem Zweig `bau-0063-nacht`, auf `main` steht eine ältere. Nächste Chatnummer: **0075**, danach 0076.

## 1. Lagebild

- **Veröffentlicht (`main`):** AppDesign 5.27.0, Reiselogbuch 3.83.0 (lädt AppDesign 5.26.0), ReiseLogBuch-Import 1.6.0. Kein Usertest offen, keine Version vorbereitet.
- **Reiselogbuch ruht** bis Etappe 4. Ausnahme: Fehler, die Daten verlieren oder verfälschen.
- **Arbeitszweig `bau-0063-nacht`:** Zentralkern-Architektur 0.21.0 und Umsetzungsplan 0.4.17, beide Entwurf und **nicht freigegeben**. Alle Prüfungen der Dokumente grün.
- **Privates Repo `Kompendien`:** fünf Fachbücher. Nie von selbst holen, nur bei Bedarf und einzeln (dessen `CLAUDE.md`).
- 0074 ist beendet. 0075 ist die eine Hauptsitzung: Sie diskutiert weiter und veröffentlicht später auch.

## 2. Offene Frage an den Nutzer (zuerst stellen)

**Wortlaut Zusammenarbeitsmodell 3.33.0:** neun Stellen, Alt und Neu in `arbeit/APD-149 0063 Wortlaut Zusammenarbeitsmodell.md`. Dem Nutzer am 25.12.2026 als PDF vorgelegt, sein Ja steht aus. Neuer Name ‚Zusammenarbeitsmodell‘ ist sein Wunsch.

**Nach dem Ja, in dieser Reihenfolge:**
1. In `README - Zusammenarbeit allgemein.md` einsetzen, Version 3.33.0, Zeile in der Versionsgeschichte. Der Dateiname bleibt bis Schritt 1.6, dort in die Tabelle der Umbenennungen aufnehmen.
2. Geänderte Sätze in `arbeit/umbau/sentences-proof.json` nachweisen, neue mit `node werkzeug/sentences.mjs --add` aufnehmen.
3. Aus der Zentralkern-Architektur herausnehmen und durch einen Verweis ersetzen: 21.2 (Dateiname mit Version, Durchsehen als Leser), 21.4, 21.7. Das Arbeitsmodell steht **nur** im Zusammenarbeitsmodell (Nutzer 25.12.2026), im Konzept ein Verweis, im Plan nur die Aufgaben.
4. Umsetzungsplan, Kapitel 7, und `wortlaut` in `bestand.json` berichtigen: ‚ein Chat je Bean‘ bei 0 Nr. 12, 13 und 30 war falsch. Hauptsitzung, Hilfsagenten und Übergabe bleiben wie bisher.
5. Aufnehmen: Seite ‚Dokumente‘ im Bean-Katalog (Zentralkern-Architektur 13.1, Plan 1.2). Sie nennt alle Dokumente auf GitHub mit Zweck, Version und Link; private öffnen sich nur mit Anmeldung (Auftrag des Nutzers 25.12.2026).
6. Aufnehmen: neuer Schritt in Etappe 0 ‚Sperre gegen das Zusammenfassen bauen und erproben‘ (Abschnitt 3).

Die Regel ‚Alles zur Aufgabe mit einem Befehl‘ (21.8, `brief.mjs`) kommt erst mit Schritt 1.2 ins Zusammenarbeitsmodell, denn das Werkzeug gibt es noch nicht.

## 3. Sperre gegen das Zusammenfassen (geplant, nicht gebaut, nicht erprobt)

- **Anlass:** 0063 wurde 22-mal automatisch zusammengefasst, ohne zu übergeben. `messung.mjs` wurde nur vor Auswahlfenstern gelesen, in der Diskussion nie. Der Nutzer will das auf keinen Fall mehr: übergeben, bevor gekürzt wird.
- **Laut Anleitung von Claude Code** (code.claude.com/docs/en/hooks): Ein Hook `PreCompact` mit Rückgabewert 2 verhindert das automatische Zusammenfassen, solange die harte Grenze des Modells nicht erreicht ist. Ist sie erreicht, scheitert die Anfrage. Hooks aus `.claude/settings.json` gelten auch in Hilfsagenten, und auch Hilfsagenten werden sonst automatisch zusammengefasst.
- **Idee:** `werkzeug/context-guard.mjs` als Hook für `PreCompact` (sperren) und `PreToolUse` (ab der Arbeitsgrenze nur noch Sichern und Übergeben). Zuerst in einer eigenen Probe-Sitzung mit kleinem Fenster erproben, nur mit Ja des Nutzers.
- **Kette:** `lineage` zählt nur Sitzungen, die einander nacheinander gestartet haben (Grenze 8). 0063 (Tiefe 7) hat fünf nebeneinander gestartet, alle Tiefe 8. Öffnet der Nutzer selbst einen Chat, beginnt sie bei 0.

## 4. Danach

1. **Weiter diskutieren:** Der Nutzer will bestehende Regelungen weiter aufarbeiten, besonders das Zusammenarbeitsmodell (‚wir haben da sicher noch nicht alles durch‘). Ein Thema nach dem anderen, mit Empfehlung, Nachteilen und Alternative.
2. Umsetzungsplan besprechen, beginnend mit Etappe 1.
3. Freigabe von Konzept 1.0.0 (mit 22.2) und Umsetzungsplan. Danach die Frage nach einer Sicherung des Projekts, erst dann Etappe 1.
4. Nächste AppDesign-Version nur mit Ja des Nutzers in der Sitzung, die `los` startet. Dabei: Konzept und Plan, Werkzeuge `sentences.mjs` und `concept-code.mjs`, APD-203, APD-204, die Dateien `0074 …` und `Lagebild 0074.md` vom Zweig `vorarbeit-prio1`.

Vom Nutzer kommen später: Style Guide mit Farbkombinationen, Zweck und Einsatzort der Kommerzanwendung, eine echte Ausschreibung zum Testen des Imports.

## 5. So wird an den Dokumenten gearbeitet

- **Quelle ist die `.md` im Repo.** Neue Version: Kopfzeile, Änderungsverlauf, APD-149 im Backlog, `arbeit/APD-149 0063 Konzept Entscheidungen.md`.
- **PDF:** Ordner außerhalb der Repos mit `npm install marked@18 mermaid@13 pdf-lib@1.17.1 playwright@1.56.1`, dann `node werkzeug/architektur.mjs --module <Ordner>`. Die Dateien mit Version im Namen liegen danach in `<Ordner>/ausgabe/`, nur diese bekommt der Nutzer. Vorher jede geänderte Seite ansehen.
- **Prüfen:** `node werkzeug/architektur.mjs --check`, `node werkzeug/bestand.mjs --check`; `node werkzeug/veroeffentlichen.mjs probe`, dann in `../.probe-reiselogbuch` `node tests/{doku,version,schnittstelle}-regeln.mjs`, danach `… probe --loeschen`.
- **Nächste freie Nummern:** Nucleus/E-47, APD-205, RLB-143, P-159.

## 6. Grenzen, die weiter gelten

- Auf `main` und mit `los` nichts ohne Ja des Nutzers in derselben Sitzung. Keine Pull Requests, keine Force-Pushes. Keine Prüfung lockern.
- Regeltexte nur nach Ja zum Wortlaut. Neue Sitzungen und Hilfsagenten nur, wenn der Nutzer es will.
- AppDesign ist öffentlich: nichts Persönliches, keine Reisedaten, kein Text aus Büchern oder von Apple. Alte Git-Geschichte nicht bereinigen, nicht erneut fragen.
- Erfahrungen aus 0060 bis 0074 stehen in `UEBERGABE.md` auf `vorarbeit-prio1`, Abschnitt 5: vor der nächsten Veröffentlichung lesen.

## 7. Starttext

```
AppDesign 0075 – Zusammenarbeitsmodell und Konzept

Du bist die neue Hauptsitzung und übernimmst von AppDesign 0063. Arbeite im Repo g811141a/AppDesign auf dem Zweig bau-0063-nacht. Lies dort zuerst UEBERGABE.md (auf main steht eine ältere), dann die ganze README - Zusammenarbeit allgemein.md und in der README - Zentralkern-Architektur.md Kapitel 1 und 21. Beginne mit der offenen Frage aus UEBERGABE.md, Abschnitt 2: Zeig mir den Wortlaut des Zusammenarbeitsmodells 3.33.0 mit Alt und Neu und frag nach meinem Ja. Danach diskutieren wir die bestehenden Regelungen weiter, ein Thema nach dem anderen. Lies vor jeder Antwort deinen Kontextstand ab und übergib, bevor etwas gekürzt wird. Nichts veröffentlichen ohne mein Ja. Antworte deutsch, per du, kurz und verständlich.
```
