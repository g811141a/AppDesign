# APD-136 Paket 3: Rollen und Drehen als Bean `scrollview` – Bau-Vorlage (Sitzung AppDesign 0061)

**Stand 22.12.2026** · Vorarbeit nach 0 Nr. 25, nichts gebaut. Gelesen an 5.16.1. **Schon entschieden:** eigene Version nach Stufe 5. Hintergrund: `APD-136 0059 Entscheidungsvorlage.md` (Paket 3, APD-136/X-5).

## Worum es geht

Rollen, Drehen, ‚Liste steht still‘, Textgröße, Titel antippen, ‚Nach oben / Ans Ende‘ und der Schnellroll-Griff hängen in `ui.js` über gemeinsame Merker zusammen, stehen aber an sieben Stellen. `scrollview` fasst sie zu einer Bean. **Für dich ändert sich nichts Sichtbares.** Es ist der heikelste Umzug der vier Pakete, weil Fehler beim Drehen oft erst am Gerät auffallen.

## Schnittstelle

`ui.js` legt die eine Bean der Seite an. Vorbild ist [`UIScrollView`](https://developer.apple.com/documentation/uikit/uiscrollview). Die vorhandenen Namen `y`, `max`, `remaining`, `to`, `by`, `end` und `stop` bleiben.

| Teil | Name | Bedeutung |
|---|---|---|
| Anlegen | ui.js legt die eine Bean der Seite an (`AD.scrollview`) | ersetzt `AD.scrollView`; zwei Namen, die sich nur in einem Buchstaben unterscheiden, gibt es nicht nebeneinander |
| Eigenschaften | `scrollsToTop` (ein) | Titel antippen rollt nach oben ([Apple](https://developer.apple.com/documentation/uikit/uiscrollview/scrollstotop)) |
| | `scrollButtons` (ein) | Kapsel ‚Nach oben / Ans Ende‘ |
| | `fastScroll` (ein) | Schnellroll-Griff ab drei Höhen Inhalt |
| Nur lesen | `element` · `y` · `max` · `remaining` | wie heute, `element` statt `el` |
| | `contentSizeCategory` | Textgröße `'normal'`, `'xxl'` oder `'ax'` |
| Methoden | `to(y, smooth)` · `by(d)` · `end(smooth)` · `stop()` | wie heute |
| | `open(element)` | heute `AD.openAt` (R-7.4) |
| | `keepPlace(change)` | heute `AD.keepPlace` (R-8.1) |
| Ereignisse | `scroll` | `{ y }`, höchstens einmal je Bild |
| | `contentSizeCategoryChange` | die Textgröße hat eine Grenze überschritten |

**Was der App abgenommen wird:** das Markup der Kapsel mit `#toTop` und `#toEnd`, ihre Icons und Aufrufe (`fabTop`, `fabEnd`), `isAx()` samt Merker `wasAx` (falls `splitview` es noch nicht übernommen hat) und `fab.hidden = …`. Ohne rollbaren Inhalt ist die Kapsel von selbst weg.

`data-day`, `data-keep` und `data-marke` bleiben. Damit nennt die App, welche Einträge beim Drehen oben stehen bleiben und wie der Griff sie beschriftet.

## Umbau in `v5/ui.js`

| Teil | Zeilen (5.16.1) | Hinweis |
|---|---|---|
| Rollbereich | 685–712 | wird die Fabrik |
| Seite still bei offenem Fenster | 743–790 | teilt `keepWidth` und `keepHeight` mit dem Drehen |
| Titel antippen | 1147–1195 | |
| Kapsel und Griff | 2582–2706 | |
| Oberster Eintrag | 2911–3014 | Kern, zuerst umziehen |
| Textgröße | 3016–3072 | setzt `keepTop` von außen, muss deshalb mit |

Innen greifen `scrollanchor` (`keepTurning`), `searchfield` und die Tastatur (`platzVon`) auf dieselben Merker zu. Diese Zugriffe laufen danach über die Bean.

**Reihenfolge im Bau:** erst eine Hülle, die auf die alten Funktionen zeigt, und alle Aufrufer umstellen. Dann die Teile einzeln hineinziehen, nach jedem `ablauf-drehen-*` in WebKit laufen lassen. Die Reihenfolge der `resize`-Hörer vorher und nachher mit `APD-135 0059 Hörer messen.mjs` vergleichen.

## Testfall-Liste

| Nr. | Prüfung | Gerät, Lage | Handlung | Erwartet |
|---|---|---|---|---|
| APD-136/Y-30 | `ablauf-drehen-*` (vorhanden) | alle | drehen oben, in der Mitte, am Ende, mit Fenster, Menü und Tastatur | derselbe Eintrag oben |
| APD-136/Y-31 | `hig` Drehprüfung, `checkText` (vorhanden) | alle, Text 17 bis 53 | Zwischengrößen, Textgröße wechseln | wie heute |
| APD-136/Y-32 | `ablauf-liste-still`, `oeffnen-position` (vorhanden) | alle | Fenster öffnen und schließen, öffnen mit nächstem offenen Tag | wie heute |
| APD-136/Y-33 | `pruefseite` (vorhanden) | alle | `checkFab`, `checkGriff`, `checkTitelOben` | wie heute, jetzt an der Bean |
| APD-136/Y-34 | `katalog` (neu) | vier Ansichten | Vorführung mit 5 und 60 Zeilen: `to`, `by`, `end`, `open`, `stop` während weichem Rollen | `y`, `max` und `remaining` stimmen auf ± 1 px |
| APD-136/Y-35 | `katalog` (neu) | iPhone, iPad | `scrollButtons`, `fastScroll`, `scrollsToTop` aus und wieder ein | Teil fehlt bzw. ist wieder da. **Gegenprobe:** Wert nicht beachten, muss rot werden |
| APD-136/Y-36 | `katalog` (neu) | iPad | Text von 17 auf 33 px und zurück | `contentSizeCategoryChange` je einmal, oberster Eintrag bleibt |
| APD-136/Y-37 | `ablauf-leer` (vorhanden) | iPhone, iPad | leerer Zustand und Startliste | keine Kapsel, kein Griff |
| APD-136/Y-38 | `safari` (vorhanden) | iPhone | Fenster mit Tastatur schließen | Liste steht wie vorher (R-7.3) |
| APD-136/Y-39 | `schnittstelle` (erweitern) | – | App, Vorlage, Katalog lesen | kein `AD.scrollView`, `openAt`, `keepPlace`, `fabTop`, `fabEnd`, `id="toTop"`. **Muss gegen die vorige Version rot sein** |

**Usertest:** drehen mit offener Tastatur und mit offenem Fenster am iPhone und iPad, Schnellroll-Griff ziehen. Das bildet die Prüfumgebung nur nach.

## Wortlaut-Entwurf

**Designrichtlinie 15.22, alt:** „**Technisch:** `design.css` (`#app:has(> .rolle)`, `.rolle`), `ui.js` – `scrollView` (`scrollView.y`, `scrollView.max`, `scrollView.remaining`, `scrollView.to(y, weich)`, `scrollView.by(d)`, `scrollView.end()`, `scrollView.stop()`), `onRoll(fn)`, `fabTop()`/`fabEnd()`.“
**neu:** „**Technisch:** `design.css` (`#app:has(> .rolle)`, `.rolle`), AD-Bean `scrollview` (Liste in 15) – Rollen, Lage beim Drehen (R-8.1), Position beim Öffnen (R-7.4), Kapsel und Schnellroll-Griff (15.1).“ Im selben Abschnitt wird `scrollView` überall zu `scrollview` und `onRoll` zum Ereignis `scroll`.

**Designrichtlinie 15.1, alt:** „**Schnellroll-Griff** (`.schnell` mit `.griff` und `.blase`, legt ui.js an)“
**neu:** „**Schnellroll-Griff** (AD-Bean `scrollview`)“

**Designrichtlinie 15, neue Zeile der Liste:**

> | `scrollview` | Inhalt | ui.js legt die eine Bean der Seite an (`AD.scrollview`) | `scrollsToTop` (ein, Titel antippen rollt nach oben) · `scrollButtons` (ein, Kapsel ‚Nach oben / Ans Ende‘) · `fastScroll` (ein, Schnellroll-Griff) | `element` · `y` · `max` · `remaining` · `contentSizeCategory` | `to(y, smooth)` · `by(d)` · `end(smooth)` · `stop()` · `open(element)` · `keepPlace(change)` | `scroll` · `contentSizeCategoryChange` | R-2.1, R-2.7, R-3.2, R-7.3, R-7.4, R-8.1, R-1.10, R-1.13 | 15.1, 15.22 |

## Bau-Frage (Entwurf)

‚Soll ich Version 5.23.0 mit Reiselogbuch 3.80.0 erstellen (Rollen und Drehen als Bean `scrollview`, ohne sichtbare Änderung; Prüflauf Stufe voll)?‘

- **Umsetzung:** ein Hilfsagent, Schätzung 3 bis 4 Stunden.
- **Vorprüfungen:** a) voll: APD-136/Y-35 (Gegenprobe) und APD-136/Y-39 rot, danach alle `ablauf-drehen-*`, `ablauf-liste-still`, `oeffnen-position`, `pruefseite`, `katalog`, `safari` und `hig` grün in beiden Browsern, etwa 50 min **(Empfohlen)** · b) nur WebKit, etwa 30 min · c) keine.
- **Prüflauf:** etwa +2 min.

**Wirkung:** Qualität: gleich, dafür ist der empfindlichste Teil einzeln prüfbar. Token: spätere Änderungen am Drehen lesen rund 440 statt 5.000 Zeilen. Zeit: ein voller Prüflauf.
