# APD-149 Stufe 1 (a+) – Schnittstelle, Testfall-Liste, Wortlaut, Bau-Frage (Sitzung AppDesign 0052)

**Stand 19.12.2026** · Vorarbeit nach APD-179 · sofort vorgelegt, weil die Bau-Frage den offenen Usertest P-142/4 behebt. Nichts gebaut.

## Lagebild (kurz)

| Teil | Stand |
|---|---|
| Reiselogbuch | **3.71.0** (Fassung 5.14.0), `main` `6a1f658` |
| AppDesign | **5.14.0**, `main` `facf565`, Pages-Lauf ‚success‘ |
| Zusammenarbeit · `CLAUDE.md` | 3.27.0 (APD-177, APD-179 freigegeben, kommen mit 3.28.0) · AppDesign 2.18.0, Reiselogbuch 3.13.0 |
| Nächste Version | AppDesign: 2 Punkte bereit (APD-179, APD-177) · Reiselogbuch: keiner |
| Backlog-Spitze (Prio 1) | APD-135, APD-136, APD-142, APD-147, **APD-149** · Reiselogbuch **RLB-137** |
| Modell, Aufwand | `claude-opus-5-5`, hoch (eingestellt = tatsächlich, 53 von 53), kein Rückfall, `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt |
| Autocompact | an, 92 % (Umgebung), Fenster 400.000; `get_session` nennt keine Schwelle → Arbeitsgrenze **330.000** |
| Nutzungsgrenze | Fünf-Stunden-Grenze, ‚allowed‘, Rücksetzung 19.12.2026 20:40 MEZ |
| Sitzungskette | `lineage depth 6, limit 8` – selbst starten kann ich vermutlich noch 0053 und 0054 (Vermutung: ob `limit` 8 selbst noch erlaubt ist, steht nicht im Ergebnis) |

**Offener Usertest (vollständig):** **P-142** (Reiselogbuch 3.71.0 mit AppDesign 5.14.0 – Menüs, Fenster, Sprechblasen und Meldungen über einen Stapel, APD-149 Schritt 1): P-142/0 Version prüfen, P-142/1 Mehr-Menü der Seitenleiste (iPad), P-142/2 Fenster aus dem Menü (iPad und iPhone), P-142/3 Kontextmenü an einem Reiselogbuch (iPad), P-142/4 Meldung nach dem Teilen (iPad), P-142/5 Messmodus über die Versionszeile (iPhone) – jeweils ‚wie vorher‘; Schritte im CHANGELOG 3.71.0. **Rückmeldung:** /0 bis /3 und /5 ok, **/4 nicht ok** → RLB-137, wird mit dieser Stufe behoben und im neuen Usertest noch einmal geprüft.

Quellen: `lagebild.mjs 0052`, `get_session`, `backlog.mjs`.

---

## 1. Befund beim Lesen des Codes (neu gegenüber 0051)

- **L-1 und L-2 sind halb da:** `menuHtml` zeichnet `sub` (Untertitel) und `{ note }` (graue Zeile) schon – nur `commands` reicht sie nicht durch.
- **L-8 `wide` ist schon da:** `present('sheet', …, { wide })` gibt es an `openDialogInner` weiter; es fehlt nur in Liste 15 und im Katalog.
- **L-9 ist unnötig:** Der globale Haken `onDialogOpen` beendet in der App nur das automatische Speichern des Tag- bzw. Fazit-Fensters. Das deckt das Ereignis `dismiss` des Griffs ab (auch beim Blättern, `reason: 'replaced'`). **Empfehlung: kein neues Ereignis.** `onDialogOpen` bleibt in `ui.js` für den alten Weg.
- **Neue Lücke L-10:** Auf dem neuen Weg schließt x ein geändertes Fenster **ohne Frage**, wenn die App nur `dirty` und kein `shouldDismiss` gibt (der alte Weg fragt von selbst). Die Vorführung schreibt die Frage von Hand.
- **Neue Lücke L-11:** Die App braucht beim Schließen ‚Häkchen oder Abbrechen‘ (heute `AD.dlg.onclose` mit `AD.dlg.returnValue`); `dismiss` nennt nur `reason`.
- **Durchlass:** Das Reiselogbuch hat heute **keine** Kopfzeile mit `data-ad-toolbar` – bei offenem Mehr braucht Teilen zwei Tipps. Mit `commands.toolbar` wirkt es beim ersten Tipp (J-3) – **sichtbar neu** in der App.
- **Sprechblase:** Auf dem neuen Weg bekommt die Schaltfläche einer Sprechblase `aria-expanded` (alter Weg nicht) – nur VoiceOver merkt es; ich nehme den Weg des Katalogs.

## 2. Schnittstelle (neue Eigenschaften)

**AD-Bean `commands`**

| Nr. | Neu | So |
|---|---|---|
| L-1 | Untertitel | Befehl `{ …, subtitle }` oder aus `validate` → `{ subtitle }` (z. B. ‚Letztes Backup …‘); im Menü grau unter dem Namen, im Kontextmenü und beim Wischen nicht. Vorbild `UIMenuElement.subtitle` |
| L-2, L-3 | Einträge anderer Beans, graue Zeile | ein Eintrag einer Menügruppe darf `{ items: (ctx, place) => [...] }` sein – fertige Einträge im Format von `openMenu`: `backup.menuItems`, `appearance.menuItem`, `searchMenuItems`, `measureMenuItems`, `application.versionItem`, `storage.noteItem`, `recentlydeleted.actions`, oder `['line', { note }]`. Damit braucht die graue Zeile keine eigene Eigenschaft |
| L-4 | Gruppe, Text, hervorgehoben | `toolbar(element, entries, { label })`: Eintrag = Kennung · **Feld = Gruppe in einer Kapsel** (`.grp`, Vorbild `UIBarButtonItemGroup`) · `{ command, id, title, prominent, align }` – `title`: Icon und Name als Text (‚PDF‘), `prominent`: blau gefüllt (Teilen, Vorbild `UIBarButtonItem.Style.prominent`) |
| L-5 | Ausrichtung | `align: 'left'` am Eintrag einer Menü-Schaltfläche (Mehr der Seitenleiste); ohne: rechts wie heute. Ausdrücklich statt automatisch, damit am iPhone nichts wandert |
| L-6 | Kennungen | `id` am Eintrag (`shareBtn`, `mainMore`, `sideMore`, `newTrip`, `pdfBtn`, `prvShare`, `prvPdf`) – die Prüfungen nennen sie weiter |

**AD-Bean `presentation`**

| Nr. | Neu | So |
|---|---|---|
| L-7 | Inhalt ersetzen | Griff `replace(content, { command, sourceItem, dirty, shouldDismiss })`: neuer Inhalt im offenen Fenster, ohne Gleiten, Abdunkelung bleibt (Blättern zum Vortag bzw. nächsten Tag); die Hörer des alten Inhalts bekommen `dismiss` mit `reason: 'replaced'`, der Griff bleibt offen, die Quelle folgt den neuen Angaben |
| L-8 | breit | `wide` – vorhanden, nur in Liste 15 und Katalog nachgetragen |
| L-10 | Standardfrage | Fenster mit `dirty` und ohne `shouldDismiss`: x, Escape, ⌘. und Ziehen nach unten fragen mit Änderungen ‚Die Änderungen in diesem Fenster gehen verloren.‘ (‚Änderungen verwerfen‘ · ‚Weiter bearbeiten‘) als Sprechblase am x – wie der alte Weg |
| L-11 | Ergebnis | `dismiss` eines Fensters nennt `returnValue` (‚ok‘ beim Häkchen, sonst leer bzw. ‚cancel‘) – Name von `HTMLDialogElement.returnValue` |
| L-12 | Element | Griff `el` auch beim Fenster (das Dialog-Element) – die App braucht `AD.dlg` nicht mehr |

**Reiselogbuch (`index.html`):** Befehle `trip.add`, `trip.settings`, `trip.lock`, `trip.unlock`, `trip.delete` (rot), `view.allDays`, `view.recordedDays` (Häkchen), `output.preview`, `output.html`, `output.pdf` (je mit Untertitel), `output.share`; Menüs `more`, `output` (mit grauer Zeile), `side.more` (Lieferanten der Beans), `trip.row` (Kontextmenü und Wischen, ‚Zuletzt gelöscht‘ über `recentlydeleted.actions`). Kopfzeilen der Hauptansicht, der gesperrten Seite (iPad und iPhone), der Seitenleiste und der Vorschau über `toolbar`; die 4 Fenster und 2 Sprechblasen über `present`; Teilen als laufende Aktion (Teilen-Menü direkt im Antippen wie `backup.create`), Meldung danach mit `from`. In `index.html` kommen `openMenu`, `openDialog`, `confirmPop`, `AD.inform`, `sourcehighlight`, `onDialogOpen`, `dlg.onclose` und `dlgDirty` nicht mehr vor. **AppDesign:** Abgleichbericht › Teilen und ‚Messung beenden und teilen‘ ebenso als laufende Aktion. Aussehen bleibt gleich; neu ist nur der Durchlass (oben).

## 3. Testfall-Liste (0 Nr. 1)

Teilen-Menü nachgebildet (`navigator.canShare`/`navigator.share` per `addInitScript`, offen bis ‚gesichert‘ bzw. ‚abgebrochen‘). Nach jeder Handlung gelten die Grundregeln. iPad quer, wo nichts anderes steht.

**Bean am Katalog – `tests/presentation.mjs`** (Vorführung erweitert; rot gegen 5.14.0)

| Nr. | Handlung | Erwartet |
|---|---|---|
| S-26 | Menü mit Befehl mit `subtitle` (fest und aus `validate`) | grau unter dem Namen, `aria-describedby`; im Kontextmenü und beim Wischen ohne |
| S-27 | Menü mit Lieferant `{ items }` (Darstellung, Schalter, graue Zeile, Versionszeile) | Einträge unverändert; Untermenü und Schalter wirken; langes Drücken auf die Versionszeile schaltet den Messmodus frei; nach `line` kein zusätzlicher Abstand |
| S-28 | Kopfzeile mit Gruppe, `title`, `prominent`, `id` | eine Kapsel `.grp`, ‚PDF‘ mit Icon und Text, Teilen gefüllt, ids gesetzt; nach `revalidate` dieselben ids, Fokus bleibt |
| S-29 | Menü-Schaltfläche mit `align: 'left'` | Menü links bündig an der Schaltfläche; ohne `align` rechts |
| S-30 | Mehr offen, Teilen in derselben Gruppe antippen | ein Tipp: Mehr zu, Ausgabe offen (Durchlass in der Gruppe) |
| S-31 | Fenster offen, `replace` | kein Gleiten, Abdunkelung bleibt, alter Hörer `reason 'replaced'`, Griff offen, neue Quelle getönt, Inhalt oben |
| S-32 | Fenster mit `dirty` ohne `shouldDismiss`: x, Escape, Ziehen – mit und ohne Änderung | mit Änderung Standardfrage am x (‚Weiter bearbeiten‘ bleibt offen, ‚verwerfen‘ schließt); ohne Änderung sofort zu |
| S-33 | Häkchen bzw. x | `dismiss` mit `returnValue 'ok'` bzw. leer/‚cancel‘ |
| S-34 | `wide` auf dem neuen Weg | Fenster breit (wie `openDialog(…, true)`) |

**Reiselogbuch und AppDesign im Ablauf**

| Nr. | Prüfung | Handlung | Erwartet |
|---|---|---|---|
| T-1 | `ablauf-markierung-menues` (S-22) | Teilen › ‚HTML‘, Teilen-Menü offen, dann ‚gesichert‘ | während des Teilen-Menüs App-Menü zu, Teilen getönt, Stapel `activity`; Meldung ‚Ausgabe V…‘ getönt; danach frei. **Rot gegen 3.71.0** |
| T-2 | dto. | wie T-1, abgebrochen | getönt bis nach der Meldung, danach frei |
| T-3 | dto. | Vorschau › ‚Teilen‘ mit Teilen-Menü | ‚Teilen‘ der Vorschau getönt, Teilen der Kopfzeile bleibt (Quelle der Vorschau); danach wie beim Öffnen |
| T-4 | dto. | iPhone hoch: Teilen › ‚HTML‘ | wie T-1 |
| T-5 | `ablauf-abgleich` | iPhone hoch: Abgleichbericht › Teilen mit Teilen-Menü | getönt während Teilen-Menü und Meldung, danach frei |
| T-6 | `ablauf-markierung-menues` | Teilen › ‚HTML‘ | `navigator.share` läuft im selben Antippen |
| T-7 | `ablauf.mjs` (AppDesign, Messmodus) | ‚Messung beenden und teilen‘ mit Teilen-Menü | ‚…‘ getönt bis zum Ende |
| T-8 | `ablauf-markierung-menues` | Mehr offen, Teilen antippen (iPad und iPhone) | ein Tipp: Mehr zu, Teilen-Menü offen (Durchlass, neu in der App) |
| T-9 | dto. | Mehr, Teilen-Menü, Mehr der Seitenleiste, Kontextmenü, Wischen – normal, gesperrt, ‚Zuletzt gelöscht‘ | Einträge, Reihenfolge, Häkchen, Untertitel, graue Zeile, Rot zuletzt wie in 3.71.0; Mehr der Seitenleiste links bündig |
| T-10 | `ablauf-fenster` | Tag, Fazit, Einstellen (aus Mehr und aus der Liste), Vorschau | Quelle getönt aus Befehl bzw. Zeile, auch nach `render`; Fokus danach zurück |
| T-11 | dto. | Tag-Fenster: Vortag / nächster Tag | `replace`: kein Gleiten, Quelle wandert zur neuen Zeile, Autospeichern des vorigen Tages endet, gespeichert wie bisher |
| T-12 | dto. | Fenster ändern, dann x / Häkchen / Escape | x und Escape fragen (Standardfrage); Häkchen speichert, Abbrechen stellt wieder her |
| T-13 | `ablauf-markierung-menues` | Smiley entfernen bzw. Smileys zurücksetzen | Sprechblase über `present`, Schaltfläche getönt, Ergebnis wie bisher |
| T-14 | dto. | PDF: gesperrte Seite und Vorschau | `#pdfBtn` bzw. `#prvPdf` getönt bis die Meldung zu ist; Quelle der Vorschau bleibt |
| T-15 | `schnittstelle-regeln` | `index.html` lesen | keine alten Wege (Liste oben) |
| T-16 | `tests/schnittstelle.mjs` (APD-178) | `ALTE_NAMEN` | Ziele `AD.appearance.menuItem` und `AD.segmentedcontrol.html` mit `row` |
| T-17 | `tests/messung.mjs` (APD-179) | Arbeitsgrenze aus `CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` und Fenster | ‚⚠ Übergabe fällig‘ ab 90 % der Schwelle, höchstens 500.000; ohne Angaben 500.000; Gegenprobe |

Die vorhandenen Prüfungen der Kopfzeilen, Menüs und Fenster bleiben unverändert grün (Aussehen gleich). **Zahl:** 9 + 17 Fälle, fast alle als Erweiterung vorhandener Prüfungen; voller Prüflauf etwa **+8 min** (Schätzung, heute rund 130 min).

**Testfälle (User) für den nächsten Usertest (Entwurf):** /0 Version prüfen · /1 P-142/4 noch einmal: Teilen › ‚HTML‘, Teilen bleibt blau, solange ‚In Dateien sichern‘ offen ist (iPad) · /2 Abgleichbericht › Teilen (iPhone) · /3 Mehr offen, Teilen antippen – ein Tipp genügt (iPad) · /4 Tag-Fenster blättern – wie vorher (iPad und iPhone) · /5 Fenster ändern und x – es fragt wie vorher (iPhone).

## 4. Wortlaut-Entwurf (0 Nr. 29) – Designrichtlinie 15, Liste der AD-Beans

**Zeile `presentation`, Spalte Methoden – alt:**
> `present(kind, content, { command, sourceItem, from, shouldDismiss, dirty, align })` · `dismiss(handle, { reason })` · `refresh()`

**neu:**
> `present(kind, content, { command, sourceItem, from, shouldDismiss, dirty, wide, align })` (Griff `{ kind, command, el, open, result, replace(content, opts), dismiss(), on('dismiss') }`; **`replace` gibt dem offenen Fenster neuen Inhalt ohne Gleiten; ein Fenster mit `dirty` ohne `shouldDismiss` fragt beim Schließen mit Änderungen von selbst; `dismiss` nennt `reason`, beim Fenster auch `returnValue`**) · `dismiss(handle, { reason })` · `refresh()`

**Zeile `commands`, Spalte Methoden – alt:**
> `add(command)` · `menu(id, children, { label, icon })` · `execute(id, ctx)` · `validate(id, ctx)` · `revalidate(id)` · `items(id, { place, ctx })` · `toolbar(element, ids, { label })`

**neu:**
> `add(command)` (**Befehl `{ id, label, icon, subtitle, shortTitle, role, validate, execute }`**) · `menu(id, children, { label, icon })` (**ein Eintrag einer Gruppe auch `{ items: (ctx, place) => [...] }` – fertige Einträge anderer Beans oder eine graue Zeile**) · `execute(id, ctx)` · `validate(id, ctx)` · `revalidate(id)` · `items(id, { place, ctx })` · `toolbar(element, entries, { label })` (**Eintrag: Kennung, Feld = Gruppe in einer Kapsel, oder `{ command, id, title, prominent, align }`**)

Katalog (`katalog/presentation.js`) zieht dieselben Angaben nach (`checkBeans`). **Zusammenarbeit 3.28.0:** APD-177 (0 Nr. 25) und APD-179 (0 Nr. 12, 13, 25, 28, 2.2, 2.5) mit dem schon freigegebenen Wortlaut (`arbeit/APD-177 0050 …`, `arbeit/APD-179 0051 …`). **Nur genannt:** Designrichtlinie 3 (R-3.3) sagt noch ‚Technisch `setOpener(selector)`‘ – Änderung nur mit deinem Ja, nicht in dieser Version.

## 5. Bau-Frage (0 Nr. 21)

**Soll ich AppDesign 5.15.0 mit Reiselogbuch 3.72.0 erstellen – APD-149 Stufe 1 (a+, behebt RLB-137 / P-142/4), APD-177, APD-179 mit `messung.mjs`, APD-178 (Prüflauf Stufe voll)?**

- **AD-Bean:** `commands` (neue Eigenschaften L-1 bis L-6), `presentation` (neue Eigenschaften L-7, L-10 bis L-12; `wide` nachgetragen).
- **Umsetzung: Hilfsagent** (0 Nr. 30) – rund 12 Dateien (`v5/ui.js`, `katalog/presentation.js`, `tests/presentation.mjs`, `tests/ablauf.mjs`, `tests/schnittstelle.mjs`, `werkzeug/messung.mjs`, `tests/messung.mjs`, `index.html`, `ablauf-markierung-menues`, `ablauf-abgleich`, `ablauf-fenster`, `schnittstelle-regeln`), deutlich über 30 min (Schätzung 3–4 h ohne Prüflauf); Stand-Datei und Push nach jedem Teilschritt. Ich schreibe CHANGELOG, Backlog, Liste 15 und Zusammenarbeit und starte `los`.
- **Stufe voll** (Code in `ui.js` und `index.html`): etwa 140 min.
- **Vorprüfungen vor `los`:**
  - **a) voll (Empfohlen)** – S-26 bis S-34 rot gegen 5.14.0, T-1 rot gegen 3.71.0, nach der Änderung die betroffenen Prüfungen in Chromium und WebKit, Gegenproben: etwa 45 min. Grund: großer Umbau der Kopfzeilen und Fenster – ein roter voller Lauf kostet mehr (140 min plus Neustart).
  - b) knapp – nur T-1 rot gegen 3.71.0 in Chromium: etwa 5 min
  - c) keine
- **Kontext:** Hauptsitzung jetzt rund 225.000; mit Hilfsagent und `los` voraussichtlich unter der Arbeitsgrenze 330.000 (Schätzung). Die selbständigen Themen (APD-173 … APD-176) kommen danach in 0053 – reicht der Kontext vor `los` nicht, übergebe ich vorher (APD-179).

**Wirkung (0 Nr. 31):** Qualität am höchsten (ein Weg in der App, keine Tönung von Hand, Bean einmal am Katalog geprüft) · Token: Hilfsagent mit eigenem Kontext · Zeit: ein Bau statt zwei.
