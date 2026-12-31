# APD-142 – Bestandsaufnahme `index.html` → Beans auf Stand `v5/` (Sitzung AppDesign 0022)

**Stand 05.12.2026** · Hilfsagent, reine Lese-Analyse – nichts gebaut, keine Prüfung ausgeführt · Grundlage: ReiseLogBuch 3.61.0
(`index.html` Zeile 170, lädt Fassung 5.2.0, Zeile 14 und 163), AppDesign `v5/` (Arbeitsstand, `vorlage/index.html` auf 5.3.0)

## Zusammenfassung

`index.html` hat 2449 Zeilen (`wc -l`), davon `<style>` 135 (Zeilen 15–149) und Skript 2284 (164–2447); sie sind lückenlos in 90 Blöcke
geteilt, `sw.js` (69 Zeilen) in 2 Blöcke. **Nach AppDesign (Bean)** gehören 32 Blöcke mit 653 Zeilen (500 ohne Kommentar- und Leerzeilen),
**unklar** sind 11 Blöcke mit 239 Zeilen (194), **in der App** bleiben 47 Blöcke mit 1527 Zeilen (1212); dazu `sw.js` 62 Zeilen Bean und 7 App
(Zählskript, Abschnitt 0). Der alte Befund U-25 nannte rund 450 Zeilen. Seither hat `v5/` aus U-14 bis U-24 fast nichts übernommen (nur das
ⓧ-Zeichen `FX_SVG` und die Kästen für Ergebnis und Erinnerung über die Bean `notice`). Die App ist seit 3.57.9 (20.11.2026) um 311 Zeilen
gewachsen (2138 → 2449), vor allem in Blöcken, die nach AppDesign gehören (266 von 641 neuen oder geänderten Zeilen, `git blame`).
Vorschlag: APD-142/J-1 bleibt, nach der Suchzeile kommt neu `scrollanchor` (`sideRestore`) als 3. Schritt; die Schritte 1 bis 3 bekommen
Priorität 1, weil APD-147 (eine Bean nur einmal prüfen) darauf aufbaut.

## 0. Zählweise und Quellen

- **Einteilung:** **Bean** = gehört nach AppDesign, weil jede weitere App es gleich bräuchte – als neue AD-Bean (R-1.13), als neue Eigenschaft
  oder Methode einer bestehenden, als CSS dazu in `design.css` oder bei Kleinem als Name in `schnittstelle.json`. **App** = Inhalt, Daten,
  Fachlogik oder Konfiguration der App, auch die gewollte Schnittstelle (`navRegister`, `searchRegister`, `createSync({…})`). **unklar** =
  allgemein beschrieben, aber nicht sicher in jeder App gebraucht, oder gemischt; braucht eine Entscheidung.
- **Belege für ‚jede App bräuchte es‘:** die Designrichtlinie schreibt es allgemein vor (Abschnitt und Regel in der Spalte Begründung), und/oder
  `vorlage/index.html` (die Vorlage jeder neuen App und Prüfseite der Bausteine) enthält denselben Code noch einmal. `werkzeug/apps.json`
  kennt nur eine App (`reiselogbuch`).
- **Zeilen:** `Umfang` = Zeilen des Blocks; `Code` = ohne Leer- und Kommentarzeilen; `neu` = Zeilen, die seit 3.57.9 (Commit `cf448d3`,
  20.11.2026, Grenze des flachen Klons) neu oder geändert sind. Gezählt mit einem Skript im Notizordner (Blockgrenzen von Hand, Prüfung
  ‚lückenlos‘ im Skript; `git blame -l` für `neu`). Der alte Befund galt für 3.56.3 (17.11.); diese Fassung liegt nicht mehr im Klon
  (`git log`: ältester Commit 20.11.2026), darum ist `neu` auf 3.57.9 bezogen.
- **Kennungen:** Vorschläge nach R-1.13 (englisch, Vorbild Web-Plattform, dann Apple); sie stehen erst nach Entscheidung des Nutzers fest.
  Jede neue Bean braucht laut R-1.13 einen Eintrag in der Liste (Designrichtlinie 15) und `katalog/<kennung>.js`.
- **Nicht gezählt:** das HTML-Gerüst (Zeilen 1–14, 150–163, 2448–2449, zusammen 30 Zeilen) – Hinweis am Ende von Abschnitt 1.

## 1. Tabelle je Block

Spalten: Nr. · Stelle (Zeilen) · Umfang / Code / neu · was · Einteilung · Begründung · welche Bean · alt (APD-135/U-n).

### 1.1 `<style>` (Zeilen 15–149)

| Nr. | Stelle | Umfang / Code / neu | was | Einteilung | Begründung | welche Bean | alt |
|---|---|---|---|---|---|---|---|
| B-1 | 15–22 | 8 / 6 / 0 | `<style>`, Kopfkommentar, `.meta`, `.avg`, `.progress` | App | Reisedaten und Statistik als `dl`, Fortschrittszeile – Inhalt der App | – | – |
| B-2 | 23–36 | 14 / 12 / 0 | Grundgestalt der Tabelle: `.table-wrap`, `table.days` Linien, haftender Kopf mit `--kopf-verlauf`, Zebra, Hover, `.gap`, `.on` | unklar | 15.13 hat in `design.css` keine Grundgestalt (dort nur `.table-wrap > .leer`, Zeile 314); die Vorlage zeigt keine Tabelle (`.ilist`) – nicht sicher, dass jede App eine Tabelle im Inhalt hat | wenn ja: Grundgestalt 15.13 in `design.css` (keine Bean nötig) | U-24 (teils) |
| B-3 | 37–44 | 8 / 7 / 0 | `td.day`, `.wx`, `.tag` (heute, fehlt), `td.quarter a` | App | Tageszelle, Wetter, Marken der App | – | – |
| B-4 | 45–54 | 10 / 6 / 0 | hängender Einzug `.ln` (Zeichen + Text), Umbruch in `table.days`, Spaltenköpfe ohne Umbruch | unklar | R-6.3 gilt allgemein, `design.css` 165 kennt `.ln .t` schon; der Aufbau `.ln > .m + .t` stammt aus der App und steht noch einmal in `OUTPUT_CSS` (2066–2069) | wenn ja: CSS in `design.css` und `outputCss` | U-24 (teils) |
| B-5 | 55–57 | 3 / 2 / 0 | `mark`, `mark.cur` (Treffer gelb, aktueller hellorange) | Bean | Gegenstück zu `AD.markWords` (ui.js), die Farben `--mark`, `--mark-cur` stehen schon in `design.css` 43–45, die Regel für `mark` nicht (`grep 'mark[ .{,]'` ohne Treffer) | `searchfield` (CSS der Bean) | U-24 (ja) |
| B-6 | 58–73 | 16 / 13 / 0 | `.fazit-box`, `.kosten`, `#kosten`/`#fPrice`, `.qprice`, `.table-wrap.fit`, `table.days.static`, `.num`/`.nw`, Links ohne Unterstrich | App | Felder und Tabellen der App; die Breite der Betragsfelder (62) geht mit `decimal` (B-30) | – | – |
| B-7 | 74–79 | 6 / 2 / 0 | Antippfläche 44 px für Links im Text (`.ln.q a`, `#qHint a`) | unklar | R-3.1 gilt allgemein, die Selektoren sind aber die der App; eine allgemeine Regel für jeden Link im Text würde fremde Layouts ändern (**Vermutung**) | wenn ja: Klasse in `design.css` | U-24 (ja) |
| B-8 | 80–108 | 29 / 19 / 1 | Tage als Kästen, iPhone- und `ts-um`-Anpassungen, `.qrow` | App | Darstellung der Tage und Felder der App | – | – |
| B-9 | 109–114 | 6 / 4 / 0 | `.dlg-body.preview` (Vorschau hell, wischen, 960 px) | Bean | gleich `.dlg-body.sync-preview` in `design.css` 625–627 (dort 760 px, Zeile 626) – R-6.4 gilt für jede Vorschau | `quicklook` | U-24 (ja) |
| B-10 | 115–122 | 8 / 7 / 0 | `#printout`, `@media print` | Bean | Zeilen 116, 120, 121 doppelt zu `design.css` 632–637 (`body > *:not(#printout)`); eigen nur `@page { size: A4 landscape }` (118) und `body.docked` (119). **Zu klären:** Designrichtlinie 10, Zeile 370, verlangt ‚PDF im Hochformat‘ | `quicklook` (Eigenschaft für die Seite, z. B. `page`) | U-24 (ja) |
| B-11 | 123–149 | 27 / 21 / 26 | Sperre (RLB-125): Schloss vor dem Titel, Hinweisleiste `.lockbar`/`.lockinfo`, `.lockcap`, Vorschau als Seite `.lockpage` | unklar | gemischt: Schloss und Sperre gehören der App; die Hinweisleiste hat dieselbe Gestalt und dieselben festen Farben wie `.ad-recentlydeleted-notice` (`design.css` 607–608: `#fff7ea`, `#f3d7a6`, dunkel `#2b2112`, `#5e4519`); die Vorschau-Seite gleicht B-9 | Hinweisleiste: Eigenschaft der Bean `notice` (z. B. Gestalt ‚Leiste‘ mit Symbol und x); Vorschau-Seite: `quicklook` | neu |

### 1.2 Skript (Zeilen 164–2447)

| Nr. | Stelle | Umfang / Code / neu | was | Einteilung | Begründung | welche Bean | alt |
|---|---|---|---|---|---|---|---|
| B-12 | 164–171 | 8 / 4 / 2 | Skriptbeginn, `APP_VERSION`, `APP_BUILT` | App | Werte der App (setzt das Veröffentlichungsskript) | – | – |
| B-13 | 172–182 | 11 / 9 / 3 | Versionsprüfung `AD_NEEDED`, `adLoaded`, Hinweis ‚Neue Version wird geladen‘ | Bean | fast wörtlich in `vorlage/index.html` 40–50; eigen sind nur App-Name, Version und der Zusatz zum Schließen (R-10.3) | neu `application` | U-14 (ja) |
| B-14 | 183–221 | 39 / 35 / 0 | Bezüge auf Elemente, Speicher-Schlüssel, Wochentage, Wetter, Reisemittel, Smileys, Vorschläge, `AUTOSAVE_MS` | App | Daten und Begriffe der App (Wochentage siehe Abschnitt 3, APD-70) | – | – |
| B-15 | 222–225 | 4 / 1 / 0 | `onDialogOpen()` (automatisches Speichern beenden) | App | Haken der App; **Befund:** ui.js ruft ihn als **globalen** Namen (ui.js 8, 2220) – Rest der alten Schnittstelle neben `AD` (R-1.14) | später Ereignis von `presentation` (**Vermutung**) | U-23 (nein) |
| B-16 | 226–248 | 23 / 13 / 9 | `createSync({…})` mit `nouns`, `labels`, `values`, Kurzformen | App | gewollte Schnittstelle; Begriffe siehe Abschnitt 3 | – | U-23 (nein) |
| B-17 | 249–258 | 10 / 7 / 0 | `SYNC_STAMPS`, `syncStamps`, `restoreStamps` (RLB-118: Zeitstempel nach ‚Änderungen verwerfen‘ zurück) | Bean | die App kennt innere Felder von `createSync` (`metaAt`, `changedAt`, `changedOn`) – R-1.13: keine inneren Namen; jede App mit automatischem Speichern und Abgleich braucht es | `createSync`: neue Methoden (z. B. `stamps(item)`, `restoreStamps(item, stamps)`) | – (im alten Befund nicht genannt) |
| B-18 | 259–306 | 48 / 41 / 5 | `nurEmoji`, `normalize` | App | Datenbeschreibung der App; die Zeilen 282–285 (`settings.appearance`) beschreiben aber einen Wert, den ui.js liest (ui.js 578) – Abschnitt 3 | – | – |
| B-19 | 307–328 | 22 / 19 / 1 | `load`, `save` mit Meldung ‚Speichern fehlgeschlagen‘, `db`, `lastSnap` | Bean | in der Vorlage gleich (73–81, gleiche Meldung); ui.js braucht `save()` als globalen Haken (ui.js 7, 587, 594) | neu `storage` (Vorbild Web Storage, `navigator.storage`) | U-23 (teils) |
| B-20 | 329–346 | 18 / 15 / 18 | `AD.createRecentlydeleted({…})` und Hörer | App | Konfiguration einer bestehenden Bean | – | neu |
| B-21 | 347–362 | 16 / 12 / 0 | Zustand der Ansicht (`currentTripId`, Suche, Liste, `sideOpen` …) | App | Zustand; die Such- und Seitenleisten-Variablen fallen mit `searchfield` und `splitview` weg | – | – |
| B-22 | 363–413 | 51 / 46 / 0 | Datum: `parseISO` … `fullDate`, `tripDays`, `nowStamp` | unklar | nicht jede App rechnet mit Tagen; `nowStamp` (406–413) formatiert wie ui.js `reportName` (1918) und `whenText` – doppelt; R-10.7 gilt allgemein, APD-70 will `Intl` | wenn ja: Hilfsnamen in `schnittstelle.json` | – |
| B-23 | 414–444 | 31 / 22 / 1 | Reisen: `getTrip`, `uid`, `pickStartTrip`, Überschneidung, Reisemittel | App | Fachlogik | – | – |
| B-24 | 445–520 | 76 / 52 / 2 | Tage: Quartier, Spalten, erfasst, Starttag, Suchtext, `hitCount` | App | Fachlogik (nutzt `AD.findsAll`/`findsAny`) | – | – |
| B-25 | 521–640 | 120 / 82 / 6 | Textformatierung mit hängendem Einzug, Maps-Links, `highlight`, `linesHtml` | App | Inhalt der App | – | – |
| B-26 | 641–669 | 29 / 23 / 0 | Smiley-Zähler `quickMoods`, `countMoods` | unklar | Designrichtlinie 8 (Zeilen 328–332) beschreibt Sortierung nach Häufigkeit, Entfernen, Zurücksetzen allgemein; G-9 (Zeile 1445) prüft es nur in der App; nicht jede App hat Smiley-Felder | wenn ja: neue Bean (Vorschlag `emojibar`, ohne direktes Vorbild) | – |
| B-27 | 670–677 | 8 / 4 / 0 | `mapsUrl` | App | Fachlogik | – | – |
| B-28 | 678–692 | 15 / 9 / 1 | `appendLine` (Vorschlag als neue Zeile, Feld rollt mit) | unklar | Verhalten nach R-4.5 und APD-126/W-4 allgemein, gebraucht nur bei Vorschlags-Chips | – | – |
| B-29 | 693–705 | 13 / 10 / 1 | `dateBox`, `fitDate` (Datumsfeld so breit wie das Datum) | unklar | CSS `.datebox` steht schon in `design.css` 270–273, die Breitenmessung nicht; Feldart nach APD-136 möglich | wenn ja: Feldart auf `field` (APD-136) | – |
| B-30 | 706–714 | 9 / 7 / 0 | `fitMoney` | Bean | entschieden in APD-136: Kilometer, Preis, Gesamtausgaben als Bean `decimal` mit `breiteAnpassen` | `decimal` (APD-136) | – |
| B-31 | 715–736 | 22 / 19 / 1 | `insertEmoji` | unklar | wie B-26 (Designrichtlinie 8: ‚angehängt, wenn der Cursor in einer leeren Zeile …‘) | wie B-26 | – |
| B-32 | 737–789 | 53 / 44 / 5 | `render` (iPad) bis zum Aufbau: Weiche, Daten, Zeilen der Tabelle | App | Inhalt | – | – |
| B-33 | 790–800 | 11 / 11 / 3 | Kopfzeile iPad (`.nb > .nb1`, panel-left, Titel, Kapsel Teilen + Mehr, Suchzeile) | Bean | 15.3 schreibt den Aufbau vor; dieselbe Kopfzeile baut die App fünfmal (B-33, B-42, B-45, B-49, 1252), die Vorlage zweimal (125–128, 154) | neu `navigationbar` (Vorbild Apple `UINavigationBar`; rechts `commands.toolbar`, ui.js 4289) | U-22 (teils) |
| B-34 | 801–858 | 58 / 50 / 6 | `render` Rest: Inhalt, Wechsel Tabelle ↔ Kästen (837–841), `updateBar` und `--bar-h` (845–846), Bindungen | App | Inhalt; `--bar-h` misst jede App gleich (siehe B-88) | – | – |
| B-35 | 859–869 | 11 / 10 / 0 | `progressText` | App | Text der App | – | – |
| B-36 | 870–926 | 57 / 44 / 8 | Suchzeile im Inhalt: `searchRowHtml`, `openTripSearch`, `closeTripSearch`, `bindSearch` | Bean | 15.2, R-2.3; in der Vorlage fast gleich (338–402); ⓧ kommt schon aus `AD.FX_SVG`, x aus `AD.searchCancelHtml` | neu `searchfield` (Vorbild Apple *search field* mit Find-Navigator `UIFindInteraction`; Web `<input type=search>`) | U-16 (ja) |
| B-37 | 927–935 | 9 / 7 / 3 | `leerTage`, `bindTripEnd` | App | Texte und Bindungen der App | – | – |
| B-38 | 936–951 | 16 / 14 / 2 | `bindMoney` (Tausenderpunkt, Komma, ‚,00‘) | Bean | APD-136 (`decimal`, Eigenschaften `stellen`, `tausender`, `ergaenzen`) | `decimal` | – |
| B-39 | 952–962 | 11 / 9 / 2 | `fazitHtml` | App | Inhalt | – | – |
| B-40 | 963–987 | 25 / 15 / 25 | Sperren: `setLock`, `setLockFromList`, `activateFromList` | App | Fachfunktion RLB-125 | – | neu |
| B-41 | 988–997 | 10 / 7 / 10 | `renderLocked` Anfang | App | Inhalt | – | neu |
| B-42 | 998–1014 | 17 / 17 / 17 | Kopfzeile ‚gesperrt‘ (iPhone `.pnav` und iPad `.nb`, Kapsel PDF + Teilen) | Bean | Kopie der Kopfzeile (wie B-33) | `navigationbar` | neu |
| B-43 | 1015–1039 | 25 / 24 / 25 | Sperr-Hinweis, Vorschau als Seite, Bindungen, `--bar-h` | App | Inhalt der Sperre; die Vorschau-Seite (1019–1028) siehe B-11 | – | neu |
| B-44 | 1040–1049 | 10 / 8 / 10 | `renderDeleted` Anfang | App | Inhalt | – | neu |
| B-45 | 1050–1060 | 11 / 11 / 11 | Kopfzeile ‚Zuletzt gelöscht‘ | Bean | Kopie der Kopfzeile | `navigationbar` | neu |
| B-46 | 1061–1073 | 13 / 13 / 13 | Hinweis der Bean, Vorschau, Bindungen, `--bar-h` | App | Einbindung von `recentlydeleted` | – | neu |
| B-47 | 1074–1105 | 32 / 29 / 32 | `afterDeletedChange`, `openDeletedView`, `closeDeletedView`, `renderDeletedSide` | App | Einbindung von `recentlydeleted`; `renderDeletedSide` wiederholt Teile von B-61 (Backup-Kachel, ausblenden, langes Drücken, `--side-w`, `keepSideScroll`) | – | neu |
| B-48 | 1106–1139 | 34 / 27 / 4 | `renderPhone` Anfang (Startliste, Weiche) | App | Inhalt | – | – |
| B-49 | 1140–1148 | 9 / 9 / 4 | Kopfzeile iPhone | Bean | Kopie der Kopfzeile | `navigationbar` | U-22 (teils) |
| B-50 | 1149–1173 | 25 / 24 / 7 | `renderPhone` Rest | App | Inhalt | – | – |
| B-51 | 1174–1194 | 21 / 18 / 1 | `dayBoxesHtml` | App | Inhalt | – | – |
| B-52 | 1195–1196 | 2 / 1 / 0 | `isAx()` liest `html.ts-ax` | Bean | den Zustand setzt ui.js (Textgröße, ui.js 2724, 2750) | Name in `schnittstelle.json` (Vorschlag `isAccessibilitySize`, Vorbild Apple `isAccessibilityCategory`) | U-23 (ja) |
| B-53 | 1197–1205 | 9 / 5 / 1 | `phoneStaysHtml` | App | Inhalt | – | – |
| B-54 | 1206–1242 | 37 / 30 / 4 | Trefferführung: `hitMarks`, `showHit`, `scrollUnderBar`, `stepHit`, `ansageTreffer` | Bean | 15.2 (‚3 von 57‘, ⌃ ⌄, Ansage nach 0,7 s, R-1.8); in der Vorlage gleich (362–382) | `searchfield` (Eigenschaft für die Treffer-Elemente) | zu U-16 (damals nicht gezählt) |
| B-55 | 1243–1258 | 16 / 14 / 4 | leerer Zustand ohne Reiselogbuch, `renderEmpty` (darin 1 Zeile Kopfzeile, 1252) | App | Text und Ablauf der App | – | – |
| B-56 | 1259–1277 | 19 / 15 / 3 | `showTrip` | App | Ablauf der App | – | – |
| B-57 | 1278–1299 | 22 / 12 / 9 | Seitenleiste ein/aus: `isWide`, `sideOver`, `sideFest`, `sideVisible`, `sideToggleHtml`, `toggleSide`, `bindSideToggle` | Bean | 15.4, R-8.1; in der Vorlage gleich (171–182). **Befund:** `sideOver` ist immer falsch (`isWide = () => !AD.isPhone()`, 1283–1284; Kommentar ‚seit 3.43.0 nie‘) | neu `splitview` (Vorbild Apple `UISplitViewController`, SwiftUI `NavigationSplitView`) | U-15 (teils) |
| B-58 | 1300–1315 | 16 / 9 / 3 | Zähler-Texte, `tripState`, Backup-Texte, `onDayChange` | App | Texte der App (Einzahl/Mehrzahl, Abschnitt 3) | – | U-15 (teils) |
| B-59 | 1316–1335 | 20 / 19 / 3 | `renderSide` Rahmen: Startliste am iPhone (`.page`), `docked`, Abdunkelung | Bean | 15.4; in der Vorlage gleich (184–191) | `splitview` | U-15 (teils) |
| B-60 | 1336–1354 | 19 / 16 / 6 | `renderSide` Inhalt: Sortierung, Suche, Jahresköpfe, Kopf (Titel, Anzahl, plus, Mehr, panel-left), Kacheln, leerer Zustand, Backup-Kachel | unklar | gemischt: Kopf, leerer Zustand und Fuß schreibt 15.4 vor, die Kachel (Titel, Datum, Zustand, Schloss) gehört der App | `splitview` mit Eigenschaften für Titel, Anzahl und Kachel (Vorschlag) | U-15 (teils) |
| B-61 | 1355–1369 | 15 / 13 / 5 | `renderSide` Bindungen: plus, Mehr, ausblenden, Backup-Kachel, langes Drücken → Kontextmenü, Tippen → `navPush`, `--side-w`, `keepSideScroll` | Bean | in der Vorlage gleich (206–216) | `splitview` | U-15 (teils) |
| B-62 | 1370–1417 | 48 / 38 / 6 | Suche in der Liste: `listSearchHtml`, `openListSearch`, `closeListSearch`, `bindListSearch` | Bean | 15.2, R-2.3; in der Vorlage gleich (403–429) – zweite Form derselben Suchzeile (ohne Pfeile) | `searchfield` (Eigenschaft: mit/ohne Treffer-Navigation) | U-16 (ja) |
| B-63 | 1418–1501 | 84 / 57 / 76 | Rollstand der Liste: `keepSideScroll`, `sideTopNote`, `sideTopHold`, `sideFollowInView`, `sideRowInView`, `sideMenuRow`, Drehen-Erkennung `sideTurning` | Bean | R-8.1; Safari kennt keine Rollverankerung (Kommentar 1424–1425); die Drehen-Erkennung (1437, ‚> 150 px‘) gleicht ui.js `keepTurned` (ui.js 2639) – Abschnitt 4 | neu `scrollanchor` | U-15 (`keepSideScroll`, damals 18 Zeilen) |
| B-64 | 1502–1521 | 20 / 15 / 7 | Mehr-Menü der Seitenleiste: Suchen, Backup, Darstellung, Messmodus, Versionszeile, Hinweis zum Speicher | Bean | Einträge und Reihenfolge schreiben R-1.2, R-1.6, R-9.1 vor; die Vorlage setzt es gleich zusammen (223–235); eigen sind nur Selektoren des Messmodus und Texte | `splitview` (Standard-Menü), Versionszeile und Speicherhinweis aus `application`/`storage` | U-17 (teils) |
| B-65 | 1522–1537 | 16 / 13 / 4 | Mehr-Menü der Hauptansicht | App | Inhalt; Umstellung auf die bestehende Bean `commands` (ui.js 4222–4325) möglich, verschiebt keinen Code | – | – |
| B-66 | 1538–1567 | 30 / 17 / 22 | `tripActions`, `tripContextMenu`, `deleteTrip` | App | Aktionen der App (wie `commands`, siehe B-65) | – | – |
| B-67 | 1568–1581 | 14 / 10 / 2 | Teilen-Menü (Vorschau, HTML, PDF) | App | Inhalt; die drei Wege selbst gehören zu `quicklook` | – | – |
| B-68 | 1582–1586 | 5 / 4 / 4 | ‚Nach oben / Ans Ende‘: Icons und `fabTop`/`fabEnd` | Bean | 15.1; in der Vorlage gleich (483–486) | keine neue Bean: ui.js belegt `#toTop`/`#toEnd` selbst | U-20 (teils) |
| B-69 | 1587–1600 | 14 / 11 / 7 | `AD.navRegister({…})` | App | gewollte Schnittstelle (ändert sich mit `splitview`) | – | U-23 (nein) |
| B-70 | 1601–1602 | 2 / 1 / 1 | `AD.createSwipeactions(…)` | App | Konfiguration einer bestehenden Bean | – | – |
| B-71 | 1603–1612 | 10 / 7 / 3 | `AD.searchRegister(…)` | App | gewollte Schnittstelle | – | U-23 (nein) |
| B-72 | 1613–1618 | 6 / 2 / 0 | `MOOD_HINT`, `micHint` | App | Texte der App | – | – |
| B-73 | 1619–1651 | 33 / 30 / 6 | `mountMoodRow` (Smiley-Leiste: Einfügen, Entfernen, Zurücksetzen) | unklar | wie B-26 (15.12, Designrichtlinie 8) | wie B-26 | – |
| B-74 | 1652–1810 | 159 / 137 / 37 | Fenster ‚Reiselogbuch einstellen‘ | App | Felder der App; das Pflichtfeld-Muster (`checks`, `touched`, `validate`, 1711–1750) steht ähnlich in der Vorlage (`angefasst`, 301–309) → Grund-Bean `field` (APD-136) | – | – |
| B-75 | 1811–2006 | 196 / 173 / 34 | Fenster ‚Tag erfassen‘ mit automatischem Speichern | App | Felder der App; Kilometerfeld → `decimal` | – | – |
| B-76 | 2007–2052 | 46 / 41 / 9 | Fenster ‚Fazit‘ | App | Inhalt | – | – |
| B-77 | 2053–2077 | 25 / 18 / 1 | `outputName`, `OUTPUT_CSS` | App | Inhalt der Ausgabe; darin Kopien: `body`-Schrift (2065) wie `outputCss` (ui.js 1472), `.rt .ln` wie B-4, Linkfarbe `#1a5fb4` (2071) – Abschnitt 3 | – | – |
| B-78 | 2078–2216 | 139 / 116 / 11 | Statistik, Quartiere, `outputBody` | App | Inhalt der Ausgabe | – | – |
| B-79 | 2217–2230 | 14 / 9 / 2 | `outputDocument`, `backupFile` | App | Inhalt; die Hülle eines HTML-Dokuments baut ui.js im Abgleichbericht noch einmal (1940) | – | – |
| B-80 | 2231–2248 | 18 / 15 / 7 | `openPreview` (Vorschaufenster mit PDF und Teilen) | Bean | R-6.4, Designrichtlinie 7 und 10; ui.js baut dasselbe Fenster für den Abgleichbericht (`openReport`, 1920–1949) | neu `quicklook` (Vorbild Apple Quick Look `QLPreviewController`) | U-19 (teils) |
| B-81 | 2249–2264 | 16 / 12 / 9 | `nextOutput`, `countOutput`, `exportHtml` | Bean | Zähler je Eintrag und Dateiname nach Designrichtlinie 10 (‚fortlaufender Zähler je Eintrag‘); ‚Vorschau erhöht keinen Zähler‘ | `quicklook` | – |
| B-82 | 2265–2286 | 22 / 18 / 10 | `exportPdf` über `#printout`, Seitentitel, `afterprint` | Bean | zweite Kopie in ui.js `openReport` (1925–1937) | `quicklook` | U-19 (teils) |
| B-83 | 2287–2311 | 25 / 14 / 22 | `fromPreview`, `outputSource`, `showOutputResult` (Ergebnis + Backup-Erinnerung) | Bean | Designrichtlinie 10: Ergebnis ‚auf jedem Weg im Hinweisfenster‘ und ‚Nach einer Ausgabe erinnert das Ergebnisfenster an ein Backup‘ (Zeilen 363–364, 382) | `quicklook` (Ergebnis) und `backup` (Erinnerung) | U-18 (ja) |
| B-84 | 2312–2343 | 32 / 23 / 17 | `showBackupReminder`, `saveBackup` | Bean | 15.19, R-9.1; in der Vorlage gleich (433–446) | neu `backup` (ohne direktes Vorbild, nach der Aufgabe) | U-18 (ja) |
| B-85 | 2344–2382 | 39 / 30 / 10 | Backup laden: `readBackup` → `sync.ask` → Abgleichen/Ersetzen → Gerätewerte behalten → `showResult` | Bean | 15.19, R-9.2; in der Vorlage gleich (447–477); eigen nur `normalize`, `lastTrip`, `pickStartTrip` | `backup` | U-18 (ja) |
| B-86 | 2383–2394 | 12 / 8 / 1 | Start: `applyTheme`, `scrollRestoration`, `navigator.storage.persist` | Bean | in der Vorlage gleich (506–510) | `application` (Start) und `storage` (`persist`) | U-20 (teils) |
| B-87 | 2395–2401 | 7 / 3 / 1 | Startansicht (`sideOpen`, `showTrip(pickStartTrip())`, Startliste am iPhone) | App | Wahl des Starteintrags gehört der App (R-7.2 allgemein) | – | U-20 (teils) |
| B-88 | 2402–2428 | 27 / 17 / 14 | `resize`: Neuaufbau bei Wechsel `isPhone`/`isWide`/`isAx`/`compactWidth`, `--bar-h`, `--side-w`, Drehen-Merker, `sideRestore` | Bean | `design.css` liest `--bar-h` (1×) und `--side-w` (3×), gesetzt werden sie nur von der App (7 Stellen) und der Vorlage (4); die Bedingungen kennt ui.js selbst | verteilt: `navigationbar` (`--bar-h`), `splitview` (`--side-w`, R-8.1), `scrollanchor` (Drehen), Ereignis für den Neuaufbau | U-20 (teils) |
| B-89 | 2429–2442 | 14 / 9 / 13 | `sideRestore` und `ResizeObserver` auf `#side` (RLB-130) | Bean | Designrichtlinie 13 (Zeile 469): feste Elemente bekommen ihre neue Größe erst nach `resize` – gilt für jede App mit Seitenleiste | `scrollanchor` | neu |
| B-90 | 2443–2447 | 5 / 4 / 0 | Service Worker anmelden, `</script>` | Bean | in jeder App gleich; Gegenstück zu B-92 | `application` | U-20 (teils) |

### 1.3 `sw.js` (69 Zeilen)

| Nr. | Stelle | Umfang / Code / neu | was | Einteilung | Begründung | welche Bean | alt |
|---|---|---|---|---|---|---|---|
| B-91 | 1–7 | 7 / 2 / 2 | `CACHE`, `FILES` (mit Pfad der Fassung) | App | eigen je App und Version | – | U-21 |
| B-92 | 8–69 | 62 / 48 / 0 | Frist 3 s, `install`/`activate`, Netzprotokoll `{ netz }`, `fetch` (Fassung zuerst aus dem Speicher) | Bean | gleich für jede App; das Netzprotokoll ist das Gegenstück zum Offline-Baustein in ui.js (1540–1633) | keine AD-Bean in ui.js, sondern eigene Datei der Fassung (Vorschlag `serviceworker.js`, Vorbild Web Service Worker, über `importScripts`) – **Vermutung** wie U-21: vorher Safari, Bereich des Service Workers und offline prüfen | U-21 (ja) |

**HTML-Gerüst (nicht gezählt):** Kopf 1–14 (Meta, Manifest, Titel, `design.css`) und `body` 150–163 (`#side`, `#app`, `.fab` mit `#toTop`/`#toEnd`,
`#printout`, `#dlg`, `#msg`, `#importFile`, `ui.js`) sind gleich aufgebaut wie `vorlage/index.html` 1–33 (dort ohne Manifest, Icon und `#printout`). **unklar:** ui.js
legt `#printout` im Abgleichbericht schon selbst an, wenn es fehlt (ui.js 1927–1928); ebenso könnte es `.fab`, `#importFile`, `#dlg`, `#msg` anlegen.

### 1.4 Summen

| | Blöcke | Zeilen | davon Code | neu seit 3.57.9 |
|---|---|---|---|---|
| **Bean** (`index.html`) | 32 | 653 (Style 17, Skript 636) | 500 | 266 (zusammen mit unklar und App: 641) |
| **unklar** (`index.html`) | 11 | 239 (Style 57, Skript 182) | 194 | 41 |
| **App** (`index.html`) | 47 | 1527 (Style 61, Skript 1466) | 1212 | 334 |
| `index.html` zusammen | 90 | 2419 (+ 30 HTML = 2449) | 1906 | 641 |
| **Bean** (`sw.js`) | 1 | 62 | 48 | 0 |
| **App** (`sw.js`) | 1 | 7 | 2 | 2 |

Je vorgeschlagener Bean (`index.html`, Zeilen): `searchfield` 145 (B-5, 36, 54, 62) · `scrollanchor` 98 (B-63, 89) · `splitview` 77 (B-57, 59,
61, 64) · `backup` 71 (B-84, 85) · `quicklook` 70 (B-9, 10, 80, 81, 82) · `navigationbar` 48 (B-33, 42, 45, 49) · verteilt 27 (B-88) ·
`quicklook`/`backup` 25 (B-83) · `decimal` 25 (B-30, 38) · `storage` 22 (B-19) · `application` 16 (B-13, 90) · `application`/`storage` 12
(B-86) · `createSync` 10 (B-17) · `fab` in ui.js 5 (B-68) · Name `isAccessibilitySize` 2 (B-52). Unklar: Smiley-Leiste 84 (B-26, 31, 73) ·
Datum 51 (B-22) · Sperre-CSS 27 (B-11) · Inhalt der Liste 19 (B-60) · `appendLine` 15 (B-28) · Tabelle 14 (B-2) · Datumsfeld 13 (B-29) ·
Einzug 10 (B-4) · Links 44 px 6 (B-7).

## 2. Vergleich mit U-25 (alter Befund 17.11.2026, ReiseLogBuch 3.56.3, AppDesign 4.59.3)

### 2.1 Je alter Nummer

| alt | damals (Zeilen) | heute (Blöcke, Zeilen) | in `v5/` übernommen? |
|---|---|---|---|
| U-14 Versionsprüfung | 11 | B-13: 11 | nein – unverändert in App und Vorlage |
| U-15 Seitenleiste | 98 | B-57, 58, 59, 60, 61, 63, 89: 190 | teils: Wischaktionen (`swipeactions`, ui.js 3057ff., 4.60.0), hervorgehobene Quelle (`sourcehighlight`, ui.js 1389–1450, 4.67.0, ersetzt `hold`/`markOpener` – 24 Stellen `AD.sourcehighlight` in der App); der Rollstand der Liste wuchs von 18 auf 98 Zeilen (RLB-128, 129, 130; 89 Zeilen davon neu oder geändert) |
| U-16 Suchzeilen | 95 | B-36, 62 (105) + Trefferführung B-54 (37) + CSS B-5 (3): 145 | teils: ⓧ als `AD.FX_SVG` (ui.js 347–348, seit 4.64.0, APD-135/B-4.2; die Kopien in der App sind weg); `searchCancelHtml` (3383) gab es schon als `sucheBeendenHtml` |
| U-17 Mehr-Menü | 16 | B-64: 20 | nein (Teile wie `backupMenuEntries`, `appearanceMenuItem`, `measureMenuItems` gab es schon, nur umbenannt) |
| U-18 Backup-Ablauf | 70 | B-83, 84, 85: 96 | teils: Ergebnis und Erinnerung als Bean `notice` (ui.js 2059–2094, 4.70.0) und Hinweisfenster `alert` (ui.js 1957–2058); der Ablauf selbst nicht |
| U-19 Ausgabe/PDF | 41 | B-80, 81, 82: 56 (+ CSS B-9, 10: 14) | nein – `openReport` in ui.js (1920–1949) ist weiter eine zweite Kopie |
| U-20 Start und Umgebung | 39 | B-68, 86, 87, 88, 90: 56 | nein – der `resize`-Hörer wuchs von 14 auf 27 Zeilen (RLB-128, 129) |
| U-21 `sw.js` | 69 | B-91, 92: 69 | nein – geändert nur Versionsangaben (2 Zeilen neu) |
| U-22 Kopfzeile | 22 (3 Kopien) | B-33, 42, 45, 49: 48 (+1 Zeile in B-55; 5 Kopien) | nein – `commands.toolbar` (ui.js 4289–4316, 5.0.0) gibt es, die App nutzt es nicht (`grep createCommands` ohne Treffer) |
| U-23 Kleineres | 59 | B-15, 16, 19, 52, 69, 71: 75 | nur Umbenennung (Namensraum `AD`, APD-145); `onDialogOpen`, `db`, `save()`, `render()` liest ui.js weiter global (ui.js 7–8, 578, 594, 2220) |
| U-24 CSS | ~40 von 108 | Bean 17, unklar 57 von 135 | teils: Druck stand damals schon in `design.css` (heute 632–637) – die Kopie in der App (116, 120, 121) ist geblieben |

### 2.2 Was in `v5/` seit dem 17.11. dazukam (Bezug zu APD-142)

- Namensraum `AD` und englische Namen (5.0.0, APD-145; ui.js 4436ff.): die App nutzt 67 Namen an 330 Stellen
  (`grep -o 'AD\.[A-Za-z_]*' index.html`), `schnittstelle.json` erlaubt 74.
- Beans seit 17.11.: `swipeactions` (4.60.0), `alert` (4.64.0), `sourcehighlight` (4.67.0), `notice` (4.70.0), `recentlydeleted` (4.71.0),
  `presentation` und `commands` (5.0.0) – Liste in Designrichtlinie 15. Für U-14 bis U-24 haben davon nur `notice` (U-18) und
  `sourcehighlight` (Markierung in U-15, U-18, U-19) Code aus der App übernommen; `presentation` und `commands` wären die Grundlage für
  Kopfzeile und Menüs (B-33 …, B-65), sind in der App aber nicht eingebunden.

### 2.3 Was in `index.html` neu dazukam (nicht im alten Befund)

- **RLB-125 Sperre** (3.58.x): B-11, 40–43 – zusammen 104 Zeilen, davon die Kopfzeile B-42 (17) Bean, die Hinweisleiste in B-11 unklar.
- **RLB-126 Zuletzt gelöscht** (3.59.0): B-20, 44–47 – 84 Zeilen, Einbindung der Bean `recentlydeleted`, davon Kopfzeile B-45 (11) Bean.
- **RLB-128 bis RLB-130 Rollstand der Liste** (3.59.1–3.59.3): B-63 und B-89 (98 Zeilen, 89 neu oder geändert) und Teile von B-88.
- **RLB-132** (3.61.0): `sideMenuRow` mit `heldItems` (in B-63).
- Im alten Befund nicht erfasst, obwohl älter: B-17 (`restoreStamps`, RLB-118, 3.50.1), B-54 (Trefferführung), B-30/B-38 (Betragsfeld;
  APD-136 hat `decimal` am 17.11. entschieden).
- Gesamt: 2138 Zeilen in 3.57.9 (`git show cf448d3:index.html | wc -l`) → 2449 heute (`git diff --stat cf448d3 HEAD`: 643 Zeilen dazu,
  332 weg).

## 3. Grundwerte (V-4): Gestaltung, Texte, Meldungen, Datenbeschreibungen

| Bereich | legt die App selbst fest (Beleg) | hat AppDesign schon | Vorschlag | Bezug |
|---|---|---|---|---|
| **Farben** | Hinweisleiste `#fff7ea`, `#f3d7a6`, dunkel `#2b2112`, `#5e4519` (B-11: 130, 134); Vorschau `#fff`/`#000` (109, 139) | dieselben festen Werte in `.ad-recentlydeleted-notice` (`design.css` 607–608) und `.sync-preview` (625) – auch dort keine Variablen; sonst nutzt die App die Variablen von `design.css` (`--card`, `--line`, `--zebra`, `--row-hover`, `--sel-bg`, `--mark`, `--kopf-verlauf`, `--th-line`, `--warn`, `--muted`) | Farbe der Hinweisleiste und der Vorschau als Variablen in `design.css`; die App nur noch über die Bean | APD-142/U-24 |
| **Maße** | Vorschau `min-width: 960px` (113, 148); Links 44 px (B-7) | Abgleichbericht `min-width: 760px` (`design.css` 626) – zwei Werte für dieselbe Regel R-6.4 | ein Wert in `quicklook` (Eigenschaft, Standard aus der Designrichtlinie) | R-6.4 |
| **Ausgabe** | `OUTPUT_CSS` (2064–2076): `body`-Schrift (wie ui.js 1472), Linkfarbe `#1a5fb4` (2071), `.ln` (wie B-4), `@page A4 landscape` (118) | `outputCss` (ui.js 1471–1491) ohne Regel für Links, obwohl Designrichtlinie 10 (Zeile 367) Links `#1a5fb4` zur Mustertabelle zählt; Designrichtlinie 10 (Zeile 370) sagt ‚PDF im Hochformat‘ | Links in `outputCss` aufnehmen; Hoch- oder Querformat klären (**offene Frage 4**) | R-6.2, R-6.4 |
| **Bewegung und Zeiten** | `AUTOSAVE_MS` 10 s (221), `SIDE_TURN_MS` 600 ms (1435), Sprung zum Treffer 500 ms (911, 1406), Ansage 700 ms (1241, 1411), `print` nach 50 ms (2284, ebenso ui.js 1937), eigene Abfrage `prefers-reduced-motion` (1747), Drehen ‚> 150 px‘ (1437, 2405) | ui.js hat `keepTurned` mit 150 px (2639), Bewegungswerte als feste Konstanten (APD-58) und eine eigene Abfrage ‚Bewegung reduzieren‘ (6 Stellen `matchMedia`) | Zeiten der Suche gehen mit `searchfield`, Drehen mit `scrollanchor`; die übrigen in die gemeinsamen Bewegungswerte von APD-58 | APD-58 |
| **Texte** | allgemeine Texte gleich in App und Vorlage: ‚Speichern fehlgeschlagen‘, ‚Neue Version wird geladen‘, ‚Suche löschen‘ (je 2×), ‚Voriger/Nächster Treffer‘, ‚In allen suchen‘, ‚Seitenleiste ein-/ausblenden‘, ‚Die Datei konnte nicht gelesen werden‘, ‚Mehr‘, ‚Ausgabe‘ (Zählung mit `grep -cF` in beiden Dateien) | in ui.js nur die Texte der eigenen Bausteine (z. B. `SHARE_RESULT`, ui.js 1457–1464) | diese Texte wandern mit ihren Beans; danach eine Texttabelle je Sprache | APD-70 |
| **Begriffe (Einzahl/Mehrzahl)** | ‚Reiselogbuch‘ in drei Formen beschrieben: `createSync` `nouns` (232, 4 Formen), `recentlydeleted` `nouns` (331, 3 Formen, andere Auswahl), `tripCount`/`hitTripCount` (1301–1303, von Hand gebeugt) | `createSync` und `recentlydeleted` haben je eine eigene Eigenschaft `nouns` | eine Beschreibung der Begriffe je App (z. B. in `application`), die `createSync`, `recentlydeleted`, `splitview` (Anzahl) und `searchfield` (‚2 von 5 …‘) nutzen; mit APD-70 über `Intl.PluralRules` | APD-70, APD-136 |
| **Meldungen** | ‚Speichern fehlgeschlagen‘ (321), Versionshinweis (179–181), Fehler beim Backup laden (2378) | Ergebnis des Teilens (`shareResultText`), Abgleich (`createSync`) | wandern mit `storage`, `application`, `backup` | APD-70 |
| **Datenbeschreibungen** | Feldnamen zweimal: `labels` für den Abgleich (239–243) und Bezeichnungen im Fenster (1661, 1664 …), R-10.1 verlangt dieselben Namen; Pflichtfeld-Regeln und Meldungen in `checks` (1711–1723); Standardwerte in `normalize` (265–306), darin `settings.appearance` (282–285), das ui.js liest | Grund-Bean `field` entschieden, aber nicht gebaut (APD-136; keine Datei in `katalog/` oder `katalog/entwurf/`) | Feldbeschreibung (Bezeichnung, Regel, Meldung) einmal je Feld über `field`, daraus Fenster, `labels` und Prüfung; die Einstellungen, die ui.js liest (`appearance`, `glas`, `lastBackup`), beschreibt AppDesign selbst | APD-136, R-10.1 |

## 4. `sideRestore` – Lage der Seitenleiste beim Drehen behalten

**Ist-Stand in der App** (zusammen 98 Zeilen in B-63 und B-89, dazu 14 Zeilen in B-88 und 12 Stellen außerhalb mit `sideHold`/`sideScroll`/
`sideAnchor`/`sideTurn`: 1079, 1082, 1087, 1380, 1384, 1402, 1562, 1790, 2407, 2417, 2418, 2441):

- Gedächtnis: `sideScroll`, `sideTop` (oberster Eintrag und Abstand), `sideKept`, `sideFollow`, `sideAnchor`, `sideHold` (1434–1436).
- Drehen erkennen: `sideTurning()` – neue Breite oder Höhe um mehr als 150 px anders, bis `SIDE_TURN_MS` = 600 ms nach dem letzten `resize`
  (1435–1437, gesetzt 2405–2406).
- Wiederherstellen: `keepSideScroll()` bei jedem Aufbau der Liste (1438–1458), `sideTopHold` (1464–1472), `sideFollowInView` (1473–1477),
  `sideRowInView` (1478–1486, achtet auf die Backup-Kachel), `sideMenuRow` (1491–1501, Kachel eines offenen Menüs über `heldItems` der Bean
  `sourcehighlight`).
- `sideRestore()` (2433–2440) im `resize` (2427) und noch einmal im `ResizeObserver` auf `#side`, solange gedreht wird (2441) – weil Safari
  `resize` meldet, bevor die feste Seitenleiste ihre neue Höhe hat (Designrichtlinie 13, Zeile 469; RLB-130).
- Geschichte: 76 der 84 Zeilen von B-63 und 13 der 14 von B-89 sind seit 20.11. neu oder geändert (`git blame`); RLB-129 und RLB-130 waren
  Korrekturen nach fehlgeschlagenen Usertests (P-127, P-128 – Kommentare 1426, 2429).

**Ist-Stand in `v5/`:** ui.js hält den obersten Eintrag nur für den Inhalt (`scrollView`, `#app .rolle`): `KEEP_SEL` (2631), `keepTop`,
`keepMeldW/H` (2633–2638), `keepTurned` (2639, dieselbe 150-px-Grenze), `topAnchor`, `rememberTop`, `restoreTop`, `keepPlace`, `openAt`
(2650–2717), `resize`-Hörer (2718). Für die Liste der Seitenleiste gibt es nichts; keiner der 14 `ResizeObserver` in ui.js beobachtet `#side`
für den Rollstand (`grep -n ResizeObserver v5/ui.js`).

**Vorschlag:** neue AD-Bean **`scrollanchor`** (Bereich Dienste), benannt nach dem Vorbild der Web-Plattform *CSS Scroll Anchoring*
(`overflow-anchor`), das Safari nicht kann – genau das bildet der Code nach.

- Anlegen: `AD.createScrollanchor(list, { rows: '[data-id]', current: '.current', insetBottom: '.side-foot .bhint' })` (Liste und Kachel als
  Selektor).
- Eigenschaften: `rows`, `current`, `insetBottom`; Nur lesen: `top` (`{ id, offset }`), `turning`.
- Methoden: `hold(change)` (wie `keepPlace`: Liste bleibt beim Neuaufbau genau stehen – ersetzt `sideHold = true; try { render() } finally …`,
  4 Stellen), `restore()` (nach jedem Aufbau, ersetzt `keepSideScroll()`), `reset()` (ganz oben, ersetzt `sideScroll = 0`), `reveal(row)`.
- Die Bean beobachtet selbst `resize`, `scroll` und die Größe der Liste (`ResizeObserver`) und nutzt die Drehen-Erkennung von ui.js
  (`keepTurned`, `keepMeldW/H`) statt einer zweiten; die Kachel eines offenen Menüs holt sie aus `sourcehighlight.heldItems`.
- Zusammen mit `splitview` legt ui.js sie für `#side .side-list` selbst an; dann bleiben in der App keine Zeilen dafür. **Vermutung:** später
  kann auch das Gedächtnis des Inhalts (ui.js 2631–2718) auf dieselbe Bean umziehen – nicht Teil dieses Vorschlags.
- Prüfungen (nur `grep`): ReiseLogBuch `ablauf-seitenleiste-drehen.mjs`, `ablauf-seitenleiste-position.mjs`, `ablauf-jahre.mjs`,
  `ablauf-wischen.mjs`, `ablauf-zuletzt-geloescht.mjs`, `ablauf-iphone.mjs`, `ablauf-p120.mjs`, `hig.mjs`; AppDesign `ablauf.mjs`, `hig.mjs`,
  `kontextmenue.mjs`, `start.mjs`; dazu für jede neue Bean `doku.mjs` (`checkBeans`), `katalog.mjs`, `schnittstelle.mjs`.

## 5. Vorschlag: Reihenfolge und Priorität

### 5.1 Reihenfolge (APD-142/J-1 bestätigt, ein Schritt eingefügt)

J-1 bleibt im Kern: kleine Versionen, jede neue Bean unter `AD`, je Schritt eine Gegenprobe. **Anpassung:** `scrollanchor` kommt als
3. Schritt vor den Backup-Ablauf. Begründung: Der Nutzer hat ihn am 28.11. ausdrücklich als Bean verlangt (APD-142 ‚Dazu‘); es ist der Teil
mit den meisten Änderungen seit 20.11. (89 von 98 Zeilen) und doppelt die Drehen-Logik von ui.js (2639 ↔ 1437). Das Rechnen nach
Safari-Eigenheiten gehört dorthin, wo sie schon stehen (Designrichtlinie 13).

Alle Zahlen unten sind **Schätzungen** (Zeilen aus Abschnitt 1, Zuwachs in AppDesign geschätzt). Die Prüfungen sind nur mit `grep` ermittelt
(Namen, Selektoren, Texte). `hig.mjs` aus der Fassung wird von 54 der 66 Prüfdateien (`.mjs`) im Reiselogbuch eingebunden, berührt also jeden Schritt;
jeder Schritt ändert `v5/` und damit die Stufe ‚voll‘.

| Schritt | Inhalt (Blöcke) | aus `index.html` weg (Schätzung) | in AppDesign dazu (Schätzung) | betroffene Prüfungen (grep) |
|---|---|---|---|---|
| 1 | `application`: Versionsprüfung, Start, Service Worker anmelden (B-13, 86, 90; Versionszeile aus B-64) – dazu `sw.js`-Basis (B-92) | ~30 Zeilen, `sw.js` ~60 (bleiben ~10: `CACHE`, `FILES`, `importScripts`) | ui.js ~40, neue Datei der Fassung ~65 | AppDesign `version.mjs` (prüft `AD_NEEDED` in `index.html` und die Pfade in `sw.js`), `offline.mjs`, `start.mjs`, `doku.mjs`, `katalog.mjs`, `schnittstelle.mjs`; ReiseLogBuch `version-regeln.mjs`, `offline-regeln.mjs`, `start-regeln.mjs`, `ablauf-markierung-menues.mjs`, `ablauf-seitenleiste-kontextmenue.mjs` (Text zum Speicher), `ablauf-gesamt.mjs` |
| 2 | `searchfield`: beide Suchzeilen, Trefferführung, `mark` (B-5, 36, 54, 62) | ~145 (Vorlage ~90) | ui.js ~120, `design.css` ~3 | ReiseLogBuch 23 Dateien, u. a. `ablauf-suche-iphone.mjs`, `ablauf-suche-liste.mjs`, `ablauf-suche-menue.mjs`, `ablauf-suche-tabelle.mjs`, `ablauf-suche-woerter.mjs`, `ablauf-gesamt.mjs`, `ablauf-bedienung.mjs`, `regeln-ablauf.mjs`, `kapsel-iphone.mjs`, `link-name.mjs`, `pixelvergleich.mjs`, `hig.mjs`; AppDesign `ablauf.mjs`, `hig.mjs`, `pruefseite.mjs` (Vorlage) |
| 3 | `scrollanchor` (B-63, 89, Teil von B-88) | ~105 | ui.js ~70 | siehe Abschnitt 4 |
| 4 | `backup` und `storage`, dazu `createSync`-Methoden (B-17, 19, 83 teils, 84, 85) | ~130 (Vorlage ~55) | ui.js ~110 | ReiseLogBuch `backup-regeln.mjs`, `ablauf-abgleich.mjs`, `ablauf-abgleich-faelle.mjs`, `ablauf-abgleich-ui.mjs`, `ablauf-backup-kachel.mjs`, `ablauf-verwerfen-abgleich.mjs` (B-17), `ablauf-glas.mjs`, `ablauf-fremdtext.mjs`, `ablauf-p120.mjs`, `ablauf-sperre.mjs`, `ablauf-zuletzt-geloescht.mjs`, `start-regeln.mjs` u. a. (19 Dateien); AppDesign `abgleich.mjs`, `backup.mjs`, `pruefseite.mjs`, `start.mjs` (persist) |
| 5 | `quicklook`: Vorschau, Zähler, HTML, PDF, Ergebnis – zusammen mit `openReport` (B-9, 10, 80, 81, 82, 83 teils) | ~85 | ui.js ~60 (`openReport` wird kürzer) | ReiseLogBuch `ablauf-abgleich.mjs`, `ablauf-fremdtext.mjs`, `ablauf-p120.mjs`, `ablauf-reisemittel-zeile.mjs`, `text-regeln.mjs`; AppDesign `hig.mjs`, `ablauf.mjs` |
| 6 | `navigationbar` und `splitview`, dazu `fab`, `--bar-h`, `--side-w`, Neuaufbau-Ereignis, `isAccessibilitySize` (B-33, 42, 45, 49, 52, 57, 59, 61, 64, 68, 88) | ~160 (dazu B-60, wenn entschieden) | ui.js ~150 | ReiseLogBuch: Kopfzeile 15 Dateien, Seitenleiste 17 Dateien (z. B. `ablauf-seitenleiste-hoch.mjs`, `ablauf-liste-still.mjs`, `ablauf-leer.mjs`, `kontextmenue-regeln.mjs`, `oeffnen-position.mjs`, `ablauf-drehen-iphone.mjs`, `ablauf-drehen-luecke.mjs`); AppDesign `ablauf.mjs`, `hig.mjs`, `pruefseite.mjs`, `presentation.mjs`, `start.mjs`, `safari.mjs` |
| 7 | `decimal` (APD-136; B-30, 38, Kilometerfeld in B-75) | ~30 | ui.js ~50 | ReiseLogBuch `ablauf-preis-km.mjs`, `ablauf-feld-rollen.mjs`, `ablauf-feld-tastatur.mjs`, `ablauf-tastatur-still.mjs`, `ablauf-gesamt.mjs`, `ablauf-markierung-menues.mjs`, `regeln-ablauf.mjs` |
| danach | die 11 unklaren Blöcke (239 Zeilen) nach Entscheidung | offen | offen | – |

Auch ohne eigenen Schritt kann die App sofort Ballast abwerfen (Version der App, ändert `v5/` nicht): die doppelten Druckregeln (116, 120, 121)
und das immer falsche `sideOver` (1284, 1295, 1608).

### 5.2 Priorität von APD-142

Heute Priorität 2. **Vorschlag:** die Schritte 1 bis 3 auf **Priorität 1**, der Rest bleibt bei 2. Begründung:

- Der Umfang ist größer als angenommen: 653 Zeilen Bean statt rund 450, dazu `sw.js`; die App ist in 15 Tagen um 311 Zeilen gewachsen, und
  266 der 641 neuen oder geänderten Zeilen liegen in Blöcken, die nach AppDesign gehören (Abschnitt 1.4) – jede Korrektur dort (RLB-128 bis
  130) hätte schon in AppDesign stehen sollen.
- APD-147 (Priorität 2) will eine Bean nur einmal prüfen (0 Nr. 2, APD-149/V-5); das wirkt erst, wenn der Code in Beans steht.
- Die Schritte 1 bis 3 sind klein, in sich geschlossen und in der Vorlage schon doppelt vorhanden (Beleg für die Wiederverwendung).
- Dagegen spricht: es gibt erst eine App (`werkzeug/apps.json`); jeder Schritt braucht einen vollen Prüflauf (75–90 min laut APD-147).

## Offene Fragen an den Nutzer (je mit Empfehlung)

1. **Reihenfolge:** J-1 mit `scrollanchor` als 3. Schritt? – Empfehlung: ja (5.1).
2. **Priorität:** Schritte 1 bis 3 auf Priorität 1? – Empfehlung: ja (5.2).
3. **Schritt 1 teilen:** Versionsprüfung und `sw.js`-Basis in getrennten Versionen? – Empfehlung: ja; die `sw.js`-Basis braucht laut U-21
   vorher einen Versuch mit Safari, dem Bereich des Service Workers und offline, die Versionsprüfung nicht.
4. **PDF quer oder hoch:** die App druckt A4 quer (118), die Designrichtlinie 10 sagt Hochformat (Zeile 370). – Empfehlung: Designrichtlinie an
   die gelebte Form anpassen (quer, weil die Tagestabelle breit ist – **Vermutung**), als Eigenschaft von `quicklook`.
5. **Smiley-Leiste (84 Zeilen unklar):** Bean oder App? – Empfehlung: unklar lassen, bis eine zweite App Smiley-Felder braucht; die Regeln
   stehen schon allgemein in Designrichtlinie 8.
6. **Kennungen:** `application`, `storage`, `searchfield`, `scrollanchor`, `backup`, `quicklook`, `navigationbar`, `splitview` – passen
   die Namen? – Empfehlung: ja; Vorbilder je Zeile in Abschnitt 1.
