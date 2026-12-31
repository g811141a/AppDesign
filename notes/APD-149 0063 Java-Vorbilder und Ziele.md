# Java-Vorbilder und Ziele des Frameworks (Sitzung AppDesign 0063)

**Stand 24.12.2026** · Grundlage der Diskussion, nichts gebaut, nichts entschieden außer dem Grundsatz in APD-147 (AppDesign getrennt prüfen und veröffentlichen).

## Ziele des Nutzers (24.12.2026, im Chat)

- AppDesign wird ein zukunftsfähiges Framework, mit dem künftige Apps schnell und kostengünstig entstehen; Softwareentwicklung durch Beans stark vereinfacht, Testaufwand drastisch reduziert.
- Aus der Web-Entwicklung soll alles in die spätere native App-Entwicklung mitgenommen werden können.
- Geplante Apps: einfache wie das Reiselogbuch, eine Reise-Packliste, ein Agent für Desktop und Dateiablage, eine Kommerzanwendung mit Datenbank.
- Fehlende Funktionen (Beans) lassen sich jederzeit leicht andocken.

## Gelesen

Vier PDFs des Nutzers, Inhaltsverzeichnisse ganz, dazu rund 100 von 3780 Seiten gezielt. Seitenzahlen wie gedruckt.

| Kürzel | Dokument | Stand |
|---|---|---|
| K | Enterprise Java, Kursnotizen (jhu784, Jim Stafford) | 14.02.2026 |
| B | Spring Boot Reference 3.2.2 | 19.01.2024 |
| S | Spring Framework Documentation 6.0 | 16.11.2022 |
| D | spring-boot (riptutorial, maschinell übersetzt, Beispielsammlung) | 17.01.2019 – für den Aufbau eines Frameworks kaum ergiebig |
| V | Book of Vaadin 14 (817 Seiten, davon rund 50 gelesen: Aufbau, Formulare, Web-App, eigene Komponenten, Tests) | 10.09.2019 |

## Grundsätze mit Fundstelle

| Grundsatz | Fundstelle |
|---|---|
| Wiederverwendetes nicht noch einmal prüfen: „We should not need to again test what we are using.“ | K 25 |
| Framework steuert, App liefert das Besondere; Vorgaben für alles, vorgesehene Stellen zum Anpassen, Framework-Code bleibt unverändert | K 26–28 |
| Frameworks aus erfolgreichen Lösungen ableiten, nicht groß vorausplanen (Beispiel: frühe EJB gescheitert) | K 35–36 |
| Vorgaben mitbringen, aber sofort zurücktreten, wenn die App es anders will | B 7, 32–33, K 37 |
| Baustein andocken: meldet sich selbst an, bringt Abhängigkeiten und Vorgaben mit, eigene Einstellungen in eigenem Namensraum; die Einrichtung wird für sich geprüft | B 239–248, K 190–196 |
| Keine Ringe | S 3, 27 |
| Technik hinter einer gleichbleibenden Schnittstelle austauschbar | S 2, 725 |
| Bausteine über Ereignisse entkoppeln | S 203 |
| Fachlogik ohne Framework prüfbar, dadurch sehr schnell | S 477 |
| Nur den nötigen Ausschnitt laden und prüfen | B 158–159 |
| Eingaben an einer festen Grenze prüfen, dahinter gelten Daten als gültig; Kern ohne Abhängigkeit von der Technik (hexagonal) | K 1113–1114 |
| Nach Fachthemen gliedern | B 31 |
| Oberfläche aus gekapselten Web Components (Standard des Browsers), „decoupled and sandboxed“; auch ohne Server und mit jedem Framework nutzbar | V 5, 19 |
| Fenster aus der Fachklasse: Felder werden über ihren Namen verbunden, umgewandelt und nach den Regeln der Fachklasse geprüft (Binder) | V 95, 113–117 |
| Neue Komponente aus vorhandenen zusammensetzen, das Innere nicht nach außen geben (Composite) | V 321 |
| Prüfungen kennen den inneren Aufbau nicht: je Ansicht bzw. Komponente ein Griff mit fachlichen Schritten (Page Object), feste Kennungen statt Texte und HTML-Struktur | V 630–631, 654 |
| Eine Prüfsammlung, die immer ein wenig rot ist, ist so gut wie keine; am besten läuft sie bei jeder Änderung | V 653 |

**Grenze von Vaadin:** Die Oberfläche steuert der Server. Ohne Netz zeigt die Web-App von sich aus nur eine Hinweisseite (V 294). Für Apps, die offline arbeiten, scheidet es damit aus, für eine Kommerzanwendung mit Server ist es eine Möglichkeit neben Spring Boot mit AppDesign-Oberfläche.

**Zu prüfen:** Web Components mit eigenem, abgeschirmtem CSS (Shadow DOM) für die AD-Beans – zuerst an einer einfachen Bean, wegen Bedienungshilfen, großer Schrift und Eingabefeldern in Safari.

## Heute

`v5/ui.js`: etwa 440 direkte Zugriffe auf die Seite, 9 auf `localStorage`; Regeln und Datenmodell des Reiselogbuchs stehen in `index.html` neben der Oberfläche.
