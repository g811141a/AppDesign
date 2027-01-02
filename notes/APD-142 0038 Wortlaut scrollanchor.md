# APD-142 Schritt 3 – AD-Bean `scrollanchor`: Schnittstelle und Wortlaut

**Sitzung AppDesign 0038 · 11.12.2026** · Grundlage: APD-142/J-8 (Möglichkeit a), `arbeit/APD-142 0037 Möglichkeiten scrollanchor.md`,
Code Reiselogbuch 3.66.0 `index.html` (Z. 1287–1365, 2273–2310), `v5/ui.js` (Z. 2682–2769), `vorlage/index.html` (Z. 202–245, 444–451).

## 1. Offene Punkte aus der Übergabe – Ergebnis

| Nr. | Frage | Ergebnis |
|---|---|---|
| W-1 | `insetBottom` als Selektor oder Funktion? | **Selektor (Empfohlen).** Die App schreibt die Liste und die Backup-Kachel bei jedem Aufbau neu; ein Selektor wird bei jedem Messen frisch gesucht, wie `rows` und `current`. Vorbild in der Bean `searchfield`: `row` ist ein Selektor, nur eine Höhe (`offset`) ist eine Funktion. Die App übergibt `'.side-foot .bhint'` (genau wie heute; die Offline-Zeile zählt dort nicht – Verhalten bleibt). Funktion wäre allgemeiner, aber jede App müsste das Element selbst suchen und `getBoundingClientRect()` aufrufen. |
| W-2 | Wie spielt `hold(change)` mit `keepPlace` (ui.js) zusammen? | **Gar nicht – beide sind unabhängig.** `keepPlace` hält den obersten Eintrag des **Inhalts** (`#app`, `KEEP_SEL`), `hold` die Lage der **Liste**. Sie lassen sich in beliebiger Reihenfolge schachteln (`AD.keepPlace(() => anchor.hold(render))`); keine kennt die andere. Heute ruft die App `keepPlace` nur bei Seitenleiste ein/aus (`toggleSide`), dort ohne `sideHold` – das bleibt so. |
| W-3 | Erkennung fürs Drehen: wie aus `ui.js`? | **Eine Erkennung in ui.js, eine 150-px-Grenze.** Heute hat die App eine zweite (`sideTurning`, gleiche 150 px, dazu 600 ms nach dem letzten `resize`). `keepTurned` allein reicht nicht: es wird schon zwei Bilder nach dem `resize` wieder falsch (`restoreTop` setzt `keepWidth`), die App braucht aber die 600 ms (gemessen am iPhone 14.11.2026: die `resize` eines Drehens kamen über 326 ms, `arbeit/APD-129/messung-2026-11-14-2137.txt`). Darum: der `resize`-Hörer in ui.js merkt sich vor dem Übernehmen von `keepMeldW`/`keepMeldH` das Ende des Drehens (+ 600 ms); `turning` der Bean = innerhalb dieser 600 ms **oder** Fenster schon anders als die zuletzt gemeldete Größe (neue Breite bzw. > 150 px Höhe – wie heute in der App). Grenze 150 px und 600 ms je einmal in ui.js. |
| W-4 | Wann gilt ein Neuaufbau als ‚Drehen‘? | **`hold(change)`, während `turning` wahr ist.** Heute setzt die App dafür eigens `sideTurn`; der Neuaufbau beim Wechsel des Aufbaus (iPad ↔ iPhone, fest ↔ darübergelegt, Tabelle ↔ Kästen) kommt immer aus einem `resize` mit neuer Breite, also gilt `turning`. Damit braucht `hold` keine Option. Ohne Neuaufbau stellt die Bean die Liste im eigenen `resize`-Hörer und im `ResizeObserver` zurück (heute `sideRestore` der App). |
| W-5 | Erfüllt die Vorlage R-8.1 für die Liste heute (APD-142/T-10)? | **Nach dem Code nicht gesichert:** die Vorlage hat für die Liste kein Gedächtnis (kein `scrollTop`, kein `ResizeObserver`; im `resize` baut sie nur beim Wechsel iPad ↔ iPhone neu auf). Gemessen habe ich es nicht. Im Bau schreibt der Hilfsagent die Prüfung T-10 **zuerst** und lässt sie gegen die heutige Vorlage laufen – das Ergebnis (rot oder grün) steht im Bericht. |

## 2. Schnittstelle (Zeile der Liste der AD-Beans, Designrichtlinie 15)

**Alt:** keine Zeile `scrollanchor`.

**Neu** (nach der Zeile `searchfield`):

| Kennung | Bereich | Anlegen | Eigenschaften (Standard) | Nur lesen | Methoden | Ereignisse | Regeln | Abschnitt |
|---|---|---|---|---|---|---|---|---|
| `scrollanchor` | Navigation und Suche | `AD.createScrollanchor(list, …)` | `rows` (`'[data-id]'`, Selektor der Kacheln; ihr `data-id` ist der Schlüssel) · `current` (`'.current'`, Selektor des gewählten Eintrags) · `insetBottom` (`''`, Selektor eines festen Elements über dem unteren Rand der Liste, z. B. der Backup-Kachel; eine Kachel ist erst über seiner Oberkante ganz sichtbar) | `top` (oberster sichtbarer Eintrag `{ id, offset }`, `null` = keiner) · `turning` (gerade gedreht) | `hold(change)` · `restore()` · `reset()` · `reveal(row)` | – | R-7.1, R-8.1, R-1.13 | 15.4, 13 |

- `list` ist ein **Selektor**, weil die App die Liste bei jedem Aufbau neu schreibt. Das Reiselogbuch legt an:
  `AD.createScrollanchor('#side .side-list', { insetBottom: '.side-foot .bhint' })`; ebenso die Vorlage.
- Dazu `createScrollanchor` in `v5/schnittstelle.json` (R-1.14) und die Katalogdatei `katalog/scrollanchor.js` (Vorbild `katalog/searchfield.js`,
  mit ‚Ausprobieren‘ an 30 Kacheln) – beides entsteht im Bau, kein Regeltext.

## 3. Designrichtlinie 15.4 Seitenleiste

### 3a. Technisch (Zweck-Zeile)

**Alt:**
> **Technisch:** `#side`, Kacheln `.side-row` in `.side-list`, Backup-Kachel `.side-foot`. Regeln R-7.1, R-7.2, R-8.1.

**Neu:**
> **Technisch:** `#side`, Kacheln `.side-row` in `.side-list`, Backup-Kachel `.side-foot`; die Lage der Liste hält die AD-Bean `scrollanchor`
> (Liste in 15). Regeln R-7.1, R-7.2, R-8.1.

### 3b. Neuer Absatz ‚Lage der Liste‘ (nach ‚Drehen‘)

**Alt:** keiner (das Verhalten steht heute nur in Kommentaren des Reiselogbuchs).

**Neu:**
> - **Lage der Liste** (R-7.1, R-8.1; AD-Bean `scrollanchor`): Nach jedem Aufbau ruft die App `restore()`: die Liste steht, wo sie stand, und der
>   gewählte Eintrag rückt ganz ins Bild – nicht unter Kopf oder Backup-Kachel; bei großer Schrift genügt sein Anfang. `hold(change)` baut so um,
>   dass die Liste genau stehen bleibt, auch wenn der gewählte Eintrag außerhalb liegt (Einstellen abgebrochen, anderer Eintrag gelöscht, in
>   ‚Zuletzt gelöscht‘ wiederhergestellt oder endgültig gelöscht). `reset()` stellt die Liste beim nächsten Aufbau ganz nach oben (Suche ein/aus,
>   Eingabe in der Suche, ‚Zuletzt gelöscht‘ hin und zurück). **Drehen:** oben bleibt derselbe Eintrag im selben Abstand (`top`); kürzt der Browser
>   den Rollweg, bleibt dieser Eintrag ganz sichtbar, und die gemerkte Lage gilt weiter – zurück in der alten Lage steht oben wieder derselbe
>   Eintrag. Gemerkt wird nur, wohin du rollst bzw. die Bean bewusst rollt, nie was der Browser beim Drehen erzwingt (`turning`, 13). Die Kachel
>   eines offenen Menüs bzw. einer Sprechblase bleibt im Bild; hast du nach einem Drehen einen Eintrag gewählt, ohne zu rollen, bleibt er beim
>   nächsten Drehen im Bild. Vorbild der Kennung: CSS Scroll Anchoring (`overflow-anchor`), das Safari nicht kann.

## 4. Designrichtlinie 13 Safari und iPad

### 4a. Eintrag ‚Feste Elemente bekommen ihre neue Größe erst nach `resize`‘ – nur der vorletzte Satz

**Alt:**
> Darum stellt die App die Liste noch einmal zurück, sobald die Leiste ihre neue Größe hat (`ResizeObserver`, solange gedreht wird).

**Neu:**
> Darum stellt die AD-Bean `scrollanchor` die Liste noch einmal zurück, sobald die Leiste ihre neue Größe hat (`ResizeObserver`, solange
> `turning` gilt).

(Rest des Eintrags mit Messung, Modell `festNachResize` und Prüfung Reiselogbuch `tests/ablauf-seitenleiste-drehen.mjs` unverändert.)

### 4b. Neuer Eintrag nach ‚Neue Fenstergröße vor `resize`‘

**Alt:** keiner (steht heute nur im Kommentar des Reiselogbuchs).

**Neu:**
> - **Ein Drehen meldet mehrere `resize`** (R-8.1, gemessen am iPhone 14.11.2026 – `arbeit/APD-129/messung-2026-11-14-2137.txt`): die `resize`
>   eines Drehens kamen über 326 ms verteilt; dazwischen kürzt der Browser Rollwege. Ein Rollen der Liste gilt deshalb bis 600 ms nach dem letzten
>   `resize` eines Drehens nicht als deines (ui.js, AD-Bean `scrollanchor`, `turning`). Prüfung: Reiselogbuch `tests/ablauf-seitenleiste-drehen.mjs`.

## 5. Unverändert

- Regelkatalog: R-7.1 und R-8.1 bleiben im Wortlaut gleich (die Prüfspalte von R-8.1 nennt schon `topKeep` für Inhalt und Seitenleiste).
- Zusammenarbeit, `CLAUDE.md`: keine Änderung.
- Verhalten des Reiselogbuchs: wie 3.66.0 (Umzug, kein neues Verhalten). Neu ist nur, dass die Vorlage dasselbe Verhalten bekommt.

## 6. Hinweis für den Bau (kein Regeltext)

- Die Gegenprobe `SPRUNG` in Reiselogbuch `tests/hig.mjs` (Z. 41) ändert heute den Text von `sideRestore` in `index.html`; sie zieht in die Bean
  in `v5/ui.js` um (sonst greift sie ins Leere).
- Neue Prüfungen nach der Testfall-Liste aus 0037: APD-142/T-1 (`katalog.mjs`), T-9 und T-11 (`schnittstelle.mjs` bzw. `doku.mjs`), T-10 (Vorlage, zuerst
  gegen den heutigen Stand).

## 7. Entscheidung

- **APD-142/J-9 (Nutzer 11.12.2026, Sitzung AppDesign 0038, im Fenster):** `insetBottom` als **Selektor**; Wortlaut (Abschnitte 2 bis 4) **Ja**.
  Nächster Schritt: Bau-Frage AppDesign 5.10.0 mit Reiselogbuch 3.67.0, Stufe voll (0 Nr. 21).
