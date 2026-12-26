# Übergabe an die nächste Sitzung

**Stand 26.12.2026** · geschrieben in ‚AppDesign 0078‘ vor der Arbeitsgrenze, mitten in Etappe 1 (Zusammenarbeitsmodell 0 Nr. 13). Gilt auf dem Zweig `bau-0063-nacht`, auf `main` steht eine ältere. Nächste Chatnummer: **0079**, danach 0080. Sitzungsgröße 0078: rund 431.852 Token, nie zusammengefasst.

## 1. Lagebild

- **Veröffentlicht (`main`):** AppDesign 5.27.0, Reiselogbuch 3.83.0 (lädt AppDesign 5.26.0), ReiseLogBuch-Import 1.6.0. Keine Version vorbereitet.
- **Kein Usertest offen.** Das Lagebild meldet P-147, P-148, P-154, P-155 und P-158. Die ersten vier sind geprüft und stehen nur im falschen Abschnitt, P-158 ist ‚alles ok‘. Eingetragen wird das mit der nächsten Version des Reiselogbuchs.
- **Reiselogbuch ruht** bis Etappe 4. Ausnahme: Fehler, die Daten verlieren oder verfälschen.
- **Etappe 1 läuft, Ja des Nutzers vom 25.12.2026.** Er schläft und will, dass bis zum Morgen selbständig weitergearbeitet wird: `arbeit/APD-149 0078 Nacht 25.12.2026.md`.
- **Sicherung des Projekts** vom 25.12.2026 ist übergeben, Wiederherstellung geprüft. In die Tabelle in Kapitel 1 des Plans eintragen.
- **Zusammenarbeitsmodell 3.35.0:** Der Hook `PreCompact` ist die zweite Sicherung gegen das Zusammenfassen.
- 0078 ist beendet. 0079 ist die eine Hauptsitzung.

## 2. Nächster Schritt (sofort beginnen)

1. **Kurz prüfen,** ob `~/.claude/settings.json` jetzt auch `PreCompact` enthält (Setup-Skript seit 25.12.2026 geändert, in einer frischen Sitzung noch unbewiesen).
2. **Einrichten:** ReiseLogBuch klonen, Playwright und Verweise für Chromium nach `CLAUDE.md`.
3. **Etappe 1 fortsetzen** mit Hilfsagenten, jeder mit `arbeit/APD-149 0078 Auftrag Hilfsagenten.md`. Übersicht, kleine Punkte und gesammelte Fragen: `arbeit/APD-149 0078 Stand Hilfsagenten.md`. Offen, in dieser Reihenfolge:

| Auftrag | Hinweise |
|---|---|
| **1.3b** Prüfung je Bean im Katalog, alt gegen neu, Bildvergleich, Meldung unbekannter und doppelter Namen | mit Browser, zuerst das Gerüst an einer Bean, dann der Rest. Ein eingebauter Unterschied muss in allen dreien rot werden |
| **1.3c** axe-core je Bean, Stryker für Code ohne Browser | Konzept 15.11. Unsere Regeln gehen vor, Ausnahmen mit Grund |
| **1.2 und 1.5, Grundlage** | Empfehlung: jetzt nur `sources.json` und die Abweichungen der Grundlage. Die rund 1.000 Sätze ohne Bean bleiben in der Designrichtlinie, denn das Zusammenspiel fasst erst Schritt 4.5 neu. So im Plan nachlesen, bevor es beauftragt wird |
| **1.2b** Seiten ‚Regeln‘, ‚Dokumente‘ und ‚Quellen‘ im Bean-Katalog | aus den Steckbriefen erzeugt, 13 Vergleichsbilder auf die Katalogseiten (Konzept 13.1, 13.4) |
| **1.6** Namen | ganz zuletzt und allein. Der Austausch in den Regeltexten ist freigegeben, nur die Namen. Danach eine Liste jeder Stelle, alt und neu. Pfade in `.claude/settings.json` und in den neuen Werkzeugen mitziehen |

4. **Danach vorbereiten, Etappe 2 nicht beginnen:** Wortlaut der Regeln aus Kapitel 7 des Plans für Etappe 1 (R-1.13, R-1.14, Designrichtlinie 14, Zusammenarbeit 0 Nr. 2 und 10, dazu Nr. 9 mit `secrets.mjs --push`), Vorarbeit zu Etappe 2.
5. **Am Morgen der Bericht** mit allen gesammelten Fragen, erst dann ein Auswahlfenster. In der Nacht keines, denn die Arbeit würde darauf warten.

## 3. In 0078 erledigt

- **1.1:** `v6/` ergibt zusammengesetzt Zeichen für Zeichen 5.26.0 (`werkzeug/assemble.mjs --check`).
- **1.2 und 1.5 für alle 39 Beans:** Steckbriefe gefüllt, jeder zugeordnete Satz nachgewiesen (`werkzeug/beans.mjs`, `werkzeug/brief.mjs <bean>`).
- **1.3a:** Prüfung der Schichten vorläufig mit eigenem Werkzeug (`werkzeug/layers.mjs`), Vorlage `arbeit/APD-149 0078 Oxlint oder eigene Prüfung.md`. Gitleaks in `los` und vor dem Hochladen: **`node werkzeug/secrets.mjs --push origin <Zweig>` statt `git push`**.
- **1.4:** `tests/safari-facts.json` mit allen 29 Erfahrungen, das Modell liest seine Zahlen dort. App-Prüfungen mit dem Modell: Chromium 14 von 14 grün, WebKit 12 grün, zwei wackeln (`kapsel-iphone`, `ablauf-abspielen`), `kapsel-iphone` auch mit unverändertem 5.26.0.
- **Selbsttest des Veröffentlichens:** Ursache der acht roten Fälle behoben, sie lag nur im Selbsttest.
- **Geheimnisse in der ganzen Geschichte:** keine gefunden. Gitleaks lief über die vollständigen Kopien aller drei Repos mit allen Zweigen (AppDesign 2144, ReiseLogBuch 750, ReiseLogBuch-Import 24 geprüfte Commits).
- Die Zweige `probe-0078-precompact`, `probe-0-6-ohne-sperre` und `probe-0-6-mit-sperre` sind erledigt und nicht zu übernehmen.

## 4. Zu beachten

- **`v6/` darf erst auf `main`, wenn eine Version mit der Korrektur in `tests/version.mjs` veröffentlicht ist** und das Reiselogbuch sie lädt. Seine Prüfungen benutzen die Dateien der festen Fassung und suchen sonst `v6/ui.js`.
- **Dokumentprüfung bis dahin:** `node werkzeug/veroeffentlichen.mjs probe`, dann in `../.probe-reiselogbuch/tests/doku-regeln.mjs` den Pfad `AppDesign/fassung/<Version>/tests/` durch `AppDesign/tests/` ersetzen, laufen lassen, danach `… probe --loeschen`.
- **`version-regeln` ist auf dem Arbeitszweig rot,** weil `tests/` von 5.27.0 abweicht. Löst sich mit der nächsten Version, nie mit `… fassung` für 5.27.0.
- **Verbrauch der Hilfsagenten:** Die ersten Aufträge kamen auf 300.000 bis 430.000 Token, die Gruppen der Steckbriefe auf 200.000 bis 265.000. Aufträge klein schneiden, höchstens drei bis vier zugleich.
- **Nutzungsgrenze:** Am 25.12.2026 um etwa 23:10 UTC erreicht, Rücksetzung 23:40 UTC, die nächste vermutlich gegen 04:40 UTC. Erinnerungen stellt 0079 für sich neu, die von 0078 sind gelöscht. Unterbrochene Agenten mit `SendMessage` fortsetzen.
- **Notizordner:** Jeder Agent nimmt einen eigenen Unterordner. Höchstens drei Browser zugleich.
- **Kette:** 0079 hat Tiefe 4 von 8.

## 5. Danach

1. **Regeln nicht neu aufrollen:** Das Zusammenarbeitsmodell gilt 1:1, Änderungen nur, wenn der Betrieb es zeigt (Nutzer 25.12.2026).
2. **Laufender Auftrag:** weiter Wege suchen, wie kein Kontext verloren geht, erproben, melden, dann Wortlaut vorlegen (Nutzer 25.12.2026, Sitzung AppDesign 0077).
3. **Etappe 2** erst nach den Antworten zu Etappe 1, der Frage zur Sicherung und einem eigenen Ja. Vorher Kapitel 5 des Plans berichtigen: Die Ringe sind größer als beschrieben (`… Stand 1.1.md`, `… Stand 1.2a.md`).
4. Schritt 3.5 beginnt mit dem Repo `PackListe`, nur mit Ja. Davor bekommt der Nutzer ein Muster der Packliste.
5. Vom Nutzer kommen später: Style Guide mit Farbkombinationen, Zweck und Einsatzort der Kommerzanwendung, eine echte Ausschreibung zum Testen des Imports.
6. **Nicht erneut vorschlagen:** jscpd, Stylelint, Biome als Formatierer, Zod und Ähnliche in der App, Regel für neue Browser-Versionen (Grok, Vorschlag C).

## 6. So wird an den Dokumenten gearbeitet

- **Quelle ist die `.md` im Repo.** Neue Version: Kopfzeile, Änderungsverlauf, APD-149 im Backlog, `arbeit/APD-149 0063 Konzept Entscheidungen.md`.
- **PDF:** Ordner außerhalb der Repos mit `npm install marked@18 mermaid@13 pdf-lib@1.17.1 playwright@1.56.1`, dann `node werkzeug/architektur.mjs --module <Ordner>`. Die Dateien mit Version im Namen liegen danach in `<Ordner>/ausgabe/`, nur diese bekommt der Nutzer. Vorher jede geänderte Seite ansehen.
- **Prüfen:** `node werkzeug/architektur.mjs --check`, `node werkzeug/bestand.mjs --check` und die Dokumentprüfung aus Abschnitt 4.
- **Nummern der Entscheidungen immer mit Präfix** (`Nucleus/E-4`), sonst wird `doku-regeln` rot.
- **Code des Konzepts:** nach Änderungen in `arbeit/umbau/code/` erst `node werkzeug/concept-code.mjs --write`, dann PDF.
- **Nächste freie Nummern:** Nucleus/E-54, APD-205, RLB-143, P-159.

## 7. Grenzen, die weiter gelten

- Auf `main` und mit `los` nichts ohne Ja des Nutzers in derselben Sitzung. Keine Pull Requests, keine Force-Pushes. Keine Prüfung lockern.
- Regeltexte nur nach Ja zum Wortlaut. Hilfsagenten für Etappe 1 sind freigegeben, weitere Sitzungen außer der Übergabe nur mit Ja.
- AppDesign ist öffentlich: nichts Persönliches, keine Reisedaten, kein Text aus Büchern oder von Apple. Das private Repo `Kompendien` nie von selbst holen. Alte Git-Geschichte nicht bereinigen.
- Erfahrungen aus 0060 bis 0074 stehen in `UEBERGABE.md` auf `vorarbeit-prio1`, Abschnitt 5: vor der nächsten Veröffentlichung lesen.

## 8. Starttext

```
AppDesign 0079 – Etappe 1 fertigstellen

Du bist die neue Hauptsitzung und übernimmst von AppDesign 0078, mitten in Etappe 1. Arbeite im Repo g811141a/AppDesign auf dem Zweig bau-0063-nacht. Hol ihn zuerst frisch (git fetch origin bau-0063-nacht, dann vorspulen), der lokale Stand kann veraltet sein. Lies dort zuerst UEBERGABE.md (auf main steht eine ältere), dann die ganze README - Zusammenarbeit allgemein.md, dann in arbeit/ die Dateien ‚APD-149 0078 Nacht 25.12.2026.md‘, ‚APD-149 0078 Auftrag Hilfsagenten.md‘ und ‚APD-149 0078 Stand Hilfsagenten.md‘, vom arbeit/umbau/Umsetzungsplan.md Kapitel 4, Etappe 1. Beginne sofort mit UEBERGABE.md, Abschnitt 2. Etappe 1 mit Hilfsagenten ist freigegeben. Der Nutzer schläft: Arbeite bis zum Morgen selbständig, öffne in der Nacht kein Auswahlfenster und sammle Fragen für den Bericht am Morgen. Stell dir Erinnerungen für die Nutzungsgrenze. Etappe 2 nicht beginnen, nichts veröffentlichen, nichts auf main ohne Ja des Nutzers. Antworte deutsch, per du, kurz und verständlich.
```
