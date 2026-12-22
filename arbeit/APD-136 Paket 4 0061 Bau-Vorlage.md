# APD-136 Paket 4: Kleine Beans `pathmonitor`, `largecontentviewer`, `expansiontooltip` – Bau-Vorlage (Sitzung AppDesign 0061)

**Stand 22.12.2026** · Vorarbeit nach 0 Nr. 25, nichts gebaut. Gelesen an 5.16.1. **Schon entschieden:** Bau als eine Version nach Paket 3. **Vorschlag:** besser vorher, zusammen mit Stufe 5, das spart einen vollen Prüflauf (`0061 Entscheidungen Vorarbeit.md`, Frage 1). Von Paket 3 hängt hier nichts ab. Hintergrund: `APD-136 0059 Entscheidungsvorlage.md` (Paket 4).

## Worum es geht

Vier kleine Teile von `ui.js` werden gekapselt: der Offline-Hinweis, die Großanzeige bei großer Schrift, der ganze Titel beim langen Drücken und die Hilfsfunktionen des Backups. **Für dich ändert sich nichts.** Die Apps nutzen keinen dieser Teile direkt.

## Schnittstellen

`ui.js` legt alle drei Beans für die Seite an. Die App muss nichts tun.

**`pathmonitor`** (`AD.pathmonitor`) · Vorbild [`NWPathMonitor`](https://developer.apple.com/documentation/network/nwpathmonitor)

| Teil | Name | Bedeutung |
|---|---|---|
| Nur lesen | `status` | `'satisfied'` (online) oder `'unsatisfied'` (offline), Namen wie bei Apple |
| Methoden | `lineHtml()` | graue Zeile ‚Offline – alles bleibt auf diesem Gerät‘ für den Fuß der Liste |
| Ereignisse | `change` | `{ status }` |

Ersetzt `setNet`, `netState`, `isOffline`, `showNetToast` und `netLineHtml` (1524–1613). Zum Prüfen bleibt innen ein Weg, den Zustand zu setzen, denn `offline.mjs` braucht ihn.

**`largecontentviewer`** (`AD.largecontentviewer`) · Vorbild [`UILargeContentViewerInteraction`](https://developer.apple.com/documentation/uikit/uilargecontentviewerinteraction)

| Teil | Name | Bedeutung |
|---|---|---|
| Eigenschaften | `items` (Schaltflächen aller Leisten) | Selektor der Schaltflächen (heute `GROSS_SEL`, 1307) |
| Nur lesen | `current` | gezeigte Schaltfläche oder `null` |

**`expansiontooltip`** (`AD.expansiontooltip`) · Vorbild [`allowsExpansionToolTips`](https://developer.apple.com/documentation/appkit/nscontrol/allowsexpansiontooltips): der ganze Text, wenn er gekürzt ist

| Teil | Name | Bedeutung |
|---|---|---|
| Eigenschaften | `items` (Titel der Kopfzeilen) | Selektor der Titel (heute `TITEL_SEL`, 1090) |
| Nur lesen | `current` | Titel mit offener Blase oder `null` |

**Backup-Hilfen:** `backupFileOf`, `readBackup`, `backupTileHtml` und die Texte dazu ziehen in die Fabrik `createBackup`. `AD.backupTileHtml` fällt weg. Der Katalog nutzt es heute für den leeren Fuß seiner Liste (`AD.backupTileHtml(0, true)`) und nimmt danach `AD.pathmonitor.lineHtml()`.

## Umbau

| Datei | Was |
|---|---|
| `v5/ui.js` | 1085–1145, 1301–1380, 1510–1522, 1536–1613. Beide Anzeigen nutzen `navZug?.aktiv` und `blattZug?.aktiv`; das bleibt innen |
| `v5/design.css` | `.nettoast`, `.offl`, `.grossanzeige`, `.titel-blase` zu `.ad-pathmonitor-…`, `.ad-largecontentviewer`, `.ad-expansiontooltip` |
| `v5/schnittstelle.json` | aus `pruefungen` fallen `backupTileHtml`, `isOffline`, `largeContent`, `netState`, `setNet`, `showNetToast` |
| Katalog | drei neue Dateien; der Fuß der Liste |

**Reihenfolge der Tasten:** Esc schließt zuerst die Großanzeige, dann das Menü, dann das Fenster (1377 in der Capture-Phase vor 607 würde das umdrehen). Die Stelle der Anmeldung bleibt.

## Testfall-Liste

| Nr. | Prüfung | Handlung | Erwartet |
|---|---|---|---|
| APD-136/Y-40 | `offline` (vorhanden) | alle Fälle | wie heute, über die neue Bean |
| APD-136/Y-41 | `katalog` (neu) | offline und online nachbilden, zweimal dasselbe melden | `status` stimmt, `change` nur beim Wechsel, Zeile und Meldung wie heute |
| APD-136/Y-42 | `pruefseite` (vorhanden) | `checkGrossanzeige`, `checkTitelBlase` | wie heute |
| APD-136/Y-43 | `katalog` (neu) | Großanzeige bei AX1 über zwei Schaltflächen, dann Esc | `current` wechselt, danach `null`, nichts ausgelöst. **Gegenprobe:** Esc löst aus, muss rot werden |
| APD-136/Y-44 | `backup`, `ablauf-backup-kachel` (vorhanden) | erstellen, laden, Kachel | wie heute |
| APD-136/Y-45 | `schnittstelle` (erweitern) | `ui.js` und `schnittstelle.json` lesen | die sechs Namen fehlen. **Muss gegen die vorige Version rot sein** |

## Wortlaut-Entwurf

**Designrichtlinie 15.20, alt:** „**Technisch:** `ui.js` – `setNet()`, `isOffline()`, `netLineHtml()`; ‚Netz aus‘ meldet Safari“
**neu:** „**Technisch:** AD-Bean `pathmonitor` (Liste in 15); ‚Netz aus‘ meldet Safari“. Im selben Abschnitt `.nettoast` und `.offl` durch die neuen Klassen ersetzen.

**Designrichtlinie 15.3, ‚Gekürzter Titel‘, Ergänzung:** „Technisch AD-Bean `expansiontooltip`.“ **‚Großanzeige‘, Ergänzung:** „Technisch AD-Bean `largecontentviewer`.“

**Designrichtlinie 15, neue Zeilen der Liste:**

> | `pathmonitor` | Dienste | ui.js legt die eine Bean der Seite an (`AD.pathmonitor`) | – | `status` (`'satisfied'` · `'unsatisfied'`) | `lineHtml()` (graue Zeile im Fuß der Liste) | `change` (`{ status }`) | R-1.5, R-1.8, R-1.13 | 15.20 |
> | `largecontentviewer` | Aktionen und Menüs | ui.js legt die eine Bean der Seite an (`AD.largecontentviewer`) | `items` (Selektor der Schaltflächen aller Leisten) | `current` | – | – | R-2.6, R-1.10, R-1.13 | 15.3 |
> | `expansiontooltip` | Navigation und Suche | ui.js legt die eine Bean der Seite an (`AD.expansiontooltip`) | `items` (Selektor der Titel in Kopfzeile und Fenster-Kopfzeile) | `current` | – | – | R-2.5, R-1.13 | 15.3, 15.8 |

## Bau-Frage (Entwurf)

Mit Stufe 5 zusammen: Text in der Sammeldatei. Allein: ‚Soll ich Version 5.24.0 mit Reiselogbuch 3.81.0 erstellen (Offline-Hinweis, Großanzeige und gekürzter Titel als Beans, Backup-Hilfen in die Bean `backup`; Prüflauf Stufe voll)?‘

- **Umsetzung:** ein Hilfsagent, Schätzung 1,5 bis 2 Stunden.
- **Vorprüfungen:** a) voll: APD-136/Y-43 (Gegenprobe) und APD-136/Y-45 rot, danach `offline`, `pruefseite`, `katalog` und `backup` grün in beiden Browsern, etwa 25 min **(Empfohlen)** · b) nur WebKit, etwa 15 min · c) keine.
- **Prüflauf:** etwa +1 min.
- **Reiselogbuch:** Es ändert sich nur die Fassung, kein Code.

**Wirkung:** Qualität: gleich. Token: weniger Text in `ui.js` beim Lesen. Zeit: ein voller Prüflauf. **Ehrlich:** Der Nutzen ist kleiner als bei den anderen Paketen, allein lohnt sich dafür kein eigener Prüflauf.
