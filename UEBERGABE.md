# Übergabe an die nächste Sitzung

**Stand 01.01.2027, abends** · geschrieben in ‚AppDesign 0087‘ nach Teil E von Schritt 2.4 (Zusammenarbeitsmodell 0 Nr. 13). Gilt auf dem Zweig `bau-0063-nacht`, auf `main` steht eine ältere. Nächste Chatnummer: **0088**. Sitzungsgröße 0087: rund 480.000 von 500.000.

## 1. Lagebild

- **Veröffentlicht (`main`):** AppDesign 5.27.0, Reiselogbuch 3.83.0 (lädt AppDesign 5.26.0), ReiseLogBuch-Import 1.6.0. Keine Version vorbereitet.
- **Kein Usertest offen.** P-147, P-148, P-154, P-155 und P-158 sind geprüft und stehen im Backlog des Reiselogbuchs nur im falschen Abschnitt, `lagebild.mjs` meldet sie deshalb.
- **Reiselogbuch ruht** bis Etappe 4. Ausnahme: Fehler, die Daten verlieren oder verfälschen.
- **Etappe 2 ist freigegeben** (Nutzer 31.12.2026, Sitzung AppDesign 0080, im Fenster), mit höchstens zwei Hilfsagenten zugleich. Kein Hilfsagent läuft.
- **Fertig in Etappe 2:** Schritt 2.1 bis 2.3, von Schritt 2.4 alle Teile A bis E und die Antworten aus A und B. Jeder Teil ist mit eigenen eingebauten Fehlern nachgeprüft, Ergebnisse am Ende der Stand-Dateien `notes/APD-149 0084 Stand …`. Die Bedingung für 2.4 (Vorlage ohne eigene Verdrahtung, Notansicht mit ladbarem Backup) ist erfüllt.
- **Noch nicht geprüft:** voller Lauf aller Beans, Reiselogbuch in einer Kopie mit `v6/` nach C bis E, Gegenproben des Ablaufs in WebKit nach E, `tools/mutation.mjs` ganz nach E, nichts am Gerät.
- **Zusammenarbeitsmodell 3.36.0, Zentralkern-Architektur 1.2.1, Umsetzungsplan 1.2.5.** Die Architektur ist auf dem Zweig schon geändert (5.6, 6.5, 6.8, 6.9, 9.3, 10, 12.4, 16.2, 16.7), Version, Verlauf und PDF fehlen. Designmodell 8 hat die freigegebene Regel zum leeren Lesefeld, gebaut wird sie in 2.5.

## 2. Nächster Schritt (sofort beginnen)

1. **Umgebung prüfen:** WebKit in `/opt/pw-browsers`, `npm view playwright@1.56.1 version`. Dann ReiseLogBuch klonen, Playwright und Verweise nach `CLAUDE.md`, und: `node tools/layers.mjs --check`, `node tests/bean.mjs decimal --view iPad --theme light`, dasselbe mit `--browser webkit`, `node tools/secrets.mjs --check`. In 0087 ging alles, das Klonen auch ohne Anhängen (`add_repo` mit Zugriff read).
2. **Antworten des Nutzers** zu `notes/APD-149 0087 Fragen aus 2.4 Teil C bis E.html` (12 Fragen): **siehe Abschnitt 2a.**
3. **Ende von 2.4:** voller Lauf aller Beans (Abschnitt 3, ‚Prüfen‘), `tests/beans.mjs`, `tests/flow.mjs --countercheck` in WebKit, `tools/mutation.mjs` ganz, Reiselogbuch in einer Kopie mit `v6/`.
4. **Den langsameren Start untersuchen:** Chromium 76 → 128 ms, WebKit 112 → 214 ms (Messwerte in `Stand 2.4 Teil E`). Zuerst messen, wo die Zeit hingeht (Laden von `ui.js`, Datenbank, Texte, Zeichnen), dann beheben, was einfach geht.
5. **Kleiner Auftrag:** die Antworten aus Nr. 2 einbauen, dazu der fehlende Fall zu `group.close()` in `form.js`. Danach wie jeden Teil nachprüfen.
6. **Dokumente:** Zentralkern-Architektur mit den Vorschlägen aus allen Stand-Dateien zu 2.4 (Wortlaute, keine Entscheidungen) und Umsetzungsplan, mit Version, Verlauf und PDF.
7. **Vor 2.5** dem Nutzer die Zahlen aus 2.1 bis 2.4 zeigen und neu entscheiden lassen.

## 2a. Antworten auf die Fragen aus 0087

**Alle 12 Empfehlungen angenommen** (Nutzer 01.01.2027, Sitzung AppDesign 0087, im Fenster), die Wortlaute in der Datei und ihren Mustern sind damit freigegeben. Nr. 1: Variante A. Nr. 10: vorher ein Muster. Nr. 12 kommt in Schritt 3.2, die übrigen mit dem kleinen Auftrag aus Abschnitt 2, Nr. 5. Der Start von 0088 ist ebenfalls mit Ja beantwortet.

## 3. Für Etappe 2

- **Aufträge:** gemeinsam `notes/APD-149 0081 Auftrag Hilfsagenten.md`, Umbau einer Bean `notes/APD-149 0081 Anleitung Umbau.md`, Vorlage für einen Ring `notes/APD-149 0081 Auftrag 2.2 Zweiter Ring.md`.
- **`v6/` weicht jetzt gewollt ab:** umgebaute Dateien stehen in `v6/order.json` unter `rebuilt`, gewollte Unterschiede einer Bean unter `changes` in ihrer `test.mjs`, je mit Grund. Alles andere bleibt Zeichen für Zeichen geprüft.
- **Alte Fehler** werden beim Umbau ihrer Bean behoben, Sichtbares vorher als Muster: `notes/APD-149 0079 Stand 1.3b Gruppe A` bis `F`, `… Stand 1.3c axe`, die zwei Fehler beim Speichern in 2.3, APD-207 (`menu`, `presentation`). Kleine Punkte und gefundene alte Fehler stehen am Ende von `notes/APD-149 0081 Stand Hilfsagenten.md` und `notes/APD-149 0082 Stand Hilfsagenten.md`.
- **Prüfen:** nach jeder Änderung nur die betroffenen Beans, der volle Lauf am Ende eines Schritts. Er braucht keinen freien Arbeitsordner: Repo in den Notizordner klonen, `PLAYWRIGHT_FROM=/home/user/ReiseLogBuch/tests/` setzen, nach Bean, Browser und `--view` teilen, zwei zugleich mit `--jobs 2`. Dauer in 0081 unter 80 min neben zwei Agenten.
- **Anschlüsse prüfen:** `node tests/ports.mjs <name> [--browser webkit] [--countercheck]`, Läufe nach Anschluss teilen und nebeneinander starten.
- **Aufwand in 2.3:** drei Agenten mit 296.000, 347.000 und 398.000 Token, 56, 92 und 58 min. Die Aufträge waren damit an der oberen Grenze. Von 35 eigenen eingebauten Fehlern blieben fünf unbemerkt, für jeden gibt es jetzt einen Fall. Bilder der Agenten immer selbst ansehen, ein Muster war leer.
- **Erfahrung mit Agenten:** Ein Teil des ersten Rings brauchte 262.000 bis 364.000 Token. Zwei zugleich haben am 31.12.2026 die Nutzungsgrenze erreicht (Pause bis 19:30 UTC, verloren ging nichts). Jedes Ergebnis mit eigenen eingebauten Fehlern nachprüfen: In Teil B blieben zwei von drei unbemerkt, danach kamen Fälle dazu. Skripte dafür entstehen in Minuten (Kopie des Klons, eine Stelle ersetzen, `tests/bean.mjs` mit `--view iPad --theme light`).
- **Nachprüfen in 0087:** je Fehler eine Kopie des Repos, drei zugleich, `tests/flow.mjs <aufgabe>` als Prüfung. 123 Fehler in C1 bis E und den Antworten (26, 29, 30, 20, 18), 111 rot, 12 unbemerkt: sieben Lücken der Prüfungen, sechs davon mit neuem Fall geschlossen, `group.close()` ist offen, fünf ohne Folgen. Aufwand der Agenten: C1 406.000, C2 407.000, D 418.000, Antworten 467.000, E 480.000 Token, je 51 bis 85 min. Aufträge bleiben an der oberen Grenze.
- **WebKit der Prüfumgebung** stürzt ab, wenn eine Seite nach `history.pushState` zweimal neu lädt, auch ohne AppDesign: je Fall höchstens einmal neu laden.
- **Gegenproben veralten still,** wenn ihre Stelle umgebaut wird. `tests/flow.mjs` und `tests/ports.mjs` melden es, `ports` bricht dabei ab.
- **Nachprüfen in 0086:** eine Kopie des Repos je Fehler, `fassung/`, `.git` und `notes/` nur als Verweis, eine Stelle ersetzen, die zuständige Prüfung laufen lassen. `tests/flow.mjs` braucht dafür 3 bis 35 s, `tests/bean.mjs backup --view iPad --theme light` 140 s. Aufwand der Agenten: Antworten 467.000 und 235.000 Token, A 375.000, B1 342.000, B2 370.000, B3 456.000, je 39 bis 68 min.
- **Kopie des Reiselogbuchs mit `v6/`:** `backup-regeln` ist rot, weil `tests/backup.mjs` den alten Titel ‚Speichern fehlgeschlagen‘ erwartet, mit dem neuen ist sie grün. In Etappe 4 mitziehen.
- **Reihenfolge der Hörer:** `tests/listener-order.mjs` nach jedem Umbau, der Hörer anmeldet oder Stücke verschiebt, in beiden Browsern, je rund 1,5 min.

## 4. Zu beachten

- **`v6/` darf erst auf `main`, wenn eine Version mit der Korrektur in `tests/version.mjs` veröffentlicht ist** und das Reiselogbuch sie lädt.
- **Dokumentprüfung bis dahin:** `node tools/veroeffentlichen.mjs probe`, dann in `../.probe-reiselogbuch/tests/doku-regeln.mjs` den Pfad `AppDesign/fassung/<Version>/tests/` durch `AppDesign/tests/` ersetzen, laufen lassen, danach `… probe --loeschen`. Zuletzt am 01.01.2027 am Ende von 0083 gelaufen, grün.
- **`version-regeln` ist auf dem Arbeitszweig rot,** weil `tests/` von 5.27.0 abweicht. Löst sich mit der nächsten Version, nie mit `… fassung` für 5.27.0.
- **Regeltexte sind seit 5.27.0 geändert** (26. und 31.12.2026, mit Ja, zuletzt Pflichtfelder in Designmodell 8 und R-5.3), das Designmodell trägt noch 5.27.0. Die nächste Version nennt es in CHANGELOG und Versionsgeschichte.
- **Neue Abweichung von Apple** im Designmodell 16: auch in `DEVIATIONS` in `notes/rebuild/distribute.mjs` und wortgleich im Steckbrief eintragen. **Geänderter Satz in einem Regeltext:** Nachweis in `notes/rebuild/sentences-proof.json`, dann `node tools/sentences.mjs --add` und `node tools/catalog-pages.mjs`.
- **Reparatur des Reiselogbuchs vor Etappe 4** nur mit dem Stand von AppDesign vor der Umbenennung (`e504689`).
- **Hochladen** immer mit `node tools/secrets.mjs --push origin <Zweig>`.
- **Nutzungsgrenze:** Erinnerungen auf die Rücksetzzeit plus 5 min und alle 2 h, solange ein Agent läuft. Unterbrochene Agenten mit `SendMessage` fortsetzen.
- **Kette:** 0087 hat Tiefe 1 von 8. Erinnerungen (`send_later`) gehen und gehören zur Sitzung, die neue stellt ihre eigenen.

## 5. Entschieden und neu in 0081 und 0082

- **Vom Nutzer am 31.12.2026 im Fenster:** keine Web Components (Nucleus/E-55) · Typprüfung nur für die Schnittstellen, Werkzeug in Schritt 3.3 (Nucleus/E-56) · Feld nur zum Lesen ohne Rahmen (B), im gesperrten Feld auch die Einheit blass (E) · VoiceOver nennt Pflichtfelder, mit Wortlaut.
- **`tools/layers.mjs` meldet CSS-Klassen anderer Beans:** 113 bekannte Stellen und 2 bekannte Verstöße gegen die Schichten (`onDialogOpen` in `sheet`), beide Listen dürfen nur kürzer werden.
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
- **Nächste freie Nummern:** Nucleus/E-57, APD-211, RLB-143, P-159.

## 7. Grenzen, die weiter gelten

- Auf `main` und mit `los` nichts ohne Ja des Nutzers in derselben Sitzung. Keine Pull Requests, keine Force-Pushes. Keine Prüfung lockern.
- Regeltexte nur nach Ja zum Wortlaut. Hilfsagenten für Etappe 2 sind freigegeben, höchstens zwei zugleich, weitere Sitzungen außer der Übergabe nur mit Ja.
- AppDesign ist öffentlich: nichts Persönliches, keine Reisedaten, kein Text aus Büchern oder von Apple. Das private Repo `Kompendien` nie von selbst holen. Alte Git-Geschichte nicht bereinigen.
- Erfahrungen aus 0060 bis 0074 stehen in `UEBERGABE.md` auf `vorarbeit-prio1`, Abschnitt 5: vor der nächsten Veröffentlichung lesen.

## 8. Starttext

```
AppDesign 0088 – Etappe 2, Abschluss von Schritt 2.4

Prüfe als Allererstes die Umgebung: Liegt WebKit in /opt/pw-browsers, und geht "npm view playwright@1.56.1 version"? Wenn nicht, sag es sofort und hör auf, ohne etwas zu lesen.

Du bist die neue Hauptsitzung und übernimmst von AppDesign 0087. Schritt 2.1 bis 2.3 und alle Teile von Schritt 2.4 sind gebaut und einzeln nachgeprüft, Etappe 2 ist freigegeben. Arbeite im Repo g811141a/AppDesign auf dem Zweig bau-0063-nacht. Hol ihn zuerst frisch (git fetch --deepen=300 origin bau-0063-nacht, dann vorspulen). Lies dort zuerst UEBERGABE.md (auf main steht eine ältere), dann die ganze Zusammenarbeitsmodell.md, dann notes/APD-149 0081 Auftrag Hilfsagenten.md, in den Dateien notes/APD-149 0084 Stand … zu Schritt 2.4 die Abschnitte ‚Offen, mit Empfehlung‘, ‚Vorschläge für die Zentralkern-Architektur‘ und ‚Nachprüfung‘, und vom Umsetzungsplan (notes/rebuild/Umsetzungsplan.md) Kapitel 3 und Kapitel 4, Etappe 2. Beginne sofort mit UEBERGABE.md, Abschnitt 2. Höchstens zwei Hilfsagenten zugleich, keine weiteren Chats. Stell dir Erinnerungen für die Nutzungsgrenze. Nichts veröffentlichen, nichts auf main ohne Ja des Nutzers. Antworte deutsch, per du, kurz und verständlich.
```
