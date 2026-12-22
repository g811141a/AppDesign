# Stufe 3 Teil 2: Spalten als Bean `splitview`, mit APD-156 – Bau-Vorlage (Sitzung AppDesign 0061)

**Stand 22.12.2026** · Vorarbeit nach 0 Nr. 25, nichts gebaut. Gelesen an 5.16.1 und 3.73.1. **Schon entschieden:** eigene Version nach `navigationbar`; die Seitenleiste behält in ‚Zuletzt gelöscht‘ die Breite der Hauptliste (APD-156). Befunde und Apple-Abgleich: `APD-142 0058 Entscheidungsvorlage.md`, Abschnitt 2 (APD-142/F-6 bis APD-142/F-9). Fachlich gehört APD-155 (Zurückwischen vom Rand) in dieselbe Version, weil es dieselbe Gestenstelle betrifft.

## Was sich für dich ändert

- Die Seitenleiste springt nicht mehr, wenn du ‚Zuletzt gelöscht‘ öffnest.
- Mit APD-155: Wischen vom linken Rand geht am iPhone immer zurück, auch über der Vorschau.
- Sonst sieht alles aus wie heute.

## Schnittstelle

Vorbild ist [`UISplitViewController`](https://developer.apple.com/documentation/uikit/uisplitviewcontroller). Er entscheidet selbst, ob eine oder zwei Spalten zu sehen sind, und bringt die Wischgeste mit.

| Teil | Name | Bedeutung |
|---|---|---|
| Anlegen | `AD.createSplitview({ … })`, ein Exemplar je Seite, danach `AD.splitview` | nutzt `#side`, `#app` und `.fab` |
| Eigenschaften | `primary` (Pflicht) | Funktion der App, sie zeichnet die Seitenleiste bzw. Startliste |
| | `secondary` (Pflicht) | Funktion der App, sie zeichnet den Inhalt |
| | `hasDetail` (`() => true`) | gibt es einen offenen Eintrag? |
| | `scrollanchor` (`null`) | die Bean der Liste, damit sie beim Drehen stehen bleibt |
| Nur lesen | `isCollapsed` | iPhone-Aufbau, eine Spalte ([Apple](https://developer.apple.com/documentation/uikit/uisplitviewcontroller/iscollapsed)) |
| | `topColumn` | was im iPhone-Aufbau zu sehen ist: `'primary'` oder `'secondary'` |
| | `displayMode` | iPad: `'twoBesideSecondary'` neben dem Inhalt oder `'secondaryOnly'` ohne Seitenleiste |
| | `opened` | seit dem Neuladen wurde schon ein Eintrag geöffnet; solange nicht, ist am iPhone keiner blau (R-7.2) |
| | `primaryColumnWidth` | Breite in px |
| Methoden | `render({ primary, secondary })` | neu aufbauen, ohne Angabe beide |
| | `show('secondary', change)` | Eintrag öffnen; `change` ändert den Zustand der App, am iPhone schiebt er sich herein |
| | `show('primary')` | zurück zur Startliste bzw. Seitenleiste einblenden |
| | `hide('primary')` · `toggle()` | Seitenleiste ausblenden bzw. umschalten |
| Ereignisse | `willShow` · `willHide` | `{ column }`, z. B. um beim Zurück die Suche zu beenden |
| | `collapse` | `{ isCollapsed }` beim Wechsel zwischen iPhone- und iPad-Aufbau |

**Was die Bean der App abnimmt**

| Heute in jeder App | Danach |
|---|---|
| Merker `phoneList`, `startList`, `sideOpen` | `topColumn`, `opened`, `displayMode` |
| `navRegister({ back, sidebar })`, `navPush`, `navPop`, `navSidebar` | `show`, `hide`, `toggle`; die vier Namen fallen aus der Schnittstelle |
| `resize`-Hörer mit `wasPhone`, `wasWide`, `wasAx`, `wasSchmal` | die Bean baut neu auf, wenn sich Aufbau, Textgröße über AX1 oder die Grenze 700 px ändert |
| `document.body.classList.toggle('docked', …)`, `side.classList.toggle('page', …)` | die Bean |
| `--side-w` messen und setzen (je Seite 2- bis 3-mal) | die Bean |
| `isWide`, `sideOver`, `sideFest`, `sideVisible`, `.side-shade`, Geste `'seite'` | entfallen (APD-142/F-6) |

## Breite der Seitenleiste (APD-156)

- **Heute:** `#side` ist so breit wie ihr längster Text, zwischen 340 und 420 px, bei großer Schrift mehr (`design.css` 353–355).
- **Neu:** Die Bean misst die Breite, wenn die App die **Hauptliste** zeichnet, und hält sie fest, solange ‚Zuletzt gelöscht‘ zu sehen ist. Die App sagt mit `render({ primary: true, keepWidth: true })`, dass eine Unterliste kommt.
- **Neu gemessen wird** beim Aufbau der Hauptliste, beim Drehen und bei anderer Textgröße.
- **Grenzfall:** Dreht man das iPad, während ‚Zuletzt gelöscht‘ offen ist, fehlt die Hauptliste zum Messen. Dann gilt die alte Breite, begrenzt auf die neuen Mindest- und Höchstwerte.
- **Apple:** Die Spalte hat eine Wunschbreite mit Mindest- und Höchstwert, sie hängt an der geteilten Ansicht ([`preferredPrimaryColumnWidth`](https://developer.apple.com/documentation/uikit/uisplitviewcontroller/preferredprimarycolumnwidth)).

## Umbau

| Datei | Was |
|---|---|
| `v5/ui.js` | Abschnitt ‚Navigation und Gesten‘ (3085–3330) wird die Bean. Bewegung, Schwellen und Messung bleiben Zeile für Zeile. Weg fällt nur die Art `'seite'` |
| `v5/design.css` | `#side.over` (361), `.side-shade` (368) und die Klassen dazu weg. `--side-w` bleibt, setzt aber nur noch die Bean |
| `ReiseLogBuch/index.html` | 14 Stellen `sideOpen`, 16 Stellen `phoneList`, Hörer 2119–2138, Anmeldung 1351–1361 |
| `vorlage/index.html`, `katalog/index.html` | wie die App |
| `katalog/splitview.js` | Vorführung: Der Katalog selbst ist das Beispiel. Die Seite zeigt Zustand und Ereignisse an und bietet ein- und ausblenden an |
| Prüfungen | `phoneList` in 11 Dateien an 19 Stellen; `navPush` und `navPop` zusammen 29 Stellen; `deletedOpen` bleibt in der App |

**Reihenfolge im Bau:** erst die Bean mit den alten Namen als dünne Hülle, dann Vorlage und Katalog, dann die App, zuletzt die alten Namen weg. So bleibt nach jedem Schritt prüfbar, was sich geändert hat.

**Zum Aufpassen**

- **iPad ohne Eintrag:** Die Seitenleiste bleibt bedienbar, der Inhalt zeigt den leeren Zustand.
- **Offenes Menü aus der Seitenleiste beim Drehen:** Die App hält sie heute sichtbar (R-8.1, Hörer Zeile 2121). Das muss die Bean übernehmen.
- **Gelöschte und gesperrte Reiselogbücher:** `hasDetail` muss beide kennen, sonst fehlt das Zurück.
- **Reihenfolge der Hörer:** Beim Drehen merkt sich `ui.js` zuerst den obersten Eintrag, dann baut die App neu auf. Die Bean darf diese Reihenfolge nicht umkehren (`APD-135 0059 Entscheidungsvorlage.md`).

## Testfall-Liste

Alle in Chromium und WebKit.

| Nr. | Prüfung | Gerät, Lage | Handlung | Erwartet |
|---|---|---|---|---|
| APD-149/S-54 | `ablauf-zuletzt-geloescht` (erweitern) | iPad quer, hoch | langer Titel in der Liste, ‚Zuletzt gelöscht‘ öffnen und zurück | Breite von Seitenleiste und Inhalt auf ± 0,5 px gleich. **Muss gegen die vorige Version rot sein** (420 auf 340 px) |
| APD-149/S-55 | wie zuvor | iPad quer, hoch, Text 33 und 53 | dasselbe | Breite gleich, der Hinweis zur Frist bricht um, nichts ragt hinaus (R-6.3) |
| APD-149/S-56 | wie zuvor | iPad | ‚Zuletzt gelöscht‘ offen, drehen, zurück | Breite innerhalb der Grenzen, danach wie die Hauptliste |
| APD-149/S-57 | `katalog` (neu) | vier Ansichten | `displayMode`, `isCollapsed` und `topColumn` nach Öffnen, Zurück, Ausblenden, Drehen lesen | Werte passen zum Bild |
| APD-149/S-58 | `katalog` (neu) | iPhone | öffnen, zurück, zurückwischen | je einmal `willShow` und `willHide`; abgebrochenes Wischen meldet nichts. **Gegenprobe:** auch beim Abbruch melden, muss rot werden |
| APD-149/S-59 | `ablauf-navigation` (vorhanden) | alle | alle Gesten aus R-7.5 | wie heute |
| APD-149/S-60 | `ablauf-seitenleiste-*` (vorhanden) | iPad | ein- und ausblenden, Lage der Liste, Kontextmenü | wie heute |
| APD-149/S-61 | `ablauf-drehen-*` (vorhanden) | alle | drehen in Liste und Inhalt, mit offenem Menü und Fenster | oberster Eintrag bleibt, Menü bleibt offen |
| APD-149/S-62 | `start` (vorhanden) | iPhone, iPad, schmales Fenster | neu laden | iPhone in der Startliste ohne blauen Eintrag, iPad mit Eintrag (R-7.2) |
| APD-149/S-63 | `ablauf-sperre`, `ablauf-zuletzt-geloescht` (vorhanden) | iPhone | gesperrtes und gelöschtes Reiselogbuch, Zurück | zurück in die richtige Liste |
| APD-149/S-64 | `ablauf-leer` (erweitern) | iPad, iPhone | letztes Reiselogbuch löschen | leerer Zustand, Seitenleiste lässt sich ein- und ausblenden |
| APD-149/S-65 | `ablauf-iphone` (erweitern) | iPad | Fenster von 1180 auf 690 px und zurück, Eintrag offen | erst iPhone-Aufbau mit Eintrag, dann beide Spalten; derselbe Tag oben |
| APD-149/S-66 | `schnittstelle` (erweitern) | – | App, Vorlage, Katalog, `ui.js` lesen | kein `navRegister`, `phoneList`, `startList`, `sideOpen`, `side-shade`. **Muss gegen die vorige Version rot sein** |
| APD-149/S-67 | `ablauf-suche-*` (vorhanden) | iPhone | Suche in der Liste, Treffer öffnen, zurück | Suche im Eintrag ist beendet, die in der Liste bleibt |

Die Testfälle zu APD-155 stehen in `APD-155 0061 Entscheidungsvorlage.md`.

## Wortlaut-Entwurf

**R-7.1, Ergänzung am Ende der Regel:** „**die Seitenleiste behält ihre Breite, wenn eine Unterliste (z. B. ‚Zuletzt gelöscht‘) die Hauptliste ablöst**“, Prüfung: „`ablauf-zuletzt-geloescht` der App“

**Designrichtlinie 15.4, alt:** „**Technisch:** `#side`, Kacheln `.side-row` in `.side-list`, Backup-Kachel `.side-foot`; die Lage der Liste hält die AD-Bean `scrollanchor`“
**neu:** „**Technisch:** `#side`, Kacheln `.side-row` in `.side-list`, Backup-Kachel `.side-foot`; **Ein- und Ausblenden, Breite und Gesten übernimmt die AD-Bean `splitview`,** die Lage der Liste hält die AD-Bean `scrollanchor`“

**Designrichtlinie 15.17, alt:** „`<html>` bekommt die Klasse `phone` (`applyLayout`, auch beim Drehen); die App baut ihre Seiten danach, ihr `resize`-Handler ruft bei einem Wechsel `render()`.“
**neu:** „`<html>` bekommt die Klasse `phone` (`applyLayout`, auch beim Drehen); **die AD-Bean `splitview` baut Liste und Inhalt bei einem Wechsel neu auf**.“

**Designrichtlinie 15, neue Zeile der Liste:**

> | `splitview` | Navigation und Suche | `AD.createSplitview({ … })` – ein Exemplar je Seite, danach `AD.splitview` | `primary` (Pflicht, Funktion: zeichnet die Liste) · `secondary` (Pflicht, Funktion: zeichnet den Inhalt) · `hasDetail` (`() => true`, ein Eintrag ist offen) · `scrollanchor` (`null`, AD-Bean der Liste) | `isCollapsed` (iPhone-Aufbau) · `topColumn` · `displayMode` · `opened` · `primaryColumnWidth` | `render({ primary, secondary, keepWidth })` · `show(column, change)` · `hide(column)` · `toggle()` | `willShow` · `willHide` · `collapse` | R-7.1, R-7.2, R-7.5, R-8.1, R-1.13 | 15.4, 15.17 |

## Bau-Frage (Entwurf)

‚Soll ich Version 5.19.0 mit Reiselogbuch 3.76.0 erstellen (Spalten als Bean `splitview` mit fester Breite der Seitenleiste, dazu Zurückwischen vom linken Rand APD-155; Prüflauf Stufe voll)?‘

- **Umsetzung:** ein Hilfsagent, Schätzung 3 bis 4 Stunden. Es ist nach `scrollview` der heikelste Umbau, weil Gesten und Drehen betroffen sind.
- **Vorprüfungen:** a) voll: APD-149/S-54 und APD-149/S-66 rot, danach `katalog`, `ablauf-navigation`, `ablauf-seitenleiste-*`, `ablauf-drehen-*`, `ablauf-iphone`, `start` und `ablauf-zuletzt-geloescht` grün in beiden Browsern, etwa 45 min **(Empfohlen)** · b) nur WebKit, etwa 25 min · c) keine.
- **Prüflauf:** etwa +4 min.
- **Dich braucht es am Gerät:** Das Wischgefühl prüft keine Automatik.

**Wirkung:** Qualität: ein Zustand statt drei Merkern in jeder App. Token: rund 75 Zeilen weniger in jeder App. Zeit: ein voller Prüflauf.
