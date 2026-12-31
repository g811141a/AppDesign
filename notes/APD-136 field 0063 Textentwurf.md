# `field` und APD-166 – Textentwurf (Sitzung AppDesign 0063)

Die Hauptsitzung trägt die Texte ein und setzt Versionen, Datum und Nummer des Usertests. Geplant ist AppDesign 5.18.0; so steht es auch in den Kommentaren (‚seit 5.18.0‘). Zweig `bau-0063-field` in
AppDesign und ReiseLogBuch. Was geprüft ist und was nicht, steht in `arbeit/APD-136 field 0063 Stand.md`.

## 1. AppDesign `CHANGELOG.md`

```
**APD-136 Paket 2 – neue AD-Bean `field` für Textfelder**

- **`v5/ui.js`:** `AD.field` hat, was jedes Textfeld von selbst macht: ⓧ und Rückgängig, Cursor am Ende, Mitwachsen, Großbuchstabe am Zeilenanfang, keine doppelten Leerzeichen, ‚Fertig‘ auf der
  Eingabetaste und die Fehlermeldung. Bis 5.17.0 stand das an fünf Stellen. Das Verhalten ist unverändert: dieselben Hörer in derselben Reihenfolge. Vorlage: `arbeit/APD-136 field 0061
  Bau-Vorlage.md`.
- **Neu:** `clearButtonMode` (`'never'` = kein ⓧ auf der Seite), `active`, die Ereignisse `clear` und `undo`.
- **Ersetzt:** `AD.setFieldError` → `AD.field.setError`, `AD.focusFirstInvalid` → `AD.field.focusFirstInvalid`, `AD.autoGrow` → `AD.field.sizeToFit`; `AD.FX_SVG` entfällt. Klassen: `.fclear` →
  `.ad-field-clear`, `.mitx` → `.ad-field-clearable`, `.invalid` → `.ad-field-invalid`, `.rueck` → `.undo`.
- **`katalog/field.js`:** Vorführung auf der Seite und im Fenster, mit Schalter für das ⓧ und einem später eingefügten Feld.
- **Prüfungen:** `bean-katalog` APD-136/Y-23 bis APD-136/Y-26 mit der Gegenprobe `katalog:kreuzAus`; `schnittstelle-regeln` APD-136/Y-29 (alte Namen und Klassen) mit der Gegenprobe
  `schnittstelle:oldField`. Vorhandene Prüfungen: nur die Klassennamen angepasst.
- AD-Bean: `field` (neu; Liste in Designrichtlinie 15)

**APD-166 – Vorlage: keine Einträge mit ‚0 Treffer‘**

- **`vorlage/index.html`:** Die Suche in allen zeigt nur noch Einträge, in denen ein Unterpunkt alle Wörter enthält, wie im Reiselogbuch. Bis 5.17.0 stand ein Eintrag mit ‚0 Treffer‘ in der Liste, wenn
  das Wort nur im Titel vorkam oder die Wörter in verschiedenen Unterpunkten standen. Vorlage: `arbeit/APD-166 0054 Entscheidungsvorlage.md`, Möglichkeit a.
- **Durchgerutscht**, weil keine Prüfung diese beiden Fälle kannte.
- **Prüfungen:** `bausteine-pruefseite` (Teil suche) APD-166/T-1 bis APD-166/T-3 mit der Gegenprobe `pruefseite:alterFilter`. Eine Gegenprobe kann jetzt auch die Vorlage ändern (`vorlage: […]`).
- AD-Bean: keine, weil nur der Filter der Vorlage; Filtern und Zählen sind ein Kandidat für APD-142.
```

## 2. Reiselogbuch `CHANGELOG.md`

```
- **Textfelder über die AD-Bean `field` (AppDesign APD-136 Paket 2):** Felder, Fehlermeldungen und das ⓧ verhalten sich wie bisher. Die App ruft `AD.field.setError`, `AD.field.focusFirstInvalid` und
  `AD.field.sizeToFit` statt der alten Bausteine.
- **Prüfungen:** `ablauf-preis-km` mit dem neuen Klassennamen.
```

## 3. Backlog (AppDesign, Teil ‚Erledigt‘)

```
| APD-136 field | **Neue AD-Bean `field`:** Grundlage aller Textfelder (`AD.field`, `setError`, `focusFirstInvalid`, `sizeToFit`, `clearButtonMode`, `active`, `clear`, `undo`); Umzug ohne neues Verhalten; Prüfungen APD-136/Y-23 bis APD-136/Y-26 und APD-136/Y-29 | 5.18.0 | … |
| APD-166 | **Vorlage: Suche in allen nur mit Treffern** – Zählen und Filtern aus einer Quelle; Prüfungen APD-166/T-1 bis APD-166/T-3 | 5.18.0 | … |
```

In der offenen Zeile APD-136 ‚Paket 2 erledigt mit 5.18.0‘ nennen, die offene Zeile APD-166 löschen.

## 4. Designrichtlinie allgemein (Wortlaut aus der Bau-Vorlage, im Zweig nicht geändert)

1. **15.11, alt:** „`setFieldError(felder, zeile, text)` setzt Meldung“ · **neu:** „AD-Bean `field` – `setError(felder, zeile, text)` setzt Meldung“
2. **15.11, alt:** „eine Schaltfläche `.fclear` für alle Felder (ui.js), abschaltbar mit `data-noclear`, mit Rückgängig Klasse `rueck`;“ · **neu:** „eine Schaltfläche `.ad-field-clear` für alle Felder
   (AD-Bean `field`), abschaltbar mit `clearButtonMode` bzw. am einzelnen Feld mit `data-noclear`, mit Rückgängig Klasse `undo`;“
3. **R-5.3, alt:** „(Baustein `setFieldError`, `focusFirstInvalid`)“ · **neu:** „(AD-Bean `field`: `setError`, `focusFirstInvalid`)“
4. **15, Liste der AD-Beans, neue Zeile vor `segmentedcontrol`:**

```
| `field` | Eingabe | ui.js legt die eine Bean der Seite an (`AD.field`) | `clearButtonMode` (`'whileEditing'`; `'never'` = ohne ⓧ) | `active` (das Feld mit dem Fokus oder `null`) | `setError(fields, element, text)` · `focusFirstInvalid(root)` · `sizeToFit(field)` (so hoch wie der Inhalt) | `clear` · `undo` (`{ field }`) | R-5.2, R-5.3, R-5.5, R-5.6, R-5.11, R-1.13 | 8, 15.11 |
```

Bis die Zeile eingetragen ist, meldet `doku-regeln` auf dem Zweig `field` als nicht in der Liste. In der Wegwerfkopie mit diesem Wortlaut ist `doku-regeln` grün.

## 5. `tests/README.md`

- **Zeile `katalog.mjs`, am Ende:** „Seit 5.18.0 (APD-136/Y-23 bis APD-136/Y-26) die AD-Bean `field`: sieben Prüfungen der Felder an der Vorführung, später eingefügtes Feld, `clearButtonMode`, eine Meldung für
  zwei Felder; Gegenprobe `katalog:kreuzAus`.“
- **Zeile `pruefseite.mjs`, Teil suche:** „Seit 5.18.0 (APD-166/T-1 bis APD-166/T-3) zeigt die Suche in allen der Vorlage nur Einträge mit Treffer; Gegenprobe `suche:alterFilter`.“
- **Zeile `schnittstelle.mjs`:** „Seit 5.18.0 (APD-136/Y-29) die Namen und Klassen vor der AD-Bean `field`; Gegenprobe `schnittstelle:oldField`.“
