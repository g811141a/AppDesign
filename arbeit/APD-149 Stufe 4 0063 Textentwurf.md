# Stufe 4 – Textentwurf (Sitzung AppDesign 0063)

Die Hauptsitzung trägt die Texte ein und setzt Versionen, Datum und Nummer des Usertests. Geplant sind AppDesign 5.19.0 und Reiselogbuch 3.76.0; so steht es auch in den Kommentaren. Zweig
`bau-0063-stufe4` in AppDesign und ReiseLogBuch, er setzt auf `bau-0063-field` auf. Vorlage: ‚APD-149 Stufe 4 0061 Bau-Vorlage.md‘ auf dem Zweig `vorarbeit-prio1`.

## 1. AppDesign `CHANGELOG.md`

```
**APD-149 Stufe 4 – neue AD-Bean `textview` für mehrzeilige Textfelder**

- **`v5/ui.js`:** `AD.createTextview(textarea)` setzt Vorschläge als neue Zeile ans Ende (`appendLine`) und Smileys neben andere Smileys oder in eine neue Zeile (`insertSymbol`). Bis 5.18.0 stand
  das im Reiselogbuch.
- **Fehler behoben:** Hast du ein Feld mit dem ⓧ geleert und dann einen Vorschlag oder Smiley angetippt, blieb ‚Rückgängig‘ stehen, und ein Tipp darauf löschte den Vorschlag wieder. Jetzt steht dort
  das ⓧ (R-5.6). Durchgerutscht, weil die Prüfungen nach dem Leeren nur getippt haben.
- **Fehler behoben:** Stand der Cursor ganz am Anfang vor einer leeren Zeile, kam mit dem Smiley eine leere Zeile zu viel dazu. Durchgerutscht, weil keine Prüfung den Cursor dorthin setzte.
- **`katalog/textview.js`:** Vorführung auf der Seite und im Fenster mit langem Text.
- **Prüfungen:** `bean-katalog` APD-149/S-83 und APD-149/S-84 mit der Gegenprobe `katalog:rollenVergessen`.
- AD-Bean: `textview` (neu; Liste in Designrichtlinie 15)

**APD-149 Stufe 4 – neue AD-Beans `decimal`, `datepicker` und `dateformatter`**

- **`decimal`:** ein Feld für alle Zahlen mit Komma, mit Einheit und hellgrauem Muster. Was über die Höchstzahl der Stellen ginge, nimmt es nicht an, der Cursor bleibt an seiner Ziffer, eingefügter
  Text wird gelesen (‚1.234,50 €‘, ‚1,234.50‘). Bis 5.18.0 hatte das Reiselogbuch dafür zwei eigene Lösungen (RLB-138, RLB-139).
- **Ein getippter Punkt gilt in Zahlenfeldern als Komma.**
- **`datepicker`:** Safaris Datumsfeld mit unserem Kalender-Icon, so breit wie das Datum. Bis 5.18.0 im Reiselogbuch.
- **`dateformatter`:** schreibt Datum und Uhrzeit überall gleich. Bis 5.18.0 stand das an fünf Stellen in `ui.js` und in fünf Funktionen im Reiselogbuch. Die Texte bleiben gleich.
- **Sehr große Schrift am iPhone:** Der Betrag bleibt in der Seite. Bis 5.18.0 ragte ‚100.000,00 €‘ mit Text 53 über den Rand (R-1.10).
- **`v5/design.css`:** Die Klassen `.zahl-schmal`, `.zahl-einheit` und `.datebox` sind weg, dafür gibt es `.ad-decimal…` und `.ad-datepicker…`.
- **Katalog:** drei neue Seiten; ‚geplant‘ ist leer.
- **Prüfungen:** `bean-katalog` APD-149/S-70 bis APD-149/S-74, APD-149/S-77, APD-149/S-78 und APD-149/S-80 (mit APD-142/T-41, APD-142/T-42, APD-142/T-45, APD-142/T-48 und APD-142/T-49), Gegenproben
  `katalog:cursorEnde` und `katalog:utcTag`; `schnittstelle-regeln` APD-149/S-82.
- AD-Beans: `decimal`, `datepicker`, `dateformatter` (neu; Liste in Designrichtlinie 15)
```

## 2. Reiselogbuch `CHANGELOG.md`

```
- **Vorschläge und Smileys über die AD-Bean `textview` (AppDesign APD-149 Stufe 4):** Sie kommen an dieselbe Stelle wie bisher.
- **ⓧ nach dem Leeren:** Hast du ‚Verlauf‘ oder ‚Wie war was?‘ mit dem ⓧ geleert und dann einen Vorschlag oder Smiley angetippt, steht jetzt wieder das ⓧ im Feld. Vorher blieb ‚Rückgängig‘ stehen, und
  ein Tipp darauf löschte den Vorschlag.
- **Zahlenfelder über die AD-Bean `decimal`:** Gesamtausgaben, Preis und Kilometer verhalten sich jetzt gleich. Im leeren Kilometerfeld steht hellgrau ‚0,0‘. Ein getippter Punkt gilt als Komma: Aus
  ‚12.50‘ wird im Preis 12,50, vorher 1.250.
- **Kilometer:** Eine Ziffer zu viel nimmt das Feld auch in der Mitte nicht an.
- **Datumsfelder und Datumstexte** kommen aus den AD-Beans `datepicker` und `dateformatter`. Sie sehen aus wie bisher.
- **Prüfungen:** `ablauf-preis-km` APD-149/S-75 (neu).
```

## 3. Designrichtlinie allgemein

**15, Liste der AD-Beans, neue Zeile vor `segmentedcontrol`:**

```
| `textview` | Eingabe | `AD.createTextview(textarea)` | `text` | – | `appendLine(text)` · `insertSymbol(symbol)` | `change` (`{ text }`) | R-5.2, R-4.5, R-1.13 | 8 |
```

**Weitere Zeilen und Sätze:** Die Zeilen für `decimal`, `datepicker` und `dateformatter`, der neue Wortlaut von R-5.1 und die Ergänzungen in 8 und 10 stehen in ‚0061 Wortlaut gesammelt.md‘ bzw. in der
Bau-Vorlage. Sie passen unverändert zum gebauten Stand.

## 4. `tests/README.md`

- **Zeile `katalog.mjs`, am Ende:** „Seit 5.19.0 (APD-149/S-83, APD-149/S-84) die AD-Bean `textview`: Vorschläge, leere Zeile, Smileys, neue Zeile im Bild; Gegenprobe `katalog:rollenVergessen`.“
- **Zeile `katalog.mjs`, danach:** „Seit 5.19.0 auch `decimal` (APD-149/S-70 bis APD-149/S-74, APD-149/S-77: tippen, in der Mitte ändern, einfügen, ⓧ, verlassen, Breite bei Text 33 und 53; Gegenprobe
  `katalog:cursorEnde`), `datepicker` (APD-149/S-78) und `dateformatter` (APD-149/S-80 in Berlin und New York; Gegenprobe `katalog:utcTag`).“
- **Zeile `schnittstelle.mjs`, am Ende:** „Seit 5.19.0 (APD-149/S-82): Datumstexte, Zahlen- und Datumsfelder nur aus den AD-Beans.“
