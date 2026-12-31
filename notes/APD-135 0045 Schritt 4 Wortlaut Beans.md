# APD-135 Schritt 4 Rest – Wortlaut der AD-Beans `appearance` und `segmentedcontrol` (zur Freigabe, 0 Nr. 29)

**Stand 18.12.2026** · Sitzung AppDesign 0045.
- Entschieden (du, im Fenster): Möglichkeit b, Umfang die drei Bausteine, Zuschnitt z1, Testfall-Liste APD-135/T-33 bis T-46 (`arbeit/APD-135 0045 Schritt 4 Zuschnitt Beans.md`).
- Der Wortlaut unten gilt für die **Empfehlungen** zu den drei offenen Punkten (Abschnitt 5). Wählst du dort anders, schreibe ich den Wortlaut neu.

## 1. Vorbilder (in dieser Sitzung belegt)

| Bean | Vorbild | Quelle |
|---|---|---|
| `appearance` – Darstellung | Web: CSS-Eigenschaft `color-scheme` (welche Farbschemata ein Element kann, `light`, `dark`) und Medienmerkmal `prefers-color-scheme`. Apple: SwiftUI `colorScheme` (das Schema, das gerade gilt, `.light` oder `.dark`) und `preferredColorScheme(_:)` (übersteuert die Einstellung des Geräts, `nil` = folgt dem Gerät); UIKit `overrideUserInterfaceStyle` mit `.unspecified`, `.light`, `.dark` | [MDN: color-scheme](https://developer.mozilla.org/en/docs/Web/CSS/color-scheme), [Apple: colorScheme](https://developer.apple.com/documentation/swiftui/environmentvalues/colorscheme), [Apple: ColorScheme](https://developer.apple.com/documentation/swiftui/colorscheme), [Apple: Choosing a specific interface style](https://developer.apple.com/documentation/uikit/choosing-a-specific-interface-style-for-your-ios-app) |
| `appearance` – Glas | Web: Medienmerkmal `prefers-reduced-transparency` und `navigator.preferences.reducedTransparency` (Werte `reduce`, `no-preference`); iOS: Bedienungshilfen ‚Transparenz reduzieren‘ | [MDN: prefers-reduced-transparency](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-transparency), [MDN: reducedTransparency](https://developer.mozilla.org/docs/Web/API/PreferenceManager/reducedTransparency) |
| `segmentedcontrol` | Apple HIG ‚Segmented controls‘: eine lineare Reihe aus zwei oder mehr Segmenten, jedes wirkt wie eine Schaltfläche; die HIG zeigt eine und mehrere Auswahlen. AppKit: Modi ‚nur eins‘ und ‚beliebig viele‘ | [Apple HIG: Segmented controls](https://developer.apple.com/design/human-interface-guidelines/segmented-controls), [Apple: Segmented Controls Overview](https://developer.apple.com/library/archive/documentation/Cocoa/Conceptual/SegmentedControl/Articles/SegmentedControlBasics.html) |

**Bewusste Abweichungen:**
- `preferredColorScheme` hat `'auto'` statt `nil`. Das ist der gespeicherte Wert von heute (`settings.appearance`, bleibt nach R-9.2).
- `reducedTransparency` ist ein Wahrheitswert. Ein heißt ‚Glas aus‘, also das Gegenteil des Schalters ‚Glas‘ im Menü. Der gespeicherte Wert bleibt `settings.glas` (R-9.2).
- Apples Segmented Control wischt nicht, unsere Kapsel schon (15.12, Vorbild Tapback-Leiste). Die Wischzeile ist eine Form derselben Bean (`row: true`), weil beide heute genau einen Mechanismus teilen.

## 2. Neu: 2 Zeilen der Liste der AD-Beans (Designrichtlinie 15)

| Kennung | Bereich | Anlegen | Eigenschaften (Standard) | Nur lesen | Methoden | Ereignisse | Regeln | Abschnitt |
|---|---|---|---|---|---|---|---|---|
| `appearance` | Dienste | ui.js legt die eine Bean der Seite an (`AD.appearance`) | `preferredColorScheme` (`'auto'`, folgt dem Gerät; `'light'` · `'dark'` übersteuern; gespeichert über `AD.storage`, ohne `storage` nicht gespeichert) · `reducedTransparency` (aus; ein = Schwebendes deckend, Schalter ‚Glas‘ aus; gilt je Gerät) | `colorScheme` (`'light'` oder `'dark'`, was gerade gilt) | `menuItem()` (‚Darstellung ›‘ mit dem Wert grau rechts, Untermenü Automatisch · Hell · Dunkel mit Häkchen, darunter der Schalter ‚Glas‘; das Menü bleibt beim Umschalten offen) · `refresh()` (Darstellung aus den Einstellungen neu anwenden, z. B. nach dem Laden eines Backups) | `change` (nach jedem Umschalten und wenn das Gerät bei ‚Automatisch‘ wechselt) | R-1.2, R-3.9, R-1.13 | 2, 4, 15.6 |
| `segmentedcontrol` | Eingabe | ui.js legt die eine Bean der Seite an (`AD.segmentedcontrol`) | – | – | `html(buttons, { id, row })` (Kapsel mit den Schaltflächen; `row: true` = Wischzeile ohne Kapsel-Form) · `refresh(root)` (Verlauf und Pfeile für neue Kapseln und Zeilen in `root`, nach dem Aufbau; Rollen, Drehen und Größenänderung stellen beides von selbst neu) | – | R-5.4, R-3.1, R-1.13 | 15.5, 15.12 |

**Schnittstelle (`v5/schnittstelle.json`, R-1.14):**
- Neu: `AD.appearance`, `AD.segmentedcontrol`.
- Entfällt: `AD.appearanceMenuItem`, `AD.applyTheme`, `AD.capHtml`, `AD.scrollRowHtml`, `AD.mountCap`.
- Umgestellt werden:
  - Reiselogbuch: 6 Aufrufe (1 Darstellung, 3 Kapsel, 2 Verlauf und Pfeile), dazu die Zeile `AD.appearance.on('change', render)`.
  - Vorlage: 1 Aufruf und dieselbe Zeile.
  - Bean-Katalog (`katalog/index.html`): 2 Aufrufe.
- **Neuaufbau:** `setHtml` bleibt eine Funktion der Schnittstelle. Es wird keine Bean (Zuschnitt z1).

**CSS-Klassen (Zusammenarbeit 1, englisch beim Umbau; R-1.13: eigenes CSS nur unter `.ad-<kennung>…`):**

| alt | neu |
|---|---|
| `ohne-glas` an `<html>` | `ad-appearance-reduced-transparency` |
| `data-theme` an `<html>` (`light` bzw. `dark`) | Klasse `ad-appearance-light` bzw. `ad-appearance-dark` an `<html>`, genau eine (Abschnitt 6) |
| `.cap` | `.ad-segmentedcontrol` |
| `.weiter` | `.ad-segmentedcontrol-row` |
| `.scroll` in Kapsel und Zeile | `.ad-segmentedcontrol-scroll` |
| `.pf` mit `.l` bzw. `.r` | `.ad-segmentedcontrol-arrow` mit `.leading` bzw. `.trailing` |
| `.fl` bzw. `.fr` (Verlauf) | `.fade-leading` bzw. `.fade-trailing` |
| `.an` (Pfeil sichtbar) | `.visible` |

In `ALTE_KLASSEN` (Prüfung aus APD-135/T-14, Testfall APD-135/T-45) kommen nur die eindeutigen alten Namen: `ohne-glas`, `.cap`, `.weiter`, `.pf`. Kurze Namen wie `.scroll` oder `.an` können auch anderswo stehen.

## 3. Geänderte Stellen der Designrichtlinie (alt → neu)

**Abschnitt 2, Farben (Zeile 58)**
- alt: ‚CSS-Variablen auf `:root`; Dunkelmodus über `data-theme="dark"`.‘
- neu: ‚CSS-Variablen auf `:root`; Dunkelmodus über die Klasse `ad-appearance-dark` an `<html>` (setzt die AD-Bean `appearance`, 15).‘

**Abschnitt 15.12, Auswahl-Kapsel (Zeile 968)**
- alt: ‚Technisch `.cap` > `.scroll` + `.pf` (`capHtml`, `mountCap`).‘
- neu: ‚Technisch AD-Bean `segmentedcontrol` (15): `.ad-segmentedcontrol` > `.ad-segmentedcontrol-scroll` + `.ad-segmentedcontrol-arrow`.‘

**Abschnitt 15.12, Wischzeile (Zeilen 970–971)**
- alt: ‚Technisch `.weiter` > `.scroll` + `.pf` (`scrollRowHtml`, `mountCap` nach dem Aufbau der Seite).‘
- neu: ‚Technisch AD-Bean `segmentedcontrol` mit `row: true` (`.ad-segmentedcontrol-row`, `refresh(root)` nach dem Aufbau der Seite).‘

**Regelkatalog, Spalte ‚Prüfung‘**
- R-1.2 – alt: ‚hig.mjs‘ · neu: ‚hig.mjs; Bean-Katalog `appearance` (APD-135/T-34, T-35)‘
- R-3.9 – alt: ‚… `checkGlas` mit Schalter (`ablauf-glas`)‘ · neu: ‚… `checkGlas` mit Schalter (`ablauf-glas`, Bean-Katalog `appearance`)‘
- R-5.4 – alt: ‚… Breite beim Wählen (Ablauf: `checkKapsel`)‘ · neu: ‚… Breite beim Wählen (Ablauf: `checkKapsel`; Bean-Katalog `segmentedcontrol`)‘

Andere Regeln ändern sich nicht. R-1.13 und `checkBeans` gelten unverändert für die neuen Zeilen.

## 4. Bau (Vorschau, die Bau-Frage folgt nach der Freigabe)

- **Version:** voraussichtlich AppDesign 5.13.0 (zwei neue Beans) und eine Reiselogbuch-Version, weil sich 6 Aufrufe ändern. Die Nummern schlägt `vorbereiten` vor.
- **Hinweis zu 0 Nr. 8 und der Vereinbarung:** Im Reiselogbuch ist RLB-136 bereit. Die RLB-Themen sind zurückgestellt. Ob RLB-136 mitkommt, frage ich mit der Bau-Frage.
- **Prüflauf:** Stufe voll, weil sich `v5/` und `tests/` ändern.
- **Umsetzung:** ein Hilfsagent (Opus 5.5, Aufwand hoch), einzeln, mit Stand-Datei und Erinnerungen (0 Nr. 30). Danach schreibe ich CHANGELOG und Backlog und starte `los`.
- **Usertest:** /0 Version prüfen, dazu je ein kurzer Blick: Darstellung umschalten, Glas aus und ein, eine Kapsel wischen. Es soll aussehen wie vorher.

## 5. Offene Punkte (im Fenster)

1. **`data-theme` bleibt** als Attribut an `<html>` (Empfohlen). Es steht in 11 Zeilen von `v5/design.css` und im CSS der App, und es ist ein Zustand der ganzen Seite.
2. **Ereignis `change` statt `render()`** (Empfohlen). Heute ruft `setAppearance` die Funktion `render()` der App. Eine Bean ruft keine Funktion der App auf (R-1.13). Die App hängt sich mit einer Zeile an das Ereignis.
3. **Name `segmentedcontrol`** (Empfohlen, HIG-Vorbild). Die andere Möglichkeit ist ein eigener Name für Kapsel und Wischzeile, weil die Wischzeile kein Segmented Control ist.

**Deine Wahl (im Fenster):** 1 – `data-theme` wird **auch umbenannt** (anders als empfohlen) · 2 – Ereignis `change` · 3 – `segmentedcontrol` · Wortlaut freigegeben für 2 und 3. Für 1 folgt der neue Wortlaut in Abschnitt 6. Die Zeilen oben sind schon auf Möglichkeit a von Abschnitt 6 umgestellt.

## 6. Nachtrag: `data-theme` umbenennen (zur Freigabe)

**Heute** (gezählt in dieser Sitzung):
- `ui.js` setzt `data-theme` auf `light` oder `dark` (Zeile 620).
- `v5/design.css`: 10 Selektoren `:root[data-theme="dark"]` und der Kopfkommentar.
- Reiselogbuch `index.html` Zeile 132: 1 Selektor im CSS der App.
- Prüfungen in AppDesign: `start.mjs` verlangt nach dem Start `light` oder `dark` (APD-142/A-5), dazu `pruefseite.mjs` (1 Stelle) und `pruefe.mjs` (2 Stellen mit `:root[data-theme]`).

**Möglichkeiten:**
- **a) Zwei Klassen `ad-appearance-light` und `ad-appearance-dark`, genau eine gesetzt (Empfohlen).**
  - Folgt R-1.13 (`.ad-<kennung>…`) wie `ad-appearance-reduced-transparency`.
  - Die Start-Prüfung bleibt gleich streng: Eine der beiden Klassen muss gesetzt sein.
  - `:root[data-theme="dark"]` wird `:root.ad-appearance-dark`.
- b) Nur eine Klasse `ad-appearance-dark`, hell ohne Klasse. Das ist kürzer, aber ‚hell‘ und ‚noch nicht gesetzt‘ sind dann nicht zu unterscheiden. Die Start-Prüfung verliert damit ihren Fall.
- c) Attribut `data-ad-appearance="light|dark"`. Das ist die kleinste Änderung, aber kein CSS unter `.ad-<kennung>…` (R-1.13).

**Wortlaut für a** (dazu die geänderten Zeilen oben in Abschnitt 2 und 3):
- CSS-Klassen: `data-theme` an `<html>` (`light` bzw. `dark`) → Klasse `ad-appearance-light` bzw. `ad-appearance-dark` an `<html>`, genau eine.
- Designrichtlinie Abschnitt 2, Zeile 58 – alt: ‚CSS-Variablen auf `:root`; Dunkelmodus über `data-theme="dark"`.‘ · neu: ‚CSS-Variablen auf `:root`; Dunkelmodus über die Klasse `ad-appearance-dark` an `<html>` (setzt die AD-Bean `appearance`, 15).‘
- **Testfall APD-135/T-45 erweitert:** ‚… und kein `data-theme` mehr in `v5/`, App, Vorlage, Katalog und Prüfungen (Selektoren, `setAttribute`, `getAttribute`); Gegenprobe: ein eingeschleustes `data-theme` wird rot.‘
- **Mehr Umbau:** Im Reiselogbuch kommt 1 CSS-Zeile dazu, in AppDesign `start.mjs`, `pruefseite.mjs` und `pruefe.mjs`. Der Kopfkommentar von `design.css` ist Doku, keine Regel.
