# Reiselogbuch auf Beans – Analyse (Sitzung AppDesign 0051)

**Stand 19.12.2026** · Reiselogbuch 3.71.0 (`index.html`, 2125 Zeilen), AppDesign 5.14.0. Grundlage: Bestandsaufnahme `arbeit/APD-142 0022 Bestandsaufnahme.md` (Stand 3.61.0), auf den heutigen Stand nachgeführt (Funktionsliste und Stichproben in `index.html`, `v5/ui.js`), Backlog mit `backlog.mjs`. Nichts gebaut.

## Ergebnis

Von den 10 Beans der Bestandsaufnahme (APD-142/J-2) sind 6 gebaut (`application`, `serviceworker`, `searchfield`, `scrollanchor`, `storage`, `backup`); es fehlen `quicklook`, `navigationbar`, `splitview` und `decimal`. Dazu kamen `presentation`, `commands`, `longpress`, `swipeactions`, `recentlydeleted`, `appearance` u. a. **Noch nicht über Beans laufen 13 Teile der App, rund 600 Zeilen.** 7 davon haben schon eine Ziel-Bean in APD-142 bzw. APD-149, 6 waren in der Bestandsaufnahme der Sitzung 0022 ‚unklar‘ (rund 280 Zeilen). Am meisten bringt **zuerst Schritt 2 (Befehle und Stapel, a+)**: Ausgabe, Kopfzeile und Seitenleiste bauen danach auf Befehlen und dem Stapel auf.

## 1. Was die App heute schon über Beans macht

`application` (Start, Versionen) · `serviceworker` · `storage` und `sync` (Speichern, Abgleich) · `backup` · `recentlydeleted` · `searchfield` (2 Exemplare) · `scrollanchor` · `longpress` · `swipeactions` · `appearance` · `notice` · `alert` (über `AD.inform`) · Navigation (`navRegister`, `navPush`) · `presentation` **nur indirekt** über die alten Wege (`openMenu`, `openDialog`, `confirmPop`, `inform`).

## 2. Was noch nicht über Beans läuft – und wie es Bean wird

Zeilen: Schätzung aus der Funktionsliste von `index.html` 3.71.0.

| Nr. | Teil der App | Zeilen | heute | so wird es Bean | Vorbild Apple | Backlog |
|---|---|---|---|---|---|---|
| K-1 | **Menüs:** Mehr, Teilen, Mehr der Seitenleiste, Kontextmenü, Wischen | ~65 | `AD.openMenu` mit Einträgen von Hand, `tripActions` | `commands` (Befehle, Menüs, `items` je Ort) – neu: Untertitel, graue Zeile, Einträge aus Beans (L-1 bis L-3) | `UIMenu`, `UIAction` mit `subtitle` | APD-149 Schritt 2, APD-142 (Mehr) |
| K-2 | **Schaltflächen der Kopfzeilen** (Teilen, Mehr, +, PDF) | ~25 | eigenes Markup, `onclick`, `sourcehighlight.sourceItem` | `commands.toolbar` – neu: Gruppe (Kapsel), Text- und hervorgehobene Schaltfläche, `align`, Kennungen (L-4 bis L-6) | `UIBarButtonItem` mit `menu`, `UIBarButtonItemGroup` | APD-149, APD-142 |
| K-3 | **Teilen** (Ausgabe; in AppDesign Abgleichbericht, ‚Messung teilen‘) | ~15 | `await AD.shareFiles` ohne Stapel | `presentation` (`activity`, Meldung mit `from`) wie im Katalog | Teilen-Menü (`UIActivityViewController`) | **RLB-137**, APD-149 |
| K-4 | **4 Fenster** (Einstellen, Tag, Fazit, Vorschau) – Rahmen, nicht Inhalt | ~35 | `AD.openDialog`, `AD.dlgDirty`, `AD.dlg.onclose`, `returnValue`, globaler Haken `onDialogOpen`, Quelle von Hand (13 Stellen `sourcehighlight`) | `presentation.present('sheet', …, { command, dirty, shouldDismiss })`, Griff mit `on('dismiss')` – neu: **Inhalt des offenen Fensters ersetzen** (Blättern zum nächsten Tag), `wide`, Ereignis beim Öffnen statt `onDialogOpen` (L-7 bis L-9) | Sheet mit `presentationControllerShouldDismiss` | APD-149 |
| K-5 | **2 Sprechblasen** (Smiley entfernen, zurücksetzen) | ~4 | `AD.confirmPop` | `presentation.present('popover', …)` | `confirmationDialog` als Popover | APD-149 |
| K-6 | **Ausgabe:** Vorschau, HTML, PDF, Zähler, Meldung mit Backup-Erinnerung; CSS Vorschau und Druck doppelt | ~100 | App-Code; dieselbe Logik zweimal in `ui.js` (`openReport`) | neue Bean `quicklook` (schon benannt): Vorschau-Fenster, PDF, Teilen als Aktion, Zähler erst nach Erfolg, Meldung – die App gibt nur Inhalt und Namen; `openReport` nutzt sie auch | Quick Look (`QLPreviewController`) mit Teilen | APD-142 Schritt 5 (offen: PDF quer oder hoch) |
| K-7 | **Kopfzeile** – 5 Kopien (Reiselogbuch, gesperrt, zuletzt gelöscht, iPhone, leer) | ~60 | Markup je Ansicht, `--bar-h` setzt die App | neue Bean `navigationbar` (schon benannt): Titel, Schloss, Seitenleiste bzw. Zurück, Schaltflächen aus `commands.toolbar`, Suchzeile | `UINavigationBar`, `UINavigationItem` | APD-142 Schritt 6 |
| K-8 | **Seitenleiste** ein/aus, iPhone-Startliste, Neuaufbau beim Wechsel quer/hoch, Textgröße, Breite; toter Code `sideOver` | ~75 | App-Code, `--side-w` setzt die App, `resize`-Hörer der App | neue Bean `splitview` (schon benannt): ein/aus, kompakt, Ereignis `change` beim Wechsel, setzt `--side-w`/`--bar-h` | `UISplitViewController` (Spalten, `traitCollection`) | APD-142 Schritt 6, APD-156 |
| K-9 | **Dezimalfelder** (km, Preis): `fitMoney`, `bindMoney` | ~25 | App-Code | neue Bean `decimal` (entschieden in APD-136) | Zahlenfeld mit `NumberFormatter` | APD-142 Schritt 7, APD-136 |
| K-10 | **Datum:** Datumsfeld so breit wie das Datum (`dateBox`, `fitDate`), Datumstexte (`fullDate` … `nowStamp`, doppelt zu `ui.js`) | ~65 | App-Code, ‚unklar‘ | Feldart Datum (zu `decimal`, APD-136) und gemeinsame Datumstexte nach R-10.7 in AppDesign | `DatePicker` kompakt, `Date.FormatStyle` | unklar → Frage 2 |
| K-11 | **Smiley-Leiste** (Schnellauswahl, Zähler, Einfügen, Entfernen, Zurücksetzen) | ~85 | App-Code, ‚unklar, bis eine zweite App sie braucht‘ | neue Bean (Vorschlag `emojibar`) – Designrichtlinie 8 und 15.12 beschreiben sie schon allgemein | Emoji-Vorschläge der Tastatur (Vermutung, kein direktes Vorbild) | unklar → Frage 2 |
| K-12 | **Eingabehilfen:** Vorschlag als neue Zeile (`appendLine`), Emoji einfügen, Link ein/aus, Diktier-Hinweis | ~45 | App-Code, ‚unklar‘ | Eigenschaften der Textfelder (APD-136 Feldarten) | – | unklar → Frage 2 |
| K-13 | **Hinweisleiste** der Sperre (Text, Schaltfläche, x) | ~25 | App-Markup und CSS, ‚unklar‘ | `notice` mit Schaltfläche und Ausblenden | TipKit (`TipView` mit Aktion und Schließen) – Vermutung, Quelle prüfe ich beim Schritt | unklar → Frage 2 |

**Bleibt bewusst App:** Datenmodell und `normalize`, Tage und Stand einer Reise, Tabelle und Kästen der Tage, Programm-, Quartier- und Essen-Texte, Inhalt der Ausgabe (`outputBody`, Statistik), die Felder in den Fenstern, Sperren und Entsperren (Logik), Karten-Link. Die Seite ‚Zuletzt gelöscht‘ wird mit `navigationbar` und `splitview` schmaler (heute ~60 Zeilen Rahmen).

**Kopplung `ui.js` → App, die verschwinden muss:** `ui.js` ruft den globalen Haken `onDialogOpen()` der App (Zeile 2476) – entfällt mit K-4.

## 3. Reihenfolge (Vorschlag)

| Stufe | Inhalt | Versionen | Warum hier |
|---|---|---|---|
| **1** | **APD-149 Schritt 2 = a+**: K-1 bis K-5 (Befehle und Stapel ganz, auch Fenster und Sprechblasen), RLB-137, APD-177, APD-178 | AppDesign 5.15.0 · Reiselogbuch 3.72.0 | Fundament: alles, was erscheint, über den Stapel; behebt P-142/4 |
| 2 | K-6 `quicklook` (mit `openReport`) | eine Version | nutzt die laufende Aktion aus Stufe 1; Frage PDF quer/hoch |
| 3 | K-7 `navigationbar` und K-8 `splitview` | eine Version | baut auf `commands.toolbar` aus Stufe 1 |
| 4 | K-9 `decimal`, K-10 Datum, K-12 Eingabehilfen | eine Version | Feldarten (APD-136) |
| 5 | K-11 Smiley-Leiste, K-13 Hinweisleiste | eine Version | nach deiner Entscheidung zu ‚unklar‘ |

Je Stufe: Möglichkeiten → Schnittstelle und Testfall-Liste → Wortlaut → Bau-Frage (0 Nr. 25); jede Bean wird am Katalog geprüft, die App prüft nur ihr Ergebnis (0 Nr. 2). Grob je Stufe 10 bis 25 neue Testfälle (automatisch) und rund +3 bis +7 min voller Prüflauf (Schätzung).

## 4. Backlog-Punkte für diese Konsolidierung

| Punkt | Prio | gehört zu |
|---|---|---|
| APD-149 Framework mit Steuer-Bean (Schritt 2; Kasten ‚Ereignisse‘ nur auf Nachfrage) | 1 | Stufe 1 |
| RLB-137 Teilen nicht blau während des Teilen-Menüs | 1 | Stufe 1 |
| APD-142 Allgemeines aus der App nach AppDesign (Mehr-Schaltfläche, Schritte 5 bis 7, unklare Blöcke) | 1 | Stufen 1 bis 5 |
| APD-136 AD-Beans gekapselt (Entscheidung `decimal`, Feldarten) | 1 | Stufe 4 |
| APD-147 Schneller prüfen (eine Bean einmal prüfen – spart erst, wenn der Code in Beans steht) | 1 | nach jeder Stufe |
| APD-135 Konsolidierung 3 (Schritte 1 bis 4 gebaut; Baustein-Anteil der App mit Nachweis-Tabelle streichen) | 1 | nebenher |
| APD-177 Regel ‚zuerst im Bean-Katalog nachsehen‘ (bereit) | 2 | Stufe 1 |
| APD-156 Seitenleiste behält ihre Breite bei ‚Zuletzt gelöscht‘ | 3 | Stufe 3 (`splitview`) |
| APD-178 `ALTE_NAMEN` | 3 | Stufe 1 |
| APD-58 gemeinsame Bewegungswerte, APD-70 Mehrsprachfähigkeit (Texte der Beans) | 3 | später, profitieren von Beans |
| APD-139 Geführte Erfassung als Bean, APD-141 Bearbeiten-Menü als Bean | 2 | neue Beans, nach Stufe 4 (bauen auf Feldarten auf) |

**Auffällig, nur genannt (0 Nr. 25):** toter Code `sideOver` (immer falsch, 4 Stellen) – entfällt mit `splitview`; Designrichtlinie 3 (R-3.3) nennt noch `setOpener(selector)` – Änderung nur mit deinem Ja (0 Nr. 29), passt zum Wortlaut von Stufe 1.

## 5. Fragen

1. Reihenfolge mit **Stufe 1 = a+** zuerst? – Empfehlung ja: alle anderen Stufen bauen auf Befehlen und Stapel auf.
2. Die in der Sitzung 0022 ‚unklaren‘ Teile (K-10 bis K-13) **auch als Beans** (Stufen 4 und 5)? – Empfehlung ja: Designrichtlinie 8, 15.12 und R-10.7 beschreiben sie schon allgemein; Bean nur, was eine allgemeine Regel hat.
