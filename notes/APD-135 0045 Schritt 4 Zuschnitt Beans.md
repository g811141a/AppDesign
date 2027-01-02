# APD-135 Schritt 4 Rest – Zuschnitt der AD-Beans (Möglichkeit b)

**Stand 18.12.2026** · Sitzung AppDesign 0045. Kein Bau, nichts geändert.
- Entschieden (du, im Fenster): **Möglichkeit b** (AD-Beans mit Prüfung im Bean-Katalog), Umfang **nur die drei Bausteine** Neuaufbau, Darstellung, Auswahl-Kapsel; Wortlaut und Hilfsagenten mit **Opus 5.5** (läuft jetzt).
- Grundlage: `arbeit/APD-135 0045 Schritt 4 Möglichkeiten.md`. Vorbild: `arbeit/APD-135 0041 B-3.3 Schritt 3 Zuschnitt Beans.md`.

## 1. Heute im Code (in dieser Sitzung gelesen)

| Baustein | Code in `v5/ui.js` | Schnittstelle (`schnittstelle.json`) | App (Reiselogbuch `index.html`) | Prüfung heute |
|---|---|---|---|---|
| **Darstellung** mit Glas | Abschnitt ‚Darstellung‘ (Zeilen 608–643): `appearanceOf`, `applyTheme` (setzt `data-theme` an `<html>`), `glasAn`, `applyGlas` (Klasse `ohne-glas`), `setGlas`, `setAppearance` (speichert in `AD.storage`, ruft dann `render()` **der App**), `APPEARANCES`, `appearanceMenuItem` | `appearanceMenuItem`, `applyTheme` | 1× `AD.appearanceMenuItem` (Zeile 1278); eigenes CSS mit `:root[data-theme="dark"]` (Zeile 132) | `ablauf-glas` (`checkGlas`, `tests/hig.mjs` Zeile 257); hell und dunkel in jeder Prüfung über `data-theme` |
| **Auswahl-Kapsel** und **Wischzeile** | `capHtml` (`.cap` > `.scroll` + `.pf.l`/`.pf.r`), `scrollRowHtml` (`.weiter` > `.scroll` + `.pf`), `mountCap(root)` – **ein** Mechanismus für beide: Verlauf (`.fl`, `.fr`) und Pfeile (`.an`) bei Rollen und Größenänderung | `capHtml`, `scrollRowHtml`, `mountCap` | 3× `AD.capHtml` (Smileys, Reisemittel, Wetter), 2× `AD.mountCap` | `ablauf-kapsel-pfeile` (`checkKapsel`, `tests/ablauf.mjs` Zeile 2568 – prüft Kapsel **und** Wischzeile) |
| **Neuaufbau** | `setHtml(el, html)` Zeile 310 (R-2.3: das Feld mit dem Fokus bleibt) | `setHtml` | 6× `AD.setHtml` | mittelbar: Teil `suche` der Prüfseite ruft `checkSearch` und `checkListSearch` (Feld bleibt beim Tippen dasselbe Element); keine Gegenprobe für `setHtml` |

**Klassen, die mit umziehen** (Zählung dieser Sitzung):

| Klasse | `v5/design.css` (Zeilen) | Prüfungen AppDesign | Prüfungen Reiselogbuch |
|---|---:|---:|---:|
| `.cap`, `.weiter`, `.pf` | 30 | 10 / 7 / 5 | 1 / 0 / 3 |
| `ohne-glas` | 5 | 6 | 1 |
| `data-theme` (Attribut) | 11 | 6 | 0 (App-CSS 1) |

Auffällig, nicht Teil dieses Schritts: `v5/design.css` enthält 12 Zeilen mit den App-Klassen `.emoji-row` und `.chips` (Smiley-Leiste, Reisemittel).

## 2. Möglichkeiten für den Zuschnitt

### z1) Zwei Beans: Darstellung mit Glas · Kapsel mit Wischzeile (Empfohlen)

| Kennung (Vorschlag) | Bereich | Anlegen | Aufgabe |
|---|---|---|---|
| `appearance` | Dienste | ui.js legt die eine Bean der Seite an (`AD.appearance`), wie `highlight` und `liveregion` | Automatisch · Hell · Dunkel, Schalter ‚Glas‘, Menüpunkt ‚Darstellung‘; speichert über `AD.storage` (ohne `storage`: Automatisch, Glas ein, nichts gespeichert) |
| `segmentedcontrol` | Eingaben (*Vorschlag*) | `AD.createSegmentedcontrol(…)` je Kapsel bzw. Wischzeile; Form Kapsel oder Zeile als Eigenschaft | Schaltflächen in einer Kapsel bzw. eine wischbare Zeile, Verlauf und Pfeil am Rand, Markierung innen |

- **Was sie kann:** Jede Bean hat eine Aufgabe und wird im Bean-Katalog einmal geprüft. Kapsel und Wischzeile bleiben zusammen, weil sie heute genau einen Mechanismus teilen (`mountCap`) und `checkKapsel` beide prüft. Glas bleibt bei der Darstellung, weil es im selben Untermenü steht und in denselben Einstellungen liegt.
- **Neuaufbau** wird keine Bean. `setHtml` ist eine Hilfsfunktion ohne eigenen Zustand und eigene Oberfläche. Es bekommt eine Gegenprobe (APD-135/T-43) und bleibt in der Schnittstelle.
- **Einbau:** 2 Beans in `v5/ui.js` und `v5/design.css` (CSS unter `.ad-appearance…` bzw. `.ad-segmentedcontrol…`, R-1.13), 2 Katalog-Dateien, 2 Zeilen in der Liste der AD-Beans (Designrichtlinie 15), 15.12 ‚Technisch‘, `schnittstelle.json`, alte Klassen in `ALTE_KLASSEN` (Prüfung aus APD-135/T-14). Im Reiselogbuch werden 6 Aufrufe umgestellt (1 Darstellung, 5 Kapsel), das ergibt eine App-Version.
- **Neue Testfälle (automatisch):** 14, APD-135/T-33 bis T-46 (Abschnitt 4).
- **Voller Prüflauf:** *Schätzung, nicht gemessen:* 3–6 min mehr Rechenzeit im Lauf `bean-katalog` (zwei Katalogseiten mit `checkGlas` und `checkKapsel`). Gemessen wird beim Bau.
- **Qualität:** hoch, je Bean eine Gegenprobe. **Token:** hoch, deshalb Hilfsagent. **Zeit:** ein Bau mit vollem Prüflauf.

### z2) Drei Beans: Wischzeile als eigene Bean

- **Was sie kann:** feiner geschnitten.
- **Nachteil:** Verlauf und Pfeile stünden zweimal im Code, oder eine Bean ruft die andere. Beides widerspricht ‚in sich geschlossen‘ (R-1.13), wie bei c2 in 0041.
- **Testfälle:** wie z1 plus 2. **Token:** mehr als z1.

### z3) Drei Beans: Glas als eigene Bean neben der Darstellung

- **Was sie kann:** Glas lässt sich ohne die Darstellung nutzen.
- **Nachteil:** Der Menüpunkt ‚Darstellung‘ enthält beide, also müssten zwei Beans einen Menüpunkt gemeinsam bauen. Beide lesen dieselben Einstellungen.
- **Testfälle:** wie z1 plus 1. **Token:** etwas mehr als z1.

**Empfehlung z1:** Der Schnitt folgt den heutigen Abhängigkeiten im Code, und jede Bean bleibt in sich geschlossen.

## 3. Namen (Vorbilder mit Quelle, Zusammenarbeit 1)

- **`appearance`:** Web-Plattform: CSS `color-scheme` und `prefers-color-scheme` (ohne Quelle hier, Standardwissen – im Wortlaut belege ich es). Apple: UIKit `overrideUserInterfaceStyle` mit `UIUserInterfaceStyle` `.unspecified` (folgt dem System), `.light`, `.dark` (Apple-Doku ‚Choosing a specific interface style for your iOS app‘, `preferredUserInterfaceStyle`). Den Schlüssel `UIUserInterfaceStyle` zeigt Xcode laut Apple-Forum als ‚Appearance‘ – ein schwacher Beleg. **Grund für `appearance`:** Die gespeicherten Einstellungen heißen schon `settings.appearance` und bleiben so (R-9.2), und `appearanceMenuItem` ist schon englisch.
- **`segmentedcontrol`:** Apple HIG ‚Segmented controls‘: eine lineare Reihe aus zwei oder mehr Segmenten, jedes wirkt wie eine Schaltfläche. Die HIG zeigt eine Auswahl und mehrere Auswahlen. AppKit kennt dazu die Modi ‚genau eins‘ und ‚beliebig viele‘. **Abweichung:** Apples Segmented Control wischt nicht. Unsere Kapsel wischt, wenn der Platz nicht reicht (15.12 nennt als Vorbild die Tapback-Leiste). Die Wischzeile ist kein Segmented Control, sie wäre nur eine Form der Bean. Ein erfundener Name, der beides deckt, ist die Alternative. Das entscheiden wir mit dem Wortlaut.

## 4. Testfall-Liste (Entwurf für z1)

Ansichten im Bean-Katalog: iPad quer und iPhone hoch, hell und dunkel, in Chromium und WebKit. Nach jedem Schritt laufen die Grundregeln.

| Nr. | Testfall (automatisch) |
|---|---|
| APD-135/T-33 | Bean-Katalog mit `appearance` und `segmentedcontrol` grün, Grundregeln nach jedem Schritt |
| APD-135/T-34 | `appearance`: ‚Automatisch‘ folgt dem Gerät (Wechsel von `prefers-color-scheme` ändert die Darstellung), ‚Hell‘ und ‚Dunkel‘ übersteuern (R-1.2) |
| APD-135/T-35 | `appearance`: Menüpunkt ‚Darstellung‘ mit dem Wert grau rechts, Untermenü mit Häkchen, darunter der Schalter ‚Glas‘; das Menü bleibt beim Umschalten offen (R-1.2, R-3.9, `checkGlas`) |
| APD-135/T-36 | `appearance`: Glas aus macht Schwebendes deckend, nach dem Neuladen bleibt die Wahl; ohne `storage` gilt Automatisch und Glas ein, nichts wird gespeichert (R-3.9) |
| APD-135/T-37 | `appearance` mit `backup`: ein Backup bringt die Glas-Wahl nur mit, wenn das Gerät noch keine hat (R-3.9) |
| APD-135/T-38 | `segmentedcontrol`: am Anfang nur ›, in der Mitte beide, am Ende nur ‹; ein Pfeil blendet in 0,2 s aus, mit ‚Bewegung reduzieren‘ sofort (R-5.4, `checkKapsel`) |
| APD-135/T-39 | `segmentedcontrol`: Antippen unter dem Pfeil wählt den Eintrag darunter; Wählen ändert weder Breite noch Pfeile; die Markierung ist eine eigene Form innen (R-5.4, 15.12) |
| APD-135/T-40 | `segmentedcontrol`: Drehen und ein schmaleres Fenster stellen Verlauf und Pfeile neu, der Rollstand bleibt; passt alles, gibt es weder Verlauf noch Pfeil |
| APD-135/T-41 | `segmentedcontrol` als Zeile (ohne Kapsel-Form): dieselben Verläufe und Pfeile (`checkKapsel` mit der Zeile) |
| APD-135/T-42 | Gegenproben im Bean-Katalog, je Bean ein eingeschleuster Fehler, rot in Chromium und WebKit (z. B. Glas bleibt bei ‚aus‘, Pfeil bleibt am Ende) |
| APD-135/T-43 | Neuaufbau: Gegenprobe – `setHtml` ersetzt das Feld mit dem Fokus, der Teil `suche` der Prüfseite wird rot (R-2.3) |
| APD-135/T-44 | Liste der AD-Beans, Katalog und `v5/` stimmen überein (`checkBeans`, R-1.13); in `schnittstelle.json` sind die alten Namen weg und die neuen da (R-1.14) |
| APD-135/T-45 | Die alten Klassen der Kapsel und des Glases stehen in `ALTE_KLASSEN`, keine kommt mehr vor (Prüfung aus APD-135/T-14) |
| APD-135/T-46 | Reiselogbuch: Smileys, Reisemittel, Wetter, die Wischzeile, Darstellung und Glas laufen über die Beans; `ablauf-kapsel-pfeile`, `ablauf-glas`, `ablauf-smiley-leiste` und `hig` sind grün; voller Prüflauf |

**Usertest:** /0 ‚Version prüfen‘, dazu je ein kurzer Blick: Darstellung umschalten, Glas aus und ein, eine Kapsel wischen (es soll aussehen wie vorher).

## 5. Für den Wortlaut zu klären

1. **`data-theme` bleibt** als Attribut an `<html>`? Es steht in 11 Zeilen von `design.css` und im CSS der App. *Empfehlung:* bleibt, als Zustand der Seite, nicht als CSS der Bean.
2. **`setAppearance` ruft `render()` der App** (Vertrag U-10). Wird daraus ein Ereignis `change` der Bean, oder bleibt der Aufruf?
3. **Name der Kapsel-Bean** (Abschnitt 3).
4. Gespeicherte Felder `settings.appearance` und `settings.glas` bleiben (R-9.2).

## 6. Wer setzt um (0 Nr. 30)

Hilfsagent (Opus 5.5, Aufwand hoch), einzeln, mit Stand-Datei nach 0 Nr. 30 (legt der Hilfsagent beim Start an). Das sind deutlich mehr als 3 Dateien (`v5/ui.js`, `v5/design.css`, 2 Katalog-Dateien, `tests/katalog.mjs`, `tests/schnittstelle.mjs`, `tests/pruefseite.mjs`, App). Die Hauptsitzung schreibt Wortlaut, CHANGELOG und Backlog.

## 7. Danach

1. Wortlaut: 2 Zeilen der Liste der AD-Beans, 15.12 ‚Technisch‘, die Prüfspalte von R-5.4 und R-1.2 – mit belegten Vorbildern (0 Nr. 29).
2. Bau-Frage (0 Nr. 21) mit AppDesign- und Reiselogbuch-Version, Stufe voll, Vorprüfungen.
