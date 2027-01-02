# Bestandsliste für den Umbau auf AppDesign 6

Erzeugt von `node tools/bestand.mjs`, nicht von Hand ändern. Platz und Stand stehen in `bestand.json`.

**1909 Einträge, 1324 nummerierte Prüffälle, 1158 Absätze, 4489 Sätze und 1085 Arbeitsdokumente: 1528 offen, 186 umgezogen, 178 bleibt, 17 erledigt, 0 gestrichen**

## Querprüfung

Jede Gruppe mit den Kapiteln der Zentralkern-Architektur und den Schritten des Umsetzungsplans, in denen sie vorkommt. Fehlt ein Kapitel oder ein Schritt, wird das Werkzeug rot.

| Gruppe | Einträge | offen | umgezogen | bleibt | erledigt | gestrichen | Zentralkern-Architektur | Umsetzungsplan |
|---|---|---|---|---|---|---|---|---|
| Regeln | 98 | 91 | 7 | – | – | – | 0, 5, 6, 7, 8.3, 9, 10, 14, 14.1 | 1.1, 2.3, 2.4, 2.5, 3.1, 3.2, 3.3, 4.1, 4.5 |
| Bauteile | 24 | 24 | – | – | – | – | 6, 7, 10, 14.1 | 1.1, 2.3, 2.4, 2.5 |
| Abschnitte | 17 | 17 | – | – | – | – | 0, 6, 7, 8.3, 9, 13, 14, 14.1, 15.9 | 1.1, 1.2, 1.4, 2.4, 2.5, 3.1, 3.2, 3.3, 4.5 |
| Safari-Erfahrungen | 29 | – | 29 | – | – | – | 15.9 | 1.4 |
| Abweichungen von Apple | 17 | 17 | – | – | – | – | 0 | 4.5 |
| Abweichungen des Reiselogbuchs | 4 | 4 | – | – | – | – | 5 | 4.1 |
| Zusammenarbeit | 42 | – | – | 42 | – | – | 21 | 4.5 |
| Funktionen des Reiselogbuchs | 79 | 79 | – | – | – | – | 5 | 4.1 |
| Übrige Anleitungen | 48 | 23 | – | 25 | – | – | 0, 5, 13.4, 15, 21, 21.3 | 1.3, 1.5, 4.1, 4.2, 4.5 |
| Regeln und Erkenntnisse der Konvertierung | 27 | – | – | 27 | – | – | 21.3 | 4.2 |
| Beans | 35 | 21 | 14 | – | – | – | 7, 10 | 2.3, 2.5 |
| Teile ohne Bean | 16 | 12 | 4 | – | – | – | 7, 10, 14, 14.1 | 1.1, 2.3, 2.5, 3.3 |
| Öffentliche Namen | 92 | 58 | 34 | – | – | – | 6, 7, 10, 14, 14.1 | 1.1, 2.3, 2.4, 2.5, 3.3 |
| Farben und Maße | 89 | 89 | – | – | – | – | 7, 8.3, 14, 14.1 | 1.1, 2.5, 3.1, 3.3 |
| Icons | 42 | 42 | – | – | – | – | 14.1 | 1.1 |
| CSS-Klassen | 233 | 148 | 85 | – | – | – | 5, 6, 7, 14.1 | 1.1, 2.4, 2.5, 4.1 |
| Sichtbare Texte | 395 | 395 | – | – | – | – | 9 | 3.2 |
| Datenfelder des Reiselogbuchs | 45 | 45 | – | – | – | – | 11 | 4.2 |
| Prüfungen von AppDesign | 25 | 25 | – | – | – | – | 7, 10, 14, 15, 15.9 | 1.3, 1.4, 2.3, 2.5, 3.3 |
| Prüfungen des Reiselogbuchs | 72 | 71 | 1 | – | – | – | 5, 6, 7, 10, 14, 14.1, 15, 15.9 | 1.1, 1.3, 1.4, 2.3, 2.4, 2.5, 3.3, 4.1 |
| Messungen vom Gerät | 12 | – | 12 | – | – | – | 15.9 | 1.4 |
| Quellen | 184 | 184 | – | – | – | – | 13.4 | 1.5 |
| Vergleichsbilder | 13 | 13 | – | – | – | – | 13.4 | 1.5 |
| Offene Themen | 17 | 17 | – | – | – | – | 5, 7, 9, 10, 14, 15, 21.3 | 1.3, 2.3, 2.5, 3.2, 3.3, 4.1, 10 |
| Dateien | 232 | 148 | – | 84 | – | – | 0, 5, 13, 13.4, 14, 15, 15.9, 21, 21.3 | 1.2, 1.3, 1.4, 1.5, 3.3, 4.1, 4.2, 4.5, 10 |
| Nur auf anderen Zweigen | 22 | 5 | – | – | 17 | – | 21.3 | 4.5, 10 |

**Plätze**

| Platz | Bedeutung | Zentralkern-Architektur | Umsetzungsplan |
|---|---|---|---|
| `base` | Grundlage und Basis-CSS | 14.1 | 1.1 |
| `flow` | Ablauf und Seitenmuster | 6 | 2.4 |
| `bean` | Bean mit Steckbrief, Zusicherung und Prüfung | 7 | 2.5 |
| `port` | Anschluss | 10 | 2.3 |
| `styles` | Stile | 8.3 | 3.1 |
| `texts` | Textdateien und ihre Prüfung | 9 | 3.2 |
| `safari` | gemeinsames Safari-Modell mit Messwerten | 15.9 | 1.4 |
| `test` | gemeinsame Prüf-Hilfen und Vorlage als Prüf-App | 15 | 1.3 |
| `werkzeug` | Werkzeuge | 14 | 3.3 |
| `katalog` | Bean-Katalog | 13 | 1.2 |
| `quellen` | Steckbrief der Bean und Quellenverzeichnis im Katalog | 13.4 | 1.5 |
| `app` | Reiselogbuch: Beschreibung, Fachregeln, eigene Prüfungen | 5 | 4.1 |
| `daten` | Daten der App, Namen bleiben für immer gleich | 11 | 4.2 |
| `import` | ReiseLogBuch-Import | 21.3 | 4.2 |
| `konzept` | Zentralkern-Architektur oder Designmodell 6 | 0 | 4.5 |
| `zusammenarbeit` | Zusammenarbeit und CLAUDE.md, gelten weiter | 21 | 4.5 |
| `archiv` | bleibt unverändert im Repo zum Nachlesen | 21.3 | 4.5 |
| `backlog` | offenes Thema | 21.3 | 10 |

## Regeln

| | Titel | Neuer Platz | Stand | Wortlaut |
|---|---|---|---|---|
| R-1.1 | Gleiche Funktion = gleicher Baustein, gleiche Bedienung auf iPad und i | flow | offen |  |
| R-1.2 | Darstellung folgt dem Gerät | bean:appearance | offen |  |
| R-1.3 | Nie ungewollt vergrößern | base | offen |  |
| R-1.4 | Nur der Vordergrund reagiert  | bean:presentation | offen |  |
| R-1.5 | Offline nutzbar und erkennbar | port:update · bean:pathmonitor · bean:serviceworker | offen |  |
| R-1.6 | Messmodus | bean:measure | offen |  |
| R-1.7 | Sichere Ränder | base | offen |  |
| R-1.8 | VoiceOver | bean:liveregion · base | offen |  |
| R-1.9 | Bedienungshilfen des Geräts | base · styles | offen |  |
| R-1.10 | Textgröße folgt dem Gerät | base | offen |  |
| R-1.11 | Verborgen heißt unsichtbar | base | offen |  |
| R-1.12 | Gleitbewegungen wie die Seitenleiste in Notizen | base | offen |  |
| R-1.13 | AD-Beans  | werkzeug | offen | ändert sich: neue Ordner, Steckbrief als Quelle, Namen bleiben |
| R-1.14 | Schnittstelle von ui.js  | werkzeug | offen | ändert sich: erlaubte Namen aus den Steckbriefen |
| R-1.15 | Text nur in Eingabefeldern auswählbar | base | offen |  |
| R-2.1 | Leisten stehen fest  | bean:scrollview | offen |  |
| R-2.2 | Titel in der Leiste | bean:navigationbar · bean:sidebarlist | offen |  |
| R-2.3 | Suche | bean:searchfield | offen |  |
| R-2.4 | iPhone quer | bean:navigationbar | offen |  |
| R-2.5 | Gekürzter Titel | bean:expansiontooltip | offen |  |
| R-2.6 | Großanzeige für Leisten-Schaltflächen | bean:largecontentviewer | offen |  |
| R-2.7 | Titel antippen = nach oben | bean:scrollview | offen |  |
| R-3.1 | Antippflächen 44 pt, in Kapseln und Schaltern mindestens 28 pt; reine  | base | offen |  |
| R-3.2 | Schweben und Kapseln | styles · bean:scrollview | offen | ändert sich: Schatten gehört zum Stil, Apple ist die Vorgabe |
| R-3.3 | Jede Farbe hat eine Bedeutung | bean:sourcehighlight · base | offen |  |
| R-3.4 | Kein Fokus-Rahmen beim Antippen und beim Öffnen eines Fensters | base | offen |  |
| R-3.5 | Langes Drücken | bean:longpress | offen |  |
| R-3.6 | Rückmeldung beim Berühren | bean:highlight | offen |  |
| R-3.7 | Keine Hover-Farbe | base | offen |  |
| R-3.8 | Gesperrt und Abbrechen | bean:commands · base | offen |  |
| R-3.9 | Schwebendes aus Glas | bean:appearance · styles | offen | ändert sich: Glas gehört zum Stil |
| R-3.10 | Hinweise mittig | bean:notice | offen |  |
| R-4.1 | Menüs | bean:menu | offen |  |
| R-4.2 | Kontextmenü einer Kachel | bean:menu | offen |  |
| R-4.3 | Abfragen und Meldungen | bean:presentation · bean:alert | offen |  |
| R-4.4 | Fenster-Kopfzeile | bean:sheet | offen |  |
| R-4.5 | Passt immer auf den Bildschirm | bean:field · bean:keyboardlayoutguide | offen |  |
| R-4.6 | Fenster in der Mitte, nach unten ziehen  | bean:sheet | offen |  |
| R-4.7 | Hardware-Tastatur | bean:presentation | offen |  |
| R-4.8 | Fensterbreite | bean:sheet | offen |  |
| R-4.9 | Menümaße | bean:menu | offen |  |
| R-4.10 | Menütexte | bean:commands | offen |  |
| R-4.11 | Menüpunkt und Fenster heißen gleich | bean:commands | offen |  |
| R-4.12 | Erst fragen, dann zerstören | bean:commands | offen |  |
| R-4.13 | Menüs und Sprechblasen wachsen aus der Schaltfläche | bean:menu | offen |  |
| R-4.14 | Nicht verfügbare Menüpunkte | bean:commands | offen |  |
| R-5.1 | Felder | bean:decimal · bean:datepicker · bean:field | offen | ändert sich: Schreibweise der Zahlen nach der Sprache |
| R-5.2 | Texteingabe | bean:textview | umgezogen (v6/beans/textview/bean.js, Schritt 2.5) |  |
| R-5.3 | Fehlermeldungen | bean:validation · bean:field | offen |  |
| R-5.4 | Auswahl-Kapsel und Wischzeile | bean:segmentedcontrol | umgezogen (v6/beans/segmentedcontrol/bean.js, Schritt 2.5) |  |
| R-5.5 | Eingabetaste | bean:field | umgezogen (v6/beans/field/bean.js, Schritt 2.5) |  |
| R-5.6 | ⓧ in Textfeldern | bean:field | umgezogen (v6/beans/field/bean.js, Schritt 2.5) |  |
| R-5.7 | Schalter | base | offen |  |
| R-5.8 | Bezeichnungen | bean:field | umgezogen (v6/beans/field/bean.js, Schritt 2.5) |  |
| R-5.9 | Schalterzeilen und Options-Kapsel | base | offen |  |
| R-5.10 | Automatisch speichern | bean:autosave | offen |  |
| R-5.11 | Cursor am Ende | bean:field | umgezogen (v6/beans/field/bean.js, Schritt 2.5) |  |
| R-6.1 | Kachel mit Feldern | flow | offen |  |
| R-6.2 | Mustertabelle der Ausgabe | bean:quicklook | offen |  |
| R-6.3 | Kein Text ragt hinaus | base | offen |  |
| R-6.4 | Ausgabe und Vorschau | bean:quicklook | offen |  |
| R-6.5 | Bezeichnung in der Kachel mit Feldern | flow | offen |  |
| R-6.6 | Einträge immer als Kacheln | flow | offen | ändert sich: Tabelle nur am Desktop zusätzlich erlaubt |
| R-6.7 | Tabelle in Vorschau und Ausgabe | bean:quicklook | offen |  |
| R-7.1 | Zentrale Liste als Kacheln | bean:sidebarlist · bean:scrollanchor | offen |  |
| R-7.2 | Start im iPhone-Aufbau in der Startliste | bean:splitview · flow | offen | ändert sich: lädt die App sich selbst neu, bleibt die Stelle |
| R-7.3 | Liste steht still | bean:scrollview | offen |  |
| R-7.4 | Position beim Öffnen | bean:scrollview | offen |  |
| R-7.5 | Navigation und Gesten | bean:splitview | offen |  |
| R-7.6 | Abschnittsköpfe in der Liste | bean:sidebarlist | offen |  |
| R-7.7 | Leerer Zustand | flow | offen |  |
| R-7.8 | Wischaktionen der Kacheln | bean:swipeactions | offen |  |
| R-7.9 | Filter auf ‚Alle‘ | flow | offen |  |
| R-7.10 | Zuletzt gelöscht | bean:recentlydeleted | offen |  |
| R-8.1 | Drehen ändert nur die Anordnung | bean:scrollanchor · bean:scrollview · bean:presentation | offen |  |
| R-9.1 | Backup erstellen | bean:backup · port:storage | offen |  |
| R-9.2 | Backup laden | bean:backup | offen |  |
| R-9.3 | Abgleichen | port:sync | offen |  |
| R-9.4 | Ergebnis | bean:backup | offen |  |
| R-10.1 | Texte | texts | offen | ändert sich: Deutsch und Englisch |
| R-10.2 | Lesbarkeit | styles | offen |  |
| R-10.3 | Versionskopplung | werkzeug | offen | ändert sich: Paket je App statt gemeinsamer Datei |
| R-10.4 | README ‚Verwendete Versionen‘ ganz oben, je Version und Link | werkzeug | offen | ändert sich: eine Tabelle für das Paket |
| R-10.5 | Icon und Text eines Eintrags bleiben zusammen  | base | offen |  |
| R-10.6 | Ansprache | texts | offen | ändert sich: Schreibregeln für beide Sprachen |
| R-10.7 | Datum und Dateinamen | bean:dateformatter · texts | offen | ändert sich: Datum in der Schreibweise der Sprache, Dateinamen unverändert |
| R-10.8 | Dateiname im Hinweisfenster | bean:alert | offen |  |
| R-10.9 | Begriff ‚Schaltfläche‘ | werkzeug | offen |  |
| R-10.10 | Neue Version anbieten | bean:application · port:update | offen |  |
| G-3 | Icon-Zuordnung der Tabelle | base | offen |  |
| G-6 | ‚Neues …‘ öffnet einmal von selbst, wenn es noch keinen Eintrag gibt | flow | offen |  |
| G-9 | Smiley-Leiste | bean:emojibar | umgezogen (v6/beans/emojibar/bean.js, Schritt 2.5) |  |
| G-10 | Statistik als schlichte Liste | app | offen |  |
| G-11 | Speichern über das Teilen-Menü, ehrliche Meldung über Teilen- und Druc | bean:quicklook · port:share | offen |  |
| G-14 | Service Worker ‚network first‘; Versionsnummer, Erstellungszeitpunkt u | bean:serviceworker · werkzeug | offen |  |
| G-15 | Emoji-Varianten gleich behandeln | base | offen |  |
| G-18 | Info-Icon | flow | offen |  |
| G-19 | HIG ‚außerdem‘ | konzept | offen |  |

## Bauteile

| | Titel | Neuer Platz | Stand | Wortlaut |
|---|---|---|---|---|
| 15.1 | Schwebende Schaltfläche · 7 Absätze | base · bean:scrollview | offen |  |
| 15.2 | Suchfeld · 15 Absätze | bean:searchfield | offen |  |
| 15.3 | Kopfzeile · 9 Absätze | bean:navigationbar | offen |  |
| 15.4 | Seitenleiste · 14 Absätze | bean:splitview · bean:sidebarlist · bean:scrollanchor | offen |  |
| 15.5 | Kapsel · 4 Absätze | base | offen |  |
| 15.6 | Menü · 6 Absätze | bean:menu | offen |  |
| 15.7 | Sprechblase (Abfrage) · 6 Absätze | bean:presentation | offen |  |
| 15.8 | Fenster-Kopfzeile · 3 Absätze | bean:sheet | offen |  |
| 15.9 | Fenster · 3 Absätze | bean:sheet · bean:scrollview | offen |  |
| 15.10 | Kasten (Schritt) · 4 Absätze | flow | offen |  |
| 15.11 | Eingabefeld mit Fehlermeldung · 4 Absätze | bean:field | offen |  |
| 15.12 | Smiley-Leiste und Auswahl-Kapsel · 5 Absätze | bean:emojibar · bean:segmentedcontrol | offen |  |
| 15.13 | Tabelle · 3 Absätze | bean:quicklook | offen |  |
| 15.14 | Info-Icon mit Hinweis · 2 Absätze | flow | offen |  |
| 15.15 | Schalter (Einstellungen ein/aus) · 4 Absätze | base | offen |  |
| 15.16 | Options-Kapsel (Optionen beim Erfassen) · 3 Absätze | base | offen |  |
| 15.17 | iPhone-Ansicht (kompakte Breite) · 16 Absätze | bean:splitview · flow | offen |  |
| 15.18 | Abgleich zwischen iPad und iPhone · 36 Absätze | port:sync · bean:backup | offen |  |
| 15.19 | Backup erstellen und Backup laden · 12 Absätze | bean:backup | offen |  |
| 15.20 | Offline (Start und Hinweis) · 6 Absätze | bean:pathmonitor · bean:serviceworker | offen |  |
| 15.21 | Messmodus · 7 Absätze | bean:measure | offen |  |
| 15.22 | Rahmen und Rollbereich · 6 Absätze | bean:scrollview | offen |  |
| 15.23 | Leerer Zustand · 6 Absätze | flow | offen |  |
| 15.24 | Zuletzt gelöscht · 5 Absätze | bean:recentlydeleted | offen |  |

## Abschnitte

| | Titel | Neuer Platz | Stand | Wortlaut |
|---|---|---|---|---|
| Abschnitt 1 | Grundprinzipien · 17 Absätze | konzept | offen | ändert sich: Paket, Dateien, Stile, Anmeldung nur mit Server |
| Abschnitt 2 | Farben · 35 Absätze | styles | offen | ändert sich: Vorgabe-Stil statt einziges Aussehen |
| Abschnitt 3 | Schrift und Abstände · 26 Absätze | base · styles | offen |  |
| Abschnitt 4 | Schaltflächen · 16 Absätze | base · styles | offen |  |
| Abschnitt 5 | Icons · 27 Absätze | base | offen |  |
| Abschnitt 6 | Begriffe · 6 Absätze | texts | offen |  |
| Abschnitt 7 | Fenster (Dialoge) · 14 Absätze | bean:sheet | offen |  |
| Abschnitt 8 | Eingaben, Pflichtfelder und Fehlermeldungen · 17 Absätze | bean:field | offen |  |
| Abschnitt 9 | Tabellen (App, HTML und PDF) · 7 Absätze | bean:quicklook · flow | offen |  |
| Abschnitt 10 | Ausgabe, Teilen und Meldungen · 13 Absätze | bean:quicklook · bean:dateformatter | offen |  |
| Abschnitt 11 | Versionen und Aktualisierung · 11 Absätze | konzept · werkzeug | offen |  |
| Abschnitt 12 | Designrichtlinien pflegen · 4 Absätze | konzept | offen |  |
| Abschnitt 13 | Safari und iPad – technische Erfahrungen · 39 Absätze | safari | offen |  |
| Abschnitt 14 | Design-Repo AppDesign · 13 Absätze | konzept | offen | ändert sich: Ordner von AppDesign 6 |
| Abschnitt 16 | HIG-Checkliste · 33 Absätze | konzept | offen |  |
| Abschnitt 15 | Komponenten: Einleitung und Liste der Beans · 38 Absätze | katalog · bean | offen |  |
| Abschnitt 17 | Regelkatalog: Einleitung · 2 Absätze | werkzeug | offen |  |

## Safari-Erfahrungen

| | Titel | Neuer Platz | Stand | Wortlaut |
|---|---|---|---|---|
| Safari 1 | Sichere Ränder (Dynamic Island, Ecken, Home-Leiste) mit `viewport-fit=cover`; `e | safari | umgezogen (tests/safari-facts.json (facts), geprüft mit tests/safari-facts.mjs) |  |
| Safari 2 | Rollt ein Bereich seitlich, zählt Safari (WebKit) seinen rechten Innenabstand ni | safari | umgezogen (tests/safari-facts.json (facts), geprüft mit tests/safari-facts.mjs) |  |
| Safari 3 | Eingebauter Schalter `&lt;input type="checkbox" switch>` seit Safari 17.4, Haptik s | safari | umgezogen (tests/safari-facts.json (facts), geprüft mit tests/safari-facts.mjs) |  |
| Safari 4 | Speichern über `navigator.share` mit Dateien; Download-Links funktionieren in de | safari | umgezogen (tests/safari-facts.json (facts), geprüft mit tests/safari-facts.mjs) |  |
| Safari 5 | Long-Press-Menü und Textauswahl außerhalb von Eingabefeldern und Vorschau abscha | safari | umgezogen (tests/safari-facts.json (facts), geprüft mit tests/safari-facts.mjs) |  |
| Safari 6 | Textgröße pro App: ‚Größerer Text‘ unter Einstellungen → Bedienungshilfen → Eins | safari | umgezogen (tests/safari-facts.json (facts), geprüft mit tests/safari-facts.mjs) |  |
| Safari 7 | ‚Transparenz reduzieren‘ kommt in der Web-App nicht an: die Einstellung des iPad | safari | umgezogen (tests/safari-facts.json (facts), geprüft mit tests/safari-facts.mjs) |  |
| Safari 8 | Beim Drucken nur den Ausgabe-Inhalt zeigen: Seitenleiste, Fenster und deren Abst | safari | umgezogen (tests/safari-facts.json (facts), geprüft mit tests/safari-facts.mjs) |  |
| Safari 9 | Elemente mit `display` im CSS brauchen eine eigene `[hidden]`-Regel, sonst bleib | safari | umgezogen (tests/safari-facts.json (facts), geprüft mit tests/safari-facts.mjs) |  |
| Safari 10 | Emojis mit und ohne Variantenzeichen (z. B. ☹️/☹) als gleich behandeln. | safari | umgezogen (tests/safari-facts.json (facts), geprüft mit tests/safari-facts.mjs) |  |
| Safari 11 | Kein Scroll-Anker: ändern sich beim Drehen die Höhen, springt die Seite. ui.js m | safari | umgezogen (tests/safari-facts.json (facts), geprüft mit tests/safari-facts.mjs) |  |
| Safari 12 | Neue Fenstergröße vor `resize` (R-8.1, gemessen 15.11.2026 im WebKit der Prüfumg | safari | umgezogen (tests/safari-facts.json (facts), geprüft mit tests/safari-facts.mjs) |  |
| Safari 13 | Ein Drehen meldet mehrere `resize` (R-8.1, gemessen am iPhone 14.11.2026 – `arbe | safari | umgezogen (tests/safari-facts.json (facts), geprüft mit tests/safari-facts.mjs) |  |
| Safari 14 | Feste Elemente bekommen ihre neue Größe erst nach `resize` (iPad, Home-Bildschir | safari | umgezogen (tests/safari-facts.json (facts), geprüft mit tests/safari-facts.mjs) |  |
| Safari 15 | Verschiebung nach dem Drehen (iPhone, Home-Bildschirm): quer → hoch meldet Safar | safari | umgezogen (tests/safari-facts.json (facts), geprüft mit tests/safari-facts.mjs) |  |
| Safari 16 | Oberer Rand nach dem Drehen (iPhone, Home-Bildschirm): quer → hoch – nach der Me | safari | umgezogen (tests/safari-facts.json (facts), geprüft mit tests/safari-facts.mjs) |  |
| Safari 17 | Position beim Öffnen: `open(element \| null)` der AD-Bean `scrollview` (R-7.4) –  | safari | umgezogen (tests/safari-facts.json (facts), geprüft mit tests/safari-facts.mjs) |  |
| Safari 18 | Zwei Bereiche – nur der Inhalt rollt: Safari am iPhone unterscheidet den Layout- | safari | umgezogen (tests/safari-facts.json (facts), geprüft mit tests/safari-facts.mjs) |  |
| Safari 19 | Feld unter der Tastatur antippen: Liegt ein Feld im Rollbereich dort, wo die Tas | safari | umgezogen (tests/safari-facts.json (facts), geprüft mit tests/safari-facts.mjs) |  |
| Safari 20 | Tastatur ohne Springen (R-4.5) – gemessen mit dem Muster APD-36 (9 Fassungen, `a | safari | umgezogen (tests/safari-facts.json (facts), geprüft mit tests/safari-facts.mjs) |  |
| Safari 21 | Fokus-Rahmen in Textfeldern (R-3.4, gemessen 24.10.2026 in WebKit und Chromium d | safari | umgezogen (tests/safari-facts.json (facts), geprüft mit tests/safari-facts.mjs) |  |
| Safari 22 | Leeren und Rückgängig (R-5.6, gemessen am iPad hoch, Safari 26.6.3, 29.10.2026 – | safari | umgezogen (tests/safari-facts.json (facts), geprüft mit tests/safari-facts.mjs) |  |
| Safari 23 | Wischgesten (R-7.5): Sauber nur in der Home-Bildschirm-App – in Safari selbst ge | safari | umgezogen (tests/safari-facts.json (facts), geprüft mit tests/safari-facts.mjs) |  |
| Safari 24 | Weiches Rollen anhalten: WebKit hält ein laufendes `scrollTo({ behavior: 'smooth | safari | umgezogen (tests/safari-facts.json (facts), geprüft mit tests/safari-facts.mjs) |  |
| Safari 25 | Klick nur mit Hörer (Messung P-90 vom 02.11.2026): Safari auf iPad und iPhone sc | safari | umgezogen (tests/safari-facts.json (facts), geprüft mit tests/safari-facts.mjs) |  |
| Safari 26 | Klick nach dem Wischen (Messung APD-106 vom 01.11.2026, iPhone): Safari schickt  | safari | umgezogen (tests/safari-facts.json (facts), geprüft mit tests/safari-facts.mjs) |  |
| Safari 27 | Loslassen nicht gemeldet: Safari kann in der Web-App am iPad in einen Zustand ko | safari | umgezogen (tests/safari-facts.json (facts), geprüft mit tests/safari-facts.mjs) |  |
| Safari 28 | Am oberen Rand kein Klick (iPhone quer, Home-Bildschirm): eine Berührung bis y 2 | safari | umgezogen (tests/safari-facts.json (facts), geprüft mit tests/safari-facts.mjs) |  |
| Safari 29 | Neustart ist nicht erkennbar (R-7.2): Safari meldet nicht, warum eine Seite neu  | safari | umgezogen (tests/safari-facts.json (facts), geprüft mit tests/safari-facts.mjs) |  |

## Abweichungen von Apple

| | Titel | Neuer Platz | Stand | Wortlaut |
|---|---|---|---|---|
| Abweichung 1 | Kachel dunkel heller als bei Apple, dazu eine feine helle Kante, und blauer Text | konzept | offen |  |
| Abweichung 2 | Weiße Schrift auf Systemblau (`--accent-fill`): gewählte Zeile, ‚heute‘, Schritt | konzept | offen |  |
| Abweichung 3 | Orange `--warn` (z. B. ‚fehlt‘) | konzept | offen |  |
| Abweichung 4 | Gekürzter Titel als Sprechblase (Apple: Großanzeige in der Mitte) | konzept | offen |  |
| Abweichung 5 | Titel antippen statt Statusleiste (Apple: Tipp auf die Statusleiste rollt nach o | konzept | offen |  |
| Abweichung 6 | Feldtext bei xS bis M mindestens 16 px (Apple: 14–16) | konzept | offen |  |
| Abweichung 7 | ⓧ auch in mehrzeiligen Textfeldern (Apple: UITextView – Notizen, Mail, Notizfeld | konzept | offen |  |
| Abweichung 8 | Rückgängig im Feld nach dem Leeren (Apple: das ⓧ leert nur, Rückgängig über Undo | konzept | offen |  |
| Abweichung 9 | Cursor am Ende beim Aktivieren eines Felds (Apple: der Cursor steht an der anget | konzept | offen |  |
| Abweichung 10 | Kapsel ‚Nach oben / Ans Ende‘ auch auf dem iPhone (Apple: Statusleiste antippen  | konzept | offen |  |
| Abweichung 11 | Suche in der Liste (Seitenleiste, iPhone-Startliste) im Mehr-Menü (Apple: Suchfe | konzept | offen |  |
| Abweichung 12 | Geöffnete Suchzeile am iPhone oben (Apple iOS 26: über der Tastatur) | konzept | offen |  |
| Abweichung 13 | Kein Durchwischen einer Kachel (Apple: in SwiftUI ist `allowsFullSwipe` standard | konzept | offen |  |
| Abweichung 14 | Wischaktionen ohne VoiceOver-Aktionen am Eintrag (Apple: Aktionen-Rotor) | konzept | offen |  |
| Abweichung 15 | Sprechblase lässt sich nicht wegtippen (Apple: ein Action Sheet am iPad schließt | konzept | offen |  |
| Abweichung 16 | Liste schmaler als bei Apple: dort gehen eingerückte Listen über die ganze Breit | konzept | offen |  |
| Abweichung 17 | Deckende Leisten statt Glas-Leiste (Apple iOS 26: Inhalt läuft unter durchschein | konzept | offen |  |

## Abweichungen des Reiselogbuchs

| | Titel | Neuer Platz | Stand | Wortlaut |
|---|---|---|---|---|
| Eigenheit 1 | Maps-Links der Lokale in der Tageskachel nur so hoch wie der Text (ca. 19 px) | app | offen |  |
| Eigenheit 2 | Wetter-Symbole in der Tageserfassung auf dem iPhone 40 px breit (in der Kapsel,  | app | offen |  |
| Eigenheit 3 | Tagestabelle der Ausgabe mit festen Spaltenanteilen: ‚Tag‘ so schmal wie das Dat | app | offen |  |
| Eigenheit 4 | Menüpunkt und Fenster ‚Reiselogbuch einstellen‘ statt ‚Einstellungen‘ – im Mehr- | app | offen |  |

## Zusammenarbeit

| | Titel | Neuer Platz | Stand | Wortlaut |
|---|---|---|---|---|
| Zusammenarbeit 0 Nr. 1 | Testfall-Liste vor jedem Bau | zusammenarbeit | bleibt | ändert sich: Testfälle einer Bean als Zusicherungen im Steckbrief |
| Zusammenarbeit 0 Nr. 2 | Prüfen parallel und sparsam | zusammenarbeit | bleibt | ändert sich: AppDesign wird getrennt geprüft, Prüfauswahl statt Stufen |
| Zusammenarbeit 0 Nr. 3 | Regeln schlank halten | zusammenarbeit | bleibt |  |
| Zusammenarbeit 0 Nr. 4 | Allgemeine Regel immer erfragen | zusammenarbeit | bleibt |  |
| Zusammenarbeit 0 Nr. 5 | Safari nachbilden | zusammenarbeit | bleibt |  |
| Zusammenarbeit 0 Nr. 6 | Muster | zusammenarbeit | bleibt |  |
| Zusammenarbeit 0 Nr. 7 | Auswahlfenster | zusammenarbeit | bleibt |  |
| Zusammenarbeit 0 Nr. 8 | Sammelversionen und kleine Versionen | zusammenarbeit | bleibt | ändert sich: AppDesign und Apps getrennt veröffentlicht |
| Zusammenarbeit 0 Nr. 9 | Veröffentlichen mit dem Skript | zusammenarbeit | bleibt | ändert sich: AppDesign und Apps getrennt veröffentlicht |
| Zusammenarbeit 0 Nr. 10 | Ablage und feste Fassung | zusammenarbeit | bleibt | ändert sich: Paket je App |
| Zusammenarbeit 0 Nr. 11 | Bericht | zusammenarbeit | bleibt |  |
| Zusammenarbeit 0 Nr. 12 | Ein Thema je Sitzung | zusammenarbeit | bleibt |  |
| Zusammenarbeit 0 Nr. 13 | Übergabe nach dem Thema | zusammenarbeit | bleibt |  |
| Zusammenarbeit 0 Nr. 14 | Übergabe | zusammenarbeit | bleibt |  |
| Zusammenarbeit 0 Nr. 15 | Beginn einer Sitzung | zusammenarbeit | bleibt |  |
| Zusammenarbeit 0 Nr. 16 | Übergabe statt Gedächtnis | zusammenarbeit | bleibt |  |
| Zusammenarbeit 0 Nr. 17 | Rückmeldung kurz | zusammenarbeit | bleibt |  |
| Zusammenarbeit 0 Nr. 18 | Massiv widersprechen bei Regelbruch | zusammenarbeit | bleibt |  |
| Zusammenarbeit 0 Nr. 19 | Startfrage | zusammenarbeit | bleibt |  |
| Zusammenarbeit 0 Nr. 20 | Erst messen, dann nachbilden | zusammenarbeit | bleibt |  |
| Zusammenarbeit 0 Nr. 21 | Nie ohne ‚Ja‘ bauen | zusammenarbeit | bleibt |  |
| Zusammenarbeit 0 Nr. 22 | Erst prüfen, dann Neues | zusammenarbeit | bleibt |  |
| Zusammenarbeit 0 Nr. 23 | Apple-like | zusammenarbeit | bleibt | ändert sich: Apple ist der Vorgabe-Stil |
| Zusammenarbeit 0 Nr. 24 | Backlog | zusammenarbeit | bleibt |  |
| Zusammenarbeit 0 Nr. 25 | Ablauf einer Änderung | zusammenarbeit | bleibt |  |
| Zusammenarbeit 0 Nr. 27 | Nur Belegtes | zusammenarbeit | bleibt |  |
| Zusammenarbeit 0 Nr. 28 | Jede Frage im Fenster | zusammenarbeit | bleibt |  |
| Zusammenarbeit 0 Nr. 29 | Regeln nur mit Genehmigung | zusammenarbeit | bleibt |  |
| Zusammenarbeit 0 Nr. 30 | Hilfsagenten nur, wenn sie sich lohnen, mit Zwischenständen | zusammenarbeit | bleibt |  |
| Zusammenarbeit 0 Nr. 31 | Prioritäten | zusammenarbeit | bleibt |  |
| Zusammenarbeit 0 Nr. 32 | Umbau auf AppDesign 6 | zusammenarbeit | bleibt | ändert sich: entfällt nach dem Umbau |
| Zusammenarbeit 0 Nr. 33 | Zentralkern-Architektur | zusammenarbeit | bleibt | ändert sich: Verweis auf den Plan entfällt |
| Zusammenarbeit 0 Nr. 34 | Bean-Katalog | zusammenarbeit | bleibt | ändert sich: neuer Ordner der Katalogseite |
| Zusammenarbeit 1 | Sprache und Ton | zusammenarbeit | bleibt |  |
| Zusammenarbeit 2.1 | Rückfragen und Auswahlfenster | zusammenarbeit | bleibt |  |
| Zusammenarbeit 2.2 | Kontextstand | zusammenarbeit | bleibt |  |
| Zusammenarbeit 2.3 | Bericht, Usertests und Rückmeldung | zusammenarbeit | bleibt |  |
| Zusammenarbeit 2.4 | Backlog | zusammenarbeit | bleibt |  |
| Zusammenarbeit 2.5 | Übergabe, neue Sitzung, Lagebild | zusammenarbeit | bleibt |  |
| Zusammenarbeit 2.6 | Apple-Abgleich, Apple-Review, Vergleichsbilder | zusammenarbeit | bleibt |  |
| Zusammenarbeit 2.7 | Muster mit Messung (0 Nr. 20) | zusammenarbeit | bleibt |  |
| Zusammenarbeit 2.8 | Regelwächter | zusammenarbeit | bleibt |  |

## Funktionen des Reiselogbuchs

| | Titel | Neuer Platz | Stand | Wortlaut |
|---|---|---|---|---|
| Funktion 1 | Kopf # Reiselogbuch – Funktionsbeschreibung (Stand 24.12.2026, Version 3.83.0) | app | offen |  |
| Funktion 2 | Kopf Reiselogbuch 3.83.0 · AppDesign 5.26.0 (Designmodell 5.26.0) · Designrichtli | app | offen |  |
| Funktion 3 | Kopf Was das Reiselogbuch tut und wie es aussieht – nur Reiselogbuch-Eigenes. Es gelten die Des | app | offen |  |
| Funktion 4 | 1. - Ein Reisetagebuch in Tabellenform: je Reise ein Reiselogbuch mit einer Zeile je Tag, am  | app | offen |  |
| Funktion 5 | 1.  Reiselogbuch – &lt;Titel> Reiseteilnehmer: Gerhild & Arnold Reisezeitraum: 24.08.2026 - 11.1 | app | offen |  |
| Funktion 6 | 1. - Web-App für iPad und iPhone, über Safari zum Home-Bildschirm hinzugefügt; nur eine Perso | app | offen |  |
| Funktion 7 | 1. - Daten bleiben lokal auf dem Gerät (localStorage reiselogbuch.v1, dauerhafter Speicher an | app | offen |  |
| Funktion 8 | 1. - Bereitstellung über GitHub Pages aus dem Repo ‚ReiseLogBuch‘ (Branch main, Hauptordner): | app | offen |  |
| Funktion 9 | 1. - Aufbau, Bedienung und Aussehen wie im Designmodell (Apple-Look, Seiten | app | offen |  |
| Funktion 10 | 2. - App-Name ‚Reiselogbuch‘; der Begriff ‚Reisetagebuch‘ kommt nicht vor. | app | offen |  |
| Funktion 11 | 2. - Seitenleiste bzw. Startliste ‚Reiselogbücher‘; Fenster ‚Neues Reiselogbuch‘ (über plus)  | app | offen |  |
| Funktion 12 | 2. - Überschrift ‚Reiselogbuch – &lt;Titel>‘ nur in der Ausgabe; in der App steht der Titel des  | app | offen |  |
| Funktion 13 | 2. - Spalte und Erfassungsschritt ‚Verlauf‘ – passt auch zu Tagen, an denen man nur fährt. Er | app | offen |  |
| Funktion 14 | 2. - Options-Kapseln (Tageserfassung): ‚Quartier wie Vortag‘, ‚keinen Google-Maps Link‘; Scha | app | offen |  |
| Funktion 15 | 2. - Leer (leerer Zustand, AppDesign 15.23 / R-7.7): Inhalt book-open ‚Noch kein Reiselogbuch | app | offen |  |
| Funktion 16 | 2. - Abfragen (Sprechblasen an der angetippten Schaltfläche, R-4.3): Endgültig löschen (in ‚Z | app | offen |  |
| Funktion 17 | 2. - Icons (Lucide, Zuordnung des Designmodells 5): Ausgabe/Teilen share, ‚Reise | app | offen |  |
| Funktion 18 | 2. - Emojis als Inhalt: Wetter ☀️ 🌤 🌦 🌧 ☁️ ⛈ ❄️ · Reisemittel 🚗 🚆 🚲 ✈️ 🚙 🚢 🚌 🚐 🚶 · | app | offen |  |
| Funktion 19 | 3. - Es wird immer an einer Reise gearbeitet; eine neue Reise wird bewusst neu angelegt (plus | app | offen |  |
| Funktion 20 | 3. - Startreise: Beim Start öffnet die App (iPad-Aufbau; im iPhone-Aufbau erst die Startliste | app | offen |  |
| Funktion 21 | 3. - Gibt es noch kein Reiselogbuch (erster Start oder letztes gelöscht), öffnet sich ‚Neues  | app | offen |  |
| Funktion 22 | 3. - Fenster ‚Neues Reiselogbuch‘ / ‚Reiselogbuch einstellen‘ – Kästen: Reisetitel · Reisetei | app | offen |  |
| Funktion 23 | 3.  - Liegt das Bis-Datum vor dem Von-Datum, wird es auf das Von-Datum gesetzt – und umgekehr | app | offen |  |
| Funktion 24 | 3.  - Reisemittel per Antippen, Mehrfachauswahl, gewählte eingeschaltet (R-5.4), in dieser Re | app | offen |  |
| Funktion 25 | 3.  - Konfiguration Tabellenspalten: Hinweis ‚Die Spalten ‚Tag‘ und ‚Verlauf‘ werden immer an | app | offen |  |
| Funktion 26 | 3.  - Pflicht sind Reisetitel, Reiseteilnehmer, Reisezeitraum und mindestens ein Reisemittel  | app | offen |  |
| Funktion 27 | 3. - Die geöffnete Reise wird über Mehr-Menü → ‚Reiselogbuch einstellen‘ bearbeitet und über  | app | offen |  |
| Funktion 28 | 3. - Zuletzt gelöscht (RLB-126, AD-Bean recentlydeleted, R-7.10): letzte Kachel der Liste mit | app | offen |  |
| Funktion 29 | 3. - Reiselogbuch sperren (RLB-125): Mehr-Menü bzw. Kontextmenü und Wischen ‚Reiselogbuch spe | app | offen |  |
| Funktion 30 | 4. - Seitenleiste ‚Reiselogbücher‘ (Komponente Seitenleiste): darunter klein und grau die Anz | app | offen |  |
| Funktion 31 | 4.  - plus öffnet ‚Neues Reiselogbuch‘. ellipsis: ‚Suchen‘ (nur mit Reiselogbüchern; Suche in | app | offen |  |
| Funktion 32 | 4.  - Langes Drücken auf ein Reiselogbuch: ‚Reiselogbuch einstellen‘ · ‚Reiselogbuch sperren‘ | app | offen |  |
| Funktion 33 | 4.  - Wischen nach links auf ein Reiselogbuch (R-7.8): daneben die Kapseln ‚Einstellen‘ (sett | app | offen |  |
| Funktion 34 | 4. - Kopfzeile: Titel der Reise; Kapsel [share \| ellipsis]. | app | offen |  |
| Funktion 35 | 4.  - share → Teilen-Menü: Vorschau · HTML · ‚PDF (mit iOS 27 zurzeit nicht möglich)‘ (RLB-12 | app | offen |  |
| Funktion 36 | 4.  - ellipsis → Mehr-Menü: ‚Suchen‘ (Suchzeile, 6) · Strich · ‚Alle Tage‘ / ‚Nur erfasste Ta | app | offen |  |
| Funktion 37 | 4. - Ein Aufbau für alle Geräte und Formate (RLB-141): Der Inhalt eines Reiselogbuchs sieht a | app | offen |  |
| Funktion 38 | 4. - Darunter (ohne Überschrift – der Titel steht in der Kopfzeile): ‚Reiseteilnehmer:‘, ‚Rei | app | offen |  |
| Funktion 39 | 4. - Tage als Kacheln, eine je Tag im Zeitraum: Kopf ‚Mo, 24.08.‘ mit ‚heute‘/‚fehlt‘ und Wet | app | offen |  |
| Funktion 40 | 4. - Darunter Fazit (volle Breite), Gesamtausgaben, Quartierliste (immer, sofern die Spalte Q | app | offen |  |
| Funktion 41 | 4. - iPad hoch und quer: die ausgeblendete Seitenleiste kommt auch durch Wischen nach rechts  | app | offen |  |
| Funktion 42 | 5. Im iPhone-Aufbau (iPhone hoch und quer, auch sehr schmale Fenster) eine Seite nach der and | app | offen |  |
| Funktion 43 | 5. - Start in der Startliste (R-7.2); ein Reiselogbuch öffnet an seiner Startposition (4). Di | app | offen |  |
| Funktion 44 | 5. - Startliste = Seitenleiste (AppDesign 15.17; R-2.2, R-7.1, R-9.1): ‚Reiselogbücher‘ mit d | app | offen |  |
| Funktion 45 | 5. - Reiselogbuch: Kopf mit rundem chevron-left zur Startliste und Kapsel [share \| ellipsis]  | app | offen |  |
| Funktion 46 | 5. - ‚Nach oben / Ans Ende‘ und Schnellroll-Griff wie am iPad (nicht in der Startliste). | app | offen |  |
| Funktion 47 | 5. - Seitenwechsel: ein Reiselogbuch schiebt sich über die Startliste; zurück mit chevron-lef | app | offen |  |
| Funktion 48 | 5. - Fenster wie am iPad (R-4.6): Tageserfassung, Reiselogbuch einstellen, Neues Reiselogbuch | app | offen |  |
| Funktion 49 | 5. - Tageserfassung als Fenster, Titel kurz ‚Di, 25.08.2026‘ mit ‚Automatisch gespeichert um  | app | offen |  |
| Funktion 50 | 6. - Im Reiselogbuch (R-2.3): durchsucht Verlauf und sichtbare Spalten (Essen: Name und Komme | app | offen |  |
| Funktion 51 | 6. - Öffnen und beenden: ‚Suchen‘ als erster Punkt im Mehr-Menü (Reiselogbuch bzw. Seitenleis | app | offen |  |
| Funktion 52 | 6. - Über alle Reiselogbücher (‚Suchen‘ im Mehr-Menü der Seitenleiste bzw. Startliste, Platzh | app | offen |  |
| Funktion 53 | 7. - Tag antippen → Erfassungsfenster (Designmodell 7, R-5.10; iPhone 5): Titel | app | offen |  |
| Funktion 54 | 7. - Schritte je nach sichtbaren Spalten (2 bis 5, fortlaufend nummeriert); die Eingabefelder | app | offen |  |
| Funktion 55 | 7.  1. Wetter: Symbole antippen, auch mehrere; gewählte eingeschaltet (R-5.4). | app | offen |  |
| Funktion 56 | 7.  2. Verlauf: eine Zeile pro Punkt; mehrere Zeilen bekommen in Tabelle und Ausgabe ▫️ davor | app | offen |  |
| Funktion 57 | 7.  3. Wie war was?: Smiley + kurzer Text, mehrere Smiley-Zeilen möglich, alle Smileys der Em | app | offen |  |
| Funktion 58 | 7.  - Gegangene Kilometer (nur mit sichtbarer Spalte, als eigener Schritt nach ‚Wie war was?‘ | app | offen |  |
| Funktion 59 | 7.  4. Essen und Trinken (nur mit sichtbarer Spalte): eine Zeile pro Lokal im Format ‚Smiley( | app | offen |  |
| Funktion 60 | 7.  5. Quartier: Name; Options-Kapseln ‚Quartier wie Vortag‘ (nicht am ersten Tag; nur wenn g | app | offen |  |
| Funktion 61 | 7. - Smiley-Leisten bei ‚Wie war was?‘, ‚Essen und Trinken‘ und im Fazit (Designmodell al | app | offen |  |
| Funktion 62 | 7. - Diktieren und Großbuchstaben nach R-5.2 (Hinweis zum Diktieren unten im Fenster; groß au | app | offen |  |
| Funktion 63 | 8. - Quartiersname und Lokale werden automatisch zu Google-Maps-Links. 📍 ist nur Zeichen, ve | app | offen |  |
| Funktion 64 | 8. - Der optionale Ort steht nach einem Komma hinter dem Namen (‚📍Prize by Radisson, Wien‘)  | app | offen |  |
| Funktion 65 | 8. - Smileys und 📍 bilden gemeinsam die linke Spalte; bei einem Umbruch beginnt die Folgezei | app | offen |  |
| Funktion 66 | 8. - ‚keinen Google-Maps Link‘ zeigt den Zustand der Zeile mit dem Cursor und setzt bzw. entf | app | offen |  |
| Funktion 67 | 8. - Links der Lokale: Abweichung 1. Maps-Links öffnen extern, die Vorschau bleibt offen; sie | app | offen |  |
| Funktion 68 | 9. - Fazit: Antippen öffnet ein eigenes Fenster wie ‚Wie war was?‘ (Smiley-Leiste mit gemeins | app | offen |  |
| Funktion 69 | 9. - Gesamtausgaben: ein Betragsfeld in Euro (R-5.1, R-5.5, Designmodell 8), An | app | offen |  |
| Funktion 70 | 9. - Quartierliste: Quartier (mit Maps-Link), Zeitraum, Anzahl Nächte, Preis (‚1.240,00 €‘, o | app | offen |  |
| Funktion 71 | 9. - Statistik (schlichte Liste): Reisetage gesamt und davon erfasst, ‚Gegangene Kilometer‘ ( | app | offen |  |
| Funktion 72 | 10. - Teilen-Menü in der Kopfzeile (4); jederzeit möglich, auch mitten in der Reise (Zwischens | app | offen |  |
| Funktion 73 | 10. - Inhalt: Überschrift ‚Reiselogbuch – &lt;Titel>‘, Reisedaten, Tagestabelle (nur erfasste Tag | app | offen |  |
| Funktion 74 | 10. - Dateinamen: ‚Reiselogbuch &lt;Titel> JJJJ.MM.TT-JJJJ.MM.TT V001‘ (ein gemeinsamer Zähler pr | app | offen |  |
| Funktion 75 | 10. - PDF über das Drucken-Menü von Safari (dort Teilen → ‚In Dateien sichern‘); nur das Reise | app | offen |  |
| Funktion 76 | 11. - Backup (R-9.1, R-9.2, AppDesign 15.19): Datei mit allen Reisen, Name ‚Ω Backup Reiselogb | app | offen |  |
| Funktion 77 | 11. - Abgleich zwischen iPad und iPhone (R-9.2 bis R-9.4, Fall-Tabelle Designmodell allgem | app | offen |  |
| Funktion 78 | 11. - Offline (R-1.5, AppDesign 15.20). | app | offen |  |
| Funktion 79 | 11. - Messung (R-1.6): ‚Messung starten‘ im Mehr-Menü der Seitenleiste bzw. Startliste. | app | offen |  |

## Übrige Anleitungen

| | Titel | Neuer Platz | Stand | Wortlaut |
|---|---|---|---|---|
| CLAUDE.md AppDesign › Kopf | 2 Absätze | zusammenarbeit | bleibt |  |
| CLAUDE.md AppDesign › Zuerst lesen (gezielt, Zusammenarbeit 0 Nr. 15) | 4 Absätze | zusammenarbeit | bleibt |  |
| CLAUDE.md AppDesign › Verpflichtend | 1 Absatz | zusammenarbeit | bleibt |  |
| CLAUDE.md AppDesign › Technisch | 3 Absätze | zusammenarbeit | bleibt |  |
| CLAUDE.md AppDesign › Arbeitsumgebung (Cloud) | 6 Absätze | zusammenarbeit | bleibt |  |
| README AppDesign › Kopf | 29 Absätze | konzept | bleibt |  |
| README AppDesign › Einbinden in eine App | 5 Absätze | konzept | bleibt |  |
| README AppDesign › Versionen | 5 Absätze | konzept | bleibt |  |
| README AppDesign › Apps | 2 Absätze | konzept | bleibt |  |
| Prüfungen AppDesign › Kopf | 2 Absätze | test | offen |  |
| Prüfungen AppDesign › HIG- und Regel-Prüfung `hig.mjs` | 6 Absätze | test | offen |  |
| Prüfungen AppDesign › Prüfskripte melden Fehler `pruefe.mjs` | 7 Absätze | test | offen |  |
| Prüfungen AppDesign › Alle Prüfungen einer App `lauf.mjs` | 1 Absatz | test | offen |  |
| Prüfungen AppDesign › Prüfseite `pruefseite.mjs` | 11 Absätze | test | offen |  |
| Prüfungen AppDesign › Weitere allgemeine Prüfungen | 21 Absätze | test | offen |  |
| Prüfungen AppDesign › Feste Fassung | 2 Absätze | test | offen |  |
| Apple-Bilder › Kopf | 4 Absätze | quellen | offen |  |
| Apple-Bilder › iPhone 17 · Notizen (iOS 26) – 09.10.2026 | 10 Absätze | quellen | offen |  |
| Apple-Bilder › iPad · Einstellungen und Notizen (Seitenleiste hoch und quer) – 31.10.2026 | 6 Absätze | quellen | offen |  |
| Designrichtlinie Reiselogbuch › Kopf | 3 Absätze | app | offen |  |
| Designrichtlinie Reiselogbuch › 1. Abweichungen | 5 Absätze | app | offen |  |
| Designrichtlinie Reiselogbuch › 2. Abgleich – Feldnamen | 1 Absatz | app | offen |  |
| CLAUDE.md Reiselogbuch › Kopf | 2 Absätze | app | offen |  |
| CLAUDE.md Reiselogbuch › Zuerst lesen (gezielt, Zusammenarbeit 0 Nr. 15) | 5 Absätze | app | offen |  |
| CLAUDE.md Reiselogbuch › Verpflichtend | 1 Absatz | app | offen |  |
| CLAUDE.md Reiselogbuch › App-spezifisch | 8 Absätze | app | offen |  |
| README Reiselogbuch › Kopf | 3 Absätze | app | offen |  |
| README Reiselogbuch › Verwendete Versionen | 7 Absätze | app | offen |  |
| README Reiselogbuch › Dateien | 4 Absätze | app | offen |  |
| Prüfungen Reiselogbuch › Kopf | 2 Absätze | test · app | offen |  |
| Prüfungen Reiselogbuch › Aufruf | 2 Absätze | test · app | offen |  |
| Prüfungen Reiselogbuch › Prüfungen | 74 Absätze | test · app | offen |  |
| Import Anleitung › Kopf | 4 Absätze | import | bleibt |  |
| Import Anleitung › 1. Unverrückbare Regeln | 5 Absätze | import | bleibt |  |
| Import Anleitung › 2. Ablauf | 11 Absätze | import | bleibt |  |
| Import Anleitung › 3. Format der Datei (bei jeder Konvertierung frisch aus `../ReiseLogBuch/index.html` lesen) | 12 Absätze | import | bleibt |  |
| Import Anleitung › 4. Zuordnung alte Unterlage → Felder | 17 Absätze | import | bleibt |  |
| Import Anleitung › 5. Texte verbessern (I-11) | 4 Absätze | import | bleibt |  |
| Import Anleitung › 6. Rückfragen (Kachelfragen) | 4 Absätze | import | bleibt |  |
| Import Anleitung › 7. Konvertierungsprotokoll (I-6, RLB-5/E-9) | 8 Absätze | import | bleibt |  |
| Import Anleitung › 8. Testfälle für den Nutzer (RLB-5/E-10) | 7 Absätze | import | bleibt |  |
| Import CLAUDE.md › Kopf | 2 Absätze | import | bleibt |  |
| Import CLAUDE.md › Zuerst | 3 Absätze | import | bleibt |  |
| Import CLAUDE.md › Verpflichtend | 4 Absätze | import | bleibt |  |
| Import CLAUDE.md › Technisch | 2 Absätze | import | bleibt |  |
| Import README › Kopf | 4 Absätze | import | bleibt |  |
| Import README › So geht's | 12 Absätze | import | bleibt |  |
| Import README › Geprüft mit | 3 Absätze | import | bleibt |  |

## Regeln und Erkenntnisse der Konvertierung

| | Titel | Neuer Platz | Stand | Wortlaut |
|---|---|---|---|---|
| Import I-1 |  | import | bleibt |  |
| Import I-2 |  | import | bleibt |  |
| Import I-3 |  | import | bleibt |  |
| Import I-4 |  | import | bleibt |  |
| Import I-5 |  | import | bleibt |  |
| Import I-6 |  | import | bleibt |  |
| Import I-7 |  | import | bleibt |  |
| Import I-8 |  | import | bleibt |  |
| Import I-9 |  | import | bleibt |  |
| Import I-10 |  | import | bleibt |  |
| Import I-11 |  | import | bleibt |  |
| Import I-12 |  | import | bleibt |  |
| Import I-13 |  | import | bleibt |  |
| Import I-14 |  | import | bleibt |  |
| Import I-15 |  | import | bleibt |  |
| Import K-1 |  | import | bleibt |  |
| Import K-2 |  | import | bleibt |  |
| Import K-3 |  | import | bleibt |  |
| Import K-4 |  | import | bleibt |  |
| Import K-5 |  | import | bleibt |  |
| Import K-6 |  | import | bleibt |  |
| Import K-7 |  | import | bleibt |  |
| Import K-8 |  | import | bleibt |  |
| Import K-9 |  | import | bleibt |  |
| Import K-10 |  | import | bleibt |  |
| Import K-11 |  | import | bleibt |  |
| Import K-12 |  | import | bleibt |  |

## Beans

| | Titel | Neuer Platz | Stand | Wortlaut |
|---|---|---|---|---|
| swipeactions | 327 Zeilen | bean:swipeactions | umgezogen (v6/beans/swipeactions/bean.js, Schritt 2.5) |  |
| alert | 108 Zeilen | bean:alert | offen |  |
| sourcehighlight | 67 Zeilen | bean:sourcehighlight | offen |  |
| notice | 55 Zeilen | bean:notice | offen |  |
| recentlydeleted | 126 Zeilen | bean:recentlydeleted | offen |  |
| presentation | 408 Zeilen | bean:presentation | umgezogen (v6/beans/presentation/bean.js, Schritt 2.5) |  |
| commands | 133 Zeilen | bean:commands | offen |  |
| application | 107 Zeilen | bean:application | offen |  |
| serviceworker | eigene Datei | bean:serviceworker | offen |  |
| storage | 105 Zeilen | bean:storage · port:storage | umgezogen (v6/beans/storage/bean.js und v6/ports/storage/, Schritt 2.3) |  |
| backup | 153 Zeilen | bean:backup | umgezogen (v6/beans/backup/bean.js und report.js, Schritt 2.3) |  |
| searchfield | 158 Zeilen | bean:searchfield | offen |  |
| navigationbar | 50 Zeilen | bean:navigationbar | offen |  |
| scrollanchor | 122 Zeilen | bean:scrollanchor | offen |  |
| scrollview | 485 Zeilen | bean:scrollview | umgezogen (v6/beans/scrollview/bean.js, Schritt 2.5) |  |
| sidebarlist | 53 Zeilen | bean:sidebarlist | offen |  |
| splitview | 371 Zeilen | bean:splitview | umgezogen (v6/beans/splitview/bean.js, Schritt 2.5) |  |
| pathmonitor | 76 Zeilen | bean:pathmonitor | offen |  |
| largecontentviewer | 92 Zeilen | bean:largecontentviewer | offen |  |
| expansiontooltip | 76 Zeilen | bean:expansiontooltip | offen |  |
| highlight | 106 Zeilen | bean:highlight | offen |  |
| longpress | 180 Zeilen | bean:longpress | umgezogen (v6/beans/longpress/bean.js, Schritt 2.5) |  |
| liveregion | 89 Zeilen | bean:liveregion | offen |  |
| appearance | 67 Zeilen | bean:appearance | offen |  |
| decimal | 129 Zeilen | bean:decimal | umgezogen (v6/beans/decimal/bean.js, Schritt 2.1) |  |
| datepicker | 39 Zeilen | bean:datepicker | umgezogen (v6/beans/datepicker/bean.js, Schritt 2.5) |  |
| dateformatter | 36 Zeilen | bean:dateformatter | offen |  |
| textview | 52 Zeilen | bean:textview | umgezogen (v6/beans/textview/bean.js, Schritt 2.5) |  |
| emojibar | 82 Zeilen | bean:emojibar | umgezogen (v6/beans/emojibar/bean.js, Schritt 2.5) |  |
| guidedform | 188 Zeilen | bean:guidedform | offen |  |
| field | 340 Zeilen | bean:field | umgezogen (v6/beans/field/bean.js, Schritt 2.5) |  |
| autosave | 48 Zeilen | bean:autosave | offen |  |
| validation | 46 Zeilen | bean:validation | umgezogen (v6/beans/validation/bean.js, Schritt 2.5) |  |
| segmentedcontrol | 65 Zeilen | bean:segmentedcontrol | umgezogen (v6/beans/segmentedcontrol/bean.js, Schritt 2.5) |  |
| quicklook | 123 Zeilen | bean:quicklook | offen |  |

## Teile ohne Bean

| | Titel | Neuer Platz | Stand | Wortlaut |
|---|---|---|---|---|
| Kopf | 47 Zeilen | base · werkzeug | offen |  |
| Icons | 73 Zeilen | base | offen |  |
| Hilfen | 69 Zeilen | base | offen |  |
| Bedienungshilfen | 2 Zeilen | base | offen |  |
| Speicher der Seite | 7 Zeilen | port:storage | offen |  |
| Rahmen und Rollbereich | 9 Zeilen | bean:scrollview | umgezogen (v6/beans/scrollview/bean.js, Schritt 2.5) |  |
| Menüs und Sprechblasen | 323 Zeilen | bean:menu | umgezogen (v6/beans/menu/bean.js, Schritt 2.5) |  |
| Backup erstellen und laden | 112 Zeilen | port:files · port:share · bean:backup | offen |  |
| Abgleich zwischen Geräten | 330 Zeilen | port:sync · bean:backup | offen |  |
| Meldungen und Sicherheitsabfragen | 5 Zeilen | bean:alert | offen |  |
| Dialoge | 114 Zeilen | bean:sheet | umgezogen (v6/beans/sheet/bean.js, Schritt 2.5) |  |
| iPhone | 72 Zeilen | base | offen |  |
| Fenster in der Mitte, nach unten ziehen – auf iPad und iPhone gleich | 229 Zeilen | bean:sheet | umgezogen (v6/beans/sheet/bean.js, Schritt 2.5) |  |
| Tastatur und sichtbarer Bereich | 335 Zeilen | bean:keyboardlayoutguide | offen |  |
| Messmodus | 122 Zeilen | bean:measure | offen |  |
| Namensraum AD | 101 Zeilen | werkzeug | offen |  |

## Öffentliche Namen

| | Titel | Neuer Platz | Stand | Wortlaut |
|---|---|---|---|---|
| AD.AD_VERSION |  | werkzeug | offen |  |
| AD.ICONS |  | base | offen |  |
| AD.MEASURE_MAX_MS |  | bean:measure | offen |  |
| AD.SHARE_RESULT |  | base | umgezogen (v6/base/shared.js, Schritt 2.3) |  |
| AD.alert |  | bean:alert | offen |  |
| AD.appearance |  | bean:appearance | offen |  |
| AD.backupFileOf |  | bean:backup | umgezogen (v6/beans/backup/bean.js und report.js, Schritt 2.3) |  |
| AD.blank |  | bean:field | umgezogen (v6/beans/field/bean.js, Schritt 2.5) |  |
| AD.breakable |  | base | offen |  |
| AD.calendar |  | base | offen |  |
| AD.contentUnavailableHtml |  | flow | offen |  |
| AD.createAlert |  | bean:alert | offen |  |
| AD.createApplication |  | bean:application | offen |  |
| AD.createAutosave |  | bean:autosave | offen |  |
| AD.createBackup |  | bean:backup | umgezogen (v6/beans/backup/bean.js und report.js, Schritt 2.3) |  |
| AD.createCommands |  | bean:commands | offen |  |
| AD.createDatepicker |  | bean:datepicker | umgezogen (v6/beans/datepicker/bean.js, Schritt 2.5) |  |
| AD.createDecimal |  | bean:decimal | umgezogen (v6/beans/decimal/bean.js, Schritt 2.1) |  |
| AD.createEmojibar |  | bean:emojibar | umgezogen (v6/beans/emojibar/bean.js, Schritt 2.5) |  |
| AD.createField |  | bean:field | umgezogen (v6/beans/field/bean.js, Schritt 2.5) |  |
| AD.createGuidedform |  | bean:guidedform | offen |  |
| AD.createLongpress |  | bean:longpress | umgezogen (v6/beans/longpress/bean.js, Schritt 2.5) |  |
| AD.createNavigationbar |  | bean:navigationbar | offen |  |
| AD.createNotice |  | bean:notice | offen |  |
| AD.createPresentation |  | bean:presentation | umgezogen (v6/beans/presentation/bean.js, Schritt 2.5) |  |
| AD.createQuicklook |  | bean:quicklook | offen |  |
| AD.createRecentlydeleted |  | bean:recentlydeleted | offen |  |
| AD.createScrollanchor |  | bean:scrollanchor | offen |  |
| AD.createSearchfield |  | bean:searchfield | offen |  |
| AD.createSidebarlist |  | bean:sidebarlist | offen |  |
| AD.createSourcehighlight |  | bean:sourcehighlight | offen |  |
| AD.createSplitview |  | bean:splitview | umgezogen (v6/beans/splitview/bean.js, Schritt 2.5) |  |
| AD.createStorage |  | bean:storage | umgezogen (v6/beans/storage/bean.js und v6/ports/storage/, Schritt 2.3) |  |
| AD.createSwipeactions |  | bean:swipeactions | umgezogen (v6/beans/swipeactions/bean.js, Schritt 2.5) |  |
| AD.createSync |  | port:sync · bean:backup | umgezogen (v6/ports/sync/port.js und v6/beans/backup/report.js, Schritt 2.3) |  |
| AD.createTextview |  | bean:textview | umgezogen (v6/beans/textview/bean.js, Schritt 2.5) |  |
| AD.createValidation |  | bean:validation | umgezogen (v6/beans/validation/bean.js, Schritt 2.5) |  |
| AD.dateformatter |  | bean:dateformatter | offen |  |
| AD.dlg |  | bean:sheet | offen |  |
| AD.dlgHead |  | bean:sheet | umgezogen (v6/beans/sheet/bean.js, Schritt 2.5) |  |
| AD.emojis |  | bean:emojibar | umgezogen (v6/beans/emojibar/bean.js, Schritt 2.5) |  |
| AD.esc |  | base | offen |  |
| AD.expansiontooltip |  | bean:expansiontooltip | offen |  |
| AD.field |  | bean:field | umgezogen (v6/beans/field/bean.js, Schritt 2.5) |  |
| AD.fieldTileHtml |  | flow | offen |  |
| AD.findsAll |  | bean:searchfield | offen |  |
| AD.findsAny |  | bean:searchfield | offen |  |
| AD.focus |  | bean:liveregion | offen |  |
| AD.formatEuro |  | base | umgezogen (v6/base/text.js, Schritt 2.1) |  |
| AD.graphemes |  | base | offen |  |
| AD.highlight |  | bean:highlight | offen |  |
| AD.ic |  | base | offen |  |
| AD.iconText |  | base | offen |  |
| AD.isPhone |  | base | offen |  |
| AD.largecontentviewer |  | bean:largecontentviewer | offen |  |
| AD.listHtml |  | base | offen |  |
| AD.liveregion |  | bean:liveregion | offen |  |
| AD.markWords |  | bean:searchfield | offen |  |
| AD.measureAllowed |  | bean:measure | offen |  |
| AD.measureLine |  | bean:measure | offen |  |
| AD.measureMenuItems |  | bean:measure | offen |  |
| AD.measureOff |  | bean:measure | offen |  |
| AD.measureStart |  | bean:measure | offen |  |
| AD.measurement |  | bean:measure | offen |  |
| AD.money |  | base | umgezogen (v6/base/text.js, Schritt 2.1) |  |
| AD.msg |  | bean:alert | offen |  |
| AD.navCandidate |  | bean:splitview | umgezogen (v6/beans/splitview/bean.js, Schritt 2.5) |  |
| AD.onDayChange |  | base | umgezogen (v6/base/shared.js, Schritt 2.2) |  |
| AD.outputCss |  | base | umgezogen (v6/base/shared.js, Schritt 2.2) |  |
| AD.pathmonitor |  | bean:pathmonitor | offen |  |
| AD.popoverMargins |  | bean:menu | umgezogen (v6/beans/menu/bean.js, Schritt 2.5) |  |
| AD.presentation |  | bean:presentation | umgezogen (v6/beans/presentation/bean.js, Schritt 2.5) |  |
| AD.readBackup |  | bean:backup | umgezogen (v6/beans/backup/bean.js und report.js, Schritt 2.3) |  |
| AD.reserveSpace |  | bean:keyboardlayoutguide | offen |  |
| AD.restoreTop |  | bean:scrollview | umgezogen (v6/beans/scrollview/bean.js, Schritt 2.5) |  |
| AD.scrollBy |  | bean:keyboardlayoutguide | offen |  |
| AD.scrolled |  | bean:scrollview | offen |  |
| AD.scrollview |  | bean:scrollview | umgezogen (v6/beans/scrollview/bean.js, Schritt 2.5) |  |
| AD.searchCancelHtml |  | bean:searchfield | offen |  |
| AD.searchUnavailableHtml |  | flow | offen |  |
| AD.searchWords |  | bean:searchfield | offen |  |
| AD.segmentedcontrol |  | bean:segmentedcontrol | umgezogen (v6/beans/segmentedcontrol/bean.js, Schritt 2.5) |  |
| AD.setHtml |  | base | offen |  |
| AD.shareFiles |  | port:share | umgezogen (v6/ports/share/port.js, Schritt 2.3) |  |
| AD.shareResultText |  | base | umgezogen (v6/base/shared.js, Schritt 2.3) |  |
| AD.sourcehighlight |  | bean:sourcehighlight | offen |  |
| AD.splitview |  | bean:splitview | umgezogen (v6/beans/splitview/bean.js, Schritt 2.5) |  |
| AD.storage |  | port:storage | offen |  |
| AD.tap |  | bean:keyboardlayoutguide | offen |  |
| AD.thousands |  | base | umgezogen (v6/base/text.js, Schritt 2.1) |  |
| AD.touchedAt |  | bean:highlight | offen |  |
| AD.viewportResized |  | bean:keyboardlayoutguide | offen |  |

## Farben und Maße

| | Titel | Neuer Platz | Stand | Wortlaut |
|---|---|---|---|---|
| --accent |  | styles | offen |  |
| --accent-fill |  | styles | offen |  |
| --accent-ink |  | styles | offen |  |
| --ad-version |  | werkzeug | offen |  |
| --beruehrt |  | styles | offen |  |
| --bg |  | styles | offen |  |
| --btn |  | styles | offen |  |
| --btn-rim |  | styles | offen |  |
| --card |  | styles | offen |  |
| --danger |  | styles | offen |  |
| --danger-fill |  | styles | offen |  |
| --dlg-bg |  | styles | offen |  |
| --dlg-card |  | styles | offen |  |
| --dlg-field |  | styles | offen |  |
| --dlg-frei |  | styles | offen |  |
| --f-body |  | base | offen |  |
| --f-callout |  | base | offen |  |
| --f-caption1 |  | base | offen |  |
| --f-caption2 |  | base | offen |  |
| --f-footnote |  | base | offen |  |
| --f-headline |  | base | offen |  |
| --f-large |  | base | offen |  |
| --f-subhead |  | base | offen |  |
| --f-title1 |  | base | offen |  |
| --f-title2 |  | base | offen |  |
| --f-title3 |  | base | offen |  |
| --fade |  | styles | offen |  |
| --fb |  | base | offen |  |
| --field-line |  | styles | offen |  |
| --focus |  | styles | offen |  |
| --glas-filter |  | styles | offen |  |
| --glas-karte |  | styles | offen |  |
| --glas-knopf |  | styles | offen |  |
| --glas-licht |  | styles | offen |  |
| --gross-bg |  | styles | offen |  |
| --heben |  | styles | offen |  |
| --ink |  | styles | offen |  |
| --k |  | base | offen |  |
| --kachel-bg |  | styles | offen |  |
| --kopf-verlauf |  | styles | offen |  |
| --lh |  | base | offen |  |
| --line |  | styles | offen |  |
| --mark |  | styles | offen |  |
| --mark-cur |  | styles | offen |  |
| --mark-cur-ink |  | styles | offen |  |
| --menu-bg |  | styles | offen |  |
| --muted |  | styles | offen |  |
| --rim-color |  | styles | offen |  |
| --row-hover |  | styles | offen |  |
| --safe-bottom |  | base | offen |  |
| --safe-left |  | base | offen |  |
| --safe-right |  | base | offen |  |
| --safe-top |  | base | offen |  |
| --sel-bg |  | styles | offen |  |
| --shadow-1 |  | styles | offen |  |
| --shadow-2 |  | styles | offen |  |
| --shadow-3 |  | styles | offen |  |
| --shadow-accent |  | styles | offen |  |
| --shadow-accent-2 |  | styles | offen |  |
| --shadow-danger |  | styles | offen |  |
| --shadow-danger-2 |  | styles | offen |  |
| --shadow-line |  | styles | offen |  |
| --shadow-pressed |  | styles | offen |  |
| --shadow-push |  | styles | offen |  |
| --side-w |  | base | offen |  |
| --sw-off |  | styles | offen |  |
| --sw-on |  | styles | offen |  |
| --t-body |  | base | offen |  |
| --t-callout |  | base | offen |  |
| --t-caption1 |  | base | offen |  |
| --t-caption2 |  | base | offen |  |
| --t-footnote |  | base | offen |  |
| --t-headline |  | base | offen |  |
| --t-large |  | base | offen |  |
| --t-subhead |  | base | offen |  |
| --t-title1 |  | base | offen |  |
| --t-title2 |  | base | offen |  |
| --t-title3 |  | base | offen |  |
| --tb-body |  | base | offen |  |
| --tb-footnote |  | base | offen |  |
| --tb-subhead |  | base | offen |  |
| --tb-title3 |  | base | offen |  |
| --th-bg |  | styles | offen |  |
| --th-line |  | styles | offen |  |
| --unten-h |  | bean:keyboardlayoutguide | offen |  |
| --vv-bottom |  | bean:keyboardlayoutguide | offen |  |
| --vv-top |  | bean:keyboardlayoutguide | offen |  |
| --warn |  | styles | offen |  |
| --zebra |  | styles | offen |  |

## Icons

| | Titel | Neuer Platz | Stand | Wortlaut |
|---|---|---|---|---|
| Icon activity |  | base | offen |  |
| Icon arrow-down-to-line |  | base | offen |  |
| Icon arrow-up-to-line |  | base | offen |  |
| Icon ban |  | base | offen |  |
| Icon book-open |  | base | offen |  |
| Icon calendar |  | base | offen |  |
| Icon check |  | base | offen |  |
| Icon chevron-down |  | base | offen |  |
| Icon chevron-left |  | base | offen |  |
| Icon chevron-right |  | base | offen |  |
| Icon chevron-up |  | base | offen |  |
| Icon chevrons-up-down |  | base | offen |  |
| Icon circle-stop |  | base | offen |  |
| Icon ellipsis |  | base | offen |  |
| Icon ellipsis-vertical |  | base | offen |  |
| Icon eye |  | base | offen |  |
| Icon file-code |  | base | offen |  |
| Icon file-text |  | base | offen |  |
| Icon fold-vertical |  | base | offen |  |
| Icon folder-open |  | base | offen |  |
| Icon hand |  | base | offen |  |
| Icon info |  | base | offen |  |
| Icon list-chevrons-up-down |  | base | offen |  |
| Icon list-ordered |  | base | offen |  |
| Icon lock |  | base | offen |  |
| Icon lock-open |  | base | offen |  |
| Icon mic |  | base | offen |  |
| Icon moon |  | base | offen |  |
| Icon panel-left |  | base | offen |  |
| Icon pencil |  | base | offen |  |
| Icon plus |  | base | offen |  |
| Icon rotate-ccw |  | base | offen |  |
| Icon save |  | base | offen |  |
| Icon search |  | base | offen |  |
| Icon settings |  | base | offen |  |
| Icon share |  | base | offen |  |
| Icon sun |  | base | offen |  |
| Icon sun-moon |  | base | offen |  |
| Icon trash |  | base | offen |  |
| Icon wifi |  | base | offen |  |
| Icon wifi-off |  | base | offen |  |
| Icon x |  | base | offen |  |

## CSS-Klassen

| | Titel | Neuer Platz | Stand | Wortlaut |
|---|---|---|---|---|
| .ad-alert |  | bean:alert | offen |  |
| .ad-alert-button |  | bean:alert | offen |  |
| .ad-alert-buttons |  | bean:alert | offen |  |
| .ad-alert-form |  | bean:alert | offen |  |
| .ad-alert-head |  | bean:alert | offen |  |
| .ad-alert-message |  | bean:alert | offen |  |
| .ad-alert-wide |  | bean:alert | offen |  |
| .ad-appearance-dark |  | bean:appearance | offen |  |
| .ad-appearance-reduced-transparency |  | bean:appearance | offen |  |
| .ad-commands-toolbar |  | bean:commands | offen |  |
| .ad-datepicker |  | bean:datepicker | umgezogen (v6/beans/datepicker/bean.css, Schritt 2.5) |  |
| .ad-datepicker-field |  | bean:datepicker | umgezogen (v6/beans/datepicker/bean.css, Schritt 2.5) |  |
| .ad-datepicker-icon |  | bean:datepicker | umgezogen (v6/beans/datepicker/bean.css, Schritt 2.5) |  |
| .ad-decimal |  | bean:decimal | umgezogen (v6/beans/decimal/bean.css, Schritt 2.1) |  |
| .ad-decimal-field |  | bean:decimal | umgezogen (v6/beans/decimal/bean.css, Schritt 2.1) |  |
| .ad-decimal-unit |  | bean:decimal | umgezogen (v6/beans/decimal/bean.css, Schritt 2.1) |  |
| .ad-expansiontooltip |  | bean:expansiontooltip | offen |  |
| .ad-field-clear |  | bean:field | umgezogen (v6/beans/field/bean.css, Schritt 2.5) |  |
| .ad-field-clearable |  | bean:field | umgezogen (v6/beans/field/bean.css, Schritt 2.5) |  |
| .ad-field-invalid |  | bean:field | umgezogen (v6/beans/field/bean.css, Schritt 2.5) |  |
| .ad-guidedform-bar |  | bean:guidedform | offen |  |
| .ad-guidedform-body |  | bean:guidedform | offen |  |
| .ad-guidedform-checks |  | bean:guidedform | offen |  |
| .ad-guidedform-compact |  | bean:guidedform | offen |  |
| .ad-guidedform-foot |  | bean:guidedform | offen |  |
| .ad-guidedform-head |  | bean:guidedform | offen |  |
| .ad-guidedform-icon |  | bean:guidedform | offen |  |
| .ad-guidedform-label |  | bean:guidedform | offen |  |
| .ad-guidedform-list |  | bean:guidedform | offen |  |
| .ad-guidedform-off |  | bean:guidedform | offen |  |
| .ad-guidedform-on |  | bean:guidedform | offen |  |
| .ad-guidedform-plain |  | bean:guidedform | offen |  |
| .ad-guidedform-progress |  | bean:guidedform | offen |  |
| .ad-guidedform-row |  | bean:guidedform | offen |  |
| .ad-guidedform-state |  | bean:guidedform | offen |  |
| .ad-guidedform-step |  | bean:guidedform | offen |  |
| .ad-guidedform-title |  | bean:guidedform | offen |  |
| .ad-guidedform-value |  | bean:guidedform | offen |  |
| .ad-largecontentviewer |  | bean:largecontentviewer | offen |  |
| .ad-navigationbar |  | bean:navigationbar | offen |  |
| .ad-navigationbar-symbol |  | bean:navigationbar | offen |  |
| .ad-navigationbar-title |  | bean:navigationbar | offen |  |
| .ad-navigationbar-trailing |  | bean:navigationbar | offen |  |
| .ad-notice |  | bean:notice | offen |  |
| .ad-notice-buttons |  | bean:notice | offen |  |
| .ad-notice-close |  | bean:notice | offen |  |
| .ad-notice-content |  | bean:notice | offen |  |
| .ad-notice-icon |  | bean:notice | offen |  |
| .ad-notice-text |  | bean:notice | offen |  |
| .ad-pathmonitor-line |  | bean:pathmonitor | offen |  |
| .ad-pathmonitor-toast |  | bean:pathmonitor | offen |  |
| .ad-quicklook |  | bean:quicklook | offen |  |
| .ad-quicklook-page |  | bean:quicklook | offen |  |
| .ad-recentlydeleted-count |  | bean:recentlydeleted | offen |  |
| .ad-recentlydeleted-entry |  | bean:recentlydeleted | offen |  |
| .ad-recentlydeleted-icon |  | bean:recentlydeleted | offen |  |
| .ad-recentlydeleted-note |  | bean:recentlydeleted | offen |  |
| .ad-scrollview-buttons |  | bean:scrollview | umgezogen (v6/beans/scrollview/bean.css, Schritt 2.5) |  |
| .ad-scrollview-fastscroll |  | bean:scrollview | umgezogen (v6/beans/scrollview/bean.css, Schritt 2.5) |  |
| .ad-scrollview-handle |  | bean:scrollview | umgezogen (v6/beans/scrollview/bean.css, Schritt 2.5) |  |
| .ad-scrollview-icon |  | bean:scrollview | umgezogen (v6/beans/scrollview/bean.css, Schritt 2.5) |  |
| .ad-scrollview-label |  | bean:scrollview | umgezogen (v6/beans/scrollview/bean.css, Schritt 2.5) |  |
| .ad-searchfield |  | bean:searchfield | offen |  |
| .ad-searchfield-box |  | bean:searchfield | offen |  |
| .ad-searchfield-cancel |  | bean:searchfield | offen |  |
| .ad-searchfield-clear |  | bean:searchfield | offen |  |
| .ad-searchfield-clear-icon |  | bean:searchfield | offen |  |
| .ad-searchfield-count |  | bean:searchfield | offen |  |
| .ad-searchfield-current |  | bean:searchfield | offen |  |
| .ad-searchfield-icon |  | bean:searchfield | offen |  |
| .ad-searchfield-input |  | bean:searchfield | offen |  |
| .ad-searchfield-navigator |  | bean:searchfield | offen |  |
| .ad-searchfield-status |  | bean:searchfield | offen |  |
| .ad-searchfield-step |  | bean:searchfield | offen |  |
| .ad-segmentedcontrol |  | bean:segmentedcontrol | umgezogen (v6/beans/segmentedcontrol/bean.css, Schritt 2.5) |  |
| .ad-segmentedcontrol-arrow |  | bean:segmentedcontrol | umgezogen (v6/beans/segmentedcontrol/bean.css, Schritt 2.5) |  |
| .ad-segmentedcontrol-row |  | bean:segmentedcontrol | umgezogen (v6/beans/segmentedcontrol/bean.css, Schritt 2.5) |  |
| .ad-segmentedcontrol-scroll |  | bean:segmentedcontrol | umgezogen (v6/beans/segmentedcontrol/bean.css, Schritt 2.5) |  |
| .ad-sidebarlist |  | bean:sidebarlist | offen |  |
| .ad-swipeactions |  | bean:swipeactions | umgezogen (v6/beans/swipeactions/bean.css, Schritt 2.5) |  |
| .ad-swipeactions-action |  | bean:swipeactions | umgezogen (v6/beans/swipeactions/bean.css, Schritt 2.5) |  |
| .ad-swipeactions-actions |  | bean:swipeactions | umgezogen (v6/beans/swipeactions/bean.css, Schritt 2.5) |  |
| .ad-swipeactions-button |  | bean:swipeactions | umgezogen (v6/beans/swipeactions/bean.css, Schritt 2.5) |  |
| .ad-swipeactions-host |  | bean:swipeactions | umgezogen (v6/beans/swipeactions/bean.css, Schritt 2.5) |  |
| .ad-swipeactions-row |  | bean:swipeactions | umgezogen (v6/beans/swipeactions/bean.css, Schritt 2.5) |  |
| .ad-swipeactions-title |  | bean:swipeactions | umgezogen (v6/beans/swipeactions/bean.css, Schritt 2.5) |  |
| .az-n |  | app | offen |  |
| .bar |  | base | offen |  |
| .bbar |  | base | offen |  |
| .bhint |  | flow | offen |  |
| .bnote |  | flow | offen |  |
| .box |  | flow | offen |  |
| .btns |  | bean:presentation | umgezogen (v6/beans/presentation/bean.css, Schritt 2.5) |  |
| .check |  | base | offen |  |
| .chev |  | base | offen |  |
| .chg |  | bean:backup | offen |  |
| .chip |  | bean:segmentedcontrol | umgezogen (v6/beans/segmentedcontrol/bean.css, Schritt 2.5) |  |
| .chips |  | bean:segmentedcontrol | umgezogen (v6/beans/segmentedcontrol/bean.css, Schritt 2.5) |  |
| .current |  | bean:menu | offen |  |
| .danger |  | bean:commands | offen |  |
| .danger-text |  | bean:menu | offen |  |
| .dates |  | bean:datepicker | umgezogen (v6/beans/datepicker/bean.css, Schritt 2.5) |  |
| .destructive |  | bean:commands | offen |  |
| .dl |  | base | offen |  |
| .dlg-body |  | bean:sheet | umgezogen (v6/beans/sheet/bean.css, Schritt 2.5) |  |
| .dlg-foot |  | bean:sheet | umgezogen (v6/beans/sheet/bean.css, Schritt 2.5) |  |
| .dlg-head |  | bean:sheet | umgezogen (v6/beans/sheet/bean.css, Schritt 2.5) |  |
| .docked |  | bean:splitview | umgezogen (v6/beans/splitview/bean.css, Schritt 2.5) |  |
| .dragging |  | bean:scrollview | umgezogen (v6/beans/scrollview/bean.css, Schritt 2.5) |  |
| .emoji-row |  | bean:emojibar | umgezogen (v6/beans/emojibar/bean.css, Schritt 2.5) |  |
| .fade-leading |  | bean:segmentedcontrol | umgezogen (v6/beans/segmentedcontrol/bean.css, Schritt 2.5) |  |
| .fade-trailing |  | bean:segmentedcontrol | umgezogen (v6/beans/segmentedcontrol/bean.css, Schritt 2.5) |  |
| .fazit-box |  | app | offen |  |
| .fill |  | bean:field | umgezogen (v6/beans/field/bean.css, Schritt 2.5) |  |
| .floating |  | bean:scrollview | offen |  |
| .fname |  | bean:sheet | offen |  |
| .fw |  | bean:sheet | offen |  |
| .gleitet |  | bean:scrollview | offen |  |
| .gone |  | bean:emojibar | umgezogen (v6/beans/emojibar/bean.css, Schritt 2.5) |  |
| .grp |  | bean:commands | offen |  |
| .h |  | base | offen |  |
| .halten |  | base | offen |  |
| .has-sub |  | bean:menu | umgezogen (v6/beans/menu/bean.css, Schritt 2.5) |  |
| .head-check |  | bean:sheet | offen |  |
| .head-checks |  | bean:guidedform | offen |  |
| .highlight-fade |  | bean:highlight | offen |  |
| .highlighted |  | bean:highlight | offen |  |
| .hint |  | base | offen |  |
| .hl |  | bean:sheet | umgezogen (v6/beans/sheet/bean.css, Schritt 2.5) |  |
| .hr |  | bean:sheet | umgezogen (v6/beans/sheet/bean.css, Schritt 2.5) |  |
| .ic |  | base | offen |  |
| .ict |  | base | offen |  |
| .idle |  | bean:scrollview | umgezogen (v6/beans/scrollview/bean.css, Schritt 2.5) |  |
| .ilist |  | flow | offen |  |
| .irow |  | flow | offen |  |
| .k |  | base | offen |  |
| .klein |  | base | offen |  |
| .kv |  | app | offen |  |
| .l |  | base | offen |  |
| .layer |  | bean:menu | umgezogen (v6/beans/menu/bean.css, Schritt 2.5) |  |
| .lcount |  | bean:sidebarlist | offen |  |
| .leading |  | bean:segmentedcontrol | umgezogen (v6/beans/segmentedcontrol/bean.css, Schritt 2.5) |  |
| .leer |  | bean:field | umgezogen (v6/beans/field/bean.css, Schritt 2.5) |  |
| .leer-knopf |  | flow | offen |  |
| .lift-layer |  | bean:longpress | umgezogen (v6/beans/longpress/bean.css, Schritt 2.5) |  |
| .lifted |  | bean:longpress | umgezogen (v6/beans/longpress/bean.css, Schritt 2.5) |  |
| .line |  | base | offen |  |
| .link |  | bean:swipeactions | offen |  |
| .live-region |  | bean:liveregion | offen |  |
| .ln |  | app | offen |  |
| .locked |  | bean:scrollview | umgezogen (v6/beans/scrollview/bean.css, Schritt 2.5) |  |
| .ltitle |  | bean:sidebarlist | offen |  |
| .menu |  | bean:menu | umgezogen (v6/beans/menu/bean.css, Schritt 2.5) |  |
| .mi |  | bean:menu | umgezogen (v6/beans/menu/bean.css, Schritt 2.5) |  |
| .mic |  | base | offen |  |
| .mid |  | bean:sheet | umgezogen (v6/beans/sheet/bean.css, Schritt 2.5) |  |
| .mit-loch |  | bean:menu | umgezogen (v6/beans/menu/bean.css, Schritt 2.5) |  |
| .muted |  | base | offen |  |
| .natsw |  | bean:sidebarlist | offen |  |
| .nav-faehrt |  | bean:splitview | umgezogen (v6/beans/splitview/bean.css, Schritt 2.5) |  |
| .nav-fest |  | bean:splitview | umgezogen (v6/beans/splitview/bean.css, Schritt 2.5) |  |
| .nav-schiebt |  | bean:splitview | umgezogen (v6/beans/splitview/bean.css, Schritt 2.5) |  |
| .nav-schleier |  | bean:splitview | umgezogen (v6/beans/splitview/bean.css, Schritt 2.5) |  |
| .nav-seite |  | bean:splitview | umgezogen (v6/beans/splitview/bean.css, Schritt 2.5) |  |
| .nav-zieht |  | bean:splitview | umgezogen (v6/beans/splitview/bean.css, Schritt 2.5) |  |
| .note |  | base | offen |  |
| .off |  | base | offen |  |
| .ok |  | base | offen |  |
| .on |  | base | offen |  |
| .page |  | bean:quicklook | offen |  |
| .pair |  | base | offen |  |
| .phone |  | bean:splitview | umgezogen (v6/beans/splitview/bean.css, Schritt 2.5) |  |
| .pnav-head |  | bean:splitview | umgezogen (v6/beans/splitview/bean.css, Schritt 2.5) |  |
| .pop |  | bean:menu | umgezogen (v6/beans/menu/bean.css, Schritt 2.5) |  |
| .primary |  | bean:commands | offen |  |
| .red |  | bean:commands | offen |  |
| .reset |  | bean:scrollview | offen |  |
| .rolle |  | bean:scrollview | umgezogen (v6/beans/scrollview/bean.css, Schritt 2.5) |  |
| .round |  | bean:commands | offen |  |
| .rt |  | base | offen |  |
| .runter |  | bean:keyboardlayoutguide | offen |  |
| .saved |  | bean:guidedform | offen |  |
| .schalter |  | bean:menu | umgezogen (v6/beans/menu/bean.css, Schritt 2.5) |  |
| .schleier |  | bean:sheet | offen |  |
| .schleier-loch |  | bean:menu | umgezogen (v6/beans/menu/bean.css, Schritt 2.5) |  |
| .searchbox |  | bean:searchfield | offen |  |
| .sep |  | bean:menu | umgezogen (v6/beans/menu/bean.css, Schritt 2.5) |  |
| .sheet-dragging |  | bean:sheet | umgezogen (v6/beans/sheet/bean.css, Schritt 2.5) |  |
| .sheet-ghost |  | bean:sheet | umgezogen (v6/beans/sheet/bean.css, Schritt 2.5) |  |
| .sheet-open |  | bean:sheet | umgezogen (v6/beans/sheet/bean.css, Schritt 2.5) |  |
| .sheet-scrim |  | bean:sheet | umgezogen (v6/beans/sheet/bean.css, Schritt 2.5) |  |
| .side-foot |  | bean:sidebarlist | offen |  |
| .side-head |  | bean:sidebarlist | offen |  |
| .side-list |  | bean:sidebarlist | offen |  |
| .side-row |  | bean:sidebarlist | offen |  |
| .side-sec |  | bean:sidebarlist | offen |  |
| .spacer |  | base | offen |  |
| .step |  | bean:guidedform | offen |  |
| .step-head |  | bean:guidedform | offen |  |
| .step-num |  | bean:guidedform | offen |  |
| .strip |  | bean:segmentedcontrol | umgezogen (v6/beans/segmentedcontrol/bean.css, Schritt 2.5) |  |
| .sub |  | bean:menu | umgezogen (v6/beans/menu/bean.css, Schritt 2.5) |  |
| .submenu |  | bean:menu | umgezogen (v6/beans/menu/bean.css, Schritt 2.5) |  |
| .suche |  | bean:searchfield | offen |  |
| .sw |  | base | offen |  |
| .swlist |  | base | offen |  |
| .sym |  | base | offen |  |
| .t |  | base | offen |  |
| .table-wrap |  | bean:quicklook | offen |  |
| .tap-target |  | bean:highlight | offen |  |
| .tastatur |  | bean:keyboardlayoutguide | offen |  |
| .tick |  | bean:menu | umgezogen (v6/beans/menu/bean.css, Schritt 2.5) |  |
| .tile |  | bean:presentation | umgezogen (v6/beans/presentation/bean.css, Schritt 2.5) |  |
| .tiles |  | bean:presentation | umgezogen (v6/beans/presentation/bean.css, Schritt 2.5) |  |
| .titled |  | bean:sidebarlist | offen |  |
| .trailing |  | bean:segmentedcontrol | umgezogen (v6/beans/segmentedcontrol/bean.css, Schritt 2.5) |  |
| .ts-ax |  | bean:scrollview | umgezogen (v6/beans/scrollview/bean.js, Schritt 2.5) |  |
| .ts-gross |  | bean:scrollview | umgezogen (v6/beans/scrollview/bean.js, Schritt 2.5) |  |
| .ts-um |  | bean:scrollview | umgezogen (v6/beans/scrollview/bean.js, Schritt 2.5) |  |
| .ttl |  | base | offen |  |
| .txt |  | base | offen |  |
| .unavailable |  | flow | offen |  |
| .up |  | base | offen |  |
| .v |  | base | offen |  |
| .val |  | bean:menu | umgezogen (v6/beans/menu/bean.css, Schritt 2.5) |  |
| .visible |  | base | offen |  |
| .w |  | base | offen |  |
| .warn |  | base | offen |  |
| .wide |  | bean:sheet | umgezogen (v6/beans/sheet/bean.css, Schritt 2.5) |  |
| .wischt |  | bean:segmentedcontrol | umgezogen (v6/beans/segmentedcontrol/bean.css, Schritt 2.5) |  |
| .word |  | app | offen |  |
| .wrap |  | bean:swipeactions | umgezogen (v6/beans/swipeactions/bean.css, Schritt 2.5) |  |
| .zu-geist |  | bean:menu | umgezogen (v6/beans/menu/bean.css, Schritt 2.5) |  |

## Sichtbare Texte

| | Titel | Neuer Platz | Stand | Wortlaut |
|---|---|---|---|---|
| Text AppDesign: 1 Tag |  | texts | offen |  |
| Text AppDesign: Abbrechen |  | texts | offen |  |
| Text AppDesign: Abgeglichen am: |  | texts | offen |  |
| Text AppDesign: Abgleichbericht |  | texts | offen |  |
| Text AppDesign: Abgleichbericht anzeigen |  | texts | offen |  |
| Text AppDesign: Abgleichbericht {} {} |  | texts | offen |  |
| Text AppDesign: Abgleichen |  | texts | offen |  |
| Text AppDesign: AbortError |  | texts | offen |  |
| Text AppDesign: Alle Daten auf diesem {} werden durch das Backup ersetzt.{} |  | texts | offen |  |
| Text AppDesign: Alles war schon auf dem gleichen Stand. |  | texts | offen |  |
| Text AppDesign: Ans Ende |  | texts | offen |  |
| Text AppDesign: ArrowDown |  | texts | offen |  |
| Text AppDesign: ArrowLeft |  | texts | offen |  |
| Text AppDesign: ArrowRight |  | texts | offen |  |
| Text AppDesign: ArrowUp |  | texts | offen |  |
| Text AppDesign: Auf diesem {} |  | texts | offen |  |
| Text AppDesign: Auf diesem {} gelöscht, im Backup vom {} noch vorhanden: |  | texts | offen |  |
| Text AppDesign: Auf diesem {} hat sich etwas geändert – Einzelheiten im Abgleichbericht. |  | texts | offen |  |
| Text AppDesign: Auf diesem {} hat sich nichts geändert – Hinweise im Abgleichbericht. |  | texts | offen |  |
| Text AppDesign: Auf diesem {} neuer als im Backup – bleibt so |  | texts | offen |  |
| Text AppDesign: Auf {} gelöscht, auf diesem {} danach noch geändert: |  | texts | offen |  |
| Text AppDesign: Auf {} gelöscht, auf diesem {} gesperrt: |  | texts | offen |  |
| Text AppDesign: Auf {} gesperrt, auf diesem {} gelöscht: |  | texts | offen |  |
| Text AppDesign: Automatisch |  | texts | offen |  |
| Text AppDesign: Automatisch gespeichert um {} |  | texts | offen |  |
| Text AppDesign: Backup |  | texts | offen |  |
| Text AppDesign: Backup erstellen |  | texts | offen |  |
| Text AppDesign: Backup laden |  | texts | offen |  |
| Text AppDesign: Backup vom |  | texts | offen |  |
| Text AppDesign: Backup: |  | texts | offen |  |
| Text AppDesign: Bewegung normal |  | texts | offen |  |
| Text AppDesign: Bewegung reduziert |  | texts | offen |  |
| Text AppDesign: DOMContentLoaded |  | texts | offen |  |
| Text AppDesign: Damit das {} diesen Stand bekommt: hier ‚Backup erstellen‘, dort ‚Backup laden‘ → ‚Abgleichen‘. |  | texts | offen |  |
| Text AppDesign: Darstellung |  | texts | offen |  |
| Text AppDesign: Darunter 1 gesperrt{} {}. |  | texts | offen |  |
| Text AppDesign: Darunter {} gesperrte {}. |  | texts | offen |  |
| Text AppDesign: Daten nicht lesbar |  | texts | offen |  |
| Text AppDesign: Der Speicher ist voll oder nicht verfügbar. Bitte ein Backup erstellen. |  | texts | offen |  |
| Text AppDesign: Die App arbeitet weiter; alles bleibt auf diesem Gerät. |  | texts | offen |  |
| Text AppDesign: Die Datei ist kein Backup (kein lesbarer Inhalt). |  | texts | offen |  |
| Text AppDesign: Die Datei ist kein Backup dieser App. |  | texts | offen |  |
| Text AppDesign: Die Daten bleiben in Safari gespeichert, solange {} auf dem Home-Bildschirm nicht entfernt wird. |  | texts | offen |  |
| Text AppDesign: Die Änderungen in diesem Fenster gehen verloren. |  | texts | offen |  |
| Text AppDesign: Dienstag |  | texts | offen |  |
| Text AppDesign: Dieser Eintrag |  | texts | offen |  |
| Text AppDesign: Donnerstag |  | texts | offen |  |
| Text AppDesign: Dort über ‚Teilen‘ → ‚In Dateien sichern‘ als PDF ablegen. |  | texts | offen |  |
| Text AppDesign: Drucken-Menü geöffnet für{} |  | texts | offen |  |
| Text AppDesign: Du bist offline |  | texts | offen |  |
| Text AppDesign: Du bist offline. Die App arbeitet weiter; alles bleibt auf diesem Gerät. |  | texts | offen |  |
| Text AppDesign: Du findest die Datei in der Dateien-App unter ‚Downloads‘. |  | texts | offen |  |
| Text AppDesign: Dunkel |  | texts | offen |  |
| Text AppDesign: Ein Teil der gespeicherten Daten konnte nicht gelesen werden. Eine Kopie bleibt auf diesem Gerät erhalten. Bitte dein letztes Backup laden. |  | texts | offen |  |
| Text AppDesign: Eingabe löschen |  | texts | offen |  |
| Text AppDesign: Eintrag |  | texts | offen |  |
| Text AppDesign: Einträge |  | texts | offen |  |
| Text AppDesign: Einträgen |  | texts | offen |  |
| Text AppDesign: End |  | texts | offen |  |
| Text AppDesign: Endgültig löschen |  | texts | offen |  |
| Text AppDesign: Enter |  | texts | offen |  |
| Text AppDesign: Entfernen |  | texts | offen |  |
| Text AppDesign: Ergebnis: |  | texts | offen |  |
| Text AppDesign: Ersetzen |  | texts | offen |  |
| Text AppDesign: Erstellt mit {} am {} |  | texts | offen |  |
| Text AppDesign: Escape |  | texts | offen |  |
| Text AppDesign: Feld |  | texts | offen |  |
| Text AppDesign: Fertig |  | texts | offen |  |
| Text AppDesign: Fokus weg |  | texts | offen |  |
| Text AppDesign: Freitag |  | texts | offen |  |
| Text AppDesign: Für Claude: Bewegungen aufzeichnen |  | texts | offen |  |
| Text AppDesign: Geführt erfassen |  | texts | offen |  |
| Text AppDesign: Gelöscht am {} · {} |  | texts | offen |  |
| Text AppDesign: Gelöscht am {} – wird {} endgültig gelöscht. |  | texts | offen |  |
| Text AppDesign: Gelöschte {} bleiben hier {} Tage. Danach werden sie endgültig gelöscht. |  | texts | offen |  |
| Text AppDesign: Geändert am |  | texts | offen |  |
| Text AppDesign: Glas |  | texts | offen |  |
| Text AppDesign: Grenze erreicht |  | texts | offen |  |
| Text AppDesign: HTML |  | texts | offen |  |
| Text AppDesign: Hell |  | texts | offen |  |
| Text AppDesign: Hinweis ausblenden |  | texts | offen |  |
| Text AppDesign: Hinweise |  | texts | offen |  |
| Text AppDesign: Home |  | texts | offen |  |
| Text AppDesign: Home-Bildschirm |  | texts | offen |  |
| Text AppDesign: Im Backup |  | texts | offen |  |
| Text AppDesign: Im Drucken-Menü Teilen, dann ‚In Dateien sichern‘ |  | texts | offen |  |
| Text AppDesign: Im Teilen-Menü ‚In Dateien sichern‘ wählen |  | texts | offen |  |
| Text AppDesign: Keine Treffer |  | texts | offen |  |
| Text AppDesign: Keine Treffer für ‚{}‘ |  | texts | offen |  |
| Text AppDesign: Keine – hier hat sich nichts geändert. |  | texts | offen |  |
| Text AppDesign: Konnte nicht übergeben werden:{} |  | texts | offen |  |
| Text AppDesign: Kontrast erhöht |  | texts | offen |  |
| Text AppDesign: Kontrast normal |  | texts | offen |  |
| Text AppDesign: Kopfzeile |  | texts | offen |  |
| Text AppDesign: Letztes Backup erstellt am {} |  | texts | offen |  |
| Text AppDesign: Löschen |  | texts | offen |  |
| Text AppDesign: Löschen widerrufen |  | texts | offen |  |
| Text AppDesign: Messung beenden und teilen |  | texts | offen |  |
| Text AppDesign: Messung starten |  | texts | offen |  |
| Text AppDesign: Mittwoch |  | texts | offen |  |
| Text AppDesign: Montag |  | texts | offen |  |
| Text AppDesign: Nach oben |  | texts | offen |  |
| Text AppDesign: Neu |  | texts | offen |  |
| Text AppDesign: Neu laden |  | texts | offen |  |
| Text AppDesign: Neue Version |  | texts | offen |  |
| Text AppDesign: Neue Version wird geladen |  | texts | offen |  |
| Text AppDesign: Neue Version. {} {} ist bereit. |  | texts | offen |  |
| Text AppDesign: Noch kein Backup erstellt. |  | texts | offen |  |
| Text AppDesign: Nächster Treffer |  | texts | offen |  |
| Text AppDesign: PDF |  | texts | offen |  |
| Text AppDesign: PDF (mit iOS 27 zurzeit nicht möglich) |  | texts | offen |  |
| Text AppDesign: Ränder {}/{}/{}/{} |  | texts | offen |  |
| Text AppDesign: Safari |  | texts | offen |  |
| Text AppDesign: Safari kann die Daten bei Speichermangel löschen – bitte regelmäßig ein Backup erstellen. |  | texts | offen |  |
| Text AppDesign: Samstag |  | texts | offen |  |
| Text AppDesign: Schließen |  | texts | offen |  |
| Text AppDesign: Schnell rollen |  | texts | offen |  |
| Text AppDesign: Schreibweise prüfen oder nach etwas anderem suchen. |  | texts | offen |  |
| Text AppDesign: Schritt {} von {} |  | texts | offen |  |
| Text AppDesign: Schritt {} von {}, {} |  | texts | offen |  |
| Text AppDesign: Seitenleiste ausblenden |  | texts | offen |  |
| Text AppDesign: Seitenleiste einblenden |  | texts | offen |  |
| Text AppDesign: Smileys |  | texts | offen |  |
| Text AppDesign: Sonntag |  | texts | offen |  |
| Text AppDesign: Speichern fehlgeschlagen |  | texts | offen |  |
| Text AppDesign: Standard-Smileys wiederherstellen |  | texts | offen |  |
| Text AppDesign: Standard-Smileys wiederherstellen und alle Zähler auf null setzen? |  | texts | offen |  |
| Text AppDesign: Suche beenden |  | texts | offen |  |
| Text AppDesign: Suche löschen |  | texts | offen |  |
| Text AppDesign: Suchen |  | texts | offen |  |
| Text AppDesign: Tab |  | texts | offen |  |
| Text AppDesign: Tag |  | texts | offen |  |
| Text AppDesign: Tage |  | texts | offen |  |
| Text AppDesign: Teilen |  | texts | offen |  |
| Text AppDesign: Teilen-Menü abgebrochen – nicht gespeichert:{} |  | texts | offen |  |
| Text AppDesign: Teilen-Menü abgeschlossen für{} |  | texts | offen |  |
| Text AppDesign: Text {} {} |  | texts | offen |  |
| Text AppDesign: Titel |  | texts | offen |  |
| Text AppDesign: Treffer {} von {} |  | texts | offen |  |
| Text AppDesign: V-3 Cursor {} {} |  | texts | offen |  |
| Text AppDesign: Vom Gerät |  | texts | offen |  |
| Text AppDesign: Vorher |  | texts | offen |  |
| Text AppDesign: Voriger Treffer |  | texts | offen |  |
| Text AppDesign: Vorschau |  | texts | offen |  |
| Text AppDesign: W-4 {} Fokus selbst |  | texts | offen |  |
| Text AppDesign: Weiter |  | texts | offen |  |
| Text AppDesign: Weiter bearbeiten |  | texts | offen |  |
| Text AppDesign: Wenn du ‚In Dateien sichern‘ gewählt hast, liegt die Datei im gewählten Ordner. |  | texts | offen |  |
| Text AppDesign: Wieder online |  | texts | offen |  |
| Text AppDesign: Wiederherstellen |  | texts | offen |  |
| Text AppDesign: Wird geladen:{} |  | texts | offen |  |
| Text AppDesign: Zuletzt gelöscht |  | texts | offen |  |
| Text AppDesign: Zurück |  | texts | offen |  |
| Text AppDesign: Zurücksetzen |  | texts | offen |  |
| Text AppDesign: Zusatz |  | texts | offen |  |
| Text AppDesign: abgebrochen vor der entscheidung |  | texts | offen |  |
| Text AppDesign: abgebrochen weg {} |  | texts | offen |  |
| Text AppDesign: alert: dialog fehlt |  | texts | offen |  |
| Text AppDesign: andere Gerät |  | texts | offen |  |
| Text AppDesign: anderen Gerät |  | texts | offen |  |
| Text AppDesign: autosave: sheet, value oder save fehlt |  | texts | offen |  |
| Text AppDesign: commands: Kennung ‚{}‘ fehlt oder kommt doppelt vor |  | texts | offen |  |
| Text AppDesign: commands: unbekannter Befehl ‚{}‘ |  | texts | offen |  |
| Text AppDesign: commands: unbekanntes Menü ‚{}‘ |  | texts | offen |  |
| Text AppDesign: dateformatter: style ‚{}‘ gibt es nicht |  | texts | offen |  |
| Text AppDesign: datepicker: element fehlt |  | texts | offen |  |
| Text AppDesign: decimal: element fehlt |  | texts | offen |  |
| Text AppDesign: dem anderen Gerät |  | texts | offen |  |
| Text AppDesign: dem anderen {} |  | texts | offen |  |
| Text AppDesign: die App |  | texts | offen |  |
| Text AppDesign: emojibar: element, defaults, usage oder hidden fehlt |  | texts | offen |  |
| Text AppDesign: field: Hörer nach Menüs und Fenstern |  | texts | offen |  |
| Text AppDesign: geändert am {}{} |  | texts | offen |  |
| Text AppDesign: guidedform: form mit .dlg-head und .dlg-body oder pages fehlt |  | texts | offen |  |
| Text AppDesign: iPad hoch text |  | texts | offen |  |
| Text AppDesign: iPad hoch ziffern |  | texts | offen |  |
| Text AppDesign: iPad quer text |  | texts | offen |  |
| Text AppDesign: iPad quer ziffern |  | texts | offen |  |
| Text AppDesign: iPhone hoch text |  | texts | offen |  |
| Text AppDesign: iPhone hoch ziffern |  | texts | offen |  |
| Text AppDesign: iPhone quer text |  | texts | offen |  |
| Text AppDesign: iPhone quer ziffern |  | texts | offen |  |
| Text AppDesign: ic: unbekanntes Symbol ‚{}‘ |  | texts | offen |  |
| Text AppDesign: in 1 Tag |  | texts | offen |  |
| Text AppDesign: in {} Tagen |  | texts | offen |  |
| Text AppDesign: kein kandidat{} |  | texts | offen |  |
| Text AppDesign: klick unterdrückt {} (Feld {}) |  | texts | offen |  |
| Text AppDesign: longpress: element fehlt |  | texts | offen |  |
| Text AppDesign: navigationbar: root fehlt |  | texts | offen |  |
| Text AppDesign: navigationbar: trailingItems ohne commands |  | texts | offen |  |
| Text AppDesign: neu fokussiert {}{} |  | texts | offen |  |
| Text AppDesign: noch 1 Tag |  | texts | offen |  |
| Text AppDesign: noch {} Tage |  | texts | offen |  |
| Text AppDesign: notice: element fehlt |  | texts | offen |  |
| Text AppDesign: nur hier vorhanden |  | texts | offen |  |
| Text AppDesign: ohne Stapel |  | texts | offen |  |
| Text AppDesign: platz weg {} |  | texts | offen |  |
| Text AppDesign: platz weg {} (Tastatur zu) |  | texts | offen |  |
| Text AppDesign: presentation: Menü ‚{}‘ ohne commands |  | texts | offen |  |
| Text AppDesign: presentation: ein Untermenü nur aus einem Menü (H-2) |  | texts | offen |  |
| Text AppDesign: presentation: replace nur für das offene Fenster des Stapels |  | texts | offen |  |
| Text AppDesign: presentation: unbekannte Art ‚{}‘ |  | texts | offen |  |
| Text AppDesign: recentlydeleted: root fehlt |  | texts | offen |  |
| Text AppDesign: scrollview: Teile für andere Bausteine von ui.js |  | texts | offen |  |
| Text AppDesign: searchfield: root fehlt |  | texts | offen |  |
| Text AppDesign: segmentedcontrol: keine Schaltfläche mit data-{} |  | texts | offen |  |
| Text AppDesign: sidebarlist: element oder items fehlt |  | texts | offen |  |
| Text AppDesign: sourcehighlight: root fehlt |  | texts | offen |  |
| Text AppDesign: splitview: es gibt schon ein Exemplar (ein Exemplar je Seite, AD.splitview) |  | texts | offen |  |
| Text AppDesign: splitview: primary und secondary fehlen |  | texts | offen |  |
| Text AppDesign: storage: key fehlt |  | texts | offen |  |
| Text AppDesign: swipeactions: shortTitle für ‚{}‘ fehlt |  | texts | offen |  |
| Text AppDesign: textview: textarea fehlt |  | texts | offen |  |
| Text AppDesign: validation: root, rules, message oder text fehlt |  | texts | offen |  |
| Text AppDesign: vom {}, erstellt am {} |  | texts | offen |  |
| Text AppDesign: zurück gefedert |  | texts | offen |  |
| Text AppDesign: zurück gefedert {} |  | texts | offen |  |
| Text AppDesign: {} (gelöscht am {}) |  | texts | offen |  |
| Text AppDesign: {} Tage |  | texts | offen |  |
| Text AppDesign: {} Treffer |  | texts | offen |  |
| Text AppDesign: {} auf diesem {} |  | texts | offen |  |
| Text AppDesign: {} aus der Schnellauswahl entfernen? |  | texts | offen |  |
| Text AppDesign: {} die Daten auf diesem {} (zuletzt geändert am {}). |  | texts | offen |  |
| Text AppDesign: {} ist gelöscht. |  | texts | offen |  |
| Text AppDesign: {} {} Zurückholen in ‚Zuletzt gelöscht‘ → ‚Wiederherstellen‘ (noch {}). |  | texts | offen |  |
| Text AppDesign: {} {} Zurückholen nur mit ‚Backup laden‘ → ‚Ersetzen‘ (ersetzt alle Daten auf diesem {}). |  | texts | offen |  |
| Text AppDesign: {} · Version {}{} · AppDesign {} |  | texts | offen |  |
| Text AppDesign: {} · {}:{} · {} Zeilen |  | texts | offen |  |
| Text AppDesign: {}, Übersicht zeigen |  | texts | offen |  |
| Text AppDesign: {}Backup erstellen |  | texts | offen |  |
| Text AppDesign: {}Offline – alles bleibt auf diesem Gerät |  | texts | offen |  |
| Text AppDesign: {}Strip |  | texts | offen |  |
| Text AppDesign: · erstellt am {} |  | texts | offen |  |
| Text AppDesign: Änderungen auf diesem {} |  | texts | offen |  |
| Text AppDesign: Änderungen verwerfen |  | texts | offen |  |
| Text AppDesign: Übersicht |  | texts | offen |  |
| Text AppDesign: Übersicht schließen |  | texts | offen |  |
| Text AppDesign: Überspringen |  | texts | offen |  |
| Text AppDesign: Ω Backup {} {}.json |  | texts | offen |  |
| Text AppDesign: ‚{}‘ endgültig löschen? Das kann nicht rückgängig gemacht werden. |  | texts | offen |  |
| Text AppDesign: ‚{}‘ nach ‚Zuletzt gelöscht‘ verschoben |  | texts | offen |  |
| Text AppDesign: ⚠️ Die Datei konnte nicht gelesen werden. |  | texts | offen |  |
| Text AppDesign: ⚠️ {} {} braucht AppDesign {}, geladen ist {}. |  | texts | offen |  |
| Text AppDesign: ✅ Abgeglichen mit dem Backup {}({}). |  | texts | offen |  |
| Text AppDesign: 💾 Denk daran, auch ein Backup zu erstellen. |  | texts | offen |  |
| Text Reiselogbuch: 1 Eintrag |  | texts | offen |  |
| Text Reiselogbuch: Alle Tage |  | texts | offen |  |
| Text Reiselogbuch: Alle Tage zeigen |  | texts | offen |  |
| Text Reiselogbuch: Am Vortag ist noch kein Quartier eingetragen. |  | texts | offen |  |
| Text Reiselogbuch: Ausgabe |  | texts | offen |  |
| Text Reiselogbuch: Ausgabe {} |  | texts | offen |  |
| Text Reiselogbuch: Ausgabe {} erstellt am {} |  | texts | offen |  |
| Text Reiselogbuch: Ausgeblendete Spalten fehlen in den Tageskacheln, in der Tageserfassung und in der Ausgabe. Vorhandene Einträge bleiben erhalten. |  | texts | offen |  |
| Text Reiselogbuch: Beginn |  | texts | offen |  |
| Text Reiselogbuch: Besichtigung |  | texts | offen |  |
| Text Reiselogbuch: Besichtigung … |  | texts | offen |  |
| Text Reiselogbuch: Bis |  | texts | offen |  |
| Text Reiselogbuch: Bitte Beginn und Ende der Reise wählen. |  | texts | offen |  |
| Text Reiselogbuch: Bitte Reiseteilnehmer eingeben. |  | texts | offen |  |
| Text Reiselogbuch: Bitte einen Reisetitel eingeben. |  | texts | offen |  |
| Text Reiselogbuch: Bitte mindestens ein Reisemittel wählen. |  | texts | offen |  |
| Text Reiselogbuch: Bus |  | texts | offen |  |
| Text Reiselogbuch: Die Spalten ‚Tag‘ und ‚Verlauf‘ werden immer angezeigt. |  | texts | offen |  |
| Text Reiselogbuch: Dieses Reiselogbuch |  | texts | offen |  |
| Text Reiselogbuch: Dieses Reiselogbuch ist gesperrt. |  | texts | offen |  |
| Text Reiselogbuch: Ein neues mit ‚plus‘ in der Seitenleiste anlegen. |  | texts | offen |  |
| Text Reiselogbuch: Eine Zeile pro Lokal: Smileys, Name – Kommentar |  | texts | offen |  |
| Text Reiselogbuch: Einstellen |  | texts | offen |  |
| Text Reiselogbuch: Ende |  | texts | offen |  |
| Text Reiselogbuch: Entsperren |  | texts | offen |  |
| Text Reiselogbuch: Es lässt sich lesen und ausgeben, aber nicht ändern oder löschen. |  | texts | offen |  |
| Text Reiselogbuch: Es werden nur erfasste Tage gezeigt. |  | texts | offen |  |
| Text Reiselogbuch: Essen und Trinken |  | texts | offen |  |
| Text Reiselogbuch: Fahrrad |  | texts | offen |  |
| Text Reiselogbuch: Fazit |  | texts | offen |  |
| Text Reiselogbuch: Flugzeug |  | texts | offen |  |
| Text Reiselogbuch: Folgetag |  | texts | offen |  |
| Text Reiselogbuch: Format: ‚🕛😋 Hard Rock Café – Steak war super‘. Der Name wird zum Link in Google Maps (mit dem Ort des Quartiers). ‚keinen Google-Maps Link‘ gilt für die Zeile, in der du gerade schreibst (markiert mit ⊘). |  | texts | offen |  |
| Text Reiselogbuch: Freetour |  | texts | offen |  |
| Text Reiselogbuch: Freetour … |  | texts | offen |  |
| Text Reiselogbuch: Fuß |  | texts | offen |  |
| Text Reiselogbuch: Gegangene Kilometer |  | texts | offen |  |
| Text Reiselogbuch: Gesamtausgaben |  | texts | offen |  |
| Text Reiselogbuch: Gesperrt |  | texts | offen |  |
| Text Reiselogbuch: Google-Maps-Link |  | texts | offen |  |
| Text Reiselogbuch: Günstigste Quartiere |  | texts | offen |  |
| Text Reiselogbuch: In allen suchen |  | texts | offen |  |
| Text Reiselogbuch: Keine Treffer |  | texts | offen |  |
| Text Reiselogbuch: Konfiguration Tabellenspalten |  | texts | offen |  |
| Text Reiselogbuch: Leihwagen |  | texts | offen |  |
| Text Reiselogbuch: Leiste nach links/rechts wischen für weitere Smileys. Lange drücken entfernt einen Smiley aus der Leiste. ↺ stellt die Standard-Smileys wieder her. Weitere Smileys über die Emoji-Taste der Tastatur. |  | texts | offen |  |
| Text Reiselogbuch: Löschen |  | texts | offen |  |
| Text Reiselogbuch: Mehr |  | texts | offen |  |
| Text Reiselogbuch: Nacht |  | texts | offen |  |
| Text Reiselogbuch: Neues Reiselogbuch |  | texts | offen |  |
| Text Reiselogbuch: Noch kein Reiselogbuch |  | texts | offen |  |
| Text Reiselogbuch: Noch keine Tage erfasst |  | texts | offen |  |
| Text Reiselogbuch: Noch keine Tage erfasst. |  | texts | offen |  |
| Text Reiselogbuch: Nur erfasste Tage |  | texts | offen |  |
| Text Reiselogbuch: Nächte |  | texts | offen |  |
| Text Reiselogbuch: Ort |  | texts | offen |  |
| Text Reiselogbuch: Ort für Google Maps |  | texts | offen |  |
| Text Reiselogbuch: Ort für Google Maps, z. B. Cairns, Australien |  | texts | offen |  |
| Text Reiselogbuch: Preis |  | texts | offen |  |
| Text Reiselogbuch: Preis der Quartiere erfassen |  | texts | offen |  |
| Text Reiselogbuch: Quartier |  | texts | offen |  |
| Text Reiselogbuch: Quartier wie Vortag |  | texts | offen |  |
| Text Reiselogbuch: Quartiere |  | texts | offen |  |
| Text Reiselogbuch: Quartierkosten |  | texts | offen |  |
| Text Reiselogbuch: Quartierliste |  | texts | offen |  |
| Text Reiselogbuch: Quartierliste am Ende der Ausgabe: alle Quartiere mit Zeitraum, Anzahl Nächte und Maps-Link. Preis: Feld beim Quartier, Spalte ‚Preis‘ in der Quartierliste und Quartierkosten in der Statistik. Nur mit Spalte Quartier. |  | texts | offen |  |
| Text Reiselogbuch: Quartierliste in der Ausgabe |  | texts | offen |  |
| Text Reiselogbuch: Reise beendet · {} {} |  | texts | offen |  |
| Text Reiselogbuch: Reise beginnt in {} {} |  | texts | offen |  |
| Text Reiselogbuch: Reiselogbuch |  | texts | offen |  |
| Text Reiselogbuch: Reiselogbuch einstellen |  | texts | offen |  |
| Text Reiselogbuch: Reiselogbuch entsperren |  | texts | offen |  |
| Text Reiselogbuch: Reiselogbuch löschen |  | texts | offen |  |
| Text Reiselogbuch: Reiselogbuch sperren |  | texts | offen |  |
| Text Reiselogbuch: Reiselogbuch {} |  | texts | offen |  |
| Text Reiselogbuch: Reiselogbuch {} {} {} |  | texts | offen |  |
| Text Reiselogbuch: Reiselogbuch – {} |  | texts | offen |  |
| Text Reiselogbuch: Reiselogbücher |  | texts | offen |  |
| Text Reiselogbuch: Reiselogbüchern |  | texts | offen |  |
| Text Reiselogbuch: Reisemittel |  | texts | offen |  |
| Text Reiselogbuch: Reisemittel: |  | texts | offen |  |
| Text Reiselogbuch: Reisetage |  | texts | offen |  |
| Text Reiselogbuch: Reiseteilnehmer |  | texts | offen |  |
| Text Reiselogbuch: Reiseteilnehmer: |  | texts | offen |  |
| Text Reiselogbuch: Reisetitel |  | texts | offen |  |
| Text Reiselogbuch: Reisezeitraum |  | texts | offen |  |
| Text Reiselogbuch: Reisezeitraum: |  | texts | offen |  |
| Text Reiselogbuch: Rundgang durch |  | texts | offen |  |
| Text Reiselogbuch: Rundgang durch … |  | texts | offen |  |
| Text Reiselogbuch: Schiff |  | texts | offen |  |
| Text Reiselogbuch: Smiley antippen, dann ein paar Worte dazu. |  | texts | offen |  |
| Text Reiselogbuch: Smileys |  | texts | offen |  |
| Text Reiselogbuch: Smileys Essen |  | texts | offen |  |
| Text Reiselogbuch: Sonstiges … |  | texts | offen |  |
| Text Reiselogbuch: Spalte Essen |  | texts | offen |  |
| Text Reiselogbuch: Spalte Gegangene Kilometer |  | texts | offen |  |
| Text Reiselogbuch: Spalte Quartier |  | texts | offen |  |
| Text Reiselogbuch: Spalte Wie war was? |  | texts | offen |  |
| Text Reiselogbuch: Spalte 🍽️🍷☕️ ‚Essen und Trinken‘ |  | texts | offen |  |
| Text Reiselogbuch: Spalte 😴💤 ‚Quartier‘ |  | texts | offen |  |
| Text Reiselogbuch: Spalte 🙂☹️😉 ‚Wie war was?‘ |  | texts | offen |  |
| Text Reiselogbuch: Spalte 🚶🏽‍♂️km ‚Gegangene Kilometer‘ |  | texts | offen |  |
| Text Reiselogbuch: Sperren |  | texts | offen |  |
| Text Reiselogbuch: Statistik |  | texts | offen |  |
| Text Reiselogbuch: Tag |  | texts | offen |  |
| Text Reiselogbuch: Tag {} von {} |  | texts | offen |  |
| Text Reiselogbuch: Tag {} · {} |  | texts | offen |  |
| Text Reiselogbuch: Tage |  | texts | offen |  |
| Text Reiselogbuch: Tagen |  | texts | offen |  |
| Text Reiselogbuch: Teuerste Quartiere |  | texts | offen |  |
| Text Reiselogbuch: Tour |  | texts | offen |  |
| Text Reiselogbuch: Tour … |  | texts | offen |  |
| Text Reiselogbuch: Verlauf |  | texts | offen |  |
| Text Reiselogbuch: Von |  | texts | offen |  |
| Text Reiselogbuch: Vortag |  | texts | offen |  |
| Text Reiselogbuch: Was bleibt von dieser Reise? |  | texts | offen |  |
| Text Reiselogbuch: Was habt ihr heute gemacht? Eine Zeile pro Punkt. |  | texts | offen |  |
| Text Reiselogbuch: Weiterfahrt nach |  | texts | offen |  |
| Text Reiselogbuch: Weiterfahrt nach … |  | texts | offen |  |
| Text Reiselogbuch: Wetter |  | texts | offen |  |
| Text Reiselogbuch: Wie ist der Tag verlaufen? Eine Zeile pro Punkt. |  | texts | offen |  |
| Text Reiselogbuch: Wie war das Wetter? Du kannst mehrere wählen. |  | texts | offen |  |
| Text Reiselogbuch: Wie war was? |  | texts | offen |  |
| Text Reiselogbuch: Wie weit seid ihr zu Fuß gegangen? |  | texts | offen |  |
| Text Reiselogbuch: Wo habt ihr gegessen? Eine Zeile pro Lokal. |  | texts | offen |  |
| Text Reiselogbuch: Wo übernachtet ihr? |  | texts | offen |  |
| Text Reiselogbuch: Wohnmobil |  | texts | offen |  |
| Text Reiselogbuch: Zeitraum |  | texts | offen |  |
| Text Reiselogbuch: Zug |  | texts | offen |  |
| Text Reiselogbuch: Zuletzt gelöscht |  | texts | offen |  |
| Text Reiselogbuch: allen {} Einträgen |  | texts | offen |  |
| Text Reiselogbuch: das Reiselogbuch |  | texts | offen |  |
| Text Reiselogbuch: keinen Google-Maps Link |  | texts | offen |  |
| Text Reiselogbuch: läuft gerade |  | texts | offen |  |
| Text Reiselogbuch: r Tag |  | texts | offen |  |
| Text Reiselogbuch: view.allDays |  | texts | offen |  |
| Text Reiselogbuch: view.recordedDays |  | texts | offen |  |
| Text Reiselogbuch: z. B. Australien |  | texts | offen |  |
| Text Reiselogbuch: z. B. Gerhild & Arnold |  | texts | offen |  |
| Text Reiselogbuch: z. B. Oaks Townsville Hotel |  | texts | offen |  |
| Text Reiselogbuch: {} Reiselogb{} |  | texts | offen |  |
| Text Reiselogbuch: {} Treffer |  | texts | offen |  |
| Text Reiselogbuch: {} endgültig löschen? Das kann nicht rückgängig gemacht werden. |  | texts | offen |  |
| Text Reiselogbuch: {} erfasste{} · Dateiname: {} |  | texts | offen |  |
| Text Reiselogbuch: {} ohne Einträge |  | texts | offen |  |
| Text Reiselogbuch: {} von {} Reiselogb{} |  | texts | offen |  |
| Text Reiselogbuch: {}, davon erfasst {} |  | texts | offen |  |
| Text Reiselogbuch: {}Antippen, um das Fazit zu schreiben. |  | texts | offen |  |
| Text Reiselogbuch: 🎤 Zum Diktieren die Mikrofon-Taste auf der Tastatur verwenden. |  | texts | offen |  |
| Text Reiselogbuch: 📍 In Google Maps prüfen |  | texts | offen |  |

## Datenfelder des Reiselogbuchs

| | Titel | Neuer Platz | Stand | Wortlaut |
|---|---|---|---|---|
| Feld appearance |  | daten | offen |  |
| Feld auto |  | daten | offen |  |
| Feld changedAt |  | daten | offen |  |
| Feld changedOn |  | daten | offen |  |
| Feld comment |  | daten | offen |  |
| Feld dark |  | daten | offen |  |
| Feld dayAt |  | daten | offen |  |
| Feld days |  | daten | offen |  |
| Feld deleted |  | daten | offen |  |
| Feld end |  | daten | offen |  |
| Feld fazit |  | daten | offen |  |
| Feld food |  | daten | offen |  |
| Feld foodColumn |  | daten | offen |  |
| Feld foodUsage |  | daten | offen |  |
| Feld hiddenFood |  | daten | offen |  |
| Feld hiddenMoods |  | daten | offen |  |
| Feld id |  | daten | offen |  |
| Feld km |  | daten | offen |  |
| Feld kmColumn |  | daten | offen |  |
| Feld kosten |  | daten | offen |  |
| Feld light |  | daten | offen |  |
| Feld locked |  | daten | offen |  |
| Feld metaAt |  | daten | offen |  |
| Feld moodColumn |  | daten | offen |  |
| Feld moodUsage |  | daten | offen |  |
| Feld noMap |  | daten | offen |  |
| Feld outputCounter |  | daten | offen |  |
| Feld participants |  | daten | offen |  |
| Feld place |  | daten | offen |  |
| Feld price |  | daten | offen |  |
| Feld priceOn |  | daten | offen |  |
| Feld program |  | daten | offen |  |
| Feld quarter |  | daten | offen |  |
| Feld quarterColumn |  | daten | offen |  |
| Feld quarterList |  | daten | offen |  |
| Feld recentlyDeleted |  | daten | offen |  |
| Feld sameQuarter |  | daten | offen |  |
| Feld savedAt |  | daten | offen |  |
| Feld savedOn |  | daten | offen |  |
| Feld settings |  | daten | offen |  |
| Feld start |  | daten | offen |  |
| Feld title |  | daten | offen |  |
| Feld transport |  | daten | offen |  |
| Feld trips |  | daten | offen |  |
| Feld weather |  | daten | offen |  |

## Prüfungen von AppDesign

| | Titel | Neuer Platz | Stand | Wortlaut |
|---|---|---|---|---|
| AppDesign abgleich.mjs |  | port:sync | offen |  |
| AppDesign ablauf.mjs |  | test | offen |  |
| AppDesign abspielen.mjs |  | safari | offen |  |
| AppDesign backup.mjs |  | bean:backup | offen |  |
| AppDesign doku.mjs |  | werkzeug | offen |  |
| AppDesign hig.mjs |  | test | offen |  |
| AppDesign katalog.mjs |  | test | offen |  |
| AppDesign kontextmenue.mjs |  | bean:menu | offen |  |
| AppDesign lagebild.mjs |  | werkzeug | offen |  |
| AppDesign lauf-selbsttest.mjs |  | werkzeug | offen |  |
| AppDesign lauf.mjs |  | werkzeug | offen |  |
| AppDesign messung.mjs |  | werkzeug | offen |  |
| AppDesign offline.mjs |  | bean:serviceworker · bean:pathmonitor | offen |  |
| AppDesign presentation.mjs |  | bean:presentation | offen |  |
| AppDesign pruefe.mjs |  | test | offen |  |
| AppDesign pruefseite.mjs |  | test | offen |  |
| AppDesign read-trace.mjs |  | werkzeug | offen |  |
| AppDesign regelwaechter.mjs |  | werkzeug | offen |  |
| AppDesign safari.mjs |  | safari | offen |  |
| AppDesign schnittstelle-zerleger.mjs |  | werkzeug | offen |  |
| AppDesign schnittstelle.mjs |  | werkzeug | offen |  |
| AppDesign start.mjs |  | bean:splitview | offen |  |
| AppDesign tippen-katalog.mjs |  | test | offen |  |
| AppDesign tippen.mjs |  | test | offen |  |
| AppDesign version.mjs |  | werkzeug | offen |  |

## Prüfungen des Reiselogbuchs

| | Titel | Neuer Platz | Stand | Wortlaut |
|---|---|---|---|---|
| Reiselogbuch abgleich-regeln.mjs | 1 Nummern | port:sync | offen |  |
| Reiselogbuch ablauf-abgleich-faelle.mjs | 1 Nummern | port:sync | offen |  |
| Reiselogbuch ablauf-abgleich-gewuerfelt.mjs | 0 Nummern | port:sync | offen |  |
| Reiselogbuch ablauf-abgleich-ui.mjs | 0 Nummern | bean:backup | offen |  |
| Reiselogbuch ablauf-abgleich.mjs | 5 Nummern | port:sync | offen |  |
| Reiselogbuch ablauf-abspielen.mjs | 15 Nummern | safari | offen |  |
| Reiselogbuch ablauf-backup-kachel.mjs | 1 Nummern | bean:backup | offen |  |
| Reiselogbuch ablauf-bausteine.mjs | 3 Nummern | test | offen |  |
| Reiselogbuch ablauf-bedienung.mjs | 0 Nummern | test | offen |  |
| Reiselogbuch ablauf-beruehren.mjs | 14 Nummern | bean:highlight | offen |  |
| Reiselogbuch ablauf-blatt.mjs | 5 Nummern | bean:sheet | offen |  |
| Reiselogbuch ablauf-drehen-iphone.mjs | 7 Nummern | bean:scrollanchor | offen |  |
| Reiselogbuch ablauf-drehen-luecke.mjs | 8 Nummern | bean:scrollanchor | offen |  |
| Reiselogbuch ablauf-ein-aufbau.mjs | 8 Nummern | flow | offen |  |
| Reiselogbuch ablauf-einstellen.mjs | 7 Nummern | app | offen |  |
| Reiselogbuch ablauf-fehlersuche.mjs | 3 Nummern | app | offen |  |
| Reiselogbuch ablauf-feld-cursor.mjs | 4 Nummern | bean:field | offen |  |
| Reiselogbuch ablauf-feld-rollen.mjs | 31 Nummern | bean:field · bean:keyboardlayoutguide | offen |  |
| Reiselogbuch ablauf-feld-tastatur.mjs | 9 Nummern | bean:keyboardlayoutguide | offen |  |
| Reiselogbuch ablauf-fenster-breite.mjs | 1 Nummern | bean:sheet | offen |  |
| Reiselogbuch ablauf-fenster.mjs | 7 Nummern | bean:sheet | offen |  |
| Reiselogbuch ablauf-fremdtext.mjs | 10 Nummern | base | offen |  |
| Reiselogbuch ablauf-gefuehrt.mjs | 3 Nummern | bean:guidedform | offen |  |
| Reiselogbuch ablauf-gesamt.mjs | 9 Nummern | app | offen |  |
| Reiselogbuch ablauf-gewuerfelt.mjs | 0 Nummern | test | offen |  |
| Reiselogbuch ablauf-glas.mjs | 1 Nummern | bean:appearance | offen |  |
| Reiselogbuch ablauf-iphone.mjs | 2 Nummern | bean:splitview | offen |  |
| Reiselogbuch ablauf-jahre.mjs | 11 Nummern | bean:sidebarlist | offen |  |
| Reiselogbuch ablauf-kapsel-pfeile.mjs | 0 Nummern | bean:segmentedcontrol | umgezogen (v6/beans/segmentedcontrol/bean.js, Schritt 2.5) |  |
| Reiselogbuch ablauf-leer.mjs | 5 Nummern | flow | offen |  |
| Reiselogbuch ablauf-liste-still.mjs | 2 Nummern | bean:scrollview | offen |  |
| Reiselogbuch ablauf-markierung-menues.mjs | 36 Nummern | bean:sourcehighlight · bean:menu | offen |  |
| Reiselogbuch ablauf-navigation.mjs | 8 Nummern | bean:splitview | offen |  |
| Reiselogbuch ablauf-p120.mjs | 16 Nummern | app | offen |  |
| Reiselogbuch ablauf-preis-km.mjs | 87 Nummern | app | offen |  |
| Reiselogbuch ablauf-reisemittel-zeile.mjs | 4 Nummern | bean:segmentedcontrol | offen |  |
| Reiselogbuch ablauf-seitenleiste-drehen.mjs | 19 Nummern | bean:scrollanchor | offen |  |
| Reiselogbuch ablauf-seitenleiste-hoch.mjs | 10 Nummern | bean:splitview | offen |  |
| Reiselogbuch ablauf-seitenleiste-kontextmenue.mjs | 0 Nummern | bean:menu | offen |  |
| Reiselogbuch ablauf-seitenleiste-position.mjs | 5 Nummern | bean:scrollanchor | offen |  |
| Reiselogbuch ablauf-smiley-leiste.mjs | 1 Nummern | bean:emojibar | offen |  |
| Reiselogbuch ablauf-sperre.mjs | 14 Nummern | app | offen |  |
| Reiselogbuch ablauf-suche-iphone.mjs | 2 Nummern | bean:searchfield | offen |  |
| Reiselogbuch ablauf-suche-liste.mjs | 8 Nummern | bean:searchfield | offen |  |
| Reiselogbuch ablauf-suche-menue.mjs | 2 Nummern | bean:searchfield | offen |  |
| Reiselogbuch ablauf-suche-tabelle.mjs | 1 Nummern | bean:searchfield | offen |  |
| Reiselogbuch ablauf-suche-woerter.mjs | 10 Nummern | bean:searchfield | offen |  |
| Reiselogbuch ablauf-suche-zahl.mjs | 5 Nummern | bean:searchfield | offen |  |
| Reiselogbuch ablauf-tastatur-still.mjs | 10 Nummern | bean:keyboardlayoutguide | offen |  |
| Reiselogbuch ablauf-texte-ablaeufe.mjs | 4 Nummern | app | offen |  |
| Reiselogbuch ablauf-verwerfen-abgleich.mjs | 6 Nummern | bean:autosave · port:sync | offen |  |
| Reiselogbuch ablauf-wischen.mjs | 1 Nummern | bean:swipeactions | offen |  |
| Reiselogbuch ablauf-zuletzt-geloescht.mjs | 33 Nummern | bean:recentlydeleted | offen |  |
| Reiselogbuch alle.mjs | 18 Nummern | werkzeug | offen |  |
| Reiselogbuch backup-regeln.mjs | 5 Nummern | bean:backup | offen |  |
| Reiselogbuch bausteine-pruefseite.mjs | 1 Nummern | test | offen |  |
| Reiselogbuch bean-katalog.mjs | 3 Nummern | test | offen |  |
| Reiselogbuch doku-regeln.mjs | 1 Nummern | werkzeug | offen |  |
| Reiselogbuch hig.mjs | 13 Nummern | test | offen |  |
| Reiselogbuch kapsel-iphone.mjs | 6 Nummern | bean:scrollview | offen |  |
| Reiselogbuch kontextmenue-regeln.mjs | 4 Nummern | bean:menu | offen |  |
| Reiselogbuch link-name.mjs | 0 Nummern | app | offen |  |
| Reiselogbuch oeffnen-position.mjs | 4 Nummern | bean:scrollview | offen |  |
| Reiselogbuch offline-regeln.mjs | 2 Nummern | bean:serviceworker · bean:pathmonitor | offen |  |
| Reiselogbuch pixelvergleich.mjs | 0 Nummern | test | offen |  |
| Reiselogbuch regeln-ablauf.mjs | 28 Nummern | test | offen |  |
| Reiselogbuch schnittstelle-regeln.mjs | 6 Nummern | werkzeug | offen |  |
| Reiselogbuch start-regeln.mjs | 21 Nummern | bean:splitview | offen |  |
| Reiselogbuch tastatur.mjs | 0 Nummern | bean:keyboardlayoutguide | offen |  |
| Reiselogbuch text-regeln.mjs | 0 Nummern | base | offen |  |
| Reiselogbuch verlauf-vorschlaege.mjs | 12 Nummern | app | offen |  |
| Reiselogbuch version-regeln.mjs | 0 Nummern | werkzeug | offen |  |

## Messungen vom Gerät

| | Titel | Neuer Platz | Stand | Wortlaut |
|---|---|---|---|---|
| 2026-10-19 iPhone quer Suche Fenster Gesamtausgaben.txt |  | safari | umgezogen (tests/safari-facts.json (recordings), geprüft mit tests/safari-facts.mjs) |  |
| 2026-10-20 iPad quer Fenster Ort.txt |  | safari | umgezogen (tests/safari-facts.json (recordings), geprüft mit tests/safari-facts.mjs) |  |
| 2026-10-20 iPhone hoch Fenster Ort.txt |  | safari | umgezogen (tests/safari-facts.json (recordings), geprüft mit tests/safari-facts.mjs) |  |
| 2026-10-22 iPhone hoch Ränder.txt |  | safari | umgezogen (tests/safari-facts.json (recordings), geprüft mit tests/safari-facts.mjs) |  |
| 2026-10-22 iPhone quer Ränder.txt |  | safari | umgezogen (tests/safari-facts.json (recordings), geprüft mit tests/safari-facts.mjs) |  |
| 2026-10-24 iPhone hoch Blatt Zug am Rand.txt |  | safari | umgezogen (tests/safari-facts.json (recordings), geprüft mit tests/safari-facts.mjs) |  |
| 2026-10-26 iPhone quer Blatt Ort Quartier.txt |  | safari | umgezogen (tests/safari-facts.json (recordings), geprüft mit tests/safari-facts.mjs) |  |
| 2026-11-02 iPad quer Titel antippen Messmodus.txt |  | safari | umgezogen (tests/safari-facts.json (recordings), geprüft mit tests/safari-facts.mjs) |  |
| 2026-11-06 iPhone quer Mehr-Menü oberer Rand.txt |  | safari | umgezogen (tests/safari-facts.json (recordings), geprüft mit tests/safari-facts.mjs) |  |
| 2026-11-07 iPhone quer Mehr-Knopf oben 1.txt |  | safari | umgezogen (tests/safari-facts.json (recordings), geprüft mit tests/safari-facts.mjs) |  |
| 2026-11-07 iPhone quer Mehr-Knopf oben 2.txt |  | safari | umgezogen (tests/safari-facts.json (recordings), geprüft mit tests/safari-facts.mjs) |  |
| 2026-12-13 iPhone quer Tastatur Ort Programm.txt |  | safari | umgezogen (tests/safari-facts.json (recordings), geprüft mit tests/safari-facts.mjs) |  |

## Quellen

| | Titel | Neuer Platz | Stand | Wortlaut |
|---|---|---|---|---|
| https://developer.apple.com/design/human-interface-guidelines | HIG (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/design/resources | Apple Design Resources (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/color | HIG – Color (in 2 Dateien) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/dark-mode | HIG – Dark Mode (in 2 Dateien) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/typography | HIG – Typography (in 2 Dateien) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/layout | HIG – Layout (in 2 Dateien) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/buttons | HIG – Buttons (in 3 Dateien) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/lists-and-tables | HIG – Lists and tables (in 3 Dateien) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/icons | HIG – Icons (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/sf-symbols | HIG – SF Symbols (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/sheets | HIG – Sheets (in 9 Dateien) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/modality | HIG – Modality (in 2 Dateien) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/text-fields | HIG – Text fields (in 2 Dateien) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/pickers | HIG – Pickers (in 3 Dateien) | quellen | offen |  |
| https://developer.apple.com/forums/thread/791605 | Apple-Forum – iOS 26 swipe to navigate back (in 2 Dateien) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/search-fields | HIG – Search fields (in 2 Dateien) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/toolbars | HIG – Toolbars (in 2 Dateien) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/sidebars | HIG – Sidebars (in 3 Dateien) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/context-menus | HIG – Context menus (in 6 Dateien) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/menus | HIG – Menus (in 5 Dateien) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/popovers | HIG – Popovers (in 4 Dateien) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/action-sheets | HIG – Action sheets (in 2 Dateien) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/alerts | HIG – Alerts (in 6 Dateien) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/boxes | HIG – Boxes (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/collections | HIG – Collections (in 2 Dateien) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/toggles | HIG – Toggles (in 3 Dateien) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/navigation-and-search | HIG – Navigation (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/activity-views | HIG – Activity views (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/file-management | HIG – File management (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/scroll-views | HIG – Scroll views (in 3 Dateien) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/accessibility | Accessibility (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/writing | Writing (in 2 Dateien) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uicontrol/showsmenuasprimaryaction | showsMenuAsPrimaryAction (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/pull-down-buttons | Pull-down buttons (HIG) (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/videos/play/wwdc2020/10052 | WWDC20 Build with iOS pickers, menus and actions (in 1 Datei) | quellen | offen |  |
| https://support.apple.com/102629 | Apple Support 102629 (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/feedback | HIG Feedback (in 2 Dateien) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/launching | HIG Launching (in 1 Datei) | quellen | offen |  |
| https://web.dev/learn/pwa/update | web.dev (in 1 Datei) | quellen | offen |  |
| https://support.apple.com/guide/ipad/open-multiple-windows-of-an-app-ipad8dfdf86b/ipados | Apple Support (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/videos/play/wwdc2019/214 | WWDC19, Implementing Dark Mode on iOS (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/forums/thread/22911 | Apple-Forum: Drucken in Vollbild-Web-App (in 1 Datei) | quellen | offen |  |
| https://support.apple.com/en-lamr/108806 | Apple Support 108806 (in 1 Datei) | quellen | offen |  |
| https://support.apple.com/102329 | Apple Support 102329 (in 1 Datei) | quellen | offen |  |
| https://support.apple.com/en-by/123096 | Apple Support 123096 (in 1 Datei) | quellen | offen |  |
| https://bugs.webkit.org/show_bug.cgi?id=301994 | WebKit Bug 301994 (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/forums/thread/800134 | Apple-Forum: sicherer Rand nach dem Drehen falsch (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/swiftui/view/swipeactions(edge:allowsfullswipe:content:) | SwiftUI swipeActions (in 2 Dateien) | quellen | offen |  |
| https://developer.apple.com/documentation/swiftui/view/swipeactionscontainer() | swipeactionscontainer() (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uiswipeactionsconfiguration | uiswipeactionsconfiguration (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uicontextualaction | uicontextualaction (in 1 Datei) | quellen | offen |  |
| https://bugs.webkit.org/show_bug.cgi?id=182671 | show_bug.cgi?id=182671 (in 1 Datei) | quellen | offen |  |
| https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/is | is (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uikit-catalog-creating-and-customizing-views-and-controls | UIKit Catalog (Apple Developer) (in 2 Dateien) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/views-and-controls | Views and controls (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/split-views | HIG Split Views (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uiviewcontroller/dismiss(animated:completion:) | dismiss (in 2 Dateien) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uiviewcontroller/presentedviewcontroller | presentedViewController (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uiaction | UIAction (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uideferredmenuelement/uncached(_:) | uncached (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/swiftui/view/sheet(item:ondismiss:content:) | sheet(item:) (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/swiftui/navigationstack | NavigationStack (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uipopoverpresentationcontroller/sourceitem | sourceItem (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/safari-release-notes/safari-17-release-notes | Safari 17 (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/safari-release-notes/safari-18_3-release-notes | Safari 18.3 (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/safari-release-notes/safari-26-release-notes | Safari 26 (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/safari-release-notes/safari-26_2-release-notes | Safari 26.2 (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/safari-release-notes/safari-27_3-release-notes | Safari 27.3 (in 1 Datei) | quellen | offen |  |
| https://support.apple.com/guide/iphone/delete-and-recover-notes-iph904eee369/ios | Notizen (in 1 Datei) | quellen | offen |  |
| https://support.apple.com/en-us/104967 | Fotos (in 1 Datei) | quellen | offen |  |
| https://support.apple.com/en-us/104953 | Dateien (in 1 Datei) | quellen | offen |  |
| https://support.apple.com/guide/ipad/delete-and-recover-boards-ipadec649248/ipados | Freeform (in 1 Datei) | quellen | offen |  |
| https://support.apple.com/de-de/guide/icloud/mm2f42f05cb9/1.0 | iCloud Notizen de (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/videos/play/wwdc2019/261 | 261 (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/forums/thread/694625 | 694625 (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/forums/thread/787177 | 787177 (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/forums/thread/734073 | Forum 734073 (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/forums/thread/102219 | Forum 102219 (in 1 Datei) | quellen | offen |  |
| https://developer.mozilla.org/docs/Web/Accessibility/ARIA/ARIA_Live_Regions | MDN: ARIA live regions (in 1 Datei) | quellen | offen |  |
| https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-live | MDN: aria-live (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uicontrol/ishighlighted | Apple: isHighlighted (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uicontrol/state-swift.struct | Apple: UIControl.State (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uilongpressgesturerecognizer | Apple: UILongPressGestureRecognizer (in 1 Datei) | quellen | offen |  |
| https://developer.mozilla.org/en/docs/Web/CSS/color-scheme | MDN: color-scheme (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/swiftui/environmentvalues/colorscheme | Apple: colorScheme (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/swiftui/colorscheme | Apple: ColorScheme (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/choosing-a-specific-interface-style-for-your-ios-app | Apple: Choosing a specific interface style (in 1 Datei) | quellen | offen |  |
| https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-transparency | MDN: prefers-reduced-transparency (in 1 Datei) | quellen | offen |  |
| https://developer.mozilla.org/docs/Web/API/PreferenceManager/reducedTransparency | MDN: reducedTransparency (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/segmented-controls | Apple HIG: Segmented controls (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/library/archive/documentation/Cocoa/Conceptual/SegmentedControl/Articles/SegmentedControlBasics.html | Apple: Segmented Controls Overview (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uiscrollview | UIScrollView (in 2 Dateien) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uiscrollview/scrollstotop | scrollsToTop (in 3 Dateien) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uitextfield | UITextField (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uitextfield/clearbuttonmode | clearButtonMode (in 2 Dateien) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uilargecontentviewerinteraction | UILargeContentViewerInteraction (in 2 Dateien) | quellen | offen |  |
| https://developer.apple.com/documentation/network/nwpathmonitor | NWPathMonitor (in 2 Dateien) | quellen | offen |  |
| https://developer.apple.com/documentation/appkit/nscontrol/allowsexpansiontooltips | allowsExpansionToolTips (in 2 Dateien) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uikeyboardlayoutguide | UIKeyboardLayoutGuide (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uiview/sizetofit() | Apple: sizeToFit() (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/entering-data | HIG Entering data (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/edit-menus | HIG Edit menus (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uiapplicationdelegate/application(_:didfinishlaunchingwithoptions:) | application(_:didFinishLaunchingWithOptions:) (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/library/archive/documentation/General/Reference/InfoPlistKeyReference/Articles/CoreFoundationKeys.html | Core Foundation Keys (in 1 Datei) | quellen | offen |  |
| https://caniuse.com/mdn-api_serviceworkerregistration_updateviacache | caniuse (in 1 Datei) | quellen | offen |  |
| https://developer.mozilla.org/docs/Web/API/ServiceWorkerRegistration/updateViaCache | MDN (in 1 Datei) | quellen | offen |  |
| https://onbugs.webkit.org/show_bug.cgi?id=254283 | WebKit 254283 (in 1 Datei) | quellen | offen |  |
| https://bugs.webkit.org/show_bug.cgi?id=180826 | WebKit 180826 (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uifindinteraction | Apple – UIFindInteraction (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uifindsession | Apple – UIFindSession (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/videos/play/wwdc2026/292 | Apple – Design intuitive search experiences (WWDC26) (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uinavigationitem | UINavigationItem (in 2 Dateien) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uisplitviewcontroller | UISplitViewController (in 2 Dateien) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uisplitviewcontroller/iscollapsed | isCollapsed (in 2 Dateien) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uisplitviewcontroller/preferredprimarycolumnwidth | preferredPrimaryColumnWidth (in 2 Dateien) | quellen | offen |  |
| https://developer.apple.com/documentation/foundation/numberformatter/maximumintegerdigits | NumberFormatter (in 2 Dateien) | quellen | offen |  |
| https://developer.apple.com/documentation/swiftui/textfield | TextField (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/foundation/date/formatstyle | Date.FormatStyle (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/tipkit/tipview | TipView (in 2 Dateien) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/offering-help | HIG – Offering help (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uipopoverpresentationcontroller/barbuttonitem | Seite (in 2 Dateien) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uipopoverpresentationcontroller/passthroughviews | Seite (in 2 Dateien) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uipopovercontroller/present(from:permittedarrowdirections:animated:) | Seite (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uibarbuttonitem/menu | Seite (in 2 Dateien) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uisheetpresentationcontroller/detent/custom(identifier:resolver:) | custom(identifier:resolver:) (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uimenuelement/subtitle | subtitle (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/videos/play/wwdc2022/10070 | Build a desktop-class iPad app (WWDC22) (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uiadaptivepresentationcontrollerdelegate/presentationcontrollerdiddismiss(_:) | didDismiss (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uiadaptivepresentationcontrollerdelegate/presentationcontrollershoulddismiss(_:) | shouldDismiss (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uiviewcontroller/ismodalinpresentation | isModalInPresentation (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uimodalpresentationstyle/popover | popover (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uimodalpresentationstyle/pagesheet | pageSheet (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/swiftui/view/confirmationdialog(_:ispresented:titlevisibility:actions:) | confirmationDialog (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uiview/tintadjustmentmode-swift.property | tintAdjustmentMode (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uiresponder/canperformaction(_:withsender:) | canPerformAction (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uiresponder/validate(_:) | validate (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uimenuelement/attributes | Attributes (in 3 Dateien) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uimenuelement/state | State (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uimenu/options-swift.struct | UIMenu.Options (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uibarbuttonitem/primaryaction | primaryAction (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/swiftui/buttonrole | ButtonRole (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/swiftui/toolbaritemplacement | ToolbarItemPlacement (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/the-menu-bar | The menu bar (in 1 Datei) | quellen | offen |  |
| https://bugs.webkit.org/show_bug.cgi?id=15548 | WebKit 15548 (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/quicklook/qlpreviewcontroller | QLPreviewController (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uiactivityviewcontroller | UIActivityViewController (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uiprintinfo/orientation-swift.property | UIPrintInfo.orientation (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/foundation/numberformatter | NumberFormatter (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/foundation/numberformatter/maximumfractiondigits | maximumFractionDigits (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/foundation/numberformatter/usesgroupingseparator | usesGroupingSeparator (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uidatepicker | UIDatePicker (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uidatepickerstyle/compact | compact (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/foundation/dateformatter | DateFormatter (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uitextview | UITextView (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uisheetpresentationcontroller | uisheetpresentationcontroller (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/technologyoverviews/adopting-liquid-glass | adopting-liquid-glass (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uinavigationcontroller/interactivepopgesturerecognizer | interactivePopGestureRecognizer (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uinavigationcontroller/interactivecontentpopgesturerecognizer | interactiveContentPopGestureRecognizer (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/forums/thread/824765 | Apple Developer Forums – iOS Safari keyboard shifts entire viewport and moves fixed header (in 1 Datei) | quellen | offen |  |
| https://bugs.webkit.org/show_bug.cgi?id=300523 | WebKit Bugzilla 300523 (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uicalendarselection | Quelle (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/forums/thread/844562 | Apple-Entwicklerforum 844562 (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/forums/thread/811328 | Forum 811328 (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uiactionsheet | UIActionSheet (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/forums/thread/720480 | Entwicklerforum 720480 (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/support/enrollment | enrollment (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/xcode-cloud/get-started | get-started (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/programs/whats-included | whats-included (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/forums/thread/800125 | 800125 (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/help/app-store-connect/manage-app-accessibility/larger-text-evaluation-criteria | Larger Text evaluation criteria (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/gestures | HIG – Gestures (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/forums/thread/794998 | Apple-Entwicklerforum (in 1 Datei) | quellen | offen |  |
| https://webkit.org/blog/15865/webkit-features-in-safari-18-0 | WebKit – Features in Safari 18.0 (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/foundation/bundle/preferredlocalizations | preferredLocalizations (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/xcode/localizing-and-varying-text-with-a-string-catalog | String Catalog (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/tipkit/highlightingappfeatureswithtipkit | TipKit – Highlighting app features (in 1 Datei) | quellen | offen |  |
| https://lists.w3.org/Archives/Public/public-dxwg-wg/2017Sep/0060.html | W3C-Liste – Kennungen für Anforderungen (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uisplitviewcontroller/splitbehavior-swift.enum/tile | tile (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uisplitviewcontroller/splitbehavior-swift.enum/overlay | overlay (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uisplitviewcontroller/preferredsplitbehavior | preferredsplitbehavior (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/swiftui/view/menuactiondismissbehavior(_:) | menuactiondismissbehavior(_:) (in 1 Datei) | quellen | offen |  |
| https://support.apple.com/en-by/guide/iphone/iph12eb1545e/ios | Flyer (in 1 Datei) | quellen | offen |  |
| https://support.apple.com/guide/iphone/learn-iphone-screen-visual-intelligence-emvqp5vyxukx/ios | Bildschirm (in 1 Datei) | quellen | offen |  |
| https://support.apple.com/guide/shortcuts/use-apple-intelligence-in-shortcuts-tpg3vrvwmclv/ios | Kurzbefehle (in 1 Datei) | quellen | offen |  |

## Vergleichsbilder

| | Titel | Neuer Platz | Stand | Wortlaut |
|---|---|---|---|---|
| references/ipad/einstellungen/einstellungen-01-hoch.png |  | quellen | offen |  |
| references/ipad/einstellungen/einstellungen-02-quer.png |  | quellen | offen |  |
| references/ipad/notizen/notizen-01-hoch.png |  | quellen | offen |  |
| references/ipad/notizen/notizen-02-quer.png |  | quellen | offen |  |
| references/iphone/notizen/notizen-01-notiz-bearbeiten.png |  | quellen | offen |  |
| references/iphone/notizen/notizen-02-ordner-kontextmenue.png |  | quellen | offen |  |
| references/iphone/notizen/notizen-03-neue-notiz.png |  | quellen | offen |  |
| references/iphone/notizen/notizen-04-notiz-menue.png |  | quellen | offen |  |
| references/iphone/notizen/notizen-05-notiz-ansehen.png |  | quellen | offen |  |
| references/iphone/notizen/notizen-06-notizliste.png |  | quellen | offen |  |
| references/iphone/notizen/notizen-07-ordner.png |  | quellen | offen |  |
| references/iphone/notizen/notizen-08-suche-leer.png |  | quellen | offen |  |
| references/iphone/notizen/notizen-09-suche-treffer.png |  | quellen | offen |  |

## Offene Themen

| | Titel | Neuer Platz | Stand | Wortlaut |
|---|---|---|---|---|
| Thema APD-149 | Framework mit Steuer-Bean | werkzeug | offen |  |
| Thema APD-202 | Mehrere Apps unter derselben Adresse | port | offen |  |
| Thema APD-147 | Schneller prüfen | test | offen |  |
| Thema APD-136 | AD-Beans – allgemeine Elemente gekapselt bauen | bean | offen |  |
| Thema APD-142 | Allgemeines aus der App nach AppDesign | app · bean | offen |  |
| Thema APD-70 | Mehrsprachfähigkeit | texts | offen |  |
| Thema APD-46 | Haftende Abschnittsköpfe | backlog | offen |  |
| Thema APD-47 | Aufklappbare Abschnitte | backlog | offen |  |
| Thema APD-48 | Umsortieren per Ziehen | backlog | offen |  |
| Thema APD-49 | Lade- und Fortschrittsanzeige | backlog | offen |  |
| Thema APD-52 | Lange Listen schonend bauen | backlog | offen |  |
| Thema APD-55 | Inhalt unter Glas-Leisten wie iOS 26 | backlog | offen |  |
| Thema APD-57 | Suche nach iOS 26 – unten auf dem iPhone | backlog | offen |  |
| Thema APD-59 | Regel ‚ohne Ruckeln‘ mit Prüfung | backlog | offen |  |
| Thema APD-60 | Fotos ansehen und wischen | backlog | offen |  |
| Thema P-158 | Usertest Reiselogbuch 3.83.0 / AppDesign 5.26.0, gemeinsam für 3.78.0 bis 3.83.0 | app | offen |  |
| Thema RLB-6 | Ausschreibungstexte | backlog | offen |  |

## Dateien

| | Titel | Neuer Platz | Stand | Wortlaut |
|---|---|---|---|---|
| AppDesign/.claude/settings.json |  | zusammenarbeit | bleibt |  |
| AppDesign/.gitignore |  | werkzeug | bleibt |  |
| AppDesign/BACKLOG.md |  | backlog | bleibt |  |
| AppDesign/CHANGELOG.md |  | archiv | bleibt |  |
| AppDesign/CLAUDE Versionsgeschichte.md |  | zusammenarbeit | bleibt |  |
| AppDesign/CLAUDE.md |  | zusammenarbeit | bleibt |  |
| AppDesign/Designmodell Versionsgeschichte.md |  | archiv | bleibt |  |
| AppDesign/Designmodell.md |  | konzept | offen |  |
| AppDesign/Zentralkern-Architektur.md |  | konzept | bleibt |  |
| AppDesign/Zusammenarbeitsmodell Versionsgeschichte.md |  | zusammenarbeit | bleibt |  |
| AppDesign/Zusammenarbeitsmodell.md |  | zusammenarbeit | bleibt |  |
| AppDesign/README.md |  | konzept | bleibt |  |
| AppDesign/UEBERGABE.md |  | zusammenarbeit | bleibt |  |
| AppDesign/VERLAUF.md |  | archiv | bleibt |  |
| AppDesign/ZUORDNUNG.md |  | archiv | bleibt |  |
| AppDesign/references/README.md |  | quellen | bleibt |  |
| AppDesign/references/ipad/einstellungen/einstellungen-01-hoch.png |  | quellen | bleibt |  |
| AppDesign/references/ipad/einstellungen/einstellungen-02-quer.png |  | quellen | bleibt |  |
| AppDesign/references/ipad/notizen/notizen-01-hoch.png |  | quellen | bleibt |  |
| AppDesign/references/ipad/notizen/notizen-02-quer.png |  | quellen | bleibt |  |
| AppDesign/references/iphone/notizen/notizen-01-notiz-bearbeiten.png |  | quellen | bleibt |  |
| AppDesign/references/iphone/notizen/notizen-02-ordner-kontextmenue.png |  | quellen | bleibt |  |
| AppDesign/references/iphone/notizen/notizen-03-neue-notiz.png |  | quellen | bleibt |  |
| AppDesign/references/iphone/notizen/notizen-04-notiz-menue.png |  | quellen | bleibt |  |
| AppDesign/references/iphone/notizen/notizen-05-notiz-ansehen.png |  | quellen | bleibt |  |
| AppDesign/references/iphone/notizen/notizen-06-notizliste.png |  | quellen | bleibt |  |
| AppDesign/references/iphone/notizen/notizen-07-ordner.png |  | quellen | bleibt |  |
| AppDesign/references/iphone/notizen/notizen-08-suche-leer.png |  | quellen | bleibt |  |
| AppDesign/references/iphone/notizen/notizen-09-suche-treffer.png |  | quellen | bleibt |  |
| AppDesign/catalog/alert.js |  | katalog | offen |  |
| AppDesign/catalog/appearance.js |  | katalog | offen |  |
| AppDesign/catalog/application.js |  | katalog | offen |  |
| AppDesign/catalog/autosave.js |  | katalog | offen |  |
| AppDesign/catalog/backup.js |  | katalog | offen |  |
| AppDesign/catalog/bean-changes.js |  | katalog | bleibt |  |
| AppDesign/catalog/catalog-documents.js |  | katalog | bleibt |  |
| AppDesign/catalog/commands.js |  | katalog | offen |  |
| AppDesign/catalog/dateformatter.js |  | katalog | offen |  |
| AppDesign/catalog/datepicker.js |  | katalog | offen |  |
| AppDesign/catalog/decimal.js |  | katalog | offen |  |
| AppDesign/catalog/emojibar.js |  | katalog | offen |  |
| AppDesign/catalog/expansiontooltip.js |  | katalog | offen |  |
| AppDesign/catalog/field.js |  | katalog | offen |  |
| AppDesign/catalog/guidedform.js |  | katalog | offen |  |
| AppDesign/catalog/highlight.js |  | katalog | offen |  |
| AppDesign/catalog/index.html |  | katalog | offen |  |
| AppDesign/catalog/largecontentviewer.js |  | katalog | offen |  |
| AppDesign/catalog/liveregion.js |  | katalog | offen |  |
| AppDesign/catalog/longpress.js |  | katalog | offen |  |
| AppDesign/catalog/navigationbar.js |  | katalog | offen |  |
| AppDesign/catalog/notice.js |  | katalog | offen |  |
| AppDesign/catalog/pathmonitor.js |  | katalog | offen |  |
| AppDesign/catalog/presentation.js |  | katalog | offen |  |
| AppDesign/catalog/quicklook.js |  | katalog | offen |  |
| AppDesign/catalog/recentlydeleted.js |  | katalog | offen |  |
| AppDesign/catalog/scrollanchor.js |  | katalog | offen |  |
| AppDesign/catalog/scrollview.js |  | katalog | offen |  |
| AppDesign/catalog/searchfield.js |  | katalog | offen |  |
| AppDesign/catalog/segmentedcontrol.js |  | katalog | offen |  |
| AppDesign/catalog/serviceworker.js |  | katalog | offen |  |
| AppDesign/catalog/sidebarlist.js |  | katalog | offen |  |
| AppDesign/catalog/sourcehighlight.js |  | katalog | offen |  |
| AppDesign/catalog/splitview.js |  | katalog | offen |  |
| AppDesign/catalog/storage.js |  | katalog | offen |  |
| AppDesign/catalog/swipeactions.js |  | katalog | offen |  |
| AppDesign/catalog/textview.js |  | katalog | offen |  |
| AppDesign/catalog/umsetzungsplan.pdf |  | konzept | bleibt |  |
| AppDesign/catalog/validation.js |  | katalog | offen |  |
| AppDesign/catalog/zentralkern-architektur.pdf |  | konzept | bleibt |  |
| AppDesign/catalog/zentralkern-stile.svg |  | konzept | bleibt |  |
| AppDesign/catalog/zentralkern.svg |  | konzept | bleibt |  |
| AppDesign/tests/README.md |  | test | offen |  |
| AppDesign/tests/abgleich.mjs |  | test | offen |  |
| AppDesign/tests/ablauf.mjs |  | test | offen |  |
| AppDesign/tests/abspielen.mjs |  | test | offen |  |
| AppDesign/tests/backup.mjs |  | test | offen |  |
| AppDesign/tests/doku.mjs |  | test | offen |  |
| AppDesign/tests/hig.mjs |  | test | offen |  |
| AppDesign/tests/katalog.mjs |  | test | offen |  |
| AppDesign/tests/kontextmenue.mjs |  | test | offen |  |
| AppDesign/tests/lagebild.mjs |  | test | offen |  |
| AppDesign/tests/lauf-selbsttest.mjs |  | test | offen |  |
| AppDesign/tests/lauf.mjs |  | test | offen |  |
| AppDesign/tests/messung.mjs |  | test | offen |  |
| AppDesign/tests/recordings/2026-10-19 iPhone quer Suche Fenster Gesamtausgaben.txt |  | safari | bleibt |  |
| AppDesign/tests/recordings/2026-10-20 iPad quer Fenster Ort.txt |  | safari | bleibt |  |
| AppDesign/tests/recordings/2026-10-20 iPhone hoch Fenster Ort.txt |  | safari | bleibt |  |
| AppDesign/tests/recordings/2026-10-22 iPhone hoch Ränder.txt |  | safari | bleibt |  |
| AppDesign/tests/recordings/2026-10-22 iPhone quer Ränder.txt |  | safari | bleibt |  |
| AppDesign/tests/recordings/2026-10-24 iPhone hoch Blatt Zug am Rand.txt |  | safari | bleibt |  |
| AppDesign/tests/recordings/2026-10-26 iPhone quer Blatt Ort Quartier.txt |  | safari | bleibt |  |
| AppDesign/tests/recordings/2026-11-02 iPad quer Titel antippen Messmodus.txt |  | safari | bleibt |  |
| AppDesign/tests/recordings/2026-11-06 iPhone quer Mehr-Menü oberer Rand.txt |  | safari | bleibt |  |
| AppDesign/tests/recordings/2026-11-07 iPhone quer Mehr-Knopf oben 1.txt |  | safari | bleibt |  |
| AppDesign/tests/recordings/2026-11-07 iPhone quer Mehr-Knopf oben 2.txt |  | safari | bleibt |  |
| AppDesign/tests/recordings/2026-12-13 iPhone quer Tastatur Ort Programm.txt |  | safari | bleibt |  |
| AppDesign/tests/offline.mjs |  | test | offen |  |
| AppDesign/tests/presentation.mjs |  | test | offen |  |
| AppDesign/tests/pruefe.mjs |  | test | offen |  |
| AppDesign/tests/pruefseite.mjs |  | test | offen |  |
| AppDesign/tests/read-trace.mjs |  | test | offen |  |
| AppDesign/tests/regelwaechter-faelle.json |  | archiv | bleibt |  |
| AppDesign/tests/regelwaechter.mjs |  | archiv | bleibt |  |
| AppDesign/tests/safari.mjs |  | test | offen |  |
| AppDesign/tests/schnittstelle-zerleger.mjs |  | test | offen |  |
| AppDesign/tests/schnittstelle.mjs |  | test | offen |  |
| AppDesign/tests/start.mjs |  | test | offen |  |
| AppDesign/tests/tippen-katalog.mjs |  | test | offen |  |
| AppDesign/tests/tippen.mjs |  | test | offen |  |
| AppDesign/tests/version.mjs |  | test | offen |  |
| AppDesign/v4/design.css |  | archiv | bleibt |  |
| AppDesign/v4/schnittstelle.json |  | archiv | bleibt |  |
| AppDesign/v4/ui.js |  | archiv | bleibt |  |
| AppDesign/v5/design.css |  | archiv | bleibt |  |
| AppDesign/v5/schnittstelle.json |  | archiv | bleibt |  |
| AppDesign/v5/serviceworker.js |  | archiv | bleibt |  |
| AppDesign/v5/ui.js |  | archiv | bleibt |  |
| AppDesign/template/index.html |  | werkzeug · test | offen |  |
| AppDesign/tools/apps.json |  | werkzeug | offen |  |
| AppDesign/tools/architektur.mjs |  | werkzeug | bleibt |  |
| AppDesign/tools/backlog.mjs |  | werkzeug | bleibt |  |
| AppDesign/tools/bean-aenderungen.mjs |  | werkzeug | offen |  |
| AppDesign/tools/bestand-einfrieren.mjs |  | archiv | bleibt |  |
| AppDesign/tools/bestand.mjs |  | archiv | bleibt |  |
| AppDesign/tools/geraetebild.mjs |  | werkzeug | bleibt |  |
| AppDesign/tools/lagebild.mjs |  | werkzeug | bleibt |  |
| AppDesign/tools/messung.mjs |  | werkzeug | bleibt |  |
| AppDesign/tools/pruefstufe.mjs |  | werkzeug | offen |  |
| AppDesign/tools/regelwaechter.mjs |  | archiv | bleibt |  |
| AppDesign/tools/umbenennen.mjs |  | archiv | bleibt |  |
| AppDesign/tools/veroeffentlichen-selbsttest.mjs |  | werkzeug | offen |  |
| AppDesign/tools/veroeffentlichen.mjs |  | werkzeug | offen |  |
| ReiseLogBuch/.gitignore |  | app | bleibt |  |
| ReiseLogBuch/BACKLOG.md |  | backlog | bleibt |  |
| ReiseLogBuch/CHANGELOG.md |  | archiv | bleibt |  |
| ReiseLogBuch/CLAUDE Versionsgeschichte.md |  | app | bleibt |  |
| ReiseLogBuch/CLAUDE.md |  | app | bleibt |  |
| ReiseLogBuch/PROMPT.md |  | app | bleibt |  |
| ReiseLogBuch/README - Designrichtlinie Reiselogbuch.md |  | app | offen |  |
| ReiseLogBuch/README - Designmodell.md |  | app | bleibt |  |
| ReiseLogBuch/README - Zusammenarbeit allgemein.md |  | app | bleibt |  |
| ReiseLogBuch/README.md |  | app | bleibt |  |
| ReiseLogBuch/icon-180.png |  | app | bleibt |  |
| ReiseLogBuch/icon-512.png |  | app | bleibt |  |
| ReiseLogBuch/index.html |  | app | offen |  |
| ReiseLogBuch/manifest.json |  | app | bleibt |  |
| ReiseLogBuch/sw.js |  | app | offen |  |
| ReiseLogBuch/tests/.gitignore |  | app · test | offen |  |
| ReiseLogBuch/tests/README.md |  | app · test | offen |  |
| ReiseLogBuch/tests/abgleich-regeln.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-abgleich-faelle.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-abgleich-gewuerfelt.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-abgleich-ui.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-abgleich.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-abspielen.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-backup-kachel.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-bausteine.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-bedienung.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-beruehren.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-blatt.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-drehen-iphone.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-drehen-luecke.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-ein-aufbau.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-einstellen.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-fehlersuche.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-feld-cursor.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-feld-rollen.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-feld-tastatur.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-fenster-breite.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-fenster.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-fremdtext.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-gefuehrt.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-gesamt.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-gewuerfelt.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-glas.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-iphone.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-jahre.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-kapsel-pfeile.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-leer.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-liste-still.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-markierung-menues.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-navigation.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-p120.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-preis-km.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-reisemittel-zeile.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-seitenleiste-drehen.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-seitenleiste-hoch.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-seitenleiste-kontextmenue.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-seitenleiste-position.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-smiley-leiste.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-sperre.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-suche-iphone.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-suche-liste.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-suche-menue.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-suche-tabelle.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-suche-woerter.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-suche-zahl.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-tastatur-still.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-texte-ablaeufe.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-verwerfen-abgleich.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-wischen.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/ablauf-zuletzt-geloescht.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/alle.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/alle.sh |  | app · test | offen |  |
| ReiseLogBuch/tests/alt-3.59.3.json |  | app · test | offen |  |
| ReiseLogBuch/tests/backup-regeln.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/bausteine-pruefseite.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/bean-katalog.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/doku-regeln.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/hig.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/kapsel-iphone.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/kontextmenue-regeln.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/link-name.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/oeffnen-position.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/offline-regeln.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/pixelvergleich.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/regeln-ablauf.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/schnittstelle-regeln.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/start-regeln.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/tastatur.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/text-regeln.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/verlauf-vorschlaege.mjs |  | app · test | offen |  |
| ReiseLogBuch/tests/version-regeln.mjs |  | app · test | offen |  |
| ReiseLogBuch-Import/.gitignore |  | import | bleibt |  |
| ReiseLogBuch-Import/CLAUDE.md |  | import | bleibt |  |
| ReiseLogBuch-Import/ERKENNTNISSE.md |  | import | bleibt |  |
| ReiseLogBuch-Import/PROMPT.md |  | import | bleibt |  |
| ReiseLogBuch-Import/README.md |  | import | bleibt |  |
| ReiseLogBuch-Import/werkzeug/beispiel.json |  | import | bleibt |  |
| ReiseLogBuch-Import/werkzeug/package-lock.json |  | import | bleibt |  |
| ReiseLogBuch-Import/werkzeug/package.json |  | import | bleibt |  |
| ReiseLogBuch-Import/werkzeug/pruefen.mjs |  | import | offen |  |

## Nur auf anderen Zweigen

| | Titel | Neuer Platz | Stand | Wortlaut |
|---|---|---|---|---|
| Zweig AppDesign: katalog/entwurf/presentation-commands.js | 3 Zweige | archiv | erledigt (Entwurf, gebaut als Beans presentation und commands in 5.0.0) |  |
| Zweig AppDesign: katalog/zentralkern-architektur.sha256 | bau-0063-field, vorbereitung-5.26.0 | archiv | erledigt (ersetzt durch die Prüfsummen in catalog-documents.js, 5.27.0) |  |
| Zweig AppDesign: katalog/hinweis.js | claude/blissful-mccarthy-lzg8xr, claude/wonderful-sagan-jspjv9 | archiv | erledigt (heißt seit 4.67.0 alert) |  |
| Zweig AppDesign: arbeit › 0074 Frage Wackler ablauf-wischen.md | vorarbeit-prio1 | archiv | offen |  |
| Zweig AppDesign: arbeit › 0074 Veröffentlichen 5.26.0.md | vorarbeit-prio1 | archiv | offen |  |
| Zweig AppDesign: arbeit › Lagebild 0074.md | vorarbeit-prio1 | archiv | offen |  |
| Zweig AppDesign: arbeit › APD-142/app/index.html | vorbereitung-5.5.0 | archiv | erledigt (Versuch, gelöscht mit Ja des Nutzers 05.12.2026, letzter Stand d120ac0) |  |
| Zweig AppDesign: arbeit › APD-142/app/manifest.json | vorbereitung-5.5.0 | archiv | erledigt (Versuch, gelöscht mit Ja des Nutzers 05.12.2026, letzter Stand d120ac0) |  |
| Zweig AppDesign: arbeit › APD-142/app/sw.js | vorbereitung-5.5.0 | archiv | erledigt (Versuch, gelöscht mit Ja des Nutzers 05.12.2026, letzter Stand d120ac0) |  |
| Zweig AppDesign: arbeit › APD-142/basis-1/probe.js | vorbereitung-5.5.0 | archiv | erledigt (Versuch, gelöscht mit Ja des Nutzers 05.12.2026, letzter Stand d120ac0) |  |
| Zweig AppDesign: arbeit › APD-142/basis-1/serviceworker.js | vorbereitung-5.5.0 | archiv | erledigt (Versuch, gelöscht mit Ja des Nutzers 05.12.2026, letzter Stand d120ac0) |  |
| Zweig AppDesign: arbeit › APD-142/basis-2/probe.js | vorbereitung-5.5.0 | archiv | erledigt (Versuch, gelöscht mit Ja des Nutzers 05.12.2026, letzter Stand d120ac0) |  |
| Zweig AppDesign: arbeit › APD-142/basis-2/serviceworker.js | vorbereitung-5.5.0 | archiv | erledigt (Versuch, gelöscht mit Ja des Nutzers 05.12.2026, letzter Stand d120ac0) |  |
| Zweig ReiseLogBuch: tests/ablauf-messung.mjs | 35 Zweige | archiv | erledigt (umgezogen nach tests/pruefseite.mjs in 4.64.0) |  |
| Zweig ReiseLogBuch: tests/ablauf-grossanzeige.mjs | 24 Zweige | archiv | erledigt (umgezogen nach tests/pruefseite.mjs in 4.64.0) |  |
| Zweig ReiseLogBuch: tests/ablauf-schicht-oben.mjs | 18 Zweige | archiv | erledigt (umgezogen nach tests/pruefseite.mjs in 4.64.0) |  |
| Zweig ReiseLogBuch: tests/ablauf-titel-blase.mjs | 24 Zweige | archiv | erledigt (umgezogen nach tests/pruefseite.mjs in 4.64.0) |  |
| Zweig ReiseLogBuch: tests/ablauf-titel-oben.mjs | 23 Zweige | archiv | erledigt (umgezogen nach tests/pruefseite.mjs in 4.64.0) |  |
| Zweig ReiseLogBuch: tests/_bilder.mjs | vorbereitung-3.11.0 | archiv | erledigt (Hilfsskripte für Bilder und Muster, keine Prüfungen) |  |
| Zweig ReiseLogBuch: tests/_muster.mjs | vorbereitung-3.11.0 | archiv | erledigt (Hilfsskripte für Bilder und Muster, keine Prüfungen) |  |
| Zweig ReiseLogBuch-Import: werkzeug/auslesen.py | bau-0072-rlb6 | backlog | offen |  |
| Zweig ReiseLogBuch-Import: werkzeug/ausschreibung.mjs | bau-0072-rlb6 | backlog | offen |  |
