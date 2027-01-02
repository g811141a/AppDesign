# APD-142 Schritt 2 – AD-Bean `searchfield`: Möglichkeiten und Apple-Abgleich

**Stand 05.12.2026** · Sitzung AppDesign 0028 · nach 0 Nr. 25. Nichts gebaut.

**APD-142/J-7 (Nutzer 05.12.2026, im Fenster): Möglichkeit a** – eine Bean für Suchzeile und Trefferführung.

## 1. Was heute wo steht (gelesen in dieser Sitzung)

| Teil | Reiselogbuch `index.html` (3.63.0) | Vorlage `vorlage/index.html` | `v5/ui.js` / `design.css` (5.5.0) |
|---|---|---|---|
| Suchzeile im Inhalt (`searchRowHtml`, `openTripSearch`, `closeTripSearch`, `bindSearch`) | Zeilen 866–918 | 339–360 | – |
| Trefferführung (`hitMarks`, `showHit`, `scrollUnderBar`, `stepHit`, Ansage) | 1201–1236 | 362–382 | – |
| Suchzeile der Liste (`listSearchHtml`, `openListSearch`, `closeListSearch`, `bindListSearch`) | 1365–1411 | 403–429 | – |
| Markierung `mark`, `mark.cur` (CSS) | 55–56 | eigene Kopie | nur die Farben `--mark`, `--mark-cur` |
| Bausteine | nutzt sie | nutzt sie | `searchWords`, `findsAll`, `findsAny`, `markWords`, `FX_SVG`, `searchCancelHtml`, `searchMenuItems`, `searchRegister`, `searchUnavailableHtml`; CSS `.searchbox`, `.navgrp`, `.nb2` |

- Die Bestandsaufnahme (`arbeit/APD-142 0022 Bestandsaufnahme.md`, B-5, B-36, B-54, B-62) zählt **145 Zeilen** in der App, in der Vorlage ~90.
- Die Ablaufzeiten 0,5 s (Sprung zum Treffer) und 0,7 s (Ansage) stehen heute in der App.
- **Kennung:** `searchfield` ist bestätigt (APD-142/J-2). APD-142/J-1 sagt ‚Suchzeile als **eine** Bean‘.

## 2. Apple-Abgleich (0 Nr. 23, 2.6)

**So macht es Apple:**
- **Notizen ‚Find in Note‘, Safari ‚Auf der Seite suchen‘** nutzen das Suchfeld des Systems (`UIFindInteraction`). Es zeigt ein Feld, Schaltflächen zum Weiterspringen und als Standard ‚aktueller Treffer und Gesamtzahl‘ (`searchResultDisplayStyle` = `currentAndTotal`). Zur Bean gehören die Namen `presentFindNavigator`, `dismissFindNavigator`, `findNext()`, `findPrevious()`, `resultCount` und `highlightedResultIndex`. Mit Hardware-Tastatur springen ⌘G und ⇧⌘G weiter.
- **HIG ‚Search fields‘** (aktualisiert am 08.06.2026):
  - Der Platzhalter sagt, was durchsucht wird.
  - Die Suche darf schon beim Tippen beginnen.
  - Bei geteilter Ansicht am iPad gehört das Suchfeld in die Leiste.
  - Für eine einzelne Ansicht passt ein Feld im Inhalt.
  - Eine Filterleiste (Scope Bar) gibt es nur, wenn eingegrenzt werden soll.
- **Listen** (Notizen, Mail): Die Suche filtert die Liste, sie springt nicht von Treffer zu Treffer. Das entspricht unserer Listen-Form ohne Pfeile.

**Unser Stand im Vergleich:**
- ‚3 von 57‘ mit ⌃ ⌄ entspricht `currentAndTotal` mit Weiterspringen: **entspricht Apple**.
- Platzhalter ‚Suchen‘ bzw. ‚In allen suchen‘ und die Suche beim Tippen: **entspricht HIG**.
- ‚Suchen‘ steht im Mehr-Menü statt als Feld unter dem Titel. Das ist eine bewusste **Abweichung** (Entscheidung des Nutzers, schon in Designrichtlinie 16 festgehalten). Sie bleibt.
- **Auffällig:** ⌘G und ⇧⌘G (nächster bzw. voriger Treffer) fehlen bei uns. Das ist ein neues Verhalten, deshalb gehört es **nicht** in diesen Schritt. Ich frage nach dem Bau einzeln: ‚Ins Backlog übernehmen?‘.

**Betroffene Regeln:**
- Katalog: R-2.3 Suche, R-2.4 iPhone quer 32 px, R-1.8 Ansagen und Namen, R-4.7 ⌘F, R-1.3 Feld mindestens 16 px, R-5.5 Eingabetaste der Liste, R-1.13 und R-1.14 Bean und Schnittstelle.
- HIG-Checkliste 16: Suche.

**Ziel des Schritts:** Aussehen und Verhalten bleiben **genau gleich**. Nur der Ort des Codes ändert sich (aus App und Vorlage in die Bean). Alle vorhandenen Such-Prüfungen müssen unverändert grün bleiben.

## 3. Möglichkeiten der Umsetzung

### a) Eine Bean für beide Formen – Suchzeile **und** Trefferführung (Empfohlen)

**Was sie kann:**
- `AD.createSearchfield(root, { … })` baut die Suchzeile und hält den eigenen Zustand: offen, Suchbegriff, aktueller Treffer.
- Die Bean übernimmt außerdem:
  - Tipp-Pause 0,5 s, danach Sprung zum Treffer direkt unter der Suchzeile.
  - Ansagen ‚N Treffer‘ nach 0,7 s und ‚Treffer 2 von 3‘.
  - Die Anzeige ‚3 von 57‘ bzw. ‚0‘ und gesperrte Pfeile am Anfang und am Ende.
  - Das Löschen mit ⓧ (danach ganz nach oben, Fokus bleibt im Feld).
  - Die Eingabetaste: springt weiter bzw. schließt in der Liste nur die Tastatur.
  - Das Feld behält beim Neuaufbau den Fokus.
- Die App legt **zwei** Exemplare an, eines im Inhalt (mit Trefferführung) und eines in der Liste (ohne Pfeile).

**Schnittstelle (Entwurf, Namen nach Apple `UISearchController` und `UIFindInteraction`):**
- **Eigenschaften:**
  - `placeholder` (‚Suchen‘)
  - `navigator` (ein = ‚3 von 57‘ und ⌃ ⌄; aus = Listen-Form)
  - `hits` (Funktion, gibt die markierten Elemente zurück)
  - `offset` (Funktion, gibt die Höhe über dem Treffer zurück, z. B. den Tabellenkopf; 0)
  - `prefix` (`''` bzw. `'l'`, damit die bisherigen ids wie `#search` und `#lsearch` bleiben)
  - `text` (`''`; setzen übernimmt den Begriff 1:1, für RLB-92)
- **Nur lesen:** `active` · `resultCount` · `highlightedResultIndex` · `words`
- **Methoden:** `html()` · `refresh()` · `present()` · `dismiss()` · `findNext()` · `findPrevious()` · `focus()`
- **Ereignisse:** `input` · `present` · `dismiss`

**Einbau:**
- In `ui.js` kommen ~130 Zeilen dazu.
- Das CSS der Suchzeile wandert unter `.ad-searchfield…` (R-1.13), dazu `mark` und `mark.cur` aus der App.
- App: −~145 Zeilen, Vorlage: −~90 Zeilen.
- Dazu kommen die Katalogdatei `katalog/searchfield.js` und die Zeile in der Liste der AD-Beans (15).
- Gebaut wird als **AppDesign 5.6.0** mit Reiselogbuch 3.64.0, beides Nebenversionen.

**Prüfungen:**
- Neu: ~10 Testfälle (automatisch). Die meisten erweitern `katalog.mjs` (beide Formen im Katalog bedienen) und die vorhandenen Such-Prüfungen in `ablauf.mjs`, die unverändert gegen App und Vorlage laufen.
- Der volle Prüflauf dauert damit etwa **2–4 min länger** (Schätzung).

### b) Bean nur für die Suchzeile – die Trefferführung bleibt in der App

**Was sie kann:**
- Wie a), aber ohne `hits`, `offset`, ‚3 von 57‘, Sprung und Ansage.
- Die App behält `hitMarks`, `showHit`, `scrollUnderBar` und `stepHit`.

**Einbau:**
- In `ui.js` kommen ~80 Zeilen dazu, die App verliert ~105 Zeilen.
- Jede weitere App müsste die Trefferführung selbst bauen. Das widerspricht dem Ziel von APD-142.

**Prüfungen:** ~6 Testfälle (automatisch), etwa +1–2 min (Schätzung).

### c) Zwei Beans: `searchfield` (Feld) und `findnavigator` (Trefferführung)

**Was sie kann:** Wie a), aber getrennt nach Apples Vorbild: `UISearchBar` für das Feld, `UIFindInteraction` für die Trefferführung.

**Einbau:**
- Braucht eine **neue Kennung** `findnavigator`. Die ist nicht bestätigt (APD-142/J-1 sagt ‚eine Bean‘).
- Zwei Katalogdateien, zwei Zeilen in der Liste.
- Mehr Schnittstelle, ohne dass der Nutzer etwas davon hat.

**Prüfungen:** ~14 Testfälle (automatisch), etwa +4–6 min (Schätzung).

**Empfehlung a):**
- Sie erfüllt APD-142/J-1 (eine Bean) und nimmt die ganze Suche aus App und Vorlage.
- Jede weitere App bekommt die Suche mit zwei Aufrufen.

## 4. Wie es weitergeht

Nach deiner Wahl kommen das **Muster** und die **Testfall-Liste** (0 Nr. 1):
- die Schnittstelle im Einzelnen
- der Einbau in App und Vorlage, vorher und nachher
- die Katalogseite
- Bilder: Suchzeile im Inhalt und in der Liste, iPad quer und iPhone quer, vorher und nachher gleich

Danach kommen der Wortlaut für Designrichtlinie 15.2, 15 (Liste) und R-2.3 (0 Nr. 29) und erst dann die Bau-Frage.

## Quellen

- [Apple – UIFindInteraction](https://developer.apple.com/documentation/uikit/uifindinteraction.md)
- [Apple – UIFindSession](https://developer.apple.com/documentation/uikit/uifindsession.md)
- [Apple HIG – Search fields](https://developer.apple.com/design/human-interface-guidelines/search-fields)
- [Apple – Design intuitive search experiences (WWDC26)](https://developer.apple.com/videos/play/wwdc2026/292/)
- Code: ReiseLogBuch `index.html` (`main` `09f9093`), AppDesign `vorlage/index.html`, `v5/ui.js`, `v5/design.css` (`main` `80bb796`)
