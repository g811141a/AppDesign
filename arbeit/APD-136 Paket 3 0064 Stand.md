# APD-136 Paket 3 – Stand (Sitzung AppDesign 0064)

**Zweig:** `bau-0064-pakete` in AppDesign und ReiseLogBuch, auf dem Stand von 5.18.0 mit Stufe 5 und Paket 4.

## Gebaut

AD-Bean `scrollview`, in fünf Commits: Schnittstelle und alle Aufrufer · oberster Eintrag, Seite still und Textgröße · Kapsel und Schnellroll-Griff · Titel antippen · Klassen `.ad-scrollview-…`. Die Hörer melden sich an ihren alten Stellen an (`listenHold`, `listenTitle`, `listenButtons`, `listenTurn`).

## Gemessen

- Alle 134 Hörer an `window` und `document` beim Laden: dieselbe Reihenfolge wie vor dem Umbau, nach jedem Schritt verglichen (Chromium).
- Aussehen vor und nach dem Umbau: 16 Ansichten in Chromium und WebKit (iPad und iPhone, quer und hoch, hell und dunkel), mitten im Inhalt mit Kapsel und Griff – Bilder gleich, Maße und Farben gleich.

## Prüfungen in der Wegwerfkopie (über Fassung 5.18.0)

- Neu und grün in beiden Browsern: APD-136/Y-34 bis APD-136/Y-36 (`bean-katalog`), APD-136/Y-37 (`ablauf-leer`). Neu und grün in Chromium: APD-136/Y-39 (`schnittstelle-regeln`).
- Vorher rot: Y-35 mit den Gegenproben `rollKapsel`, `rollGriff` und `rollTitel` (Chromium, `rollTitel` auch WebKit); Y-37, wenn die Kapsel sich nicht selbst ausblendet (beide Browser, je 21 Meldungen); Y-39 gegen den Stand vor dem Umbau und mit der Gegenprobe `oldCapsule`.
- Nach jedem Schritt in WebKit: `ablauf-drehen-iphone`, nach den ersten drei Schritten auch `ablauf-drehen-luecke` und `ablauf-seitenleiste-drehen` – grün.
- Voller Prüflauf in beiden Browsern: läuft.

## Nicht geprüft

- Nichts am Gerät.
