# Übergabe an die nächste Sitzung

**Stand 02.01.2027, vormittags** · geschrieben in ‚AppDesign 0089‘ während Schritt 2.5, erste Hälfte (Zusammenarbeitsmodell 0 Nr. 13). Gilt auf dem Zweig `bau-0063-nacht`, auf `main` steht eine ältere. Nächste Chatnummer: **0090**. Sitzungsgröße 0089: rund 450.000 von 500.000.

## 1. Lagebild

- **Veröffentlicht (`main`):** AppDesign 5.27.0, Reiselogbuch 3.83.0 (lädt AppDesign 5.26.0), ReiseLogBuch-Import 1.6.0. Keine Version vorbereitet.
- **Kein Usertest offen.** P-147, P-148, P-154, P-155 und P-158 sind geprüft und stehen im Backlog des Reiselogbuchs nur im falschen Abschnitt, `lagebild.mjs` meldet sie deshalb.
- **Reiselogbuch ruht** bis Etappe 4. Ausnahme: Fehler, die Daten verlieren oder verfälschen.
- **Etappe 2 ist freigegeben** (Nutzer 31.12.2026, im Fenster), mit höchstens zwei Hilfsagenten zugleich. Kein Hilfsagent läuft.
- **Fertig:** Schritt 2.1 bis 2.4, nachgeprüft, Reiselogbuch in der Kopie mit `v6/` in beiden Browsern (`notes/APD-149 0089 Stand Abschluss 2.4.md`). Von 2.5 Teil 1, nachgeprüft.
- **Schritt 2.5 in zwei Hälften,** der Usertest 2.6 dazwischen, mit Messung des Starts am Gerät (Nutzer 02.01.2027, Sitzung 0089, im Fenster).
- **Zentralkern-Architektur 1.3.0, Umsetzungsplan 1.3.0,** beide mit PDF, Zusammenarbeitsmodell 3.36.0. Designmodell 8 hat die freigegebene Regel zum leeren Lesefeld, gebaut wird sie in Teil 4.

## 2. Nächster Schritt (sofort beginnen)

1. **Umgebung prüfen** und einrichten wie in `CLAUDE.md`: WebKit, `npm view playwright@1.56.1 version`, ReiseLogBuch klonen (öffentlich, ohne Anhängen), Playwright und Verweise, dann `node tools/layers.mjs --check` und `node tests/bean.mjs decimal --view iPad --theme light` in beiden Browsern.
2. **Teil 2 nachprüfen** (`menu` und `presentation`, `notes/APD-149 0089 Stand 2.5 Teil 2.md`): Code lesen, eigene eingebaute Fehler, Muster und Bilder ansehen. Nachholen, was der Hilfsagent nicht geprüft hat: WebKit bei `emojibar`, `splitview`, `storage`, `sheet`, `appearance`, `application`, und dunkel bei den übrigen Beans, die `menu` oder `presentation` benutzen.
   - **`application` ist in Chromium rot,** laut Hilfsagent nicht durch Teil 2: 92 Abweichungen, dieselben schon bei `ecac39e`. Es fehlen dort die gewollten Unterschiede zum umbrechenden Titel von `alert` (Schritt 2.4, Frage 8), einzeln unter `changes` eintragen wie in `v6/beans/alert/test.mjs`. Selbst bestätigen, dann auch die anderen Beans, die ein Hinweisfenster zeigen, darauf ansehen.
3. **Reiselogbuch in einer Kopie** (Abschnitt 3a) mit dem Stand nach Teil 2, beide Browser. `hig` Text 14 in WebKit muss jetzt grün sein. Bekannt rot: `bean-katalog` iPad und iPhone (auch mit `main`), `backup-regeln` und `bausteine-pruefseite` Werte (alter Titel).
4. **Aufträge für Teil 3 bis 5 ergänzen** (`notes/APD-149 0089 Auftrag 2.5 Erste Hälfte.md`, Tabelle am Ende) und starten, höchstens zwei zugleich. Die offenen Punkte und alten Fehler aus den Stand-Dateien zu Teil 1 und 2 gehören hinein: `longpress` (zweite Eingabetaste nach Esc) in Teil 3, `sidebarlist` (falscher Eintrag nach dem Tippen in der Suche, Rechtsklick, Fokus nach dem Löschen) in Teil 5.
5. **Zentralkern-Architektur:** die Wortlaute aus den Stand-Dateien zu Teil 1 (6.9, 16.7) und Teil 2 eintragen, als 1.3.1 mit PDF, gesammelt am Ende der Hälfte.
6. **Dem Nutzer vorlegen,** eine Datei, dann ein Fenster, am Ende der Hälfte: die Punkte ‚Offen mit Empfehlung‘ aus allen Teilen, Muster, und ob `v6/` für den Usertest veröffentlicht wird (Abschnitt 4, erster Punkt).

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

## 3a. Neu aus 0088

- **Voller Lauf in rund 2 h:** je Bean und Browser eine Aufgabe, zwei zugleich mit `--jobs 1`, große zuerst. Hintergrundbefehle enden nach 2 h, also Fertiges merken und fortsetzen. Die Kontrolle ‚Ausnahme trifft nirgends mehr zu‘ läuft nur ohne Namen einer Bean.
- **Reiselogbuch in einer Kopie:** ReiseLogBuch und AppDesign nebeneinander kopieren, `node tools/assemble.mjs --out <Ordner>` und daraus `ui.js`, `design.css` und `serviceworker.js` nach `fassung/5.26.0/` **und** nach `v6/`, dazu in `tests/` ein Verweis mit dem alten Namen `messungen` auf `recordings`. Ohne die letzten beiden sind `bean-katalog`, `ablauf-abspielen` und `ablauf-tastatur-still` rot, auch mit 5.26.0. Aufruf `node tests/alle.mjs --nur <Namen> --alle --browser chromium --jobs 1`, ohne `--alle` bricht er nach drei roten ab. Nicht mitnehmen: `doku-regeln`, `version-regeln`, `backup-regeln`.
- **`schnittstelle-regeln` nach jedem Teil in dieser Kopie laufen lassen** (3 s): Sie fand ein selbst geschriebenes Datum in `usedays.js` (R-1.13), das keine Prüfung in AppDesign sah.
- **Ein Messpunkt braucht die Gegenprobe mit 5.26.0,** bevor etwas als Fehler gilt: Einer schlug auch dort an und kostete eine Suche.
- **Aufwand:** Teil 1 441.000 Token.

## 3b. Neu aus 0089

- **Reiselogbuch in der Kopie:** rund 2,5 Stunden mit zwei bis drei Läufen nebeneinander, je Prüfdatei und Browser eine Aufgabe aus einer Warteschlange, Fertiges mit Markierung, damit ein Neustart nichts verliert. In `hig.mjs` der Kopie `Date.now() + 9e5` auf die Vergangenheit stellen.
- **Gegenprobe mit dem veröffentlichten Stand:** `git archive` von `main` neben ReiseLogBuch auspacken, das zeigt in Sekunden, ob ein roter Lauf von `v6/` kommt.
- **Eigene eingebaute Fehler:** je Fehler eine Kopie aus `git archive` (nicht aus dem Arbeitsordner, dort baut vielleicht ein Agent), eine Stelle ersetzen, zuständige Prüfung. In 0089 waren es 27 Fehler, 20 rot, 4 Lücken geschlossen, 3 ohne Folgen.
- **Neuer Name in einem Griff** (`handle.mjs`): vorher nachsehen, ob es ihn schon gibt, sonst verdeckt er still den alten.
- **Aufwand Teil 1:** 360.000 Token, 61 min.

## 4. Zu beachten

- **`v6/` darf erst auf `main`, wenn eine Version mit der Korrektur in `tests/version.mjs` veröffentlicht ist** und das Reiselogbuch sie lädt.
- **Dokumentprüfung bis dahin:** `node tools/veroeffentlichen.mjs probe`, dann in `../.probe-reiselogbuch/tests/doku-regeln.mjs` den Pfad `AppDesign/fassung/<Version>/tests/` durch `AppDesign/tests/` ersetzen, laufen lassen, danach `… probe --loeschen`. Zuletzt am 01.01.2027 am Ende von 0083 gelaufen, grün.
- **`version-regeln` ist auf dem Arbeitszweig rot,** weil `tests/` von 5.27.0 abweicht. Löst sich mit der nächsten Version, nie mit `… fassung` für 5.27.0.
- **Regeltexte sind seit 5.27.0 geändert** (26. und 31.12.2026, mit Ja, zuletzt Pflichtfelder in Designmodell 8 und R-5.3), das Designmodell trägt noch 5.27.0. Die nächste Version nennt es in CHANGELOG und Versionsgeschichte.
- **Neue Abweichung von Apple** im Designmodell 16: auch in `DEVIATIONS` in `notes/rebuild/distribute.mjs` und wortgleich im Steckbrief eintragen. **Geänderter Satz in einem Regeltext:** Nachweis in `notes/rebuild/sentences-proof.json`, dann `node tools/sentences.mjs --add` und `node tools/catalog-pages.mjs`.
- **Reparatur des Reiselogbuchs vor Etappe 4** nur mit dem Stand von AppDesign vor der Umbenennung (`e504689`).
- **Hochladen** immer mit `node tools/secrets.mjs --push origin <Zweig>`.
- **Nutzungsgrenze:** Erinnerungen auf die Rücksetzzeit plus 5 min und alle 2 h, solange ein Agent läuft. Unterbrochene Agenten mit `SendMessage` fortsetzen.
- **Kette:** 0089 hat Tiefe 3 von 8. Erinnerungen (`send_later`) gehen und gehören zur Sitzung, die neue stellt ihre eigenen.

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
AppDesign 0090 – Etappe 2, Schritt 2.5 erste Hälfte

Prüfe als Allererstes die Umgebung: Liegt WebKit in /opt/pw-browsers, und geht "npm view playwright@1.56.1 version"? Wenn nicht, sag es sofort und hör auf, ohne etwas zu lesen.

Du bist die neue Hauptsitzung und übernimmst von AppDesign 0089. Schritt 2.1 bis 2.4 und Teil 1 von Schritt 2.5 sind gebaut und nachgeprüft, Teil 2 ist gebaut, Etappe 2 ist freigegeben. Arbeite im Repo g811141a/AppDesign auf dem Zweig bau-0063-nacht. Hol ihn zuerst frisch (git fetch --deepen=300 origin bau-0063-nacht, dann vorspulen). Lies dort zuerst UEBERGABE.md (auf main steht eine ältere), dann die ganze Zusammenarbeitsmodell.md, dann notes/APD-149 0081 Auftrag Hilfsagenten.md, notes/APD-149 0089 Auftrag 2.5 Erste Hälfte.md, notes/APD-149 0089 Stand 2.5 Teil 2.md, in Teil 1.md die Abschnitte ‚Offen mit Empfehlung‘ und ‚Alte Fehler‘, und vom Umsetzungsplan (notes/rebuild/Umsetzungsplan.md) Kapitel 3 und Kapitel 4, Etappe 2. Beginne sofort mit UEBERGABE.md, Abschnitt 2. Höchstens zwei Hilfsagenten zugleich, keine weiteren Chats. Stell dir Erinnerungen für die Nutzungsgrenze. Nichts veröffentlichen, nichts auf main ohne Ja des Nutzers. Antworte deutsch, per du, kurz und verständlich.
```
