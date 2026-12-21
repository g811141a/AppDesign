# APD-142 mit den Stufen 3 bis 5 von APD-149 – Entscheidungsvorlage (Sitzung AppDesign 0058)

**Stand 22.12.2026** · Vorarbeit nach 0 Nr. 25, nichts gebaut. Gelesen und gemessen: AppDesign 5.16.0 (Fassung und `v5/`), Reiselogbuch 3.73.0 (`index.html`). Zeilen und Zeiten mit ‚rund‘ oder ‚etwa‘ sind Schätzungen.

**Worum es geht:** Was jede App gleich braucht, soll aus der App nach AppDesign. Die Stufen und ihre Reihenfolge sind entschieden (APD-149/J-12, APD-142/J-13). Sie bauen auf Stufe 2 (`quicklook`) auf, deshalb stehen hier nur Befund und Möglichkeiten. Schnittstelle, Testfall-Liste und Wortlaut kommen je Stufe vor ihrem Bau. Nur Abschnitt 1 ist klein und schon jetzt fertig vorbereitet.

**Das Wichtigste:**

1. **Fehler im Betragsfeld:** Wer in einem Betrag vorn oder in der Mitte tippt, verliert Ziffern. Der falsche Betrag wird gespeichert (Abschnitt 4).
2. Die **Vorlage** baut ihre Menüs noch auf dem alten Weg. Deshalb prüfen wir die Mehr-Schaltfläche der Bean `commands` nicht (Abschnitt 1).
3. Die **Seitenleiste** wird bei ‚Zuletzt gelöscht‘ bis zu 80 px schmaler, der Inhalt springt mit (Abschnitt 2).

---

## 1. Rest aus Stufe 1: Mehr-Schaltfläche mit Menü

| Nr. | Befund | Quelle |
|---|---|---|
| APD-142/F-1 | Im Reiselogbuch ist der Wunsch erfüllt: `commands.toolbar` zeichnet die Schaltfläche, kennt ihr Menü und öffnet es. Die App gibt keinen Anker mehr an. | `index.html` 1300–1315 |
| APD-142/F-2 | Die Vorlage nutzt `commands` nicht. Sie baut ‚Mehr‘ von Hand und ruft `AD.openMenu` mit Anker auf. Eine neue App würde also den alten Weg übernehmen. | `vorlage/index.html` 139, 161, 218, 228, 259 |
| APD-142/F-3 | `checkMehrKnopf` und `checkWachsen` (Kippen, Hervorheben, Wachsen aus der Schaltfläche) laufen nur auf der Prüfseite, und die ist die Vorlage. Die Schaltfläche aus `commands.toolbar` prüft damit niemand auf Kippen und Wachsen. | `tests/pruefseite.mjs` 218, 959–980; in `katalog.mjs` und `presentation.mjs` kein Aufruf |

**So macht es Apple:** Die Schaltfläche hält ihr Menü selbst (`menu` und `showsMenuAsPrimaryAction` in UIKit). So steht der Wunsch schon in APD-142.

**Möglichkeiten**

- **a) Vorlage auf `commands` umstellen, zusammen mit Stufe 2 (Empfohlen):** `quicklook` meldet ihre Befehle bei `commands` an, die Vorlage braucht `commands` dort ohnehin. Die vorhandenen Prüfungen prüfen danach von selbst die Bean. Kein neuer Prüflauf-Teil, etwa +0 min.
- b) Vorlage lassen, dafür zwei neue Prüfungen am Bean-Katalog: etwa +1 min, und neue Apps übernehmen weiter den alten Weg.

**Testfall-Liste (für a)**

| Nr. | Prüfung | Handlung | Erwartet |
|---|---|---|---|
| APD-142/T-38 | `pruefseite` (Teil Menüs, vorhanden) | Mehr der Kopfzeile und der Liste, mit Untermenü; iPad quer und hoch, iPhone hoch und quer, AX1 | kippt, bleibt hervorgehoben, wächst aus der Schaltfläche – wie heute, jetzt aus `commands.toolbar` |
| APD-142/T-39 | `pruefseite` (vorhanden) | Kontextmenü einer Kachel, Sprechblase ‚Eintrag löschen‘ aus Menü und Kachel | wie heute |
| APD-142/T-40 | `schnittstelle` | `vorlage/index.html` lesen | kein `AD.openMenu` und kein `sourcehighlight.sourceItem` mehr. **Muss gegen 5.16.0 rot sein** |

Gegenprobe: in `commands.toolbar` das Hervorheben weglassen → APD-142/T-38 muss rot werden. **Wortlaut:** keine Regel ändert sich.

**Bau-Frage (Entwurf):** geht in der Bau-Frage zu Stufe 2 auf (`arbeit/APD-149 Stufe 2 0057 Entscheidungsvorlage.md`, Abschnitt 8): ‚… und die Vorlage auf `commands` umstellen‘. Umsetzung durch denselben Hilfsagenten, etwa 30 min mehr.

---

## 2. Stufe 3: Kopfzeile (`navigationbar`) und Seitenleiste (`splitview`)

| Nr. | Befund | Quelle |
|---|---|---|
| APD-142/F-4 | Die Kopfzeile steht im Reiselogbuch siebenmal als eigenes Markup: für das iPad viermal (Reiselogbuch, gesperrt, gelöscht, leer), für das iPhone dreimal (Reiselogbuch, gesperrt, gelöscht). In der Vorlage steht sie dreimal. | `index.html` 782, 936–946, 981–991, 1070, 1141 · `vorlage/index.html` 143–147, 172 |
| APD-142/F-5 | **Überflüssig:** `--bar-h` und `--pnav-h` wirken nicht mehr, seit der Inhalt im Rollbereich `.rolle` liegt. Die App misst und setzt `--bar-h` an vier Stellen umsonst. | gemessen in Chromium: beide auf 500 px gesetzt, Lage aller Teile unverändert (iPad quer, iPad hoch, iPhone hoch); Gegenprobe mit `--side-w` verschiebt den Inhalt |
| APD-142/F-6 | **Toter Code:** `isWide()` heißt heute dasselbe wie ‚kein iPhone‘, deshalb ist `sideOver()` immer falsch. Damit entfallen in der App die Abdunkelung und mehrere Zweige. In `ui.js` und `design.css` entfällt der Weg ‚darübergelegt‘ (Geste `'seite'`, `.side-shade`, `#side.over`), denn auch die Vorlage meldet `possible: () => false`. | `index.html` 1171–1173, 1203–1221 · `ui.js` 3099–3262 · `vorlage/index.html` 391 |
| APD-142/F-7 | **APD-156 ist größer als bekannt:** Die Seitenleiste ist so breit wie ihr längster Titel. Mit einem langen Titel springt sie bei ‚Zuletzt gelöscht‘ von 420 auf 340 px, der Inhalt springt mit. Im Backlog stehen 353 auf 340 px. | gemessen in Chromium, iPad quer und hoch |
| APD-142/F-8 | Drei Merker der App (`phoneList`, `startList`, `sideOpen`) und die Anmeldung mit `navRegister` beschreiben zusammen einen Zustand: Welche Spalte ist zu sehen? Die Vorlage hat dieselben. 11 Prüfdateien lesen `phoneList`. | `index.html` 16 Stellen `phoneList`, 14 Stellen `sideOpen` |
| APD-142/F-9 | Die App baut bei jedem Wechsel (iPhone ↔ iPad, Textgröße, Breite 700 px) selbst neu auf, die Vorlage hat dafür eine zweite, kürzere Fassung. | `index.html` 2112–2131 · `vorlage/index.html` 406–413 |

**Blick in den Bean-Katalog:** Keine vorhandene Bean löst das. Die Bausteine sind da: `commands.toolbar` (Schaltflächen rechts), `searchfield` (zweite Zeile), `scrollanchor` (Lage der Liste). Die neuen Beans setzen sie zusammen.

**So macht es Apple**

- **Kopfzeile:** Jede Ansicht beschreibt nur Titel und Schaltflächen ([`UINavigationItem`](https://developer.apple.com/documentation/uikit/uinavigationitem)). Die Leiste zeichnet das System.
- **Zurück und Seitenleiste:** [`UISplitViewController`](https://developer.apple.com/documentation/uikit/uisplitviewcontroller) entscheidet selbst, ob eine oder zwei Spalten zu sehen sind ([`isCollapsed`](https://developer.apple.com/documentation/uikit/uisplitviewcontroller/iscollapsed)), und bringt die Wischgeste mit.
- **Breite:** Die Spalte hat eine gewünschte Breite mit Mindest- und Höchstwert ([`preferredPrimaryColumnWidth`](https://developer.apple.com/documentation/uikit/uisplitviewcontroller/preferredprimarycolumnwidth)). Sie hängt an der geteilten Ansicht, nicht an der gerade gezeigten Liste.

**Möglichkeiten**

| | a) Zwei Beans, zwei Versionen **(Empfohlen)** | b) Zwei Beans, eine Version | c) Nur `navigationbar` |
|---|---|---|---|
| Was sie kann | zuerst `navigationbar`: Titel, Schloss, Zurück bzw. panel-left, Schaltflächen aus `commands`, Suchzeile. Danach `splitview`: Spalten, Ein- und Ausblenden, Gesten, Neuaufbau, Breite | dasselbe auf einmal | Seitenleiste und Merker bleiben in jeder App |
| Weniger Code in der App | rund 50, danach rund 75 Zeilen | rund 125 Zeilen | rund 50 Zeilen |
| Aufräumen | APD-142/F-5 mit der ersten, APD-142/F-6, F-8, F-9 und APD-156 mit der zweiten Version | alles | nur APD-142/F-5 |
| Neue Testfälle (automatisch) | etwa 8 und 14 | etwa 22 | etwa 8 |
| Voller Prüflauf | etwa +2 und +4 min | etwa +6 min | etwa +2 min |
| Risiko | Wird ein Prüflauf rot, ist die Ursache schnell eingegrenzt | Kopfzeile, Gesten und Drehen ändern sich gleichzeitig, sehr viele Prüfungen sind betroffen | gering |

**Warum a:** In der Analyse 0051 stand Stufe 3 als eine Version. Seitdem ist klar, dass `splitview` auch Gesten und Drehen aus `ui.js` übernimmt. Zwei kleine Versionen passen besser zu 0 Nr. 8 und kosten einen Prüflauf mehr (rund 130 min).

**Breite der Seitenleiste (löst APD-156)**

- **a) Die Breite der Hauptliste gilt überall (Empfohlen):** ‚Zuletzt gelöscht‘ übernimmt sie. Die Hauptliste sieht aus wie heute.
- b) Eine feste Breite, z. B. 360 px: noch ruhiger, aber lange Titel brechen früher um und die Seitenleiste sieht anders aus als heute.

---

## 3. Stufe 4: Felder und Datum

| Nr. | Befund | Quelle |
|---|---|---|
| APD-142/F-10 | **Fehler:** siehe Abschnitt 4 (Ziffern gehen im Betragsfeld verloren). | `index.html` 873–886 |
| APD-142/F-11 | Drei Zahlenfelder, zwei Bauarten: Gesamtausgaben und Preis mit `bindMoney`, Kilometer mit eigenem Code. Das entschiedene hellgraue Muster ‚0,0‘ fehlt bei den Kilometern (Preis und Ausgaben haben ‚0,00‘). | `index.html` 873–886, 1622, 1688–1693 |
| APD-142/F-12 | Datumstexte entstehen an vielen Stellen von Hand: 8 Funktionen in der App, 5 Stellen in `ui.js` (Backup, Abgleich, Bericht, ‚Zuletzt gelöscht‘, Messung). R-10.7 schreibt das Format allgemein vor. | `index.html` 372–407 · `ui.js` 1513, 1630, 1910, 2380, 5139 |
| APD-142/F-13 | Zwei Funktionen messen die Feldbreite über eine Zeichenfläche. Seit Safari 26.2 kann das CSS selbst (`field-sizing: content`). Ob es auch für Datumsfelder wirkt, ist nicht geprüft. | `index.html` 687–706 · [MDN-Daten](https://github.com/mdn/browser-compat-data/blob/main/css/properties/field-sizing.json) |
| APD-142/F-14 | Eingabehilfen für mehrzeilige Felder: Vorschlag als neue Zeile, Smiley einfügen, Diktier-Hinweis. ‚Link aus‘ beim Essen gehört zum Reiselogbuch. | `index.html` 674–724, 1370, 607 |

**Schon entschieden, wird nicht neu gefragt:** Kilometer, Preis und Gesamtausgaben werden eine Bean `decimal` mit Eingabemuster (APD-136). Datum und Eingabehilfen werden auch Beans (APD-142/J-13).

**So macht es Apple:** [`NumberFormatter`](https://developer.apple.com/documentation/foundation/numberformatter/maximumintegerdigits) beschreibt ein Zahlenfeld über Eigenschaften wie die höchste Zahl der Vorkommastellen. Ein [`TextField`](https://developer.apple.com/documentation/swiftui/textfield) mit Zahl übernimmt den Wert erst nach der Eingabe. Für Datumstexte gibt es eine Stelle ([`Date.FormatStyle`](https://developer.apple.com/documentation/foundation/date/formatstyle)). **Abweichung:** Unser Tausenderpunkt erscheint schon beim Tippen (R-5.1). Das bleibt, muss dann aber den Cursor richtig mitführen.

**Möglichkeiten**

- **a) Vier kleine Beans (Empfohlen):** `decimal`, `datepicker` (Datumsfeld so breit wie das Datum), `dateformatter` (alle Datumstexte, auch die in `ui.js`), `textview` (Eingabehilfen). Alles, was `ui.js` heute für jedes Feld von selbst macht (ⓧ, Cursor am Ende, Großbuchstabe), bleibt, wie es ist. Etwa 16 Testfälle, etwa +3 min.
- b) Zuerst die gemeinsame Grund-Bean `field` (APD-136), die auch ⓧ, Cursor und Fehlermeldungen übernimmt, darauf die vier: am saubersten, aber ein großer Umbau aller Felder, etwa 35 Testfälle, etwa +6 min. Gehört eher zu APD-135 (`ui.js` in Module).
- c) Nur `decimal`: der kleinste Schritt, Datum und Eingabehilfen bleiben doppelt. Etwa 7 Testfälle, etwa +1 min.

Die Namen `datepicker`, `dateformatter` und `textview` sind Vorschläge nach UIKit und Foundation (`UIDatePicker`, `DateFormatter`, `UITextView`). `field` bleibt für später möglich, a verbaut nichts.

---

## 4. Fehler im Betragsfeld: Ziffern gehen verloren

**Nachgestellt** in Chromium und WebKit mit Reiselogbuch 3.73.0, Feld Gesamtausgaben:

1. Im Feld steht ‚234,00‘. Antippen, dann noch einmal vor die 2 tippen.
2. ‚15‘ eingeben, gewollt ist ‚15.234,00‘.
3. **Ergebnis: ‚1.234,00‘, und genau das wird gespeichert.** Die 5 fehlt ohne Meldung.

**Ursache:** Nach der ersten Ziffer setzt `bindMoney` den Punkt neu und schreibt den Text ins Feld zurück. Dabei springt der Cursor ans Ende. Die nächste Ziffer landet hinter ‚,00‘ und wird dort abgeschnitten. Dasselbe passiert nach der Rücktaste mitten in der Zahl (in Chromium geprüft). Der Preis des Quartiers nutzt dieselbe Funktion, an ihm habe ich es nicht eigens nachgestellt.

**Behebung:** Cursor nach dem Zurückschreiben an dieselbe Ziffer setzen (gezählt nach Ziffern, nicht nach Punkten), rund 5 Zeilen.

**Warum fiel es nicht auf?** `ablauf-preis-km` und `ablauf-gesamt` leeren das Feld zuerst und tippen den Betrag dann der Reihe nach. Eine Änderung in der Mitte kommt nicht vor.

**Möglichkeiten**

- **a) Mit der nächsten Version, zusammen mit Stufe 2 (Empfohlen):** Die Reiselogbuch-Version wird ohnehin gebaut und voll geprüft. `decimal` übernimmt die Lösung später.
- b) Sofort als eigene Korrektur 3.73.1: schneller am Gerät, kostet einen vollen Prüflauf mehr (rund 130 min).
- c) Erst mit Stufe 4: der Fehler bleibt mehrere Versionen lang.

**Testfall-Liste**

| Nr. | Prüfung | Handlung | Erwartet |
|---|---|---|---|
| APD-142/T-41 | `ablauf-preis-km` | ‚234,00‘, Cursor vor die 2, ‚15‘ tippen; Gesamtausgaben und Preis, iPad und iPhone | ‚15.234,00‘, gespeichert 15234. **Muss gegen 3.73.0 rot sein** |
| APD-142/T-42 | `ablauf-preis-km` | ‚1.234,00‘, Cursor hinter die 2, Rücktaste, dann ‚9‘ | ‚1.934,00‘. **Muss gegen 3.73.0 rot sein** |
| APD-142/T-43 | `ablauf-preis-km` | Betrag von leer tippen, Komma, zwei Stellen, verlassen | wie heute |

**Ins Backlog übernehmen?** Vorschlag: RLB, Priorität 1. Die Nummer vergibt die Sitzung, die den Eintrag schreibt.

---

## 5. Stufe 5: Smiley-Leiste und Hinweisleiste

| Nr. | Befund | Quelle |
|---|---|---|
| APD-142/F-15 | Die Smiley-Leiste braucht rund 85 Zeilen in der App: Reihenfolge nach Häufigkeit, Zähler, Entfernen, Zurücksetzen, Einfügen. Designrichtlinie 8 und 15.12 beschreiben sie schon allgemein. Es gibt zwei Exemplare mit eigenen Daten (Kommentar, Essen). | `index.html` 636–664, 707–724, 1373–1410 |
| APD-142/F-16 | Die Hinweisleiste gibt es zweimal mit denselben Farben und Maßen: ‚gesperrt‘ in der App und ‚gelöscht‘ in der Bean `recentlydeleted`. | `index.html` 127–145, 948–953 · `v5/design.css` 622–627 |
| APD-142/F-17 | Zähler und entfernte Smileys stehen im Backup. Ihre Schlüssel (`moodUsage`, `hiddenMoods`, `foodUsage`, `hiddenFood`) dürfen nicht umbenannt werden (R-9.2). | `index.html` 186–262 |

**So macht es Apple:** Ein Tipp steht als Kasten im Inhalt, mit Symbol, Text, Schaltflächen und x ([`TipView`](https://developer.apple.com/documentation/tipkit/tipview), [HIG – Offering help](https://developer.apple.com/design/human-interface-guidelines/offering-help)). Für die Smiley-Leiste kenne ich kein direktes Vorbild.

**Möglichkeiten für die Hinweisleiste**

- **a) Die Bean `notice` bekommt die Form Leiste (Empfohlen):** neue Eigenschaften für Symbol und x, dazu ein Ereignis beim Schließen. ‚Gesperrt‘ und ‚gelöscht‘ nutzen beide dieselbe Leiste. R-3.10 nennt die Leiste schon als Ausnahme von ‚mittig‘. Etwa 4 Testfälle, etwa +1 min.
- b) Eine eigene Bean `tip`: klarer getrennt, aber eine zweite Bean für fast dasselbe. Etwa 6 Testfälle, etwa +1 min.

**Smiley-Leiste:** Bean `emojibar` (Name aus der Analyse 0051). Die App übergibt nur die Standard-Smileys und ihre Daten. Hier sehe ich nur diesen einen sinnvollen Weg. Etwa 7 Testfälle, etwa +2 min.

---

## 6. Entscheidungen für das Sammelfenster

| Nr. | Frage | Empfehlung |
|---|---|---|
| 1 | Vorlage auf `commands` umstellen, zusammen mit Stufe 2? | **ja** (Abschnitt 1, a) |
| 2 | Stufe 3: a) zwei Versionen, b) eine Version, c) nur Kopfzeile? | **a** |
| 3 | Breite der Seitenleiste: a) wie die Hauptliste, b) fest? | **a**, APD-156 geht darin auf |
| 4 | Stufe 4: a) vier kleine Beans, b) zuerst `field`, c) nur `decimal`? | **a** |
| 5 | Fehler im Betragsfeld: a) mit Stufe 2, b) sofort als 3.73.1, c) mit Stufe 4? | **a**, dazu ins Backlog mit Priorität 1 |
| 6 | Stufe 5, Hinweisleiste: a) Form von `notice`, b) eigene Bean `tip`? | **a** |

**Wirkung (0 Nr. 31):** Qualität: ein Datenfehler weg, die Mehr-Schaltfläche der Bean wird geprüft, der Inhalt springt nicht mehr · Token: je Stufe einmal ein Hilfsagent, danach rund 330 Zeilen weniger in der App (50 + 75 + 95 + 110) · Zeit: über alle Stufen etwa +13 min je vollem Prüflauf, dazu ein voller Prüflauf mehr, weil Stufe 3 geteilt wird.
