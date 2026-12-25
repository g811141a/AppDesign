# AppDesign – Versionsgeschichte

Versionsnummer **Hauptversion.Nebenversion.Korrektur** – gleich der Version der Designrichtlinie
allgemein. Hauptversion = neuer Ordner (`v5/`), Apps werden bewusst umgestellt.

## 5.27.0 – 25.12.2026

AppDesign 5.27.0 · Designrichtlinie allgemein 5.27.0 · Zusammenarbeit allgemein 3.32.0 · keine App gehoben

Konzept und Umsetzungsplan für AppDesign 6 im Bean-Katalog (Nutzer 24.12.2026, Sitzung AppDesign 0063, im Chat). An den Bausteinen ändert sich nichts, keine App muss gehoben werden. Veröffentlichung freigegeben (Nutzer 24.12.2026, Sitzung AppDesign 0063, im Chat: ‚Ja, 5.27.0 nach 3.83.0 veröffentlichen, wenn alles grün ist‘).

**APD-149 – Zielbild und Weg zu AppDesign 6**

- **Bean-Katalog:** Unter ‚Grundlagen‘ stehen Zentralkern-Architektur (0.15.2, Entwurf) und Umsetzungsplan (0.4.9, Entwurf) als PDF, mit Seitenzahlen im Inhaltsverzeichnis, antippbaren Verweisen und einem Rücksprung oben rechts auf jeder Seite. Die Links nennen die Version und kommen aus `katalog/catalog-documents.js`.
- **`werkzeug/architektur.mjs`** baut beide PDF. Passt eines nicht mehr zu seinem Text, wird `doku-regeln` rot – so zeigt der Katalog immer die letzte Version.
- **Änderungslog:** Die neueste Version steht immer oben, auch wenn sie keine Bean ändert (‚Keine Bean geändert‘).
- **Datenschutz:** Das echte Reisetagebuch in `VERLAUF.md` ist durch ein erfundenes Beispiel ersetzt (Nutzer 24.12.2026, Sitzung AppDesign 0063, im Chat: ‚Ja‘).
- **`werkzeug/bestand.mjs`** und `arbeit/umbau/`: Bestandsliste, ausgehend von jeder Datei der drei Repos, jedem Absatz der Anleitungen und jedem Namen im Code, je mit neuem Platz, Kapitel im Konzept und Schritt im Umsetzungsplan. 33 eingebaute Fehler werden rot. Aus dem Zweig `vorarbeit-prio1` sind 52 Dokumente nach `arbeit/` übernommen.
- **Zusammenarbeit 3.32.0:** 0 Nr. 32 bis 34; `CLAUDE.md` 2.21.0 nennt beide Dokumente unter ‚Zuerst lesen‘.
- **Prüfungen:** APD-149/S-106 (`katalog`: Links nennen die letzte Version, PDF sind da), APD-149/S-107 (`doku`: PDF und Bestandsliste aktuell, Gegenprobe `DOCUMENTS_GEGENPROBE=1`).
- AD-Bean: keine, weil nur Katalog, Werkzeuge und Texte geändert sind

## 5.26.0 – 24.12.2026

AppDesign 5.26.0 · Designrichtlinie allgemein 5.26.0 · Zusammenarbeit allgemein 3.31.0 · Reiselogbuch 3.83.0 (Fassung 5.26.0)

Veröffentlichung gemeinsam als Reiselogbuch 3.83.0 mit AppDesign 5.26.0 (Nutzer 24.12.2026, Sitzung AppDesign 0063, im Chat: ‚Gemeinsam als 3.83.0 veröffentlichen‘); ein voller Prüflauf für alle sechs Versionen.

Ja zum Bau (Nutzer 24.12.2026, Sitzung AppDesign 0063, im Chat: ‚Ja und fange an mit der umsetzung aller teile wo du mich nicht dazu brauchst‘). Grundlage: `arbeit/APD-149 0063 Rest auf Beans.md`. Für den Nutzer ändert sich nichts. Usertest: P-158 im Reiselogbuch.

**APD-199 – Automatisch speichern und verwerfen als Bean**

- **`v5/ui.js`:** Die neue Bean `autosave` speichert ein Fenster alle 10 s, beim Verlassen der App und mit dem Häkchen, und stellt nach dem Verwerfen den Stand vom Öffnen her. Nur ansehen ändert nichts. Bisher stand das im
  Reiselogbuch zweimal, dort steckten die Fehler 0069/F-3 und 0069/F-4.
- **Prüfungen:** APD-199/T-1 bis APD-199/T-5 im Bean-Katalog.
- AD-Bean: `autosave` (neu)

**APD-200 – Pflichtfelder und Auswahl als Bean**

- **`v5/ui.js`:** Die neue Bean `validation` prüft die Angaben eines Fensters, zeigt Meldungen erst nach einer Eingabe und springt beim Häkchen zur ersten fehlenden Angabe. `segmentedcontrol` kann jetzt eine Auswahl halten
  (`control`); Werte, die es nicht kennt, bleiben erhalten.
- **Vorlage:** nutzt `validation`.
- **Prüfungen:** APD-200/T-1 bis APD-200/T-4 im Bean-Katalog; APD-200/T-5 jedes genannte Symbol gibt es (`schnittstelle`, Gegenprobe `schnittstelle:unknownIcon`).
- AD-Bean: `validation` (neu), `segmentedcontrol`

**APD-201 – Liste der Seitenleiste als Bean, gemeinsame Hilfen**

- **`v5/ui.js`:** Die neue Bean `sidebarlist` zeichnet Kopf, Suche, Zeilen mit Abschnitten, leeren Zustand und Fuß und meldet Antippen und langes Drücken. Das stand im Reiselogbuch zweimal und in der Vorlage.
- **Reine Funktionen:** `AD.calendar` (Kalendertage), `AD.graphemes` und `AD.emojis` (Zeichen und Smileys), `AD.fieldTileHtml` (Kachel mit Feldern, R-6.6).
- **Prüfungen:** APD-201/T-1 bis APD-201/T-4 im Bean-Katalog. Der erzeugte Aufbau des Reiselogbuchs ist in 22 Ansichten gleich wie in 3.82.0.
- **Prüfungen:** `backup-regeln` (APD-196/T-1) wartet nach jedem Schreiben, bis beide Fenster denselben Speicher lesen – WebKit reicht ihn unter Last bis zu 7 ms später weiter.
- AD-Bean: `sidebarlist` (neu), `emojibar`, `textview`

**APD-149 – Zentralkern-Architektur und Änderungslog im Bean-Katalog**

- **`README - Zentralkern-Architektur.md`, `katalog/zentralkern-architektur.pdf`:** Die Zentralkern-Architektur (Nucleus-Modell) beschreibt Aufbau und Weiterentwicklung des Frameworks (Version 0.2.0, Entwurf zur Freigabe). Im
  Bean-Katalog steht sie oben unter ‚Grundlagen‘. `werkzeug/architektur.mjs` baut das PDF.
- **Bean-Katalog, Änderungen:** Darunter führt ‚Änderungen‘ zum Änderungslog aller Beans, die neueste Version zuerst; eine Bean antippen öffnet ihre Seite. Der Verlauf jeder Bean ist jetzt vollständig, bisher fehlten dort
  40 von 63 Änderungen seit 5.17.0.
- **`werkzeug/bean-aenderungen.mjs`:** erzeugt das Änderungslog aus dem CHANGELOG und dem Vergleich der Fassungen.
- **Prüfungen:** `bean-katalog` APD-149/S-103 und APD-149/S-104, `doku-regeln` APD-149/S-105: rot, wenn eine geänderte Bean im CHANGELOG fehlt oder das Änderungslog veraltet ist (Gegenprobe `BEAN_CHANGES_GEGENPROBE=1`).
- AD-Bean: keine, weil sich nur der Bean-Katalog und Werkzeuge ändern.

**APD-128 – Selbsttest der Prüfstufe** (selbst gefunden, Sitzung AppDesign 0074)

- **`werkzeug/veroeffentlichen-selbsttest.mjs`:** Der Fall APD-128/M-8 suchte in `index.html` des Reiselogbuchs eine Zeile, die mit 3.83.0 in die AD-Bean `validation` ging, und brach `los` vor dem Prüflauf ab. Er nimmt jetzt das
  erste Ereignis der App, geprüft wird dasselbe. Die Apps sind nicht betroffen.
- AD-Bean: keine, weil sich nur ein Selbsttest ändert.

## 5.25.0 – 24.12.2026

AppDesign 5.25.0 · Designrichtlinie allgemein 5.25.0 · Zusammenarbeit allgemein 3.31.0 · Reiselogbuch 3.82.0 (Fassung 5.25.0)

Nicht einzeln veröffentlicht. Veröffentlichung gemeinsam als Reiselogbuch 3.83.0 mit AppDesign 5.26.0 (Nutzer 24.12.2026, Sitzung AppDesign 0063, im Chat: ‚Gemeinsam als 3.83.0 veröffentlichen‘).

Ja zum Bau (Nutzer 24.12.2026, Sitzung AppDesign 0063, im Chat: ‚Ja‘ auf ‚Soll ich dunklen Modus, Versionshinweis und Zwei-Fenster-Schutz als 3.82.0 bauen, ohne zu veröffentlichen?‘). Texte und Punkte 1 bis 8 freigegeben
(Nutzer 24.12.2026, Sitzung AppDesign 0063, im Chat: ‚Ja‘). Muster und Proben aus den Sitzungen AppDesign 0069 bis 0073. Usertest: P-158 im Reiselogbuch.

**APD-80 – Dunkler Modus mit mehr Kontrast** (Variante D mit hellerem Blau, Nutzer 24.12.2026, Sitzung AppDesign 0073, im Chat)

- **`v5/design.css`:** Kacheln, Fenster und Menüs heben sich im dunklen Modus deutlicher ab: Flächen eine halbe Stufe heller (Kachel #242426), feine Kante heller, grauer und blauer Text besser lesbar. Die Seite bleibt
  schwarz, hell und Ausgabe unverändert. Menü, Sprechblase und Erklärung haben mit `--menu-bg` eine gemeinsame Fläche.
- **Prüfungen:** APD-80/T-1 (Kachel und Kante gegen die Seite), APD-80/T-2 (eine Fläche für Menüs) in `hig`. Blauer Text wird dunkel jetzt mitgeprüft (R-10.2), bisher war er ausgenommen.
- AD-Bean: keine, weil sich nur Farbwerte ändern.

**APD-195 – Hinweis, wenn eine neue Version bereitliegt** (`arbeit/0071 Ergebnis APD-195 Neue Version.md`)

- **`v5/ui.js`, `v5/serviceworker.js`:** Liegt eine neue Version vollständig auf dem Gerät, steht unten eine Karte ‚Neue Version‘ mit ‚Neu laden‘ und x. Neu geladen wird nur auf Tipp und nie bei offenem Fenster, Menü oder
  Eingabefeld. Wirkt erst ab der Version nach dieser.
- **Prüfungen:** APD-195/T-1 bis APD-195/T-13 in `offline`, Gegenproben APD-195/U-1 bis APD-195/U-3.
- AD-Bean: `application`, `notice`, `serviceworker`

**APD-196 – Zwei offene Fenster überschreiben sich nicht**

- **`v5/ui.js` (`storage`):** Hat ein anderes Fenster derselben App inzwischen gespeichert, wird sein Stand beim Speichern dazugeführt, je Feld gilt das Neuere (R-9.3). Zu sehen ist der gemeinsame Stand beim nächsten Start.
- **Prüfungen:** APD-196/T-1 (`checkZweiFenster`), vorher rot.
- AD-Bean: `storage`, `backup`

**APD-197 – Abgleich: nach der Frist nach ‚Zuletzt gelöscht‘**

- **`v5/ui.js` (`createSync`):** Hat das andere Gerät einen Eintrag vor mehr als 30 Tagen gelöscht, kommt er hier nach ‚Zuletzt gelöscht‘, statt sofort zu verschwinden. Endgültig Gelöschtes bleibt weg.
- **Prüfungen:** APD-197/T-1 in `abgleich`.
- AD-Bean: `recentlydeleted`

**APD-198 – ‚Daten nicht lesbar‘**

- **`v5/ui.js` (`storage`):** Konnte beim Start ein Teil der Daten nicht gelesen werden, sagt es ein Hinweisfenster.
- **Prüfungen:** APD-198/T-1 in `backup`.
- AD-Bean: `storage`

**Aus der Fehlersuche** (`arbeit/0069 Ergebnis Fehlersuche.md`, `arbeit/0070 Ergebnis Tippdauer.md`, `arbeit/0073 Ergebnis APD-80 Kontrast dunkel.md`)

- **Smiley vor einem Leerzeichen:** danach steht nur noch ein Leerzeichen (R-5.2, APD-149/S-84).
- **Zahlenfeld:** Rücktaste und Entfernen am Tausenderpunkt löschen die Ziffer daneben.
- **Suchtreffer in blauen Links** haben dieselbe lesbare Schrift wie andere Treffer, Gegenprobe `masse:treffer`.
- **⌘.** gleich nach dem Wechsel in ein Feld schließt das Fenster.
- **Prüfungen:** Chromium tippt mit einem Finger, der 130 ms aufliegt (`fingerTipp`, `tests/tippen.mjs`), neue Teile `tippen` in `bean-katalog`.
- AD-Bean: `textview`, `decimal`, `searchfield`

## 5.24.0 – 23.12.2026

AppDesign 5.24.0 · Designrichtlinie allgemein 5.24.0 · Zusammenarbeit allgemein 3.31.0 · Reiselogbuch 3.81.0 (Fassung 5.24.0)

Nicht einzeln veröffentlicht. Veröffentlichung gemeinsam als Reiselogbuch 3.83.0 mit AppDesign 5.26.0 (Nutzer 24.12.2026, Sitzung AppDesign 0063, im Chat: ‚Gemeinsam als 3.83.0 veröffentlichen‘).

Ja zum Bau (Nutzer 23.12.2026, Sitzung AppDesign 0061, im Chat). Die Regeltexte dazu
(`arbeit/RLB-141 0063 Wortlaut.md`) und APD-194 sind freigegeben und eingesetzt (Nutzer 23.12.2026, Sitzung AppDesign 0063, im Chat: ‚Ja‘ auf die Frage nach den elf Texten und dem Hinweis neben dem Titel).

**RLB-141 – Ein Aufbau für alle Geräte und Formate** (Reiselogbuch 3.81.0)

- **`v5/ui.js`:** Steht im Rollbereich eine haftende Hinweisleiste (`.ad-notice.bar`), zählt ihre Unterkante als oberer Rand. Der oberste Eintrag bleibt beim Drehen und bei anderer Textgröße unter ihr stehen, und die Suche springt
  nicht mehr hinter sie. Vorher verdeckte die Leiste den obersten Tag eines gesperrten oder gelöschten Reiselogbuchs.
- **Designrichtlinie:** R-6.6 ‚Einträge immer als Kacheln‘; dazu R-1.10, R-6.1, R-6.5, R-6.7, 3, 9, 15.13 und 15.24.
- **Schnittstelle:** `AD.compactWidth` entfällt, keine App fragt mehr danach.
- **Prüfungen:** RLB-141/T-5 und RLB-141/T-7 im Reiselogbuch (`ablauf-ein-aufbau`). R-6.6 (`hig`) meldet jetzt jede Tabelle im Inhalt, auf jedem Gerät und in jeder Breite, Gegenprobe `masse:tabelle`. Sie ersetzt die
  Prüfung auf den haftenden Tabellenkopf (R-6.7), den es im Inhalt nicht mehr gibt.
- AD-Bean: `scrollview`, `searchfield`

**APD-194 – Fensterkopf am iPhone quer bleibt gleich hoch** (selbst gefunden)

- **`v5/design.css`:** Erschien beim Eintragen ‚Automatisch gespeichert um …‘ unter dem Titel, wurde der Kopf 12 px höher, und der Inhalt sprang unter dem Finger weg. Am iPhone quer steht der Hinweis jetzt neben dem
  Titel, der Kopf bleibt 32 px hoch (R-2.4).
- **Prüfungen:** APD-194/T-1 nach jedem Schritt (`hig`), Gegenprobe `masse:fensterkopf`; APD-194/T-2 im Reiselogbuch (`ablauf-preis-km`).
- AD-Bean: keine, weil nur Werte im gemeinsamen CSS des Fensterkopfs.

**Zeile Reisemittel: Verlauf und Pfeil am Rand auch beim Suchen**

- **`v5/ui.js`:** Beim Suchen verlor die seitlich wischbare Zeile am iPhone ihren Verlauf und den kleinen Pfeil am Rand, weil der Neuaufbau die Zeile behält und ihre Klassen zurücksetzt. Selbst gefunden und behoben.
- **Prüfungen:** Grundregel R-5.4 (`hig`) in RLB-141/T-7 (`ablauf-ein-aufbau`), vorher rot. R-6.3 zählt die Einträge einer Wischzeile nicht als hinausragend, wenn Icon und Name je ein Block sind.
- AD-Bean: `segmentedcontrol`

## 5.23.0 – 23.12.2026

AppDesign 5.23.0 · Designrichtlinie allgemein 5.23.0 · Zusammenarbeit allgemein 3.31.0 · Reiselogbuch 3.80.0 (Fassung 5.23.0)

Nicht einzeln veröffentlicht. Veröffentlichung gemeinsam als Reiselogbuch 3.83.0 mit AppDesign 5.26.0 (Nutzer 24.12.2026, Sitzung AppDesign 0063, im Chat: ‚Gemeinsam als 3.83.0 veröffentlichen‘).

Ja zum Bau (Nutzer 23.12.2026, Sitzung AppDesign 0063, im Chat: ‚Ja, alle fünf Punkte frei‘). Der Wortlaut dazu
(`arbeit/APD-139 0063 Wortlaut.md`) und zu APD-189 (`arbeit/APD-189 0063 Wortlaut.md`) ist freigegeben und eingesetzt (Nutzer 23.12.2026, Sitzung AppDesign 0063, im Chat: ‚Ja, alle zwölf Regeltexte so einsetzen‘).

**APD-139 – Geführte Erfassung** (Muster `arbeit/APD-139 0063 Muster geführte Erfassung.html`, Testfall-Liste und Apple-Abgleich `arbeit/APD-139 0061 Entscheidungsvorlage.md`)

- **`v5/ui.js`, `v5/design.css`:** Die neue Bean `guidedform` führt Seite für Seite durch ein vorhandenes Formular im Fenster. Sie zeigt die vorhandenen Felder und kopiert nichts, deshalb gelten ⓧ, Rückgängig,
  Vorschläge, Smiley-Leisten, Fehlermeldungen und das automatische Speichern unverändert. Die Maske bleibt, wie sie ist.
- **Ablauf:** Icon ‚Geführt erfassen‘ in der Kopfzeile, je Seite Überschrift, Hilfesatz und Felder, unten ‚Weiter‘ bzw. ‚Überspringen‘. ‚Schritt 1 von 6‘ öffnet die Übersicht, ‚Fertig‘ führt zurück zur Maske. Ab der
  zweiten Seite steht links ‚Zurück‘ statt x (Apple, HIG ‚Sheets‘).
- **Abweichungen vom Muster:** ‚Schritt 1 von 6‘ ist eine schwebende Kapsel statt bloßem Text (R-3.2). Das Häkchen bleibt weiß, solange ‚Weiter‘ blau ist (R-3.3, höchstens eine blaue Hauptaktion je Fenster).
- **Wenig Höhe** (iPhone quer mit Tastatur): Fortschritt und ‚Weiter‘ stehen in einer Zeile.
- **`presentation`:** Die Frage ‚Änderungen verwerfen‘ zeigt auf die sichtbare Schaltfläche links, also auch auf ‚Zurück‘.
- **Prüfungen:** APD-139/T-1 bis APD-139/T-6 und APD-139/T-9 im Bean-Katalog in allen vier Lagen, Gegenprobe `katalog:weiterMitFehler`; APD-139/T-7 bis APD-139/T-9 im Reiselogbuch (`ablauf-gefuehrt`).
- AD-Bean: `guidedform` (neu), `presentation`

## 5.22.0 – 23.12.2026

AppDesign 5.22.0 · Designrichtlinie allgemein 5.22.0 · Zusammenarbeit allgemein 3.31.0 · Reiselogbuch 3.79.0 (Fassung 5.22.0)

Nicht einzeln veröffentlicht. Veröffentlichung gemeinsam als Reiselogbuch 3.83.0 mit AppDesign 5.26.0 (Nutzer 24.12.2026, Sitzung AppDesign 0063, im Chat: ‚Gemeinsam als 3.83.0 veröffentlichen‘).

Ja zum Bau (Nutzer 23.12.2026, Sitzung AppDesign 0063, im Chat: ‚Ja, alle fünf Punkte frei‘). Der Wortlaut zu 15.2 und R-2.3
(`arbeit/APD-189 0063 Wortlaut.md`) ist freigegeben und mit 5.23.0 eingesetzt.

**APD-189 – Suche ganz in der AD-Bean `searchfield`** (Entwurf `arbeit/APD-189 0063 Entwurf searchfield.md`)

- **`v5/ui.js`:** Die App nennt nur noch, was ein Eintrag ist (`entries`) und welche Felder durchsucht werden (`fields`). Die Bean sucht, filtert und zählt (`matches`, `visibleEntries`, `resultCountOf`), hält
  beide Suchfelder gleich (`linkedSearchfield`) und stellt ‚Suchen‘ im Menü (`command()`) und ⌘F (`available`). Am Verhalten ändert sich nichts.
- **Trefferzahl:** Gezählt werden wie bisher die gelben Stellen, wie die App sie zeichnet (`html` am Feld). Im gespeicherten Text gezählt weicht die Zahl ab; das weist eine Gegenprobe nach.
- **Entfallen:** `AD.searchMenuItems` und `AD.searchRegister`; `AD.findsAll` und `AD.findsAny` sind nur noch für Prüfungen.
- **Vorlage und Katalog** nutzen die neuen Eigenschaften.
- **Prüfungen:** APD-189/T-1 bis APD-189/T-5 im Reiselogbuch (`ablauf-suche-zahl`), APD-189/T-6 alte Namen (`schnittstelle`).
- AD-Bean: `searchfield` (Schnittstelle erweitert)

## 5.21.0 – 23.12.2026

AppDesign 5.21.0 · Designrichtlinie allgemein 5.21.0 · Zusammenarbeit allgemein 3.31.0 · Reiselogbuch 3.78.0 (Fassung 5.21.0)

Nicht einzeln veröffentlicht. Veröffentlichung gemeinsam als Reiselogbuch 3.83.0 mit AppDesign 5.26.0 (Nutzer 24.12.2026, Sitzung AppDesign 0063, im Chat: ‚Gemeinsam als 3.83.0 veröffentlichen‘).

Ja zum Bau (Nutzer 23.12.2026, Sitzung AppDesign 0063, im Chat: ‚heute Nacht alle fünf bauen, nichts veröffentlichen‘). Der Wortlaut zu
APD-184, APD-185 und APD-187 und der Bau von APD-186 und RLB-134 sind freigegeben (Nutzer 23.12.2026, Sitzung AppDesign 0063, im Chat: ‚Ja, alle fünf Punkte frei‘). Der Wortlaut zu APD-186 und RLB-134
(`arbeit/0063 Wortlaut Schatten und Liste.md`) ist freigegeben und eingesetzt (Nutzer 23.12.2026, Sitzung AppDesign 0063, im Chat: ‚Ja, alle zwölf Regeltexte so einsetzen‘). Usertest: P-158 im Reiselogbuch.

**APD-184 – Ausgewähltes liegt flach**

- **`v5/design.css`:** Eine ausgewählte Schaltfläche hat keinen Schatten und kein Leuchten mehr, solange sie ausgewählt oder ihr Menü bzw. Fenster offen ist. Das gilt auch für Options-Kapseln, den
  gewählten Eintrag der Seitenleiste und gewählte Zeilen in Listen. Farbe und Haarlinie bleiben. Die blaue Hauptaktion schwebt weiter.
  Das gilt auch für ‚Backup erstellen‘ in der Hinweis-Kachel und in der Erinnerung, solange das Teilen-Menü offen ist.
- **Prüfungen:** APD-184/T-1 nach jedem Schritt der Grundregeln (`hig`): Ausgewähltes ohne Schatten, alles andere mit. Gegenprobe `masse:flach`.
- AD-Bean: keine, weil nur Werte im gemeinsamen CSS.

**APD-185 – Gefüllte Schaltflächen behalten beim Berühren ihre Farbe** (Fehler vom Nutzer gemeldet)

- **`v5/design.css`:** Die rote Kapsel ‚Löschen‘ beim Wischen und die blaue Schaltfläche im Backup-Hinweis am iPhone wurden unter dem Finger weiß, dunkel grau. Jetzt bleiben sie rot bzw. blau.
- **Prüfungen:** APD-185/T-1 über alle gefüllten Schaltflächen (`hig`). Gegenprobe `masse:farbe`.
- AD-Bean: `swipeactions` (nur CSS)

**APD-186 – Ein Schatten für alles** (Nutzer 22.12.2026, Muster `arbeit/APD-186 0063 Muster Schatten.md`)

- **`v5/design.css`:** Das Licht kommt gerade von oben: oben kein Schatten, nur eine feine Linie, unten eine klare Kante. Alle Schatten haben dieselbe Form in drei Höhen: Schaltflächen, Kacheln und Felder,
  darüber Menüs, Sprechblasen und gedrückte Schaltflächen, ganz oben Fenster. Blaue und rote Schaltflächen werfen denselben Schatten in ihrer Farbe.
- **Ein Ort für alle Werte:** `--shadow-1` bis `--shadow-3`, `--shadow-accent`, `--shadow-danger` und `--shadow-line` ersetzen `--float`, `--table-shadow`, `--glow-accent`, `--glow-danger` und sechs feste Werte.
- **AD-Bean `swipeactions`:** Schatten und gedrückte Kapsel werden nicht mehr abgeschnitten.
- **`v5/ui.js`, dabei gefunden:** Am iPhone quer rollte ein Feld bei offener Tastatur in zwei Schüben (26 px hinunter, 11 px zurück), weil es mit dem flachen Schatten jetzt knapp ganz in den Bereich
  passt. Jetzt rollt es in einem Schub an seinen Platz, 16 px über dem Ende. Prüfung `ablauf-feld-rollen` APD-161/T-1.
- **Prüfungen:** APD-186/T-1 keine eigenen Schattenwerte in App, Vorlage und Katalog (`schnittstelle`, Gegenprobe `schnittstelle:ownShadow`); APD-186/T-2 kein Schatten nach oben (`hig`, Gegenprobe
  `masse:schattenoben`); APD-186/T-3 Wischaktionen schneiden nichts ab.
- AD-Bean: `swipeactions` (nur CSS), sonst Werte im gemeinsamen CSS

**RLB-134 – Liste nur so breit wie die breiteste Zeile**

- **`v5/design.css`:** Eine Liste ohne einzelne Kacheln (`.ilist`) ist nur so breit wie ihre breiteste Zeile, höchstens so breit wie der Inhalt. Ihre Linien sind links und rechts 16 px eingerückt wie in der
  Tageskachel. Im Reiselogbuch ist das die Quartierliste, sonst Vorlage und Katalog.
- **Prüfungen:** RLB-134/T-1 bis RLB-134/T-5 im Reiselogbuch (`ablauf-preis-km`).
- AD-Bean: keine, weil nur Werte im gemeinsamen CSS.

**APD-187 – Das Menü beginnt am Ende der festen Leiste** (dabei ein Fehler gefunden und behoben)

- **`v5/ui.js`:** Steht die Schaltfläche in der Kopfzeile, im Kopf der Seitenleiste oder im Kopf eines Fensters, beginnt ihr Menü genau am Ende dieser Leiste. Bisher blitzte dazwischen ein Streifen der Seite
  durch. Ohne feste Leiste bleibt es bei 8 px unter der Schaltfläche.
- **Selbst gefunden und behoben:** Die Lage wurde an der Schaltfläche gemessen, während sie unter dem Finger gewachsen war. Das Menü rutschte dadurch, je nachdem wie lange der Finger lag. Jetzt zählt die Ruhegröße.
  Durchgerutscht, weil die Prüfungen ohne Dauer getippt haben.
- **Prüfungen:** `checkMenuPosition` APD-187/T-1 bis APD-187/T-3, getippt mit 0, 120 und 400 ms. Gegenproben `pruefseite:leisteEgal` und `pruefseite:gewachsen`.
- AD-Bean: `presentation` (Lage des Menüs)

**APD-188 – Prüfungen und Bilder wie am Gerät**

- **`v5/ui.js`:** Der Messmodus schreibt beim Öffnen eines Menüs die Lage von Menü, Schaltfläche und Leiste mit.
- **Prüfgrößen wie gemessen:** iPad 1194 × 802 und 834 × 1162, iPhone 402 × 812 und 874 × 402 (`ANSICHTEN` in `tests/pruefe.mjs`), bisher 1180 × 820 und 393 × 852.
- **Sollwerte vom Gerät:** Das Ende der Leisten auf zwei Bildschirmfotos ist Sollwert im Reiselogbuch (`ablauf-markierung-menues`).
- **`werkzeug/geraetebild.mjs`** (neu): Bilder für den Nutzer in Gerätegröße, mit Statusleiste, in WebKit, erst nach dem Ende der Bewegung.
- **Prüfung berichtigt (`tests/hig.mjs`, R-8.1):** Nach dem Drehen zählt als oberster Eintrag der erste, der unter dem haftenden Tabellenkopf hervorschaut. Bisher galt auch ein ganz vom Kopf
  verdeckter Tag als oberster; mit 1194 × 802 und Text 14 wurde die Prüfung deshalb rot, obwohl der sichtbare Tag richtig stehen blieb.
- **Prüfungen:** APD-188/T-1 und APD-188/T-2.
- AD-Bean: keine, weil nur Messmodus, Prüfungen und Werkzeug.

**APD-193 – aus 5.20.0 übernommen** (Drehen: der oberste Eintrag bleibt oben, siehe dort)

**APD-191 – Selbsttest des Imports vor jeder App-Version**

- **`werkzeug/veroeffentlichen.mjs`:** `los` startet vor dem Prüflauf den Selbsttest von ReiseLogBuch-Import gegen die vorbereitete Version. Ist er rot oder fehlt das Repo, wird nichts veröffentlicht. Welche
  Selbsttests zu einer App gehören, steht in `werkzeug/apps.json`.
- **Prüfungen:** `veroeffentlichen-selbsttest` APD-191/T-1 bis APD-191/T-4 (mit Gegenprobe).
- AD-Bean: keine, weil nur ein Werkzeug.

**APD-183 – Offline-Prüfung in WebKit wackelt nicht mehr**

- **`tests/offline.mjs`:** Verliert der Browser der Prüfumgebung den Speicher, gelten die drei Versuche jetzt auch für den Schritt ‚Update‘, und jeder neue Versuch läuft in einem frischen Browser. Dreimal
  verloren bleibt rot, ebenso eine weiße Seite bei gefülltem Speicher.
- **Nachgewiesen** in WebKit unter Last mit `PRUEF_OFFLINE_VERLUST`: einmal verloren grün, dreimal verloren rot.
- AD-Bean: keine, weil nur eine Prüfung.

**APD-136 – alte Namen ‚blatt…‘ im Code**

- **`v5/ui.js`, `v5/design.css`:** Die inneren Namen des Fensters am iPhone heißen englisch (`sheet…`, Klassen `.sheet-open`, `.sheet-scrim`, `.sheet-ghost`, `.sheet-gliding`, `.sheet-dragging`). Reine
  Umbenennung, Aussehen und Bedienung bleiben gleich; die Prüfungen sind mitgezogen.
- **`tests/schnittstelle.mjs` (APD-136/Y-47):** Die alten Klassen stehen in der Prüfung auf alte CSS-Klassen.
- AD-Bean: keine, weil nur Namen geändert sind.

**Gegenproben mit altem Verhalten greifen wieder** (Reiselogbuch RLB-135)

- **`tests/ablauf.mjs`:** `restoreOldPlaces` setzt in der geladenen `ui.js` jeder Fassung nur die genannten Stellen zurück. Fehlt eine Stelle, endet die Prüfung mit ‚Gegenprobe ungültig‘ statt still grün.
- AD-Bean: keine, weil nur Prüfungen.

## 5.20.0 – 24.12.2026

AppDesign 5.20.0 · Designrichtlinie allgemein 5.20.0 · Zusammenarbeit allgemein 3.31.0 · Reiselogbuch 3.77.0 (Fassung 5.20.0)

Ja zum Bau und zur Veröffentlichung, Prüflauf voll (Nutzer 22.12.2026, Sitzung AppDesign 0061, im Fenster ‚Alle Empfehlungen‘ – `arbeit/0061 Entscheidungen Vorarbeit.md`), APD-190 mit eigenem Ja
(Nutzer 22.12.2026, Sitzung AppDesign 0064, im Chat). Gebaut in der Sitzung AppDesign 0064, zusammengeführt in 0063. Usertest: P-149 im Reiselogbuch.

**APD-192 – großer Text: beim Drehen bleibt der oberste Eintrag oben**

- **Selbst gefunden und behoben** (R-8.1, AD-Bean `scrollview`): Bei Schriftgröße 23 schaltet am iPad das Drehen den Aufbau um. Kam das vor dem Ereignis `resize`, las `keepPlace` den obersten Eintrag
  aus der schon gedrehten Seite ab, und oben stand danach ein anderer. Jetzt gilt der vor dem Drehen gemerkte Eintrag. Das war der Wackler `hig (Text 23)` in WebKit (APD-173).
- **Seit wann:** 4.59.0 (13.11.2026, laut Code); seitdem folgt der Aufbau der Breite des Inhalts sofort.
- **Am Gerät nicht gemessen:** ob Safari auf dem iPad diese Lücke hat. In der Prüfumgebung trat sie unter Last auf.
- **Durchgerutscht**, weil die Prüfung der Lücke (APD-133) nur mit normaler Schrift lief.
- **Prüfung:** `ablauf-drehen-luecke` APD-192/T-1 und APD-192/T-2 im Reiselogbuch; T-2 ohne die Behebung in beiden Browsern rot.
- AD-Bean: `scrollview`

**APD-193 – Drehen: der oberste Eintrag bleibt oben, auch wenn der Inhalt seine Breite sehr spät bekommt**

- **Selbst gefunden und behoben** (R-8.1): Kam die neue Breite des Inhalts erst mehr als 0,35 s nach dem Drehen, baute `splitview` zwischen Tabelle und Kästen um, nachdem `scrollview` den obersten Eintrag
  zum letzten Mal eingestellt hatte. Danach stand ein anderer Tag oben. Jetzt stellt `restoreTurn` den gemerkten Eintrag nach diesem Umbau noch einmal ein, nicht bei offenem Fenster.
- **Seit wann:** 5.19.0 (P-147/7); vorher blieb dieser Umbau ganz aus.
- **Am Gerät nicht gemessen:** In der Prüfumgebung trat der Fehler unter Last auf (Wackler `ablauf-zuletzt-geloescht` in WebKit). Am iPad kam die neue Höhe nach 4 ms (RLB-130), dort ist er deshalb nicht
  zu erwarten.
- **Durchgerutscht**, weil die Prüfung von P-147/7 die Breite nur 4 ms verspätet.
- **Prüfung:** `ablauf-zuletzt-geloescht` APD-193/T-1 im Reiselogbuch, ohne die Behebung in beiden Browsern rot.
- AD-Bean: `splitview`, `scrollview`

**APD-136 Paket 3 – Rollen und Drehen als AD-Bean `scrollview`** (ohne sichtbare Änderung)

- **`v5/ui.js`:** `ui.js` legt die Bean an (`AD.scrollview`). Darin stehen Rollbereich, Kapsel ‚Nach oben / Ans Ende‘, Schnellroll-Griff, Titel antippen, die stille Seite hinter einem Fenster, der
  oberste Eintrag beim Drehen und die Textgröße.
- **Umstellen in der App:** `AD.scrollView` → `AD.scrollview`, `AD.openAt(e)` → `AD.scrollview.open(e)`, `AD.keepPlace(…)` → `AD.scrollview.keepPlace(…)`. Das Markup der Kapsel (`#fab` mit `#toTop`
  und `#toEnd`), ihre Icons, die Aufrufe `AD.fabTop` und `AD.fabEnd` und `fab.hidden = …` entfallen: Die Bean legt die Kapsel an, ohne rollbaren Inhalt ist sie von selbst weg.
- **Neu nutzbar:** `scrollsToTop`, `scrollButtons`, `fastScroll` (alle ein), `contentSizeCategory` (`'normal'` · `'xxl'` · `'ax'`), die Ereignisse `scroll` und `contentSizeCategoryChange`.
- **Entfallen:** `scrollView`, `openAt`, `keepPlace`, `fabTop`, `fabEnd`, im Teil `pruefungen` `fastScroll`.
- **`v5/design.css`:** `.fab` → `.ad-scrollview-buttons`, `.schnell` → `.ad-scrollview-fastscroll`, `.griff` → `.ad-scrollview-handle`, `.blase` → `.ad-scrollview-label`. `.rolle` bleibt.
- **`katalog/scrollview.js`:** neue Vorführung mit drei Schaltern, 5 oder 60 Zeilen.
- **Prüfungen:** APD-136/Y-30 bis APD-136/Y-39, neu `bean-katalog` APD-136/Y-34 bis APD-136/Y-36 mit drei Gegenproben, `ablauf-leer` APD-136/Y-37 und `schnittstelle-regeln` APD-136/Y-39.
  `bean-katalog` läuft jetzt in den Teilen iPad, iPhone und presentation, weil er in WebKit in die Zeitgrenze lief. Der Teil `felder` aus 5.19.2 entfällt damit.
- AD-Bean: `scrollview` (neu; Liste in Designrichtlinie 15)

**APD-136 Paket 4 – drei kleine AD-Beans** (ohne sichtbare Änderung)

- **`v5/ui.js`:** `pathmonitor` (Offline-Hinweis), `largecontentviewer` (Großanzeige ab AX1) und `expansiontooltip` (ganzer Titel beim langen Drücken). `ui.js` legt sie an, die Apps müssen nichts tun.
- **Neu nutzbar:** `AD.pathmonitor.status` (`'satisfied'` · `'unsatisfied'`), `lineHtml()` und das Ereignis `change`.
- **Backup:** Texte und Fuß der Liste stehen in `createBackup`. `AD.backupTileHtml` entfällt, dafür `tileHtml()` der AD-Bean `backup` bzw. `AD.pathmonitor.lineHtml()`.
- **Entfallen** (nur Teil `pruefungen`): `backupTileHtml`, `isOffline`, `largeContent`, `netState`, `setNet`, `showNetToast`.
- **`v5/design.css`:** `.offl` → `.ad-pathmonitor-line`, `.nettoast` → `.ad-pathmonitor-toast`, `.grossanzeige` → `.ad-largecontentviewer`, `.titel-blase` → `.ad-expansiontooltip`.
- **Katalog:** drei neue Vorführungen.
- **Prüfungen:** APD-136/Y-40 bis APD-136/Y-45, neu `bean-katalog` APD-136/Y-41 bis APD-136/Y-43 mit der Gegenprobe `katalog:grossanzeige` und `schnittstelle-regeln` APD-136/Y-45.
- AD-Bean: `pathmonitor`, `largecontentviewer`, `expansiontooltip` (neu), `backup` (Texte und Fuß in der Fabrik); Liste in Designrichtlinie 15

**APD-190 – Infotext im Menü mit Abstand** (Fehler vom Nutzer gemeldet)

- **`v5/design.css`:** Der graue Text unter einem Menüpunkt steht jetzt immer mit Abstand darunter, auch wenn der Name zwei Zeilen hat oder die Schrift groß ist – z. B. im Teilen-Menü unter
  ‚PDF (mit iOS 27 zurzeit nicht möglich)‘. Einzeilige Punkte bleiben bei normaler Schrift gleich hoch. Ursache: Der Infotext rückte 8 px nach oben, bei zwei Zeilen ist dort kein Platz.
- **Prüfungen:** APD-190/T-1 nach jedem Schritt der Grundregeln (`hig`), Gegenprobe `masse:infotext`.
- AD-Bean: keine, weil nur ein Abstand im CSS der Menüs.

**Designrichtlinie 13 – ‚Loslassen nicht gemeldet‘**

- Neuer Punkt mit der Messung aus P-154/5 (behoben in 5.19.2; Wortlaut freigegeben, Nutzer 23.12.2026, Sitzung AppDesign 0067, im Fenster).
- AD-Bean: keine, weil nur ein Text der Richtlinie dazukommt.

**Zusammenarbeit allgemein 3.31.0 – ‚Fachlich direkt‘**

- Neuer Punkt in Abschnitt 1: Rückfragen setzen IT-Fachwissen voraus und fragen nach dem Wert selbst (Wortlaut freigegeben, Nutzer 23.12.2026, Sitzung AppDesign 0065, im Fenster).
- AD-Bean: keine, weil nur ein Text der Zusammenarbeit dazukommt.

## 5.19.3 – 24.12.2026

AppDesign 5.19.3 · Designrichtlinie allgemein 5.19.3 · Zusammenarbeit allgemein 3.30.0 · Reiselogbuch 3.76.3 (Fassung 5.19.3)

Korrektur gegen Datenverlust, gefunden in der Fehlersuche der Sitzungen AppDesign 0069 und 0072. Ja zu Bau und Veröffentlichen nach grünem Prüflauf (Nutzer 24.12.2026,
Sitzung AppDesign 0063, im Chat). Vorbereitet in 0063, gebaut in der Sitzung AppDesign 0068. Usertest: P-156 im Reiselogbuch.

**APD-142 – Beim Abgleichen und Speichern geht nichts mehr still verloren**

- **`v5/ui.js` (`createSync`):** ‚Zuletzt gelöscht‘ behält beim Abgleich den ganzen Inhalt, auch was das andere Gerät vor dem Löschen eingetragen hat. Bleibt ein Eintrag trotz einer Löschung, enthält er die Änderungen beider
  Geräte. Eine Sperre gilt mit dem Stand beider Geräte.
- **`v5/ui.js` (`createSync`):** Geleertes bleibt leer, auch wenn später ein älteres Backup abgeglichen wird. Vorher kam ein gelöschter Tag oder eine aufgehobene Sperre zurück.
- **`v5/ui.js` (`storage`):** Ist der Speicher beim Start nicht lesbar, bleiben die lesbaren Einträge sichtbar, und der alte Text wird vor dem ersten Speichern beiseitegelegt. Vorher überschrieb das nächste Speichern alles.
- **`v5/ui.js` (`backup`):** Eine Datei mit einem unbrauchbaren Eintrag wird mit Meldung abgelehnt.
- **Prüfungen:** `abgleich.mjs`, `backup.mjs` (`checkSpeicherUnlesbar`), im Reiselogbuch `ablauf-fehlersuche` und `ablauf-abgleich-gewuerfelt`, gegen 5.19.2 rot.
- AD-Bean: `storage`, `backup`

**APD-124 – ⓧ bei großer Schrift, Klick nach dem Leeren**

- **`v5/ui.js` (`touchUpInside`):** Ab der Textgröße AX1 wirkte das ⓧ der Suche mit dem Finger nicht (seit 5.19.2). Leert das ⓧ ein langes Textfeld und rückt der Inhalt nach, löst dieselbe Berührung nichts anderes mehr aus,
  z. B. das ↺ der Smiley-Leiste.
- **Prüfungen:** im Reiselogbuch `ablauf-fehlersuche`, gegen 5.19.2 rot.
- AD-Bean: `field`, `searchfield`

**APD-167 – Häkchen wirkt beim ersten Tipp, auch mit angeschlossener Tastatur**

- **`v5/ui.js`:** Beim Drücken einer Schaltfläche rückte das beim Schreiben gewachsene Fenster in die Mitte, und der Tipp ging daneben. Jetzt steht es still, bis der Tipp fertig ist (R-4.4).
- **Prüfungen:** im Reiselogbuch `ablauf-fehlersuche`, gegen 5.19.2 rot.
- AD-Bean: keine, weil die Lage der Fenster ein innerer Teil von `ui.js` ist.

## 5.19.2 – 23.12.2026

AppDesign 5.19.2 · Designrichtlinie allgemein 5.19.2 · Zusammenarbeit allgemein 3.30.0 · Reiselogbuch 3.76.2 (Fassung 5.19.2)

Korrektur aus dem Usertest P-154 (P-154/5 nicht ok, Nutzer 23.12.2026). Ja zum Bau, Prüflauf voll (Nutzer 23.12.2026, Sitzung AppDesign 0066, im Fenster). Gebaut in der Sitzung AppDesign 0067,
Messung und Testfälle in `arbeit/APD-124 0067 Testfall-Liste.md`. Usertest: P-155 im Reiselogbuch.

**APD-124 – ⓧ und Pfeil wirken auch, wenn Safari das Loslassen nicht meldet** (P-154/5)

- **Gemessen am iPad:** Bei 36 Berührungen von ⓧ und Pfeil kam kein Loslassen an, das Aufsetzen immer. Darum wirkte nur jedes zweite Tippen, und das Zeichen blieb groß. Andere Schaltflächen waren nicht
  betroffen.
- **Auslöser nicht bekannt:** Nach einem Neustart der App ging alles, auch mit dem Code von 5.19.1. Der Zustand entsteht erst während der Benutzung. Die Behebung ist am Gerät noch nicht erprobt.
- **`v5/ui.js` (`touchUpInside`, eine Stelle für beide AD-Beans):** ⓧ und Pfeil wirken beim Loslassen. Kommt kein Loslassen an, wirken sie 0,3 s nach dem Aufsetzen, und das Zeichen wird wieder klein.
  `touchstart` wird nicht mehr angehalten (seit 5.19.0, nur dort). Kommt der Klick einer Berührung verspätet nach, wirkt er nicht noch einmal.
- **Neu dadurch:** Wer länger als 0,3 s drückt, löst schon beim Drücken aus. Der Pfeil holt den Text zurück. Ein Wischen, das auf dem ⓧ beginnt, darf wieder rollen.
- **ⓧ der Suchfelder:** läuft über dieselbe Stelle, weiter ohne Pfeil. Ab der Textgröße AX1 bleibt es in der Seitenleiste beim Klick, sonst käme die Großanzeige (R-2.6) nie.
- **Durchgerutscht**, weil in Chromium und WebKit der Prüfumgebung das Loslassen immer ankommt. Die Prüfung bildet jetzt die Messung vom Gerät nach.
- **Prüfung:** neu APD-124/B-18 bis APD-124/B-24 (`checkMissingEnd`, `checkTouchDuration`, `checkSearchClearTouch`), gegen den Code von 5.19.1 rot: In jedem Textfeld wirken 3 von 6 Tippern nicht.
  Gegenproben `katalog:kreuzOhneEnde` und `katalog:kreuzDoppelt`.
- **`bean-katalog` läuft in zwei Teilen:** `felder` (`field`, `searchfield`, `textview`, `decimal`, `datepicker`) und ohne Teil alle übrigen Beans. Mit den neuen Fingerprüfungen dauerte ein Lauf über 600 s und wurde abgebrochen.
- **Geänderte Prüfung:** APD-124/B-12 verlangte, dass `touchstart` angehalten wird. Das Modell dahinter war schon in 5.19.1 widerlegt. Geprüft wird weiter, dass das ⓧ ohne Klick leert.
- AD-Bean: `field`, `searchfield`

## 5.19.1 – 23.12.2026

AppDesign 5.19.1 · Designrichtlinie allgemein 5.19.1 · Zusammenarbeit allgemein 3.30.0 · Reiselogbuch 3.76.1 (Fassung 5.19.1)

Korrekturen aus dem Usertest P-148 (Nutzer 23.12.2026, Sitzung AppDesign 0061, im Chat: ‚Bitte korrigieren und prüfen ob es bei anderen eingabefeldern auch so ist.‘). Ursache und erster Entwurf aus
Sitzung 0061, gebaut in 0062. Usertest: P-154 im Reiselogbuch.

**APD-124 – ⓧ und Pfeil bleiben beim Berühren an ihrer Stelle** (P-148/9 und ‚x außerhalb vom Feld‘)

- **Ursache, nachgestellt in WebKit:** Liegt der Finger länger als 80 ms auf einer Schaltfläche, hebt `highlight` sie hervor. Die Regel dazu in `design.css` setzte dabei `position: relative` und war stärker als
  das `position: absolute` von ⓧ und Pfeil. Die Schaltfläche rutschte je nach Feld 52 bis 347 px unter dem Finger weg. ⓧ bekam danach eine falsche Lage, und der Finger lag auf dem Feld.
  Die Regel wirkte schon in 5.18.0 so: Ab 80 ms leerte der Tipp dort gar nicht. Seit 5.19.0 leert er, aber die Schaltfläche blieb an der falschen Stelle.
- **`v5/design.css`:** Lage und Ebene beim Berühren stehen jetzt ganz in `:where()`. Eine Schaltfläche mit eigener Lage behält sie.
- **`v5/ui.js` (AD-Bean `field`):** Die Lage wird über die Mitte berechnet. So stimmt sie auch, solange die Schaltfläche noch vergrößert ist.
- **P-148/4, nachgestellt:** Wer den Vorschlag kurz nach dem ⓧ antippte (in der Messung bis 60 ms danach), sah das ⓧ außerhalb des Felds. Nach einer Pause ab 250 ms stand es auch in 5.19.0 richtig.
  Am Gerät fehlte es ganz. Das passt zu 5.18.0: Nach einem kurzen Tipp auf das ⓧ und einem Vorschlag blieb dort der Pfeil stehen (nachgestellt in 0062 und 0066 mit 20 und 60 ms), 5.19.0 hat das für
  kurze Tipps behoben, 5.19.1 auch für längere. Welche Version bei P-148/4 lief, ist nicht belegt.
- **Berichtigt:** Dass iOS das Tippen in P-147/6 als Text-Geste nahm, war eine falsche Vermutung in 5.19.0. Die Kommentare in `ui.js` und `tests/ablauf.mjs` nennen jetzt die Ursache oben.
- **Andere Schaltflächen:** Gemessen sind alle sichtbaren Schaltflächen in Reiselogbuch und Bean-Katalog an iPhone und iPad. Betroffen waren nur ⓧ und Pfeil, das aber in jedem Textfeld.
- **Durchgerutscht**, weil das Tippen in den Prüfungen kürzer ist als 80 ms, die Schaltfläche sich dort also nie hob.
- **Prüfung:** `checkClear` legt den Finger 130 ms auf: APD-124/B-15 (ⓧ → Pfeil → ⓧ) und APD-124/B-16 (Text gleich nach dem ⓧ). Neu ist `checkPressPosition` (APD-124/B-17): Keine Schaltfläche verliert beim
  Berühren ihre Lage. Vorher rot, jetzt grün, Gegenprobe `katalog:kreuzRutscht`.
  APD-124/B-15 misst gegen das Feld, nicht gegen den Bildschirm. Sonst meldete die Prüfung am iPhone quer manchmal 12 px, wenn ‚Automatisch gespeichert um …‘ den Fensterkopf wachsen ließ
  (gefunden von 0063, rot im ersten vollen Lauf von 0066). Der wachsende Kopf selbst ist älter als 5.19.1 und bleibt in dieser Version, wie er ist.
- AD-Bean: `field`

**APD-124 – ⓧ lässt die Zwischenablage in Ruhe** (P-148/1, Nutzer 23.12.2026, Sitzung AppDesign 0065, im Fenster: ‚Ja, überall‘)

- **Ursache, nachgestellt in WebKit von 0065:** Das ⓧ legte den geleerten Text in die Zwischenablage. Wer ‚12.50‘ kopiert, das Feld mit dem ⓧ geleert und dann eingefügt hat, bekam den alten Betrag zurück.
- **`v5/ui.js` (AD-Bean `field`):** Das ⓧ schreibt in keinem Feld mehr in die Zwischenablage. Der Pfeil holt den Text weiter zurück, bis du etwas eingibst oder das Feld verlässt.
- **Designrichtlinie allgemein 5.19.1:** R-5.6, 15.11 und 16 (Wortlaut freigegeben 23.12.2026, Sitzung AppDesign 0065, im Fenster – `arbeit/0065 P-148-1 Zwischenablage.md`).
- **Durchgerutscht**, weil es so gewünscht war (Nutzer 07.11.2026) und keine Prüfung kopiert, leert und dann einfügt.
- **Prüfung:** `checkClear` APD-124/B-4 umgekehrt, neu `checkClearPaste` (APD-124/T-20 bis APD-124/T-22) in `ablauf-preis-km`.
- AD-Bean: `field`

**APD-149 – Zahlenfeld: ein neuer Betrag ersetzt den alten ganz** (P-148/1)

- **Ursache, nachgestellt:** Wurde über ‚12.000,00‘ der Text ‚12.50‘ eingefügt, hielt die AD-Bean `decimal` das gleiche ‚12.‘ am Anfang für alt und las 1.250,00.
- **`v5/ui.js` (AD-Bean `decimal`):** Die Bean merkt sich die Auswahl vor der Eingabe (`beforeinput`) und weiß damit genau, was neu ist. Der eingefügte Text wird für sich gelesen, nicht mit den Ziffern daneben.
- **Satz- und Anführungszeichen am Rand** (gefunden von 0065): Aus eingefügtem ‚12.50.‘ oder ‚12.50,‘ wurde im leeren Feld 1.250,00, und mit Anführungszeichen blieb es leer. Jetzt ergibt beides 12,50.
  Ein Punkt oder Komma trennt Tausender nur noch vor lauter Dreiergruppen.
- **Neu (Nutzer 23.12.2026, Sitzung AppDesign 0065, im Fenster: ‚Ja, ersetzen‘):** Passt ein eingefügter Betrag nicht zu dem, was im Feld steht, ersetzt er ihn ganz. Aus 1.250,00 wird mit ‚12.50‘ jetzt 12,50,
  vorher blieb 1.250,00 ohne Hinweis stehen. Text, der kein Betrag ist, ändert weiter nichts, und Ziffern lassen sich weiter in der Mitte einfügen.
- **Designrichtlinie allgemein 5.19.1:** R-5.1 nennt das Ersetzen (Wortlaut freigegeben 23.12.2026, Sitzung AppDesign 0062, im Chat).
- **Leeres Feld:** Beim Usertest P-148 wurde am iPhone aus eingefügtem ‚12.50‘ auch dort 1.250,00; das Gerät lief dabei noch mit 3.75.0 / 5.18.0. Mit 3.76.0 / 5.19.0 ergibt es am selben Gerät 12,50
  (Gegentest, Nutzer 23.12.2026, Sitzung AppDesign 0065).
- **Durchgerutscht**, weil die Prüfung nur über die 77 eingefügt hat, die mit keinem der neuen Texte beginnt.
- **Prüfung:** `bean-katalog` APD-149/S-102 mit festen Fällen und jeder Auswahl mal jedem Text gegen eine eigene Rechnung, Gegenprobe `katalog:auswahlVergessen`.
- AD-Bean: `decimal`

## 5.19.0 – 22.12.2026

AppDesign 5.19.0 · Designrichtlinie allgemein 5.19.0 · Zusammenarbeit allgemein 3.30.0 · Reiselogbuch 3.76.0 (Fassung 5.19.0)

Ja zum Bau und zur Veröffentlichung, Prüflauf voll (Nutzer 22.12.2026, Sitzung AppDesign 0061, im Fenster ‚Alle Empfehlungen‘ – `arbeit/0061 Entscheidungen Vorarbeit.md`). Gebaut in den Sitzungen
AppDesign 0063 (Zahlen, Datum, Eingabehilfen) und 0064 (Hinweisleiste, Smiley-Leiste), zusammengeführt in 0063. Usertest: P-148 im Reiselogbuch.

**APD-124 – ⓧ im Textfeld leert beim ersten Tippen** (Usertest P-147/6, Nutzer 23.12.2026)

- **`v5/ui.js` (AD-Bean `field`):** Mit dem Finger wirken ⓧ und Rückgängig beim Loslassen und warten nicht mehr auf den Klick. `touchstart` ist verhindert, damit iOS das Berühren nicht
  als Text-Geste des Felds darunter nimmt. Ein Wischen, das auf dem ⓧ beginnt, rollt die Seite nicht mehr.
  Maus, Tastatur und VoiceOver wie bisher.
- **Gefunden im Code:** Rollte beim Drücken etwas, zum Beispiel weil die Tastatur aufging, verwarf die AD-Bean `highlight` den Klick, und der Text blieb stehen.
- **Nicht am Gerät gemessen:** ob iOS das Tippen außerdem selbst als Text-Geste nahm (Bearbeiten-Menü). Prüft P-148/9.
- **Durchgerutscht**, weil `checkClear` das ⓧ nur mit der Maus antippte, nicht mit dem Finger.
- **Prüfung:** `checkClear` tippt jetzt auch mit dem Finger (APD-124/B-12 bis APD-124/B-14), vorher rot in beiden Browsern.
- AD-Bean: `field`

**P-147/7 – nach dem Drehen passt der Inhalt zum Platz** (Usertest P-147/7, Nutzer 23.12.2026; Sitzung AppDesign 0062)

- **Drehen am iPad (P-147/7, R-6.6):** Die AD-Bean `splitview` prüft die Grenze von 700 px noch einmal, sobald der Inhalt nach dem Drehen seine neue Breite hat. Anlass ist die Annahme, dass Safari
  festen Elementen auch die Breite erst nach `resize` gibt; gemessen ist das nur für die Höhe (RLB-130).
- **Durchgerutscht**, weil die Prüfungen beim Drehen die neue Breite sofort bekommen.
- **Prüfung:** `ablauf-zuletzt-geloescht` APD-149/S-79 im Reiselogbuch, ohne die Behebung rot (Chromium). Am Gerät prüfen P-148/10 und P-148/11.
- AD-Bean: `splitview`

**APD-149 Stufe 4 – neue AD-Bean `textview` für mehrzeilige Textfelder**

- **`v5/ui.js`:** `AD.createTextview(textarea)` setzt Vorschläge als neue Zeile ans Ende (`appendLine`) und Smileys neben andere Smileys oder in eine neue Zeile (`insertSymbol`). Bis 5.18.0 stand
  das im Reiselogbuch.
- **Selbst gefunden und behoben:** Hast du ein Feld mit dem ⓧ geleert und dann einen Vorschlag oder Smiley angetippt, blieb ‚Rückgängig‘ stehen, und ein Tipp darauf löschte den Vorschlag wieder.
  Jetzt steht dort das ⓧ (R-5.6). Durchgerutscht, weil die Prüfungen nach dem Leeren nur getippt haben.
- **Selbst gefunden und behoben:** Stand der Cursor ganz am Anfang vor einer leeren Zeile, kam mit dem Smiley eine leere Zeile zu viel dazu. Durchgerutscht, weil keine Prüfung den Cursor dorthin setzte.
- **`katalog/textview.js`:** Vorführung auf der Seite und im Fenster mit langem Text.
- **Prüfungen:** `bean-katalog` APD-149/S-83 und APD-149/S-84 mit der Gegenprobe `katalog:rollenVergessen`.
- AD-Bean: `textview` (neu; Liste in Designrichtlinie 15)

**APD-149 Stufe 4 – neue AD-Beans `decimal`, `datepicker` und `dateformatter`**

- **`decimal`:** ein Feld für alle Zahlen mit Komma, mit Einheit und hellgrauem Muster. Was über die Höchstzahl der Stellen ginge, nimmt es nicht an, der Cursor bleibt an seiner Ziffer, eingefügter
  Text wird gelesen (‚1.234,50 €‘, ‚1,234.50‘). Bis 5.18.0 hatte das Reiselogbuch dafür zwei eigene Lösungen (RLB-138, RLB-139).
- **Ein getippter Punkt gilt in Zahlenfeldern als Komma** (Nutzer 22.12.2026, Sitzung AppDesign 0061, im Fenster).
- **`datepicker`:** Safaris Datumsfeld mit unserem Kalender-Icon, so breit wie das Datum. Bis 5.18.0 im Reiselogbuch.
- **`dateformatter`:** schreibt Datum und Uhrzeit überall gleich. Bis 5.18.0 stand das an fünf Stellen in `ui.js` und in fünf Funktionen im Reiselogbuch. Die Texte bleiben gleich.
- **Selbst gefunden und behoben:** Bei sehr großer Schrift am iPhone (Text 53) ragte ein Betrag wie ‚100.000,00 €‘ über den Rand der Seite (R-1.10). Jetzt bleibt das Feld in der Seite, eine breitere Zahl
  rollt im Feld.
- **`v5/design.css`:** Die Klassen `.zahl-schmal`, `.zahl-einheit` und `.datebox` sind weg, dafür gibt es `.ad-decimal…` und `.ad-datepicker…`.
- **Katalog:** drei neue Seiten; ‚geplant‘ ist leer.
- **Prüfungen:** `bean-katalog` APD-149/S-70 bis APD-149/S-74, APD-149/S-77, APD-149/S-78 und APD-149/S-80 (mit APD-142/T-41 bis APD-142/T-50), Gegenproben
  `katalog:cursorEnde` und `katalog:utcTag`; `schnittstelle-regeln` APD-149/S-82.
- AD-Bean: `decimal`, `datepicker`, `dateformatter` (neu; Liste in Designrichtlinie 15)

**APD-149 Stufe 5 – Hinweisleiste als Form der AD-Bean `notice`**

- **`v5/ui.js`, `v5/design.css`:** Der Hinweis über einem gesperrten und der über einem gelöschten Eintrag kommen aus demselben Baustein: Symbol, Text, Schaltfläche und x in einer Leiste, die beim
  Rollen unter der Kopfzeile fest steht. `recentlydeleted.noticeHtml(id)` baut sie über `notice`, die Methode bleibt.
- **Schmaler Inhalt am iPad (unter 700 px, R-6.6):** Die Leiste misst sich selbst und bricht um wie am iPhone: Schaltfläche unter dem Text, bündig mit ihm. In 5.18.0 stand das im Reiselogbuch
  (APD-149/S-67), jetzt setzt die App dafür nichts mehr.
- **Selbst gefunden und behoben:** Bei sehr großer Schrift am iPad ragte ‚Entsperren‘ aus dem Hinweis ‚gesperrt‘ hinaus. Bei Textgröße AX5 war der Hinweis höher als der Bildschirm und blieb beim
  Rollen stehen: Er verdeckte die Vorschau, und seine Schaltflächen waren erst ganz am Ende der Seite zu erreichen. Jetzt bricht die Leiste um und rollt ab AX1 mit.
- **Aussehen entschieden** (Nutzer 22.12.2026, Sitzung AppDesign 0061, im Chat ‚Ja, bei allen drei die rechten Bilder‘ – `arbeit/0061 Entscheidungen Vorarbeit.md`, Abschnitt 7): A – ‚gesperrt‘ rollt ab
  AX1 mit, dazu ein neuer Satz in Designrichtlinie 4 (Satz und Ort bestätigt in Sitzung AppDesign 0063); B – ‚gelöscht‘ sieht aus wie ‚gesperrt‘ (Symbol 26 px, ‚Wiederherstellen‘ bündig unter dem Text).
- **Prüfungen:** `bean-katalog` APD-149/S-98 (auch in Breiten von 369 bis 795 px) mit der Gegenprobe `katalog:leiste`, im Reiselogbuch `ablauf-zuletzt-geloescht`.
- AD-Bean: `notice` (neue Eigenschaften `style`, `icon`, `closable`, neues Ereignis `close`)

**APD-149 Stufe 5 – neue AD-Bean `emojibar` für die Smiley-Leiste**

- **`v5/ui.js`:** `AD.createEmojibar(element, { defaults, usage, hidden, textview, label })` mit `items`, `count(before, after)`, `refresh()` und den Ereignissen `select` und `change`. Verhalten wie bisher
  im Reiselogbuch. Die Zähler und entfernten Smileys bleiben Daten der App, die Bean ändert nur ihren Inhalt. Neu für VoiceOver: Die Leiste ist eine benannte Gruppe.
- **`katalog/emojibar.js`:** neue Vorführung.
- **Prüfungen:** `bean-katalog` APD-149/S-90 bis APD-149/S-95 mit der Gegenprobe `katalog:smileyfrist`, im Reiselogbuch `ablauf-smiley-leiste` APD-149/S-96 und `schnittstelle-regeln` APD-149/S-101.
- AD-Bean: `emojibar` (neu; Liste in Designrichtlinie 15)

## 5.18.0 – 22.12.2026

AppDesign 5.18.0 · Designrichtlinie allgemein 5.18.0 · Zusammenarbeit allgemein 3.30.0 · Reiselogbuch 3.75.0 (Fassung 5.18.0)

Ja zum Bau und zur Veröffentlichung, Prüflauf voll, Vorprüfungen voll (Nutzer 22.12.2026, Sitzung AppDesign 0061, im Fenster ‚Alle Empfehlungen‘ – `arbeit/0061 Entscheidungen Vorarbeit.md`).
Mehr als zwei Themen in einer Version als einmalige Ausnahme wegen der Dringlichkeit (Nutzer 22.12.2026 – `arbeit/0061 Bündeln Auftrag Sitzungen.md`). Gebaut in den Sitzungen AppDesign 0062
(Kopfzeile, Spalten) und 0063 (`field`, Vorlage), zusammengeführt in 0061. Usertest: P-147 im Reiselogbuch.

**APD-149 Stufe 3 Teil 1 – Kopfzeile als AD-Bean `navigationbar`**

- **`v5/ui.js`, `v5/design.css`:** Titel, Symbol, Schaltflächen rechts oben, Zurück bzw. panel-left und Suchzeile zeichnet jetzt eine Bean, am iPad und am iPhone. Die App nennt nur noch die Inhalte.
  `.nb` und `.pnav` als Kopfzeilen der App, `--bar-h`, `--pnav-h` und der Name `updateBar` in der Schnittstelle entfallen.
- **Vorlage und Katalog** nutzen die Bean, neue Katalogseite `navigationbar`.
- **Kleine sichtbare Änderung:** Die Seitenleiste lässt sich auch ohne Reiselogbuch aus- und einblenden; die Schaltfläche dafür steht in der sonst leeren Kopfzeile (R-7.5).
- **Prüfungen:** `tests/katalog.mjs` APD-149/S-44 bis APD-149/S-47 mit den Gegenproben `titelhtml` und `abmelden`, `tests/schnittstelle.mjs` APD-149/S-51.
- AD-Bean: `navigationbar` (neu)

**APD-136 Paket 1 – die alten Wege entfallen**

- **`v5/ui.js`:** `openMenu`, `openDialog`, `confirmPop`, `choosePop`, `inform` und `dlgDirty` gibt es nicht mehr. Menüs, Fenster, Sprechblasen und Hinweise öffnet nur noch `presentation.present`.
- **Zwei Hinweise kurz nacheinander:** Der zweite wartet jetzt immer, bis der erste geschlossen ist, auch wenn dazwischen die Ebene wechselt. Bisher ersetzte er über `inform` den ersten.
  ‚Speichern fehlgeschlagen‘ stellt sich dabei nicht mehrfach an.
- **Prüfungen:** `tests/schnittstelle.mjs` APD-136/Y-16 (Gegenprobe `oldWayBack`), `tests/presentation.mjs` APD-136/Y-17 (Gegenprobe `warten`), im Reiselogbuch `ablauf-backup-kachel` APD-136/Y-21.
- **Selbst gefunden:** Die Gegenproben `masse:sofort` und `masse:abbrechen2` (`tests/pruefe.mjs`) setzten an `confirmPop` an, das die App nicht mehr nutzte. Sie blieben
  grün und wiesen nichts mehr nach. Sie setzen jetzt an `presentation.present` an und werden wieder rot.
- AD-Bean: `presentation` (alte Wege weg, Schnittstelle sonst unverändert)

**APD-149 Stufe 3 Teil 2 und APD-156 – Spalten als AD-Bean `splitview`, feste Breite der Seitenleiste**

- **`v5/ui.js`, `v5/design.css`:** Was zu sehen ist (Liste, Inhalt, Seitenleiste aus oder ein), weiß nur noch die Bean. `navRegister`, `navPush`, `navPop` und `navSidebar` entfallen in der
  Schnittstelle, ebenso die darübergelegte Seitenleiste mit Abdunkelung (`#side.over`, `.side-shade`), die seit der festen Seitenleiste niemand mehr erreichte.
- **APD-156:** Die Seitenleiste behält ihre Breite, wenn ‚Zuletzt gelöscht‘ die Hauptliste ablöst (vorher bis 420 → 340 px).
- **Vorlage und Katalog** nutzen die Bean und bauen damit auch bei einem Wechsel auf große Schrift und über 700 px neu auf, neue Katalogseite `splitview`.
- **Prüfungen:** `tests/katalog.mjs` APD-149/S-57 und APD-149/S-58 (Gegenprobe `wischabbruch`), `tests/schnittstelle.mjs` APD-149/S-66.
- AD-Bean: `splitview` (neu)

**APD-155 – Zurückwischen vom linken Rand geht immer**

- **`v5/ui.js`:** Beginnt der Finger in den 24 px am linken Rand (`NAV_EDGE`), geht es am iPhone zurück und am iPad kommt die Seitenleiste herein, auch über seitlich rollendem Inhalt. Weiter innen
  rollt der Inhalt wie bisher (Nutzer 22.12.2026, Möglichkeit a).
- **Prüfungen:** im Reiselogbuch `ablauf-zuletzt-geloescht` APD-155/T-1 bis APD-155/T-6, in Chromium auch mit echten Berührungen; Gegenprobe `zuletzt:edge`.
- AD-Bean: `splitview` (Verhalten, Schnittstelle unverändert)

**APD-136 Paket 2 – neue AD-Bean `field` für Textfelder**

- **`v5/ui.js`:** `AD.field` hat, was jedes Textfeld von selbst macht: ⓧ und Rückgängig, Cursor am Ende, Mitwachsen, Großbuchstabe am Zeilenanfang, keine doppelten Leerzeichen, ‚Fertig‘ auf der
  Eingabetaste und die Fehlermeldung. Bis 5.17.0 stand das an fünf Stellen. Das Verhalten ist unverändert: dieselben Hörer in derselben Reihenfolge. Vorlage: `arbeit/APD-136 field 0061 Bau-Vorlage.md`.
- **Neu:** `clearButtonMode` (`'never'` = kein ⓧ auf der Seite), `active`, die Ereignisse `clear` und `undo`.
- **Ersetzt:** `AD.setFieldError` → `AD.field.setError`, `AD.focusFirstInvalid` → `AD.field.focusFirstInvalid`, `AD.autoGrow` → `AD.field.sizeToFit`; `AD.FX_SVG` entfällt. Klassen: `.fclear` →
  `.ad-field-clear`, `.mitx` → `.ad-field-clearable`, `.invalid` → `.ad-field-invalid`, `.rueck` → `.undo`.
- **`katalog/field.js`:** Vorführung auf der Seite und im Fenster, mit Schalter für das ⓧ und einem später eingefügten Feld.
- **Prüfungen:** `bean-katalog` APD-136/Y-23 bis APD-136/Y-26 mit der Gegenprobe `katalog:kreuzAus`; `schnittstelle-regeln` APD-136/Y-29 (alte Namen und Klassen) mit der Gegenprobe
  `schnittstelle:oldField`. Vorhandene Prüfungen: nur die Klassennamen angepasst.
- AD-Bean: `field` (neu; Liste in Designrichtlinie 15)

**APD-166 – Vorlage: keine Einträge mit ‚0 Treffer‘**

- **`vorlage/index.html`:** Die Suche in allen zeigt nur noch Einträge, in denen ein Unterpunkt alle Wörter enthält, wie im Reiselogbuch. Bis 5.17.0 stand ein Eintrag mit ‚0 Treffer‘ in der Liste, wenn
  das Wort nur im Titel vorkam oder die Wörter in verschiedenen Unterpunkten standen. Vorlage: `arbeit/APD-166 0054 Entscheidungsvorlage.md`, Möglichkeit a.
- **Durchgerutscht**, weil keine Prüfung diese beiden Fälle kannte.
- **Prüfungen:** `bausteine-pruefseite` (Teil suche) APD-166/T-1 bis APD-166/T-3 mit der Gegenprobe `pruefseite:alterFilter`. Eine Gegenprobe kann jetzt auch die Vorlage ändern (`vorlage: […]`).
- AD-Bean: keine, weil nur der Filter der Vorlage; Filtern und Zählen sind ein Kandidat für APD-142.

## 5.17.0 – 22.12.2026

AppDesign 5.17.0 · Designrichtlinie allgemein 5.17.0 · Zusammenarbeit allgemein 3.30.0 · Reiselogbuch 3.74.0 (Fassung 5.17.0)

Bau-Frage mit Ja, Prüflauf voll, Vorprüfungen voll (Nutzer 22.12.2026, Sitzung AppDesign 0061, im Fenster ‚Alle Empfehlungen‘ – `arbeit/0060 Entscheidungen Vorarbeit.md`). Gebaut von einem
Hilfsagenten (`arbeit/APD-149 0061 Stand Hilfsagenten.md`). Usertest: P-146 im Reiselogbuch.

**APD-149 Stufe 2 – neue AD-Bean `quicklook` für die Ausgabe**

- **`v5/ui.js`:** `AD.createQuicklook({ item, commands, prefix, orientation, pageWidth, backup })` hat den ganzen Ablauf einer Ausgabe: Vorschau, HTML über das Teilen-Menü, PDF über das
  Drucken-Menü, Meldung und Erinnerung ans Backup. Die App gibt nur Inhalt und Dateinamen und hört auf `complete`. Bis 5.16.1 stand der Ablauf dreimal im Code (Reiselogbuch,
  Abgleichbericht, verkürzt in der Vorlage). Vorlage: `arbeit/APD-149 Stufe 2 0057 Entscheidungsvorlage.md`, Möglichkeit a.
- **Seitenlage:** Ein PDF ist hoch, wenn die App nichts anderes sagt. Das Reiselogbuch druckt quer, weil seine Tagestabelle breiter ist als eine Seite im Hochformat (Designrichtlinie 10).
- **Abgleichbericht:** nutzt die Bean. Damit räumt er auch dann auf, wenn das Drucken-Menü nicht aufgeht (App vom Home-Bildschirm mit iOS 27). Bis 5.16.1 blieb der Dateiname als
  Seitentitel stehen. Durchgerutscht, weil die Prüfung das Drucken zwar überging, danach aber nicht nach Titel und Druckbereich fragte.
- **Vorschau am iPhone im Querformat:** Ganz nach rechts gewischt endet die Tabelle jetzt vor der Aussparung (R-1.7). Vorher lag der Rand darunter. Durchgerutscht, weil keine Prüfung die
  Vorschau bis zum rechten Ende wischte.
- **`vorlage/index.html`:** Vorschau, HTML und PDF über die Bean statt nur HTML. **`katalog/quicklook.js`:** Vorführung hoch und quer.
- **Prüfungen:** `bean-katalog` APD-149/S-35 bis APD-149/S-43 mit der Gegenprobe `katalog:aufraeumen`; `checkPreview` mit der Aussparung, `checkPrint` mit dem Seitenmaß; im Reiselogbuch
  APD-149/T-18 bis APD-149/T-22.
- AD-Bean: `quicklook` (neu; Liste in Designrichtlinie 15)

**APD-147 – Prüfstufe ‚Werkzeug‘**

- **Wofür:** Ändert eine Version nur Werkzeuge, Prüfungen oder Texte in AppDesign, laufen nicht mehr alle Prüfungen, sondern die Grundprüfungen, die Selbsttests und die Prüfungen, deren
  Prüfdatei oder geladenes Modul sich geändert hat. Die Version danach läuft wieder voll.
- **`werkzeug/pruefstufe.mjs`, `werkzeug/veroeffentlichen.mjs`:** `stufe` schlägt Text, Werkzeug oder voll vor und nennt den Grund. `los --stufe werkzeug` läuft nur, wenn das Skript die Stufe
  bestätigt, sonst bricht es vor dem Prüflauf ab. Vorlage: `arbeit/APD-147 0059 Entscheidungsvorlage.md`.
- **Prüfungen:** Selbsttest des Veröffentlichungs-Skripts APD-147/T-35 bis APD-147/T-41 mit Gegenprobe.
- **Zusammenarbeit 3.30.0:** 0 Nr. 2 mit drei Stufen, ‚Eine Bean wird einmal geprüft‘ entfällt; 0 Nr. 21 mit der Stufe Werkzeug und der Ausnahme für selbst gefundene Fehler
  (`arbeit/0061 Fehler selbst beheben und Tempo.md`). `CLAUDE.md` 2.20.0.
- AD-Bean: keine, weil nur Werkzeuge und Regeln der Zusammenarbeit.

## 5.16.1 – 22.12.2026

AppDesign 5.16.1 · Designrichtlinie allgemein 5.16.1 · Zusammenarbeit allgemein 3.29.0 · Reiselogbuch 3.73.1 (Fassung 5.16.1)

Bau-Frage mit Ja, Prüflauf voll, Vorprüfungen voll (Nutzer 22.12.2026, Sitzung AppDesign 0061, im Fenster ‚Alle Empfehlungen‘ – `arbeit/0060 Entscheidungen Vorarbeit.md`). Der Umbau von
Vorlage und Katalog kommt aus der Sitzung AppDesign 0060 (Hilfsagent, `arbeit/APD-136 0060 Stand Hilfsagenten.md`), der Rest aus der Hauptsitzung 0061. Usertest: P-145 im Reiselogbuch.

**APD-118 – Tipp am oberen Rand auf eine andere Schaltfläche der Kopfzeile**

- **Fehler:** Ist im iPhone quer ein Menü der Kopfzeile offen und tippst du ganz oben (bis 20 px vom Rand) auf eine andere Schaltfläche derselben Kopfzeile, blieb das Menü offen. Safari schickt dort
  keinen Klick, und die andere Schaltfläche ist seit 5.15.0 frei (Durchlass, R-1.4) und wirkt nur über den Klick. Gefunden beim Umbau der Vorlage (APD-118/X-8), nachgestellt auch im Reiselogbuch.
- **`v5/ui.js`:** Kommt der Klick nicht an oder lässt er das Menü offen, schließt es nach 100 ms von selbst (`BAR_CLICK_WAIT_MS`). Der Fokus geht nur zurück, wenn ihn kein anderes Element bekommen hat.
- **Prüfungen:** `checkSchichtOben` mit `other` – APD-118/X-10 (ohne Klick: Menü zu, Fokus auf Mehr) und APD-118/X-11 (mit Klick: nur das andere Menü offen), auf der Prüfseite und im Reiselogbuch
  (`ablauf-bausteine`); Gegenprobe `pruefseite:otherButton`.
- **Durchgerutscht**, weil keine Prüfung am oberen Rand auf eine andere Schaltfläche tippte; die nachgespielte Messung traf in der Vorlage bis 5.16.0 noch die Sperrschicht.
- AD-Bean: `presentation` (Verhalten im Durchlass, Schnittstelle unverändert)

**APD-136 – Vorlage und Bean-Katalog aus Beans**

- **`vorlage/index.html`:** Menüs, Schaltflächen rechts oben und Kontextmenü über `commands`, Fenster, Sprechblase, Teilen und Meldung über `presentation`. Bei offenem Mehr-Menü wirkt ‚Ausgabe‘ beim
  ersten Tipp (R-1.4).
- **`katalog/`:** Mehr-Menü über `commands`, die Liste mit `scrollanchor` (bleibt beim Wählen und Drehen stehen), fünf Vorführungen ohne alte Wege. Nur `sourcehighlight` führt seinen alten Weg weiter vor.
- **Prüfungen:** `tests/schnittstelle.mjs` meldet jeden alten Weg in Vorlage und Katalog (APD-136/Y-1, APD-136/Y-2; vor dem Umbau 51 Stellen), `tests/katalog.mjs` APD-136/Y-7 und APD-136/Y-8,
  `tests/pruefseite.mjs` mit den Gegenproben `toolbarQuelle` und `lochLoslassen`; Testfall-Liste `arbeit/APD-136 0060 Testfall-Liste.md`.
- AD-Bean: keine, weil Vorlage und Katalog vorhandene Beans nutzen (`commands`, `presentation`, `scrollanchor`).

## 5.16.0 – 21.12.2026

AppDesign 5.16.0 · Designrichtlinie allgemein 5.16.0 · Zusammenarbeit allgemein 3.29.0 · Reiselogbuch 3.73.0 (Fassung 5.16.0)

Werkzeuge Lagebild und Messung (APD-174, APD-171) und Wackler in den Prüfungen (APD-173, APD-181); Vorlagen und Testfall-Listen `arbeit/APD-174 0054 Entscheidungsvorlage.md`,
`arbeit/APD-171 0054 Entscheidungsvorlage.md`, `arbeit/APD-173 0054 Entscheidungsvorlage.md` und `arbeit/APD-181 0054 Entscheidungsvorlage.md`, je Möglichkeit a, entschieden 21.12.2026, Sitzung AppDesign 0054.
Vier Themen in einer Version statt höchstens zwei (Zusammenarbeit 0 Nr. 8): vom Nutzer gewählt, ein voller Prüflauf statt zwei (`arbeit/0055 Bau-Frage 5.16.0 mit V1.md`). APD-174 und APD-171
durch einen Hilfsagenten (`arbeit/APD-174 0055 Stand Hilfsagenten.md`), APD-173 und APD-181 in der Hauptsitzung (Sitzung AppDesign 0055). Dazu kamen vor der Veröffentlichung APD-175, APD-165,
APD-182, APD-176 und APD-161 (vom Nutzer gewählt 21.12.2026, Sitzung AppDesign 0056, im Fenster – `arbeit/0056 Bau-Frage 5.16.0 mit weiteren Themen.md`); APD-176 und APD-161 durch einen
Hilfsagenten (`arbeit/APD-161 0056 Stand Hilfsagenten.md`). Usertest: P-144 im Reiselogbuch.

**APD-174 – ‚in dieser Umgebung nicht messbar‘**

- **`werkzeug/messung.mjs`:** Ist die Kennung der Sitzung gesetzt, fehlt aber der Ordner `projects`, meldet das Werkzeug ‚in dieser Umgebung nicht messbar – Übergabegrenze nicht
  überwacht, nach dem Thema übergeben‘ (`nichtMessbar`, Rückgabewert 1) statt ‚keine Sitzungsdaten gefunden‘. Fehlt nur die Datei zur Kennung, misst es wie bisher die neueste und sagt es
  jetzt: ‚ℹ Datei zur Kennung fehlt – neueste genommen‘.
- **`werkzeug/lagebild.mjs`:** dieselbe Meldung mit ‚⚠‘ unter ‚Auffälligkeiten‘ statt des Hinweises auf `get_session`.
- **Zusammenarbeit 3.29.0, 2.2:** was Claude bei ‚nicht messbar‘ tut (Wortlaut freigegeben 21.12.2026, Sitzung AppDesign 0054, im Fenster).
- **Prüfungen:** `tests/messung.mjs` APD-174/T-1 bis T-3, `tests/lagebild.mjs` APD-174/T-4; Gegenprobe `--gegenprobe umgebung` in beiden.
- AD-Bean: keine, weil nur Werkzeuge und die Zusammenarbeit geändert werden.

**APD-171 – `lagebild.mjs` holt `main` selbst**

- **`werkzeug/lagebild.mjs`:** holt vor dem Lesen `origin/main` von AppDesign und jeder App (`holeMain`, höchstens 30 s je Repo). Scheitert es, steht ‚⚠ main nicht geholt (Stand von …)‘
  unter ‚Auffälligkeiten‘, das Lagebild entsteht trotzdem; ist die Zeit des letzten Holens nicht bekannt, steht das da. Mit `--ohne-netz` wird nicht geholt. Das Holen nennt das Ziel
  ausdrücklich, weil `git fetch origin main` im Klon eines einzelnen Zweigs `origin/main` nicht aktualisiert.
- **Prüfungen:** `tests/lagebild.mjs` APD-171/T-1 bis T-3 mit Wegwerf-Repos, ohne Netz; Gegenprobe `--gegenprobe holen`.
- AD-Bean: keine, weil nur ein Werkzeug geändert wird.

**APD-173 – Ausgabe roter Läufe sofort gesichert**

- **`tests/lauf.mjs`:** Die Ausgabe eines roten Laufs liegt sofort in `tests/out/rot-<Name>[-<Teil>]-<Browser>.txt` (mit Zeitpunkt), noch vor der Wiederholung allein. Wird sie grün, wird daraus
  `wackelt-…txt`; wieder rot, bleibt `rot-…txt`. Bis 5.15.0 entstand die Datei erst nach der grünen Wiederholung – brach diese ab, ging der Befund verloren (Wackler `hig (Text 23)` im Prüflauf 5.12.0).
  Der Wackler selbst trat in vier vollen Läufen (5.12.1 bis 5.15.0) nicht wieder auf.
- **Zusammenarbeit 3.29.0, 0 Nr. 2** (Wortlaut freigegeben 21.12.2026, Sitzung AppDesign 0054, im Fenster).
- **Prüfungen:** `tests/lauf-selbsttest.mjs` APD-173/T-1 bis T-3; T-1 und T-3 gegen 5.15.0 rot.
- AD-Bean: keine, weil nur ein Prüfwerkzeug geändert wird.

**APD-181 – Wackler `offline-regeln` in WebKit**

- **`tests/offline.mjs`:** Verliert die Prüfumgebung den Speicher des Service Workers (Netzprozess des Browsers abgestürzt), wird die Ansicht bis zu dreimal statt zweimal geprüft, mit 2 s Pause vor
  jedem neuen Versuch (`retryLostStorage`). Eine weiße Seite bei gefülltem Speicher bleibt sofort rot. `PRUEF_OFFLINE_VERLUST=n` stellt den Verlust im Browser nach.
- **`CLAUDE.md` 2.19.0:** ‚bis zu zweimal neu‘ (Wortlaut freigegeben 21.12.2026, Sitzung AppDesign 0055, im Fenster).
- **Prüfungen:** `tests/lauf-selbsttest.mjs` APD-181/T-1 bis T-3 mit Gegenprobe (zwei Versuche → rot); in Chromium mit zweimal geleertem Speicher: 5.15.0 rot, 5.16.0 grün.
- AD-Bean: keine, weil nur eine Prüfung geändert wird.

**APD-175 – `backlog.mjs` gibt Schritte einzeln aus**

- **`werkzeug/backlog.mjs`:** Der Einzelabruf nimmt auch einen Schritt eines Themas (`APD-n/X-m`, z. B. `APD-135/B-3.3`), nicht nur `APD-n`. Er trifft dabei weder `APD-135/B-3.31` noch
  `APD-135/B-3.3.1`. Damit kann ein Schritt eines offenen Themas unter ‚0. Nächste Version‘ stehen, ohne dass `doku-regeln` rot wird.
- **Prüfungen:** `tests/doku.mjs` – `checkBacklogHeads` APD-175/T-1 bis T-3 mit Probe-Backlog; APD-175/T-1 gegen 5.15.0 rot; Gegenprobe `--gegenprobe backlog` (Fall APD-175/T-1).
- AD-Bean: keine, weil nur ein Werkzeug geändert wird.

**APD-165 – Feinschliff `vorbereiten --fassung`**

- **`werkzeug/veroeffentlichen.mjs`:** Die Richtlinien-Versionen einer veröffentlichten Fassung kommen aus `origin/main`, die einer nur vorbereiteten aus dem Ordner `fassung/`. Fehlt der Text
  an beiden Stellen, bricht `vorbereiten` ab, statt still den Arbeitsstand zu nehmen. `--fassung` ohne `--app` meldet ‚braucht --app‘. Der Hinweis auf eine ältere Fassung sagt ‚schon
  veröffentlicht‘ nur, wenn die Fassung auf `origin/main` liegt.
- **`los`** startet `tests/lauf-selbsttest.mjs` auch, wenn sich nur `tests/offline.mjs` geändert hat.
- **Prüfungen:** `werkzeug/veroeffentlichen-selbsttest.mjs` APD-165/T-1 bis T-4, alle vier gegen 5.15.0 rot; Gegenprobe zu APD-165/T-1 darin. APD-164/V-5 prüft jetzt mit einer wirklich
  veröffentlichten Fassung.
- **Selbsttest berichtigt:** Der Fall APD-128/M-7 suchte in der App noch `sub:`, dort heißt es `subtitle:`. Der Selbsttest brach deshalb ab. Aufgefallen ist es erst jetzt, weil `los` ihn nur
  startet, wenn sich das Skript geändert hat.
- AD-Bean: keine, weil nur ein Werkzeug geändert wird.

**APD-182 – Lagebild nennt eine fremde Sitzungsdatei**

- **`werkzeug/lagebild.mjs`:** Fehlt die Datei zur Kennung der Sitzung, nimmt das Werkzeug wie bisher die neueste andere, sagt es aber: ‚⚠ Datei zur Kennung fehlt – neueste genommen‘ unter
  ‚Auffälligkeiten‘, dazu der Dateiname bei Modell und Aufwand. Mit `--datei` gibt es keine Warnung.
- **Prüfungen:** `tests/lagebild.mjs` APD-182/T-1 und T-2; APD-182/T-1 gegen 5.15.0 rot; Gegenprobe `--gegenprobe fremd`.
- AD-Bean: keine, weil nur ein Werkzeug geändert wird.

**APD-161 – Feldwechsel mit Tastatur zu einem Feld über dem oberen Rand**

- **Neue Prüfung** (Reiselogbuch, `tests/ablauf-feld-rollen.mjs`): APD-161/T-1 bis T-10 am iPhone hoch und quer und am iPad quer, in Chromium und WebKit. ‚Halb verdeckt‘ ist jetzt auch in WebKit rot.
- **Gefundener Fehler, behoben in `ui.js`:** Beim Wechsel mit dem Pfeil zu einem Textfeld, das höher ist als der sichtbare Teil, rollte das Fenster zweimal: erst zum Anfang, dann zur Cursorzeile (seit
  5.0.0, APD-151). Der Cursor stand beim ersten Rollen noch am Anfang. Jetzt kommt er vorher ans Ende, und es bleibt bei einem Schub. Erlaubt vom Nutzer (22.12.2026, Sitzung AppDesign 0056, im
  Fenster – `arbeit/0056 Fragen für die Nacht.md`). Am Gerät zu bestätigen: P-144/2.
- **Vorprüfung:** APD-161/T-10 mit dem alten `ui.js` in beiden Browsern rot (zwei Schübe), jetzt grün (ein Schub); `ablauf-feld-cursor` in beiden Browsern und `ablauf-feld-tastatur` in WebKit grün.
  Gegenprobe `PRUEF_NUR=APD-161 PRUEF_V=4.71.1`.
- AD-Bean: keine, weil das Rollen zum Feld zum Kern von `ui.js` gehört.

**APD-176 – Wackler `ablauf-navigation` in WebKit**

- **`tests/ablauf.mjs`:** `checkNavigation` wartet vor dem Antippen höchstens 5 s, bis die Startliste sichtbar und ruhig ist. Bleibt sie verborgen, nennt die Meldung den vorigen Schritt, und die bisherigen
  Meldungen bleiben erhalten. Bis 5.15.0 brach die Prüfung nach 30 s ohne sie ab.
- **Ursache weiter unbekannt:** Ein spätes Zurückgleiten erklärt den Wackler nicht, denn auch die alte Prüfung wartet beim Klick bis zu 30 s.
- **Prüfungen:** APD-176/T-1 und T-2 und Gegenprobe mit `PRUEF_GEGENPROBE=navigation:startlisteSpaet`, `startlisteWeg` und `startlisteOhneWarten`.
- AD-Bean: keine, weil nur eine Prüfung geändert wird.

## 5.15.0 – 20.12.2026

AppDesign 5.15.0 · Designrichtlinie allgemein 5.15.0 · Zusammenarbeit allgemein 3.28.0 · Reiselogbuch 3.72.0 (Fassung 5.15.0)

APD-149 Stufe 1 (a+): Schnittstelle, Testfall-Liste APD-149/S-26 bis APD-149/S-34 und APD-149/T-1 bis APD-149/T-17, Wortlaut Liste 15 und Bau-Frage mit Ja, Prüflauf voll, Vorprüfungen voll
(APD-149/J-13, 19.12.2026, Sitzung AppDesign 0052, im Fenster – `arbeit/APD-149 0052 Stufe 1 Schnittstelle Testfall-Liste Bau-Frage.md`); mit APD-177, APD-178, APD-179 und
APD-180. Umgesetzt durch einen Hilfsagenten (Stand `arbeit/APD-149 0052 Stand Hilfsagenten.md`), Gegenproben pruefseite, schnittstelle und katalog und Texte in der Hauptsitzung
(Sitzung AppDesign 0053).

**APD-149 Stufe 1 – neue Eigenschaften der AD-Beans `commands` und `presentation`; Teilen als laufende Aktion**

- **`commands` (`v5/ui.js`):** Befehl mit `subtitle` (fest oder aus `validate`; im Menü grau unter dem Namen, im Kontextmenü und beim Wischen nicht – APD-149/L-1); ein Eintrag
  einer Menügruppe darf `{ items: (ctx, place) => [...] }` sein – fertige Einträge anderer Beans (`backup.menuItems`, `appearance.menuItem`, Versionszeile …) oder eine graue
  Zeile `['line', { note }]` (APD-149/L-2, APD-149/L-3); `toolbar(element, entries, { label })` mit Gruppen in einer Kapsel, `title` (Icon und Text), `prominent` (blau gefüllt), `id` und
  `align: 'left'` (APD-149/L-4 bis APD-149/L-6); der Fokus bleibt nach `revalidate`. Mit `toolbar` gilt der Durchlass: bei offenem Mehr wirkt eine Schaltfläche derselben Kopfzeile beim ersten Tipp.
- **`presentation`:** Griff `replace(content, opts)` – neuer Inhalt im offenen Fenster ohne Gleiten, alte Hörer bekommen `dismiss` mit `reason: 'replaced'` (APD-149/L-7); ein Fenster
  mit `dirty` ohne `shouldDismiss` fragt beim Schließen mit Änderungen von selbst ‚Die Änderungen in diesem Fenster gehen verloren.‘ (‚Änderungen verwerfen‘ · ‚Weiter bearbeiten‘,
  APD-149/L-10); `dismiss` nennt beim Fenster `returnValue` (APD-149/L-11); Griff `el` auch beim Fenster (APD-149/L-12); `wide` in Liste 15 und Katalog nachgetragen (APD-149/L-8).
- **Teilen als laufende Aktion:** Abgleichbericht › Teilen und ‚Messung beenden und teilen‘ legen das Teilen-Menü des Systems auf den Stapel (Art `activity`) – die Schaltfläche
  bleibt getönt, solange das Teilen-Menü und die Meldung danach offen sind (Lücke wie RLB-137).
- **Während des Baus gefunden und in `ui.js` behoben** (nur auf dem neuen Weg, nicht in 5.14.0): Seite beim Schließen eines Fensters gleich frei und die Zeile danach hervorgehoben
  (R-7.3), ein Menüeintrag darf den Fokus setzen (‚Suchen‘), Tipp im Loch der Ebene schließt beim Loslassen (APD-118/X-1, X-2), `sourcehighlight.refresh` behält die Reihenfolge
  der gehaltenen Quellen (RLB-132/T-2), ein Fenster ohne Rückfrage schließt sofort (APD-127/B-1), Fokus nach einer Auswahl im Untermenü.
- **`v5/design.css`:** `.ad-commands-toolbar` nur außerhalb von Kopfzeilen gestaltet – die Kopfzeilen der Apps bleiben gleich.
- **Katalog:** `katalog/presentation.js` (zweite Leiste, Mehr der Seitenleiste mit Lieferanten, Nächster Eintrag, Breites Fenster), `katalog/commands.js` (Texte).
- **Prüfungen:** `tests/presentation.mjs` mit APD-149/S-26 bis APD-149/S-34 (gegen 5.14.0 rot: 67 Fehler); `tests/ablauf.mjs` mit APD-149/T-7 (‚Messung beenden und teilen‘ getönt bis zum
  Ende, gegen 5.14.0 rot); in der App APD-149/T-1 bis APD-149/T-6 und APD-149/T-8 bis APD-149/T-15 (Reiselogbuch 3.72.0). Breitenlauf der 54 betroffenen Prüfungen in Chromium und WebKit: alle 179 Läufe
  grün. **Gegenproben:** presentation und ohneAD an die App ohne alte Wege angepasst; pruefseite – Stelle `fenster:tauschVergessen` an den neuen Code von `refresh`, eine fehlende
  Stelle meldet jetzt jeder Teil (bis 5.14.0 nur der Teil ‚werte‘, sonst blieb die Gegenprobe ohne Meldung grün), `titel-oben:hoererWindow` verlegt auch den Hörer der Kachel
  ‚Backup‘ ans window (seit 5.11.0, APD-142/W-27, hatte das document seinetwegen immer einen Klick-Hörer – die Gegenprobe war seitdem wirkungslos); schnittstelle (11), katalog (14)
  und pruefseite: alle rot mit passender Meldung.
- **Designrichtlinie allgemein 5.15.0:** Liste der AD-Beans (15), Zeilen `presentation` und `commands` mit den neuen Eigenschaften.
- AD-Bean: `commands` (neue Eigenschaften `subtitle`, Lieferanten `{ items }`, `toolbar` mit Gruppe, `title`, `prominent`, `id`, `align`), `presentation` (neue Eigenschaften
  `replace`, Standardfrage bei `dirty`, `returnValue`, `el`; `wide` nachgetragen)

**APD-179 – Vorarbeit und selbständige Übergabe; `messung.mjs` mit Arbeitsgrenze**

- **Zusammenarbeit 3.28.0:** 0 Nr. 12, 13, 25, 28, 2.2 und 2.5 (Wortlaut freigegeben 19.12.2026, Sitzung AppDesign 0051, im Fenster – `arbeit/APD-179 0051 Wortlaut Vorarbeit und Übergabe.md`); in 0 Nr. 25
  ‚(bis 4 Fragen; bei mehr als 4 Fragen die Antwortzeile, 2.1)‘ statt ‚(bis 4 Fragen, sonst Antwortzeile, 2.1)‘, weil `checkCollab` sonst rot ist (freigegeben 20.12.2026,
  Sitzung AppDesign 0053, im Fenster).
- **`werkzeug/messung.mjs`:** ‚⚠ Übergabe fällig‘ ab der Arbeitsgrenze – 90 % der Autocompact-Schwelle (Fenster aus `get_session` `context_usage.max_tokens`, sonst aus dem Modell),
  höchstens 500.000 (bis 5.14.0 fest 500.000); Zeile ‚ℹ messung: Arbeitsgrenze …‘. `tests/messung.mjs` mit APD-149/T-17 und Gegenprobe `--gegenprobe arbeitsgrenze`.
- AD-Bean: keine, weil Regel und Werkzeug.

**APD-177 – vor den Möglichkeiten im Bean-Katalog nachsehen**

- **Zusammenarbeit 3.28.0, 0 Nr. 25:** vorher sieht Claude im Bean-Katalog nach, ob eine vorhandene Bean und ihre Vorführung den Fall schon lösen (Wortlaut freigegeben 19.12.2026,
  Sitzung AppDesign 0050 – `arbeit/APD-177 0050 Wortlaut Zusammenarbeit 0 Nr. 25.md`).
- AD-Bean: keine, weil Regel.

**APD-180 – Erinnerung auf die Rücksetzzeit der Nutzungsgrenze immer**

- **Zusammenarbeit 3.28.0, 0 Nr. 30:** bei jedem Hilfsagenten und jeder neuen Erinnerung `resetsAt` neu lesen und immer eine Erinnerung auf die Rücksetzzeit plus 5 min, bis der
  Hilfsagent fertig ist (Wortlaut freigegeben 20.12.2026, Sitzung AppDesign 0052 – `arbeit/APD-149 0052 Warum kein Neustart nach der Pause.md`).
- AD-Bean: keine, weil Regel.

**APD-178 – `ALTE_NAMEN` berichtigt**

- **`tests/schnittstelle.mjs`:** Ziele `AD.appearance.menuItem` und `AD.segmentedcontrol.html` mit `row` (APD-149/T-16; gegen 5.14.0 rot).
- AD-Bean: keine, weil nur eine Prüfung.

Usertest: P-143 im Reiselogbuch (CHANGELOG 3.72.0).

## 5.14.0 – 19.12.2026

AppDesign 5.14.0 · Designrichtlinie allgemein 5.14.0 · Zusammenarbeit allgemein 3.27.0 · Reiselogbuch 3.71.0 (Fassung 5.14.0)

APD-149 Schritt 1: ein Stapel für alles. Möglichkeit c (APD-149/J-10), Testfall-Liste APD-149/S-19 bis S-25, Wortlaut und Bau-Frage mit Ja, Vorprüfungen b knapp
(19.12.2026, Sitzung AppDesign 0049, im Fenster – `arbeit/APD-149 0049 Möglichkeiten.md`, `arbeit/APD-149 0049 Testfall-Liste Wortlaut Bau-Frage.md`); Nachtrag zum Wortlaut
(Zeile `alert`) nach dem Bau freigegeben (19.12.2026, Sitzung AppDesign 0049, im Fenster). Umgesetzt durch einen Hilfsagenten (Stand `arbeit/APD-149 0049 Stand Hilfsagenten.md`),
Texte in der Hauptsitzung.

**APD-149 Schritt 1 – die alten Wege von `ui.js` über die AD-Bean `presentation`**

- **`v5/ui.js`:** `openMenu` (mit Untermenü), `confirmPop`/`choosePop`, `openDialog`, `alert.showModal`/`inform`, die Dateiauswahl der AD-Bean `backup` (`open`, `create`)
  und das Wischen in `recentlydeleted` legen ihren Eintrag auf `AD.presentation`. Getönt und freigegeben wird nur noch im Stapel (bis 5.13.0 an 15 Stellen von Hand);
  die alten Abläufe heißen innen `choosePopInner`, `openDialogInner` und `alert[OHNE_STAPEL]`. Namen, Signaturen und Rückgabewerte der Schnittstelle bleiben.
- **Neu im Stapel** (bisher nur in `openMenu`): langes Drücken auf die Versionszeile → ‚Messung starten‘ (R-1.6), Kontextmenü nach dem Loslassen neu ausrichten (R-4.2),
  Mitrollen eines langen Menüs mit den Pfeiltasten (R-4.7), Schalter im Untermenü, die Quelle nach einem Neuaufbau neu suchen.
- **APD-150 gelöst:** nach einem Neuaufbau bei offenem Menü trägt die neue Schaltfläche `aria-expanded="true"` und das gekippte Mehr-Icon (R-1.8, R-4.1).
- **Fund, mit behoben:** eine Quelle, die zwei Einträge halten (Dateiauswahl und Abfrage beim Backup laden), bleibt getönt, bis der letzte schließt – bis 5.13.0 ging die Tönung
  bei der Abfrage verloren (R-3.3).
- **Neue Option** `sourceItem` für `AD.inform` und `AD.alert.showModal` (Quelle der Meldung); keine neuen Namen, `v5/schnittstelle.json` unverändert.
- **Prüfungen:** `tests/presentation.mjs` mit APD-149/S-19 (jeder alte Weg legt genau einen Eintrag auf den Stapel) und S-24 (Mitrollen), Gegenprobe `presentation:alte-wege`
  (APD-149/S-25, auch mit der App-Prüfung `ablauf-markierung-menues`); `tests/lauf.mjs` startet bei einer Gegenprobe aus `presentation` auch die App-Prüfung; `tests/pruefseite.mjs` –
  Stelle der Gegenprobe `menue:menueWaechstNicht` im Stapel. Vorprüfung knapp: APD-149/S-19, S-20 und S-24 rot gegen 5.13.0/3.70.0 in Chromium. Testfall-Liste mit Prüfung je Fall:
  `arbeit/APD-149 0049 Testfall-Liste Wortlaut Bau-Frage.md`.
- **Katalog:** `katalog/presentation.js` und `katalog/alert.js` mit dem Stand 5.14.0.
- **Designrichtlinie allgemein 5.14.0:** Liste der AD-Beans (15), Zeile `presentation` (die alten Wege legen ihren Eintrag auf den Stapel, getönt wird nur dort) und Zeile `alert`
  (Option `sourceItem`).
- AD-Bean: `presentation` (neue Eigenschaft: trägt die alten Wege von `ui.js`), `alert` (neue Option `sourceItem`)

**Hinweis zu 5.13.0, Zeile APD-135/T-35:** ‚das Menü bleibt offen‘ gilt nur für den Schalter ‚Glas‘. Eine Wahl im Untermenü ‚Darstellung‘ schließt das Menü – wie seit 4.43.0
und wie bei Apple (`UIMenuElement.Attributes` ohne `keepsMenuPresented`); Rückmeldung P-141/1 (Sitzung AppDesign 0048).

- AD-Bean: keine, weil nur ein Hinweis zum CHANGELOG 5.13.0.

## 5.13.0 – 18.12.2026

AppDesign 5.13.0 · Designrichtlinie allgemein 5.13.0 · Zusammenarbeit allgemein 3.27.0 · Reiselogbuch 3.70.0 (Fassung 5.13.0)

APD-135 Schritt 4 Rest: Darstellung und Auswahl-Kapsel als AD-Beans; dazu RLB-136 im Reiselogbuch. Möglichkeit b, Zuschnitt z1, Testfall-Liste APD-135/T-33 bis T-46 und Wortlaut
freigegeben (18.12.2026, Sitzung AppDesign 0045, im Fenster – `arbeit/APD-135 0045 Schritt 4 Zuschnitt Beans.md`, `arbeit/APD-135 0045 Schritt 4 Wortlaut Beans.md`); Bau-Frage
mit Ja, Vorprüfungen a voll (18.12.2026, Sitzung AppDesign 0045, im Fenster – `arbeit/APD-135 0045 Bau-Frage.md`); Nachtrag zum Wortlaut nach dem Bau freigegeben (18.12.2026,
Sitzung AppDesign 0047, im Fenster – `arbeit/APD-135 0046 Wortlaut Nachtrag.md`). Umgesetzt durch einen Hilfsagenten (Sitzung AppDesign 0046, Stand
`arbeit/APD-135 0046 Stand Hilfsagenten.md`), Texte in der Hauptsitzung.

**APD-135 Schritt 4 – AD-Bean `appearance` (Darstellung mit Glas)**

- **`v5/ui.js`:** neue AD-Bean `appearance` (`AD.appearance`, von ui.js einmal je Seite angelegt): `preferredColorScheme` (`'auto'` · `'light'` · `'dark'`), `reducedTransparency`,
  nur lesen `colorScheme`, Methoden `menuItem()` (‚Darstellung ›‘ mit Untermenü und Schalter ‚Glas‘; das Menü bleibt beim Umschalten offen) und `refresh()`, Ereignis `change`
  nach jedem Umschalten, beim Glas-Schalter und wenn das Gerät bei ‚Automatisch‘ wechselt. `ui.js` ruft `render()` der App nicht mehr auf – die App meldet sich mit
  `AD.appearance.on('change', render)` an. Ohne AD-Bean `storage` gilt die Wahl auf der Seite (bis 5.12.1 ohne Wirkung), gespeichert wird nichts.
- **Dunkelmodus** über die Klasse `ad-appearance-dark` an `<html>` statt `data-theme="dark"`, Glas aus über `ad-appearance-reduced-transparency` (`v5/design.css`, alle Regeln
  umgestellt).
- **Schnittstelle** (`v5/schnittstelle.json`): neu `appearance`; weg `appearanceMenuItem`, `applyTheme`.
- **Katalog:** neue Datei `katalog/appearance.js` (Ausprobieren, Schnittstelle), Vorlage mit `AD.appearance.on('change', render)` und `AD.appearance.menuItem()`.
- **Designrichtlinie allgemein 5.13.0:** Zeile `appearance` in der Liste der AD-Beans (15); 2 – Dunkelmodus über `ad-appearance-dark`; Prüfspalte R-1.2; 14 ‚Schnittstelle von
  ui.js‘ ohne `render()`, Darstellung und Glas über die AD-Bean `appearance` mit `change` (Nachtrag 0047); R-1.13 – CSS der Bean auch für einen Zustand der Seite an `<html>`
  und für Elemente der App in der Bean (Nachtrag 0047, so schon in APD-30/W-72 und W-73 geprüft).
- AD-Bean: `appearance` (neu)

**APD-135 Schritt 4 – AD-Bean `segmentedcontrol` (Auswahl-Kapsel und Wischzeile)**

- **`v5/ui.js`, `v5/design.css`:** neue AD-Bean `segmentedcontrol` (`AD.segmentedcontrol`): `html(buttons, { id, row })` baut die Kapsel (`row: true` = Wischzeile ohne
  Kapsel-Form), `refresh(root)` stellt Verlauf und Pfeile nach dem Aufbau; Rollen, Drehen und Größenänderung stellt die Bean selbst neu. CSS-Klassen `.ad-segmentedcontrol`,
  `.ad-segmentedcontrol-scroll`, `.ad-segmentedcontrol-arrow`, `.ad-segmentedcontrol-row` statt `.cap`, `.weiter`, `.scroll`, `.pf`.
- **Schnittstelle:** neu `segmentedcontrol`; weg `capHtml`, `scrollRowHtml`, `mountCap`.
- **Katalog:** neue Datei `katalog/segmentedcontrol.js` (Kapsel, Kapsel die passt, Wischzeile).
- **Designrichtlinie allgemein 5.13.0:** Zeile `segmentedcontrol` in der Liste der AD-Beans (15); 15.12 und R-5.4 ‚Technisch‘ über die Bean; Prüfspalten R-3.9, R-5.4.
- **Neuaufbau** (`setHtml`) bleibt eine Funktion, neu mit Gegenprobe (APD-135/T-43).
- AD-Bean: `segmentedcontrol` (neu)

**Prüfungen**

- `tests/katalog.mjs`: Ausprobieren der beiden Beans, Seite ohne `storage`, Gegenproben `katalog:glas` und `katalog:pfeil`; `tests/pruefseite.mjs`: Gegenprobe `pruefseite:setHtml`.
- `tests/schnittstelle.mjs`: `BEAN_UMBAU` (alte Namen der beiden Beans gemeldet), `keinDataTheme` mit Gegenprobe `schnittstelle:dataTheme`, `ALTE_KLASSEN` um `.ohne-glas`, `.cap`,
  `.weiter`, `.pf` ergänzt.
- `tests/doku.mjs`: APD-30/W-72 und W-73 prüfen das CSS der Bean mit `cssUnterPraefix` (Zustand der Seite und Elemente der App zugelassen), Gegenprobe `beans:praefix`.
- `tests/hig.mjs`, `tests/ablauf.mjs`, `tests/pruefe.mjs`, `tests/start.mjs`: auf die neuen Klassen umgestellt; `hig` R-1.2 und `checkKontrast` lasen noch `dataset.theme`
  (Fund durch APD-135/T-45). `checkKapsel` meldet fehlende Pfeile, statt abzubrechen.
- `tests/README.md`: Gegenprobe von `schnittstelle.mjs` heißt ‚Kopie der Vorlage mit `pageStorage`‘ (bis 5.12.1 `setAppearance`).
- Hinweis: `ALTE_NAMEN` in `tests/schnittstelle.mjs` nennt als Ziel noch `darstellungMenuItem → appearanceMenuItem` und `wischHtml → scrollRowHtml` – Namen, die es jetzt nicht
  mehr gibt; die Prüfung meldet die alten Namen weiter richtig, nur das genannte Ziel ist veraltet.
- AD-Bean: keine, weil nur Prüfungen zu den beiden Beans oben.

Testfälle (Testfall-Liste `arbeit/APD-135 0045 Schritt 4 Zuschnitt Beans.md`; Vorprüfungen a: rot gegen 5.12.1 / 3.69.1, danach 73 Läufe in Chromium und WebKit grün, kein Wackler):

| Testfall | Prüft | Prüfung |
|---|---|---|
| APD-135/T-33 | Bean-Katalog mit `appearance` und `segmentedcontrol` grün, Grundregeln nach jedem Schritt | `bean-katalog` (`tests/katalog.mjs`) |
| APD-135/T-34 | ‚Automatisch‘ folgt dem Gerät, ‚Hell‘ und ‚Dunkel‘ übersteuern (R-1.2) | `bean-katalog` |
| APD-135/T-35 | Menüpunkt ‚Darstellung‘ mit Wert, Untermenü mit Häkchen, Schalter ‚Glas‘; das Menü bleibt offen (R-1.2, R-3.9) | `bean-katalog` (`checkGlas`) |
| APD-135/T-36 | Glas aus macht Schwebendes deckend; ohne `storage` Automatisch und Glas ein, nichts gespeichert (R-3.9) | `bean-katalog`, Reiselogbuch `ablauf-glas` |
| APD-135/T-37 | Ein Backup bringt die Glas-Wahl nur mit, wenn das Gerät noch keine hat (R-3.9) | Reiselogbuch `ablauf-glas` |
| APD-135/T-38 | Pfeile am Anfang, in der Mitte, am Ende; Ausblenden 0,2 s, mit ‚Bewegung reduzieren‘ sofort (R-5.4) | `bean-katalog` (`checkKapsel`) |
| APD-135/T-39 | Antippen unter dem Pfeil wählt; Wählen ändert weder Breite noch Pfeile; Markierung eigene Form innen | `bean-katalog` |
| APD-135/T-40 | Drehen und schmaleres Fenster stellen Verlauf und Pfeile neu; passt alles, weder Verlauf noch Pfeil | `bean-katalog` |
| APD-135/T-41 | Wischzeile (`row: true`) mit denselben Verläufen und Pfeilen | `bean-katalog` |
| APD-135/T-42 | Gegenproben je Bean rot in Chromium und WebKit | `--gegenprobe katalog:glas`, `katalog:pfeil` |
| APD-135/T-43 | Gegenprobe Neuaufbau: `setHtml` ersetzt das Feld mit dem Fokus → Teil `suche` rot (R-2.3) | `--gegenprobe pruefseite:setHtml` |
| APD-135/T-44 | Liste, Katalog und `v5/` stimmen überein; alte Namen weg, neue da (R-1.13, R-1.14) | `doku-regeln` (`checkBeans`), `schnittstelle-regeln` (`BEAN_UMBAU`) |
| APD-135/T-45 | Alte Klassen der Kapsel und des Glases in `ALTE_KLASSEN`, keine kommt mehr vor; kein `data-theme` | `schnittstelle-regeln` (Gegenprobe `dataTheme`) |
| APD-135/T-46 | Reiselogbuch über die Beans; `ablauf-kapsel-pfeile`, `ablauf-glas`, `ablauf-smiley-leiste`, `hig` grün | voller Prüflauf Reiselogbuch 3.70.0 |

Usertest P-141 im Backlog des Reiselogbuchs (Testfälle im CHANGELOG des Reiselogbuchs 3.70.0).

## 5.12.1 – 17.12.2026

AppDesign 5.12.1 · Designrichtlinie allgemein 5.12.1 · Zusammenarbeit allgemein 3.27.0 · Reiselogbuch 3.69.1 (Fassung 5.12.1)

Korrekturversion nach der Rückmeldung P-139/1 (17.12.2026), dazu APD-172 und die Zusammenarbeit 3.27.0. Möglichkeit a, Wortlaut R-7.1 und der Zusammenarbeit, Vorprüfung b und
Bau-Frage mit Ja beantwortet (17.12.2026, Sitzung AppDesign 0042, im Fenster – `arbeit/P-139 0042 Korrektur gewählte Kachel.md`, `arbeit/0042 Workflow Hilfsagent und Vorprüfungen.md`).
Umgesetzt in der Hauptsitzung ohne Hilfsagent (0 Nr. 30 neu).

**P-139/1 – gewählte Kachel behält mit offenem Kontextmenü ihre Farben**

- **`v5/design.css`:** `.side-row.current small` gilt auch als `#side .side-row.current small` – bis 5.12.0 gewann bei offenem Kontextmenü `#side .side-row.on small` (grau auf Blau,
  hell `rgb(110,110,115)`, dunkel `rgb(152,152,157)`; schon in 5.11.0 so). Dieselbe Lücke anderswo gesucht: `.irow.on` setzt nur den Hintergrund, mit ‚Kontrast erhöhen‘ nennt
  die Regel schon `#side`.
- **Designrichtlinie allgemein 5.12.1:** R-7.1 – der blaue Eintrag behält Hintergrund und Schriftfarben, auch während sein Kontextmenü offen ist.
- **Prüfung:** Reiselogbuch `ablauf-beruehren` P-139/F-1 bis P-139/F-3 (iPad quer hell und dunkel) – vor der Korrektur rot (Vorprüfung b, Chromium: kleiner Text grau statt weiß 85 %).
- AD-Bean: keine, weil es eine Farbregel der Seitenleiste ist (Baustein 15.4), keine neue Funktion.

**Zusammenarbeit allgemein 3.27.0 (mit APD-172)**

- 0 Nr. 30: Hilfsagent nur, wenn er sich lohnt (bis etwa 30 min und 3 Dateien setzt die Hauptsitzung selbst um); Erinnerung auf die Rücksetzzeit plus 5 min (APD-172).
- 0 Nr. 21: Die Bau-Frage nennt, wer umsetzt, und fragt die Vorprüfungen vor `los` ab (a voll, b knapp, c keine); jede Frage zu Prüfungen mit Empfehlung und geschätzter Dauer.
- 0 Nr. 1: Umfang der Vorprüfungen nach Nr. 21.
- AD-Bean: keine, weil nur Regeln der Zusammenarbeit geändert sind.

**Dazu aus Sitzung AppDesign 0043** (Bau-Frage 3 mit Ja, drei Themen in einer Version als Abweichung von 0 Nr. 8 mit Ja, Vorprüfungen a voll, 17.12.2026, im Fenster –
`arbeit/APD-147 0043 Bau-Frage 3.md`). APD-147/M-3 und APD-135/B-3.3 je durch einen Hilfsagenten (nacheinander, beide ändern `tests/katalog.mjs`), R-1.8 in der Hauptsitzung.

- AD-Bean: keine, weil die drei Themen nur Prüfungen und einen Wortlaut ändern (je Thema unten).

**APD-147/M-3 – auf den Zustand warten statt fester Wartezeiten**

Messung (`arbeit/APD-147 0043 Messung Wartezeiten und Möglichkeiten.md`): in einer Stichprobe von 9 Läufen (2.219 s) waren 61 % feste Wartezeiten, der Rechner zur Hälfte bis
vier Fünfteln untätig. Umgebaut wurden die größten Stellen:

- **`tests/pruefe.mjs` `ruhe()`:** prüft in jedem Bild statt alle 100 ms; ruhig ist die Lage nach mindestens 100 ms und 3 Bildern ohne Änderung (`RUHE_MIN_MS`, vorsichtig in Node
  gezählt), Obergrenze 5 s (`RUHE_MAX_MS`; vorher bis zu 84 s, wenn kein Bild kam). Wächter, Erkennung der Animationen (APD-157) und ‚Fenster an seinem Platz‘ unverändert.
- **`tests/pruefe.mjs` `rotateTo`:** neue Option `nachResize` (ohne sie wie bisher); `GEGENPROBEN_MASSE` bekommt den Fall `sicherrand` (R-1.7).
- **`tests/ablauf.mjs` `checkNavigation` → `ruhig`:** wartet in jedem Bild auf das Ende einer gesehenen Navigation, ohne Navigation frühestens nach 100 ms, Obergrenze 3 s. Bewusst
  geblieben: 150 ms Stillstand vor dem Loslassen (sonst schnelles Wischen), 100 ms nach `ruhig` in `ziehe` (`keinTippen` prüft ein Ausbleiben), 100 ms in `oeffne`, die
  Fingerbewegung in 16-ms-Schritten.
- **`tests/hig.mjs` `rotate`:** statt fest 700 ms `rotateTo` mit Ziel `ROTATION_LAYOUT` und der aufrufenden Schaltfläche, mindestens 400 ms nach dem resize, weil die App Menüs und
  den obersten Eintrag 350 ms danach ein zweites Mal einstellt (`replaceSoon`, `restoreTop`). Läuft `rotateTo` in die Obergrenze, meldet die Prüfung jetzt R-8.1 (vorher wurde
  einfach gemessen).
- **`tests/hig.mjs` `safe`:** statt je 120 ms drei Bildwechsel, danach `ruhe()`.
- **`tests/katalog.mjs`:** statt fest 900 ms nach dem Öffnen einer Bean, nach `navPop` und bei ‚Zurück zur Startliste‘ warten `beanDa` und `startlisteDa` auf Adresse, Kopf und Inhalt
  (Obergrenze je 5 s).
- **`tests/pruefseite.mjs`:** neuer Nachweis `nachweisRuhe` im Teil werte; `tests/lauf-selbsttest.mjs` zwei Beispiele mehr.
- Nicht angefasst (laut Messung klein): `hig.mjs` sideKeep/topKeep (je 4–6 s), `ablauf.mjs:702`, `katalog.mjs` 400 ms nach `goto`.

Testfälle (alle Gegenproben rot in Chromium und WebKit, mit der erwarteten Meldung):

| Testfall | Prüft | Gegenprobe |
|---|---|---|
| APD-147/T-29 | `ruhe()` meldet nicht vor der Mindestzeit ruhig | `pruefseite:ruheOhneMindestzeit` (Sprung 70 ms nach der ersten Probe; auch unter Last rot) |
| APD-147/T-30 | `ruhe()` wartet laufende Animationen ab | `pruefseite:ruheOhneAnimation` |
| APD-147/T-31 | `ruhig` wartet das Ende der Navigation ab | `navigation:ruhig` (R-7.5 ‚nicht zurück in der Startliste‘ / ‚Inhalt nicht offen‘) |
| APD-147/T-32 | Drehen misst erst nach dem zweiten Einstellen | `drehen:beside`, `drehen:oben`, `drehen:springt` |
| APD-147/T-33 | Sicherer Rand und Katalog weiter geprüft | `masse:sicherrand` (neu, je 17× R-1.7), `--gegenprobe katalog` (4 von 4) |
| APD-147/T-34 | Stichprobe vorher/nachher | Messung, Tabelle unten |

Stichprobe APD-147/T-34 (9 Läufe, je 3 gleichzeitig; vorher Fassung 5.12.0), alle grün:

| Lauf | Browser | vorher | nachher | Änderung | feste Wartezeit vorher → nachher |
|---|---|---:|---:|---:|---|
| `hig` hell | Chromium | 263 s | 201 s | −23 % | 214 s → 77 s |
| `hig` hell | WebKit | 277 s | 209 s | −25 % | 215 s → 77 s |
| `hig` Text 53 | Chromium | 221 s | 167 s | −24 % | 178 s → 63 s |
| `ablauf-navigation` | Chromium | 255 s | 241 s | −5 % | 194 s → 122 s |
| `ablauf-navigation` | WebKit | 257 s | 241 s | −6 % | 192 s → 122 s |
| `ablauf-blatt` iPad | Chromium | 282 s | 278 s | −1 % | 135 s → 131 s |
| `ablauf-wischen` iPad | Chromium | 363 s | 359 s | −1 % | 43 s → 39 s |
| `bausteine-pruefseite` werte | Chromium | 50 s | 46 s | −8 % | 33 s → 21 s |
| `bean-katalog` | Chromium | 251 s | 177 s | −30 % | 151 s → 31 s |
| **Summe** | | **2.219 s** | **1.919 s** | **−14 %** | **1.355 s → 682 s** (61 % → 36 %) |

`ablauf-navigation` wird kaum kürzer: `ruhig` wartet jetzt das echte Ende der Navigation ab (bis 500 ms, `GLEIT_AUF_MS`); der Rest ist die gewollte Fingerbewegung. Wirkung auf den
vollen Lauf: siehe Dauer des Prüflaufs dieser Version.

- AD-Bean: keine, weil nur Prüfungen (`tests/`) geändert sind, nicht `v5/ui.js` oder `v5/design.css`.

**APD-135/B-3.3 – Baustein-Anteil der App: reine Doppelungen gestrichen (Möglichkeit b), dazu APD-135/T-14**

Grundlage: `arbeit/APD-135 0043 Baustein-Anteil Nachweis-Tabelle.md` (44 Aufrufstellen in 8 Dateien geprüft). Gestrichen ist nur, was ein Katalog- oder Prüfseiten-Nachweis mit
Gegenprobe schon belegt; in jeder Stelle der App bleibt mindestens eine Ansicht. Umgesetzt im Reiselogbuch (`tests/regeln-ablauf.mjs`, `tests/ablauf-beruehren.mjs`,
`tests/kontextmenue-regeln.mjs`) – 24 Aufrufe an 17 Stellen:

| Datei | Stelle | Ansichten alt → neu | abgedeckt durch |
|---|---|---|---|
| regeln-ablauf | checkDialogHead | iPad quer, iPhone hoch → iPad quer | Prüfseite fenster APD-135/Q-6, `pruefseite:haekchenGrau` |
| regeln-ablauf | checkFieldErrors | iPad quer, iPhone hoch → weg | `ablauf-bedienung` (`bedienung:beschreibung`), felder APD-135/F-4 (`pruefseite:ohneInvalid`) |
| regeln-ablauf | checkEnterDone (2 Stellen) | iPad quer, iPhone hoch → iPad quer | felder APD-135/F-8, `pruefseite:enterBleibt` |
| regeln-ablauf | checkClear (5 Stellen) | iPad quer, iPhone hoch → iPad quer | felder APD-135/F-2, `pruefseite:keinX` |
| regeln-ablauf | checkCapital | iPad quer, iPhone hoch → iPad quer | felder APD-135/F-5, `pruefseite:kleinAmAnfang` |
| regeln-ablauf | checkSpaces | iPad quer, iPhone hoch → iPad quer (Suchfeld bleibt) | felder APD-135/F-6, `pruefseite:doppelLeer` |
| ablauf-beruehren | Kopfzeile und Tage | 4 Ansichten → nur dunkel | Katalog APD-135/T-2 und APD-135/T-3, `katalog:beruehren` |
| ablauf-beruehren | Seitenleiste | hell und dunkel → dunkel | wie Kopfzeile |
| ablauf-beruehren | ‚Nach oben‘ | hell und dunkel → dunkel | Katalog APD-135/T-2, `katalog:beruehren` |
| ablauf-beruehren | gesperrte Schaltfläche | 4 Ansichten → nur dunkel | Katalog APD-135/T-4, **neu** `katalog:gesperrt` |
| ablauf-beruehren | Vorschlag außerhalb der Leisten | 4 Ansichten → nur dunkel | Katalog APD-135/T-2 (`#bkHlKnopf`), `katalog:beruehren` |
| kontextmenue-regeln | Listen mit 3 Einträgen | 4 Ansichten → weg (bleiben 6, 8, 9, 12) | Prüfseite menue, `pruefseite:listeRueckt` |

- **`tests/katalog.mjs`:** neue Gegenprobe `gesperrt` (`beruehrZiel` lässt eine gesperrte Schaltfläche zu); `katalog:beruehren` verlangt jetzt die Meldungen von APD-135/T-2 und
  APD-135/T-3.
- **`tests/schnittstelle.mjs` (APD-135/T-14):** `ALTE_KLASSEN` und `alteKlassen` – keine alten CSS-Klassen mehr in `ui.js`, `design.css`, App, Vorlage, Katalog und Prüfdateien
  (Selektoren, `class`/`className`, `classList`; Kommentare ausgenommen; `.hoch` und `.weg` als zu allgemein nicht in der Liste). Gegenprobe `schnittstelle:alteKlasse`
  (eingeschleuste Regel `.tippziel`).
- Dauer (Chromium, je ein Lauf): `regeln-ablauf` 229 s → 165 s, `ablauf-beruehren` 130 s → 90 s, `kontextmenue-regeln` 183 s → 158 s – zusammen 129 s weniger (geschätzt 122,8 s).

Testfälle (Gegenproben rot in Chromium und WebKit mit der erwarteten Meldung, wo nicht anders vermerkt):

| Testfall | Prüft | Gegenprobe |
|---|---|---|
| APD-135/T-14 | keine alten CSS-Klassen | `schnittstelle:alteKlasse` |
| APD-135/T-17 | Fehler am Feld weiter erkannt | `pruefseite:ohneInvalid`, `bedienung:beschreibung` |
| APD-135/T-18 | Häkchen im Fensterkopf | `pruefseite:haekchenGrau` (4 Ansichten) |
| APD-135/T-19 | Enter schließt die Eingabe | `pruefseite:enterBleibt` |
| APD-135/T-20 | Löschen-Knopf im Feld | `pruefseite:keinX` |
| APD-135/T-21 | Großschreibung am Anfang | `pruefseite:kleinAmAnfang` |
| APD-135/T-22 | doppelte Leerzeichen | `pruefseite:doppelLeer` |
| APD-135/T-23 | Berühren im Katalog | `katalog:beruehren` (APD-135/T-2 und APD-135/T-3) |
| APD-135/T-24 | gesperrte Schaltfläche reagiert nicht | `katalog:gesperrt` (neu) |
| APD-135/T-25 | Liste rückt im Menü ein | `pruefseite:listeRueckt` – rot nur in iPhone quer; der gestrichene App-Fall mit demselben Fehler ebenso (8 Meldungen), die Abdeckung ist gleich |
| APD-135/T-26 | die 3 geänderten App-Dateien, `bean-katalog`, `schnittstelle-regeln` grün | voller Prüflauf dieser Version |
| APD-135/T-27 | Bedienung weiter geprüft | `--gegenprobe bedienung`: 21 von 22 rot; `bedienung:esc` nicht – schon mit 5.12.0 so (`ablauf-bedienung` bricht vorher ab), nicht aus dieser Version |

- Für Leerzeichen im Suchfeld gibt es weiter keine Gegenprobe; der Fall bleibt in `regeln-ablauf` iPad quer.
- AD-Bean: keine, weil nur Prüfungen (`tests/`) geändert sind.

**R-1.8 – Wortlaut der Ansagen (Designrichtlinie allgemein 5.12.1)**

- R-1.8: Ansagen ‚über die AD-Bean `liveregion` (`AD.liveregion.announce()`)‘ statt ‚über `announce()`‘ – nur der Wortlaut, das Verhalten ist unverändert (Wortlaut freigegeben
  17.12.2026, Sitzung AppDesign 0043, im Fenster – `arbeit/0043 Vorschlag 3 Wortlaut R-1.8.md`).
- AD-Bean: keine, weil nur der Wortlaut der Regel geändert ist; `liveregion` gibt es schon.

## 5.12.0 – 13.12.2026

AppDesign 5.12.0 · Designrichtlinie allgemein 5.12.0 · Zusammenarbeit allgemein 3.26.0 · Reiselogbuch 3.69.0 (Fassung 5.12.0)

Nebenversion mit zwei Themen: APD-135/B-3.3 Schritt 3 und die Wackler APD-167, APD-168, APD-169. APD-135: Möglichkeit c (AD-Beans statt Teil der Prüfseite), Zuschnitt c1, Testfall-Liste
APD-135/T-1 bis T-16 und Wortlaut freigegeben (12.12.2026, Sitzung AppDesign 0041, im Fenster – `arbeit/APD-135 0041 B-3.3 Schritt 3 Möglichkeiten.md`, `… Zuschnitt Beans.md`, `… Wortlaut Beans.md`).
Wackler: Ursachen von einem Hilfsagenten geklärt (`arbeit/APD-167 0041 Ursachen Wackler.md`), APD-167 Möglichkeit 1, APD-168 Möglichkeit a (nach Rückfrage zum Messen jedes Bilds –
`arbeit/APD-168 0041 Warum jedes Bild beim Drehen.md`), APD-169 Möglichkeit 1 Umfang a nach der Messung am iPhone quer (`arbeit/APD-169 0041 Auswertung Messung quer.md`); Bau-Frage mit Ja
beantwortet (13.12.2026, im Fenster). Gebaut in Sitzung AppDesign 0041 mit einem Hilfsagenten – `arbeit/APD-135 0041 Stand Hilfsagenten.md`.

**APD-135/B-3.3 Schritt 3 – AD-Beans `highlight`, `longpress`, `liveregion`**

- **`v5/ui.js`:** `createHighlight` (ui.js legt die eine Bean der Seite an, `AD.highlight`; Eigenschaften `delay`, `rows`, `exclude`, `allowableMovement`; nur lesen `current`;
  `cancel()`, `clear()`, `clickLock()` → `{ begin, end, release, active, take }`, `click(element)`) – Rückmeldung beim Berühren und Klicksperre, genutzt von Großanzeige, Navigation,
  Wischaktionen und Fenster; `createLongpress(element, { minimumPressDuration, allowableMovement, liftDelay })` mit `disconnect()` und den Ereignissen `longpress`, `tap` (ersetzt
  `onLongPress`, `LANG_ENTFERNEN` entfällt); `createLiveregion` (`AD.liveregion.announce`, ersetzt `announce`, alle Ansagen in ui.js darüber). Verhalten unverändert.
- **CSS-Klassen englisch** (`v5/design.css`, alle Prüfungen): `.beruehrt` → `.highlighted`, `.beruehrt-aus` → `.highlight-fade`, `.tippziel` → `.tap-target`, `.hebt` → `.lifted`,
  `.schwebt`/`.hoch`/`.weg` → `.lift-layer`/`.up`/`.gone`, `.ansage` → `.live-region`.
- **`v5/schnittstelle.json`:** neu `createLongpress`, `highlight`, `liveregion`; entfallen `announce`, `onLongPress` (R-1.14).
- **Bean-Katalog:** neu `katalog/highlight.js`, `longpress.js`, `liveregion.js`; `presentation.js`, `swipeactions.js`, `recentlydeleted.js` und die Vorlage nutzen `AD.createLongpress`.
- **Designrichtlinie allgemein 5.12.0** im freigegebenen Wortlaut: 3 Zeilen der Liste der AD-Beans (15), 1 (Bedienungshilfen: `liveregion`), 13 (Langes Drücken in einem waagrechten
  Rollbereich: `longpress`, `allowableMovement`), 15.12 (`longpress` mit `minimumPressDuration: 1000`).
- **Prüfungen:** `tests/katalog.mjs` – `highlightAusprobieren` (APD-135/T-2 bis T-4, T-7), `longpressAusprobieren` (APD-135/T-5, T-6), `liveregionAusprobieren` (APD-135/T-8), Grundregeln
  nach jedem Schritt (APD-135/T-16); Gegenproben APD-135/T-9 `GEGENPROBEN_KATALOG` mit `lauf.mjs --gegenprobe katalog` (beruehren, klicksperre, ansage, langdruecken – alle rot mit
  passender Meldung). `doku.mjs` `checkBeans`/`checkKatalog` kennen die Anlegen-Form ‚ui.js legt die eine Bean der Seite an (`AD.x`)‘ und zählen in der Liste nur Namen in Backticks;
  `checkGegenproben` prüft auch `GEGENPROBEN_KATALOG`. APD-135/T-14 (keine alte Klasse) belegt per grep, ohne eigene Prüfung.
- AD-Bean: `highlight` (neu), `longpress` (neu), `liveregion` (neu).

**APD-167 – `checkSheet` APD-151/M-9: gestockte Bilder**

- **`tests/ablauf.mjs`:** APD-151/M-9 erkennt gestockte Bilder (Lage gleich, während der Übergang `top` läuft) und teilt den folgenden Schritt durch ihre Zahl; ein laufender Übergang muss
  mindestens 150 ms dauern und ohne Verzögerung beginnen; APD-151/M-9 zeichnet jetzt auch die Lage vor dem Schließen auf (vorher blieb ein Sprung vor dem ersten Bild unbemerkt – auch mit
  5.11.0; gefunden, weil die Gegenprobe APD-167/T-2 zuerst grün war). Gegenproben APD-167/T-2 (ohne Übergang: ‚größter Schritt 201 px‘), APD-167/T-3 (10 ms mit 200 ms Verzögerung)
  und APD-167/T-4 (falsche Endlage) rot.
- AD-Bean: keine, weil nur eine Prüfung geändert wird.

**APD-168 – Fenster gleitet beim Drehen nicht mehr mit**

- **`v5/ui.js`:** `viewportResized` setzt `.gleitet` nur, wenn die Tastatur offen ist oder auf- bzw. zugeht; `placeDialogs({ turning })` nimmt beim Drehen `.gleitet` weg (echter kleiner
  Fehler: das Fenster glitt in der Zwischenphase des Drehens Richtung Statusleiste und zurück).
- **`tests/safari.mjs`:** `safariDrehenHoch` mit Option `phase` (Standard 30 ms). Reiselogbuch `ablauf-drehen-iphone` prüft zusätzlich mit 100 ms (APD-168/T-2, T-6); Gegenprobe
  `fenster:APD-168/T-2` (Verhalten wie 5.11.0) rot: ‚Bild 1/40 Kopf 62 statt 10‘.
- AD-Bean: keine, weil die Lage der Fenster kein eigener Baustein ist.

**APD-169 – Safari-Modell iPhone quer nach der Messung am Gerät**

- **`tests/safari.mjs`:** iPhone quer `aufVerzug: 100` (Tastatur 99–128 ms nach dem Fokus, Messung 13.12.2026, `arbeit/APD-169/messung-2026-12-13-0007.txt`) und `tastatur: 292` (vorher 276);
  die Verschiebung durch Safari (37 px bei ‚Ort‘) folgt aus der vorhandenen Regel ‚bis zur Mitte‘ (`fokusSchub` bleibt 0). Messung zusätzlich als
  `tests/messungen/2026-12-13 iPhone quer Tastatur Ort Programm.txt`; Reiselogbuch `ablauf-abspielen` APD-169/T-7. Gegenproben APD-169/T-3 (`fokusRand` 0), T-4 (30 px nachgerollt) rot.
- Nicht nachgebildet: die 26 px bei ‚Programm‘ (das Modell rollt das Feld ganz über die Tastatur; die Messung zeigt die Feldhöhe nicht) – Befund für das Backlog.
- AD-Bean: keine, weil nur das Safari-Modell der Prüfungen geändert wird.

**Werkzeug:** `tests/lauf-selbsttest.mjs` APD-135/E-15 – die Zahl der Fälle der Prüfseite kommt aus `GEGENPROBEN_PRUEFSEITE` statt fest 10, Fälle mit eigenem Zeichen (seit 5.10.0 `drehen`,
seit 5.11.0 `speicher`, `geraet`) melden ein passendes Beispiel (der Selbsttest war seit 5.10.0 rot, ohne dass ein Prüflauf ihn ausführte).
- AD-Bean: keine, weil nur ein Selbsttest geändert wird.

Usertest P-139 im Backlog des Reiselogbuchs (Testfälle im CHANGELOG des Reiselogbuchs 3.69.0).

## 5.11.0 – 12.12.2026

AppDesign 5.11.0 · Designrichtlinie allgemein 5.11.0 · Zusammenarbeit allgemein 3.26.0 · Reiselogbuch 3.68.0 (Fassung 5.11.0)

Nebenversion mit einem Thema: APD-142 Schritt 4 zusammen mit APD-148. Möglichkeit a mit Testfall-Liste APD-142/T-21 bis T-37 gewählt (APD-142/J-10, 12.12.2026, Sitzung
AppDesign 0040, im Fenster – `arbeit/APD-142 0040 Möglichkeiten backup und storage.md`); Schnittstelle und Wortlaut APD-142/W-21 bis W-31 freigegeben und Bau-Frage mit Ja
beantwortet (APD-142/J-11, 12.12.2026, Sitzung AppDesign 0040, im Fenster – `arbeit/APD-142 0040 Wortlaut backup und storage.md`). Gebaut in Sitzung AppDesign 0040 mit einem
Hilfsagenten – `arbeit/APD-142 0040 Stand Hilfsagenten.md`. Die Nummern der Liste beginnen bei APD-142/T-21 bzw. APD-142/W-21, weil APD-142/T-1 bis T-11 (0037) und APD-142/W-1 bis W-5
(0038) schon vergeben sind.

**APD-142 Schritt 4 mit APD-148 – AD-Beans `storage` und `backup`: Speichern und Backup aus der App nach AppDesign**

- **`v5/ui.js`:** neue AD-Bean `storage` – `AD.createStorage({ key, formerKeys, normalize, sync, title })`, das erste Exemplar der Seite ist `AD.storage`; nur lesen `data`
  (immer dasselbe Objekt) und `persisted`; Methoden `save()` (stempelt mit `sync`, meldet ‚Speichern fehlgeschlagen‘, → `false`), `replace(data)` (neuer Inhalt im selben
  Objekt, ohne neue Zeitstempel) und `noteItem()` (Satz zum Speicher im Mehr-Menü); fordert beim Anlegen den dauerhaften Speicher an. Neue AD-Bean `backup` –
  `AD.createBackup({ app, storage, sync, list, perDevice, focus })`; nur lesen `last`, `today`; Methoden `create(anchor, { inBox })`, `open(anchor)` (eigene Dateiauswahl),
  `menuItems(anchor)`, `tileHtml()`, `remind(box)`; Ereignisse `change` und `load` (`{ choice }`); die Kachel bindet die Bean selbst. `createSync` bekommt `stamps(item)` und
  `restoreStamps(item, stamps)` (RLB-118). Darstellung und Glas liest `ui.js` über `AD.storage` statt über die globalen `db` und `save()` der App (ohne `storage`: ‚auto‘, Glas
  ein, nichts gespeichert). `backupMenuEntries` und `glassFromBackup` entfallen. Verhalten wie Reiselogbuch 3.67.0.
- **`v5/schnittstelle.json`:** Teil `app` neu `createStorage`, `createBackup`, `storage`; aus `app` entfernt `backupFileOf`, `backupLastText`, `backupMenuEntries`,
  `backupTileHtml`, `backupToday`, `glassFromBackup`, `readBackup`; Teil `pruefungen` neu `backupFileOf`, `backupTileHtml`, `readBackup` (R-1.14).
- **Vorlage (`vorlage/index.html`):** nutzt beide Beans (`store.save()`, `backup.menuItems`, `backup.tileHtml`, `backup.open`); neu die Backup-Erinnerung nach der Ausgabe
  ‚HTML‘ (`backup.remind`, Designrichtlinie 10) und der Satz zum Speicher im Mehr-Menü (`store.noteItem()`).
- **Bean-Katalog:** `katalog/index.html` legt eine `storage` an (`adkatalog.v1`, das alte Format mit nur `settings` wird übernommen; der Katalog fordert damit beim Start
  dauerhaften Speicher an); neu `katalog/storage.js` und `katalog/backup.js` mit ‚Ausprobieren‘.
- **Designrichtlinie allgemein 5.11.0** im freigegebenen Wortlaut (APD-142/J-11): 1 (Daten lokal mit `storage`, Sicherung mit `backup`), 14 ‚Schnittstelle von ui.js‘ (ohne
  `db` und `save()`), Zeilen `storage` und `backup` in der Liste der AD-Beans (15), 15.4 Satz zum Speicher (`noteItem()`), 15.18 ‚Änderungen verwerfen‘ (`stamps`,
  `restoreStamps`), 15.19 ‚Technisch‘; dazu 15.20 ‚Zeile‘ – die Offline-Zeile kommt aus `tileHtml()` der AD-Bean `backup` (gemeldet vom Hilfsagenten,
  Wortlaut freigegeben 12.12.2026, Sitzung AppDesign 0040, im Fenster).
- **Prüfungen:** APD-142/T-21 und T-22 `tests/katalog.mjs` – `storageAusprobieren`, `backupAusprobieren`; APD-142/T-27 `tests/backup.mjs` – `checkBackupGeraet`
  (‚Letztes Backup‘ bleibt beim Laden; Gegenprobe `pruefseite:geraet`); APD-142/T-32 `tests/backup.mjs` – `checkSpeicherVoll` (Gegenprobe `pruefseite:speicher`);
  APD-142/T-34 `tests/start.mjs` – `checkPersist` (dauerhafter Speicher genau einmal angefordert); APD-142/T-35 `tests/pruefseite.mjs` Teil `werte` – `vorlageBackup`
  (Backup der Vorlage iPad quer und iPhone hoch, dazu Erinnerung nach ‚HTML‘ und Satz zum Speicher); APD-142/T-36 `tests/schnittstelle.mjs` – `backupNurBean` und
  `keinGlobalesDb` (Gegenproben `schnittstelle:backup`, `schnittstelle:globaldb`). Gegen den alten Stand: APD-142/T-27, T-34 grün (das Verhalten gab es, die Prüfung hält es fest),
  APD-142/T-32, T-35, T-36 rot. Gegenproben von Hand (Kopie, gelöscht): `restoreStamps` ohne Wirkung → Reiselogbuch `ablauf-verwerfen-abgleich` rot; kaputtes `replace` bzw.
  ungebundene Kachel → APD-142/T-21, T-22 rot; kein `persist()` → APD-142/T-34 rot. `tests/doku.mjs` – `checkKatalog` liest die Ereignisse ohne Klammern (sonst wurde aus `load`
  (`{ choice }`) ein Ereignis ‚choice‘). Die Mindestseite von `pruefseite.mjs` hat kein `db` und `save()` mehr.
- **`tests/README.md`, `README.md`:** Zeilen der geänderten Prüfungen.
- AD-Bean: `storage` (neu), `backup` (neu).

Usertest P-138 im Backlog des Reiselogbuchs (Reiselogbuch 3.68.0).

## 5.10.0 – 11.12.2026

AppDesign 5.10.0 · Designrichtlinie allgemein 5.10.0 · Zusammenarbeit allgemein 3.26.0 · Reiselogbuch 3.67.0 (Fassung 5.10.0)

Nebenversion mit zwei Themen. APD-142 Schritt 3: Möglichkeit a mit Testfall-Liste APD-142/T-1 bis T-11 gewählt (APD-142/J-8, 11.12.2026, Sitzung AppDesign 0037, im Fenster –
`arbeit/APD-142 0037 Möglichkeiten scrollanchor.md`); Schnittstelle und Wortlaut APD-142/W-1 bis W-5 freigegeben (APD-142/J-9) und Bau-Frage mit Ja beantwortet 11.12.2026,
Sitzung AppDesign 0038, im Fenster – `arbeit/APD-142 0038 Wortlaut scrollanchor.md`, `arbeit/APD-142 0038 Bau-Frage.md`. APD-170: Wortlaut und Bau als zweites Thema mit Ja
beantwortet (APD-170/J-2 bis J-5, 11.12.2026, Sitzung AppDesign 0038, im Fenster – `arbeit/APD-170 0038 Sitzungen und Token.md`). Gebaut in Sitzung AppDesign 0039 mit
einem Hilfsagenten – `arbeit/APD-142 0039 Stand Hilfsagenten.md`.

**APD-142 Schritt 3 – AD-Bean `scrollanchor`: Lage der Liste aus der App nach AppDesign**

- **`v5/ui.js`:** neue AD-Bean `scrollanchor` – `AD.createScrollanchor(list, { rows, current, insetBottom })` (`list` und `insetBottom` als Selektor, weil die App die Liste
  bei jedem Aufbau neu schreibt), nur lesen `top` (oberster sichtbarer Eintrag `{ id, offset }`) und `turning`, Methoden `hold(change)`, `restore()`, `reset()`, `reveal(row)`.
  Eigener `resize`-Hörer (ersetzt `sideRestore` der App) und `ResizeObserver` auf die Liste, der nur bei echter Größenänderung und nur während `turning` zurückstellt
  (Safari-Eigenheit ‚Feste Elemente bekommen ihre neue Größe erst nach `resize`‘). Verhalten wie Reiselogbuch 3.66.0.
- **Eine Erkennung des Drehens (`v5/ui.js`):** `KEEP_TURN_MS` = 600, `keepTurnEnd`, `keepTurnedFrom(w, h)` mit der einzigen 150-px-Grenze, `keepTurned`, `keepTurning`; der
  `resize`-Hörer setzt das Ende des Drehens, bevor er `keepMeldW`/`keepMeldH` übernimmt. Der Abbruch des Ziehens beim Drehen (`navZug`) nutzt jetzt `keepTurnedFrom` statt
  einer zweiten 150-px-Prüfung – Verhalten gleich.
- **`v5/schnittstelle.json`:** `createScrollanchor` (R-1.14). **`katalog/scrollanchor.js` (neu):** Ausprobieren mit 30 Kacheln (hold, Neu aufbauen mit restore, reset, reveal,
  top); `katalog/index.html` lädt die Datei.
- **Vorlage (`vorlage/index.html`):** legt die Bean an – `restore()` am Ende des Aufbaus der Seitenleiste, `reset()` bei Suche ein/aus und jeder Eingabe, `hold(render)` beim
  Neuaufbau iPad ↔ iPhone.
- **Designrichtlinie allgemein 5.10.0** im freigegebenen Wortlaut APD-142/W-1 bis W-5: Zeile `scrollanchor` in der Liste der AD-Beans (15), 15.4 ‚Technisch‘ und neuer Absatz
  ‚Lage der Liste‘, 13 – ‚Feste Elemente …‘ nennt die Bean, neuer Eintrag ‚Ein Drehen meldet mehrere `resize`‘.
- **Prüfungen:** APD-142/T-1 `tests/katalog.mjs` – `scrollanchorAusprobieren` (Gegenprobe von Hand: kaputtes `hold` bzw. `reset` → rot in allen 4 Ansichten); APD-142/T-9
  `tests/schnittstelle.mjs` – `scrollanchorNurBean` für App und Vorlage (Gegenprobe `schnittstelle:scrollanchor`); APD-142/T-10 `tests/pruefseite.mjs` Teil `werte` –
  `vorlageDrehen`, Vorlage drehen mit dem Modell `festNachResize` (Gegenprobe `werte:drehen`; gegen die alte Vorlage schon grün, weil sie beim Drehen am iPad nicht neu
  aufbaut); APD-142/T-11 `tests/schnittstelle.mjs` – `eineDrehErkennung` (Gegenprobe `schnittstelle:drehen`); die Gegenprobe `drehen:springt` (APD-154/T-11) ist aus dem
  Reiselogbuch nach `tests/hig.mjs` (`ROTATE_COUNTERCHECKS.springt`, Stelle in der Bean) umgezogen. Gegenproben von Hand für die Bean (Reiselogbuch
  `ablauf-seitenleiste-drehen`): `ResizeObserver` aus → 18 Fehler (RLB-129/T-2 bis T-5, T-7, RLB-128/T-4); Bedingung für das Merken entfernt → RLB-129/T-6 rot; Rollen beim
  Drehen mitgezählt → RLB-129/T-4 und T-5 rot. `tests/doku.mjs` – `checkKachel` prüft 0 Nr. 15 am neuen Wortlaut (APD-170).
- AD-Bean: `scrollanchor` (neu).

**APD-170 – Sitzungen und Token**

- **Zusammenarbeit allgemein 3.26.0** im freigegebenen Wortlaut (APD-170/J-2, J-3, J-5): 0 Nr. 13 ‚Übergabe nach dem Thema‘ (vorher ohne Rückfrage nur nach einer
  Zusammenfassung oder ab etwa 500.000 Token), 2.2 Grenze 500.000, 0 Nr. 15 – mit Auftrag und ohne offenen Usertest beginnt die Arbeit sofort, 0 Nr. 25 ‚Kleines Thema in einem
  Fenster‘, 2.5 – Nutzungsgrenze und Autocompact im Lagebild, neuer Absatz ‚Lagebild per Werkzeug‘.
- **`werkzeug/messung.mjs`:** `GRENZE = 500000`; `tests/messung.mjs` APD-20/H-2/K-3 mit 499.999 / 500.000 (Gegenprobe rot).
- **`werkzeug/lagebild.mjs` (neu):** `node werkzeug/lagebild.mjs <Chatnummer>` schreibt `arbeit/Lagebild <Chatnummer>.md` – Versionen, offene Usertests vollständig,
  Backlog-Spitze, `main` und Pages-Lauf (ohne Netz ‚⚠ Pages nicht lesbar‘), Modell, Aufwand und Rückfall aus der Sitzungsdatei, Autocompact aus der Umgebung, ‚⚠‘ vor jeder
  Auffälligkeit, Zeile ‚(aus get_session ergänzen)‘; nutzt `backlog.mjs` und `messung.mjs` mit; `--stdout` gibt nur aus. Prüfung `tests/lagebild.mjs` (APD-170/L-1 bis L-10,
  Gegenprobe: fehlender Usertest bzw. Rückfall bleibt rot). `werkzeug/veroeffentlichen.mjs`: `tests/lagebild.mjs` in `WERKZEUG_SELBSTTESTS` (läuft in `los`, wenn sich
  `lagebild.mjs`, `backlog.mjs` oder `messung.mjs` geändert haben).
- **`README.md`, `tests/README.md`:** Zeilen für `lagebild.mjs`; die Zeile `messung.mjs` nennt 500.000 statt 200.000.
- AD-Bean: keine, weil nur Zusammenarbeit, Werkzeuge und Prüfungen.

Usertest P-137 im Backlog des Reiselogbuchs (Reiselogbuch 3.67.0).

## 5.9.0 – 10.12.2026

AppDesign 5.9.0 · Designrichtlinie allgemein 5.9.0 · Zusammenarbeit allgemein 3.25.0 · Reiselogbuch 3.66.0 (Fassung 5.8.0)

Nebenversion nur für AppDesign: APD-147 B. Das Reiselogbuch bleibt auf 3.66.0 mit Fassung 5.8.0. Entscheidung (B Variante a, E zurückgestellt, kein Ausmustern)
10.12.2026, Sitzung AppDesign 0036, im Fenster – `arbeit/APD-147 0036 Entscheidung B E Ausmustern.md`; Wortlaut APD-147/W-6 und W-7 freigegeben – `arbeit/APD-147 0036 B Wortlaut.md`;
Möglichkeit 1 ‚Lesespur‘ mit Testfall-Liste APD-147/T-13 bis T-28 gewählt – `arbeit/APD-147 0036 B Möglichkeiten und Testfall-Liste.md`; Bau-Frage mit Ja beantwortet
(‚nur AppDesign, Prüflauf voll, Probe-Prüflauf‘); gebaut in Sitzung AppDesign 0036 mit einem Hilfsagenten – `arbeit/APD-147 0036 Stand Hilfsagenten.md`.

**APD-147 B – grüne Ergebnisse innerhalb einer Version wiederverwenden**

- **`tests/read-trace.mjs` (neu):** Vorlademodul, das `lauf.mjs` jedem Prüfprozess über `NODE_OPTIONS=--import` mitgibt (gilt auch für Node-Kindprozesse). Es zeichnet jede
  gelesene Datei auf: Modul-Importe (`module.registerHooks`: import, import(), require, auch über createRequire), `readFileSync`, `readFile`, `promises.readFile`,
  `createReadStream`, `openSync`/`promises.open` zum Lesen, gelistete Ordner (Namensliste); selbst geschriebene Dateien und `tests/out/` bleiben aus der Prüfsumme.
- **`tests/lauf.mjs`:** je Lauf eine Prüfsumme über die Lesespur, die Prüfdatei, die ausgelieferten Dateien der App (Hauptordner ohne `*.md`, `.*`, `_*`, Unterordner ohne
  `tests/`), die ganze Fassung aus `AD_NEEDED`, `katalog/` und den Arbeitsstand `v5/` (lädt `katalog/index.html` im Browser), Playwright- und playwright-core-Version,
  Browser-Revision, Schlüssel und Umgebung des Teils; Version = `APP_VERSION`, `AD_NEEDED`, `AD_VERSION`. Ablage `tests/out/gruen.json`, sofort nach jedem grünen Lauf (ein
  Abbruch verliert nichts); nur beim ersten Versuch grüne Läufe, Wackler und rote fliegen heraus, Einträge einer anderen Version beim Start. Mit `--gruen-uebernehmen` startet ein
  Lauf mit gleicher Prüfsumme nicht neu: ‚= übernommen: … (grün am …)‘, Schlusszeile ‚davon N übernommen‘, Liste in `tests/out/uebernommen.json`. Nie übernommen: Vorlauf,
  Gegenproben, Wackler, rote, andere Version. Nicht in der Lesespur: Dateien, die der Browser selbst lädt (dafür App, Fassung, `katalog/`, `v5/` immer in der Summe),
  `node_modules` (dafür die Versionen), Programme außer Node (betrifft nur `doku-regeln` im Vorlauf, der immer läuft).
- **`werkzeug/veroeffentlichen.mjs`:** `los` gibt `--gruen-uebernehmen` an `tests/alle.mjs` – im App-Repo, im Probe-Prüflauf und mit Stufe Text – und nennt ‚Grüne Ergebnisse
  übernommen (…): <App>: N übernommen‘. Die Kopie des Probe-Prüflaufs wird gelöscht; ihre `gruen.json` liegt danach als `tests/out/gruen-probe.json` im App-Repo (von Git
  ignoriert) und kommt mit der nächsten Kopie zurück (sonst könnte der Probe-Prüflauf nie etwas übernehmen – über die Testfall-Liste hinaus, vom Hilfsagenten ergänzt). Bleibt eine Kopie nach einem Abbruch liegen (z. B. Neustart des Containers), sichert `los` ihre `gruen.json` vor dem Löschen – Lücke beim ersten `los` von 5.9.0 gefunden (Container-Neustart nach 89 grünen Läufen des Probe-Prüflaufs), behoben mit Gegenprobe (APD-147/T-28 ‚nach Abbruch‘ ohne Korrektur rot).
- **Prüfungen:** `tests/lauf-selbsttest.mjs` – APD-147/T-13 bis T-27 mit Schein-Tests, Gegenprobe `PRUEF_LESESPUR_AUS=1` (APD-147/T-15 und T-16 werden dann fälschlich
  übernommen → rot), vom Selbsttest selbst ausgeführt; `werkzeug/veroeffentlichen-selbsttest.mjs` – APD-147/T-28 (los, Stufe Text, Probe-Prüflauf mit `gruen-probe.json`, liegengebliebene Kopie nach Abbruch),
  APD-128/M-16 auf den neuen Schalter angepasst.
- **Zusammenarbeit allgemein 3.25.0:** 0 Nr. 2 ‚Grüne Ergebnisse gelten weiter‘ (APD-147/W-6), Prüfung `lauf.mjs` mit Gegenprobe (APD-147/W-7).
- AD-Bean: keine, weil nur Werkzeuge, Prüfungen und die Zusammenarbeit geändert werden (`ui.js` und `design.css` nur mit den Versionsstellen).

Kein Usertest: keine neue App-Version.

## 5.8.0 – 10.12.2026

AppDesign 5.8.0 · Designrichtlinie allgemein 5.8.0 · Zusammenarbeit allgemein 3.24.0 · Reiselogbuch 3.66.0 (Fassung 5.8.0)

Nebenversion: APD-147 A. Möglichkeiten und Testfall-Liste APD-147/T-1 bis T-12, Entscheidung (Möglichkeit a, Meldepflicht APD-147/M-1 und M-2) 10.12.2026, Sitzung AppDesign 0033,
im Fenster – `arbeit/APD-147 0033 A Möglichkeiten und Testfall-Liste.md`; Wortlaut APD-147/W-1 und W-2 freigegeben und Bau-Frage mit Ja beantwortet 10.12.2026, Sitzung
AppDesign 0034, im Fenster – `arbeit/APD-147 0034 A Wortlaut.md`; gebaut in Sitzung AppDesign 0034 mit einem Hilfsagenten – `arbeit/APD-147 0034 Stand Hilfsagenten.md`.

**APD-147 A – rote Läufe sofort allein, Meldepflicht für Wackler**

- **`tests/lauf.mjs`:** Wird ein Lauf unter Last rot (auch an der Zeitgrenze), startet kein neuer Lauf; die laufenden laufen zu Ende, dann läuft der rote allein (ohne Last),
  dann geht es weiter. Allein grün → ‚⚠ wackelt‘ (gilt als grün, Ausgabe in `tests/out/wackelt-<Name>-<Browser>.txt`), allein wieder rot → bestätigt rot. Abbruch erst ab dem
  dritten bestätigt roten Lauf; die Wiederholung am Ende entfällt. Mehrere gleichzeitig rote laufen nacheinander allein; die Wiederholung eines Chromium-Laufs ist fertig,
  bevor WebKit beginnt; Gegenprobe ohne Wiederholung, Vorlauf und `dauer.json` wie bisher. Neue Meldungen: ‚– rot unter Last: keine neuen Läufe, dann allein wiederholen‘,
  ‚↻ … – allein wiederholen (ohne Last)‘, ‚allein wieder rot (bestätigt, Rückgabewert N)‘, Schluss ‚Abbruch ab dem 3. bestätigt roten Lauf‘.
- **`tests/lauf-selbsttest.mjs`:** APD-147/T-1 bis T-9 mit Schein-Tests (Start/Ende-Protokoll), ersetzt APD-85/W-3, W-4, W-5, W-8, W-9; Gegenproben T-3 (alte Grenze → rot) und T-5
  (Wiederholung neben laufenden Läufen bzw. erst am Ende → rot).
- **`werkzeug/veroeffentlichen.mjs` (APD-147/M-2):** `los` schreibt die Wackler nach `werkzeug/out/wackler.json` (von Git ignoriert, ohne Wackler leer) und nennt am Schluss
  ‚Meldepflicht: Bericht und Backlog (0 Nr. 2)‘; `vorbereiten` bricht ab und ändert nichts, solange ein Wackler in keinem offenen Punkt der `BACKLOG.md` von AppDesign oder der
  App steht (Name der Prüfung mit Teil und Browser in derselben Zeile). Selbsttest APD-147/T-10 bis T-12, Gegenprobe T-11 (nur unter ‚Erledigt‘ → Abbruch).
- **`tests/doku.mjs` – Korrektur `checkBacklogHeads` (APD-158/T-1):** Liegt ReiseLogBuch-Import ohne `BACKLOG.md` daneben, ist sein Block der letzte der Ausgabe und endet mit einem
  Zeilenumbruch – der Vergleich meldete fälschlich ‚statt … steht …‘ mit gleichem Text. Jetzt ohne Zeilenumbruch am Ende verglichen. Übersehen, weil ReiseLogBuch-Import seit
  der Prüfung nicht mehr neben den Repos lag.
- **Zusammenarbeit allgemein 3.24.0:** 0 Nr. 2 – ein roter Lauf läuft sofort allein, bestätigt rot, Abbruch ab dem dritten bestätigt roten, jeder Wackler in Bericht und Backlog,
  Prüfung `veroeffentlichen.mjs`. **AppDesign-`CLAUDE.md` 2.18.0:** voller Lauf rund 130 min mit `--jobs` = Kerne − 1, höchstens Kerne − 1 Browser gleichzeitig. `tests/README.md`.
- AD-Bean: keine, weil nur Prüfungen, Werkzeuge und die Zusammenarbeit geändert werden (`ui.js` und `design.css` nur mit den Versionsstellen).

Usertest P-136 im Backlog des Reiselogbuchs (Reiselogbuch 3.66.0).

## 5.7.0 – 10.12.2026

AppDesign 5.7.0 · Designrichtlinie allgemein 5.7.0 · Zusammenarbeit allgemein 3.23.0 · Reiselogbuch 3.65.0 (Fassung 5.7.0)

Nebenversion: APD-157 (F aus APD-147) und APD-147/W-1 bis W-5. Möglichkeiten und Testfall-Liste APD-157/T-1 bis T-12 – `arbeit/APD-157 0032 Möglichkeiten und Testfall-Liste.md`;
Möglichkeit a und Bau-Frage mit Ja beantwortet 10.12.2026, Sitzung AppDesign 0032, im Fenster – `arbeit/APD-157 0032 Bau-Frage.md`; Wortlaut APD-147/W-1 bis W-5 genehmigt 10.12.2026,
Sitzung AppDesign 0031 – `arbeit/APD-147 0031 Wortlaut Regeln.md`; gebaut in Sitzung AppDesign 0032 mit einem Hilfsagenten – `arbeit/APD-157 0032 Stand Hilfsagenten.md`,
Nachstellen `arbeit/APD-157 0032 Nachstellen.txt`.

**APD-157 – Warten auf den Zustand statt fester Zeit (APD-147/W-3)**

- **Ursache belegt** (Nachstellen in WebKit, 4 gleichzeitig, `ablauf-markierung-menues` 3 von 5 rot): WebKit führt die Wachsen-Animation des Menüs unter Volllast in
  `getAnimations()` schon als `finished`, Maße und `transform` stehen aber noch auf dem letzten gezeichneten Bild (Menü 79 bis 328 px, scale 0,23 bis 0,96); `ruhe()` fragte nur
  nach `running`, und `measure()` maß in getrennten Aufrufen. `hig (Text 23)` (0 von 6), `ablauf-blatt (iPhone)` (0 von 4) und `ablauf-drehen-iphone` (0 von 6) ließen sich
  nicht nachstellen.
- **`tests/pruefe.mjs`:** `ANIMATION_ACTIVE` – als laufend gilt auch eine wartende und eine beendete Animation ohne fill, die noch gelistet ist; verwendet in `ruhe()`. Neu
  `rotateTo` – dreht, wartet auf `resize` mit der neuen Größe und auf gleiche Lage über zwei Bilder. Gegenproben `menue300` (APD-157/T-2) und `drehsprung` (APD-157/T-8) in
  `GEGENPROBEN_MASSE`.
- **`tests/hig.mjs`:** Seitenfunktion `measurePage` – prüft im selben Aufruf (Bild), dass keine Animation läuft und kein `.zu-geist` da ist, und misst alle Grundregeln in
  diesem Aufruf; `measure()` höchstens 3 Versuche, danach ‚Seite nicht zur Ruhe gekommen …‘; `createCheck({ frameCheck })`, `measure(…, { beforeMeasure })`.
- **`tests/pruefseite.mjs`:** Teil ‚menue‘ `checkMeasureAfterSettle` (APD-157/T-3: das Menü öffnet genau zwischen `ruhe()` und dem Messen, ohne Last), Gegenprobe
  `noFrameCheck` (APD-157/T-4: ohne die Prüfung im selben Bild ‚R-4.9 Menü 68 px breit statt 340‘).
- **Nachweis APD-157/T-9:** WebKit, 4 gleichzeitig, je 5 Runden – `ablauf-markierung-menues` 0 von 5 rot (vorher 7 von 8), `hig (Text 23)` 0, `ablauf-drehen-iphone` 0,
  `ablauf-blatt (iPhone)` 1 von 5 (APD-151/M-9 Sprung je Bild nach dem Schließen der Tastatur, Ursache nicht belegt); allein in Chromium und WebKit alle grün. Dauer der
  geänderten Prüfungen praktisch unverändert.

**APD-147 – Gleichzeitigkeit und kein blinder Neustart (APD-147/W-2, W-4)**

- **`tests/lauf.mjs`:** `--jobs` Standard höchstens Kerne − 1 (mindestens 1), Selbsttest `tests/lauf-selbsttest.mjs` (APD-157/T-10).
- **`werkzeug/veroeffentlichen.mjs`:** `los` merkt sich rote Prüfläufe je Version (`werkzeug/out/rote-prueflaeufe.json`, von Git ignoriert); nach zwei roten bricht ein weiterer
  Start vor dem Prüflauf ab, solange keine eingecheckte `arbeit/* Ursache Prüflauf.md` die Version nennt. Selbsttest `werkzeug/veroeffentlichen-selbsttest.mjs`
  (APD-157/T-11, T-12).
- **Zusammenarbeit allgemein 3.23.0:** 0 Nr. 31 ‚Prioritäten‘ (neu, mit Kasten ‚Immer‘), 0 Nr. 2 höchstens Kerne − 1 gleichzeitig und ‚Kein blinder Neustart‘, 0 Nr. 1 ‚Messen
  nach einer Bewegung‘ und ‚Fehlverhalten der Prüfungen‘.
- AD-Bean: keine, weil nur Prüfungen, Werkzeuge und die Zusammenarbeit geändert werden (`ui.js` und `design.css` nur mit den Versionsstellen).

Usertest P-135 im Backlog des Reiselogbuchs (Reiselogbuch 3.65.0).

## 5.6.0 – 05.12.2026

AppDesign 5.6.0 · Designrichtlinie allgemein 5.6.0 · Zusammenarbeit allgemein 3.22.0 · Reiselogbuch 3.64.0 (Fassung 5.6.0)

Nebenversion: APD-142 Schritt 2 (APD-142/J-7). Muster mit Testfall-Liste aus Sitzung AppDesign 0029 – `arbeit/APD-142 0029 Muster searchfield.md`; APD-142/F-1 a, F-2 a, Muster und
Testfall-Liste ok, Wortlaut APD-142/W-1 bis W-5 und Bau-Frage mit Ja beantwortet 05.12.2026, Sitzung AppDesign 0030, im Fenster – `arbeit/APD-142 0030 Wortlaut searchfield.md`; gebaut
in Sitzung AppDesign 0030 mit einem Hilfsagenten – `arbeit/APD-142 0030 Stand Hilfsagenten.md`, `arbeit/APD-142 0030 Bericht Hilfsagent.md`. Während des Baus entschieden
(Nutzer 05.12.2026, im Fenster): `small mark` übernehmen, die Vorlage um ‚N Treffer‘ je Kachel und ‚beide Suchfelder offen = 1:1‘ ergänzen, ‚0 Treffer‘-Kacheln der Vorlage
ins Backlog (APD-166).

**APD-142 Schritt 2 – AD-Bean `searchfield`: Suchzeile und Trefferführung aus App und Vorlage**

- **`v5/ui.js`:** neu `AD.createSearchfield(root, { placeholder, navigator, hits, row, offset, prefix, sourceItem, scrollView, announcement, text, active })` (Bereich
  ‚Navigation und Suche‘), nur lesen `resultCount`, `highlightedResultIndex`, `words`, Methoden `html()`, `refresh()`, `present()`, `dismiss()`, `findNext()`,
  `findPrevious()`, `scrollToResult({ pause })`, Ereignisse `input`, `present`, `dismiss`. Die Bean rollt beim Öffnen, bei ⓧ und beim Beenden ganz nach oben (`scrollView`,
  `null` = die App rollt selbst) und gibt nach x ‚Suche beenden‘ den Fokus an `sourceItem` (APD-142/F-1 a). Tipp-Pause `SEARCHFIELD_PAUSE` (500 ms). Name in
  `v5/schnittstelle.json`, Katalogdatei `katalog/searchfield.js`.
- **`v5/design.css`:** CSS der Bean nur unter `.ad-searchfield…` (APD-142/F-2 a): `.nb2`/`.side-search` → `.ad-searchfield`, `.searchbox` → `-box` (dazu `-icon`, `-input`),
  `.smeta`/`.scount`/`.sclear` → `-status`/`-count`/`-clear` (`-clear-icon`), `.navgrp` → `-navigator` (`-step`), `.sclose` → `-cancel`, `mark.cur` →
  `mark.ad-searchfield-current`; Werte gleich. `mark` (gelb) kommt aus App und Vorlage nach `design.css`; neu `small mark` in Textfarbe (Kontrast R-10.2 in der Vorlage).
  Die ids bleiben (`#search`, `#lsearch` …). Aussehen der App unverändert: APD-142/Q-12, vier Bilder hell und dunkel in Chromium und WebKit, 16 von 16 Paaren ohne
  abweichendes Pixel.
- **`vorlage/index.html`:** zwei Exemplare (`itemSearch`, `listSearch`), 527 → 453 Zeilen; neu nach 15.4 ‚N Treffer‘ je Kachel und ‚beide Suchfelder offen = 1:1‘.
- **Designrichtlinie allgemein 5.6.0** (Wortlaut freigegeben, APD-142/W-1 bis W-5): neue Zeile `searchfield` in der Liste der AD-Beans (15); 15.2 ‚Technisch‘; 15.4 ‚Suche in der
  Liste‘; 15.5 Kapsel; R-2.3 Spalte ‚Prüfung‘ mit `pruefseite.mjs`.
- **Prüfungen:** Selektoren auf die neuen Klassen in `tests/ablauf.mjs`, `hig.mjs`, `safari.mjs`, `abspielen.mjs`, `tests/README.md`; `tests/pruefseite.mjs` – Teil
  `suche` (APD-142/Q-9: `checkSearch`, `checkListSearch`, `checkSucheBeenden`, `checkCmdF` in der Vorlage, iPad quer und iPhone quer, Gegenprobe `pruefseite:umlauf`);
  `tests/katalog.mjs` – `searchfieldAusprobieren` (APD-142/Q-10); `tests/schnittstelle.mjs` – `sucheNurBean` (APD-142/Q-11, Gegenprobe `schnittstelle:markCss`);
  `tests/ablauf.mjs` – `SUCHE_GEGENPROBEN`, `searchfieldGegenprobe` (APD-142/Q-13, Gegenprobe `suche:sprung`: ohne Pause wird `ablauf-suche-tabelle` rot);
  `tests/doku.mjs` – `ohneKlammern` (geschachtelte Klammern in der Liste der AD-Beans) und `checkGegenproben` mit `SUCHE_GEGENPROBEN`.
- AD-Bean: `searchfield` (neu).

Usertest P-134 im Backlog des Reiselogbuchs (Reiselogbuch 3.64.0).

## 5.5.0 – 05.12.2026

AppDesign 5.5.0 · Designrichtlinie allgemein 5.5.0 · Zusammenarbeit allgemein 3.22.0 · Reiselogbuch 3.63.0 (Fassung 5.5.0)

Nebenversion: APD-142, `sw.js`-Basis. Versuch in Safari (V/1–V/5) am iPhone alles ok, Muster, Schnittstelle, Behebung des alten Speichers und Wortlaut freigegeben
05.12.2026 (APD-142/J-6), Bau-Frage mit Ja beantwortet 05.12.2026, Sitzung AppDesign 0025, im Fenster – `arbeit/APD-142 0025 Muster serviceworker.md`; gebaut in Sitzung
AppDesign 0026 mit einem Hilfsagenten – `arbeit/APD-142 0026 Stand Hilfsagenten.md`. Name `createServiceWorker` und Wortlaut `README.md` bzw. Reiselogbuch-`CLAUDE.md`
bestätigt 05.12.2026, Sitzung AppDesign 0026, im Fenster – `arbeit/APD-142 0026 Zwischenbericht.md`.

**APD-142 – AD-Bean `serviceworker`: der gemeinsame Teil des Service Workers aus der festen Fassung**

- **`v5/serviceworker.js` (neu, eigene Datei der Fassung – im Service Worker gibt es kein DOM):** `AD.createServiceWorker({ cache, fassung, files })` (Bereich ‚Dienste‘),
  nur lesen `timeout` (3000 ms) und `stored` (`files` + `ui.js` + `design.css` der eigenen Fassung). Verhalten wie bisher die `sw.js` des Reiselogbuchs: Frist 3 s,
  `install` holt alle Dateien frisch, `activate` löscht fremde Speicher und übernimmt die Seite, ‚network first‘, ohne Netz unter anderer Adresse die gespeicherte App,
  die feste Fassung zuerst aus dem Speicher; die Nachrichten `{ netz: '?' | 'pruefe' }` → `{ netz: 'an' | 'aus', id }` bleiben wörtlich gleich. **Neu:** eine Antwort
  kommt nur in einen Speicher, den es noch gibt (`caches.has`) – nach einem Update bleibt kein alter Speicher stehen. `AD_VERSION` setzt das Skript.
- **`katalog/serviceworker.js`** (neu) und `katalog/index.html`: eine Bean ohne ‚Ausprobieren‘ zeigt den Abschnitt ‚Einbinden‘ mit dem Code der `sw.js`.
- **`vorlage/index.html`:** der Kommentar ‚sw.js ergänzen‘ zeigt die 5 Zeilen der `sw.js`.
- **`werkzeug/veroeffentlichen.mjs`:** `vorbereiten` setzt in `sw.js` der App `AD_FASSUNG` (alter Aufbau ohne `AD_FASSUNG`: wie bisher die Dateiliste) und `AD_VERSION` in
  `v5/serviceworker.js`; die Stufe erkennt `CACHE` weiter (nur `CACHE` geändert → Text, `AD_FASSUNG` geändert → voll).
- **Designrichtlinie allgemein 5.5.0** (Wortlaut freigegeben, APD-142/J-6): Abschnitt 11 (Service Worker, Versionskopplung), 14 (Einbindung, Dateien der festen
  Fassung), 15.20 (die Bean beantwortet die Nachrichten), neue Zeile `serviceworker` in der Liste der AD-Beans (15), R-1.13 und R-10.3 im Katalog.
- **`README.md`** (Wortlaut bestätigt): der Service Worker der App bindet `serviceworker.js` ihrer Fassung ein.
- **Prüfungen:** `tests/version.mjs` – APD-142/S-1 (`AD_FASSUNG` genau einmal = Fassung der App, `importScripts`, keine `ui.js`/`design.css` in `sw.js`; `AD_VERSION` von
  `serviceworker.js` = `AD_NEEDED`, auch in `checkFassungen`), Gegenprobe APD-142/S-2 (Fall `fassung` in `--gegenprobe version`); `tests/offline.mjs` – APD-142/S-3 (APD-6/F-1
  bis APD-6/F-17 unverändert), APD-142/S-4 (genau `stored` in genau einem Speicher je Ansicht), APD-142/S-5 (Update auf eine neue Fassung im Browser; der späte Abruf über den alten Service
  Worker zusätzlich mit der echten Bean in Node, rot ohne `caches.has`), Gegenprobe APD-142/S-6 (`--gegenprobe offline`, neu in `tests/lauf.mjs`, fehlende
  `serviceworker.js` → kein Service Worker); `tests/doku.mjs` – `checkBeans` liest auch `serviceworker.js`, der Name zum Anlegen gilt ohne Rücksicht auf Groß- und
  Kleinschreibung (`createServiceWorker` zur Kennung `serviceworker`), APD-30/W-73 prüft für sie die `sw.js` der App; `checkKatalog` entfernt Klammern auch in ‚Nur lesen‘ (APD-142/S-7);
  `tests/schnittstelle.mjs` – `sw.js` nutzt nur `AD.createServiceWorker` (APD-142/S-7); `werkzeug/veroeffentlichen-selbsttest.mjs` – APD-164/V-1 und APD-162/F-1 mit `AD_FASSUNG`
  (APD-142/S-8); `tests/katalog.mjs` – eine Bean ohne ‚Ausprobieren‘ zeigt ‚Einbinden‘ (APD-142/S-9); `tests/README.md` nennt die neuen Fälle.
- **Nebenbei:** Nummern ohne Elternnummer in `UEBERGABE.md` und `arbeit/APD-142 0023 Bericht 5.4.0.md` ergänzt (`doku-regeln`, `checkSchema`).
- AD-Bean: `serviceworker` (neu).

Usertest P-133 im Backlog des Reiselogbuchs (Reiselogbuch 3.63.0).

## 5.4.0 – 05.12.2026

AppDesign 5.4.0 · Designrichtlinie allgemein 5.4.0 · Zusammenarbeit allgemein 3.22.0 · Reiselogbuch 3.62.0 (Fassung 5.4.0)

Nebenversion: APD-142 Schritt 1 (APD-142/J-2). Möglichkeit a, Schnittstelle, ein Text zum Schließen und Namen entschieden 05.12.2026 (APD-142/J-3), Wortlaut
Designrichtlinie 11 und 15 sowie Bau-Frage mit Ja beantwortet 05.12.2026 (APD-142/J-4), Sitzung AppDesign 0023, im Fenster – `arbeit/APD-142 0023 Klärung application.md`;
gebaut in Sitzung AppDesign 0023 mit einem Hilfsagenten – `arbeit/APD-142 0023 Stand Hilfsagenten.md`.

**APD-142 Schritt 1 – AD-Bean `application`: Versionsprüfung, Versionszeile, Start** (Blöcke APD-142/B-13, B-86 teils, B-90 und die Versionszeile aus B-64 der
Bestandsaufnahme `arbeit/APD-142 0022 Bestandsaufnahme.md`).

- **`v5/ui.js`:** neu `AD.createApplication({ name, version, built, requires, serviceWorker })` (Bereich ‚Dienste‘). Beim Anlegen prüft die Bean per `setTimeout`, ob
  `ui.js` und `design.css` die Fassung `requires` haben; sonst das Fenster ‚Neue Version wird geladen‘ (⚠️ benötigt/geladen, ‚Bitte die App ganz schließen (vom unteren
  Rand nach oben wischen und wegschieben) und nach ein paar Minuten neu öffnen.‘ – derselbe Text in jeder App), auch wenn danach im Skript ein Fehler auftritt.
  Nur lesen `loaded` (`{ script, style }`) und `outdated`, Ereignis `mismatch`. `versionItem()` gibt die Versionszeile des Mehr-Menüs (langes Drücken: Messmodus),
  `launch()` wendet die Darstellung an, setzt `history.scrollRestoration = 'manual'` und meldet den Service Worker an (nur unter https, `updateViaCache: 'none'`).
  `navigator.storage.persist` bleibt bis zur Bean `storage` in der App. Name in `v5/schnittstelle.json`, Katalogdatei `katalog/application.js`.
- **`vorlage/index.html`:** nutzt die Bean (`serviceWorker: ''`, die Vorlage hat kein `sw.js`), kein eigenes `adLoaded` mehr.
- **Designrichtlinie allgemein 5.4.0** (Wortlaut freigegeben, APD-142/J-4): Abschnitt 11, Absätze ‚Service Worker‘ und ‚Versionskopplung‘; neue Zeile `application`
  in der Liste der AD-Beans (15). Der Regelkatalog bleibt unverändert.
- **Prüfungen:** `tests/version.mjs` – APD-142/A-1 bis APD-142/A-4 (passende Fassung ohne Hinweis; ältere `ui.js` mit wörtlichem Text auf iPad quer und iPhone hoch; nur
  `design.css` anders; Fehler später im Skript – Hinweis trotzdem); `tests/start.mjs` und `tests/offline.mjs` – APD-142/A-5 (Darstellung, `scrollRestoration`, Anmeldung des
  Service Workers nur unter https); `tests/pruefseite.mjs` – APD-142/A-8 (Vorlage); APD-142/A-6 (Versionszeile) und APD-142/A-7 (Liste, Katalog, Schnittstelle) in den vorhandenen Prüfungen.
  Gegenprobe APD-142/G-1 `--gegenprobe version` (`tests/lauf.mjs`, Stelle in `checkGegenproben`) → APD-142/A-2 rot.
- AD-Bean: `application` (neu).

Usertest P-132 im Backlog des Reiselogbuchs (Reiselogbuch 3.62.0).

## 5.3.0 – 05.12.2026

AppDesign 5.3.0 · Designrichtlinie allgemein 5.3.0 · Zusammenarbeit allgemein 3.22.0 · Reiselogbuch 3.61.0 (Fassung 5.2.0)

Nebenversion nur für AppDesign: zwei Punkte im Veröffentlichungs-Skript (APD-164, APD-163). Das Reiselogbuch bleibt auf 3.61.0 mit Fassung 5.2.0. Bau-Frage mit Ja
beantwortet 04.12.2026, Sitzung AppDesign 0021 (‚Prüflauf voll, Probe-Prüflauf‘); gebaut in Sitzung AppDesign 0021 mit einem Hilfsagenten –
`arbeit/APD-164 0021 Stand Hilfsagenten.md`.

**APD-164 – `vorbereiten` hebt eine App auf eine schon veröffentlichte Fassung** (Lücke aus Reiselogbuch 3.61.0; Möglichkeit a, Testfall-Liste APD-164/V-1 bis V-6
und Wortlaut `CLAUDE.md` freigegeben 04.12.2026, Sitzung AppDesign 0020, im Fenster – `arbeit/APD-164 APD-163 0020 Klärung.md`).

- **`werkzeug/veroeffentlichen.mjs`:** `vorbereiten --app name=X.Y.Z --fassung A.B.C` (ohne `--ad`) setzt die Fassung der App auf A.B.C:
  `F = X || --fassung || bisherige Fassung`. Abbruch, ohne etwas zu ändern: `--ad` und `--fassung` zusammen, A.B.C keine Version, `fassung/A.B.C/` nicht auf
  `origin/main`, A.B.C nicht neuer als die bisherige Fassung der App. AppDesign bleibt dabei unverändert. Der Hinweis in `aeltereFassungen` nennt beide Wege
  (`--fassung <neueste>` bzw. zusammen mit `--ad`). Kopf und Aufrufzeile des Skripts nennen `--fassung`.
- **Prüfungen:** `werkzeug/veroeffentlichen-selbsttest.mjs` – APD-164/V-1 (Pfade in `index.html`, `sw.js`, `tests/`, `AD_NEEDED`, README, `PROMPT.md`, eigene
  Designrichtlinie, BACKLOG-Kopf, AppDesign unverändert), APD-164/V-2 (nicht auf `origin/main`), V-3 (gleich alt und älter), V-4 (mit `--ad`), V-5 (Hinweis, am vorhandenen
  Lauf APD-5/D-4); Gegenprobe APD-164/V-6 `VEROEFF_GEGENPROBE=fassung` → V-1 rot.
- **AppDesign-`CLAUDE.md` 2.17.0** (Wortlaut freigegeben): Punkt ‚Veröffentlichen‘ – `--app reiselogbuch=X.Y.Z --fassung A.B.C`.
- AD-Bean: keine, weil nur das Werkzeug.

**APD-163 – Wackler-Ausgaben des Probe-Prüflaufs retten** (Auffällig aus `arbeit/APD-162 0017 Bericht 5.2.0.md`; Möglichkeit a und Testfall-Liste APD-163/W-1 bis W-4
freigegeben 04.12.2026, Sitzung AppDesign 0020, im Fenster – `arbeit/APD-164 APD-163 0020 Klärung.md`).

- **`werkzeug/veroeffentlichen.mjs`:** neue Funktion `keepWobblyOutput` – vor `removeProbe` kommen die `tests/out/wackelt-*.txt` der Kopie ins App-Repo nach
  `tests/out/` (von Git ignoriert), auch bei rotem Probe-Prüflauf. Die Zusammenfassung (grün) bzw. die Abbruchmeldung (rot) nennt die Dateien. APD-162/F-3 gilt weiter.
- **Prüfungen:** `werkzeug/veroeffentlichen-selbsttest.mjs` – APD-163/W-1 (grün mit Wackler, am vorhandenen Lauf APD-162/F-1), W-2 (rot mit Wackler-Datei, neuer Lauf),
  APD-163/W-3 (ohne Wackler, am vorhandenen Lauf APD-162/F-2); Gegenprobe W-4 `VEROEFF_GEGENPROBE=wackler` → W-1 rot.
- AD-Bean: keine, weil nur das Werkzeug.

Selbsttest grün: 78 Fälle in 207 s (vorher 68 Fälle in 217 s).

Usertest: keiner, weil sich keine App ändert – das Reiselogbuch bleibt auf 3.61.0 mit Fassung 5.2.0 und zeigt weiter AppDesign 5.2.0.

## 5.2.0 – 04.12.2026

AppDesign 5.2.0 · Designrichtlinie allgemein 5.2.0 · Zusammenarbeit allgemein 3.22.0 · Reiselogbuch 3.60.0 (Fassung 5.0.0)

Nebenversion nur für AppDesign: Probe-Prüflauf ohne vorbereitete App (APD-162). Das Reiselogbuch bleibt auf 3.60.0 mit Fassung 5.0.0. Gebaut in Sitzung
AppDesign 0017 mit einem Hilfsagenten – `arbeit/APD-162 0017 Stand Hilfsagenten.md`.

**APD-162 – `los` ohne App prüft** (Fund beim Bau 5.1.0; Möglichkeit a entschieden 04.12.2026, Sitzung AppDesign 0016 – `arbeit/APD-162 0016 Möglichkeiten.md`;
Testfall-Liste APD-162/F-1 bis APD-162/F-4 und Wortlaut `CLAUDE.md` freigegeben, Ergänzungen beim Einbau und Handbefehl `probe` bestätigt 04.12.2026, Sitzung AppDesign 0017,
im Fenster – `arbeit/APD-162 Testfall-Liste.md`; Bau-Frage mit Ja beantwortet 04.12.2026, Sitzung AppDesign 0017).

- **`werkzeug/veroeffentlichen.mjs`:** Ist keine App vorbereitet (und nicht `--nur-app`), legt `los` je App aus `werkzeug/apps.json`, die neben AppDesign liegt,
  eine Kopie `.probe-<name>/` neben AppDesign an (Arbeitsstand ohne `.git`, `tests/node_modules` als Verweis, eine alte Kopie wird vorher gelöscht). In der Kopie
  wird `fassung/<alt>/` durch `fassung/X/` ersetzt (`index.html`, `sw.js`, `tests/`), `AD_NEEDED` auf X gesetzt, dazu die Versionsstellen der Doku wie bei `vorbereiten`
  (README R-10.4, `PROMPT.md`, eigene Designrichtlinie, im CHANGELOG der Block /0 der neuesten Version) und ein leeres `git init` (sonst wäre `doku-regeln` allein
  wegen der Kopie rot). Dort läuft `node tests/alle.mjs` voll mit derselben Wackler-Regel; rot → ‚Probe-Prüflauf … rot – nichts veröffentlicht‘. Die Kopie wird
  danach immer gelöscht, das App-Repo bleibt unverändert. Die Zusammenfassung nennt ‚Probe-Prüflauf <App> mit Fassung X: grün (App bleibt auf <alt>)‘.
  Neuer Handbefehl `probe [--app name] [--loeschen]`: legt nur die Kopie an bzw. löscht sie.
- **Prüfungen:** `werkzeug/veroeffentlichen-selbsttest.mjs` – neu APD-162/F-1 (Lauf in der Kopie ohne `--nur`, nur `fassung/X/`, `AD_NEEDED` X), APD-162/F-2 (Probe rot →
  nichts veröffentlicht), APD-162/F-3 (Kopie weg, App-Repo unverändert, nach Grün und nach Rot); APD-162/F-4 (mit vorbereiteter App keine Probe) erweitert den grünen Lauf.
  Gegenprobe: ohne Ersetzen wird nur APD-162/F-1 rot. Selbsttest grün, 68 Fälle.
- **AppDesign-`CLAUDE.md` 2.16.0** (Wortlaut freigegeben): Punkt ‚Veröffentlichen‘ – Probe-Prüflauf ohne vorbereitete App.
- **Tokenvergleich** der Sitzungen 0011 bis 0016 (Ergebnis-Meldungen, Listenpreis): `arbeit/APD-162 0017 Tokenvergleich.md`.
- AD-Bean: keine, weil nur ein Werkzeug geändert wird.

Usertest: keiner, weil sich keine App ändert – das Reiselogbuch bleibt auf 3.60.0 mit Fassung 5.0.0 und zeigt weiter AppDesign 5.0.0.

## 5.1.0 – 04.12.2026

AppDesign 5.1.0 · Designrichtlinie allgemein 5.1.0 · Zusammenarbeit allgemein 3.22.0 · Reiselogbuch 3.60.0 (Fassung 5.0.0)

Nebenversion nur für AppDesign: zwei Sparvorschläge (APD-149/V-1, V-2). Das Reiselogbuch bleibt auf 3.60.0 mit Fassung 5.0.0. Bau-Frage mit Ja beantwortet 04.12.2026,
Sitzung AppDesign 0014 (‚Prüflauf Stufe voll, in 0015‘); gebaut in Sitzung AppDesign 0015 mit einem Hilfsagenten – `arbeit/APD-158 0015 Stand Hilfsagenten.md`.

**APD-158 – Backlog-Köpfe mit `werkzeug/backlog.mjs`** (Sparvorschlag APD-149/V-1, Nutzer 03.12.2026, Sitzung AppDesign 0011; Möglichkeit a, Muster, Testfall-Liste
APD-158/T-1 bis T-5 und Wortlaut freigegeben 04.12.2026, Sitzung AppDesign 0014 – `arbeit/APD-158 0014 Klärung.md`).

- **`werkzeug/backlog.mjs` (neu):** gibt je vorhandenem Repo (AppDesign, die Apps aus `werkzeug/apps.json`, ReiseLogBuch-Import) die Kopfzeile aus, ‚Nächste Version‘ mit
  der Zeile ‚N Punkte bereit‘ und den bereiten Punkten, die offenen Usertests mit ihrer ganzen Zeile, die Themen in Klärung je eine Zeile ‚Nr · Prio · Titel · Status‘
  (nach Priorität, dann Nummer; Titel ohne Klammerzusatz, höchstens 90 Zeichen) und ‚Später‘ nur mit Nummern. Ein Repo ohne `BACKLOG.md` gibt ‚… · noch kein Backlog‘.
  `node werkzeug/backlog.mjs APD-n` gibt die ganze Zeile eines Eintrags aus; eine unbekannte Nummer bricht mit Meldung ab. Aufruf auch aus einer App
  (`node ../AppDesign/werkzeug/backlog.mjs`). Die Ausgabe hat heute 1.960 Zeichen statt rund 35.000 Zeichen der offenen Teile beider Backlogs.
- **Prüfungen:** `tests/doku.mjs` – neu `checkBacklogHeads` in `checkCollab` (APD-158/T-1 jede Nummer aus 0.–3. genau einmal, T-2 ‚N Punkte bereit‘ und Usertests
  vollständig, APD-158/T-3 Titel, APD-158/T-4 Einzelabruf und unbekannte Nummer), Gegenprobe `--gegenprobe backlog` in `tests/lauf.mjs` (APD-158/T-5: ein Eintrag fällt weg → T-1 rot).
  Die Prüfung läuft in einer App, sobald sie auf Fassung 5.1.0 geht.
- **Zusammenarbeit allgemein 3.22.0** (Wortlaut freigegeben): 0 Nr. 15 (Backlog-Köpfe mit dem Werkzeug, einzelne Einträge bei Bedarf), 0 Nr. 19, 2.4 Absatz ‚Lesen‘.
- AD-Bean: keine, weil nur Werkzeug, Prüfung und Richtlinien.

**APD-159 – Kürzere Sitzungen** (Sparvorschlag APD-149/V-2, Nutzer 03.12.2026, Sitzung AppDesign 0011; Möglichkeit b und Wortlaut freigegeben 04.12.2026, Sitzung AppDesign
0014 – `arbeit/APD-158 0014 Klärung.md`).

- **`werkzeug/messung.mjs`:** `GRENZE = 200000` – ‚⚠ Übergabe fällig‘ ab 200.000 statt 300.000 Token.
- **Prüfungen:** `tests/messung.mjs` APD-20/H-2/K-3 – 199.999 nicht fällig, 200.000 fällig (geänderter Testfall, kein neuer).
- **Zusammenarbeit allgemein 3.22.0** (Wortlaut freigegeben): 0 Nr. 13 und 2.2 (200.000), 0 Nr. 30 ‚Hilfsagenten für große Umsetzung, mit Zwischenständen‘.
- **Erster Bau nach der neuen Regel:** Einbau durch einen Hilfsagenten (206.683 Token, 45 Werkzeugaufrufe); der Vergleich mit einer früheren Sitzung folgt nach dem Bau.
- AD-Bean: keine, weil nur Werkzeug und Regeln.

Usertest: keiner, weil sich keine App ändert – das Reiselogbuch bleibt auf 3.60.0 mit Fassung 5.0.0 und zeigt weiter AppDesign 5.0.0.

## 5.0.0 – 03.12.2026

AppDesign 5.0.0 · Designrichtlinie allgemein 5.0.0 · Zusammenarbeit allgemein 3.21.0 · Reiselogbuch 3.60.0 (Fassung 5.0.0)

Hauptversion: neuer Arbeitsstand `v5/`; `v4/` bleibt auf 4.71.1, die festen Fassungen 4.x bleiben unverändert. Das Reiselogbuch ist nach Rückfrage auf 5.0.0 gehoben
(Bau-Frage mit Ja beantwortet 27.11.2026, Sitzung AppDesign 0008 – `arbeit/APD-149 0008 Bau-Frage.md`; gebaut in den Sitzungen AppDesign 0011 und 0012 mit Hilfsagenten –
Berichte `arbeit/APD-149 0011 Berichte Hilfsagenten.md`, Entscheidungen `arbeit/APD-149 0011 Entscheidungen.md`).

**APD-145 – Namensraum `AD`, englische Namen, `v5/`** (Nutzer 20.11.2026, Sitzung 0145; APD-145/J-1 bis J-4, Wortlaut und Testfall-Liste freigegeben 27.11.2026, Sitzung AppDesign 0008 –
`arbeit/APD-149 0008 Testfall-Listen v5.md` Abschnitt 2).

- **`v5/ui.js`:** global steht nur noch `AD`; alles, was die App nutzt, hängt daran (`AD.openMenu(…)`, `AD.createSync(…)`, Bean-Exemplare `AD.alert` und `AD.sourcehighlight` – vorher `adAlert`, `adSourcehighlight`, APD-149/E-3). `AD` ist versiegelt; Funktionen und `let`-Werte, die die App ersetzt oder setzt (z. B. `AD.dlgDirty`, `AD.shareFiles`, `AD.confirmPop`), haben einen Setter.
- **Namen englisch (APD-145/J-4):** 23 Namen im Teil `app` (z. B. `navVor` → `navPush`, `leerHtml` → `contentUnavailableHtml`, `rolle` → `scrollView`) mit ihren Optionsschlüsseln und 15 Namen im Teil `pruefungen`; der Menüeintrag `{ halten: true }` heißt `{ longPress: true }`. Vollständige Liste alt → neu: `arbeit/APD-145 0011 Namen.md`. Gespeicherte Daten und Backups bleiben (R-9.2).
- **`v5/schnittstelle.json`:** Teil `app` 71 Namen, Teil `pruefungen` 25 Namen (neu `ICONS` und `popoverMargins`, vorher `rand12` – APD-149/E-3).
- **Vorlage, Katalog, Prüfseite** auf `AD.<Name>`; `katalog/alert.js` baut den Dateinamen selbst. Der leere Ordner `katalog/entwurf/` entfällt, bis es wieder einen Entwurf gibt (APD-149/E-3).
- **Werkzeug und Prüfungen auf den Arbeitsstand:** `veroeffentlichen.mjs` setzt die Version in `v5/` (`v4/` bleibt unberührt), `fassung` kopiert aus `v5/`; `arbeitsOrdner()` in `pruefseite.mjs`, `katalog.mjs`, `doku.mjs`, `schnittstelle.mjs`; `version.mjs` simuliert die ältere `ui.js` mit `AD_VERSION = '0.0.0'`.
- **Regeln (Wortlaut freigegeben, APD-145/J-3):** R-1.14 ‚Schnittstelle von ui.js – Namensraum `AD`‘, R-1.13 (Anlegen mit `AD.create<Kennung>(…)`), Designrichtlinie 14 und 15, R-10.3, R-10.9, alte Namen an allen Stellen ersetzt; `CLAUDE.md` 2.15.0; `README.md` mit Dateitabelle `v5/`.
- **Prüfungen:** neu `tests/schnittstelle.mjs` – `checkSchnittstelle` (APD-145/T-1 bis T-7: nur `AD` global, `AD` gegen die Liste, App, Vorlage und Prüfdateien nur `AD.<Name>`, Namen englisch, alte Namen weg), Gegenprobe `--gegenprobe schnittstelle` (global, fehlt, ohneAD, englisch); APD-145/T-8 `checkSpeicherAlt` (`start.mjs`) und `checkBackupAlt` (`backup.mjs`) mit der Vorlage `alt-3.59.3.json` (nur erfundene Daten); APD-145/T-9 bis T-12 `version.mjs`, `katalog.mjs`, `pruefseite.mjs`, `veroeffentlichen-selbsttest.mjs`. Rot gegen 4.71.1 mit Reiselogbuch 3.59.3: APD-145/T-1, T-2, T-3, T-4, T-6, T-7.
- AD-Bean: keine, weil keine neue Bean dazukommt; alle Beans werden unter `AD` angelegt (`AD.createRecentlydeleted` …), Katalog und Liste 15 ziehen mit (R-1.13).

**APD-149 – Beans `presentation` und `commands`, Beans im Entwurf im Katalog** (Nutzer 26.11.2026, Sitzung 0162; Testfall-Liste APD-149/S-1 bis S-18 und L-1 bis L-4 freigegeben 27.11.2026, Sitzung
AppDesign 0008; APD-149/J-1 Wortlaut freigegeben 26.11.2026, Sitzung AppDesign 0001; APD-149/J-5 und J-7).

- **`v5/ui.js` – `AD.createPresentation(root)` (neu, Exemplar `AD.presentation`):** ein Stapel für alles, was erscheint (Fenster, Menü, Sprechblase), mit Tönung, `shouldDismiss` vor jedem Schließen durch den Nutzer (Escape, Ziehen nach unten, x) und Ersetzen mit Gleiten. Vor `navPush` und `navPop` wird der Stapel geleert (APD-149/J-7, S-17).
- **`v5/ui.js` – `AD.createCommands({ presentation, context })` (neu):** Aktionen und Menüs aus einer Beschreibung (Leiste, Kontextmenü), mit Freigabe und Ableitung der Einträge; `v5/design.css` neu `.ad-commands-toolbar`.
- **Das Reiselogbuch nutzt die beiden Beans noch nicht** (APD-149/J-9); die bestehenden Fenster und Menüs bleiben.
- **Katalog:** `katalog/presentation.js` und `katalog/commands.js` (neu); `katalog/entwurf/presentation-commands.js` entfällt.
- **Regeln:** Liste 15 mit `presentation` und `commands`; Designrichtlinie 14 neuer Punkt ‚Beans im Entwurf im Bean-Katalog‘ und ein Satz in R-1.13 (APD-149/J-1, Arbeitsstand `v5/` statt `v4/` – APD-149/E-3); R-1.4 Durchlass über `[data-ad-toolbar]` und 15.6 (APD-149/J-5).
- **Prüfungen:** neu `tests/presentation.mjs` (APD-149/S-1 bis S-18, L-1 bis L-4 am Katalog, Grundregeln nach jedem Schritt; S-17 am iPad und iPhone hoch), Gegenproben `--gegenprobe presentation` (ableitung, freigabe, navPop, durchlass); `doku.mjs` – `checkDrafts` statt `checkKatalog` (APD-149/J-1, Gegenprobe `beans:entwurf`); `hig.mjs` R-1.4 mit Durchlass; `katalog.mjs` Teil `presentation`.
- AD-Bean: `presentation` (neu) und `commands` (neu).

**APD-151 – Fenster am iPhone wie am iPad** (Rückmeldung am Gerät 27.11.2026, Sitzung AppDesign 0003; APD-151/J-2, J-3; Testfall-Liste APD-151/M-1 bis M-20 und Wortlaut freigegeben 27.11.2026,
Sitzungen AppDesign 0005, 0007, 0008 – `arbeit/APD-151 Testfall-Liste.md`, `arbeit/APD-151 0007 Wortlaut.md`).

- **`v5/ui.js`:** der iPad-Weg gilt ohne Weiche für alle Fenster, auch am iPhone hoch und quer – das Fenster steht in der Mitte, so hoch wie sein Inhalt, Abdunkelung 0,35, Antippen der Abdunkelung schließt nicht; entfallen sind das Blatt, die zurückweichende Seite und die Blatt-Ausnahmen in `placeDialogs`, `noetig`, `feldZeigen` und `viewportResized`.
- **Neu `trimDialogSpace()` (APD-151/M-19):** nach dem Schließen der Tastatur fällt der Platz unter dem Inhalt weg – vorher wurde das Fenster am iPad hoch 18 px höher als sein Inhalt (1142 → 1160 px, auch in 4.71.1).
- **iPhone quer mit Tastatur (APD-149/E-2, am Gerät in P-130):** ist der sichtbare Bereich niedriger als 200 px, endet das Fenster direkt an der Tastatur statt 10 px darüber (`kbAbstand`); `--dlg-max` mindestens 80 statt 200 px; `v5/design.css` neu `--dlg-frei`, damit das Fenster außerhalb der Aussparung bleibt (R-1.7).
- **Berichtigung (Fund im Prüflauf, `ablauf-feld-rollen` APD-115/M-7 am iPhone quer):** wechselt man bei offener Tastatur in ein Feld, das mit Umrandung und Schatten über den oberen Rand des Fensterinhalts reicht, rollt `ui.js` es jetzt gleich beim Fokus zurecht wie `feldZeigen` (vorher erst bei der nächsten Meldung von Safari – zwei Schübe, −12 und −25 px), und bei einem Textfeld, das für den Platz zu hoch ist, bleibt in `feldZeigen` wie in `noetig` die Zeile mit dem Cursor oben (vorher rollte der nächste Aufruf 4 px zurück).
- **`v5/design.css`:** die Blatt-Regeln am iPhone entfallen, es gelten die Maße von `dialog` (R-4.8, Ecken 18 px rundum), der Kopf bleibt kompakt. Innere Namen `blatt…` und Klassen wie `html.blatt` bleiben, weil die Prüfungen der Apps sie lesen.
- **Regeln (Wortlaut freigegeben):** 3 (Radien), 7, 10, 13, 15.17, 15.22, R-1.4, R-1.12, R-4.5, R-4.6, R-4.8.
- **Prüfungen:** `tests/ablauf.mjs` – neu `checkSheet`, eine Prüfung für iPad und iPhone (APD-72/D-1 bis D-21, APD-151/M-1 bis M-20; Optionen `rebuild`, `replace`), Gegenprobe `PRUEF_GEGENPROBE=fenster:M-18` (APD-151/M-18: M-1 und M-10 rot); `checkFieldVisible` misst Felder im Fenster gegen `.dlg-body`; `hig.mjs` – R-4.5 ‚bildschirmbreit‘ entfällt, R-4.8 auch am iPhone; `presentation.mjs` mit `checkSheet` am Fenster des Stapels (APD-151/M-13).
- AD-Bean: `presentation` (Fenster des Stapels); das Verhalten gilt für alle Fenster von `ui.js`.

**APD-152 – Korrektur: Wiederherstellen behält die Zeitpunkte der Felder** (Aufgefallen Punkt 1 aus `arbeit/0167 Bericht 4.71.0 – 3.59.0.md`; Testfall-Liste APD-152/T-1 bis T-11 und
Wortlaut freigegeben 27.11.2026, Sitzung Reiselogbuch 0168 – `arbeit/0168 Punkt 1 Vorschlag.md`, `arbeit/0168 Aufgefallen Punkt 6.md`).

- **`v5/ui.js` – `createSync`:** `snapshot` merkt sich die Einträge in ‚Zuletzt gelöscht‘; `stamp` behält beim Wiederherstellen die Zeitpunkte der Felder und Tage, nur `changedAt`/`changedOn` sind neu – eine Änderung des anderen Geräts von vor dem Abgleich geht nicht mehr verloren. `deleted` wird auch beim Verschieben nach ‚Zuletzt gelöscht‘ geschrieben, nicht beim endgültigen Löschen oder Ablauf der Frist.
- **Hinweis `keptDeleted`:** ‚Zurückholen in ‚Zuletzt gelöscht‘ → ‚Wiederherstellen‘ (noch N Tage)‘ (APD-152/T-10, T-11); die Frist liefert die Bean `recentlydeleted` über innere Helfer, keine neue Schnittstelle.
- **Regeln (Wortlaut freigegeben):** R-7.10, R-9.3, 15.18 Fall 2 und Fall 24, 15.24.
- **Prüfungen:** `tests/abgleich.mjs` Fall 24 (APD-152/T-1 bis T-6, T-10, T-11) mit Gegenprobe `abgleich:24` (APD-152/T-9); `checkRecentlyDeleted` Teil ‚Wiederherstellen und Abgleich‘; Stelle der Gegenprobe `zuletzt:frist` nachgezogen. Rot gegen 4.71.1: APD-152/T-1, T-2, T-3, T-5, T-10.
- AD-Bean: keine, weil `createSync` keine AD-Bean der Liste 15 ist – erweitertes Verhalten der Option `recentlyDeleted`, die Frist kommt aus der Bean `recentlydeleted` (innere Helfer, keine neue Schnittstelle).

**APD-153 – Korrektur: Gegenprobe APD-30/W-97 und Wache für die Stellen der Gegenproben** (Aufgefallen Punkt 2 aus `arbeit/0167 Bericht 4.71.0 – 3.59.0.md`; Testfall-Liste
APD-153/T-1 bis T-3 und Wortlaut 0 Nr. 2 freigegeben 27.11.2026, Sitzung Reiselogbuch 0168 – `arbeit/0168 Aufgefallen Punkt 2.md`; APD-149/E-4).

- **`tests/ablauf.mjs`:** APD-30/W-97 sucht `gap: 11, margin: 11,` statt des alten `abstand: 11, rand: 11,` (APD-153/T-1, Gegenprobe wischen:W-97 macht W-92 rot); die Tabellen der Gegenproben sind exportiert.
- **`tests/doku.mjs` – `checkGegenproben` (neu, APD-153/T-2):** jede Stelle der Gegenprobe-Tabellen steht genau einmal im Arbeitsstand `v5/`; Gegenprobe `schema:APD-153/T-2`; im Vorlauf von `doku-regeln` (APD-153/T-3). Sie fand eine weitere tote Gegenprobe: `pruefseite:listeRueckt` traf seit 4.68.0 nichts mehr – berichtigt in `tests/pruefseite.mjs`.
- **Zusammenarbeit allgemein 3.21.0:** 0 Nr. 2 mit ‚jede Stelle genau einmal im Arbeitsstand (heute `v5/`)‘ (APD-149/E-4); neu 0 Nr. 30 ‚Hilfsagenten sichern Zwischenstände‘ (freigegeben 28.11.2026 und 03.12.2026, Sitzung AppDesign 0011).
- AD-Bean: keine, weil nur Prüfungen und Richtlinien.

**APD-154 – Drehprüfung kennt ‚beside‘** (Aufgefallen Punkt 3 aus `arbeit/0167 Bericht 4.71.0 – 3.59.0.md`; Testfall-Liste APD-154/T-1 bis T-11 freigegeben 27.11.2026, Sitzung Reiselogbuch 0169;
Wortlaut Spalte Prüfung R-8.1 freigegeben 27.11.2026, Sitzung AppDesign 0008 – APD-154/J-1).

- **`tests/hig.mjs` – `rotate`:** misst Menü und Sprechblase neben einer Kachel der Seitenleiste am iPad – daneben oben bündig bzw. unten bündig über der Backup-Kachel, ohne Platz daneben darunter bzw. darüber; ‚sichtbar‘ heißt im sichtbaren Teil der Liste; verglichen wird mit der Lage vor dem ersten Drehen (APD-154/T-1 bis T-5, T-8).
- **Neu `sideTopKeep`:** `topKeep` auch für die Seitenleiste, automatisch je Liste (APD-154/T-6, T-7); Gegenproben drehen:beside und drehen:oben (APD-154/T-9, T-10).
- **Fund (APD-149/E-1):** die neue Prüfung fand einen Fehler beim Drehen mit offenem Kontextmenü in ‚Zuletzt gelöscht‘ – berichtigt in der AD-Bean `recentlydeleted` (nächstes Thema).
- **Große Schrift:** die Drehprüfung mit vielen Einträgen (`sideMany`) läuft vorerst nur ohne große Schrift; APD-154/T-4 (kein Platz daneben) ist damit noch nicht abgedeckt (Backlog).
- AD-Bean: keine, weil nur Prüfungen.

**APD-149/E-1 – Korrektur: AD-Bean `recentlydeleted` – ‚Endgültig löschen‘ nach einem Neuaufbau der Liste** (gefunden von der Drehprüfung APD-154/T-3 im Reiselogbuch; im Bau berichtigen,
Nutzer 03.12.2026, Sitzung AppDesign 0011, im Fenster – `arbeit/APD-149 0011 Entscheidungen.md`; gebaut in Sitzung AppDesign 0012 – Bericht `arbeit/APD-149 0011 Berichte Hilfsagenten.md`, Abschnitt ‚Auftrag APD-149/E-1‘).

- **Vorher (auch 4.71.1):** baute die App die Liste nach dem langen Drücken neu auf (z. B. Drehen mit offenem Kontextmenü), arbeitete die Aktion ‚Endgültig löschen‘ mit dem alten Element der Kachel: die Sprechblase stand mittig statt neben der Kachel, die Bean gab die Kachel nie frei, und nach ‚Abbrechen‘ blieb eine Kachel blau (R-3.3). Das Reiselogbuch hielt beim nächsten Drehen diese blaue Kachel im Bild statt der Kachel des offenen Menüs – die lag außerhalb der Liste, das Menü blieb offen (R-8.1).
- **Jetzt `v5/ui.js` – `actions(row)`:** die Aktion sucht die Kachel vor `sourcehighlight.hold` und `confirmPop` über `data-id` neu (`wiederFinden(row) || row`) und hält nur eine Kachel, die im Dokument steht.
- **Prüfungen:** `hig` (APD-154/T-2, T-3, alle Teile) – rot vorher in Chromium und WebKit, jetzt grün; dazu grün `ablauf-seitenleiste-drehen`, `ablauf-seitenleiste-kontextmenue`, `ablauf-zuletzt-geloescht`, `ablauf-wischen`; Gegenprobe drehen:springt bleibt rot. APD-154/T-2 (Sprechblase nach gedrehtem Menü) war vorher faktisch ungemessen, weil die Sprechblase keine blaue Kachel hatte.
- **Warum die Prüfung den Fehler übersah:** bis 4.71.1 drehte `hig` die Sprechblase ‚Endgültig löschen‘ am iPad nicht (APD-154).
- AD-Bean: `recentlydeleted` (Verhalten der Aktion ‚Endgültig löschen‘ berichtigt, keine neue Eigenschaft).

Usertest im Reiselogbuch: P-130 (Backlog des Reiselogbuchs).

## 4.71.1 – 28.11.2026

AppDesign 4.71.1 · Designrichtlinie allgemein 4.71.1 · Zusammenarbeit allgemein 3.20.0 · Reiselogbuch 3.59.3 (Fassung 4.71.1)

**RLB-130 – Safari-Modell: feste Elemente bekommen ihre neue Größe erst nach `resize`** (Usertest P-128 fehlgeschlagen, Nutzer 28.11.2026; Messungen am iPad Pro 2024,
Safari 27.2 – `arbeit/RLB-130/`, Auswertung `arbeit/RLB-130 Auswertung und Testfall-Liste.md`; Möglichkeit A und Bau-Frage mit Ja beantwortet 28.11.2026, Sitzung
AppDesign 0009 – `arbeit/RLB-130 0009 Entscheidungen.md`; Wortlaut Designrichtlinie 13 freigegeben 28.11.2026, Sitzung AppDesign 0010; gebaut in Sitzung AppDesign 0010).

- **`tests/safari.mjs` – `festNachResize(p, groesse, { sel, ms })` (neu, mit Kopfabsatz und Quelle):** setzt das Fenster auf die neue Größe; das feste Element `sel`
  (Standard `#side`) behält über eine Stilregel seine alte Höhe bis `FEST_NACH` (4) ms nach dem ersten `resize` – wie am iPad gemessen (zurück quer blieb der Rollstand
  der Liste auf dem Wert von hochkant: 231 → 0 → 0, 339 → 0 → 0, 303 → 135 → 135). Ohne `safariModell` nutzbar (iPad).
- **Designrichtlinie 13:** neuer Punkt ‚Feste Elemente bekommen ihre neue Größe erst nach `resize` (iPad, Home-Bildschirm)‘ (Wortlaut freigegeben).
- **Zusammenarbeit allgemein 3.20.0** (Wortlaut freigegeben 28.11.2026, Sitzung AppDesign 0009): 0 Nr. 25 Möglichkeiten der Umsetzung, 0 Nr. 1 vorhandene Prüfungen
  erweitern, 0 Nr. 2 ‚Eine Bean wird einmal geprüft‘ (gilt mit dem Werkzeug aus APD-147).
- AD-Bean: keine, weil nur Prüfung und Richtlinien.

Usertest im Reiselogbuch: P-129 (Backlog des Reiselogbuchs).

## 4.71.0 – 27.11.2026

AppDesign 4.71.0 · Designrichtlinie allgemein 4.71.0 · Zusammenarbeit allgemein 3.19.0 · Reiselogbuch 3.59.0 (Fassung 4.71.0)

**RLB-126 – ‚Zuletzt gelöscht‘ als AD-Bean `recentlydeleted`** (Nutzer 18.11.2026, Sitzung 0127; Entscheidungen RLB-126/J-1 bis J-11, Muster ok und Wortlaut freigegeben
26.11.2026 – `arbeit/0165 RLB-126 Muster.md`, Aufteilung `arbeit/0164 RLB-126 AD-Bean recentlydeleted Aufteilung.md`; Bau in 4.x, Umzug auf `commands`/`presentation`
mit `v5/` – RLB-126/J-11; Bau-Frage mit Ja beantwortet 26.11.2026, Sitzung 0166; gebaut in Sitzung 0167).

- **`ui.js` – `createRecentlydeleted(root, { data, list, field, days, nouns, label, detail, question })` (neu):** hält je gelöschtem Eintrag `{ id, item, at, on }`
  (ganzer Inhalt, Zeitpunkt, Gerät) im Feld `field` (Standard `recentlyDeleted`) der Daten der App – so kommt ‚Zuletzt gelöscht‘ mit Löschdatum ins Backup. Frist
  `days` (Standard 30) in Kalendertagen, Abgelaufenes fällt beim Start, um 0:00 und beim Lesen weg. Methoden `remove(item)` (ohne Abfrage, Ansage für VoiceOver),
  `restore(id)` (zurück in die Liste, Eintrag in `data.deleted` entfällt – zählt beim Abgleich als Änderung), `purge(id)` und `purgeAll()` (vermerken `purged` am Eintrag
  in `data.deleted`), `daysLeft(id)`; nur lesen `items`; Oberfläche `entryHtml()` (letzte Kachel mit Papierkorb und Anzahl, nur wenn nicht leer), `listHtml({ current, end })`
  (Kopf ‹, ‚Zuletzt gelöscht‘, Anzahl, Hinweis zur Frist, je Kachel ‚Gelöscht am … · noch N Tage‘), `noticeHtml(id)` (Hinweis über der Vorschau mit ‚Wiederherstellen‘),
  `actions(row)` (Kontextmenü und Wischen ‚Wiederherstellen‘ · ‚Endgültig löschen‘ – nur das fragt); Ereignisse `change`, `restore`, `purge`, `open`, `close`.
- **`ui.js` – `createSync`:** neue Option `recentlyDeleted` (Feldname). Beim Abgleich gilt je Eintrag der jüngere Löschzeitpunkt beider Geräte; er bleibt in ‚Zuletzt
  gelöscht‘, solange er danach nicht in der Liste steht (wiederhergestellt, danach geändert oder gesperrt), sein Eintrag in `deleted` besteht und nicht `purged` ist
  (gleich alt: `purged` gilt).
- **`design.css`:** Klassen `.ad-recentlydeleted-…` (Kachel, Papierkorb, Anzahl, Hinweis zur Frist – macht die Seitenleiste nicht breiter –, Hinweis über der Vorschau
  hell und dunkel, bricht um, wenn er nicht in die Breite passt – R-6.3).
- **Regeln (Wortlaut freigegeben RLB-126/J-10):** R-4.12 mit der Ausnahme „Ausgenommen ist das Löschen nach ‚Zuletzt gelöscht‘ (R-7.10): es lässt sich rückgängig machen
  und fragt nicht“; R-7.8 „Fragt die rote Aktion beim Antippen zuerst (R-4.12), bleibt die Kachel bis zur Entscheidung offen.“ statt „Die rote Aktion fragt …, die Kachel
  bleibt …“; neu **R-7.10 ‚Zuletzt gelöscht‘** (Prüfung `checkRecentlyDeleted`, Gerät: Wischgefühl, Abgleich zweier Geräte); neuer Abschnitt 15.24; Zeile
  `recentlydeleted` in der Liste der AD-Beans; `schnittstelle.json` mit `createRecentlydeleted`.
- **Katalog:** `katalog/recentlydeleted.js` (neu) mit ‚Ausprobieren‘.
- **Größte Schrift (R-6.3, R-8.1):** der Hinweis zur Frist steht in der Liste und rollt mit (iPhone quer lagen die Kacheln sonst hinter der Backup-Kachel);
  ‚Wiederherstellen‘ im Hinweis über der Vorschau bricht in sich um statt über den Rand. `placeAt` (Kontextmenü an einer Kachel der Seitenleiste, iPhone): rückt die
  Liste nicht weit genug (Kachel höher als der Bildschirm, z. B. nach dem Drehen) und bleiben darunter weniger als 120 px, steht das Menü bzw. die Sprechblase unten
  bündig über der Backup-Kachel und ihr Inhalt rollt – bisher stand sie unter dem Bildschirmrand.
- **Prüfungen:** `tests/ablauf.mjs` – neu `checkRecentlyDeleted` (R-7.10, RLB-126/T-1 bis T-8) mit den Gegenproben `zuletzt:frage` und `zuletzt:frist`;
  `checkErstFragen` mit den Optionen `trash` (Löschen ohne Sprechblase nach ‚Zuletzt gelöscht‘ ist kein Fehler, R-4.12) und `geladen`; `checkWischen` mit den Optionen
  `frage` und `einstellen`, die feste offene Breite nur, wenn alle Kapselwörter passen, Vergleich der gewählten Kachel über `data-id`. `tests/pruefe.mjs`: Text der Gegenprobe `masse:sofort`.
- AD-Bean: `recentlydeleted` (neu).

Usertest im Reiselogbuch: P-126 (Backlog des Reiselogbuchs).

## 4.70.2 – 26.11.2026

AppDesign 4.70.2 · Designrichtlinie allgemein 4.70.2 · Zusammenarbeit allgemein 3.19.0 · Reiselogbuch 3.58.5 (Fassung 4.70.2)

**P-124/F-1 – Hinweisfenster so breit wie möglich: AD-Bean `alert` neu berechnet** (Rückmeldung P-124/1, Nutzer 26.11.2026, Sitzung 0161; Nachbau, Ursache, Apple-Abgleich
und Wortlaut R-10.8 in Sitzung 0162 – `arbeit/0162 P-124 Nachbau und Vorschlag.md`; Neubau der Berechnung und Rand 16 px bestätigt 26.11.2026, Sitzung 0162 –
`arbeit/0162 AD-Bean alert – wie sie rechnet.md`; gebaut in Sitzung 0163).

- **`ui.js` – `createAlert`:** eine Funktion `layout()` rechnet Breite, Höhe und Lage auf einmal, statt zu messen und nachzubessern. Verfügbare Fläche = sichtbarer
  Bereich (`visualViewport`, bei offener Tastatur darüber) minus sichere Ränder und **ein fester Rand von 16 px je Seite** (`ALERT_RAND`; ersetzt 32 px, `90vw` und
  oben/unten 10 px). Breite am iPad = was der Inhalt braucht (Dateiname `.fname` in einer Zeile, `fitFileName`), mindestens 360 px × Textgröße (breites Fenster 600 px ×
  Textgröße), höchstens die verfügbare Breite – die Grenze von 600 px für den Dateinamen fällt weg, quer wird das Fenster breiter als hoch (R-10.8); am iPhone Breite aus
  `design.css` wie bisher. Höhe = Inhalt, höchstens die verfügbare Höhe (`--msg-max` am Fenster, darüber rollt der Text). Die Bean zentriert selbst in der Fläche;
  `placeDialogs` stellt nur noch `#dlg` und ruft `layout()` jeder Bean. Neu gerechnet bei `resize` (Drehen, Textgröße), über `placeDialogs` (Tastatur, sichtbarer
  Bereich), wenn die AD-Bean `notice` im Fenster neu aufbaut, und über einen `ResizeObserver` im nächsten Bild. Der Inhalt ist vor dem Öffnen fertig:
  `showModal(title, message)` nimmt als `message` HTML **oder ein Element** (z. B. die Kästen der AD-Bean `notice`, vorher angelegt); der `MutationObserver` aus
  4.70.1 entfällt.
- **`design.css`:** Grundbreite `.ad-alert` höchstens `100vw − 32px` (vorher `90vw`), gilt nur bis `layout()`.
- **Regel R-10.8 (Wortlaut bestätigt 26.11.2026, Sitzung 0162):** „… höchstens Bildschirmbreite − 32 px (quer also breiter als hoch); passt er auch dann nicht, bricht
  er nur nach einem Leerzeichen um – …“ statt „… höchstens wie das breite Hinweisfenster (600 px, wächst mit der Textgröße, höchstens Bildschirmbreite − 32 px) …“.
  Sonst keine Regeländerung: Designrichtlinie 7 (Mindestbreite 480 px, höchstens 90 %) beschreibt das Fenster `#dlg`, 10 und die Liste der AD-Beans (15) nennen keine
  Maße des Hinweisfensters; die Schnittstelle bleibt gleich.
- **Katalog `katalog/alert.js`:** `fitFileName` (höchstens Bildschirmbreite − 32 px), `showModal` (message = HTML oder Element), Verlauf 4.70.2.
- **Prüfung:** `tests/ablauf.mjs` `checkDateiname` – Höchstbreite = sichtbarer Bereich − sichere Ränder − 32 px (vorher die Breite des breiten Fensters); im
  Reiselogbuch `ablauf-p120` Teil P-124/F-1 (rot gegen 4.70.1, 21 Fehler in Chromium und WebKit; grün mit der Korrektur).
- AD-Bean: `alert` (geänderte Eigenschaft `fitFileName`: höchstens Bildschirmbreite − 32 px; Berechnung neu mit `layout()`, `message` auch als Element).

**P-124/F-2 – Schaltfläche nach einem Neuaufbau bei offenem Menü frei: AD-Bean `sourcehighlight` merkt sich den Tausch** (Rückmeldung P-124/1, Nutzer 26.11.2026;
Nachbau und Vorschlag in Sitzung 0162, bestätigt 26.11.2026).

- **`ui.js` – `createSourcehighlight`:** tauscht `refresh` ein gehaltenes Element gegen das neu aufgebaute, merkt sich die Bean den Tausch (alt → neu); `release(alt)`
  und `hold(alt)` wirken danach auf das neue. Vorher gab das Menü beim Schließen das alte Element frei, das die Bean nicht mehr fand – das neue blieb gehalten und
  hellblau, bis das Menü wieder aufging. Betrifft alles, was ein Element hält: Menü, Untermenü, Sprechblase, Backup und Import mit Schaltfläche, in jeder App.
- **Prüfung:** `tests/pruefseite.mjs` – `checkSourcehighlight` (Teil `fenster`): `hold(Element)` → Neuaufbau → `refresh` → `hold(alt)` (nicht doppelt) →
  `release(alt)` (frei, `heldItems` leer); Teil `menue`: Mehr-Menü der Kopfzeile, Sprechblase ‚Eintrag löschen‘ und Untermenü ‚Darstellung‘ offen → `render()` →
  schließen → frei (`nachNeuaufbauFrei`, Grundregeln nach dem Schließen). Neue Gegenprobe `pruefseite:tauschVergessen` (rot mit P-124/F-2), `releaseGibtNichtFrei`
  an den neuen Code angepasst (rot mit APD-136/S-10).
- AD-Bean: `sourcehighlight` (Korrektur ohne neue Eigenschaft: `hold` und `release` wirken nach einem Tausch durch `refresh` auf das neue Element).

Warum die Prüfungen es übersahen: P-123/F-1 hatte kurze Titel (der Name passte schon in 600 px) und verglich nur mit einem erneuten Messen derselben Bean;
`checkDateiname` nahm die Höchstbreite des breiten Fensters selbst als Soll. Keine Prüfung baute die Seite bei offenem Menü neu auf.

Usertest im Reiselogbuch: P-125 (Backlog des Reiselogbuchs).

## 4.70.1 – 26.11.2026

AppDesign 4.70.1 · Designrichtlinie allgemein 4.70.1 · Zusammenarbeit allgemein 3.19.0 · Reiselogbuch 3.58.4 (Fassung 4.70.1)

**P-123/F-1 und P-123/F-2 – Hinweisfenster misst neu, Ergebnis auf jedem Weg im Hinweisfenster** (Rückmeldung P-123/2, Nutzer 22.11.2026; Nachbau, Ursachen,
Apple-Abgleich und Wortlaut in Sitzung 0160 – `arbeit/0160 P-123 Vorschlag.md`; Vorschlag und Wortlaut bestätigt 23.11.2026).

- **`ui.js` – `createAlert`:** misst die Breite (`fitFileName`) neu, sobald sich der Inhalt des offenen Fensters ändert (`MutationObserver` auf dem Dialog, die eigene
  Messprobe zählt nicht) – vorher galt die Breite vom Öffnen, und ein Dateiname, den die AD-Bean `notice` erst danach einsetzt, brach um (P-123/F-1).
- **Designrichtlinie 10:** die Meldung nach Teilen bzw. PDF steht auf jedem Weg im Hinweisfenster (AD-Bean `alert`, so hoch wie nötig, kein Blatt in voller Höhe;
  aus der Vorschau darüber). **Designrichtlinie 7**, Vorschaufenster: nach Teilen bzw. PDF folgt darüber das Hinweisfenster mit dem Ergebnis und ggf. der
  Backup-Erinnerung (P-123/F-2; umgesetzt im Reiselogbuch 3.58.4).
- **Prüfung:** im Reiselogbuch `ablauf-p120` Teile P-123/F-1 bis P-123/F-3 (rot gegen 4.70.0 / 3.58.3, grün mit der Korrektur in Chromium und WebKit).
- AD-Bean: `alert` (neue Eigenschaft: misst die Breite neu, wenn sich der Inhalt des offenen Fensters ändert).

Usertest im Reiselogbuch: P-124 (Backlog des Reiselogbuchs).

## 4.70.0 – 22.11.2026

AppDesign 4.70.0 · Designrichtlinie allgemein 4.70.0 · Zusammenarbeit allgemein 3.19.0 · Reiselogbuch 3.58.3 (Fassung 4.70.0)

**P-122/F-2 – Hinweise mittig (R-3.10)** (Rückmeldung P-122/4, Nutzer 22.11.2026; Apple-Abgleich, Bestand, Muster A/B/C und Wortlaut in Sitzung 0158 –
`arbeit/0158 P-122 Vorschlag.md`, Bilder `arbeit/P-122/`; Variante B, der Hinweis ‚gesperrt‘ bleibt; Wortlaut bestätigt 22.11.2026, ‚Ja so bauen‘).

- **Regel R-3.10 (neu):** in Hinweisen – Hinweisfenster, Ergebnisfenster, Erinnerungen, Hinweis-Kacheln (Backup-Kachel) und leerer Zustand – stehen Text und
  Schaltflächen mittig, die Schaltfläche in ihrer Breite; Hinweisleisten (Symbol, Text, x in einer Zeile) bleiben links. Designrichtlinie 4 (neuer Punkt), 7 (‚Meldung
  und Ergebnisfenster‘: Text und Schaltflächen zentriert), 15.19 (Backup-Kachel mittig; dabei ‚der blaue Schaltfläche‘ → ‚die blaue Schaltfläche‘ berichtigt).
- **AD-Bean `notice` (neu, Nutzer 22.11.2026, Sitzung 0159 – `arbeit/0159 AD-Bean notice Vorschlag.md`):** Hinweis-Kasten für Ergebnis und Erinnerung, im
  Fenster und im Hinweisfenster: `createNotice(element, { message, detail, buttons })`, Eigenschaften `message`, `detail`, `buttons` (je `{ id, label, icon,
  primary }`), Methode `remove()`, Ereignis `action`; CSS nur unter `.ad-notice` und `.ad-notice-buttons` (mittig, Abstand 8 px, oben 10 px). Liste der AD-Beans
  (Designrichtlinie 15), Katalog `katalog/notice.js`, Schnittstelle `createNotice`. Kennung ohne Vorbild bei Apple (HIG: kein Baustein für einen Hinweis-Kasten im
  Inhalt), nach der Aufgabe wie 0145 festgelegt. Statt der in 0158 vorbereiteten Klassen `.ad-notice`/`.ad-buttons` ohne Bean – die verletzten R-1.13 (APD-30/W-72,
  Vorlauf `doku-regeln` im ersten Bau rot).
- **`design.css`:** `.bhint` (Backup-Kachel) mittig statt links.
- **Prüfung:** `hig.mjs` – `masseStile` prüft R-3.10 nach jedem Schritt aller Prüfungen: in `.ad-notice`, im Text des Hinweisfensters, in `.bhint` und im leeren
  Zustand ist der Text zentriert und jede Schaltfläche steht mittig (± 1,5 px). Gegenprobe (P-122/X-8, Sitzung 0158): die Erinnerung im Hinweisfenster wieder links →
  `ablauf-p120` rot mit R-3.10.
- AD-Bean: `notice` (neu) – siehe oben.

Usertest im Reiselogbuch: P-123 (Backlog des Reiselogbuchs).

## 4.69.0 – 22.11.2026

AppDesign 4.69.0 · Designrichtlinie allgemein 4.69.0 · Zusammenarbeit allgemein 3.19.0 · Reiselogbuch 3.58.2 (Fassung 4.69.0)

**APD-135/B-3.3 Schritt 2 – Felder auf der Prüfseite** (Vorschlag und Testfall-Liste APD-135/F-1 bis F-10 bestätigt 21.11.2026 in Sitzung 0149 – `arbeit/0149 APD-135 B-3.3 Schritt 2 Vorschlag.md`;
APD-135/B-3.3 Schritt 2 umgesetzt in Sitzung 0156 – `arbeit/0156 APD-135 B-3.3 Schritt 2 Stand.md`; mit den Korrekturen P-121/F-1 und P-121/F-2 in einer Version – Ausnahme
nach Zusammenarbeit 0 Nr. 22, Nutzer 22.11.2026; in der App nur ergänzen, nichts streichen – Nutzer 22.11.2026).

- **Prüfungen (`tests/pruefseite.mjs`):** neuer Teil `felder` (`ablaufFelder`), iPad quer und iPhone hoch, Grundregeln nach jedem Schritt (APD-135/F-1), an
  ‚Eintrag bearbeiten‘ mit dem einzeiligen Pflichtfeld `#fTitle` und an ‚Unterpunkt‘ mit dem Textfeld `#fText` der Vorlage (neu leer bzw. mit Text) – dieselben
  Prüffunktionen wie in der App:

  | Testfall | Baustein | Prüffunktion |
  |---|---|---|
  | APD-135/F-2 | ⓧ einzeilig (Pflichtfeld) und mehrzeilig (R-5.6) | `checkClear` |
  | APD-135/F-3 | Cursor am Ende einzeilig und mehrzeilig (R-5.11) | `checkCursorEnde` |
  | APD-135/F-4 | Feldfehler (R-5.3) | `checkFieldErrors` |
  | APD-135/F-5 | Großschreibung (R-5.2) | `checkCapital` |
  | APD-135/F-6 | Leerzeichen (R-5.2) | `checkSpaces` |
  | APD-135/F-7 | Textfeld leer einzeilig, wächst mit (R-5.2) | `checkFeldCursor` (`leer`) |
  | APD-135/F-8 | Eingabetaste einzeilig und mehrzeilig (R-5.5) | `checkEnterDone` |

- **Prüfseite über `https://pruefseite.test/`** statt `http://` – ein sicherer Kontext wie die App auf GitHub Pages. Über `http` fehlte `navigator.clipboard`, deshalb
  war ‚ⓧ legt den Text in die Zwischenablage‘ (APD-124/B-4) dort rot. Das betrifft alle Teile der Prüfseite.
- **Gegenprobe (APD-135/F-9):** 7 neue Fehler in `GEGENPROBEN_PRUEFSEITE.felder`, je einer in `ui.js`; Ergebnis aus Sitzung 0156 (Chromium):

  | Teil `felder`: eingeschleuster Fehler in `ui.js` | Prüfseite Chromium |
  |---|---|
  | `keinX`: ⓧ erscheint nicht | rot (40) |
  | `cursorVorn`: Cursor bleibt an der angetippten Stelle | rot (4) |
  | `ohneInvalid`: fehlerhaftes Feld ohne `aria-invalid` | rot (4) |
  | `kleinAmAnfang`: kein Großbuchstabe am Zeilenanfang | rot (6) |
  | `enterBleibt`: Eingabetaste schließt die Tastatur nicht | rot (4) |
  | `doppelLeer`: doppelte Leerzeichen beim Tippen | rot (2) |
  | `waechstNicht`: Textfeld wächst nicht mit | rot (12, davon 6 mit R-5.2 APD-126/B-4 bis B-7) |

  Der Teil `felder` ist grün in Chromium und WebKit (Sitzung 0156). Die Spalten WebKit und ‚bisherige Prüfung der App‘ (Nachweis-Tabelle) kommen mit dem Schritt,
  der den Baustein-Anteil in der App streicht – in dieser Version fällt in der App nichts weg.
- **App:** Reiselogbuch 3.58.2 bekommt den Teil `felder` in `bausteine-pruefseite` (`alle.mjs`, `tests/README.md`); die Prüfungen der App mit eigenen Feldern
  (`#fProgram`, `#fQuarter`, `#fPeople`, `#kosten` …) bleiben.
- **Doku:** `tests/README.md` (Prüfseite über https, Teil `felder`, Gegenproben; AppDesign und Reiselogbuch).
- AD-Bean: keine, weil nur Prüfungen dazukommen bzw. umziehen; `ui.js` und `design.css` sind bis auf die Versionsnummer unverändert.

Usertest: P-122 im Reiselogbuch 3.58.2 (P-122/5 – ein kurzer Blick auf ein Feld).

## 4.68.1 – 22.11.2026

AppDesign 4.68.1 · Designrichtlinie allgemein 4.68.1 · Zusammenarbeit allgemein 3.19.0 · Reiselogbuch 3.58.1 (Fassung 4.68.1)

**P-120/F-1 – Text nur in Eingabefeldern auswählbar (R-1.15)** (Usertest P-120 nicht ok, Nutzer 22.11.2026, Sitzung 0153; Wortlaut freigegeben 22.11.2026, Sitzung 0154 –
`arbeit/0154 P-120 Korrekturen.md`).

- **`design.css`:** `html` und `dialog` mit `user-select: none` und `-webkit-touch-callout: none` (Chromium setzt beim modalen Fenster selbst `user-select: text`);
  Textfelder, Textbereiche, `contenteditable` und die Vorschau der Ausgabe (`.rt`) ausdrücklich `text` – Safari hatte Probleme, wenn ein Elternelement `none` hat.
  Vorher waren nur einzelne Elemente gesperrt (Schaltflächen, Kacheln, Leisten); wählbar waren u. a. die Backup-Kachel, Titel, Anzahl, Jahresköpfe, Hinweise und die
  Beschriftungen in den Fenstern.
- **Regeln:** neu R-1.15 (Katalog 17, Thema 1); R-3.6 verweist für Textauswahl und Lupe auf R-1.15; Designrichtlinie 13 ‚Long-Press-Menü und Textauswahl‘ gilt für die
  ganze Seite.
- **Prüfungen:** `hig.mjs` prüft jeden sichtbaren Text jeder Ansicht (R-1.15; die Schaltflächen-Prüfung von R-3.6 geht darin auf, das Callout der Schaltflächen bleibt
  geprüft). `katalog.mjs` APD-140/Z-6 und `ablauf.mjs` APD-106/H-2 und APD-106/H-6 melden die Textauswahl als R-1.15 (Grau beim Halten bleibt R-3.6). **Warum es durchrutschte:**
  `hig.mjs` sah nur Schaltflächen.
- AD-Bean: keine, weil es eine Grundeinstellung der Seite ist, kein Baustein.

**APD-146 – Icon-Zeile Sperren / Entsperren** (aus RLB-125, Wortlaut freigegeben 22.11.2026, Sitzung 0153 – `arbeit/0153 Bericht 3.58.0.md`).

- **Designrichtlinie 5:** neue Zeile nach ‚Löschen / Entfernen / Verwerfen‘: ‚Sperren / Entsperren | `lock` / `lock-open` | Icon + Text (Kontextmenü, Mehr-Menü), Kapsel
  beim Wischen; gesperrt zeigt `lock` den Zustand‘.
- AD-Bean: keine, weil nur die Icon-Tabelle der Richtlinie ergänzt wird.

Usertest: P-121 im Reiselogbuch 3.58.1 (P-121/1 bis P-121/4).

## 4.68.0 – 21.11.2026

AppDesign 4.68.0 · Designrichtlinie allgemein 4.68.0 · Zusammenarbeit allgemein 3.19.0 · Reiselogbuch 3.58.0 (Fassung 4.68.0)

**RLB-125 – Abgleich mit Sperre (`createSync` mit `protect`)** (RLB-125/J-10, RLB-125/J-11, Sitzung 0150; Wortlaut 15.18 und R-9.3 freigegeben und Bau bestätigt in
Sitzung 0152 – `arbeit/0152 RLB-125 Bau-Frage.md`).

- **`ui.js`, `createSync`:** neue Eigenschaft `protect` (z. B. `e => e.locked`). Ein gesperrter Eintrag wird beim Abgleich nie gelöscht: auf dem Gerät, das ihn gelöscht hat,
  ohne die Sperre zu kennen, kommt er gesperrt zurück (Zeile ‚neu angelegt‘, Hinweis ‚Auf dem iPad gesperrt, auf diesem iPhone gelöscht: … – wiederhergestellt.‘); auf dem
  Gerät mit der Sperre bleibt er (Hinweis ‚Auf dem iPhone gelöscht, auf diesem iPad gesperrt: … – bleibt erhalten.‘). Sein Eintrag in `deleted` entfällt, danach sind
  beide Geräte gleich (15.18 Fall 23). Die Fälle 21 und 22 laufen mit der bisherigen Regel ‚je Feld gilt das Neuere‘.
- **‚Ersetzen‘** (Abfrage beim Laden eines Backups) nennt mit `protect` die gesperrten Einträge dieses Geräts: ‚Darunter 2 gesperrte Reiselogbücher.‘; die Endung im Singular
  steht in `nouns[3]` (‚Darunter 1 gesperrtes Reiselogbuch.‘, Standard ‚er‘).
- **Icons** `lock` und `lock-open` (lucide-static 1.76.0) in `ICONS`.
- **Schnittstelle (R-1.14):** `choosePop` im Teil `app` von `v4/schnittstelle.json` – die Lösch-Abfrage des Reiselogbuchs hat drei Wege (‚Erst Backup erstellen‘,
  ‚Reiselogbuch löschen‘, ‚Abbrechen‘), `confirmPop` kennt nur zwei.
- **15.18** (Absatz ‚Technisch‘ mit `protect`, Fälle 21–23) und **R-9.3** im freigegebenen Wortlaut.
- **Prüfungen:** `abgleich.mjs` prüft mit `protect` die Fälle 21–23 in beide Richtungen und die Abfrage ‚Ersetzen‘ (1 und 2 gesperrte); Gegenprobe
  `checkSync(page, { gegenprobe: 'abgleich:23' })` (in der App `PRUEF_GEGENPROBE=abgleich:23`) – rot. `hig.mjs`: Tabellen der Ausgabe (`.rt`) im Inhalt – z. B. die
  Vorschau-Seite eines gesperrten Reiselogbuchs – prüft R-6.2 statt der Regeln für App-Tabellen (Kopf mit Verlauf, Trennlinien, Zebra je Tabellenzeile).
  `ablauf.mjs` – `checkWischen`: die Wischwege wachsen mit der offenen Breite (Werte für zwei Kapseln, 165 px; bei drei Kapseln – Einstellen, Sperren, Löschen –
  242 px), die erwartete offene Breite ist n × 66 + (n + 1) × 11; APD-30/W-93 hält vor dem Messpunkt 300 ms, weil die äußere Kapsel bei drei Kapseln erst spät aufgedeckt
  wird und noch wächst.
- AD-Bean: keine, weil `createSync` noch keine AD-Bean ist (der Umbau gehört zu APD-142).

**RLB-125 – nicht verfügbare Menüpunkte (R-4.14)** (Wortlaut freigegeben in Sitzung 0149, Zusatz für Kontextmenüs RLB-125/J-12 in Sitzung 0152: die HIG ‚Context
menus‘ blendet nicht verfügbare Punkte aus, R-4.10 bleibt).

- **Neue Regel R-4.14** (Katalog 17, Abschnitt 4): in einem Menü (z. B. Mehr, Ausgabe) bleibt ein nicht ausführbarer Punkt sichtbar – blass, `disabled`, Grund als graue
  Unterzeile; Kontextmenüs (R-4.10) und Wischaktionen zeigen nur ausführbare Aktionen.
- **Prüfung:** `pruefseite.mjs`, Teil `menue` (`checkUnavailableItem`, RLB-125/T-13): blasser Punkt mit `disabled` und Unterzeile ‚Gesperrt‘, Fokus beim ersten verfügbaren
  Punkt, Antippen und Eingabetaste lösen nichts aus; Gegenprobe `punktNichtGesperrt` (ohne `disabled`) – rot.
- AD-Bean: keine, weil `openMenu` blasse Einträge schon kann (`disabled`, `sub`).

**RLB-125 – Kontextmenü am iPhone quer (R-4.2)** (Wortlaut und Muster freigegeben 22.11.2026, Sitzung 0153 – `arbeit/0153 RLB-125 Kontextmenue iPhone quer.md`).

- **Befund:** mit drei Punkten ist das Kontextmenü der Kachel 153 px hoch; am iPhone quer (852 × 393) sind zwischen Liste und Backup-Kachel 213 px frei, Kachel, Abstand
  und Menü brauchen 223 px. An der obersten und der letzten Kachel passte es weder darunter noch darüber, die Liste rückte und die Kachel rutschte unter die Kopfzeile.
- **`ui.js`, `placeAt` (Kontextmenü ohne Platz daneben):** passt das Menü weder darunter noch darüber und ist die Kachel mindestens doppelt so breit wie das Menü, steht es
  rechtsbündig auf der Kachel, oben bündig mit ihr bzw. ganz über der Backup-Kachel – die Liste bleibt stehen (wie neben der Kachel am iPad). Sonst wie bisher.
- **R-4.2** und **15.4** im freigegebenen Wortlaut.
- **Prüfung:** `kontextmenue.mjs` – `checkContextMenus` erkennt die Lage ‚rechtsbündig auf der Kachel‘, erlaubt sie nur, wenn das Menü weder darunter noch darüber passt,
  und verlangt dabei, dass die Liste beim Öffnen und Schließen stehen bleibt. Gegenprobe: ohne die neue Lage in `ui.js` meldet `kontextmenue-regeln (iPhone)` 40 Fehler.
- **Fehler behoben (gefunden im vollen Prüflauf, `ablauf-seitenleiste-position` mit Text 53, iPhone hoch):** mit drei Punkten ist das Kontextmenü bei Text 53 777 px
  hoch, frei sind 714 px. Die Liste rückte (Rückfall), beim erneuten Platzieren galt die schon hinausgerückte Kachel als ‚passt darunter‘ und das Menü stand bei −52 px;
  ohne dieses erneute Platzieren reichte es über die Backup-Kachel. Jetzt gilt ‚passt darunter bzw. darüber‘ nur an einer sichtbaren Kachel, und im Rückfall steht das
  Menü nie über dem oberen Rand und nie über der Backup-Kachel – ist es höher als der Platz, rollt sein Inhalt (R-4.5). R-4.2 und R-4.5 unverändert. Nachweis:
  `ablauf-seitenleiste-position` (Text 53) war mit dem bisherigen `ui.js` in Chromium rot (2 Fehler), jetzt grün in Chromium und WebKit.
- AD-Bean: keine, weil `placeAt` zu keiner AD-Bean gehört.

## 4.67.2 – 21.11.2026

AppDesign 4.67.2 · Designrichtlinie allgemein 4.67.2 · Zusammenarbeit allgemein 3.19.0 · Reiselogbuch 3.57.12 (Fassung 4.67.2)

**Korrektur P-118/F-1 – jede gedrückte Schaltfläche hebt sich und wird größer** (P-118/1 nicht ok, Nutzer 21.11.2026, Sitzung 0147; Variante B und Wortlaut R-3.6
freigegeben in 0147/0148 – `arbeit/0147 P-118 Muster.md`, `arbeit/0148 …` (Satz R-3.6); Bau bestätigt in Sitzung 0150).

- **`design.css`:** solange der Finger liegt, hebt sich **jede** Schaltfläche als helle Fläche mit Schatten und wird größer – 1,3-fach, höchstens aber 24 px breiter;
  vorher nur in den Leisten, alle übrigen wurden blass (35 %). Gefüllte Schaltflächen (Hauptaktion, Löschen) behalten ihre Farbe. ‚Bewegung reduzieren‘: nur Schatten.
  Lage und Ebene beim Heben nur mit `:where`, damit Schaltflächen mit eigener Lage (fest, absolut) sie behalten.
- **Ausnahme Auswahl-Kapsel (15.12):** ihre Schaltflächen (Smileys, Wetter) werden weiter nach 80 ms blass und heben sich nicht; ihr Anheben beim langen Drücken bleibt R-3.5.
- **`ui.js`:** `pressScale` setzt beim Berühren das Maß aus der Breite (`--press-scale` = min(1,3; (Breite + 24) / Breite)). `GROSS_SEL` bleibt auf die Leisten
  beschränkt: es steuert nur die Großanzeige ab AX1 (R-2.6), nicht das Heben – das Heben steckt in `design.css`.
- **R-3.6** im freigegebenen Wortlaut; Prüfung zusätzlich `katalog.mjs` – APD-140/Z-7.
- **Prüfungen:** `checkBeruehren` (`ablauf.mjs`) erwartet für jede Schaltfläche das Heben nach Variante B (Zweig `p118-pruefung`); `katalog.mjs` APD-140/Z-7 drückt
  `#bkMenu` und `#bkQ1` (rot gegen 4.67.1: blass), vorher in die Mitte gerollt (im iPhone quer standen sie halb unter dem Rand); in der App prüft `ablauf-beruehren`
  eine Schaltfläche außerhalb der Leisten (rot gegen 3.57.11).
- AD-Bean: keine, weil das Heben ein Grundstil von `design.css` und `ui.js` ist.

**Korrektur P-118/F-2 – ‚Schaltfläche‘ statt ‚Knopf‘** (Nutzer 21.11.2026, Sitzung 0147; Wortlaut freigegeben in Sitzung 0148).

- **Neue Regel** in Designrichtlinie 6 ‚Schaltfläche, nie ‚Knopf‘‘ mit **R-10.9**; Verweis in Zusammenarbeit 1 (3.19.0).
- **Prüfung `checkBegriffe`** (`doku.mjs`, im Vorlauf `doku-regeln`): meldet Datei und Zeile jedes ‚Knopf‘ bzw. ‚Knöpfe‘ in den lebenden Texten von AppDesign und App;
  ausgenommen Geschichte, `fassung/`, `arbeit/`, Namen im Code (`checkMehrKnopf`, `bk-knoepfe`), Dateinamen von Messungen und das Sperrwort in Anführungszeichen.
  Gegen 4.67.1 rot (362 Stellen); Gegenprobe `--gegenprobe begriffe` (`lauf.mjs`): Kommentar in `v4/ui.js`, Mehrzahl in der Designrichtlinie, Zusammensetzung im
  Katalog – je rot.
- **Umbenannt** mit Artikel und Endung (‚den Knopf‘ → ‚die Schaltfläche‘): Designrichtlinie, `v4/ui.js`, `v4/design.css`, Katalog (sichtbar: ‚Erste Schaltfläche‘,
  ‚Zweite Schaltfläche‘ in ‚Hervorgehobene Quelle‘), Prüfungen, Vorlage, Backlog; im Reiselogbuch `index.html` (Kommentare), PROMPT, Designrichtlinie, Prüfungen.
- **Nebenbei:** ältere Nummern ohne Elternnummer in `UEBERGABE.md`, zwei Arbeitsdateien und den Backlogs ergänzt (APD-78/S-1, S-2).
- AD-Bean: keine, weil sich nur Texte und Kommentare ändern.

## 4.67.1 – 21.11.2026

AppDesign 4.67.1 · Designrichtlinie allgemein 4.67.1 · Zusammenarbeit allgemein 3.18.0 · Reiselogbuch 3.57.11 (Fassung 4.67.1)

**Korrektur P-117/F-1 – Mehr-Knopf der Katalogseite rund** (P-117/1 nicht ok, Nutzer 21.11.2026, Sitzung 0147 – `arbeit/0147 P-117 Rueckmeldung.md`; Bau bestätigt
in Sitzung 0147).

- **Bean-Katalog:** der Mehr-Knopf auf ‚Hervorgehobene Quelle‘ (`#bkMenu`) ist ein runder Knopf (`.round`) statt der Kapselform der Grundschaltfläche (vorher 50 × 44).
- **Prüfung:** `hig.mjs` (R-3.1) meldet jede Icon-Schaltfläche, die für sich allein steht (nicht in Kapsel, Menü, Zeile, Kapsel Nach oben / Ans Ende oder Wischaktionen) und kein
  Kreis ist – gleiche Breite und Höhe, Radius mindestens die halbe Höhe; rot gegen 4.67.0 (`#bkMenu` 50 × 44), in der App grün. Vorher sah die Prüfung nur Knöpfe
  mit `border-radius: 50%` und die Kapsel mit einer Schaltfläche (P-115/F-1).
- AD-Bean: keine, weil nur die Katalogseite und eine Prüfung sich ändern.

**Korrektur P-117/F-2 – langes Drücken auf Schaltflächen markiert keinen Text** (P-117/1 und P-117/4 nicht ok, Nutzer 21.11.2026; Wortlaut R-3.6 freigegeben
21.11.2026, Sitzung 0147 – `arbeit/0147 P-117 Rueckmeldung.md`).

- **`design.css`:** `button` mit `-webkit-touch-callout: none` und `user-select: none` – gilt für alle Schaltflächen in App, Prüfseite und Katalog. Vorher markierte
  Safari im Katalog den Text von ‚Erster Knopf‘ und beim Kontextmenü einer Kachel der Wischaktionen die ganze Seite; in der App waren u. a. ‚Backup erstellen‘,
  ‚Abgleichen‘, ‚Ersetzen‘, ‚Abbrechen‘, ‚Abgleichbericht anzeigen‘, das Feld ‚Fazit‘ und ‚Reiselogbuch löschen‘ wählbar.
- **R-3.6:** ‚langes Drücken auf **Schaltflächen,** antippbare Zeilen, Kacheln, Leisten und die Smiley-Leiste markiert keinen Text und zeigt keine Lupe‘; Spalte
  ‚Prüfung‘ mit `hig.mjs` und `katalog.mjs`.
- **Prüfungen:** `hig.mjs` (R-3.6) – jede sichtbare Schaltfläche in jeder Ansicht: `user-select` des Elements mit dem Text und `-webkit-touch-callout` sind `none`
  (wie `safariHalten`); `katalog.mjs` APD-140/Z-6 – jede Schaltfläche und Kachel unter ‚Ausprobieren‘ jeder Bean im Safari-Modell (`safariHalten`). Beide rot gegen 4.67.0.
- AD-Bean: keine, weil `button` ein Grundstil von `design.css` ist, kein Baustein.

## 4.67.0 – 20.11.2026

AppDesign 4.67.0 · Designrichtlinie allgemein 4.67.0 · Zusammenarbeit allgemein 3.18.0 · Reiselogbuch 3.57.10 (Fassung 4.67.0)

**APD-136 Namen – ‚Anlegen‘ und Code englisch** (Wortlaut ‚Anlegen‘ freigegeben 20.11.2026, Sitzung 0144 – `arbeit/0144 Begriff Anlegen Wortlaut.md`; ‚Code englisch,
Texte deutsch‘ mit ‚Vorbild zuerst‘ und R-1.13 freigegeben, Namen entschieden 20.11.2026, Sitzung 0145 – `arbeit/0145 Namen nach Vorbild.md` Abschnitt 4,
`arbeit/0145 Code englisch Wortlaut.md` Abschnitt 2, `arbeit/0145 Brainstorming Namen.md` A bis F und Katalog; Bau bestätigt in Sitzung 0145).

- **Zusammenarbeit 1 (3.18.0):** neuer Punkt ‚Code englisch, Texte deutsch‘ – Namen im Code englisch, nach Vorbild (zuerst Web, dann Apple, JavaScript-Schreibweise),
  Texte deutsch; Prüfzeile ‚Selbstkontrolle; Namen der AD-Beans `checkBeans` (R-1.13)‘.
- **R-1.13 und Designrichtlinie 14, 15:** ‚Fabrik‘ → ‚Anlegen‘ (Regeltext, Spaltenkopf der Liste der AD-Beans, Abschnitt 14); Satz zur Kennung: englisch, der Name
  des Vorbilds, ohne Vorbild nach der Aufgabe (APD-136/A-1); Prüfung um die englischen Namen ergänzt.
- **AD-Bean `alert` ersetzt `hinweis`** (`ui.js`, `design.css`): `createAlert(dialog, { fitFileName })`, `open`, `showModal(title, message, { wide, action })`, `close()`,
  Ereignis `close`, `adAlert`; CSS `.ad-alert`, `-wide`, `-form`, `-head`, `-message`, `-buttons`, `-button`. `inform(…)` bleibt; Aussehen unverändert.
- **AD-Bean `swipeactions` – Schnittstelle englisch:** `createSwipeactions(list, { rows, actions })`, Eintrag `shortTitle`, `act({ sourceView })`, `openRow`, `metrics`
  (`buttonWidth`, `buttonHeight`, `gap`, `margin`, `openAt`, `overshootMax`, `overshootGrow`, `decideAfter`, `horizontal`), `close()`, `disconnect()`, Ereignis `toggle`
  mit `{ row, newState: 'open' | 'closed' }`; CSS `-host`, `-row`, `-actions`, `-action`, `-button`, `.destructive`, `-title`, `.wrap`. Verhalten unverändert; innere
  Namen bleiben (Zusammenarbeit 1).
- **Bean-Katalog:** Felder englisch (`id`, `area`, `since`, `section`, `abstract`, `create`, `properties`, `readOnly`, `methods`, `events`, `rules`, `history`, `howTo`,
  `demo(el, log)`, `catalogBean(…)`), `katalog/alert.js` statt `hinweis.js`, graue Zeile ‚Anlegen – die App nutzt nur Anlegen, Eigenschaften, Methoden und
  Ereignisse (R-1.13)‘.
- **`v4/schnittstelle.json`:** `createAlert` statt `createHinweis`, `adAlert` statt `adHinweis` (Teil `pruefungen`).
- **Prüfungen:** `checkBeans` (`tests/doku.mjs`) prüft neu, dass die Namen der Liste (Kennung, Anlegen, Eigenschaften, Nur lesen, Methoden, Ereignisse) keinen Umlaut,
  kein ß und kein Wort der Sperrliste deutscher Namen enthalten (auch als Teil in camelCase); Gegenprobe `PRUEF_GEGENPROBE=beans:englisch` (‚schliessen‘ in der
  ersten Zeile) → rot; Meldungen ‚Anlegen …‘ statt ‚Fabrik …‘, Katalogfelder englisch. Nachgeführt auf die neuen Namen: `ablauf.mjs` (`checkWischen`
  APD-30/W-1 bis W-101: `openRow`, `metrics`, `close()`, `disconnect()`, `toggle`, `shortTitle`, `sourceView`; `checkDateiname`, `checkHinweisBreite`), `hig.mjs`, `pruefe.mjs`,
  `lauf.mjs`, `backup.mjs`; im Reiselogbuch `ablauf-wischen`, `ablauf-abgleich`.
- AD-Bean: `alert` (neu, ersetzt `hinweis`) · `swipeactions` (neue Schnittstelle, englisch)

**APD-136 sourcehighlight – AD-Bean ‚Hervorgehobene Quelle‘** (Listenzeile und Testfall-Liste APD-136/S-1 bis S-13 freigegeben, APD-136/U-1 ja, 20.11.2026,
Sitzung 0145 – `arbeit/0145 APD-136 Bean sourcehighlight Vorschlag.md`).

- **`ui.js`:** neu `createSourcehighlight(root)` mit `sourceItem`, `heldItems`, `hold(item)`, `release(item)`, `refresh(root)`, Ereignis `change` (`{ item, highlighted }`);
  ui.js legt eine Bean für die Seite an (`adSourcehighlight`). Sie ersetzt `hold`, `release`, `markHeld`, `setOpener`, `markOpener` und `dlgOpener`; auch der Knopf
  des offenen Menüs, der Eintrag des Untermenüs und die Schaltfläche der Sprechblase sind gehaltene Quellen (APD-136/U-1); `liveAnchor` tönt über `refresh`.
  Eine Stelle wird erst frei, wenn sie weder Quelle noch gehalten ist. Aussehen: Klasse `on` (APD-136/E-2), kein eigenes CSS.
- **Liste der AD-Beans, Katalog:** Zeile `sourcehighlight` (Aktionen und Menüs); `katalog/sourcehighlight.js` (‚Hervorgehobene Quelle‘, Ausprobieren mit Fenster-Quelle,
  Halten, Neuaufbau und Menü); die geplante Bean `gedrueckt` ist im Katalog entfallen.
- **`v4/schnittstelle.json`:** `hold`, `release`, `markHeld`, `setOpener`, `markOpener` entfallen; `createSourcehighlight` und `adSourcehighlight` neu.
- **Vorlage und App** (APD-136/E-3) nutzen `adSourcehighlight.sourceItem = …`, `.hold`, `.release`, `.refresh()`.
- **Prüfungen:** Prüfseite Teil `fenster` – `checkSourcehighlight` (APD-136/S-9, S-10); Teil `menue` – offenes Menü: Mehr-Knopf in `heldItems` und blau, danach
  `heldItems` leer (APD-136/S-6); Gegenproben `pruefseite:quelleNichtGetoent` (S-9 rot) und `pruefseite:releaseGibtNichtFrei` (S-10 rot); S-11 `checkBeans` und
  `checkSchnittstelle`; APD-136/S-1 bis S-8, S-12, S-13 über die bestehenden Prüfungen und `katalog.mjs`.
- AD-Bean: `sourcehighlight` (neu)

**APD-143 – Liste bleibt beim Kontextmenü stehen (iPhone)** (Wortlaut R-4.2 und 15.4 und Testfall-Liste APD-143/L-1 bis L-10 freigegeben 20.11.2026, Sitzung 0144 –
`arbeit/APD-143 Wortlaut und Testfall-Liste.md`).

- **`ui.js` (`placeAt`):** ohne Platz neben der Kachel steht das Kontextmenü linksbündig darunter, reicht der Platz nicht, darüber (wie Apple, HIG Context menus
  ‚above or below‘); die Liste bleibt stehen, auch beim Schließen. Nur wenn das Menü auf keiner Seite ganz passt (z. B. große Schrift), rückt die Liste wie bisher.
  Abweichung von der HIG: die Reihenfolge der Einträge bleibt auch über der Kachel gleich.
- **R-4.2 und 15.4:** Wortlaut wie freigegeben.
- **Prüfungen:** `checkContextMenus` (`tests/kontextmenue.mjs`) – die Liste bleibt beim Öffnen und Schließen stehen, außer das Menü passt weder unter noch über die
  Kachel (APD-143/L-1, L-3, L-4, L-6); Prüfseite Teil `menue` – Kontextmenü der zweiten Kachel wächst und schrumpft zur Kachel (L-2, L-5 mit ‚Bewegung reduzieren‘),
  `checkContextMenus` in allen Ansichten; im Reiselogbuch `ablauf-seitenleiste-position` ‚unter oder über der Kachel‘ (APD-143/L-9). **Gegenprobe**
  `pruefseite:listeRueckt` (das alte Rollen) → rot: iPhone quer ‚APD-143/L-1 … die Liste rückt (Rollstand 0 → 8, Kachel 211 → 203 px)‘ und ‚APD-62/M-2
  Kontextmenü: schrumpft nicht zur Mitte der Schaltfläche‘ – genau der Befund aus 0144.
- AD-Bean: keine, weil das Kontextmenü (`openMenu`/`placeAt`) noch keine Bean ist

## 4.66.0 – 20.11.2026

AppDesign 4.66.0 · Designrichtlinie allgemein 4.66.0 · Zusammenarbeit allgemein 3.17.0 · Reiselogbuch 3.57.9 (Fassung 4.66.0)

**Korrektur P-115/F-1 – Mehr-Knopf des Bean-Katalogs rund** (P-115/5 nicht ok, Nutzer 20.11.2026, Sitzung 0143: der Knopf ‚…‘ oben in der Seitenleiste war oval
und erst nach dem Antippen rund; eigene Korrekturversion 4.65.1 abgelehnt, mit 4.66.0 zusammen).

- **`katalog/index.html`:** der Mehr-Knopf stand allein in einer Kapsel (`.grp`, 49 × 44 px – oval; rund war nur die Markierung 36 × 36 beim Antippen) und ist jetzt
  ein runder Knopf (`.round`, 44 × 44) wie ‚Seitenleiste ausblenden‘ daneben (R-3.1, R-3.2, Designrichtlinie 15.5: Kapsel nur für mehrere Schaltflächen).
- **Prüfungen:** `tests/hig.mjs` (Grundregeln nach jedem Schritt) meldet neu eine sichtbare Kapsel mit nur einer Icon-Schaltfläche (‚R-3.1 Kapsel mit nur einer
  Schaltfläche … ist kein Kreis‘) – gegen den veröffentlichten Katalog 4.65.0 rot (`bean-katalog`, ‚#sideMore Mehr‘ 50 × 44 px), danach grün in Chromium und
  WebKit; Gegenprobe `einzelkapsel` in `--gegenprobe masse` (`tests/pruefe.mjs`: in der App das `plus` der Kapsel der Seitenleiste ausgeblendet → `hig` rot).
  Dieselbe Lücke gesucht: Reiselogbuch `hig` (alle Ansichten, hell und dunkel) und `bausteine-pruefseite` mit der neuen Prüfung grün – nur der Katalog war betroffen.
- **Warum die Prüfung es übersah:** R-3.1 wurde nur an Schaltflächen mit `border-radius: 50%` und an der Markierung in Kapseln gemessen; die Kapsel selbst mit
  nur einer Schaltfläche nie.
- AD-Bean: keine, weil nur die Katalogseite und die Prüfungen geändert werden.

**APD-136 b1–b3 – AD-Beans: Hinweisfenster, Abgleich, Symbole** (geklärt in Sitzung 0142 – `arbeit/APD-136 Kandidaten 4.66.0 Vorschlag.md`, Testfall-Liste
APD-136/V-1 bis V-5; Bau bestätigt 20.11.2026 in Sitzung 0143).

- **b1 – CSS des Hinweisfensters unter `.ad-hinweis` (`ui.js`, `design.css`):** `createHinweis` setzt die Klasse `ad-hinweis` an das Fenster; Form, Kopf, Text,
  Knopfzeile und Knopf heißen `ad-hinweis-form`, `-kopf`, `-text`, `-knoepfe`, `-knopf`, das breite Fenster `ad-hinweis-breit` (vorher `#msg`, `.msg-text`,
  `.msg-btns`, `.wide`); die Regeln für `#msg` sind entfallen. **Aussehen unverändert** (APD-136/V-1): alle berechneten Stile und Positionen von Fenster, Form,
  Kopf, Titel, x, Inhalt, Text, Dateiname, Knopfzeile und Knopf gleich wie in 4.65.0 – 64 Fälle (Chromium und WebKit, 4 Ansichten, hell und dunkel; kurz,
  langer Dateiname, breit, mit Schaltfläche), ohne Konsolenfehler; `backup-regeln` (`checkHinweisBreite`) grün.
- **b2 – `createSync` mit Standardwert `` subAt = `${sub}At` ``:** die Vorlage und die Mindestseite der Prüfseite geben `subAt` nicht mehr an; das Reiselogbuch
  gibt weiter `dayAt` an.
- **b3 – `ic` mit unbekanntem Namen:** Konsolenfehler ‚ic: unbekanntes Symbol ‚…‘‘ und kein `svg` (vorher ein unsichtbares `svg` mit dem Text ‚undefined‘).
- **Prüfungen:** `checkBeans` (`tests/doku.mjs`) meldet neu CSS über die id des Elements, auf dem `ui.js` die Bean anlegt (`createHinweis(msg)` → `#msg`;
  APD-136/V-2, Gegenprobe `PRUEF_GEGENPROBE=beans:V-2` mit ‚#msg .msg-text‘ in `design.css` → rot). `checkWerte` (`tests/pruefseite.mjs`): Abgleich auf der
  Mindestseite ohne `subAt` grün (APD-136/V-3, Gegenprobe `subat` ohne Standardwert → R-9.4 rot); `ic('gibt-es-nicht')` ohne `svg` mit Konsolenfehler
  (APD-136/V-4); jeder Name in `ic('…')` in `ui.js`, Vorlage und App steht in `ICONS` (APD-136/V-5, Gegenprobe `iconname` mit `ic('gibtsnicht')` → rot).
  Nachgeführt auf die neuen Klassen: `hig.mjs` (R-6.3, Texte), `pruefe.mjs` und `lauf.mjs` (Gegenprobe der Grundregeln), `ablauf.mjs` (`checkDateiname`,
  `checkHinweisBreite` – Höchstbreite über `ad-hinweis-breit`), `backup.mjs`, `lauf-selbsttest.mjs` (Gegenprobe der Prüfseite mit 10 statt 8 Fällen);
  im Reiselogbuch `ablauf-abgleich`.
- **Katalog:** `katalog/hinweis.js` – Verlauf um 4.66.0 ergänzt.
- AD-Bean: `hinweis` (CSS unter `.ad-hinweis`, Schnittstelle unverändert); b2 und b3: keine, weil `createSync` und `ic` keine Beans sind.

## 4.65.0 – 19.11.2026

AppDesign 4.65.0 · Designrichtlinie allgemein 4.65.0 · Zusammenarbeit allgemein 3.17.0 · Reiselogbuch 3.57.8 (Fassung 4.65.0)

**APD-140 – Bean-Katalog** (Aufbau bestätigt 19.11.2026 in Sitzung 0139 – `arbeit/0139 APD-140 Bean-Katalog Vorschlag.md`; Muster entschieden in Sitzung 0141 –
`arbeit/0141 APD-140 Muster.md`, Variante A, geplante Beans grau, neues Symbol; Wortlaut R-1.13, 14 und 15 bestätigt und als allgemeine Regel festgehalten in
Sitzung 0142 – `arbeit/0142 APD-140 Wortlaut R-1.13.md`; Testfall-Liste `arbeit/APD-140 Testfall-Liste.md` APD-140/Z-1 bis Z-5).

- **Neu `katalog/`:** `index.html` – Split View wie die Apps (Seitenleiste ‚AD-Beans‘ nach Bereichen, geplante Beans `gedrueckt`, `field`, `decimal` grau und nicht
  antippbar, Fuß mit der Offline-Zeile; am iPhone die Startliste), Bean-Seite wie Einstellungen am iPad: Karte, Ausprobieren mit der echten Bean, Ereignisse,
  Regeln, Schnittstelle (erste Zeile ‚Anlegen (Fabrik)‘), Verlauf; Versionszeile im Mehr-Menü; lädt immer `v4/`. Je Bean eine Datei: `swipeactions.js`,
  `hinweis.js` (`katalogBean({…})`). Gegenüber dem Muster: nur Variante A; Fuß der Seitenleiste (R-1.5) und der Titel in der Leiste am iPhone (`updateBar`,
  R-2.2) ergänzt – beides meldeten die Grundregeln der neuen Prüfung.
- **`ui.js`:** neues Lucide-Symbol `hand` (lucide-static 1.76.0) für die Wischaktionen im Katalog.
- **Prüfungen:** `checkBeans` ruft neu `checkKatalog` (`tests/doku.mjs`): Liste der AD-Beans im Arbeitsstand ↔ `katalog/` – jede Bean hat ihre Datei, die
  `index.html` lädt, Kennung, Bereich, Fabrik, Eigenschaften, Nur lesen, Methoden, Ereignisse und Regeln wie in der Liste, keine Datei ohne Bean (APD-140/Z-1);
  Gegenprobe `PRUEF_GEGENPROBE=beans:katalog` (Datei der ersten Bean fehlt, Fabrik der zweiten weicht ab → 2 Meldungen, rot). Neu `tests/katalog.mjs`
  (APD-140/Z-2 bis Z-4) – in der App über die Hülle `bean-katalog.mjs`; mit absichtlich eingebautem Skriptfehler in `katalog/hinweis.js` rot (8 Meldungen).
- **Designrichtlinie 4.65.0:** R-1.13 (Katalogdatei je Bean, Spalte ‚Prüfung‘), 14 (Inhalt `katalog/`), 15 (Einleitung).
- **Doku:** `tests/README.md` (AppDesign und Reiselogbuch).
- AD-Bean: keine, weil der Katalog die Beans nur zeigt; `ui.js` bekommt nur das Symbol `hand`.

**APD-135 Paket 7 – APD-135/B-3.3 Schritt 1: Menü, Sprechblase, Fenster auf der Prüfseite** (Umfang und Testfall-Liste APD-135/Q-1 bis Q-10 bestätigt 19.11.2026 in
Sitzung 0142 – `arbeit/APD-135 Paket 7 Schritt 1 Vorschlag.md`).

- **Prüfungen (`tests/pruefseite.mjs`):** neue Teile auf der Vorlage mit neutralen Daten, alle 4 Ansichten, Grundregeln nach jedem Schritt –
  `menue` (`ablaufMenue`: Mehr der Kopfzeile und der Liste, Untermenü ‚Darstellung‘, Kontextmenü; `checkMehrKnopf`, `checkWachsen` mit Drehen am iPad,
  ‚Bewegung reduzieren‘ und nach der Großanzeige bei Text 28, `checkFokus`; APD-135/Q-1 bis Q-3), `sprechblase` (`ablaufSprechblase`: ‚Eintrag löschen‘ aus
  Mehr und Kontextmenü – wächst, Rest gesperrt, Fokus auf der Blase, daneben tippen ändert nichts, Esc = Abbrechen mit Fokus zurück, mit ‚Bewegung reduzieren‘
  nur Überblenden; APD-135/Q-4, Q-5), `fenster` (`ablaufFenster`: ‚Eintrag bearbeiten‘ – `checkDialogHead`, `checkFokus`, `checkFokusZurueck`; Q-6, Q-7). Laufzeit
  einzeln: `menue` 106 s / 109 s, `sprechblase` 30 s / 33 s, `fenster` 80 s / 81 s (Chromium / WebKit).
- **Gegenprobe vor dem Wegfall (APD-135/Q-9):** 4 neue Fehler in `GEGENPROBEN_PRUEFSEITE`, rot in beiden Browsern und in der bisherigen Prüfung der App:

  | Teil: eingeschleuster Fehler in `ui.js` | Prüfseite Chromium | Prüfseite WebKit | bisherige Prüfung der App (Chromium) |
  |---|---|---|---|
  | menue `mehrWaagrecht`: Mehr-Knopf kippt nicht | rot (20) | rot (20) | `ablauf-markierung-menues` rot (24) |
  | menue `menueWaechstNicht`: Menü wächst nicht | rot (77) | rot (77) | `ablauf-markierung-menues` rot (53) |
  | sprechblase `blaseWaechstNicht`: Sprechblase wächst nicht | rot (27) | rot (27) | `ablauf-markierung-menues` rot (16) |
  | fenster `haekchenGrau`: Häkchen nach Änderung nicht blau | rot (4) | rot (4) | `regeln-ablauf` rot (2) |

- **Wegfall in der App (APD-135/Q-10):** in `ablauf-markierung-menues` alle Aufrufe von `checkMehrKnopf` und `checkWachsen`; die zweite Schleife läuft nur
  noch in iPad quer mit ‚Bewegung reduzieren‘ (Drehen mit offenem Menü). Es bleiben Markierung, Inhalt der Menüs, Glas, Kontextmenü → Fenster.
- **Abweichungen vom Vorschlag:** APD-135/Q-3 ohne `checkFokusZurueck` (braucht ein Fenster, steht in Q-7); Q-4 mit drei eigenen kurzen Vergleichen (keine vorhandene
  Funktion prüft eine Sprechblase außerhalb eines Fensters); APD-135/Q-5 über `checkWachsen` und den Bewegungswächter (`checkRuhig` kennt keine Sprechblase).
- **Befunde (nicht geändert, Kandidaten fürs Backlog):** iPhone quer – beim Kontextmenü der zweiten Kachel rollt die Liste um 8 px und beim Schließen zurück
  (die Prüfung nimmt die oberste Kachel); WebKit der Prüfumgebung – nach `checkFokus` am Mehr der Kopfzeile und ‚Zurück‘ trägt am iPhone kein Element mehr
  `:focus-visible` (APD-135/Q-3 für die Startliste läuft dort auf einer eigenen Seite).
- **Doku:** `tests/README.md` (AppDesign und Reiselogbuch).

- AD-Bean: keine, weil nur Prüfungen dazukommen.

## 4.64.0 – 19.11.2026

AppDesign 4.64.0 · Designrichtlinie allgemein 4.64.0 · Zusammenarbeit allgemein 3.17.0 · Reiselogbuch 3.57.7 (Fassung 4.64.0)

**APD-138 – Dateiname am iPad in einer Zeile, AD-Bean `hinweis`** (Muster und Wortlaut R-10.8 bestätigt 19.11.2026 in Sitzung 0136; Schnittstelle, Listenzeile
und Absicherung bestätigt 19.11.2026 in Sitzung 0138 – `arbeit/0137 Vorschlag AD-Bean hinweis und Absicherung.md`; Testfall-Liste `arbeit/APD-138 Testfall-Liste.md`
APD-138/D-1 bis D-18; Sitzungen 0137 und 0138).

- **`ui.js`:** neu die AD-Bean `hinweis` – `createHinweis(fenster, { breiteNachDateiname = true })` auf `<dialog id="msg">`, `ui.js` legt sie einmal an
  (`adHinweis`), `inform(…)` bleibt der kurze Aufruf. Steht ein Dateiname (`.fname`) im Text, wird das Fenster am iPad so breit, dass er in einer Zeile steht
  – mindestens die Grundbreite von `#msg`, höchstens die von `#msg.wide`; neu berechnet bei jedem `resize`. Die Bean hebt die 90vw-Grenze von `dialog` auf wie
  `dialog.wide` (sonst blieb das Fenster bei Text 53 schmaler als die Höchstbreite).
- **Prüfungen:** `checkDateiname` misst Grund- und Höchstbreite (APD-138/D-1, D-2, D-7 bis D-9), neu `checkHinweisBreite` (APD-138/D-3 bis D-6, D-9, D-10, D-14,
  `tests/ablauf.mjs`); Schnittstellenliste mit `createHinweis` (Teil `app`) und `adHinweis` (Teil `pruefungen`).
- **Designrichtlinie 4.64.0:** R-10.8 (am iPad wächst das Fenster mit dem Dateinamen), Liste der AD-Beans (15) mit `hinweis`.
- **Absicherung ‚allgemein = AD-Bean‘ – Zusammenarbeit 3.17.0:** Kasten ‚Immer‘ und 0 Nr. 25; `veroeffentlichen.mjs` `los` bricht vor dem Prüflauf ab, wenn sich
  `ui.js` oder `design.css` (mehr als die Versionsstellen) ändern und ein Thema des CHANGELOG-Eintrags keine Zeile ‚AD-Bean: …‘ hat; `vorbereiten` erinnert
  in der Schlusszeile daran. Selbsttest APD-138/D-15 bis D-17, Gegenprobe D-18 (`VEROEFF_GEGENPROBE=adbean`).
- AD-Bean: `hinweis` (neu).

**APD-135 Paket 6 – Schnittstelle und Prüfseite** (Schritt 1: Umfang, Wortlaut und Testfall-Liste APD-135/S-1 bis S-15 bestätigt 19.11.2026 in Sitzung 0136 –
`arbeit/APD-135 Paket 6 Schritt 1 Vorschlag.md`; Sitzungen 0136 bis 0138. Schritt 2: Umfang, Wortlaut und Testfall-Liste APD-135/E-1 bis E-17 bestätigt
19.11.2026 in Sitzung 0139 – `arbeit/APD-135 Paket 6 Schritt 2 Vorschlag.md`; hier APD-135/B-3.1 und APD-135/B-3.2, Sitzungen 0139 und 0140).

- **Schnittstelle (APD-135/B-4.1):** neu `v4/schnittstelle.json` (Teile `app` und `pruefungen`) und `tests/schnittstelle.mjs` mit `checkSchnittstelle`
  (Zerleger `tests/schnittstelle-zerleger.mjs`); in der App `tests/schnittstelle-regeln.mjs` im Vorlauf von `lauf.mjs`, nur im ersten Browser;
  `schnittstelle.json` gehört zur festen Fassung (`tests/version.mjs`); `lauf-selbsttest` Fall APD-135/S-6.
- **`ui.js` (APD-135/B-4.2):** `placeDialogs` als letzter `resize`-Hörer in `ui.js` (die App ruft es nicht mehr), neu `markHeld(root)`, `setOpener`,
  `FX_SVG` (ⓧ einmal), ‚Bewegung reduzieren‘ einmal abgefragt (`bewegungRuhig`), `capNext` gestrichen, Kopf mit Verweis auf `schnittstelle.json`.
- **Prüfungen:** feste Fälle APD-135/S-8 (`ablauf-fenster`: Hinweisfenster verschoben, nach `resize` am Platz) und APD-135/S-9 (`backup-regeln`: Mehr-Knopf
  bleibt beim Neuaufbau der Seitenleiste blau); die Gegenproben APD-135/S-8 und APD-135/S-10 waren vorher gegen die vorhandenen Prüfungen grün.
- **`design.css`:** `.iconbtn` gestrichen (APD-135/J-28).
- **Designrichtlinie 4.64.0:** neu R-1.14, Verweis in 14, 15.1 ohne `.iconbtn`, 15.22 neu gefasst (APD-135/J-19: der Rückfall ohne Rollbereich wird gebraucht).
- **Doku:** `tests/README.md` (AppDesign und Reiselogbuch), AppDesign-`README.md`, `vorlage/index.html`.
- **Vorlage (APD-135/B-3.1, APD-135/U-45):** `vorlage/index.html` neu als kleine neutrale App ‚Neue App‘ mit Einträgen (`items`) und Unterpunkten (`sub`), gebaut wie das
  Reiselogbuch – Seitenleiste bzw. Startliste mit Backup-Kachel, Kopfzeile mit Teilen und Mehr, iPhone-Navigation, Rollbereich mit `data-day`, ‚Nach oben /
  Ans Ende‘, Mehr-Menü der Liste (Suchen, Backup, Darstellung, Messmodus, Versionszeile), Kontextmenü, rotes ‚Eintrag löschen‘ mit Sprechblase, Fenster
  ‚Eintrag bearbeiten‘ und ‚Unterpunkt n‘, Suche im Eintrag und in allen, Backup laden mit Abgleich; nur Namen aus `schnittstelle.json` (`APPEARANCES`,
  `setAppearance` fallen weg).
- **Prüfseite (APD-135/B-3.1, APD-135/U-32):** die Vorlage gehört zur festen Fassung (`fassung/X.Y.Z/vorlage/index.html`, `tests/version.mjs`); neu `tests/pruefseite.mjs` –
  `oeffneVorlage(p, { daten, fehler })` mit neutralen Daten (`neueapp.v1`), `ui.js` und `design.css` der eigenen Fassung über `p.route` (APD-135/E-3).
- **Mindestseite (APD-135/B-3.1):** `oeffneMindestseite(p, { fehler })` aus dem Text der Vorlage (`<head>`, `#dlg`, `#msg`, `ui.js`, Platzhalter und `sync`); ohne
  `#dlg` oder `#msg` ein Fehler (APD-135/E-4). Abweichung vom Vorschlag: `createSync` mit `subAt: 'subAt'` – ohne landen die Zeitpunkte der Unterpunkte
  unter dem Schlüssel ‚undefined‘ und der Abgleichbericht zeigt sie als Feld (R-9.4 rot).
- **`checkWerte` (APD-135/B-3.1, Gruppe A):** Version, Icons, leerer Zustand, Hilfen, Suche (`checkSearchWords`, `markWords`), Teilen (`outputCss`,
  `shareResultText`), Backup (`backupFileOf` → `readBackup`, `backupTileHtml`), Abgleich (`checkSync`) mit festen Beispielwerten (APD-135/E-5); dazu die
  Vorlage in allen vier Ansichten, hell und dunkel, leer und mit 60 Unterpunkten mit den Grundregeln, Menü, Fenster und Sprechblase (APD-135/E-2).
- **Hülle (APD-135/B-3.1):** im Reiselogbuch neu `tests/bausteine-pruefseite.mjs` (übergibt `playwright` und den Ausgabeordner), in `alle.mjs` mit Teil `werte`.
- **Gegenprobe (APD-135/B-3.1):** neu `--gegenprobe pruefseite` in `tests/lauf.mjs` – je Teil und je eingeschleustem Fehler seiner Bausteine ein Lauf, rot nur mit der
  Meldung dieses Bausteins (`GEGENPROBEN_PRUEFSEITE`, 8 Fehler für `werte`, APD-135/E-6; `lauf-selbsttest` APD-135/E-15). `checkSchnittstelle` prüft auch die
  Vorlage; eine Kopie mit `setAppearance` wird rot mit ‚R-1.14‘ (APD-135/E-1, gegen die alte Vorlage rot).
- **Texte (APD-135/B-3.1):** Designrichtlinie 14 (Inhalt, Feste Fassung, Prüfen), 17 Kopf ‚Prüfung‘, R-1.14 Spalte Prüfung; `tests/README.md` (Abschnitt ‚Prüfseite‘
  und Reiselogbuch), AppDesign-`README.md` (Vorlage).
- **Abläufe auf der Prüfseite (APD-135/B-3.2):** `tests/pruefseite.mjs` mit `ablaufMessung` (APD-27/F-1 bis F-12), `ablaufTitelBlase` (APD-101/L-1 bis L-12),
  `ablaufTitelOben` (APD-62/H-1 bis H-9, APD-109/C-1 bis C-9, APD-108/W-1 bis W-7), `ablaufSchichtOben` (APD-118/X-1 bis X-8 mit den 3 Messdateien) und
  `ablaufGrossanzeige` (APD-104/L-1 bis L-9) – dieselben Fälle wie bisher in der App, gegen die Vorlage mit neutralen Daten; in der Hülle der App die Teile
  `messung`, `titel-blase`, `titel-oben`, `schicht-oben`, `grossanzeige` (mit `werte` 6 Teile, APD-135/E-7 bis E-11). Abweichungen vom Vorschlag: die
  Fenstertitel der Vorlage passen bei Text 53 ganz hinein – die Prüfung verlängert für APD-101/L-1, L-3, L-4 den Titel und für APD-101/L-9 und APD-62/H-3
  den Inhalt (nur in der Prüfung, Vorlage unverändert); neutrale Gegenstücke statt Reiselogik; die Gegenprobe APD-127/B-10 bleibt in `ablauf-blatt` und
  `ablauf-feld-tastatur`; die Abläufe warten auf das `close`-Ereignis des Fensters (sonst baute die Vorlage die Seitenleiste mitten in APD-62/H-2 neu auf).
- **Gegenprobe vor dem Wegfall (APD-135/B-3.2, APD-135/E-12):** je Ablauf ein eingeschleuster Fehler in `--gegenprobe pruefseite` (zusammen 13 Fälle × 2 Browser =
  26 Läufe, alle rot). Derselbe Fehler war rot auf der Prüfseite, in der bisherigen Prüfdatei des Reiselogbuchs und in der neuen `ablauf-bausteine` (Chromium):

  | Ablauf | eingeschleuster Fehler in `ui.js` | Prüfseite | bisherige Prüfdatei | `ablauf-bausteine` |
  |---|---|---|---|---|
  | messung | Eingabetext statt Länge in der Messdatei | rot (9 Fehler) | `ablauf-messung` rot (9) | rot (2) |
  | titel-blase | keine Sprechblase am gekürzten Titel | rot (7) | `ablauf-titel-blase` rot (7) | rot (3) |
  | titel-oben | Hörer von ‚Titel antippen‘ am `window` statt am `document` | rot (10) | `ablauf-titel-oben` rot (10) | rot (4) |
  | schicht-oben | Sperrschicht schließt nicht beim Loslassen | rot (13) | `ablauf-schicht-oben` rot (13) | rot (4) |
  | grossanzeige | Loslassen löst den Knopf nicht aus | rot (42) | `ablauf-grossanzeige` rot (42) | rot (1) |

- **Doku (APD-135/B-3.2):** `tests/README.md` (Abschnitt ‚Prüfseite‘ mit den neuen Teilen). `ui.js`, `design.css`, Vorlage und `schnittstelle.json` unverändert.
- AD-Bean: keine, weil nur die Schnittstelle von `ui.js` und innere Bausteine; die gedrückten Schaltflächen (`markHeld`, `hold`, `release`, `setOpener`,
  `markOpener`) bekommen später eine eigene Bean `gedrueckt`, `FX_SVG` ist Kandidat für APD-136 (Nutzer 19.11.2026, Sitzung 0138).

## 4.63.0 – 19.11.2026

AppDesign 4.63.0 · Designrichtlinie allgemein 4.63.0 · Zusammenarbeit allgemein 3.16.0 · Reiselogbuch 3.57.6 (Fassung 4.63.0)

**APD-135 Paket 5 – Prüflauf und Prüfungen** (Wortlaut `arbeit/APD-135 Paket 5 Wortlaut.md`, bestätigt 19.11.2026 in Sitzung 0134; Testfall-Liste
`arbeit/APD-135 Paket 5 Testfall-Liste.md` APD-135/Z-1 bis Z-20; Sitzung 0135).

- **Lauf-Werkzeug `tests/lauf.mjs`:** zuerst der Vorlauf `doku-regeln` und `version-regeln`, rot bricht sofort ab (APD-135/Z-1 bis Z-4, APD-135/C-44; nicht in der
  Gegenprobe); die längsten zuerst, nie gemessene ganz vorne (APD-135/Z-5, APD-135/C-43); `doku-regeln` nur im ersten Browser (Z-3, C-37); die Ausgabe eines Wacklers bleibt in
  `tests/out/wackelt-<Name>[-<Teil>]-<Browser>.txt`, die Schlusszeile nennt die Datei (APD-135/Z-6, APD-135/C-68); `--abdeckung` je Teil (`PRUEF_TEIL`, `pruefung().abdeckung()`
  in `tests/pruefe.mjs`, APD-135/Z-7, APD-135/C-29).
- **`checkCatalog` (`tests/doku.mjs`):** eine Regelnummer zählt nur noch in einer Meldung (Zeichenkette, nicht im Kommentar) einer Prüfdatei, die im Prüflauf
  läuft – Namen aus `tests/alle.mjs` der App und alles, was sie einbinden (neu `zeichenketten`, `pruefdateien`; APD-135/Z-8 bis Z-10, APD-135/C-6); Gegenproben
  `schema:APD-135/Z-8` (Nummer nur im Kommentar) und `schema:APD-135/Z-9` (nur außerhalb des Prüflaufs).
- **Veröffentlichungs-Skript:** `los` startet vorher die Selbsttests der Werkzeuge, die sich seit `origin/main` geändert haben – `lauf-selbsttest`,
  `veroeffentlichen-selbsttest`, `messung` (APD-135/Z-11 bis Z-13, APD-135/C-47); `messung` läuft nicht mehr in jedem `los`.
- **Neu `checkFilterAlle` (`tests/ablauf.mjs`)** für R-7.9 (APD-135/Z-15, Z-16).
- **Zusammenarbeit 3.16.0:** 0 Nr. 2 (Vorlauf, die längsten zuerst, Ausgabe der Wackler), 0 Nr. 9 (Selbsttests in `los`).
- **Designrichtlinie 4.63.0:** 14 Messdateien nie umbenennen (APD-135/J-30, APD-135/L-31); 15.3 Filter nur mit Verweis; 17 Kopf `checkCatalog` (APD-135/C-6); R-5.1 mit Tausenderpunkt
  und ‚,00‘ (G-8 geht auf); neu **R-7.9** Filter auf ‚Alle‘ (ersetzt G-16); G-8 und G-16 vergeben (APD-135/W-48, APD-135/J-20).
- **Doku:** `tests/README.md` (AppDesign und Reiselogbuch), Kopfkommentare von `tests/lauf.mjs` und `tests/alle.mjs` der App (APD-135/C-41).
- **Behoben (alt seit 4.61.0):** der Selbsttest des Veröffentlichungs-Skripts war im Fall APD-5/E-1 rot – er ließ nach `vorbereiten` nur die Meldung zum CHANGELOG zu, nicht
  die noch fehlende Zeile der Versionsgeschichte (`checkVersionsgeschichte`, APD-135/M-2). Unbemerkt, weil kein Skript ihn startete (APD-135/C-47); ab jetzt startet
  `los` ihn bei jeder Änderung am Skript.

## 4.62.0 – 18.11.2026

AppDesign 4.62.0 · Designrichtlinie allgemein 4.62.0 · Zusammenarbeit allgemein 3.15.0 · Reiselogbuch 3.57.5 (Fassung 4.62.0)

**APD-135 Paket 4 – Doppeltext der Designrichtlinie** (Wortlaut `arbeit/APD-135 Paket 4 Wortlaut.md`, bestätigt 18.11.2026 in Sitzung 0132; Testfall-Liste
`arbeit/APD-135 Paket 4 Testfall-Liste.md` APD-135/V-1 bis V-9; Sitzung 0133).

- **Designrichtlinie 4.62.0:** Kopf ‚Aufbau‘ als Grundsatz – Abschnitte nennen nur Bau (Werte, Maße, Farben, technische Namen, Begründungen) und die Regelnummer
  (APD-135/W-49); 21 Absätze in 2, 3, 4, 7, 8, 10, 15.3, 15.4, 15.8, 15.10, 15.11, 15.17 und 16 wiederholen ihre Regel nicht mehr (APD-135/D-27 bis D-39).
  Der Katalog (17) und sein Kopf bleiben unverändert.
- **Reiselogbuch 3.57.5:** Designrichtlinie Reiselogbuch Abweichungen 1–3 und 21 Stellen im `PROMPT.md` nach demselben Grundsatz (APD-135/W-50),
  dazu der Rest von APD-135/W-51 im `PROMPT.md` (‚seit X.Y.Z‘ beim Wischen, ‚rechtsbündig‘ bei ‚🚶🏽‍♂️km‘).
- **Prüfung:** `arbeit/APD-135 Paket 4 pruefen.mjs` setzt die Blöcke wörtlich aus der Wortlaut-Datei ein und prüft je Stelle: alter Text weg, neuer genau einmal,
  jedes Code-Wort der Liste ‚bleibt‘ noch da, jede Regel der Überschrift genannt – vorher rot (46 alte, 0 neue), nachher grün; Gegenproben (Wert, Nummer) rot.
  `doku-regeln` grün, `--gegenprobe schema` 20 von 20 rot. Kein Code geändert.

## 4.61.0 – 18.11.2026

AppDesign 4.61.0 · Designrichtlinie allgemein 4.61.0 · Zusammenarbeit allgemein 3.15.0 · Reiselogbuch 3.57.4 (Fassung 4.61.0)

**APD-135 Pakete 1 und 3 – Konsolidierung 3** (Wortlaut `arbeit/APD-135 Pakete 1 und 3 Wortlaut.md`, bestätigt 17.11.2026 in Sitzung 0124, APD-135/W-57
in Sitzung 0127; Testfall-Liste `arbeit/APD-135 Pakete 1 und 3 Testfall-Liste.md` APD-135/M-1 bis M-9; Sitzung 0131).

- **Zusammenarbeit 3.15.0:** Kasten ‚Immer‘ mit Testfall-Liste (Nr. 1) und Startfrage nach dem Lagebild (Nr. 19); Fenster nur am Ende von Antworten, nach denen
  du etwas tun sollst; 0 Nr. 25 Korrekturversion mit Bau-Frage und AD-Bean klären (APD-135/W-5, W-57); Muster nur hell in 0 Nr. 6; Bau-Frage nennt die Stufe;
  Lagebild mit Nutzungsgrenze; CHANGELOG nur den neuesten Eintrag, Backlog bis ‚## Erledigt‘ lesen; Usertests nur im Backlog der App; Bericht an einer Stelle.
- **Designrichtlinie 4.61.0:** Regeln an den gebauten Stand (R-1.10, R-3.3, R-4.7, R-4.13, R-5.8, R-6.1, R-7.5), Glas-Leiste als bewusste Abweichung, Rand, Linien,
  Radien und Textstile, Mehr-Menü wie gebaut, geprüfte HIG-Punkte, Katalog mit Funktionsnamen und ohne Geschichte, ‚seit X.Y.Z‘ gestrichen.
- **Versionsgeschichten ausgelagert (APD-135/W-31):** `README - Zusammenarbeit Versionsgeschichte.md` (mit der Zuordnung alt → neu),
  `README - Designrichtlinie allgemein Versionsgeschichte.md`, `CLAUDE Versionsgeschichte.md` (AppDesign und Reiselogbuch); sie kommen nicht in die feste Fassung.
- **AppDesign-`CLAUDE.md` 2.13.0:** ‚Verpflichtend‘ nur noch Verweis auf den Kasten, Hinweise zur Prüfumgebung aus der Übergabe, ~75 min.
- **Backlog:** Abschnitt ‚3. Später‘, APD-62 auf ‚später‘ (APD-135/L-18).
- **Prüfungen:** neu `checkVersionsgeschichte` in `tests/doku.mjs` (APD-135/M-1 bis M-4, Gegenproben `schema:APD-135/M-1` bis `M-4`) – gegen 4.60.3 rot mit
  11 Meldungen (4 × APD-135/M-1, 4 × M-2, 2 × M-3, 1 × M-4); Kommentare in `tests/lauf.mjs`, `tests/README.md`, `tests/doku.mjs`, `tests/abgleich.mjs`, `tests/version.mjs`
  und `werkzeug/messung.mjs` berichtigt (APD-135/W-1, W-2, W-52). Nicht dabei: APD-135/W-19 (kommt mit Paket 2).

## 4.60.3 – 18.11.2026

AppDesign 4.60.3 · Designrichtlinie allgemein 4.60.3 · Zusammenarbeit allgemein 3.14.1 · Reiselogbuch 3.57.3 (Fassung 4.60.3)

**P-109/F-1, P-109/F-2 – Wischaktionen weich wie Notizen** (`ui.js` `createSwipeactions`, R-7.8, R-1.12, 15.4; Messung `arbeit/0130 P-109 Notizen Messung.md`,
Muster `arbeit/0130 P-109 Wischaktionen Muster.html`; Wortlaut und Testfall-Liste `arbeit/0130 P-109 Wortlaut.md` P-109/V-1 bis P-109/V-3, P-109/M-1 bis P-109/M-12,
bestätigt 18.11.2026; Sitzung 0130).

- **Feder wie Notizen (P-109/F-2):** die Kachel gleitet auf und zu mit einer Feder ohne Nachschwingen (ω = 12,6/s, Antwortzeit 0,5 s), unabhängig vom Weg; vorher
  schließen `ease-in-out` 0,25 s und nach einer Geste anteilig kürzer. Tippen auf eine andere Kachel brach das Schließen bisher sofort ab (`stoppe()` beim Antippen
  jeder Kachel) – jetzt hält nur die eigene Bewegung an.
- **Kapseln mit eigener Zeit (P-109/F-1):** jede erscheint, sobald die Kachel sie ganz freigibt, und wächst in 0,25 s aus ihrer Mitte (Deckkraft voll nach 0,1 s);
  sie vergeht beim Zurückwischen und Tippen auf die offene Kachel, sobald die Kachel sie erreicht, beim Schließen durch Tippen daneben, auf eine andere Kachel,
  Rollen oder `schliessen()` alle zugleich – je 0,23 s. ‚Bewegung reduzieren‘: Kachel ohne Gleiten, Kapseln blenden zu denselben Zeitpunkten nur ein und aus.
  Bild für Bild per `requestAnimationFrame` (nur transform und opacity), eine Uhr-Animation hält `document.getAnimations()` bis zum letzten Bild laufend.
- **Prüfungen** (`checkWischen`, `tests/ablauf.mjs`): neu APD-30/W-100 (Feder nach dem Loslassen), APD-30/W-101 (Kapsel mit eigener Zeit), APD-30/W-102 (Schließen:
  alle zugleich in 0,23 s, Feder); APD-30/W-83 und APD-30/W-91 entfallen (ersetzt durch APD-30/W-102 und APD-30/W-101); APD-30/W-81 und APD-30/W-82 prüfen die
  Reihenfolge. Gegen 4.60.2 rot an APD-30/W-100, APD-30/W-101 und APD-30/W-102 (alle Ansichten). Warum P-109/F-1 und P-109/F-2 durchrutschten: die Prüfungen
  maßen die Kapseln nur am Weg und die Dauer des Schließens gar nicht; das Tempo kam aus R-1.12 (gemessen an der Seitenleiste, nicht an den Wischaktionen).

## 4.60.2 – 18.11.2026

AppDesign 4.60.2 · Designrichtlinie allgemein 4.60.2 · Zusammenarbeit allgemein 3.14.1 · Reiselogbuch 3.57.2 (Fassung 4.60.2)

**P-108/F-1 bis P-108/F-4 – Wischaktionen wie in Notizen, gemessen** (`ui.js` `createSwipeactions`, `design.css`, R-7.8, 15.4, 15, 15.21, 16; Muster
`arbeit/0128 P-108 Wischaktionen Muster.html` Stand 2 und Messung `arbeit/0128 P-108 Notizen Messung.md`; Wortlaut und Testfall-Liste `arbeit/0129 P-108 Wortlaut.md`
P-108/V-1 bis P-108/V-6, P-108/M-1 bis P-108/M-12, bestätigt 18.11.2026; Sitzungen 0128 und 0129).

- **Erscheinen aus der Mitte (P-108/F-1):** jede Kapsel steht an ihrem Platz und wächst aus ihrer Mitte – ab dem Weg, an dem die Kachel die halbe Kapsel freigibt,
  bis auch der Abstand dahinter frei ist (Größe und Deckkraft gleichmäßig); zurück genau umgekehrt (P-108/F-4).
- **Kein Durchwischen (P-108/F-2, P-108/Q-2):** über die offene Breite hinaus folgt die Kachel nur mit Widerstand (höchstens 60 px), die Kapseln rücken anteilig mit
  und wachsen bis 6 %, Loslassen federt auf ‚offen‘; Eigenschaft `durchwischen`, Messzeile ‚wisch durch‘ und die rote Bahn entfallen.
- **Ein Abstand 11 pt (P-108/F-3):** Kachel–Kapsel, zwischen den Kapseln und rechts außen; offen bei zwei Aktionen 165 px; die Abstände wachsen mit der Textgröße.
  Kapsel 66 × 44 bleibt (HIG-Mindestgröße zum Antippen; Notizen 60 × 32).
- **Prüfungen:** APD-30/W-91 bis APD-30/W-94 in `checkWischen` (`tests/ablauf.mjs`; Schwelle, Mitte, Abstände, Überwischen, Zurückfedern), APD-30/W-95 in `checkBeans`
  (`tests/doku.mjs`: Eigenschaften der Liste = Parameter der Fabrik), APD-30/W-1 (165 px), APD-30/W-67 (kein ‚wisch durch‘), APD-30/W-76; APD-30/W-16 bis APD-30/W-19 entfallen. Gegen 4.60.1 rot
  (APD-30/W-1, APD-30/W-76, APD-30/W-91 bis APD-30/W-94), mit Behebung grün in Chromium und WebKit; Gegenproben APD-30/W-87, APD-30/W-88, APD-30/W-89 neu gefasst, neu APD-30/W-96 (Schwelle ab dem ersten Pixel),
  APD-30/W-97 (Abstand 8 px), APD-30/W-98 (kein Widerstand); APD-30/W-68 entfällt. Warum die Prüfung es nicht fand: `checkWischen` prüfte R-7.8 wie geschrieben – die Regel wich von Notizen ab (Erscheinen ab dem ersten Pixel, 8 px zwischen den Kapseln, Durchwischen); die Lücke lag in der Regel, nicht in der Prüfung (Sitzung 0128).

Testfälle P-109 (Schritt für Schritt, Zusammenarbeit allgemein 3.14.1). Link: https://g811141a.github.io/ReiseLogBuch/ – bitte in der
**App vom Home-Bildschirm**, zuerst die App ganz schließen und neu öffnen. Es wird nichts gelöscht: nie ‚Löschen‘ antippen. Zum Vergleich Notizen daneben öffnen.

**P-109/0 – Version prüfen**
1. Auf iPhone und iPad die App ganz schließen (vom unteren Rand nach oben wischen und wegschieben) und mit Netz neu öffnen.
2. In der Startliste (iPhone) bzw. Seitenleiste (iPad) ‚Reiselogbücher‘ oben auf ‚…‘ (Mehr) tippen.
3. Erwartet auf beiden Geräten: unten grau ‚Reiselogbuch · Version 3.57.2 · erstellt am … · AppDesign 4.60.2‘.

**P-109/1 – Aufwischen wie Notizen: ab halber Kapsel, aus der Mitte**
1. iPad quer: in der Seitenleiste ‚Reiselogbücher‘ eine Kachel langsam nach links wischen und auf die Kapseln rechts daneben achten.
2. Erwartet: zuerst ist nichts zu sehen; sobald etwa die halbe Kapsel frei ist, wächst rot ‚Löschen‘ aus ihrer Mitte und ist ganz da, wenn auch der Abstand daneben frei ist; danach erscheint ‚Einstellen‘ auf dieselbe Weise.
3. Loslassen, wenn die Kachel offen bleibt. Erwartet: beide Kapseln in voller Größe; die Abstände Kachel–‚Einstellen‘, ‚Einstellen‘–‚Löschen‘ und ‚Löschen‘–rechter Rand sind gleich groß.
4. Dasselbe am iPhone hoch in der Startliste. Erwartet: wie in 2 und 3.

**P-109/2 – Zurückwischen und Tippen: genau umgekehrt**
1. iPad quer: eine Kachel öffnen (nach links wischen, bis sie offen bleibt).
2. Die offene Kachel langsam nach rechts zurückwischen.
3. Erwartet: zuerst schrumpft ‚Einstellen‘ zu ihrer Mitte, bis sie weg ist, danach ‚Löschen‘; keine Kapsel ragt über den Rand der Seitenleiste.
4. Eine Kachel öffnen und auf die Kachel tippen. Erwartet: sie gleitet zurück, die Kapseln vergehen in derselben Reihenfolge (erst ‚Einstellen‘, dann ‚Löschen‘).
5. Dasselbe am iPhone hoch. Erwartet: wie in 3 und 4, nichts ragt über den rechten Bildrand.

**P-109/3 – Über die Kapseln hinaus: kein Durchwischen, Zurückfedern**
1. iPad quer: eine Kachel langsam nach links wischen und weit über die Kapseln hinaus weiterziehen, ohne loszulassen.
2. Erwartet: die Kachel geht nur noch wenig und schwer mit; die Kapseln rücken etwas mit und werden minimal größer; keine Kapsel wird langgezogen, keine verschwindet.
3. Loslassen. Erwartet: die Kachel federt auf ‚offen‘ zurück, beide Kapseln stehen da, es erscheint keine Sprechblase, nichts wird gelöscht.
4. Dasselbe am iPhone hoch und zum Vergleich in Notizen. Erwartet: wie in 2 und 3, Ablauf wie in Notizen.

**P-109/4 – Bewegung reduzieren: Kapseln blenden nur ein**
1. iPad und iPhone: Einstellungen › Bedienungshilfen › Bewegung › ‚Bewegung reduzieren‘ ein; App neu öffnen.
2. Eine Kachel langsam nach links wischen. Erwartet: die Kachel folgt dem Finger; die Kapseln stehen an ihrem Platz in voller Größe und blenden ab etwa der halben Kapsel nur ein – sie wachsen nicht und rücken nicht.
3. Weit darüber hinaus ziehen und loslassen. Erwartet: die Kapseln bleiben stehen, die Kachel federt auf ‚offen‘ zurück, keine Sprechblase.
4. ‚Bewegung reduzieren‘ wieder aus.

**P-109/5 – Größte Textgröße: Kapseln und Abstände größer**
1. iPad und iPhone: Einstellungen › Bedienungshilfen › Anzeige & Textgröße › Größerer Text ein, Regler ganz nach rechts; App neu öffnen.
2. Eine Kachel nach links wischen, bis sie offen bleibt.
3. Erwartet: die Kapseln samt Symbol und die Abstände dazwischen sind sichtbar größer als bei normaler Textgröße, die Wörter ganz zu lesen, nichts abgeschnitten, keine Kapsel ragt aus Seitenleiste oder Bild.
4. Textgröße wieder zurückstellen.

## 4.60.1 – 18.11.2026

AppDesign 4.60.1 · Designrichtlinie allgemein 4.60.1 · Zusammenarbeit allgemein 3.14.1 · Reiselogbuch 3.57.1 (Fassung 4.60.1)

**P-107/F-1 bis P-107/F-4 – Wischaktionen wie in Notizen** (`ui.js` `createSwipeactions`, `design.css`, R-7.8, 15.4, R-1.13; Befund und Wortlaut
`arbeit/0126 P-107 Fehler Befund und Wortlaut.md` P-107/V-1 bis P-107/V-3, bestätigt 18.11.2026; Testfall-Liste `arbeit/APD-30 Wischaktionen Testfall-Liste.md`
Nachtrag P-107, APD-30/W-81 bis W-90; Sitzung 0126).

- **Nacheinander von außen (P-107/F-1):** zuerst ‚Löschen‘ ganz außen – sie wächst aus dem frei werdenden Platz (0 → 100 %) und blendet ein –, die nächste erst,
  wenn sie ganz da ist; beim Zurückwischen und Gleiten genau umgekehrt (Zwischenbilder in `fahre`).
- **Nichts über den Platz hinaus (P-107/F-2):** jede Kapsel steht rechts bündig an ihrem Platz; nichts ragt mehr über Seitenleiste oder Bild.
- **‚Bewegung reduzieren‘ (P-107/F-3):** die Kapseln stehen an ihrem Platz in voller Größe und blenden nur ein und aus.
- **Textgröße (P-107/F-4):** Kapseln 66 × 44 mal `--fb` wie die Schaltflächen der Leisten, das Symbol wächst mit (`--k`).
- **Prüfungen:** APD-30/W-81 bis W-86 in `checkWischen` (`tests/ablauf.mjs`), Gegenproben W-87 bis W-90 (`wischenGegenprobe` jetzt auch für `v4/` und
  design.css); APD-30/W-7 angepasst. Gegen 4.60.0 rot, mit Behebung grün. Warum übersehen (Testfall-Liste, Nachtrag P-107): APD-30/W-7 verlangte das gleichzeitige
  Wachsen aus dem Muster (P-107/F-1); geprüft wurde nur die offene Lage, nie die Zwischenlagen, und der Kasten der Nachbildung schnitt ‚Löschen‘ ab (P-107/F-2); mit
  ‚Bewegung reduzieren‘ prüfte APD-30/W-7 nur die Größe, nicht die Lage (P-107/F-3); APD-30/W-57 verlangte nur ‚mindestens 66 × 44‘ (P-107/F-4).

**APD-137 – kein Fehlalarm ‚⚠ Modell‘ nach Hilfsagenten** (`werkzeug/messung.mjs`): die Anlage ‚model‘ der Hilfsagenten (`isSidechain`) zählt nicht mehr
als eingestelltes Modell; Prüfung in `tests/messung.mjs` (vorher rot, jetzt grün, Gegenprobe rot).

**APD-134 – Wackler `ablauf-markierung-menues` in WebKit** (Prüfung im Reiselogbuch): nach dem Drehen fehlte die Kachel unter Last kurz
(`boundingBox()` null); die Prüfung fasst bis 5 s nach. Lasttest 2 × 4 gleichzeitig in WebKit: 8 von 8 grün (Sitzung 0127; vorher je 1 von 8 rot).

Testfälle P-108 (Schritt für Schritt, Zusammenarbeit allgemein 3.14.1). Link: https://g811141a.github.io/ReiseLogBuch/ – bitte in der
**App vom Home-Bildschirm**, zuerst die App ganz schließen und neu öffnen. Es wird nichts gelöscht: nie ganz durchwischen, nie ‚Löschen‘ antippen.

**P-108/0 – Version prüfen**
1. Auf iPhone und iPad die App ganz schließen (vom unteren Rand nach oben wischen und wegschieben) und mit Netz neu öffnen.
2. In der Startliste (iPhone) bzw. Seitenleiste (iPad) ‚Reiselogbücher‘ oben auf ‚…‘ (Mehr) tippen.
3. Erwartet auf beiden Geräten: unten grau ‚Reiselogbuch · Version 3.57.1 · erstellt am … · AppDesign 4.60.1‘.

**P-108/1 – Aufwischen: Kapseln nacheinander von außen**
1. iPad quer: in der Seitenleiste ‚Reiselogbücher‘ eine Kachel langsam nach links wischen und dabei auf die Kapseln rechts daneben achten.
2. Erwartet: zuerst erscheint ganz außen rot ‚Löschen‘ – sie wächst aus dem frei werdenden Platz und blendet ein; erst wenn ‚Löschen‘ ganz da ist, erscheint ‚Einstellen‘ auf dieselbe Weise.
3. Loslassen, wenn die Kachel offen bleibt. Erwartet: beide Kapseln stehen in voller Größe nebeneinander.
4. Dasselbe am iPhone hoch in der Startliste. Erwartet: wie in 2 und 3.

**P-108/2 – Zurückwischen umgekehrt, nichts über die Seitenleiste**
1. iPad quer: eine Kachel öffnen (nach links wischen, bis sie offen bleibt).
2. Die offene Kachel langsam nach rechts zurückwischen.
3. Erwartet: zuerst wird ‚Einstellen‘ kleiner und blasser, bis sie weg ist, danach ‚Löschen‘; keine Kapsel rückt dabei nach rechts über den Rand der Seitenleiste hinaus.
4. Eine Kachel öffnen und auf die Kachel tippen. Erwartet: sie gleitet zurück, die Kapseln vergehen in derselben Reihenfolge (erst ‚Einstellen‘, dann ‚Löschen‘), nichts ragt über die Seitenleiste.
5. Dasselbe am iPhone hoch. Erwartet: wie in 3 und 4, nichts ragt über den rechten Bildrand.

**P-108/3 – Bewegung reduzieren: Kapseln blenden nur ein**
1. iPad und iPhone: Einstellungen › Bedienungshilfen › Bewegung › ‚Bewegung reduzieren‘ ein; App neu öffnen.
2. Eine Kachel langsam nach links wischen. Erwartet: die Kachel folgt dem Finger; die Kapseln stehen an ihrem Platz in voller Größe und blenden nur ein – sie wachsen nicht und rücken nicht herein.
3. Langsam zurückwischen. Erwartet: die Kapseln blenden nur aus, ohne kleiner zu werden oder zu rücken.
4. ‚Bewegung reduzieren‘ wieder aus.

**P-108/4 – Größte Textgröße: Kapseln größer**
1. iPad und iPhone: Einstellungen › Bedienungshilfen › Anzeige & Textgröße › Größerer Text ein, Regler ganz nach rechts; App neu öffnen.
2. Eine Kachel nach links wischen, bis sie offen bleibt.
3. Erwartet: die Kapseln ‚Einstellen‘ und ‚Löschen‘ samt Symbol sind sichtbar größer als bei normaler Textgröße (etwa so groß wie die runden Schaltflächen oben), die Wörter ganz zu lesen, nichts abgeschnitten, keine Kapsel ragt aus Seitenleiste oder Bild.
4. Textgröße wieder zurückstellen.

## 4.60.0 – 17.11.2026

AppDesign 4.60.0 · Designrichtlinie allgemein 4.60.0 · Zusammenarbeit allgemein 3.14.1 · Reiselogbuch 3.57.0 (Fassung 4.60.0)

**APD-30 – Wischaktionen der Kacheln und sperrende Sprechblase** (`ui.js`, `design.css`, R-7.8, R-1.4; Wortlaut `arbeit/APD-30 Wischaktionen Wortlaut.md`
APD-30/V-1 bis V-11, `arbeit/0125 Bau 4.60.0 Zwischenstand.md` APD-30/V-12, V-13; Testfall-Liste `arbeit/APD-30 Wischaktionen Testfall-Liste.md`
APD-30/D-1 bis D-11, W-1 bis W-80; Sitzungen 0117 und 0125).

- **Wischaktionen:** Wischen nach links auf einer Kachel der zentralen Liste zeigt rechts neben ihr die Aktionen des Kontextmenüs als Kapseln 66 × 44 mit
  Symbol und Wort darunter – ‚Löschen‘ rot und ganz außen. Offen bei halber Aktionsbreite (bei zwei Aktionen 162 px), sonst federt die Kachel zurück; beim
  Zurückwischen werden die Kapseln kleiner und blasser; Durchwischen über 60 % fragt mit der Sprechblase, die aus der roten Kapsel wächst.
- **Schließen (APD-30/V-12, Entscheidung des Nutzers 17.11.2026):** Tippen auf die Kachel oder daneben in der Liste schließt sie, ohne etwas auszulösen;
  Schaltflächen außerhalb der Liste – auch panel-left, plus und Mehr im Kopf der Liste – wirken sofort und schließen sie dabei (APD-30/W-42).
- **Sprechblase graut ein und sperrt** (alle Abfragen, `choosePop`): alles daneben Schwarz 20 %, daneben tippen ändert nichts; Esc bzw. ⌘. = ‚Abbrechen‘.
- **Prüfungen:** neu `checkWischen` in `tests/ablauf.mjs` (mit APD-30/W-42 iPad: panel-left bei offener Kachel blendet die Seitenleiste beim ersten Tipp aus,
  beim Einblenden sind alle Kacheln zu; APD-30/W-43: Mehr im Kopf öffnet das Menü sofort; W-5: Tipp auf eine andere Kachel bzw. Fläche in der Liste schließt nur);
  Prüfungen mit ‚daneben tippen bricht ab‘ auf ‚ändert nichts‘ umgestellt; `checkNavigation` APD-68/Q-2 (nach links auf der Seitenleiste ist auf einer Kachel
  ein Durchwischen – die Prüfung bricht die Sprechblase ab, die Seitenleiste bleibt); Gegenproben APD-30/W-68 und W-80.

**APD-136 – AD-Beans** (R-1.13; Wortlaut `arbeit/0125 APD-136 Wortlaut allgemeine Regel.md` APD-136/V-1 bis V-4; Sitzung 0125): allgemeine Elemente, die
neu entstehen oder umgebaut werden, sind gekapselte Bausteine mit Fabrik, Eigenschaften, Methoden und Ereignissen und eigenem CSS unter `.ad-<kennung>…`.
Erste Bean `swipeactions` (`createSwipeactions`); Liste der AD-Beans in Designrichtlinie 15, Schnittstelle in 14. Prüfung neu `checkBeans` in `tests/doku.mjs`.
Bestehende Elemente werden erst mit APD-135 Paket 6 und 7 umgebaut.

**APD-133 – Designrichtlinie 13 ‚Neue Fenstergröße vor `resize`‘** (Wortlaut `arbeit/APD-133 Wortlaut Designrichtlinie 13.md` APD-133/V-1): der Befund aus
4.59.3 steht jetzt in der Richtlinie (nur Text).

Testfälle P-107 (Schritt für Schritt, Zusammenarbeit allgemein 3.14.1). Link: https://g811141a.github.io/ReiseLogBuch/ – bitte in der
**App vom Home-Bildschirm**, zuerst die App ganz schließen und neu öffnen. Bei allen Fällen mit der Sprechblase zum Schluss ‚Abbrechen‘ tippen –
dann wird nichts gelöscht.

**P-107/0 – Version prüfen**
1. Auf iPhone und iPad die App ganz schließen (vom unteren Rand nach oben wischen und wegschieben) und mit Netz neu öffnen.
2. In der Startliste (iPhone) bzw. Seitenleiste (iPad) ‚Reiselogbücher‘ oben auf ‚…‘ (Mehr) tippen.
3. Erwartet auf beiden Geräten: unten grau ‚Reiselogbuch · Version 3.57.0 · erstellt am … · AppDesign 4.60.0‘.

**P-107/1 – Wischgefühl**
1. iPad quer, dann hoch: in der Seitenleiste ‚Reiselogbücher‘ eine Kachel langsam nach links wischen und dabei den Finger hin und her bewegen.
2. Erwartet: die Kachel folgt dem Finger ohne Ruckeln; rechts daneben erscheinen zwei Kapseln mit dem Wort darunter, ‚Einstellen‘ und ganz außen rot ‚Löschen‘.
3. Etwa eine Fingerbreite weit wischen und loslassen. Erwartet: die Kachel rastet weich ein und bleibt offen, vom Titel ist links noch ein Teil zu sehen.
4. Dasselbe am iPhone hoch und quer in der Startliste. Erwartet: wie in 2 und 3.

**P-107/2 – Rollen gegen Wischen**
1. iPad und iPhone, Liste ‚Reiselogbücher‘ mit mehreren Kacheln: auf einer Kachel senkrecht nach oben wischen. Erwartet: die Liste rollt, keine Kachel bewegt sich seitlich.
2. Schräg wischen, mehr nach unten als nach links. Erwartet: die Liste rollt, keine Kachel öffnet.
3. Schräg wischen, deutlich mehr nach links als nach unten. Erwartet: die Kachel folgt dem Finger, die Liste rollt nicht.

**P-107/3 – Durchwischen fragt, alles daneben ist eingegraut**
1. iPad und iPhone: eine Kachel in einem Zug weit nach links ziehen (über mehr als die halbe Kachel) und noch nicht loslassen.
2. Erwartet: die rote Kapsel ‚Löschen‘ wird breit, ‚Einstellen‘ weicht.
3. Loslassen. Erwartet: aus der roten Kapsel wächst die Sprechblase ‚‚<Titel>‘ mit allen Einträgen löschen? Das kann nicht rückgängig gemacht werden. Tipp: Vorher
   ein Backup erstellen.‘ mit ‚Reiselogbuch löschen‘ (rot) und ‚Abbrechen‘; alles daneben ist leicht eingegraut, die Kachel bleibt offen.
4. Daneben tippen (auf eine andere Kachel, den Kopf, den Inhalt). Erwartet: nichts geschieht, die Sprechblase bleibt.
5. ‚Abbrechen‘ tippen. Erwartet: die Sprechblase ist weg, das Grau ist weg, die Kachel gleitet zurück, das Reiselogbuch ist noch da.

**P-107/4 – Zurückwischen: Kapseln werden kleiner und blasser**
1. iPad und iPhone: eine Kachel nach links wischen, bis sie offen bleibt.
2. Die offene Kachel langsam nach rechts zurückwischen.
3. Erwartet: die Kapseln ‚Einstellen‘ und ‚Löschen‘ werden dabei kleiner und blasser; ist die Kachel geschlossen, ist keine Kapsel mehr zu sehen.

**P-107/5 – Hereinwischen der Seitenleiste und Zurückwischen wie bisher**
1. iPad quer oder hoch: die Seitenleiste mit panel-left ausblenden, dann im Reiselogbuch von irgendwo nach rechts wischen.
2. Erwartet: die Seitenleiste ‚Reiselogbücher‘ kommt herein wie bisher, keine Kachel ist offen.
3. iPhone: ein Reiselogbuch öffnen und im Inhalt nach rechts wischen. Erwartet: zurück zur Startliste wie bisher, keine Kachel ist offen.

**P-107/6 – Kontextmenü wie bisher**
1. iPad und iPhone: eine Kachel ohne zu wischen etwa eine halbe Sekunde drücken.
2. Erwartet: das Kontextmenü mit ‚Reiselogbuch einstellen‘ und ‚Reiselogbuch löschen‘ (rot) wie bisher, die Kachel ist blau getönt und nicht verschoben.
3. Daneben tippen. Erwartet: das Menü schließt, sonst geschieht nichts.

**P-107/7 – VoiceOver**
1. iPad und iPhone: VoiceOver einschalten (Einstellungen › Bedienungshilfen › VoiceOver).
2. In der Liste ‚Reiselogbücher‘ mit einem Finger nach rechts wischen, von Kachel zu Kachel. Erwartet: jede Kachel wird einzeln angesagt (Titel, Zeitraum, Zustand), keine
   Kapsel ‚Einstellen‘ oder ‚Löschen‘ dazwischen.
3. Auf einer Kachel doppeltippen und beim zweiten Tippen halten. Erwartet: das Kontextmenü mit ‚Reiselogbuch einstellen‘ und ‚Reiselogbuch löschen‘ wird angesagt.
4. Das Menü schließen (mit zwei Fingern ein ‚Z‘ zeichnen), VoiceOver wieder ausschalten.

**P-107/8 – Bewegung reduzieren**
1. iPad und iPhone: Einstellungen › Bedienungshilfen › Bewegung › ‚Bewegung reduzieren‘ ein; App neu öffnen.
2. Eine Kachel nach links wischen. Erwartet: die Kachel folgt weiter dem Finger; die Kapseln blenden nur ein, ohne zu wachsen.
3. Loslassen bzw. auf die Kachel tippen. Erwartet: die Kachel steht sofort offen bzw. sofort wieder an ihrem Platz, ohne Gleiten.
4. ‚Bewegung reduzieren‘ wieder aus.

**P-107/9 – Größte Textgröße**
1. iPad und iPhone: Einstellungen › Bedienungshilfen › Anzeige & Textgröße › Größerer Text ein, Regler ganz nach rechts; App neu öffnen.
2. Eine Kachel nach links wischen, bis sie offen bleibt.
3. Erwartet: die Wörter ‚Einstellen‘ und ‚Löschen‘ sind größer und ganz zu lesen, nichts ist abgeschnitten oder überlappt, keine Kapsel ragt aus dem Bild.
4. Textgröße wieder zurückstellen.

**P-107/10 – Dunkel**
1. iPad und iPhone: Mehr (‚…‘) der Liste ‚Reiselogbücher‘ › ‚Darstellung ›‘ › ‚Dunkel‘.
2. Eine Kachel nach links wischen, bis sie offen bleibt. Erwartet: ‚Löschen‘ rot wie andere rote Schaltflächen, ‚Einstellen‘ wie runde Schaltflächen, beide Wörter gut lesbar.
3. ‚Löschen‘ antippen. Erwartet: die Sprechblase ‚‚<Titel>‘ mit allen Einträgen löschen? …‘; das Eingrauen daneben ist auch dunkel zu sehen.
4. ‚Abbrechen‘ tippen, Darstellung wieder wie vorher (‚Automatisch‘).

## 4.59.3 – 15.11.2026

AppDesign 4.59.3 · Designrichtlinie allgemein 4.59.3 · Zusammenarbeit allgemein 3.14.1 · Reiselogbuch 3.56.3 (Fassung 4.59.3)

**APD-133 – nach dem Drehen steht der Inhalt am Ende** (`ui.js`, R-8.1; Befund und Testfall-Liste `arbeit/APD-133 Befund Drehen.md`, APD-133/B-1 bis B-6; Sitzung 0119).

- **Ursache:** das Fenster kann die neue Größe schon haben, bevor das Ereignis `resize` dafür ankommt (gemessen im WebKit der Prüfumgebung unter Last,
  rund 200 ms). Lief das von der Zwischengröße geplante `restoreTop` in dieser Lücke, galt das Drehen als erledigt. Baute die App danach um
  (Kästen ↔ Tabelle) und rutschte der Rollbereich ans Ende, überschrieb `rememberTop` das Gedächtnis mit ‚ganz am Ende‘.
- **Korrektur:** `ui.js` merkt sich die zuletzt mit `resize` gemeldete Größe (`keepMeldW`, `keepMeldH`); `restoreTop` übernimmt nur diese. Bis das
  `resize` da ist, gilt das Fenster als gedreht und das Gedächtnis bleibt gesperrt; das `resize` plant das Wiederherstellen dann selbst.
- **Prüfung:** neu im Reiselogbuch `tests/ablauf-drehen-luecke.mjs` (Lücke fest nachgebildet; Chromium und WebKit grün, gegen 4.59.2 beide rot).
- **Warum die Prüfung es übersah:** sie übersah es nicht – `ablauf-seitenleiste-hoch` (APD-97/L-6) war unter Last rot und galt als Wackler (0111, 0118).
- **Am Gerät:** nie gemeldet; ob die Lücke dort auftritt, ist nicht gemessen.

**APD-85 Teil 6 – Wackler in WebKit beheben** (nur Prüfungen; Befund und Testfall-Liste `arbeit/APD-85 Teil 6 Befund und Testfall-Liste.md`, APD-85/F-1 bis F-8).

- **`tests/ablauf.mjs` – neu `langDruecken(p, ziel, { ms, offen, mitte, max })`:** drückt, hält, lässt los und wartet auf die Endlage – kein angehobener
  Eintrag (`.hebt`), keine laufende Bewegung, mindestens 350 ms und zwei Bildwechsel nach dem Loslassen (dann richtet `ui.js` das Menü neu aus), das
  Erwartete zweimal hintereinander an derselben Stelle. Nach 10 s kommt die Meldung mit den Maßen – ein echter Fehler bleibt sichtbar. Dazu `menueZu(p)`.
- **`tests/pruefe.mjs` – `ruhe()` meldet:** Rückgabe null oder ‚Seite nicht zur Ruhe gekommen (zuletzt: …)‘; `hig.mjs` – `measure` meldet das und misst
  dann nicht, statt Zwischenmaße als Regelverstöße zu melden (APD-85/B-4). Selbsttest in `tests/lauf-selbsttest.mjs` (APD-85/F-5, mit Gegenprobe).
- **Nicht gemacht:** die Gegenprobe APD-85/F-4 (Menü absichtlich 6 px verschoben) und der Lastnachweis APD-85/F-7 und F-8 (4 Runden mit 8 Browsern) liefen in dieser Sitzung nicht; der volle Prüflauf zeigt, ob die
  Prüfungen noch wackeln.

**APD-132 – `checkSchema` lässt die Nummer allein zu** (nur Prüfung): steht dieselbe Liste in der Zeile davor mit Elternnummer (‚APD-54/T-1 bis T-9‘),
genügt die Nummer allein, wie Zusammenarbeit 2.4 es sagt – bisher meldete `doku.mjs` für die Buchstaben A, T, E und N ‚alte Nummer‘. Gegenprobe
`schema:APD-78/S-2` (Nummer ohne Elternnummer) bleibt rot.

**APD-131 – Reste aus 0106, Texte nachgeführt** (Wortlaut `arbeit/APD-131 Reste aus 0106 Wortlaut.md`, APD-131/V-1 bis V-4 bestätigt).

- **Designrichtlinie 15.11:** VoiceOver nennt das ⓧ ‚Eingabe löschen‘ und das Rückgängig ‚Löschen widerrufen‘ (so schon im Code).
- **Designrichtlinie 16:** neue bewusste Abweichung ‚Cursor am Ende beim Aktivieren eines Felds‘ (R-5.11).
- **`tests/README.md`:** `checkGleiten`, `checkAufzaehlung`, `checkDateiname`, `textGroesseSetzen`, `kopfVerlauf`, dazu `langDruecken`, `menueZu`.
- Reiselogbuch: `PROMPT.md` und `tests/README.md` (siehe dort).

**APD-54 – Fremden Text bereinigen** (Befund und Testfall-Liste `arbeit/APD-54 Befund und Testfall-Liste.md`; keine allgemeine Regel): die Bausteine in
`ui.js` bereinigen schon (Menüs, Hinweisfenster-Titel, Dateiname); behoben wird im Reiselogbuch 3.56.3. `ui.js` und `design.css` ändern sich nur an der
Versionsstelle.

Testfälle P-106 (Schritt für Schritt, Zusammenarbeit allgemein 3.14.1). Link: https://g811141a.github.io/ReiseLogBuch/ – bitte in der
**App vom Home-Bildschirm**, zuerst die App ganz schließen und neu öffnen.

**P-106/0 – Version prüfen**
1. Auf iPhone und iPad die App ganz schließen (vom unteren Rand nach oben wischen und wegschieben) und mit Netz neu öffnen.
2. In der Startliste (iPhone) bzw. Seitenleiste (iPad) ‚Reiselogbücher‘ oben auf ‚…‘ (Mehr) tippen.
3. Erwartet auf beiden Geräten: unten grau ‚Reiselogbuch · Version 3.56.3 · erstellt am … · AppDesign 4.59.3‘.

**P-106/1 – Smileys der Schnellauswahl sind noch da**
1. iPhone oder iPad: ein Reiselogbuch öffnen und einen Tag antippen (Tageserfassung).
2. Die Smiley-Leisten unter ‚Wie war was?‘ und unter ‚Essen und Trinken‘ ansehen. Erwartet: dieselben Smileys wie vor der neuen Version, deine häufigsten zuerst.
3. Einen Smiley antippen. Erwartet: er steht im Textfeld darunter.

## 4.59.2 – 14.11.2026

AppDesign 4.59.2 · Designrichtlinie allgemein 4.59.2 · Zusammenarbeit allgemein 3.13.1 · Reiselogbuch 3.56.2 (Fassung 4.59.2)

**APD-129 Teil 2 Korrektur: iPhone – Bild springt nach dem Zurückdrehen nach oben** – deine Rückmeldung zu P-104 (/1, /2, /3 nicht ok, Sitzung 0113),
Messung `arbeit/APD-129/messung-2026-11-14-2137.txt`, Befund und Testfall-Liste `arbeit/APD-129 Teil 2 Befund und Testfall-Liste.md` (APD-129/M-10 bis M-18,
Vorschlag A + B bestätigt), Wortlaut `arbeit/APD-129 Teil 2 Wortlaut.md` (APD-129/W-1).

- **`ui.js` – Teil A `randOben()` (R-8.1, R-4.6):** nach der Meldung 812 bleibt `env(safe-area-inset-top)` am iPhone vom Home-Bildschirm noch 250–300 ms
  auf 62. Ist das Fenster hoch und niedriger als der Bildschirm, setzt `ui.js` `--safe-top: 0px` am Element `html` (sonst entfernt) und stellt bei einer
  Änderung das Blatt sofort neu (`placeDialogs`). Quer, am iPad und in Safari gilt `env(…)`. Zurückgenommen wird nur der eigene Wert – eine andere
  Angabe am Element bleibt (im ersten Prüflauf nahm `randOben` die Gerätewerte der Prüfung R-1.7 in `hig.mjs` weg, `hig` war rot).
- **`ui.js` – Teil B `drehRestWeg()`:** die Verschiebung um die Statusleiste nach dem Drehen (4.59.1) wird jetzt schon im ersten `resize`-Hörer
  zurückgestellt, nicht erst mit der nächsten Meldung; `placeDialogs` ruft beide.
- **Safari-Modell (`tests/safari.mjs`):** `safeOben(p, px)` (oberer Rand, der nachhinkt; die Prüfumgebung kennt keine sicheren Ränder), `RAND_NACH`
  280 ms, `safariDrehenHoch(p, { rand, bilder })` mit Home-Bildschirm und Bildschirmhöhe; die sichtbare Höhe meldet das Modell beim Drehen ohne Tastatur
  jetzt schon im `resize` des Fensters, wie gemessen (Zeilen 266–271) – vorher blieb sie in Chromium bis zur nächsten Meldung auf der Höhe von quer.
- **Warum die Prüfung ihn übersah:** die Prüfumgebung kennt keine sicheren Ränder (`env(…)` ist 0), und die Prüfung sah nur den Stand nach dem Drehen.
- **Prüfung im Reiselogbuch:** `ablauf-drehen-iphone` APD-129/M-10 bis M-16 (jedes Bild ab der Meldung); Gegenprobe M-18 ohne Teil A und gegen 4.59.1
  rot (Chromium und WebKit). APD-129/M-14 = M-4 (Tastatur), M-17 (iPad) deckt die bestehende Drehprüfung ab.
- **Designrichtlinie 13:** neu ‚Oberer Rand nach dem Drehen (iPhone, Home-Bildschirm)‘ (APD-129/W-1).

**APD-130/W-5 Modell-Hinweis mit dem eingestellten Modell** – Wortlaut `arbeit/APD-130 Modell und Aufwand Wortlaut.md` (bestätigt, Sitzung 0113).

- **`werkzeug/messung.mjs`:** ‚⚠ Modell …‘ erscheint, wenn der letzte Aufruf mit einem anderen Modell läuft, als die Sitzung eingestellt hat (letzte
  Anlage ‚model‘ der Sitzungsdatei; ohne sie wie bisher Opus 5.5; Zusatz wie ‚[1m]‘ zählt nicht) – statt fest gegen `claude-opus-5-5`.
- **Prüfung `tests/messung.mjs`:** fünf neue Fälle (eingestellt = Aufruf, Rückfall, nach `/model`, Zusatz, ohne Anlage); gegen 4.59.1 vier davon rot.
- **Zusammenarbeit 3.13.1:** 2.2 nach APD-130/W-5.

## 4.59.1 – 14.11.2026

AppDesign 4.59.1 · Designrichtlinie allgemein 4.59.1 · Zusammenarbeit allgemein 3.12.0 · Reiselogbuch 3.56.1 (Fassung 4.59.1)

**APD-129 Korrektur: iPhone – App rutscht nach dem Drehen nach unten** – deine Meldung vom 14.11.2026 (Sitzung 0112), Messung
`arbeit/APD-129/messung-2026-11-14-0948.txt`, Befund und Testfall-Liste `arbeit/APD-129 Befund und Testfall-Liste.md` (APD-129/M-1 bis M-9).

- **`ui.js` – `placeDialogs` (R-8.1):** nach dem Zurückdrehen auf hoch lässt Safari am iPhone vom Home-Bildschirm die Seite um die Statusleiste verschoben
  (scrollY und offsetTop 62, ohne Tastatur). Ohne Tastatur und ohne Feld mit Fokus setzt `ui.js` die Seite jetzt auf 0 zurück (mit Rollbereich immer,
  ohne Rollbereich, wenn die Seite nicht rollen kann); `--vv-top` bleibt 0. Bei offener Tastatur unverändert (APD-36, APD-115).
- **Safari-Modell (`tests/safari.mjs`):** `drehRest` (Verschiebung nach dem Drehen; das Bild bleibt unverschoben, Antippen trifft daneben – `trifft`),
  `safariDrehenHoch` (quer → hoch wie gemessen: erst ganze Bildschirmhöhe, dann Fensterhöhe, dann die Verschiebung), `DREH_REST` 62.
- **Warum die Prüfung ihn übersah:** das Modell drehte direkt von hoch auf quer und zurück, ohne die Verschiebung um die Statusleiste.
- **Prüfung im Reiselogbuch:** `ablauf-drehen-iphone` (APD-129/M-1 bis M-6), gegen 4.59.0 rot (M-9). APD-129/M-7 (iPad) deckt die bestehende Drehprüfung ab
  (`hig.mjs`); APD-129/M-8 (Messung nachspielen) entfällt – `abspielen.mjs` spielt das Drehen ohne die Verschiebung nach.

## 4.59.0 – 13.11.2026

AppDesign 4.59.0 · Designrichtlinie allgemein 4.59.0 · Zusammenarbeit allgemein 3.12.0 · Reiselogbuch 3.56.0 (Fassung 4.59.0)

**RLB-121 Aufzählung mit langen Einträgen und Umbau im schmalen Inhalt** – dein ‚Ja‘ vom 13.11.2026 (Sitzung 0109, in 0110 bestätigt); Wortlaut
`arbeit/0109 RLB-121 Wortlaut.md` (RLB-121/W-1, W-2) und `arbeit/0110 RLB-121 Wortlaut ts-um.md` (RLB-121/W-3, W-4), Befund `arbeit/0110 RLB-121 iPad hoch.md`.

- **`aufzaehlung(liste)` (ui.js, R-10.5):** jeder Eintrag als Block (`.ict.az`, `inline-block`, höchstens so breit wie die Zeile); der ‚·‘ und ein
  Zusatz in Klammern (Eintrag als `[Text, Zusatz]`) stehen mit geschütztem Leerzeichen in `.az-n` (ohne Umbruch) im Block des Eintrags davor. Passt
  ein Eintrag in die Zeile, bleibt er am Stück, sonst bricht er im Text um. `design.css` und `outputCss`: `.ict .az-n { white-space: nowrap }`.
- **`textUm` (ui.js, R-1.10):** `ts-um` ab 21 px, wenn `main` schmaler als 600 px ist (bisher nur am iPhone hoch) – neu am iPad hoch neben der
  Seitenleiste und bei geteiltem Bildschirm; neu berechnet bei `resize` und wenn sich die Breite von `main` ändert (ResizeObserver).
  **`keepPlace` ruft `textUm()` gleich nach der Änderung auf** (R-8.1): im vollen Prüflauf (Sitzung 0111) stand am iPad hoch bei Text 23 nach Seitenleiste
  aus und ein ein anderer Tag oben, und beim nächsten Drehen sprang die Seite (hig Text 23 allein 2 von 3 rot, oeffnen-position Text 23 sicher rot, mit
  Fassung 4.57.0 grün). Ursache: der Umbau kam erst ein Bild später über den ResizeObserver, nach dem Halten des obersten Eintrags. Die Prüfungen sahen
  es vorher nicht, weil `oeffnen-position` (Seitenleiste ein/aus) nur in der Standard-Textgröße lief und bei Text 53 `ts-um` immer an ist.
  Dazu **`textUmHalten`**: ändert sich nur die Breite von `main` (ResizeObserver) und damit `ts-um`, läuft der Umbau über `keepPlace` – sonst
  stand am iPad hoch bei Text 23 nach dem Öffnen der Tag nicht unter dem Kopf (R-7.4, oeffnen-position Text 23 in WebKit).
- **Designrichtlinie 4.59.0:** 3 ‚Aufzählungen mit Trennpunkt‘ (RLB-121/W-1), R-10.5 (RLB-121/W-2), 3 ‚Umbau bei großer Schrift‘ (RLB-121/W-3), R-1.10 (RLB-121/W-4).
- **`checkAufzaehlung` (tests/ablauf.mjs):** zusätzlich ‚ein Eintrag, der passt, ist nicht getrennt‘, ‚Klammer nie über zwei Zeilen‘, ‚nichts ragt
  aus Zelle oder Fenster‘ (Option `fenster`), ‚·‘ am Zeilenanfang immer verboten, die Anzahl am Zeilenanfang nur bei Anzahlen (Wetter, Smileys).
- **Usertest:** P-103 im CHANGELOG des Reiselogbuchs 3.56.0.

## 4.58.0 – 13.11.2026

AppDesign 4.58.0 · Designrichtlinie allgemein 4.58.0 · Zusammenarbeit allgemein 3.12.0 · Reiselogbuch bleibt 3.55.1 (Fassung 4.57.0)

**APD-128 Prüfumfang nach Art der Änderung** – dein ‚Ja‘ vom 13.11.2026, Sitzung 0108 (`arbeit/0108 Bau-Frage 4.58.0.md`). Entscheidungen und Wortlaut
`arbeit/0108 APD-128 Klärung.md`, `arbeit/0108 APD-128 Wortlaut.md` (APD-128/D-1 bis D-4, V-1 bis V-3), `arbeit/APD-128 Testfall-Liste.md` (V-4,
Testfall-Liste APD-128/M-1 bis APD-128/M-18).

- **Zusammenarbeit 3.12.0, 0 Nr. 2:** genau ein Prüflauf je Version in einer von zwei Stufen – **Stufe Text**, wenn sich nur Texte der App geändert
  haben (`index.html` ohne die Inhalte der Zeichenketten und die Kommentare unverändert, sonst nur Doku und Versionsstellen, AppDesign unverändert)
  und die vorige Version voll geprüft wurde: Grundprüfungen (`doku-regeln`, `version-regeln`, `text-regeln`) und alle Prüfungen mit dem alten oder
  neuen Text, ohne `hig`, in Chromium und WebKit; sonst **voll**. Das Skript schlägt die Stufe vor, die Bau-Frage nennt sie, im Zweifel voll.
- **AppDesign-`CLAUDE.md` 2.12.0:** ‚Technisch‘ und ‚Veröffentlichen‘ mit `stufe` und `los … --stufe text`.
- **`werkzeug/pruefstufe.mjs` (neu):** zerlegt `index.html` und `tests/*.mjs` in Code, Zeichenketten (auch die Textteile von Vorlagen) und Kommentare;
  eine geänderte Zeichenkette zählt als Text nur mit Leerzeichen oder Umlaut, mit Großbuchstabe oder Umlaut und ohne `<`, `>`, `{`, `}`, `;`, `=`.
  Änderungen in `<style>`, an `AD_NEEDED`, an `sw.js` außerhalb von `CACHE` oder an anderen Dateien (z. B. `manifest.json`) heißen voll.
- **`werkzeug/veroeffentlichen.mjs`:** Befehl `stufe [--app …]` (nur lesen, Arbeitsordner gegen den gemeinsamen Stand von `origin/main`);
  `los --nur-app --app … --stufe text` prüft die Stufe vor allem anderen (sonst Abbruch, nichts geändert), ruft `tests/alle.mjs --nur …` auf und
  schreibt ‚(Prüfstufe Text)‘ in den Merge-Commit auf `main` – danach schlägt `stufe` für die nächste Version voll vor (APD-128/D-4).
- **Selbsttest** `werkzeug/veroeffentlichen-selbsttest.mjs`: 21 neue Fälle APD-128/M-1 bis M-18, alle grün, mit Gegenprobe APD-128/M-17 (ohne Codevergleich
  werden APD-128/M-5, M-6 und M-9 rot). Am echten Stand: Reiselogbuch 3.55.0 → 3.55.1 ergibt Stufe Text mit 8 Prüfungen.
- **Kein Usertest am Gerät:** die App ändert sich nicht (bleibt auf Fassung 4.57.0); die erste Version mit Stufe Text nennt sie in der Bau-Frage.

## 4.57.0 – 12.11.2026

AppDesign 4.57.0 · Designrichtlinie allgemein 4.57.0 · Zusammenarbeit allgemein 3.11.0 · geprüft mit Reiselogbuch 3.55.0

**Sammelversion mit vier Themen** – dein ‚Ja, alle 10 Punkte‘ vom 08.11.2026, Sitzung 0105 (`arbeit/0105 Bau-Frage 4.57.0.md`), gebaut in Sitzung 0106
nach `arbeit/4.57.0 Testfall-Liste.md`. Usertest im Reiselogbuch: P-101.

**Eingabefelder – APD-126, APD-124** (`arbeit/APD-126 RLB-123 Klärung und Wortlaut.md`, `arbeit/APD-124 Klärung und Testfall-Liste.md`)

- **Cursor am Ende (APD-126/W-2, neu R-5.11):** beim ersten Antippen und mit Tab steht der Cursor hinter dem letzten Zeichen (`ui.js` setzt ihn 0,7 s
  lang nach), danach setzt Antippen ihn wie gewohnt an die Stelle; bei Fokus durch die App nur, wenn sie nicht selbst ausgewählt hat.
- **Leer einzeilig (APD-126/W-1, W-5, W-7):** ein leeres Textfeld ist so hoch wie ein einzeiliges (`min-height: 44px` statt 96 px × Textgröße), der
  Platzhalter einzeilig und abgeschnitten; `autoGrow` läuft bei jeder Eingabe und lässt das Feld auch wieder schrumpfen, der Rollstand bleibt.
- **Nach einem Vorschlag klein weiter (APD-126/W-3, W-4, R-5.2):** `capNext()` bewirkt nichts mehr (bleibt für ältere Aufrufe).
- **R-4.5 beim Aktivieren (APD-126/W-6):** gerollt wird zur Zeile mit dem Cursor (der letzten), nicht mehr zur Zeile unter dem Finger.
- **Rückgängig im Feld (APD-124/W-1 bis W-3, R-5.6, 15.11, 16):** ⓧ leert sofort, auch mehrzeilig, ohne Sprechblase; der Text kommt zusätzlich in die
  Zwischenablage; an Stelle des ⓧ steht dann Rückgängig (Lucide `undo-2`, Klasse `rueck`, 44 × 44) – es holt den Text zurück, Cursor am Ende; es
  verfällt mit der ersten Eingabe oder ohne Fokus.
- **Prüfung:** `checkFeldCursor` neu (APD-126/B-1 bis B-12, dazu `checkCursorEnde`), `checkClear` erweitert (APD-124/B-1 bis B-10; die Fälle mit
  Sprechblase entfallen); Gegenproben mit `ui.js` 4.56.0 rot (APD-126/B-13: 60 Fehler; APD-124/B-11: 158 Fehler).

**Darstellung – RLB-120, RLB-122, APD-116** (`arbeit/RLB-120 Klärung.md`, `arbeit/RLB-120 Wortlaut.md`, `arbeit/RLB-122 Klärung.md`,
`arbeit/APD-116 Fertig klären.md`)

- **Kopfverlauf (RLB-120/W-1 bis W-8, R-6.1, R-6.2, R-6.5, Designrichtlinie 2, 9, 10, 15.10):** `--kopf-verlauf` von `--kachel-bg` nach `--th-bg`
  (Stufen über `color-mix` 23 % und 58 %) in der Bezeichnung im Kasten mit Feldern (nebeneinander nach rechts, untereinander nach unten) und in der
  Kopfzeile jeder Tabelle; ausgewählter Kasten beginnt mit `--sel-bg`; Bezeichnung halbfett, Emojis in Textgröße, Spalte 1 `calc(98px * var(--f-body))`,
  Linien vor dem ersten und nach dem letzten Feld; Ausgabe (`outputCss`) Kopf Weiß → `#d9d9d9`.
- **Aufzählung mit ‚·‘ am Stück (RLB-122/W-1, W-2, R-10.5, Designrichtlinie 3):** Baustein `aufzaehlung(liste)` – jeder Eintrag in `.ict.az` (inline,
  ohne Umbruch), umgebrochen wird nur nach dem ‚·‘.
- **Dateiname allein in einer Zeile (APD-116/W-1 bis W-4, neu R-10.8, Designrichtlinie 10, 15.19):** `fileNameHtml` – der Name steht fett und zentriert
  in einer eigenen Zeile unter dem Satz, ohne Punkt, umgebrochen nur nach einem Leerzeichen; Texte `SHARE_RESULT` nach APD-116/W-4.
- **Prüfung:** `hig.mjs` – `kastenBezeichnung` angepasst, `kopfVerlauf` neu, R-6.2 vergleicht auch `background-image`; `ablauf.mjs` – `checkAufzaehlung`,
  `checkDateiname` (Backup, Ausgabe, Abgleichbericht; Textgröße l, xxxl, ax3) und `textGroesseSetzen` neu; `backup.mjs` ruft `checkDateiname`.
  Gegenproben rot (u. a. `design.css` 4.56.0: `kopfVerlauf` 35, `kastenBezeichnung` 30 Meldungen; ohne Zentrierung 8 Meldungen).

**Gleiten – APD-127** (`arbeit/APD-127 Messung und Testfall-Liste.md`)

- **Gleitbewegungen wie die Seitenleiste in Notizen (neu R-1.12, R-4.13, Designrichtlinie 13 APD-127/W-3, W-7):** öffnen, hinein und nach oben mit Feder
  ohne Nachschwingen (`linear()` über 0,5 s, `GLEIT_FEDER`), schließen und hinaus ease-in-out 0,25 s, Rest nach einer Geste anteilig, mindestens 0,15 s –
  für Blatt (`blattFahre`, `blattGeist`, `blattWeg`), Navigation und Seitenleiste (`navFahre`), Titel antippen (`titelRoll`) und das iPad-Fenster mit der
  Tastatur (`dialog.gleitet`, neu `.runter`); ‚Bewegung reduzieren‘ und das Mehr-Menü unverändert.
- **Safari-Modell:** iPhone hoch `aufVerzug` 100 ms – die Tastatur öffnet sich 100 ms nach dem Fokus (APD-127/W-3).
- **Prüfung:** `checkGleiten` neu (APD-127/B-1 bis B-8: Dauer und Kurve jeder Bewegung, Mehr-Menü, ‚Bewegung reduzieren‘, Endlage), Gegenprobe
  `gleitenGegenprobe` mit `PRUEF_V=heute` rot (APD-127/B-1 bis APD-127/B-5).
  `checkOpenAt` wartet nach dem Öffnen auf das Ende der Gleitbewegung (`navFertig`) – hinein dauert jetzt 0,5 s.

**Regeltext – APD-125** (`arbeit/APD-125 Datei vor jeder Kachel Wortlaut.md`)

- **Zusammenarbeit 3.11.0 (APD-125/V-1 bis V-3):** Kasten ‚Jede Antwort‘ Punkt 4 ‚Datei vor jeder Kachel‘, 2.1 ‚Die Datei davor, das Fenster danach‘,
  0 Nr. 15 Lagebild im Chat und als Datei; `doku.mjs` `checkKachel` prüft den neuen Wortlaut (APD-125/B-1, Gegenprobe rot).

**Dazu:** Doku-Schreibweise – lokale Nummern in `arbeit/` und `BACKLOG.md` mit Themennummer (33 Meldungen von `checkSchema`, schon auf `main`).

## 4.56.0 – 08.11.2026

AppDesign 4.56.0 · Designrichtlinie allgemein 4.56.0 · Zusammenarbeit allgemein 3.10.0 · geprüft mit Reiselogbuch 3.54.0

**APD-115 – Rollen wie Apple, Feld wechseln ohne Ruckeln** – dein Ja vom 08.11.2026, Sitzung 0097. Grundlage `arbeit/APD-115 Befund.md` und
`arbeit/APD-115 Testfall-Liste.md` (APD-115/E-1 bis APD-115/E-13, Messungen APD-115/N-11, APD-115/N-13, APD-115/N-16; Testfall-Liste APD-115/M-1 bis M-11). Usertest im Reiselogbuch: P-100.

- **Rollen wie Apple (APD-115/V-3):** `ui.js` rollt ein Feld beim Antippen nur so weit wie nötig – es endet 16 px über der Tastatur (im Inhalt 28 px);
  liegt es schon darüber, rollt nichts (bisher in die obere Hälfte). Ein mehrzeiliges Feld, das nicht ganz passt, zeigt die Zeile mit dem Cursor (beim
  Antippen die unter dem Finger) und eine halbe Zeile darunter, auch beim Tippen (`noetig`, `cursorZeile`, `feldZeigen`, `input`).
- **Feld wechseln bei offener Tastatur (APD-115/W-4):** `ui.js` fängt das Loslassen auf einem anderen Feld ab und setzt den Fokus selbst
  (`focus({ preventScroll: true })`) – Safari verschiebt dann die Seite nicht (gemessen APD-115/N-16); bisher ruckelten Kopfzeile und Fenster gleich nach
  dem Antippen (APD-115/N-13).
- **Tastatur zu ohne Sprung (APD-115/N-11, Korrektur APD-115/N-13):** beim Schließen zählt mit Rollbereich der kleinere Wert aus `offsetTop` und `scrollY`,
  Safaris ‚scroll‘ der Seite stellt sofort neu, das iPad-Fenster gleicht eine Verschiebung durch Safari im selben Augenblick aus; `gemeldet` gibt jedem
  Rollbereich vor dem Wachsen des Rahmens (Tastatur geht zu) Platz – der Fensterinhalt sprang beim Schließen der Tastatur (iPad quer 342, iPhone hoch 307 px;
  auch in 4.55.0). Nur dann: Platz bei jeder Meldung brach ‚Nach oben‘ bei offener Tastatur ab (APD-36/B-8, im Bau gefunden).
- **Regeln (Wortlaut bestätigt):** R-4.5 ‚wie bei Apple nur so weit gerollt wie nötig‘ (APD-115/E-7); Designrichtlinie 13 – Ausnahme von ‚Berührungen nie
  abfangen‘ für den Wechsel bei offener Tastatur (APD-115/L-1), ‚Lösung in ui.js‘ nach R-4.5 mit dem Satz APD-115/L-2.
- **Safari-Modell:** `safariModell` mit `apd115` (Verschiebung beim Wechsel sichtbar, gemeldet erst nach `wechselVerzug`; beim Schließen `scrollY` sofort 0,
  `offsetTop` nach `zuVerzug`) und `fokusSelbst` (selbst gesetzter Fokus über der Tastatur: Safari verschiebt nicht) jetzt Standard; `apd115: false` = Modell bis 4.55.0.
- **Prüfung:** im Reiselogbuch neu `ablauf-feld-rollen` (APD-115/M-1 bis M-11; Gegenprobe `PRUEF_V=alt` mit `ui.js` 4.55.0 und `PRUEF_FOKUS=alt`).
  `checkSheet` B10: ein mehrzeiliges Feld, höher als der sichtbare Inhalt, zeigt nach R-4.5 die Cursorzeile – kein Abstand oben verlangt, der Zug setzt im
  sichtbaren Teil des Felds an (iPhone quer Verlauf und Fazit). `hig` R-2.1 (Leisten folgen Safaris Verschiebung): mit Rollbereich verschiebt Safari
  dafür die Seite – die Nachbildung setzt jetzt wie gemessen auch `scrollY` (APD-115/N-13; `ui.js` nimmt seit APD-115/N-11 den kleineren Wert).

## 4.55.0 – 07.11.2026

AppDesign 4.55.0 · Designrichtlinie allgemein 4.55.0 · Zusammenarbeit allgemein 3.10.0 · geprüft mit Reiselogbuch 3.53.0

**APD-122, APD-123 und APD-121** – dein Ja vom 07.11.2026, Sitzung 0096. Wortlaut `arbeit/APD-122 RLB-119 Wortlaut und Testfall-Liste.md` (APD-122/V-1, V-2;
Testfall-Liste APD-122/S-1 bis S-8), `arbeit/APD-123 Zusammenarbeit ohne Regelwächter Wortlaut.md` (APD-123/V-1, V-2, D-1 bis D-12),
`arbeit/APD-121 Wortlaut und Testfall-Liste.md` (APD-121/V-1; Testfall-Liste APD-121/Y-1 bis Y-7). Usertest im Reiselogbuch: P-99.

- **APD-122 – Smileys in der Suche wie Wörter (mit RLB-119):** `ui.js` `markWords` markiert einen Smiley als ganzes Zeichen – mit Hautton (‚👍‘ trifft
  ‚👍🏽‘ ganz) und als Folge mit Verbinder (‚👨‘ trifft ‚👨‍👩‍👧‘ ganz); ‚👍🏽‘ trifft ‚👍‘ nicht, ‚☕‘ = ‚☕️‘. Designrichtlinie 15.2 neuer Punkt ‚Smileys (Emoji)‘,
  R-2.3 ergänzt. Prüfung `checkSearchWords` APD-122/S-7 (rot gegen 4.54.0).
- **APD-123 – Zusammenarbeit ohne Regelwächter (Zusammenarbeit 3.10.0):** Kasten ‚Jede Antwort‘ neu – Kachel am Ende, alles zum Lesen davor (im Chat und als
  Datei im Seitenbereich), ‚(Kontext N)‘ in jeder Frage, keine Uhrzeit- und Zeitzeile; 0 Nr. 7, 11, 13–15, 21, 26–29, 2.1, 2.2 ‚Kontextstand‘, 2.3, 2.5, 2.8
  ‚abgeschaltet‘; Designrichtlinie 14 ‚Kontextstand‘; AppDesign-`CLAUDE.md` 2.11.0. `werkzeug/messung.mjs` hängt ‚⚠ Modell …‘ an, wenn der letzte Aufruf nicht
  Opus 5.5 ist (APD-123/D-6, `tests/messung.mjs`). `doku.mjs` `checkKachel` statt `checkNachFenster` (Gegenprobe `schema:APD-123/K-1`), `checkKasten` ohne
  Nr. 26 und 2.2; `veroeffentlichen.mjs … los` ohne `tests/regelwaechter.mjs` (bleibt im Repo, APD-123/D-10).
- **APD-121 – Mehr-Knopf am oberen Rand (iPhone quer):** Safari-Modell `KEIN_KLICK_OBEN` 23 → 21 (bis y 20 kein Klick, ab y 21 schon – Messungen 06. und
  07.11.2026); `checkSchichtOben` APD-121/Y-1 bis Y-4 mit den gemessenen Werten y 21 und y 20 (Gegenprobe Grenze 23: Y-1 und Y-2 rot); Designrichtlinie 13
  ‚Am oberen Rand kein Klick‘ neu gefasst.

## 4.54.0 – 07.11.2026

AppDesign 4.54.0 · Designrichtlinie allgemein 4.54.0 · Zusammenarbeit allgemein 3.9.0 · geprüft mit Reiselogbuch 3.52.0

**APD-118, APD-119, APD-120, APD-113 Teil (6) und APD-117** – dein Ja vom 07.11.2026, Sitzung 0087. Wortlaut `arbeit/APD-113 Teil 6 Wortlaut.md`,
`arbeit/APD-113 Rest und APD-117 Wortlaut.md`, `arbeit/APD-118 bis APD-120 Wortlaut Bau 4.54.0.md`; Testfall-Listen im BACKLOG (APD-118/X-1 bis X-9),
`arbeit/APD-120 Testfall-Liste.md` (APD-120/J-1 bis J-13), `arbeit/APD-113 Teil 6 Testfall-Liste.md` (APD-113/M-1 bis M-17). Usertest im Reiselogbuch: P-98.

- **APD-118 – Sperrschicht schließt beim Loslassen (P-97/6):** `ui.js` `blockingLayer(schliessen)` schließt bei `pointerup` auf der Schicht (Aufsetzen auf
  ihr, höchstens 20 px Weg) und verschluckt danach 700 ms lang einen Klick in 40 px Umkreis (`klickVerschlucken`); ein Klick ohne Aufsetzen (Skript,
  Tastatur) schließt wie bisher. Safari-Modell `obenOhneKlick` (`tests/safari.mjs`, `KEIN_KLICK_OBEN` 23): im Querformat kein click oberhalb y 23;
  Prüfung `checkSchichtOben` (`tests/ablauf.mjs`) mit nachgespielter Messung. Designrichtlinie 13 ‚Am oberen Rand kein Klick‘.
- **APD-119 – ‚Transparenz reduzieren‘ kommt in der Web-App nicht an (P-97/10):** Designrichtlinie 13 neuer Punkt; R-3.9 ‚deckend, wo der Browser es meldet‘.
- **APD-120 – Schalter ‚Glas‘:** Menüeintrag `{ label, schalter, act }` (Rolle switch, Menü bleibt offen, Leertaste schaltet) – in `darstellungMenuItem`
  als eigene Gruppe; `html.ohne-glas` macht Schwebendes deckend wie ‚Transparenz reduzieren‘ (`design.css`); `db.settings.glas` je Gerät, `applyTheme`
  setzt es, `glasAusBackup(vorher)` für das Laden eines Backups. `masseStile` prüft mit Glas aus deckend, `checkGlas` mit `schalter`. R-3.9 und 15.6.
- **APD-113 Teil (6) und APD-117 – Zusammenarbeit 3.9.0:** erst ein Fenster ‚… anzeigen?‘, danach Link, Schritte, Bericht, Wortlaut als letzte Ausgabe; Lagebild
  als eigene Antwort; 0 Nr. 7 angepasst. Regelwächter: APD-84/W-4 lässt eine Antwort ohne Fenster nie enden (auch nach Neustart und über zwei Zurückweisungen
  hinaus), APD-84/W-15 lehnt jedes Fenster mit Link ab und prüft die letzte Ausgabe, APD-84/W-17 zählt einen Aufruf mit `messung.mjs` und anderem Befehl sowie eine
  Zurückweisung als Werkzeug; `tests/regelwaechter.mjs` APD-113/M-1 bis M-17 mit Gegenprobe, `doku.mjs` `checkNachFenster`.

## 4.53.0 – 06.11.2026

AppDesign 4.53.0 · Designrichtlinie allgemein 4.53.0 · Zusammenarbeit allgemein 3.8.0 · geprüft mit Reiselogbuch 3.51.0

**APD-62 Bewegung und Glas, APD-113 Push und Kontextstand** – dein Ja vom 06.11.2026, Sitzung 0083 (‚Ja, ich nehme deine Empfehlung an‘ –
Übergabe, 0084 baut). Wortlaut und Testfall-Listen `arbeit/APD-62 Bewegung Testfall-Liste.md`, `arbeit/APD-62 Glas Testfall-Liste.md`,
`arbeit/APD-113 Push und Kontext Wortlaut und Testfall-Liste.md`. Usertest im Reiselogbuch: P-97.

- **APD-38/T-16 – Menüs und Sprechblasen wachsen aus der Schaltfläche (neu R-4.13):** Menü, Untermenü, Kontextmenü und Sprechblase wachsen in
  0,35 s aus der Mitte ihrer Schaltfläche (20 % → volle Größe, Kurve wie das Blatt) und schrumpfen beim Schließen in 0,25 s dorthin zurück (auf 60 %
  und ausgeblendet, wie Muster Variante A); Schließen mitten im Öffnen beginnt an der aktuellen Größe; ‚Bewegung reduzieren‘: nur Überblenden 0,2 s.
  `ui.js`: `wachsen`/`schrumpfen` in `openMenu` und `choosePop` – die Lage setzt `placeAt` wie bisher, die Bewegung ist nur eine Animation ohne
  `fill` (Endlage wie ohne Bewegung); beim Schließen ist der Baustein sofort weg (Zustand, Fokus, Sperre wie bisher), ein nicht bedienbares Abbild
  (`.zu-geist`, für VoiceOver verborgen) schrumpft. Das Untermenü richtet sich während das Menü noch wächst nach `left`/`top` statt nach der
  verkleinerten Größe aus.
- **APD-38/T-37 – Schwebendes aus Glas (neu R-3.9):** Kapsel Nach oben / Ans Ende, Menü, Untermenü, Kontextmenü sowie Suchfeld und runde Knöpfe der
  unteren Leiste: Grundfarbe 75 % deckend (hell Weiß, dunkel `--btn` bzw. die Menüfarbe #2c2c2e wie bisher), Unschärfe 20 px, Sättigung 180 %,
  Lichtkante `--btn-rim` (mit ‚Kontrast erhöhen‘ kräftiger) und Schatten, oben eine feine helle Kante wie im Muster; ‚Transparenz reduzieren‘ und
  die Ausgabe deckend. `design.css`: Variablen `--glas-knopf`, `--glas-karte`, `--glas-filter`, `--glas-licht`, Block am Ende.
- **Designrichtlinie:** Regelkatalog 17 neu R-3.9 und R-4.13 (Wortlaut bestätigt); Verweise in 1, 15.1, 15.6, 15.7 und 15.17.
- **Prüfungen:** `tests/ablauf.mjs` – neu `checkWachsen` (APD-62/M-1 bis M-9, M-11; prüft die Animation selbst: Schlüsselbilder, Dauer, Kurve, Ursprung =
  Mitte der Schaltfläche, Größe beim Einfügen, Abbild beim Schließen, Endlage nach dem Ende mit `warteBis`, APD-62/M-10; Schließen mitten im Öffnen bei
  angehaltener Bewegung, weil WebKit Bildwechsel auslässt). `tests/hig.mjs` – `masseStile` prüft R-3.9 nach jedem Schritt (APD-62/L-1 bis L-9; dazu
  die Stilregeln für ‚Transparenz reduzieren‘ und die Ausgabe), neu `checkGlas` (APD-62/L-10 Glas schon beim Wachsen, APD-62/L-4 in Chromium nachgebildet –
  WebKit kann ‚Transparenz reduzieren‘ nicht nachbilden). Gegenproben: `GEGENPROBEN_MASSE` um `glas` und `glasleiste`; `checkWachsen` wird rot mit
  absichtlich 500 ms und ohne Abbild (Chromium geprüft).
- **APD-113 – Push und Kontextstand (Zusammenarbeit 3.8.0, Regelwächter):** ‚(Kontext N)‘ am Ende jeder Frage im Fenster (Kasten ‚Jede Antwort‘ 9,
  0 Nr. 28) – die Push-Mitteilung am iPad zeigt den Fragetext; 2.1 ‚Fenster nacheinander‘ – ein weiteres Fenster in derselben Antwort, wenn das vorige
  beantwortet ist und danach ein Werkzeug lief; 2.3 `PushNotification` kommt am iPad nicht an; 2.8 Wortlaut. `werkzeug/regelwaechter.mjs`:
  APD-84/W-16 prüft jede Frage (nicht nur die Bau-Frage), APD-84/W-17 lässt ein weiteres Fenster zu, wenn seit dem vorigen ein Werkzeug lief –
  `messung.mjs` zählt dabei nicht (liest nur ab), sonst wäre jedes zweite Fenster erlaubt. Die neue Fassung gilt in dieser Umgebung sofort.
- **Prüfung APD-113 (`tests/regelwaechter.mjs`):** APD-113/H-1 bis H-8 (ersetzt APD-114/B-5; angepasst APD-99/C-5, APD-114/B-4 und die Rückmeldung ‚P-n‘
  mit ‚(Kontext N)‘); Gegenprobe `--gegenprobe` grün; gegen den Wächter von 4.52.0 rot (APD-113/H-1 bis H-3, H-5 bis H-7) – APD-113/H-9 nur mit den Antworten aus
  0050, 0051 und 0062 (Antworten aus 0083 liegen in dieser Sitzung nicht vor).

## 4.52.0 – 05.11.2026

AppDesign 4.52.0 · Designrichtlinie allgemein 4.52.0 · Zusammenarbeit allgemein 3.7.0 · geprüft mit Reiselogbuch 3.50.0

**APD-40 Pakete B und C – Texte und Abläufe automatisch prüfen** – dein Ja vom 05.11.2026, Sitzung 0081 (‚hier in dieser Sitzung‘). Wortlaut
und Testfall-Listen `arbeit/APD-40 Paket B.md` und `arbeit/APD-40 Paket C.md`. Usertest im Reiselogbuch: P-95.

- **Regelkatalog (Designrichtlinie 17):** neu R-4.10 (Menütexte: kein ‚…‘ am Ende, Icons einer Gruppe alle oder keine, Kontextmenü höchstens 3
  Gruppen ohne gesperrte Punkte), R-4.11 (Menüpunkt und Fenster heißen gleich), R-4.12 (erst fragen, dann zerstören), R-5.10 (automatisch
  speichern spätestens 10 s nach der Änderung, Verwerfen stellt den Stand beim Öffnen her), R-10.6 (Ansprache ohne ‚wir‘, ohne ‚klicken‘), R-10.7
  (Datum und Dateinamen); G-4, G-7, G-12, G-13 ‚ersetzt durch R-…‘, G-19 gekürzt; Verweise in 6, 8 und 10 (in 8 ‚spätestens 10 Sekunden nach der
  Änderung‘ wie R-5.10).
- **Prüfungen:** `tests/hig.mjs` – `texteMenues` nach jedem Schritt (R-4.10, R-10.6, R-10.7) und `dateinameFehler`; `tests/kontextmenue.mjs` prüft
  jedes Kontextmenü mit `texteMenues`; `tests/backup.mjs` den Dateinamen mit `dateinameFehler`; `tests/ablauf.mjs` – `checkMenueFenster` (R-4.11),
  `checkAutoSpeichern` (R-5.10, Uhr mit `page.clock` vorgestellt), `checkErstFragen` (R-4.12). Gegenproben: `GEGENPROBEN_MASSE` um 12 Fälle erweitert
  (APD-40/B-1 bis B-8, C-1, C-2, C-5, C-6), je Fall mit der Prüfung der App, die ihn melden muss (`test`, `tests/lauf.mjs`) – in Chromium 12 von 12 rot (WebKit nicht gelaufen).
- **`ui.js`:** ein Kontextmenü (`openMenu(…, 'beside')`) trägt die Klasse `kontext`; **behoben:** der Abgleichbericht schrieb ‚Geändert am‘ mit
  einstelligem Tag und Monat (‚5.11.2026 14:03‘) – jetzt ‚05.11.2026 14:03‘ (R-10.7, gefunden von `texteMenues`; vorher prüfte niemand das Format).
- **Für die Abläufe der App:** `checkAutoSpeichern` vergleicht nach ‚Änderungen verwerfen‘ ohne die Zeitstempel des Abgleichs (`ohne`) und
  behandelt leeren Text wie keinen Text. Befund: nach Zwischenspeichern und Verwerfen bleiben im Reiselogbuch die Zeitstempel des Abgleichs
  (`dayAt`, `metaAt`, `changedAt`, `changedOn`) auf ‚geändert‘ stehen, obwohl der Inhalt wieder wie beim Öffnen ist – Vermutung: ein Abgleich
  könnte dadurch den alten Stand für neuer halten als eine echte Änderung am anderen Gerät; nicht geändert, Vorschlag fürs Backlog.

## 4.51.0 – 05.11.2026

AppDesign 4.51.0 · Designrichtlinie allgemein 4.51.0 · Zusammenarbeit allgemein 3.7.0 · geprüft mit Reiselogbuch 3.49.0

**APD-40 Paket A und APD-114** – dein Ja vom 05.11.2026, Sitzung 0080. Wortlaut und Testfall-Listen `arbeit/APD-40 Paket A.md`,
`arbeit/APD-114 Wortlaut.md`, `arbeit/APD-114 Testfall-Liste.md`. Usertest im Reiselogbuch: P-94.

- **APD-40 Paket A – Maße und Stile automatisch prüfen (Designrichtlinie 17):** neu R-1.11 (verborgen heißt unsichtbar), R-3.7 (keine
  Hover-Farbe), R-3.8 (gesperrt 40 %, ‚Abbrechen‘ ohne Icon), R-4.8 (Fensterbreite; außer Meldungen, R-4.3 – Wortlaut ergänzt und bestätigt
  05.11.2026), R-4.9 (Menümaße, Untermenü höchstens 5), R-5.9 (Schalterzeilen und Options-Kapsel), R-6.7 (Tabelle: Kopf haftet, Links ohne
  Unterstreichung, Zahlen rechtsbündig); G-1, G-2, G-5 und G-17 ‚ersetzt durch R-…‘, G-10, G-15 und G-18 auf den Rest gekürzt.
- **Prüfung APD-40 (`tests/hig.mjs` – `masseStile`):** nach jedem Schritt in jeder Ansicht (APD-40/A-1 bis APD-40/A-10); Gegenproben `GEGENPROBEN_MASSE`
  (`tests/pruefe.mjs`, 12 Fälle) über `node tests/alle.mjs --gegenprobe masse` (`tests/lauf.mjs`) – in Chromium 12 von 12 rot. Fand im
  Reiselogbuch die mitrollende Quartierliste (R-6.7, behoben in 3.49.0, deine Entscheidung).
- **`design.css`:** gesperrte Knöpfe in Gruppen (`.grp`, `.navgrp`) 40 % statt 30 % Deckkraft (R-3.8) – sichtbar etwas kräftiger.
- **APD-114 – Kontext in der Bau-Frage, ein Fenster je Antwort (Zusammenarbeit 3.7.0, Regelwächter):** 0 Nr. 21 – die Bau-Frage heißt
  ‚Soll ich Version X.Y.Z mit … erstellen? (Kontext N) Ja/Nein‘, der Kontextstand aus `messung.mjs` steht in der Frage selbst und davor im
  Chat; Kasten ‚Jede Antwort‘ Punkt 9 ergänzt; 2.8 – der Regelwächter lehnt eine Bau-Frage ohne abgelesenes ‚Kontext N‘ im Fragetext ab
  (APD-84/W-16) und ebenso ein zweites Fenster in derselben Antwort (APD-84/W-17; ein vom Wächter abgelehntes Fenster zählt nicht, das
  Nachholen nach einer Zurückweisung des Stop-Hooks gehört zur selben Antwort). Wortlaut bestätigt (Nutzer 05.11.2026, Sitzung 0080).
- **Prüfung APD-114 (`tests/regelwaechter.mjs`):** APD-114/B-1 bis APD-114/B-12 nach der Testfall-Liste `arbeit/APD-114 Testfall-Liste.md`; APD-114/B-11 (vier
  Fenster in einer Antwort) und APD-114/B-12 (Bau-Frage ohne Kontext in der Frage) nach der Antwort aus Sitzung 0080 nachgebaut – ohne APD-84/W-16 bzw. APD-84/W-17
  (Stand 4.50.1) lässt der Wächter beide durch (Gegenprobe geprüft). Gegenprobe `--gegenprobe`: ohne APD-84/W-16 bzw. APD-84/W-17 wird die Prüfung rot. Angepasst: APD-99/C-5 ohne Bau-Frage, APD-99/C-8
  ohne früheres Fenster derselben Antwort.
- **Warum es durchrutschte:** APD-84/W-14 prüfte nur, dass der Satz mit dem Kontext vor dem Fenster in der Sitzungsdatei steht – nicht, dass er beim
  Nutzer ankommt; Text zwischen zwei Fenstern derselben Antwort kommt nicht an (2.1), und ‚ein Fenster je Antwort‘ war nur Selbstkontrolle.
- **Nachtrag APD-114/B-14:** meldet sich nach einem beantworteten Fenster eine Hintergrundaufgabe (neuer Zug ohne Nachricht des Nutzers),
  beginnt für APD-84/W-17 eine neue Antwort – sonst käme die Frage danach nie im Fenster an (Befund beim Bau, Sitzung 0080).

## 4.50.1 – 03.11.2026

AppDesign 4.50.1 · Designrichtlinie allgemein 4.50.1 · Zusammenarbeit allgemein 3.6.0 · geprüft mit Reiselogbuch 3.48.1

**APD-111, APD-112 und APD-85 Teil 5** – dein Ja vom 03.11.2026, Sitzung 0079 (Korrekturversion aus Usertest P-92). Muster
`arbeit/APD-111 Muster.html`, Testfall-Liste `arbeit/APD-112 Testfall-Liste.md`. Usertest im Reiselogbuch: P-93.

- **APD-111 – leerer Zustand einheitlich groß (Korrektur, `design.css`, 15.23, R-7.7):** Symbol 36 pt und Titel 17 pt halbfett jetzt überall –
  im Inhalt, in der Startliste und in der Seitenleiste (vorher im Inhalt und in der iPhone-Startliste 52 pt und 22 pt fett); beide wachsen mit
  der Textgröße (`--f-headline`, `--t-headline`). In der Seitenleiste (`.leer.klein`) nur kleinere Abstände. Satz und Knopf unverändert.
  Wortlaut 15.23 ‚Aufbau‘ und R-7.7 bestätigt (Nutzer 03.11.2026).
- **Prüfung APD-111 (`tests/hig.mjs`, R-7.7):** misst in jeder Ansicht jedes sichtbaren leeren Zustands die berechnete Breite des Symbols
  (36 × `--f-headline`) sowie Größe und Gewicht des Titels (`--t-headline`, 600). **Rot gegen 4.50.0** (Reiselogbuch `ablauf-leer`, Chromium):
  24 Abweichungen, darunter genau die Abläufe P-92/4 Schritt 2 und 4 und P-92/5 (ist 52/22/700, soll 36/17/600). Mit 4.50.1 grün.
- **Warum die Prüfung es übersah:** R-7.7 prüfte Symbol, Überschrift, Knopf und Lage, aber keine Größen – die Größe des Inhalts war in 4.50.0
  bewusst anders (Variante A) und erst am Gerät als unruhig aufgefallen.
- **APD-112 – Fokus nach dem Schließen zurück auf den Knopf (Korrektur, `ui.js`, R-1.8 unverändert):** neu `fokusNachFenster` – nach dem
  Schließen eines Fensters, Blatts bzw. einer Meldung liegt der Fokus wieder auf dem gemerkten Knopf bzw. der Zeile (`setOpener`), sonst auf dem
  Element, das beim Öffnen den Fokus hatte (`dlgVorher`, `msgVorher`); hat die App es neu aufgebaut, auf dem neuen mit derselben Kennung (id,
  `data-id`, `data-day`); gibt es keins: Kopfzeile des Fensters darunter bzw. der Seite. Ohne Rollen, Ring nur mit der Tastatur (K6). Setzt die
  App den Fokus selbst oder ist ein Menü bzw. eine Sprechblase offen, bleibt er dort. Ersetzt die Sonderregel für den Knopf eines leeren
  Zustands (APD-30/L-3).
- **Prüfung APD-112 (`tests/ablauf.mjs` – `checkFokusZurueck`):** öffnet und schließt je Fall und prüft, wo der Fokus liegt, den Ring und dass
  nichts rollt. Reiselogbuch `ablauf-bedienung`: APD-112/F-1 bis F-6, F-8, F-10 bis F-12 (iPad quer, F-12 gedreht) und F-7 (iPhone hoch, Blatt
  ziehen). **Rot gegen 4.50.0** (Chromium): 10 Fälle, Fokus auf `body`. APD-112/F-9 (Fenster über Fenster) prüft weiter `checkFokus` (V6). Gegenprobe APD-112/F-13:
  neuer Fall `schliessen` in `GEGENPROBEN_BEDIENUNG` (`tests/pruefe.mjs`, Fokus nach dem Schließen weggenommen) – alle 10 Fälle rot.
- **Warum die Prüfung es übersah:** `checkFokus` prüfte beim Fenster Öffnen, Tab, Esc, ⌘. und die Sprechblase, aber nicht, wo der Fokus nach dem
  Schließen liegt (nur bei Menüs, V5).
- **APD-85 Teil 5 (Werkzeug):** `tests/offline.mjs` wartet nach ‚zurück‘ und beim Drehen mit `warteBis` auf den Zustand danach statt 300 bzw.
  400 ms; im Reiselogbuch `ablauf-titel-blase`, `ablauf-jahre` und `ablauf-gesamt` ebenso (Ruhe = keine laufende Bewegung). Fest bleiben nur das
  Halten beim langen Drücken (die Handlung selbst) und Ruhe-Prüfungen (‚danach geschieht nichts‘).

## 4.50.0 – 02.11.2026

AppDesign 4.50.0 · Designrichtlinie allgemein 4.50.0 · Zusammenarbeit allgemein 3.6.0 · geprüft mit Reiselogbuch 3.48.0

**APD-108, APD-85 Teil 4, APD-110 und APD-30 (leere Zustände)** – dein Ja vom 02.11.2026, Sitzung 0076 (4 Punkte, bewusst über 0 Nr. 8 hinaus;
Nebenversion wegen des neuen Bausteins). Testfall-Listen `arbeit/APD-108 Testfall-Liste.md`, `arbeit/APD-85 Teil 4 Testfall-Liste.md`,
`arbeit/APD-110 Testfall-Liste.md`, `arbeit/APD-30 Testfall-Liste.md`. Usertest im Reiselogbuch: P-92.

- **APD-108 – Wischen tippt nie an (Korrektur, `ui.js`):** eine gemeinsame Sperre `klickSperre()` statt `navKlickWeg`/`blattKlickWeg` – sie gilt
  ab mehr als 10 px **größtem** Weg seit dem Aufsetzen bis zum Loslassen und danach noch 400 ms für genau einen Klick; das nächste Aufsetzen und
  jede Taste geben frei (Seitenwechsel, Zurückwischen, Drehen beim Ziehen, Blatt). Klicks, die `ui.js` selbst auslöst (das x nach dem Ziehen des
  Blatts, `eigenKlick`), kommen weiter an. Vorher endete die Sperre mit `setTimeout 0` – Safari schickt den Klick aber erst 1–4 ms nach dem
  Loslassen (Messung APD-106), er kam also durch.
- **Safari-Modell (`tests/safari.mjs`, APD-108/W-1):** neu `KLICK_NACH = 4` – `safariWischen` schickt nach dem Loslassen ohne Rollen den Klick an
  das Element unter dem Aufsetzen (nur, wenn es antippbar ist); `finger()` (`tests/ablauf.mjs`) klickt als Standard 4 ms nach dem Loslassen statt
  synchron; `mausKlickSpaet` macht dasselbe für die Mauszüge der Navigation (`checkNavigation`). Selbsttest `checkSafariWischKlick`.
- **Neue Prüfungen APD-108:** `checkTitelOben` wischt über jeden Titel (APD-108/W-2 bis APD-108/W-4, APD-108/W-6) und tippt gleich danach (APD-108/W-7); `wischKlick` für den
  📍-Link (APD-108/W-5, Reiselogbuch `ablauf-beruehren`); `checkSheet` zieht das Blatt über einem Schalter (APD-108/W-9); Zurückwischen und Drehen beim Ziehen mit
  spätem Klick (APD-108/W-11, APD-108/W-12). **Rot gegen 4.49.1** (mit dem neuen Modell): APD-108/W-2, APD-108/W-6, APD-108/W-7 (`ablauf-titel-oben`, 14 Fehler), APD-108/W-5 (`ablauf-beruehren`)
  und APD-108/W-9 (`ablauf-blatt`, iPhone hoch und quer); APD-108/W-11 und W-12 (`ablauf-navigation`) blieben gegen 4.49.1 grün – im Modell trifft
  der späte Klick dort ein Element, das beim Einrasten bzw. Drehen neu aufgebaut wurde (Vermutung). Mit 4.50.0 alle grün.
- **Designrichtlinie 13 neu ‚Klick nach dem Wischen‘** (Wortlaut bestätigt; ‚seit 4.50.0‘ statt ‚seit 4.49.2‘, weil die Version mit APD-30 eine
  Nebenversion wurde).
- **Warum die Prüfung es übersah:** `finger()` klickte synchron nach `pointerup`, `safariWischen` schickte gar keinen Klick, die Mauszüge der
  Navigation klickten in Chromium sofort – das Modell bildete den späten Klick nicht ab.
- **APD-85 Teil 4 (`tests/hig.mjs`, R-3.1):** ein Schalter ist, was `[switch]` oder `role="switch"` hat – nicht mehr die Größe 51 × 31; neu
  `createCheck().funde()`. Reiselogbuch `ablauf-markierung-menues` APD-85/V-1 bis APD-85/V-3: im Fenster auf 98 % kein Fund für `#fPriceOn`, Kästchen ohne switch
  30 × 30 mit ‚mind. 44‘, Schalter 26 px hoch mit ‚mind. 28‘; rot gegen 4.49.1: APD-85/V-1, APD-85/V-3.
- **APD-110 (Zusammenarbeit 3.6.0, Regelwächter APD-84/W-15):** Kasten ‚Jede Antwort‘ Punkt 4 und 2.8 (Wortlaut bestätigt) – ein Fenster mit Link zum
  Prüfen am Gerät ohne denselben Link und nummerierte Schritte mit ‚Erwartet: …‘ davor im Chat lehnt der Wächter beim Zeigen und am Ende ab
  (`pruefeLink`); `tests/regelwaechter.mjs` APD-110/L-1 bis APD-110/L-13 (APD-110/L-1 nachgebaut, die Sitzungsdatei 0076 liegt nicht im Repo), Gegenprobe mit APD-84/W-15;
  gegen den Wächter 4.49.1 7 Fälle rot. `doku.mjs` – `checkCollab`: Punkt 4 nennt Link, ‚Erwartet‘ und **W**.
- **APD-30 – leerer Zustand (Designrichtlinie 15.23, Katalog R-7.7):** Baustein `leerHtml({ icon, titel, satz, aktion, klein, suche })` und
  `leerSuche(begriff)` in `ui.js`, `.leer` in `design.css` (Variante A: Symbol 52 pt grau, Titel 22 pt fett als Überschrift, Satz 15 pt grau,
  getönter Knopf 44 pt; klein in der Seitenleiste; Suche oben im freien Bereich, damit sie über der Tastatur steht). `.emptymain` und `.side-empty`
  entfallen. Nach dem Schließen eines Fensters, das vom Knopf eines leeren Zustands kam, liegt der Fokus wieder auf dem Knopf (R-1.8, APD-30/L-3).
  Prüfung R-7.7 in `hig.mjs` (Symbol verborgen, Titel als Überschrift, höchstens ein Knopf, mittig, ‚Keine Treffer für ‚…‘‘, Seitenleiste neben
  dem Inhalt nur Symbol und Titel, kein grauer Hinweis der alten Art); R-3.2: der getönte Knopf schwebt wie bei Apple nicht (Ausnahme in `hig.mjs`).
  Abschnitt 7: nach x bleibt die leere Seite mit dem leeren Zustand.
- **Beim ersten `los` (abgebrochen, nichts veröffentlicht):** `ablauf-grossanzeige` (Chromium) rot – die Großanzeige (R-2.6) löst ihren Knopf beim
  Loslassen selbst per Klick aus; weil der Finger über die Knöpfe glitt, sperrte die neue Sperre diesen Klick. Er zählt jetzt wie das x des Blatts
  als eigener Klick (`klickEigen`); `ablauf-grossanzeige` wieder grün. Warum es vorher nicht auffiel: die Prüfung lief während des Baus nicht mit.
- **Beim zweiten `los` (abgebrochen, nichts veröffentlicht):** `ablauf-navigation (Text 53)` rot – `checkNavigation` schloss ein offenes Menü
  direkt nach einem Wischen mit einem Skript-Klick auf die Abdunkelung ohne Aufsetzen; die Sperre nahm ihn als ‚den einen Klick nach dem
  Wischen‘. Am Gerät gibt jedes neue Aufsetzen die Sperre frei – die Prüfung setzt jetzt wie ein Finger auf (`tippeLayer`); allein grün.

## 4.49.1 – 02.11.2026

AppDesign 4.49.1 · Designrichtlinie allgemein 4.49.1 · Zusammenarbeit allgemein 3.5.0 · geprüft mit Reiselogbuch 3.47.1

**Korrektur APD-109 (Usertest P-90: P-90/1, /2, /4 nicht ok)** – dein Ja vom 02.11.2026, Sitzung 0074 (Variante a ‚am document‘, Wortlaut
Designrichtlinie 13 bestätigt); Testfall-Liste `arbeit/APD-109 Testfall-Liste.md` (APD-109/C-1 bis C-9). Usertest im Reiselogbuch: P-91.

- **Befund (gemessen):** Am iPad wirkte das Antippen des Titels nie (Kopfzeile, Seitenleiste), am iPhone nur in der Kopfzeile und in Fenstern.
  Messung am iPad (`tests/messungen/2026-11-02 iPad quer Titel antippen Messmodus.txt`): mit laufendem Messmodus kommt nach dem Loslassen auf
  `span.nb-title` der Klick und der Inhalt rollt; ohne Messung nicht (Nutzer). Der Messmodus hört am `document`, R-2.7 hörte nur am `window`.
- **Behoben (`ui.js`, R-2.7):** der Klick-Hörer von ‚Titel antippen‘ hängt am `document`. Die Sperren am `window` (Tipp hält das Rollen an,
  Wischen, langes Drücken) laufen weiterhin vorher.
- **Designrichtlinie 13 neu ‚Klick nur mit Hörer‘** (Wortlaut bestätigt; der Pfad der Messung ist der tatsächliche Dateiname in
  `tests/messungen/` statt `messung-2026-11-02-0846.txt`).
- **Safari-Modell `safariKlick` (`tests/safari.mjs`, APD-109/C-1, C-2):** nimmt echte Klicks (und mousedown/mouseup) auf nicht antippbare Elemente
  weg, wenn weder Element noch Elemente darüber noch `document` einen Hörer haben (click, mousedown, mouseup, onclick …); antippbar sind auch Links,
  Formular-Elemente, `tabindex` und `cursor: pointer`; Hörer am `window` zählen nicht, ebenso wenig die der Prüfumgebung. `pruefe.mjs` setzt es
  als erstes Init-Skript in **jede** Seite (alle Ansichten, Chromium und WebKit). Selbsttest `checkSafariKlick` (`tests/ablauf.mjs`) im
  Reiselogbuch-Ablauf `ablauf-titel-oben`.
- **Gegenprobe (APD-109/C-3 bis C-5, C-9):** `ablauf-titel-oben` im neuen Modell gegen 3.47.0 (R-2.7 am `window`) rot: iPad quer und hoch
  Kopfzeile, iPad Seitenleiste, iPhone Startliste (14 Fehler, Chromium); grün blieben iPhone-Kopfzeile, alle Fenster und ‚Bewegung reduzieren‘
  am iPhone – genau wie am Gerät. Mit 4.49.1 grün in Chromium und WebKit.
- **Warum die Prüfung es übersah:** Chromium und WebKit der Prüfumgebung schicken jeden Klick; das Safari-Modell bildete die Regel nicht nach.
- **Beim ersten `los` (abgebrochen, nichts veröffentlicht):** der Selbsttest APD-109/C-1 war in der App-Seite rot – nach der Korrektur hört die App selbst am
  `document`, dort ist (wie am Gerät) jedes Element antippbar; der Selbsttest schaltet das `document` jetzt außer im Fall ‚document‘ ab
  (`__safariKlick.docZaehlt`). `ablauf-tastatur-still` spielte die neue Messung nach (ohne Tastatur) – jetzt ausgenommen wie in `ablauf-abspielen`.
  Dabei aufgefallen: `ablauf-tastatur-still` APD-36/B-8 (‚↑ bei offener Tastatur‘, feste Pause 500 ms) wackelt – allein dreimal rot (scrollTop 3),
  ohne Safari-Modell ebenso, mit gemessenem Stand nach 500 ms 0 bis 1 px grün; im zweiten `los` wieder rot – die Pause wartet jetzt mit
  `warteBis`, bis der Inhalt oben steht und die Tastatur zu ist (höchstens 3 s; offensichtlicher Prüffehler, ohne eigene Rückfrage behoben).

## 4.49.0 – 01.11.2026

AppDesign 4.49.0 · Designrichtlinie allgemein 4.49.0 · Zusammenarbeit allgemein 3.5.0 · geprüft mit Reiselogbuch 3.47.0

**APD-62 Teil APD-38/T-43 und APD-85 Teil 3** – dein Ja vom 01.11.2026, Sitzung 0073; Testfall-Liste und Wortlaut R-2.7 bestätigt am 31.10.2026,
Sitzung 0067 (`arbeit/APD-62 Titel antippen Testfall-Liste und Wortlaut.md`, APD-62/H-1 bis H-10), Testfall-Liste `arbeit/APD-85 Teil 3
Testfall-Liste.md` (APD-85/Z-1 bis APD-140/Z-6). Usertest im Reiselogbuch: P-90.

- **Titel antippen = nach oben (R-2.7, 15.3, 16, `ui.js`):** kurzes Antippen des Titels der Kopfzeile (`.nb-title`, `.pnav-title`) rollt den
  Inhalt sanft ganz nach oben, der Titel der Seitenleiste (`.side-head h2`) ihre Liste, der Titel der Fenster-Kopfzeile (`.dlg-head h3`) den
  Inhalt des Fensters – Ersatz für das Antippen der Statusleiste bei Apple, das in der Home-Bildschirm-App für eigene Rollbereiche nicht wirkt
  (Abweichung, 16). Schon oben: nichts. Gerollt wird Bild für Bild (Ausrollen, 0,3 bis 0,7 s je nach Weg) statt mit `scrollTo` smooth – das
  hält Chromium unter Last nicht verlässlich an und WebKit gar nicht; so heißt Anhalten nur ‚kein weiteres Bild‘. Jeder Tipp bzw. jedes Wischen
  hält das Rollen an und löst wie bei Apple sonst nichts aus (der Klick dieses Tipps entfällt – sonst öffnete er z. B. den Tag darunter; das
  stand nicht in der Testfall-Liste und kam beim Bau dazu). ‚Bewegung reduzieren‘: sofort oben, der Inhalt blendet über wie bei ‚Nach oben‘
  (R-1.9). Kein Rollen nach langem Drücken (R-2.5) und während eines Seitenwechsels bzw. Zurückwischens (R-7.5). Der Titel bleibt Überschrift (R-1.8).
- **Prüfung `checkTitelOben` (`tests/ablauf.mjs`, R-2.7):** gerollt, Titel antippen → ganz oben, mit Zwischenständen (sanft), Leiste und
  Fenster der Seite fest, die anderen Rollbereiche bleiben (APD-62/H-1 bis H-3); schon oben nichts (H-4); langes Drücken kein Rollen (H-5); ein Tipp
  in den Inhalt hält das Rollen an und löst keinen Klick aus (APD-62/H-6); ‚Bewegung reduzieren‘ ohne Zwischenstand (H-7); während eines
  Seitenwechsels nichts (APD-62/H-8). Im Reiselogbuch `ablauf-titel-oben` in allen vier Ansichten, Chromium und WebKit (H-9); Gegenprobe gegen 3.46.2:
  APD-62/H-1 bis H-3 rot in allen Bereichen (H-10).
- **Baustein `warteBis` (`tests/pruefe.mjs`, APD-85 Teil 3):** `warteBis(p, bedingung, { was, max, arg })` wartet, bis die Bedingung in der
  Seite wahr ist (in jedem Bild geprüft), höchstens `max` ms, und gibt sonst die Meldung mit `was` zurück – nie ein Hängen; dazu `t.warte`
  (meldet den Fehler). Ersetzt feste Pausen (`waitForTimeout`), die unter Last zu kurz sind. Selbsttest in `tests/lauf-selbsttest.mjs`:
  kehrt 50 bis 106 ms nach dem Start zurück, wenn die Bedingung nach 50 ms wahr wird (APD-85/Z-1), meldet nach `max` ohne Hängen (APD-140/Z-2), ein `warteBis`,
  das nicht wartet, fällt auf (APD-85/Z-6, Gegenprobe rot).
- **Wackler `ablauf-blatt` (Reiselogbuch, APD-85/Z-3 bis APD-140/Z-5):** die vier festen Pausen (Menü ‚Teilen‘ 150 ms, Start 400 ms, Eintrag öffnen
  600 ms, Blatt offen 700 ms) warten jetzt mit `warteBis` auf ihren Zustand, ebenso in `checkSheet` (`tests/ablauf.mjs`) die 600 ms nach dem
  Schließen eines Blatts (bis Blatt und Abbild weg sind und keine Bewegung läuft, höchstens 5 s) – diese Pause kam beim Bau dazu (dein Ja vom
  01.11.2026), weil die Lastprobe zeigte, dass die Fehler dort entstanden. Lastprobe APD-85/Z-4 (zehnmal gleichzeitig, Bewegungen vierfach
  verlangsamt): alter Stand alle 10 Läufe rot (je 54 Fehler, dazu einmal der echte Wackler ‚Escape: Fenster verschwindet sofort‘), nur die vier
  Pausen ersetzt noch 9 von 9 rot (54 Fehler, Ursache `checkSheet`), mit `checkSheet` zuerst 4 von 9 grün (Abbild noch nicht weg), am Ende
  **alle 10 grün**. Laufzeit APD-85/Z-5: allein Chromium 8:45, WebKit 8:37; unter der verlangsamten Last 1365 bis 1367 s statt 1075 bis
  1079 s – es wird jetzt bis zum wirklichen Ende der vierfach langsamen Bewegungen gewartet, statt nach fester Zeit weiterzumachen; in normaler
  Geschwindigkeit misst es der volle Lauf. In zwei der drei Lastproben hing je ein Lauf (abgebrochen; im vollen Lauf greift die Zeitgrenze von `lauf.mjs`).

## 4.48.2 – 01.11.2026

AppDesign 4.48.2 · Designrichtlinie allgemein 4.48.2 · Zusammenarbeit allgemein 3.5.0 · geprüft mit Reiselogbuch 3.46.2

**APD-107 Korrektur aus P-88** – dein Ja vom 01.11.2026, Sitzung 0071 (Muster `arbeit/APD-107 Muster.html`, Variante C; Wortlaut R-3.6 und 4
bestätigt, `arbeit/APD-107 Wortlaut.md`); Testfall-Liste `arbeit/APD-107 Testfall-Liste.md` (APD-107/S-1 bis S-13). Usertest im Reiselogbuch: P-89.

- **Leisten-Knopf hebt sich (R-3.6, 4, `design.css`):** ein Knopf einer Leiste (Kopfzeile, Fenster-Kopfzeile, Seitenleiste, schwebende Knöpfe –
  dieselbe Auswahl wie die Großanzeige, `GROSS_SEL`) wird beim Berühren nicht mehr blass, sondern hebt sich als helle Fläche (`--heben`: hell
  `#ffffff`, dunkel `#636366`) mit Schatten auf das 1,3-Fache über seine Kapsel, zuoberst (`z-index`), das Icon bleibt kräftig; ‚Bewegung
  reduzieren‘: Fläche und Schatten ohne Wachsen; Loslassen senkt ihn in 0,2 s. Andere Schaltflächen (Kapsel ‚Wetter‘, Knöpfe im Fenster) werden
  blass wie bisher.
- **Loslassen nach dem Wegziehen (R-3.6, `ui.js`):** die Sperre `beruehrWeg` gilt bis zum Loslassen (ohne Zeitgrenze) und dann noch 400 ms für
  den Klick, der ihm folgt; ein neues Berühren oder eine Taste gibt sofort frei. Vorher galt sie 600 ms ab dem Abbruch – Safari meldet beim
  Wegziehen in einer Leiste kein pointercancel und schickt beim Loslassen den Klick (Messung P-88/1: 843 ms danach öffnete sich das Menü).
- **Smiley-Kreis im Fenster (15.12, `onLongPress`):** der helle Kreis `.schwebt` hängt im offenen Fenster (wie die Großanzeige), gemessen und
  nachgerückt, falls das Fenster verschoben ist – an `body` lag er hinter dem modalen Fenster (P-88/4).
- **Prüfungen (`tests/ablauf.mjs`):** `checkBeruehren` – Leisten-Knopf hell, Schatten, 1,3-fach, zuoberst (an allen vier Rändern antippbar),
  ‚Bewegung reduzieren‘ ohne Wachsen, senkt sich in 0,2 s (APD-107/S-10, S-12, S-13); Wegziehen, 1 s liegen lassen, loslassen löst nichts aus
  (APD-107/S-1, S-2, S-4), danach Antippen genau einmal (S-5), nach einem Abbruch die Leertaste sofort (S-6); Kapsel bleibt blass (S-11);
  `checkAnheben` – Kreis im offenen Fenster und an seiner Mitte zuoberst (APD-107/S-7); `finger` neu mit `['abbruch']` und `['klickNach', ms]`.
  Rot gegen 4.48.1 (APD-107/S-1, S-2, S-4, S-6, S-7, S-10, S-12, S-13), grün mit 4.48.2. **Warum die Prüfungen es übersahen:** `checkBeruehren` ließ sofort nach dem Wegziehen los (innerhalb der 600 ms) und schickte den Klick im selben Schritt wie das Loslassen – so sperrte zusätzlich ‚Wischen tippt nie an‘ (`navKlickWeg`), das sich mit `setTimeout 0` wieder löst. Safari schickt den Klick erst danach als eigene Aufgabe (Vermutung, passt zur Messung P-88/1); die Prüfung lässt jetzt 1 s liegen und schickt den Klick 30 ms später. `checkAnheben` prüfte nur, ob es den Kreis gibt, nicht, ob er zuoberst liegt. Dass ein blasses Icon unter dem Finger nicht zu sehen ist, zeigt nur das Gerät.

## 4.48.1 – 01.11.2026

AppDesign 4.48.1 · Designrichtlinie allgemein 4.48.1 · Zusammenarbeit allgemein 3.5.0 · geprüft mit Reiselogbuch 3.46.1

**APD-106 Korrektur aus P-87** – dein Ja vom 01.11.2026, Sitzung 0070 (Muster Smiley Variante C `arbeit/APD-106 Smiley Muster.html`; Wortlaut
R-3.5, R-3.6, R-8.1, 4, 13 und 15.12 bestätigt, Backlog APD-106); Testfall-Liste `arbeit/APD-106 Testfall-Liste.md` (APD-106/H-1 bis H-14), mit
**RLB-115** aus dem Reiselogbuch. Usertest im Reiselogbuch: P-88.

- **Antipp-Markierung aus (R-3.6, 4, `design.css`):** `-webkit-tap-highlight-color: transparent` für alle Elemente – das Grau beim Berühren am
  Gerät war Safaris Antipp-Markierung (Messung 01.11.2026: Variante A grau, B mit transparent nicht).
- **Keine Textauswahl und Lupe (R-3.6, `design.css`, `ui.js`):** `user-select: none` und `-webkit-touch-callout: none` für `.side-row`, `.irow`,
  Menüzeilen, `#app [data-day]`, Kapsel, Smiley-Leiste, `.chips`, `.weiter` und jede Zeile mit eigener Aktion (`.tippziel`, setzt ui.js beim
  Berühren).
- **Smiley halten (R-3.5, 15.12, `onLongPress`):** neue Option `{ entfernen: true }` – langes Drücken löst erst nach 1 s aus (`LANG_ENTFERNEN`;
  sonst 0,6 s, `LANG_DAUER`). In der Kapsel hebt sich das Zeichen auf einem hellen Kreis mit Schatten als eigene Ebene über die Leiste
  (`.schwebt`, `position: fixed`, `aria-hidden`, fängt kein Antippen ab, wächst auf 1,3; ‚Bewegung reduzieren‘: ohne Wachsen) – der
  `drop-shadow` am Emoji war am Gerät nicht zu sehen, und die Kapsel schnitte einen Kreis darin ab.
- **Kante beim Halten der Lage (RLB-115, R-8.1, `ui.js`):** `keepKante` = Leiste plus haftender Tabellenkopf des Eintrags; `topAnchor`,
  `restoreTop` und `openAt` rechnen damit – nach dem Aus- und Einblenden der Seitenleiste stand der oberste Tag vorher halb unter dem
  Tabellenkopf (nur `openAt` zog ihn ab).
- **Prüfungen (`tests/ablauf.mjs`, `tests/safari.mjs`):** `checkSideToggle` prüft nach jedem Umschalten, dass der vorher ganz sichtbare Eintrag
  ganz unter Leiste und Tabellenkopf steht (neu `at: null` = nicht rollen); `checkBeruehren` APD-106/H-1, APD-106/H-2 (Antipp-Markierung, Textauswahl);
  `checkAnheben` mit `entfernen` APD-106/H-4 bis APD-106/H-6 (Kreis über der Leiste, mittig, Schatten, Frage nicht vor 1 s, nichts markiert); `finger` meldet
  dazu Antipp-Markierung, Textauswahl und die schwebende Ebene; Safari-Modell `safariHalten` (Grau und Textauswahl aus dem berechneten Stil,
  Designrichtlinie 13). Rot gegen 4.48.0, grün mit 4.48.1 (Chromium und WebKit). **Warum die Prüfungen es übersahen:** nachgebildete
  Zeiger-Ereignisse lösen Antipp-Markierung, Textauswahl und Lupe nicht aus, und der Schatten wurde nur berechnet, nicht gesehen;
  `checkSideToggle` prüfte nur, welcher Eintrag oben steht.

## 4.48.0 – 31.10.2026

AppDesign 4.48.0 · Designrichtlinie allgemein 4.48.0 · Zusammenarbeit allgemein 3.5.0 · geprüft mit Reiselogbuch 3.46.0

**APD-104 Großanzeige für Leisten-Knöpfe** (aus APD-101) – dein Ja vom 31.10.2026, Sitzung 0068 (Variante A, Muster `arbeit/APD-104 Muster.html`;
Wortlaut 15.3, R-2.6 und 16 bestätigt in `arbeit/APD-104 Wortlaut.md`); Testfall-Liste `arbeit/APD-104 Testfall-Liste.md` (APD-104/L-1 bis L-9).
**APD-105 Antippen und langes Drücken** (aus APD-62, APD-38/T-33 und APD-38/T-34) – dein Ja vom 31.10.2026, Sitzung 0068 (Variante C, Muster
`arbeit/APD-105 Muster.html`; Wortlaut 4, R-3.6, R-3.5 und 15.12 bestätigt in `arbeit/APD-105 Wortlaut.md`); Testfall-Liste
`arbeit/APD-105 Testfall-Liste.md` (APD-105/B-1 bis B-8). **APD-103 Lücke im Regelwächter** – dein Ja vom 31.10.2026, Sitzung 0068 (Wortlaut
Zusammenarbeit 2.8 und Testfall-Liste `arbeit/APD-103 Testfall-Liste.md` APD-103/D-1 bis D-9 bestätigt). Usertest im Reiselogbuch: P-87.

- **Großanzeige (APD-104, 15.3, R-2.6, `ui.js` und `design.css`):** ab der Textgröße AX1 (`html.ts-ax`) zeigt langes Drücken (0,6 s still,
  R-3.5) auf einen Knopf der Kopfzeile, Suchzeile, Fenster-Kopfzeile, Seitenleiste (Kopf und Suche) oder der schwebenden Knöpfe Icon und Namen
  (`aria-label`) groß in der Mitte des sichtbaren Bereichs (`.grossanzeige`, Schrift 1rem = mit der Textgröße, Icon 2,6 em, Glas-Hintergrund,
  ganz auf dem Bildschirm). Gleiten über die Knöpfe wechselt die Anzeige (verdeckte Knöpfe unter einem offenen Menü zählen nicht); Loslassen
  über einem Knopf löst ihn genau einmal aus, daneben schließt sie nur. Esc schließt nur sie (am iPhone kein ‚zurück‘), Drehen schließt sie ohne
  Auslösen. Solange sie offen ist, rollt die Seite nicht mit (der Finger bleibt bei der Anzeige). Unter AX1 und bei kurzem Antippen nichts
  davon. Nur zu sehen (`aria-hidden`), VoiceOver nennt jeden Knopf wie bisher (R-1.8). Leisten-Knöpfe ohne Lupe und Safari-Menü.
- **Berühren (APD-105, 4, R-3.6, `ui.js` und `design.css`):** solange der Finger liegt, wird eine Schaltfläche blass (`.beruehrt`, Deckkraft
  35 %), eine Listen- oder Tabellenzeile grau (`--beruehrt`; Seitenleiste, Liste, Menüzeile, Tageszeile, Tageskasten – Zeilen ohne `<button>`
  zählen, wenn die App ihnen ein `onclick` gibt). Schaltflächen in festen Leisten und Fenster-Köpfen sofort, in Rollbereichen (jede Fläche mit
  `overflow` auto/scroll: Liste, Smiley-Leiste, Kapsel, Inhalt eines Fensters) erst nach 80 ms. Mehr als 10 px Wandern oder Rollen hebt die
  Rückmeldung auf, der Klick danach löst nichts aus; Loslassen blendet in 0,15 s aus (`.beruehrt-aus`). Gesperrte Schaltflächen zeigen nichts;
  ‚blau getönt = gedrückt‘ (`.on`) bleibt unberührt.
- **Anheben (APD-105, R-3.5, `onLongPress`):** jeder Eintrag mit eigener Aktion für langes Drücken hebt sich ab 0,15 s an (`.hebt`: wächst,
  Schatten) und senkt sich bei Abbruch und beim Auslösen wieder. In der Kapsel (Smiley) wächst das Zeichen auf das 1,25-Fache und wirft einen
  Schatten, ohne Karte dahinter – sonst schnitte der Rand der Kapsel sie ab (Abweichung vom Muster, das eine weiße Karte zeigte); andere
  Einträge (Zeile der Seitenleiste) wachsen um 3 %. ‚Bewegung reduzieren‘: nur Schatten.
- **Neue bzw. ergänzte Regeln (Katalog 17) mit Prüfungen in `tests/ablauf.mjs`:** R-2.6 `checkGrossanzeige` (APD-104/L-1 bis L-9, Esc),
  R-3.6 `checkBeruehren` (APD-105/B-1 bis B-4: sofort bzw. nach 80 ms gemessen, Deckkraft 35 % bzw. Grau, Ausblenden 0,15 s, Wegziehen und
  Rollen ohne Auslösen, gesperrt), R-3.5 `checkAnheben` (APD-105/B-5, B-6, B-8); dazu `finger` (nachgebildete Berührung wie Safari: alle
  Ereignisse am Element unter dem Aufsetzen, der Klick danach wie der Browser).
- **Regelwächter APD-84/W-14 mit Rückfall (APD-103, `werkzeug/regelwaechter.mjs`, Zusammenarbeit 3.5.0 2.8):** lässt sich der Satz ‚Kontext N‘ vor
  einem Fenster nicht prüfen – die Ausgabe davor steht nach einem Denkschritt nicht wörtlich in der Sitzungsdatei, oder das Fenster steht beim
  Zeigen noch nicht darin –, verlangt der Wächter einen Aufruf von `messung.mjs` mit Kontext seit der vorigen Nachricht bzw. dem vorigen Fenster,
  sonst lehnt er ab (bisher durch, APD-99/C-7, C-8). `tests/regelwaechter.mjs` APD-103/D-1 bis D-8 (D-7: der Ablauf aus 0065 – rot gegen 4.47.0,
  grün jetzt); Gegenprobe APD-103/D-9 mit `REGELWAECHTER_AUS=W-14-Rückfall`: D-2, D-3, D-5, D-7 rot.

## 4.47.0 – 31.10.2026

AppDesign 4.47.0 · Designrichtlinie allgemein 4.47.0 · Zusammenarbeit allgemein 3.4.0 · geprüft mit Reiselogbuch 3.45.0

**APD-101 Gekürzter Titel – Sprechblase** (aus RLB-113/E-6) – dein Ja vom 31.10.2026, Sitzung 0065 (Variante B, Muster `arbeit/bilder/APD-101 4`
und `5`; Wortlaut 15.8, 15.3, R-2.5 und 16 bestätigt in `arbeit/APD-101 Wortlaut.md`); Testfall-Liste `arbeit/APD-101 Testfall-Liste.md`
(APD-101/L-1 bis L-13). **APD-102 `los` bei neuerer `main`** – dein Ja vom 31.10.2026, Sitzung 0065 (Variante a; Wortlaut `CLAUDE.md` bestätigt in
`arbeit/APD-102 Wortlaut.md`); Testfall-Liste `arbeit/APD-102 Testfall-Liste.md` (APD-102/M-1 bis M-8). Usertest im Reiselogbuch: P-86.

- **Gekürzter Titel (APD-101, 15.8, 15.3, `ui.js` und `design.css`):** ist der Titel der Kopfzeile (`.nb-title`, `.pnav-title`) oder der
  Fenster-Kopfzeile (`.dlg-head h3`) mit ‚…‘ gekürzt, zeigt langes Drücken (0,6 s still, R-3.5) den ganzen Titel in einer Sprechblase
  `.titel-blase` direkt unter der Zeile – Pfeil zur Mitte des Titels, Schrift wie der Titel, bricht um, mindestens so breit wie eine Abfrage,
  ganz auf dem Bildschirm (R-4.5). Sie bleibt nach dem Loslassen stehen; der nächste Tipp irgendwo schließt **nur** sie (der Klick dahinter
  und das Fokussieren eines Felds entfallen), ebenso Rollen, Esc und Drehen. Ein ganz sichtbarer Titel und kurzes Antippen zeigen nichts.
  Für VoiceOver trägt der Titel selbst den ganzen Text (R-1.8), die Blase ist nur zu sehen. Titel ohne Textauswahl und Safari-Menü beim
  langen Drücken. Abweichung von Apple (Großanzeige in der Mitte): Zeile ‚Keine Großanzeige‘ in 16.
- **Neue Regel R-2.5 (Katalog 17) mit Prüfung `checkTitelBlase` in `tests/ablauf.mjs`:** Text gleich dem Titel, nicht gekürzt, ganz auf
  dem Bildschirm, über keinem Knopf der Leiste, direkt unter der Zeile, Pfeil zur Titelmitte, Schrift wie der Titel; Antippen, Wandern
  (32 px) und Rollen beim Drücken zeigen nichts; Tipp daneben schließt nur sie (Fenster bleibt, kein Menü, Inhalt unverändert); Rollen und
  Esc schließen sie; ganz sichtbarer Titel zeigt nichts (APD-101/L-5).
- **`los` führt eine neuere `main` vor dem Prüflauf zusammen (APD-102, `werkzeug/veroeffentlichen.mjs`):** vor allen Prüfungen holt `los`
  `origin/main` beider Repos; ist `main` neuer als der Vorbereitungs-Zweig, führt es sie zusammen (‚Merge origin/main in vorbereitung-X.Y.Z‘,
  Meldung ‚main ist neuer – in den Zweig zusammengeführt‘) und prüft genau diesen Stand. Bei einem Konflikt Abbruch **vor** dem Prüflauf:
  Zusammenführung zurückgenommen, Zweig und Arbeitsordner unverändert, Dateien und Weg genannt, nichts gepusht – ein Konflikt in der App
  hält auch AppDesign zurück. Ändert sich `main` während des Prüflaufs noch einmal: zusammengeführt beim Veröffentlichen mit Hinweis im
  Ergebnis bzw. bei Konflikt Abbruch ohne Push mit Datei und Weg (vorher Programmfehler mit Stapel). Selbsttest: APD-102/M-1 bis M-8 (M-7 mit
  nachgebildet scheiterndem `git fetch`; Gegenprobe APD-102/M-8 mit `VEROEFF_OHNE_VORHER=1`: APD-102/M-2 und APD-102/M-3 rot).
- **`CLAUDE.md` 2.10.0:** Klammer zu `los` nach dem bestätigten Wortlaut (zusammenführen vor dem Prüflauf, ~60 min).

## 4.46.0 – 31.10.2026

AppDesign 4.46.0 · Designrichtlinie allgemein 4.46.0 · Zusammenarbeit allgemein 3.4.0 · geprüft mit Reiselogbuch 3.44.0

**APD-100 Abschnittsköpfe in der Liste** (aus RLB-114) – dein Ja vom 31.10.2026, Sitzung 0063 (Wortlaut 15.4 und R-7.6 bestätigt in
`arbeit/RLB-114 APD-100 Wortlaut.md`, Muster A2 hell, Vorbild Notizen); Testfall-Liste `arbeit/RLB-114 Testfall-Liste.md` (RLB-114/Y-1 bis Y-12).
Usertest im Reiselogbuch: P-85.

- **Baustein `.side-sec` (15.4, `design.css`):** Überschrift über jeder Gruppe der zentralen Liste, auch über der ersten – genau wie die
  Überschrift des Kopfs (Title 3 `--tb-title3`, fett, Textfarbe, wächst mit der Textgröße wie sie), linksbündig über den Kacheln, rollt mit
  (haftet nicht, APD-46 bleibt später), nicht antippbar; als `h3` eine Überschrift für VoiceOver.
- **Neue Regel R-7.6 (Katalog 17, `hig.mjs`) nach jedem Schritt:** hat die Liste Köpfe, steht einer über der ersten Gruppe; jeder Kopf hat
  Einträge unter sich (bei der Suche nur Gruppen mit Treffern); Größe, Stärke, Farbe und Schrift wie `.side-head h2`; nicht haftend; Rolle
  heading; nicht in einer Schaltfläche. `checkText` (R-1.10) misst die Köpfe deshalb wie die Leisten (höchstens XXXL, 26 px) statt nach
  Apples Inhaltswert für Title 3 (55 px bei AX5) – bei AX5 stünden sonst die Jahre doppelt so groß wie ‚Reiselogbücher‘ darüber (Frage im Bericht).
- **Gegenproben:** im Reiselogbuch `ablauf-jahre` mit `PRUEF_GEGENPROBE=jahre:oben` (oberster Kopf fehlt – R-7.6 ‚über der ersten Gruppe
  fehlt der Kopf‘), `jahre:halbfett` (R-7.6 ‚nicht wie die Überschrift des Kopfs‘), `jahre:ende` (Jahr des Endes) – alle rot.

## 4.45.0 – 31.10.2026

AppDesign 4.45.0 · Designrichtlinie allgemein 4.45.0 · Zusammenarbeit allgemein 3.4.0 · geprüft mit Reiselogbuch 3.43.0

**APD-97 iPad hoch: Seitenleiste neben dem Inhalt, Tabellen im schmalen Inhalt als Kästen** (aus deiner Rückmeldung zu P-82 ‚Sonstiges‘) –
dein Ja vom 31.10.2026, Sitzung 0060 (Wortlaut, Muster und Testfall-Liste bestätigt; Vorbild Einstellungen und Notizen am iPad,
`apple-referenz/ipad/`); Testfall-Liste `arbeit/APD-97 Testfall-Liste.md` (APD-97/L-1 bis L-10, D-1 bis D-11). Usertest im Reiselogbuch: P-84.

- **Seitenleiste hoch fest (15.4, R-7.5):** am iPad steht die Seitenleiste quer und hoch fest links neben dem Inhalt (Apple `tile` statt
  `overlay`) – keine Abdunkelung, die Auswahl lässt sie stehen, ausblenden nur mit panel-left, hereinwischen mit Mitschieben wie quer.
  `tests/ablauf.mjs` – `checkNavigation` prüft am iPad hoch dieselben Gesten wie quer (APD-68/Q-1 bis APD-135/Q-12).
- **Schmaler Inhalt als Kästen (15.13, R-6.6 neu):** ist der Inhalt schmaler als 700 px (gleiche Grenze wie `isPhone()`), zeigt er jede
  Tabelle als Kästen wie am iPhone; Ausgabe und Vorschau bleiben Tabellen. Neu in `ui.js`: `SCHMAL` und `inhaltSchmal(el)`. Neue Prüfung
  `hig.mjs` (R-6.6) nach jedem Schritt: im iPad-Aufbau keine Tabelle im Inhalt unter 700 px.
- **Vergleichsbilder:** `apple-referenz/ipad/einstellungen/` und `apple-referenz/ipad/notizen/` (hoch und quer, verpixelt).
- **Korrekturen vor der Veröffentlichung** (Sitzung 0061 – der volle Prüflauf in 0060 war rot, nur bei großer Schrift am iPad hoch):
  - **Oberster Eintrag bleibt auf den Pixel (R-8.1, `ui.js` – `keepPlace`):** steht der erste Eintrag ganz unter der Kante (darüber der Kopf des Inhalts), bleibt beim Ein-
    und Ausblenden der Seitenleiste sein Abstand in px; bisher als Anteil seiner Höhe – bei AX5 wurde der Kasten im breiteren Inhalt
    niedriger und rückte um 30 px (APD-68/Q-3, APD-135/Q-5). Beim Drehen bleibt es beim Anteil.
  - **Zeile unter dem Titel der Seitenleiste bricht um (R-6.3, `design.css`):** ‚24.08.2026 - 05.09.2026 · läuft gerade‘ stand immer
    einzeilig; hoch ist die feste Seitenleiste höchstens 420 px breit (darübergelegt waren es bis 70 %) – bei XXL und XXXL ragte die Zeile
    hinaus. Jetzt bricht sie um, sobald die Seitenleiste ihre Höchstbreite erreicht.
  - **Warum die Prüfung es vorher übersah:** vor `los` liefen die geänderten Prüfungen nicht mit großer Schrift (`PRUEF_TEXT`).
- **Korrektur der Prüfung vor der Veröffentlichung** (Sitzung 0062 – `los` in 0061 rot, nur WebKit am iPad hoch, APD-68/Q-8 und APD-135/Q-9):
  - **Wischen mit der Maus wie mit dem Finger (`tests/safari.mjs` – neu `mausWieFinger`, genutzt von `checkNavigation`):** der Zug ‚nach
    links‘ (APD-68/Q-7) begann hoch auf einem Link in einem Kasten; ein Mauszug startet dort Ziehen-und-Ablegen, WebKit schickte danach weder
    `pointerup` noch `pointercancel`, der Klick auf das Menü kam ohne `pointerdown` an – das Menü ging nicht auf, der Zug von APD-68/Q-8 holte die
    Seitenleiste herein, APD-68/Q-9 folgte daraus. Am Gerät beginnt ein kurzer Fingerzug nie Ziehen-und-Ablegen; die Prüfung verhindert es jetzt
    (`dragstart`). Die App ist unverändert.
  - **Warum die Prüfung es vorher übersah:** vor APD-97 liefen die Q-Fälle nur quer – dort liegt an dieser Stelle kein Link (Tabelle).
- **Regeltexte zu APD-97** (dein Ja vom 31.10.2026, Sitzung 0062, Wortlaut bestätigt): Designrichtlinie 13 ‚Kein Scroll-Anker‘ – ändert
  die App die Anordnung, bleibt beim ersten Eintrag ganz unter der Leiste der Abstand in px; 15.4 ‚Drehen‘ – Auslöser nur noch panel-left
  bzw. Hereinwischen.
- **APD-94 hinfällig durch APD-97:** hoch gibt es keine Abdunkelung mehr, die beim Drehen mit offenem Menü ungesperrt bliebe; das Reiselogbuch
  prüft in `ablauf-markierung-menues` wieder auch quer → hoch (bisher nur hoch → quer).

**APD-99 Kontextstand vor jedem Auswahlfenster** – dein Ja vom 31.10.2026, Sitzungen 0060 und 0062 (Wortlaut bestätigt); Testfall-Liste
`arbeit/APD-99 Testfall-Liste.md` (APD-99/C-1 bis C-13).

- **Zusammenarbeit 3.4.0:** Kasten ‚Jede Antwort‘ Punkt 9 – vor **jedem** Auswahlfenster der Kontextstand als Satz mit ‚Kontext N‘ aus
  `messung.mjs` (jetzt **W**); 0 Nr. 28 ergänzt, 0 Nr. 21 verweist darauf; 2.8 beschreibt die neue Prüfung.
- **Regelwächter APD-84/W-14 (`werkzeug/regelwaechter.mjs` – `pruefeKontext`):** vor dem Zeigen und beim Stop – die letzte Ausgabe vor dem Fenster
  braucht außerhalb der Zeitzeile einen Satz mit ‚Kontext N‘, N wie im letzten Aufruf von `messung.mjs` davor; ist die Ausgabe nicht
  wörtlich gespeichert (nach einem Denkschritt), lässt er durch. `tests/regelwaechter.mjs` APD-84/W-1 bis W-14 mit Gegenprobe, dazu eine echte
  Antwort aus 0062 (Fenster zu Regel 13 ohne Kontextstand).

## 4.44.1 – 30.10.2026

AppDesign 4.44.1 · Designrichtlinie allgemein 4.44.1 · Zusammenarbeit allgemein 3.3.0 · geprüft mit Reiselogbuch 3.42.1

**APD-98 Bezeichnung im Kasten mit Feldern** (aus deiner Rückmeldung zu P-82/3) und **APD-96 Kontextstand vor der Bau-Frage** – dein Ja vom
30.10.2026, Sitzung 0059 (Wortlaut beider Regeln bestätigt, Muster Variante B1); Testfall-Liste `arbeit/RLB-112 Testfall-Liste.md`
(RLB-112/U-2, U-5). Usertest im Reiselogbuch: P-83.

- **APD-98 – Bezeichnung im Kasten mit Feldern (15.10, R-6.5):** Text in der ersten Spalte (`.k.word`, Buchstaben neben einem Emoji `.w`)
  normal (400), in Textgröße und Textfarbe wie der Wert – Apple-Standard (UIKit valueCell) und R-5.8; bisher ein Wort halbfett in
  Headline, neben einem Emoji klein grau. Emojis bleiben klein. Icon und Text (`.k > .l`) stehen mittig zur ersten Zeile des Werts, auch bei
  mehrzeiligem Wert; bei großer Schrift (ts-um) weiter über dem Wert. Neue Prüfung `hig.mjs` – `kastenBezeichnung` (exportiert) nach jedem
  Schritt; Gegenprobe im Reiselogbuch (`ablauf-preis-km`, RLB-112/U-5: halbfette, verschobene Bezeichnung wird gemeldet).
- **APD-96 – Kontextstand vor der Bau-Frage (Zusammenarbeit 0 Nr. 21, Kasten ‚Jede Antwort‘ 9):** unmittelbar vor ‚Soll ich Version …
  erstellen?‘ der Kontextstand als Satz mit ‚Kontext N‘ aus `messung.mjs`, abgelesen; die Zeitzeile steht nur ganz am Ende (sonst lehnt der Regelwächter die Antwort ab).

## 4.44.0 – 30.10.2026

AppDesign 4.44.0 · Designrichtlinie allgemein 4.44.0 · Zusammenarbeit allgemein 3.2.0 · geprüft mit Reiselogbuch 3.42.0

**APD-95 Bezeichnungen normal statt fett** (aus deiner Rückmeldung zu P-81/6) – dein Ja vom 30.10.2026, Sitzung 0058 (Wortlaut der Regeln
bestätigt); Testfall-Liste `arbeit/RLB-111 APD-95 Testfall-Liste.md` (APD-95/B-1 bis B-5, RLB-111/M-2). Usertest im Reiselogbuch: P-82.

- **APD-95 – Bezeichnungen in normaler Schrift (8, R-5.8):** `label` in `design.css` normal (400) statt halbfett; halbfett bleiben nur
  Überschriften (`.step-head label` – Schritt-Titel mit Nummer, `.step > label` – Kasten-Überschrift). Einheiten nach einem Feld (‚€‘, ‚km‘)
  normal und so groß wie das Feld (`.kosten > span`, `.zahl-einheit > span`: mindestens 16 px wie der Feldtext, R-1.3 – im vollen
  Lauf bei Textgröße 14 gefunden). Neue Prüfung `hig.mjs` – `bezeichnungen` (exportiert) nach jedem Schritt; Gegenprobe im Reiselogbuch
  (`ablauf-preis-km`, APD-95/B-5: halbfette Bezeichnung und große Einheit werden gemeldet).
- **Schmales Zahlenfeld (8, APD-93 geändert):** `input.zahl-schmal` steht ohne Fokus bündig am rechten Rand (Innenabstand 16 px wie das
  Betragsfeld); mit Fokus (ⓧ, `.mitx`) rückt die Zahl für das ⓧ nach links – wie beim Betragsfeld und bei Apple (whileEditing). Kommazahlen
  über `--ziffern` (z. B. 3.5 für ‚99,9‘).

## 4.43.0 – 30.10.2026

AppDesign 4.43.0 · Designrichtlinie allgemein 4.43.0 · Zusammenarbeit allgemein 3.2.0 · geprüft mit Reiselogbuch 3.41.0

**APD-91 Suche im Mehr-Menü**, **APD-92 ‚Darstellung‘ im Mehr-Menü der Seitenleiste** und **APD-93 schmale Zahlenfelder** – dein Ja vom
30.10.2026, Sitzung 0057; Testfall-Listen `arbeit/APD-91 Testfall-Liste.md` (APD-91/S-1 bis S-18) und
`arbeit/APD-92 APD-93 RLB-108 RLB-109 RLB-110 Testfall-Liste.md` (APD-92/D-1 bis D-8, APD-93/L-5, L-6). Usertest im Reiselogbuch: P-81.

- **APD-91 – Suche im Mehr-Menü (15.2, 15.3, 15.4, R-2.3, R-4.7, 16):** `suchenMenuItems(act)` (ui.js) gibt ‚Suchen‘ (search) mit Strich
  darunter als ersten Teil eines Mehr-Menüs; die Lupe in der Kapsel entfällt. `sucheBeendenHtml(id)` – runder Knopf x ‚Suche beenden‘ rechts
  in der Suchzeile (Eintrag und Liste). ⌘F: `sucheAnmelden(fn)` – die App entscheidet, ob im offenen Eintrag oder in allen gesucht wird;
  bei offenem Fenster, Meldung oder Menü wirkt ⌘F nicht. Zwei neue bewusste Abweichungen in 16 (Suche der Liste im Mehr-Menü, Suchzeile am
  iPhone oben). Prüfungen (ablauf.mjs): `sucheAuf` (öffnet über das Menü), `checkSearchPlace` neu (‚Suchen‘ zuerst mit Strich, keine Lupe
  in einer Kapsel; ersetzt APD-22 ‚Lupe am Ende der Kapsel‘), `checkSucheBeenden` (APD-91/S-4 bis S-6, S-15, S-18), `checkCmdF` (S-8 bis S-11);
  `checkSearch`, `checkListSearch`, `checkSearchTop`, `checkFab` und `checkNavigation` öffnen die Suche über das Menü und beenden sie mit x.
- **APD-92 – Darstellung (2, R-1.2):** `darstellungMenuItem()` (ui.js) – ‚Darstellung ›‘ für das Mehr-Menü der Seitenleiste (iPhone:
  Startliste) nach Backup erstellen und Backup laden, nie im Menü eines Eintrags. `hig.mjs` prüft die Stelle (R-1.2: ein offenes Menü mit
  ‚Darstellung‘ muss von einem Knopf in `#side` kommen).
- **APD-93 – schmale Zahlenfelder (8, R-5.1):** Komponente `input.zahl-schmal` mit `.zahl-einheit` (design.css): rechtsbündig, so breit wie
  `--ziffern` Ziffern (Voreinstellung 2) plus Innenabstand und ⓧ-Platz, der immer frei bleibt – die Zahl springt nicht, wenn das ⓧ
  erscheint; wächst mit der Schrift.
- **Gegenproben:** ‚Suchen‘ nicht zuerst, Lupe in der Kapsel, ⌘F aus und x ohne Wirkung (APD-91/S-17) sowie ‚Darstellung‘ im Menü eines
  Eintrags (APD-92/D-8) werden rot (einmal in dieser Sitzung in Chromium geprüft).
- **Auffällig, nicht behoben:** APD-94 (Seitenleiste beim Drehen quer → hoch mit offenem Menü nicht gesperrt) zeigte sich auch mit dem
  Untermenü ‚Darstellung‘ in der Seitenleiste; die neue Prüfung dreht deshalb hoch → quer wie in 4.42.0.

## 4.42.0 – 30.10.2026

AppDesign 4.42.0 · Designrichtlinie allgemein 4.42.0 · Zusammenarbeit allgemein 3.2.0 · geprüft mit Reiselogbuch 3.40.0

**APD-85 Teil 1 Prüflauf wackelt**, **APD-87 Mehr-Knopf zeigt, ob das Menü offen ist** und **APD-90 Icon und Text bleiben zusammen** –
dein Ja vom 30.10.2026, Sitzung 0056; Testfall-Listen `arbeit/APD-85 Testfall-Liste.md` (APD-85/W-1 bis W-12),
`arbeit/APD-87 Testfall-Liste.md` (APD-87/E-1 bis APD-87/E-12), `arbeit/APD-90 Testfall-Liste.md` (APD-90/U-1 bis U-7). Usertest im Reiselogbuch: P-80.

- **APD-87 – Mehr-Knopf (15.6, Icon-Tabelle 5, R-4.1):** bei offenem Menü zeigt der Mehr-Knopf drei senkrechte Punkte (`ellipsis-vertical`)
  und ist blau getönt, beim Schließen wieder waagrecht – sofort, ohne Bewegung (`mehrKippen` in `openMenu`; das Icon trägt `data-mehr`).
  Auch nach dem Drehen mit offenem Menü (die neu gebaute Schaltfläche wird wiedergefunden); andere Knöpfe behalten ihr Icon. `hig.mjs`
  zählt die offenen Punkte als dasselbe Icon (R-10.1). Prüfung `checkMehrKnopf` (ablauf.mjs).
- **APD-90 – Icon und Text bleiben zusammen (3, neue Regel R-10.5):** Baustein `iconText(icon, text)` (ui.js) – jeder Eintrag ist ein
  Block in der Zeile (`.ict`, design.css und `outputCss`), Icon und erstes Wort mit festem Leerzeichen; die Zeile bricht nur zwischen den
  Einträgen, ein zu langer Eintrag im Text. Prüfung `checkIconText` (ablauf.mjs): Icon und erstes Wort auf derselben Zeile, kein
  Eintrag, der passt, bricht in sich um, ein zu langer Eintrag bricht im Text und ragt nicht hinaus.
- **APD-85 Teil 1 – `tests/lauf.mjs`:** ein roter Lauf bricht nicht mehr sofort ab, erst ab dem dritten roten Lauf; am Ende läuft jeder
  rote Lauf einmal allein (nach allen anderen, einer nach dem anderen) – grün heißt ‚⚠ wackelt‘ (gilt als grün, steht in der Schlusszeile
  und in `tests/out/wackelt.json`), wieder rot heißt Fehler; nicht in der Gegenprobe; die Dauer des Wiederholungslaufs ersetzt nicht die
  unter Last. `veroeffentlichen.mjs los` nennt die Wackler in der Zusammenfassung. Selbsttests: `lauf-selbsttest.mjs` (APD-85/W-1 bis W-10),
  `veroeffentlichen-selbsttest.mjs` (APD-85/W-11). Zusammenarbeit 3.2.0: 0 Nr. 2 (Wortlaut bestätigt).
- **Gegenproben:** ohne `iconText` bzw. ohne Wechsel des Icons werden die Prüfungen rot (APD-90/U-7, APD-87/E-12; einmal in dieser
  Sitzung in Chromium geprüft).

## 4.41.0 – 30.10.2026

AppDesign 4.41.0 · Designrichtlinie allgemein 4.41.0 · Zusammenarbeit allgemein 3.1.0 · geprüft mit Reiselogbuch 3.39.0

**APD-81 ⓧ auch in mehrzeiligen Feldern** (Rückmeldung P-73/1, geklärt 26. und 29.10.2026, Messung am iPad APD-81/M-1 bis M-4) und **APD-89
Regeln nur mit Genehmigung** – dein Ja vom 30.10.2026, Sitzung 0053; Testfall-Liste `arbeit/APD-81 Testfall-Liste.md` APD-81/C1 bis C16.
Usertest im Reiselogbuch: P-79.

- **APD-81 – R-5.6 und 15.11:** das ⓧ (`.fclear`, ui.js) gilt auch für `textarea` (nicht `readonly`, `disabled`, `data-noclear`): oben
  rechts mittig auf der ersten Zeile (`fxErsteZeile`), Innenabstand rechts in allen Zeilen (`textarea.mitx`), das Feld wächst beim
  Einblenden gleich mit (`autoGrow`). Antippen: eine Zeile (wie sie im Feld zu sehen ist, auch umbrochen – `fxZeilen`) leert sofort, mehr
  als eine erst nach der Sprechblase ‚Text löschen?‘ mit ‚Löschen‘ (rot) und ‚Abbrechen‘. Dafür hat `choosePop`/`confirmPop` die Option
  `{ feld }`: Fokus und Tastatur bleiben im Feld, solange die Sprechblase offen ist (nichts wird gesperrt oder fokussiert, Antippen der
  Blase nimmt dem Feld den Fokus nicht), danach kein Sprung des Fokus.
- **APD-81/F-5 – Leeren über den Bearbeiten-Befehl in allen Feldern** (`fxLeeren`): Text auswählen, `execCommand('delete')` – Safari legt
  dafür einen Schritt zum Rückgängigmachen an, die Undo-Taste und drei Finger holen den Text zurück (APD-81/M-2, M-3; über den Wert nicht, M-1).
  Die App erfährt Leeren und Zurückholen über die input-Ereignisse des Browsers. Liefert der Befehl false, leert es über den Wert wie bisher.
- **Designrichtlinie:** 13 neu ‚Leeren und Rückgängig‘ (Safari-Eigenheit mit Quelle APD-81/M-1 bis M-4), 16 bewusste Abweichung ‚ⓧ auch in
  mehrzeiligen Textfeldern‘ (Apple: UITextView ohne ⓧ).
- **Prüfung `checkClear`** (ablauf.mjs) erweitert: Lage auf der ersten Zeile (C1) auch nach dem Wachsen (C9), sofort leeren bei einer Zeile
  (C2), Sprechblase mit Text und Knöpfen ganz auf dem Bildschirm, Fokus bleibt (C3, C11), Abbrechen (C4), Löschen (C5), Rückgängig mit
  input `historyUndo` (C6, einzeilig C7), in WebKit nach dem Leeren getippt mit einem Schritt (C8), nach dem Drehen (C10), grau wie im
  Suchfeld (C12), nicht fokussierbar mit ‚Eingabe löschen‘ (C15), Felder ohne ⓧ über `ohne` (C14). C13 (große Schrift):
  einmal in dieser Sitzung mit Textgröße 33 und 53 px in Chromium und WebKit geprüft (grün), im vollen Lauf nicht eigens.
- **APD-89 – Zusammenarbeit 3.1.0:** neu 0 Nr. 29 ‚Regeln nur mit Genehmigung‘ (Wortlaut wie bestätigt), dazu im Kasten ‚Immer‘.

## 4.40.0 – 29.10.2026

AppDesign 4.40.0 · Designrichtlinie allgemein 4.40.0 · Zusammenarbeit allgemein 3.0.0 · geprüft mit Reiselogbuch 3.38.0

**APD-86 Wischzeile** (deine Rückmeldung vom 29.10.2026, Priorität 1), **APD-77 ‚Messung starten‘ versteckt** und **P-75/6** – dein Ja vom
29.10.2026, Sitzung 0052; Testfall-Listen `arbeit/APD-86 Testfall-Liste.md` W1–W11 und `arbeit/APD-77 Testfall-Liste.md` APD-77/F-1 bis F-10.
Usertest im Reiselogbuch: P-78.

- **APD-86 – R-5.4 für jeden seitlich wischbaren Bereich:** neu die **Wischzeile** `.weiter` > `.scroll` + `.pf` (`wischHtml(inhalt, id)`,
  ui.js) – eine Zeile Text, seitlich wischbar, mit demselben Verlauf und denselben Pfeilen wie die Auswahl-Kapsel; `mountCap(root)` stellt
  beide für Kapseln und Wischzeilen (die App ruft es nach dem Aufbau der Seite). Anlass: am iPhone hoch lief die Zeile ‚Reisemittel‘ im
  Kopf eines Reiselogbuchs hart am Rand ab. Warum die Prüfung es übersah: R-5.4 und ihre Prüfung galten nur der Kapsel. Neu meldet
  `hig.mjs` nach jedem Schritt jeder Prüfung jeden seitlich wischbaren Bereich bis etwa zwei Zeilen Höhe ohne Verlauf und Pfeil (Flächen
  wie die Vorschau bleiben frei); `checkKapsel` prüft auch Wischzeilen (K9: unter dem Pfeil liegt die Rollfläche selbst).
- **APD-77 – R-1.6:** ‚Messung starten‘ steht nicht mehr ständig im Mehr-Menü der Seitenleiste bzw. Startliste. Langes Drücken (R-3.5,
  `onLongPress`, 0,6 s) auf die graue Versionszeile (`{ note, halten: true }`) schaltet ihn frei – das Menü bleibt offen und zeigt den
  Punkt an seinem Platz; die Freischaltung (`messFrei`) gilt bis zum Neuladen, nichts wird gespeichert; eine laufende oder noch nicht
  geteilte Messung steht immer da. Die Versionszeile wählt keinen Text aus und zeigt kein Safari-Menü. `messungMenuItems` liefert bis
  dahin einen Platzhalter `{ messPlatz }`; ein Abstand im Menü ohne Eintrag danach entfällt (`menuHtml`).
  `checkMessung` prüft APD-77/F-1 bis F-9 (Gegenprobe: freigeschaltet von Anfang an → rot).
- **P-75/6 – Designrichtlinie 13:** ‚Größerer Text‘ unter Einstellungen → Bedienungshilfen → Einstellungen pro App → Safari wirkt auch auf
  die Web-App vom Home-Bildschirm (deine Auskunft aus P-75/6).
- **Korrektur Regelwächter (gefunden beim Veröffentlichen, `tests/regelwaechter.mjs` APD-84/W-13 rot):** `regelwaechter.mjs` und `messung.mjs`
  liefen nicht, wenn man sie über den Verweis `/home/user/appdesign` aufrief (so legt es die `CLAUDE.md` an, und der Starter nimmt ihn
  zuerst) – sie verglichen ihren Aufrufpfad ohne den Verweis aufzulösen und gaben nichts aus. Der Regelwächter hätte damit in jeder Sitzung
  geschwiegen, sobald der Verweis da ist. Jetzt über den echten Pfad (`realpathSync`). In 0051 war die Prüfung grün, weil der Verweis dort
  vermutlich anders lag (nicht mehr nachprüfbar).
- **Abweichung von der Testfall-Liste APD-77:** langes Drücken dauert 0,6 s wie überall (R-3.5) statt ‚etwa 0,5 s‘.

## 4.39.0 – 26.10.2026

AppDesign 4.39.0 · Designrichtlinie allgemein 4.39.0 · Zusammenarbeit allgemein 3.0.0 · geprüft mit Reiselogbuch 3.37.0

**APD-84 Regelwerk (Konsolidierung 2) mit Regelwächter** und **APD-83 Fensterbreite bleibt stehen** (Plan bestätigt, dein Ja vom
26.10.2026, Sitzung 0051; Testfall-Liste `arbeit/APD-84 APD-83 Testfall-Liste.md` APD-84/W-1 bis W-13, C-1 bis C-5, F-1 bis F-7).
Usertest im Reiselogbuch: P-77.

- **Zusammenarbeit 3.0.0 (Hauptversion):** ganz oben in Abschnitt 0 der Kasten ‚Immer‘ (Nr. 21, 22, 8, 27) und ‚Jede Antwort‘ (acht
  Pflichten jeder Antwort an einer Stelle, mit **W** markiert, was der Regelwächter prüft). Neu **0 Nr. 27 ‚Nur Belegtes‘** und
  **0 Nr. 28 ‚Jede Frage im Fenster, jede Antwort endet mit einem‘** (seit 2.17.0 stand in 0 Nr. 7 ‚nur für Ja/Nein‘). Wieder wie vor
  APD-39: 0 Nr. 4 ‚im Auswahlfenster‘, 0 Nr. 20 ‚nie nur in einer Prüfung‘. 0 Nr. 15 und beide `CLAUDE.md`: zu Beginn die ganze
  Zusammenarbeit. 0 Nr. 19 Startfrage mit Empfehlung, 2.1 Schreibweise ‚(Empfohlen)‘ mit Grund, 2.5 Rückfall des Modells, neu 2.8.
- **Regelwächter** `werkzeug/regelwaechter.mjs` (Hooks von Claude Code, eingerichtet über das Setup-Skript der Umgebung – Text:
  `node werkzeug/regelwaechter.mjs setup`): nach jeder Nachricht und jedem Werkzeug die fertige Uhrzeitzeile (und ‚⚠ Modell …‘, wenn
  die Sitzung nicht mit Opus 5.5 läuft); vor jedem Auswahlfenster Empfehlung zuerst und ‚Ich schreibe im Chat‘; am Ende jeder Antwort
  Uhrzeitzeile, abgelesene Uhrzeit, Zeitabstand, Fenster, Zeitzeile am Ende und aus `messung.mjs` – sonst endet die Antwort nicht
  (höchstens zwei Zurückweisungen). **Abweichungen vom Plan:** `.mjs` statt `.py` (nutzt `messung.mjs` mit, das dafür `istNachricht`
  exportiert); zusätzlich die Prüfung des Fensters schon vor dem Zeigen (PreToolUse), weil ein gezeigtes Fenster nicht mehr zu ändern ist.
  **Befund:** Ausgaben, die in derselben Nachricht nach einem Denkschritt stehen, speichert die Sitzungsdatei nicht wörtlich (nur
  umformuliert, ohne Uhrzeitzeile) – der Wächter mahnt sie nicht an, dort bleibt Selbstkontrolle (2.8). Das erklärt auch die fehlenden
  Einträge aus 0050.
- **Prüfungen:** `tests/regelwaechter.mjs` (APD-84/W-1 bis W-13, mit 7 echten Antworten aus 0050 und 0051 in `tests/regelwaechter-faelle.json`;
  Gegenprobe: jede der Prüfungen APD-84/W-1 bis W-7 abgeschaltet → rot). `doku.mjs` – `checkKasten` (APD-84/C-1 bis C-5, Gegenprobe über
  `--gegenprobe schema`); die Verweisprüfung liest ‚Zusammenarbeit allgemein 3.0.0‘ nicht mehr als Abschnitt 3 (sonst rot mit 3.0.0 –
  gefunden vom Selbsttest des Veröffentlichungs-Skripts). `veroeffentlichen.mjs los` prüft vor AppDesign `tests/messung.mjs` und
  `tests/regelwaechter.mjs`; neu `los --jobs N` (APD-85: drei volle Läufe brachen an je einem anderen WebKit-Wackler ab, allein
  grün – veröffentlicht mit `--jobs 2`).
- **APD-83 (allgemein, R-4.6, Designrichtlinie 7):** ein offenes Fenster ändert durch Eingaben weder Breite noch Lage; eine Meldung,
  die beim Tippen erscheint, bricht in der vorhandenen Breite um – `dialog .warn { contain: inline-size; }` (design.css). Ursache: das
  iPad-Fenster ist `width: fit-content`, der Satz zum überschneidenden Zeitraum machte es breiter (876 → 968 px). **`checkSheet`
  APD-72/D-21:** am iPad nach der Eingabe linker und rechter Rand wie beim Öffnen. Warum die Prüfung es übersah: keine verglich die
  Breite vor und nach einer Eingabe, keine hatte eine überschneidende Reise.
- **Nebenbei behoben:** in `BACKLOG.md` (APD-81) und `UEBERGABE.md` standen lokale Nummern ohne Elternnummer (APD-81/F-1, APD-84/M-1 ohne ‚APD-n/‘) – die
  Nummernprüfung (APD-78/S-1) wäre im vollen Lauf rot geworden.

## 4.38.0 – 26.10.2026

AppDesign 4.38.0 · Designrichtlinie allgemein 4.38.0 · Zusammenarbeit allgemein 2.20.0 · geprüft mit Reiselogbuch 3.36.0

**APD-72 iPad: Fenster nach unten ziehen** und **RLB-103 Messungen nachspielen, Safari-Modell nach der Messung** (dein Ja vom 26.10.2026,
Sitzung 0048; Testfall-Listen `arbeit/APD-72 Testfall-Liste.md` APD-72/D-1 bis APD-72/D-20 und `arbeit/APD-77 Testfall-Liste.md` 3–4, APD-77/F-11 bis APD-77/F-18).
Usertest im Reiselogbuch: P-76.

- **APD-72 (Variante B, wie ein Formblatt in iPadOS):** R-4.6 gilt auch im iPad-Aufbau. Das Fenster bleibt in der Mitte und gleitet
  beim Öffnen und beim Schließen (x, Häkchen, Escape) von unten; nach unten ziehen wie am iPhone – am Kopf immer, im Inhalt, wenn er
  ganz oben steht, auch kurz gewischt, mit Änderungen zäh und mit Rückfrage am x, bei offener Tastatur zuerst die Tastatur zu. Dabei
  fährt nur das Fenster mit, die Abdunkelung (35 % Schwarz wie bisher, jetzt `.blatt-schleier` statt `::backdrop`) wird heller, die
  Seite bleibt. Antippen der Abdunkelung schließt am iPad nicht (APD-72/W-5). ‚Bewegung reduzieren‘: überblenden. Drehen lässt es offen in der
  Mitte. **ui.js:** `blattAuf`, `blattGeist`, `blattStopp`, das Ziehen und der Drehen-Hörer ohne die Bedingung `isPhone()`; `blattZu`
  am iPad vom Platz des Fensters aus, `blattDunkel()`, die Seite bewegt sich nur, wenn sie zurückweicht (`blattSeiteTeile` – am iPad
  und quer keine Animation der Seite). **design.css:** `html.blatt #dlg::backdrop` durchsichtig, `#dlg .dlg-head { touch-action: none }`
  und `#dlg .dlg-body { overscroll-behavior: none }` auch am iPad. Designrichtlinie 7, 15.17 und R-4.6.
- **`checkSheet` am iPad (APD-72/D-1 bis APD-72/D-15):** bisher prüfte es dort nur ‚bleibt in der Mitte, Ziehen schließt nicht‘ (B18); jetzt dieselben
  Fälle wie am iPhone mit den iPad-Erwartungen (Mitte, ganz sichtbar, Abdunkelung 0,35 und beim Ziehen heller, Seite bewegt sich nicht,
  Abdunkelung antippen schließt nicht, nach dem Drehen in der Mitte). Neu für beide Geräte: APD-72/D-8 Gummiband nach oben, APD-72/D-11 x / Häkchen /
  Escape – das Abbild gleitet nach unten hinaus (Option `ok`), APD-72/D-14 Anfassen mitten im Gleiten (die Bewegung wird dazu angehalten, damit
  der Fall nicht von der Last abhängt). Die Tastatur-Fälle (B10, B19) laufen am iPad mit dem Safari-Modell ‚iPad quer/hoch‘.
- **RLB-103 – Ursache:** jede Messung endet mit dem Beenden im Mehr-Menü (‚tippen sideMore‘, ‚tippen button‘); ohne feste Zeitgrenze
  spielte `spieleAb` beides nach und tippte auf eine Reise unter dem offenen Menü (Abbruch nach 30 s). **`abspielen.mjs`:** `schritte`
  lässt die letzten beiden Handlungen weg, wenn sie das Menü öffnen und ‚tippen button‘ sind – bei neuen Messungen vor der Marke
  ‚! messung beendet‘ (ui.js `messTeilen`, 15.21); ‚klick unterdrückt … (Feld <id>)‘ zählt wie ‚tippen <id>‘ (seit 4.28.1 unterdrückt
  die App den Klick nach dem Antippen eines Felds – Messungen ab dem 24.10. hatten deshalb kein Antippen der Felder); `lies` liest auch
  den neueren Kopf mit Bedienungshilfen und Textgröße (`zusatz`). Option `ende: false` spielt das Beenden mit (Gegenprobe).
- **RLB-103 – Safari-Modell nach der Messung vom 26.10.2026** (`tests/messungen/2026-10-26 iPhone quer Blatt Ort Quartier.txt`): ohne
  den Abbruch zeigte die Prüfung 17 Fehler (Kopfzeile und Fensterkopf springen am iPhone quer im Blatt 1–2 Bilder um 23–70 px), am Gerät
  steht alles still – eine Abweichung des Modells. Gemessen: ein Feld im Fenster, das beim ersten Öffnen ganz über der Tastatur endet,
  verschiebt Safari nicht (`ABSTAND_FENSTER` 0 statt 15); was Safari wegen der Tastatur verschiebt (Öffnen, Feld wechseln, Schließen),
  meldet es im selben Augenblick (`melde(true)`; ebenso die Messung vom 20.10.) – ‚2 Bilder später‘ gilt nur noch für das Rollen.
  Designrichtlinie 13 (Zwei Bereiche, APD-36/S-5/S-6).
- **Prüfungen:** `ablauf-tastatur-still` (Reiselogbuch) läuft jetzt im vollen Lauf mit und spielt alle 7 Messungen grün nach (Chromium
  und WebKit), die neue Messung auch in `ablauf-abspielen`; Selbstprüfung der Ende-Erkennung dort (APD-77/F-12 bis APD-77/F-14). README der
  Prüfungen ergänzt. **Gegenproben:** iPad mit dem alten Verhalten (Ziehen nur am iPhone) – 75 Fehler, darunter APD-72/D-2, APD-72/D-3, APD-72/D-4,
  APD-72/D-6, APD-72/D-9 und APD-72/D-10 in jeder iPad-Ansicht; ohne Gleiten am iPad – 26 Fehler (APD-72/D-1, APD-72/D-11 mit x, Häkchen und Escape, APD-72/D-14); ohne
  Ende-Erkennung (`ende: false`) bricht `ablauf-tastatur-still` wieder ab (APD-77/F-15); mit dem alten Safari-Modell 19 Fehler (APD-77/F-17,
  APD-77/F-18). Einmal (erster Lauf, Chromium) meldete `ablauf-tastatur-still` ‚iPhone hoch dunkel · Gesamtausgaben APD-36/B-8 ↑ rollt nicht
  ganz nach oben (scrollTop 3)‘; in den folgenden Läufen nicht wieder – beobachten.
- **R-3.1 (hig.mjs) mit 0,05 px Spielraum:** der erste volle Lauf wurde rot (`ablauf-markierung-menues` · webkit, iPad hoch dunkel, ‚Tag
  öffnen‘: x und Häkchen ‚44×44 px (mind. 44)‘). Ursache: WebKit misst ein gleitendes Fenster mit Gerätefaktor 2 mit Rundungsfehlern
  (44 × 43,99998 px, nachgemessen in 41 Stufen des Hereingleitens); unter Volllast fiel die Messung in das neue Hereingleiten am iPad.
  Allein lief die Prüfung zweimal grün; die Gegenprobe der Grundregeln bleibt rot.
- **`checkTastaturStill` APD-36/B-4 nur für Bilder höchstens 40 ms auseinander:** der zweite volle Lauf wurde rot (`ablauf-tastatur-still` ·
  webkit, iPad hoch, Fenster Ort: ‚Feld fPlace springt von 373 auf 311 px‘) – die Prüfung lief zum ersten Mal unter Volllast. Ursache:
  das iPad-Fenster gleitet mit der Tastatur (0,25 s); unter Volllast zeichnete WebKit so wenige Bilder, dass zwischen zweien 62–74 px
  lagen. Allein und viermal parallel grün.
- **`checkSheet` APD-72/D-11 lastfest:** der dritte volle Lauf wurde rot (`ablauf-blatt` · webkit, iPad hoch: ‚das Abbild gleitet nicht nach
  unten (0 → 0 px)‘) – unter Last begann die Bewegung des Abbilds erst nach über 120 ms, Escape kam verzögert an. Die Prüfung wartet jetzt
  bis zu 3 s auf das Schließen und prüft die Bewegung selbst (von wo nach wo, bis unten hinaus bzw. Ausblenden). Viermal parallel grün.
- **Vierter voller Lauf rot – `ablauf-abgleich` · webkit (Reiselogbuch):** der Klick auf ‚PDF‘ im Abgleichbericht am iPhone traf das Formular.
  Gemessen: Playwright berechnete den Klick, während WebKit das Hereingleiten des Blatts an seinem Anfang festhielt (y 832 statt 21–63);
  schon mit 4.37.0 in 2 von 8 Läufen. Die Prüfung der App wartet jetzt mit `navFertig`, bis das Blatt ruht (0 von 12 rot).
- **Fünfter voller Lauf rot – `hig (Text 53)` · chromium:** R-8.1 ‚Seitenleiste sichtbar – nach dem Drehen verschwunden‘ (iPad hoch dunkel);
  `sideKeep` maß fest 500 ms nach dem Drehen, unter Volllast war die Seitenleiste noch nicht zurück (allein viermal grün). Jetzt wartet es
  bis zu 2 s auf den alten Zustand; bleibt die Seitenleiste weg, ist es weiter ein Fehler.

## 4.37.0 – 25.10.2026

AppDesign 4.37.0 · Designrichtlinie allgemein 4.37.0 · Zusammenarbeit allgemein 2.20.0 · geprüft mit Reiselogbuch 3.35.0

**APD-43 Teil 2 Textgröße folgt dem Gerät** (dein Ja vom 25.10.2026, Sitzung 0047; Testfall-Liste `arbeit/APD-43 Teil 2 Testfall-Liste.md`,
Klärung und Apple-Abgleich `arbeit/APD-43 Teil 2 Klärung.md`, Muster A). Usertest im Reiselogbuch: P-75.

- **Neue Regel R-1.10 ‚Textgröße folgt dem Gerät‘** mit Grundregel ‚nichts überlappt‘; Designrichtlinie 3 mit Apples Tabelle
  der Textstile (12 Stufen × 11 Stile), 15.13 (Tabellen bei großer Schrift als Kästen), zwei bewusste Abweichungen (16: keine
  Großanzeige, Feldtext bei xS bis M mindestens 16 px).
- **Grundgröße (G1):** `html { font: 17px/1.45 … }`, auf Touch-Geräten `-apple-system-body` (die Einstellung ‚Textgröße‘); `body`
  1rem. **Textstile (G2):** je Stufe `html[data-ts="xs" … "ax5"]` mit `--t-<Stil>` und `--f-<Stil>` wörtlich nach der HIG, `--lh`
  (Zeilenhöhe, große Stufen enger), Leisten `--tb-<Stil>` und `--fb` bis XXXL; ohne Stufe Standard.
- **`textStufe()` (G3, ui.js):** unsichtbare Probe mit 1rem, `ResizeObserver` und `visibilitychange` → `html[data-ts]`, `ts-gross`
  (ab 21), `ts-ax` (ab 28), `ts-um` (Umbau: ab 28, iPhone hoch ab 21); ein Wechsel wirkt wie das Drehen (W1: oberster Eintrag aus
  dem letzten Rollen, alle Größen-Hörer, die App baut über ihren resize-Hörer neu auf). Rollt jemand, während die App selbst rollt
  (`keepFrei`), gilt danach sein Stand fürs nächste Drehen (R-8.1; unter Last stand sonst ein alter Eintrag oben).
- **design.css (G4–G6, A1–A3, L1–L3, U1–U5, B1–B7):** alle 45 Schriftgrößen als Stil oder mit Faktor, keine Zeilenhöhe in px
  (Knöpfe, Griff-Blase, Fenstertitel 1.2); Icons mit `--k` (Inhalt Body-Faktor, Leisten `--fb`); Kapseln, Smileys, Markierung,
  Häkchen, ⓧ und Schrittnummer wachsen, Untergrenze 44; Leisten bis XXXL, iPhone quer fest (L2); Titel in Leisten einzeilig mit …;
  Silbentrennung ab XXL (bei Standard unverändert);
  Menü, Untermenü, Sprechblase, Fenster, Meldung und Seitenleiste wachsen bis Bildschirm minus Rand bzw. 40 %/70 %; Umbau mit
  `html.ts-um`; Silbentrennung im Inhalt; Notizfeld mindestens 96 px × Faktor.
- **Platz unter der Liste gemessen (B7):** `untenMessen()` setzt `--unten-h` (Kapsel bzw. untere Leiste) und `--fuss-h`
  (Backup-Kachel); ⓧ wird mit seiner tatsächlichen Größe ausgerichtet (B5). **Messmodus (W4):** Kopfzeile ‚Text <Stufe> <px>‘,
  Wechsel als Ereignis ‚text l → ax2‘.
- **Prüfungen (P1–P3):** `PRUEF_TEXT=<px>` (pruefe.mjs, Ort ‚· Text 53‘); `checkText` (hig.mjs: Wechsel auf 53 px bei offener Seite –
  Apples Wert je Stil ±1, Leisten bis XXXL, iPhone quer 32, keine Tabelle bei AX, Bezeichnung über dem Wert, Ausgabe unverändert,
  letzter Eintrag nicht verdeckt); in jeder Messung Stile ohne px und die Grundregel ‚nichts überlappt‘ (Zeilen, Knöpfe); R-2.4
  und R-6.1 kennen die wachsenden Leisten und den Umbau, R-5.1 (Datumsfeld, Schrittkopf) die große Schrift, R-8.1 beim Drehen vergleicht
  die Kennung des Eintrags (Tabellenzeile ↔ Kasten); `textSeite(p)` für Prüfskripte, die Seiten selbst öffnen; Gegenprobe
  `--gegenprobe text` (lauf.mjs, 7 Fälle); `checkTurnEnd` rollt zweimal ans Ende (unter Last stellte eine gerade endende Bewegung
  sonst den alten Rollstand wieder her – 58 px vor dem Ende, 3 von 12 Läufen).
- **APD-82 (`ablauf-navigation` brach unter Last ab, dreimal im vollen Lauf):** Ursache gefunden – unter Last kam das Loslassen eines
  schnellen Wischens mehr als 100 ms nach der letzten Bewegung an; die App wertet das wie Apple richtig als ‚nicht schnell‘. Die Prüfung
  misst jetzt dasselbe Tempo wie die App (Spur der letzten 100 ms vor dem Loslassen) und wiederholt einen Zug, den die App nicht schnell
  sah, bis zu dreimal (APD-61/F-5, APD-68/Q-6, APD-67/F-23); unter Last 12 von 12 Läufen grün.
- **Meldung am iPhone (#msg):** eigene Höchsthöhe `--msg-max` (nie unter Status- oder Home-Leiste), bei großer Schrift rollt ihr Inhalt –
  vorher galt die Höhe des Blatts. Der gemessene Platz unter der Liste folgt auch geänderten sicheren Rändern; die Backup-Kachel wird
  erst gemessen, wenn sie zu sehen ist (ResizeObserver). Lange Wörter brechen im Rollbereich im Wort um (`overflow-wrap: break-word`),
  hig meldet einen Rollbereich, der breiter als sein Platz ist (R-6.3); `checkNavigation` (auch APD-67/F-23) kennt hohe Kacheln und Kästen.

## 4.36.0 – 25.10.2026

AppDesign 4.36.0 · Designrichtlinie allgemein 4.36.0 · Zusammenarbeit allgemein 2.20.0 · geprüft mit Reiselogbuch 3.34.0

**APD-78 Nummernschema und APD-79 Uhrzeitzeile** (dein Ja vom 25.10.2026, Sitzung 0045; Entscheidungen D1–D9 und Klärpunkte K1–K9
in `arbeit/APD-78 Recherche Präfixe.md` und `arbeit/APD-78 Testfall-Liste.md`). Usertest im Reiselogbuch: P-74.

- **Neues Schema, rückwirkend (D1–D9):** Themen heißen **APD-n** (AppDesign, bisher A-) und **RLB-n** (Reiselogbuch, bisher T-),
  ReiseLogBuch-Import bekommt **RLI-n**; ein Thema behält seine Nummer bis ‚Erledigt‘ – die Erledigt-Tabellen haben keine
  eigene Nummer mehr (Spalte ‚Nr.‘ = Thema, Usertest oder Version, K1). Import-Regeln heißen **I-n**. Keine führenden
  Nullen (APD-5, K6). R- und G- bleiben (D8).
- **Lokale Nummern mit Elternnummer (D7, APD-78/U-5):** Testfälle (automatisch) und Entscheidungen einer Arbeitsdatei stehen außerhalb
  ihrer Datei immer mit der Nummer des Themas davor – APD-63/X-2, APD-5/D-6, APD-36/S-9 (Safari-Befunde in 13), APD-38/T-21
  (Framework-Themen). Lokale Buchstaben, die überall gelten, sind neu (K2): K → H (APD-2, APD-20, APD-33, APD-67), G → Y (APD-2,
  APD-26/31/34, APD-36), P → L (APD-39, RLB-5 Testfall-Liste), I → J (RLB-5 Brainstorming). Frühe Nummern aus der Zeit vor den
  Themen haben die Version als Elternnummer (RLB 2.1.3/F-8, APD 4.0.0/S-1).
- **Begriffe (D6, D7, K5):** Usertest P-n, Testfall (User) P-n/m, Testfälle P-n (die Liste im CHANGELOG), Testfall-Liste und
  Testfall (automatisch) – in allen Regeltexten, Backlogs, CHANGELOGs, im Verlauf und im Code.
- **Zusammenarbeit 2.20.0:** 2.4 ‚Nummern und Präfixe‘ mit der Tabelle aller Präfixe (D8); **0 Nr. 26 und 2.2 neu: Uhrzeitzeile**
  `<sub>Aktuelle Uhrzeit: hh:mm (Zeitabstand zu vorher: hh:mm)</sub>` als erste Zeile jeder Ausgabe (APD-79). Designrichtlinie 17
  verweist für alle Präfixe auf 2.4.
- **`ZUORDNUNG.md` (neu):** Tabelle alt → neu für die festen Fassungen 4.14.0–4.35.0 und die Git-Commits, die unverändert bleiben
  (D3) – Regeln, Erledigt AppDesign (91 Zeilen) und Reiselogbuch (135), alle 182 Treffer der alten Reiselogbuch-Nummern bis 66
  einzeln entschieden (K3, APD-78/U-4),
  neue Buchstaben, Einzelstellen, frühe Nummern, nie vergebene Nummern (APD-8, RLB-22, RLB-61).
- **`werkzeug/umbenennen.mjs` (neu):** stellt alle lebenden Dateien der drei Repos nach `ZUORDNUNG.md` um und benennt die Dateien in
  `arbeit/` (z. B. ‚APD-74 Testfall-Liste.md‘, K4); ohne `--schreiben` nur Bericht. APD-78/U-1 zweiter Lauf ändert nichts, U-2
  `fassung/` und `.git/` unberührt, APD-78/U-3 im Code nur Kommentare und Meldungstexte (ein Regex in `ablauf-tastatur-still.mjs` des
  Reiselogbuchs von Hand nachgeführt), APD-78/U-4 kein Treffer geraten. Alte Pages-Links auf Muster in `arbeit/` gehen ins Leere (K4).
- **Prüfung `checkSchema` (neu, `doku.mjs`, über `checkCollab`, D5):** APD-78/S-1 unbekanntes Präfix, S-2 alte Nummer, S-3 lokaler
  Buchstabe, der überall gilt, APD-78/S-4 führende Null, S-5 `ZUORDNUNG.md`, S-6 Themennummern (doppelt, Lücke, nie vergeben), S-7 alte
  Begriffe, APD-78/S-8 ‚Testfälle P-n‘ im CHANGELOG (`checkDocs`, `veroeffentlichen.mjs`), S-9 Verweise in `arbeit/`, S-10 Präfix-Tabelle.
  Gegenprobe `node tests/alle.mjs --gegenprobe schema` (je Fall ein Lauf mit genau dieser Verletzung, alle 10 rot mit ihrer
  Meldung). Gefunden und behoben: zwei tote Verweise (Framework-Vergleich als `.md` statt `.html`, gelöschte Messseite APD-18),
  lokale P- in der Testfall-Liste RLB-5.
- **Ausnahme:** `arbeit/APD-78 Recherche Präfixe.md` und `arbeit/APD-78 Testfall-Liste.md` bleiben als Protokoll der Entscheidung
  im alten Schema (oben gekennzeichnet) und sind wie `ZUORDNUNG.md` von der Schema-Prüfung ausgenommen.

## 4.35.0 – 25.10.2026

AppDesign 4.35.0 · Designrichtlinie allgemein 4.35.0 · Zusammenarbeit allgemein 2.19.0 · geprüft mit Reiselogbuch 3.33.0

**APD-43 Teil 1 Barrierefreiheit – VoiceOver, Hardware-Tastatur, ‚Kontrast erhöhen‘, ‚Bewegung reduzieren‘, Fokus-Rahmen** (dein Ja
vom 24.10.2026; Testfall-Liste `arbeit/APD-43 Teil 1 Testfall-Liste.md` V1–V14, K1–K9, H1–H5, M1–M7, P1–P2; K9 Fokus-Rahmen in Textfeldern
Variante a vom 24.10.2026). Usertest im Reiselogbuch: P-73.

- **Fokus-Rahmen (R-3.4, K6, K9):** Textfelder haben nie mehr einen Rahmen – auch nicht Safaris blaue Umrandung (`outline: auto
  5px`); der Cursor zeigt den Fokus (wie Apple ohne ‚Tastatursteuerung‘). Gemessen: `:focus-visible` trifft bei Textfeldern auch
  beim Antippen zu (WebKit und Chromium) – deshalb steht der eigene Ring (Akzentfarbe, 2 px Abstand, folgt dem Radius) nur bei
  Bedienung mit der Tastatur (`html.tastatur`, gesetzt von einer Taste zum Bewegen, weg bei jeder Berührung); im Menü ist der Eintrag
  hinterlegt. Neu in Designrichtlinie 13.
- **VoiceOver (neu R-1.8, V1–V14):** Menüs tragen den Namen ihres Knopfs, der Knopf `aria-haspopup`/`aria-expanded`; Einträge mit
  Häkchen `menuitemcheckbox` mit `aria-checked` (‚Hell, ausgewählt‘), Untermenü-Einträge wie Menüknöpfe, graue Zeilen als
  Beschreibung; Fenster, Meldung und Blatt heißen wie ihr Titel (`aria-labelledby`), die Zusatzzeile ist die Beschreibung; die
  Sprechblase ist `alertdialog` (modal, Text als Name). Fokus ins Menü (erster Eintrag), in die Sprechblase (die Blase) und zurück
  auf den Knopf bzw. die Kopfzeile, ohne Rollen; iPhone: Eintrag öffnen → Seitentitel, zurück → blaue Zeile. Neuer Baustein
  `ansagen(text, { warten })` (höflicher Ansage-Bereich im obersten Fenster, sonst auf der Seite); die Offline-Meldung sagt er an
  (ohne `role="status"`); ‚Automatisch gespeichert‘ nie.
- **Sperre (R-1.4 erweitert, V7, V8):** bei offenem Menü und offener Sprechblase ist alles daneben `inert` (Seite bzw. übriger
  Fensterinhalt), nach jedem Schließen wieder frei. Folge: ein Textfeld im Fenster gibt beim Öffnen einer Sprechblase bzw. eines
  Menüs den Fokus ab – die Tastatur geht zu (Testfälle).
- **Hardware-Tastatur (neu R-4.7, K1–K8):** Esc und ⌘. schließen das oberste Menü (Untermenü zuerst), die Sprechblase (= Abbrechen,
  das Fenster bleibt) und das Fenster (wie x); ↑ ↓ Tab mit Umlauf, Pos1/Ende, → öffnet und ← schließt das Untermenü, Eingabe bzw.
  Leertaste wählt; in der Sprechblase löst Eingabe den blauen Weg bzw. den Weg zurück – **nie Rot**; Tab bleibt im Fenster (Umlauf);
  Esc auf der Seite schließt die darübergelegte Seitenleiste mit Fokus auf panel-left. Keine Kurzbefehle.
- **Fehlermeldungen hörbar (R-5.3, V10):** neu `feldFehler(felder, zeile, text)` – roter Rand, `aria-invalid`, Meldung verknüpft
  (`aria-describedby`) und einmal angesagt; `ersterFehler(fenster)` beim Häkchen (Abschnitt rollt in die Mitte, dann Fokus ins Feld).
- **‚Kontrast erhöhen‘ (neu R-1.9, H1–H5):** zweite Farbtabelle hell und dunkel nach Apple (Designrichtlinie 2), neu `--accent-fill`
  für gefüllte blaue Flächen (dunkel mit Kontrast `#0060df`, Weiß 5,6 : 1); › in Listen und ⓧ in Grau Text; nur Variablen – wechselt
  sofort ohne Neuaufbau; Ausgabe unverändert hell. Der Messmodus schreibt den Zustand beider Bedienungshilfen in den Kopf.
- **‚Bewegung reduzieren‘ (R-1.9, M1–M7):** ‚Nach oben / Ans Ende‘ springen (Überblenden 0,15 s), das Blatt auf dem iPhone blendet
  über, die Seite dahinter bleibt groß, nach dem Loslassen steht es sofort am Ziel; das Mikrofon pulsiert nicht (design.css).
- **Prüfungen:** `hig.mjs` in jeder Ansicht neu Namen, Rollen und Zustände (R-1.8), Sperre und modal (R-1.4), Fokus-Rahmen nur mit
  Tastatur und nie in Textfeldern (R-3.4), mit ‚Kontrast erhöhen‘ 4,5 : 1 für Texte und Icons ohne Ausnahmen; `ablauf.mjs` neu
  `checkFokus`, `checkKontrast`, `checkRuhig`, `ansage`, `checkFieldErrors` erweitert, `checkSheet` mit ‚Bewegung reduzieren‘ ohne
  Verkleinern; `pruefe.mjs` neu Bewegungswächter (jede Bewegung an der Grenze von R-1.9), `PRUEF_BEDIENUNG=beide`, Gegenprobe
  `PRUEF_GEGENPROBE=bedienung:<fall>` mit 21 Fällen (`GEGENPROBEN_BEDIENUNG`); `lauf.mjs --gegenprobe bedienung`;
  `abspielen.mjs` vergleicht beim Fokus nur noch Textfelder, wo ältere Messungen keinen Fokus kannten. Gegenprobe ‚bedienung‘:
  alle 21 Fälle rot mit genau ihrer Meldung (Chromium und WebKit).
- **Designrichtlinie allgemein 4.35.0:** R-1.4, R-1.8 neu, R-1.9 neu, R-3.4, R-4.6, R-4.7 neu, R-5.3; Abschnitte 1, 2, 13, 15.11.

## 4.34.0 – 24.10.2026

AppDesign 4.34.0 · Designrichtlinie allgemein 4.34.0 · Zusammenarbeit allgemein 2.19.0 · geprüft mit Reiselogbuch 3.32.0

**APD-74 Backup-Kachel nur, solange heute noch kein Backup erstellt wurde** (dein Ja vom 24.10.2026; Muster `arbeit/APD-74 Muster.html`
Variante A, Testfall-Liste `arbeit/APD-74 Testfall-Liste.md` B1–B28). Usertest im Reiselogbuch: P-72.

- **Regel (R-9.1, 15.19, 15.4):** die gelbe Backup-Kachel steht nur, solange heute auf diesem Gerät noch kein Backup erstellt wurde
  und es Einträge gibt; danach verschwindet sie ohne Bewegung (der weiße Zustand `.ok` entfällt), ‚Letztes Backup erstellt am …‘
  bleibt grau im Mehr-Menü. So macht es Apple: Hinweise wie ‚iPhone nicht gesichert‘ in den Einstellungen stehen nur, solange es
  etwas zu tun gibt. Um 0:00 und bei der Rückkehr in die App am neuen Tag kommt sie wieder. Ein Backup des anderen Geräts, Abgleich
  und ‚Backup laden‘ zählen nicht (je Gerät).
- **Offline-Zeile (R-1.5, 15.20):** steht jetzt auch ohne Kachel und bei leerer Liste unten. **Lücke von vorher:** bei leerer Liste
  setzte die App gar keinen Fuß, die Zeile fehlte offline.
- **Technik:** `backupTileHtml(ms, leer)` liefert den Fuß immer, die Kachel nur, wenn fällig und `leer` falsch; neu `onNeuerTag(fn)`
  (Zeitgeber auf 0:00 und `visibilitychange`) und `sideFootRect()` (Kachel, sonst sichtbare Offline-Zeile) – Kontextmenü (R-4.2) und
  Meldung ‚Du bist offline‘ auf dem iPhone bleiben darüber. design.css: ohne Kachel unten nur 24 px (mit Offline-Zeile 72 px, plus
  sicherer Rand auf dem iPhone) Platz in der Liste, kurzer deckender Verlauf unter der Zeile. Die App setzt den Fuß immer
  (`backupTileHtml(last, !liste.length)`) und zeichnet mit `onNeuerTag` neu.
- **Prüfungen:** `backup.mjs` (Kachel nach dem Backup weg, Menü mit heutigem Datum, Kachel genau dann, wenn fällig und Einträge da,
  Offline-Zeile immer im Fuß, `onNeuerTag`), `hig.mjs` R-9.1 neu (Kachel nicht bei Backup heute, nicht bei leerer Liste; Fuß da;
  offline Zeile sichtbar), `kontextmenue.mjs` (ohne Kachel über der Offline-Zeile; nur sichtbare Einträge – ohne Kachel nahm sie
  sonst auch Einträge unter dem Bildrand), `offline.mjs` APD-74/F-16 neu (ohne Kachel: Zeile allein, letzter Eintrag darüber). Im
  Reiselogbuch neu `ablauf-backup-kachel.mjs` mit gestellter Uhr (Mitternacht, Rückkehr am nächsten Tag) – gegen 3.31.0 rot, ohne
  den Mitternachts-Haken rot, jetzt grün.
- **Designrichtlinie allgemein 4.34.0:** R-9.1, R-1.5, R-4.2, 10 (Backup einmal am Tag), 15.4, 15.19, 15.20.

## 4.33.0 – 24.10.2026

AppDesign 4.33.0 · Designrichtlinie allgemein 4.33.0 · Zusammenarbeit allgemein 2.19.0 · geprüft mit Reiselogbuch 3.31.0

**APD-75 Pfeile an der Auswahl-Kapsel, APD-76 Ziehen ist kein langes Drücken** (dein Ja vom 24.10.2026; Muster `arbeit/APD-75 Muster.html`
Variante ‚48‘, Testfall-Listen `arbeit/APD-75 Testfall-Liste.md` K1–K16 und `arbeit/APD-76 Testfall-Liste.md` L1–L9). Usertest im Reiselogbuch: P-71.

- **APD-75 – Pfeile (R-5.4, 15.12):** wo die Auswahl-Kapsel weitergeht, bleibt der Verlauf 48 px lang, die äußeren 28 px sind ganz
  frei, darin steht ein kleiner Pfeil `chevron-left` bzw. `chevron-right` (14 px, `--muted`, 9 px vom Rand). Er ist nur Anzeige
  (`pointer-events: none`, `aria-hidden`) – Antippen trifft den Eintrag darunter wie bisher. Ein Pfeil steht nur, solange es auf
  seiner Seite weitergeht (mehr als 2 px, wie der Verlauf), und blendet am Ende in 0,2 s aus; ‚Bewegung reduzieren‘: ohne
  Überblenden. Bewusste Abweichung von Apple (am iPhone keine Pfeile) – deine Vorgabe.
- **Technik:** `capHtml` setzt die beiden Pfeile in die Kapsel (`.cap > .pf.l`, `.pf.r`), `mountCap` schaltet sie mit dem Verlauf
  (Klasse `an`) und stellt beides jetzt auch nach Drehen und jeder Größenänderung neu (`ResizeObserver` – vorher nur beim Rollen
  und Aufbauen); eine Kapsel wird nur einmal eingerichtet, auch wenn `mountCap` sie zweimal sieht. Maske mit `--fade` (48 px) in
  design.css. Die App braucht nichts zu ändern.
- **APD-76 – langes Drücken (neu R-3.5, 8, 13, 15.12):** `onLongPress` bricht jetzt ab, wenn der Finger (oder die Maus) mehr als
  10 px wandert (`LANG_WEG`) oder eine Fläche rollt, die die Schaltfläche enthält (`scroll` in der Einfangphase, nur solange der
  Zeitgeber läuft). **Ursache:** beim Ziehen der Smiley-Leiste meldet Safari kein `pointercancel` (wie beim Rollen des Inhalts,
  13) – der Zeitgeber lief weiter und fragte nach 0,6 s ‚… aus der Schnellauswahl entfernen?‘. Gilt für alle Nutzer von
  `onLongPress` (Smiley-Leisten, Kontextmenü der Kacheln).
- **Prüfungen:** neu `checkLangDruecken` (`ablauf.mjs`, R-3.5): mit Finger und Maus aufsetzen und gleich ziehen (die Leiste rollt
  mit, auch ohne gemeldete Bewegung), nach 0,4 s ziehen, still halten mit bis zu 10 px Wackeln. **Rot gegen 4.32.2** (40 Meldungen
  in Erfassen – Smileys und Essen – und Fazit, iPhone hoch und quer, iPad: ‚Leiste gezogen, trotzdem fragt langes Drücken‘), grün
  mit der Behebung (Chromium und WebKit). Neu `checkKapsel` (R-5.4): Pfeile am Anfang, in der Mitte, am Ende und zurück, Deckkraft
  nach dem Ausblenden, Dauer 0,2 s bzw. sofort, Antippen unter dem Pfeil wählt den Eintrag, Wählen ändert weder Breite noch Pfeile,
  Drehen und schmaleres Fenster stellen sie neu, Rollstand bleibt. `hig.mjs` R-5.4 erweitert: in jeder Ansicht jeder App Pfeil
  genau dann, wenn es auf seiner Seite weitergeht, Größe, Lage, Farbe `--muted`, nur Anzeige; passt alles, kein Verlauf. Gegenprobe:
  Pfeil › immer an → `hig.mjs` und `checkKapsel` rot (K3, K5, K6).
- **Warum die Prüfung APD-76 übersah:** langes Drücken wurde nur still gehalten (Kontextmenü der Kacheln) – ein Ziehen auf einer
  Schaltfläche mit langem Drücken prüfte keine Prüfung. Dieselbe Lücke anderswo: `onLongPress` ist der einzige Zeitgeber für langes
  Drücken; das Kontextmenü der Kacheln bricht jetzt ebenso beim Ziehen und Rollen der Liste ab (`kontextmenue-regeln` grün).
- **Designrichtlinie allgemein 4.33.0:** R-3.5 neu, R-5.4, 8, 13 (Wischgesten), 15.12.

## 4.32.2 – 24.10.2026

AppDesign 4.32.2 · Designrichtlinie allgemein 4.32.2 · Zusammenarbeit allgemein 2.19.0 · geprüft mit Reiselogbuch 3.30.2

**Korrektur APD-73 – Tastatur beim Zug erst nach oben, Fokusring quer** (dein Ja vom 24.10.2026, P-69/3, Messung
`tests/messungen/2026-10-24 iPhone hoch Blatt Zug am Rand.txt`). Usertest im Reiselogbuch: P-70.

- **Ursache 1 (Tastatur):** am Rand neben dem Feld ging der Finger zuerst nach oben (gemessen 244 → 76 → 302 und 219 → 205 → 400);
  ui.js entschied nach 8 px ‚nach oben‘ und gab den Zug auf – der spätere Zug nach unten zählte nicht. Safari schickt die
  Zeigerbewegungen beim Rollen des Inhalts weiter (kein `pointercancel`).
- **Behebung 1 (R-4.6, 13, 15.17):** ein Zug, der das Blatt nicht zieht (zuerst nach oben oder waagerecht), bleibt bei offener
  Tastatur beobachtet (`blattZug.nurTastatur`, höchster Punkt); geht der Finger danach mindestens 8 px darunter, deutlich senkrecht,
  gibt das Feld den Fokus ab und die Tastatur schließt. Der Inhalt rollt dabei weiter, `touchmove` wird für solche Züge nie verhindert.
- **Ursache 2 (Fokusring quer):** passt ein Feld nicht zweimal in den sichtbaren Teil (iPhone quer: ‚Verlauf‘, ‚Fazit‘), stellte
  R-4.5 es direkt an den oberen Rand des Inhalts – der Rollbereich schnitt Umrandung (Safari 5 px) und Schatten (25 px) oben ab;
  sonst standen Felder bis 4 px bzw. 16 px unter dem Rand.
- **Behebung 2 (R-4.5, 13):** neu `fokusRand(f)` – wie weit Fokus-Umrandung und Schatten über die Oberkante reichen (aus dem
  berechneten Stil); `noetig` und `feldZeigen` halten mindestens so viel Abstand zum oberen Rand des Bereichs. Die App braucht
  nichts zu ändern.
- **Prüfungen:** `checkSheet` B19 zusätzlich ‚erst nach oben (20 px), dann nach unten (200 px)‘, beide Züge jetzt als Berührung
  (Zeigerereignisse in der Seite, je 16 ms); B10 prüft den Abstand über dem Feld mit Fokus (≥ `RING`, neu in `pruefe.mjs`).
  `checkFieldVisible` APD-35/F-1 und `checkTastaturStill` erwarten im engen Fall den Abstand `RING` statt ‚direkt am Rand‘. **Rot gegen
  4.32.1** (15 Meldungen – B19 ‚erst nach oben‘ in Erfassen und Fazit hoch, dunkel und mit ‚Bewegung reduzieren‘ sowie in allen vier
  Fenstern quer; Abstand 0 px bzw. 16–18 px statt 25 px), grün mit der Behebung (Chromium und WebKit).
- **Warum die Prüfung es übersah:** B19 zog mit der Maus – in Chromium nimmt schon das Drücken auf den Inhalt dem Feld den Fokus,
  der Fall war damit immer grün, und gezogen wurde nur gerade nach unten; den Abstand über dem Feld maß keine Prüfung (APD-35/F-1 erwartete
  sogar ‚direkt am Rand‘). Dieselbe Lücke anderswo: nur das Blatt schließt die Tastatur durch Ziehen; das Zurückwischen ist waagerecht
  und schließt sie beim Beginn.
- **Designrichtlinie allgemein 4.32.2:** R-4.5, R-4.6, 13 (Tastatur, Blatt ziehen), 15.17.

## 4.32.1 – 24.10.2026

AppDesign 4.32.1 · Designrichtlinie allgemein 4.32.1 · Zusammenarbeit allgemein 2.19.0 · geprüft mit Reiselogbuch 3.30.1

**Korrektur APD-71 – Ziehen auf einem Feld bei offener Tastatur** (dein Ja vom 24.10.2026, P-68/2.3, Testfall-Liste
`arbeit/APD-61 Teil 2 Testfall-Liste.md` B10, B19). Usertest im Reiselogbuch: P-69.

- **Ursache:** bei offener Tastatur rollt R-4.5 das Feld in die obere Hälfte – der Inhalt steht dann nicht mehr ganz oben, und ein
  Zug nach unten zählte als Zug im gerollten Inhalt: er schloss nur die Tastatur, erst der zweite Zug zog das Blatt und fragte.
- **Behebung (R-4.6, 13, 15.17):** beginnt der Zug bei offener Tastatur auf einem Feld, zieht er im selben Zug das Blatt wie am
  Kopf – die Tastatur geht zu, ohne Änderungen schließt es, mit Änderungen zieht es sich zäh, federt zurück und fragt am x. Ein
  Feld, das selbst gerollt ist (langer Text), rollt weiter; im gerollten Inhalt neben dem Feld schließt der Zug weiter nur die
  Tastatur. Technisch in ui.js: `blattZug.feld` beim Aufsetzen, `blattErlaubt` lässt es wie den Kopf zu. Die App braucht nichts
  zu ändern.
- **Prüfung `checkSheet`:** B10 und neu B19 laufen mit dem Safari-Modell (für diese Fälle eingesetzt und danach mit dem neuen
  `__safari.aus()` wieder herausgenommen): Feld antippen, Tastatur auf, R-4.5 rollt; dann der Zug auf dem Feld (B10: ein Zug –
  Tastatur zu, das Blatt folgt, Rückfrage) bzw. im gerollten Inhalt daneben (B19: nur die Tastatur geht zu). **Rot gegen 4.32.0**
  (16 Meldungen – Erfassen hoch und quer, Fazit, quer auch Einstellungen und Neues Reiselogbuch: ‚zieht das Blatt nicht (0 px)‘,
  ‚fragt nicht‘, wie am Gerät), grün mit der Behebung.
- **Warum die Prüfung es übersah:** B10 setzte nur den Fokus, ohne Tastatur – R-4.5 rollte nichts, der Inhalt stand ganz oben.
  Dieselbe Lücke anderswo: die übrigen Gesten (Zurückwischen, Seitenleiste) fragen nicht, ob der Inhalt ganz oben steht – nur das
  Blatt war betroffen.
- **Designrichtlinie allgemein 4.32.1:** R-4.6, 13 Blatt ziehen, 15.17.

## 4.32.0 – 23.10.2026

AppDesign 4.32.0 · Designrichtlinie allgemein 4.32.0 · Zusammenarbeit allgemein 2.19.0 · geprüft mit Reiselogbuch 3.30.0

**Sammelversion APD-61 Teil 2 und APD-69** (dein Ja vom 23.10.2026, allgemeine Regeln). Usertest im Reiselogbuch: P-68.

- **APD-61 Teil 2 – Blatt auf dem iPhone (neu R-4.6; 7, 13, 15.17; Muster `arbeit/APD-61 Teil 2 Muster.html` Variante A, Testfall-Liste
  `arbeit/APD-61 Teil 2 Testfall-Liste.md` B1–B24):** im iPhone-Aufbau ist jedes Fenster außer Meldungen ein Blatt ‚nur groß‘ wie
  ‚Neuer Termin‘ – es gleitet von unten bis 10 px unter die Statusleiste (quer 8 px), oben runde Ecken; die Seite dahinter weicht
  verkleinert vor Schwarz zurück und dunkelt ab (quer bleibt sie). Nach unten ziehen folgt dem Finger: am Kopf immer, im Inhalt, wenn
  er ganz oben steht; weit oder schnell nach unten schließt es wie das x, ein Stück federt zurück; waagerecht und im gerollten Inhalt
  bleibt es. Mit Änderungen seit dem Öffnen (auch beim Erfassen) zieht es sich zäh, federt zurück und fragt am x ‚Änderungen
  verwerfen‘ / ‚Weiter bearbeiten‘. Ein Zug nach unten schließt zuerst die Tastatur, auch auf einem Feld. Abdunkelung antippen und
  Escape wie x; Drehen lässt es offen; ‚Bewegung reduzieren‘: Überblenden. Am iPad bleibt das Fenster in der Mitte.
  Technisch in ui.js (`blattAuf`, `blattOben`, Ziehen mit `touchmove` erst nach der Entscheidung) und design.css; bewegt wird mit
  `translate` und `scale`, damit die Lagen der Navigation (`transform`) unberührt bleiben. `dlg.close()` und das Häkchen schließen
  weiter sofort – hinaus gleitet ein Abbild des Blatts (`.blatt-geist`). Die App braucht nichts zu ändern.
- **APD-69 – R-7.4 erweitert (13):** legt die App statt des nächsten offenen einen aktuellen Eintrag fest (z. B. heute), steht er
  ebenso direkt unter dem Kopf, aber ohne Hervorhebung – hervorgehoben wird nur Offenes, nie Künftiges.
- **Prüfungen:** neu `checkSheet` (B1–B12, B17, B18, B21, B22, B24; B8–B10 je Fenster mit Eingaben, B23 über `checkListStill`;
  das schnelle Wischen B4 als Zeigerereignisse in einem Zug, damit Last das Tempo nicht verfälscht); `checkDialogHead` wartet, bis
  das Blatt ruht;
  `checkOpenAt` mit `markiert` (`null` = oben, nichts hervorgehoben; Gegenprobe A3 im Reiselogbuch). Die Grundregel R-2.4 misst
  die Knopfhöhe ohne Verkleinerung (`offsetHeight`) – hinter dem Blatt ist die Leiste um 7 % kleiner; `navFertig` wartet auch auf
  das Blatt. **Rot gegen 4.31.0 / Reiselogbuch 3.29.0** bei der Startposition F5–F11 (84 Meldungen), grün mit dem Bau.
  Neu `rollRuht` (`pruefe.mjs`): `checkFab` wartet nach ‚Nach oben / Ans Ende‘, bis das Rollen ruht, statt fest 1,2 s – die
  Prüfumgebung bringt jetzt Chrome 153, das lange Wege in gut 1,2 s rollt und unter Last zeitweise anhält; auch Reiselogbuch 3.29.0
  war damit rot (die App rollt richtig bis ans Ende).
- **Designrichtlinie allgemein 4.32.0:** 7, 13 (Position beim Öffnen, Blatt ziehen), 15.17, Katalog R-4.5, R-4.6 und R-7.4.

## 4.31.0 – 23.10.2026

AppDesign 4.31.0 · Designrichtlinie allgemein 4.31.0 · Zusammenarbeit allgemein 2.19.0 · geprüft mit Reiselogbuch 3.29.0

**Sammelversion APD-68, APD-64, APD-65** (dein Ja vom 23.10.2026, allgemeine Regeln). Usertest im Reiselogbuch: P-67.

- **APD-68 – Seitenleiste am iPad quer hereinwischen (R-7.5, 15.4; Muster `arbeit/APD-68 Muster.html`, Variante B ‚Mitschieben‘,
  Testfall-Liste `arbeit/APD-68 Testfall-Liste.md`):** ist die Seitenleiste quer ausgeblendet, holt Wischen nach rechts von überall im Inhalt
  sie herein – sie folgt dem Finger und der Inhalt rückt mit; fertig nach halber Breite oder schnellem Wischen, dann rastet sie fest
  links ein und der Inhalt wird schmaler (der oberste Eintrag bleibt), sonst federt sie zurück. panel-left lässt sie quer jetzt
  ebenso gleiten (herein und hinaus). Ausblenden quer nur mit panel-left – nach links wischen ändert nichts, damit die Kacheln für
  Wischaktionen frei bleiben (APD-38/T-10). Vorrang, `touchmove` nach der Entscheidung (APD-67), Drehen und ‚Bewegung reduzieren‘ wie hoch.
  Technisch: neue Gestenart ‚fest‘ in ui.js (`navFest`, `navEinrasten`, `html.nav-fest` hält den Inhalt bis zum Einrasten breit),
  Schnittstelle `seite.fest()` und `seite.neu()`; der Inhalt hat quer `touch-action: pan-y`.
- **APD-65 – Großschreibung zurücknehmen (R-5.2, 8):** ersetzt oder löscht der Nutzer einen einzelnen Großbuchstaben von Hand
  (markieren und überschreiben, Rücktaste), erzwingt die App an dieser Stelle keine Großschreibung mehr – die Tastatur entscheidet,
  wie iOS. Ein ganzes Wort oder Feld löschen zählt nicht.
- **APD-64 – keine doppelten Leerzeichen (R-5.2, 8):** in allen Textfeldern (ein- und mehrzeilig, auch im Suchfeld) wird ein
  Leerzeichen direkt neben einem Leerzeichen nicht eingefügt; beim Einfügen werden mehrere Leerzeichen oder Tabs zu einem,
  Zeilenumbrüche bleiben; ein einzelnes Leerzeichen am Zeilenanfang bleibt.
- **Prüfungen:** `checkNavigation` quer neu APD-68/Q-1 bis APD-135/Q-12 (statt F-13 ‚quer keine Geste‘), mit Maus und Berührung nach Safari
  (APD-68/S-10); `checkCapital` ergänzt (Korrektur von Hand); neu `checkSpaces` (Tippen, Einfügen, Suchfeld). **Rot gegen 4.30.2**
  (41 bzw. 6 Meldungen), grün mit dem Bau. `checkSideToggle` wartet auf das Ende der Bewegung; `ziehe` in `checkNavigation` hebt vor
  jedem Zug eine Textmarkierung auf (WebKit begann sonst mit der Maus ein Ziehen-und-Ablegen).
  `checkGriff` wartet bis zu 1 s auf das Einblenden von Schnellroll-Griff und Blase (unter voller Last in WebKit lag die Deckkraft
  nach festen 150 bzw. 200 ms noch unter 0,5 – voller Prüflauf, iPad schmal und quer; einzeln immer grün).
- **Designrichtlinie allgemein 4.31.0:** 8, 15.4, Katalog R-5.2 und R-7.5.

## 4.30.2 – 23.10.2026

AppDesign 4.30.2 · Designrichtlinie allgemein 4.30.2 · Zusammenarbeit allgemein 2.18.0 · geprüft mit Reiselogbuch 3.28.2

**Korrektur APD-67 – Zurückwischen bricht ab** (dein Ja vom 23.10.2026, Messung P-65, Testfall-Liste `arbeit/APD-67 Testfall-Liste.md` 3,
APD-67/H-1 bis H-7). Usertest im Reiselogbuch: P-66.

- **Ursache (gemessen):** Safari beginnt auch mit `touch-action: pan-y` zu rollen, sobald der Finger seit dem Aufsetzen 10 px
  senkrecht abweicht – mitten im Zurückwischen – und nimmt der Seite den Finger (`pointercancel`); die Geste federte zurück. 22 von
  25 Zügen, über den Tageskästen und daneben – nicht der Kasten war schuld (Vermutung aus P-64 widerlegt).
- **Behebung (R-7.5, 15.17):** ist die Geste entschieden, verhindert ui.js `touchmove` (nicht passiver Hörer) – nur das hält Safari
  auf. Vorher wird nichts verhindert: senkrecht rollt weiter der Browser, Bereiche mit eigenem waagrechtem Rollen behalten ihr
  Wischen. Gilt an der einen Gestenstelle, also auch für die Seitenleiste am iPad hoch. Der Schnellroll-Griff (`touch-action:
  none`) ist nicht betroffen. Entspricht HIG: wie in iOS rastet eine Wischgeste in ihrer Richtung ein.
- **Safari-Modell APD-67/S-10 (`safariWischen` in `safari.mjs`):** Berührung mit spätem Abbruch ab 10 px senkrecht, wenn `touchmove` nicht
  verhindert ist – mit der Messung als Quelle (Designrichtlinie 13).
- **Prüfung `checkNavigation` APD-67/F-23 (neu):** die gemessenen Züge (136/217/289 px waagrecht bei 13–14 px senkrecht in 130–250 ms)
  über einem Kasten (`kasten`) und daneben, senkrecht rollt weiter, Seitenleiste am iPad hoch; die Messung zeigt
  ‚touchmove verhindert‘. **Rot gegen den Stand 4.30.1** (27 Meldungen, nur APD-67/F-23 – wie am Gerät), grün mit der Behebung.
- **Warum die Prüfung es übersah:** sie wischte mit der Maus; Chromium und WebKit der Prüfung rollen nach der ersten Bewegung nie
  mehr, das Safari-Modell kannte den späten Abbruch nicht. Ab jetzt spielt APD-67/F-23 Berührungen nach Safari nach.
- **Messmodus (15.21):** neue Zeile ‚touchmove frei|verhindert|fest‘ beim Wechsel.
- **Designrichtlinie allgemein 4.30.2:** 13 Wischgesten (später Abbruch, Quelle), 15.17, 15.21.

## 4.30.1 – 22.10.2026

AppDesign 4.30.1 · Designrichtlinie allgemein 4.30.1 · Zusammenarbeit allgemein 2.18.0 · geprüft mit Reiselogbuch 3.28.1

**Korrektur: APD-67 Schritt 1 (Messung ‚Zurückwischen über einem Tageskasten‘, P-64/5) und APD-66** (dein Ja vom 22.10.2026, Testfall-Liste
`arbeit/APD-67 Testfall-Liste.md`). Erst messen, dann nachbauen (0 Nr. 20): diese Version behebt den Fehler noch nicht, sie zeichnet ihn
auf. Usertest im Reiselogbuch: P-65.

- **15.21 Messmodus – Berührungen und Gesten (APD-67):** die Messung zeichnet zusätzlich jede Berührung auf – ‚zeiger down/move/up/
  cancel‘ mit Lage, Art (touch, mouse, pen) und Ziel, ‚touchcancel‘ mit der Zahl der Finger; das Ziel ohne Texte als id bzw.
  `tag.klasse[rolle]`, dazu das antippbare Element darum (‚in …‘) und die nächste id (‚@…‘). Dazu die Entscheidungen der
  Gestenstelle (R-7.5): ‚nav kandidat‘, ‚nav verworfen‘ (Richtung, gehalten, offen), ‚nav aktiv‘, ‚nav fertig‘, ‚nav zurück
  gefedert‘, ‚nav abgebrochen‘ mit Weg und Tempo. Damit zeigt die Messung am Gerät, ob Safari die Berührung über dem Tageskasten
  abbricht (`pointercancel`) oder die Geste aus einem anderen Grund zurückfedert. Aus, solange nicht gestartet, wie bisher.
- **Prüfung `checkNavigation` APD-67/F-22 (neu):** Zurückwischen, zurückfedern und ein nachgebildeter Abbruch (`pointercancel` und
  `touchcancel`) während einer Messung – jede neue Zeile muss in der Datei stehen, der Titel nicht. Gegenprobe: ohne die neuen
  Zeilen 24 Meldungen APD-67/F-22 (Chromium).
- **APD-66 – ‚Bewegung reduzieren‘ unter Last:** `checkNavigation` zeichnet Öffnen, Zurück und panel-left bis zum Ende der Bewegung auf
  (mindestens 0,6 s, höchstens 3 s) statt fest 1 s. **Beim Bau gefunden:** unter Volllast zeigte WebKit beim Öffnen gar kein Bild
  mitten in der Bewegung (nur Anfang und Ziel, APD-67/F-1 und F-19 rot) – jetzt belegen dann die Keyframes der Web-Animation das Schieben
  bzw. Überblenden. Viermal gleichzeitig (3 × WebKit, 1 × Chromium) grün.
- **Designrichtlinie allgemein 4.30.1:** 15.21 Berührungen und Gesten, Grenze beim Abspielen.

## 4.30.0 – 22.10.2026

AppDesign 4.30.0 · Designrichtlinie allgemein 4.30.0 · Zusammenarbeit allgemein 2.18.0 · geprüft mit Reiselogbuch 3.28.0

**APD-37 B+C ‚Nach oben / Ans Ende‘ und APD-61 Teil 1 ‚Navigation und Gesten‘, Variante ‚Überall‘** (dein Ja vom 22.10.2026, Testfall-Listen
`arbeit/APD-37 Testfall-Liste.md` und `arbeit/APD-61 Teil 1 Testfall-Liste.md`, beide als allgemeine Regeln). Usertest im Reiselogbuch: P-64.

- **R-3.2 Kapsel mit wirksamen Pfeilen (APD-37 B):** ganz oben nur ‚Ans Ende‘, am Ende nur ‚Nach oben‘, dazwischen beide; näher als eine
  halbe Höhe des Rollbereichs an einem Ende fehlt dessen Pfeil (`updateFab`). Die Kapsel steht unten fest und wird nur niedriger; ob
  sie bei offener Tastatur passt, entscheidet ihre volle Höhe (sie springt nicht zwischen da und weg). Bei offenem Fenster und im
  Druck nicht zu sehen.
- **R-3.2 Schnellroll-Griff (APD-37 C, wie Apple Fotos):** ab drei Höhen des Rollbereichs erscheint beim Rollen rechts ein Griff
  (`.schnell`, legt ui.js an), blendet nach 1,5 s Ruhe aus (nur Deckkraft); Ziehen springt verhältnisgleich durch den Inhalt, über
  die Bahn hinaus = Anfang bzw. Ende; die Bahn endet über der Kapsel in voller Höhe. Die Blase zeigt die Marke des Abschnitts oben im
  Bild – die App setzt `data-marke`; ohne Marken keine Blase. VoiceOver: Regler ‚Schnell rollen‘, Wischen nach oben/unten springt einen
  Abschnitt. Damit ist **APD-45** (ziehbarer Index) erledigt.
- **R-7.5 Navigation und Gesten (APD-61 Teil 1, neu):** ein Baustein in ui.js (`navAnmelden`, `navVor`, `navZurueck`, `navSeite`) –
  im iPhone-Aufbau schiebt sich der Inhalt beim Öffnen herein und beim Zurück hinaus (APD-38/T-4), Zurückwischen von überall im Inhalt mit
  Folgen und Federn (APD-38/T-5), am iPad hoch holt Wischen nach rechts von überall die Seitenleiste, nach links geht sie, panel-left und
  Abdunkelung lassen sie gleiten (APD-38/T-6); Vorrang an einer Stelle (APD-38/T-35: senkrechtes Rollen, eigenes waagrechtes Rollen, Felder, Knöpfe,
  Kapseln, Griff, langes Drücken, offenes Fenster/Menü); je Bild nur transform und opacity als Web-Animation (APD-59); Drehen beim
  Ziehen bricht ab; ‚Bewegung reduzieren‘ überblendet; Escape (VoiceOver ‚Zurück‘) geht zurück. **Wischen tippt nie an:** ein Zeiger,
  der sich mehr als 10 px bewegt hat, löst kein Antippen aus (gefunden beim Bau: mit Maus bzw. Zeichenstift öffnete Wischen über einen
  Tag dessen Fenster). `onLongPress` löst während einer Wischgeste nicht aus. **`rolle.halt()`** hält ein weiches Rollen sofort an
  (Griff greifen, Wischen) – gefunden beim Bau: WebKit hält ein laufendes weiches Rollen bei `scrollTo` nicht an.
- **Prüfungen:** `checkFab` prüft die Pfeile in fünf Rollständen, unteren Rand, Fenster, Drucken und ruft `checkGriff` (APD-61/F-4, F-5,
  APD-61/F-11, F-14 bis F-21); neu `checkNavigation` (1 APD-61/F-1 bis F-21, iPhone, iPad hoch und quer, ‚Bewegung reduzieren‘ über
  `reducedMotion`); `navFertig` (pruefe.mjs) wartet auf das Ende eines Seitenwechsels.
- **Designrichtlinie allgemein 4.30.0:** R-3.2 ergänzt, R-7.5 neu; 4, 13 (Wischgesten), 15.1 (Schnellroll-Griff), 15.4 (Gesten im
  Hochformat), 15.17 (Seitenwechsel und Zurückwischen), 15.22, HIG-Abweichung ‚Nach oben / Ans Ende‘.

## 4.29.0 – 22.10.2026

AppDesign 4.29.0 · Designrichtlinie allgemein 4.29.0 · Zusammenarbeit allgemein 2.18.0 · geprüft mit Reiselogbuch 3.27.0

**APD-63 Paket C aus APD-38** (dein Ja vom 22.10.2026 zur Testfall-Liste `arbeit/APD-63 Testfall-Liste.md`, Schalter Weg b, als allgemeine
Regeln) **und die Regeln APD-41, APD-42.** Usertest im Reiselogbuch: P-63.

- **R-1.7 Sichere Ränder (V1):** `env(safe-area-inset-…)` steht nur noch in den vier Variablen `--safe-top/-bottom/-left/-right`
  (design.css), die 42 Stellen nutzen sie. Die neue Prüfung `safe` (hig.mjs, in jeder gemessenen Ansicht) setzt Gerätewerte
  (iPhone 16 Pro hoch oben 62 / unten 34, quer links und rechts 62 / unten 20, iPad oben 24 / unten 20) und meldet alles fest
  Stehende unter Statusleiste, Aussparung oder Home-Leiste, Fenster, Menüs und Sprechblasen, die hineinreichen, und Inhalt, dessen
  Ende sich nicht über die Home-Leiste rollen lässt; doku.mjs prüft, dass `env()` nur in den vier Festlegungen steht. **Gefunden und
  behoben:** am iPad reichte ein Fenster unten 10 px unter die Home-Leiste (APD-63/S-6); am iPhone quer lag das Menü der Startliste rechts in
  der Aussparung und die Sprechblase ‚Backup laden‘ 8 px unter der Home-Leiste – Fenster, Menüs, Untermenüs und Sprechblasen halten
  jetzt mindestens den sicheren Rand ein (sonst 10 bzw. 12 px wie bisher); in WebKit (wie Safari) ließ sich der Abgleichbericht am
  iPhone quer nicht ganz hervorrollen – die letzten 32 px blieben unter der Aussparung (Safari zählt den rechten Innenabstand eines
  Rollbereichs nicht mit), jetzt trägt der Bericht den Rand selbst. Der Messmodus nennt im Kopf die Ränder des Geräts
  (‚Ränder o/u/l/r‘, APD-63/S-8); `abspielen.mjs` liest sie.
- **R-2.3 Suche ohne Akzente:** ‚Zurich‘ findet ‚Zürich‘ und umgekehrt, ‚cafe creme‘ findet ‚Café Crème‘; markiert wird das ganze Wort
  wie im Text (auch mit Umbruchstellen, Emojis, Akzent als eigenes Zeichen); ß, ø, æ bleiben eigene Buchstaben (`fold`,
  `mitAkzent` in ui.js, verglichene Texte werden gemerkt – die Liste mit 30 Reiselogbüchern bleibt unter 50 ms je Tastendruck;
  `checkSearchWords` APD-63/A-1 bis APD-63/A-8).
- **R-5.6 ⓧ in einzeiligen Feldern:** ein Baustein in ui.js/design.css (`.fclear`) für alle einzeiligen Textfelder – rechts im Feld,
  solange es den Fokus hat und etwas drinsteht; Antippen leert, Fokus und Tastatur bleiben, die App bekommt ein input-Ereignis; rollt
  mit, bleibt nach dem Drehen am Feld; `data-noclear` schaltet es ab (`checkClear` APD-63/X-1 bis X-8).
- **R-5.7 Safaris eingebauter Schalter:** `<input type="checkbox" switch role="switch">`; kennt der Browser ihn (ui.js setzt
  `html.natsw`), zeichnet Safari ihn selbst (gleitet, ziehbar, Haptik, VoiceOver ‚Schalter‘, Aussehen der iOS-Version) in Grün,
  sonst unser Schalter 51 × 31 wie bisher. Die Prüfbrowser kennen ihn nicht – Aussehen und Gefühl nur am Gerät (P-63).
- **Designrichtlinie allgemein 4.29.0:** neue Regeln R-1.7, R-5.6, R-5.7, R-2.3 ergänzt, 1 Grundsatz **‚kein UI-Framework‘**
  (APD-42), 13 sichere Ränder und Schalter, 15.2, 15.11, 15.15, HIG-Checkliste 10–12, G-18 ohne Schaltergröße.
- **Zusammenarbeit 2.18.0 (APD-41):** Übergabe wieder erst ab etwa 300.000 Token (0 Nr. 13, 2.2); Hilfsagenten bzw. eigene Sitzungen
  parallel, wenn möglich und sinnvoll (0 Nr. 2); 2.1 ein Auswahlfenster je Antwort mit der Erklärung davor, Themen einzeln (‚w‘).

## 4.28.2 – 21.10.2026

AppDesign 4.28.2 · Designrichtlinie allgemein 4.28.2 · Zusammenarbeit allgemein 2.17.0 · geprüft mit Reiselogbuch 3.26.2

**APD-39 Konsolidierung aller Regeln** (dein Ja vom 21.10.2026 zum Plan `arbeit/APD-39 Konsolidierung Plan.md`, Antworten APD-39/F-1 bis
APD-39/F-10). Kein Code geändert – `v4/` nur in den Versionsnummern; die Prüfungen sind dieselben. Abgleich alt → neu:
`arbeit/APD-39 Abgleichliste.md`.

- **Zusammenarbeit 2.17.0:** Abschnitt 0 ist das eine Arbeitsmodell – die drei Kästen oben und die Abschnitte 2–9 sind in 0 Nr. 8
  und den neuen Nummern 21 (nie ohne Ja bauen), 22 (erst prüfen, dann Neues), 23 (Apple-like), 24 (Backlog), 25 (Ablauf einer
  Änderung) aufgegangen; Einzelheiten und Formate stehen im neuen Abschnitt 2 (2.1 Auswahlfenster, 2.2 Zeit und Token, 2.3 Bericht
  und Usertests, 2.4 Backlog, 2.5 Übergabe und neue Sitzung, 2.6 Apple-Abgleich, 2.7 Muster mit Messung); Tabelle ‚Zuordnung
  alt → neu‘. Jede Regel nennt ihre Prüfung. **Neu 0 Nr. 13: Übergabe schon ab etwa 150.000 Token** (das Werkzeug warnt weiter erst
  ab 300.000 – APD-39/F-1). Geklärt: im Auswahlfenster nur die kurze Frage, bei Bitten, am Gerät zu prüfen, auch Link und Schritte (F-2);
  Übergabe vorschlagen, bei Ja schreiben und die neue Sitzung selbst starten, Starttext als Rückfall (APD-39/F-3); keine eigene Version
  für eine einzelne Kleinigkeit (APD-39/F-4).
- **Designrichtlinie allgemein 4.28.2:** Regeln nur noch im Katalog (17, neue Spalte ‚Bau‘ statt ‚ersetzt‘), die Abschnitte 1–16
  verweisen darauf; neue Liste **‚Regeln ohne automatische Prüfung‘ G-1 bis G-19** (Prüfungen dafür: Backlog APD-40); HIG-Checkliste
  16 als Zuordnung HIG-Punkt → Regel; 11 mit den Versionsregeln (bisher Zusammenarbeit §8); 12: App-Richtlinien enthalten nur
  Abweichungen (APD-39/F-5); 13 ‚Safari und iPad – technische Erfahrungen‘ ohne Geschichte; überholte Stellen angeglichen (F-7).
- **CLAUDE.md 2.6.0:** die Arbeitsumgebung (klonen, Verweise, Tests einrichten, Veröffentlichen) steht jetzt dort statt in der
  Übergabe (APD-39/F-9). `tests/README.md`: jede Prüfung mit ihrer Regel, ohne Geschichte.
- Größe: Regeltext aller Dateien im Umfang 202.400 → 173.400 Zeichen (−14 %), Lesestoff zu Beginn einer Sitzung 27.900 → etwa
  23.400 (−16 %).

## 4.28.1 – 21.10.2026

AppDesign 4.28.1 · Designrichtlinie allgemein 4.28.1 · Zusammenarbeit allgemein 2.16.0 · geprüft mit Reiselogbuch 3.26.1

Korrektur aus P-60 (APD-36, dein Ja vom 21.10.2026 zur Testfall-Liste Abschnitt 8): Beim Antippen eines Felds sprangen Kopfzeile,
Suchzeile, Seitenleiste und Fenster um die ganze Tastaturhöhe. Gebaut ist die Lösung V3 aus Muster 9, die am Gerät 10 von 10 Mal
still war. In der Nachbildung behoben, **am Gerät zu bestätigen** (Reiselogbuch P-61, mit Messmodus).

- **R-4.5 ergänzt – Tastatur ohne Springen (ui.js, ersetzt `fieldIntoView`):** die Berührung bleibt bei Safari; sobald ein Feld den
  Fokus hat, rollt sein Bereich (Inhalt bzw. Fenster) es in die obere Hälfte des künftig sichtbaren Bereichs und gibt ihm bei
  geschlossener Tastatur sofort einen **neuen Fokus** (blur + focus, noch in der Berührung) – Safari liest die Lage neu und
  verschiebt nichts. Die Ereignisse des neuen Fokus sieht die App nicht (sonst z. B. ‚Pflichtfeld‘ beim ersten Antippen, APD-36/B-18).
  Bei offener Tastatur (Feld wechseln) kein neuer Fokus.
- **Klick nach dem Rollen:** Safaris Klick an derselben Stelle trifft dort jetzt etwas anderes – er wird unterdrückt (APD-36/B-3).
- **Rückstellung:** Safari setzt den Inhalt beim Erscheinen der Tastatur auf den Stand vor dem Rollen zurück (APD-36/S-9) – ui.js rollt
  ihn im scroll-Ereignis sofort wieder hin (≤ 1,5 s, Wischen beendet sie).
- **Platz unter dem Inhalt (`--platz`):** verlängert den Platzhalter am Ende (`.rolle::after`, neu `.dlg-body::after`) statt eines
  Innenabstands – ein Innenabstand machte das Fenster am iPhone höher als den Bildschirm. Nach dem Schließen der Tastatur
  schrumpft er beim Rollen wieder; `rolle.ende()` zählt ihn nicht.
- **Tastatur-Taste (iPad):** schließt die Tastatur, das Feld gibt den Fokus ab – erneutes Antippen ist ein gewöhnliches.
- **‚Nach oben / Ans Ende‘ bei offener Tastatur:** ein Antippen genügt (gerollt wird nach dem Schließen, `nachTastatur`).
- **iPad-Fenster:** gleitet mit der Tastatur (0,25 s) in die Mitte darüber und zurück; ganz sichtbar bleibt es stehen; seine Höhe
  bleibt beim Antippen. `isPhone()` und die Kapsel (`--vv-bottom`) rechnen mit der Höhe ohne Tastatur (`innerHeight + scrollY`,
  APD-36/S-3) – das Fenster rutscht nicht mehr an den linken Rand.
- **Tastaturhöhe:** vor dem ersten Öffnen geschätzt (am Gerät gemessen), danach je Gerät, Lage und Tastaturart gemerkt
  (`localStorage` `appdesign.tastatur`).
- **R-2.4 neu (allgemeine Regel, dein Ja 20.10.2026):** iPhone quer niedrige Leisten wie iOS – Kopfzeile, Suchzeile und
  Fensterkopf 32 statt 44 px (Knöpfe in Kapseln 31 px, runde Knöpfe 32 × 32 mit Antippfläche 44 × 44); 15.3, 15.8, Regelkatalog.
- **Messmodus (15.21):** neue Zeilen ‚neu fokussiert‘, ‚klick unterdrückt‘, ‚zurückgestellt‘, ‚platz weg‘.
- **Designrichtlinie 13:** Safari-Eigenheiten APD-36/S-1 bis S-9 mit Quellen (Muster APD-36, Messungen `arbeit/APD-36 Messungen/`); Abschnitte
  7, 15.22.
- **Prüfungen:** Safari-Modell zeichnet das Feld mit Fokus je Bild auf (APD-36/S-8 bestätigt); `checkTastaturStill` (ablauf.mjs) prüft
  zusätzlich ‚Feld springt‘, Klick nach dem Rollen, unsichtbaren neuen Fokus, Messmodus, Tastatur-Taste mit erneutem Antippen,
  ‚Nach oben‘ bei offener Tastatur und danach ‚Ans Ende‘, Wischen über das Feld; `hig.mjs` prüft R-2.4. Im Reiselogbuch
  `ablauf-tastatur-still.mjs` mit allen vier Lagen und kurzem Inhalt: gegen 3.26.0 **177 Fehler**, jetzt grün (Chromium und WebKit).
- **Warum die Prüfung es übersehen hatte (4.28.0):** das Safari-Modell kannte das Verschieben bei Feldern in Fenstern und die
  Lage beim Fokus nicht, und es wurde nur der Endzustand geprüft, nicht jedes Bild.
- **Grenzen (Testfälle):** iPhone quer mit offener Suchzeile bleibt für ein Feld im Inhalt zu wenig Platz – Safari verschiebt dort
  weiter etwas; ein Feld, das höher ist als der sichtbare Teil (‚Programm‘ im Fenster am iPhone quer), ist nicht gemessen.
- Testfall-Liste `arbeit/APD-36 Testfall-Liste.md` (Abschnitt 8, APD-36/B-1 bis B-18); feste Fassung `fassung/4.28.1/`.

## 4.28.0 – 20.10.2026

AppDesign 4.28.0 · Designrichtlinie allgemein 4.28.0 · Zusammenarbeit allgemein 2.14.1 · geprüft mit Reiselogbuch 3.26.0

Bündel aus der Messung iPhone quer vom 19.10.2026 (APD-35 und APD-31, dein Ja vom 20.10.2026; APD-26 entfällt, APD-34 war schon
entschieden). Ein Feld unten im Inhalt verschwand beim Antippen unter der Tastatur – jetzt rollt der Inhalt es darüber. Dazu läuft
die Messung selbst als Prüfung mit. In der Nachbildung behoben, am Gerät zu bestätigen (Reiselogbuch P-60).

- **R-4.5 ergänzt (allgemeine Regel, APD-35):** Ein Feld mit Fokus steht immer ganz über der Tastatur – in Fenstern und im Inhalt,
  16 px darüber; reicht der Platz nicht (iPhone quer mit Suchzeile: 55 px Inhalt), direkt unter Kopf- bzw. Suchzeile (Abschnitt 7).
- **ui.js – `fieldIntoView`:** sobald Safari die Tastatur meldet (`visualViewport` resize/scroll) und beim Wechsel des Felds rollt
  der Inhalt, bis das Feld mit Fokus ganz sichtbar ist; nie gegen das Wischen des Nutzers. Felder in Fenstern wie bisher.
- **Neue Safari-Eigenheit (13):** Liegt ein Feld dort, wo die Tastatur aufgeht, verschiebt Safari nur den sichtbaren Bereich (quer
  232 px) und rollt den Inhalt nicht – weil der Rahmen dem sichtbaren Bereich folgt, blieb das Feld unter der Tastatur (seit 4.27.0).
  Die Zifferntastatur lässt quer 170 statt 126 px sichtbar.
- **Safari-Modell (`tests/safari.mjs`):** Zifferntastatur quer, Verschieben des sichtbaren Bereichs beim Antippen eines Felds unter
  der Tastatur, `__safari.setze({ h, top })` für das Abspielen.
- **Messung abspielen (APD-31, 15.21):** neu `tests/abspielen.mjs` – `lies` (Messdatei mit Fehlern samt Zeilennummer), `ansicht`
  (Größe und Darstellung des Geräts), `spieleAb` (Tippen, Eingaben, Tastatur schließen; Safari meldet Höhe und `offsetTop` wie
  gemessen; je Schritt Kopf- und Suchzeile ± 1 px und Fokus wie gemessen). Messdateien in `tests/messungen/`, die erste:
  `2026-10-19 iPhone quer Suche Fenster Gesamtausgaben.txt`.
- **Prüfungen:** `checkFieldVisible` in `ablauf.mjs` (APD-31/F-1 bis F-4: ganz über der Tastatur, schon sichtbar rollt nichts, nach dem
  Schließen sichtbar, Seite rollt nie). Im Reiselogbuch `ablauf-feld-tastatur.mjs` (Ablauf der Messung) und `ablauf-abspielen.mjs`
  (Messung nachgespielt, APD-31/F-11; Gegenprobe M-5: um 20 px verschoben wird rot).
- **Warum die Prüfung es übersehen hat:** `checkEnterDone` tippt Gesamtausgaben an, misst aber nicht, ob das Feld über der Tastatur
  sichtbar ist; das Safari-Modell kannte das Verschieben des sichtbaren Bereichs zum angetippten Feld nicht.
- **Gegenprobe:** ohne `fieldIntoView` sind `ablauf-feld-tastatur.mjs` (4 Fehler: Feld 781–828 px bzw. bis 369 px, Tastatur ab 449
  bzw. 161 px) und `ablauf-abspielen.mjs` (15 Fehler) rot, mit der Korrektur grün (Chromium und WebKit).
- **APD-26 entfällt (Erledigt):** Datumsfelder bleiben, wie sie sind (Safari meldet nur den Wert – nicht alles wäre machbar).
- Testfall-Liste `arbeit/APD-26 APD-31 APD-34 Testfall-Liste.md` (Abschnitte 2.3, 10–13); feste Fassung `fassung/4.28.0/`.

## 4.27.1 – 19.10.2026

AppDesign 4.27.1 · Designrichtlinie allgemein 4.27.1 · Zusammenarbeit allgemein 2.12.0 · geprüft mit Reiselogbuch 3.25.1

Korrektur aus P-58/2 (APD-33, deine Entscheidung vom 19.10.2026 für Weg A): Am iPhone quer mit offener Tastatur verdeckte die Kapsel
‚Nach oben / Ans Ende‘ die Suchzeile (⌄) und ‚…‘ der Kopfzeile. Jetzt ist sie dort ausgeblendet. In der Nachbildung behoben, am Gerät
zu bestätigen (P-59).

- **R-3.2 ergänzt (allgemeine Regel):** Die Kapsel ‚Nach oben / Ans Ende‘ überdeckt nie Kopf- oder Suchzeile. Passt sie nicht ganz in
  den Inhalt (sichtbarer Teil des Rollbereichs mindestens Kapsel + 2 × 16 px), ist sie ausgeblendet (15.17, 15.22).
- **ui.js – `updateFab`:** misst den sichtbaren Teil des Rollbereichs (bis zur Tastatur) und blendet die Kapsel aus (`still`), wenn
  sie nicht hineinpasst; neu geprüft, sobald sich der sichtbare Bereich ändert (`visualViewport` resize: Tastatur auf und zu).
- **design.css – Platz unter dem Inhalt:** die 100 px (iPhone 120 bzw. 150 px) unter dem letzten Inhalt sind jetzt ein Platzhalter
  am Ende des Rollbereichs (`.rolle::after`) statt Innenabstand. Als Innenabstand konnte der Rollbereich nicht niedriger als 120 px
  werden und ragte am iPhone quer mit Tastatur (126 px sichtbar) 55 px unter sie (B1). Rollweg und Platz unten bleiben gleich.
- **Prüfungen:** `checkFab` misst bei offener Tastatur mit der gemessenen Höhe (Option `sichtbar`: iPhone hoch 409, quer 126 px)
  und mit offener Suche (Option `suche`), ob die Kapsel eine Leiste schneidet, mit 16 px Abstand in den Inhalt passt, ob jede
  Schaltfläche der Leisten frei antippbar ist, ob sie fehlt, obwohl sie passt, und ob sie nach dem Schließen der Tastatur wieder da
  ist (APD-33/H-1 bis H-5). Neue Grundregel in `hig.mjs` nach jedem Schritt: ‚Kapsel schneidet keine Leiste‘.
- **Warum die Prüfung es übersehen hat:** `checkFab` prüfte seit 4.27.0 nur, ob die Kapsel über der Tastatur endet, und das nur mit
  300 px Tastatur am iPhone hoch und am iPad, nie quer. Ob sie dabei Kopf- oder Suchzeile überdeckt, hat keine Prüfung gemessen.
- **Gegenprobe (APD-33/H-6):** die neuen Prüfungen gegen den Stand 4.27.0 – 18 Fehler in `kapsel-iphone.mjs` des Reiselogbuchs (Kapsel
  20–110 px über der Kopfzeile 0–61 bzw. Suchzeile bis 115 px, ‚Mehr‘ und ‚Nächster Treffer‘ verdeckt, Inhalt unter der Tastatur).
- Testfall-Liste `arbeit/APD-33 Testfall-Liste.md`; feste Fassung `fassung/4.27.1/`.

## 4.27.0 – 19.10.2026

AppDesign 4.27.0 · Designrichtlinie allgemein 4.27.0 · Zusammenarbeit allgemein 2.12.0 · geprüft mit Reiselogbuch 3.25.0

Umbau B (APD-28, Variante B1) und Suche nach oben (APD-29) – deine Entscheidungen vom 19.10.2026 nach der Messung P-57 und dem
Versuch APD-28/M-1. Die Seite rollt nie mehr, nur der Inhalt: Safari hat beim Tippen nichts zu verschieben. In der Nachbildung
(Safari-Modell) behoben, am Gerät zu bestätigen (P-58).

- **R-2.1 ergänzt, neu 15.22 – Rahmen und Rollbereich:** `#app` ist ein Rahmen aus festen Zeilen (Kopfzeile mit Suchzeile),
  darunter der Rollbereich `<div class="rolle" id="rolle">`. Der Rahmen ist so hoch wie der sichtbare Bereich (`--vv-h`, B1)
  und endet bei offener Tastatur über ihr; neben der festen Seitenleiste beginnt er rechts davon. Tabellenköpfe haften mit
  `top: 0`. Solange ein Fenster offen ist, steht auch der Rollbereich still. Im Druck ist nichts auf Bildschirmhöhe begrenzt.
- **ui.js – Baustein `rolle`** (`y`, `max`, `rest`, `to(y, weich)`, `by(d)`, `ende()`) und `onRoll(fn)`: Haarlinie und großer
  Titel (`updateBar`), Nach oben / Ans Ende (`updateFab`, neu `fabTop()`/`fabEnd()`), Liste steht still (R-7.3: `lockPage`,
  Festhalten), Position beim Öffnen (R-7.4: `openAt`), Drehen und Seitenleiste ein/aus (R-8.1: `rememberTop`/`restoreTop`/
  `keepPlace`) rechnen nur noch mit dem Rollbereich. Ohne Rollbereich rollt wie bisher das Fenster.
- **`setHtml`:** der Rollbereich bleibt beim Neuaufbau dasselbe Element (nie aus dem Dokument genommen) – der Rollstand bleibt.
- **Nach oben / Ans Ende:** steht bei offener Tastatur über ihr (`--vv-bottom`).
- **Messmodus:** neue Spalte `inh` (Rollstand des Inhalts); scroll-Ereignisse des Rollbereichs mit id.
- **R-2.3 ergänzt (APD-29):** Suche öffnen und ⓧ rollen den Inhalt ganz nach oben, der Fokus bleibt im Feld (in der App).
- **Prüfungen:** `pruefe.mjs` – `rolle(p, y)`, `rollstand(p)`, `ROLL` (alle Rollstellen der Prüfungen gehen darüber);
  `hig.mjs` – Grundregel ‚Seite rollt nie‘ (`scrollY` bleibt 0) nach jedem Schritt, `barStill` rollt den Inhalt und versucht,
  das Fenster zu rollen, ‚Leiste fest‘ erkennt feste Zeilen im Rahmen; `ablauf.mjs` – neu `checkSearchTop` (APD-28/F-3/F-4),
  `checkFab` (APD-28/F-12, auch mit Tastatur), `checkPrint` (F-16, PDF mit mehreren Seiten); `checkListStill` lässt Safari als
  ungünstigsten Fall auch den Rollbereich rollen; `checkMessung` prüft die Spalte `inh`. **Safari-Modell `tests/safari.mjs`**
  (zwei Bereiche, Meldung 2 Bilder später, Rollen beim neuen Fokus). Gegenprobe: ohne Druckregel, ohne Rollen nach oben und mit
  Fenster statt Rollbereich werden die neuen Prüfungen rot.
- **Designrichtlinie:** Abschnitt 13 berichtigt (zwei Bereiche; Ursache ist jedes Rollen des Fensters bei offener Tastatur,
  nicht eine kurze Seite), 15.3, 15.21, 15.22, Regelkatalog R-2.1, R-2.3, R-3.2 (`checkFab`), R-6.4 (`checkPrint`).
- **Zusammenarbeit 2.12.0:** 0 Nr. 11 – jede Bitte, etwas am Gerät zu prüfen oder auszuprobieren, enthält den vollständigen Link
  und nummerierte Schritte mit ‚Erwartet: …‘.
- Vorlage `vorlage/index.html` mit Rollbereich. Testfall-Liste und Muster: `arbeit/APD-28 Testfall-Liste.md`, `arbeit/APD-28 Muster.html`;
  feste Fassung `fassung/4.27.0/`.

## 4.26.0 – 19.10.2026

AppDesign 4.26.0 · Designrichtlinie allgemein 4.26.0 · Zusammenarbeit allgemein 2.11.0 · geprüft mit Reiselogbuch 3.24.0

Messmodus (APD-27): bevor APD-24 mit Umbau B (APD-28) gelöst wird, misst die App am Gerät, was Safari tut. Dazu Zusammenarbeit 0 Nr. 20
(zuerst messen) – beides deine Entscheidung vom 19.10.2026.

- **R-1.6 neu, ui.js – Baustein `messungMenuItems({ app, teile, rollen })`:** Eintrag im Mehr-Menü der Seitenleiste bzw. Startliste:
  ‚Messung starten‘ (`activity`, grau ‚Für Claude: Bewegungen aufzeichnen‘), während der Messung ‚Messung beenden und teilen‘
  (`circle-stop`, grau ‚läuft · m:ss · N Zeilen‘). Je Bild eine Zeile nur bei Änderung (`scrollY`, Seitenhöhe, `innerHeight`,
  `visualViewport` Höhe und `offsetTop`, `--vv-top`, Oberkante der Teile, Rollstand eigener Bereiche, Fokus, Lage), dazu jedes
  Ereignis sofort (focus/blur, Eingabe-Länge, Tippen, scroll, resize, Drehen, `visualViewport` resize/scroll, Neuaufbau über
  `setHtml`). Keine Texte (nur Längen und ids), nichts gespeichert, Ende nach 5 min bzw. 20 000 Zeilen, Datei
  `messung-JJJJ-MM-TT-hhmm.txt` über `shareFiles` (MIME `txt` neu). Aus, solange nicht gestartet.
- **Prüfung `checkMessung` (ablauf.mjs):** Testfall-Liste F1–F12 (aus, Start, Menüzeile, Ruhe ohne Zeilen, Ereignisse, Spalten,
  Werte wie auf der Seite, Drehen, Grenze, Datei mit Kopf, keine Texte, Neuladen verwirft, Leisten unverändert). Gegenprobe:
  mit Text statt Länge bzw. Zeilen in Ruhe rot.
- **Designrichtlinie:** 15.21 Messmodus, Regelkatalog R-1.6, Abschnitt 13 ‚Safari schiebt den sichtbaren Bereich bei kurzer Seite‘
  mit Quellen (Vermutung aus APD-24, wird mit der Messung geklärt).
- **Zusammenarbeit 2.11.0:** 0 Nr. 20 – bei Bewegungsfehlern am Gerät zuerst messen, ein Safari-Modell, Bericht ‚in der
  Nachbildung behoben, am Gerät zu bestätigen‘, Safari-Eigenheiten mit Quelle in Abschnitt 13.
- Backlog: V8 ‚Messung abspielen‘ (APD-31) und V9 ‚Problem melden‘ (APD-32) aufgenommen. Testfall-Liste und Muster:
  `arbeit/APD-27 Testfall-Liste.md`; feste Fassung `fassung/4.26.0/`.

## 4.25.1 – 19.10.2026 (Korrektur)

AppDesign 4.25.1 · Designrichtlinie allgemein 4.25.1 · Zusammenarbeit allgemein 2.10.1 · geprüft mit Reiselogbuch 3.23.1

Zwei Korrekturen aus deiner Rückmeldung vom 18.10.2026: Kopf- und Suchzeile zitterten am iPhone beim Tippen (APD-24), die
Markierung in den Kapseln war eiförmig (APD-25).

- **APD-24, R-2.3, ui.js – neuer Baustein `setHtml(el, html)`:** die App baut ihre Seite damit statt mit `innerHTML` auf. Liegt der
  Fokus in einem Eingabefeld (Suche beim Tippen), wird der neue Inhalt in den alten eingearbeitet: das Feld und seine Vorfahren
  bleiben dieselben Elemente, Fokus, Cursor und Tastatur bleiben; alles andere wird angeglichen, andere Eingabefelder werden
  ersetzt. Vorher ersetzte jeder Buchstabe das Suchfeld – Safari schloss am iPhone die Tastatur kurz und verschob den sichtbaren
  Bereich, die feste Leiste rückte für 2 Bilder um bis zu 120 px mit.
- **APD-25, R-3.1, design.css:** die Markierung ‚gedrückt‘ bzw. ‚blau gefüllt‘ bei Icons in Kapseln ist ein **Kreis 36 × 36** wie
  bei Wetter und Smileys (vorher 42 × 36, seit 4.0.0); Text in Kapseln bleibt eine Kapsel. Einzelne runde Schaltflächen waren
  schon kreisrund (44 × 44).
- **Prüfungen:** `checkSearch` und `checkListSearch` tippen Buchstabe für Buchstabe (auch Löschen) und melden, sobald das Suchfeld
  ersetzt wird oder den Fokus verliert; neue Grundregel R-3.1 ‚Rund ist ein Kreis‘ (runde Schaltflächen und Markierungen in
  Kapseln: Breite = Höhe). Gegenprobe: mit `innerHTML` bzw. der alten Markierung rot (‚Markierung von #searchBtn ist kein Kreis
  (42 × 36 px)‘).
- **Warum die Prüfungen es übersehen haben:** APD-24 – die Suche wurde nur mit fertigem Ergebnis geprüft, nicht Bild für Bild beim
  Tippen, und Safari war nur einzeln nachgebildet (verschoben *oder* Fokusverlust); der Fehler zeigt sich erst zusammen.
  APD-25 – geprüft wurde nur, dass die Markierung innerhalb des Randes liegt, nicht ihre Form.
- Testfall-Liste und Muster: `arbeit/APD-24 APD-25 Testfall-Liste.md`, `arbeit/APD-25 Muster.html` (entschieden: Variante A).
- Designrichtlinie 15.2, 15.5, Regelkatalog R-2.3, R-3.1; feste Fassung `fassung/4.25.1/`.

## 4.25.0 – 18.10.2026

AppDesign 4.25.0 · Designrichtlinie allgemein 4.25.0 · Zusammenarbeit allgemein 2.10.1 · geprüft mit Reiselogbuch 3.23.0

Suchen wie in Mail und Notizen (APD-21) und die Lupe am Ende der Kapsel (APD-22); beides allgemeine Regeln (Entscheidungen des
Nutzers 18.10.2026: Einheit Reiselogbuch, „…“ ja und allgemein, Lupe V1).

- **R-2.3 mehrere Wörter, ui.js:** neue Bausteine `searchWords` (Leerzeichen trennt, „…“ = genaue Wortfolge, doppelte und
  leere fallen weg, einzelne Anführungszeichen werden übergangen), `findsAll` / `findsAny` (alle bzw. eines der Wörter,
  Groß/klein egal) und `markWords` (alle Wörter gelb, längere zuerst, aneinanderstoßende Stellen als eine Markierung,
  unsichtbare Umbruchstellen R-6.3). Was ‚ein Eintrag‘ ist, legt die App fest.
- **APD-22, 15.5:** die Lupe steht in jeder Kapsel am Ende, dahinter höchstens ‚…‘ – zentrale Liste [plus | search | ellipsis]
  (vorher [search | plus | ellipsis]); im Eintrag war sie schon so.
- **Prüfungen:** `checkSearchWords` (Bausteine in der Seite der App: S2–S17 der Testfall-Liste), `checkSearchPlace` (Lupe am Ende
  jeder sichtbaren Kapsel). Gegenprobe mit Reiselogbuch 3.22.0: rot.
- Testfall-Liste und Muster: `arbeit/APD-21 APD-22 Testfall-Liste.md`, `arbeit/APD-21 APD-22 Muster.html`.
- Designrichtlinie 15.2, 15.4, 15.5, Regelkatalog R-2.3; feste Fassung `fassung/4.25.0/`.

## 4.24.0 – 18.10.2026

AppDesign 4.24.0 · Designrichtlinie allgemein 4.24.0 · Zusammenarbeit allgemein 2.9.0 · geprüft mit Reiselogbuch 3.22.0

Die Zeile aus einem Fenster fällt nach dem Schließen deutlicher auf (APD-23, Wunsch des Nutzers: ‚mindestens doppelt so lange‘).

- **R-7.3, ui.js (`revealRow`):** die Zeile bzw. der Kasten bleibt **2 s voll blau** (`--sel-bg`) und blendet dann in **1 s** aus
  (vorher: sofort 1 s ausblenden). ‚Bewegung reduzieren‘: 2 s voll blau, dann ohne Ausblenden weg. Geht während der
  Hervorhebung das nächste Fenster auf, endet sie sofort. Dauer an einer Stelle (`REVEAL_HOLD`, `REVEAL_FADE`).
- **Prüfung `checkListStill` erweitert:** in jedem Fall Farbe kurz vor Ende des Haltens (1,95 s: voll `--sel-bg`) und
  Gesamtdauer (3 s); ein Fall mit ‚Bewegung reduzieren‘ (2 s); neuer Fall ‚nächstes Fenster während der Hervorhebung‘.
  Gegenprobe mit der alten Dauer: rot (‚dauert 1000 ms statt 3000 ms‘, ‚läuft weiter, obwohl das nächste Fenster offen ist‘).
- Testfall-Liste und Muster: `arbeit/APD-23 RLB-94 Testfall-Liste.md`, `arbeit/APD-23 RLB-94 Muster.html` (entschieden: Variante A).
- Regelkatalog R-7.3, Abschnitt 7; feste Fassung `fassung/4.24.0/`.

## 4.23.2 – 18.10.2026 (Korrektur)

AppDesign 4.23.2 · Designrichtlinie allgemein 4.23.2 · Zusammenarbeit allgemein 2.8.0 · geprüft mit Reiselogbuch 3.21.2

Korrektur aus P-52/2–4 (Reiselogbuch 3.21.1): nach dem Fenster ‚Tag‘ stand die Liste weiter nicht still – nach dem Öffnen
eines Reiselogbuchs (erster fehlender Tag oben) rückte sie nach dem Erfassen eines Tages 2–3 Zeilen tiefer nach oben, mal ganz
an den Anfang, mal irgendwohin; nach 5× ‹ › sprang sie an den Anfang (iPad) bzw. zum geänderten Tag (iPhone).

- **Ursachen (nachgestellt, alle drei):** (1) Safari rollt die Seite beim Zugehen der Tastatur **nach** dem Schließen noch einmal –
  die Wiederherstellung lief nur einmal davor. (2) Ändert die Tastatur die Fensterhöhe um mehr als 150 px, hielt ui.js das für
  **Drehen** (R-8.1) und stellte einen alten Stand her. (3) Nach ‹ › rollte `revealRow` gewollt zum zuletzt gezeigten Tag.
- **R-7.3, ui.js:** nach dem Schließen wird die oberste Zeile **1,5 s festgehalten** – jede Bewegung durch Neuaufbau, Safari oder
  Tastatur wird sofort zurückgenommen; ein Tippen oder Wischen des Nutzers beendet das Festhalten. Bei offenem bzw. gerade
  geschlossenem Fenster zählt nur eine neue **Breite** als Drehen. **Auch nach ‹ › steht die Liste wie beim Öffnen** (Wunsch des
  Nutzers); die Zeile aus dem Fenster wird nur noch hervorgehoben, wenn sie sichtbar ist – gerollt wird nie.
- **Warum die Prüfung es nicht sah:** sie begann bei Scrollstand 1200 mit lauter erfassten Tagen (nicht mit dem ersten fehlenden
  Tag oben), tippte nur die oberste Zeile an und bildete von der Tastatur nur einen Teil nach; das Nachrollen beim Zugehen und
  die kleinere Fensterhöhe fehlten. **`checkListStill` neu gefasst:** Ausgangszustand von der App (`start`, im Reiselogbuch:
  Reiselogbuch mit Lücke öffnen), 11 Fälle – oberste Zeile, 3 Zeilen tiefer, untere Hälfte, 2 px unter dem Kopf, nach 5× ‹ ›;
  Häkchen und x – mit der Safari-Tastatur **einzeln und zusammen** (zusammen hoben sich Fehler teils auf). Gegenprobe mit 4.23.1:
  22 Fälle rot, darunter genau P-52/2, /3 und /4.
- Regelkatalog R-7.3, Abschnitt 7; feste Fassung `fassung/4.23.2/`.

## 4.23.1 – 18.10.2026 (Korrektur)

AppDesign 4.23.1 · Designrichtlinie allgemein 4.23.1 · Zusammenarbeit allgemein 2.8.0 · geprüft mit Reiselogbuch 3.21.1

Korrektur aus P-51/5 (Reiselogbuch 3.21.0): nach dem Fenster ‚Tag‘ rückte die Liste 1–3 Zeilen nach oben – bei Häkchen und
bei x, sobald die Tastatur offen war.

- **Ursache:** `revealRow` maß gleich nach dem Schließen gegen den sichtbaren Bereich über der **noch offenen Tastatur**
  (`visualViewport`, etwa halbe Höhe). Eine Zeile aus der unteren Hälfte galt als verdeckt und wurde unter den Kopf gerollt.
- **R-7.3, ui.js (Wunsch des Nutzers):** Beim Öffnen merkt sich die App die **oberste Zeile unter der Leiste samt Abstand in
  px** (`lockAnchor`); nach dem Schließen und nach dem Neuaufbau durch die App steht genau sie wieder dort (`alignTop`). Gerollt
  wird nur noch, wenn im Fenster mit ‹ › auf eine andere Zeile geblättert wurde und sie verdeckt ist – gemessen gegen die
  ganze Fensterhöhe (die Tastatur geht mit dem Fenster zu). Ohne Blättern wird die Zeile nur kurz hervorgehoben.
- **Warum die Prüfung es nicht sah:** `checkListStill` bildete die Tastatur nur als Rollen der Seite nach (`scrollBy`), nicht
  den kleineren sichtbaren Bereich; geprüft wurden nur Zeilen oben. Jetzt: Tastatur nachgebildet (`visualViewport` halb so
  hoch, geht 400 ms nach dem Schließen zu) und zusätzlich Zeilen aus der unteren Hälfte (Häkchen und x). Gegenprobe mit
  4.23.0 rot (iPad quer 573 → 284 px, iPhone hoch 315 → 111 px).
- Regelkatalog R-7.3 (Text); feste Fassung `fassung/4.23.1/`.

## 4.23.0 – 17.10.2026 (Neben)

AppDesign 4.23.0 · Designrichtlinie allgemein 4.23.0 · Zusammenarbeit allgemein 2.8.0 · geprüft mit Reiselogbuch 3.21.0

APD-19 (aus Reiselogbuch RLB-92, Variante C; Vorschläge `arbeit/RLB-92 Vorschläge.md`, Testfall-Liste `arbeit/RLB-92 Testfall-Liste.md`).

- **R-2.3 erweitert – Suche in der zentralen Liste:** Lupe im Kopf der Seitenleiste bzw. Startliste öffnet eine Suchzeile
  (wie 15.2, ohne Pfeile); nur Einträge mit Treffer, je Kachel ‚N Treffer‘ (je Fundstelle, gleich wie ‚1 von N‘ im
  Eintrag), ‚2 von 5 …‘ unter der Überschrift, ‚Keine Treffer‘; Antippen öffnet mit gefüllter Suche; die Liste bleibt
  gefiltert bis x bzw. Lupe; ein offener Eintrag bleibt unberührt, außer seine Suche ist offen – dann laufen beide Felder
  1:1 mit (Zusatz des Nutzers); Backup-Kachel bleibt.
- **design.css:** `#side .side-search` (Suchzeile unter dem Kopf, bleibt stehen).
- **Prüfung `checkListSearch` (tests/ablauf.mjs):** Lupe und Fokus, Filter, ‚N Treffer‘ = ‚1 von N‘, Öffnen mit Begriff,
  1:1 in beide Richtungen (iPad) bzw. zurück gefiltert (iPhone, iPad hoch), x, ‚Keine Treffer‘, Lupe schließt; Gegenprobe
  (Zählung +1, ohne 1:1) rot.
- **Korrektur R-7.3 (Liste steht still, ui.js `revealRow`):** Nach dem Schließen eines Fensters rollte eine ganz sichtbare
  Zeile, die 0–6 px unter Leiste bzw. Tabellenkopf stand, um bis zu 6 px nach – der Abstand, den die App beim Rollen
  lässt, galt auch für die Frage ‚ganz sichtbar?‘. Jetzt: ganz sichtbar ohne Abstand (1 px Spielraum), die 6 px nur als
  Ziel, wenn wirklich gerollt werden muss (oben wie unten). Gefunden in WebKit, iPad quer (Scrollstand 1200 → 1195).
- **Warum die Prüfung es bisher nicht sah:** `checkListStill` nahm die erste Zeile unter dem Kopf, wo sie gerade lag. Bei
  340 px Seitenleiste lag dort zufällig keine Zeile 0–6 px unter dem Kopf; erst die Lupe (Seitenleiste 401 px) verschob die
  Zeilen. Die Prüfung rollt jetzt zusätzlich eine Zeile gezielt **2 px unter den Kopf** (Häkchen) – unabhängig von der
  Breite der Seitenleiste; Gegenprobe mit dem alten `revealRow` rot (Chromium und WebKit, iPad und iPhone).
- Abschnitt 15.2, 15.4, Regelkatalog Thema 2; feste Fassung `fassung/4.23.0/`.

## 4.22.0 – 17.10.2026 (Neben)

AppDesign 4.22.0 · Designrichtlinie allgemein 4.22.0 · Zusammenarbeit allgemein 2.8.0 · nur Werkzeug, Reiselogbuch bleibt auf Fassung 4.21.1

APD-20: Kontext in der Zeile Zeit und Token (Testfall-Liste `arbeit/APD-20 Testfall-Liste.md`, APD-20/H-1 bis H-12).

- **`werkzeug/messung.mjs`:** die Zeile endet mit ‚Kontext N‘ – Eingabe + aus Zwischenspeicher + geschrieben des **letzten**
  eigenen Modell-Aufrufs, also die Größe der Sitzung. Ab 300.000 (`GRENZE`) oder nach einer automatischen Zusammenfassung
  steht dahinter **‚⚠ Übergabe fällig‘** (Zusammenarbeit 0 Nr. 13). Noch kein Aufruf: ‚Kontext –‘.
- Hilfsagenten zählen nicht zum Kontext (eigener Kontext), weiter aber zu ‚Token vorige Antwort‘.
- **Warum es nötig war:** ‚Token vorige Antwort‘ summiert alle Aufrufe einer Antwort und taugt nicht für die Grenze – Sitzung
  0009 lag unbemerkt bei ~451.600.
- **Prüfung** `tests/messung.mjs` um APD-20/H-1 bis H-11 erweitert (Grenze 299.999/300.000, letzter Aufruf statt Summe, Aufruf auf
  mehreren Zeilen, Hilfsagent, Zusammenfassung, kein Aufruf, Darstellung); Gegenprobe weiter rot.
- Zusammenarbeit allgemein 2.8.0 (§2: Zeile mit Kontext); feste Fassung `fassung/4.22.0/`.

## 4.21.1 – 17.10.2026 (Korrektur)

AppDesign 4.21.1 · Designrichtlinie allgemein 4.21.1 · Zusammenarbeit allgemein 2.7.0 · geprüft mit Reiselogbuch 3.20.1

Korrektur aus P-48/3 (Testfall-Liste `arbeit/APD-17 Korrektur Testfall-Liste.md`).

- **Fehler:** Drehen am Ende der Seite – die Seite stand danach nicht mehr am Ende. `rememberTop` fand oben keinen Eintrag
  (`data-day`/`data-keep`) und merkte nichts; `restoreTop` tat nichts, Safari ließ die Seite irgendwo stehen.
- **`topAnchor` (eine Stelle für Drehen und `keepPlace`):** steht oben kein Eintrag, wird der Abstand zum Ende gemerkt
  (`{ rest }`) und nach dem Drehen bzw. Umschalten wiederhergestellt – ganz unten bleibt ganz unten.
- **Warum die Prüfung es übersehen hat:** die Drehprüfung (hig.mjs) dreht in der Mitte; neu `checkTurnEnd` (tests/ablauf.mjs).
  Gegenprobe ohne Korrektur rot (u. a. ‚zurückgedreht: 360 px vor dem Ende statt 0 px‘ – genau die Rückmeldung).
- R-8.1 (Abschnitt 13) ergänzt; feste Fassung `fassung/4.21.1/`.

## 4.21.0 – 17.10.2026 (Neben)

AppDesign 4.21.0 · Designrichtlinie allgemein 4.21.0 · Zusammenarbeit allgemein 2.7.0 · geprüft mit Reiselogbuch 3.20.0

APD-16 und APD-17 (aus Reiselogbuch RLB-89 und RLB-90; Testfall-Liste `arbeit/APD-16 APD-17 Testfall-Liste.md`).

- **`openAt(element | null)` (R-7.4 neu):** Position beim Öffnen – ohne Element ganz oben, sonst steht das Element direkt
  unter der Leiste und einem haftenden Tabellenkopf (bisher rief die App `scrollIntoView({ block: 'center' })` – Mitte –
  und rollte ohne offenen Tag gar nicht, die Seite blieb beim vorigen Eintrag stehen).
- **`keepPlace(change)` (R-8.1 erweitert):** die App ändert die Anordnung (Seitenleiste ein/aus), oben bleibt derselbe
  Eintrag. Ursache des Fehlers: R-8.1 griff nur bei einer Größenänderung des Fensters; beim Umschalten der Seitenleiste
  ändert sich nur die Breite des Inhalts – die Zeilen werden höher bzw. niedriger und die Seite rutschte, nahe dem Ende
  sprang Safari ans Ende. Ohne Eintrag oben (Ende der Seite) bleibt der Abstand zum Ende gleich.
- `topAnchor()` aus `rememberTop()` herausgelöst (eine Stelle für ‚oberster sichtbarer Eintrag‘).
- **Prüfungen `checkOpenAt` und `checkSideToggle` (tests/ablauf.mjs);** Gegenprobe mit dem alten Verhalten rot (40 Fehler).
- Neue Regel **R-7.4**, R-8.1 erweitert (Abschnitt 13, Regelkatalog 7 und 8); feste Fassung `fassung/4.21.0/`.

## 4.20.0 – 17.10.2026 (Neben)

AppDesign 4.20.0 · Designrichtlinie allgemein 4.20.0 · Zusammenarbeit allgemein 2.7.0 · geprüft mit Reiselogbuch 3.19.0

APD-15: Kapsel ‚Nach oben / Ans Ende‘ auch im iPhone-Aufbau (R-3.2 erweitert; Testfall-Liste `arbeit/APD-15 Testfall-Liste.md`).
Widerruft  (Apple-Weg Statusleiste/Scroll-Leiste war dem Nutzer zu schwerfällig).

- **design.css:** `html.phone .fab` wird nicht mehr ausgeblendet; im iPhone-Aufbau unten 120 px Platz (statt 96 px), damit
  der letzte Inhalt nicht unter der Kapsel liegt. Ob die Kapsel in der Startliste erscheint, steuert die App (`hidden`).
- **ui.js `updateFab`:** Kapsel mit der Klasse `still` ausgeblendet, wenn es nichts zu scrollen gibt (R-3.2, iPad und iPhone);
  der Offline-Hinweis lässt bei sichtbarer Kapsel seitlich 72 px frei, auch auf dem iPhone.
- Regel **R-3.2** erweitert, Abschnitt 4 und 15.17; feste Fassung `fassung/4.20.0/`.

## 4.19.0 – 17.10.2026 (Neben)

AppDesign 4.19.0 · Designrichtlinie allgemein 4.19.0 · Zusammenarbeit allgemein 2.7.0 · geprüft mit Reiselogbuch 3.17.0

APD-14 (aus Reiselogbuch RLB-87): Eingabetaste in Eingabefeldern (neue Regel R-5.5, gilt für alle Apps; Testfall-Liste
`arbeit/APD-14 RLB-88 Testfall-Liste.md`).

- **Einzeilige Felder (ui.js):** bekommen von selbst `enterkeyhint="done"` (Taste ‚Fertig‘, auch für später eingefügte
  Felder über einen MutationObserver); die Eingabetaste bestätigt und schließt die Tastatur (`blur`). Ein Feld mit eigenem
  `enterkeyhint` behält es; das Suchfeld (`type=search`) behält ‚Suchen‘ und seine eigene Eingabetaste.
- **Fehler behoben:** In Fenstern, die ein Formular sind (`<form method="dialog">`), schickte die Eingabetaste das
  Formular ab und schloss das Fenster. Jetzt bleibt es offen; gespeichert wird erst mit dem Häkchen.
- **Mehrzeilige Felder:** Eingabetaste macht wie bisher einen Zeilenumbruch (HIG).
- **Prüfung `checkEnterDone` (tests/ablauf.mjs):** alle sichtbaren einzeiligen Felder zeigen ‚Fertig‘, Eingabetaste nimmt
  den Fokus, das Fenster bleibt offen, mehrzeilige Felder behalten Zeilenumbruch und Fokus – iPad quer und iPhone hoch,
  Chromium und WebKit; Gegenprobe ohne die Änderung rot (8 Fehler).
- Neue Regel **R-5.5**, Abschnitt 8; feste Fassung `fassung/4.19.0/`.

## 4.18.0 – 16.10.2026 (Neben)

AppDesign 4.18.0 · Designrichtlinie allgemein 4.18.0 · Zusammenarbeit allgemein 2.7.0 · geprüft mit Reiselogbuch 3.16.0

APD-13: Liste steht still, solange ein Fenster offen ist (neue Regel R-7.3, gilt für alle Apps, iPad und iPhone gleich).

- **Ursache des Fehlers (Reiselogbuch, iPad quer):** Nach dem Erfassen eines Tages stand die Tabelle weiter unten, der
  erfasste Tag war nach oben verschwunden. Beim Schreiben im Fenster schiebt Safari für die Tastatur die **ganze Seite**;
  die Sperre `overflow: hidden` hält das nicht auf, und Safari schiebt nicht zurück. Nachgebildet: Scrollstand 1200 → 1500.
- **`lockPage`/`unlockPage` (ui.js):** merken den Scrollstand beim Öffnen eines Fensters und stellen ihn beim Schließen
  genau wieder her (auch bei Meldungen über dem Fenster erst, wenn beide zu sind; gedreht → wie beim Drehen, R-8.1).
  `position: fixed` wurde verworfen, weil der Tabellenkopf haftet (sticky) und dabei verschwände.
- **`revealRow` (ui.js):** nach dem Schließen wird die Zeile bzw. der Kasten, aus dem das Fenster kam, kurz blau hinterlegt
  und blendet aus (~1 s, bei ‚Bewegung reduzieren‘ ohne Ausblenden); nach ‹ › im Fenster rollt die Liste nur so weit, bis
  die zuletzt gezeigte Zeile ganz sichtbar ist. Fenster aus Schaltflächen bleiben ohne Hervorhebung.
- **Prüfung `checkListStill` (tests/ablauf.mjs)** mit nachgebildeter Tastatur: Häkchen, x, ‹ › auf eine verdeckte und auf
  eine sichtbare Zeile – iPad quer und iPhone hoch, Chromium und WebKit; Gegenprobe ohne die Änderung rot (10 Fehler).
- Neue Regel **R-7.3**, Abschnitt 7; feste Fassung `fassung/4.18.0/`.

## 4.17.0 – 16.10.2026 (Neben)

AppDesign 4.17.0 · Designrichtlinie allgemein 4.17.0 · Zusammenarbeit allgemein 2.7.0 · keine App gehoben (Reiselogbuch bleibt auf 4.16.1)

APD-12: Zeile Zeit und Token aus einem Werkzeug statt von Hand (Testfall-Liste `arbeit/APD-12 Testfall-Liste.md`, APD-12/M-1 bis M-14).

- **Werkzeug `werkzeug/messung.mjs`:** gibt `<sub>⏱ mm:ss · Token vorige Antwort: N neu · N aus Zwischenspeicher · N geschrieben</sub>`
  aus den Sitzungsdaten aus. Zeit ab der letzten Nachricht des Nutzers ohne Wartezeit in Auswahlfenstern; Systemmeldungen
  (Neustart, Hintergrund, Start durch eine andere Sitzung) und Werkzeug-Ergebnisse zählen nicht als Nachricht; Token der
  vorigen Antwort je Modell-Aufruf einmal, Hilfsagenten mitgezählt; ‚neu‘ = Eingabe + Ausgabe (Entscheidung des Nutzers);
  nach einem Neustart die zuletzt geänderte Sitzungsdatei; ohne Daten Fehler statt Zeile.
- **Funde beim Bau:** eine Modell-Antwort steht auf mehreren Zeilen der Sitzungsdaten – die Handmessung hatte deshalb
  mehrfach gezählt; nach einem Neustart liegt die Sitzung in einem zweiten Ordner.
- **Prüfung `tests/messung.mjs`** mit künstlichen Sitzungsdaten (alle 14 Fälle), Gegenprobe (mehrfach zählen) rot.
- **Zusammenarbeit 2.7.0** (§2 Werkzeug), **CLAUDE.md 2.4.0**; feste Fassung `fassung/4.17.0/`.

### Testfälle (P-43)

1. In der nächsten Antwort steht am Ende die Zeile aus `messung.mjs`; die Zeit passt ungefähr zur Arbeitszeit ohne die Zeit,
   in der ein Auswahlfenster offen war.
2. Die Token gelten der **vorigen** Antwort (bei der ersten Antwort einer Sitzung ‚–‘).

## 4.16.1 – 15.10.2026 (Korrektur)

AppDesign 4.16.1 · Designrichtlinie allgemein 4.16.1 · Zusammenarbeit allgemein 2.5.0 · geprüft mit Reiselogbuch 3.15.1

APD-10 und APD-11 (Funde beim Veröffentlichen von 4.16.0 und 4.16.1).

- **Lauf-Werkzeug `tests/lauf.mjs`:** gleichzeitig laufen standardmäßig nur noch so viele Browser, wie der Rechner Kerne hat
  (Container: 4 statt 8); `--jobs N` überschreibt das weiter. **Anlass:** der volle Lauf für 4.16.0 war zweimal rot durch
  WebKit unter Volllast (`offline-regeln`, `hig` – Drehen am iPad), einzeln jeweils grün.
- **Browser nacheinander (APD-11):** `lauf.mjs` startet erst alle Prüfungen in Chromium, dann alle in WebKit – nie beide
  gleichzeitig. **Befund:** im gemeinsamen Lauf wurden vier von fünf Läufen rot, jedes Mal eine andere WebKit-Prüfung mit
  fester Zeitgrenze (Drehen, Tastatur, Netz-Wechsel); einzeln und im reinen WebKit-Lauf grün – auch beim Stand 3.14.1, die
  Schwankung bestand also schon vorher. Selbsttest um den Fall ‚Browser nacheinander‘ ergänzt (Gegenprobe rot).
- **Ursache der ‚weißen Seite‘ in `offline.mjs` (APD-11):** gemessen – nach der Installation 7 Dateien im Speicher des Service
  Workers, nach dem Fund keine, ohne dass jemand löscht, und die nächste Seite wird gar nicht angefragt: der Netzprozess von
  WebKit stürzt in der Prüfumgebung unter Last ab (Playwright hält den Speicher nur im Arbeitsspeicher). Die Prüfung erkennt
  das (App erscheint nicht **und** Speicher leer) und prüft die Ansicht einmal in einem frischen Kontext neu; zweimal → rot.
  Leerer Speicher direkt nach der Installation und weiße Seite bei gefülltem Speicher bleiben sofort rot. Gegenproben:
  Speicher einmal gelöscht → Hinweis, grün; immer gelöscht → rot. Nachweis: drei volle Läufe hintereinander grün.
- **Zusammenarbeit 2.5.0:** per du (§1); 0 Nr. 18 – bei offensichtlichem Regelbruch massiv widersprechen, umsetzen erst nach
  ausdrücklicher Umsetzungspflicht.
- **Feste Fassung `fassung/4.16.1/`**; Designrichtlinie allgemein 4.16.1 (nur Version).

## 4.16.0 – 15.10.2026 (Neben)

AppDesign 4.16.0 · Designrichtlinie allgemein 4.16.0 · Zusammenarbeit allgemein 2.4.0 · geprüft mit Reiselogbuch 3.15.0

APD-7 und APD-9 (entschieden 15.10.2026).

- **Neue Regel R-7.2 (APD-9, aus Reiselogbuch RLB-84):** Jedes Neuladen beginnt im iPhone-Aufbau (auch iPad im schmalen
  Fenster) in der Startliste, ganz oben, ohne blauen Eintrag; der iPad-Aufbau öffnet wie bisher den aktuellen Eintrag;
  Rückkehr aus dem Hintergrund ändert nichts. Designrichtlinie 15.4, 15.17, Regelkatalog Thema 7.
- **Neue Prüfung `tests/start.mjs`** (`checkStart`, `checkRueckkehr`) für jede App.
- **Designrichtlinie 13:** Neustart ist in einer Web-App nicht erkennbar (iOS beendet Apps im Hintergrund).
- **Zusammenarbeit 2.4.0 (APD-7):** zu Beginn gezielt lesen (Abschnitt 0, Überschriften), nur ein voller Prüflauf je
  Version im Veröffentlichungs-Skript; `CLAUDE.md` 2.2.0. Nicht übernommen: Versionsgeschichten auslagern, weniger
  Pflichtschritte bei kleinen Korrekturen; der Dunkelmodus bleibt in jedem Prüflauf.
- **Feste Fassung `fassung/4.16.0/`.**

## 4.15.1 – 15.10.2026 (Korrektur)

AppDesign 4.15.1 · Designrichtlinie allgemein 4.15.1 · Zusammenarbeit allgemein 2.3.2 · geprüft mit Reiselogbuch 3.14.1

Korrektur zu P-39 (ok bis auf /1 und /2; Auswertung `arbeit/P-39 Rückmeldung.md`).

- **Fund P-39/1 und /2:** Das iPad zeigte keine Meldung, wenn das Netz bei offener App wegfiel oder zurückkam (beim Start
  ohne Netz schon). Ursache: Der Wechsel hing nur an den Safari-Ereignissen `offline`/`online` und an der Rückkehr in die
  App; das iPad als Home-Bildschirm-App meldet ihn nicht zuverlässig, und eine Antwort ‚an‘ wurde verworfen, solange
  `navigator.onLine` noch `false` sagte.
- **Behoben (`ui.js`):** solange die App sichtbar ist, fragt sie alle 10 s den Service Worker (`pruefe`); Schutz gegen das
  schnelle Hin und Her über eine laufende Nummer der Frage statt über `navigator.onLine`.
- **Prüfung geschärft (`offline.mjs`, APD-6/F-17):** Gerät ohne Safari-Meldung – erst rot (10 Fehler in jedem Browser), dann grün;
  Gegenprobe ohne die Nachfrage alle 10 s: 10 Fehler. **Warum übersehen:** die Prüfung schaltete mit `setOffline()`, das in
  Chromium und WebKit immer `offline`/`online` sendet und `navigator.onLine` sofort setzt – ein Gerät ohne diese Meldung war
  nicht nachgebildet. Dabei gefunden: `setOffline()` erreicht in Chromium den Service Worker nicht – APD-6/F-17 nimmt deshalb das
  Netz am Prüf-Webserver weg.
- Designrichtlinie allgemein 4.15.1 (15.20); `tests/README.md`.

## 4.15.0 – 15.10.2026 (Neben)

AppDesign 4.15.0 · Designrichtlinie allgemein 4.15.0 · Zusammenarbeit allgemein 2.3.2 · geprüft mit Reiselogbuch 3.14.0

APD-6 Offline-Hinweis, Variante c als allgemeine Regel (Muster und Testfall-Liste `arbeit/APD-6 Muster und Testfall-Liste.md`).

- **R-1.5 ergänzt (keine neue Regel):** arbeitet die App offline, sieht man es.
- **`ui.js`:** graue Zeile `.offl` (Icon `wifi-off`, ‚Offline – alles bleibt auf diesem Gerät‘) in `backupTileHtml()` – jede
  App mit Backup-Kachel hat sie ohne eigene Änderung; kurze Meldung `.nettoast` (‚Du bist offline‘ mit grauer Zeile darunter
  bzw. ‚Wieder online‘, Icon `wifi`) beim Wechsel und beim Start ohne Netz: mittig im freien Bereich neben einer sichtbaren
  Seitenleiste, Abstand zu ‚Nach oben / Ans Ende‘, auf dem iPhone über der Backup-Kachel, über der Tastatur, 4 s, Antippen
  schließt, höchstens eine, oberste Ebene (Popover) auch über einem offenen Fenster; richtet sich bei einem Seitenwechsel
  neu aus. Erkennen: Safari `offline`/`online` und Nachrichten des Service Workers (`{ netz: '?' | 'pruefe' }` →
  `{ netz: 'aus' | 'an' }`); neue Icons `wifi-off`, `wifi`; `setNet()`, `isOffline()`, `netLineHtml()`.
- **`design.css`:** Zeile, Meldung, Liste läuft auch hinter der Zeile durch (`padding-bottom` 176 px, solange offline), Druck ohne beides.
- **`tests/offline.mjs`:** Fälle APD-6/F-1 bis F-16 – Meldung und Zeile beim Start ohne Netz und bei hängendem Netz, Wechsel,
  Lage (im Bild, nicht über Seitenleiste, ‚Nach oben / Ans Ende‘, Zeile und Backup-Kachel), Kontrast 4,5 : 1, 4 s,
  ‚Wieder online‘, schnelles Hin und Her, Drehen, offenes Fenster, Tastatur, lange Liste, Backup-Kachel gelb und weiß,
  iPhone-Startliste; neue Option `vorbereiten(page)`. Gegenprobe: ohne Meldung 32 Fehler. Beim Bauen gefunden (alle behoben):
  ‚Wieder online‘ fehlte, verspätete Antwort ‚an‘ beim schnellen Hin und Her, Meldung bei hängendem Netz in WebKit zu spät
  (wartete auf `load`), Meldung verdeckte am iPhone die Backup-Kachel und folgte dem Seitenwechsel nicht.
- Designrichtlinie allgemein 4.15.0 (R-1.5, Abschnitt 11, neue Komponente 15.20 Offline, 15.4); `tests/README.md`.

## 4.14.2 – 14.10.2026 (Korrektur)

AppDesign 4.14.2 · Designrichtlinie allgemein 4.14.2 · Zusammenarbeit allgemein 2.3.2 · geprüft mit Reiselogbuch 3.13.2

Korrektur zu P-37 (Auswertung und Testfall-Liste `arbeit/P-37 Rückmeldung.md`).

- **Schrittkopf (R-5.1 ergänzt, allgemeine Regel):** Options-Kapseln im Kopf eines Kastens stehen als Gruppe
  `.head-checks`; passt alles in eine Zeile, neben dem Titel (auch iPhone quer), sonst die ganze Gruppe darunter
  (`design.css`, Designrichtlinie 15.10). Vorher brach im iPhone-Querformat eine Kapsel allein um, weil der Titel mindestens
  60 % breit war. Prüfung in `hig.mjs` (misst jeden angezeigten Schrittkopf, auch außerhalb des Ausschnitts).
- **Offline-Start (neue Regel R-1.5):** Service Worker mit Frist 3 s, Fassung zuerst aus dem Speicher, gespeicherte App bei
  anderer Adresse (Designrichtlinie 15.20). Neue Prüfung `tests/offline.mjs`: eigener Webserver mit echtem Service Worker,
  Netz ‚aus‘ und ‚hängt‘ nachgebildet, iPad und iPhone, Chromium und WebKit. Fand den Fehler (weiße Seite bei hängendem Netz)
  in beiden Browsern.
- **Neu im Backlog:** APD-6 Offline-Hinweis (Prio 1, allgemeine Regel, zuerst Muster).
- Designrichtlinie allgemein 4.14.2 (15.10, 15.20, Regelkatalog: 35 Regeln).

## 4.14.1 – 14.10.2026 (Korrektur)

AppDesign 4.14.1 · Designrichtlinie allgemein 4.14.1 · Zusammenarbeit allgemein 2.3.2 · geprüft mit Reiselogbuch 3.13.1

Korrektur zu 4.14.0 (Fund `arbeit/APD-5 Fund Markierung.md`, Entscheidung a). `v4/` nur Versionsnummer.

- **Fund:** Die Git-Markierung `v4.14.0` ließ sich nicht hochladen – der Git-Zugang der Cloud lehnt Markierungen ab (HTTP 403),
  die GitHub-Schnittstelle ebenso. `main` war schon oben, das Skript brach beim Push ab; die Links der App-README auf
  `blob/v4.14.0/…` führten zur Fehlerseite. Warum übersehen: der Selbsttest lud in ein lokales Schein-Repo, das Markierungen
  annimmt.
- **Fassung mit Richtlinien-Text (APD-5/D-6 neu):** `fassung/X.Y.Z/` enthält zusätzlich `README - Designrichtlinie allgemein.md` und
  `README - Zusammenarbeit allgemein.md` (Prüfsummen); die App-README verlinkt `main/fassung/X.Y.Z/…`. `doku.mjs` liest die
  Richtlinien-Versionen aus der Fassung (geht auch in einer flachen Kopie) und prüft die Links; `version.mjs` vergleicht die
  Texte nicht mit dem Arbeitsstand (sie ändern sich auch zwischen Versionen).
- **Veröffentlichungs-Skript:** keine Markierung mehr; ‚veröffentlicht‘ heißt: `fassung/X.Y.Z/` liegt auf `origin/main`.
  Selbsttest prüft zusätzlich, dass keine Markierung gebraucht wird (20 Fälle grün).
- **`pruefe.mjs` – `ruhe()` (gefunden beim Veröffentlichen):** `tastatur · webkit` wurde im vollen Lauf (8 Browser parallel)
  rot – R-2.2 ‚Titel nicht in der Leiste‘ und R-5.4 ‚Kapsel ohne Verlauf‘ in den Einstellungen am iPhone; allein (3×) und
  unter reiner Rechenlast grün. Ursache wahrscheinlich: unter Volllast kamen Bildwechsel so spät, dass die Ruhe-Prüfung
  (dreimal gleich nach je 100 ms) erfüllt war, bevor die App diese beiden Werte im nächsten Bild setzte. Jetzt wartet jede
  Ruhe-Messung auf einen echten Bildwechsel; ohne Bild innerhalb 2 s gilt die Seite nicht als ruhig. Die App war nicht falsch.
- `fassung/4.14.0/` bleibt unverändert (ohne Texte); die lokale Markierung `v4.14.0` ist gelöscht.
- Designrichtlinie allgemein 4.14.1 (Abschnitt 14), README, CLAUDE.md 2.1.1, `tests/README.md`, Testfall-Liste APD-5/D-6.

## 4.14.0 – 14.10.2026 (Neben)

AppDesign 4.14.0 · Designrichtlinie allgemein 4.14.0 · Zusammenarbeit allgemein 2.3.2 · geprüft mit Reiselogbuch 3.13.0

APD-5 Version B – feste Fassung und Veröffentlichungs-Skript (Testfall-Liste `arbeit/APD-5 Testfall-Liste.md`, Teile D und E).
`v4/` nur Versionsnummer und Kommentar zur Einbindung.

- **Feste Fassung `fassung/4.14.0/` (APD-5/D-1):** `design.css`, `ui.js` und `tests/` je Version unveränderlich, Prüfsummen in
  `fassung/PRUEFSUMMEN`, Git-Markierung `v4.14.0`. Apps laden genau ihre Fassung (`../AppDesign/fassung/X.Y.Z/…`, ohne
  `?v=`) und prüfen mit den Prüfungen dieser Fassung; gehoben wird nur nach Rückfrage. `v4/` bleibt Arbeitsstand und zeigt die
  neueste Fassung (APD-5/D-5). Ältere Versionen (bis 4.13.0) haben keine Fassung – die Apps waren bisher auf `v4/`.
- **`tests/version.mjs` (R-10.3):** Fassungs-Pfad in `index.html` und `sw.js` = `AD_NEEDED`, nichts aus `v4/`; Versionen in
  der Fassung; `checkFassungen`: keine Datei geändert, fehlt oder dazu, `v4/` und `tests/` = neueste Fassung; ein geänderter
  Arbeitsstand `v4/` (roter Knopf, Skriptfehler) erreicht die App nicht (APD-5/D-3).
- **`tests/doku.mjs`:** README der App verlinkt AppDesign über die Markierung der Fassung (APD-5/D-6), Richtlinien-Versionen aus der
  Markierung (`adText`); `checkCollab` meldet ‚gilt sofort für alle Apps‘ und `?v=` (APD-5/D-7, W-4).
- **`werkzeug/veroeffentlichen.mjs` (neu, E):** `vorbereiten` erhöht alle Versionsnummern in AppDesign und App und legt die
  Fassung an; `fassung` legt sie nach Änderungen neu an (nur vor dem Veröffentlichen); `los` prüft Zweig, offene Änderungen,
  Texte (CHANGELOG, Testfälle /0), Fassung und **alle Tests der App**, dann AppDesign `--no-ff` nach `main` mit Markierung,
  Push (4 Wiederholungen), Pages-Lauf über die Actions-Liste abwarten (höchstens 10 min), dann die App genauso; nennt Apps auf
  älteren Fassungen (APD-5/D-4); `--nur-app`, wenn AppDesign schon online ist (APD-5/E-8). Liste der Apps `werkzeug/apps.json`.
- **Selbsttest `werkzeug/veroeffentlichen-selbsttest.mjs` (neu):** 20 Fälle in Kopien beider Repos mit Schein-Remotes und
  nachgebildetem Pages-Lauf (success, failure, hängt). **Gefunden:** ‚los‘ ließ eine App aus, die auf `main` stand, und
  veröffentlichte AppDesign allein – jetzt zählt jede App, deren Version neuer ist als auf `origin/main`.
- **Vorlage** lädt `../fassung/4.14.0/…`; **README**, **CLAUDE.md 2.1.0**, `tests/README.md` nachgeführt.
- **Designrichtlinie allgemein 4.14.0** (Einleitung, 14, 15.20, R-10.3), **Zusammenarbeit allgemein 2.3.2** (0 Nr. 9 und 10).

## 4.13.0 – 14.10.2026 (Neben)

AppDesign 4.13.0 · Designrichtlinie allgemein 4.13.0 · Zusammenarbeit allgemein 2.3.1 · geprüft mit Reiselogbuch 3.12.0

APD-5 Version A – Prüfungen 2.0 (Testfall-Liste `arbeit/APD-5 Testfall-Liste.md`, Teile A, B, C). `v4/` nur Versionsnummer.

- **`tests/pruefe.mjs` (neu, A):** Prüfskripte melden Fehler mit Sollwerten (Wert, RegExp, Funktion, Liste) und
  Rückgabewert 1, jede Meldung mit Regel, Browser, Ansicht und Schritt; Skriptfehler der Seite sind Fehler; Gegenprobe
  `PRUEF_GEGENPROBE=1` (erster Vergleich absichtlich falsch).
- **Grundregeln nach jedem Schritt (C):** `schritt()` misst nach jeder Handlung mit `hig.measure(…, { schnell: true })` –
  dieselben Prüfungen wie `hig.mjs`, ohne Drehen; erst wenn die Seite ruht. Gegenprobe `PRUEF_GEGENPROBE=grundregeln`.
- **`tests/lauf.mjs` (neu, B):** alle Prüfskripte parallel, schnellste zuerst, Abbruch beim ersten Fehler, `--alle`,
  Zeitgrenze je Test, Teilung langer Prüfungen, `--abdeckung` (Test × Ansicht); Chromium **und WebKit**, fehlt ein Browser:
  Abbruch mit Hinweis. Selbsttest `tests/lauf-selbsttest.mjs` (6 Fälle, Gegenprobe rot).
- **`hig.mjs`:** `measure(…, { schnell })`, `report({ still })`; misst erst, wenn keine Animation mehr läuft (vorher
  zufällige Funde unter Last); zählt eine unsichtbare Antippfläche (`::after`, absolut) zur Antippfläche (R-3.1).
- **`version.mjs`:** zweiter Teil mit frischer Seite (WebKit nahm sonst die untergeschobene alte ui.js aus dem Speicher).
- **Safari nachgebildet:** kein Fokus beim Antippen einer Schaltfläche (Chromium und Linux-WebKit setzen ihn, iPad nicht).
- **Gefunden (Grundregeln):** Quartier-Link ‚Hotel‘ nur 42 px breit (R-3.1) – im Reiselogbuch 3.12.0 behoben (unsichtbare
  Antippfläche, Entscheidung a). Warum übersehen: `hig.mjs` lief nur mit langen Quartiernamen.
- **Gefunden (Test):** `tastatur.mjs` bildete die Tastatur durch ein kleineres Fenster nach – die App schaltete dadurch in
  die iPhone-Ansicht; jetzt über `visualViewport` wie Safari.
- **Designrichtlinie allgemein 4.13.0** (Abschnitte 14 und 17), **Zusammenarbeit allgemein 2.3.1** (0 Nr. 2 und 5).
- **Dauer:** alle Prüfungen des Reiselogbuchs in Chromium und WebKit (40 Läufe) in etwa 4 min – vorher nur Chromium
  nacheinander 9 min 15 s.

## 4.12.2 – 14.10.2026 (Korrektur)

AppDesign 4.12.2 · Designrichtlinie allgemein 4.12.2 · Zusammenarbeit allgemein 2.2.0 · geprüft mit Reiselogbuch 3.11.7

APD-2 Schritte 3 und 4 (Testfall-Liste `arbeit/APD-2b Testfall-Liste.md`) – nur Richtlinien, Zusammenarbeit und Prüfungen; `v4/` nur
Versionsnummer.

- **Designrichtlinie allgemein, Abschnitt 7 (APD-2/F-4):** Vorschaufenster in voller Seitenbreite, seitlich wischen auf iPad und
  iPhone (R-6.4) – stand bisher nur in der Designrichtlinie Reiselogbuch.
- **Zusammenarbeit allgemein 2.2.0 (APD-2/W-1 bis W-3):** Korrekturen sofort als Korrekturversion, auch ohne Datenverlust (§6);
  Antwortzeile nur noch bei mehr als 4 Fragen, jedes Fenster mit ‚Ich schreibe im Chat‘ (§2); Muster und Erklärungen als
  Datei vor dem Fenster (§2); Doppeltes in §5 und §7 durch Verweise auf Abschnitt 0 ersetzt.
- **CLAUDE.md 2.0.0:** zuerst UEBERGABE.md, Regeln nur noch als Verweis.
- **Neue Prüfung `checkCollab` (doku.mjs):** veraltete Stellen in Zusammenarbeit, CLAUDE.md, Backlogs, App-Richtlinie und
  PROMPT.md (‚etwa 5 Punkte‘, Korrektur nur bei Datenverlust, Muster im Fragetext, Antwortzeile, ‚⏱ Gesamt‘, ‚Backup laden
  … ersetzt‘, ‚nur auf dem iPad‘); Verweise auf die Zusammenarbeit; CLAUDE.md mit UEBERGABE.md zuerst; Versionszeile in
  PROMPT.md; Feldnamen des Abgleichberichts in der App-Richtlinie = `labels`. Vorher rot mit 23 Meldungen, jetzt grün.
- **Gefunden:** `checkCatalog` prüfte die Zusammenarbeit nie – der Eintrag stand versehentlich im Kommentar der Zeile
  davor. Behoben. Die Versionszeile in PROMPT.md des Reiselogbuchs stand seit 3.11.5 auf alten Nummern; Warum übersehen:
  `checkDocs` prüfte nur README und CHANGELOG.

## 4.12.1 – 14.10.2026 (Korrektur)

AppDesign 4.12.1 · Designrichtlinie allgemein 4.12.1 · Zusammenarbeit allgemein 2.1.1 · geprüft mit Reiselogbuch 3.11.6

- **R-2.1 – Seitenleiste bei offener Tastatur (P-32/2):** `#side` wandert wie die Kopfzeile um `--vv-top` mit, wenn Safari den
  sichtbaren Bereich verschiebt (z. B. beim Sprung zum ersten Treffer der Suche); vorher rückte sie nach oben.
  `barStill` (hig.mjs) bildet die Verschiebung von Safari jetzt nach (`visualViewport.offsetTop`) – meldete den Fehler am
  iPad und in der iPhone-Startliste, dann behoben. Warum übersehen: Chrome verschiebt den sichtbaren Bereich nie, die
  Tastatur war nur durch ein kleineres Fenster nachgebildet.
- **R-10.1 – Werte im Abgleichbericht (P-32/1):** `createSync` hat die Angabe `values` (je Feld, wie ein Wert angezeigt
  wird); der Bericht zeigt so dasselbe wie die App statt gespeicherter Kürzel. Rückwärtsverträglich.
- **Katalogprüfung:** `checkCatalog` sucht jetzt auch in den Kommentaren von `v4/`, Vorlage und App und meldet ungültige
  Nummern wie ‚R-9.1.3‘ – zwei solche Stellen aus dem Umnummerieren in 4.12.0 (design.css, index.html) behoben.

## 4.12.0 – 14.10.2026 (Neben)

AppDesign 4.12.0 · Designrichtlinie allgemein 4.12.0 · Zusammenarbeit allgemein 2.1.1 · geprüft mit Reiselogbuch 3.11.5

- **Regelkatalog neu (APD-2a, Abschnitt 17):** 52 Regeln → **34 in 10 Themen**, Nummern `R-<Thema>.<Nr>` (z. B. R-6.2);
  je Regel genau eine Prüfung (Spalte ‚Prüfung‘), Spalte ‚ersetzt‘ und Zuordnung alt → neu. R-50 ist Arbeitsregel in
  Zusammenarbeit 7.
- **5 neue Regeln mit Prüfung:** R-2.3 Suche, R-4.4 Fenster-Kopfzeile, R-5.3 Fehlermeldungen, R-5.4 Auswahl-Kapsel,
  R-6.4 Ausgabe und Vorschau.
- **Prüfungen:** jede Meldung trägt ihre Regelnummer (auch Antippfläche R-3.1, Schrift/Kontrast R-10.2, Anführungszeichen
  R-10.1, Menü R-4.1, Markierung R-3.3). Neu in `hig.mjs`: Zebra je Tabellenzeile in App-Tabellen (R-6.1), Auswahl-Kapsel
  (R-5.4), höchstens eine blaue Hauptaktion (R-3.3), gleiches Icon für gleiche Bezeichnung über alle Ansichten (R-10.1).
  Neu `tests/ablauf.mjs`: `checkSearch` (R-2.3), `checkDialogHead` (R-4.4), `checkCapital` (R-5.2), `checkFieldErrors`
  (R-5.3), `checkPreview` (R-6.4). Neu `checkCatalog` in `doku.mjs`: jede Regel hat eine Prüfung, jede alte Nummer ist
  zugeordnet und wird nirgends mehr verwendet. Jede neue Prüfung schlug mit einem eingebauten Fehler an (erst rot).
- **Richtlinie gekürzt:** Abschnitte 1, 9, 10, 11, 12, 14 verweisen auf die Regel statt sie zu wiederholen; Grundprinzipien
  nennen iPad und iPhone und den Abgleich über das Backup (APD-2/W-6).
- `v4/`: nur die Versionsnummer (`AD_VERSION`, `--ad-version`) und Regelnummern in Kommentaren – keine Änderung der Bausteine.
- **Lücke gefunden:** Viele Ablauf-Tests der App geben Werte nur aus und melden keine Fehler; die Regeln, die sie betreffen,
  haben jetzt eigene Prüfungen mit Fehlermeldung. Der Rest kommt mit APD-5.

## 4.11.4 – 14.10.2026 (Korrektur)

AppDesign 4.11.4 · Designrichtlinie allgemein 4.11.4 · Zusammenarbeit allgemein 1.16.0

- **R-52 präzisiert:** Zusammengefasste Zellen in der ersten Spalte gelten als **eine Tabellenzeile**; alle Zellen dahinter
  haben die Farbe der ersten Spalte, weiß und grau wechseln je Tabellenzeile. Im Abgleichbericht ist jedes Reiselogbuch
  eine Tabellenzeile (Name in der ersten Spalte zusammengefasst), ganz weiß oder ganz grau. 4.11.3 färbte innerhalb eines
  Reiselogbuchs abwechselnd – vom Nutzer vor dem Test gefunden. Die Prüfung zählt jetzt Tabellenzeilen (zusammengefasste
  oder leere erste Zelle setzt die Zeile fort); sie meldete den Fehler, dann behoben.

## 4.11.3 – 14.10.2026 (Korrektur)

AppDesign 4.11.3 · Designrichtlinie allgemein 4.11.3 · Zusammenarbeit allgemein 1.16.0

- **R-52 (neu) – Mustertabelle der Ausgabe als Baustein:** `outputCss(scope)` in ui.js enthält Schrift und Tabellen der
  HTML-Ausgabe (Kopf grau und fett, Linien überall gleich stark, jede zweite Zeile grau, Innenabstände). Die Ausgabe des
  Reiselogbuchs und der Abgleichbericht verwenden ihn – eine Quelle statt Nachbildung. Anlass: Der Abgleichbericht hatte
  eine dickere Linie zwischen den Reiselogbüchern, keine grauen Zeilen und einen halbfetten Kopf (P-29/3). Die Prüfung
  vergleicht jede Tabelle Eigenschaft für Eigenschaft mit der Mustertabelle; nach Zusammenarbeit 1.16.0 zuerst geschärft
  (sie meldete die Abweichungen), dann behoben.
- **Zebra über die ganze Zeile:** Jede zweite Zeile ist über die ganze Breite grau (allgemeiner Standard); deshalb hat der
  Abgleichbericht keine zusammengefassten Zellen mehr – Reiselogbuch, Tag, Gerät und Zeitpunkt stehen nur in der ersten
  Zeile ihrer Gruppe. Die Prüfung meldet teilweise gefärbte Zeilen und zusammengefasste Zellen über weiße und graue Zeilen.

## 4.11.2 – 14.10.2026 (Korrektur)

AppDesign 4.11.2 · Designrichtlinie allgemein 4.11.2 · Zusammenarbeit allgemein 1.16.0

- **R-37 überall:** Die Prüfung erfasste nur Tabellen der App-Seite (`#app`), nicht Fenster, Vorschauen und Berichte –
  deshalb blieb unentdeckt, dass im Abgleichbericht Datum und Uhrzeit in die Nachbarzellen ragten (P-27/8). Jetzt wird
  jede sichtbare Zelle überall geprüft, auch nach seitlichem Wischen; der Bericht bricht in jeder Zelle um.
- **Abgleichbericht:** PDF in der Kapsel oben rechts wie bei der Vorschau der Ausgabe (Drucken-Menü, `#printout`).
  Zellen trennen lange Wörter mit deutscher Silbentrennung (‚Stadtrund-gang‘) statt mitten im Wort ohne Strich.
- **R-51 (neu):** Beim Drehen bleibt oben derselbe Eintrag stehen (Baustein in ui.js); das Prüfskript dreht jede Seite mit
  Einträgen einmal hin und zurück und bildet Safari nach (kein Scroll-Anker).
- **Zusammenarbeit allgemein 1.16.0:** Fehler am Gerät → zuerst die Prüfung schärfen; Testfälle selbst ableiten; Tests
  bilden Safari nach; jede Meldung deutsch.

## 4.11.1 – 13.10.2026 (Korrektur)

AppDesign 4.11.1 · Designrichtlinie allgemein 4.11.1 · Zusammenarbeit allgemein 1.15.0

- **R-49 (neu):** Die README jeder App zeigt ganz oben ‚Verwendete Versionen‘ (App, AppDesign, Designrichtlinie allgemein,
  Designrichtlinie <App>, Zusammenarbeit allgemein – je Version und Link).
- **R-50 (neu):** Jede Testfälle beginnen mit /0 ‚Version prüfen‘; jeder Schritt nennt die Meldung je Gerät; jeder solche Fall
  hat einen automatischen Test. Neue Prüfung `tests/doku.mjs` (R-49, R-50).
- **Zusammenarbeit allgemein 1.15.0:** ‚Fertig‘ erst nach erfolgreichen Pages-Läufen beider Repos; R-49 und R-50 als
  Zusammenarbeitsregeln (Anlass: P-26/6, 7 und 9).

## 4.11.0 – 13.10.2026 (Nebenversion)

AppDesign 4.11.0 · Designrichtlinie allgemein 4.11.0 · Zusammenarbeit allgemein 1.14.0

- **R-44 neu gestaltet – Ergebnis des Abgleichs in zwei Stufen:** kleines Fenster ‚Abgleichen‘ ohne Einzelheiten mit der
  Schaltfläche ‚Abgleichbericht anzeigen‘ (nur, wenn es etwas zu berichten gibt); der **Abgleichbericht** ist eine Vorschau
  wie die Ausgabe (immer hell, teilbar als HTML) mit Kopf, Tabelle ‚Änderungen auf diesem Gerät‘ (Eintrag · Tag · Feld ·
  Neu · Vorher · Vom Gerät · Geändert am, Spaltenköpfe halbfett), Unverändertes nur als Anzahl, Tabelle ‚Auf diesem Gerät
  neuer als im Backup – bleibt so‘ und Hinweisen. Bausteine `sync.showResult`, `sync.reportHtml`, `sync.openReport`;
  `createSync` mit `labels` (Feldnamen) und `app`; `inform(…, { action })` für eine Schaltfläche im kleinen Fenster.
- **‚Hier neuer als im Backup‘:** ist dieses Gerät neuer, heißt es nicht mehr ‚Alles war schon auf dem gleichen Stand‘,
  sondern ‚Auf diesem … hat sich nichts geändert‘ mit den neueren Feldern im Bericht (P-26/9).
- **R-48 (neu) – Versionskopplung App ↔ AppDesign:** `ui.js` und `design.css` mit `?v=<Version>` in `index.html` und
  `sw.js`, `AD_VERSION` / `--ad-version` / `AD_NEEDED`, Hinweis beim Start bei falscher Fassung, Versionszeile nennt
  AppDesign; Prüfung `tests/version.mjs`; Vorlage angepasst. Anlass: auf dem Gerät lief bei P-26 noch die alte Fassung.
- **R-47:** ein einziger Zustand der Seitenleiste für quer und hoch (nur Tippen ändert ihn); die Prüfung dreht mit
  Zwischengrößen wie am echten Gerät.
- **R-40:** Kontextmenü wird nach dem Loslassen noch einmal ausgerichtet; rückt die Liste nicht, steht es über der Kachel;
  der dazugegebene Platz unter der Liste verschwindet beim Schließen. `tests/kontextmenue.mjs` prüft zusätzlich den letzten
  Eintrag bei ganz nach unten gewischter Liste.

## 4.10.1 – 13.10.2026 (Korrektur)

AppDesign 4.10.1 · Designrichtlinie allgemein 4.10.1 · Zusammenarbeit allgemein 1.14.0

- **R-47 (neu):** Die Seitenleiste behält beim Drehen ihren Zustand – sichtbar bleibt sichtbar, ausgeblendet bleibt
  ausgeblendet. Das Prüfskript prüft das automatisch je Seite (beide Zustände).
- **R-40 ergänzt:** Kontextmenü an einer Kachel ist nie abgeschnitten und steht nie über bzw. hinter der Backup-Kachel –
  am iPhone rückt die Liste nach oben und bekommt bei wenigen Einträgen unten Platz, am iPad endet das Menü über der
  Kachel. Neue allgemeine Prüfung `tests/kontextmenue.mjs` (jede sichtbare Kachel, verschiedene Listenlängen).
- **R-42 ergänzt:** Leere Felder gelten beim Abgleich als nicht vorhanden – ein Fenster, das alle Felder speichert,
  überschreibt nichts mehr mit ‚leer‘ (Fall 8b in `tests/abgleich.mjs`).
- **R-43:** Die Hinweise nennen die Geräte beim Namen (‚Auf dem iPad gelöscht, auf diesem iPhone danach noch geändert‘).
- **Zusammenarbeit allgemein 1.14.0:** am Ende jeder Umsetzung alle offenen Usertests einzeln Schritt für Schritt.

## 4.10.0 – 12.10.2026 (Nebenversion)

AppDesign 4.10.0 · Designrichtlinie allgemein 4.10.0 · Zusammenarbeit allgemein 1.13.0

- **R-40 Drehen:** offenes Menü, Untermenü und Sprechblase werden beim Drehen (hoch ↔ quer) neu ausgerichtet –
  Menü unter der Schaltfläche, Untermenü neben seinem Eintrag, ganz sichtbar; die Seitenleiste bleibt dabei
  sichtbar. Menüs stehen immer unter ihrer Schaltfläche (zu wenig Platz: Inhalt scrollt). Kontextmenü ohne Platz
  daneben (iPhone): linksbündig unter der Kachel, über der Backup-Kachel. Das Prüfskript dreht jede Ansicht mit
  offenem Menü automatisch (`measure()`).
- **Abgleich als allgemeine Regel R-41 bis R-44:** Baustein `createSync()` in `ui.js` (je Feld das Neuere,
  gelöschte Einträge mit Hinweisen, Ergebnisfenster, ‚geändert am … · Gerät‘), Fall-Tabelle in Abschnitt 15.18,
  allgemeine Prüfung `tests/abgleich.mjs` (alle Fälle, beide Richtungen, jede App).
- **Backup erstellen und laden als Standard R-45, R-46** (Abschnitt 15.19): Bausteine `backupFileOf`, `shareFiles`,
  `shareResultText`, `backupLastText`, `backupToday`, `backupTileHtml`, `backupMenuEntries`, `readBackup`;
  Abfrage ‚Backup laden‘ mit je einer Kachel für Abgleichen und Ersetzen (`choosePop` mit `desc`);
  allgemeine Prüfung `tests/backup.mjs`.

## 4.9.1 – 12.10.2026 (Korrektur)

AppDesign 4.9.1 · Designrichtlinie allgemein 4.9.1 · Zusammenarbeit allgemein 1.13.0

- **Neue Regel R-39:** Menü, Sprechblase und Fenster passen immer ganz auf den Bildschirm. `placeAt()`
  begrenzt die Höhe (Inhalt scrollt darin) und hält sie im Bild; auf dem iPhone quer ist die
  Sprechblase breiter, die Knöpfe stehen nebeneinander. Fenster werden neu platziert, wenn sie nach
  dem Öffnen wachsen (`ResizeObserver`).
- Prüfskript: R-39 (ragt etwas über den Bildschirm hinaus?) und R-38 geprüft; Gegenprobe gemacht –
  sie fand auch das Fenster ‚Tag‘ am iPad hoch, das 10 px über den Rand ragte.

## 4.9.0 – 12.10.2026 (Nebenversion)

AppDesign 4.9.0 · Designrichtlinie allgemein 4.9.0 · Zusammenarbeit allgemein 1.13.0

- **Abgleich zwischen iPad und iPhone** (Designrichtlinie 15.4): ‚Backup laden‘ fragt mit drei Wegen
  – Abgleichen · Ersetzen · Abbrechen –, zeigt Zeitpunkt und Gerät des Backups und ob es neuer oder
  älter ist; das Ergebnis steht im kleinen Fenster.
- **`choosePop()`** in `ui.js`: Sprechblase mit mehreren Wegen; `confirmPop()` nutzt sie. Neue Regel
  **R-38** mit Prüfung im Skript (empfohlene Aktion blau zuerst, zerstörende rot, Abbrechen zuletzt).
- **`deviceName()`** in `ui.js` (iPad/iPhone, iPadOS meldet sich als Mac mit Touch); Kachelzeile
  ‚geändert am … · Gerät‘ (`.side-row small.chg`); `button.danger-text` (im Dunkeln heller für 4,5 : 1).

## 4.8.1 – 12.10.2026 (Korrektur)

AppDesign 4.8.1 · Designrichtlinie allgemein 4.8.1 · Zusammenarbeit allgemein 1.13.0

- **R-05 verschärft:** Eine Symbolleiste – mit oder ohne Suchzeile – steht immer an ihrem Platz und
  bewegt sich beim Wischen keinen Millimeter, auch am Rand, bei offener und beim Schließen der
  Tastatur. Ist die Tastatur der Suche offen, schließt das erste Wischen nur die Tastatur; die Seite
  bewegt sich dabei nicht (4.8.0 ließ sie im selben Wischen schon scrollen, die Leiste konnte zittern).
- **Prüfskript:** `hig.barStill()` misst Lage und Höhe jeder sichtbaren Leiste (Kopfzeile, Seitenkopf,
  Suchzeile, Seitenleisten-Kopf, Backup-Kachel) an acht Scroll-Stellen bis über die Ränder hinaus;
  ab 0,5 px Bewegung meldet es R-05. Gegenprobe mit absichtlich zitternder Leiste gemacht.

## 4.8.0 – 12.10.2026 (Nebenversion)

AppDesign 4.8.0 · Designrichtlinie allgemein 4.8.0 · Zusammenarbeit allgemein 1.13.0

- **R-37 verschärft:** Reihen von Smileys ohne Leerzeichen brechen am Rand der Zelle um; mehr als
  drei Smileys am Zeilenanfang sind Inhalt, kein Zeichen (hängender Einzug). `breakable()` setzt
  die Umbruchstellen nach ganzen Zeichen (Graphemen), zusammengesetzte Smileys bleiben ganz.
- **Seitenleiste:** die Liste behält beim Neuaufbau ihre Position, der gewählte Eintrag bleibt
  sichtbar (iPad und iPhone, derselbe Baustein).
- **Suche (iPhone):** Wischen bei offener Tastatur schließt sie wie bei Apple – die Leisten zittern
  nicht mehr (R-05).
- Prüfskript: Ansichten laufen bei einem Fehler weiter, der Bericht nennt alle Funde.

## 4.7.0 – 12.10.2026 (Nebenversion)

AppDesign 4.7.0 · Designrichtlinie allgemein 4.7.0 · Zusammenarbeit allgemein 1.13.0

- **R-36 Gleiche Funktion = gleicher Baustein auf iPad und iPhone:** die iPhone-Startliste ist die
  Seitenleiste `#side` als ganze Seite (`#side.page`), kein eigener Nachbau mehr. Die Kacheln
  laufen auf beiden Geräten unter dem Kopf und hinter der Backup-Kachel (`.side-foot`) durch.
  Das Prüfskript hält den Aufbau eines Bausteins je Gerät fest (`hig.shape()`) und meldet jeden
  Unterschied; zusätzlich prüft es, dass die Liste unter die Backup-Kachel reicht.
- **R-37 Kein Text ragt über Zelle, Kasten oder Kachel hinaus:** zu lange Wörter (über 20 Zeichen)
  brechen im Wort um (`breakable()` in `ui.js`, `overflow-wrap` in `design.css`). Das Prüfskript
  misst jede Zelle, jeden Kasten und jede Kachel; die Apps prüfen mit Testdaten aus 100 × ‚a‘.
- Gegenprobe: mit absichtlich wieder eingebauten Fehlern melden R-36 und R-37 beide Fälle.

## 4.6.0 – 11.10.2026 (Nebenversion)

AppDesign 4.6.0 · Designrichtlinie allgemein 4.6.0 · Zusammenarbeit allgemein 1.13.0

- **Regelkatalog** (Designrichtlinie allgemein, Abschnitt 17): alle allgemeinen Regeln aus der
  bisherigen Zusammenarbeit nummeriert (R-01 bis R-35), je Regel die Art der Prüfung
  (Skript, Ablauf, Gerät, Muster).
- **HIG- und Regel-Prüfung** (`tests/hig.mjs`): prüft zusätzlich zu den HIG-Punkten die 29
  automatisch prüfbaren Regeln in jeder Ansicht; Gegenprobe mit absichtlich eingebauten Fehlern.
- **Leisten fest auch am iPad (R-05):** Kopfzeile `.nb` fest positioniert (nicht sticky), neben der
  festen Seitenleiste rechts davon; in der Seitenleiste scrollen nur die Einträge (`.side-list`),
  Kopf und Backup-Kachel liegen außerhalb.
- **Zusammenarbeit allgemein 1.13.0:** Abgleich mit dem Regelkatalog vor jedem Muster, Prüfung aller
  automatisch prüfbaren Regeln nach jeder Version, neue Regeln sofort mit Nummer und Prüfung,
  Geräte-Regeln in die Testfälle, wenn betroffen.

## 4.5.0 – 11.10.2026 (Nebenversion)

AppDesign 4.5.0 · Designrichtlinie allgemein 4.5.0 · Zusammenarbeit allgemein 1.12.5

- Leisten bewegen sich nie: `overscroll-behavior: none` auf `html`/`body` (kein Nachfedern der
  Seite); `.pnav` (iPhone) fest positioniert, der Inhalt beginnt unter ihr (`--pnav-h`, `updateBar`).

## 4.4.0 – 11.10.2026 (Nebenversion)

AppDesign 4.4.0 · Designrichtlinie allgemein 4.4.0 · Zusammenarbeit allgemein 1.12.5

- `updateBar`: ohne großen Titel steht der Titel immer in der Leiste.
- Backup-Kachel `.bhint`/`.bnote` immer sichtbar; `.ok` = heute schon gesichert (weiß, normaler Knopf).
- Anzahl klein und grau unter dem Titel (`.side-head .ttl small`, `.pnav-head small`).
- Großschreibung: `capBefore` (beforeinput) und `capNext(feld)` für das Wort nach einem Vorschlag.

## 4.3.0 – 11.10.2026 (Nebenversion)

AppDesign 4.3.0 · Designrichtlinie allgemein 4.3.0 · Zusammenarbeit allgemein 1.12.5

- Doppeltippen vergrößert die Ansicht nicht mehr (`touch-action: manipulation` für alle Elemente).
- Datumsfelder: Bezeichnung und Feld als `.pair` – Umbruch nur vor der Bezeichnung.
- `ui.js`: `autoCapital` setzt in Fenstern den ersten Buchstaben jeder Zeile (und nach . ! ?) groß.
- Seitenleiste: Hintergrund `--bg`, Kopf bleibt stehen, Einträge als Kacheln mit ›, Backup-Hinweis
  als gelbe Kachel fest unten. iPhone-Startliste: Titel links in der Leiste (`.pnav-head`).
- Bezeichnung im Kasten (`.k.word`) halbfett; Nach oben/Ans Ende in einer senkrechten Kapsel.

## 4.2.0 – 11.10.2026 (Nebenversion)

AppDesign 4.2.0 · Designrichtlinie allgemein 4.2.0 · Zusammenarbeit allgemein 1.12.5

- Nur der Vordergrund reagiert: offene Fenster sperren die Seite dahinter (`lockPage`), Menüs und
  Sprechblasen fangen das Wischen ab (`blockingLayer`), `overscroll-behavior: contain`.
- Fenster öffnen ohne Fokus-Rahmen am x (`showModalQuiet`); kein Rahmen beim Antippen.
- iPhone: großer Titel wandert beim Hochschieben in die Leiste (`updateBar`, `.pnav-title`);
  Kacheln `.ilist.tiles` mit `.irow.current`; fester Hinweis `.bbar .bnote` (gelb, blauer Knopf);
  Kasten `.box .kv` mit Linien waagrecht und senkrecht, Bezeichnung als Wort `.k.word`.
- Seitenleiste: Backup-Hinweis gelb und fest am unteren Rand.
- Korrektur: Kapsel mit Text-Schaltfläche (z. B. [PDF | share]) im Fenster-Kopf auf dem iPhone
  nicht mehr zusammengedrückt.

## 4.1.0 – 10.10.2026 (Nebenversion)

AppDesign 4.1.0 · Designrichtlinie allgemein 4.1.0 · Zusammenarbeit allgemein 1.12.5

- iPhone-Ansicht (Designrichtlinie 15.17): `isPhone()` und Klasse `phone` auf `<html>` (iPhone hoch
  und quer, sehr schmale Fenster); Komponenten Seitenkopf `.pnav`, großer Titel `.ltitle`/`.lcount`,
  Liste `.ilist`/`.irow`, Kasten `.box`/`.kv`, untere Leiste `.bbar` (wandert mit der Tastatur);
  Fenster bildschirmfüllend mit kompakter Kopfzeile; Options-Kapseln unter dem Kasten-Titel.
- Menü: Punkte mit Häkchen **und** Icon (Häkchen vorne, dann Icon und Text).
- `button[hidden]` blendet Schaltflächen zuverlässig aus.
- Rückwärtsverträglich: Apps ohne iPhone-Seiten sehen auf dem iPad unverändert aus.

## 4.0.0 – 09.10.2026 (Hauptversion)

AppDesign 4.0.0 · Designrichtlinie allgemein 4.0.0 · Zusammenarbeit allgemein 1.10.0

- Design-Repo angelegt (APD 4.0.0/S-1, S-2): Designrichtlinie allgemein und Zusammenarbeit allgemein aus
  ReiseLogBuch übernommen (Versionsgeschichte bis 3.6.1 bzw. 1.9.0 siehe dort in den Dateien).
- `v4/design.css`: alle gemeinsamen Komponenten (aus Reiselogbuch 2.4.0, unverändert im Aussehen).
- `v4/ui.js`: Icons, Menüs mit Untermenü, Sprechblase, gedrückte Schaltflächen, Meldung, Fenster,
  Darstellung (folgt dem iPad), Auswahl-Kapsel, Tastatur/sichtbarer Bereich, Beträge.
- `tests/hig.mjs`: HIG-Prüfung für alle Apps; `apple-referenz/`: Vergleichsbilder (iPhone Notizen).
- `vorlage/index.html`: Startpunkt für neue Apps.
- Erste App: Reiselogbuch 3.0.0 – pixelgenau gleiches Aussehen wie 2.4.0 (40 Ansichten verglichen).
