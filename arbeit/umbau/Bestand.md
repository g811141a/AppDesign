# Bestandsliste für den Umbau auf AppDesign 6

Erzeugt von `node werkzeug/bestand.mjs`, nicht von Hand ändern. Platz und Stand stehen in `bestand.json`.

**543 Einträge und 1275 nummerierte Prüffälle, dazu 1033 Arbeitsdokumente: 0 umgezogen, 0 gestrichen, 543 offen**

| Gruppe | Einträge | umgezogen | gestrichen | offen |
|---|---|---|---|---|
| Regeln | 98 | 0 | 0 | 98 |
| Bauteile | 24 | 0 | 0 | 24 |
| Abschnitte | 16 | 0 | 0 | 16 |
| Safari-Erfahrungen | 29 | 0 | 0 | 29 |
| Abweichungen von Apple | 17 | 0 | 0 | 17 |
| Abweichungen des Reiselogbuchs | 4 | 0 | 0 | 4 |
| Beans | 35 | 0 | 0 | 35 |
| Teile ohne Bean | 12 | 0 | 0 | 12 |
| Prüfungen von AppDesign | 25 | 0 | 0 | 25 |
| Prüfungen des Reiselogbuchs | 72 | 0 | 0 | 72 |
| Messungen vom Gerät | 12 | 0 | 0 | 12 |
| Quellen | 186 | 0 | 0 | 186 |
| Vergleichsbilder | 13 | 0 | 0 | 13 |

**Plätze:** `base` Grundlage und Basis-CSS · `flow` Ablauf und Seitenmuster · `bean` Bean, mit Zusicherung und Prüfung · `port` Anschluss · `styles` Stile · `texts` Textdateien und ihre Prüfung · `safari` gemeinsames Safari-Modell mit Messwerten · `test` gemeinsame Prüf-Hilfen und Vorlage als Prüf-App · `werkzeug` Werkzeuge · `app` Reiselogbuch · `quellen` Steckbrief der Bean und Quellenverzeichnis im Katalog · `konzept` Zentralkern-Architektur oder Designrichtlinie 6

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
| R-5.2 | Texteingabe | bean:textview | offen |  |
| R-5.3 | Fehlermeldungen | bean:validation · bean:field | offen |  |
| R-5.4 | Auswahl-Kapsel und Wischzeile | bean:segmentedcontrol | offen |  |
| R-5.5 | Eingabetaste | bean:field | offen |  |
| R-5.6 | ⓧ in Textfeldern | bean:field | offen |  |
| R-5.7 | Schalter | base | offen |  |
| R-5.8 | Bezeichnungen | bean:field | offen |  |
| R-5.9 | Schalterzeilen und Options-Kapsel | base | offen |  |
| R-5.10 | Automatisch speichern | bean:autosave | offen |  |
| R-5.11 | Cursor am Ende | bean:field | offen |  |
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
| G-9 | Smiley-Leiste | bean:emojibar | offen |  |
| G-10 | Statistik als schlichte Liste | app | offen |  |
| G-11 | Speichern über das Teilen-Menü, ehrliche Meldung über Teilen- und Druc | bean:quicklook · port:share | offen |  |
| G-14 | Service Worker ‚network first‘; Versionsnummer, Erstellungszeitpunkt u | bean:serviceworker · werkzeug | offen |  |
| G-15 | Emoji-Varianten gleich behandeln | base | offen |  |
| G-18 | Info-Icon | flow | offen |  |
| G-19 | HIG ‚außerdem‘ | konzept | offen |  |

## Bauteile

| | Titel | Neuer Platz | Stand | Wortlaut |
|---|---|---|---|---|
| 15.1 | Schwebende Schaltfläche | base · bean:scrollview | offen |  |
| 15.2 | Suchfeld | bean:searchfield | offen |  |
| 15.3 | Kopfzeile | bean:navigationbar | offen |  |
| 15.4 | Seitenleiste | bean:splitview · bean:sidebarlist · bean:scrollanchor | offen |  |
| 15.5 | Kapsel | base | offen |  |
| 15.6 | Menü | bean:menu | offen |  |
| 15.7 | Sprechblase (Abfrage) | bean:presentation | offen |  |
| 15.8 | Fenster-Kopfzeile | bean:sheet | offen |  |
| 15.9 | Fenster | bean:sheet · bean:scrollview | offen |  |
| 15.10 | Kasten (Schritt) | flow | offen |  |
| 15.11 | Eingabefeld mit Fehlermeldung | bean:field | offen |  |
| 15.12 | Smiley-Leiste und Auswahl-Kapsel | bean:emojibar · bean:segmentedcontrol | offen |  |
| 15.13 | Tabelle | bean:quicklook | offen |  |
| 15.14 | Info-Icon mit Hinweis | flow | offen |  |
| 15.15 | Schalter (Einstellungen ein/aus) | base | offen |  |
| 15.16 | Options-Kapsel (Optionen beim Erfassen) | base | offen |  |
| 15.17 | iPhone-Ansicht (kompakte Breite) | bean:splitview · flow | offen |  |
| 15.18 | Abgleich zwischen iPad und iPhone | port:sync · bean:backup | offen |  |
| 15.19 | Backup erstellen und Backup laden | bean:backup | offen |  |
| 15.20 | Offline (Start und Hinweis) | bean:pathmonitor · bean:serviceworker | offen |  |
| 15.21 | Messmodus | bean:measure | offen |  |
| 15.22 | Rahmen und Rollbereich | bean:scrollview | offen |  |
| 15.23 | Leerer Zustand | flow | offen |  |
| 15.24 | Zuletzt gelöscht | bean:recentlydeleted | offen |  |

## Abschnitte

| | Titel | Neuer Platz | Stand | Wortlaut |
|---|---|---|---|---|
| Abschnitt 1 | Grundprinzipien | konzept | offen | ändert sich: Paket, Dateien, Stile, Anmeldung nur mit Server |
| Abschnitt 2 | Farben | styles | offen | ändert sich: Vorgabe-Stil statt einziges Aussehen |
| Abschnitt 3 | Schrift und Abstände | base · styles | offen |  |
| Abschnitt 4 | Schaltflächen | base · styles | offen |  |
| Abschnitt 5 | Icons | base | offen |  |
| Abschnitt 6 | Begriffe | texts | offen |  |
| Abschnitt 7 | Fenster (Dialoge) | bean:sheet | offen |  |
| Abschnitt 8 | Eingaben, Pflichtfelder und Fehlermeldungen | bean:field | offen |  |
| Abschnitt 9 | Tabellen (App, HTML und PDF) | bean:quicklook · flow | offen |  |
| Abschnitt 10 | Ausgabe, Teilen und Meldungen | bean:quicklook · bean:dateformatter | offen |  |
| Abschnitt 11 | Versionen und Aktualisierung | konzept · werkzeug | offen |  |
| Abschnitt 12 | Designrichtlinien pflegen | konzept | offen |  |
| Abschnitt 13 | Safari und iPad – technische Erfahrungen | safari | offen |  |
| Abschnitt 14 | Design-Repo AppDesign | konzept | offen | ändert sich: Ordner von AppDesign 6 |
| Abschnitt 16 | HIG-Checkliste | konzept | offen |  |
| Abschnitt 17 | Regelkatalog | werkzeug | offen |  |

## Safari-Erfahrungen

| | Titel | Neuer Platz | Stand | Wortlaut |
|---|---|---|---|---|
| Safari 1 | Sichere Ränder (Dynamic Island, Ecken, Home-Leiste) mit `viewport-fit=cover`; `e | safari | offen |  |
| Safari 2 | Rollt ein Bereich seitlich, zählt Safari (WebKit) seinen rechten Innenabstand ni | safari | offen |  |
| Safari 3 | Eingebauter Schalter `<input type="checkbox" switch>` seit Safari 17.4, Haptik s | safari | offen |  |
| Safari 4 | Speichern über `navigator.share` mit Dateien; Download-Links funktionieren in de | safari | offen |  |
| Safari 5 | Long-Press-Menü und Textauswahl außerhalb von Eingabefeldern und Vorschau abscha | safari | offen |  |
| Safari 6 | Textgröße pro App: ‚Größerer Text‘ unter Einstellungen → Bedienungshilfen → Eins | safari | offen |  |
| Safari 7 | ‚Transparenz reduzieren‘ kommt in der Web-App nicht an: die Einstellung des iPad | safari | offen |  |
| Safari 8 | Beim Drucken nur den Ausgabe-Inhalt zeigen: Seitenleiste, Fenster und deren Abst | safari | offen |  |
| Safari 9 | Elemente mit `display` im CSS brauchen eine eigene `[hidden]`-Regel, sonst bleib | safari | offen |  |
| Safari 10 | Emojis mit und ohne Variantenzeichen (z. B. ☹️/☹) als gleich behandeln. | safari | offen |  |
| Safari 11 | Kein Scroll-Anker: ändern sich beim Drehen die Höhen, springt die Seite. ui.js m | safari | offen |  |
| Safari 12 | Neue Fenstergröße vor `resize` (R-8.1, gemessen 15.11.2026 im WebKit der Prüfumg | safari | offen |  |
| Safari 13 | Ein Drehen meldet mehrere `resize` (R-8.1, gemessen am iPhone 14.11.2026 – `arbe | safari | offen |  |
| Safari 14 | Feste Elemente bekommen ihre neue Größe erst nach `resize` (iPad, Home-Bildschir | safari | offen |  |
| Safari 15 | Verschiebung nach dem Drehen (iPhone, Home-Bildschirm): quer → hoch meldet Safar | safari | offen |  |
| Safari 16 | Oberer Rand nach dem Drehen (iPhone, Home-Bildschirm): quer → hoch – nach der Me | safari | offen |  |
| Safari 17 | Position beim Öffnen: `open(element \| null)` der AD-Bean `scrollview` (R-7.4) –  | safari | offen |  |
| Safari 18 | Zwei Bereiche – nur der Inhalt rollt: Safari am iPhone unterscheidet den Layout- | safari | offen |  |
| Safari 19 | Feld unter der Tastatur antippen: Liegt ein Feld im Rollbereich dort, wo die Tas | safari | offen |  |
| Safari 20 | Tastatur ohne Springen (R-4.5) – gemessen mit dem Muster APD-36 (9 Fassungen, `a | safari | offen |  |
| Safari 21 | Fokus-Rahmen in Textfeldern (R-3.4, gemessen 24.10.2026 in WebKit und Chromium d | safari | offen |  |
| Safari 22 | Leeren und Rückgängig (R-5.6, gemessen am iPad hoch, Safari 26.6.3, 29.10.2026 – | safari | offen |  |
| Safari 23 | Wischgesten (R-7.5): Sauber nur in der Home-Bildschirm-App – in Safari selbst ge | safari | offen |  |
| Safari 24 | Weiches Rollen anhalten: WebKit hält ein laufendes `scrollTo({ behavior: 'smooth | safari | offen |  |
| Safari 25 | Klick nur mit Hörer (Messung P-90 vom 02.11.2026): Safari auf iPad und iPhone sc | safari | offen |  |
| Safari 26 | Klick nach dem Wischen (Messung APD-106 vom 01.11.2026, iPhone): Safari schickt  | safari | offen |  |
| Safari 27 | Loslassen nicht gemeldet: Safari kann in der Web-App am iPad in einen Zustand ko | safari | offen |  |
| Safari 28 | Am oberen Rand kein Klick (iPhone quer, Home-Bildschirm): eine Berührung bis y 2 | safari | offen |  |
| Safari 29 | Neustart ist nicht erkennbar (R-7.2): Safari meldet nicht, warum eine Seite neu  | safari | offen |  |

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

## Beans

| | Titel | Neuer Platz | Stand | Wortlaut |
|---|---|---|---|---|
| swipeactions |  | bean:swipeactions | offen |  |
| alert |  | bean:alert | offen |  |
| sourcehighlight |  | bean:sourcehighlight | offen |  |
| notice |  | bean:notice | offen |  |
| recentlydeleted |  | bean:recentlydeleted | offen |  |
| presentation |  | bean:presentation | offen |  |
| commands |  | bean:commands | offen |  |
| application |  | bean:application | offen |  |
| serviceworker |  | bean:serviceworker | offen |  |
| storage |  | bean:storage · port:storage | offen |  |
| backup |  | bean:backup | offen |  |
| searchfield |  | bean:searchfield | offen |  |
| navigationbar |  | bean:navigationbar | offen |  |
| scrollanchor |  | bean:scrollanchor | offen |  |
| scrollview |  | bean:scrollview | offen |  |
| sidebarlist |  | bean:sidebarlist | offen |  |
| splitview |  | bean:splitview | offen |  |
| pathmonitor |  | bean:pathmonitor | offen |  |
| largecontentviewer |  | bean:largecontentviewer | offen |  |
| expansiontooltip |  | bean:expansiontooltip | offen |  |
| highlight |  | bean:highlight | offen |  |
| longpress |  | bean:longpress | offen |  |
| liveregion |  | bean:liveregion | offen |  |
| appearance |  | bean:appearance | offen |  |
| decimal |  | bean:decimal | offen |  |
| datepicker |  | bean:datepicker | offen |  |
| dateformatter |  | bean:dateformatter | offen |  |
| textview |  | bean:textview | offen |  |
| emojibar |  | bean:emojibar | offen |  |
| guidedform |  | bean:guidedform | offen |  |
| field |  | bean:field | offen |  |
| autosave |  | bean:autosave | offen |  |
| validation |  | bean:validation | offen |  |
| segmentedcontrol |  | bean:segmentedcontrol | offen |  |
| quicklook |  | bean:quicklook | offen |  |

## Teile ohne Bean

| | Titel | Neuer Platz | Stand | Wortlaut |
|---|---|---|---|---|
| Kopf | Version, Berührung | base | offen |  |
| Icons | Symbole aus Lucide | base | offen |  |
| Hilfen | HTML, Kalender, Zeichen | base | offen |  |
| Speicher der Seite | gemerkte Werte je Gerät | port:storage | offen |  |
| Menüs und Sprechblasen | 323 Zeilen | bean:menu | offen |  |
| Dialoge | Fenster in der Mitte, 343 Zeilen | bean:sheet | offen |  |
| Tastatur | Tastatur und sichtbarer Bereich, 335 Zeilen | bean:keyboardlayoutguide | offen |  |
| Aufbau nach Gerät | schmal oder breit | base | offen |  |
| Backup-Datei | erstellen und laden | port:files · port:share · bean:backup | offen |  |
| Abgleich | zwischen Geräten, 330 Zeilen | port:sync · bean:backup | offen |  |
| Messmodus | 122 Zeilen | bean:measure | offen |  |
| Namensraum AD | öffentliche Namen | werkzeug | offen |  |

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
| Reiselogbuch ablauf-kapsel-pfeile.mjs | 0 Nummern | bean:segmentedcontrol | offen |  |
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
| 2026-10-19 iPhone quer Suche Fenster Gesamtausgaben.txt |  | safari | offen |  |
| 2026-10-20 iPad quer Fenster Ort.txt |  | safari | offen |  |
| 2026-10-20 iPhone hoch Fenster Ort.txt |  | safari | offen |  |
| 2026-10-22 iPhone hoch Ränder.txt |  | safari | offen |  |
| 2026-10-22 iPhone quer Ränder.txt |  | safari | offen |  |
| 2026-10-24 iPhone hoch Blatt Zug am Rand.txt |  | safari | offen |  |
| 2026-10-26 iPhone quer Blatt Ort Quartier.txt |  | safari | offen |  |
| 2026-11-02 iPad quer Titel antippen Messmodus.txt |  | safari | offen |  |
| 2026-11-06 iPhone quer Mehr-Menü oberer Rand.txt |  | safari | offen |  |
| 2026-11-07 iPhone quer Mehr-Knopf oben 1.txt |  | safari | offen |  |
| 2026-11-07 iPhone quer Mehr-Knopf oben 2.txt |  | safari | offen |  |
| 2026-12-13 iPhone quer Tastatur Ort Programm.txt |  | safari | offen |  |

## Quellen

| | Titel | Neuer Platz | Stand | Wortlaut |
|---|---|---|---|---|
| https://developer.apple.com/design/human-interface-guidelines | HIG (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/design/resources/ | Apple Design Resources (in 1 Datei) | quellen | offen |  |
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
| https://developer.apple.com/design/human-interface-guidelines/menus | HIG – Menus (in 4 Dateien) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/popovers | HIG – Popovers (in 3 Dateien) | quellen | offen |  |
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
| https://developer.apple.com/videos/play/wwdc2020/10052/ | WWDC20 Build with iOS pickers, menus and actions (in 1 Datei) | quellen | offen |  |
| https://support.apple.com/102629 | Apple Support 102629 (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/feedback | HIG Feedback (in 2 Dateien) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/launching | HIG Launching (in 1 Datei) | quellen | offen |  |
| https://web.dev/learn/pwa/update | web.dev (in 1 Datei) | quellen | offen |  |
| https://support.apple.com/guide/ipad/open-multiple-windows-of-an-app-ipad8dfdf86b/ipados | Apple Support (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/videos/play/wwdc2019/214/ | WWDC19, Implementing Dark Mode on iOS (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/forums/thread/22911 | Apple-Forum: Drucken in Vollbild-Web-App (in 1 Datei) | quellen | offen |  |
| https://support.apple.com/en-lamr/108806 | Apple Support 108806 (in 1 Datei) | quellen | offen |  |
| https://support.apple.com/102329 | Apple Support 102329 (in 1 Datei) | quellen | offen |  |
| https://support.apple.com/en-by/123096 | Apple Support 123096 (in 1 Datei) | quellen | offen |  |
| https://bugs.webkit.org/show_bug.cgi?id=301994 | WebKit Bug 301994 (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/forums/thread/800134 | Apple-Forum: sicherer Rand nach dem Drehen falsch (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/tutorials/data/documentation/swiftui/view/swipeactions(edge:allowsfullswipe:content | SwiftUI swipeActions (in 2 Dateien) | quellen | offen |  |
| https://developer.apple.com/tutorials/data/documentation/swiftui/view/swipeactionscontainer( | swipeactionscontainer( (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uiswipeactionsconfiguration.md | uiswipeactionsconfiguration.md (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uicontextualaction.md | uicontextualaction.md (in 1 Datei) | quellen | offen |  |
| https://bugs.webkit.org/show_bug.cgi?id=182671 | show_bug.cgi?id=182671 (in 1 Datei) | quellen | offen |  |
| https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/is | is (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/tutorials/data/documentation/uikit/uikit-catalog-creating-and-customizing-views-and-controls.md | UIKit Catalog (Apple Developer) (in 2 Dateien) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/views-and-controls.md | Views and controls (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/split-views | HIG Split Views (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/tutorials/data/design/human-interface-guidelines/menus.json | menus.json (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uiviewcontroller/dismiss(animated:completion | dismiss (in 2 Dateien) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uiviewcontroller/presentedviewcontroller | presentedViewController (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uiaction | UIAction (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uideferredmenuelement/uncached(_ | uncached (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/swiftui/view/sheet(item:ondismiss:content | sheet(item:) (in 1 Datei) | quellen | offen |  |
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
| https://developer.apple.com/videos/play/wwdc2019/261/ | 261 (in 1 Datei) | quellen | offen |  |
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
| https://developer.apple.com/documentation/uikit/uiview/sizetofit( | Apple: sizeToFit() (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/entering-data | HIG Entering data (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/edit-menus | HIG Edit menus (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uiapplicationdelegate/application(_:didfinishlaunchingwithoptions | application(_:didFinishLaunchingWithOptions:) (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/library/archive/documentation/General/Reference/InfoPlistKeyReference/Articles/CoreFoundationKeys.html | Core Foundation Keys (in 1 Datei) | quellen | offen |  |
| https://caniuse.com/mdn-api_serviceworkerregistration_updateviacache | caniuse (in 1 Datei) | quellen | offen |  |
| https://developer.mozilla.org/docs/Web/API/ServiceWorkerRegistration/updateViaCache | MDN (in 1 Datei) | quellen | offen |  |
| https://onbugs.webkit.org/show_bug.cgi?id=254283 | WebKit 254283 (in 1 Datei) | quellen | offen |  |
| https://bugs.webkit.org/show_bug.cgi?id=180826 | WebKit 180826 (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uifindinteraction.md | Apple – UIFindInteraction (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uifindsession.md | Apple – UIFindSession (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/videos/play/wwdc2026/292/ | Apple – Design intuitive search experiences (WWDC26) (in 1 Datei) | quellen | offen |  |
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
| https://developer.apple.com/documentation/uikit/uipopovercontroller/present(from:permittedarrowdirections:animated | Seite (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uibarbuttonitem/menu | Seite (in 2 Dateien) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uisheetpresentationcontroller/detent/custom(identifier:resolver | custom(identifier:resolver (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uimenuelement/subtitle | subtitle (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/videos/play/wwdc2022/10070/ | Build a desktop-class iPad app (WWDC22) (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uiadaptivepresentationcontrollerdelegate/presentationcontrollerdiddismiss(_ | didDismiss (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uiadaptivepresentationcontrollerdelegate/presentationcontrollershoulddismiss(_ | shouldDismiss (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uiviewcontroller/ismodalinpresentation | isModalInPresentation (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uimodalpresentationstyle/popover | popover (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uimodalpresentationstyle/pagesheet | pageSheet (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/swiftui/view/confirmationdialog(_:ispresented:titlevisibility:actions | confirmationDialog (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uiview/tintadjustmentmode-swift.property | tintAdjustmentMode (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uiresponder/canperformaction(_:withsender | canPerformAction (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uiresponder/validate(_ | validate (in 1 Datei) | quellen | offen |  |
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
| https://developer.apple.com/documentation/uikit/uiactionsheet.md | UIActionSheet (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/forums/thread/720480 | Entwicklerforum 720480 (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/popovers.md | HIG – Popovers (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/support/enrollment/ | enrollment (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/xcode-cloud/get-started | get-started (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/programs/whats-included/ | whats-included (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/forums/thread/800125 | 800125 (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/help/app-store-connect/manage-app-accessibility/larger-text-evaluation-criteria | Larger Text evaluation criteria (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/design/human-interface-guidelines/gestures | HIG – Gestures (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/forums/thread/794998 | Apple-Entwicklerforum (in 1 Datei) | quellen | offen |  |
| https://webkit.org/blog/15865/webkit-features-in-safari-18-0/ | WebKit – Features in Safari 18.0 (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/foundation/bundle/preferredlocalizations | preferredLocalizations (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/xcode/localizing-and-varying-text-with-a-string-catalog | String Catalog (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/tipkit/highlightingappfeatureswithtipkit | TipKit – Highlighting app features (in 1 Datei) | quellen | offen |  |
| https://lists.w3.org/Archives/Public/public-dxwg-wg/2017Sep/0060.html | W3C-Liste – Kennungen für Anforderungen (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uisplitviewcontroller/splitbehavior-swift.enum/tile | tile (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uisplitviewcontroller/splitbehavior-swift.enum/overlay | overlay (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/uikit/uisplitviewcontroller/preferredsplitbehavior | preferredsplitbehavior (in 1 Datei) | quellen | offen |  |
| https://developer.apple.com/documentation/swiftui/view/menuactiondismissbehavior(_ | menuactiondismissbehavior(_ (in 1 Datei) | quellen | offen |  |
| https://support.apple.com/en-by/guide/iphone/iph12eb1545e/ios | Flyer (in 1 Datei) | quellen | offen |  |
| https://support.apple.com/guide/iphone/learn-iphone-screen-visual-intelligence-emvqp5vyxukx/ios | Bildschirm (in 1 Datei) | quellen | offen |  |
| https://support.apple.com/guide/shortcuts/use-apple-intelligence-in-shortcuts-tpg3vrvwmclv/ios | Kurzbefehle (in 1 Datei) | quellen | offen |  |

## Vergleichsbilder

| | Titel | Neuer Platz | Stand | Wortlaut |
|---|---|---|---|---|
| apple-referenz/ipad/einstellungen/einstellungen-01-hoch.png |  | quellen | offen |  |
| apple-referenz/ipad/einstellungen/einstellungen-02-quer.png |  | quellen | offen |  |
| apple-referenz/ipad/notizen/notizen-01-hoch.png |  | quellen | offen |  |
| apple-referenz/ipad/notizen/notizen-02-quer.png |  | quellen | offen |  |
| apple-referenz/iphone/notizen/notizen-01-notiz-bearbeiten.png |  | quellen | offen |  |
| apple-referenz/iphone/notizen/notizen-02-ordner-kontextmenue.png |  | quellen | offen |  |
| apple-referenz/iphone/notizen/notizen-03-neue-notiz.png |  | quellen | offen |  |
| apple-referenz/iphone/notizen/notizen-04-notiz-menue.png |  | quellen | offen |  |
| apple-referenz/iphone/notizen/notizen-05-notiz-ansehen.png |  | quellen | offen |  |
| apple-referenz/iphone/notizen/notizen-06-notizliste.png |  | quellen | offen |  |
| apple-referenz/iphone/notizen/notizen-07-ordner.png |  | quellen | offen |  |
| apple-referenz/iphone/notizen/notizen-08-suche-leer.png |  | quellen | offen |  |
| apple-referenz/iphone/notizen/notizen-09-suche-treffer.png |  | quellen | offen |  |
