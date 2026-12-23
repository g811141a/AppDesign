# APD-149 Stufe 5 – Stand (Sitzung AppDesign 0064)

**Zweige:** `bau-0064-stufe5` in AppDesign (aus `vorbereitung-5.17.0`) und ReiseLogBuch (aus `vorbereitung-3.74.0`). Am 22.12.2026 beide Vorbereitungs-Zweige und `bau-0063-stufe4` ganz hineingeführt (`textview`, `field` und die übrigen Beans der Stufe 4). Am 22.12.2026 abends auch `vorbereitung-5.18.0` (`ffd2f95`), `vorbereitung-3.75.0` (`3fbabde`) und die Behebungen aus `bau-0062-stufe3` (`8873537`, `35e0bb7`).

## Erledigt

- Hinweisleiste: `notice` mit `style`, `icon`, `closable`, `close`; `recentlydeleted.noticeHtml` darauf umgestellt; Reiselogbuch ohne `.lockinfo` und `.lockbar`; Vorführung im Katalog.
- `emojibar`: neue Bean mit Vorführung im Katalog, eingebaut mit `textview` aus Sitzung 0063. Reiselogbuch ohne `quickMoods`, `countMoods`, `mountMoodRow` und `confirm`.
- Zusammenführen: Konflikte in `tests/katalog.mjs`, `v5/ui.js` und `index.html` von Hand gelöst. Die Kilometer-Regeln APD-142/T-46 bis APD-142/T-50 stecken jetzt allein in der Bean `decimal`, der alte Code im Reiselogbuch entfällt wie in `bau-0063-stufe4`.

## Gemessen (alt gegen neu, echte App, vier Ansichten, Chromium)

- ‚gesperrt‘ bei Text 17, hell und dunkel: Lage und Größe von Kasten, Symbol, Text, Schaltfläche und x auf 0,1 px gleich, Farben gleich (`#fff7ea`/`#f3d7a6`, dunkel `#2b2112`/`#5e4519`).
- ‚gesperrt‘ bei Text 33 und 53 am iPad: vorher ragten Schaltflächen hinaus, jetzt nicht mehr.
- ‚gelöscht‘: Symbol 26 statt 20 px, ‚Wiederherstellen‘ am iPhone und am iPad hoch 38 px eingerückt, Leiste am iPad hoch wie vorher 156 px hoch.
- Schmaler Inhalt am iPad (Behebung aus Sitzung 0062, `.lockpage.compact`): Die Bean misst ihre eigene Breite (Container, unter 668 px = Inhalt unter 700 px) und bricht um. ‚gesperrt‘ gleicht dem Stand von 0062 am iPad in sechs Größen, hell und dunkel, Text 17, Chromium und WebKit auf 0,1 px. `.compact` bleibt im Reiselogbuch nur für die Breite der Vorschauseite.

## Prüfungen

Alle in Chromium und WebKit, in der Wegwerfkopie (Arbeitsstand über Fassung 5.16.1):

- APD-149/S-98 (`bean-katalog`, nur `notice` und `recentlydeleted`) grün; Gegenprobe `katalog:leiste` rot.
- `ablauf-sperre`, `ablauf-zuletzt-geloescht` und `ablauf-p120` (7 Teile) grün. `ablauf-zuletzt-geloescht` war zuerst rot: Beim Zurückwischen suchte die Prüfung noch die alte Klasse des Hinweistexts, Selektor nachgezogen.
- APD-149/S-98 im schmalen Inhalt (neu, Breiten 369 bis 795 px im Katalog; `ablauf-zuletzt-geloescht` am iPad hoch und quer): ohne den Umbruch rot, mit ihm grün, beide Browser.
- `schnittstelle-regeln` (nur Chromium) mit APD-149/S-101, Teil Hinweisleiste: rot gegen den Stand davor, danach grün. `doku-regeln` mit den Textstellen grün.

## Fragen 1 und 2 (liegen beim Nutzer, 0061 fragt)

Bilder vorher und nachher: `arbeit/APD-149 0064 Muster Hinweisleiste.html` (erfundene Daten), am 22.12.2026 abends neu aufgenommen gegen 3.75.0 mit den Behebungen von 0062. Der Vorschlag ist gebaut, je ein eigener Commit, einzeln zurücknehmbar mit `git revert` (ausprobiert):

- **Frage 1** (`3191f13`): Ab AX1 rollt die Hinweisleiste mit. Bei Nein entfällt auch der Satz für Designrichtlinie 7 im Textentwurf.
- **Frage 2** (`a03e7f0`, dazu `ae82f66` und im Reiselogbuch `9b66183`): ‚gelöscht‘ sieht genau aus wie ‚gesperrt‘, auch im schmalen Inhalt am iPad. Bei Nein alle drei zurücknehmen. Ohne diese Commits gleicht der Hinweis bei normaler Schrift in Lage und Farbe dem alten Stand (gemessen in 4 Ansichten, hell und dunkel, Chromium). Ab AX1 weicht er etwas ab, weil das Symbol 20 px groß bleibt, statt mitzuwachsen.

## Prüfläufe

- Voller Prüflauf Paket 4 (enthält die Hinweisleiste), Chromium: 1 Lauf rot, `bean-katalog` mit APD-149/S-41 (`quicklook`). **Kein Fehler dieses Baus:** Mit dem Stand der Basis `vorbereitung-5.17.0` kommen dieselben 6 Meldungen. Die Prüfung sucht `size: …` und trifft auch `font-size: 20pt` im Druckstil. Das Seitenmaß im PDF stimmt.
- Dieser Zweig vor `emojibar`, voller Prüflauf in Chromium: ebenso nur S-41 rot, sonst alles grün. In WebKit nicht einzeln gelaufen.
- S-41 ist auf `vorbereitung-5.17.0` berichtigt (`cbe90b0`) und hier drin; `bean-katalog` ganz in Chromium danach grün.

## `emojibar`, geprüft mit der echten `textview`

In der Wegwerfkopie (Arbeitsstand über Fassung 5.17.0):

| Was | Chromium | WebKit |
|---|---|---|
| APD-149/S-90 bis APD-149/S-95 (`bean-katalog`, nur `emojibar`, `textview`, `notice`, `field`) | grün | grün |
| Gegenprobe `katalog:smileyfrist` | rot, wie verlangt | rot, wie verlangt |
| APD-149/S-96 (`ablauf-smiley-leiste`), `ablauf-fremdtext` | grün | grün |
| APD-149/S-97, alt gegen neu gemessen: Backup mit Zählern erstellen und lesen, Reihenfolge der Leisten, Zähler nach dem Speichern, Schlüssel | gleich | gleich |
| APD-149/S-101 (`schnittstelle-regeln`) | grün | nicht gelaufen |

- **S-97 ist eine Messung, kein Test:** `backup-regeln` prüft die Smiley-Zähler nicht. Vorschlag: so lassen, `ablauf-fremdtext` prüft das Einlesen der vier Listen.
- **`doku-regeln` meldet 290 Stellen**, alle zu den Beans aus Sitzung 0063 (`field`, `textview`, `decimal`, `datepicker`, `dateformatter`): Deren Zeilen in der Liste der Designrichtlinie fehlen noch. Zu `notice` und `emojibar` kommt mit den Textstellen keine Meldung.

## Als Nächstes

- Voller Prüflauf in beiden Browsern auf `bau-0064-pakete`, er deckt diesen Zweig mit ab.
