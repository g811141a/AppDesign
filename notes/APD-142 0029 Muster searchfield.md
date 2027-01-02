# APD-142 Schritt 2 – Muster der AD-Bean `searchfield` mit Testfall-Liste

**Stand 05.12.2026** · Sitzung AppDesign 0029 · nach 0 Nr. 1, 6, 25 · Möglichkeit a (APD-142/J-7). **Nichts gebaut.**

**Ziel:** Suchzeile und Trefferführung ziehen aus App und Vorlage in **eine** AD-Bean `searchfield` (Bereich ‚Navigation und Suche‘).
Aussehen und Verhalten bleiben **genau gleich** – die Bilder unten sind ‚vorher‘ und zugleich ‚nachher‘. Geplant: **AppDesign 5.6.0** mit
**Reiselogbuch 3.64.0**, Prüflauf voll.

**Apple-Abgleich** (Quellen in `arbeit/APD-142 0028 Möglichkeiten searchfield.md`, Abschnitt 2):
- ‚3 von 57‘ mit ⌃ ⌄ entspricht Apples Suchleiste (`UIFindInteraction`, Anzeige ‚aktueller Treffer und Gesamtzahl‘): **entspricht Apple**.
- Die Liste filtert ohne Pfeile wie Notizen und Mail: **entspricht Apple**.
- ‚Suchen‘ im Mehr-Menü statt eines festen Felds unter dem Titel: bewusste **Abweichung** (Entscheidung des Nutzers, Designrichtlinie 16), bleibt.
- **Betroffene Regeln:** R-2.3, R-2.4, R-2.1, R-1.8, R-4.7, R-5.5, R-1.3, R-1.13, R-1.14 · HIG-Checkliste 16 Nr. 11.

---

## 1. Schnittstelle (Liste der AD-Beans, Designrichtlinie 15)

**Anlegen:** `AD.createSearchfield(root, { … })` – `root` ist der Bereich, in dem die Suchzeile steht (Inhalt `app`, Liste `side`). Die App legt
**zwei Exemplare** an: eins für den Inhalt (mit Trefferführung), eins für die Liste (ohne Pfeile).

| Art | Name (Standard) | Bedeutung |
|---|---|---|
| Eigenschaft | `placeholder` (`'Suchen'`) | Platzhalter im Feld |
| Eigenschaft | `navigator` (ein) | ein = ‚3 von 57‘ und ⌃ ⌄, Eingabetaste springt weiter; aus = Listen-Form ohne Pfeile, Eingabetaste schließt nur die Tastatur (R-5.5) |
| Eigenschaft | `hits` (`() => []`) | Funktion → die markierten Treffer (`mark`) in Reihenfolge |
| Eigenschaft | `row` (`''`) | Selektor der Zeile, die beim Sprung unter die Suchzeile rollt (z. B. `'tr, .kv'`); leer = der Treffer selbst |
| Eigenschaft | `offset` (`() => 0`) | Funktion → Höhe über dem Treffer, z. B. ein haftender Tabellenkopf |
| Eigenschaft | `prefix` (`''`) | Vorsilbe der ids – `''` ergibt `#search`, `#scount`, `#sclear`, `#sprev`, `#snext`, `#sclose`; `'l'` ergibt `#lsearch`, `#lsclear`, `#lsclose` (ids bleiben wie heute) |
| Eigenschaft | `sourceItem` (`''`) | Selektor der Schaltfläche, die nach `dismiss()` den Fokus bekommt (‚Mehr‘, R-4.7); leer = kein Fokuswechsel |
| Eigenschaft | `scrollView` (`AD.scrollView`) | Rollbereich, den `present()`, `dismiss()` und ⓧ ganz nach oben rollen; `null` = die App rollt selbst (Liste, siehe F-1) |
| Eigenschaft | `announcement` (‚N Treffer‘ bzw. ‚Keine Treffer‘) | Funktion → Text der Ansage 0,7 s nach dem Tippen (R-1.8); die Liste nennt ‚2 von 5 Reiselogbüchern‘ |
| Eigenschaft | `text` (`''`) | Suchbegriff; setzen übernimmt ihn 1:1 (RLB-92), setzt den Treffer auf den ersten, **ohne** Ereignis, Sprung und Ansage |
| Eigenschaft | `active` (aus) | Suchzeile eingeblendet; setzen ändert nur den Zustand (ohne Ereignis, Rollen, Fokus) – die App baut danach neu auf |
| Nur lesen | `resultCount` | Zahl der Treffer (`hits().length`) |
| Nur lesen | `highlightedResultIndex` | aktueller Treffer, ab 0 |
| Nur lesen | `words` | die Wörter der Suche (`AD.searchWords(text)`) |
| Methode | `html()` | HTML der Suchzeile, wenn `active`, sonst `''` – die App setzt es in ihren Aufbau ein |
| Methode | `refresh()` | nach jedem Aufbau der App: Schaltflächen anbinden, ‚3 von 57‘, gesperrte Pfeile, aktueller Treffer hellorange |
| Methode | `present()` | Suche öffnen (Mehr-Menü, ⌘F): einblenden, Ereignis `present`, ganz nach oben, Fokus ins Feld; ist sie offen, nur der Fokus |
| Methode | `dismiss()` | x ‚Suche beenden‘: ausblenden, Begriff leer, Ereignis `dismiss`, ganz nach oben, Fokus auf `sourceItem` |
| Methode | `findNext()` · `findPrevious()` | nächster bzw. voriger Treffer, ohne Umlauf, Ansage ‚Treffer 2 von 3‘ |
| Methode | `scrollToResult({ pause })` | aktuellen Treffer direkt unter die Suchzeile rollen; `pause: true` erst nach der Tipp-Pause (0,5 s) |
| Ereignis | `input` | der Begriff wurde getippt oder mit ⓧ geleert – `{ text }`; die App filtert und baut neu auf |
| Ereignis | `present` · `dismiss` | Suchzeile auf bzw. zu – die App baut neu auf |

- **Regeln der Bean:** R-2.3, R-2.4, R-1.8, R-4.7, R-5.5, R-1.13 · Abschnitt 15.2, 15.4.
- **Nicht in der Bean** (bleibt bei der App): was ein Eintrag ist und wie gefiltert wird (R-2.3 ‚die Einheit legt die App fest‘), ⌘F über
  `AD.searchRegister` und ‚Suchen‘ im Mehr-Menü über `AD.searchMenuItems` (wie heute), RLB-92 ‚beide Suchfelder offen = 1:1‘ (App-Regel).
- **Bleibt in `AD`:** `searchWords`, `findsAll`, `findsAny`, `markWords`, `searchMenuItems`, `searchRegister`, `searchUnavailableHtml`; `searchCancelHtml` und
  `FX_SVG` bleiben in der Schnittstelle (App und Vorlage brauchen sie nicht mehr).

## 2. Ablauf – wer macht was

| Handlung | Bean | App (Ereignis) |
|---|---|---|
| ‚Suchen‘ im Mehr-Menü / ⌘F | `present()`: `active` an → `present` → rollt ganz nach oben → Fokus ins Feld | baut neu auf |
| Tippen | Begriff, Treffer 1 → `input` → Fokus und Cursor ans Ende zurück → Sprung nach 0,5 s → Ansage nach 0,7 s | filtert, baut neu auf; RLB-92: übernimmt den Begriff ins andere offene Feld |
| ⓧ | Begriff leer → `input` → ganz nach oben → Fokus bleibt im Feld | wie Tippen |
| Eingabetaste | mit `navigator` nächster Treffer, sonst Tastatur zu | – |
| ⌃ ⌄ | `findPrevious()` / `findNext()`, Ansage, Sprung sofort | – |
| x ‚Suche beenden‘ | `dismiss()`: Zeitgeber weg, aus, Begriff leer → `dismiss` → ganz nach oben → Fokus auf ‚Mehr‘ | baut neu auf |
| Neuaufbau der App | `refresh()` – das Feld bleibt dasselbe Element (`AD.setHtml`) | ruft `refresh()` |

## 3. Aufbau (HTML der Bean) und CSS – nur unter `.ad-searchfield…` (R-1.13)

```html
<div class="ad-searchfield" data-ad-bean="searchfield">
  <span class="ad-searchfield-box">[search]<input type="search" id="search" placeholder="Suchen" … enterkeyhint="search">
    <span class="ad-searchfield-status"><span class="ad-searchfield-count" id="scount">3 von 57</span>
      <button type="button" class="ad-searchfield-clear" id="sclear" aria-label="Suche löschen">ⓧ</button></span></span>
  <span class="ad-searchfield-navigator"><button id="sprev" aria-label="Voriger Treffer">[chevron-up]</button><button id="snext" aria-label="Nächster Treffer">[chevron-down]</button></span>
  <button type="button" class="round ad-searchfield-cancel" id="sclose" aria-label="Suche beenden">[x]</button>
</div>
```

| neu (Bean) | heute | wo heute |
|---|---|---|
| `.ad-searchfield` | `.nb2` bzw. `.nb2.side-search` | `design.css` 293, 405, 752, 875 |
| `.ad-searchfield-box` | `.searchbox` | `design.css` 187–199, 883 |
| `.ad-searchfield-status` · `-count` · `-clear` | `.smeta` · `.scount` · `.sclear` | `design.css` 195–199, 890 |
| `.ad-searchfield-navigator` | `.navgrp` (Regeln gemeinsam mit `.grp`) | `design.css` 216–232, 877–879 |
| `.ad-searchfield-cancel` | `.sclose` | – (nur `.round`) |
| `mark.ad-searchfield-current` | `mark.cur` | App 56, Vorlage |
| `mark` (gelb, Markierung von `markWords`) | `mark` in App und Vorlage | wandert nach `design.css` (allgemein, weil `markWords` in ui.js steht) |

- Die Werte bleiben gleich; nur die Namen ändern sich (Zusammenarbeit 1: beim Umbau einer Bean werden Klassen umbenannt). Ob umbenannt wird, ist
  **F-2** (unten).
- Mit umbenannt: die Selektoren in `ui.js` (Wischen schließt die Tastatur `.searchbox input`, `NAV_EIGEN`, `GROSS_SEL` `.side-search`), `design.css` 114 und
  514, `measureMenuItems` in App und Vorlage (`#app .nb2`, `.side-search`).
- `.bbar .searchbox` (Glas, `design.css` 800, 899–914) nutzen App und Vorlage nicht – bleibt unberührt (auffällig, nicht Teil des Schritts).

## 4. Einbau in der App (Reiselogbuch 3.64.0)

**Vorher** (3.63.0): Zustand `searchTerm`, `searchIndex`, `searchOpen`, `listOpen`, `listTerm`, `searchJump` (Zeilen 343–351) · `searchRowHtml`, `openTripSearch`,
`closeTripSearch`, `bindSearch` (866–918) · `hitMarks`, `showHit`, `scrollUnderBar`, `stepHit`, `ansageTreffer` (1201–1236) · `listSearchHtml`,
`openListSearch`, `closeListSearch`, `bindListSearch` (1365–1411) · CSS `mark`, `mark.cur` (55–56).

**Nachher** (ersetzt alles oben, rund −115 Zeilen):

```js
// Seit 3.64.0 (AppDesign 5.6.0, APD-142/J-7, R-2.3): Suche im Reiselogbuch und in allen – AD-Bean searchfield, zwei Exemplare.
const tripSearch = AD.createSearchfield(app, {
  hits: () => [...app.querySelectorAll('table.days:not(.static) mark, #pdays mark')],
  row: 'tr, .kv',
  offset: () => app.querySelector('table.days:not(.static) thead')?.offsetHeight || 0,
  sourceItem: '#mainMore',
});
const listSearch = AD.createSearchfield(side, {
  placeholder: 'In allen suchen', navigator: false, prefix: 'l', sourceItem: '#sideMore', scrollView: null,
  announcement: () => side.querySelector('.side-row') ? side.querySelector('.side-head small').textContent : 'Keine Treffer',
});
// RLB-92: ein Begriff für beide Suchen – ist die andere offen, wird jede Eingabe (auch ⓧ) übernommen
const both = () => tripSearch.active && !AD.isPhone() && getTrip(currentTripId);
tripSearch.on('present', () => render());
tripSearch.on('dismiss', () => render());
tripSearch.on('input', ({ text }) => { if (listSearch.active) listSearch.text = text; render(); });
listSearch.on('present', () => { sideScroll = 0; renderSide(); });
listSearch.on('dismiss', () => { sideScroll = 0; renderSide(); });
listSearch.on('input', ({ text }) => {
  sideScroll = 0;
  if (both()) { tripSearch.text = text; render(); tripSearch.scrollToResult({ pause: true }); } else renderSide();
});
```

Übrige Stellen (je eine Zeile): `${searchOpen ? searchRowHtml(term) : ''}` → `${tripSearch.html()}` · `bindSearch(term)` → `tripSearch.refresh()` ·
`${listOpen ? listSearchHtml() : ''}` → `${listSearch.html()}` · `bindListSearch()` → `listSearch.refresh()` · `searchTerm` → `tripSearch.text`,
`listTerm` → `listSearch.text` · `searchOpen = false; searchTerm = ''` → `tripSearch.active = false; tripSearch.text = ''` · `showTrip`:
`tripSearch.active = Boolean(term); tripSearch.text = term; render(…); if (term) tripSearch.scrollToResult();` · Mehr-Menü
`AD.searchMenuItems(() => tripSearch.present())` bzw. `listSearch.present()` · ⌘F (`AD.searchRegister`) ruft dieselben.

## 5. Einbau in der Vorlage (AppDesign 5.6.0)

Wie die App, rund −80 Zeilen: `itemSearch` mit `hits: () => [...app.querySelectorAll('#rolle mark')]`, `row: '.irow'`, `sourceItem: '#mainMore'`;
`listSearch` wie oben (ohne RLB-92, Ansage aus der Kopfzeile der Liste). Die eigene Kopie von `mark`/`mark.cur` fällt weg.

## 6. Katalogseite `katalog/searchfield.js`

- Kopf wie bei jeder Bean (Name ‚Suchfeld‘, Bereich ‚Navigation und Suche‘, Icon `search`, seit 5.6.0, Abschnitt 15.2, Schnittstelle und Regeln wie in der
  Liste).
- **Ausprobieren:** oben die Suchzeile mit Trefferführung über einem kurzen Text mit drei Treffern für ‚Sydney‘, darunter die Listen-Form über drei
  Kacheln (filtert). Schaltflächen ‚Suche öffnen‘ (beide). Das Protokoll zeigt `present`, `input – Sydney`, `dismiss`.
- **So geht’s:** ‚Suche öffnen‘ antippen, ‚Sydney‘ tippen – ‚1 von 3‘, ⌄ springt, am letzten ist ⌄ gesperrt; ⓧ leert, x schließt.

## 7. Bilder (vorher = nachher), hell, Reiselogbuch 3.63.0

Ordner `arbeit/APD-142 0029 Bilder/`:
1. **iPad quer, Suche im Reiselogbuch gerade geöffnet** – Platzhalter ‚Suchen‘, Pfeile gesperrt.
2. **iPad quer, beide Suchfelder offen, ‚Sydney‘** – links ‚In allen suchen‘ ohne Pfeile, ‚2 von 3 Reiselogbüchern‘, je Kachel ‚N Treffer‘; rechts
   ‚1 von 11‘, ⌃ gesperrt, erster Treffer hellorange direkt unter dem Tabellenkopf.
3. **iPhone quer, Suche im Reiselogbuch, ‚Sydney‘** – Suchzeile 32 px (R-2.4).
4. **iPhone quer, Suche in der Startliste, ‚Sydney‘**.

Nach dem Bau entstehen dieselben vier Bilder mit 3.64.0; sie müssen Pixel für Pixel gleich sein (Q-12).

## 8. Testfall-Liste (automatisch), APD-142/Q-n

Gerät × Lage: iPad quer und hoch, iPhone quer und hoch · Darstellung: hell, dunkel wo die Prüfung es heute schon tut · Daten: kein Reiselogbuch, 40 Tage
mit vielen Treffern, mehrere Reiselogbücher · Handlungen: öffnen (Menü, ⌘F), tippen, Pause, ⌃ ⌄, Eingabetaste, ⓧ, x, drehen, Tastatur, wischen. Nach jedem
Schritt die Grundregeln (`pruefe.mjs`).

| Nr. | Fall | Prüfung | neu? |
|---|---|---|---|
| Q-1 | Suche im Reiselogbuch: Treffer ‚3 von 57‘ bzw. ‚0‘, Sprung erst nach der Pause direkt unter Suchzeile und Tabellenkopf, Pfeile ohne Umlauf, Eingabetaste, ⓧ, Filter | `ablauf.mjs` `checkSearch`, `checkSearchTop` (über `ablauf-suche-tabelle`, `-woerter`, `-menue`) | vorhanden |
| Q-2 | Mehrere Wörter, „…“, ohne Akzente, Smileys | `checkSearchWords` | vorhanden |
| Q-3 | Öffnen über ‚Suchen‘ im Mehr-Menü (erster Punkt, Strich), x ‚Suche beenden‘, Fokus auf ‚Mehr‘, Inhalt oben | `checkSearchPlace`, `checkSucheBeenden` (Inhalt und Liste) | vorhanden |
| Q-4 | ⌘F öffnet die richtige Suche (Eintrag, Startliste, Seitenleiste über dem Eintrag), nicht in ‚Zuletzt gelöscht‘ | `checkCmdF`, `ablauf-suche-menue` | vorhanden |
| Q-5 | Suche in der Liste: Filter, ‚N Treffer‘, ‚2 von 5 …‘, Öffnen mit gefüllter Suche, **beide Suchfelder offen = 1:1** (auch ⓧ), ‚Keine Treffer‘, Eingabetaste schließt nur die Tastatur, Drehen, Neuladen | `checkListSearch`, `ablauf-suche-liste` (RLB-92/F-3 bis F-19) | vorhanden |
| Q-6 | Ansagen ‚N Treffer‘, ‚Keine Treffer‘, ‚Treffer 2 von 3‘, Liste ‚2 von 5 Reiselogbüchern‘ (R-1.8) | `ablauf-suche-liste`, `-woerter`, `ablauf-bedienung` | vorhanden |
| Q-7 | Feld bleibt beim Tippen dasselbe Element mit Fokus; Leisten stehen fest mit Suchzeile, auch mit Tastatur; erstes Wischen schließt nur die Tastatur (R-2.1) | `ablauf.mjs` (Feld bleibt), `hig.mjs` `barStill`, `safari.mjs` | vorhanden |
| Q-8 | iPhone: Suche im Reiselogbuch und in der Startliste; iPhone quer Suchzeile 32 px, hoch 44 px (R-2.4) | `ablauf-suche-iphone`, `hig.mjs` | vorhanden |
| Q-9 | **Vorlage:** Suche im Eintrag und in allen mit denselben Prüfungen (`checkSearch`, `checkListSearch`, `checkSucheBeenden`, `checkCmdF`) auf der Prüfseite, iPad quer und iPhone quer | `pruefseite.mjs` | erweitert |
| Q-10 | **Katalog:** Seite `searchfield` öffnet fehlerfrei in allen 4 Ansichten (Z-2, Z-3); Ausprobieren: ‚Sydney‘ → ‚1 von 3‘, ⌄ → ‚2 von 3‘, am Ende ⌄ gesperrt, ⓧ leert, x schließt; Protokoll `present`, `input`, `dismiss`; Listen-Form filtert | `katalog.mjs` | erweitert |
| Q-11 | Liste der AD-Beans ↔ `ui.js` ↔ `katalog/searchfield.js`; App und Vorlage nutzen nur `AD.createSearchfield` und Namen aus `schnittstelle.json`; CSS der Bean nur unter `.ad-searchfield…`; App und Vorlage ohne eigenes `mark`-CSS | `doku.mjs` `checkBeans`, `schnittstelle.mjs` | erweitert |
| Q-12 | **Einmalig beim Bau:** die vier Bilder aus Abschnitt 7 mit 3.63.0 und mit 3.64.0, Chromium und WebKit – Pixel gleich | Skript des Hilfsagenten, Ergebnis im Bericht | einmalig |
| Q-13 | Gegenprobe: die Bean springt ohne Pause (0,5 s → 0) → `ablauf-suche-tabelle` rot | `--gegenprobe` | erweitert |

- **Neue Testfälle (automatisch):** keine neue Prüfdatei; 4 erweitert (Q-9 bis Q-11, Q-13), 8 vorhanden laufen unverändert (bei F-2 a nur mit den neuen
  Klassennamen), Q-12 einmalig. **Voller Prüflauf:** etwa 2–3 min länger (Schätzung: Prüfseite und Katalog je Browser und Ansicht).
- **Testfälle (User) nach dem Bau** (nur am Gerät): /0 Version prüfen (Reiselogbuch 3.64.0, AppDesign 5.6.0) · Suche im Reiselogbuch am iPhone: beim Tippen
  bleibt die Tastatur offen, nichts zittert · Suche am iPad quer mit beiden Suchfeldern · ⌘F mit Hardware-Tastatur am iPad.

## 9. Zu klären

- **F-1 – ‚nach oben rollen‘ und Fokus auf ‚Mehr‘: Bean oder App?** Empfehlung: **die Bean** (`scrollView`, `sourceItem`), weil R-2.3 (‚Suche öffnen und ⓧ rollen
  ganz nach oben‘) und R-4.7 (Fokus zurück auf ‚Mehr‘) allgemein sind und jede App sie sonst selbst baut. Ausnahme: die **Liste** rollt die App
  (`scrollView: null`), weil ihr Rollstand (`sideScroll`) zur Seitenleiste der App gehört – das wandert mit einer späteren Bean für die Seitenleiste.
  Gegenvorschlag: die App macht beides in `present` und `dismiss`.
- **F-2 – Klassen umbenennen?** Empfehlung: **ja, nach `.ad-searchfield…`** (R-1.13 ‚eigenes CSS nur unter `.ad-<kennung>`‘, Zusammenarbeit 1 ‚beim Umbau
  umbenennen‘). Folge: In den Prüfungen ändern sich rund 35 Zeilen **nur im Selektor** (`ablauf.mjs`, `hig.mjs`, `safari.mjs`, `abspielen.mjs`, 5 Prüfungen
  im Reiselogbuch); was sie prüfen, bleibt gleich. Die ids (`#search`, `#lsearch` …) bleiben. Gegenvorschlag: die alten Klassen bleiben (dann weicht die Bean
  von R-1.13 ab).

## 10. Auffällig (nicht Teil des Schritts, nach dem Bau einzeln vorschlagen, 0 Nr. 24)

- ⌘G / ⇧⌘G für nächsten bzw. vorigen Treffer fehlen (aus 0028).
- ⓧ erscheint im Inhalt erst bei einem Begriff ohne Leerzeichen am Rand, in der Liste schon bei ‚ ‘ (nur Leerzeichen) – die Bean übernimmt es genau so.
- `.bbar .searchbox` in `design.css` wird von App und Vorlage nicht genutzt.

## Quellen

- Code: ReiseLogBuch `index.html` (`main` `09f9093`), AppDesign `vorlage/index.html`, `v5/ui.js`, `v5/design.css`, `tests/` (`main` `c2d3d7d`).
- Bilder: Playwright in dieser Sitzung, Reiselogbuch 3.63.0 mit Fassung 5.5.0.
- Apple: Quellen in `arbeit/APD-142 0028 Möglichkeiten searchfield.md`.
