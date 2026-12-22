# Stufe 3 Teil 1: Kopfzeile als Bean `navigationbar` – Bau-Vorlage (Sitzung AppDesign 0061)

**Stand 22.12.2026** · Vorarbeit nach 0 Nr. 25, nichts gebaut. Gelesen an 5.16.1 und 3.73.1. **Schon entschieden:** eigene Version vor `splitview`, zusammen mit Paket 1 aus APD-136 (`APD-136 Paket 1 0061 Bau-Vorlage.md`). Befunde, Apple-Abgleich und Möglichkeiten stehen in `APD-142 0058 Entscheidungsvorlage.md`, Abschnitt 2 (APD-142/F-4, APD-142/F-5). Hier steht nur, was zum Bauen fehlt.

## Was sich für dich ändert

Nichts Sichtbares. Titel, Zurück, Schaltflächen und Suchzeile sehen aus und reagieren wie heute. Die App beschreibt die Kopfzeile nur noch, zeichnen tut sie AppDesign.

## Schnittstelle

Vorbild ist [`UINavigationItem`](https://developer.apple.com/documentation/uikit/uinavigationitem): Die Seite nennt Titel und Schaltflächen, die Leiste zeichnet das System. Aufbau und Anmelden laufen wie bei `searchfield` (`html()`, danach `refresh()`).

| Teil | Name | Bedeutung |
|---|---|---|
| Anlegen | `AD.createNavigationbar(root, { … })` | `root` ist der Inhalt (`#app`) |
| Eigenschaften | `title` (`''`) | Text, die Bean maskiert ihn selbst |
| | `titleSymbol` (`null`) | `{ icon, label }` vor dem Titel, z. B. das Schloss mit dem Namen ‚Gesperrt‘ |
| | `trailingItems` (`[]`) | Einträge wie bei `commands.toolbar`, eine Gruppe steht in einer Kapsel |
| | `backTitle` (`'Zurück'`) | Name der Zurück-Schaltfläche für VoiceOver, z. B. ‚Reiselogbücher‘ |
| | `searchfield` (`null`) | die Bean `searchfield`, ihre Zeile steht unter dem Titel |
| | `commands` (Pflicht mit `trailingItems`) | Bean `commands` der App |
| Nur lesen | `element` | die gezeichnete Kopfzeile oder `null` |
| Methoden | `html()` · `refresh()` | Aufbau für `setHtml`; danach Schaltflächen, Zurück und Haarlinie anmelden |
| Ereignisse | – | keine |

**Regeln der Bean**

1. Links steht im iPhone-Aufbau Zurück, am iPad panel-left, solange die Seitenleiste weg ist. Das entscheidet die Bean über die angemeldete Navigation, die App fragt nicht mehr.
2. Ein leerer Titel bleibt leer, die Leiste behält ihre Höhe (leerer Zustand am iPad).
3. `refresh()` meldet die vorige Schaltflächenzeile ab und ruft `updateBar` selbst. `AD.updateBar` entfällt für Apps.
4. Eigenes CSS nur unter `.ad-navigationbar…`, der iPhone-Aufbau unter `html.phone .ad-navigationbar`. Es ersetzt `.nb`, `.nb1`, `.nb-title`, `.pnav` und `.pnav-title`. Die ids `#bar` und `#back` bleiben.

**So sieht es in der App aus**

```js
const bar = AD.createNavigationbar(app, { commands, backTitle: 'Reiselogbücher', searchfield: tripSearch,
  trailingItems: [[{ command: 'output', id: 'shareBtn' }, { command: 'more', id: 'mainMore' }]] });
// beim Aufbau
bar.title = trip.title;
AD.setHtml(app, `${bar.html()}<div class="rolle" id="rolle">…</div>`);
bar.refresh();
```

## Umbau

| Datei | Was |
|---|---|
| `v5/ui.js` | Bean neu (rund 70 Zeilen). `updateBar` (2880–2892), `TITEL_SEL` (1090), `TITEL_OBEN` (1153), `GROSS_SEL` (1307), Fokus (586, 592, 3186) und `keepEdge` (2933) auf die neue Klasse. `navSidebar()` ohne Angabe schaltet um |
| `v5/design.css` | `.nb…` (296–304) und `.pnav…` (760–770) zu `.ad-navigationbar…` zusammenlegen. `--bar-h` (51, 300) und `--pnav-h` (763) entfernen |
| `ReiseLogBuch/index.html` | sieben Kopfzeilen (782, 943, 988, 1077, 1148) auf die Bean. `--bar-h` an vier Stellen weg, `bindSideToggle`, `mainToolbar` und `lockedToolbar` weg. `swipe.close()` wandert aus `toggleSide` in `sidebar.show` |
| `vorlage/index.html`, `katalog/index.html` | wie die App |
| `katalog/navigationbar.js` | neue Vorführung: Titel kurz und lang, mit Schloss, mit Suchzeile, Zurück und panel-left |
| Prüfungen | 25 Dateien nutzen die alten Klassen an 138 Stellen. Sie werden umbenannt, ohne den Ablauf zu ändern |

**Drei Stellen zum Aufpassen**

- **Startliste am iPhone:** `html.phone body { padding-top: var(--pnav-h, 60px) }` gilt, solange `#app` keinen Rollbereich hat, also in der Startliste. Die Messung zu APD-142/F-5 galt dem geöffneten Eintrag. Vor dem Entfernen die Lage der Startliste vergleichen (APD-149/S-52).
- **iPad ohne Eintrag:** Heute blendet die App die Seitenleiste dort ohne Gleiten um, weil `sideFest` einen Eintrag verlangt. Der Katalog meldet immer ‚fest‘. Wenn die Bean umschaltet, gleitet sie auch im leeren Zustand. Das ist einheitlicher, aber eine kleine sichtbare Änderung.
- **5.17.0** ändert dieselben Seiten für `quicklook`. Zeilennummern vor dem Bau neu nachsehen.

## Testfall-Liste

Alle in Chromium und WebKit. ‚Vier Ansichten‘ heißt iPad quer und hoch, iPhone hoch und quer.

| Nr. | Prüfung | Handlung | Erwartet |
|---|---|---|---|
| APD-149/S-44 | `katalog` (neu) | `title` mit ‚<b>&‘ setzen, vier Ansichten | Text erscheint wörtlich. **Muss ohne Maskierung rot sein** |
| APD-149/S-45 | `katalog` (neu) | iPhone: Zurück; iPad: Seitenleiste ausblenden, dann drehen und in den iPhone-Aufbau wechseln | Zurück nur am iPhone mit Namen aus `backTitle`; panel-left nur am iPad ohne Seitenleiste |
| APD-149/S-46 | `katalog` (neu) | `titleSymbol` setzen und wieder leeren | Symbol mit Namen ‚Gesperrt‘ vor dem Titel, danach weg |
| APD-149/S-47 | `katalog` (neu) | zehnmal neu aufbauen, dann Mehr antippen | ein Menü, keine Schaltfläche doppelt. **Gegenprobe:** Abmelden weglassen, muss rot werden |
| APD-149/S-48 | `pruefseite` (vorhanden) | Titelblase, Titel antippen, Großanzeige, Suche, Kippen | wie heute, jetzt aus der Bean |
| APD-149/S-49 | `ablauf-sperre`, `ablauf-zuletzt-geloescht` (vorhanden) | gesperrt, Hinweis ausgeblendet, gelöscht | Schloss, ‚PDF‘ und Teilen bzw. nur Titel, wie heute |
| APD-149/S-50 | `ablauf-leer` (erweitern) | iPad ohne Reiselogbuch: panel-left ein und aus | Seitenleiste kommt und geht, leerer Zustand bleibt mittig |
| APD-149/S-51 | `schnittstelle` (erweitern) | App, Vorlage und Katalog lesen | kein `class="nb"`, kein `class="pnav"`, kein `--bar-h`, kein `updateBar`. **Muss gegen die vorige Version rot sein** |
| APD-149/S-52 | `hig` (vorhanden) | Lage aller Teile in vier Ansichten, dazu Startliste, AX1 und Suchzeile offen | unverändert zur vorigen Version |
| APD-149/S-53 | `ablauf-navigation`, `ablauf-drehen-*` (vorhanden) | wie heute | wie heute |

## Wortlaut-Entwurf

**Designrichtlinie 15.3, alt:** „**Zweck:** oberste Zeile des Inhalts. **Technisch:** `.nb`.“
**neu:** „**Zweck:** oberste Zeile des Inhalts. **Technisch:** AD-Bean `navigationbar` (Liste in 15) – die App nennt Titel, Schaltflächen und Suchfeld, die Bean zeichnet die Leiste am iPad und am iPhone.“

**Designrichtlinie 15.17, alt:** „**Seitenkopf** (`.pnav`): bleibt fest oben stehen;“
**neu:** „**Seitenkopf** (AD-Bean `navigationbar`, 15.3): bleibt fest oben stehen;“

**Designrichtlinie 15.22, alt:** „oben die Kopfzeile (`.nb` bzw. `.pnav`, mit Suchzeile)“
**neu:** „oben die Kopfzeile (AD-Bean `navigationbar`, mit Suchzeile)“

**Designrichtlinie 15, neue Zeile der Liste:**

> | `navigationbar` | Navigation und Suche | `AD.createNavigationbar(root, { … })` | `title` (`''`) · `titleSymbol` (`null`, `{ icon, label }` vor dem Titel) · `trailingItems` (`[]`, Einträge wie bei `commands.toolbar`) · `backTitle` (`'Zurück'`, Name der Zurück-Schaltfläche) · `searchfield` (`null`, AD-Bean der Suchzeile) · `commands` (Pflicht mit `trailingItems`) | `element` | `html()` · `refresh()` (nach dem Aufbau) | – | R-2.1, R-2.2, R-2.4, R-1.13 | 15.3, 15.17 |

## Bau-Frage (Entwurf)

‚Soll ich Version 5.18.0 mit Reiselogbuch 3.75.0 erstellen (Kopfzeile als Bean `navigationbar` und Paket 1 aus APD-136, alte Wege entfernen; Prüflauf Stufe voll)?‘

- **Umsetzung:** ein Hilfsagent, weil es weit mehr als 3 Dateien sind. Schätzung 2 bis 3 Stunden, die meiste Zeit kosten die 25 Prüfdateien.
- **Vorprüfungen:** a) voll: APD-149/S-44, APD-149/S-47 und APD-149/S-51 rot, danach `katalog`, `pruefseite`, `ablauf-navigation`, `ablauf-sperre`, `ablauf-zuletzt-geloescht` und `ablauf-leer` grün in beiden Browsern, etwa 30 min **(Empfohlen)** · b) nur Chromium, etwa 15 min · c) keine.
- **Prüflauf:** etwa +2 min.

**Wirkung:** Qualität: eine Kopfzeile statt zehn Nachbauten. Token: rund 50 Zeilen weniger in jeder App. Zeit: ein voller Prüflauf.
