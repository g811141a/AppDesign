# APD-136 Vorlage und Bean-Katalog aus Beans – Stand Hilfsagent (Sitzung AppDesign 0060)

**Erledigt**
- Neue Prüfungen: `tests/schnittstelle.mjs` (APD-136/Y-1, APD-136/Y-2, Gegenproben `oldWayTemplate` und `oldWayCatalog`), `tests/katalog.mjs` (APD-136/Y-7, APD-136/Y-8).
- `vorlage/index.html` über `commands` und `presentation`; `katalog/index.html` (Mehr-Menü über `commands`, Liste mit `scrollanchor`) und die 5 Katalogdateien ohne alte Wege.

**Gerade dran**
- Prüfungen in einer Kopie außerhalb des Repos (die Vorlage und die Prüfdateien des Arbeitsstands liegen dort in der Fassung 5.16.0).

**Nächste Schritte**
- `bean-katalog`, `bausteine-pruefseite` (alle Teile) und `schnittstelle-regeln` in Chromium und WebKit, danach die Gegenproben APD-136/Y-9 bis APD-136/Y-11.

**Offen – für die Hauptsitzung**
- Teil `schicht-oben` ist nach dem Umbau rot (APD-118/X-8, beide Browser), die Prüfung ist unverändert. Grund: bei offenem Menü ist ‚Ausgabe‘ in derselben Kopfzeile frei (R-1.4) und wirkt nur über den Klick; im iPhone quer schickt Safari bis y 20 keinen Klick, das Menü bleibt offen. Das ist eine Lücke der AD-Bean `presentation`, hier nicht gebaut.
- Der Stapel sucht die Quelle über `data-command` im ganzen Dokument: zwei Leisten mit derselben Kennung stören sich. Der Katalog hat deshalb die eigene Kennung `catalog.more`.

**Prüfungen mit Ergebnis**

| Prüfung | Stand | Ergebnis |
|---|---|---|
| `schnittstelle-regeln` | vor dem Umbau, Chromium | rot, 51 Fehler (42 in der Vorlage, 9 im Katalog) |
| `schnittstelle-regeln` | nach dem Umbau, Chromium | grün |
| Bildvergleich Vorlage und Katalog, 4 Ansichten, 52 Bilder, Chromium | Commit vor dem Umbau gegen nachher | alle gleich. Berichtigt: der erste Vergleich (‚pixelgleich bis auf 4 Pixel‘) galt für die Vorlage nicht, in der Kopie lag schon die neue Vorlage |
