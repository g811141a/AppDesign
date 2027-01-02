# Auftrag Schritt 2.2, erster Ring: 16 Beans, 68 Bezüge, vier Teilaufträge

**Stand 31.12.2026** · Sitzung AppDesign 0082 · dazu gilt der gemeinsame Auftrag (`notes/APD-149 0081 Auftrag Hilfsagenten.md`), zuerst lesen. Du machst **nur deinen Teil** (A, B, C oder D), die anderen kommen nacheinander dran.

**Lesen:** dieser Auftrag · Zentralkern-Architektur 4.1, 7.7, 15.10 · Umsetzungsplan Kapitel 5 · `notes/APD-149 0081 Anleitung Umbau.md` · die Stand-Dateien `notes/APD-149 0082 Stand 2.2 Teil …` der Teile vor dir

## Reihenfolge und Ziel

Berechnet aus `notes/rebuild/dependencies.json`. Jeder Teil baut auf dem vorigen auf.

| Teil | Ursache | Bezüge im Ring danach | übrige Ringe |
|---|---|---|---|
| – | Beginn | 68 | 1 mit 16 Beans |
| A | Seite, Messmodus, Aufräumen | 48 | 1 mit 14 |
| B | Gesten | 20 | 1 mit 7, dazu `highlight` und `largecontentviewer` |
| C | Tastatur und Drehen | 6 | 3 Paare |
| D | Fenster und Meldungen | 0 | keiner |

Die 12 Bezüge der Grundlage nach oben fallen mit: A 5, C 6, D 1.

## Für alle Teile

- **Nur Bezüge lösen, sonst nichts umbauen.** Verhalten, Aussehen, Texte und die öffentliche Schnittstelle (`base/namespace.js`) bleiben genau gleich. Alte Fehler der Beans bleiben für 2.5 liegen. Findest du neue, schreib sie in deine Stand-Datei.
- **Erlaubte Dateien:** `bean.js` und `bean.json` der 16 Beans, `v6/base/`, `v6/order.json`, die `test.mjs` der betroffenen Beans, `tools/mutation.json`, `notes/rebuild/known-cycles.json`, `notes/rebuild/dependencies.json`. Benutzt eine weitere Bean ein umgezogenes Teil (z. B. `expansiontooltip`, `notice`), auch deren `bean.js` und `bean.json`.
- **Die Grundlage kennt keine Bean,** auch nicht über einen Namen in einem Text. Sie bietet Anmeldung oder Zustand, die Bean meldet sich. Kleine Dateien nach Aufgabe, nichts Neues in `shared.js`, das eine eigene Aufgabe hat.
- **Reihenfolge der Hörer zählt.** Hörer für `resize`, `scroll` und Berührungen laufen in der Reihenfolge ihrer Anmeldung. Bevor du einen Aufruf in eine Anmeldung verwandelst, schreib auf, wer heute vor wem läuft, und halte genau das ein. Ein Aufruf mitten in einer Funktion bleibt ein sofortiger Aufruf (synchron), nie verschoben mit `setTimeout` oder `queueMicrotask`.
- **Reihenfolge beim Laden:** `ui.js` läuft von oben nach unten. Was die Grundlage anbietet, muss vor dem ersten Benutzer stehen (`const` vor der Deklaration bricht ab).
- **Erst umziehen, dann umbauen:** Was wörtlich umzieht, bleibt Zeichen für Zeichen (`assemble.mjs --check` beweist es). Nur echte Umbauten kommen in `rebuilt`, mit Grund ‚Schritt 2.2 …‘. Vorher `--lines` laufen lassen.
- **Prüfung zuerst:** Zu jedem gelösten Bezug, der ein Verhalten trägt (z. B. ‚langes Drücken löst nicht aus, solange eine Kachel wischt‘), muss ein Fall in einer `test.mjs` stehen, mit Gegenprobe. Sieh nach, ob es ihn schon gibt. Fehlt er, schreib ihn, grün an der alten Bean, bevor du umbaust.
- **Läufe:** Beim Schreiben `--view iPad --theme light --step '…'`. Am Ende deines Teils alle Beans, deren `bean.js` du geändert hast, und ihre direkten Benutzer ganz in beiden Browsern, geteilt nach `--view`, dazu die Gegenproben der geänderten Beans. Du darfst zwei Browser zugleich benutzen. Den vollen Lauf aller Beans macht die Hauptsitzung.
- **Browser im Hintergrund:** lange Läufe mit Ausgabe in eine Datei, davon nur die letzte Zeile lesen. In der Wartezeit Stand und Steckbriefe schreiben.
- **Geht ein Bezug nur mit einer Entscheidung,** die Schichten oder Schnittstelle ändert, bau ihn nicht um, sondern leg Möglichkeiten mit Empfehlung in die Stand-Datei.
- **Stand-Datei** `notes/APD-149 0082 Stand 2.2 Teil <A–D>.md`: je Bezug die Lösung in einer Zeile, Zahlen vorher und nachher, Prüfungen mit Ergebnis, was nicht geprüft ist, Hinweise für den nächsten Teil. Höchstens zwei Seiten.

## Teil A: Seite, Messmodus, Aufräumen

| Bezug | Heute | Vorschlag |
|---|---|---|
| `alert`, `field`, `keyboardlayoutguide`, `liveregion`, `presentation`, `scrollview`, `sheet`, `splitview`, `swipeactions` und `base/focus.js` → `dlg` bzw. `msg` | `sheet` und `alert` holen die zwei Elemente der Seite (`document.getElementById`) | beide Zeilen in die Grundlage, wörtlich |
| `scrollview`, `splitview`, `swipeactions`, `keyboardlayoutguide` und `base/html.js` → `measure` (`measurement`, `messEreignis`, `measureLine`, `messId`) | sie schreiben in das Protokoll des Messmodus | ein kleines Protokoll in der Grundlage, bei dem sich `measure` anmeldet. Ohne laufende Messung passiert wie heute nichts, auch keine Rechnung für den Text. `AD.measurement` und `AD.measureLine` bleiben, auch zum Setzen |
| `presentation` → `measure` (`measureAllowed`, `measureMenu`, `measureMenuItems`) | der Menüeintrag des Messmodus nach langem Drücken, und die Messung der Menülage | `measure` meldet sich bei `presentation` an. `AD.measureAllowed` und `AD.measureMenuItems` bleiben |
| `base/html.js` → `field` (`FIELD_DETACH`), `keyboardlayoutguide` → `field` (`FIELD_END`) | `setHtml` nimmt vorher das ⓧ heraus; der Tastaturbereich setzt den Cursor ans Ende | `field` meldet beides in der Grundlage an |

Nicht dein Teil: alles, was Gesten, Tastaturmaße, Drehen oder das Zeigen von Fenstern betrifft.

## Teil B: Gesten

| Bezug | Heute | Vorschlag |
|---|---|---|
| `largecontentviewer`, `longpress`, `scrollview` → `splitview` (`navZug`) · `longpress` → `swipeactions` (`swipeZieht`) · `largecontentviewer`, `scrollview` → `sheet` (`sheetDrag`) | Beans fragen einander, ob gerade gewischt oder gezogen wird | `v6/base/gesture.js`: eine Geste meldet Beginn und Ende an, andere fragen dort. Vorbild `UIGestureRecognizer` (7.7) |
| `splitview` → `swipeactions` (`swipeFaengt`) | auf einer wischbaren Kachel gehört das Wischen den Wischaktionen | die Bean meldet dort an, welche Ziele sie für sich beansprucht |
| `swipeactions` → `splitview` (`NAV_ENTSCHEID`, `NAV_HALTEN`, `NAV_WAAGRECHT`) · `highlight`, `largecontentviewer` → `longpress` (`LANG_WEG`) | gemeinsame Schwellen | nach `gesture.js`, Werte unverändert |
| `field` → `menu`, `presentation` → `menu` (`klickVerschlucken`) | den Klick nach einer Berührung schlucken | nach `gesture.js`, wörtlich |
| `scrollview` → `splitview` (`navKlassen`) | nach jedem Aufbau neu bestimmen, wo gewischt werden darf | `scrollview` meldet, `splitview` hört zu, sofort und an derselben Stelle im Ablauf |
| `presentation` → `swipeactions` (`schleierFrei`) | welche Fläche beim Grau der Sprechblase frei bleibt | `swipeactions` meldet die Fläche an, in der Grundlage oder bei `presentation`. Nimm den Weg, der keinen neuen Ring macht |

**Besonders beachten:** `sheetDrag`, `navZug` und `swipeZieht` haben Zwischenzustände (`nurTastatur`, vorgemerkt, aber noch nicht `aktiv`). `splitview` und `sheet` lesen ihre eigenen Zustände weiter selbst. Nach außen darf nur sichtbar sein, was andere heute abfragen (`?.aktiv`). Abbruch durch `pointercancel`, zweiten Finger und Drehen muss jede Geste abmelden, sonst löst langes Drücken nie wieder aus. Dafür je ein Fall mit Gegenprobe.

## Teil C: Tastatur und Drehen

| Bezug | Heute | Vorschlag |
|---|---|---|
| `keyboardlayoutguide` → `scrollview` (`scrollview.element`, `keepTurning`) · `base/layout.js` → `keyboardlayoutguide` (`seitenHoehe`), → `scrollview` (`onRoll`, `scrollview.y`, `updateFab`) | die Höhe der Seite hängt davon ab, ob ein Rahmen da ist; das Drehen erkennt `scrollview`; die Kopfleiste hört aufs Rollen | Sichtbarer Bereich, Drehen und Rollstand der Seite sind Zustand der Grundlage (z. B. `base/viewport.js`). `scrollview` meldet dort sein Element, wer etwas wissen will, fragt dort |
| `keyboardlayoutguide` → `alert` (`alertLayouts`) | `placeDialogs` stellt am Ende auch die Meldungen | die Lage meldet ein Ereignis der Grundlage, `alert` hört zu, sofort und in derselben Reihenfolge. `notice` ruft `alertLayouts` auch, das darf bleiben |
| `base/safearea.js` → `keyboardlayoutguide` (`placeDialogs`, `drehRestWeg`) | erster Hörer von `resize`, vor allen, die messen | Er muss der erste bleiben. Entweder zieht der Hörer nach `keyboardlayoutguide` und wird dort als Erster angemeldet, oder die Grundlage meldet und die Bean hört zu |

**Besonders beachten:** `base/safearea.js` und `keyboardlayoutguide/bean.js`, Zeile 337 bis 340, beschreiben die Reihenfolge der Hörer beim Drehen, dazu `notes/APD-149 0079 Stand 1.3b` der Gruppe mit `scrollview` und `keyboardlayoutguide`. Eine Gegenprobe vertauscht die Reihenfolge und muss rot werden. Übernimm die offene ‚Gegenprobe zu D‘ (`keyboardlayoutguide`, APD-151/M-8 und M-9), wenn sie hier hineinpasst.

## Teil D: Fenster und Meldungen

| Bezug | Heute | Vorschlag |
|---|---|---|
| `presentation` → `alert` | `showAlert` und `alert.close()` | `alert` meldet sich bei `presentation` als Art an (Zeigen, Schließen). `presentation` kennt nur die Anmeldung |
| `sourcehighlight` → `sheet` (`endReveal`) | eine laufende Hervorhebung endet, wenn das nächste Fenster aufgeht | `sheet` hört auf eine Meldung von `sourcehighlight` oder meldet sein Ende dort an |
| `highlight` → `largecontentviewer` (`largeContentClick`) | die Klicksperre lässt den Klick der Großanzeige durch | der Durchlass gehört `highlight`, `largecontentviewer` benutzt ihn |
| `base/focus.js` → `menu` (`liveAnchor`) | Fokus zurück auf die Schaltfläche, auch wenn sie neu gebaut ist | `liveAnchor` in die Grundlage, wenn es keine Bean braucht, sonst zieht `fokusZurueck` nach `menu` |

Danach: `known-cycles.json` ist leer (`count` 0, `baseCount` 0). `tools/beans.mjs` lehnt ab dann jeden Ring und jeden Bezug der Grundlage nach oben ab, mit Weg in der Meldung. Prüf das mit einer Gegenprobe in `tests/beans.mjs`. Umsetzungsplan Kapitel 5 bleibt, wie er ist, das trägt die Hauptsitzung nach.

## Fertig, wenn

- `node tools/beans.mjs --known` die Zahl aus der Tabelle oben zeigt, oder du begründest die Abweichung
- `node tools/layers.mjs --check` weniger bekannte Verstöße meldet als vorher (zu Beginn von Teil A: 47 und 113 CSS-Klassen), beide Zahlen genannt
- alle Läufe aus ‚Für alle Teile‘ grün sind, dazu `tests/assemble.mjs`, `tests/beans.mjs`, `tests/layers.mjs`, `tests/catalog-pages.mjs` und die Werkzeuge mit `--check`
- Stand-Datei, Commit und Push fertig sind
