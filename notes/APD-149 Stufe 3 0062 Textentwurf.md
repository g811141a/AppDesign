# APD-149 Stufe 3 und APD-136 Paket 1 – Textentwurf (Sitzung AppDesign 0062)

**Stand 22.12.2026** · für AppDesign 5.18.0 und Reiselogbuch 3.75.0, Zweig `bau-0062-stufe3` in beiden Repos. Nichts davon steht schon in den Richtlinien, im CHANGELOG oder im Backlog; Versionsnummern
und Datum setzt die Hauptsitzung beim Vorbereiten.

## CHANGELOG AppDesign 5.18.0

**APD-149 Stufe 3 Teil 1 – Kopfzeile als AD-Bean `navigationbar`**

- **`v5/ui.js`, `v5/design.css`:** Titel, Symbol, Schaltflächen rechts oben, Zurück bzw. panel-left und Suchzeile zeichnet jetzt eine Bean, am iPad und am iPhone. Die App nennt nur noch die Inhalte.
  `.nb` und `.pnav` als Kopfzeilen der App, `--bar-h`, `--pnav-h` und der Name `updateBar` in der Schnittstelle entfallen.
- **Vorlage und Katalog** nutzen die Bean, neue Katalogseite `navigationbar`.
- **Kleine sichtbare Änderung:** Die Seitenleiste lässt sich auch ohne Reiselogbuch aus- und einblenden; die Schaltfläche dafür steht in der sonst leeren Kopfzeile (R-7.5).
- **Prüfungen:** `tests/katalog.mjs` APD-149/S-44 bis APD-149/S-47 mit den Gegenproben `titelhtml` und `abmelden`, `tests/schnittstelle.mjs` APD-149/S-51.
- AD-Bean: `navigationbar` (neu)

**APD-136 Paket 1 – die alten Wege entfallen**

- **`v5/ui.js`:** `openMenu`, `openDialog`, `confirmPop`, `choosePop`, `inform` und `dlgDirty` gibt es nicht mehr. Menüs, Fenster, Sprechblasen und Hinweise öffnet nur noch `presentation.present`.
- **Zwei Hinweise kurz nacheinander:** Der zweite wartet jetzt immer, bis der erste geschlossen ist, auch wenn dazwischen die Ebene wechselt. Bisher ersetzte er über `inform` den ersten.
  ‚Speichern fehlgeschlagen‘ stellt sich dabei nicht mehrfach an.
- **Prüfungen:** `tests/schnittstelle.mjs` APD-136/Y-16 (Gegenprobe `oldWayBack`), `tests/presentation.mjs` APD-136/Y-17 (Gegenprobe `warten`), im Reiselogbuch `ablauf-backup-kachel` APD-136/Y-21.
- **Selbst gefunden:** Die Gegenproben `masse:sofort` und `masse:abbrechen2` (`tests/pruefe.mjs`) setzten an `confirmPop` an, das die App nicht mehr nutzte. Sie blieben
  grün und wiesen nichts mehr nach. Sie setzen jetzt an `presentation.present` an und werden wieder rot.
- AD-Bean: `presentation` (alte Wege weg, Schnittstelle sonst unverändert)

**APD-149 Stufe 3 Teil 2 und APD-156 – Spalten als AD-Bean `splitview`, feste Breite der Seitenleiste**

- **`v5/ui.js`, `v5/design.css`:** Was zu sehen ist (Liste, Inhalt, Seitenleiste aus oder ein), weiß nur noch die Bean. `navRegister`, `navPush`, `navPop` und `navSidebar` entfallen in der
  Schnittstelle, ebenso die darübergelegte Seitenleiste mit Abdunkelung (`#side.over`, `.side-shade`), die seit der festen Seitenleiste niemand mehr erreichte.
- **APD-156:** Die Seitenleiste behält ihre Breite, wenn ‚Zuletzt gelöscht‘ die Hauptliste ablöst (vorher bis 420 → 340 px).
- **Vorlage und Katalog** nutzen die Bean und bauen damit auch bei einem Wechsel auf große Schrift und über 700 px neu auf, neue Katalogseite `splitview`.
- **Prüfungen:** `tests/katalog.mjs` APD-149/S-57 und APD-149/S-58 (Gegenprobe `wischabbruch`), `tests/schnittstelle.mjs` APD-149/S-66.
- AD-Bean: `splitview` (neu)

**APD-155 – Zurückwischen vom linken Rand geht immer**

- **`v5/ui.js`:** Beginnt der Finger in den 24 px am linken Rand (`NAV_EDGE`), geht es am iPhone zurück und am iPad kommt die Seitenleiste herein, auch über seitlich rollendem Inhalt. Weiter innen
  rollt der Inhalt wie bisher (Nutzer 22.12.2026, Möglichkeit a).
- **Prüfungen:** im Reiselogbuch `ablauf-zuletzt-geloescht` APD-155/T-1 bis APD-155/T-6, in Chromium auch mit echten Berührungen; Gegenprobe `zuletzt:edge`.
- AD-Bean: `splitview` (Verhalten, Schnittstelle unverändert)

## CHANGELOG Reiselogbuch 3.75.0

- **Seitenleiste bleibt gleich breit (AppDesign APD-156):** Öffnest du ‚Zuletzt gelöscht‘ und hat die Hauptliste einen langen Titel, wurde die Seitenleiste schmaler und der Inhalt sprang. Jetzt bleiben
  beide gleich breit. Prüfung `ablauf-zuletzt-geloescht` APD-149/S-54 bis APD-149/S-56.
- **Vorschau am iPad hoch lesbar (AppDesign APD-156, R-6.3):** Neben der breiten Seitenleiste zerrissen Wörter in der Vorschau oder ragten über ihre Zelle. Ist der Inhalt schmaler als 700 px,
  behält die Vorschau eines gelöschten oder gesperrten Reiselogbuchs jetzt 960 px und du wischst sie seitlich, wie am iPhone. Bei gesperrten war der Fehler schon in 3.74.0. Prüfung
  `ablauf-zuletzt-geloescht` APD-149/S-67. Der Hinweis ‚gesperrt‘ bricht dort um, das x stand halb außerhalb des Bildschirms (auch schon in 3.74.0).
- **Seitenleiste auch ohne Reiselogbuch aus- und einblenden** (AppDesign APD-149/S-50, APD-149/S-64, Prüfung `ablauf-leer`).
- **Ergebnis des Abgleichs geht nicht mehr verloren:** Gehst du zurück, solange ein Hinweis offen ist, bleibt der wartende stehen und erscheint danach (AppDesign APD-136/Y-21, Prüfung
  `ablauf-backup-kachel`).
- **Zurückwischen vom linken Rand (AppDesign APD-155):** In der Vorschau eines gelöschten oder gesperrten Reiselogbuchs geht Zurückwischen jetzt auch, wenn du am linken Rand beginnst (24 px). Weiter
  innen rollt die Vorschau wie bisher.
- **Umbau ohne sichtbare Änderung:** Kopfzeile über die AD-Bean `navigationbar`, Liste und Inhalt über die AD-Bean `splitview`. `phoneList`, `startList` und `sideOpen` sind weg, `index.html` ist
  rund 115 Zeilen kürzer. Fenster schmaler ziehen und zurück prüft jetzt `ablauf-iphone` (APD-149/S-65).

**Bitte am Gerät ansehen (Usertest, neue P-Nummer):** iPhone: zurückwischen, einmal ganz und einmal abgebrochen. iPad: ‚Zuletzt gelöscht‘ öffnen und zurück, die Seitenleiste bleibt gleich breit;
iPad hoch: Vorschau eines gelöschten und eines gesperrten Reiselogbuchs neben der Seitenleiste, sie lässt sich seitlich wischen;
Seitenleiste mit dem Finger hereinholen und wegschieben; mit offener Liste drehen. Das Wischgefühl prüft keine Automatik.
APD-155/T-8: iPhone, App auf dem Home-Bildschirm, mit dem Daumen vom Rand der Vorschau wischen – zurück, ohne dass die Vorschau vorher ruckt.

## Designrichtlinie allgemein

**R-7.1, Ergänzung am Ende der Regel:** „die Seitenleiste behält ihre Breite, wenn eine Unterliste (z. B. ‚Zuletzt gelöscht‘) die Hauptliste ablöst“, Prüfung: „`ablauf-zuletzt-geloescht` der App“
– **neue Regel, braucht die Freigabe des Nutzers.**

| Stelle | alt | neu |
|---|---|---|
| 10 | „(`inform(titel, text, { action: { label, icon, run } })`, z. B. ‚Abgleichbericht anzeigen‘)“ | „(`AD.presentation.present('alert', { title, message, action: { label, icon, run } })`, z. B. ‚Abgleichbericht anzeigen‘)“ |
| 14 | „optional `onDialogOpen()` (wird bei jedem `openDialog` aufgerufen)“ | „optional `onDialogOpen()` (wird bei jedem Öffnen eines Fensters aufgerufen)“ |
| 15, Zeile `swipeactions` | „Einträge wie bei `openMenu` mit `shortTitle`“ | „Einträge wie in einem Menü der AD-Bean `presentation`, mit `shortTitle`“ |
| 15, Zeile `highlight` | „a, dialog, .layer, .side-shade, .nav-schleier“ | „a, dialog, .layer, .nav-schleier“ |
| 15.3 | „**Technisch:** `.nb`.“ | „**Technisch:** AD-Bean `navigationbar` (Liste in 15) – die App nennt Titel, Schaltflächen und Suchfeld, die Bean zeichnet die Leiste am iPad und am iPhone.“ |
| 15.4 | „Backup-Kachel `.side-foot`; die Lage der Liste hält die AD-Bean `scrollanchor`“ | „Backup-Kachel `.side-foot`; Ein- und Ausblenden, Breite und Gesten übernimmt die AD-Bean `splitview`, die Lage der Liste hält die AD-Bean `scrollanchor`“ |
| 15.6 | „**Technisch:** `.menu` (öffnen mit `openMenu`).“ | „**Technisch:** `.menu` (Einträge aus `commands`, geöffnet über die AD-Bean `presentation`).“ |
| 15.7 | „**Technisch:** `.pop` (`confirmPop`, mehrere Wege `choosePop`).“ | „**Technisch:** `.pop` (AD-Bean `presentation`, Art `popover`).“ Dazu im Punkt ‚Mehrere Wege‘ das Wort ‚(`choosePop`)‘ streichen. |
| 15.17 | „**Seitenkopf** (`.pnav`): bleibt fest oben stehen;“ | „**Seitenkopf** (AD-Bean `navigationbar`, 15.3): bleibt fest oben stehen;“ |
| 15.17 | „(öffnen aus `openDialog`, Lage in `placeDialogs`)“ | „(öffnen über die AD-Bean `presentation`, Lage in `placeDialogs`)“ |
| 15.17 | „die App baut ihre Seiten danach, ihr `resize`-Handler ruft bei einem Wechsel `render()`.“ | „die AD-Bean `splitview` baut Liste und Inhalt bei einem Wechsel neu auf.“ |
| 15.22 | „oben die Kopfzeile (`.nb` bzw. `.pnav`, mit Suchzeile)“ | „oben die Kopfzeile (AD-Bean `navigationbar`, mit Suchzeile)“ |
| R-1.14 | „alles andere hängt daran (`AD.openMenu(…)`, `AD.createSync(…)`, …“ | „alles andere hängt daran (`AD.setHtml(…)`, `AD.createSync(…)`, …“ |

**R-7.5 und 15.17 zu APD-155:** Wortlaut steht freigegeben in der Sammeldatei ‚0061 Wortlaut gesammelt‘ auf dem Zweig `vorarbeit-prio1`, hier keine Abweichung. **Zeile `splitview`** weicht davon an einer Stelle ab:
`show(column, change, { animated })` statt `show(column, change)`, weil die App beim Start und nach dem Löschen ohne Bewegung wechselt.

**15, zwei neue Zeilen der Liste** (`navigationbar` vor, `splitview` nach `scrollanchor`):

> | `navigationbar` | Navigation und Suche | `AD.createNavigationbar(root, { … })` | `title` (`''`) · `titleSymbol` (`null`, `{ icon, label }` vor dem Titel) · `trailingItems` (`[]`, Einträge wie bei `commands.toolbar`) · `backTitle` (`'Zurück'`, Name der Zurück-Schaltfläche) · `searchfield` (`null`, AD-Bean der Suchzeile) · `commands` (Pflicht mit `trailingItems`) | `element` | `html()` · `refresh()` (nach dem Aufbau) | – | R-2.1, R-2.2, R-2.4, R-1.8, R-1.13 | 15.3, 15.17 |
> | `splitview` | Navigation und Suche | `AD.createSplitview({ … })` – ein Exemplar je Seite, danach `AD.splitview` | `primary` (Pflicht, Funktion: zeichnet die Liste) · `secondary` (Pflicht, Funktion: zeichnet den Inhalt) · `hasDetail` (`() => true`, ein Eintrag ist offen) · `scrollanchor` (`null`, AD-Bean der Liste) | `isCollapsed` (iPhone-Aufbau) · `topColumn` · `displayMode` · `opened` · `primaryColumnWidth` | `render({ primary, secondary, keepWidth })` · `show(column, change, { animated })` · `hide(column)` · `toggle()` | `willShow` · `willHide` · `collapse` | R-7.1, R-7.2, R-7.5, R-8.1, R-1.13 | 15.4, 15.17 |
