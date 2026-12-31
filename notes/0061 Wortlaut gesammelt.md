# Wortlaut gesammelt (Sitzung AppDesign 0061)

**Stand 22.12.2026** · alle Sätze der Designrichtlinie, die sich mit 5.18.0 bis 5.20.0 ändern, unverändert aus den Bau-Vorlagen übernommen.

## 5.18.0 · Kopfzeile

**Designrichtlinie 15.3, alt:** „**Zweck:** oberste Zeile des Inhalts. **Technisch:** `.nb`.“
**neu:** „**Zweck:** oberste Zeile des Inhalts. **Technisch:** AD-Bean `navigationbar` (Liste in 15) – die App nennt Titel, Schaltflächen und Suchfeld, die Bean zeichnet die Leiste am iPad und am iPhone.“

**Designrichtlinie 15.17, alt:** „**Seitenkopf** (`.pnav`): bleibt fest oben stehen;“
**neu:** „**Seitenkopf** (AD-Bean `navigationbar`, 15.3): bleibt fest oben stehen;“

**Designrichtlinie 15.22, alt:** „oben die Kopfzeile (`.nb` bzw. `.pnav`, mit Suchzeile)“
**neu:** „oben die Kopfzeile (AD-Bean `navigationbar`, mit Suchzeile)“

**Designrichtlinie 15, neue Zeile der Liste:**

> | `navigationbar` | Navigation und Suche | `AD.createNavigationbar(root, { … })` | `title` (`''`) · `titleSymbol` (`null`, `{ icon, label }` vor dem Titel) · `trailingItems` (`[]`, Einträge wie bei `commands.toolbar`) · `backTitle` (`'Zurück'`, Name der Zurück-Schaltfläche) · `searchfield` (`null`, AD-Bean der Suchzeile) · `commands` (Pflicht mit `trailingItems`) | `element` | `html()` · `refresh()` (nach dem Aufbau) | – | R-2.1, R-2.2, R-2.4, R-1.13 | 15.3, 15.17 |

## 5.18.0 · Alte Wege entfallen

**Designrichtlinie 10, alt:** „(`inform(titel, text, { action: { label, icon, run } })`, z. B. ‚Abgleichbericht anzeigen‘)“
**neu:** „(`AD.presentation.present('alert', { title, message, action: { label, icon, run } })`, z. B. ‚Abgleichbericht anzeigen‘)“

**Designrichtlinie 14, alt:** „optional `onDialogOpen()` (wird bei jedem `openDialog` aufgerufen)“
**neu:** „optional `onDialogOpen()` (wird bei jedem Öffnen eines Fensters aufgerufen)“

**Designrichtlinie 15, Zeile `swipeactions`, alt:** „Einträge wie bei `openMenu` mit `shortTitle`“
**neu:** „Einträge wie in einem Menü der AD-Bean `presentation`, mit `shortTitle`“

**Designrichtlinie 15.6, alt:** „**Technisch:** `.menu` (öffnen mit `openMenu`).“
**neu:** „**Technisch:** `.menu` (Einträge aus `commands`, geöffnet über die AD-Bean `presentation`).“

**Designrichtlinie 15.7, alt:** „**Technisch:** `.pop` (`confirmPop`, mehrere Wege `choosePop`).“
**neu:** „**Technisch:** `.pop` (AD-Bean `presentation`, Art `popover`).“ Dazu im Punkt ‚Mehrere Wege‘ das Wort ‚(`choosePop`)‘ streichen.

**Designrichtlinie 15.17, alt:** „(öffnen aus `openDialog`, Lage in `placeDialogs`)“
**neu:** „(öffnen über die AD-Bean `presentation`, Lage in `placeDialogs`)“

**R-1.14, alt:** „alles andere hängt daran (`AD.openMenu(…)`, `AD.createSync(…)`, …“
**neu:** „alles andere hängt daran (`AD.setHtml(…)`, `AD.createSync(…)`, …“

## 5.18.0 · Seitenleiste

**R-7.1, Ergänzung am Ende der Regel:** „**die Seitenleiste behält ihre Breite, wenn eine Unterliste (z. B. ‚Zuletzt gelöscht‘) die Hauptliste ablöst**“, Prüfung: „`ablauf-zuletzt-geloescht` der App“

**Designrichtlinie 15.4, alt:** „**Technisch:** `#side`, Kacheln `.side-row` in `.side-list`, Backup-Kachel `.side-foot`; die Lage der Liste hält die AD-Bean `scrollanchor`“
**neu:** „**Technisch:** `#side`, Kacheln `.side-row` in `.side-list`, Backup-Kachel `.side-foot`; **Ein- und Ausblenden, Breite und Gesten übernimmt die AD-Bean `splitview`,** die Lage der Liste hält die AD-Bean `scrollanchor`“

**Designrichtlinie 15.17, alt:** „`<html>` bekommt die Klasse `phone` (`applyLayout`, auch beim Drehen); die App baut ihre Seiten danach, ihr `resize`-Handler ruft bei einem Wechsel `render()`.“
**neu:** „`<html>` bekommt die Klasse `phone` (`applyLayout`, auch beim Drehen); **die AD-Bean `splitview` baut Liste und Inhalt bei einem Wechsel neu auf**.“

**Designrichtlinie 15, neue Zeile der Liste:**

> | `splitview` | Navigation und Suche | `AD.createSplitview({ … })` – ein Exemplar je Seite, danach `AD.splitview` | `primary` (Pflicht, Funktion: zeichnet die Liste) · `secondary` (Pflicht, Funktion: zeichnet den Inhalt) · `hasDetail` (`() => true`, ein Eintrag ist offen) · `scrollanchor` (`null`, AD-Bean der Liste) | `isCollapsed` (iPhone-Aufbau) · `topColumn` · `displayMode` · `opened` · `primaryColumnWidth` | `render({ primary, secondary, keepWidth })` · `show(column, change)` · `hide(column)` · `toggle()` | `willShow` · `willHide` · `collapse` | R-7.1, R-7.2, R-7.5, R-8.1, R-1.13 | 15.4, 15.17 |

## 5.18.0 · Zurückwischen vom Rand (nur bei Frage 3 a)

**R-7.5, alt:** „**Zurückwischen von überall im Inhalt** folgt dem Finger“
**neu:** „**Zurückwischen von überall im Inhalt** folgt dem Finger, **vom linken Rand (24 px) auch über seitlich rollendem Inhalt**“

**R-7.5, alt:** „Vorrang an einer Stelle: senkrechtes Rollen, eigenes waagrechtes Rollen, Felder, …“
**neu:** „Vorrang an einer Stelle: senkrechtes Rollen, eigenes waagrechtes Rollen **(außer am linken Rand)**, Felder, …“

**Designrichtlinie 15.17, alt:** „Vorrang haben das senkrechte Rollen, Bereiche mit eigenem waagrechtem Rollen, Felder, …“
**neu:** „Vorrang haben das senkrechte Rollen, Bereiche mit eigenem waagrechtem Rollen **(nicht in den 24 px am linken Rand)**, Felder, …“

## 5.18.0 · Grund-Bean field

**Designrichtlinie 15.11, alt:** „**Technisch** (R-5.3): `setFieldError(felder, zeile, text)` setzt Meldung, roten Rand, `aria-invalid` und `aria-describedby` und sagt eine neue Meldung einmal an (leerer Text nimmt alles weg); `focusFirstInvalid(fenster)` beim Häkchen –“
**neu:** „**Technisch** (R-5.3): AD-Bean `field` – `setError(felder, zeile, text)` setzt Meldung, roten Rand, `aria-invalid` und `aria-describedby` und sagt eine neue Meldung einmal an (leerer Text nimmt alles weg); `focusFirstInvalid(fenster)` beim Häkchen –“

**Designrichtlinie 15.11, alt:** „**Technisch:** eine Schaltfläche `.fclear` für alle Felder (ui.js), abschaltbar mit `data-noclear`, mit Rückgängig Klasse `rueck`;“
**neu:** „**Technisch:** eine Schaltfläche `.ad-field-clear` für alle Felder (AD-Bean `field`), abschaltbar mit `clearButtonMode` bzw. am einzelnen Feld mit `data-noclear`, mit Rückgängig Klasse `undo`;“

**R-5.3, alt:** „(Baustein `setFieldError`, `focusFirstInvalid`)“ **neu:** „(AD-Bean `field`: `setError`, `focusFirstInvalid`)“

**Designrichtlinie 15, neue Zeile der Liste:**

> | `field` | Eingabe | ui.js legt die eine Bean der Seite an (`AD.field`) | `clearButtonMode` (`'whileEditing'`; `'never'` = ohne ⓧ) | `active` (das Feld mit dem Fokus oder `null`) | `setError(fields, element, text)` · `focusFirstInvalid(root)` · `sizeToFit(field)` (so hoch wie der Inhalt) | `clear` · `undo` (`{ field }`) | R-5.2, R-5.3, R-5.5, R-5.6, R-5.11, R-1.13 | 8, 15.11 |

## 5.19.0 · Zahlen, Datum, Eingabehilfen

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

## 5.19.0 · Smiley-Leiste und Hinweisleiste

**R-3.10, alt:** „Ausnahme: Hinweisleisten mit Symbol, Text und x in einer Zeile (z. B. ‚gesperrt‘) bleiben links.“
**neu:** „Ausnahme: Hinweisleisten **(AD-Bean `notice` mit `style: 'bar'`)** mit Symbol, Text und x in einer Zeile (z. B. ‚gesperrt‘, **‚gelöscht‘**) bleiben links.“

**Designrichtlinie 15.12, alt:** „Smiley-Leiste: Verhalten siehe 8; Smileys als runde schwebende 44 × 44-Schaltflächen, Abstand 12 px.“
**neu:** „Smiley-Leiste **(AD-Bean `emojibar`)**: Verhalten siehe 8; **Smileys in einer Auswahl-Kapsel, rechts daneben ↺**.“

Der alte Satz beschreibt einzelne runde Schaltflächen. Gebaut ist seit langem die Kapsel (`mountMoodRow` nutzt `segmentedcontrol.html`). Der neue Satz beschreibt also, was du heute siehst.

**Designrichtlinie 15, Liste:** neue Zeile und Ergänzung

> | `emojibar` | Eingabe | `AD.createEmojibar(element, { … })` | `defaults` (Pflicht, Smileys in Standardreihenfolge) · `usage` (Pflicht, Funktion → Zähler der App) · `hidden` (Pflicht, Funktion → entfernte Smileys) · `textview` (`null`, dort fügt ein Tipp ein) · `label` (`'Smileys'`) | `items` | `count(before, after)` · `refresh()` | `select` (`{ symbol }`) · `change` (`{ reason }`) | R-3.5, R-5.4, R-9.2, R-1.13 | 8, 15.12 |
>
> Zeile `notice`, Eigenschaften ergänzt um: `style` (`'box'`; `'bar'` = Leiste mit Symbol links) · `icon` (`''`, Symbol der Leiste) · `closable` (aus; ein = x ‚Hinweis ausblenden‘); Ereignisse ergänzt um: `close`

## 5.20.0 · Kleine Beans

**Designrichtlinie 15.20, alt:** „**Technisch:** `ui.js` – `setNet()`, `isOffline()`, `netLineHtml()`; ‚Netz aus‘ meldet Safari“
**neu:** „**Technisch:** AD-Bean `pathmonitor` (Liste in 15); ‚Netz aus‘ meldet Safari“. Im selben Abschnitt `.nettoast` und `.offl` durch die neuen Klassen ersetzen.

**Designrichtlinie 15.3, ‚Gekürzter Titel‘, Ergänzung:** „Technisch AD-Bean `expansiontooltip`.“ **‚Großanzeige‘, Ergänzung:** „Technisch AD-Bean `largecontentviewer`.“

**Designrichtlinie 15, neue Zeilen der Liste:**

> | `pathmonitor` | Dienste | ui.js legt die eine Bean der Seite an (`AD.pathmonitor`) | – | `status` (`'satisfied'` · `'unsatisfied'`) | `lineHtml()` (graue Zeile im Fuß der Liste) | `change` (`{ status }`) | R-1.5, R-1.8, R-1.13 | 15.20 |
> | `largecontentviewer` | Aktionen und Menüs | ui.js legt die eine Bean der Seite an (`AD.largecontentviewer`) | `items` (Selektor der Schaltflächen aller Leisten) | `current` | – | – | R-2.6, R-1.10, R-1.13 | 15.3 |
> | `expansiontooltip` | Navigation und Suche | ui.js legt die eine Bean der Seite an (`AD.expansiontooltip`) | `items` (Selektor der Titel in Kopfzeile und Fenster-Kopfzeile) | `current` | – | – | R-2.5, R-1.13 | 15.3, 15.8 |

## 5.20.0 · Rollen und Drehen

**Designrichtlinie 15.22, alt:** „**Technisch:** `design.css` (`#app:has(> .rolle)`, `.rolle`), `ui.js` – `scrollView` (`scrollView.y`, `scrollView.max`, `scrollView.remaining`, `scrollView.to(y, weich)`, `scrollView.by(d)`, `scrollView.end()`, `scrollView.stop()`), `onRoll(fn)`, `fabTop()`/`fabEnd()`.“
**neu:** „**Technisch:** `design.css` (`#app:has(> .rolle)`, `.rolle`), AD-Bean `scrollview` (Liste in 15) – Rollen, Lage beim Drehen (R-8.1), Position beim Öffnen (R-7.4), Kapsel und Schnellroll-Griff (15.1).“ Im selben Abschnitt wird `scrollView` überall zu `scrollview` und `onRoll` zum Ereignis `scroll`.

**Designrichtlinie 15.1, alt:** „**Schnellroll-Griff** (`.schnell` mit `.griff` und `.blase`, legt ui.js an)“
**neu:** „**Schnellroll-Griff** (AD-Bean `scrollview`)“

**Designrichtlinie 15, neue Zeile der Liste:**

> | `scrollview` | Inhalt | ui.js legt die eine Bean der Seite an (`AD.scrollview`) | `scrollsToTop` (ein, Titel antippen rollt nach oben) · `scrollButtons` (ein, Kapsel ‚Nach oben / Ans Ende‘) · `fastScroll` (ein, Schnellroll-Griff) | `element` · `y` · `max` · `remaining` · `contentSizeCategory` | `to(y, smooth)` · `by(d)` · `end(smooth)` · `stop()` · `open(element)` · `keepPlace(change)` | `scroll` · `contentSizeCategoryChange` | R-2.1, R-2.7, R-3.2, R-7.3, R-7.4, R-8.1, R-1.10, R-1.13 | 15.1, 15.22 |

