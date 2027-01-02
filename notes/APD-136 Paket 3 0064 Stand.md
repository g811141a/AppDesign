# APD-136 Paket 3 – Stand (Sitzung AppDesign 0064)

**Zweig:** `bau-0064-pakete` in AppDesign und ReiseLogBuch, auf dem Stand von `vorbereitung-5.19.0` (3f22a96) und `vorbereitung-3.76.0` (98d6464), mit Paket 4. Gebaut auf 5.18.0, 5.19.0 am 22.12.2026 abends hineingeführt.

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
- Voller Prüflauf auf diesem Stand (22.12.2026): Chromium alle 102 Läufe grün (61:43 min, `bean-katalog` mit 9:52 min knapp unter der Zeitgrenze). WebKit 1 Lauf rot (79:27 min): `bean-katalog` lief zweimal in die Zeitgrenze von 10:00, ohne gemeldeten Fehler.
- Deshalb `bean-katalog` nach Gerät geteilt (`iPad`, `iPhone`, dazu wie bisher `presentation`; ohne Teil weiter alle Ansichten). Danach grün in beiden Browsern: Chromium 4:47 und 5:20 min, WebKit 5:14 und 5:29 min.
- Wackler: `offline-regeln` in WebKit unter Last rot, allein grün. Meldung: R-1.5 iPhone hoch, der Browser verlor den Speicher des Service Workers dreimal (Netzprozess der Prüfumgebung). Das ist nicht der Schritt ‚Update‘ aus APD-183.

## Danach auf demselben Zweig

- RLB-140 (Reisemittel ‚🚌 Bus‘) und APD-190 (Infotext im Menü), Textentwürfe in `arbeit/`. Geprüft in beiden Browsern: 34 Läufe grün in 39:46 min (`hig` in allen Teilen, `bean-katalog`, `ablauf-gesamt`, `ablauf-einstellen`, `ablauf-navigation`, `ablauf-reisemittel-zeile`), dazu `doku-regeln`, `schnittstelle-regeln` und `version-regeln`.
- APD-190/T-1 vorher rot in beiden Browsern (−4,0 px in allen vier Ansichten), Gegenprobe `masse:infotext` rot in WebKit. RLB-140/T-1 bis RLB-140/T-3 vorher rot in Chromium.
- Ein voller Lauf mit diesen beiden Änderungen fehlt.

## Nicht geprüft

- Nichts am Gerät.
