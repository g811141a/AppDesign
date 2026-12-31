# Stufe 4: `decimal`, `datepicker`, `dateformatter`, `textview` – Bau-Vorlage (Sitzung AppDesign 0061)

**Stand 22.12.2026** · Vorarbeit nach 0 Nr. 25, nichts gebaut. Gelesen an 5.16.1 und 3.73.1. **Schon entschieden:** Bau nach der Grund-Bean `field` (`APD-136 field 0061 Bau-Vorlage.md`); eine Bean `decimal` für Kilometer, Preis und Gesamtausgaben mit hellgrauem Eingabemuster (17.11.2026, `0123 Kapselung Klärung.md`). Befunde: `APD-142 0058 Entscheidungsvorlage.md`, Abschnitt 3 (APD-142/F-10 bis APD-142/F-14).

## Was sich für dich ändert

- **Kilometer:** Im leeren Feld steht hellgrau ‚0,0‘, wie beim Preis ‚0,00‘.
- **Alle Zahlenfelder:** Eine Ziffer zu viel nimmt das Feld nicht an. Der Cursor bleibt an seiner Stelle.
- **Punkt getippt:** Er gilt in allen Zahlenfeldern als Komma. Heute wird aus ‚12.50‘ im Preis ‚1.250‘.
- Datumsfelder und Smileys verhalten sich wie heute.

## Schnittstelle

**`decimal`** · Vorbild [`NumberFormatter`](https://developer.apple.com/documentation/foundation/numberformatter): [`maximumIntegerDigits`](https://developer.apple.com/documentation/foundation/numberformatter/maximumintegerdigits), [`maximumFractionDigits`](https://developer.apple.com/documentation/foundation/numberformatter/maximumfractiondigits), [`usesGroupingSeparator`](https://developer.apple.com/documentation/foundation/numberformatter/usesgroupingseparator)

| Teil | Name | Kilometer | Preis, Ausgaben |
|---|---|---|---|
| Anlegen | `AD.createDecimal(element, { … })`, `element` ist ein leerer Platz | | |
| Eigenschaften | `maximumFractionDigits` (2) | 1 | 2 |
| | `maximumIntegerDigits` (9) | 2 | 9 |
| | `usesGroupingSeparator` (ein) | aus | ein |
| | `allowsZero` (ein; aus = 0 wird leer) | aus | ein |
| | `unit` (`''`, steht rechts daneben) | ‚km‘ | ‚€‘ |
| | `placeholder` (leer = aus den Stellen, z. B. ‚0,00‘) | ‚0,0‘ | ‚0,00‘ |
| | `minimumWidth` (`''`, Text, der mindestens passt) | ‚99,9‘ | ‚100.000,00‘ |
| | `id` · `label` | Kennung und Name des Felds | |
| | `value` | Zahl oder `null`, lesen und setzen; setzen meldet nichts | |
| Nur lesen | `element` | das Eingabefeld | |
| Methoden | `string(number)` | Text wie nach dem Verlassen, für Anzeige und Ausgabe | |
| Ereignisse | `change` | `{ value }`, bei jeder gültigen Eingabe | |

**Regeln des Tippens** (eine Stelle statt zwei)

1. Ziffern, ein Komma. Ein getippter Punkt wird zum Komma, ein zweites Komma nimmt das Feld nicht an.
2. ‚,5‘ wird ‚0,5‘. Führende Nullen fallen weg, wenn eine Ziffer folgt.
3. Eine Ziffer über der Höchstzahl nimmt das Feld nicht an, es bleibt genau wie vorher. Das betrifft auch die Nachkommastellen in der Mitte.
4. Der Cursor bleibt an seiner Ziffer, gezählt ohne Tausenderpunkte.
5. **Einfügen:** Leerzeichen, ‚€‘ und ‚km‘ fallen weg. Sind Punkt und Komma da, trennt das letzte Zeichen die Nachkommastellen. Ein einzelner Punkt mit genau drei Ziffern dahinter ist ein Tausenderpunkt, sonst ein Komma.
6. Beim Verlassen kommen fehlende Nachkommastellen dazu.

**`datepicker`** · Vorbild [`UIDatePicker`](https://developer.apple.com/documentation/uikit/uidatepicker), Form [`compact`](https://developer.apple.com/documentation/uikit/uidatepickerstyle/compact)

| Teil | Name |
|---|---|
| Anlegen | `AD.createDatepicker(element, { … })` |
| Eigenschaften | `value` (`''`, `JJJJ-MM-TT`) · `minimumDate` (`''`) · `maximumDate` (`''`) · `id` · `label` |
| Nur lesen | `element` |
| Ereignisse | `change` – `{ value }` |

Sie zeichnet Safaris Datumsfeld mit unserem Kalender-Icon und hält es so breit wie das Datum, auch nach Änderung und Textgröße.

**`dateformatter`** · Vorbild [`DateFormatter`](https://developer.apple.com/documentation/foundation/dateformatter). `ui.js` legt die eine Bean der Seite an (`AD.dateformatter`).

| Methode | Ergebnis | Heute in |
|---|---|---|
| `string(date, 'date')` | 05.03.2026 | App `fullDate`, ‚Zuletzt gelöscht‘ (2380) |
| `string(date, 'dayMonth')` | 05.03. | App `shortDate` |
| `string(date, 'weekday')` | Do, 05.03. | App `dayLabel` |
| `string(date, 'full')` | Donnerstag, 05.03.2026 | App `longDayLabel` |
| `string(date, 'time')` | 14:07 | App `nowStamp` |
| `string(date, 'dateTime')` | 05.03.2026 um 14:07 | Backup (1631) |
| `string(date, 'file')` · `string(date, 'fileTime')` | 2026.03.05 · 2026.03.05 14.07 | App `nowStamp`, Backup (1514), Bericht (1910) |

`date` ist `JJJJ-MM-TT`, ein Zeitpunkt in ms oder ein `Date`. Der Abgleichbericht (1844) schreibt heute ‚05.03.2026 14:07‘ ohne ‚um‘. Das bleibt mit `{ separator: ' ' }`. Der Name der Messdatei (5151) folgt R-1.6 und bleibt, wo er ist.

**Das Rechnen mit Tagen bleibt in der App** (`addDays`, `tripDays`, `todayISO`). Kein anderer Baustein braucht es. Kommt eine zweite App dazu, wird daraus ein eigenes Thema.

**`textview`** · Vorbild [`UITextView`](https://developer.apple.com/documentation/uikit/uitextview)

| Teil | Name | Bedeutung |
|---|---|---|
| Anlegen | `AD.createTextview(textarea)` | für ein vorhandenes mehrzeiliges Feld |
| Eigenschaften | `text` | lesen und setzen, das Feld wächst mit |
| Methoden | `appendLine(text)` | Vorschlag als neue Zeile, rollt sie ins Bild (heute `appendLine`) |
| | `insertSymbol(symbol)` | Smiley neben Smileys, sonst in neuer Zeile (heute `insertEmoji`) |
| Ereignisse | `change` | `{ text }`, auch nach den beiden Methoden |

‚Link aus‘ und die Zeile ‚🎤 Zum Diktieren …‘ bleiben in der App. Das eine ist eine Eigenheit des Reiselogbuchs, das andere ein fester Satz.

## Umbau

| Datei | Was |
|---|---|
| `v5/ui.js` | vier Beans, die Datumstexte an 5 Stellen auf `dateformatter`. `money`, `formatEuro` und `thousands` bleiben als Kurzwege, bis die Ausgabe umgestellt ist |
| `v5/design.css` | `.zahl-schmal`, `.zahl-einheit` (219–222), `.datebox` (282–285) und `.kosten > span` (290) unter die neuen Klassen |
| `ReiseLogBuch/index.html` | `fitDate`, `fitMoney`, `dateBox`, `insertEmoji`, `appendLine`, `bindMoney`, `fKmDay.oninput`, `fmtKm` und fünf Datumsfunktionen entfallen, rund 75 Zeilen |
| Katalog | `decimal.js`, `datepicker.js`, `dateformatter.js`, `textview.js`; ‚geplant‘ ist danach leer |

**Zum Aufpassen:** 3.73.1 behebt Beträge und Kilometer in zwei eigenen Lösungen (RLB-138, RLB-139). `decimal` übernimmt beide mit ihren Prüfungen APD-142/T-41 bis APD-142/T-50.

## Testfall-Liste

`katalog` prüft die Beans einmal vollständig, die App nur die Anbindung. Alle in Chromium und WebKit, iPad quer und iPhone hoch.

| Nr. | Prüfung | Handlung | Erwartet |
|---|---|---|---|
| APD-149/S-70 | `katalog` (neu) | Tabelle aus rund 30 Eingaben für beide Ausprägungen, von leer getippt: ‚0,8‘, ‚,5‘, ‚007‘, ‚123‘, ‚1,25‘, ‚12.5‘, ‚1500,5‘, ‚1234567890‘, ‚1,2,3‘ | Text und `value` je Zeile der Tabelle |
| APD-149/S-71 | `katalog` (neu) | Ändern in der Mitte: APD-142/T-41, APD-142/T-42, APD-142/T-45, APD-142/T-48, APD-142/T-49 | Text, `value` und Cursor stimmen. **Gegenprobe:** Cursor nicht setzen, muss rot werden |
| APD-149/S-72 | `katalog` (neu) | einfügen: ‚1.234,50 €‘, ‚1,234.50‘, ‚12.50‘, ‚1.250‘, ‚abc‘ | 1.234,50 · 1.234,50 · 12,50 · 1.250 · unverändert |
| APD-149/S-73 | `katalog` (neu) | ⓧ, dann Rückgängig | leer mit Muster, danach alter Text und `value` |
| APD-149/S-74 | `katalog` (neu) | verlassen mit ‚12‘, ‚12,5‘, ‚0‘ und leer | 12,00 · 12,50 · 0,00 bzw. bei Kilometern leer · leer |
| APD-149/S-75 | `ablauf-preis-km` (anpassen) | Kilometerfeld leer | hellgrau ‚0,0‘. **Muss gegen die vorige Version rot sein** |
| APD-149/S-76 | `ablauf-preis-km`, `ablauf-gesamt` (vorhanden) | tippen, speichern, Ausgabe | gespeicherte Zahlen und Ausgabe wie heute |
| APD-149/S-77 | `hig` (vorhanden) | Breite der Zahlenfelder bei Text 17, 33, 53 | nichts abgeschnitten, ⓧ passt daneben |
| APD-149/S-78 | `katalog` (neu) | Datum wählen, leeren, Textgröße 33 | `change` einmal, Feld so breit wie das Datum, Icon mit kurzem Abstand |
| APD-149/S-79 | `ablauf-einstellen` (vorhanden) | Von und Bis ändern, Bis vor Von | Fehlermeldung wie heute |
| APD-149/S-80 | `katalog` (neu) | alle acht Formen für 05.03.2026, 29.02.2028 und 01.01.2027 0:05 | feste Texte. **Gegenprobe:** Zeitzone New York, Datum darf nicht um einen Tag springen |
| APD-149/S-81 | `backup` (vorhanden) | Dateinamen und ‚Letztes Backup …‘ | wie heute |
| APD-149/S-82 | `schnittstelle` (erweitern) | `ui.js` und App lesen | kein `padStart` außerhalb von `dateformatter` und Messung, kein `bindMoney`, `fitDate`, `fullDate`. **Muss gegen die vorige Version rot sein** |
| APD-149/S-83 | `katalog` (neu) | `appendLine` bei leerem Feld, Text mit und ohne leere letzte Zeile, Cursor oben | neue Zeile am Ende, keine doppelte Leerzeile, Zeile im Bild |
| APD-149/S-84 | `katalog` (neu) | `insertSymbol` in leerer Zeile, hinter Smiley, mitten im Text | wie Designrichtlinie 8 |
| APD-149/S-85 | `ablauf-feld-*` (vorhanden) | Vorschläge, Smileys, Diktat | wie heute |

## Wortlaut-Entwurf

**R-5.1, alt:** „Datumsfelder so breit wie das Datum mit Kalender-Icon; Betragsfelder rechtsbündig, ‚4.850,00 €‘, der Tausenderpunkt schon beim Tippen, fehlende Nachkommastellen ergänzt das Feld beim Verlassen (‚,00‘)“
**neu:** „Datumsfelder so breit wie das Datum mit Kalender-Icon; Betragsfelder rechtsbündig, ‚4.850,00 €‘, der Tausenderpunkt schon beim Tippen, fehlende Nachkommastellen ergänzt das Feld beim Verlassen (‚,00‘); **jedes leere Zahlenfeld zeigt hellgrau sein Muster (‚0,00‘, ‚0,0‘), ein getippter Punkt gilt als Komma, eine Ziffer über der Höchstzahl nimmt es nicht an, der Cursor bleibt beim Tippen an seiner Stelle**“

**R-5.1, Spalte Prüfung, alt:** „Tippen und Verlassen in den Abläufen der App (Reiselogbuch `ablauf-gesamt.mjs`, `ablauf-preis-km.mjs`) – bis die AD-Bean `decimal` (APD-136) es allgemein prüft“
**neu:** „Tippen, Ändern, Einfügen und Verlassen am Bean-Katalog `decimal`, die Anbindung in den Abläufen der App“

**Designrichtlinie 8, ‚Beträge‘, Ergänzung am Ende:** „**Technisch:** AD-Beans `decimal` (Zahlen), `datepicker` (Datumsfelder), `textview` (Vorschläge und Smileys im Text), Liste in 15.“

**Designrichtlinie 10, ‚Datumsformat in Texten …‘, Ergänzung am Ende:** „Alle Datumstexte kommen aus der AD-Bean `dateformatter`.“

**Designrichtlinie 15, neue Zeilen der Liste:**

> | `decimal` | Eingabe | `AD.createDecimal(element, { … })` | `maximumFractionDigits` (2) · `maximumIntegerDigits` (9) · `usesGroupingSeparator` (ein) · `allowsZero` (ein; aus = 0 wird leer) · `unit` (`''`) · `placeholder` (aus den Stellen, z. B. ‚0,00‘) · `minimumWidth` (`''`, Text, der mindestens passt) · `id` · `label` · `value` (`null`, Zahl) | `element` | `string(number)` | `change` (`{ value }`) | R-5.1, R-5.6, R-5.8, R-1.13 | 8, 15.11 |
> | `datepicker` | Eingabe | `AD.createDatepicker(element, { … })` | `value` (`''`, JJJJ-MM-TT) · `minimumDate` (`''`) · `maximumDate` (`''`) · `id` · `label` | `element` | – | `change` (`{ value }`) | R-5.1, R-1.13 | 8 |
> | `dateformatter` | Dienste | ui.js legt die eine Bean der Seite an (`AD.dateformatter`) | – | – | `string(date, style, { separator })` (`date` · `dayMonth` · `weekday` · `full` · `time` · `dateTime` · `file` · `fileTime`) | – | R-10.7, R-1.13 | 10 |
> | `textview` | Eingabe | `AD.createTextview(textarea)` | `text` | – | `appendLine(text)` · `insertSymbol(symbol)` | `change` (`{ text }`) | R-5.2, R-4.5, R-1.13 | 8 |

## Bau-Frage (Entwurf)

‚Soll ich Version 5.21.0 mit Reiselogbuch 3.78.0 erstellen (Zahlenfelder als Bean `decimal`; Datum und Eingabehilfen als Beans `datepicker`, `dateformatter` und `textview`; Prüflauf Stufe voll)?‘

- **Umsetzung:** ein Hilfsagent, Schätzung 2,5 bis 3 Stunden.
- **Vorprüfungen:** a) voll: APD-149/S-71 (Gegenprobe), APD-149/S-75 und APD-149/S-82 rot, danach `katalog`, `ablauf-preis-km`, `ablauf-gesamt`, `ablauf-einstellen`, `ablauf-feld-*` und `backup` grün in beiden Browsern, etwa 30 min **(Empfohlen)** · b) nur WebKit, etwa 20 min · c) keine.
- **Prüflauf:** etwa +3 min.

**Wirkung:** Qualität: Zahlen lassen sich nicht mehr falsch speichern, geprüft an einer Stelle. Token: rund 75 Zeilen weniger in der App. Zeit: ein voller Prüflauf.
