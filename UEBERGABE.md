# Übergabe an die nächste Sitzung

**Stand 31.12.2026** · geschrieben in ‚AppDesign 0079‘ an der Arbeitsgrenze, kurz vor dem Ende von Etappe 1 (Zusammenarbeitsmodell 0 Nr. 13). Gilt auf dem Zweig `bau-0063-nacht`, auf `main` steht eine ältere. Nächste Chatnummer: **0080**, danach 0081. Sitzungsgröße 0079: rund 459.000 Token, nie zusammengefasst.

## 1. Lagebild

- **Veröffentlicht (`main`):** AppDesign 5.27.0, Reiselogbuch 3.83.0 (lädt AppDesign 5.26.0), ReiseLogBuch-Import 1.6.0. Keine Version vorbereitet.
- **Kein Usertest offen.** Das Lagebild meldet P-147, P-148, P-154, P-155 und P-158, alle sind geprüft und stehen nur im falschen Abschnitt. Eingetragen wird das mit der nächsten Version des Reiselogbuchs.
- **Reiselogbuch ruht** bis Etappe 4. Ausnahme: Fehler, die Daten verlieren oder verfälschen.
- **Etappe 1 läuft, Ja des Nutzers vom 25.12.2026.** Fertig ist alles bis auf Schritt 1.6 (Namen) und den Abschluss.
- **Zusammenarbeitsmodell 3.36.0, Zentralkern-Architektur 1.1.0, Umsetzungsplan 1.2.0.** Die PDF im Bean-Katalog sind noch die alten.
- 0079 ist beendet, kein Hilfsagent läuft mehr. 0080 ist die eine Hauptsitzung. Zwischen dem 26. und 31.12.2026 ruhte die Arbeit.

## 2. Nächster Schritt (sofort beginnen)

1. **Einrichten:** ReiseLogBuch klonen, Playwright und Verweise für Chromium nach `CLAUDE.md`.
2. **Zwei offene Fragen stellen.** Das Fenster dazu wurde am 26.12.2026 durch einen Neustart geschlossen, der Nutzer hat **nicht** geantwortet. Vorlage: `arbeit/APD-149 0079 Fragen Speichern und Drehen.md` (Datei zeigen, dann Fenster).
   - Die zwei Fehler beim Speichern (`storage`, `backup`) beim Umbau beheben (Empfehlung) oder als eigene Korrekturversion?
   - Menü und Sprechblase nach dem Drehen am iPhone ins Backlog, mit welcher Priorität (Empfehlung 2)?
3. **Schritt 1.6, Namen,** mit einem Hilfsagenten, allein. Er kann schon vor der Antwort auf Punkt 2 beginnen. Hinweise in Abschnitt 3.
4. **Danach, mit den neuen Namen:**
   - PDF von Konzept und Plan neu bauen, `catalog-pages.mjs` laufen lassen
   - voller Lauf aller Beans in Chromium und WebKit (nach Browser und Gerät geteilt), dabei die Dauer für `los` messen
   - der Selbsttest des Veröffentlichens (18 min) und die ganze Dokumentprüfung
   - Liste jeder geänderten Stelle in den Regeltexten, alt und neu, für den Nutzer
5. **Abschluss der Etappe 1:** Bericht, die gesammelten offenen Fragen mit Wortlaut (Übersicht in `arbeit/APD-149 0078 Stand Hilfsagenten.md`), Stand in Kapitel 1 des Plans, dann die Frage nach einer Sicherung. Etappe 2 beginnt erst mit einem eigenen Ja.

## 3. Hinweise zu Schritt 1.6

- **Freigegeben ist nur der Austausch der Namen,** Tabelle in `arbeit/APD-149 0078 Nacht 25.12.2026.md`. Auch der neue Wortlaut vom 26.12.2026 nennt noch `werkzeug/`.
- **Unverändert bleiben** `fassung/`, `v4/`, `v5/` und der Code in `v6/`, der Zeichen für Zeichen 5.26.0 entspricht, auch in seinen Kommentaren. Steckbriefe, `test.mjs` und `handle.mjs` in `v6/` gehören zu den lebenden Dateien.
- **`katalog/`:** Die alte Adresse leitet bis Schritt 4.5 weiter. Ordner `fassung` behält seinen Namen.
- **Pfade an einer Stelle:** `PATHS` und `DOCS` in `catalog-pages.mjs`. Der Hook in `~/.claude/settings.json` kennt `tools/` schon.
- **Das Reiselogbuch liest noch die alten Namen** (Messungen, Katalog). Vor dem Umbenennen klären, was `los` und die Probe-Kopie der App dann finden, und das Ergebnis im Bericht nennen.
- **Nachweise ziehen mit:** Bestandsliste, Satzliste, Verteilung, `ZUORDNUNG.md` (Tabelle alt und neu).

## 4. In 0079 erledigt

- **1.2 und 1.5:** `v6/base/sources.json`, alle 184 Quellen und 17 Abweichungen haben einen Ort. Seiten ‚Regeln‘, ‚Quellen‘ und ‚Dokumente‘ im Bean-Katalog, 13 Vergleichsbilder, Bilder dazu in `arbeit/APD-149 0079 Katalogseiten/`.
- **1.3b:** `tests/bean.mjs` prüft jede Bean alt gegen neu mit Zusicherungen, Vergleich, Bild und axe-core. **Alle 38 Beans** haben `test.mjs` und `handle.mjs`, laut Hilfsagenten je Browser zweimal voll grün, Gegenproben rot. `serviceworker` bleibt bei `tests/offline.mjs`. Ein Lauf über alle zusammen steht aus.
- **1.3c:** Stryker (655 eingebaute Fehler, 0 unbemerkt) und axe-core, beide in `los`.
- **Entschieden (Nutzer 26.12.2026, im Fenster):** eigene Prüfung der Schichten statt Oxlint, Wortlaut der Regeln eingesetzt, alte Fehler beim Umbau ihrer Bean beheben, zwei Wackler ins Backlog (APD-205, APD-206).
- **Alte Fehler** aus den Prüfungen stehen in den Stand-Dateien `… 0079 Stand 1.3b Gruppe A` bis `F` und `… Stand 1.3c axe`. Neu und dem Nutzer noch nicht genannt: `scrollanchor` vergisst manchmal die Lage der Liste (Zurückwischen und gleich drehen), `longpress` startet auch mit einem zweiten Finger das Kontextmenü, ohne ‚Glas‘ hat das Menü einen zu kleinen Schatten.

## 5. Zu beachten

- **`v6/` darf erst auf `main`, wenn eine Version mit der Korrektur in `tests/version.mjs` veröffentlicht ist** und das Reiselogbuch sie lädt.
- **Dokumentprüfung bis dahin:** `node werkzeug/veroeffentlichen.mjs probe`, dann in `../.probe-reiselogbuch/tests/doku-regeln.mjs` den Pfad `AppDesign/fassung/<Version>/tests/` durch `AppDesign/tests/` ersetzen, laufen lassen, danach `… probe --loeschen`.
- **`version-regeln` ist auf dem Arbeitszweig rot,** weil `tests/` von 5.27.0 abweicht. Löst sich mit der nächsten Version, nie mit `… fassung` für 5.27.0.
- **Hochladen** immer mit `node werkzeug/secrets.mjs --push origin <Zweig>`.
- **Nutzungsgrenze:** Drei Hilfsagenten zugleich haben sie jedes Mal nach rund 2 Stunden erreicht. Erinnerungen stellt 0080 für sich neu, von 0079 läuft keine mehr. Unterbrochene Agenten mit `SendMessage` fortsetzen.
- **Verbrauch der Hilfsagenten:** 180.000 bis 494.000 Token je Auftrag. Eine Gruppe mit sieben Beans war zu groß, vier bis fünf sind genug.
- **Wackler kamen fast immer daher, dass eine Prüfung nach fester Zeit maß** statt in Ruhe. Ergebnisse von Agenten stichprobenartig selbst nachlaufen lassen, einzeln und nicht nur im vollen Lauf.
- **Laufender Auftrag:** weiter Wege suchen, wie kein Kontext verloren geht (Nutzer 25.12.2026). Regeln nicht neu aufrollen.
- **Kette:** 0080 hat Tiefe 5 von 8.
- **Danach:** Schritt 3.5 beginnt mit dem Repo `PackListe`, nur mit Ja, davor bekommt der Nutzer ein Muster. Später vom Nutzer: Style Guide mit Farbkombinationen, Zweck der Kommerzanwendung, eine echte Ausschreibung zum Testen des Imports. **Nicht erneut vorschlagen:** jscpd, Stylelint, Biome als Formatierer, Zod und Ähnliche in der App, Regel für neue Browser-Versionen, Oxlint.

## 6. So wird an den Dokumenten gearbeitet

- **Quelle ist die `.md` im Repo.** Neue Version: Kopfzeile, Änderungsverlauf, APD-149 im Backlog, `arbeit/APD-149 0063 Konzept Entscheidungen.md`.
- **PDF:** Ordner außerhalb der Repos mit `npm install marked@18 mermaid@13 pdf-lib@1.17.1 playwright@1.56.1`, dann `node werkzeug/architektur.mjs --module <Ordner>`. Die Dateien mit Version im Namen liegen danach in `<Ordner>/ausgabe/`, nur diese bekommt der Nutzer. Vorher jede geänderte Seite ansehen.
- **Prüfen:** `node werkzeug/architektur.mjs --check`, `node werkzeug/bestand.mjs --check` und die Dokumentprüfung aus Abschnitt 4.
- **Nummern der Entscheidungen immer mit Präfix** (`Nucleus/E-4`), sonst wird `doku-regeln` rot.
- **Code des Konzepts:** nach Änderungen in `arbeit/umbau/code/` erst `node werkzeug/concept-code.mjs --write`, dann PDF.
- **Nächste freie Nummern:** Nucleus/E-55, APD-208, RLB-143, P-159.

## 7. Grenzen, die weiter gelten

- Auf `main` und mit `los` nichts ohne Ja des Nutzers in derselben Sitzung. Keine Pull Requests, keine Force-Pushes. Keine Prüfung lockern.
- Regeltexte nur nach Ja zum Wortlaut. Hilfsagenten für Etappe 1 sind freigegeben, weitere Sitzungen außer der Übergabe nur mit Ja.
- AppDesign ist öffentlich: nichts Persönliches, keine Reisedaten, kein Text aus Büchern oder von Apple. Das private Repo `Kompendien` nie von selbst holen. Alte Git-Geschichte nicht bereinigen.
- Erfahrungen aus 0060 bis 0074 stehen in `UEBERGABE.md` auf `vorarbeit-prio1`, Abschnitt 5: vor der nächsten Veröffentlichung lesen.

## 8. Starttext

```
AppDesign 0080 – Etappe 1 abschließen

Du bist die neue Hauptsitzung und übernimmst von AppDesign 0079, kurz vor dem Ende von Etappe 1. Arbeite im Repo g811141a/AppDesign auf dem Zweig bau-0063-nacht. Hol ihn zuerst frisch (git fetch origin bau-0063-nacht, dann vorspulen), der lokale Stand kann veraltet sein. Lies dort zuerst UEBERGABE.md (auf main steht eine ältere), dann die ganze README - Zusammenarbeit allgemein.md, dann die Übersicht der Hilfsagenten und den gemeinsamen Auftrag, beide in UEBERGABE.md bzw. deren Übersicht genannt, und vom Umsetzungsplan Kapitel 4, Etappe 1. Beginne sofort mit UEBERGABE.md, Abschnitt 2: Zwei Fragen an den Nutzer sind noch offen, stell sie im Fenster. Etappe 1 mit Hilfsagenten ist freigegeben, darin auch Schritt 1.6 (nur der Austausch der Namen). Stell dir Erinnerungen für die Nutzungsgrenze. Etappe 2 nicht beginnen, nichts veröffentlichen, nichts auf main ohne Ja des Nutzers. Antworte deutsch, per du, kurz und verständlich.
```
