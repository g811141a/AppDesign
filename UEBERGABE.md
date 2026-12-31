# Übergabe an die nächste Sitzung

**Stand 31.12.2026** · geschrieben in ‚AppDesign 0081‘ nach Schritt 2.1 und dem zweiten Ring in 2.2 (Zusammenarbeitsmodell 0 Nr. 13). Gilt auf dem Zweig `bau-0063-nacht`, auf `main` steht eine ältere. Nächste Chatnummer: **0082**, danach 0083. Sitzungsgröße 0081: rund 440.000 Token, nie zusammengefasst.

## 1. Lagebild

- **Veröffentlicht (`main`):** AppDesign 5.27.0, Reiselogbuch 3.83.0 (lädt AppDesign 5.26.0), ReiseLogBuch-Import 1.6.0. Keine Version vorbereitet.
- **Kein Usertest offen.** P-147, P-148, P-154, P-155 und P-158 sind geprüft und stehen im Backlog des Reiselogbuchs nur im falschen Abschnitt, `lagebild.mjs` meldet sie deshalb.
- **Reiselogbuch ruht** bis Etappe 4. Ausnahme: Fehler, die Daten verlieren oder verfälschen.
- **Etappe 2 ist freigegeben** (Nutzer 31.12.2026, Sitzung AppDesign 0080, im Fenster), mit höchstens zwei Hilfsagenten zugleich. Kein Hilfsagent läuft.
- **Fertig in Etappe 2:** Wackler APD-208 und APD-209, Schritt 2.1, zweiter Ring aus 2.2. Übersicht: `notes/APD-149 0081 Stand Hilfsagenten.md`.
- **Zusammenarbeitsmodell 3.36.0, Zentralkern-Architektur 1.2.0, Umsetzungsplan 1.2.3.**

## 2. Nächster Schritt (sofort beginnen)

1. **Einrichten:** ReiseLogBuch klonen, Playwright und Verweise für Chromium nach `CLAUDE.md`.
2. **Schritt 2.2, erster Ring,** 16 Beans (`notes/rebuild/known-cycles.json`: 68 Bezüge, dazu 12 der Grundlage nach oben). Ein Hilfsagent je Ursache, nacheinander, je mit eigenem Auftrag. Umsetzungsplan Kapitel 5 nennt vier Ursachen. Dazu kommen die Bezüge der Grundlage nach oben und die Teile, die erst Etappe 1 gezeigt hat (`keyboardlayoutguide`, `liveregion`, `measure`, `menu`, `scrollanchor`, `sheet`, `sourcehighlight`). Zuerst die Bezüge den Ursachen zuordnen und die Reihenfolge festlegen.
3. **Voller Lauf aller Beans** am Ende von 2.2, danach 2.3 (Aufteilung im Bericht `notes/APD-149 0080 Bericht Etappe 1.md`). Vor 2.5 dem Nutzer die Zahlen aus 2.1 bis 2.4 zeigen und neu entscheiden lassen.

**Zwei Fragen für das nächste Fenster,** sie halten nichts auf:

1. Wackler `field`, ‚Tippdauer auf ⓧ‘ (Chromium, iPhone hell, einmal 1 px, nicht nachgestellt) als APD-210 ins Backlog? Empfehlung: ja, Priorität 2.
2. Leeres Feld nur zum Lesen ohne das hellgraue Muster ‚0,00‘? Empfehlung: ja, sonst hält man es für einen Betrag.

## 3. Für Etappe 2

- **Aufträge:** gemeinsam `notes/APD-149 0081 Auftrag Hilfsagenten.md`, Umbau einer Bean `notes/APD-149 0081 Anleitung Umbau.md`, Vorlage für einen Ring `notes/APD-149 0081 Auftrag 2.2 Zweiter Ring.md`.
- **`v6/` weicht jetzt gewollt ab:** umgebaute Dateien stehen in `v6/order.json` unter `rebuilt`, gewollte Unterschiede einer Bean unter `changes` in ihrer `test.mjs`, je mit Grund. Alles andere bleibt Zeichen für Zeichen geprüft.
- **Alte Fehler** werden beim Umbau ihrer Bean behoben, Sichtbares vorher als Muster: `notes/APD-149 0079 Stand 1.3b Gruppe A` bis `F`, `… Stand 1.3c axe`, die zwei Fehler beim Speichern in 2.3, APD-207 (`menu`, `presentation`). Kleine Punkte aus 0081 stehen am Ende von `notes/APD-149 0081 Stand Hilfsagenten.md`.
- **Prüfen:** nach jeder Änderung nur die betroffenen Beans, der volle Lauf am Ende eines Schritts. Er braucht keinen freien Arbeitsordner: Repo in den Notizordner klonen, `PLAYWRIGHT_FROM=/home/user/ReiseLogBuch/tests/` setzen, nach Bean, Browser und `--view` teilen, zwei zugleich mit `--jobs 2`. Dauer in 0081 unter 80 min neben zwei Agenten.
- **Erfahrung mit Agenten:** Vier Aufträge brauchten je 29 bis 58 min und 214.000 bis 407.000 Token. Zwei zugleich haben die Nutzungsgrenze nicht erreicht. Jedes Ergebnis mit einem eigenen eingebauten Fehler nachprüfen.

## 4. Zu beachten

- **`v6/` darf erst auf `main`, wenn eine Version mit der Korrektur in `tests/version.mjs` veröffentlicht ist** und das Reiselogbuch sie lädt.
- **Dokumentprüfung bis dahin:** `node tools/veroeffentlichen.mjs probe`, dann in `../.probe-reiselogbuch/tests/doku-regeln.mjs` den Pfad `AppDesign/fassung/<Version>/tests/` durch `AppDesign/tests/` ersetzen, laufen lassen, danach `… probe --loeschen`. In 0081 nicht gelaufen, vor dem Abschluss von 2.2 nachholen.
- **`version-regeln` ist auf dem Arbeitszweig rot,** weil `tests/` von 5.27.0 abweicht. Löst sich mit der nächsten Version, nie mit `… fassung` für 5.27.0.
- **Regeltexte sind seit 5.27.0 geändert** (26. und 31.12.2026, mit Ja, zuletzt Pflichtfelder in Designmodell 8 und R-5.3), das Designmodell trägt noch 5.27.0. Die nächste Version nennt es in CHANGELOG und Versionsgeschichte.
- **Neue Abweichung von Apple** im Designmodell 16: auch in `DEVIATIONS` in `notes/rebuild/distribute.mjs` und wortgleich im Steckbrief eintragen. **Geänderter Satz in einem Regeltext:** Nachweis in `notes/rebuild/sentences-proof.json`, dann `node tools/sentences.mjs --add` und `node tools/catalog-pages.mjs`.
- **Reparatur des Reiselogbuchs vor Etappe 4** nur mit dem Stand von AppDesign vor der Umbenennung (`e504689`).
- **Hochladen** immer mit `node tools/secrets.mjs --push origin <Zweig>`.
- **Nutzungsgrenze:** Erinnerungen auf die Rücksetzzeit plus 5 min und alle 2 h, solange ein Agent läuft. Unterbrochene Agenten mit `SendMessage` fortsetzen.
- **Kette:** 0082 hat Tiefe 7 von 8. 0083 ist die letzte, die Claude selbst starten kann.

## 5. Entschieden und neu in 0081

- **Vom Nutzer am 31.12.2026 im Fenster:** keine Web Components (Nucleus/E-55) · Typprüfung nur für die Schnittstellen, Werkzeug in Schritt 3.3 (Nucleus/E-56) · Feld nur zum Lesen ohne Rahmen (B), im gesperrten Feld auch die Einheit blass (E) · VoiceOver nennt Pflichtfelder, mit Wortlaut.
- **`tools/layers.mjs` meldet CSS-Klassen anderer Beans:** 113 bekannte Stellen und 47 bekannte Verstöße gegen die Schichten, beide Listen dürfen nur kürzer werden.
- **`tests/fields.mjs`** prüft jedes Eingabefeld gleich, eine neue Feldart braucht eine Zeile in ihrer `test.mjs`.
- **`CLAUDE.md` und Einstellungen** ändert ein Hilfsagent nicht, das macht die Hauptsitzung mit dem Ja des Nutzers.
- **Laufender Auftrag:** weiter Wege suchen, wie kein Kontext verloren geht (Nutzer 25.12.2026), und Agenten und Chats möglichst gut einsetzen (Nutzer 31.12.2026).
- **Nicht erneut vorschlagen:** jscpd, Stylelint, Biome als Formatierer, Zod und Ähnliche in der App, Regel für neue Browser-Versionen, Oxlint. Schritt 3.5 beginnt mit dem Repo `PackListe`, nur mit Ja, davor ein Muster. Später vom Nutzer: Style Guide mit Farbkombinationen, Zweck der Kommerzanwendung, eine echte Ausschreibung zum Testen des Imports.

## 6. So wird an den Dokumenten gearbeitet

- **Quelle ist die `.md` im Repo.** Neue Version: Kopfzeile, Änderungsverlauf, APD-149 im Backlog, `notes/APD-149 0063 Konzept Entscheidungen.md`.
- **PDF:** Ordner außerhalb der Repos mit `npm install marked@18 mermaid@13 pdf-lib@1.17.1 playwright@1.56.1`, dann `node tools/architektur.mjs --module <Ordner>`. Die Dateien mit Version im Namen liegen danach in `<Ordner>/ausgabe/`, nur diese bekommt der Nutzer. Vorher jede geänderte Seite ansehen.
- **Prüfen:** `node tools/architektur.mjs --check`, `node tools/bestand.mjs --check` und die Dokumentprüfung aus Abschnitt 4.
- **Nummern der Entscheidungen immer mit Präfix** (`Nucleus/E-4`), sonst wird `doku-regeln` rot.
- **Code des Konzepts:** nach Änderungen in `notes/rebuild/code/` erst `node tools/concept-code.mjs --write`, dann PDF.
- **Nächste freie Nummern:** Nucleus/E-57, APD-210, RLB-143, P-159.

## 7. Grenzen, die weiter gelten

- Auf `main` und mit `los` nichts ohne Ja des Nutzers in derselben Sitzung. Keine Pull Requests, keine Force-Pushes. Keine Prüfung lockern.
- Regeltexte nur nach Ja zum Wortlaut. Hilfsagenten für Etappe 2 sind freigegeben, höchstens zwei zugleich, weitere Sitzungen außer der Übergabe nur mit Ja.
- AppDesign ist öffentlich: nichts Persönliches, keine Reisedaten, kein Text aus Büchern oder von Apple. Das private Repo `Kompendien` nie von selbst holen. Alte Git-Geschichte nicht bereinigen.
- Erfahrungen aus 0060 bis 0074 stehen in `UEBERGABE.md` auf `vorarbeit-prio1`, Abschnitt 5: vor der nächsten Veröffentlichung lesen.

## 8. Starttext

```
AppDesign 0082 – Etappe 2, erster Ring

Du bist die neue Hauptsitzung und übernimmst von AppDesign 0081. Schritt 2.1 und der zweite Ring aus 2.2 sind fertig, Etappe 2 ist freigegeben. Arbeite im Repo g811141a/AppDesign auf dem Zweig bau-0063-nacht. Hol ihn zuerst frisch (git fetch origin bau-0063-nacht, dann vorspulen). Lies dort zuerst UEBERGABE.md (auf main steht eine ältere), dann die ganze Zusammenarbeitsmodell.md, dann notes/APD-149 0081 Stand Hilfsagenten.md und notes/APD-149 0081 Anleitung Umbau.md, vom Umsetzungsplan (notes/rebuild/Umsetzungsplan.md) Kapitel 3, Kapitel 4, Etappe 2, und Kapitel 5, und von der Zentralkern-Architektur Kapitel 1 und die Kapitel zur Aufgabe. Beginne sofort mit UEBERGABE.md, Abschnitt 2. Höchstens zwei Hilfsagenten zugleich, keine weiteren Chats. Stell dir Erinnerungen für die Nutzungsgrenze. Nichts veröffentlichen, nichts auf main ohne Ja des Nutzers. Antworte deutsch, per du, kurz und verständlich.
```
