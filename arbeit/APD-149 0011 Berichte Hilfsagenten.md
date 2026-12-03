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
- **`tests/schnittstelle.mjs` neu (T-1 bis T-7, Wortlaut 2.1):**
  - T-1/T-2 laufen im Browser. Die App-Hülle `schnittstelle-regeln.mjs` übergibt jetzt den Browser.
  - Im Zerleger gibt es neu die Option `woerter(…, { ad, schluessel })`.
  - `lauf.mjs` kennt `--gegenprobe schnittstelle` mit den Fällen global, fehlt, ohneAD, englisch.
- **T-8 neu:** `checkSpeicherAlt` (`start.mjs`) und `checkBackupAlt` (`backup.mjs`). Die Vorlage `ReiseLogBuch/tests/alt-3.59.3.json` ist mit 3.59.3 und 4.71.1 erzeugt und enthält nur erfundene Daten. Aufgerufen wird beides in `start-regeln` und `backup-regeln`.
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
- `--gegenprobe schnittstelle`: alle 4 Läufe rot mit der passenden Meldung (global → T-1, fehlt → T-2, ohneAD → T-3, englisch → T-6).
- Rot gegen alt (`fassung/4.71.1` mit Reiselogbuch 3.59.3): T-1 1, T-2 1, T-3 256, T-4 102, T-6 33, T-7 429 Meldungen.
- T-8 mit verfälschter Vorlage: alle 3 Meldungen rot; mit der echten Vorlage grün.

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
- **Zwei Namen neu im Teil `pruefungen`:** `ICONS` und `popoverMargins` (vorher `rand12`). AppDesign-Prüfungen nutzen sie, und T-5 prüft jetzt auch die Prüfdateien von AppDesign.
- **`halten` entfällt als Name:** Es war nur ein Schlüssel im Menüeintrag und heißt jetzt `{ longPress: true }`.
- **Entwurf nicht mehr geladen:** `katalog/index.html` lädt `katalog/entwurf/presentation-commands.js` nicht mehr. Er braucht etwa 30 innere Namen und ersetzt Funktionen über `window`; das geht im Namensraum nicht mehr. Die alten Namen sind darin schon ersetzt; Auftrag 2 baut die Beans in `v5/`.
- **Katalog-Demo `alert`:** `katalog/alert.js` baut den Dateinamen jetzt selbst, weil `fileNameHtml` innen ist.
- **Tote Gegenproben:** `PRUEF_V=alt` in `ablauf-feld-cursor.mjs` und `regeln-ablauf.mjs` treffen nur Apps auf `fassung/4.57.0` und laufen mit dem Namensraum ohnehin nicht. Ich habe nur den Nachbau der Aufzählung entfernt.
- **Bewusst unverändert:** CSS-Klassen und ids (`.rolle`, `.leer`, `.note.halten`, `--platz`, `.beruehrt`), innere Schlüssel wie `messPlatz`, `schalter` und die Felder von `AD.measurement` sowie deutsche Optionsschlüssel englischer Namen (`choosePop({ feld })`, `onLongPress({ entfernen })`). `design.css` erreicht keine JS-Namen.
- **T-1 nur in Chromium:** Die Vorlauf-Prüfung läuft nur im ersten Browser. Einzeln in WebKit ist sie grün.
- **Für Auftrag 2 bis 4:** Prüfungen nutzen jetzt `AD.<Name>`; der Block `AD` am Ende von `ui.js` muss jeden neuen Listennamen enthalten (eine Zeile je Name, T-2).

**5. `fassung` zuletzt gelaufen:** ja, als letzter Schritt. Danach hat sich in AppDesign nichts mehr geändert.

## Bericht Auftrag 2 – APD-149 (Beans `commands`, `presentation`; J-1, J-5, J-7)

*Eingegangen 2026-11-28 14:56 UTC*

**1. Geändert**
- `v5/ui.js`: Ich habe zwei neue Abschnitte vor ‚Messmodus‘ eingefügt: ‚AD-Bean presentation‘ (`createPresentation`, Exemplar `presentation`) und ‚AD-Bean commands‘ (`createCommands`). Sie folgen dem Entwurf, mit englischen inneren Namen. Ohne Weiche bzw. Code von APD-151 und ohne Prüf-Haken im Code; die Gegenproben laufen über Textersetzung. In den Getter-Block kamen `createCommands`, `createPresentation` und `presentation`. Neu ist `dismissPresented()` am Anfang von `navPush` und `navPop` (J-7/S-17). Die bestehenden Fenster und Menüs sind unverändert.
- `v5/design.css`: neue Regel `.ad-commands-toolbar`.
- `v5/schnittstelle.json` (Teil `app`): `createCommands`, `createPresentation`, `presentation`.
- `katalog/presentation.js` und `katalog/commands.js` sind neu (gemeinsame Vorführung `presentationDemo`, für Prüfungen `window.__catalogCommands`). `katalog/index.html` lädt beide; den Kommentar zum Platz für Entwürfe habe ich angepasst. `katalog/entwurf/presentation-commands.js` ist gelöscht (nicht im Index).
- Designrichtlinie:
  - Liste 15 um `presentation` und `commands` ergänzt.
  - J-1: neuer Punkt in 14, Satz in R-1.13 und Spalte Prüfung.
  - J-5: R-1.4 (Regeltext und Prüfung, mit Dateiname `presentation.mjs`) und 15.6.
- `tests/doku.mjs`:
  - `checkKatalog` → neu `checkDrafts` (J-1, Punkte 1–6), Gegenprobe `beans:entwurf`. Gibt es keinen Entwurf, schleust sie einen ein.
  - W-95 erkennt jetzt Anlegen ohne ersten Parameter (`createCommands({ presentation, context })`).
- `tests/hig.mjs` (R-1.4): Durchlass über `[data-ad-toolbar]` nach J-5.
- `tests/presentation.mjs` ist neu:
  - S-1 bis S-18 und L-1 bis L-4 am Katalog über den eigenen Ursprung `http://katalog.test/`, Grundregeln nach jedem Schritt.
  - S-17 läuft am iPad und am iPhone hoch, mit `navPush` und `navPop`, Menü und Sprechblase.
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
  - `--gegenprobe presentation`: 8/8 rot mit der passenden Meldung (Chromium und WebKit): S-15 `ableitung` → S-1 und S-3 rot, `freigabe` → S-2 und S-3 rot, S-17 `navPop` rot, J-5 `durchlass` → R-1.4 aus `hig` rot.
  - `beans:entwurf`: Punkte 2 und 3 rot. `beans:katalog` bleibt rot.
  - Probe `checkDrafts` mit einer erfundenen Entwurfsdatei: Punkte 2, 3, 4 und 6 melden sich.
- Rot gegen alt: Der Durchlass-Teil von R-1.4 (S-5/S-1) ist mit dem alten `hig.mjs` rot (‚#app nicht gesperrt‘), mit dem neuen grün. Gegen 4.71.1 lassen sich die S-Fälle nicht starten, weil es die Beans dort nicht gibt.
- `showBean('presentation')` geht in v5 (globale Funktion und `__katalog.showBean`). `#presentation` öffnet am iPhone die Startliste; geprüft in S-18 iPhone.

**3. Für das CHANGELOG**
- APD-149/S-1 bis S-16, L-1 bis L-4: `presentation.mjs` (App: `bean-katalog`, Teil `presentation`), iPad quer.
- S-10 (geändert nach H-9): `presentation.mjs`.
- S-15: Gegenproben `ableitung` und `freigabe` (`--gegenprobe presentation`).
- S-17: `presentation.mjs`, iPad (`navPush`) und iPhone hoch (`navPush`, `navPop` mit Menü bzw. Sprechblase); Gegenprobe `navPop`.
- S-18: `checkBeans`/`checkKatalog`, `katalog.mjs`, `presentation.mjs` (im Katalog, iPhone-Startliste).
- J-1, Punkte 1–7: `checkKatalog`/`checkDrafts` (`doku.mjs`), Gegenprobe `beans:entwurf`.
- J-5: `hig.mjs` R-1.4 Durchlass, Gegenprobe `presentation:durchlass`; S-5 in `presentation.mjs`.
- AD-Bean: neu `presentation` (Dienste, `AD.createPresentation(root)`, Exemplar `AD.presentation`) und `commands` (Aktionen und Menüs, `AD.createCommands({ presentation, context })`).

**4. Offen / muss die Hauptsitzung entscheiden**
- **Abweichung im Wortlaut J-1:** Dort steht „Er baut auf `v4/` auf“. Ich habe `v5/` eingetragen (Arbeitsstand, analog APD-145). Bitte bestätigen.
- **Ordner `katalog/entwurf/`:** Git kann ihn leer nicht halten. Er entfällt also, bis es wieder einen Entwurf gibt. `checkDrafts` kommt ohne ihn aus. Ich habe keine Platzhalterdatei angelegt.
- **Punkt 5 von J-1:** Er prüft in den Fassungen nur deren Code (`ui.js`, `design.css`, `schnittstelle.json`, `vorlage/`), nicht `tests/` und `*.md`. Sonst würde der Wortlaut in der Richtlinie bzw. in `doku.mjs` selbst gemeldet.
- **`arbeit/APD-149/muster-pruefen.mjs` und `entwurf-regeln.mjs`:** Ich habe beide unverändert gelassen; die Teile S und L sind jetzt überholt. Die Fälle M von APD-151 darin braucht Auftrag 3. Den Satz ‚Navigation ist kein Eintrag im Stapel‘ (J-7) habe ich nur als Kommentar in `ui.js` eingetragen, nicht in den Grobentwurf.
- **Für Auftrag 3:** Das Gleiten beim Ersetzen (H-3) steckt im Fenster-Zweig von `presentation`.
- **Für Auftrag 4 (`checkGegenproben`):** Die neue Tabelle ist `GEGENPROBEN_PRESENTATION` in `tests/presentation.mjs`. Jede Stelle steht genau einmal in `v5/ui.js`; die Prüfung meldet es, wenn nicht.
- **S-17 Fokus:** Den Fokus auf den Seitentitel prüfe ich nur am iPhone. Am iPad setzt `navPush` keinen Fokus; daran habe ich nichts geändert.

**5. `fassung`** ist zuletzt gelaufen. Danach hat sich in AppDesign nichts mehr geändert. Ich habe nicht committet. Die Löschung der Entwurfsdatei steht nur im Arbeitsbaum, nicht im Index.

## Bericht Auftrag 3 – APD-151: Fenster am iPhone wie am iPad (alle Fenster in v5/)

*Eingegangen 2026-12-03 14:12 UTC*

**1. Geändert**
- `v5/ui.js`: Der iPad-Weg gilt jetzt ohne Weiche für alle Fenster, auch auf dem iPhone, hoch und quer.
  - Das Fenster steht in der Mitte, so hoch wie sein Inhalt. Die Abdunkelung ist 0,35, die Seite bleibt groß, Antippen der Abdunkelung schließt nicht.
  - Entfernt: `blattOben`, `blattQuer`, die zurückweichende Seite und die Blatt-Ausnahmen in `placeDialogs`, `noetig`, `feldZeigen` und `viewportResized`.
  - Die Stelle ‚Mitte‘ in `placeDialogs` steht genau einmal in `v5/` (für die Gegenprobe M-18).
  - Neu `trimDialogSpace()` (M-19): Nach dem Schließen der Tastatur fällt der Platz unter dem Inhalt weg.
  - Neu `kbAbstand`: Ist der sichtbare Bereich niedriger als 200 px, endet das Fenster direkt an der Tastatur statt 10 px darüber.
  - `--dlg-max` ist jetzt mindestens 80 statt 200 px. Sonst lag das Fenster am iPhone quer unter der Tastatur.
- `v5/design.css`: Die Blatt-Regeln für das iPhone sind weg. Es gelten die Maße von `dialog` (R-4.8, Ecken 18 px rundum), der Kopf bleibt kompakt.
  - Neu `--dlg-frei` (R-1.7): Am iPhone quer bleibt das Fenster außerhalb der Aussparung.
- `tests/ablauf.mjs`: `checkSheet` ist neu, eine Prüfung für iPad und iPhone.
  - Meldungen heißen APD-72/D-n bzw. APD-151/M-n. Neue Optionen sind `rebuild` (M-16) und `replace` (M-13).
  - Neu `FENSTER_GEGENPROBEN` und `fensterGegenprobe` (`PRUEF_GEGENPROBE=fenster:M-18`).
  - `checkFieldVisible` misst ein Feld in einem Fenster jetzt gegen `.dlg-body`.
- `tests/hig.mjs`: R-4.5 ‚Fenster nicht bildschirmbreit‘ entfällt. R-4.8 (`masseStile`) prüft auch am iPhone und rechnet die sicheren Ränder mit.
- `tests/presentation.mjs`: `checkSheet` läuft jetzt auch am Fenster des Stapels (iPhone hoch, mit Ersetzen).
- Reiselogbuch-Prüfungen:
  - `tests/ablauf-blatt.mjs`: `rebuild: render()` und die Gegenprobe M-18.
  - `tests/ablauf-fenster.mjs`: M-20 Tageserfassung am iPhone hoch und quer (M-3, `checkFieldVisible`, `checkTastaturStill`) und `checkSheet`.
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
- **Gegenprobe M-18** (`PRUEF_GEGENPROBE=fenster:M-18`, `ablauf-blatt` iPhone): rot wie verlangt, in Chromium und WebKit gleich.
  - hoch: M-1 13-mal rot;
  - quer: M-10 5-mal rot;
  - dazu rot: M-4, M-9, M-11.
- **M-19 rot gegen alt** (`fassung/4.71.1/` mit Reiselogbuch 3.59.3, ‚Reiselogbuch einstellen‘, Chromium): Am iPad hoch wird das Fenster 1142 → 1160 px hoch, 18 px leer unter dem Inhalt. Mit dem neuen Stand ist M-19 grün. Die temporäre Kopie ist weggeräumt.

**3. Für das CHANGELOG**
- Neue Prüfungen im Reiselogbuch:
  - APD-151/M-1 bis M-12, M-14, M-15, M-16, M-19: `ablauf.mjs` – `checkSheet`, aus `ablauf-blatt` und `ablauf-fenster`.
  - M-13: `checkSheet` (Meldung darüber), Ersetzen in `presentation.mjs` (`bean-katalog`).
  - M-17: `checkSheet`, iPad quer und hoch.
  - M-18: Gegenprobe `fensterGegenprobe` (`PRUEF_GEGENPROBE=fenster:M-18`).
  - M-20: `ablauf-fenster` (`checkFieldVisible`, `checkTastaturStill`, `checkSheet`).
- In `hig.mjs` entfällt R-4.5 ‚bildschirmbreit‘, R-4.8 gilt auch am iPhone.
- AD-Bean: `presentation` (Fenster des Stapels, das Verhalten gilt für alle Fenster von `ui.js`).

**4. Offen**
- Drei Ergänzungen über die Muster-Liste hinaus, alle für iPhone quer. Bitte bestätigen:
  - `kbAbstand`: 0 px statt 10 px über der Tastatur, wenn sichtbar < 200 px.
  - `--dlg-max` mindestens 80 statt 200 px.
  - `--dlg-frei` gegen die Aussparung (R-1.7).
- Die Schwelle ‚zu hoch‘ für mehrzeilige Felder in `checkSheet` (D-10/M-8) rechnet jetzt wie `noetig` mit 16 px Abstand über der Tastatur.
- Noch ‚Blatt‘ im Text, nicht im freigegebenen Wortlaut, deshalb unverändert: R-1.8, R-1.9 und R-4.13 im Regelkatalog sowie 13 (Zeilen um 476 und 508).
- Die inneren Namen `blatt…` in `ui.js` und die Klassen `html.blatt`, `.blatt-schleier`, `.blatt-geist` sind geblieben, weil die Prüfungen der Apps sie lesen. Das steht im Kommentar.
- Auftrag 4 (`checkGegenproben`) soll `FENSTER_GEGENPROBEN` aus `tests/ablauf.mjs` aufnehmen.
- Am Gerät noch nicht geprüft: iPhone quer mit offener Tastatur.

**5. `fassung`** ist zuletzt gelaufen; danach hat sich in AppDesign nichts mehr geändert. Beide Repos sind committet und gepusht (AppDesign e0ff55d, ReiseLogBuch b5fa0f4).
