# Berichte der Hilfsagenten – Bau v5/ (Sitzung AppDesign 0011)

Wörtlich gesichert aus der Sitzungsniederschrift (Container), weil die Hauptsitzung sie für CHANGELOG, Testfälle und den Bericht nach 0 Nr. 11 braucht.
Die Punkte unter ‚Offen‘ entscheidet bzw. meldet die Hauptsitzung im Bericht. Weitere Berichte (Auftrag 3, 4) kommen hier dazu.

## Bericht Auftrag 1 – APD-145 (Namensraum `AD`, englische Namen, `v5/`)

*Eingegangen 2026-11-28 14:02 UTC*

Fertig. Es gibt keine offenen Änderungen gegenüber dem Zwischenstand-Commit der Hauptsitzung (8a2558e bzw. 185a25a). Beide Arbeitsbäume sind sauber.

**1. Geändert**
- **`v5/ui.js`:** Der ganze Code steht jetzt ohne Neueinrückung in `const AD = (() => { … return Object.seal({…}) })();`, global ist nur noch `AD`.
  - `AD` hat für jeden Namen der Liste einen Getter. Für Funktionen und `let`-Werte gibt es zusätzlich einen Setter, damit `AD.dlgDirty = …`, das Ersetzen von `AD.shareFiles`/`AD.confirmPop` und `AD.netState` innen wirken.
  - Die 23 + 15 Namen sind nach Tabelle 2.2 umbenannt, mit Scope-Analyse (acorn/eslint-scope im Notizordner).
  - Die Schlüssel sind umbenannt (`contentUnavailableHtml`, `announce`, `navRegister`, `measure*`, `scrollView`, `longPress`).
  - Kommentare tragen die neuen Namen. Die innere Bindung `halten` heißt jetzt `fieldHold`.
- **`v5/schnittstelle.json`:** Teil `app` 71 Namen, Teil `pruefungen` 25 Namen.
- **Nutzer umgestellt per Skript, danach Restfälle von Hand:**
  - Reiselogbuch: `index.html` (325 Stellen) und 41 Prüfdateien.
  - AppDesign: `vorlage/index.html` (161), `katalog/index.html` und `katalog/*.js`, 8 Prüfdateien.
  - Zeichenketten mit Browser-Code sind nachgezogen (`AD.measurement?.an`, Mindestseite `AD.createSync`). `window.aufzaehlung` heißt jetzt `AD.listHtml`. In `ablauf.mjs` steht `window.scrollBy` jetzt ausdrücklich.
- **Prüfungen auf den Arbeitsstand:** `arbeitsOrdner()` in `pruefseite.mjs`, `katalog.mjs`, `doku.mjs` (inkl. `checkBegriffe`/`checkBeans`) und `schnittstelle.mjs`. Die Routen in `ablauf.mjs` treffen jetzt `v\d+`.
- **`version.mjs`:** Die „ältere ui.js“ wird jetzt mit `AD_VERSION = '0.0.0'` simuliert statt durch Löschen der Zeile.
- **Gegenproben:** Ein Skript hat alle Zeichenketten und Regex der Prüfdateien gegen 4.71.1 und `v5/` verglichen. Nur eine Stelle musste nachgezogen werden: `leer` in `pruefseite.mjs`. Das Ersetzen `leer(` → `blank(` habe ich vorsorglich auch gemacht.
- **`tests/schnittstelle.mjs` neu (APD-145/T-1 bis T-7, Wortlaut 2.1):**
  - APD-145/T-1 und T-2 laufen im Browser. Die App-Hülle `schnittstelle-regeln.mjs` übergibt jetzt den Browser.
  - Im Zerleger gibt es neu die Option `woerter(…, { ad, schluessel })`.
  - `lauf.mjs` kennt `--gegenprobe schnittstelle` mit den Fällen global, fehlt, ohneAD, englisch.
- **APD-145/T-8 neu:** `checkSpeicherAlt` (`start.mjs`) und `checkBackupAlt` (`backup.mjs`). Die Vorlage `ReiseLogBuch/tests/alt-3.59.3.json` ist mit 3.59.3 und 4.71.1 erzeugt und enthält nur erfundene Daten. Aufgerufen wird beides in `start-regeln` und `backup-regeln`.
- **Richtlinien:**
  - Wortlaut 2.1 eingetragen (mit 4.71.1): R-1.14, R-1.13, 14 an vier Stellen, 15, R-10.3, R-10.9. Alte Namen ersetzt.
  - In der Liste 15 und im Katalog heißt das Anlegen jetzt `AD.create…`.
  - `README.md` mit Dateitabelle `v5/` und `v4/` = 4.71.1, `tests/README.md` nachgezogen.
  - `CLAUDE.md` auf 2.15.0 mit den zwei Sätzen.
- **`arbeit/APD-145 0011 Namen.md`:** vollständige Namensliste für das CHANGELOG.

**2. Geprüft**
- `lauf-selbsttest`: grün (0:41).
- Lauf 1 (`--nur` version-, schnittstelle-, start-, backup-regeln, bean-katalog, bausteine-pruefseite mit allen 10 Teilen, text-regeln), Chromium und WebKit: 31 von 31 grün in 11:16.
- Lauf 2 (schnittstelle-, start-, backup-regeln, ablauf-bedienung, -navigation mit 3 Teilen, -fenster mit 3 Teilen, -suche-menue, -zuletzt-geloescht, -wischen mit 3 Teilen), Chromium und WebKit: 29 von 29 grün in 20:22. Die längsten Läufe waren ablauf-wischen iPad (6:01 / 6:40) und ablauf-navigation (4:12 / 4:26).
- `doku-regeln`: 3 Fehler, alle im Bereich der Hauptsitzung: CHANGELOG /0, Zeile 5.0.0 in der Versionsgeschichte der Designrichtlinie, Zeile 2.15.0 in `CLAUDE Versionsgeschichte.md`.
- `--gegenprobe schnittstelle`: alle 4 Läufe rot mit der passenden Meldung (global → APD-145/T-1, fehlt → T-2, ohneAD → T-3, englisch → T-6).
- Rot gegen alt (`fassung/4.71.1` mit Reiselogbuch 3.59.3): APD-145/T-1 1, T-2 1, T-3 256, T-4 102, T-6 33, T-7 429 Meldungen.
- APD-145/T-8 mit verfälschter Vorlage: alle 3 Meldungen rot; mit der echten Vorlage grün.

**3. Für das CHANGELOG**
- APD-145/T-1 bis T-7: `checkSchnittstelle` (T-4 zusätzlich `pruefseite.mjs`, T-7 zusätzlich `checkBegriffe` für `v5/`).
- APD-145/T-8: `checkSpeicherAlt` (`start.mjs`) und `checkBackupAlt` (`backup.mjs`).
- APD-145/T-9, T-10: `version.mjs` (schon vorhanden).
- APD-145/T-11: `katalog.mjs`, `pruefseite.mjs`.
- APD-145/T-12: `veroeffentlichen-selbsttest.mjs` (Kopie 1b).
- APD-145/T-13: Prüflauf voll (`los`).
- Namen alt → neu: `arbeit/APD-145 0011 Namen.md`.
- AD-Bean: keine neue; alle Beans bekommen Anlegen unter `AD` (`AD.createSync` …), Katalog und Liste 15 ziehen mit (R-1.13).

**4. Offen und von der Hauptsitzung zu entscheiden**
- **Bean-Exemplare umbenannt:** `adAlert` → `alert` und `adSourcehighlight` → `sourcehighlight`. Sonst wäre das Beispiel `AD.alert` im freigegebenen R-1.14 falsch.
- **Zwei Namen neu im Teil `pruefungen`:** `ICONS` und `popoverMargins` (vorher `rand12`). AppDesign-Prüfungen nutzen sie, und APD-145/T-5 prüft jetzt auch die Prüfdateien von AppDesign.
- **`halten` entfällt als Name:** Es war nur ein Schlüssel im Menüeintrag und heißt jetzt `{ longPress: true }`.
- **Entwurf nicht mehr geladen:** `katalog/index.html` lädt `katalog/entwurf/presentation-commands.js` nicht mehr. Er braucht etwa 30 innere Namen und ersetzt Funktionen über `window`; das geht im Namensraum nicht mehr. Die alten Namen sind darin schon ersetzt; Auftrag 2 baut die Beans in `v5/`.
- **Katalog-Demo `alert`:** `katalog/alert.js` baut den Dateinamen jetzt selbst, weil `fileNameHtml` innen ist.
- **Tote Gegenproben:** `PRUEF_V=alt` in `ablauf-feld-cursor.mjs` und `regeln-ablauf.mjs` treffen nur Apps auf `fassung/4.57.0` und laufen mit dem Namensraum ohnehin nicht. Ich habe nur den Nachbau der Aufzählung entfernt.
- **Bewusst unverändert:** CSS-Klassen und ids (`.rolle`, `.leer`, `.note.halten`, `--platz`, `.beruehrt`), innere Schlüssel wie `messPlatz`, `schalter` und die Felder von `AD.measurement` sowie deutsche Optionsschlüssel englischer Namen (`choosePop({ feld })`, `onLongPress({ entfernen })`). `design.css` erreicht keine JS-Namen.
- **APD-145/T-1 nur in Chromium:** Die Vorlauf-Prüfung läuft nur im ersten Browser. Einzeln in WebKit ist sie grün.
- **Für Auftrag 2 bis 4:** Prüfungen nutzen jetzt `AD.<Name>`; der Block `AD` am Ende von `ui.js` muss jeden neuen Listennamen enthalten (eine Zeile je Name, APD-145/T-2).

**5. `fassung` zuletzt gelaufen:** ja, als letzter Schritt. Danach hat sich in AppDesign nichts mehr geändert.

## Bericht Auftrag 2 – APD-149 (Beans `commands`, `presentation`; APD-149/J-1, J-5, J-7)

*Eingegangen 2026-11-28 14:56 UTC*

**1. Geändert**
- `v5/ui.js`: Ich habe zwei neue Abschnitte vor ‚Messmodus‘ eingefügt: ‚AD-Bean presentation‘ (`createPresentation`, Exemplar `presentation`) und ‚AD-Bean commands‘ (`createCommands`). Sie folgen dem Entwurf, mit englischen inneren Namen. Ohne Weiche bzw. Code von APD-151 und ohne Prüf-Haken im Code; die Gegenproben laufen über Textersetzung. In den Getter-Block kamen `createCommands`, `createPresentation` und `presentation`. Neu ist `dismissPresented()` am Anfang von `navPush` und `navPop` (APD-149/J-7/S-17). Die bestehenden Fenster und Menüs sind unverändert.
- `v5/design.css`: neue Regel `.ad-commands-toolbar`.
- `v5/schnittstelle.json` (Teil `app`): `createCommands`, `createPresentation`, `presentation`.
- `katalog/presentation.js` und `katalog/commands.js` sind neu (gemeinsame Vorführung `presentationDemo`, für Prüfungen `window.__catalogCommands`). `katalog/index.html` lädt beide; den Kommentar zum Platz für Entwürfe habe ich angepasst. `katalog/entwurf/presentation-commands.js` ist gelöscht (nicht im Index).
- Designrichtlinie:
  - Liste 15 um `presentation` und `commands` ergänzt.
  - APD-149/J-1: neuer Punkt in 14, Satz in R-1.13 und Spalte Prüfung.
  - APD-149/J-5: R-1.4 (Regeltext und Prüfung, mit Dateiname `presentation.mjs`) und 15.6.
- `tests/doku.mjs`:
  - `checkKatalog` → neu `checkDrafts` (APD-149/J-1, Punkte 1–6), Gegenprobe `beans:entwurf`. Gibt es keinen Entwurf, schleust sie einen ein.
  - W-95 erkennt jetzt Anlegen ohne ersten Parameter (`createCommands({ presentation, context })`).
- `tests/hig.mjs` (R-1.4): Durchlass über `[data-ad-toolbar]` nach J-5.
- `tests/presentation.mjs` ist neu:
  - APD-149/S-1 bis S-18 und L-1 bis L-4 am Katalog über den eigenen Ursprung `http://katalog.test/`, Grundregeln nach jedem Schritt.
  - APD-149/S-17 läuft am iPad und am iPhone hoch, mit `navPush` und `navPop`, Menü und Sprechblase.
  - Gegenproben-Tabelle `GEGENPROBEN_PRESENTATION`: `ableitung`, `freigabe`, `navPop`, `durchlass`.
- `tests/katalog.mjs`: neuer Teil `presentation`. `tests/lauf.mjs`: neu `--gegenprobe presentation`. `tests/README.md` ergänzt.
- Reiselogbuch: `tests/bean-katalog.mjs` reicht `PRUEF_TEIL` weiter. `tests/alle.mjs` hat `bean-katalog` mit den Teilen `''` und `presentation`. In `tests/README.md` habe ich nebenbei auch `v4/` → `v5/` korrigiert.

**2. Geprüft** (nach `fassung`)
- `presentation.mjs` direkt: Chromium grün (1:05), WebKit grün.
- App `alle.mjs --nur schnittstelle-regeln,bean-katalog,bausteine-pruefseite,ablauf-navigation`: alle 31 Läufe grün in 14:41. Darin:
  - `bean-katalog` 1:31 / 1:37;
  - `bean-katalog (presentation)` 1:05 / 1:11;
  - `ablauf-navigation` mit 3 Teilen ≈ 4:10–4:29;
  - alle 10 Teile von `bausteine-pruefseite`.
- `hig` im Hintergrund: 16/16 grün in 14:59, Chromium und WebKit.
- `doku-regeln`: `checkBeans`/`checkKatalog` grün. Nur 3 Fehler sind übrig, und alle liegen bei der Hauptsitzung: /0 im CHANGELOG sowie die Versionsgeschichten der Designrichtlinie und der `CLAUDE.md`. Deshalb lief `doku-regeln` nicht im Vorlauf von `alle.mjs` – sonst bricht der Lauf ab.
- `schnittstelle-regeln` grün.
- Gegenproben:
  - `--gegenprobe presentation`: 8/8 rot mit der passenden Meldung (Chromium und WebKit): APD-149/S-15 `ableitung` → S-1 und S-3 rot, `freigabe` → S-2 und S-3 rot, S-17 `navPop` rot, J-5 `durchlass` → R-1.4 aus `hig` rot.
  - `beans:entwurf`: Punkte 2 und 3 rot. `beans:katalog` bleibt rot.
  - Probe `checkDrafts` mit einer erfundenen Entwurfsdatei: Punkte 2, 3, 4 und 6 melden sich.
- Rot gegen alt: Der Durchlass-Teil von R-1.4 (APD-149/S-5 bzw. S-1) ist mit dem alten `hig.mjs` rot (‚#app nicht gesperrt‘), mit dem neuen grün. Gegen 4.71.1 lassen sich die S-Fälle nicht starten, weil es die Beans dort nicht gibt.
- `showBean('presentation')` geht in v5 (globale Funktion und `__katalog.showBean`). `#presentation` öffnet am iPhone die Startliste; geprüft in APD-149/S-18 iPhone.

**3. Für das CHANGELOG**
- APD-149/S-1 bis S-16, L-1 bis L-4: `presentation.mjs` (App: `bean-katalog`, Teil `presentation`), iPad quer.
- APD-149/S-10 (geändert nach H-9): `presentation.mjs`.
- APD-149/S-15: Gegenproben `ableitung` und `freigabe` (`--gegenprobe presentation`).
- APD-149/S-17: `presentation.mjs`, iPad (`navPush`) und iPhone hoch (`navPush`, `navPop` mit Menü bzw. Sprechblase); Gegenprobe `navPop`.
- APD-149/S-18: `checkBeans`/`checkKatalog`, `katalog.mjs`, `presentation.mjs` (im Katalog, iPhone-Startliste).
- APD-149/J-1, Punkte 1–7: `checkKatalog`/`checkDrafts` (`doku.mjs`), Gegenprobe `beans:entwurf`.
- APD-149/J-5: `hig.mjs` R-1.4 Durchlass, Gegenprobe `presentation:durchlass`; S-5 in `presentation.mjs`.
- AD-Bean: neu `presentation` (Dienste, `AD.createPresentation(root)`, Exemplar `AD.presentation`) und `commands` (Aktionen und Menüs, `AD.createCommands({ presentation, context })`).

**4. Offen / muss die Hauptsitzung entscheiden**
- **Abweichung im Wortlaut APD-149/J-1:** Dort steht „Er baut auf `v4/` auf“. Ich habe `v5/` eingetragen (Arbeitsstand, analog APD-145). Bitte bestätigen.
- **Ordner `katalog/entwurf/`:** Git kann ihn leer nicht halten. Er entfällt also, bis es wieder einen Entwurf gibt. `checkDrafts` kommt ohne ihn aus. Ich habe keine Platzhalterdatei angelegt.
- **Punkt 5 von APD-149/J-1:** Er prüft in den Fassungen nur deren Code (`ui.js`, `design.css`, `schnittstelle.json`, `vorlage/`), nicht `tests/` und `*.md`. Sonst würde der Wortlaut in der Richtlinie bzw. in `doku.mjs` selbst gemeldet.
- **`arbeit/APD-149/muster-pruefen.mjs` und `entwurf-regeln.mjs`:** Ich habe beide unverändert gelassen; die Teile S und L sind jetzt überholt. Die Fälle M von APD-151 darin braucht Auftrag 3. Den Satz ‚Navigation ist kein Eintrag im Stapel‘ (APD-149/J-7) habe ich nur als Kommentar in `ui.js` eingetragen, nicht in den Grobentwurf.
- **Für Auftrag 3:** Das Gleiten beim Ersetzen (APD-149/H-3) steckt im Fenster-Zweig von `presentation`.
- **Für Auftrag 4 (`checkGegenproben`):** Die neue Tabelle ist `GEGENPROBEN_PRESENTATION` in `tests/presentation.mjs`. Jede Stelle steht genau einmal in `v5/ui.js`; die Prüfung meldet es, wenn nicht.
- **APD-149/S-17 Fokus:** Den Fokus auf den Seitentitel prüfe ich nur am iPhone. Am iPad setzt `navPush` keinen Fokus; daran habe ich nichts geändert.

**5. `fassung`** ist zuletzt gelaufen. Danach hat sich in AppDesign nichts mehr geändert. Ich habe nicht committet. Die Löschung der Entwurfsdatei steht nur im Arbeitsbaum, nicht im Index.

## Bericht Auftrag 3 – APD-151: Fenster am iPhone wie am iPad (alle Fenster in v5/)

*Eingegangen 2026-12-03 14:12 UTC*

**1. Geändert**
- `v5/ui.js`: Der iPad-Weg gilt jetzt ohne Weiche für alle Fenster, auch auf dem iPhone, hoch und quer.
  - Das Fenster steht in der Mitte, so hoch wie sein Inhalt. Die Abdunkelung ist 0,35, die Seite bleibt groß, Antippen der Abdunkelung schließt nicht.
  - Entfernt: `blattOben`, `blattQuer`, die zurückweichende Seite und die Blatt-Ausnahmen in `placeDialogs`, `noetig`, `feldZeigen` und `viewportResized`.
  - Die Stelle ‚Mitte‘ in `placeDialogs` steht genau einmal in `v5/` (für die Gegenprobe APD-151/M-18).
  - Neu `trimDialogSpace()` (APD-151/M-19): Nach dem Schließen der Tastatur fällt der Platz unter dem Inhalt weg.
  - Neu `kbAbstand`: Ist der sichtbare Bereich niedriger als 200 px, endet das Fenster direkt an der Tastatur statt 10 px darüber.
  - `--dlg-max` ist jetzt mindestens 80 statt 200 px. Sonst lag das Fenster am iPhone quer unter der Tastatur.
- `v5/design.css`: Die Blatt-Regeln für das iPhone sind weg. Es gelten die Maße von `dialog` (R-4.8, Ecken 18 px rundum), der Kopf bleibt kompakt.
  - Neu `--dlg-frei` (R-1.7): Am iPhone quer bleibt das Fenster außerhalb der Aussparung.
- `tests/ablauf.mjs`: `checkSheet` ist neu, eine Prüfung für iPad und iPhone.
  - Meldungen heißen APD-72/D-n bzw. APD-151/M-n. Neue Optionen sind `rebuild` (APD-151/M-16) und `replace` (M-13).
  - Neu `FENSTER_GEGENPROBEN` und `fensterGegenprobe` (`PRUEF_GEGENPROBE=fenster:M-18`, APD-151/M-18).
  - `checkFieldVisible` misst ein Feld in einem Fenster jetzt gegen `.dlg-body`.
- `tests/hig.mjs`: R-4.5 ‚Fenster nicht bildschirmbreit‘ entfällt. R-4.8 (`masseStile`) prüft auch am iPhone und rechnet die sicheren Ränder mit.
- `tests/presentation.mjs`: `checkSheet` läuft jetzt auch am Fenster des Stapels (iPhone hoch, mit Ersetzen).
- Reiselogbuch-Prüfungen:
  - `tests/ablauf-blatt.mjs`: `rebuild: render()` und die Gegenprobe M-18.
  - `tests/ablauf-fenster.mjs`: APD-151/M-20 Tageserfassung am iPhone hoch und quer (M-3, `checkFieldVisible`, `checkTastaturStill`) und `checkSheet`.
  - `tests/ablauf-iphone.mjs`: erwartet das Fenster in der Mitte statt des Blatts.
  - `tests/README.md` in beiden Repos ist angepasst.
- Wortlaut aus `APD-151 0007 Wortlaut.md` in die Designrichtlinie allgemein eingetragen: 3 Radien, 7 (Breite, Escape, Ziehen, Tastatur), 10, 13, 15.17, 15.22, R-1.4, R-1.12, R-4.5, R-4.6, R-4.8 (Regelkatalog 17). Die Reiselogbuch-Richtlinie braucht nichts.

**2. Geprüft**
- Prüfungen in der App, Chromium und WebKit:
  - `--alle --nur hig,ablauf-blatt,ablauf-fenster,ablauf-fenster-breite,bean-katalog` (Endstand, 27:18): alles grün, auch alle 16 Teile von `hig` und `bean-katalog` mit den Teilen `''` und `presentation`.
  - `--alle --nur ablauf-tastatur-still,ablauf-feld-tastatur,ablauf-iphone,oeffnen-position` (7:08): grün. `ablauf-iphone (Text 53)` in Chromium wackelte unter Last (Klick auf `#back` nach 30 s abgebrochen), allein war es grün.
  - Davor waren diese Prüfungen rot und sind behoben: `hig` (R-1.7 am iPhone quer), `ablauf-tastatur-still` und `ablauf-fenster (Text 53)` (iPhone quer mit Tastatur).
- `doku-regeln` einzeln: nur die bekannten Fehler aus dem Bereich der Hauptsitzung (Versionen, Versionsgeschichten, CHANGELOG /0, Zusammenarbeit 3.21.0). Keiner kommt aus diesem Auftrag.
- `lauf-selbsttest`: grün.
- **Gegenprobe APD-151/M-18** (`PRUEF_GEGENPROBE=fenster:M-18`, `ablauf-blatt` iPhone): rot wie verlangt, in Chromium und WebKit gleich.
  - hoch: APD-151/M-1 13-mal rot;
  - quer: APD-151/M-10 5-mal rot;
  - dazu rot: APD-151/M-4, M-9, M-11.
- **APD-151/M-19 rot gegen alt** (`fassung/4.71.1/` mit Reiselogbuch 3.59.3, ‚Reiselogbuch einstellen‘, Chromium): Am iPad hoch wird das Fenster 1142 → 1160 px hoch, 18 px leer unter dem Inhalt. Mit dem neuen Stand ist M-19 grün. Die temporäre Kopie ist weggeräumt.

**3. Für das CHANGELOG**
- Neue Prüfungen im Reiselogbuch:
  - APD-151/M-1 bis M-12, M-14, M-15, M-16, M-19: `ablauf.mjs` – `checkSheet`, aus `ablauf-blatt` und `ablauf-fenster`.
  - APD-151/M-13: `checkSheet` (Meldung darüber), Ersetzen in `presentation.mjs` (`bean-katalog`).
  - APD-151/M-17: `checkSheet`, iPad quer und hoch.
  - APD-151/M-18: Gegenprobe `fensterGegenprobe` (`PRUEF_GEGENPROBE=fenster:M-18`).
  - APD-151/M-20: `ablauf-fenster` (`checkFieldVisible`, `checkTastaturStill`, `checkSheet`).
- In `hig.mjs` entfällt R-4.5 ‚bildschirmbreit‘, R-4.8 gilt auch am iPhone.
- AD-Bean: `presentation` (Fenster des Stapels, das Verhalten gilt für alle Fenster von `ui.js`).

**4. Offen**
- Drei Ergänzungen über die Muster-Liste hinaus, alle für iPhone quer. Bitte bestätigen:
  - `kbAbstand`: 0 px statt 10 px über der Tastatur, wenn sichtbar < 200 px.
  - `--dlg-max` mindestens 80 statt 200 px.
  - `--dlg-frei` gegen die Aussparung (R-1.7).
- Die Schwelle ‚zu hoch‘ für mehrzeilige Felder in `checkSheet` (APD-72/D-10 bzw. APD-151/M-8) rechnet jetzt wie `noetig` mit 16 px Abstand über der Tastatur.
- Noch ‚Blatt‘ im Text, nicht im freigegebenen Wortlaut, deshalb unverändert: R-1.8, R-1.9 und R-4.13 im Regelkatalog sowie 13 (Zeilen um 476 und 508).
- Die inneren Namen `blatt…` in `ui.js` und die Klassen `html.blatt`, `.blatt-schleier`, `.blatt-geist` sind geblieben, weil die Prüfungen der Apps sie lesen. Das steht im Kommentar.
- Auftrag 4 (`checkGegenproben`) soll `FENSTER_GEGENPROBEN` aus `tests/ablauf.mjs` aufnehmen.
- Am Gerät noch nicht geprüft: iPhone quer mit offener Tastatur.

**5. `fassung`** ist zuletzt gelaufen; danach hat sich in AppDesign nichts mehr geändert. Beide Repos sind committet und gepusht (AppDesign e0ff55d, ReiseLogBuch b5fa0f4).

## Bericht Auftrag 4 – APD-152, APD-154, APD-153 (AppDesign `b429352`, Reiselogbuch `de02654`, beide gepusht)

*Eingegangen 2026-12-03 21:33 UTC*

Kurz vorweg: A und C sind fertig und grün. B ist gebaut, aber `hig` ist rot. Die neue Drehprüfung hat einen echten Fehler im Reiselogbuch gefunden (siehe Offen 1); vor `los` muss die Hauptsitzung entscheiden.

**A. APD-152 – Wiederherstellen behält die Zeitpunkte**
- Geändert:
  - `v5/ui.js`, `createSync`:
    - `snapshot` merkt sich die Einträge in ‚Zuletzt gelöscht‘ (deleted: true).
    - `stamp` behält beim Wiederherstellen die Zeitpunkte der Felder; nur changedAt/changedOn sind neu.
    - deleted wird auch beim Verschieben nach ‚Zuletzt gelöscht‘ geschrieben, nicht beim endgültigen Löschen oder Ablauf der Frist.
    - Neuer Hinweis keptDeleted ‚Zurückholen in ‚Zuletzt gelöscht‘ → ‚Wiederherstellen‘ (noch N Tage)‘, sonst der alte.
    - Die Frist liefert die Bean recentlydeleted über die inneren Helfer `recentlyDeletedLeft`/`recentlyDeletedDays`. Keine neue Schnittstelle.
  - `tests/abgleich.mjs`: Fall 24 und die Gegenprobe `abgleich:24`.
  - `tests/ablauf.mjs`:
    - `checkRecentlyDeleted` hat den neuen Teil ‚Wiederherstellen und Abgleich‘.
    - Die Stelle der Gegenprobe `zuletzt:frist` ist nachgezogen, weil die Fristrechnung umgezogen ist.
  - Reiselogbuch `tests/ablauf-zuletzt-geloescht.mjs`: neuer Teil mit zwei Geräten über ‚Backup laden‘.
  - Wortlaut R-7.10, R-9.3, 15.18 Fall 2 und Fall 24, 15.24 eingetragen; `tests/README.md` in beiden Repos.
  - `index.html` ist unverändert.
- Geprüft:
  - `abgleich-regeln` grün in Chromium und WebKit (je ~1 s).
  - `ablauf-zuletzt-geloescht` grün: Chromium 2:49, WebKit 2:54.
  - Gegenprobe `abgleich:24` rot (APD-152/T-1, T-2, T-3, T-5) in beiden Browsern.
  - Rot gegen 4.71.1 mit 3.59.3:
    - abgleich: APD-152/T-1, T-2, T-3, T-5, T-10 in beiden Browsern;
    - App-Teil APD-152/T-8 (6 Meldungen);
    - der neue Teil von `checkRecentlyDeleted` (metaAt).
    - APD-152/T-4, T-6 und T-11 sind gegen alt grün, wie erwartet.
- Für das CHANGELOG:
  - APD-152/T-1 bis T-6, T-10, T-11: `abgleich.mjs` Fall 24 (`abgleich-regeln`).
  - APD-152/T-7: Fälle 1–23 und RLB-126/T-10 grün.
  - APD-152/T-4, T-8: `ablauf-zuletzt-geloescht`.
  - APD-152/T-9: Gegenprobe `abgleich:24`.
  - AD-Bean: `createSync` (Option `recentlyDeleted`, erweitertes Verhalten).

**B. APD-154 – Drehprüfung kennt ‚beside‘**
- Geändert:
  - `tests/hig.mjs`:
    - `rotate` misst Menü und Sprechblase neben einer Kachel der Seitenleiste am iPad: daneben oben bündig bzw. unten bündig über der Backup-Kachel; ohne Platz daneben linksbündig darunter bzw. darüber.
    - ‚Sichtbar‘ heißt im sichtbaren Teil der Liste.
    - Verglichen wird mit der Lage vor dem ersten Drehen: Kachel ganz sichtbar, Liste steht.
    - Neu `sideTopKeep`: topKeep auch für die Seitenleiste, automatisch in measure, einmal je Liste.
    - Neue Gegenproben `ROTATE_COUNTERCHECKS` (drehen:beside, drehen:oben).
  - Reiselogbuch `tests/hig.mjs`:
    - `sideMany` am iPad mit 14 Reiselogbüchern und 14 gelöschten; damit wird die Sprechblase ‚Endgültig löschen‘ am iPad mit Drehen gemessen.
    - Gegenprobe drehen:springt mit der Stelle in `sideRestore`.
    - Bei drehen:* läuft nur dieser Teil.
  - Wortlaut der Spalte Prüfung bei R-8.1 eingetragen; READMEs ergänzt.
- Geprüft:
  - drehen:beside rot (‚nicht neben der Kachel‘), drehen:oben rot (‚nicht oben bündig mit der Kachel‘), drehen:springt rot (‚in der Seitenleiste steht oben ein anderer Eintrag‘), je Chromium.
  - Rot gegen 3.59.0 (Kopie mit 4.71.0): APD-154/T-7, T-8 (mit der Meldung von T-5) und T-1 (Liste springt); T-6 rot, wenn `sideTopKeep` direkt aufgerufen wird. RLB-128 ist in 3.59.x behoben, deshalb habe ich gegen 3.59.0 geprüft und zusätzlich mit der Gegenprobe springt.
  - `hig` einzeln: in allen Teilen mit `sideMany` steht nur der Fund aus Offen 1, in Chromium (hell, dunkel, hell Bedienungshilfen, Text 14) und WebKit (hell, dunkel); je ~4:30. Text 33 und Text 53 sind grün, seit `sideMany` dort nicht mehr läuft (Offen 2).
- Für das CHANGELOG:
  - APD-154/T-1 bis T-5 und T-8: `hig` – `rotate`.
  - APD-154/T-6, T-7: `hig` – `sideTopKeep`.
  - APD-154/T-9, T-10: drehen:beside, drehen:oben.
  - APD-154/T-11: drehen:springt.
  - AD-Bean: keine, weil nur Prüfungen.

**C. APD-153 – Gegenprobe W-97 und `checkGegenproben`**
- Geändert:
  - `tests/ablauf.mjs`: W-97 sucht `gap: 11, margin: 11,`; die Tabellen sind exportiert.
  - `tests/doku.mjs`: neu `checkGegenproben`. Es prüft alle Tabellen mit Stellen in ui.js bzw. design.css darauf, dass jede Stelle genau einmal im Arbeitsstand `v5/` steht. Dazu die Gegenprobe `schema:APD-153/T-2`.
  - Reiselogbuch `tests/doku-regeln.mjs`: ruft `checkGegenproben` im Vorlauf auf.
  - `checkGegenproben` fand eine weitere tote Gegenprobe: `pruefseite:listeRueckt` traf seit 4.68.0 nichts mehr. Berichtigt in `tests/pruefseite.mjs`, mit einer zweiten Stelle; sie wird jetzt rot mit R-4.2 APD-143/L-1.
  - Zusammenarbeit 0 Nr. 2: der Wortlaut fehlte, ich habe ihn wörtlich eingetragen (Zeile 87–89).
- Geprüft:
  - `checkGegenproben` grün; `schema:APD-153/T-2` rot (W-97).
  - wischen:W-97 macht W-92 rot: Chromium 14:09, WebKit 14:46.
  - `lauf-selbsttest` grün (0:41).
- Für das CHANGELOG:
  - APD-153/T-1: wischen:W-97.
  - APD-153/T-2: `checkGegenproben` und `schema:APD-153/T-2`.
  - APD-153/T-3: `doku-regeln` im Vorlauf.
  - AD-Bean: keine, weil nur Prüfungen.

**Sammellauf:** `--alle --nur abgleich-regeln,ablauf-abgleich,ablauf-abgleich-faelle,ablauf-zuletzt-geloescht,ablauf-verwerfen-abgleich,ablauf-seitenleiste-kontextmenue,ablauf-seitenleiste-drehen,ablauf-wischen,bausteine-pruefseite,schnittstelle-regeln`: alle 41 Läufe grün in 18:13, Chromium und WebKit. Er war vor dem Abbruch schon fertig, nicht abgebrochen; ich habe ihn deshalb nicht wiederholt.

**Offen**
1. **Fehler im Reiselogbuch (RLB), nicht behoben, weil nicht mein Auftrag:**
   - Ablauf: am iPad hoch in ‚Zuletzt gelöscht‘ erst Kontextmenü und Sprechblase an der obersten Kachel öffnen und drehen. Danach ein Kontextmenü an der untersten Kachel öffnen und nach quer drehen.
   - Ergebnis: die Liste hält oben z2, die Kachel liegt außerhalb der Liste, das Menü bleibt offen. Das verletzt R-8.1 und 15.6.
   - Nachgestellt in Chromium und WebKit: `scratchpad/a4/dbg/t3e.mjs`.
   - Folge: `hig` ist in allen Teilen mit `sideMany` rot. Die Hauptsitzung entscheidet: App berichtigen oder den Schritt APD-154/T-3 in `sideMany` herausnehmen.
2. **Große Schrift:** Bei Text 33 und 53 meldete `sideMany` dass die Liste anders steht (z4 statt z3) und die Kachel nicht ganz sichtbar ist; bei AX5 quer schlägt das lange Drücken fehl.
   - `sideMany` läuft deshalb vorerst nur ohne PRUEF_TEXT, und APD-154/T-4 (kein Platz daneben) ist nicht abgedeckt.
   - `sideStands` erlaubt bei hohen Kacheln jetzt, dass ihr Anfang 0–8 px unter dem Listenkopf steht.
3. **Wortlaut 0 Nr. 2:** Er nennt wörtlich `v4/`; geprüft wird im Arbeitsstand `v5/`. Soll das ‚v5/‘ (oder ‚Arbeitsstand‘) heißen?
4. **Alte Nummern:** `doku-regeln` meldet in `arbeit/APD-149 0011 Berichte Hilfsagenten.md` alte Nummern (APD-78/S-2, z. B. Zeile 26 und 43). Das gehört zur Hauptsitzung, die Datei ist unverändert. Sonst nur die bekannten Fehler der Hauptsitzung (Version 3.21.0 in der README und im PROMPT, CHANGELOG /0).
5. **Tote Gegenproben `PRUEF_V=alt`** (Reiselogbuch `ablauf-feld-cursor`, `regeln-ablauf`): `checkGegenproben` sieht sie nicht, weil es nur die AppDesign-Tabellen prüft. Unverändert.
6. **Nicht geändert:** `ablauf-abgleich-faelle` hat keinen Fall 24, weil der Vorschlag ihn dort nicht vorsieht.
7. **Notizordner:** Die Hilfskopien `scratchpad/a4/alt/` (3.59.3) und `alt359/` (3.59.0) liegen dort, nicht im Repo.

**Fassung:** `node werkzeug/veroeffentlichen.mjs fassung` ist zuletzt gelaufen; danach hat sich in AppDesign nichts mehr geändert.

## Bericht Auftrag APD-149/E-1 – Seitenleiste beim Drehen mit offenem Menü (R-8.1, Sitzung AppDesign 0012)

*Eingegangen 2026-12-03 (Sitzung AppDesign 0012); gekürzt auf das Wesentliche, Nummern mit Präfix*

**1. Geändert**
- Die Ursache lag nachweislich in `v5/ui.js` (AD-Bean `recentlydeleted`), nicht in `index.html`; vorher in `arbeit/APD-149 0012 Stand Hilfsagenten.md` begründet. `index.html` ist unverändert.
- `v5/ui.js`, `actions(row)`, Aktion ‚Endgültig löschen‘ (etwa Zeile 2190): `const kachel = wiederFinden(row) || row;` vor `sourcehighlight.hold` und `confirmPop`; gehalten wird nur eine Kachel, die im Dokument steht. `fassung/5.0.0/ui.js` und `PRUEFSUMMEN` nachgezogen.
- Ursache: Dreht man mit offenem Kontextmenü, baut das Reiselogbuch die Seitenleiste neu auf. Die Aktion arbeitete danach mit dem alten Element: Sprechblase mittig statt neben der Kachel, die Bean gab das alte Element nie frei, beim nächsten Neuaufbau tönte sie die neue Kachel – nach ‚Abbrechen‘ blieb sie blau (R-3.3). `sideMenuRow()` in `index.html` nahm dann diese erste blaue Kachel (z3) statt der Kachel des offenen Menüs (z13); `sideRestore` hielt z3 im Bild, z13 lag außerhalb.
- Dieselbe Stelle steht schon in 4.71.1, der Fehler ist also auch in Reiselogbuch 3.59.3.

**2. Geprüft**
- Rot vorher: ‚R-8.1 Menü offen, obwohl seine Kachel nach dem Drehen nicht mehr im sichtbaren Teil der Liste steht (1180×820) – APD-154 Kontextmenü an der untersten Kachel (hell hoch) – gedreht‘; `hig` hell Chromium 4:26 und WebKit 4:41, je eine Abweichung (gegen eine Kopie mit der alten `ui.js`).
- Grün nachher: `hig` hell Chromium 4:32, WebKit 4:44; Sammellauf `--alle --nur hig,ablauf-seitenleiste-drehen,ablauf-seitenleiste-kontextmenue,ablauf-zuletzt-geloescht,ablauf-wischen`: alle 28 Läufe grün in 29:54, Chromium und WebKit, alle 8 Teile von `hig`.
- Gegenprobe drehen:springt rot in Chromium (2:23, 7 Abweichungen) und WebKit (2:27); ihre Stelle in `sideRestore` ist unverändert.
- `doku-regeln`: nur der bekannte Fehler der Hauptsitzung (CHANGELOG /0).

**3. Gleiche Lücke anderswo**
- An derselben Stelle zwei weitere Folgen (Sprechblase mittig, Kachel blau), mit derselben Berichtigung behoben; APD-154/T-2 war vorher faktisch ungemessen, jetzt gemessen und grün.
- Keine Lücke: Start quer statt hoch, Liste der Reiselogbücher, Wischaktionen, weitere Aufrufer von `confirmPop` (Smiley-Leiste, Fenster-x, Bean `presentation` mit `sourceFinder`), `openMenu` und Untermenü.

**4. Offen**
- `sideMenuRow()` in `index.html` nimmt die erste blaue Kachel; mit der Berichtigung gibt es nur noch eine, deshalb unverändert – robuster wäre die Kachel des offenen Menüs.
- Eine eigene Prüfung ‚nach Abbrechen ist keine Kachel blau‘ gibt es nicht; `hig` deckt den Fehler indirekt ab (Vorschlag für später: `ablauf-zuletzt-geloescht`).

**5. Commits** AppDesign `9393484`, `1e4b39c`, `fa37946`, `11dc612`, `247ae9d` (gepusht); ReiseLogBuch keine Änderung; `fassung` zuletzt gelaufen.

## Bericht Auftrag APD-151/ablauf-feld-rollen – Sitzung AppDesign 0013

*Eingegangen 2026-12-04*

**1. Ursache (belegt mit Messung durch ein Hilfsskript, scroll-Ereignisse und Aufrufer von `scrollTop`)**
- Seit APD-151 endet das Fenster am iPhone quer an der Tastatur. Sein Inhalt ist nur noch 43–117 px hoch (74 px).
- Bis 4.71.1 war das Fenster 200 px hoch und reichte unter die Tastatur (Inhalt bis 208 px). ‚geschoben‘ konnte dort nicht weiter rollen, weil der Inhalt am Ende war: Ort blieb bei 66–112 px und wurde angetippt.
- Neu bringt ‚geschoben‘ Ort auf 31–77 px, also teils unter den Fensterkopf. Ort bekommt den Fokus dann wie mit dem Pfeil.
  - Schub 1 (−12 px): Chromium rollt beim `focus()` selbst bis an den oberen Rand.
  - `focusin` (V-3) rechnet `noetig` = −25: Ort ist mit fokusRand 25 zu hoch für den Platz. Bei n ≤ 0 rollt `focusin` aber nie.
  - Schub 2 (−25 px), 30 ms später: Das Safari-Modell meldet eine Verschiebung (vv scroll, offsetTop 0 → 7), und `viewportResized` → `feldZeigen` rollt zurück.
- In WebKit rollt der Browser beim Fokus nicht, und das Modell verschiebt nicht. Dort blieb Ort halb verdeckt, die Prüfung zeigte nur ℹ und war grün.
- Die Lücke selbst ist älter (seit 4.56.0): `focusin` und `feldZeigen` behandeln ein Feld über dem oberen Rand verschieden. APD-151 macht sie erreichbar.

**2. Änderung (`v5/ui.js`, R-4.5, keine Bean – Tastaturverhalten von `ui.js` für alle Fenster und den Inhalt)**
- `focusin`-Hörer von V-3 (Zeile 3847–3850): Ist n ≤ 0, die Tastatur offen und reicht das Feld mit `fokusRand` über den oberen Rand seines Bereichs, ruft er gleich `feldZeigen(f)` auf. Das ist derselbe Schub wie das Rollen des Browsers, eine spätere Meldung rollt nichts mehr.
- `feldZeigen`, Zweig mehrzeilig und zu hoch (Zeile 3816–3819): Passen die Zeile mit dem Cursor plus eine halbe Zeile nicht unter Kopf und Schatten, gewinnt wie in `noetig` oben: `Math.min(zu - u, zo - oben - rand)`. Vorher rollte jeder Aufruf wieder anders.
- Die zweite Änderung kam aus der Suche nach derselben Lücke anderswo (siehe Punkt 4).
- Die Prüfungen sind unverändert.

**3. Prüfungen**
- Vorher (Bau): `ablauf-feld-rollen`, nur iPhone quer:
  - Chromium rot, 0:55;
  - WebKit grün, 1:17 (Ort blieb halb verdeckt, nur ℹ).
- Alt (Reiselogbuch 3.59.3 = origin/main mit `fassung/4.71.1`, Worktree mit Verweisen auf AppDesign und node_modules – trägt): Chromium grün, 0:54.
- Nachher, Sammellauf `--alle --nur ablauf-feld-rollen,ablauf-fenster,ablauf-blatt,ablauf-tastatur-still,ablauf-feld-tastatur,ablauf-iphone` (alle Teile, Chromium und WebKit):
  - nur mit der `focusin`-Änderung: 22/22 grün in 21:27;
  - mit beiden Änderungen: 22/22 grün in 21:58. `ablauf-blatt (iPhone)` in WebKit wackelte unter Last (APD-151/M-9, Fazit: größter Schritt 105 px nach dem Schließen der Tastatur), allein grün (7:10) und danach dreimal gleichzeitig grün.
  - `ablauf-feld-rollen`: Chromium 3:33, WebKit 4:21.
- Gegenprobe APD-151/M-18 (`PRUEF_GEGENPROBE=fenster:M-18 PRUEF_BLATT=iPhone node tests/ablauf-blatt.mjs`, Endstand): rot wie verlangt.
  - Chromium: 80 Fehler, 7:30; WebKit: 80 Fehler, 7:14.
  - Je Prüfung: M-1 8×, M-10 5×, M-4 13×, M-9 10×, M-11 44×.

**4. Gleiche Lücke anderswo** (Hilfsskript: Tastatur offen, Feld so gerollt, dass seine Oberkante −10, 5 bzw. 40 px unter dem oberen Rand des Inhalts steht, Fokus wie Pfeil, vorher/nachher, alle vier Ansichten, beide Browser)
- iPhone hoch und iPad quer, Kommentar:
  - Bei −10 px blieb das Feld vorher halb verdeckt. Jetzt rollt es in einem Schub (−35 px) bis unter Kopf und Schatten.
  - Bei 5 px rollte vorher nichts. Jetzt rollt es −20 px, weil der Schatten abgeschnitten war (wie `feldZeigen` es bei jeder Meldung von Safari ohnehin tut).
  - Bei 40 px rollt wie vorher nichts.
- iPad hoch: nicht erreichbar, der Inhalt rollt nicht. Ort in den anderen Ansichten: nicht erreichbar, der Inhalt ist am Ende.
- iPhone quer, Kommentar (Textfeld, für 74 px zu hoch):
  - Schon vorher zwei Schübe [28, 4] (`noetig` und `feldZeigen` uneins). Mit der ersten Änderung zusätzlich [−7, 4].
  - Mit der zweiten Änderung überall höchstens ein Schub (−22, −7 bzw. 28 px).
- Andere Fenster und der Inhalt (`#app > .rolle`): derselbe Code-Pfad, nicht eigens gemessen.

**5. CHANGELOG 5.0.0, Thema APD-151 (neuer Punkt, wörtlich)**
> - **Berichtigung (Fund im Prüflauf, `ablauf-feld-rollen` APD-115/M-7 am iPhone quer):** wechselt man bei offener Tastatur in ein Feld, das mit Umrandung und Schatten über den oberen Rand des Fensterinhalts reicht, rollt `ui.js` es jetzt gleich beim Fokus zurecht wie `feldZeigen` (vorher erst bei der nächsten Meldung von Safari – zwei Schübe, −12 und −25 px), und bei einem Textfeld, das für den Platz zu hoch ist, bleibt in `feldZeigen` wie in `noetig` die Zeile mit dem Cursor oben (vorher rollte der nächste Aufruf 4 px zurück).

Die Zeile ‚AD-Bean: `presentation` …‘ bleibt; es ist keine weitere Bean betroffen.

**6. Commits (AppDesign, `vorbereitung-5.0.0`, gepusht)**
- f46dbd3: Stand
- 065a13a: focusin
- f88a79f: feldZeigen
- der Commit mit CHANGELOG, Stand und diesem Bericht
- ReiseLogBuch: unverändert.

**7. Offen**
- Bitte bestätigen: Ein Feld, das geometrisch ganz sichtbar ist, dessen Schatten aber oben abgeschnitten ist (unter 25 px vom Rand), rollt beim Feldwechsel jetzt sofort bis unter den Schatten.
  - Das folgt der Regel V-3 ‚nie höher als Umrandung und Schatten unter dem oberen Rand‘ und dem, was `feldZeigen` bei jeder Meldung von Safari schon tat.
  - Es weicht aber vom Wortlaut ‚ganz sichtbar: nichts‘ (APD-115/N-5) ab, wenn man ‚sichtbar‘ ohne Schatten liest. M-7 prüft diesen Fall nicht.
- Am Gerät nicht geprüft: Pfeil über der Tastatur am iPhone quer.
- Keine neue Prüfung für den Feldwechsel zu einem Feld über dem oberen Rand (Kommentar, iPhone hoch und iPad quer). Das Hilfsskript liegt nur im Notizordner. Ob eine Prüfung dazukommt, entscheidet die Hauptsitzung.
