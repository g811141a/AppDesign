# APD-136 Paket 4 – Stand (Sitzung AppDesign 0064)

**Zweige:** `bau-0064-pakete` in AppDesign und ReiseLogBuch, beide aus `bau-0064-stufe5`. Vorgezogen vor `emojibar`, weil `bau-0063-stufe4` (`textview`) am 22.12.2026 noch nicht auf GitHub lag.

## Gebaut

`expansiontooltip`, `largecontentviewer`, `pathmonitor`, Backup-Hilfen in `createBackup` – je ein Commit. Der Code des Reiselogbuchs ist unverändert, nur Prüfungen.

## Gemessen (Chromium, alt = `bau-0064-stufe5`)

- Offline-Zeile, Meldung, Abstand der Liste, Titel-Blase und Großanzeige: Lage auf 0,1 px, Farben, Schrift und Abstände gleich (iPad quer und iPhone hoch, hell und dunkel, Text 17 und 33, mit und ohne Backup-Kachel).
- Alle 135 Hörer an `window` und `document` beim Laden: dieselbe Reihenfolge je Ereignis und Phase, auch Esc.

## Prüfungen

In der Wegwerfkopie (Arbeitsstand über Fassung 5.16.1):

- APD-136/Y-41, APD-136/Y-42 und APD-136/Y-43 im `bean-katalog` grün in Chromium und WebKit, dazu `backup`. Gegenprobe `katalog:grossanzeige` (Esc löst aus) rot mit der erwarteten Meldung (Chromium).
- APD-136/Y-45: gegen `bau-0064-stufe5` rot (12 Meldungen), jetzt grün.
- `doku-regeln` (mit den Textstellen) und `schnittstelle-regeln` grün, Chromium.
- `doku-regeln` direkt auf dem Zweig meldet 7 Stellen, alle erwartet: 5 Beans bzw. Eigenschaften fehlen in der Liste der Designrichtlinie (Wortlaut in den Textstellen beider Stufen), 2 Gegenproben (`titel-blase:keineBlase`, `grossanzeige:ohneAusloesen`), weil die Prüfdateien der Fassung 5.16.1 gegen das neue `v5/` laufen. In der Kopie sind alle 7 weg.
- 36 Läufe grün in Chromium und WebKit: `ablauf-leer`, `-bedienung`, `-backup-kachel`, `-bausteine`, `-wischen` (3 Teile), `bausteine-pruefseite` (11 Teile). `offline` stand im Aufruf, der Lauf heißt `offline-regeln` und ist im vollen Prüflauf enthalten.
- **Voller Prüflauf, Chromium:** 1 Lauf rot, `bean-katalog` mit APD-149/S-41 (`quicklook`). Dieselben 6 Meldungen kommen auch mit der Basis `vorbereitung-5.17.0`, Ursache in `arbeit/APD-149 Stufe 5 0064 Stand.md`. `offline-regeln`, `backup-regeln` und `kontextmenue-regeln` grün.
- **Voller Prüflauf, WebKit:** 1 Lauf rot, `bean-katalog` mit denselben 6 Meldungen zu APD-149/S-41, auch allein wiederholt. Sonst alles grün. Die Basis `vorbereitung-5.17.0` ist dazu nur in Chromium gegengeprüft; die Ursache liegt in der Prüfung selbst und gilt für beide Browser.
- In beiden Browsern nennt `bean-katalog` außerdem R-3.1 für den Link ‚Link in einem neuen Fenster‘ in der Vorführung von `quicklook` (159×15 px). In Chromium steht die Meldung auch mit der Basis; `katalog/quicklook.js` ist auf diesem Zweig unverändert.

## Nach dem Zusammenführen mit Stufe 5 (22.12.2026)

- Enthält jetzt `emojibar`, `bau-0063-stufe4` und die Vorbereitungs-Zweige 5.17.0 und 3.74.0. Konflikte in `v5/ui.js`, `tests/katalog.mjs`, `tests/schnittstelle.mjs` und `katalog/index.html` von Hand gelöst. `backupFileOf` steht weiter bei `createBackup` und nimmt den Dateinamen aus `dateformatter` (`fileTime`), wie in Sitzung 0063.
- In der Wegwerfkopie grün: `bean-katalog` nur für `emojibar`, `pathmonitor`, `expansiontooltip`, `largecontentviewer`, `backup` und `notice` in Chromium und WebKit; `schnittstelle-regeln` und `version-regeln`.
- `doku-regeln` ist grün, sobald in der Kopie auch die fünf Listenzeilen aus Sitzung 0063 stehen (`field`, `decimal`, `datepicker`, `dateformatter`, `textview`, Wortlaut aus deren Vorlagen). Auf dem Zweig fehlen sie.
- **Voller Prüflauf für beide Zweige:** nach dem Zusammenführen in der Wegwerfkopie: Chromium und WebKit je alle 102 Läufe grün (Stand vor 5.18.0).
- **5.18.0 hineingeführt** (22.12.2026 abends, über `bau-0064-stufe5`, mit den Behebungen von 0062). Konflikte von Hand gelöst; `expansiontooltip` und `largecontentviewer` suchen jetzt in `.ad-navigationbar` statt in `.nb` und `.pnav`. Danach in der Wegwerfkopie über Fassung 5.18.0 grün: `bean-katalog` für zehn betroffene Beans und `ablauf-bausteine` (beide Browser), `ablauf-zuletzt-geloescht`, `doku-regeln`, `schnittstelle-regeln` und `version-regeln` (Chromium). Der volle Prüflauf kommt einmal mit `scrollview`.
