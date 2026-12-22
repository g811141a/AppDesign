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
- **Noch offen:** Abläufe in beiden Browsern (laufen), danach der volle Prüflauf.
