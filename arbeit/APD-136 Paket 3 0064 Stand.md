# APD-136 Paket 3 – Stand (Sitzung AppDesign 0064)

**Zweig:** `bau-0064-pakete` in AppDesign und ReiseLogBuch, auf dem Stand von `vorbereitung-5.19.0` (8854cdb) und `vorbereitung-3.76.0` (d5c7ccf), mit Paket 4. Gebaut auf 5.18.0, 5.19.0 am 22.12.2026 abends hineingeführt.

**Unterschied zu `vorbereitung-5.19.0`:** Der Umbruch der Hinweisleiste im schmalen Inhalt ist hier die benannte Abfrage aus `bau-0064-stufe5` (`@container ad-notice`), dort die unbenannte aus Sitzung 0063. Gleiche Wirkung; 0063 ist gefragt, welche bleibt.

## Gebaut

AD-Bean `scrollview`, in fünf Commits: Schnittstelle und alle Aufrufer · oberster Eintrag, Seite still und Textgröße · Kapsel und Schnellroll-Griff · Titel antippen · Klassen `.ad-scrollview-…`. Die Hörer melden sich an ihren alten Stellen an (`listenHold`, `listenTitle`, `listenButtons`, `listenTurn`).

## Gemessen

- Alle 134 Hörer an `window` und `document` beim Laden: dieselbe Reihenfolge wie vor dem Umbau, nach jedem Schritt verglichen (Chromium).
- Aussehen vor und nach dem Umbau: 16 Ansichten in Chromium und WebKit (iPad und iPhone, quer und hoch, hell und dunkel), mitten im Inhalt mit Kapsel und Griff – Bilder gleich, Maße und Farben gleich.

## Prüfungen in der Wegwerfkopie

- Neu und grün in beiden Browsern: APD-136/Y-34 bis APD-136/Y-36 (`bean-katalog`), APD-136/Y-37 (`ablauf-leer`). Neu und grün in Chromium: APD-136/Y-39 (`schnittstelle-regeln`).
- Vorher rot: Y-35 mit den Gegenproben `rollKapsel`, `rollGriff` und `rollTitel` (Chromium, `rollTitel` auch WebKit); Y-37, wenn die Kapsel sich nicht selbst ausblendet (beide Browser, je 21 Meldungen); Y-39 gegen den Stand vor dem Umbau und mit der Gegenprobe `oldCapsule`.
- Nach jedem Schritt in WebKit: `ablauf-drehen-iphone`, nach den ersten drei Schritten auch `ablauf-drehen-luecke` und `ablauf-seitenleiste-drehen` – grün.
- Nach dem Hineinführen von 5.19.0: Hörerfolge gleich; `doku-regeln`, `schnittstelle-regeln`, `version-regeln` und `ablauf-zuletzt-geloescht` (Chromium), `bean-katalog` für `scrollview`, `notice`, `recentlydeleted` und `pathmonitor` und `ablauf-sperre` (WebKit) grün.
- Voller Prüflauf in beiden Browsern auf diesem Stand: läuft.

## Nicht geprüft

- Nichts am Gerät.
