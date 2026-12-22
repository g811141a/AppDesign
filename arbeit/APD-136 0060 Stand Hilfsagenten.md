# APD-136 Vorlage und Bean-Katalog aus Beans – Stand Hilfsagent (Sitzung AppDesign 0060)

**Erledigt**
- Neue Prüfungen: `tests/schnittstelle.mjs` (APD-136/Y-1, APD-136/Y-2, Gegenproben `oldWayTemplate` und `oldWayCatalog`), `tests/katalog.mjs` (APD-136/Y-7, APD-136/Y-8).
- `vorlage/index.html` über `commands` und `presentation`; `katalog/index.html` (Mehr-Menü über `commands`, Liste mit `scrollanchor`) und die 5 Katalogdateien ohne alte Wege.

**Gerade dran**
- Prüfungen in einer Kopie außerhalb des Repos (die Vorlage und die Prüfdateien des Arbeitsstands liegen dort in der Fassung 5.16.0).

**Nächste Schritte**
- `bean-katalog`, `bausteine-pruefseite` (alle Teile) und `schnittstelle-regeln` in Chromium und WebKit, danach die Gegenproben APD-136/Y-9 bis APD-136/Y-11.

**Prüfungen mit Ergebnis**

| Prüfung | Stand | Ergebnis |
|---|---|---|
| `schnittstelle-regeln` | vor dem Umbau, Chromium | rot, 51 Fehler (42 in der Vorlage, 9 im Katalog) |
| `schnittstelle-regeln` | nach dem Umbau, Chromium | grün |
| Bildvergleich Vorlage und Katalog, 4 Ansichten, Chromium | vorher gegen nachher | pixelgleich bis auf 4 Pixel (iPad hoch, Mehr-Menü des Katalogs) |
