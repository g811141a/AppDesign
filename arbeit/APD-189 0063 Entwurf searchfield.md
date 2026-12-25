# APD-189 – Entwurf: Suche ganz in der AD-Bean `searchfield` (Sitzung AppDesign 0063, 22.12.2026)

**Nur Entwurf, nichts gebaut.** Am Verhalten ändert sich nichts.

## Heute und neu

| Aufgabe | heute | neu |
|---|---|---|
| Welche Felder, nur eingeschaltete Spalten | App `dayText` | App, Eigenschaft `fields` |
| Alle Wörter irgendwo im Reiselogbuch | App `tripFinds` | Bean, `matches(item)` |
| Welche Tage gezeigt werden | App `matchesSearch` | Bean, `visibleEntries(item)` |
| ‚N Treffer‘ in der Liste | App `hitCount` | Bean, `resultCountOf(item)` |
| Ein Begriff für beide Suchfelder | App, Ereignisse `input` | Bean, Eigenschaft `linkedSearchfield` |
| Menüpunkt ‚Suchen‘ und ⌘F | App | Bean, `command()` |
| Text zeichnen, gelb markieren | App mit `AD.markWords` | unverändert App |

## Schnittstelle (Entwurf)

```js
const tripSearch = AD.createSearchfield(app, {
  entries: trip => tripDays(trip),                 // was ein Eintrag ist
  fields: (trip, iso) => [                         // durchsuchte Felder, nur eingeschaltete Spalten
    { text: programText }, { text: commentText }, …
  ],
  linkedSearchfield: listSearch,
  …                                                // hits, row, offset, sourceItem wie heute
});
```

## Heikel: die Trefferzahl

- `hitCount` zählt heute die gelben Stellen im **fertig gezeichneten** Text, nicht im gespeicherten Text. Smileys, Uhrzeiten und Links werden dabei umgeformt.
- Zählt die Bean im gespeicherten Text, kann die Zahl abweichen.
- **Darum zuerst eine Prüfung:** viele Reisen und Begriffe (mehrere Wörter, „genaue Folge“, Akzente, Smileys, ausgeblendete Spalten), alte und neue Zahl müssen gleich sein, ebenso die Zahl ‚1 von N‘ im Reiselogbuch.
- **Ausweg, falls sie abweicht:** `fields` darf statt Text eine Zeichenfunktion mitgeben, die Bean zählt dann deren Markierungen.

## Betroffen

- AppDesign: `v5/ui.js`, `vorlage/index.html` (baut es heute ein zweites Mal), Bean-Katalog, `tests/schnittstelle.mjs`, `tests/ablauf.mjs`. Wortlaut R-2.3 und 15.2.
- Reiselogbuch: `index.html` (vier Funktionen entfallen), Prüfungen der Suche.
- Eigene Version, wie von Sitzung 0064 vorgeschlagen.
