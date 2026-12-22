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
```

## 2. Reiselogbuch `CHANGELOG.md`

```
- **Vorschläge und Smileys über die AD-Bean `textview` (AppDesign APD-149 Stufe 4):** Sie kommen an dieselbe Stelle wie bisher.
- **ⓧ nach dem Leeren:** Hast du ‚Verlauf‘ oder ‚Wie war was?‘ mit dem ⓧ geleert und dann einen Vorschlag oder Smiley angetippt, steht jetzt wieder das ⓧ im Feld. Vorher blieb ‚Rückgängig‘ stehen, und
  ein Tipp darauf löschte den Vorschlag.
```

## 3. Designrichtlinie allgemein

**15, Liste der AD-Beans, neue Zeile vor `segmentedcontrol`:**

```
| `textview` | Eingabe | `AD.createTextview(textarea)` | `text` | – | `appendLine(text)` · `insertSymbol(symbol)` | `change` (`{ text }`) | R-5.2, R-4.5, R-1.13 | 8 |
```

## 4. `tests/README.md`

- **Zeile `katalog.mjs`, am Ende:** „Seit 5.19.0 (APD-149/S-83, APD-149/S-84) die AD-Bean `textview`: Vorschläge, leere Zeile, Smileys, neue Zeile im Bild; Gegenprobe `katalog:rollenVergessen`.“
