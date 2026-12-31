# Grund-Bean `field` (APD-136 Paket 2) – Bau-Vorlage (Sitzung AppDesign 0061)

**Stand 22.12.2026** · Vorarbeit nach 0 Nr. 25, nichts gebaut. Gelesen an 5.16.1. **Schon entschieden:** eigene Version vor Stufe 4. Hintergrund: `APD-136 0059 Entscheidungsvorlage.md`. Das kleine Vorlage-Thema APD-166 passt als zweites Thema dazu (`APD-166 0061 Entscheidungsvorlage.md`).

## Worum es geht

Alles, was AppDesign heute in jedem Textfeld von selbst macht, steht an fünf Stellen in `ui.js`: ⓧ und Rückgängig, Cursor am Ende, Mitwachsen, Großbuchstabe, Leerzeichen, Eingabetaste und Fehlermeldung. `field` fasst sie zusammen. **Es ist ein reiner Umzug: Für dich ändert sich nichts.** Stufe 4 baut darauf auf.

## Schnittstelle

`ui.js` legt die eine Bean der Seite an, wie bei `highlight` und `liveregion`. Alle Textfelder bekommen das Verhalten weiter von selbst, auch später eingefügte. Die App meldet nichts an.

Vorbilder sind [`UITextField.clearButtonMode`](https://developer.apple.com/documentation/uikit/uitextfield/clearbuttonmode) und die Attribute der Web-Plattform (`enterkeyhint`, `aria-invalid`).

| Teil | Name | Bedeutung |
|---|---|---|
| Anlegen | ui.js legt die eine Bean der Seite an (`AD.field`) | |
| Eigenschaften | `clearButtonMode` (`'whileEditing'`) | `'never'` schaltet das ⓧ auf der Seite ab. Für ein einzelnes Feld bleibt `data-noclear` |
| Nur lesen | `active` | das Feld mit dem Fokus oder `null` |
| Methoden | `setError(fields, element, text)` | ersetzt `AD.setFieldError`, gleiches Verhalten |
| | `focusFirstInvalid(root)` | ersetzt `AD.focusFirstInvalid` |
| | `sizeToFit(field)` | ersetzt `AD.autoGrow` ([Apple: `sizeToFit()`](https://developer.apple.com/documentation/uikit/uiview/sizetofit())) |
| Ereignisse | `clear` · `undo` | `{ field }`, wenn ⓧ bzw. Rückgängig gewirkt hat |

`AD.FX_SVG` fällt aus `app`, denn keine Seite nutzt es mehr. `searchfield` nutzt das Zeichen weiter innen.

**CSS:** `.fclear` wird `.ad-field-clear`, die Klasse `rueck` wird `.undo`, `mitx` wird `.ad-field-clearable`, `invalid` wird `.ad-field-invalid`.

## Umbau

| Datei | Was |
|---|---|
| `v5/ui.js` | Mitwachsen (162–171), ⓧ (353–453), Cursor (455–489), Fehler (521–547), Großbuchstabe (2534–2575), Eingabetaste und Leerzeichen (2708–2747) in eine Fabrik `createField(root)` |
| `v5/design.css` | 211–221 und 261 umbenennen |
| `ReiseLogBuch/index.html` | `AD.autoGrow` (679, 724), `AD.setFieldError` (1503), `AD.focusFirstInvalid` (1515) |
| `vorlage/index.html` | 320, 327 |
| `katalog/field.js` | Vorführung: ein einzeiliges und ein mehrzeiliges Feld, ein Pflichtfeld mit Fehlermeldung, Schalter für `clearButtonMode`. Der graue Eintrag ‚geplant‘ entfällt |

**Die Reihenfolge der Hörer entscheidet.** Drei Stellen müssen beim Umzug gleich bleiben:

1. `autoCapital` hört am Fenster vor `refreshOk` (2725 vor 2748). Sonst misst das Mitwachsen den alten Buchstaben.
2. Die Eingabetaste (2719) prüft `defaultPrevented`. Vorher muss die Tastenliste der Menüs laufen (607, in der Capture-Phase). Das bleibt so, solange `field` nicht in die Capture-Phase wechselt.
3. Der Cursor am Ende (469, Capture) läuft vor dem ⓧ (446) und vor dem Rollen über die Tastatur (4385).

**Empfehlung zum Bau:** Die Hörer an ihrer heutigen Stelle lassen und dort nur `field.…` aufrufen. Zusammenziehen erst, wenn die Messung aus `APD-135 0059 Hörer messen.mjs` vorher und nachher dieselbe Reihenfolge zeigt.

## Testfall-Liste

Alle in Chromium und WebKit, iPad quer und iPhone hoch.

| Nr. | Prüfung | Handlung | Erwartet |
|---|---|---|---|
| APD-136/Y-22 | `pruefseite` (Teil Felder, vorhanden) | `checkClear`, `checkCursorEnde`, `checkFeldCursor`, `checkCapital`, `checkSpaces`, `checkEnterDone`, `checkFieldErrors` | wie heute |
| APD-136/Y-23 | `katalog` (neu) | dieselben sieben Prüfungen an der Vorführung | grün |
| APD-136/Y-24 | `katalog` (neu) | Feld erst nach dem Laden einfügen, tippen, ⓧ, Rückgängig | ⓧ erscheint, `clear` und `undo` melden je einmal das richtige Feld |
| APD-136/Y-25 | `katalog` (neu) | `clearButtonMode = 'never'`, tippen, dann zurückstellen | kein ⓧ, danach wieder. **Gegenprobe:** Wert nicht beachten, muss rot werden |
| APD-136/Y-26 | `katalog` (neu) | `setError` mit zwei Feldern und einer Meldung, dann leeren | beide `aria-invalid` und verknüpft, eine Ansage; danach alles weg |
| APD-136/Y-27 | `ablauf-feld-*`, `ablauf-einstellen` (vorhanden) | wie heute | wie heute |
| APD-136/Y-28 | `safari` (vorhanden) | Feld am iPhone bei offener Tastatur | wie heute |
| APD-136/Y-29 | `schnittstelle` (erweitern) | App, Vorlage, `schnittstelle.json` lesen | kein `setFieldError`, `focusFirstInvalid`, `autoGrow`, `FX_SVG`. **Muss gegen die vorige Version rot sein** |

## Wortlaut-Entwurf

**Designrichtlinie 15.11, alt:** „**Technisch** (R-5.3): `setFieldError(felder, zeile, text)` setzt Meldung, roten Rand, `aria-invalid` und `aria-describedby` und sagt eine neue Meldung einmal an (leerer Text nimmt alles weg); `focusFirstInvalid(fenster)` beim Häkchen –“
**neu:** „**Technisch** (R-5.3): AD-Bean `field` – `setError(felder, zeile, text)` setzt Meldung, roten Rand, `aria-invalid` und `aria-describedby` und sagt eine neue Meldung einmal an (leerer Text nimmt alles weg); `focusFirstInvalid(fenster)` beim Häkchen –“

**Designrichtlinie 15.11, alt:** „**Technisch:** eine Schaltfläche `.fclear` für alle Felder (ui.js), abschaltbar mit `data-noclear`, mit Rückgängig Klasse `rueck`;“
**neu:** „**Technisch:** eine Schaltfläche `.ad-field-clear` für alle Felder (AD-Bean `field`), abschaltbar mit `clearButtonMode` bzw. am einzelnen Feld mit `data-noclear`, mit Rückgängig Klasse `undo`;“

**R-5.3, alt:** „(Baustein `setFieldError`, `focusFirstInvalid`)“ **neu:** „(AD-Bean `field`: `setError`, `focusFirstInvalid`)“

**Designrichtlinie 15, neue Zeile der Liste:**

> | `field` | Eingabe | ui.js legt die eine Bean der Seite an (`AD.field`) | `clearButtonMode` (`'whileEditing'`; `'never'` = ohne ⓧ) | `active` (das Feld mit dem Fokus oder `null`) | `setError(fields, element, text)` · `focusFirstInvalid(root)` · `sizeToFit(field)` (so hoch wie der Inhalt) | `clear` · `undo` (`{ field }`) | R-5.2, R-5.3, R-5.5, R-5.6, R-5.11, R-1.13 | 8, 15.11 |

## Bau-Frage (Entwurf)

‚Soll ich Version 5.20.0 mit Reiselogbuch 3.77.0 erstellen (Grund-Bean `field` als Umzug ohne sichtbare Änderung, dazu Treffer in der Liste der Vorlage APD-166; Prüflauf Stufe voll)?‘

- **Umsetzung:** ein Hilfsagent, Schätzung 1,5 bis 2 Stunden.
- **Vorprüfungen:** a) voll: APD-136/Y-25 und APD-136/Y-29 rot, danach `pruefseite`, `katalog`, `ablauf-feld-*`, `ablauf-einstellen` und `safari` grün in beiden Browsern, etwa 25 min **(Empfohlen)** · b) nur WebKit, etwa 15 min · c) keine.
- **Prüflauf:** etwa +1 min.

**Wirkung:** Qualität: Felder einmal beschrieben und am Katalog vorgeführt. Token: Stufe 4 wird kleiner. Zeit: ein voller Prüflauf.
