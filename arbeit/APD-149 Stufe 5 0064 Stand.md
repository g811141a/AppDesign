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

## Als Nächstes

- `emojibar` braucht `textview` aus `bau-0063-stufe4`. Am 22.12.2026 beim Bau der Hinweisleiste noch nicht da, deshalb zuerst Paket 4 auf `bau-0064-pakete`.
