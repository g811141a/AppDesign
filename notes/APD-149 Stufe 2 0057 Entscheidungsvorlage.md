# APD-149 Stufe 2: `quicklook` (zugleich APD-142 Schritt 5) – Entscheidungsvorlage (Sitzung AppDesign 0057)

**Stand 22.12.2026** · Vorarbeit nach 0 Nr. 25, nichts gebaut. Gelesen: AppDesign 5.16.0 (`v5/`), Reiselogbuch 3.73.0 (`index.html`). Jeder Wortlaut ist ein Entwurf (0 Nr. 29).

**Worum es geht:** Vorschau, HTML teilen, PDF drucken und die Meldung danach stehen heute dreimal im Code: in der App, im Abgleichbericht (`ui.js`) und verkürzt in der Vorlage. Eine AD-Bean `quicklook` übernimmt den Ablauf. Die App liefert nur noch Inhalt und Dateinamen. Die Kennung ist entschieden (APD-142/J-2).

## 1. Befund

| Nr. | Befund | Quelle |
|---|---|---|
| D-1 | Der Ablauf steht doppelt: in der App rund 85 Zeilen (`outputDocument`, `openPreview`, `exportHtml`, `exportPdf`, `showOutputResult`, CSS der Vorschau und des Drucks), in `ui.js` rund 30 Zeilen (`openReport`). Die Vorlage hat eine dritte, kürzere Fassung ohne Vorschau und PDF. | `index.html` 106–122 und 1993–2083 · `v5/ui.js` 1912–1939 · `vorlage/index.html` 290–318 |
| D-2 | **Fehler im Abgleichbericht:** Übergeht iOS das Drucken (App vom Home-Bildschirm, RLB-124), räumt der Bericht nicht auf. Der Seitentitel bleibt ‚Abgleichbericht Reiselogbuch …‘, und der Bericht bleibt unsichtbar im Druckbereich stehen. Die App räumt an derselben Stelle auf, wenn die Meldung schließt. | in Chromium nachgestellt mit wirkungslosem `print()`: Titel falsch, 3807 Zeichen in `#printout` · Code: `openReport` räumt nur bei `afterprint` auf |
| D-3 | **Seitenlage:** Die App legt A4 quer für die ganze Seite fest. Deshalb druckt auch der Abgleichbericht quer (in Chromium gemessen: 842 × 595 pt). Designrichtlinie 10 verlangt hoch. | `index.html` 116 · Designrichtlinie 10 |
| D-4 | `PROMPT.md` des Reiselogbuchs sagt ‚Safari ignoriert die Querformat-Vorgabe‘. Das kann überholt sein: Laut MDN kennt Safari `@page { size }` seit 18.2, die einzelnen Wörter `landscape` und `portrait` aber nicht. Ob ‚A4 landscape‘ am Gerät wirkt, weiß ich nicht. Das zeigt nur ein Test in Safari. | `PROMPT.md` 264 f. · [MDN-Daten](https://github.com/mdn/browser-compat-data/blob/main/css/at-rules/page.json) · [WebKit 15548](https://bugs.webkit.org/show_bug.cgi?id=15548) |
| D-5 | Der rechte Rand am iPhone (R-1.7) ist nur im Abgleichbericht für Safari gelöst. Der Vorschau der App fehlt diese Regel. Folge laut Kommentar im CSS: quer bleiben die letzten Pixel unter der Aussparung. An der App nicht nachgemessen. | `v5/design.css` 644–647 · `index.html` 111 |
| D-6 | Der Abgleichbericht geht noch über den alten Weg auf (`openDialog`), seine Schaltflächen haben eigenes Markup statt Befehlen. | `v5/ui.js` 1914–1938 |

**Blick in den Bean-Katalog:** Keine vorhandene Bean löst das. Die Vorführung von `presentation` zeigt nur das Teilen als laufende Aktion mit Meldung. Darauf und auf `commands`, `alert`, `notice` und `backup` baut `quicklook` auf.

## 2. So macht es Apple

- **Quick Look:** Eine fertige Vorschau bekommt von der App nur die Datei und den Titel ([`QLPreviewController`](https://developer.apple.com/documentation/quicklook/qlpreviewcontroller)). Unsere Bean ist genauso geschnitten: Die App gibt Inhalt und Namen.
- **Teilen:** Das Teilen-Menü meldet der App, ob geteilt wurde ([`UIActivityViewController`](https://developer.apple.com/documentation/uikit/uiactivityviewcontroller), `completionWithItemsHandler`). Daher kommt das Ereignis `complete`.
- **Seitenlage:** Standard ist hoch, die App darf eine andere Lage setzen, die zum Inhalt passt ([`UIPrintInfo.orientation`](https://developer.apple.com/documentation/uikit/uiprintinfo/orientation-swift.property)).
- **Abweichung:** Apple hat ‚Drucken‘ im Teilen-Menü. Wir behalten die Kapsel [PDF · Teilen] (R-6.4), weil das Web die beiden Wege nicht zusammenlegen kann.

## 3. Möglichkeiten

| | a) Ganzer Ablauf als Bean **(Empfohlen)** | b) Nur Vorschau, Teilen und Drucken |
|---|---|---|
| Was sie kann | Vorschau, HTML, PDF, Meldung, Backup-Erinnerung und die vier Befehle ‚Vorschau‘, ‚HTML‘, ‚PDF‘, ‚Teilen‘ | dasselbe ohne Befehle, Meldung und Erinnerung |
| Was in der App bleibt | Inhalt (`outputBody`), Dateiname, Zähler, graue Zeile im Menü | dazu Befehle, Meldung und Erinnerung, rund 35 Zeilen |
| Abgleichbericht und Vorlage | nutzen dieselbe Bean, D-2, D-5 und D-6 entfallen | D-2 und D-5 entfallen, die Meldung bleibt doppelt |
| Neue Testfälle (automatisch) | 14 | 10 |
| Voller Prüflauf | etwa +4 min (Schätzung) | etwa +3 min (Schätzung) |

**Empfehlung a:** Nur so steht der Ablauf einmal da, und jede neue App bekommt ihn mit einem Aufruf.

**Nicht enthalten, nur genannt:** Vom Home-Bildschirm geht PDF mit iOS 27 weiter nicht. Der Versuch zu RLB-124 zeigte einen Weg (das PDF selbst erzeugen und teilen). Mit der Bean ließe er sich später an einer Stelle einbauen, ohne die Apps zu ändern. Das wäre ein eigenes Thema.

## 4. Schnittstelle zu a

`AD.createQuicklook({ item, commands, prefix, orientation, pageWidth, backup })`

| Name | Standard | Bedeutung |
|---|---|---|
| `item` | Pflicht | Funktion der App → `{ title, name, html, css }`: Titel der Meldung (‚Ausgabe V003‘), Dateiname ohne Endung, Inhalt, CSS des Inhalts |
| `commands` | Pflicht | die AD-Bean `commands`, bei der die vier Befehle angemeldet werden |
| `prefix` | `'output'` | Vorsilbe der Befehle: `output.preview`, `output.html`, `output.pdf`, `output.share` (heißen heute schon so) |
| `orientation` | `'portrait'` | Seitenlage des PDF, `'landscape'` = quer |
| `pageWidth` | 760 | Mindestbreite des Inhalts in der Vorschau in px (Reiselogbuch 960) |
| `backup` | `null` | die AD-Bean `backup`: Nach der Ausgabe erinnert die Meldung an ein Backup |
| `preview(source)`, `share(source)`, `print(source)` | – | die drei Wege; `source` wie bei `present` (`command` oder `sourceItem`) |
| `on('complete', fn)` | – | `{ item, activityType, completed }`: `activityType` ist `'share'` oder `'print'`; das Reiselogbuch zählt hier die Ausgabe weiter |

Das Reiselogbuch setzt `orientation: 'landscape'`, `pageWidth: 960` und `backup`. Der Abgleichbericht bekommt eine eigene `quicklook` mit `prefix: 'report'`.

**Sichtbar ändert sich:** Der Abgleichbericht druckt hoch statt quer (je nach Entscheidung unten). Am iPhone quer lässt sich die Vorschau rechts ganz hervorrollen. Sonst bleibt alles gleich.

## 5. Entscheidung: PDF quer oder hoch

Offen seit APD-142/J-2. Auf A4 bleiben bei 12 mm Rand hoch rund 703 px und quer rund 1032 px Breite. Die Tagestabelle des Reiselogbuchs hat fünf Spalten und braucht in der Vorschau mindestens 960 px.

- **a) Hoch als Standard, das Reiselogbuch quer (Empfohlen):** Die Tabelle passt quer in voller Breite, wie die Vorschau sie zeigt (R-6.4). Der Abgleichbericht ist schmaler und druckt hoch. Designrichtlinie 10 wird angepasst.
- b) Alles hoch: Die Regel bleibt, aber die Tagestabelle wird im PDF um gut ein Viertel schmaler als in der Vorschau.
- c) Alles quer: wie heute, auch der Abgleichbericht. Designrichtlinie 10 wird auf quer geändert.

Ob Safari die Vorgabe befolgt, zeigt der Usertest (D-4). Befolgt Safari sie nicht, bleibt die Lage im Drucken-Menü wählbar, und der Satz in `PROMPT.md` bleibt richtig.

## 6. Testfall-Liste (für a)

**Bean am Katalog** – neue Vorführung `katalog/quicklook.js`, Prüfung in `tests/katalog.mjs`; iPad quer und iPhone hoch, Grundregeln nach jedem Schritt; Teilen-Menü und `print()` nachgebildet.

| Nr. | Handlung | Erwartet |
|---|---|---|
| APD-149/S-35 | Vorschau öffnen, hell und dunkel | immer hell, ‚Vorschau‘ mit Dateiname, Kapsel [PDF · Teilen], volle Breite, seitlich wischbar |
| APD-149/S-36 | Vorschau am iPhone quer, ganz nach rechts gerollt | rechter Rand des Inhalts vor der Aussparung (R-1.7). **Muss gegen 3.73.0 rot sein** (D-5, noch nicht nachgestellt) |
| APD-149/S-37 | Teilen: gesichert, abgebrochen, Fehler, ohne Teilen-Menü | Quelle getönt bis die Meldung zu ist; richtiger Text; `complete` mit `completed` wahr, falsch, falsch, wahr |
| APD-149/S-38 | Teilen, während eins läuft | nichts geschieht, kein zweites `complete` |
| APD-149/S-39 | PDF, das Drucken-Menü geht auf | Druckbereich gefüllt, Dateiname als Seitentitel, `complete` einmal; danach Titel und Druckbereich wie vorher |
| APD-149/S-40 | PDF, `print()` wird übergangen | kein `complete`; nach dem Schließen der Meldung Titel und Druckbereich wie vorher. **Rot gegen den Abgleichbericht 5.16.0 (D-2)** |
| APD-149/S-41 | PDF mit `orientation` hoch und quer | Seitenmaß im PDF 595 × 842 bzw. 842 × 595 pt (Chromium); zwei Exemplare stören sich nicht |
| APD-149/S-42 | mit und ohne `backup`, heute schon gesichert | Erinnerung nur mit `backup`, nur ohne heutiges Backup, nie nach Abbruch oder Fehler |
| APD-149/S-43 | langer Name, leerer und sehr langer Inhalt | Dateiname in eigener Zeile (R-10.8), nichts ragt hinaus (R-6.3), PDF mit mehreren Seiten |

**Im Ablauf** (vorhandene Prüfungen erweitert)

| Nr. | Prüfung | Handlung | Erwartet |
|---|---|---|---|
| APD-149/T-18 | `ablauf-p120`, `ablauf-markierung-menues` | alle Wege der Ausgabe im Reiselogbuch, auch gesperrt | Texte, Zähler, Tönung und Erinnerung wie in 3.73.0 |
| APD-149/T-19 | `ablauf-abgleich` | Abgleichbericht › PDF mit übergangenem `print()` | Seitentitel wieder ‚Reiselogbuch‘, Druckbereich leer |
| APD-149/T-20 | `ablauf-abgleich` | Abgleichbericht über der gesperrten Seite › PDF | getönt ist ‚PDF‘ des Berichts, nicht das der Kopfzeile |
| APD-149/T-21 | `regeln-ablauf` (`checkPrint`) | Reiselogbuch und Bericht drucken | Seitenlage nach der Entscheidung in Abschnitt 5, alle Seiten |
| APD-149/T-22 | `schnittstelle-regeln` | `index.html` lesen | kein `printout`, `shareFiles`, `window.print` mehr in der App |

Gegenprobe: In `quicklook` das Aufräumen weglassen → APD-149/S-40 und APD-149/T-19 müssen rot werden.

**Usertest (Entwurf):** /0 Version prüfen · /1 Teilen › Vorschau, dort Teilen › ‚In Dateien sichern‘ (iPad) · /2 Reiselogbuch in Safari öffnen, Teilen › PDF: Seite quer? (iPad) · /3 Vorschau quer ganz nach rechts wischen (iPhone) · /4 Abgleichbericht › Teilen (iPhone).

## 7. Wortlaut-Entwurf (für a und Seitenlage a)

**Designrichtlinie 10, alt:** „PDF im Hochformat, weißer Seitenhintergrund, Dateiname als Seitentitel; das PDF druckt die ganze Ausgabe (R-6.4).“
**neu:** „PDF im Hochformat; **ist der Inhalt breiter als eine Seite im Hochformat, setzt die App `orientation: 'landscape'` (z. B. die Tagestabelle des Reiselogbuchs)**; weißer Seitenhintergrund, Dateiname als Seitentitel; das PDF druckt die ganze Ausgabe (R-6.4).“

**Designrichtlinie 10, neuer Punkt am Ende:** „**Technisch:** AD-Bean `quicklook` (Liste in 15) – Vorschau, HTML über das Teilen-Menü, PDF über das Drucken-Menü, Meldung und Backup-Erinnerung; die App gibt nur Inhalt und Dateinamen. Auch der Abgleichbericht (15.18) nutzt sie.“

**Designrichtlinie 15, neue Zeile der Liste:**

> | `quicklook` | Inhalt | `AD.createQuicklook({ … })` | `item` (Pflicht, Funktion → `{ title, name, html, css }`) · `commands` (Pflicht, dort meldet die Bean ihre Befehle an) · `prefix` (`'output'`, Vorsilbe der Befehle `.preview`, `.html`, `.pdf`, `.share`) · `orientation` (`'portrait'`; `'landscape'` = PDF quer) · `pageWidth` (760 px, Mindestbreite in der Vorschau) · `backup` (`null`; mit der AD-Bean `backup` erinnert die Meldung an ein Backup) | `open` (Vorschau offen) | `preview(source)` · `share(source)` · `print(source)` | `complete` (`{ item, activityType, completed }`) | R-6.2, R-6.3, R-6.4, R-10.8, R-1.13 | 7, 10, 15.18 |

**Reiselogbuch `PROMPT.md` Abschnitt 10, alt:** „Hochformat (Safari ignoriert die Querformat-Vorgabe).“
**neu:** „Querformat (`orientation: 'landscape'` der AD-Bean `quicklook`).“ Dieser Satz erst nach dem Usertest /2, wenn Safari quer druckt.

## 8. Bau-Frage (Entwurf)

**Soll ich die nächste AppDesign-Version mit Reiselogbuch erstellen: APD-149 Stufe 2, Möglichkeit a (Prüflauf Stufe voll)?** Voraussichtlich 5.17.0 mit 3.74.0, erst nach der Rückmeldung zu P-144.

- **AD-Bean:** `quicklook` (neu).
- **Umsetzung: Hilfsagent** (0 Nr. 30), rund 11 Dateien: `v5/ui.js`, `v5/design.css`, `v5/schnittstelle.json`, `katalog/quicklook.js`, `katalog/index.html`, `vorlage/index.html`, `tests/katalog.mjs`, `index.html` und drei Prüfungen der App.
- **Dauer:** Stufe 1 brauchte am 19.12. laut den Commits rund 5 Stunden bis zum ersten vollständigen Stand (16:12 bis 21:25). Stufe 2 ist kleiner, ich schätze 2 bis 3 Stunden, fast ganz für Prüfläufe. Dazu der volle Prüflauf mit rund 130 min.
- **Vorprüfungen:** a) voll **(Empfohlen)**: APD-149/S-36, APD-149/S-40 und APD-149/T-19 rot gegen den veröffentlichten Stand, danach die betroffenen Prüfungen in beiden Browsern und die Gegenprobe, etwa 30 min · b) knapp: nur APD-149/S-40 und APD-149/T-19 rot in Chromium, etwa 5 min · c) keine.

**Wirkung (0 Nr. 31):** Qualität: zwei Fehler weg, ein Ablauf statt drei · Token: einmalig ein Hilfsagent, danach weniger Code in jeder App · Zeit: etwa 4 min mehr je vollem Prüflauf.
