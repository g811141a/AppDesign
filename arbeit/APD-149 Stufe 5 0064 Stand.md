# APD-149 Stufe 5 – Stand (Sitzung AppDesign 0064)

**Zweige:** `bau-0064-stufe5` in AppDesign (aus `vorbereitung-5.17.0`) und ReiseLogBuch (aus `vorbereitung-3.74.0`).

## Erledigt

- Hinweisleiste: `notice` mit `style`, `icon`, `closable`, `close`; `recentlydeleted.noticeHtml` darauf umgestellt; Reiselogbuch ohne `.lockinfo` und `.lockbar`; Vorführung im Katalog.

## Gemessen (alt gegen neu, echte App, vier Ansichten, Chromium)

- ‚gesperrt‘ bei Text 17, hell und dunkel: Lage und Größe von Kasten, Symbol, Text, Schaltfläche und x auf 0,1 px gleich, Farben gleich (`#fff7ea`/`#f3d7a6`, dunkel `#2b2112`/`#5e4519`).
- ‚gesperrt‘ bei Text 33 und 53 am iPad: vorher ragten Schaltflächen hinaus, jetzt nicht mehr.
- ‚gelöscht‘: Symbol 26 statt 20 px, am iPhone ‚Wiederherstellen‘ 38 px eingerückt, am iPad hoch neben dem Text (Leiste 174 statt 156 px hoch).

## Prüfungen

Alle in Chromium und WebKit, in der Wegwerfkopie (Arbeitsstand über Fassung 5.16.1):

- APD-149/S-98 (`bean-katalog`, nur `notice` und `recentlydeleted`) grün; Gegenprobe `katalog:leiste` rot.
- `ablauf-sperre`, `ablauf-zuletzt-geloescht` und `ablauf-p120` (7 Teile) grün. `ablauf-zuletzt-geloescht` war zuerst rot: Beim Zurückwischen suchte die Prüfung noch die alte Klasse des Hinweistexts, Selektor nachgezogen.
- `schnittstelle-regeln` (nur Chromium) mit APD-149/S-101, Teil Hinweisleiste: rot gegen den Stand davor, danach grün. `doku-regeln` mit den Textstellen grün.
- **Noch offen:** voller Prüflauf, er läuft mit `emojibar`.

## Fragen 1 und 2 (liegen beim Nutzer, 0061 fragt)

Bilder vorher und nachher: `arbeit/APD-149 0064 Muster Hinweisleiste.html` (erfundene Daten). Der Vorschlag ist gebaut, je ein eigener Commit, einzeln zurücknehmbar mit `git revert` (ausprobiert):

- **Frage 1** (`3191f13`): Ab AX1 rollt die Hinweisleiste mit. Bei Nein entfällt auch der Satz für Designrichtlinie 7 im Textentwurf.
- **Frage 2** (`a03e7f0`): ‚gelöscht‘ sieht genau aus wie ‚gesperrt‘. Ohne diesen Commit gleicht der Hinweis bei normaler Schrift in Lage und Farbe dem alten Stand (gemessen in 4 Ansichten, hell und dunkel, Chromium). Ab AX1 weicht er etwas ab, weil das Symbol 20 px groß bleibt, statt mitzuwachsen.

## Prüfläufe

- Voller Prüflauf Paket 4 (enthält die Hinweisleiste), Chromium: 1 Lauf rot, `bean-katalog` mit APD-149/S-41 (`quicklook`). **Kein Fehler dieses Baus:** Mit dem Stand der Basis `vorbereitung-5.17.0` kommen dieselben 6 Meldungen. Die Prüfung sucht `size: …` und trifft auch `font-size: 20pt` im Druckstil. Das Seitenmaß im PDF stimmt.
- WebKit für Paket 4 läuft, danach dieser Zweig in beiden Browsern.

## Als Nächstes

- **`emojibar` ist vorbereitet, aber nicht eingebaut:** Es fehlt `textview` aus Sitzung 0063 (`bau-0063-stufe4`). Der Bau liegt als zwei Patches daneben (`… 0064 emojibar AppDesign.patch`, `… emojibar ReiseLogBuch.patch`, mit `git apply` auf diesen Zweig). Danach entfallen die Patch-Dateien.
- Im Patch für das Reiselogbuch stehen drei Platzhalter `TV_COMMENT`, `TV_FOOD` und `TV_FAZIT`. Dort kommt die `textview`-Bean des jeweiligen Felds hin. Genutzt wird nur `insertSymbol(symbol)`.
- Vorab geprüft mit einem Ersatz für `textview`, nur in der Wegwerfkopie: APD-149/S-90 bis APD-149/S-95 grün in Chromium und WebKit, Gegenprobe `katalog:smileyfrist` rot (Chromium). Mit dem echten `textview` läuft alles noch einmal.
- Danach der volle Prüflauf.
