# APD-149 Version 1 – ein Stapel für alles: Testfall-Liste, Wortlaut, Bau-Frage (Sitzung AppDesign 0049)

**Stand 19.12.2026** · Entscheidung APD-149/J-10: Möglichkeit c, zuerst Schritt a (`arbeit/APD-149 0049 Möglichkeiten.md`).

## 1. Was gebaut wird

- **`v5/ui.js`:** `openMenu` (mit Untermenü), `openDialog`, `confirmPop`/`choosePop`, `inform` und die Dateiauswahl der AD-Bean `backup` legen
  ihren Eintrag auf `AD.presentation` (Arten `menu`, `submenu`, `sheet`, `popover`, `alert`, `activity`). Tönung, `aria-expanded`, Mehr-Icon,
  Sperre, Escape und Fokus leitet nur noch der Stapel ab. Die 15 Zeilen mit `sourcehighlight.hold`/`release` außerhalb des Stapels entfallen.
  `sourcehighlight.sourceItem` bleibt (die App wählt damit die Quelle eines Fensters).
- **Fehlende Teile kommen in den Stapel:** Versionszeile mit langem Drücken → ‚Messung starten‘ (R-1.6), Kontextmenü nach dem Loslassen neu
  ausrichten (R-4.2), langes Menü rollt beim Wandern mit den Pfeiltasten mit (R-4.7).
- **Verhalten in der App bleibt gleich** (Aussehen, Bewegung, Texte). Neu richtig: nach einem Neuaufbau bei offenem Menü trägt die neue
  Schaltfläche `aria-expanded="true"` (APD-150).
- **Reiselogbuch:** Fassung 5.14.0; in `index.html` entfallen die Zeilen 2063–2064 (Tönen und Freigeben von Hand beim Abgleichbericht).
  Im CHANGELOG zusätzlich der Hinweis zu P-141/1 (Backlog Reiselogbuch ‚0.‘) und bei AppDesign der zu APD-135/T-35.
- **AD-Bean:** `presentation` (neue Eigenschaft: trägt die alten Wege von `ui.js`).

## 2. Testfall-Liste (automatisch)

Jeder Fall in Chromium und WebKit, nach jedem Schritt die Grundregeln (0 Nr. 1, `pruefe.mjs`), Ansichten wie die genannte Prüfung.

| Nr. | Fall | Erwartet | Prüfung | Rot gegen 5.13.0 / 3.70.0 |
|---|---|---|---|---|
| APD-149/S-19 | Prüfseite: jeder alte Weg öffnen und schließen – `openMenu`, Untermenü, `openDialog`, `confirmPop`, `choosePop`, `inform`, Dateiauswahl `backup.open` (abbrechen) | je genau ein Eintrag der passenden Art auf `AD.presentation.stack`, nach dem Schließen leer; danach `sourcehighlight.heldItems` leer, kein `aria-expanded="true"` | `presentation.mjs`, neu | ja (Stapel bleibt leer) |
| APD-149/S-20 | Reiselogbuch: Mehr-Menü der Seitenleiste bzw. Kopfzeile offen, die App baut neu auf; iPad quer und hoch, iPhone hoch | neue Schaltfläche getönt, `aria-expanded="true"`, Mehr-Icon gekippt; nach dem Schließen frei, Fokus auf ihr (APD-150) | `ablauf-markierung-menues.mjs`, erweitert | erwartet ja (Vermutung aus APD-150, beim Nachbau bestätigt) |
| APD-149/S-21 | Reiselogbuch: Fenster aus einem Menü (‚Reiselogbuch einstellen‘ aus dem Mehr-Menü, ‚Vorschau‘ aus Teilen), schließen mit x, Escape und Häkchen | Menü zu, Schaltfläche getönt, solange das Fenster offen ist; danach frei, Fokus zurück | `ablauf-markierung-menues.mjs`, erweitert | nein – Gleichheit |
| APD-149/S-22 | Reiselogbuch: Meldung zum Abgleichbericht | Quelle getönt, bis die Meldung schließt – ohne Code in der App | `ablauf-markierung-menues.mjs`, erweitert | nein – Gleichheit |
| APD-149/S-23 | Reiselogbuch: Sprechblase aus einem Fenster (Smiley aus der Schnellauswahl entfernen), Abbrechen bzw. Escape | Sprechblase zu, Fenster bleibt, Quelle frei, Fokus auf der Quelle | `ablauf-smiley-leiste.mjs`, erweitert | nein – Gleichheit |
| APD-149/S-24 | Prüfseite: Menü des Stapels mit mehr Einträgen als Platz, Pfeil ab bis ans Ende | der fokussierte Eintrag ist immer ganz sichtbar | `presentation.mjs`, neu | ja (Stapel-Menü rollt nicht mit) |
| APD-149/S-25 | Gegenprobe `--gegenprobe presentation` neu `alte-wege` (alte Wege ohne Stapel) | S-19 und S-20 werden rot | `presentation.mjs`, App-Prüfung | – |

**Bleiben unverändert grün** (vorhandene Prüfungen decken es ab): Messmodus mit langem Drücken (`ablauf-bausteine.mjs`, `ablauf-gesamt.mjs`),
Kontextmenü der Seitenleiste (`ablauf-seitenleiste-kontextmenue.mjs`), Drehen mit offenem Menü, Sprechblase und Fenster (`hig`, Drehprüfung
APD-154), Sperre (`ablauf-sperre.mjs`), Wischen (`ablauf-wischen.mjs`), S-1 bis S-18.

**Testfälle (User), Usertest P-142:** /0 Version (Reiselogbuch 3.71.0, AppDesign 5.14.0); Mehr-Menü, Kontextmenü, Fenster und Sprechblase am Gerät
wie vorher; Messmodus mit langem Drücken. Den genauen Wortlaut schreibe ich beim Bau ins CHANGELOG.

**Dauer:** 3 neue bzw. erweiterte Prüfteile mit Rot (S-19, S-20, S-24), 3 Erweiterungen auf Gleichheit; voller Prüflauf rund +5 min (Schätzung,
heute rund 130 min).

## 3. Wortlaut (0 Nr. 29) – Designrichtlinie 15, Liste der AD-Beans, Zeile `presentation`, letzte Spalte

**Alt:**
> 15.6, 15.7, 15.9; ui.js legt die eine Bean der Seite an (`AD.presentation`)

**Neu:**
> 15.6, 15.7, 15.9; ui.js legt die eine Bean der Seite an (`AD.presentation`); auch `openMenu`, `openDialog`, `confirmPop`, `choosePop`, `inform`
> und die Dateiauswahl der AD-Bean `backup` legen ihren Eintrag auf diesen Stapel – getönt und freigegeben wird nur dort (APD-149/J-10)

Sonst keine Regel betroffen; `tests/README.md` (Zeile `presentation.mjs`) ergänze ich beim Bau.

## 4. Bau-Frage (0 Nr. 21)

- **Version:** AppDesign **5.14.0** mit Reiselogbuch **3.71.0** (gehoben auf Fassung 5.14.0).
- **Prüflauf:** **voll** – `ui.js` ändert sich (Stufe Text geht nicht).
- **Wer setzt um (0 Nr. 30):** ein **Hilfsagent** (Opus 5.5, Aufwand hoch) – über 30 min und mehr als 3 Dateien (`v5/ui.js`, `tests/presentation.mjs`,
  drei App-Prüfungen, `index.html`); er sichert nach jedem Teilschritt (Stand-Datei nach 0 Nr. 30, Push auf die Vorbereitungs-Zweige).
  Die Hauptsitzung schreibt CHANGELOG, Backlog und Regeln und startet `los`.
- **Geschätzte Dauer:** Umsetzung rund 2–3 h, dann der volle Prüflauf rund 135 min.

**Vorprüfungen vor `los`** (zweite Frage):

| | Umfang | Dauer (Schätzung) |
|---|---|---|
| **a) voll (Empfohlen)** | S-19, S-20, S-24 rot gegen den veröffentlichten Stand; nach der Änderung die betroffenen Prüfungen in Chromium und WebKit; Gegenprobe `alte-wege` | rund 45 min |
| b) knapp | nur rot gegen den veröffentlichten Stand, ein Browser | rund 15 min |
| c) keine | – | 0 |

Empfehlung a: Der Eingriff trifft jedes Menü, Fenster und jede Sprechblase – ein Fehler soll vor dem großen Lauf auffallen (Qualität zuerst).
