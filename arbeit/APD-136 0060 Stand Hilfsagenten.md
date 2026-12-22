# APD-136 Vorlage und Bean-Katalog aus Beans – Stand Hilfsagent (Sitzung AppDesign 0060)

**Erledigt**
- Neue Prüfungen: `tests/schnittstelle.mjs` (APD-136/Y-1, APD-136/Y-2, Gegenproben `oldWayTemplate` und `oldWayCatalog`), `tests/katalog.mjs` (APD-136/Y-7, APD-136/Y-8).
- `vorlage/index.html` über `commands` und `presentation`; `katalog/index.html` (Mehr-Menü über `commands`, Liste mit `scrollanchor`) und die 5 Katalogdateien ohne alte Wege.

- Geändert an vorhandenen Prüfungen: `tests/pruefseite.mjs`, Teil `grossanzeige` – der verdeckte Fall steht jetzt an ‚Ans Ende‘ statt an ‚Ausgabe‘, denn ‚Ausgabe‘ ist bei offenem Menü frei (R-1.4); der freie Fall ist zusätzlich geprüft. Neu dort die Gegenprobe `toolbarQuelle` (APD-136/Y-10).
- Teil `schicht-oben`: der Tipp auf ‚Mehr‘ läuft seit dem Umbau nicht mehr über die Sperrschicht, damit griff die Gegenprobe `loslassen` nicht mehr. Ergänzt sind ein Öffner, dessen Tipp am oberen Rand die Sperrschicht trifft, und die Gegenprobe `lochLoslassen` für den Weg über ‚Mehr‘; `loslassen` erwartet jetzt APD-118/X-5 statt APD-118/X-1.

**Gerade dran**
- nichts, Teil A ist fertig bis auf den offenen Punkt APD-118/X-8.

**Nächste Schritte**
- Hauptsitzung: über die Lücke zu APD-118/X-8 entscheiden (siehe ‚Offen‘).

**Offen – für die Hauptsitzung**
- Teil `schicht-oben` ist nach dem Umbau rot (APD-118/X-8, beide Browser), die Prüfung ist unverändert. Grund: bei offenem Menü ist ‚Ausgabe‘ in derselben Kopfzeile frei (R-1.4) und wirkt nur über den Klick; im iPhone quer schickt Safari bis y 20 keinen Klick, das Menü bleibt offen. Das ist eine Lücke der AD-Bean `presentation`, hier nicht gebaut.
- Der Stapel sucht die Quelle über `data-command` im ganzen Dokument: zwei Leisten mit derselben Kennung stören sich. Der Katalog hat deshalb die eigene Kennung `catalog.more`.

**Prüfungen mit Ergebnis**

| Prüfung | Stand | Ergebnis |
|---|---|---|
| `schnittstelle-regeln` | vor dem Umbau, Chromium | rot, 51 Fehler (42 in der Vorlage, 9 im Katalog) |
| `schnittstelle-regeln` | nach dem Umbau, Chromium | grün |
| Bildvergleich Vorlage und Katalog, 4 Ansichten, 52 Bilder, Chromium | Commit vor dem Umbau gegen nachher | alle gleich. Berichtigt: der erste Vergleich (‚pixelgleich bis auf 4 Pixel‘) galt für die Vorlage nicht, in der Kopie lag schon die neue Vorlage |
| `bean-katalog` | vor dem Umbau, beide Browser | rot, je 6 Fehler, alle APD-136/Y-7; APD-136/Y-8 grün |
| `bean-katalog`, auch Teil `presentation` | nach dem Umbau, beide Browser | grün |
| `schnittstelle-regeln` | nach dem Umbau, beide Browser | grün |
| `bausteine-pruefseite`, 10 der 11 Teile | nach dem Umbau, beide Browser | grün |
| `bausteine-pruefseite`, Teil `schicht-oben` | nach dem Umbau, beide Browser | **rot**, je 1 Fehler (APD-118/X-8); vor dem Umbau grün |
| Gegenproben `schnittstelle` (13) und `katalog` (14) | nach dem Umbau | alle rot mit der passenden Meldung, auch APD-136/Y-9 |
| Gegenprobe `pruefseite` (80) | nach dem Umbau, beide Browser | 78 rot mit der passenden Meldung, auch APD-136/Y-10; 2 griffen nicht (`schicht-oben`, Fall `loslassen`) |
| Gegenprobe `pruefseite`, nur `schicht-oben` (4) | nach der Ergänzung der Prüfung | alle rot mit der passenden Meldung |
