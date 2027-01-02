# APD-136 Paket 4 – Textentwurf (Sitzung AppDesign 0064)

Nicht freigegeben (0 Nr. 29). Der Wortlaut für die Designrichtlinie steht als Ersetzungen in `arbeit/APD-136 Paket 4 0064 Textstellen.mjs` (drei neue Zeilen der Liste in 15, dazu 15.3 und 15.20), wie in der Bau-Vorlage 0061.

## CHANGELOG AppDesign 5.20.0 (Entwurf)

- **Drei kleine Teile sind jetzt AD-Beans** (APD-136 Paket 4, ohne sichtbare Änderung): `pathmonitor` (Offline-Hinweis), `largecontentviewer` (Großanzeige ab AX1), `expansiontooltip` (ganzer Titel beim langen Drücken). `ui.js` legt sie an, die Apps müssen nichts tun.
- **Neu nutzbar:** `AD.pathmonitor.status` (`'satisfied'` · `'unsatisfied'`), `lineHtml()` und das Ereignis `change`.
- **Backup:** Texte und Fuß der Liste stehen in `createBackup`. `AD.backupTileHtml` entfällt, dafür `tileHtml()` der AD-Bean `backup` bzw. `AD.pathmonitor.lineHtml()`.
- **Entfallen** (nur Teil `pruefungen`): `backupTileHtml`, `isOffline`, `largeContent`, `netState`, `setNet`, `showNetToast`.
- **CSS:** `.offl` → `.ad-pathmonitor-line`, `.nettoast` → `.ad-pathmonitor-toast`, `.grossanzeige` → `.ad-largecontentviewer`, `.titel-blase` → `.ad-expansiontooltip`.
- **Bean-Katalog:** drei neue Vorführungen.
- **Testfälle:** APD-136/Y-40 bis APD-136/Y-45.

## CHANGELOG Reiselogbuch (Entwurf)

- Nur die Fassung und Prüfungen, kein Code der App.

## Usertest

- Keiner nötig, mit der nächsten Version zusammen: Flugmodus an und aus, Titel lange drücken.

## Abweichungen von der Bau-Vorlage

- `backupFileOf` und `readBackup` stehen beim Abschnitt der Bean `backup`, aber außerhalb der Fabrik: Rund 25 Stellen der Prüfungen nutzen sie über `AD`, und die Vorlage nimmt sie nicht aus dem Teil `pruefungen`.
- Es gibt keinen eigenen Weg mehr, den Netzzustand für Prüfungen zu setzen: Sie lösen das Ereignis `offline` bzw. `online` am `window` aus, wie Safari. So prüfen sie den echten Weg.
