# Übergabe an die nächste Sitzung

**Stand 31.12.2026** · geschrieben in ‚AppDesign 0080‘ nach dem Abschluss von Etappe 1 (Zusammenarbeitsmodell 0 Nr. 13). Gilt auf dem Zweig `bau-0063-nacht`, auf `main` steht eine ältere. Nächste Chatnummer: **0081**, danach 0082. Sitzungsgröße 0080: rund 460.000 Token, nie zusammengefasst.

## 1. Lagebild

- **Veröffentlicht (`main`):** AppDesign 5.27.0, Reiselogbuch 3.83.0 (lädt AppDesign 5.26.0), ReiseLogBuch-Import 1.6.0. Keine Version vorbereitet.
- **Kein Usertest offen.** P-147, P-148, P-154, P-155 und P-158 sind geprüft und stehen im Backlog des Reiselogbuchs nur im falschen Abschnitt.
- **Reiselogbuch ruht** bis Etappe 4. Ausnahme: Fehler, die Daten verlieren oder verfälschen.
- **Etappe 1 ist erledigt,** Bericht: `notes/APD-149 0080 Bericht Etappe 1.md`. Sicherung vom 31.12.2026 ist erstellt, geprüft und übergeben.
- **Etappe 2 ist freigegeben** (Nutzer 31.12.2026, im Fenster), mit höchstens zwei Hilfsagenten zugleich.
- **Zusammenarbeitsmodell 3.36.0, Zentralkern-Architektur 1.1.0, Umsetzungsplan 1.2.2.** Kein Hilfsagent läuft.

## 2. Nächster Schritt (sofort beginnen)

1. **Einrichten:** ReiseLogBuch klonen, Playwright und Verweise für Chromium nach `CLAUDE.md`.
2. **Zwei Wackler zuerst:** APD-208 (`presentation`, WebKit) und APD-209 (`textview`, Chromium), Vorschläge im Backlog, mit Gegenproben.
3. **Schritt 2.1, Probe `decimal`,** mit einem Hilfsagenten. Danach entscheidet der Nutzer über Web Components und Typprüfung, mit gemessenem Aufwand und Nutzen.
4. **Weiter nach der Aufteilung** im Bericht, Abschnitt ‚Vorschlag für Etappe 2‘. Vor 2.5 dem Nutzer die Zahlen aus 2.1 bis 2.4 zeigen und neu entscheiden lassen.

## 3. Für Etappe 2

- **Gemeinsamer Auftrag für Hilfsagenten:** `notes/APD-149 0078 Auftrag Hilfsagenten.md`. Er gilt für Etappe 1 und verbietet Änderungen am Code in `v6/`: vor dem ersten Agenten für Etappe 2 anpassen. Übersicht: `notes/APD-149 0078 Stand Hilfsagenten.md`, dort auch die kleinen Punkte für Etappe 2.
- **Alte Fehler** werden beim Umbau ihrer Bean behoben, Sichtbares vorher als Muster. Sie stehen in `notes/APD-149 0079 Stand 1.3b Gruppe A` bis `F` und `… Stand 1.3c axe`. Dazu gehören die zwei Fehler beim Speichern (`storage`, `backup`, Nutzer 31.12.2026) und APD-207 (`menu`, `presentation`).
- **`assemble.mjs --check` vergleicht `v6/` Zeichen für Zeichen mit 5.26.0.** Mit dem ersten Umbau gilt das nicht mehr, dann zählt die Bean-Prüfung alt gegen neu.
- **Prüfen:** nach jeder Änderung nur die betroffenen Beans, der volle Lauf am Ende eines Schritts. Er braucht 177 min Rechenzeit, geteilt nach Bean, Browser und Gerät mit 2 bis 3 Browsern waren es 76 min.
- **Aufträge klein schneiden:** Ein Agent kam in 16 Minuten auf 462.000 Token Kontext, weil er lange Ausgaben las.

## 4. Zu beachten

- **`v6/` darf erst auf `main`, wenn eine Version mit der Korrektur in `tests/version.mjs` veröffentlicht ist** und das Reiselogbuch sie lädt.
- **Dokumentprüfung bis dahin:** `node tools/veroeffentlichen.mjs probe`, dann in `../.probe-reiselogbuch/tests/doku-regeln.mjs` den Pfad `AppDesign/fassung/<Version>/tests/` durch `AppDesign/tests/` ersetzen, laufen lassen, danach `… probe --loeschen`.
- **`version-regeln` ist auf dem Arbeitszweig rot,** weil `tests/` von 5.27.0 abweicht. Löst sich mit der nächsten Version, nie mit `… fassung` für 5.27.0.
- **Regeltexte sind seit 5.27.0 geändert** (26. und 31.12.2026, mit Ja), das Designmodell trägt noch 5.27.0. Die nächste Version nennt es in CHANGELOG und Versionsgeschichte.
- **Neue Abweichung von Apple** im Designmodell 16: auch in `DEVIATIONS` in `notes/rebuild/distribute.mjs` und wortgleich im Steckbrief eintragen.
- **Reparatur des Reiselogbuchs vor Etappe 4** nur mit dem Stand von AppDesign vor der Umbenennung (`e504689`).
- **Hochladen** immer mit `node tools/secrets.mjs --push origin <Zweig>`.
- **Nutzungsgrenze:** Drei Hilfsagenten zugleich haben sie jedes Mal nach rund 2 Stunden erreicht. Unterbrochene Agenten mit `SendMessage` fortsetzen.
- **Kette:** 0081 hat Tiefe 6 von 8.

## 5. Neu in 0080

- **`CLAUDE.md` und Einstellungen** ändert ein Hilfsagent nicht, das macht die Hauptsitzung mit dem Ja des Nutzers.
- **Laufender Auftrag:** weiter Wege suchen, wie kein Kontext verloren geht (Nutzer 25.12.2026), und Agenten und Chats möglichst gut einsetzen (Nutzer 31.12.2026).
- **Nicht erneut vorschlagen:** jscpd, Stylelint, Biome als Formatierer, Zod und Ähnliche in der App, Regel für neue Browser-Versionen, Oxlint. Schritt 3.5 beginnt mit dem Repo `PackListe`, nur mit Ja, davor ein Muster. Später vom Nutzer: Style Guide mit Farbkombinationen, Zweck der Kommerzanwendung, eine echte Ausschreibung zum Testen des Imports.

## 6. So wird an den Dokumenten gearbeitet

- **Quelle ist die `.md` im Repo.** Neue Version: Kopfzeile, Änderungsverlauf, APD-149 im Backlog, `notes/APD-149 0063 Konzept Entscheidungen.md`.
- **PDF:** Ordner außerhalb der Repos mit `npm install marked@18 mermaid@13 pdf-lib@1.17.1 playwright@1.56.1`, dann `node tools/architektur.mjs --module <Ordner>`. Die Dateien mit Version im Namen liegen danach in `<Ordner>/ausgabe/`, nur diese bekommt der Nutzer. Vorher jede geänderte Seite ansehen.
- **Prüfen:** `node tools/architektur.mjs --check`, `node tools/bestand.mjs --check` und die Dokumentprüfung aus Abschnitt 4.
- **Nummern der Entscheidungen immer mit Präfix** (`Nucleus/E-4`), sonst wird `doku-regeln` rot.
- **Code des Konzepts:** nach Änderungen in `notes/rebuild/code/` erst `node tools/concept-code.mjs --write`, dann PDF.
- **Nächste freie Nummern:** Nucleus/E-55, APD-210, RLB-143, P-159.

## 7. Grenzen, die weiter gelten

- Auf `main` und mit `los` nichts ohne Ja des Nutzers in derselben Sitzung. Keine Pull Requests, keine Force-Pushes. Keine Prüfung lockern.
- Regeltexte nur nach Ja zum Wortlaut. Hilfsagenten für Etappe 2 sind freigegeben, höchstens zwei zugleich, weitere Sitzungen außer der Übergabe nur mit Ja.
- AppDesign ist öffentlich: nichts Persönliches, keine Reisedaten, kein Text aus Büchern oder von Apple. Das private Repo `Kompendien` nie von selbst holen. Alte Git-Geschichte nicht bereinigen.
- Erfahrungen aus 0060 bis 0074 stehen in `UEBERGABE.md` auf `vorarbeit-prio1`, Abschnitt 5: vor der nächsten Veröffentlichung lesen.

## 8. Starttext

```
AppDesign 0081 – Etappe 2 beginnen

Du bist die neue Hauptsitzung und übernimmst von AppDesign 0080. Etappe 1 ist abgeschlossen, Etappe 2 ist freigegeben. Arbeite im Repo g811141a/AppDesign auf dem Zweig bau-0063-nacht. Hol ihn zuerst frisch (git fetch origin bau-0063-nacht, dann vorspulen). Lies dort zuerst UEBERGABE.md (auf main steht eine ältere), dann die ganze Zusammenarbeitsmodell.md, dann notes/APD-149 0080 Bericht Etappe 1.md, vom Umsetzungsplan (notes/rebuild/Umsetzungsplan.md) Kapitel 3 und Kapitel 4, Etappe 2, und von der Zentralkern-Architektur Kapitel 1 und die Kapitel zur Aufgabe. Beginne sofort mit UEBERGABE.md, Abschnitt 2. Höchstens zwei Hilfsagenten zugleich, keine weiteren Chats. Stell dir Erinnerungen für die Nutzungsgrenze. Nichts veröffentlichen, nichts auf main ohne Ja des Nutzers. Antworte deutsch, per du, kurz und verständlich.
```
