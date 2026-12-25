# Funde aus den fünf Kompendien (Sitzung AppDesign 0063)

**Stand 25.12.2026** · Vorschläge zur Diskussion, nichts davon ist freigegeben oder eingebaut. Verglichen mit Zentralkern-Architektur 0.17.1, Umsetzungsplan 0.4.12, Designrichtlinie und `v5/design.css`.

## Gelesen

Alle fünf PDFs des Nutzers von vorn bis hinten, zusammen 4.597 Seiten. Gelesen ist der ganze Fließtext. Von längeren Code-Beispielen ist nur die erste Zeile gelesen, Text in Bildern gar nicht, reine Einstellungs- und Versionslisten in Spring Boot sind nur überflogen.

Seitenzahlen wie gedruckt: K = Kursnotizen (jhu784) · B = Spring Boot Reference · S = Spring Framework · V = Book of Vaadin 14. Die deutsche Spring-Boot-Sammlung brachte nichts Neues.

## Vorschläge für das Konzept

| Nr. | Vorschlag | Heute im Konzept | Fundstelle |
|---|---|---|---|
| **F-1** | **Lebensdauer einer Bean:** manche gibt es einmal je App (`presentation`, `storage`), manche je Verwendung neu (`decimal`, `field`). Wird ein Fenster geschlossen, werden seine Beans beendet, in umgekehrter Reihenfolge | Fehler: Der Container (6.5) legt jede Bean genau einmal an. Probe mit dem Code aus 6.5: Zwei Zahlenfelder sind dasselbe Teil, eine 7 im ersten steht auch im zweiten. `disconnect` ruft niemand auf | S 41, 53–66, 73 |
| **F-2** | **Ein Vertrag für alle Eingabefelder:** Wert, leer, Pflicht, gesperrt, nur lesen, Fehler, Fokus und das Ereignis `change`, das nur bei einer Eingabe des Benutzers kommt. Eine gemeinsame Prüfung wie bei den Anschlüssen | fehlt; `validation`, `autosave` und `guidedform` müssten jede Feldart einzeln kennen | V 95–111, 137–149, 332–350, 424 |
| **F-3** | **Fester Weg jedes Befehls:** darf er, geht es gerade, nachfragen, ausführen, prüfen, speichern, melden. ‚Fertig‘ sagt die App erst, wenn gespeichert ist. Kein Aspekt (AOP), nur eine feste Kette im Ablauf | 6.3 zeigt die Kette einer Änderung ohne diese Schritte. Offen ist, was zu sehen ist, wenn das Speichern scheitert | K 628–671, 854–858 · S 706–707, 723–724 |
| **F-4** | **Notansicht:** Scheitert der Start, erscheint eine kleine Seite ohne Beans mit ‚Neu laden‘, ‚Backup sichern‘, ‚Protokoll teilen‘ | 6.6 sagt nur ‚App startet nicht‘; der Rückweg (16.3) braucht erst eine neue Version | B 54–55, 59–63 · S 865 |
| **F-5** | **Selbstauskunft:** versteckte Seite hinter ‚Über diese App‘ mit Einstellungen und ihrer Herkunft, Datenformat, Startdauer, letzten Schritten vor einem Fehler, nie Inhalte | 16.2 nennt Version, Fassung, Beans, Speicher, Backup, offline | B 473–511, 533 · K 210–213, 227–231 |
| **F-6** | **Steckbrief vervollständigen:** veraltet (seit, warum, Ersatz), Beans, die sie nur nutzt, wenn sie da sind, erlaubte Werte, darf leer sein | 12.5 und 14.7 verlassen sich auf ‚veraltet‘ und ‚ersetzt durch‘, in 7.3 gibt es kein Feld dafür | B 861–864 · S 95, 431 |
| **F-7** | **Fehlerarten der Anschlüsse:** feste Liste wie voll, nicht erlaubt, abgebrochen, nicht erreichbar. Jede Art hat ihren Text | Vertrag in 10 beschreibt nur den Erfolg | S 725, 743, 977–979 · K 404–412 |
| **F-8** | **Zeitgesteuertes an einer Stelle:** Erinnerung ans Backup, Fristen, automatisch speichern, Tageswechsel. Nach einer Pause wird nachgeholt, nichts läuft doppelt | an vier Stellen einzeln erwähnt (6.4, 7.4, 11.3, 16.4) | S 1348–1363 |
| **F-9** | **Datei von außen erst ganz prüfen,** auch Größe und Art, alle Abweichungen auf einmal nennen, dann ganz oder gar nicht übernehmen | 11.5 nennt die Grenze, nicht die Reihenfolge | K 1064–1093 · S 848, 1114 |
| **F-10** | **Netz:** Höchstwartezeit bei jedem Aufruf, ‚gesendet‘ ist nicht ‚bestätigt‘. Fehlt bei einem Befehl das nötige Recht in der Beschreibung, ist das ein Fehler | erst für Kommerzanwendung und Agent nötig | B 443 · S 1233–1234, 1272, 1295–1296 · K 514–519 |
| **F-11** | **Prüfregeln:** Gespeichertes nach neuem Öffnen lesen, alle Abweichungen einer Prüfung auf einmal, unerwarteter Netzaufruf ist rot, Prüf-Griff auch für Seitenmuster | 15.3 und 15.5 nennen das nicht | S 588, 602, 619, 649–654, 660 · K 298–299 |

## Vorschläge für den Style Guide

| Nr. | Vorschlag | Heute | Fundstelle |
|---|---|---|---|
| **S-1** | **Benannte Stufen** für Abstände und Rundungen statt einzelner Zahlen | Schrift hat Stufen. Bei Abständen stehen 27 verschiedene px-Werte an 282 Stellen, bei Rundungen neun an 49 Stellen | V 798–807 |
| **S-2** | **Vollständige Liste der Stilwerte,** jede Fläche mit ihrer Textfarbe als Paar, der Kontrast wird je Paar geprüft | 8.3 zeigt nur einen Auszug; ein Paar gibt es nur beim Akzent (`--accent-fill`, `--accent-ink`) | V 798–807 |
| **S-3** | **Zustände:** Erledigt, Achtung, Hinweis als Farbe mit Symbol und als kleine Marke | 8.13 kennt keinen davon. Orange (`--warn`) gibt es in der Designrichtlinie, im Konzept fehlt es | V 798–807 |
| **S-4** | **Zahlen gleich breit** in Spalten und Statistik | nur an drei Stellen in `design.css` | V 806 |

## Bewusst nicht vorgeschlagen

- **Dichte als dritter Stilteil** (V 244): widerspricht 44 × 44 px. Die dichte Tabelle am Desktop ist schon vorgesehen (8.6).
- **Mehrfachauswahl** (V 60–64): erst, wenn eine App sie braucht (Grundsatz 9).
- **Eigenes Austauschformat für Backups** (K 906–909): lohnt sich nur mit Server, dort gibt es die beschriebene Schnittstelle (18.3).
- **Schon im Konzept:** Fehler in Klartext beim Start, Ringe finden, Herkunft einer Einstellung, Umstieg Schritt für Schritt, Rückweg, Prüf-Griff, wiederholbare Schritte, nichts doppelt senden, Offline-Vorgaben.
