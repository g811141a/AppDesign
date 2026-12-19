# APD-149 Schritt 2 – Lagebild, Bean-Katalog, Möglichkeiten (Sitzung AppDesign 0051)

**Stand 19.12.2026**

## Lagebild (kurz)

| Teil | Stand |
|---|---|
| Reiselogbuch | **3.71.0**, Fassung 5.14.0 · `main` `6a1f658` |
| AppDesign | **5.14.0** · `main` `2f60e48` (Pages-Lauf lief gerade) |
| Zusammenarbeit · `CLAUDE.md` | 3.27.0 · AppDesign 2.18.0, Reiselogbuch 3.13.0 |
| Offener Usertest | **P-142** (Reiselogbuch 3.71.0 / AppDesign 5.14.0): /0 bis /3 und /5 ok, **/4 nicht ok** → RLB-137, wird mit diesem Schritt behoben und dann neu geprüft |
| Nächste Version | AppDesign: 1 Punkt bereit (APD-177) · Reiselogbuch: keiner |
| Backlog-Spitze (Prio 1) | APD-135, APD-136, **APD-149**, **APD-142**, APD-147 · Reiselogbuch: **RLB-137** |
| Modell, Aufwand | `claude-opus-5-5`, hoch (eingestellt = tatsächlich), kein Rückfall, `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt |
| Autocompact | an, 92 % (Umgebung), Fenster 400.000; `get_session` meldet keine Schwelle → Arbeitsgrenze 330.000 |
| Nutzungsgrenze | Fünf-Stunden-Grenze, ‚allowed‘, Rücksetzung 19.12.2026 20:40 MEZ |

⚠ Werkzeug: `lagebild.mjs` schneidet unter ‚Auffälligkeiten‘ die Zeile ‚⚠ Offener Usertest Reiselogbuch:‘ nach dem Doppelpunkt ab (wieder so in 0051) – Frage 2.

Quelle: `node werkzeug/lagebild.mjs 0051` (`arbeit/Lagebild 0051.md`), `get_session`.

---

## 1. Zuerst im Bean-Katalog nachgesehen (APD-177)

Vorführung `presentationDemo` (`katalog/presentation.js`, dieselbe für `commands`) und `createCommands` (`v5/ui.js`).

**Das löst der Katalog schon – diesen Weg nehme ich:**

| Fall in der App | So im Katalog |
|---|---|
| **Mehr-Schaltfläche hält ihr Menü** (APD-142) | `commands.toolbar(element, ['entry.add', 'output', 'more'])` – eine Menü-Schaltfläche öffnet ihr Menü selbst, die App gibt nur die Einträge; Durchlass beim ersten Tipp (J-3) |
| **Teilen blau, solange das Teilen-Menü offen ist** (RLB-137) | Befehl `output.share`: `p.present('activity', () => AD.shareFiles(…))`, Meldung danach `p.present('alert', …, { from: h })` |
| **Kontextmenü und Wischen aus einer Liste** (`tripActions`) | `c.items('row', { place: 'context' \| 'swipe' })` – gedimmt im Menü, fehlt im Kontextmenü und beim Wischen, Rotes zuletzt (H-7) |
| **Fenster aus einem Menü tönt ‚Mehr‘** (heute `sourcehighlight.sourceItem = '#mainMore'`) | ein Eintrag, der bei offenem Menü erscheint, übernimmt dessen Quelle (Stapel) |
| **Häkchen ‚Alle Tage‘ / ‚Nur erfasste Tage‘** | `validate` → `state`, Untermenü mit `singleSelection` |

Also **keine neue Bean**: APD-142 ‚Mehr-Schaltfläche‘ ist `commands.toolbar`, RLB-137 ist der Stapel (`presentation`).

**Das kann der Katalog noch nicht – Lücken in `commands`** (nachgesehen in `index.html` und `createCommands` → `itemFor`, `toolbar`):

| Nr. | Lücke | wo in der App |
|---|---|---|
| L-1 | Menüpunkt mit **Untertitel** (`sub`) | Teilen-Menü (HTML, PDF), ‚Backup erstellen‘ (Datum) |
| L-2 | **graue Zeile** unten im Menü (`note`) | Teilen-Menü: ‚N erfasste Tage · Dateiname: …‘ |
| L-3 | **Einträge aus anderen Beans** im Menü | Mehr der Seitenleiste: Suchen, Backup, Darstellung, Messmodus, Versionszeile, Satz zum Speicher – das sind fertige Einträge der Beans, keine Befehle |
| L-4 | **Gruppe in der Kopfzeile** (eine Kapsel `.grp` für zwei Schaltflächen), Text-Schaltfläche (‚PDF‘) und hervorgehobene (`.fill`, Teilen) | Kopfzeile, Seitenleiste, gesperrte Seite, Vorschau – `toolbar` zeichnet heute nur einzelne runde Icon-Schaltflächen |
| L-5 | **Ausrichtung** des Menüs (`left`) | Mehr der Seitenleiste |
| L-6 | **Kennungen** der Schaltflächen (`#shareBtn`, `#mainMore`, `#sideMore`, `#newTrip`) | in 15 bis 29 Prüfdateien des Reiselogbuchs genannt, in AppDesign bis 7 |

**So macht es Apple:** Ein Menüpunkt hat einen Untertitel (`UIMenuElement.subtitle`, auch bei `UIAction` und `UIMenu`) → L-1 ist Apple-nah. Schaltflächen der Leiste lassen sich zu einer Gruppe zusammenfassen (`UIBarButtonItemGroup`, ‚a group of one or more bar button items for placement on a navigation bar‘) → L-4 ist Apple-nah. Eine Schaltfläche mit `menu` öffnet ihr Menü beim Tippen (`arbeit/APD-149 Recherche.md`). Eine graue Zeile unten im Menü (L-2) kennt Apple so nicht – die gibt es in der App schon, bleibt als Abweichung.
Quellen: [subtitle](https://developer.apple.com/documentation/uikit/uimenuelement/subtitle), [Build a desktop-class iPad app (WWDC22)](https://developer.apple.com/videos/play/wwdc2022/10070/).

**Bleibt in diesem Schritt auf dem alten Weg** (läuft seit 5.14.0 schon über den Stapel): die vier Fenster der App (`openDialog`) und die zwei Sprechblasen (`confirmPop`) – ein eigener Schritt, Kasten ‚Ereignisse‘ nur auf Nachfrage.

---

## 2. Möglichkeiten

**a) (Empfohlen) Ganz in einer Version – AppDesign 5.15.0 mit Reiselogbuch 3.72.0**
- Kann: `commands` schließt L-1 bis L-6 (neue Eigenschaften der Bean, im Katalog vorgeführt); die App baut Kopfzeile, Seitenleiste, gesperrte Seite und Vorschau aus Befehlen, alle vier Menüs (Mehr, Teilen, Mehr der Seitenleiste, Kontextmenü mit Wischen) kommen aus denselben Befehlen; Teilen als laufende Aktion auf dem Stapel mit Meldung `from` – in der App (**RLB-137**), im Abgleichbericht › Teilen und bei ‚Messung beenden und teilen‘ (AppDesign). `sourcehighlight.sourceItem` und `refresh` entfallen in der App bis auf die Fenster. Dazu APD-177 in die Zusammenarbeit (3.28.0).
- Einbau: AD-Bean `commands` (neue Eigenschaften `subtitle`, `note`, Einträge aus Beans, Gruppen und Stile in `toolbar`, `align`, Kennungen), AD-Bean `presentation` unverändert; `index.html` großer Umbau der Kopfzeilen und Menüs, Aussehen und Verhalten bleiben gleich.
- Neue Testfälle (automatisch): rund 20 (Schätzung) – in `presentation.mjs` (Bean am Katalog), `ablauf-markierung-menues.mjs` (S-22 mit nachgebildetem Teilen-Menü, RLB-137/T-1 bis T-4, T-6), `ablauf-abgleich.mjs` (T-5); die Kennungen bleiben, die vorhandenen Prüfungen laufen weiter.
- Voller Prüflauf: rund +5 min (Schätzung, heute rund 130 min).
- Umsetzung: Hilfsagent (0 Nr. 30) – über 3 Dateien, deutlich über 30 min.

**b) Zwei Versionen – erst der Stapel, dann die Befehle**
- 1.: AppDesign 5.15.0 mit Reiselogbuch 3.72.0 – Teilen als laufende Aktion an allen drei Stellen (RLB-137) und APD-177; `commands` noch unverändert. 2.: Reiselogbuch 3.73.0 mit AppDesign 5.16.0 – `commands` mit L-1 bis L-6, die App auf Befehle (APD-142).
- Kann: P-142/4 ist früher behoben, jede Version kleiner. Ähnelt der in 0050 abgelehnten Möglichkeit c (dort nur die App).
- Neue Testfälle: wie a, verteilt; zwei volle Prüfläufe (je rund 130 min).

**c) Klein – Menüs aus Befehlen, Kopfzeile bleibt von der App**
- Kann: `commands` bekommt nur L-1 und L-2; die App behält ihre Schaltflächen und öffnet die Menüs über `p.present('menu', …)` mit Befehlen; Mehr der Seitenleiste bleibt auf `openMenu` (L-3 fehlt); Teilen wie a.
- Nachteil: APD-142 ‚Schaltfläche hält ihr Menü‘ ist nicht gelöst, zwei Welten bleiben in der App.
- Neue Testfälle: rund 12, Prüflauf rund +3 min (Schätzung).

**Wirkung (0 Nr. 31):** a – Qualität am höchsten (ein Weg für die ganze Kopfzeile, Bean einmal am Katalog geprüft), Token mittel, Zeit ein Prüflauf · b – Qualität gleich, Token und Zeit höher (zwei Bauten) · c – Qualität geringer (zwei Welten), Token und Zeit am wenigsten.

**Nach deiner Wahl:** Schnittstelle der neuen Eigenschaften mit Testfall-Liste (0 Nr. 1) – Aussehen und Verhalten bleiben gleich, daher statt eines Musters die Schnittstelle zum Bestätigen –, dann Wortlaut (Liste 15, Zeile `commands`; 0 Nr. 25 für APD-177 ist schon freigegeben) und Bau-Frage.

---

## 3. Zwei Kleinigkeiten fürs Backlog (0 Nr. 24)

- **`lagebild.mjs`** schneidet unter ‚Auffälligkeiten‘ die Zeile ‚⚠ Offener Usertest …‘ nach dem Doppelpunkt ab (im Abschnitt ‚Offene Usertests‘ vollständig). Empfehlung: Priorität 3 – das Lagebild nennt den Usertest an anderer Stelle vollständig.
- **`ALTE_NAMEN`** in `tests/schnittstelle.mjs` nennt veraltete Ziele (`appearanceMenuItem` → `AD.appearance.menuItem`, `scrollRowHtml` → `AD.segmentedcontrol.html` mit `row`). Empfehlung: Priorität 3, mit dem nächsten Bau (passt zu a).
