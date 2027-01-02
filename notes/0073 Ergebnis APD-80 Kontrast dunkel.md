# APD-80 – Kontrast im dunklen Modus: Messung, Varianten, Empfehlung (Sitzung AppDesign 0073)

**Stand 24.12.2026** · Zweig `bau-0073-apd80` · nur Muster und Vorlage, in `v5/` ist nichts geändert, nichts veröffentlicht. Gemessen am Stand 5.24.0 / 3.81.0.

> **Entscheidung des Nutzers (24.12.2026, im Chat bei 0073): ‚Die empfohlene variante d bitte‘.** Auf die Frage ‚Soll es das hellere Blau (D2) werden?‘: **‚Ja‘**. Damit sind Punkt 1 und 2 in Abschnitt 8 entschieden: **D2**. Auf die Frage ‚Gibst du diesen Wortlaut als allgemeine Regel für alle Apps frei?‘, mit altem und neuem Text im Chat: **‚Ja‘**. Damit sind alle vier Punkte entschieden. Das ist kein Ja zum Bauen: Die Bau-Frage folgt eigens.

**Für dich zum Ansehen** (Probeseite öffnen, sie startet mit D):
1. Oben zwischen ‚Heute‘ und ‚D‘ wechseln: Heben sich die Kacheln genug ab, auch im Dunkeln?
2. Einen Tag und das Menü öffnen: Sind Fenster und Menü klar abgesetzt?
3. Zwischen ‚D‘ und ‚D2‘ wechseln und auf die blauen Links achten: Welches Blau gefällt dir besser?
4. Alles erfunden, deine Reiselogbücher bleiben unberührt.

## 1. Kurz

- **Dein Eindruck stimmt.** Kachel gegen Seite hat heute 1,23 : 1, die Kante der Kachel gegen die Seite 1,35 : 1. Der Schatten, der die Kacheln hell absetzt, ist auf Schwarz unsichtbar (1,00 : 1).
- **Unsere Farben sind genau die von Apple.** Apple hat dasselbe schwache Verhältnis, setzt aber Schwebendes zusätzlich mit einer hellen Kante ab. Die ist bei uns deutlich dunkler.
- **Empfehlung: Variante D** (Seite bleibt schwarz, Kachel eine halbe Stufe heller, Kante heller). Reicht dir das am Gerät nicht, ist B mit ‚Hellere Kante‘ die kräftigste Möglichkeit.
- Vor der Entscheidung bitte die **Probeseite** am iPhone und iPad ansehen: Wie hell Schwarz und Dunkelgrau wirken, zeigt nur das Gerät.

## 2. Dateien (Ordner `arbeit/APD-80/`)

| Datei | Inhalt |
|---|---|
| `Probeseite Kontrast dunkel.html` | zum Ausprobieren, eine Datei ohne Netz: die App mit erfundener Reise, oben Umschalter Heute · A · B · C · D · D2, ‚Hellere Kante‘ (zu Heute, B und C dazu), ‚Kontrast erhöhen‘ |
| `Übersicht iPhone hoch.png`, `Ausschnitt Kanten.png` | alle fünf nebeneinander; Ecken und Menü vergrößert |
| `Variante A` bis `D`, je `iPhone hoch.png` und `iPad quer.png` | Liste, Reiselogbuch, Fenster des Tages, Menü – jeweils neben heute |
| `Blau D und D2.png` | Entscheidung 2: gleiches Bild mit beiden Blautönen |
| `Weitere Ansichten heute und D.png` | 25 weitere Ansichten, links heute, rechts D |
| `Kontrast erhöhen heute und D.png` | mit der Bedienungshilfe des Geräts |
| `varianten.mjs` | die Farbwerte jeder Variante; die übrigen `.mjs` und `.py` erzeugen Bilder, Messung und Probeseite |

Die Probeseite fasst den Speicher des Geräts nicht an: Deine echten Reiselogbücher bleiben unberührt. Eingaben darin sind nach dem Schließen weg. Links zu Karten sind abgeschaltet.

## 3. Messung

Verhältnis nach WCAG (1 = kein Unterschied), aus den Farbwerten der laufenden App, Ränder zusätzlich an Bildpunkten nachgemessen. Für Flächen gibt es bei uns und in der HIG-Seite ‚Dark Mode‘ keinen Mindestwert; für Text gilt 4,5 : 1 (R-10.2).

| Paar | Heute | A | B | C | **D** |
|---|---|---|---|---|---|
| Kachel / Seite | 1,23 | 1,23 | **1,51** | 1,22 | 1,36 |
| Kante der Kachel / Seite | 1,35 | **2,19** | 1,35 | 1,54 | **2,19** |
| Schatten / Seite | 1,00 | 1,00 | 1,00 | 1,19 | 1,00 |
| Trennlinie / Kachel | 1,45 | 1,86 | 1,53 | 1,53 | 1,59 |
| Fenster / Seite | 1,23 | 1,23 | 1,51 | 1,22 | 1,36 |
| Kasten im Fenster / Fenster | 1,22 | 1,22 | 1,23 | 1,23 | 1,28 |
| Feld / Kasten im Fenster | 1,22 | 1,22 | 1,23 | 1,23 | 1,28 |
| Schaltfläche der Leiste / Seite | 1,85 | 1,85 | 2,30 | 1,86 | 2,16 |
| Menü / Seite (deckend) | 1,51 | 1,51 | 1,85 | 1,50 | 1,74 |
| Menü / Kachel (deckend) | 1,22 | 1,22 | 1,23 | 1,23 | 1,28 |
| Text / Kachel | 17,01 | 17,01 | 13,94 | 13,94 | 15,49 |
| Grauer Text / Kachel | 5,93 | 5,93 | 6,30 | 6,30 | **7,01** |
| Grauer Text / Kasten im Fenster | 4,85 | 4,85 | 5,13 | 5,13 | 5,45 |
| Blauer Text (Links) / Kachel | 4,66 | 4,66 | 3,82 | 3,82 | 4,25 |
| Blaues Häkchen / Menü | 3,82 | 3,82 | 3,11 | 3,11 | 3,31 |
| Rot / Menü | 4,94 | 4,94 | 4,98 | 4,98 | 5,29 |

Auffällig: Fenster und Kachel haben dieselbe Farbe (1,00 : 1), heute und in jeder Variante. Getrennt werden sie durch die Abdunkelung der Seite dahinter und durch die Kante.

## 4. So macht es Apple

- **Schwarze Seite, #1c1c1e-Kachel, #38383a-Linie, keine Kante:** ausgemessen im Bild einer gruppierten Liste ([HIG Lists and tables](https://developer.apple.com/design/human-interface-guidelines/lists-and-tables), dunkle Fassung). Genau unsere heutigen Werte.
- **Zwei Stufen:** ‚base‘ (dunkler, tritt zurück) und ‚elevated‘ (heller, tritt hervor) für das, was darüberliegt, z. B. Popover und Blatt; am iPad auch bei geteiltem Bildschirm ([HIG Dark Mode](https://developer.apple.com/design/human-interface-guidelines/dark-mode), [WWDC19, Implementing Dark Mode on iOS](https://developer.apple.com/videos/play/wwdc2019/214/)). Die HIG rät, die Systemfarben zu nehmen. B, C und D weichen davon ab.
- **Schwebendes hat eine helle Kante:** im Bild von Notizen (iOS, dunkel; [HIG Color](https://developer.apple.com/design/human-interface-guidelines/color)) ist das Menü auf Schwarz innen #1c1c1c, sein Rand #404040 bis #464646. Unsere Kante ist #242424, in A und D #454545. Apple zeigt das an Glas, nicht an Listenkacheln – die Übertragung auf Kacheln ist unser Schritt.
- **‚Kontrast erhöhen‘ hellt bei Apple auch Flächen auf:** die Graustufe systemGray6 steigt dunkel von #1c1c1e auf #242426, systemGray5 von #2c2c2e auf #363638, systemGray4 von #3a3a3c auf #444446 (HIG Color, Tabelle ‚system gray colors‘). D nimmt diese Stufen für die normale Darstellung. Dass die Kachelfarbe selbst (secondarySystemGroupedBackground) gleich mitsteigt, ist eine Vermutung; Apple nennt dafür keine Zahlen.
- Nicht belegt: eigene Bilder von Einstellungen, Erinnerungen oder Notizen dunkel auf deinen Geräten. In `apple-referenz/` liegen nur helle.

## 5. Varianten

| | Was sich ändert | Dafür | Dagegen |
|---|---|---|---|
| **A – Hellere Kante** | nur Kante und Trennlinie | kleinster Eingriff, Flächen bleiben genau Apple, Text unverändert | Flächen bleiben fast gleich dunkel, wirkt gezeichnet statt abgesetzt |
| **B – Hellere Kachel** | alle Flächen eine Apple-Stufe heller | größter Unterschied der Flächen | Links nur noch 3,82 : 1, Häkchen im Menü 3,11 : 1; am weitesten von Apple weg; wirkt grauer |
| **C – Dunkelgraue Seite** | Seite #1c1c1e, Flächen wie B | Schatten wird etwas sichtbar, weicher | **löst dein Problem nicht:** Kachel / Seite 1,22, so schwach wie heute; auf OLED leuchtet die ganze Seite |
| **D – Halbe Stufe und Kante** | Kachel #242426, Menü #363638, Kante wie A | beides zugleich, Schwarz bleibt, grauer Text am besten lesbar | Links 4,25 statt 4,66 : 1; Kachel nicht mehr Apples Normalwert |

**Empfehlung D.** Die Kante trägt den größten Teil der Trennung, die hellere Fläche stützt sie, und grauer und roter Text werden besser lesbar. Weiß (15,49) und Orange (7,22) verlieren etwas, bleiben aber weit über 4,5 : 1. Blau auf Kachel liegt mit 4,25 : 1 knapp unter 4,5; im Fenster haben wir heute schon 3,82 : 1. Die Prüfung nimmt Systemblau grundsätzlich aus (Designrichtlinie 16 nennt aber nur Weiß auf Blau). D2 behebt das, siehe 8.

## 6. Auswirkungen

- **Hell:** unverändert. Alle 4 Ansichten auf iPhone hoch und iPad quer mit jeder Variante Bildpunkt für Bildpunkt verglichen.
- **Ausgabe:** Die Vorschau bleibt gleich (alle Farben mit jeder Variante verglichen, dunkel). HTML und PDF habe ich nicht erzeugt; die Varianten ändern nur Farben der dunklen App.
- **‚Kontrast erhöhen‘:** braucht in B, C und D eigene Werte. Sonst wäre die Linie kaum heller als normal, und das blaue Häkchen im Menü fiele unter 4,5 : 1 (bei D 4,26, von der Prüfung rot gemeldet). In D: Linie #7c7c80, Blau #5cb8ff (beides Werte aus Apples Tabellen für erhöhten Kontrast), Kante 50 % Weiß.
- **Glas:** Menü und Kapsel behalten 75 % Deckung, nur die Grundfarbe wird heller. ‚Glas‘ aus und ‚Transparenz reduzieren‘ sind berücksichtigt und in Chromium geprüft: Das Menü ist dann deckend #363638.
- **Andere Apps:** keine Änderung nötig, die Werte stehen nur in `design.css`.

## 7. Geprüft und nicht geprüft

- `hig.mjs` (Kontrast R-10.2 und Grundregeln) in 4 Ansichten × 2 Geräten: Chromium alle fünf Stände mit und ohne ‚Kontrast erhöhen‘ grün; WebKit alle fünf normal, dazu Heute und D mit ‚Kontrast erhöhen‘ grün. Gegenprobe mit zu dunklem Grau: rot.
- Probeseite in Chromium und WebKit grün: Umschalten auch bei offenem Fenster, kein Netz, Speicher des Geräts unberührt. Gegenprobe mit echtem Speicher: rot. (Beim ersten Mal blieb sie grün, weil sie vor dem automatischen Speichern maß; die Prüfung speichert jetzt ausdrücklich.)
- **Nachgeholt für Heute, D und D2** (25 Ansichten, `weitere.mjs`): iPhone quer, iPad hoch, große Schrift AX1, Sprechblase, gesperrt, gelöscht, gelb und blau markierte Kachel, geführte Erfassung, Suche, ‚Glas‘ aus, ‚Transparenz reduzieren‘. Mit der heutigen Prüfung ist D überall grün (Chromium). Mit einer strengeren Kopie, die blauen Text nicht ausnimmt, zeigen sich die Funde in 7a. D und D2 streng auch in WebKit; ‚Transparenz reduzieren‘ lässt sich dort nicht nachstellen.
- Probeseite zusätzlich: iPhone quer (Leiste in einer Zeile) und abgeschottete Vorschau. Dort startete die erste Fassung nicht; das ist behoben.
- **Nicht geprüft:** echtes iPhone und iPad, größere Schrift als AX1, HTML und PDF, voller Prüflauf.

## 7a. Aufgefallen

1. **Suchtreffer in blauen Links** (bestand bis 5.23.0): behoben, siehe Abschnitt 11. Berichtigung: Dunkel betraf es die gelben Treffer (1,35 : 1), der aktuelle auf Orange war dunkel schon schwarz. Hell betraf es beide.
2. **Markierte Kacheln, besteht schon heute:** Blaue Links haben auf Gelb 3,11 : 1 und auf Blau 3,49 : 1. D ändert daran nichts, D2 behebt es (4,62 und 5,19).
3. Sonst in keiner der 25 Ansichten ein Fund durch D.

## 8. Entscheidungen (alle getroffen)

1. ~~Welche Variante?~~ **Entschieden: D** (Nutzer, 24.12.2026).
2. ~~Blau: D oder D2?~~ **Entschieden: D2** (Nutzer, 24.12.2026). D2 ist D mit `#54aaff` für blauen Text und blaue Icons. Gefüllte blaue Flächen behalten Apples `#0a84ff`.

   | Blau auf … | Heute | D | **D2** |
   |---|---|---|---|
   | Kachel | 4,66 | 4,25 | **6,32** |
   | Kasten im Fenster, Menü | 3,82 | 3,31 | **4,92** |
   | gelb markierte Kachel | 3,11 | 3,11 | **4,62** |
   | blau markierte Kachel | 3,49 | 3,49 | **5,19** |

   - **Grund:** R-10.2 verlangt 4,5 : 1. D verschlechtert die Links, D2 erfüllt die Regel auf all diesen Flächen, und die Ausnahme für blauen Text entfällt dunkel ganz. Auf Schaltflächen (`--btn`) wären es 3,97 : 1.
   - **Preis:** zwei Blautöne nebeneinander, und `#54aaff` ist kein Apple-Wert (Apple: `#0a84ff` bisher, `#5cb8ff` bei erhöhtem Kontrast). Apples `#409cff` reicht auf der Kachel (5,47), im Menü und auf Gelb aber nicht (4,26 und 4,00).
3. ~~Als allgemeine Regel für alle Apps?~~ **Entschieden: ja** (Nutzer, 24.12.2026), die Farben stehen ohnehin nur in AppDesign.
4. ~~Wortlaut in 9 freigeben?~~ **Freigegeben** (Nutzer, 24.12.2026). Eingesetzt wird er zusammen mit dem Bau, damit Richtlinie und `design.css` zusammenpassen.

## 9. Wortlaut für D2 (freigegeben 24.12.2026, noch nicht eingesetzt)

**Designrichtlinie 2, Einleitung – alt:** ‚Helligkeitsstufen wie bei Apple: Hintergrund → Kasten/Fenster → Schaltfläche (im Dunkelmodus Schwarz → Dunkelgrau → heller).‘
**neu:** ‚Helligkeitsstufen wie bei Apple: Hintergrund → Kasten/Fenster → Schaltfläche (im Dunkelmodus Schwarz → Dunkelgrau → heller). Dunkel ist ein Schatten auf Schwarz nicht zu sehen; darum setzen dort eine hellere Kante (`--shadow-line`) und Apples Graustufen für erhöhten Kontrast Kacheln, Menüs und Fenster ab.‘

**Tabelle in 2, Spalte ‚Dunkel‘:**

| Variable | alt | neu |
|---|---|---|
| `--card` | `#1c1c1e` | `#242426` |
| `--accent` (blauer Text, blaue Icons) | `#0a84ff` | `#54aaff` |
| `--accent-fill` (blaue Flächen) | = `--accent` | `#0a84ff` |
| `--dlg-bg` / `--dlg-card` / `--dlg-field` | `#1c1c1e` / `#2c2c2e` / `#1c1c1e` | `#242426` / `#363638` / `#242426` |
| Menüs, Sprechblase, Erklärung (neu: `--menu-bg`, hell `#ffffff`) | `#2c2c2e`, fest an 4 Stellen | `#363638` |
| `--btn` | `#3a3a3c` | `#444446` |
| `--shadow-line` | `0 0 0 .5px rgba(255,255,255,.14)` | `0 0 0 .5px rgba(255,255,255,.27)` |
| `--muted` | `#98989d` | `#aeaeb2` |
| `--line` | `#38383a` | `#444446` |
| `--danger` | `#ff6961` | `#ff8a82` |
| `--sw-off` | `#39393d` | `#48484a` |
| `--th-bg` / `--th-line` | `#2c2c2e` / `#48484a` | `#363638` / `#545456` |
| `--zebra` | `#161618` | `#1c1c1e` |

Die Zeile `--kopf-verlauf` nennt dunkel dann `#242426` und `#363638`. Ohne eigene Zeile in der Richtlinie ändern sich auch `--field-line`, `--row-hover`, `--beruehrt`, `--heben`, `--gross-bg`, `--glas-knopf` und `--glas-karte` (Werte in `varianten.mjs`).

**Tabelle ‚Kontrast erhöhen‘, Spalte ‚Dunkel‘:** `--accent` alt `#409cff`, neu `#5cb8ff` · `--danger` alt `#ff6961`, neu `#ff8a82` · `--line` · `--th-line` alt `#636366`, neu `#7c7c80` · neue Zeile `--shadow-line`: hell unverändert, dunkel `0 0 0 .5px rgba(255,255,255,.5)`.

**Abschnitt 16:**
- **alt:** ‚Weiße Schrift auf Systemblau (`--accent`): gewählte Zeile, …‘ · **neu:** ‚Weiße Schrift auf Systemblau (`--accent-fill`): gewählte Zeile, …‘ (Rest gleich)
- **neue Zeile:** ‚Kachel dunkel heller als bei Apple, dazu eine feine helle Kante, und blauer Text heller als Apples Systemblau (Apple: #1c1c1e ohne Kante, #0a84ff) | Kachel 1,36 statt 1,23 : 1 · blauer Text auf Kachel 6,3 : 1 | Wunsch des Nutzers (APD-80) | 24.12.2026‘

R-1.9 und R-3.2 bleiben im Wortlaut.

## 10. Für den Bau (später, nur mit deinem Ja)

- Häkchen-Felder (`.check input`) und der Fortschritt der geführten Erfassung nehmen `--accent-fill` statt `--accent`.
- AD-Bean: keine, weil sich nur Farbwerte ändern. Betroffen sind `v5/design.css` und der Sollwert für dunkel bei ‚Kontrast erhöhen‘ in `tests/ablauf.mjs`.
- Testfälle (automatisch):
  - APD-80/T-1 dunkel: Kachel gegen Seite mindestens 1,3 : 1, Kante gegen Seite mindestens 2 : 1 (neu in `hig.mjs`, am heutigen Stand rot)
  - APD-80/T-2 Menü, Sprechblase und Erklärung haben dieselbe Fläche, mit Glas, ohne Glas und mit ‚Transparenz reduzieren‘
  - APD-80/T-3 ‚Kontrast erhöhen‘ dunkel: Linie heller als normal, jeder Text und jedes Icon mindestens 4,5 : 1
  - APD-80/T-4 hell und Ausgabe unverändert
  - APD-80/T-5 markierte, gesperrte und gelöschte Kacheln, große Schrift, alle vier Lagen
- Testfall (User): iPhone und iPad dunkel, am Tag und im dunklen Raum: Kacheln, Menü und Fenster klar abgesetzt, nichts blendet.
- `hig.mjs` nimmt heute alles aus, was die Farbe `--accent` hat. Künftig dunkel nur noch weiße Schrift auf `--accent-fill`; blauer Text wird dort mitgeprüft (strenger als heute). Hell bleibt die Ausnahme wie bisher.
- Stufe: voll, weil sich `design.css` ändert.

**Entwurf CHANGELOG:** ‚**Kontrast dunkel (APD-80):** Kacheln, Fenster und Menüs heben sich im dunklen Modus deutlicher ab: Flächen eine halbe Stufe heller (Kachel #242426), feine Kante heller, grauer und blauer Text besser lesbar. Die Seite bleibt schwarz, hell und Ausgabe unverändert. AD-Bean: keine, weil sich nur Farbwerte ändern.‘

**Entwurf Backlog APD-80 (Ergänzung):** ‚Muster, Messung und Vorlage fertig (Sitzung 0073, `arbeit/0073 Ergebnis APD-80 Kontrast dunkel.md`): Variante D mit hellerem Blau (D2) gewählt, allgemeine Regel und Wortlaut freigegeben (Nutzer 24.12.2026); bereit, offen nur die Bau-Frage.‘

## 11. Folgeauftrag: Suchtreffer in blauen Links behoben (eigener Commit, unabhängig von APD-80)

**Was falsch war:** Steht ein Suchtreffer in einem Link (z. B. Quartier oder Gasthaus in der Kachel), blieb er blau auf Treffergelb, weil `mark` die Farbe seiner Umgebung erbte. `hig.mjs` meldete es nicht, weil es Systemblau überall ausnahm.

**Behebung** (`v5/design.css`): Ein Treffer hat überall Textfarbe, der aktuelle hell Textfarbe, dunkel schwarz wie bisher. Die eigene Regel für graue Schrift (`small mark`) entfällt, weil sie jetzt für alles gilt. **Prüfung** (`tests/hig.mjs`): Die Ausnahme gilt nicht mehr im Suchtreffer, dazu die Gegenprobe `masse:treffer`. Im Reiselogbuch ist nichts geändert.

| Treffer im Link | hell gelb | hell aktuell | dunkel gelb | dunkel aktuell |
|---|---|---|---|---|
| vorher | 3,16 | 2,56 | **1,35** | 7,82 |
| nachher | 13,37 | 10,82 | 4,92 | 7,82 |
| nachher, ‚Kontrast erhöhen‘ | 16,50 | 13,36 | 4,92 | 7,82 |

Gemessen auf iPhone hoch und iPad quer (`arbeit/APD-80/treffer.mjs`). In der Quartierliste und in der Liste der Reisen markiert die App keine Treffer, dort gibt es also nichts zu beheben.

**Geprüft:** Am Stand davor rot in beiden Browsern (`ablauf-suche-woerter`, hell 3,16 und dunkel 1,35 : 1). Danach grün in Chromium und WebKit: `hig` hell und dunkel, `ablauf-suche-woerter`, `ablauf-suche-tabelle`, `bausteine-pruefseite` (suche). Nur Chromium: `bean-katalog` (iPad, iPhone), `version-regeln`, `schnittstelle-regeln`, `doku-regeln`. Gegenprobe `masse:treffer` rot in beiden. Diese Läufe waren vor dem Zusammenführen mit `6668a3b` (eine Zeile in `ui.js`, große Schrift); danach liefen `ablauf-suche-tabelle`, `treffer.mjs`, die Probeseite und die drei Grundprüfungen neu. Kein voller Prüflauf.

**Blaue Links auf markierten Kacheln (nur gemessen, nichts geändert):**

| Kachel | hell heute | dunkel heute | dunkel mit D2 |
|---|---|---|---|
| gelb (`--focus`) | 3,56 | 3,11 | 4,62 |
| blau (`--sel-bg`) | 3,32 | 3,49 | 5,19 |

Vorschlag: Dunkel löst es D2 (Entscheidung 2). Hell bleibt es offen, denn Systemblau hat schon auf Weiß nur 4,02 : 1. Wer es auch hell will, nimmt nur in markierten Kacheln `#0060df` für Links (auf Gelb 4,98 : 1, auf Blau 4,65 : 1). Empfehlung: erst nach Entscheidung 2, als eigener Punkt mit Priorität 3.

**Entwurf CHANGELOG 5.24.0:** ‚**Suchtreffer in Links lesbar (R-10.2, selbst gefunden):** Ein Treffer in einem blauen Link blieb blau auf Gelb, dunkel nur 1,35 : 1. Jetzt hat jeder Treffer dieselbe lesbare Schrift, hell und dunkel. Übersehen, weil die Prüfung Systemblau überall ausnahm; im Suchtreffer gilt die Ausnahme nicht mehr (Gegenprobe `masse:treffer`). AD-Bean: keine, weil nur die Schriftfarbe von `mark` geändert ist.‘

**Testfall (User):** Reiselogbuch öffnen, ‚Suchen‘, den Namen eines Quartiers eingeben, hell und dunkel. Erwartet: Der Treffer im Link steht in schwarzer bzw. weißer Schrift auf Gelb, der aktuelle dunkel auf Orange.

**Entwurf Backlog:** ‚Blaue Links auf markierten Kacheln: hell 3,56 (gelb) und 3,32 : 1 (blau), dunkel 3,11 und 3,49. Dunkel mit D2 (APD-80) gelöst; hell Vorschlag `#0060df` nur in markierten Kacheln · Priorität 3 · offen‘
