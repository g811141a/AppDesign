# Designmodell

**Version 5.27.0** · Stand 24.12.2026

Allgemeine Gestaltungs- und Bedienregeln für alle Web-Apps von g811141a auf iPad und iPhone. Die Datei liegt im Design-Repo
**AppDesign** (g811141a/AppDesign); ihre Versionsnummer ist die des Repos. Die Komponenten sind dort einmal programmiert und
werden von allen Apps übernommen (Abschnitt 14). Was eine App bewusst anders macht, steht in ihrer
`README - Designrichtlinie <App>.md`, ihr übriges Eigenes in `PROMPT.md` (Abschnitt 12); die Zusammenarbeit in
`Zusammenarbeitsmodell.md`.

**Aufbau:** Was gilt und geprüft wird, steht als Regel im Regelkatalog (17), jede mit ihrer Prüfung. Die Abschnitte 1–15 nennen
dazu nur Werte, Maße, Farben, technische Namen und Begründungen (‚Bau‘) und die Nummer der Regel (R-x.y) – sie wiederholen den
Regeltext nicht; was dort ohne automatische Prüfung gilt, listet 17 als G-1 … auf. 16 ordnet die HIG-Checkliste den Regeln zu.

> **Vorbild Apple:** Grundlage sind die Apple Human Interface Guidelines
> ([HIG](https://developer.apple.com/design/human-interface-guidelines)) und die [Apple Design Resources](https://developer.apple.com/design/resources/)
> (Vorlagen mit Maßen). Bei jedem Abschnitt bzw. jeder Komponente steht der Link zur passenden Apple-Richtlinie („**Apple:** …“).

> **Hinweis für Claude:** Diese Regeln gelten verbindlich für jede Weiterentwicklung. Wiederkehrende Elemente sind in 15 einmal
> definiert und werden überall genau so verwendet; gepflegt wird die Datei nach Abschnitt 12.

---

## 1. Grundprinzipien

- Zielgeräte iPad und iPhone (Safari, zum Home-Bildschirm hinzugefügt, PWA, offline nutzbar – R-1.5; iPhone-Ansicht 15.17);
  eine Person nutzt die App auf ihren Geräten, kein Login; abgeglichen wird über das Backup (15.18).
- Daten bleiben lokal (localStorage, AD-Bean `storage`); beim Start fordert die App **dauerhaften Speicher** an (`navigator.storage.persist()`),
  damit Safari die Daten nicht von selbst löscht; Sicherung über eine Backup-Datei (AD-Bean `backup`, 15.19).
- Oberfläche Deutsch, schlicht und klar.
- Eine HTML-Datei (HTML + CSS + JS), dazu `sw.js`, `manifest.json`, Icons 180/512 px.
- **Kein UI-Framework:** reines HTML, CSS und JavaScript – ohne Framework, Build-Werkzeug und CDN; die Bausteine sind einmal in
  AppDesign programmiert (14). Gute Ideen aus Frameworks werden einzeln in eigenen Code übernommen (Vergleich und Begründung:
  `notes/APD-38 Framework-Vergleich.html`).
- Keine Hilfeseite – die Oberfläche ist selbsterklärend; Hinweise bei Bedarf hinter einem Info-Icon (15.14).
- Alle Aktionen sind echte Schaltflächen; gleiche Aktion = gleiche Bezeichnung und gleiches Icon (R-10.1).
- Keine Systemfenster – Abfragen als **Sprechblase** (15.7), Meldungen im kleinen Fenster (R-4.3).
- **Apple-Look** (iPadOS): Hintergrund Hellgrau, Kästen weiß ohne Rand, schwebende Schaltflächen (R-3.2).
- **Aufbau wie Apple-Apps:** links eine **Seitenleiste** mit der zentralen Liste (15.4), rechts der Inhalt mit einer
  **Kopfzeile** (15.3): Titel in der Mitte, rechts eine Kapsel mit den wichtigsten Aktionen, Weiteres im **Mehr-Menü** ellipsis.
- **Gleiche Bedienung auf iPad und iPhone** (R-1.1): gleiche Kapseln oben (z. B. [`plus` | `ellipsis`],
  [`share` | `ellipsis`]), gleiche Suche, gleiche Menüs – das iPhone ordnet nur die Seiten anders an (15.17).
- **Nur der Vordergrund reagiert** (R-1.4): Seite gesperrt (`html.locked`), `overscroll-behavior: contain`.
- **Leisten stehen fest, die Seite rollt nie – nur der Inhalt** (R-2.1, Bau 15.22).
- **Nie ungewollt vergrößern** (R-1.3): `touch-action: manipulation`; Zoomen mit zwei Fingern bleibt möglich.
- **Kein Fokus-Rahmen** (R-3.4): Fokus-Rahmen nur bei Bedienung mit Tastatur (eigener Ring in der Akzentfarbe, 2 px Abstand,
  folgt dem Radius); Textfelder nie – der Cursor zeigt den Fokus; ein Fenster öffnet ohne vorausgewählte Schaltfläche.
- **Bedienungshilfen**: VoiceOver (R-1.8) – jedes Bedienelement mit Namen, Rolle und Zustand, der Fokus
  geht in Menü, Sprechblase und Fenster und zurück, Ergebnisse werden angesagt (AD-Bean `liveregion`, 15); Hardware-Tastatur am iPad (R-4.7) – Esc,
  ⌘., Pfeile, Eingabe, Tab; ‚Kontrast erhöhen‘ und ‚Bewegung reduzieren‘ des Geräts (R-1.9). Testfall-Liste
  `notes/APD-43 Teil 1 Testfall-Liste.md`.
- Bewusst verworfen: eigene Kennzeichnung von Pflichtfeldern; Glas-Leiste (schlechter lesbar). Was aus Glas ist: R-3.9.

## 2. Farben

**Apple:** [HIG – Color](https://developer.apple.com/design/human-interface-guidelines/color) · [HIG – Dark Mode](https://developer.apple.com/design/human-interface-guidelines/dark-mode)

CSS-Variablen auf `:root`; Dunkelmodus über die Klasse `ad-appearance-dark` an `<html>` (setzt die AD-Bean `appearance`, 15). Helligkeitsstufen wie bei
Apple: Hintergrund → Kasten/Fenster → Schaltfläche (im Dunkelmodus Schwarz → Dunkelgrau →
heller). Dunkel ist ein Schatten auf
Schwarz nicht zu sehen; darum setzen dort eine hellere Kante (`--shadow-line`) und Apples Graustufen für erhöhten Kontrast Kacheln, Menüs
und Fenster ab.

| Variable | Hell | Dunkel | Verwendung |
|---|---|---|---|
| `--bg` | `#f2f2f7` | `#000000` | Seitenhintergrund, Kopfzeile |
| `--card` | `#ffffff` | `#242426` | Kästen, Tabelle, Eingabefelder, Seitenleiste |
| `--menu-bg` | `#ffffff` | `#363638` | Menüs, Sprechblase, Erklärung |
| `--dlg-bg` / `--dlg-card` / `--dlg-field` | `#f2f2f7` / `#ffffff` / `#ffffff` | `#242426` / `#363638` / `#242426` | Fenster, Kästen im Fenster, Felder im Fenster |
| `--btn` | `#f9f9f9` | `#444446` | Fläche der Schaltflächen und Suchfelder |
| `--btn-rim` | `#ffffff` | `rgba(255,255,255,.16)` | Lichtkante (Haarlinie 0,5 px) |
| `--shadow-line` | `0 0 0 .5px rgba(0,0,0,.10)` | `0 0 0 .5px rgba(255,255,255,.27)` | feine Linie, steckt in `--shadow-1` bis `--shadow-3` |
| `--shadow-1` | `0 2px 2px rgba(0,0,0,.10), 0 9px 16px -7px rgba(0,0,0,.30)` | `.5`, `.8` | Schatten von Schaltfläche, Kachel, Feld, Tabelle (R-3.2) |
| `--shadow-2` | `0 3px 3px rgba(0,0,0,.08), 0 18px 28px -10px rgba(0,0,0,.34)` | `.5`, `.85` | Schatten von Menü, Sprechblase, Gedrücktem |
| `--shadow-3` | `0 5px 6px rgba(0,0,0,.08), 0 32px 48px -16px rgba(0,0,0,.42)` | `.5`, `.9` | Schatten der Fenster |
| `--ink` | `#1c1c1e` | `#ffffff` | Text |
| `--muted` | `#6e6e73` | `#aeaeb2` | dezente Texte, Hinweise (Kontrast ≥ 4,5 : 1) |
| `--line` | `#d1d1d6` | `#444446` | Trennlinien (Haarlinie) |
| `--accent` | `#007aff` | `#54aaff` (blauer Text, blaue Icons) | **Akzentfarbe Apple-Blau:** Hauptaktion, Auswahl, Schritt-Nummern, Links, Rahmen und Markierungen |
| `--accent-fill` | = `--accent` | `#0a84ff` | gefüllte blaue Flächen (Hauptaktion, gewählte Kachel, Schritt-Nummer, Backup-Schaltfläche) |
| `--accent-ink` | `#ffffff` | `#ffffff` | Text auf Akzentfarbe |
| `--sel-bg` | `#dcebff` | `#10335c` | Fläche eingeschalteter und gedrückter Schaltflächen, Options-Kapseln |
| `--sw-on` / `--sw-off` | `#34c759` / `#e9e9eb` | `#30d158` / `#48484a` | Schalter ein (Apple-Grün) / aus |
| `--shadow-accent` | Form von `--shadow-1` ohne Linie in `rgba(0,122,255,.60)` | in `rgba(10,132,255,.60)` | Schatten blau gefüllter Schaltflächen; gedrückt `--shadow-accent-2` in der Form von `--shadow-2` |
| `--danger` | `#b3261e` | `#ff8a82` | Fehlermeldungen, Icon ban, roter Feldrahmen |
| `--danger-fill` | `#d70015` | `#d70015` | Lösch-Schaltfläche (gefüllt; dunkel gleiches Rot, damit Weiß lesbar bleibt) |
| `--shadow-danger` | Form von `--shadow-1` ohne Linie in `rgba(215,0,21,.60)` | in `rgba(215,0,21,.60)` | Schatten rot gefüllter Schaltflächen; gedrückt `--shadow-danger-2` in der Form von `--shadow-2` |
| `--warn` | `#c07a12` | `#e2a64b` | Markierungen („fehlt“) |
| `--focus` | `#fff1c2` | `#45391a` | markierte Zeile (gelb) |
| `--th-bg` / `--th-line` | `#e5e5ea` / `#c7c7cc` | `#363638` / `#545456` | Endfarbe des Kopfverlaufs; Ränder der Tabellen-Kopfzeile |
| `--kopf-verlauf` | von `--kachel-bg` nach `--th-bg`: `--kachel-bg` bei 0 % und 25 %, mit 23 % `--th-bg` gemischt bei 50 %, mit 58 % bei 75 %, `--th-bg` bei 100 % (`color-mix`); auf Weiß `#ffffff`, `#ffffff`, `#f9f9fa`, `#f0f0f3`, `#e5e5ea` | dieselbe Formel, auf `--card` (`#242426`) nach `--th-bg` (`#363638`) | **Kopfverlauf** (lange in der Farbe der Fläche, das Grau erst zum Ende hin): Tabellen-Kopfzeile von oben nach unten; Bezeichnung im Kasten mit Feldern nebeneinander von links nach rechts, untereinander von oben nach unten (15.10). `--kachel-bg` ist die Farbe der Fläche: sonst `--card`, in einem markierten Kasten `--focus`, in einem ausgewählten `--sel-bg` |
| `--zebra` | `#f7f7f9` | `#1c1c1e` | jede 2. sichtbare Tabellenzeile |
| `--mark` / `--mark-cur` | `#ffe45c` / `#ffc46b` | `#8a6d00` / `#e08a1e` (schwarze Schrift) | Suchtreffer / Treffer im Fokus |

- **Kontrast erhöhen** (R-1.9): ist die Bedienungshilfe des Geräts an (`prefers-contrast: more`), gilt eine
  zweite Farbtabelle nach Apple – nur Variablen, deshalb wechselt sie sofort ohne Neuaufbau; die Ausgabe (HTML/PDF) bleibt hell (R-6.2):

  | Variable | Hell | Dunkel |
  |---|---|---|
  | `--accent` / `--accent-fill` | `#0040dd` / `#0040dd` | `#5cb8ff` / `#0060df` (Weiß darauf 5,6 : 1) |
  | `--danger` / `--danger-fill` | `#b3261e` / `#d70015` | `#ff8a82` / `#d70015` |
  | `--sw-on` · `--warn` | `#248a3d` · `#c93400` | `#30db5b` · `#ffb340` |
  | `--muted` · `--ink` | `#3c3c43` · `#000000` | `#c7c7cc` · `#ffffff` |
  | `--line` · `--th-line` | `#8e8e93` | `#7c7c80` |
  | `--shadow-line` | unverändert | `0 0 0 .5px rgba(255,255,255,.5)` |
  | `--btn-rim` · `--rim-color` (Haarlinie sichtbar) | `rgba(0,0,0,.45)` · `rgba(0,0,0,.25)` | `rgba(255,255,255,.5)` |

  Icons, die sonst nur Linienfarbe haben (› in Listen, ⓧ in Feldern), stehen dann in `--muted`. Jeder Text und jedes Icon hat
  mindestens 4,5 : 1 – ohne die Ausnahmen ‚Weiß auf Systemblau‘ und ‚Orange‘.
- **Darstellung** (R-1.2): ‚Automatisch‘ wechselt sofort mit; im Mehr-Menü der Seitenleiste (iPhone: Startliste) nach Backup erstellen
  und Backup laden, weil sie für die ganze App gilt: Untermenü ‚Darstellung ›‘ (sun-moon, rechts grau der aktuelle Wert) mit
  Automatisch · Hell · Dunkel (Häkchen), darunter als eigene Gruppe der Schalter ‚Glas‘ (R-3.9). Gespeichert in `settings.appearance`
  (`auto` | `light` | `dark`).

## 3. Schrift und Abstände

**Apple:** [HIG – Typography](https://developer.apple.com/design/human-interface-guidelines/typography) · [HIG – Layout](https://developer.apple.com/design/human-interface-guidelines/layout)

- Systemschrift `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`; Grundgröße an `html`: auf iPhone und iPad die
  Einstellung **‚Textgröße‘ des Geräts** (`-apple-system-body`, R-1.10), auf dem Mac und in Chromium 17 px; Zeilenhöhe 1,45 bei Standard,
  bei großen Stufen enger wie bei Apple (`--lh`).
- **Textstile nach Apple** (Tabelle unten, `design.css`: `--t-<Stil>` Größe, `--f-<Stil>` Faktor = Größe ÷ Standard; ui.js `textStufe`
  setzt `html[data-ts]`): h1 Title 1 (28), h2 Title 3 (20), Fenstertitel 19 zentriert (wächst wie Title 3), Text Body (17), fett
  Headline (17), Werte und Datumszeilen Subhead (15), Hinweise (`.hint`) 14 (wächst wie Subhead), Zusatzzeilen und Notizen in Menüs
  und Fensterköpfen Footnote (13), kleine Marken Caption 1 (12). **Keine Schriftgröße und keine Zeilenhöhe in px** (außer Ausgabe und
  Druck); Größen ohne Apple-Stil wachsen mit dem Faktor des nächsten Stils (`calc(19px * var(--f-title3))`).
- **Icon und Text bleiben zusammen** (R-10.5), z. B. Reisemittel. **Technisch:** `iconText(icon, text)` (ui.js) – `.ict` (design.css,
  auch in `outputCss`). **Aufzählungen mit Trennpunkt** (R-10.5; z. B. Wetter und Smileys der Statistik, ‚8×☀️ · 6×🌧️‘, Quartiere
  ‚Hotel Krone (120,00 €) · …‘): der ‚·‘ bleibt beim letzten Wort. **Technisch:** `listHtml(liste)` (ui.js) – jeder Eintrag als Block
  (`.az`, `inline-block`, höchstens so breit wie die Zeile), der ‚·‘ mit geschütztem Leerzeichen im Block des Eintrags davor, Zusatz in
  Klammern ohne Umbruch.
- **Leisten** (Kopfzeile, Seitenkopf, Suchzeile, Seitenleisten-Kopf, Fensterkopf, untere Leiste, Backup-Kachel, Kapsel unten,
  Meldung) wachsen nur bis XXXL (`--tb-<Stil>`, Faktor `--fb`: Text bis 23, Schaltflächen 44 → 60 px, Icons bis 27 px); iPhone quer gar
  nicht (R-2.4). Im Inhalt wachsen Icons (`--k`), senkrechte Innenabstände und Mindesthöhen mit dem Body-Faktor; 44 px bleibt
  die Untergrenze, Kreise bleiben Kreise, seitliche Ränder bleiben fest.
- **Umbau bei großer Schrift** (`html.ts-um`: ab AX1; ab XXL, wenn der Inhalt schmal ist – unter 600 px, z. B. iPhone hoch oder iPad hoch
  neben der Seitenleiste): Nebeneinanderliegendes steht untereinander –
  Datum der Kachel, Menü-Wert unter dem Text, Kasten-Bezeichnung über dem Wert, Schaltflächen des Schrittkopfs unter dem Titel; ab XXL
  Silbentrennung im Inhalt, lange Wörter brechen im Rollbereich um; ab AX1
  (`html.ts-ax`) Sprechblasen-Schaltflächen untereinander.

| Stil (pt) | xS | S | M | **L** | XL | XXL | XXXL | AX1 | AX2 | AX3 | AX4 | AX5 | im Bau |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Large Title | 31 | 32 | 33 | **34** | 36 | 38 | 40 | 44 | 48 | 52 | 56 | 60 | `.ltitle` |
| Title 1 | 25 | 26 | 27 | **28** | 30 | 32 | 34 | 38 | 43 | 48 | 53 | 58 | `h1` |
| Title 2 | 19 | 20 | 21 | **22** | 24 | 26 | 28 | 34 | 39 | 44 | 50 | 56 | – |
| Title 3 | 17 | 18 | 19 | **20** | 22 | 24 | 26 | 31 | 37 | 43 | 49 | 55 | `h2`, Seitenleisten-Titel, Fenstertitel (19) |
| Headline | 14 | 15 | 16 | **17** | 19 | 21 | 23 | 28 | 33 | 40 | 47 | 53 | Titel von Kachel und Kasten, Tabellenkopf |
| Body | 14 | 15 | 16 | **17** | 19 | 21 | 23 | 28 | 33 | 40 | 47 | 53 | Text, Menüeinträge, Felder (mind. 16 px), Bezeichnung im Kasten mit Feldern (halbfett) |
| Callout | 13 | 14 | 15 | **16** | 18 | 20 | 22 | 26 | 32 | 38 | 44 | 51 | – |
| Subhead | 12 | 13 | 14 | **15** | 17 | 19 | 21 | 25 | 30 | 36 | 42 | 49 | Datumszeile, Menü-Wert, Sprechblase, Hinweis (14) |
| Footnote | 12 | 12 | 12 | **13** | 15 | 17 | 19 | 23 | 27 | 33 | 38 | 44 | Zusatzzeilen |
| Caption 1 | 11 | 11 | 11 | **12** | 14 | 16 | 18 | 22 | 26 | 32 | 37 | 43 | Marken (‚heute‘) |
| Caption 2 | 11 | 11 | 11 | **11** | 13 | 15 | 17 | 20 | 24 | 29 | 34 | 40 | – |

Body = Grundgröße der Stufe (14 … 53). Zeilenabstände und Werte wörtlich aus der HIG (Stand 16.12.2025); Herleitung und Zeilenabstände:
`notes/APD-43 Teil 2 Aufbereitung.md`.
- Seitenrand 16 px bzw. iPad-Safe-Area.
- **Abstand zwischen Schaltflächen 12 px** (wie bei Apple), in Leisten, Reihen und Listen.
- Radien: Schaltflächen und Suchfelder Kapsel (22 px), Icon-Schaltflächen rund, Kacheln und Listen 22 px, Kästen und Menüs 14 px,
  Eingabefelder 10 px, Tabelle 12 px, Fenster 18 px.
- Feldränder und Trennlinien in Listen als Haarlinie (0,5 px), Trennlinien in Menüs und im Kasten mit Feldern 1 px (15.6, 15.10);
  Kästen und Tabelle ohne Rand.
- Keine klassischen Checkboxen: Ein/Aus-Einstellungen als **Schalter** (15.15), Optionen beim Erfassen als **Options-Kapsel**
  (15.16).
- **Text steht in Schaltflächen in der Höhe genau mittig zum Icon** (Zeilenhöhe 1,2 – bei Standard 20 px wie das Icon).
- **Tabellenüberschriften** Headline halbfett (600), gleich groß wie der Text der Zellen (Apple-Textstil „Headline“).

## 4. Schaltflächen

**Apple:** [HIG – Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons)

- **Alle Schaltflächen 44 px hoch** (auch lange Texte, Vorschläge, Auswahl-Chips; Ausnahmen: mehrzeilige Listeneinträge und
  Textkästen; iPhone quer niedrige Leisten R-2.4). **Reine Icon-, Wetter- und Smiley-Schaltflächen quadratisch 44 × 44 px**;
  Emoji 24 px, Icon 20 px (R-3.1).
- **Alle Schaltflächen und Suchfelder schweben** (15.1, R-3.2): Fläche `--btn`, Lichtkante `--btn-rim` (0,5 px), Schatten
  `--shadow-1`, Kapselform; Icon-Schaltflächen rund. Ausgewähltes liegt flach, ohne Schatten, solange es ausgewählt oder sein Menü, seine
  Abfrage oder sein Fenster offen ist. Text-Schaltflächen: Icon links, dann Text (Abstand 6 px). Mehrere
  Schaltflächen nebeneinander stehen in einer **Kapsel** (15.5).
- **Farben – jede Farbe hat genau eine Bedeutung** (R-3.3):
  - **Blau gefüllt = Hauptaktion** – in Fenstern und Sprechblasen höchstens eine (z. B. Häkchen nach einer Änderung, Teilen
    in der Vorschau, Backup erstellen in der Erinnerung): `--accent`, weiße Schrift, Lichtkante, Schatten `--shadow-accent`.
    Außerhalb von Fenstern und Sprechblasen sind nur die Schaltfläche der Backup-Kachel bzw. des festen Hinweises unten (15.19, 15.17)
    und der gewählte Eintrag der Liste (15.4) blau gefüllt. Menüs und die Kapsel der Kopfzeile werden nicht eingefärbt.
  - **Blau getönt mit Haarlinie = eingeschaltet** (Umschalt-Schaltflächen wie Wetter, Reisemittel): Fläche `--sel-bg`,
    Haarlinie (0,5 px) `--accent`, Schrift normal (`aria-pressed="true"`). Die Breite ändert sich
    beim Einschalten nicht.
  - **Blau getönt = gedrückt** (Klasse `.on`): Die Schaltfläche, von der ein offenes Menü, eine Sprechblase oder ein Fenster
    kommt, ist so lange `--sel-bg` mit Haarlinie `--accent`, wie es offen ist – auch über Folgeschritte (Teilen-Menü,
    Dateiauswahl, Meldung danach), bis alles abgeschlossen ist. **Grundsatz: Gewähltes bleibt eingefärbt, solange es sichtbar
    ist** – auch Listenzeilen (Eintrag der Seitenleiste, z. B. über das Kontextmenü → Einstellungen), Tabellenzeilen (Tag; beim
    Blättern wandert die Markierung mit) und Kästen (Fazit). Technisch `setOpener(selector)`.
    [HIG – Lists and tables](https://developer.apple.com/design/human-interface-guidelines/lists-and-tables)
  - **Berühren** (R-3.6, wie Apple): Schaltflächen einer Leiste sind die der Kopfzeile, Fenster-Kopfzeile, Seitenleiste und die schwebenden
    Schaltflächen; ihre helle Fläche ist neben dem Finger zu sehen, wie Liquid Glass in iOS 26 (‚Bewegung reduzieren‘: ohne Wachsen). In
    Rollbereichen erst nach 80 ms, damit beim Rollen nichts aufblitzt. ‚Blau getönt = gedrückt‘ (offenes Menü) bleibt davon unberührt.
  - **Apple-Grün** nur für eingeschaltete **Schalter**.
  - **Rot gefüllt = Löschen/Verwerfen** (endgültige Aktionen, z. B. in Sprechblasen): `--danger-fill`, weiße Schrift, Schatten
    `--shadow-danger`. In Menüs steht „… löschen“ als roter Text mit rotem Icon.
  - Alle übrigen Schaltflächen neutral (schwebend).
- **Hinweise mittig** (R-3.10, wie Text und Dateiname im Hinweisfenster, R-10.8): in Hinweisfenstern, Ergebnisfenstern, Erinnerungen, Hinweis-Kacheln
  und im leeren Zustand stehen Text und Schaltflächen mittig; Hinweisleisten (Symbol, Text, x in einer Zeile) bleiben links. Eine Hinweisleiste
  steht beim Rollen unter der Kopfzeile fest; ab der Textgröße AX1 rollt sie mit, sonst verdeckte sie den Inhalt. Technisch: Hinweis-Kasten über die AD-Bean `notice` (Ergebnis und Erinnerung, im Fenster und im Hinweisfenster; Liste in 15) – keine eigene Ausrichtung in der App.
- „Abbrechen“ (in Sprechblasen): neutral, ohne Icon, normale Schrift.
- Gesperrte Schaltflächen: ausgegraut (Deckkraft 40 %).
- Keine Hover-Farbe auf dem iPad – Hover nur in `@media (hover: hover)` (sie bliebe nach dem Antippen hängen).
- **Nach oben / Ans Ende** und **Schnellroll-Griff** unten rechts (R-3.2, Bau 15.1) – bewusste Abweichung von Apple (16).

## 5. Icons

**Apple:** [HIG – Icons](https://developer.apple.com/design/human-interface-guidelines/icons) · [HIG – SF Symbols](https://developer.apple.com/design/human-interface-guidelines/sf-symbols) (im Web nicht erlaubt, daher Lucide)

- Schaltflächen-Icons aus **Lucide** (Liniengrafiken, Strichstärke 2, `currentColor`), als SVG eingebettet (offline).
  SF Symbols dürfen im Web nicht verwendet werden.
- **Inhalte bleiben Emojis** (z. B. Smileys, Wetter, Spaltenköpfe).
- In Menüs stehen die Icons **vor** dem Text (R-4.1). Zuordnung (gleiche Bezeichnung = gleiches Icon: R-10.1):

| Aktion | Lucide-Icon | Darstellung |
|---|---|---|
| Fertig (Fenster) | `check` | rund, nur Icon; grau, nach einer Änderung weiß auf Blau |
| Abbrechen / Schließen (Fenster) | `x` | rund, nur Icon, links oben |
| Seitenleiste aus-/einblenden | `panel-left` | rund, nur Icon |
| Mehr-Menü | `ellipsis`, offen `ellipsis-vertical` | nur Icon, in einer Kapsel |
| Einstellungen | `settings` | im Mehr-Menü |
| Neu anlegen | `plus` | nur Icon, in einer Kapsel |
| Teilen / Ausgabe | `share` | **immer nur Icon, nie mit Text** |
| Suchen | `search` | als erster Punkt im Mehr-Menü und im Suchfeld |
| Voriger / nächster Treffer | `chevron-up` / `chevron-down` | nur Icon, als Kapsel |
| Zurück / Weiter (Blättern) | `chevron-left` / `chevron-right` | nur Icon, als Kapsel |
| Löschen / Entfernen / Verwerfen | `trash` | weiß auf Rot (Sprechblase), rot (Menü) |
| Sperren / Entsperren | `lock` / `lock-open` | Icon + Text (Kontextmenü, Mehr-Menü), Kapsel beim Wischen; gesperrt zeigt `lock` den Zustand |
| Weiter bearbeiten | `pencil` | Icon + Text |
| Backup erstellen / laden | `save` / `folder-open` | Icon + Text |
| Vorschau | `eye` | Icon + Text |
| HTML / PDF | `file-code` / `file-text` | Icon + Text |
| Info / Hinweis ein-/ausblenden | `info` | nur Icon |
| Darstellung | `sun-moon` | im Mehr-Menü der Seitenleiste, Untermenü Automatisch · Hell · Dunkel |
| Nach oben / Ans Ende | `arrow-up-to-line` / `arrow-down-to-line` | nur Icon |
| Zurücksetzen | `rotate-ccw` | nur Icon, gedämpft |
| Messung starten / beenden | `activity` / `circle-stop` | im Mehr-Menü der Seitenleiste (15.21) |
| Offline / wieder online | `wifi-off` / `wifi` | Zeile und Meldung (15.20) |

## 6. Begriffe

- Fenster haben **keine Fußleiste**: links oben ein rundes x (schließen), rechts oben ein rundes Häkchen (übernehmen und
  schließen; ohne Änderung schließt es einfach). Wurde etwas geändert, fragt x mit einer Sprechblase „Änderungen verwerfen“ /
  „Weiter bearbeiten“ (die Eingaben bleiben dann erhalten) – so macht es auch Apple (z. B. Kontakte). R-4.4, 15.8.
- Bestätigungen immer mit dem Verb der Aktion: „Löschen“, „Entfernen“, „Zurücksetzen“, „Ersetzen“, „Änderungen verwerfen“
  (R-4.3).
- Menüpunkt und Fenster heißen gleich (z. B. „Einstellungen“, R-4.11).
- Systembeschriftungen (z. B. „Reset“ der iPad-Datumsauswahl) bleiben.
- **Anführungszeichen:** In den Texten der Apps immer **einfache** Anführungszeichen ‚…‘ (z. B. ‚In Dateien sichern‘, Spalte
  ‚Wie war was?‘), **keine doppelten** „…“ (R-10.1).
- **Schaltfläche, nie ‚Knopf‘:** Ein antippbares Bedienelement heißt in allen Texten **Schaltfläche**, auch in Zusammensetzungen
  (Mehr-Schaltfläche, Icon-Schaltfläche, Hauptschaltfläche). Das gilt für die App, für Doku, Regeln, Katalog, Backlog, Testfälle,
  Kommentare im Code und Prüfmeldungen und für die Antworten von Claude. Ausgenommen sind Geschichte (CHANGELOG, Versionsgeschichten,
  ‚Erledigt‘ im Backlog, `ZUORDNUNG.md`), die festen Fassungen `fassung/X.Y.Z/`, die Arbeitsdateien in `notes/` und Namen im Code
  (Zusammenarbeit 1). R-10.9.

## 7. Fenster (Dialoge)

**Apple:** [HIG – Sheets](https://developer.apple.com/design/human-interface-guidelines/sheets) · [HIG – Modality](https://developer.apple.com/design/human-interface-guidelines/modality)

- Aufbau: Kopfzeile (15.8) · Inhalt (rollbar).
- Breite passt sich dem Inhalt an: höchstens 90 % der Bildschirmbreite, Mindestbreite 480 px (schmaler nur, wenn der Bildschirm es verlangt). Erfassungs- und
  Vorschaufenster fast bildschirmbreit (bis 1100 px). Auf dem iPhone gilt dasselbe (R-4.6, R-4.8, 15.17).
- **Breite und Lage bleiben:** Ist das Fenster offen, ändern Eingaben seine Breite und Lage nicht, solange die Ansicht gleich bleibt
  (Drehen darf sie neu bestimmen); Meldungen, die beim Tippen erscheinen (z. B. ‚Zeitraum überschneidet sich …‘), brechen in der
  vorhandenen Breite um – technisch `dialog .warn { contain: inline-size; }` (R-4.6).
- Hintergrund `--dlg-bg`, Kästen darin `--dlg-card`, Radius 18 px, Schatten, abgedunkelter Hintergrund dahinter.
- Escape wirkt wie das x. Antippen der Abdunkelung schließt nicht, auf iPad und iPhone (R-4.6, wie iPadOS).
- **Fenster in der Mitte, nach unten ziehen – auf iPad und iPhone gleich** (R-4.6, wie ein Formblatt in iPadOS; Bau 15.17).
- Solange ein Fenster offen ist, steht die Liste dahinter still (R-7.3, Technik 15.9).
- **Bei sichtbarer Tastatur** passt sich jedes Fenster dem sichtbaren Bereich über der Tastatur an: die Kopfzeile bleibt immer
  sichtbar, nur der Inhalt rollt, und das Feld mit Fokus steht ganz über der Tastatur, ohne Springen (R-4.5; ebenso für Kopf- und
  Suchzeile und Felder der Hauptansicht). Das Fenster gleitet mit der Tastatur in die Mitte darüber und zurück (R-1.12); ist
  es ganz sichtbar, bleibt es stehen. Nach dem Schließen der Tastatur ist es wieder so hoch wie vorher, ohne leeren Platz unter dem Inhalt. Technik und Safari-Eigenheiten: 13.
- Gibt es noch keinen Eintrag, öffnet sich „Neues …“ einmal von selbst; mit x bleibt die leere Seite mit dem leeren Zustand (15.23).
- **Erfassungsfenster** (Einträge erfassen): fast bildschirmbreit; Kopfzeile x · Titel mit Zusatzzeile „Automatisch gespeichert
  um hh:mm“ · Kapsel [chevron-left | chevron-right] zum Blättern · Häkchen; automatisches Speichern (8).
- **Vorschaufenster** (R-6.4): fast bildschirmbreit, Inhalt immer hell und genau wie die ausgegebene Datei, in voller
  Seitenbreite – ist das Fenster schmaler (iPad hoch, iPhone), wischt man seitlich; kein Inhalt ragt aus der Tabelle (R-6.3);
  Kopfzeile x · „Vorschau“ mit Dateiname als Zusatzzeile · Kapsel [PDF | share blau gefüllt]; nach Teilen bzw. PDF folgt darüber
  das Hinweisfenster mit dem Ergebnis und ggf. der Backup-Erinnerung (10).
- **Meldung** (ohne Entscheidung, z. B. Fehler) **und Ergebnisfenster**: x links oben, Titel, Text und Schaltflächen zentriert (R-3.10); höchstens
  eine Schaltfläche zu den Einzelheiten (10).
- Technisch: ein Dialog, dessen Inhalt ausgetauscht wird (nicht schließen und neu öffnen); ein zweiter Dialog nur für Meldungen.

## 8. Eingaben, Pflichtfelder und Fehlermeldungen

**Apple:** [HIG – Text fields](https://developer.apple.com/design/human-interface-guidelines/text-fields) · [HIG – Pickers](https://developer.apple.com/design/human-interface-guidelines/pickers)

- Eingaben in nummerierten Schritten (blaue runde Nummer 26 px), jeder Schritt als Kasten ohne Rand (15.10); Nummern laufen
  fortlaufend über die sichtbaren Schritte.
- Options-Kapseln eines Schritts rechts in dessen Kopfzeile; zusammengehörige Einstellungen in einem gemeinsamen Kasten mit
  Überschrift (z. B. „Konfiguration …“).
- Eingabefelder schlicht; Formatierung erst in Anzeige und Ausgabe. **Textfelder sind leer einzeilig und wachsen mit dem Inhalt:**
  ein leeres Feld ist eine Zeile hoch, auch wenn es mehrere Zeilen zulässt. Jeder Zeilenumbruch, ob mit der Eingabetaste oder automatisch,
  und jeder eingefügte Text macht es so hoch wie seinen Inhalt; wird Text gelöscht, wird es wieder niedriger. Vorhandener Inhalt ist immer
  ganz zu sehen. Man muss nie innerhalb eines Felds rollen (R-5.2).
- **Pflichtfelder werden nicht sichtbar gekennzeichnet** (kein Sternchen, kein „erforderlich“, auch kein „optional“), VoiceOver nennt sie (`aria-required`). **Fehlermeldungen in
  Rot direkt unter dem betroffenen Feld**, das Feld bekommt einen roten Rahmen. Beim Öffnen eines Fensters erscheint keine
  Meldung, erst nach einer Eingabe: Textfeld leer verlassen oder geleert, Datum geändert, letzte Auswahl abgewählt. Das Häkchen
  ist grau, bis etwas geändert wurde, dann blau; **ein Tippen auf das Häkchen zeigt alle fehlenden Angaben** und rollt zur
  ersten (R-5.3).
- Ein leeres Feld, das man nur lesen kann, zeigt einen Strich ‚–‘ ohne Einheit, kein hellgraues Muster. VoiceOver sagt ‚nicht eingetragen‘.
- **Eingabetaste** (R-5.5): in einzeiligen Feldern heißt sie ‚Fertig‘ (`enterkeyhint="done"`), auch in Fenstern mit mehreren
  Feldern (kein ‚Weiter‘) – das Fenster bleibt offen, gespeichert wird erst mit dem Häkchen. Das Suchfeld behält ‚Suchen‘ (nächster
  Treffer). In mehrzeiligen Feldern macht sie einen Zeilenumbruch; die Tastatur schließt mit Häkchen bzw. x des Fensters oder
  durch Tippen daneben (HIG). Ziffernfelder auf dem iPhone haben keine Eingabetaste – dort schließt ‚Fertig‘ bzw. ✓ in der
  Leiste über der Tastatur. Gebaut in `ui.js` für alle Felder; die App setzt nichts selbst.
- **Cursor am Ende** (R-5.11, bewusst anders als Apple, das schon beim ersten Antippen die Stelle des Fingers nimmt – 16): für alle
  Text-, Zahlen- und mehrzeiligen Felder, nicht für Datumsfelder. Gebaut in `ui.js` für alle Felder; die App setzt nichts selbst.
- **Datumsfelder sind so breit wie das Datum** und haben rechts ein eigenes Kalender-Icon (Lucide `calendar`, auf allen Geräten
  gleich, kurzer Abstand zum Datum); zwei zusammengehörige Daten mit grauer Beschriftung „Von“ · „Bis“ in einer Zeile (R-5.1).
- **Bezeichnung und Feld gehören zusammen** (`.pair`, R-5.1): reicht der Platz nicht, bricht die Zeile **vor** der Bezeichnung
  um (z. B. auf dem iPhone ‚Bis‘ mit Datum unter ‚Von‘), nie zwischen Bezeichnung und Feld.
- **Bezeichnungen in normaler Schrift** (R-5.8): Bezeichnungen von Feldern (z. B. ‚Preis‘, ‚Von‘ · ‚Bis‘) und Einheiten nach einem
  Feld (‚€‘, ‚km‘) stehen in Textgröße (Body) und normaler Schrift, nie fett. Halbfett bleiben nur Überschriften: Schritt-Titel mit
  Nummer, Kasten-Überschriften, Tabellenköpfe (auch als Bezeichnung im Kasten mit Feldern, R-6.5) und Titel.
- **Großbuchstabe am Zeilenanfang** (R-5.2): Die App setzt den ersten Buchstaben jeder Zeile und nach ‚.‘, ‚!‘, ‚?‘ selbst groß –
  auch nach einem Smiley am Zeilenanfang (iOS macht das nicht zuverlässig); schon vor der Eingabe (`beforeinput`). Nach einem
  Vorschlag (z. B. ‚Freetour …‘) geht es klein weiter; die Tastatur steht auf Kleinbuchstaben. Ersetzt oder löscht der Nutzer einen Großbuchstaben
  von Hand (markieren und überschreiben, Rücktaste), erzwingt die App an dieser Stelle keine Großschreibung mehr – die Tastatur
  entscheidet, wie iOS nach einer Korrektur.
- **Keine doppelten Leerzeichen** (R-5.2): in allen Textfeldern (ein- und mehrzeilig, auch im Suchfeld) wird ein
  Leerzeichen direkt neben einem Leerzeichen nicht eingefügt; beim Einfügen werden mehrere Leerzeichen oder Tabs zu einem,
  Zeilenumbrüche bleiben; ein einzelnes Leerzeichen am Zeilenanfang bleibt. Der iOS-Kurzbefehl ‚.‘ (zweimal Leertaste) wirkt
  weiter.
- **Beträge** wie bei Apple (Region Deutschland, R-5.1): immer zwei Nachkommastellen, Tausenderpunkt schon beim Tippen, Währung
  **hinter** dem Betrag mit Leerzeichen – „4.850,00 €“. Im Eingabefeld steht das € rechts neben dem Feld; fehlen beim Verlassen
  die Nachkommastellen, ergänzt die App „,00“. **Zahlen- und Betragsfelder sind rechtsbündig** und dynamisch breit: mindestens so
  breit, dass „100.000,00“ vollständig passt; längere Beträge lassen das Feld beim Tippen mitwachsen. **Zahlenfelder mit kleinem
  Höchstwert** (z. B. höchstens 99,9) sind nur so breit wie die größte Zahl plus Platz für das ⓧ; ohne Fokus steht die Zahl bündig
  am rechten Rand, mit Fokus rückt sie für das ⓧ nach links (wie beim Betragsfeld und bei Apple).
  **Technisch:** AD-Beans `decimal` (Zahlen), `datepicker` (Datumsfelder), `textview` (Vorschläge und Smileys im Text), Liste in 15.
- **Smiley-Leisten** (Schnellauswahl über einem Textfeld, Bau 15.12): nur einzeilig, mit dem Finger nach links/rechts wischen,
  Verlauf am Rand als Hinweis auf weitere Smileys, Zurücksetzen (rotate-ccw) fest rechts daneben. Sortiert nach Häufigkeit
  (meistbenutzte vorne), nie benutzte in Standardreihenfolge dahinter. Langes Drücken auf derselben Stelle entfernt einen Smiley
  (Sprechblase „Entfernen“, rot; Ziehen der Leiste nicht, R-3.5); wird er wieder verwendet, kommt er zurück. Zurücksetzen stellt die Standard-Smileys her und setzt die
  Zähler auf null (Sprechblase „Zurücksetzen“, rot). Ein angetippter Smiley wird angehängt, wenn der Cursor in einer leeren Zeile
  oder hinter Smileys steht, sonst beginnt eine neue Zeile.
- **Diktieren** nur über die Mikrofon-Taste der Tastatur (Hinweis im Fenster); keine eigene mic-Schaltfläche – iOS liefert
  Web-Apps vom Home-Bildschirm keine Spracherkennung (R-5.2).
- **Geführte Erfassung:** Ein Erfassungsfenster mit mehreren Kästen kann über das Icon ‚Geführt erfassen‘ Seite für Seite durch dieselben Felder
  führen. Unten steht ‚Weiter‘, bei leerer Seite ‚Überspringen‘. ‚Schritt 1 von 6‘ öffnet die Übersicht. Ab der zweiten Seite ersetzt ‚Zurück‘ das x.
- **Automatisches Speichern** spätestens 10 Sekunden nach der Änderung in Erfassungsfenstern (R-5.10); „Änderungen verwerfen“ (über x) stellt den Zustand beim
  Öffnen wieder her.

## 9. Tabellen (App, HTML und PDF)

**Apple:** [HIG – Lists and tables](https://developer.apple.com/design/human-interface-guidelines/lists-and-tables)

- Kopfzeile mit dem Kopfverlauf von oben nach unten (`--kopf-verlauf`: oben weiß, das Grau erst zum unteren Rand hin) und Rändern
  `--th-line`; in der Ausgabe (HTML/PDF) derselbe Verlauf nach `#d9d9d9` (R-6.2). Die Tabelle selbst ohne äußeren Rand, mit Schatten
  `--shadow-1`, damit die seitlichen Grenzen gut zu sehen sind.
- **Zebra je Tabellenzeile** (gezählt werden nur sichtbare Zeilen), Trennlinien zwischen allen Spalten, gelbe Markierung ohne
  blauen Rand; eine markierte Zeile bleibt gelb (R-6.1).
- **Kein Text ragt hinaus** (R-6.3): zwischen ganzen Wörtern umbrechen (die Spalte wird so breit wie das längste Wort); ein Wort
  über 20 Zeichen bricht im Wort um (`breakable()` in `ui.js`, `overflow-wrap` in `design.css`). Höchstens drei Smileys am
  Zeilenanfang werden zum Zeichen (hängender Einzug), eine längere Reihe ist Inhalt; zusammengesetzte Smileys (z. B. 🤷🏻‍♂️)
  bleiben ganz.
- Spaltenbreiten passen sich dem Inhalt an; kompakte Tabellen nur so breit wie nötig; Zahlenspalten rechtsbündig (Überschrift und
  Werte).
- Links ohne Unterstreichung.
- Statistiken bleiben schlichte Listen.

## 10. Ausgabe, Teilen und Meldungen

- Ausgabe-Inhalt unter einer eigenen CSS-Klasse, damit er nicht in die App durchschlägt; Ausgabe und Vorschau immer hell,
  Vorschau in voller Breite und seitlich wischbar, Kapsel [PDF · Teilen] (R-6.4, Fenster 7).
- Vorschau vor dem Sichern im App-Fenster; sie erhöht keinen Zähler.
- Speichern immer über das Teilen-Menü („In Dateien sichern“); PDF über das Drucken-Menü. Die App meldet ehrlich, dass das Menü
  geöffnet bzw. abgebrochen wurde – **auf jedem Weg im Hinweisfenster** (AD-Bean `alert`, so hoch wie nötig; aus der Vorschau darüber); **der Dateiname steht dabei allein in einer Zeile unter dem Satz (R-10.8).**
- **Ausgabe-Design** (HTML und PDF) = **Mustertabelle der Ausgabe** (R-6.2), ein Baustein `outputCss(scope)` in ui.js für jede
  Ausgabe, Vorschau und jeden Bericht (z. B. HTML-Ausgabe des Reiselogbuchs, Abgleichbericht), keine eigenen Nachbildungen:
  Systemschrift 11 pt, h1 20 pt, h2 14 pt, schwarzer Text auf Weiß, Links `#1a5fb4` ohne Unterstreichung, Tabellen wie in der App
  (Kopf mit dem Kopfverlauf von oben nach unten, Weiß → `#d9d9d9`: `#ffffff` 0 %, `#ffffff` 25 %, `#f6f6f6` 50 %, `#e9e9e9` 75 %,
  `#d9d9d9` 100 %; Ränder `#a5a5a5`, Zebra `#f5f5f5`), Zeilen nicht über Seitenumbrüche teilen. Dezente letzte Zeile (9 pt,
  `#6b6b6b`, Kontrast 4,5 : 1): „Ausgabe V003 erstellt am TT.MM.JJJJ um hh:mm“. PDF im Hochformat; ist der Inhalt breiter
  als eine Seite im Hochformat, setzt die App `orientation: 'landscape'` (z. B. die Tagestabelle des Reiselogbuchs); weißer
  Seitenhintergrund, Dateiname als Seitentitel; das PDF druckt die ganze Ausgabe (R-6.4).
- **Dateinamen-Muster**:
  - Ausgabe: „<App> <Titel> JJJJ.MM.TT-JJJJ.MM.TT V001“ – fortlaufender Zähler je Eintrag (gemeinsam für HTML und PDF, im Backup
    enthalten), nie zwei Leerzeichen hintereinander.
  - Backup: „Ω Backup <App> JJJJ.MM.TT hh.mm.json“ (ohne Zähler).
  - Abgleichbericht: „Abgleichbericht <App> JJJJ.MM.TT hh.mm.html“.
- Datumsformat in Texten TT.MM.JJJJ, in Dateinamen JJJJ.MM.TT, Uhrzeit hh:mm (im Dateinamen hh.mm) – R-10.7. Alle Datumstexte kommen aus der AD-Bean
  `dateformatter`.
- Sicherheitsabfrage (Sprechblase) vor jeder Lösch-, Ersetz- oder Rücksetz-Aktion (R-4.12).
- **Meldung mit Weiterweg:** ein kleines Fenster darf unter dem Text **eine** blaue Schaltfläche haben, die zu den Einzelheiten
  führt (`AD.presentation.present('alert', { title, message, action: { label, icon, run } })`, z. B. ‚Abgleichbericht anzeigen‘); sie schließt das Fenster und
  öffnet die Einzelheiten. Ohne Einzelheiten keine Schaltfläche (R-4.3).
- Nach einer Ausgabe erinnert das Ergebnisfenster an ein Backup (R-9.1, 15.19).
- **Technisch:** AD-Bean `quicklook` (Liste in 15) – Vorschau, HTML über das Teilen-Menü, PDF über das Drucken-Menü, Meldung und
  Backup-Erinnerung; die App gibt nur Inhalt und Dateinamen. Auch der Abgleichbericht (15.18) nutzt sie.

## 11. Versionen und Aktualisierung

- **Versionsnummer dreistufig Hauptversion.Nebenversion.Korrektur** (z. B. 1.2.1) – für Apps, AppDesign, Richtlinien und die
  Zusammenarbeit; jede dieser Dateien hat ihre eigene Nummer und am Ende eine Versionsgeschichte (die Zusammenarbeit, das
  Designmodell und die `CLAUDE.md` in einer eigenen Datei daneben, weil sie zu Beginn gelesen bzw. geladen werden –
  Zusammenarbeit 0 Nr. 15; die Versionsgeschichte einer App-Richtlinie bekommt nur eine Zeile, wenn sich an ihren Abweichungen
  etwas ändert):
  - Hauptversion: grundlegende Änderung (Aufbau, Bedienkonzept, Datenstruktur; bei Richtlinien: grundlegend neue Gestaltung).
  - Nebenversion: neue Funktion oder sichtbare Verbesserung (bei Richtlinien: neue Regel).
  - Korrektur: Fehlerbehebung ohne neue Funktion (bei Richtlinien: Präzisierung).
  - Steigt eine Stufe, beginnen die folgenden wieder bei 0.
- Jede App hat eine `CHANGELOG.md` (Version, Datum, Art, Inhalt, Testfälle – Zusammenarbeit 2.3).
- Versionsnummer, Erstellungszeitpunkt und Cache-Name des Service Workers steigen mit jeder Version (das
  Veröffentlichungs-Skript setzt sie, Zusammenarbeit 0 Nr. 9).
- **Service Worker** ‚network first‘ mit `cache: 'no-cache'`: beim Start wird immer bei GitHub nachgefragt, neue Versionen sind
  nach einem Neustart sofort da. Das Netz wird höchstens 3 s abgewartet, dann kommt die App aus dem Speicher (sonst bliebe die
  Seite bei schlechtem oder abgeschaltetem Netz weiß); die feste Fassung (unveränderlich) zuerst aus dem Speicher; ohne Netz unter
  anderer Adresse geöffnet → die gespeicherte App; beim Einrichten alle Dateien frisch holen. Der Service Worker meldet der Seite,
  ob die App offline arbeitet (`{ netz: 'aus' | 'an' }`, 15.20). **Angemeldet wird er beim Start von der AD-Bean `application` (`launch()`, nur
  unter https).** **Den gemeinsamen Teil bringt die AD-Bean `serviceworker` aus der festen Fassung mit (`serviceworker.js`, eingebunden
  mit `importScripts`); die `sw.js` der App nennt nur Cache-Name, Pfad der Fassung (`AD_FASSUNG`) und ihre eigenen Dateien (15).**
  Regel R-1.5.
- **Versionskopplung App ↔ AppDesign** (R-10.3): `ui.js` und `design.css` kommen aus der festen Fassung der App,
  `../AppDesign/fassung/X.Y.Z/` – in `index.html` und, über `AD_FASSUNG`, in `sw.js` (`serviceworker.js` derselben Fassung nimmt
  beide in den Speicher), ohne Versionsanhang (der Pfad enthält die Version; kein alter Zwischenspeicher). Eine neue AppDesign-Version ändert die App nicht. `ui.js` nennt ihre Version in
  `AD_VERSION`, `design.css` in `--ad-version`; die App nennt die benötigte in `AD_NEEDED` und legt **ganz oben im Skript die AD-Bean
  `application`** an (15). Sie zeigt beim Start ein kleines Fenster ‚Neue Version wird geladen‘ (⚠️ benötigt/geladen, ‚Bitte die App ganz
  schließen (vom unteren Rand nach oben wischen und wegschieben) und nach ein paar Minuten neu öffnen.‘ – derselbe Text in jeder App), wenn
  eine andere Fassung geladen ist (z. B. GitHub Pages noch nicht fertig), **auch wenn danach im Skript ein Fehler auftritt**. Die Versionszeile
  im Mehr-Menü (`versionItem()`) nennt auch ‚AppDesign X.Y.Z‘.
- **Verwendete Versionen** (R-10.4): ganz oben in der README jeder App eine Tabelle mit App, AppDesign, Designrichtlinie
  allgemein, Designrichtlinie <App> und Zusammenarbeit allgemein – je Version und Link (GitHub, Richtlinien und Bausteine aus dem
  Ordner der Fassung). Dieselben Versionen nennen die Versionszeile in `PROMPT.md` und der CHANGELOG-Eintrag. So ist auf GitHub
  auf einen Blick zu sehen, welche Fassung der allgemeinen Regeln die App verwendet.
- Liegt eine neue Version bereit, bietet die App sie unten mit ‚Neu laden‘ an (R-10.10, AD-Beans `application`, `serviceworker` und `notice`). Ohne Tipp
  kommt sie beim nächsten Start.

## 12. Designrichtlinien pflegen

- Diese Datei und die App-Richtlinien werden **bei jeder Design-Änderung** aktualisiert, gemeinsam mit der Version
  (Abschnitt 11).
- **Allgemein oder App?** Bei jeder Design-Änderung fragt Claude, ob sie eine allgemeine Regel wird (Zusammenarbeit 0 Nr. 4);
  allgemeine Regeln stehen im Regelkatalog (17).
- **App-Richtlinie** (`README - Designrichtlinie <App>.md`): verweist eingangs auf diese Datei und enthält **nur Abweichungen**
  – was die App bewusst anders macht als hier, jeweils mit Grund und Datum der Entscheidung – sowie die Feldnamen ihres
  Abgleichberichts (R-10.1). Alles andere App-Eigene (Begriffe, Texte, Menüs, Leertexte, Ausgestaltung der Komponenten) steht
  in der Funktionsbeschreibung `PROMPT.md` der App; dort werden allgemeine Regeln nur genannt (R-…), nie wiederholt.
- Wiederkehrende Elemente werden als **Komponente** (15) definiert; Apps und App-Dateien nennen nur den Namen der Komponente.

## 13. Safari und iPad – technische Erfahrungen

Gemessene bzw. belegte Eigenheiten mit Quelle; sie gelten für alle Apps, die Prüfungen bilden sie nach (Safari-Modell
`tests/safari.mjs`, Zusammenarbeit 0 Nr. 5 und 20).

- Sichere Ränder (Dynamic Island, Ecken, Home-Leiste) mit `viewport-fit=cover`; `env(safe-area-inset-*)` steht nur in den
  Variablen `--safe-top/-bottom/-left/-right` (design.css), alles andere nutzt sie (R-1.7). Die Prüfbrowser liefern für `env()`
  immer 0 – die Prüfung setzt die Variablen auf Gerätewerte. Vom Home-Bildschirm (Statusleiste ‚default‘) liegt die Statusleiste
  über der App: Fensterhöhe am iPhone 16 Pro hoch 812 statt 874, am iPad Pro 11" quer 802 statt 834 (Messungen 19./20.10.2026).
- Rollt ein Bereich seitlich, zählt Safari (WebKit) seinen rechten Innenabstand nicht zur Rollbreite (Chromium schon): breiter
  Inhalt endet am Rand, ein Rand rechts muss am Inhalt selbst stehen (gemessen in WebKit 22.10.2026, Abgleichbericht am iPhone
  quer, R-1.7).
- Eingebauter Schalter `<input type="checkbox" switch>` seit Safari 17.4, Haptik seit Safari 18; mit `appearance: none` zeichnet
  Safari ihn nicht mehr selbst. Die Prüfbrowser (Chromium, WebKit der Prüfumgebung) kennen ihn nicht und zeigen ein
  Kontrollkästchen (R-5.7).
- Speichern über `navigator.share` mit Dateien; Download-Links funktionieren in der Home-Bildschirm-App nicht zuverlässig.
- Long-Press-Menü und Textauswahl außerhalb von Eingabefeldern und Vorschau abschalten (R-1.15): `user-select: none` und
  `-webkit-touch-callout: none` für die ganze Seite (`html` und `dialog` – Chromium setzt beim modalen Fenster selbst `user-select: text`), Eingabefelder und `.rt`
  ausdrücklich `text`.
- **Textgröße pro App:** ‚Größerer Text‘ unter Einstellungen → Bedienungshilfen → Einstellungen pro App → Safari wirkt auch auf die
  Web-App vom Home-Bildschirm – sie meldet dieselbe Grundgröße (`-apple-system-body`, R-1.10) wie bei der allgemeinen Textgröße
  (Auskunft des Nutzers am iPhone, P-75/6, 25.10.2026).
- **‚Transparenz reduzieren‘ kommt in der Web-App nicht an:** die Einstellung des iPads, die Safari als `@media (prefers-reduced-transparency: reduce)`
  melden sollte, greift in der Web-App vom Home-Bildschirm nicht (Usertest P-97/10, 06.11.2026); die WebKit-Fassung der Prüfumgebung (26.0) kennt die
  Abfrage. Die Abfrage bleibt für Browser, die sie melden (R-3.9); die Texte auf Glas prüft `hig.mjs` auf Kontrast wie überall.
- Beim Drucken nur den Ausgabe-Inhalt zeigen: Seitenleiste, Fenster und deren Abstände (z. B. `padding-left` für die
  Seitenleiste) ausblenden bzw. auf 0 setzen; im Druck ist nichts auf Bildschirmhöhe begrenzt (15.22).
- Elemente mit `display` im CSS brauchen eine eigene `[hidden]`-Regel, sonst bleiben sie sichtbar.
- Emojis mit und ohne Variantenzeichen (z. B. ☹️/☹) als gleich behandeln.
- **Kein Scroll-Anker:** ändern sich beim Drehen die Höhen, springt die Seite. ui.js merkt sich beim Rollen den obersten
  sichtbaren Eintrag unter der Leiste (`data-day` bzw. `data-keep`) und den sichtbaren Anteil und rückt ihn nach dem Drehen und
  nach jeder Änderung der Anordnung durch die App (z. B. Seitenleiste ein/aus: `AD.scrollview.keepPlace(() => { …; render(); })`) wieder an
  dieselbe Stelle. Ändert die App die Anordnung und steht der erste Eintrag der Seite ganz unter der Leiste (darüber nur der Kopf
  des Inhalts), bleibt statt des Anteils sein Abstand in px – sonst rückt er mit, wenn er schmaler oder breiter anders hoch wird.
  Steht oben kein Eintrag (Ende der Seite: Fazit, Statistik), bleibt der Abstand zum Ende gleich; ganz oben
  bleibt ganz oben, ganz unten bleibt ganz unten. Tests bilden das nach (`overflow-anchor: none`), sonst verdeckt Chrome den
  Fehler (R-8.1).
- **Neue Fenstergröße vor `resize`** (R-8.1, gemessen 15.11.2026 im WebKit der Prüfumgebung unter Last, Sitzung 0119 –
  `notes/APD-133 Befund Drehen.md`): `innerWidth` und `innerHeight` können die neue Größe schon zeigen, bevor das Ereignis `resize` dafür
  ankommt (gemessen rund 200 ms). Ein Zeitgeber, der in dieser Lücke läuft, sieht die neue Größe, die App hat aber noch nicht umgebaut. ui.js
  übernimmt als ‚fertig gedreht‘ deshalb nur die mit `resize` gemeldete Größe (`keepMeldW`, `keepMeldH`); bis dahin bleibt das Gedächtnis für
  den obersten Eintrag gesperrt. Am Gerät nicht gemessen. Prüfung: Reiselogbuch `tests/ablauf-drehen-luecke.mjs` (hält `resize` zurück).
- **Ein Drehen meldet mehrere `resize`** (R-8.1, gemessen am iPhone 14.11.2026 – `notes/APD-129/messung-2026-11-14-2137.txt`): die `resize`
  eines Drehens kamen über 326 ms verteilt; dazwischen kürzt der Browser Rollwege. Ein Rollen der Liste gilt deshalb bis 600 ms nach dem letzten
  `resize` eines Drehens nicht als deines (ui.js, AD-Bean `scrollanchor`, `turning`). Prüfung: Reiselogbuch `tests/ablauf-seitenleiste-drehen.mjs`.
- **Feste Elemente bekommen ihre neue Größe erst nach `resize` (iPad, Home-Bildschirm)** (R-8.1, Messung 28.11.2026, iPad Pro 2024, Safari 27.2, RLB-130 – `notes/RLB-130/`): Beim Drehen meldet Safari `resize` mit der neuen Fenstergröße, während feste Elemente (`position: fixed`, z. B. die Seitenleiste) noch die alte Höhe haben; die neue haben sie kurz danach (`visualViewport` meldet 4 ms später). Ein Rollstand, den die App im `resize` setzt, wird vom alten Rollweg gekürzt. Darum stellt die AD-Bean `scrollanchor` die Liste noch einmal zurück, sobald die Leiste ihre neue Größe hat (`ResizeObserver`, solange `turning` gilt). Ursache als Vermutung: Das Modell bildet beide Messungen genau nach. Safari-Modell `festNachResize`. Prüfung: Reiselogbuch `tests/ablauf-seitenleiste-drehen.mjs` (RLB-129/T-2 bis T-5 mit dem Modell).
- **Verschiebung nach dem Drehen (iPhone, Home-Bildschirm):** quer → hoch meldet Safari kurz die ganze Bildschirmhöhe (874 statt 812), dann
  wieder 812, und lässt die Seite danach um die Statusleiste verschoben (`scrollY` und `visualViewport.offsetTop` 62) – ohne Tastatur, obwohl
  die Seite nicht rollen kann. Das Bild bleibt dabei unverschoben, Antippen trifft 62 px daneben; erst `scrollTo(0, 0)` bzw. ein Neuaufbau der
  Seite stellt es richtig. ui.js setzt die Seite deshalb ohne Tastatur und ohne Feld mit Fokus auf 0 zurück (`placeDialogs`, R-8.1); Safari-Modell
  `drehRest` (Messung 14.11.2026, Safari 27.2, APD-129).
- **Oberer Rand nach dem Drehen (iPhone, Home-Bildschirm):** quer → hoch – nach der Meldung 812 bleibt `env(safe-area-inset-top)` noch
  250–300 ms auf 62 (Statusleiste); alles mit `--safe-top` (Kopfzeile, Seitenleiste bzw. Startliste, Blatt) steht so lange 62 px zu tief und
  springt dann hoch – zugleich mit der Verschiebung oben. ui.js setzt `--safe-top` deshalb am iPhone vom Home-Bildschirm auf 0, sobald die
  Fensterhöhe kleiner als die Bildschirmhöhe ist, und stellt die Verschiebung im selben Ereignis zurück (`placeDialogs`, R-8.1); quer, am iPad
  und in Safari gilt `env(…)`. Safari-Modell `safeOben` (Messung 14.11.2026 21:37, Safari 27.2, APD-129 Teil 2).
- **Position beim Öffnen:** `open(element | null)` der AD-Bean `scrollview` (R-7.4) – ein ‚nächster offener‘ bzw. aktueller Eintrag steht unter
  der Leiste und einem haftenden Tabellenkopf; ist die Seite nicht so weit rollbar, ganz unten. Ob er hervorgehoben ist, legt die App
  mit ihrer Klasse fest (nur Offenes).
- **Zwei Bereiche – nur der Inhalt rollt:** Safari am iPhone unterscheidet den **Layout-Bereich** (an ihm hängen feste Leisten,
  Höhe `innerHeight`) und den **sichtbaren Bereich** (`visualViewport`). Die Tastatur verkleinert nur den sichtbaren Bereich
  (gemessen hoch 409 statt 812 px, quer 126 statt 402 px); `innerHeight` bleibt (quer schrumpft es je Fokus um 19 px). Rollt das
  **Fenster** bei offener Tastatur, bewegt sich zuerst nur der sichtbare Bereich (`offsetTop` = Abstand der beiden), der
  Layout-Bereich folgt erst am Rand; Safari meldet die neue Lage **2 Bilder (33 ms) später** – jeder Ausgleich über `--vv-top`
  kommt zu spät, feste Leisten zittern. Was Safari wegen der Tastatur verschiebt (Öffnen, Feld wechseln, Schließen), meldet es
  dagegen **im selben Augenblick** – kein Bild dazwischen (RLB-103, `tests/recordings/2026-10-26 iPhone quer Blatt Ort Quartier.txt`
  Zeilen 532 ff. und 541 ff., ebenso 20.10. iPhone hoch Zeilen 228–244). Beim neuen Fokus (z. B. nach ⓧ) rollt Safari hoch um 120 px bzw. schiebt quer um 21 px.
  Ursache ist jedes Rollen des Fensters bei offener Tastatur. Deshalb rollt die Seite nie, nur der Inhalt (R-2.1, 15.22): dann hat
  Safari beim Tippen nichts zu verschieben (Versuch APD-28/M-1 am iPhone: 0 px hoch und quer); Felder mit Fokus werden nie ersetzt
  (`setHtml`). Unter iOS 26 setzt sich `offsetTop` nach dem Schließen der Tastatur teils nicht auf 0 zurück – der Rahmen folgt
  deshalb `--vv-top` (`visualViewport.offsetTop`) und ist so hoch wie der sichtbare Bereich (`--vv-h`). Antippen der Statusleiste
  rollt einen eigenen Rollbereich nicht nach oben (iOS); dafür gibt es ‚Nach oben‘. Quellen: Messung P-57
  (`notes/APD-27 Auswertung P-57.md`), developer.apple.com/forums/thread/824765, bugs.webkit.org/show_bug.cgi?id=300523.
- **Feld unter der Tastatur antippen:** Liegt ein Feld im Rollbereich dort, wo die Tastatur aufgeht, verschiebt Safari den
  **sichtbaren Bereich** um den ganzen Raum (gemessen iPhone quer, Gesamtausgaben: `offsetTop` 232 = 402 − 170) und rollt den
  Inhalt nicht; die Zifferntastatur (`inputmode="decimal"`) lässt quer 170 statt 126 px sichtbar. Felder in Fenstern verhalten
  sich gleich. Quelle: `tests/recordings/2026-10-19 iPhone quer Suche Fenster Gesamtausgaben.txt` (Zeilen 404–408).
- **Tastatur ohne Springen (R-4.5)** – gemessen mit dem Muster APD-36 (9 Fassungen, `notes/APD-36 Testfall-Liste.md` 6 bis 6n, Messungen
  `notes/APD-36 Messungen/`):
  - **APD-36/S-1** Verschoben wird jedes Feld mit Fokus unter der künftigen Tastatur (Inhalt und Fenster), bis es in der Mitte steht,
    höchstens um den ganzen Raum. **APD-36/S-2** Tastatur iPad quer 428 px, hoch 340 px; iPhone hoch 403 (Ziffern 376), quer 276
    (Ziffern 232). **APD-36/S-3** Dabei rollt Safari die Seite selbst: `scrollY` = Verschiebung, `innerHeight` = Höhe − `scrollY` – die
    Höhe ohne Tastatur ist `innerHeight + scrollY` (sonst gilt ein iPad mit Tastatur als iPhone).
  - **APD-36/S-5/S-6** Beim ersten Öffnen verschiebt Safari nur, wenn das Feld weniger als 24 px über der Tastatur endet – im Fenster
    bzw. Blatt nur, wenn es nicht ganz über ihr endet (RLB-103, Messung 26.10.2026: ‚Ort‘ knapp über der Tastatur, nichts verschoben); beim Wechsel bei offener Tastatur, außerhalb eines Rollbereichs (Suche) und beim erneuten Antippen nach der
    Tastatur-Taste (iPad) schon, wenn seine Mitte unter der Mitte des sichtbaren Bereichs liegt.
  - **APD-36/S-7** Safari liest die Lage **beim Fokus**, bevor die App etwas tun kann – Rollen im `focusin` allein hilft nicht.
  - **APD-36/S-8** Ein **neuer Fokus** (`blur()` + `focus({ preventScroll: true })` noch im `focusin`, also in der Berührung) lässt
    Safari die Lage neu lesen; die Tastatur öffnet beim ersten Mal und klappt nicht zu und auf (am Gerät 10 von 10, iPhone hoch
    und iPad quer).
  - **APD-36/S-9** Ein Feld im **Inhalt**: beim Erscheinen der Tastatur stellt Safari den Rollbereich auf den Stand vor dem Rollen der
    App zurück (iPhone +456, iPad +477 px); im Fenster nie.
  - **APD-127/W-3, W-7 Zeitpunkt der Tastatur** (Messung 08.11.2026, iPhone hoch, Safari-Tab, Safari 26.6.3, `notes/APD-127 Messung und Testfall-Liste.md`):
    `visualViewport` meldet die Tastatur in **einem** Schritt (`resize`, gleich mit der Endhöhe) 95–110 ms nach dem Fokus, beim Schließen 460–500 ms
    nach `focusout`; ihre Bewegung selbst ist nicht messbar. Rollt die App im `focusin`, kommt das erste Bild erst 88–91 ms nach dem Fokus (ohne Rollen
    nach 3 ms) – ein Sprung dort fällt mit dem Start der Tastatur zusammen und war am Gerät nicht von einem Gleiten über 0,35 s zu unterscheiden. Im
    Safari-Tab nahm die Tastatur 337 px vom sichtbaren Bereich (APD-36/S-2: 403 px). Ein laufendes CSS-`translate` rechnet Safari in
    `getBoundingClientRect` ein (Playwright-WebKit 26.0 der Prüfumgebung nicht).
  - Abfangen der Berührung (`preventDefault`, eigener Fokus) verlor am Gerät oft nach 34–37 ms den Fokus (12 bis 13 von rund
    35 bis 40, meist bei geschlossener Tastatur) – **Berührungen nie abfangen**, ausgenommen den **Wechsel bei offener Tastatur** (APD-115/N-16):
    setzt die App den Fokus dann im `touchend` selbst (`focus({ preventScroll: true })`) und liegt das Feld ganz über der Tastatur, verschiebt Safari
    nicht (iPad quer und iPhone hoch, 2 von 2 ohne Fokusverlust). Ein teilweise verdecktes Feld ist nicht gemessen (Testfall (User)).
  - **Lösung in ui.js:** die Berührung bleibt bei Safari; im `focusin` rollt der Bereich das Feld nur so weit wie nötig (R-4.5:
    es endet 16 px über der künftigen Tastatur, im Inhalt 28 px; mehrzeilig die Zeile mit dem Cursor – beim Aktivieren die letzte (R-5.11) – und
    eine halbe Zeile darunter; nie näher am Rand als Fokus-Umrandung und Schatten; Testfall-Liste `notes/APD-115 Testfall-Liste.md`) und gibt ihm bei geschlossener Tastatur einen neuen Fokus
    (APD-36/S-8) – dessen Ereignisse sieht die App nicht. Den Klick, den Safari danach an derselben Stelle auslöst, unterdrückt ui.js.
    Springt der Inhalt zurück (APD-36/S-9), rollt ui.js ihn im scroll-Ereignis sofort wieder hin (Rückstellung, ≤ 1,5 s, Wischen beendet
    sie). Platz unter dem Inhalt (`--platz`, Platzhalter `::after`) schrumpft nach dem Schließen der Tastatur beim Rollen wieder.
    Die Tastatur-Taste (iPad) schließt die Tastatur – das Feld gibt den Fokus ab. ‚Nach oben / Ans Ende‘ bei offener Tastatur
    rollt erst nach dem Schließen. Die Tastaturhöhe vor dem ersten Öffnen ist geschätzt und wird je Gerät, Lage und Tastaturart
    gemerkt (`localStorage` `appdesign.tastatur`). Beim Wechsel bei offener Tastatur fängt ui.js das Loslassen auf einem anderen Feld ab und setzt den
    Fokus selbst (APD-115/W-4); das Feld rollt nur, wenn es nicht ganz über der Tastatur liegt, und dann bis 16 px darüber (R-4.5). Beim Tippen
    bleibt in einem mehrzeiligen Feld die Cursorzeile mit einer halben Zeile darunter über der Tastatur. Steht das Feld bei offener Tastatur
    nicht ganz darüber, rollt es höchstens so weit, dass es 16 px über der Tastatur steht – reicht der Platz nicht, oben unter Kopf- bzw. Suchzeile (`feldZeigen`), mit so viel Abstand, wie
    Fokus-Umrandung und Schatten des Felds über seine Oberkante reichen (`fokusRand`, aus dem berechneten Stil; Reiselogbuch:
    Schatten 25 px, Safaris Umrandung 5 px) – der Rollbereich schneidet sonst beides oben ab (Messung P-69/3, iPhone quer).
  - **Grenzen:** iPhone quer mit offener Suchzeile bleibt für ein Feld im Inhalt zu wenig Platz (59 px) – dort verschiebt Safari
    weiter etwas; ein Feld, das höher ist als der sichtbare Teil (z. B. ‚Programm‘ im Fenster iPhone quer), ist nicht gemessen.
- **Fokus-Rahmen in Textfeldern** (R-3.4, gemessen 24.10.2026 in WebKit und Chromium der Prüfumgebung):
  `:focus-visible` trifft bei Textfeldern (ein- und mehrzeilig) **auch beim Antippen** zu – nur bei Schaltflächen nicht; Safari zeichnet
  dann `outline: auto 5px` blau. Ein Ring ‚nur bei `:focus-visible`‘ ließe ihn also in jedem Textfeld stehen. Deshalb: `:focus`
  ohne Rahmen, der eigene Ring nur mit `html.tastatur` (ui.js: Taste zum Bewegen setzt, Berührung bzw. Klick nimmt es weg), Textfelder
  nie. Bewegt ein Skript den Fokus nach einem Textfeld weiter, gilt auch das neue Ziel als `:focus-visible` – auch deshalb die Klasse.
- **Leeren und Rückgängig** (R-5.6, gemessen am iPad hoch, Safari 26.6.3, 29.10.2026 – `notes/APD-81 Klärung.md`
  APD-81/M-1 bis M-4): Wert leeren (`value = ''`) löscht das Rückgängig – die Undo-Taste holt nichts zurück (M-1). Über den
  Bearbeiten-Befehl geleert (Text auswählen, `execCommand('delete')`) kommt ein input `deleteContentBackward` wie beim Löschen per
  Taste, und die Undo-Taste (APD-81/M-2) bzw. drei Finger nach links (M-3) holen den ganzen Text zurück (input `historyUndo`). Nach dem Leeren
  getippt, holt ein einziges Rückgängig den ursprünglichen Text zurück – Safari fasst Leeren und Tippen zu einem Schritt zusammen
  (APD-81/M-4; WebKit der Prüfumgebung ebenso, Chromium braucht zwei Schritte). Nicht gemessen: App vom Home-Bildschirm, iPhone (Schütteln).
- **Wischgesten** (R-7.5): Sauber nur in der Home-Bildschirm-App – in Safari selbst gehört das Wischen vom linken Rand Safari
  (eine Seite zurück im Verlauf). Damit waagrechtes Wischen bei der App ankommt, braucht der Bereich `touch-action: pan-y` (sonst
  übernimmt Safari die Berührung mit `pointercancel`); Bereiche mit eigenem waagrechtem Rollen sind selbst Rollbereiche und behalten
  ihr Wischen. Ein Antippen nach einer Bewegung über 10 px unterdrückt ui.js (Maus und Zeichenstift lösen es sonst aus).
  **Langes Drücken in einem waagrechten Rollbereich** (R-3.5): zieht der Finger die Smiley-Leiste seitlich, meldet Safari der Seite
  kein `pointercancel` – ein Zeitgeber für langes Drücken lief weiter und fragte nach 0,6 s (Fehler am Gerät, 24.10.2026, APD-76).
  Die AD-Bean `longpress` bricht deshalb selbst ab: bei mehr Weg als `allowableMovement` (10 px, `pointermove`) und beim `scroll` einer Fläche, die die Schaltfläche
  enthält (Hörer in der Einfangphase, nur solange der Zeitgeber läuft).
  **Antipp-Markierung und Textauswahl** (R-3.6, APD-106): Safari legt beim Berühren ein eigenes Grau über antippbare Elemente
  (`-webkit-tap-highlight-color`) und wählt beim langen Drücken Text samt Lupe, wenn `user-select` es zulässt; ein `drop-shadow` an einem
  Farb-Emoji war am Gerät nicht zu sehen (Messung 01.11.2026, APD-106). Nachgebildete Zeiger-Ereignisse lösen beides nicht aus – das
  Safari-Modell meldet es aus dem berechneten Stil (`safariHalten`).
  **Später Abbruch:** auch mit `pan-y` beginnt Safari zu rollen, sobald der Finger seit dem Aufsetzen 10 px senkrecht abweicht –
  mitten in einer waagrechten Geste – und nimmt der Seite den Finger (`pointercancel`, Lage 0 0); `preventDefault` auf
  `pointermove` hält Safari nicht auf, nur auf `touchmove` (solange es `cancelable` ist). ui.js verhindert `touchmove`, sobald die
  Geste entschieden ist (nicht passiver Hörer); vorher nie, damit senkrecht weiter der Browser rollt. Nachgebildet in `safari.mjs`
  (APD-67/S-10, `safariWischen`). Quelle: Messung P-65 (iOS 26.6.2, Home-Bildschirm): 22 von 25 Zügen bei 10–21 px senkrecht abgebrochen.
  Quelle: [Apple-Forum – iOS 26 swipe to navigate back](https://developer.apple.com/forums/thread/791605), Muster APD-61 am Gerät.
  **Fenster ziehen** (R-4.6): dieselbe Technik senkrecht – ui.js verhindert `touchmove` erst, wenn der Zug nach unten
  entschieden ist (am Kopf, im Inhalt ganz oben oder bei offener Tastatur auf einem Feld); im gerollten Inhalt
  rollt Safari weiter. **Rollt Safari den Inhalt, schickt es die Zeigerbewegungen weiter** (kein `pointercancel`; Messung P-69/3,
  iOS 26.6.2): ein Zug, der das Fenster nicht zieht (zuerst nach oben oder waagerecht), bleibt bei offener Tastatur beobachtet – geht
  der Finger danach mindestens 8 px unter seinen höchsten Punkt, deutlich senkrecht, schließt die Tastatur; `touchmove` bleibt
  dabei frei. Das Fenster ist `<dialog>` mit
  `showModal` (APD-36/S-9), bewegt wird es mit `translate` statt `transform` – so bleiben
  die Lagen der Navigation (`transform`) unberührt. `dlg.close()` bleibt sofort (die App baut gleich danach neu auf); was beim
  Schließen hinausgleitet, ist ein Abbild des Fensters (ohne ids). Muster APD-61 Teil 2 am Gerät (Rückmeldungen
  23.10.2026: Feld bei offener Tastatur, Ziehen auf einem Feld, Erfassen mit Änderung).
- **Weiches Rollen anhalten:** WebKit hält ein laufendes `scrollTo({ behavior: 'smooth' })` bei einem neuen `scrollTo` ohne
  Bewegung nicht an (gemessen im Prüf-WebKit beim Bau von 4.30.0, am Gerät nicht gemessen); es endet, wenn der Rollbereich kurz
  `overflow: hidden` bekommt – `stop()` der AD-Bean `scrollview`.
- **Klick nur mit Hörer (Messung P-90 vom 02.11.2026):** Safari auf iPad und iPhone schickt nach einem Tipp auf ein
  nicht antippbares Element (Text, Überschrift) nur dann `click`, wenn das Element, eines darüber oder das `document` einen Hörer hat; ein
  Hörer am `window` genügt nicht – gemessen: mit den Hörern des Messmodus am `document` kam der Klick, ohne nicht. `pointerdown`/`pointerup`
  kommen immer. Vermutung: ein `tabindex` genügt ebenfalls. Gemeinsame Klick-Hörer für Text-Elemente daher am `document`. Quellen: Messung
  `tests/recordings/2026-11-02 iPad quer Titel antippen Messmodus.txt`, shdon.com (2013), WebKit Bug 151933; Modell `safari.mjs`.
- **Klick nach dem Wischen (Messung APD-106 vom 01.11.2026, iPhone):** Safari schickt nach dem Loslassen einen
  `click` an das Element unter dem Aufsetzen, auch wenn der Finger weit gewandert ist (gemessen bis 154 px), solange nichts gerollt hat
  (kein `pointercancel`) – als eigene Aufgabe 1–4 ms nach `pointerup`, also nach einem `setTimeout 0`. Eine Sperre ‚Wischen tippt nie an‘
  gilt deshalb bis zum Loslassen und danach noch 400 ms für genau diesen einen Klick und zählt den größten Weg. iPad: Vermutung.
- **Loslassen nicht gemeldet:** Safari kann in der Web-App am iPad in einen Zustand kommen, in dem es das Ende einer Berührung von ⓧ und
  Pfeil im Textfeld nicht meldet, das Aufsetzen aber schon (Messung P-154/5, 23.12.2026: 36 von 36 Berührungen; nach einem Neustart der
  App weg, Auslöser unbekannt). ⓧ und Rückgängig wirken darum spätestens 0,3 s nach dem Aufsetzen (`touchUpInside`, R-5.6).
- **Am oberen Rand kein Klick (iPhone quer, Home-Bildschirm):** eine Berührung bis y 20 px liefert `pointerdown`/`pointerup`, aber keinen `click` –
  ab y 21 schon (Messungen 06.11.2026, P-97/6, und 07.11.2026, APD-121, iOS 18.7: y 20 ohne Klick, y 21 viermal mit Klick). Die Mehr-Schaltfläche öffnet
  deshalb auch ganz oben angetippt; höher als y 21 kommt der Finger am Gerät nicht. Was beim Antippen schließen soll (Sperrschicht hinter Menüs und
  Sprechblasen), schließt beim Loslassen (bis 20 px Weg) und verschluckt einen Klick danach; das Safari-Modell schickt bis y 20 keinen Klick
  (`obenOhneKlick`, Grenze `KEIN_KLICK_OBEN` = 21, eingeschaltet in den Prüfungen zum oberen Rand – überall an, fiele der Tipp auf die Mitte des
  Mehr-Schaltfläche, y 16, in allen Prüfungen weg).
- **Neustart ist nicht erkennbar** (R-7.2): Safari meldet nicht, **warum** eine Seite neu lädt. Als Neustart zählt jedes
  Neuladen: App im App-Umschalter weggewischt, **von iOS im Hintergrund beendet** (Speicher – auch nach kurzer Zeit in einer
  anderen App) oder neue Version geladen. Bleibt die Seite im Speicher, kommen nur `visibilitychange` und `pageshow` (aus dem
  Zwischenspeicher) – dann ändert sich nichts. Was ‚beim Start‘ gilt, gilt also bei jedem Neuladen.

## 14. Design-Repo AppDesign

- **Inhalt:** diese Richtlinie, `Zusammenarbeitsmodell.md`, `v5/design.css` (Farben, Schrift, Schaltflächen,
  Suchfeld, Kapsel, Eingabe- und Datumsfelder, Kopfzeile, Seitenleiste, Menü, Sprechblase, schwebende Schaltflächen, Fenster,
  Kasten, Auswahl-Kapsel, Schalter, Options-Kapsel, Rahmen und Rollbereich; iPhone-Ansicht: Seitenkopf, großer Titel, Liste,
  Kasten, untere Leiste), `v5/ui.js` (Icons, Menüs mit Untermenü, Sprechblase, gedrückte Schaltflächen, Meldung, Fenster,
  Darstellung, Auswahl-Kapsel, Tastatur/sichtbarer Bereich, Beträge, Backup und Abgleich, Offline, Messmodus, Rollbereich,
  iPhone-Erkennung `isPhone()`), `references/` (Vergleichsbilder), `tests/` (Prüfungen des Regelkatalogs, Messdateien in
  `tests/recordings/` zum Abspielen, 15.21 – nie umbenennen oder löschen: die Prüfungen jeder App lesen sie aus dem Arbeitsstand, nicht aus
  ihrer Fassung), `template/index.html` (Startpunkt für neue Apps und Prüfseite der Bausteine), `catalog/` (Bean-Katalog: `index.html` als Split View mit den Beans
  nach Bereichen in der Seitenleiste – geplante Beans grau, nicht antippbar –, je Bean der Liste (15) eine Datei `<kennung>.js` mit Beschreibung,
  Ausprobieren, Ereignissen, Regeln, Schnittstelle und Verlauf; lädt immer `v5/`, gehört nicht zur festen Fassung; R-1.13), `tools/` (Veröffentlichen,
  Kontextstand), `notes/` (Muster, Testfall-Listen, Auswertungen).
- **Beans im Entwurf:** Das Muster einer neuen AD-Bean entsteht als Entwurf im Bean-Katalog, in einer Datei
  `catalog/drafts/<name>.js`.
  - Die Datei bringt den Code der Beans selbst mit. Er baut auf `v5/` auf, das CSS steht nur unter `.ad-<kennung>…`.
  - Sie meldet jede Bean wie eine Katalogdatei an, dazu mit `draft: true`.
  - Eine Datei darf mehrere Beans anmelden, die zusammen entstehen.
  - Der Katalog zeigt sie in der Seitenleiste unter ‚Entwurf‘, nach den Bereichen. Statt ‚seit …‘ steht ‚Entwurf‘ da.
  - Ein Entwurf steht nicht in der Liste (15), nicht in `ui.js`, `design.css` oder `schnittstelle.json` und in keiner Fassung.
    Keine App lädt ihn.
  - Er ändert sich ohne AppDesign-Version. Auf `main` kommt er nur nach Rückfrage (Pages). Vorher müssen grün sein:
    `katalog.mjs` in Chromium und WebKit, `checkBeans` und die Fälle seiner Testfall-Liste.
  - Wird die Bean gebaut, wandert sie in `ui.js` bzw. `design.css`, in die Liste (15) und nach `catalog/<kennung>.js`. Die Entwurfsdatei
    wird in derselben Version gelöscht.
- **Einbindung:** Jede App lädt die Bausteine von GitHub Pages aus **ihrer** Fassung:
  `<link rel="stylesheet" href="../AppDesign/fassung/X.Y.Z/design.css">` im `<head>` vor dem eigenen `<style>`,
  `<script src="../AppDesign/fassung/X.Y.Z/ui.js"></script>` am Ende von `<body>` vor dem Skript der App. Der Service Worker der
  App bindet `../AppDesign/fassung/X.Y.Z/serviceworker.js` ein; diese nimmt beide Dateien in seinen Cache auf (offline). Die Prüfskripte der App binden die Prüfungen derselben Fassung ein
  (`fassung/X.Y.Z/tests/`).
- **Feste Fassung** (R-10.3): Jede AppDesign-Version liegt zusätzlich unveränderlich in `fassung/X.Y.Z/` (`design.css`, `ui.js`,
  `serviceworker.js`, `schnittstelle.json`, `tests/`, `vorlage/index.html`, der Text dieser Richtlinie und der Zusammenarbeit; Prüfsummen in `fassung/PRUEFSUMMEN`); die README der App verlinkt
  die Richtlinien in ihrer Fassung (eine Git-Markierung ist aus der Cloud nicht möglich). Eine neue AppDesign-Version ändert eine
  App **nicht**; gehoben wird eine App nur nach Rückfrage (Zusammenarbeit 0 Nr. 10). `v5/` ist der Arbeitsstand und zeigt die
  neueste 5er-Fassung; `v4/` bleibt auf 4.71.1 stehen; eine Hauptversion (6.0.0) bekommt einen neuen Ordner `v6/`. Veröffentlicht wird mit
  `tools/veroeffentlichen.mjs` (Zusammenarbeit 0 Nr. 9).
- **AppDesign 6 im Umbau** (`v6/`, Umsetzungsplan): der Code von 5.26.0, zerlegt in Grundlage (`base/`), Beans (`beans/`) und Anschlüsse
  (`ports/`). Keine App lädt ihn. `node tools/assemble.mjs --check` vergleicht ihn zusammengesetzt mit seiner Fassung. Wird `v5/` in der Zeit
  des Umbaus korrigiert, kommt dieselbe Korrektur in derselben Version auch nach `v6/`.
- **Schnittstelle von ui.js:** Die App stellt bereit: `<dialog id="dlg">`, `<dialog id="msg">`; optional `onDialogOpen()` (wird bei
  jedem Öffnen eines Fensters aufgerufen). Ihre Daten legt sie mit der AD-Bean `storage` an; daraus liest die AD-Bean `appearance` `settings.appearance`
  (`auto` | `light` | `dark`) und `settings.glas` und speichert sie; nach jedem Wechsel meldet sie `change` (die App: `AD.appearance.on('change', render)`). Von `ui.js` nutzt die App nur `AD.<Name>` mit den Namen aus
  `v5/schnittstelle.json` (R-1.14); von einer AD-Bean nur Anlegen, Eigenschaften, Methoden und Ereignisse (R-1.13, Liste in 15).
- **Prüfen:** Jede App hat eigene Prüfskripte, die ihre Ansichten und Fenster durchgehen und mit den Bausteinen aus
  `AppDesign/tests/` messen (AppDesign liegt beim Testen neben dem App-Repo): Fehler mit Sollwerten und Rückgabewert
  (`pruefe.mjs`), nach jedem Schritt die Grundregeln (dieselben Prüfungen wie `hig.mjs`, ohne Drehen), Chromium **und WebKit**;
  `lauf.mjs` startet alle Prüfskripte einer App (`node tests/alle.mjs`). Einzelheiten `tests/README.md`. Bausteine, die ohne den Inhalt einer App
  gleich laufen, prüft AppDesign auf der **Prüfseite** – der Vorlage derselben Fassung mit neutralen Daten –, ihre Werte auf der daraus abgeleiteten
  Mindestseite (`tests/pruefseite.mjs`); die App startet sie über eine Hülle (`tests/bausteine-pruefseite.mjs`), je Baustein mit eingeschleustem Fehler
  als Gegenprobe (`--gegenprobe pruefseite`). Was nur im Zusammenspiel mit der App sichtbar wird, prüft die App selbst.

## 15. Komponenten

Jede Komponente ist hier einmal beschrieben (Zweck · Aufbau · Maße · Aussehen · Zustände · Verhalten · technischer Name ·
Regel). In AppDesign ist jede Komponente einmal programmiert (`v5/design.css`, `v5/ui.js`) und wird von allen Apps übernommen.
Komponenten, die als in sich geschlossener Baustein gebaut sind – analog einer Java Bean –, heißen **AD-Beans** (R-1.13); die
folgende Liste ist ihre einzige Aufzählung, `checkBeans` liest sie; der Bean-Katalog (14) zeigt jede Bean zum Ansehen und Ausprobieren, `checkBeans`
hält ihn gleich mit der Liste. Bereiche: Aktionen und Menüs · Navigation und Suche · Fenster
und Meldungen · Eingabe · Inhalt · Dienste (ohne eigene Oberfläche).

**Liste der AD-Beans**

| Kennung | Bereich | Anlegen | Eigenschaften (Standard) | Nur lesen | Methoden | Ereignisse | Regeln | Abschnitt |
|---|---|---|---|---|---|---|---|---|
| `swipeactions` | Aktionen und Menüs | `AD.createSwipeactions(list, …)` | `rows` (Pflicht) · `actions` (Pflicht, dieselbe Funktion wie für das Kontextmenü; Einträge wie in einem Menü der AD-Bean `presentation`, mit `shortTitle`) | `openRow` · `metrics` | `close()` · `disconnect()` | `toggle` | R-7.8, R-4.12, R-4.13, R-1.4, R-1.8 | 15.4 |
| `alert` | Fenster und Meldungen | `AD.createAlert(dialog, …)` | `fitFileName` (ein; wirkt nur am iPad) | `open` | `showModal(title, message, { wide, action, sourceItem })` · `close()` | `close` | R-10.8, R-1.8, R-4.3 | 7, 10; ersetzt `hinweis` (4.67.0) |
| `sourcehighlight` | Aktionen und Menüs | `AD.createSourcehighlight(root)` | `sourceItem` (`''` – Auswahl der Quelle des offenen Fensters; setzen tönt sie und gibt die vorige frei, `''` gibt frei) | `heldItems` | `hold(item)` · `release(item)` · `refresh(root)` | `change` | R-3.3, R-4.13, R-8.1 | 4, 15.6 |
| `notice` | Fenster und Meldungen | `AD.createNotice(element, …)` | `message` (`''`, HTML) · `detail` (`''`, grau darunter) · `buttons` (`[]`, je `{ id, label, icon, primary }`) · `style` (`'box'`; `'bar'` = Leiste mit Symbol links, `'floating'` = schwebende Karte unten) · `icon` (`''`, Symbol der Leiste) · `closable` (aus; ein = x ‚Hinweis ausblenden‘) | – | `remove()` | `action` · `close` | R-3.10, R-1.13 | 4, 7 |
| `recentlydeleted` | Inhalt | `AD.createRecentlydeleted(root, …)` | `data` (Pflicht, Funktion → Daten der App) · `list` (Pflicht, Feld der Liste, z. B. `'trips'`) · `field` (`'recentlyDeleted'`) · `days` (30) · `nouns` (`[Einzahl, Mehrzahl, ‚Dieser …‘]`, Standard Eintrag · Einträge · Dieser Eintrag) · `label` (Titel der Kachel) · `detail` (Zeile darunter, `''`) · `question` (Text der Abfrage beim endgültigen Löschen) | `items` | `remove(item)` · `restore(id)` · `purge(id)` · `purgeAll()` · `daysLeft(id)` · `entryHtml()` · `listHtml({ current, end })` · `noticeHtml(id)` · `actions(row)` | `change` · `restore` · `purge` · `open` · `close` | R-7.10, R-4.12, R-7.8, R-1.13 | 15.24 |
| `presentation` | Dienste | `AD.createPresentation(root)` | – | `stack` · `top` | `present(kind, content, { command, sourceItem, from, shouldDismiss, dirty, wide, align })` (Griff `{ kind, command, el, open, result, replace(content, opts), dismiss(), on('dismiss') }`; `replace` gibt dem offenen Fenster neuen Inhalt ohne Gleiten; ein Fenster mit `dirty` ohne `shouldDismiss` fragt beim Schließen mit Änderungen von selbst; `dismiss` nennt `reason`, beim Fenster auch `returnValue`) · `dismiss(handle, { reason })` · `refresh()` | `change` · `reject` | R-1.4, R-1.8, R-3.3, R-4.1, R-4.9, R-4.13, R-7.3, R-8.1, R-1.13 | 15.6, 15.7, 15.9; ui.js legt die eine Bean der Seite an (`AD.presentation`); auch die Dateiauswahl der AD-Bean `backup` legt ihren Eintrag auf diesen Stapel – getönt und freigegeben wird nur dort (APD-149/J-10) |
| `commands` | Aktionen und Menüs | `AD.createCommands(…)` | `presentation` (`AD.presentation`, der Stapel, über den die Menüs der Kopfzeile erscheinen) · `context` (`{}`, Zustand der App, den `validate` und `execute` bekommen) | `ids` | `add(command)` (Befehl `{ id, label, icon, subtitle, shortTitle, role, validate, execute }`) · `menu(id, children, { label, icon })` (ein Eintrag einer Gruppe auch `{ items: (ctx, place) => [...] }` – fertige Einträge anderer Beans oder eine graue Zeile) · `execute(id, ctx)` · `validate(id, ctx)` · `revalidate(id)` · `items(id, { place, ctx })` · `toolbar(element, entries, { label })` (Eintrag: Kennung, Feld = Gruppe in einer Kapsel, oder `{ command, id, title, prominent, align }`) | `change` · `execute` | R-3.8, R-4.1, R-4.10, R-4.12, R-7.8, R-1.13 | 15.3, 15.6 |
| `application` | Dienste | `AD.createApplication({ … })` | `name` (Pflicht) · `version` (Pflicht) · `built` (`''`, leer = ohne ‚erstellt am‘) · `requires` (Pflicht, benötigte AppDesign-Fassung) · `serviceWorker` (`'sw.js'`, `''` = keiner) | `loaded` · `outdated` · `update` (`''` oder die Version, die bereitliegt) | `launch()` · `reload()` (→ `false`, solange etwas offen ist) · `versionItem()` | `mismatch` · `update` (`{ version }`) | R-10.3, R-10.10, R-1.5, R-1.13 | 11 |
| `serviceworker` | Dienste | `AD.createServiceWorker({ … })` | `cache` (Pflicht, Name des Speichers mit der App-Version) · `fassung` (Pflicht, Pfad der eigenen Fassung) · `files` (Pflicht, eigene Dateien der App) | `timeout` (3000 ms) · `stored` (alle Dateien im Speicher) | – | – | R-1.5, R-10.3, R-1.13 | 11, 15.20 |
| `storage` | Dienste | `AD.createStorage({ … })` – ein Exemplar je Seite, danach `AD.storage` | `key` (Pflicht, Schlüssel im `localStorage`) · `formerKeys` (`[]`, frühere Schlüssel, gelesen nur ohne `key`) · `normalize` (`d => d`, Funktion der App: Standardwerte, Unbrauchbares weg) · `sync` (`null`, ein `createSync`; dann stempelt `save()` jede Änderung) · `title` (`'die App'`, Name im Satz zum Speicher, mit Artikel) | `data` (die Daten, immer dasselbe Objekt) · `persisted` (dauerhafter Speicher gewährt) | `save()` (→ `true`; scheitert es: Hinweis ‚Speichern fehlgeschlagen‘, → `false`) · `replace(data)` (neuer Inhalt im selben Objekt, ohne neue Zeitstempel, gespeichert) · `noteItem()` (Satz zum Speicher fürs Mehr-Menü) | – | R-1.13, R-9.1 | 1, 14, 15.4 |
| `backup` | Dienste | `AD.createBackup({ … })` | `app` (Pflicht, Name in der Datei ‚Ω Backup <App> …‘) · `storage` (`AD.storage`) · `sync` (Pflicht, für Abfrage, Abgleich und Ergebnis) · `list` (Pflicht, Feld der Liste, z. B. `'trips'`; leer = nichts zu sichern) · `perDevice` (`[]`, weitere Felder in `settings`, die je Gerät gelten) · `focus` (`'#sideMore'`, Fokus, wenn die Kachel nach dem Backup weg ist) | `last` (Zeitpunkt des letzten Backups auf diesem Gerät) · `today` (heute schon eins) | `create(anchor, { inBox })` (Teilen; → Text des Ergebnisses; ohne `inBox` im Fenster ‚Backup‘) · `open(anchor)` (Dateiauswahl → Abfrage → Abgleichen oder Ersetzen → Ergebnis) · `menuItems(anchor)` (‚Backup erstellen‘, ‚Backup laden‘) · `tileHtml()` (Fuß mit Kachel und Offline-Zeile) · `remind(box)` (Erinnerung im Kasten, danach das Ergebnis) | `change` · `load` (`{ choice }`) | R-9.1, R-9.2, R-1.13 | 15.19 |
| `searchfield` | Navigation und Suche | `AD.createSearchfield(root, …)` | `placeholder` (`'Suchen'`) · `navigator` (ein; aus = Listen-Form ohne Pfeile, die Eingabetaste schließt nur die Tastatur) · `hits` (`() => []`, Funktion → die markierten Treffer in Reihenfolge) · `row` (`''`, Selektor der Zeile, die beim Sprung unter die Suchzeile rollt; leer = der Treffer) · `offset` (`() => 0`, Höhe über dem Treffer, z. B. ein haftender Tabellenkopf) · `prefix` (`''`, Vorsilbe der ids) · `sourceItem` (`''`, Schaltfläche, die nach `dismiss()` den Fokus bekommt) · `scrollView` (`AD.scrollview`; `null` = die App rollt selbst) · `announcement` (Funktion → Text der Ansage, Standard ‚N Treffer‘ bzw. ‚Keine Treffer‘) · `text` (`''`, setzen ohne Ereignis, Sprung und Ansage) · `active` (aus, setzen ohne Ereignis, Rollen und Fokus) · `entries` (`item => [item]`, Funktion → die Einträge eines Objekts) · `fields` (`() => []`, Funktion → durchsuchte Felder: Text oder `{ text, html(term) }`) · `scope` (`'item'` = jedes Wort irgendwo im Objekt, `'entry'` = jedes Wort im selben Eintrag) · `linkedSearchfield` (`null`, das andere Suchfeld – offen übernimmt es jede Eingabe) · `available` (`null`, Funktion → geht die Suche gerade; nur damit wirkt ⌘F) | `resultCount` · `highlightedResultIndex` · `words` | `html()` · `refresh()` · `present()` · `dismiss()` · `findNext()` · `findPrevious()` · `scrollToResult({ pause })` · `matches(item)` · `visibleEntries(item)` · `resultCountOf(item)` · `command()` | `input` · `present` · `dismiss` | R-2.3, R-2.4, R-1.8, R-4.7, R-5.5, R-1.13 | 15.2, 15.4 |
| `navigationbar` | Navigation und Suche | `AD.createNavigationbar(root, { … })` | `title` (`''`) · `titleSymbol` (`null`, `{ icon, label }` vor dem Titel) · `trailingItems` (`[]`, Einträge wie bei `commands.toolbar`) · `backTitle` (`'Zurück'`, Name der Zurück-Schaltfläche) · `searchfield` (`null`, AD-Bean der Suchzeile) · `commands` (Pflicht mit `trailingItems`) | `element` | `html()` · `refresh()` (nach dem Aufbau) | – | R-2.1, R-2.2, R-2.4, R-1.8, R-1.13 | 15.3, 15.17 |
| `scrollanchor` | Navigation und Suche | `AD.createScrollanchor(list, …)` | `rows` (`'[data-id]'`, Selektor der Kacheln; ihr `data-id` ist der Schlüssel) · `current` (`'.current'`, Selektor des gewählten Eintrags) · `insetBottom` (`''`, Selektor eines festen Elements über dem unteren Rand der Liste, z. B. der Backup-Kachel; eine Kachel ist erst über seiner Oberkante ganz sichtbar) | `top` (oberster sichtbarer Eintrag `{ id, offset }`, `null` = keiner) · `turning` (gerade gedreht) | `hold(change)` · `restore()` · `reset()` · `reveal(row)` | – | R-7.1, R-8.1, R-1.13 | 15.4, 13 |
| `scrollview` | Inhalt | ui.js legt die eine Bean der Seite an (`AD.scrollview`) | `scrollsToTop` (ein, Titel antippen rollt nach oben) · `scrollButtons` (ein, Kapsel ‚Nach oben / Ans Ende‘) · `fastScroll` (ein, Schnellroll-Griff) | `element` · `y` · `max` · `remaining` · `contentSizeCategory` | `to(y, smooth)` · `by(d)` · `end(smooth)` · `stop()` · `open(element)` · `keepPlace(change)` | `scroll` · `contentSizeCategoryChange` | R-2.1, R-2.7, R-3.2, R-7.3, R-7.4, R-8.1, R-1.10, R-1.13 | 15.1, 15.22 |
| `sidebarlist` | Navigation und Suche | `AD.createSidebarlist(element, { … })` | `title` (`''`) · `subtitle` (Funktion mit den Zeilen → Anzahl) · `items` (Pflicht, Funktion → Zeilen `{ id, titleHtml, detailHtml, section, current }`) · `searchfield` (`null`) · `placeholder` · `accessory` · `footer` (Funktionen → HTML) · `replacement` (Funktion, ersetzt Kopf und Liste) | – | `refresh()` | `select` (`{ id }`) · `contextmenu` (`{ id, row }`) · `refresh` | R-3.5, R-4.2, R-7.6, R-7.7, R-1.13 | 15.4 |
| `splitview` | Navigation und Suche | `AD.createSplitview({ … })` – ein Exemplar je Seite, danach `AD.splitview` | `primary` (Pflicht, Funktion: zeichnet die Liste) · `secondary` (Pflicht, Funktion: zeichnet den Inhalt) · `hasDetail` (`() => true`, ein Eintrag ist offen) · `scrollanchor` (`null`, AD-Bean der Liste) | `isCollapsed` (iPhone-Aufbau) · `topColumn` · `displayMode` · `opened` · `primaryColumnWidth` | `render({ primary, secondary, keepWidth })` · `show(column, change, { animated })` · `hide(column)` · `toggle()` | `willShow` · `willHide` · `collapse` | R-7.1, R-7.2, R-7.5, R-8.1, R-1.13 | 15.4, 15.17 |
| `pathmonitor` | Dienste | ui.js legt die eine Bean der Seite an (`AD.pathmonitor`) | – | `status` (`'satisfied'` · `'unsatisfied'`) | `lineHtml()` (graue Zeile im Fuß der Liste) | `change` (`{ status }`) | R-1.5, R-1.8, R-1.13 | 15.20 |
| `largecontentviewer` | Aktionen und Menüs | ui.js legt die eine Bean der Seite an (`AD.largecontentviewer`) | `items` (Selektor der Schaltflächen aller Leisten) | `current` | – | – | R-2.6, R-1.10, R-1.13 | 15.3 |
| `expansiontooltip` | Navigation und Suche | ui.js legt die eine Bean der Seite an (`AD.expansiontooltip`) | `items` (Selektor der Titel in Kopfzeile und Fenster-Kopfzeile) | `current` | – | – | R-2.5, R-1.13 | 15.3, 15.8 |
| `highlight` | Dienste | ui.js legt die eine Bean der Seite an (`AD.highlight`) | `delay` (80 ms, Verzug in Rollbereichen) · `rows` (`'.side-row, .irow, .menu .mi, tr, .box, li'`, Zeilen, die mit `onclick` grau werden) · `exclude` (`'input, textarea, select, label, a, dialog, .layer, .nav-schleier, .menu .note'`) · `allowableMovement` (10 px, mehr Weg bricht ab) | `current` (das berührte Element oder `null`) | `cancel()` (bricht ab; der Klick danach löst nichts aus) · `clear()` (nimmt die Hervorhebung sofort weg) · `clickLock()` → Sperre `{ begin(), end(), release(), active, take() }` (Wischen tippt nie an) · `click(element)` (Klick von ui.js selbst, ohne Sperre) | – | R-3.6, R-1.15 | 4, 13 |
| `longpress` | Aktionen und Menüs | `AD.createLongpress(element, …)` | `minimumPressDuration` (600 ms; 1000 für ‚Entfernen‘) · `allowableMovement` (10 px) · `liftDelay` (150 ms, danach hebt sich das Element; in einer Kapsel auf einem hellen Kreis über der Leiste) | – | `disconnect()` | `longpress` (Frist erreicht) · `tap` (kurz angetippt) | R-3.5, R-1.15, R-3.6 | 4, 13, 15.12 |
| `liveregion` | Dienste | ui.js legt die eine Bean der Seite an (`AD.liveregion`) | – | – | `announce(text, { delay })` (höflich ansagen, im obersten offenen Fenster, sonst auf der Seite; eine neue Ansage ersetzt eine wartende; derselbe Text wird noch einmal gelesen) | – | R-1.8 | 1, 8 |
| `appearance` | Dienste | ui.js legt die eine Bean der Seite an (`AD.appearance`) | `preferredColorScheme` (`'auto'`, folgt dem Gerät; `'light'` · `'dark'` übersteuern; gespeichert über `AD.storage`, ohne `storage` nicht gespeichert) · `reducedTransparency` (aus; ein = Schwebendes deckend, Schalter ‚Glas‘ aus; gilt je Gerät) | `colorScheme` (`'light'` oder `'dark'`, was gerade gilt) | `menuItem()` (‚Darstellung ›‘ mit dem Wert grau rechts, Untermenü Automatisch · Hell · Dunkel mit Häkchen, darunter der Schalter ‚Glas‘; das Menü bleibt beim Umschalten offen) · `refresh()` (Darstellung aus den Einstellungen neu anwenden, z. B. nach dem Laden eines Backups) | `change` (nach jedem Umschalten und wenn das Gerät bei ‚Automatisch‘ wechselt) | R-1.2, R-3.9, R-1.13 | 2, 4, 15.6 |
| `decimal` | Eingabe | `AD.createDecimal(element, { … })` | `maximumFractionDigits` (2) · `maximumIntegerDigits` (9) · `usesGroupingSeparator` (ein) · `allowsZero` (ein; aus = 0 wird leer) · `unit` (`''`) · `placeholder` (aus den Stellen, z. B. ‚0,00‘) · `minimumWidth` (`''`, Text, der mindestens passt) · `id` · `label` · `value` (`null`, Zahl) | `element` | `string(number)` | `change` (`{ value }`) | R-5.1, R-5.6, R-5.8, R-1.13 | 8, 15.11 |
| `datepicker` | Eingabe | `AD.createDatepicker(element, { … })` | `value` (`''`, JJJJ-MM-TT) · `minimumDate` (`''`) · `maximumDate` (`''`) · `id` · `label` | `element` | – | `change` (`{ value }`) | R-5.1, R-1.13 | 8 |
| `dateformatter` | Dienste | ui.js legt die eine Bean der Seite an (`AD.dateformatter`) | – | – | `string(date, style, { separator })` (`date` · `dayMonth` · `weekday` · `full` · `time` · `dateTime` · `file` · `fileTime`) | – | R-10.7, R-1.13 | 10 |
| `textview` | Eingabe | `AD.createTextview(textarea)` | `text` | – | `appendLine(text)` · `insertSymbol(symbol)` | `change` (`{ text }`) | R-5.2, R-4.5, R-1.13 | 8 |
| `emojibar` | Eingabe | `AD.createEmojibar(element, { … })` | `defaults` (Pflicht, Smileys in Standardreihenfolge) · `usage` (Pflicht, Funktion → Zähler der App) · `hidden` (Pflicht, Funktion → entfernte Smileys) · `textview` (`null`, dort fügt ein Tipp ein) · `label` (`'Smileys'`) | `items` | `count(before, after)` · `refresh()` | `select` (`{ symbol }`) · `change` (`{ reason }`) | R-3.5, R-5.4, R-9.2, R-1.13 | 8, 15.12 |
| `guidedform` | Eingabe | `AD.createGuidedform(form, { pages, active })` | `pages` (Pflicht, Seiten `{ title, hint, elements, when, value }`) · `active` (aus; ein = Seite für Seite, wie das Icon in der Kopfzeile) | `index` (−1 = Übersicht) · `count` | `next()` · `back()` · `show(index)` · `overview()` | `change` (`{ index }`) · `complete` | R-1.8, R-1.12, R-3.3, R-4.5, R-4.6, R-5.3, R-5.5, R-5.10, R-1.13 | 8, 15.10 |
| `field` | Eingabe | ui.js legt die eine Bean der Seite an (`AD.field`) | `clearButtonMode` (`'whileEditing'`; `'never'` = ohne ⓧ) | `active` (das Feld mit dem Fokus oder `null`) | `setError(fields, element, text)` · `focusFirstInvalid(root)` · `sizeToFit(field)` (so hoch wie der Inhalt) | `clear` · `undo` (`{ field }`) | R-5.2, R-5.3, R-5.5, R-5.6, R-5.11, R-1.13 | 8, 15.11 |
| `autosave` | Eingabe | `AD.createAutosave(sheet, { … })` – `sheet`: Griff von `presentation.present('sheet', …)` | `value` (Pflicht, Funktion → Inhalt der Maske) · `save` (Pflicht, Funktion → schreibt und speichert; `false` = hat nicht geklappt) · `revert` (Funktion, stellt den Stand vom Öffnen her) · `interval` (10000 ms) | `edited` · `hasUnsavedChanges` | `save()` | `save` (`{ value }`) · `revert` | R-5.10, R-4.4, R-1.8, R-1.13 | 8 |
| `validation` | Eingabe | `AD.createValidation(root, { rules, unchanged })` | `rules` (Pflicht, je Angabe `{ fields, message, text, after }`) · `unchanged` (Funktion, `true` = das Häkchen schließt ohne Prüfung) | `isValid` | `validate()` · `touch(name)` | – | R-5.3, R-4.4, R-1.8, R-1.9, R-1.13 | 8, 15.11 |
| `segmentedcontrol` | Eingabe | ui.js legt die eine Bean der Seite an (`AD.segmentedcontrol`) | – | – | `html(buttons, { id, row })` (Kapsel mit den Schaltflächen; `row: true` = Wischzeile ohne Kapsel-Form) · `refresh(root)` (Verlauf und Pfeile für neue Kapseln und Zeilen in `root`, nach dem Aufbau; Rollen, Drehen und Größenänderung stellen beides von selbst neu) · `control(element, { attribute, selection, allowsMultipleSelection })` (die Schaltflächen als Auswahl; Ergebnis mit `selection` und `on('change', …)`) | – | R-5.4, R-3.1, R-1.13 | 15.5, 15.12 |
| `quicklook` | Inhalt | `AD.createQuicklook({ … })` | `item` (Pflicht, Funktion → `{ title, name, html, css }`) · `commands` (Pflicht, dort meldet die Bean ihre Befehle an) · `prefix` (`'output'`, Vorsilbe der Befehle `.preview`, `.html`, `.pdf`, `.share`) · `orientation` (`'portrait'`; `'landscape'` = PDF quer) · `pageWidth` (760 px, Mindestbreite in der Vorschau) · `backup` (`null`; mit der AD-Bean `backup` erinnert die Meldung an ein Backup) | `open` (Vorschau offen) | `preview(source)` · `share(source)` · `print(source)` | `complete` (`{ item, activityType, completed }`) | R-6.2, R-6.3, R-6.4, R-10.8, R-1.13 | 7, 10, 15.18 |

### 15.1 Schwebende Schaltfläche
- **Apple:** [HIG – Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons)
- **Zweck:** jede Aktion. **Technisch:** `button` (Hauptaktion `.primary`, Löschen `.danger`, eingeschaltet
  `aria-pressed="true"`).
- **Aufbau:** Icon (20 px) links, dann Text; oder nur Icon bzw. Emoji (24 px).
- **Maße:** 44 px hoch, Kapsel (Radius 22 px); Icon-/Emoji-Schaltflächen 44 × 44 rund; Abstand zu Nachbarn 12 px.
- **Aussehen/Zustände:** neutral `--btn` + Lichtkante + `--shadow-1`; Hauptaktion, eingeschaltet, gedrückt und Löschen siehe 4;
  gesperrt 40 % Deckkraft; die Kapsel Nach oben / Ans Ende aus Glas (R-3.9). Regeln R-3.1 bis R-3.3.
- **Nach oben / Ans Ende** (`.ad-scrollview-buttons`, AD-Bean `scrollview`): senkrechte Kapsel unten rechts (4), rollt den Rollbereich (15.22) und steht bei offener
  Tastatur über ihr; passt sie nicht mit 16 px Abstand oben und unten in den sichtbaren Teil des Rollbereichs (z. B. iPhone quer
  mit offener Tastatur), ist sie ausgeblendet (`updateFab`). **Nur wirksame Pfeile:** ganz oben nur `arrow-down-to-line`, am Ende
  nur `arrow-up-to-line`, dazwischen beide; näher als eine halbe Höhe des Rollbereichs an einem Ende fehlt dessen Pfeil. Die Kapsel
  steht unten fest (ihr unterer Rand bleibt, sie wird nur niedriger); ob sie passt, entscheidet ihre volle Höhe. Solange ein
  Fenster offen ist, ist sie nicht zu sehen. Im iPhone-Aufbau unten 120 px Platz, damit der letzte Inhalt nicht verdeckt wird.
  VoiceOver nennt nur die sichtbaren Pfeile (‚Nach oben‘, ‚Ans Ende‘). Regel R-3.2.
- **Schnellroll-Griff** (AD-Bean `scrollview`) – Vorbild Apple Fotos und Kontakte (Rollbalken
  ziehen): ab **drei Höhen des Rollbereichs** Inhalt erscheint beim Rollen rechts ein schwebender Griff (34 × 48 px,
  `chevrons-up-down`, Antippfläche 44 × 48) und blendet nach **1,5 s** ohne Rollen wieder aus – nur über die Deckkraft, auch bei
  ‚Bewegung reduzieren‘. Ihn halten und ziehen springt verhältnisgleich durch den ganzen Inhalt; ganz oben bzw. unten (auch über
  die Bahn hinaus) = Anfang bzw. Ende; der Inhalt rollt dabei nicht zusätzlich, nichts darunter wird angetippt, ein weiches Rollen
  (‚Ans Ende‘) endet. Die **Bahn** beginnt 8 px unter Kopf- bzw. Suchzeile und endet über der Kapsel in deren voller Höhe (2 × 48 px
  und 8 px Abstand), rechts im sicheren Bereich (`--safe-right`, mindestens 2 px). Beim Ziehen zeigt eine **Blase** links daneben
  (15 px halbfett, schwebend wie eine Schaltfläche, nie abgeschnitten) die **Marke** des Abschnitts oben im Bild: die App setzt
  `data-marke` an Tage bzw. Abschnitte (z. B. ‚Tag 19 · Fr 20.03.‘, ‚Fazit‘), es gilt die letzte Marke, die oben schon begonnen
  hat; ohne Marken keine Blase. Wie die Kapsel nur in der Inhaltsansicht, nicht bei offener Tastatur, offenem Fenster und im
  Druck. VoiceOver: Regler ‚Schnell rollen‘ mit der Marke als Wert; Wischen nach oben bzw. unten (Pfeiltasten) springt einen
  Abschnitt. Regel R-3.2.

### 15.2 Suchfeld
- **Apple:** [HIG – Search fields](https://developer.apple.com/design/human-interface-guidelines/search-fields)
- **Zweck:** Suchen in der aktuellen Ansicht und in der zentralen Liste (15.4). **Technisch:** AD-Bean `searchfield` (R-1.13, Liste in 15) – die App
  legt zwei Exemplare an: eins im Inhalt mit Trefferführung, eins in der Liste (`navigator: false`); dazu `searchWords` und
  `markWords` (ui.js) für die Markierung. Die Bean rollt beim Öffnen und bei ⓧ ganz nach oben und gibt nach x ‚Suche beenden‘ den Fokus an ‚Mehr‘ zurück; die App
  nennt nur, was ein Eintrag ist und welche Felder durchsucht werden; suchen, filtern, zählen, beide Suchfelder gleich halten, ‚Suchen‘ und ⌘F
  übernimmt die Bean. Regel R-2.3.
- **Aufbau:** Lupe (search) · Eingabe „Suchen“ · Trefferanzeige · x-Schaltfläche; rechts daneben Kapsel-Gruppe chevron-up /
  chevron-down, dann die runde Schaltfläche x ‚Suche beenden‘ (schließt die Suchzeile). **Geöffnet** wird die Suche über ‚Suchen‘ (search)
  als ersten Punkt im Mehr-Menü, darunter ein Strich (wie ‚Find in Note‘ in Notizen), oder mit ⌘F (R-4.7); eine eigene Lupe in der
  Kapsel gibt es nicht. Die Mehr-Schaltfläche bleibt bei offener Suche normal (blau getönt und senkrecht nur bei offenem Menü, 15.6).
- **Maße:** 44 px hoch (iPhone quer 32 px, R-2.4), Kapsel; in der zweiten Zeile der Kopfzeile über die volle Breite,
  Treffer-Navigation immer am rechten Rand; Abstand 12 px.
- **Aussehen:** wie die schwebende Schaltfläche; Lupe, Trefferanzeige grau; x als grauer Kreis mit weißem Kreuz.
- **Zustände:**
  - leer: nur Lupe und Platzhalter, Pfeile ausgegraut
  - mit Treffern: rechtsbündig „3 von 57“ (ohne das Wort „Treffer“), x; Navigation sichtbar; am ersten Treffer chevron-up
    ausgegraut, am letzten chevron-down
  - ohne Treffer: rechtsbündig „0“, beide Pfeile ausgegraut
- **Mehrere Wörter:** Leerzeichen trennt Wörter; ein Eintrag passt, wenn **jedes** Wort darin vorkommt – Reihenfolge und
  Groß/klein egal (wie Mail, Notizen, Fotos); **„…“ sucht eine genaue Wortfolge** (‚„Opera House“ sydney‘). Markiert und gezählt
  werden alle Wörter, längere zuerst, aneinanderstoßende Stellen als eine Markierung. Was ‚ein Eintrag‘ ist, legt die App fest.
- **Ohne Akzente** (wie Apple): ‚Zurich‘ findet ‚Zürich‘ und umgekehrt, ‚cafe‘ findet ‚Café‘; markiert wird das Wort, wie es im
  Text steht. ß, ø, æ sind eigene Buchstaben (‚Strasse‘ findet ‚Straße‘ nicht).
- **Smileys (Emoji)** werden gesucht, markiert und gezählt wie ein Wort – überall, wo sie stehen, auch in einer eigenen
  Smiley-Spalte am Zeilenanfang. Markiert wird immer das ganze Zeichen (mit Hautton). ‚☕‘ und ‚☕️‘ gelten als gleich;
  ‚👍‘ findet auch ‚👍🏽‘, ‚👍🏽‘ nur ‚👍🏽‘.
- **Verhalten:** Suche beim Tippen (Markierung sofort); jede Markierung ist ein Treffer; zum ersten wird erst nach einer kurzen
  Tipp-Pause (ca. 0,5 s) gesprungen. Der Treffer steht dann **direkt unter der Suchzeile** (und dem Tabellenkopf), nicht in der
  Bildmitte. Kopf- und Suchzeile bleiben fest oben, auch bei offener Tastatur. Treffer gelb (`--mark`), Treffer im Fokus
  hellorange (`--mark-cur`). Pfeile und Eingabetaste springen weiter, ohne Umlauf vom letzten zum ersten. x löscht die Eingabe,
  der Cursor bleibt im Feld. Gefiltert wird auf Einträge mit Treffern. Suche öffnen und ⓧ rollen den Inhalt ganz nach oben, der
  Fokus bleibt im Feld.
- **Fokus:** kein blauer Fokus-Rahmen (wie Apple) – der Cursor zeigt, dass man tippen kann; beim Blättern mit ⌃ ⌄ geht die
  Tastatur zu.
- **Feld bleibt beim Tippen:** beim Tippen wird nur der Inhalt neu aufgebaut; das Suchfeld bleibt dasselbe Element und behält
  den Fokus (Baustein `setHtml` statt `innerHTML`) – sonst schließt Safari am iPhone die Tastatur kurz und Kopf- und Suchzeile
  zittern bei jedem Buchstaben.

### 15.3 Kopfzeile
- **Apple:** [HIG – Toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars)
- **Zweck:** oberste Zeile des Inhalts. **Technisch:** AD-Bean `navigationbar` (Liste in 15) – die App nennt Titel, Schaltflächen und Suchfeld, die
  Bean zeichnet die Leiste am iPad und am iPhone.
- **Aufbau:** links panel-left (nur wenn die Seitenleiste ausgeblendet ist) · Titel in der Mitte (Headline, halbfett) · rechts eine
  Kapsel mit den wichtigsten Aktionen, zuletzt ellipsis (Mehr-Menü). ‚Suchen‘ im Mehr-Menü blendet eine **zweite Zeile** mit dem
  Suchfeld über die volle Breite ein, Treffer-Navigation und x ‚Suche beenden‘ rechts – auf iPad und iPhone oben (R-4.5).
- **Verhalten:** feste Zeile des Rahmens (15.22) – nur der Inhalt darunter rollt (Hintergrund `--bg`, sobald der Inhalt gerollt
  ist, Haarlinie unten); keine Glas-Leiste. Regel R-2.1.
- **Gekürzter Titel:** wie in der Fenster-Kopfzeile (15.8, R-2.5). Technisch AD-Bean `expansiontooltip`.
- **Titel antippen** (R-2.7): Ersatz für das Antippen der Statusleiste bei Apple, das in der Home-Bildschirm-App für eigene
  Rollbereiche nicht wirkt (Abweichung, 16).
- **Großanzeige** (R-2.6, wie Apple): weil die Leisten ab AX1 nicht mehr mitwachsen (R-1.10). Die Anzeige ist nur zu sehen – VoiceOver
  nennt jede Schaltfläche mit Namen (R-1.8). Technisch AD-Bean `largecontentviewer`.
- **iPhone quer niedrig** (R-2.4, wie iOS quer): Markierung in Kapseln 25 × 25; die Antippfläche 44 × 44 der runden Schaltflächen ist
  unsichtbar.
- **Filter** (z. B. „Alle / Nur erfasste“, R-7.9).

### 15.4 Seitenleiste
- **Apple:** [HIG – Sidebars](https://developer.apple.com/design/human-interface-guidelines/sidebars)
- **Zweck:** zentrale Liste der App; im iPhone-Aufbau dieselbe als Startliste (15.17). **Technisch:** `#side`, Kacheln
  `.side-row` in `.side-list`, Backup-Kachel `.side-foot`; Ein- und Ausblenden, Breite und Gesten übernimmt die AD-Bean `splitview`,
  die Lage der Liste hält die AD-Bean `scrollanchor`
  (Liste in 15). Regeln R-7.1, R-7.2, R-8.1.
- **Aufbau:** Kopf: Überschrift (Title 3, fett, linksbündig) · Kapsel [plus | ellipsis] – im Mehr-Menü zuerst ‚Suchen‘ (nur, wenn es
  Einträge gibt), darunter ein Strich · runde Schaltfläche panel-left (ausblenden); unter der Überschrift klein und grau die Anzahl (‚5 Reiselogbücher‘); der
  Kopf bleibt oben stehen. Darunter die Einträge als **Kacheln** (wie auf dem iPhone): Titel fett, darunter grau Zeitraum ·
  Status, rechts ›; gewählter Eintrag blau gefüllt; reichen sie über den Rand, wischt man sie nach oben – sie laufen unter dem Kopf
  und **hinter der Backup-Kachel durch** (keine starre Begrenzung); nur `.side-list` rollt, Kopf und Backup-Kachel nie. Die Liste
  behält beim Neuaufbau ihre Position; der gewählte Eintrag bleibt sichtbar, auch wenn er erst durch Wischen sichtbar wurde. Unten
  fest die Backup-Kachel (R-9.1, 15.19, auch während der Suche); darunter, solange die
  App offline arbeitet, die Zeile ‚Offline – alles bleibt auf diesem Gerät‘ (15.20) – auch ohne Kachel und bei leerer Liste. Ohne
  Kachel läuft die Liste bis an den unteren Rand bzw. bis über die Zeile.
- **Geändert am:** jede Kachel zeigt als dritte Zeile klein und grau (Footnote) ‚geändert am TT.MM.JJJJ um hh:mm · iPad‘ bzw.
  ‚· iPhone‘ (`small.chg`); das Gerät liefert `deviceName()`. Ohne bekannte Änderung entfällt die Zeile.
- **Abschnittsköpfe** (R-7.6): Teilt die App die Liste in Gruppen (z. B. nach Jahr), steht über jeder Gruppe – auch über der
  ersten – eine Überschrift, genau wie die Überschrift des Kopfs (Title 3 `--tb-title3`, fett, Textfarbe, wächst mit der
  Textgröße), linksbündig über den Kacheln. Sie rollt mit (haftet nicht, APD-46), ist eine Überschrift (Rolle heading) und lässt
  sich weder antippen noch lange drücken; bei der Suche stehen nur die Köpfe der Gruppen mit Treffern. Technisch `.side-sec` in
  `.side-list`. Vorbild Notizen (Gruppen ‚Pinned‘, ‚Notes‘).
- **Suche in der Liste** (Regel R-2.3): ‚Suchen‘ im Mehr-Menü der Seitenleiste blendet unter dem Kopf eine Suchzeile ein (wie 15.2,
  Platzhalter ‚In allen suchen‘, ⓧ, **ohne** Pfeile, rechts x ‚Suche beenden‘; AD-Bean `searchfield` mit `navigator: false`), Fokus im Feld. Jede Kachel mit Treffer zeigt ‚N Treffer‘ statt ‚geändert am
  …‘ (nur sichtbare Felder), unter der Überschrift ‚2 von 5 <Einträgen>‘. Gefiltert bleibt, bis x ‚Suche beenden‘ die Suche beendet;
  Neuladen beginnt ohne Suche. Ein daneben offener Eintrag (iPad) bleibt unberührt, solange seine Suche zu ist; sind beide
  Suchfelder offen, wird jede Eingabe (auch x) übernommen. Die Eingabetaste ‚Suchen‘ schließt nur die Tastatur (R-5.5). Vorbild
  Notizen (dort steht das Feld immer unter dem Titel; hier im Mehr-Menü wie im Eintrag – Entscheidung des Nutzers, Abweichung in 16).
- **Maße und Aussehen:** schwebend wie in Safari – eigenes Rechteck mit 10 px Abstand oben und links und 4 px unten (der Schatten
  endet fast am unteren Bildschirmrand), Radius 22 px, Lichtkante `--btn-rim` und Schatten `--shadow-1` wie die Schaltflächen; so
  breit wie Kopf bzw. längster Titel, 340–420 px; Hintergrund `--bg` (wie die iPhone-Startliste, damit die weißen Kacheln sich
  abheben).
- **Verhalten:** beim Start immer eingeblendet, **quer und hoch fest links neben dem Inhalt** (wie Apple `tile`), mit dem aktuellen Eintrag geöffnet
  (im iPhone-Aufbau stattdessen die Startliste ohne blauen Eintrag, R-7.2); mit panel-left aus- und einblendbar (gleitet, bis zum
  nächsten Start); keine Abdunkelung, die Auswahl lässt sie stehen. Bei offener Tastatur folgt sie dem sichtbaren Bereich (`--vv-top`).
- **Gesten** (R-7.5): **Hoch wie quer:** ist sie ausgeblendet, holt Wischen nach rechts von überall im Inhalt sie herein – sie folgt
  dem Finger und der Inhalt rückt mit; fertig nach halber Breite oder schnellem Wischen, dann rastet sie links ein und der Inhalt wird
  schmaler (der oberste Eintrag bleibt), sonst federt sie zurück. Ausblenden nur mit panel-left (gleitet, R-1.12) – nach links wischen
  blendet sie nie aus; auf einer Kachel zeigt es die Wischaktionen.
- **Drehen** (R-8.1): die Seitenleiste behält ihren Zustand – sichtbar bleibt sichtbar (neben dem Inhalt),
  ausgeblendet bleibt ausgeblendet; technisch **ein einziger Zustand** für quer und hoch, den nur Tippen bzw. ein fertiges Wischen
  ändert (Schaltfläche panel-left bzw. Hereinwischen, R-7.5) – nie das Drehen und keine Zwischengrößen, die iOS beim
  Drehen meldet; Drehen während des Ziehens bricht es ab.
- **Lage der Liste** (R-7.1, R-8.1; AD-Bean `scrollanchor`): Nach jedem Aufbau ruft die App `restore()`: die Liste steht, wo sie stand, und der
  gewählte Eintrag rückt ganz ins Bild – nicht unter Kopf oder Backup-Kachel; bei großer Schrift genügt sein Anfang. `hold(change)` baut so um,
  dass die Liste genau stehen bleibt, auch wenn der gewählte Eintrag außerhalb liegt (Einstellen abgebrochen, anderer Eintrag gelöscht, in
  ‚Zuletzt gelöscht‘ wiederhergestellt oder endgültig gelöscht). `reset()` stellt die Liste beim nächsten Aufbau ganz nach oben (Suche ein/aus,
  Eingabe in der Suche, ‚Zuletzt gelöscht‘ hin und zurück). **Drehen:** oben bleibt derselbe Eintrag im selben Abstand (`top`); kürzt der Browser
  den Rollweg, bleibt dieser Eintrag ganz sichtbar, und die gemerkte Lage gilt weiter – zurück in der alten Lage steht oben wieder derselbe
  Eintrag. Gemerkt wird nur, wohin du rollst bzw. die Bean bewusst rollt, nie was der Browser beim Drehen erzwingt (`turning`, 13). Die Kachel
  eines offenen Menüs bzw. einer Sprechblase bleibt im Bild; hast du nach einem Drehen einen Eintrag gewählt, ohne zu rollen, bleibt er beim
  nächsten Drehen im Bild. Vorbild der Kennung: CSS Scroll Anchoring (`overflow-anchor`), das Safari nicht kann.
- **Mehr-Menü der Seitenleiste:** Suchen (nur mit Einträgen) · Strich · Backup erstellen (darunter grau „Letztes Backup erstellt
  am …“) · Backup laden · Abstand · Darstellung › (2) · Abstand · Messung starten (15.21) · durchgehender Strich · darunter ohne
  Leerzeilen grau die Versionszeile „<App> · Version X.Y.Z ·
  erstellt am …“ (mit ‚AppDesign X.Y.Z‘, 11) und ein verständlicher Satz zum Speicher (AD-Bean `storage`, `noteItem()`): „Die Daten bleiben in Safari gespeichert,
  solange <App> auf dem Home-Bildschirm nicht entfernt wird.“ bzw. (nicht dauerhaft) „Safari kann die Daten bei Speichermangel
  löschen – bitte regelmäßig ein Backup erstellen.“ Backup laden = Abgleich zwischen den Geräten (15.18, 15.19).
- **Kontextmenü** (R-4.2): langes Drücken (ca. 0,6 s, R-3.5) auf einen Eintrag öffnet ein Menü (15.6) rechts neben der Kachel, ohne
  Platz daneben (iPhone) linksbündig darunter, reicht der Platz darunter nicht, darüber (wie Apple); passt es auch darüber nicht und ist
  die Kachel mindestens doppelt so breit wie das Menü (iPhone quer), steht es rechtsbündig auf der Kachel, oben bündig mit ihr (wie neben
  der Kachel am iPad); die Liste bleibt stehen – nur wenn das Menü auf keine dieser Arten ganz passt, rückt sie und bekommt bei wenigen
  Einträgen unten Platz; die Lage über der Backup-Kachel
  bzw. der Offline-Zeile liefert `sideFootRect()`. Inhalt: Einstellungen (settings) · … löschen (rot, Sprechblase) – **ohne ‚Öffnen‘**,
  weil Tippen öffnet (wie Notizen); der Eintrag ist dabei blau getönt (R-3.3). Dieselben Aktionen zeigt das Wischen nach links
  (Wischaktionen). Kein Hinweistext.
  [HIG – Context menus](https://developer.apple.com/design/human-interface-guidelines/context-menus)
- **Wischaktionen** (R-7.8): Wischen nach links auf einer Kachel zeigt rechts neben ihr die Aktionen des Kontextmenüs als **Kapseln**
  (66 × 44, wachsen mit der Textgröße wie die Schaltflächen der Leisten; links und rechts rund, deckend) mit Symbol, darunter klein das Wort (11 pt, z. B. ‚Einstellen‘, ‚Löschen‘) –
  ‚Löschen‘ rot und ganz außen. **Ein Abstand für alles: 11 pt** – Kachel–Kapsel, zwischen den Kapseln und rechts außen. Die Kachel folgt dem
  Finger; ab halber Aktionsbreite bleibt sie offen (bei zwei Aktionen 165 px), sonst federt sie zurück. Die Kachel gleitet auf und zu mit der Feder aus Notizen
  (ohne Nachschwingen, Antwortzeit 0,5 s, gleich lang, egal wie weit). Die Kapseln erscheinen wie in Notizen: jede steht an ihrem Platz und **wächst
  mit eigener Zeit aus ihrer Mitte** – sobald die Kachel sie ganz freigibt, in 0,25 s (Deckkraft voll nach 0,1 s), auch wenn die Kachel schon steht; so
  kommt zuerst ‚Löschen‘, dann die nächste. Beim Zurückwischen und beim Tippen auf die offene Kachel vergeht jede, sobald die Kachel sie erreicht, beim
  Schließen durch Tippen daneben oder auf eine andere Kachel alle zugleich – je in 0,23 s, zur Mitte schrumpfend und ausblendend, die Kachel gleitet
  darüber. Keine Kapsel rückt dabei nach rechts über ihren Platz hinaus. **Kein Durchwischen:** über
  die offene Breite hinaus geht die Kachel nur mit starkem Widerstand weiter (höchstens 60 px), die Kapseln rücken anteilig mit und werden höchstens
  6 % größer, nichts wird langgezogen; beim Loslassen federt die Kachel auf ‚offen‘ zurück und löst nichts aus. ‚Bewegung reduzieren‘: die Kapseln
  stehen an ihrem Platz in voller Größe und blenden zu denselben Zeitpunkten nur ein und aus (0,1 s bzw. 0,23 s; kein Wachsen, kein Mitrücken). Gelöscht wird nur über die
  Kapsel ‚Löschen‘; sie fragt mit der Sprechblase (R-4.12, 15.7), die aus der roten Kapsel wächst – die Kachel bleibt offen, bis entschieden ist.
  Geht der Eintrag nach ‚Zuletzt gelöscht‘ (R-7.10), fragt sie nicht.
  Höchstens eine Kachel ist offen; Tippen auf die Kachel oder daneben in der Liste schließt sie und löst sonst nichts aus, Schaltflächen außerhalb
  der Liste wirken sofort. Technisch: AD-Bean `swipeactions` (R-1.13, Liste in 15), die App übergibt dieselbe Aktionsliste wie dem Kontextmenü.
  Vorbild Notizen (iOS 26, gemessen 18.11.2026); anders als Apples Standard ohne Durchwischen (16).

### 15.5 Kapsel
- **Apple:** [HIG – Toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars)
- Mehrere Schaltflächen in einer schwebenden Kapsel (44 px hoch, je Icon 48 px breit); Text-Schaltflächen darin mit
  Innenabstand 14 px. Technisch `.grp` (die Treffer-Pfeile `.ad-searchfield-navigator`, 15.2). Regel R-3.2.
- **Keine Lupe in der Kapsel:** die Suche steht als ‚Suchen‘ im Mehr-Menü (15.2, R-2.3); z. B. [plus | ellipsis], [share | ellipsis].
- **Alle Kapseln gleich gebaut** (Kopfzeile, Seitenleiste, Treffer-Pfeile, Blättern, Auswahl-Kapseln): Schaltflächen genau so
  hoch wie der Innenraum (44 px minus Rand); die Markierung (gedrückt bzw. blau gefüllt) ist eine eigene Form innerhalb des
  Randes: **bei Icons ein Kreis 36 × 36** wie bei Wetter und Smileys (R-3.1), bei Text eine Kapsel mit 3 px Luft.

### 15.6 Menü
- **Apple:** [HIG – Menus](https://developer.apple.com/design/human-interface-guidelines/menus)
- **Zweck:** weitere Aktionen hinter ellipsis bzw. Auswahl hinter einer Schaltfläche. **Technisch:** `.menu` (Einträge aus `commands`,
  geöffnet über die AD-Bean `presentation`). Regel R-4.1.
- **Aussehen:** Karte 340 px, Radius 14 px, aus Glas, Lichtkante und Schatten wie die Schaltflächen (R-3.9); Einträge 46 px hoch, Icon **vor** dem
  Text, **keine Linien zwischen einzelnen Punkten**; Gruppen durch eine **dünne, links und rechts eingerückte Linie** getrennt (wie
  Apple, iOS 26 – `'sep'`/`'line'`, 1 px, 20 px Einzug); Auswahl mit blauem Häkchen vorne (bei Punkten mit Icon: Häkchen, dann
  Icon und Text); graue Zusatzzeile unter einem Eintrag; graue Notizen und technische Informationen (Version, Speicher, Zahl der
  Tage, Dateiname) ganz unten nach der Linie, ohne Leerzeilen. Nichts blau eingefärbt, „… löschen“ rot.
- **Untermenü** (`submenu`, eine Ebene, höchstens 5 Punkte, R-4.9): Eintrag mit grauem Wert und ›; öffnet neben dem Menü, oben
  bündig; der Eintrag bleibt blau, solange es offen ist. **Ein Schalter** im Menü (z. B. ‚Glas‘ als eigene Gruppe im Untermenü ‚Darstellung‘) steht
  mit Text links und Schalter rechts wie in den Einstellungen (15.15), Rolle ‚Schalter‘; Umschalten lässt das Menü offen.
- **Verhalten:** erscheint unter der Schaltfläche und wächst aus ihr (R-4.13; darf über die Seitenleiste hinausragen). In einer festen Leiste beginnt das
  Menü genau am Ende der Leiste, sonst 8 px unter der Schaltfläche in Ruhegröße. Die Schaltfläche ist so lange gedrückt
  (blau getönt); die Mehr-Schaltfläche zeigt dabei drei senkrechte Punkte (`ellipsis-vertical`) statt der waagrechten – der Wechsel sofort,
  ohne Bewegung, beim Schließen zurück; daneben tippen schließt; eine andere Schaltfläche derselben Kopfzeile wirkt beim ersten Tipp (öffnet ihr Menü bzw. führt ihren Befehl aus), die eigene schließt (Durchlass, R-1.4). Reicht der Platz darunter nicht, rollt das Menü in sich (erst unter 200 px Platz öffnet
  es nach oben).
- **Beim Drehen** (R-8.1): offenes Menü, Untermenü und Sprechblase werden neu ausgerichtet – das Menü unter der aufrufenden
  Schaltfläche, das Untermenü neben seinem Eintrag, ganz sichtbar. Liegt die Schaltfläche in der Seitenleiste, bleibt die
  Seitenleiste dabei sichtbar. Ist eine Schaltfläche danach nicht mehr da, schließt sich ihr Menü;
  eine Sprechblase (offene Entscheidung) bleibt und steht mittig.

### 15.7 Sprechblase (Abfrage)
- **Apple:** [HIG – Popovers](https://developer.apple.com/design/human-interface-guidelines/popovers) · [HIG – Action sheets](https://developer.apple.com/design/human-interface-guidelines/action-sheets) · [HIG – Alerts](https://developer.apple.com/design/human-interface-guidelines/alerts)
- **Zweck:** jede Abfrage mit Entscheidung. **Technisch:** `.pop` (AD-Bean `presentation`, Art `popover`). Regel R-4.3.
- **Aufbau:** grauer Text · rote Schaltfläche mit dem Verb der Aktion · darunter der Weg zurück („Abbrechen“ bzw. „Weiter
  bearbeiten“, normale Schrift); **Schaltflächen ohne Icons** wie in Apple-Abfragen; Breite 320 px.
- **Mehrere Wege**  : wie eine Apple-Abfrage mit drei Schaltflächen – die empfohlene Aktion blau gefüllt (`primary`)
  zuerst, eine zerstörende in roter Schrift (`danger-text`), zuletzt ‚Abbrechen‘; eine kurze graue Erklärung der Wege steht im
  Text. Bekommt ein Weg eine Erklärung (`desc`), steht er in einer eigenen Kachel – Erklärung oben (gleiche Schrift wie der Text
  der Sprechblase), Schaltfläche darunter; ‚Abbrechen‘ darunter.
- **Verhalten:** an der angetippten Schaltfläche (diese ist gedrückt), wächst aus ihr (R-4.13). Solange sie offen ist, ist alles
  daneben leicht eingegraut (Schwarz 20 %) und gesperrt – **daneben tippen ändert nichts**; man entscheidet sich für eine Schaltfläche der
  Sprechblase (Esc bzw. ⌘. = ‚Abbrechen‘, R-4.7). Gehört die Abfrage zu einem Textfeld (ⓧ), bleiben Fokus und Tastatur im Feld. Vorbild
  Notizen (Abfrage beim Löschen) und der Alert, der sich nicht wegtippen lässt.
- **Passt immer auf den Bildschirm** (R-4.5): auf dem iPhone quer ist die Sprechblase breiter (bis 600 px) und die Schaltflächen stehen
  nebeneinander; reicht der Platz trotzdem nicht, rollt der Inhalt in ihr. Gilt ebenso für Menüs und Fenster.

### 15.8 Fenster-Kopfzeile
- **Apple:** [HIG – Sheets](https://developer.apple.com/design/human-interface-guidelines/sheets)
- **Aufbau:** links rundes x (44 × 44) · Mitte Titel (19, wächst wie Title 3) mit grauer Zusatzzeile (Footnote) · rechts ggf. eine Kapsel und das
  runde Häkchen. Häkchen grau, nach einer Änderung blau gefüllt. iPhone quer 32 px (R-2.4). Technisch `dlgHead()`.
  Regel R-4.4.
- **Gekürzter Titel** (R-2.5): z. B. iPhone hoch bei großer Schrift; die Sprechblase hat den Pfeil zur Mitte des Titels, Schrift wie
  der Titel, bricht um, passt immer auf den Bildschirm (R-4.5). Apple zeigt hier die Großanzeige in der Mitte des Bildschirms
  (Abweichung, 16).

### 15.9 Fenster
- **Apple:** [HIG – Sheets](https://developer.apple.com/design/human-interface-guidelines/sheets)
- Typen: **Bearbeiten** (z. B. Neu, Einstellungen), **Erfassung**, **Vorschau**, **Meldung** – Aufbau und Verhalten siehe 7.
- **Liste steht still** (R-7.3), technisch: ui.js merkt beim Öffnen den Rollstand und die oberste Zeile unter der Leiste samt
  Abstand und richtet sie nach dem Schließen und nach dem Neuaufbau genau dort aus (Safari schiebt beim Öffnen der Tastatur sonst
  die ganze Seite; `position: fixed` ginge nicht, weil der Tabellenkopf haftet); nach dem Schließen hält ui.js diese Zeile 1,5 s
  lang fest (Safari rollt beim Zugehen der Tastatur noch einmal bzw. ändert die Fensterhöhe – jede solche Bewegung wird
  zurückgenommen; ein Tippen oder Wischen beendet das Festhalten). Solange ein Fenster offen ist, steht der Rollbereich still
  (`html.locked`).

### 15.10 Kasten (Schritt)
- **Apple:** [HIG – Boxes](https://developer.apple.com/design/human-interface-guidelines/boxes)
- Fläche `--dlg-card` bzw. `--card`, Radius 14 px, ohne Rand, Innenabstand 14 px; Kopfzeile mit blauer Schritt-Nummer, Titel,
  rechts Options-Kapseln und Icon-Schaltflächen.
- **Schaltflächen im Schrittkopf als Gruppe** (R-5.1): mehrere Options-Kapseln (`.head-check`) stehen in
  `<span class="head-checks">`. Passt alles in eine Zeile, stehen sie rechts neben dem Titel (auch iPhone quer); sonst rückt die
  ganze Gruppe unter den Titel – nie eine Kapsel allein.
- **Kasten mit Feldern** (`.box` mit `.kv`, statt Tabellenzeile – 15.13, R-6.1, R-6.5): Linien 1 px `--line` wie die Trennlinie im
  Menü, waagrecht mit dem Innenabstand des Kastens zum Rand. Bezeichnung in der ersten Spalte (Wort, Emoji oder Emoji mit Wort, z. B.
  ‚Verlauf‘, ‚🚶🏽‍♂️ km‘), halbfett wie die Kopfzeile der Tabelle; die erste Spalte ist `calc(98px * var(--f-body))` breit (mit 8 px
  Innenabstand). Kopfverlauf `--kopf-verlauf`; er beginnt mit der Farbe des Kastens: in einem markierten Kasten (`--focus`) bzw. einem
  ausgewählten (`--sel-bg`) setzt die App `--kachel-bg` auf diese Farbe, damit links bzw. oben kein weißer Streifen entsteht. Mittig
  zur ersten Zeile auch bei mehrzeiligem Wert. **Technisch:** `<span class="k"><span class="l">…</span></span>`, ein Wort allein `.k.word`,
  Buchstaben neben einem Emoji in `.w`; Richtung des Verlaufs über `html.ts-um` (bei großer Schrift steht die Bezeichnung als Streifen
  über dem Wert).

### 15.11 Eingabefeld mit Fehlermeldung
- **Apple:** [HIG – Text fields](https://developer.apple.com/design/human-interface-guidelines/text-fields)
- Fläche weiß bzw. `--dlg-field`, Lichtkante `--btn-rim` und Schatten `--shadow-1` wie die schwebenden Schaltflächen (auch
  Zahlenfelder), Radius 10 px, 44 px hoch – Textfelder ebenso, solange sie leer sind oder eine Zeile haben, mit jeder weiteren Zeile wachsen sie (8),
  Schrift mindestens 16 px (R-1.3); Fehler: 1 px roter Rand und rote Meldung darunter (8, R-5.3). Datumsfelder so breit wie das Datum. Kein Fokus-Rahmen,
  auch nicht mit Tab (R-3.4).
- **Technisch** (R-5.3): AD-Bean `field` – `setError(felder, zeile, text)` setzt Meldung, roten Rand, `aria-invalid` und
  `aria-describedby` und sagt eine neue Meldung einmal an (leerer Text nimmt alles weg); `focusFirstInvalid(fenster)` beim Häkchen –
  der Abschnitt des ersten fehlerhaften Felds rollt in die Mitte (‚Bewegung reduzieren‘: springt), dann hat das Feld den Fokus.
- **ⓧ zum Leeren** (R-5.6, wie Apple ‚whileEditing‘): das ⓧ wie im Suchfeld; wächst das Feld oder rollt es in sich, bleibt es oben
  rechts am Feld; keine Sprechblase. Das Rückgängig ist Lucide `undo-2` in `--muted` und wächst mit der Textgröße; nach dem Zurückholen
  wächst das Feld wieder (8); ohne Text keine Schaltfläche. VoiceOver nennt das ⓧ ‚Eingabe löschen‘ und das Rückgängig ‚Löschen widerrufen‘.
  **Technisch:** eine Schaltfläche `.ad-field-clear` für alle Felder (AD-Bean `field`), abschaltbar mit `clearButtonMode` bzw. am
  einzelnen Feld mit `data-noclear`, mit Rückgängig Klasse `undo`; geleert
  wird über den Bearbeiten-Befehl (Text auswählen, `execCommand('delete')`), zurückgeholt über `execCommand('insertText')` – so holen
  die Undo-Taste der iPad-Tastatur und drei Finger den Text ebenso zurück (13); liefert ein Befehl false, über den Wert. Die
  Zwischenablage bleibt unberührt.

### 15.12 Smiley-Leiste und Auswahl-Kapsel
- **Apple:** [HIG – Collections](https://developer.apple.com/design/human-interface-guidelines/collections)
- Smiley-Leiste (AD-Bean `emojibar`): Verhalten siehe 8; Smileys in einer Auswahl-Kapsel, rechts daneben ↺.
- **Auswahl-Kapsel** (R-5.4): Mehrere Auswahl-Schaltflächen (Smileys, Wetter, Reisemittel …) stehen in **einer** schwebenden
  Kapsel (44 px hoch, Lichtkante, Schatten, keine Ränder dazwischen). Reicht der Platz nicht, lässt sich der Inhalt nach
  links/rechts wischen; am Rand, wo es weitergeht, ein weicher Verlauf (48 px, die äußeren 28 px ganz frei) und darin ein kleiner
  Pfeil (`chevron-left`/`-right`, 14 px, `--muted`, 9 px vom Rand, nur Anzeige: fängt kein Antippen ab, `aria-hidden`). Ein Pfeil
  steht nur, solange es auf seiner Seite weitergeht; am Ende blendet er in 0,2 s aus (‚Bewegung reduzieren‘: ohne Überblenden).
  Passt alles, gibt es weder Verlauf noch Pfeil; Drehen und andere Größenänderungen stellen beides neu. Bewusste Abweichung von
  Apple: am iPhone zeigt Apple bei wischbaren Reihen keine Pfeile (nur Mac und iPad mit Zeiger) – die Pfeile machen das Wischen
  erkennbar. Gewählte Einträge sind blau getönt (Haarlinie
  `--accent`), und zwar als eigene Form **innerhalb** der Schaltfläche mit Luft rundherum (wie Tapback): bei Emojis ein Kreis von
  36 px, bei Text eine Kapsel mit 3 px Abstand nach innen – markierte Nachbarn stoßen nie aneinander. Schaltflächen füllen genau
  den Innenraum der Kapsel. Zurücksetzen (rotate-ccw) steht als eigene runde Schaltfläche rechts daneben. Vorbild: Tapback-Leiste
  in Nachrichten. Technisch AD-Bean `segmentedcontrol` (15): `.ad-segmentedcontrol` > `.ad-segmentedcontrol-scroll` + `.ad-segmentedcontrol-arrow`.
- **Wischzeile** (R-5.4): Jeder andere Bereich, der seitlich wischt (z. B. die Zeile ‚Reisemittel‘ im Kopf am iPhone), zeigt genauso
  mit Verlauf und Pfeil am Rand, wo es weitergeht – nie ein harter Schnitt mitten im Wort. Technisch AD-Bean `segmentedcontrol` mit `row: true`
  (`.ad-segmentedcontrol-row`, `refresh(root)` nach dem Aufbau der Seite). Ausgenommen sind Flächen, die höher als etwa zwei Zeilen sind (Vorschau,
  breite Tabellen) – dort zeigt der angeschnittene Inhalt selbst, dass es weitergeht.
- **Langes Drücken** (R-3.5) auf einem Smiley entfernt ihn (8) nach 1 s; beim Halten hebt sich das Emoji auf einem hellen Kreis mit Schatten
  über die Leiste – Ziehen ist kein langes Drücken: wandert der Finger mehr als 10 px oder rollt die Leiste, ist es abgebrochen und er senkt
  sich wieder (AD-Bean `longpress` mit `minimumPressDuration: 1000`).

### 15.13 Tabelle
- **Apple:** [HIG – Lists and tables](https://developer.apple.com/design/human-interface-guidelines/lists-and-tables)
- Siehe 9; Regeln R-6.1 bis R-6.3.
- Im Inhalt der App stehen Einträge als Kacheln (`.box` mit `.kv`, R-6.6); Tabellen gibt es nur in Vorschau und Ausgabe (R-6.2).

### 15.14 Info-Icon mit Hinweis
- **Apple:** [HIG – Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons)
- Runde Icon-Schaltfläche `info`; ein Tippen blendet einen grauen Hinweis ein bzw. aus.

### 15.15 Schalter (Einstellungen ein/aus)
- **Apple:** [HIG – Toggles](https://developer.apple.com/design/human-interface-guidelines/toggles)
- **Zweck:** Ein/Aus-Einstellungen, z. B. in Bearbeiten-Fenstern. **Technisch:** `.swlist`, `label.check.sw` mit
  `<input type="checkbox" switch role="switch">` (R-5.7). Kennt der Browser den eingebauten Schalter (Safari ab 17.4; ui.js setzt
  `html.natsw`), zeichnet Safari ihn selbst – er gleitet, lässt sich ziehen, gibt Haptik, VoiceOver sagt ‚Schalter‘, und er hat das
  Aussehen der iOS-Version; Grün über `accent-color: var(--sw-on)`. Sonst unser Schalter wie unten.
- **Aufbau:** Zeile mit Text links und Apple-Schalter rechts; Zeilen 52 px hoch, dazwischen Haarlinie; Schalter 51 × 31 px,
  weiße Schaltfläche.
- **Zustände:** ein = `--sw-on` (Apple-Grün), Schaltfläche rechts; aus = `--sw-off`, Schaltfläche links; gesperrt 40 % Deckkraft (Text und
  Schalter). Kein Schein.

### 15.16 Options-Kapsel (Optionen beim Erfassen)
- **Apple:** [HIG – Toggles](https://developer.apple.com/design/human-interface-guidelines/toggles)
- **Zweck:** einzelne Ein/Aus-Optionen in der Kopfzeile eines Kastens. **Technisch:** `label.check.chip` mit verstecktem
  `input[type=checkbox]`.
- **Aussehen:** wie eine schwebende Schaltfläche (Kapsel, 44 px, Schrift 15 px); ein = `--sel-bg`, Haarlinie `--accent`
  und **Häkchen in Akzentfarbe vor dem Text**; aus = neutral ohne Häkchen; gesperrt 40 % Deckkraft.

### 15.17 iPhone-Ansicht (kompakte Breite)
- **Apple:** [HIG – Layout](https://developer.apple.com/design/human-interface-guidelines/layout) ·
  [HIG – Navigation](https://developer.apple.com/design/human-interface-guidelines/navigation-and-search) · Vorbild Notizen auf dem
  iPhone (iOS 26, `references/iphone/notizen`).
- **Wann:** iPhone hoch **und** quer sowie sehr schmale Fenster – unter 700 px breit oder unter 500 px hoch. **Technisch:**
  `isPhone()` in `ui.js`; `<html>` bekommt die Klasse `phone` (`applyLayout`, auch beim Drehen); die AD-Bean `splitview` baut Liste
  und Inhalt bei einem Wechsel neu auf. Regel R-1.1: gleiche Bausteine und Bedienung wie am iPad, nur eine
  Seite nach der anderen statt Seitenleiste.
- **Startliste = Seitenleiste:** die Startliste ist die Seitenleiste `#side` als ganze Seite (`#side.page`) – kein eigener
  Nachbau. Kopf wie am iPad (Titel links, 20 pt fett, darunter klein und grau die Anzahl, rechts [`plus` |
  `ellipsis`]; panel-left entfällt), Kacheln und Backup-Kachel wie 15.4. (`.ilist.tiles` bleibt als Liste für andere Seiten.)
- **Start** (R-7.2): kein Eintrag blau, weil nichts geöffnet ist (HIG 4); nach ‚Zurück‘ ist der zuletzt geöffnete blau. Es entscheidet
  der **Aufbau** (`isPhone()`), nicht das Gerät; was als Neuladen zählt: 13. Die App merkt sich den Start-Eintrag trotzdem, damit ein
  breiteres Fenster ihn mit der Seitenleiste zeigt.
- **Seitenkopf** (AD-Bean `navigationbar`, 15.3): bleibt fest oben stehen; links runde Zurück-Schaltfläche mit `chevron-left` **ohne Text**, rechts
  **dieselbe Kapsel wie am iPad** (z. B. [`share` | `ellipsis`] im Inhalt).
- **Seitenwechsel und Zurückwischen** (R-7.5, wie iOS 26): Öffnen aus der Startliste schiebt den Inhalt von rechts herein, die
  Liste weicht ein Drittel nach links und dunkelt leicht ab; die Zurück-Schaltfläche schiebt ihn wieder hinaus (R-1.12). Zurück geht es
  auch durch **Wischen nach rechts von überall im Inhalt** – die Seite folgt dem Finger, die Startliste ist darunter zu sehen;
  fertig nach halber Breite oder schnellem Wischen (über 0,3 px/ms in den letzten 100 ms), sonst federt sie zurück. Vorrang haben
  das senkrechte Rollen, Bereiche mit eigenem waagrechtem Rollen (nicht in den 24 px am linken Rand), Felder, Schaltflächen, Kapseln, Kapsel und Schnellroll-Griff; entschieden
  wird nach 10 px (deutlich waagrecht, 1,2 × so weit wie senkrecht, nach rechts); wer erst hält (langes Drücken), wischt nicht.
  Kein Wischen bei offenem Fenster, Menü oder offener Sprechblase. Bei offener Tastatur schließt das Wischen sie und geht zurück.
  Der Rollstand der Startliste bleibt, der zuletzt geöffnete Eintrag ist blau (R-7.2). ‚Bewegung reduzieren‘: Überblenden statt
  Schieben, auch beim Wischen. VoiceOver: Zurück-Schaltfläche, ‚Zurück‘-Geste (Escape). Wischen tippt nie an, worauf es begann.
  **Technisch:** AD-Bean `splitview` (`show`, `hide`, `toggle`); je
  Bild nur `transform` und `opacity` (Web-Animation), wo gewischt werden kann `touch-action: pan-y pinch-zoom` (`html.wischt`);
  ist die Geste entschieden, verhindert ui.js `touchmove` – Safari rollt dann nicht mehr dazwischen (13 Wischgesten).
- **Titel einer Inhaltsseite** steht wie am iPad **immer in der Leiste** (`.ad-navigationbar-title`, ohne großen Titel darüber, R-2.2);
  darunter die Angaben mit Bezeichnung, auf dem iPhone mit Umbruch nach dem Doppelpunkt.
- **Großer Titel** (`.ltitle`, 34 pt fett, nur bei Bedarf) mit grauer Zeile darunter (`.lcount`). Wie Notizen: wird er
  hochgeschoben, erscheint der Titel klein (17 pt halbfett) in der Mitte der Leiste (`.ad-navigationbar.titled`, AD-Bean `navigationbar`) und bleibt dort, bis man wieder ganz nach unten zieht.
- **Liste** (`.ilist` mit `.irow`): weiße Karte mit runden Ecken (22 px), nur so breit wie die breiteste Zeile, höchstens so breit wie der Inhalt; Zeilen mit fettem Titel, grauer Zeile darunter und
  `chevron-right`; Haarlinien links und rechts eingerückt. Tippen öffnet, lange drücken zeigt das Kontextmenü; markierte Zeile `--sel-bg`.
- **Kasten** (`.box` mit Zeilen `.kv` = Bezeichnung `.k` links, Wert `.v` rechts; Aussehen 15.10): ein Eintrag als Karte, z. B. ein Tag
  statt einer Tabellenzeile (15.10).
- **Nach oben / Ans Ende** und Schnellroll-Griff wie am iPad (15.1, R-3.2).
- **Tastatur der Suche:** wischt man den Inhalt, während die Tastatur der Suche offen ist, schließt sie sich (wie bei Apple) –
  sonst verschiebt iOS den sichtbaren Bereich und die Leisten zittern (R-2.1).
- **Suche** wie am iPad (15.2): ‚Suchen‘ im Mehr-Menü öffnet unter der Leiste die Suchzeile mit ‚1 von 4‘, ⓧ, ⌃ ⌄ und x ‚Suche beenden‘.
- **Fester Hinweis unten** (`.bbar` mit `.bnote`): z. B. der Backup-Hinweis – gelb getönte Karte (`--focus`) mit blau gefülltem
  Schaltfläche, fest am unteren Rand; die Liste läuft dahinter durch (Verlauf), bei offener Tastatur wandert die Leiste über die Tastatur
  (`--vv-bottom`); Suchfeld und runde Schaltflächen der unteren Leiste aus Glas (R-3.9). Am iPad steht derselbe Hinweis ebenso gelb fest am unteren Rand der Seitenleiste.
- **Fenster wie am iPad** (R-4.6, wie ein Formblatt in iPadOS, z. B. ‚Neuer Kontakt‘): in der Mitte des sichtbaren Bereichs, so hoch wie der
  Inhalt, oben und unten mindestens 10 px vom Rand und nie unter Statusleiste oder Home-Leiste; Breite nach R-4.8 (quer mindestens 480 px),
  Ecken 18 px rundum. Abdunkelung 35 % Schwarz (statt `::backdrop`), die Seite dahinter bleibt groß; Antippen der Abdunkelung schließt nicht,
  wie iPadOS bei Formblättern; kein Griff. Ziehen: entschieden nach 8 px, deutlich senkrecht (1,2 × so weit wie waagerecht); beim Loslassen
  zählt der Punkt, an dem das Fenster mit dem Tempo der letzten 100 ms auslaufen würde (Tempo × 400 ms) – liegt er näher am unteren Rand,
  schließt es, sonst federt es zurück in die Mitte. Mit Änderungen (`dirty` der AD-Bean `presentation`, auch beim Erfassen) zieht es sich zäh (30 %). Ein Zug auf
  einem Feld zieht das Fenster auch, wenn R-4.5 den Inhalt dafür gerollt hat. ‚Bewegung reduzieren‘: das Ziehen folgt weiter dem Finger.
  Kopfzeile kompakt mit einzeiligem Titel (kurze Form, z. B. ‚Di, 25.08.2026‘); Options-Kapseln stehen unter dem Kasten-Titel. Meldungen
  bleiben kleine Fenster in der Mitte.
  **Abweichung von Apple, bewusst:** Bei Apple liegen Blätter am iPhone unten an; hier gilt dieselbe Bedienung wie am iPad (R-1.1, APD-151/J-2).
  **Technisch:** ein Weg für iPad und iPhone in `ui.js` (öffnen über die AD-Bean `presentation`, Lage in `placeDialogs`); die App braucht nichts weiter
  (Schließen über x bzw. `dlg.close()`).
- **Abfragen** wie auf dem iPad als Sprechblase an der angetippten Schaltfläche (iOS 26 zeigt Abfragen ebenfalls an der
  Schaltfläche). Menüs, Kapseln und Schaltflächen wie auf dem iPad (44 pt).

### 15.18 Abgleich zwischen iPad und iPhone
- **Apple:** iCloud gleicht ohne Rückfrage ab; ohne Entwicklerkonto geht es bei uns über ein Backup in iCloud Drive – mit
  derselben Grundregel wie Apple: **die neuere Änderung gilt**, je Feld. Regeln R-9.2 bis R-9.4.
- **Technisch:** gemeinsamer Baustein `createSync({ list, sub, subAt, maxFields, nouns, labels, values, protect, app })` in `ui.js` – jede
  App mit Backup nutzt ihn (keine eigene Umsetzung, R-1.1). **`protect`** sagt, welche Einträge gesperrt sind (z. B. `e => e.locked`): Ein gesperrter
  Eintrag wird beim Abgleich nie gelöscht, auch nicht, wenn das andere Gerät ihn gelöscht hat, ohne die Sperre zu kennen (Fall 23). Beim Speichern stempelt `sync.stamp()` jedes geänderte Feld mit
  Zeitpunkt und Gerät (Kopfdaten `metaAt`, Unterdaten wie Tage `subAt`), gelöschte Einträge kommen nach `data.deleted`; das
  Backup enthält `savedAt` und `savedOn`.
  **Änderungen verwerfen** nach einem automatischen Sichern: `sync.stamps(item)` merkt beim Öffnen die Zeitstempel eines Eintrags; beim Verwerfen
  `storage.save()`, `sync.restoreStamps(item, stamps)`, `storage.save()` – sonst gilt der alte Text beim Abgleich als neuer (RLB-118). Die App kennt
  die inneren Felder (`metaAt`, `changedAt`, `changedOn`, `subAt`) nicht.
- **Weg:** auf dem einen Gerät ‚Backup erstellen‘ → ‚In Dateien sichern‘ → iCloud Drive; auf dem anderen ‚Backup laden‘ → Datei
  wählen → Abfrage (15.19) → ‚Abgleichen‘ → Ergebnis.
- **Ergebnis in zwei Stufen** – `sync.showResult(stats, savedAt, savedOn)`:
  1. **Kleines Fenster ‚Abgleichen‘** (wie jede Meldung): ‚✅ Abgeglichen mit dem Backup vom **iPad** (13.10.2026 um 10:05).‘ und
     ein Satz – ‚Auf diesem iPhone hat sich etwas geändert – Einzelheiten im Abgleichbericht.‘ bzw. ‚… nichts geändert – Hinweise
     im Abgleichbericht.‘; darunter die blaue Schaltfläche **‚Abgleichbericht anzeigen‘** (Icon `eye`). Keine Einzelheiten im
     Fenster. Ohne jede Änderung und ohne Hinweis nur ‚Alles war schon auf dem gleichen Stand.‘ – **ohne** Schaltfläche.
  2. **Abgleichbericht** (`sync.openReport`): Vorschau wie die Ausgabe der App – großes Fenster, immer hell, Kopf
     ‚Abgleichbericht‘ mit Dateiname, oben rechts die Kapsel wie bei der Vorschau der Ausgabe: **PDF** (Drucken-Menü) und Teilen
     (HTML-Datei, Dateiname 10); auf dem iPhone und am iPad hoch seitlich wischen – der Inhalt jeder Zelle bricht um und ragt nie in
     die Nachbarzelle (R-6.3). Inhalt:
     - Kopf: ‚Abgeglichen am … auf diesem iPhone‘ · ‚Backup: vom iPad, erstellt am …‘ · ‚Ergebnis: 1 aktualisiert · 1 neu ·
       1 gelöscht · 3 unverändert‘.
     - **‚Änderungen auf diesem iPhone‘** – Tabelle wie in der Ausgabe (grauer Kopf, Spaltenköpfe halbfett, Linien): Eintrag
       (z. B. Reiselogbuch) · Tag (‚Mo, 12.10.2026‘, ‚–‘ für Kopfdaten) · Feld (Namen aus `labels`) · Neu · Vorher (Werte wie in
       der App über `values`) · Vom Gerät · Geändert am; je Feld eine Zeile; der Eintrag ist in der ersten Spalte über alle seine
       Zeilen zusammengefasst (Tag, Gerät und Zeitpunkt je Tag) und bildet eine Tabellenzeile – sie ist ganz weiß oder ganz grau,
       im Wechsel je Eintrag (R-6.2); neu angelegte Einträge ‚**neu angelegt** (n Tage)‘ blau, gelöschte ‚**gelöscht**‘ rot.
       Unveränderte Einträge stehen **nicht** in der Tabelle, darunter nur ‚n Reiselogbücher sind unverändert.‘
     - **‚Auf diesem iPhone neuer als im Backup – bleibt so‘** – gleiche Tabelle (Spalten ‚Auf diesem iPhone‘ · ‚Im Backup‘) und
       ‚Damit das iPad diesen Stand bekommt: hier ‚Backup erstellen‘, dort ‚Backup laden‘ → ‚Abgleichen‘.‘
     - **Hinweise** zu Gelöschtem (R-9.3), zuletzt ‚Erstellt mit <App> am …‘.
- **Prüfung:** `tests/abgleich.mjs` prüft alle Fälle der Tabelle in beide Richtungen für jede App, dazu kurzes Fenster und
  Abgleichbericht (keine Einzelheiten im Fenster, Spalten, Zeilen, Unverändertes nur als Anzahl, Gerät im Kopf, ‚hier neuer‘);
  das Prüfskript misst Fenster und Bericht (HIG).

| Nr. | Anwendungsfall | iPhone lädt das Backup vom iPad → ‚Abgleichen‘ | iPad lädt das Backup vom iPhone → ‚Abgleichen‘ |
|---|---|---|---|
| 1 | Eintrag nur auf dem iPad neu angelegt | kommt dazu – Zeile ‚neu angelegt‘ im Abgleichbericht | bleibt – ‚nichts geändert‘, im Abgleichbericht unter ‚Auf diesem iPad neuer als im Backup‘ als ‚nur hier vorhanden‘ |
| 2 | Auf dem iPad gelöscht, auf dem iPhone seitdem nicht geändert | wird gelöscht – Zeile ‚gelöscht‘ im Abgleichbericht | bleibt gelöscht – Hinweis ‚Auf diesem iPad gelöscht, im Backup vom iPhone noch vorhanden: … (gelöscht am …) – bleibt gelöscht. Zurückholen in ‚Zuletzt gelöscht‘ (noch N Tage)‘ bzw. ohne ‚Zuletzt gelöscht‘ oder nach der Frist ‚… Zurückholen nur mit Ersetzen‘ |
| 3 | Auf dem iPad gelöscht, auf dem iPhone **danach** noch geändert | bleibt erhalten – Hinweis ‚Auf dem iPad gelöscht, auf diesem iPhone danach noch geändert: … – bleibt erhalten‘ | kommt mit den Änderungen vom iPhone zurück – Zeile ‚neu angelegt‘ im Abgleichbericht |
| 4 | Auf dem iPad gelöscht, auf dem iPhone **vorher** geändert | wird gelöscht – Zeile ‚gelöscht‘ im Abgleichbericht | bleibt gelöscht – Hinweis wie Fall 2 |
| 5 | Auf beiden Geräten gelöscht | bleibt weg, keine Meldung | bleibt weg, keine Meldung |
| 6 | Nur auf dem iPad Unterdaten (z. B. ein Tag) erfasst oder geändert | übernommen – Zeilen mit Tag und Feldern im Abgleichbericht | bleibt – ‚nichts geändert‘, im Abgleichbericht unter ‚hier neuer als im Backup‘ |
| 7 | Verschiedene Unterdaten (Tage) auf iPad und iPhone geändert | beide sind da | beide sind da |
| 8 | Gleiche Unterdaten, verschiedene Felder (iPad: Wetter, iPhone: Verlauf) – auch wenn der Tag auf beiden neu angelegt wurde und das Fenster leere Felder mitspeichert | beides bleibt | beides bleibt |
| 9 | Gleiches Feld auf beiden geändert (iPhone später) | die neuere Fassung (iPhone) bleibt – ‚nichts geändert‘, im Abgleichbericht unter ‚Auf diesem iPhone neuer als im Backup – bleibt so‘ | die neuere Fassung (iPhone) wird übernommen – Zeile mit Tag und Feld im Abgleichbericht |
| 10 | Feld auf dem iPad geleert, iPhone unverändert | Feld wird auch hier geleert, der Rest bleibt | bleibt leer |
| 11 | Feld auf dem iPad geleert, auf dem iPhone **danach** neu eingetragen | der neue Eintrag bleibt | der neue Eintrag wird übernommen |
| 12 | Kopfdaten: verschiedene Felder (iPad Titel, iPhone Fazit) | beides bleibt | beides bleibt |
| 13 | Kopfdaten: gleiches Feld auf beiden geändert | das Neuere gilt | das Neuere gilt |
| 14 | Auf beiden ein neuer Eintrag mit gleichem Namen | beide bleiben (verschiedene Einträge) | beide bleiben |
| 15 | Nichts geändert bzw. dasselbe Backup noch einmal | ‚Alles war schon auf dem gleichen Stand‘ | wie links |
| 16 | Daten ohne Zeitpunkt (ältere Backups) | Vorhandenes bleibt, Fehlendes kommt dazu; unterschiedliche Werte bleiben je Gerät verschieden | wie links – Tipp: einmal ‚Ersetzen‘, dann starten beide gleich |
| 17 | Zähler ohne Zeitpunkt (`maxFields`, z. B. Dateinummer) verschieden | der größere Wert gilt | wie links |
| 18 | Einstellungen (Darstellung, Smiley-Leiste, ‚Letztes Backup‘) | bleiben die des iPhones | bleiben die des iPads |
| 19 | ‚Ersetzen‘ statt ‚Abgleichen‘ | alle Daten des iPhones werden durch das Backup ersetzt (hier Gelöschtes kommt zurück, hier Geändertes geht verloren); ‚Letztes Backup‘ bleibt | wie links |
| 20 | ‚Abbrechen‘ | nichts ändert sich | wie links |
| 21 | Auf dem iPad gesperrt, iPhone unverändert | wird gesperrt – Zeile ‚Gesperrt: ja‘ im Abgleichbericht | bleibt gesperrt – ‚nichts geändert‘, im Abgleichbericht unter ‚Auf diesem iPad neuer als im Backup – bleibt so‘ |
| 22 | Auf dem iPad gesperrt, auf dem iPhone **danach** entsperrt | bleibt entsperrt – ‚nichts geändert‘, im Abgleichbericht unter ‚Auf diesem iPhone neuer als im Backup – bleibt so‘ | wird entsperrt – Zeile ‚Gesperrt: –‘ im Abgleichbericht |
| 23 | Auf dem iPad gesperrt, auf dem iPhone **danach** gelöscht (das iPhone kannte die Sperre noch nicht) | kommt gesperrt zurück – Zeile ‚neu angelegt‘ im Abgleichbericht und Hinweis ‚Auf dem iPad gesperrt, auf diesem iPhone gelöscht: … – wiederhergestellt‘; danach sind beide Geräte gleich | bleibt erhalten und gesperrt – Hinweis ‚Auf dem iPhone gelöscht, auf diesem iPad gesperrt: … – bleibt erhalten‘ |
| 24 | Auf dem iPad gelöscht und wiederhergestellt, auf dem iPhone **dazwischen** geändert (das iPhone kannte die Löschung noch nicht) | die Änderung vom iPhone bleibt | übernimmt die Änderung vom iPhone |

### 15.19 Backup erstellen und Backup laden
- **Apple:** [HIG – Activity views](https://developer.apple.com/design/human-interface-guidelines/activity-views) (Teilen-Menü) ·
  [HIG – File management](https://developer.apple.com/design/human-interface-guidelines/file-management) (Dateien-App, iCloud Drive)
- **Technisch:** AD-Bean `backup` (Liste in 15) – Kachel, Mehr-Menü, Backup erstellen, Erinnerung nach einer Ausgabe und Backup laden mit
  Abgleichen oder Ersetzen; Werte je Gerät (`lastBackup`, Glas, `perDevice`) bleiben beim Laden. Die Daten kommen aus der AD-Bean `storage`,
  der Abgleich aus `createSync()` (15.18). Die App baut nach den Ereignissen `change` und `load` nur ihre Ansicht neu. Jede App mit Backup
  nutzt die Bean – keine eigene Umsetzung (R-1.1). Regeln R-9.1, R-9.2.
- **Backup erstellen:**
  - **Wo:** Backup-Kachel unten in der Seitenleiste bzw. Startliste – **nur, solange heute auf diesem Gerät noch kein Backup
    erstellt wurde** und es Einträge gibt: gelb, ‚Letztes Backup erstellt am …‘ bzw. ‚Noch kein Backup erstellt.‘ und die blaue
    Schaltfläche ‚Backup erstellen‘, Text und Schaltfläche mittig (R-3.10); danach verschwindet sie (wie die Hinweise ‚iPhone nicht gesichert‘ in den Einstellungen), um 0:00
    und bei der Rückkehr am nächsten Tag kommt sie von selbst wieder (`onDayChange()`). Immer im Mehr-Menü der Seitenleiste: ‚Backup erstellen‘ (Icon `save`, darunter grau ‚Letztes Backup
    erstellt am …‘), direkt darunter ‚Backup laden‘ (Icon `folder-open`).
  - **Ablauf:** Teilen-Menü (iOS) → ‚In Dateien sichern‘ (z. B. iCloud Drive). Datei ‚Ω Backup <App> JJJJ.MM.TT hh.mm.json‘ mit
    allen Daten, Zeitpunkt und Gerät.
  - **Danach:** kleines Fenster ‚Backup‘ mit ✅ und Ort der Datei bzw. ⚠️ bei Abbruch, **der Dateiname allein in einer Zeile unter dem Satz
    (R-10.8)**; ‚Letztes Backup‘ zählt nur, wenn das Teilen
    abgeschlossen wurde, und gilt je Gerät (ein Backup des anderen Geräts, Abgleich und ‚Backup laden‘ zählen nicht); die
    Backup-Kachel verschwindet ohne Bewegung, der Fokus geht auf ‚Mehr‘. Muster und Testfall-Liste: `notes/APD-74 Testfall-Liste.md`.
- **Backup laden:**
  - **Ablauf:** Mehr-Menü → ‚Backup laden‘ → Dateiauswahl (z. B. iCloud Drive) → Abfrage → Ergebnis (15.18).
  - **Abfrage** (Sprechblase an der Schaltfläche, 400 px breit, R-4.3): oben grau ‚Backup vom **…** (Gerät) mit n …‘ und ‚Es ist
    **neuer/älter/gleich alt** als die Daten auf diesem Gerät (zuletzt geändert am …)‘, kurz erklärt; darunter **je Weg eine
    Kachel** (Hintergrund `--bg`, Radius 14 px): oben die Erklärung in **derselben Schrift** wie ‚Backup vom …‘ (15 px, grau),
    darunter die Schaltfläche – Kachel 1 ‚Abgleichen‘ (blau gefüllt), Kachel 2 ‚Ersetzen‘ (rote Schrift); unter den Kacheln ‚Abbrechen‘
    wie in jeder Abfrage. iPhone quer: Kacheln nebeneinander (R-4.5).
  - **Unlesbare Datei:** kleines Fenster ‚Backup laden‘ mit ⚠️ und dem Grund.
  - **Abbrechen:** nichts ändert sich.
- **Prüfung:** `tests/backup.mjs` bedient Menü, Backup erstellen, Backup laden (Abfrage, Abbrechen, unlesbare Datei) in jeder App
  und prüft Texte, Layout, Schriftgrößen und Ergebnis.

### 15.20 Offline (Start und Hinweis)
- **Apple:** Vorbild Mail (Zustand klein und grau unten in der Liste) und Musik (‚Du bist offline‘); HIG *Feedback* und *Writing* –
  Zustand ruhig zeigen, sagen, was weiter geht. Muster und Testfall-Liste: `notes/APD-6 Muster und Testfall-Liste.md`. Regel R-1.5.
- **Start:** der Service Worker wartet höchstens 3 s auf das Netz, dann aus dem Speicher (11).
- **Zeile:** solange die App offline arbeitet, unten in Seitenleiste (iPad) bzw. Startliste (iPhone) – unter der Backup-Kachel
  bzw., ohne Kachel und bei leerer Liste, allein am unteren Rand – grau, 13 pt, Icon `wifi-off`: ‚Offline – alles bleibt auf
  diesem Gerät‘ (`.ad-pathmonitor-line` im Fuß aus `tileHtml()` der AD-Bean `backup`, den die App immer setzt); die Liste läuft auch hinter der Zeile durch,
  der letzte Eintrag endet darüber.
- **Meldung beim Wechsel und beim Start ohne Netz:** weiße Karte unten (`.ad-pathmonitor-toast`), Icon grau, ‚Du bist offline‘ und darunter
  grau ‚Die App arbeitet weiter; alles bleibt auf diesem Gerät.‘ bzw. ‚Wieder online‘ (`wifi`); mittig im freien Bereich neben
  einer sichtbaren Seitenleiste, mit Abstand zu ‚Nach oben / Ans Ende‘, auf dem iPhone über der Backup-Kachel bzw. der Zeile, bei offener
  Tastatur darüber; verschwindet nach 4 s, Antippen schließt sie; höchstens eine zugleich; sie ist kein Fenster (R-4.3), sperrt
  nichts und steht in der obersten Ebene auch über einem offenen Fenster.
- **Technisch:** AD-Bean `pathmonitor` (Liste in 15); ‚Netz aus‘ meldet Safari (`offline`/`online`), ‚Netz
  hängt‘ meldet der Service Worker der App mit `postMessage({ netz: 'aus' | 'an' })` (‚aus‘, sobald er aus dem Speicher liefert;
  ‚an‘, sobald das Netz antwortet). Die Seite fragt ihn beim Start `{ netz: '?' }` (bei `DOMContentLoaded`, nicht erst bei
  `load`) und bei der Rückkehr in die App bzw. wenn Safari wieder Netz meldet `{ netz: 'pruefe' }`; er antwortet immer. Solange
  die App sichtbar ist, fragt sie alle 10 s (`pruefe`, der Service Worker ruft `./` mit `HEAD` ab) – das iPad als
  Home-Bildschirm-App meldet den Wechsel nicht zuverlässig (keine Ereignisse `offline`/`online`, `navigator.onLine` bleibt
  stehen); die Ereignisse beschleunigen nur. Jede Frage trägt eine laufende Nummer (`id`), die Antwort ebenso; Antworten auf
  Fragen von vor einer Meldung ‚offline‘ gelten nicht (schnelles Hin und Her). Diese Nachrichten beantwortet die AD-Bean
  `serviceworker` (11); die `sw.js` der App legt sie nur an.
- **Prüfung:** `tests/offline.mjs` (Fälle APD-6/F-1 bis F-17; F-17 = Gerät ohne Safari-Meldung).

### 15.21 Messmodus
- **Wozu:** Bewegungsfehler am Gerät (Zittern, Springen, Rollen) werden zuerst **gemessen**, nicht erraten (Zusammenarbeit 0
  Nr. 20). Die App zeichnet auf, was Safari tut; Claude richtet damit das Safari-Modell der Prüfungen aus. Regel R-1.6.
- **Bedienung:** Mehr-Menü der Seitenleiste (iPhone: Startliste), nach der Darstellung durch Abstand getrennt: ‚Messung starten‘
  (`activity`, grau ‚Für Claude: Bewegungen aufzeichnen‘) – versteckt, bis **langes Drücken** (R-3.5) auf die graue Versionszeile im
  selben Menü ihn freischaltet; das Menü bleibt dabei offen, die Freischaltung gilt bis zum Neustart der App (nichts gespeichert),
  kurzes Tippen tut nichts. So macht es Apple: Diagnose und Entwickler-Werkzeuge sind versteckt, bis man sie bewusst freischaltet.
  Technisch `{ note, longPress: true }` im Menü, `measureMenuItems` liefert bis dahin nur einen Platzhalter. Während und nach der Messung ‚Messung beenden und teilen‘
  (`circle-stop`, grau ‚läuft · 0:42 · 1.318 Zeilen‘ bzw. ‚beendet · …‘). Kein Zeichen auf dem Bildschirm – es würde selbst
  mitrutschen. Teilen-Menü mit `messung-JJJJ-MM-TT-hhmm.txt` (ohne Teilen-Menü: laden); abgebrochen bleibt die Messung.
- **Inhalt:** Kopf mit App, AppDesign, Gerät, Home-Bildschirm/Safari, Bildschirm, Darstellung, Startzeit; dann je Bild eine
  Zeile, **nur wenn sich ein Wert geändert hat**: `t` (ms), `scrollY`, `inh` (Rollstand des Inhalts), Seitenhöhe, `innerHeight`,
  `visualViewport` Höhe und `offsetTop`, `--vv-top`, Oberkante der Teile der App (Kopf, Suchzeile, erster Inhalt …), Rollstand
  eigener Bereiche, Fokus (id), Lage. Ereignisse sofort mit den Werten im Augenblick: focus/blur, Eingabe (Länge), Tippen (id),
  scroll, resize, Drehen, `visualViewport` resize/scroll, Neuaufbau (`setHtml`), und was ui.js bei der Tastatur tut: ‚neu
  fokussiert <id>‘, ‚klick unterdrückt <id>‘, ‚zurückgestellt <id> alt → neu‘, ‚platz weg <id>‘; beim Beenden im Menü ‚messung
  beendet‘.
- **Berührungen und Gesten:** ‚zeiger down|move|up|cancel x y Art Ziel‘ (Lage in px, Art touch/mouse/pen, ‚neben‘ für einen
  weiteren Finger; move nur bei gedrücktem Zeiger), ‚touchcancel Finger Ziel‘, ‚touchmove frei|verhindert|fest‘ (beim Wechsel:
  Safari darf noch rollen, die Geste hält den Finger, Safari rollt schon). Ziel ohne Texte: id bzw. Tag mit Klassen und Rolle,
  ‚in …‘ das antippbare Element darum, ‚@…‘ die nächste id (z. B. ‚span in div.box.day[button] @app‘). Dazu die Entscheidungen der
  Gestenstelle (R-7.5): ‚nav kandidat <art>‘ bzw. ‚nav kein kandidat [eigen]‘, ‚nav verworfen richtung|gehalten|offen dx dy‘,
  ‚nav aktiv <art> dx dy‘, ‚nav fertig|zurück gefedert|abgebrochen weg W tempo T‘ (Weg als Anteil der Breite, Tempo in px/ms),
  ‚nav abgebrochen vor der entscheidung‘, ‚nav abgebrochen drehen‘ – sie stehen vor der Zeigerzeile desselben Augenblicks.
  Ebenso die Wischaktionen (R-7.8): ‚wisch kandidat‘, ‚wisch verworfen dx dy‘, ‚wisch offen|zurück gefedert|abgebrochen weg W‘
  (Weg in px).
- **Grenzen:** aus, solange nicht gestartet (kein `requestAnimationFrame`, keine Hörer); keine Texte; nichts gespeichert (neu laden
  verwirft); Ende nach 5 Minuten oder 20 000 Zeilen.
- **Technisch:** `ui.js` – `measureMenuItems({ app, elements, scrollers })` ins Menü der Seitenleiste; `elements`/`scrollers` = Spalte →
  Selektor (erstes sichtbares Element). Prüfung `checkMessung` (Testfall-Liste `notes/APD-27 Testfall-Liste.md`, F1–F12), Berührungen und
  Gesten `checkNavigation` APD-67/F-22 und F-23 (`notes/APD-67 Testfall-Liste.md`).
- **Abspielen:** Messdateien liegen in `tests/recordings/` (nur Zahlen, Längen und ids, keine Texte) und laufen in den Prüfungen
  der App mit: `tests/abspielen.mjs` – `lies(text)` (Kopf, Spalten, Zeilen; Fehler mit Zeilennummer), `ansicht(m)` (Größe und
  Darstellung des Geräts), `spieleAb(p, m, { ziele, woerter, bis, nachSchritt })` spielt Tippen, Eingaben und das Schließen der
  Tastatur nach, Safari meldet sichtbare Höhe und `offsetTop` genau wie gemessen (`__safari.setze`). Am Ende jedes Schritts:
  Kopf- und Suchzeile ± 1 px und Fokus wie gemessen; der Inhalt hängt an den eigenen Daten und wird nicht verglichen. Gegenprobe:
  dieselbe Messung um 20 px verschoben wird rot. Das Beenden der Messung (die letzten beiden Handlungen ‚tippen <Mehr-Schaltfläche>‘ und
  ‚tippen button‘, vor ‚messung beendet‘) wird nicht nachgespielt; ‚klick unterdrückt … (Feld <id>)‘ zählt als Antippen des Felds.
  Grenze: Berührungen und Gesten stehen in der Messung, nachgespielt werden sie nicht –
  dafür bleibt das Safari-Modell.
  Testfall-Liste `notes/APD-26 APD-31 APD-34 Testfall-Liste.md` (2.3, APD-34/M-1 bis M-6).

### 15.22 Rahmen und Rollbereich
- **Apple:** [HIG – Scroll views](https://developer.apple.com/design/human-interface-guidelines/scroll-views) – wie in den Apps von
  Apple rollt nur der Inhalt unter der Leiste, nie die Leiste selbst.
- **Zweck:** Die Seite rollt nie, nur der Inhalt; damit hat Safari bei offener Tastatur nichts zu verschieben (13). Regel R-2.1.
- **Aufbau:** `#app` ist ein Rahmen aus festen Zeilen: oben die Kopfzeile (AD-Bean `navigationbar`, mit Suchzeile), darunter der
  **Rollbereich** `<div class="rolle" id="rolle">` mit dem ganzen Inhalt. Neben der festen Seitenleiste beginnt der Rahmen rechts
  davon. Tabellenköpfe haften im Rollbereich mit `top: 0`. Keine Feder am Rand (`overscroll-behavior: none` auf `html`/`body`).
- **Höhe:** der Rahmen ist so hoch wie der sichtbare Bereich (`--vv-h`) und endet bei offener Tastatur über ihr – das letzte
  Ergebnis lässt sich bis über die Tastatur rollen; die Kapsel ‚Nach oben / Ans Ende‘ steht über der Tastatur (`--vv-bottom`,
  15.1). Der Platz unter dem Inhalt ist ein Platzhalter am Ende (`.rolle::after`), kein Innenabstand – so wird der Rollbereich nie
  höher als sein Platz. Beim Antippen eines Felds verlängert ui.js ihn um `--platz` (ebenso `.dlg-body::after` im Fenster), damit
  das Feld so weit wie nötig über die Tastatur rollen kann (R-4.5, 13); `scrollview.end()` zählt diesen Platz nicht. Schließt sich die Tastatur und passt der Inhalt eines Fensters ohne diesen Platz, fällt er sofort weg – das Fenster wird nicht höher (R-4.5).
- **Verhalten:** Treffer, Nach oben / Ans Ende, Schnellroll-Griff, Öffnen (R-7.4), Drehen (R-8.1), Liste steht still (R-7.3) und
  der Messmodus rollen bzw. messen nur den Rollbereich. Beim Neuaufbau bleibt der Rollbereich dasselbe Element (`setHtml`), der Rollstand bleibt.
  Solange ein Fenster offen ist, steht er still (`html.locked`). Im Druck ist nichts auf Bildschirmhöhe begrenzt (R-6.4).
- **Technisch:** `design.css` (`#app:has(> .rolle)`, `.rolle`), AD-Bean `scrollview` (Liste in 15) – Rollen, Lage beim Drehen (R-8.1),
  Position beim Öffnen (R-7.4), Kapsel und Schnellroll-Griff (15.1). Die App ruft **nie**
  `window.scrollTo`. Ohne Rollbereich (`#app` ohne `.rolle`, z. B. die Startliste am iPhone) beziehen sich `scrollview` und das Ereignis `scroll` auf das Fenster. In Prüfungen rollen und messen `rolle(p, y)` und
  `rollstand(p)` (`pruefe.mjs`); die Regeln dazu prüft der Katalog (R-2.1, R-2.3, R-3.2, R-4.5, R-6.4). Testfall-Liste und Muster:
  `notes/APD-28 Testfall-Liste.md`, `notes/APD-28 Muster.html`.

### 15.23 Leerer Zustand

- **Apple:** SwiftUI `ContentUnavailableView` – Symbol, Titel, Beschreibung, optional Aktionen; für die Suche `.search(text:)`.
- **Zweck:** Ein leerer Bereich (keine Einträge, keine Treffer, alles ausgeblendet) sagt, warum er leer ist und wie es weitergeht. Regel R-7.7.
- **Aufbau:** `contentUnavailableHtml({ icon, title, description, actions })` in ui.js → `.leer`: Symbol (grau, 36 pt, `aria-hidden`), Titel 17 pt halbfett als
  Überschrift, Satz grau 15 pt, optional eine getönte Schaltfläche (Systemblau hell hinterlegt, 44 pt hoch). Mittig im freien Bereich unter
  Kopf, Inhalt und Suchzeile; die Textstile wachsen mit der Textgröße. Symbol und Titel sind überall gleich groß – im Inhalt, in der
  Startliste und in der Seitenleiste. In der Seitenleiste (`.leer.klein`) nur kleinere Abstände.
- **Suche ohne Treffer:** Lupe, ‚Keine Treffer für ‚Begriff‘‘, ‚Schreibweise prüfen oder nach etwas anderem suchen.‘, ohne Schaltfläche.
- **Seitenleiste neben dem Inhalt (iPad-Aufbau):** nur Symbol und Titel, Satz und Schaltfläche stehen rechts. Im iPhone-Aufbau zeigt die
  Startliste den vollen Zustand.
- **Schaltfläche** nur, wenn eine Aktion direkt weiterhilft. Sie löst dasselbe aus wie die Schaltfläche oder der Menüpunkt, für die sie steht.

### 15.24 Zuletzt gelöscht

- **Apple:** *Recently Deleted* in Notizen, Fotos, Dateien, Erinnerungen und Freeform – 30 Tage, nur sichtbar, wenn nicht leer; normales Löschen
  ohne Abfrage, endgültig löschen mit Abfrage ([HIG – Alerts](https://developer.apple.com/design/human-interface-guidelines/alerts)).
- **Zweck:** Ein gelöschter Eintrag der zentralen Liste lässt sich eine feste Zahl von Tagen zurückholen. Regel R-7.10, Ausnahme in R-4.12.
- **Aufbau:** AD-Bean `recentlydeleted` (`createRecentlydeleted(root, { data, list, days … })`): letzte Kachel der Liste ‚Zuletzt gelöscht‘ mit
  Papierkorb und Anzahl (`entryHtml()`); Liste mit Kopf ‹, ‚Zuletzt gelöscht‘ und Anzahl, Hinweis zur Frist, je Kachel ‚Gelöscht am … · noch N Tage‘
  (`listHtml()`); über dem Eintrag, der aussieht wie ein aktiver und nur zum Lesen ist, der Hinweis ‚… ist gelöscht. Gelöscht am … – wird in N Tagen endgültig gelöscht.‘ mit
  ‚Wiederherstellen‘ (`noticeHtml()`); Kontextmenü und Wischen ‚Wiederherstellen‘ · ‚Endgültig löschen‘ (`actions()`). Den Inhalt zeichnet
  die App.
- **Verhalten:** Frist in Kalendertagen (am Tag des Löschens `days`, nach `days` Tagen weg – beim Start, um 0:00 und beim Lesen); Daten
  `{ id, item, at, on }` im Feld `field` der Daten der App, damit im Backup; Abgleich über `createSync({ …, recentlyDeleted: 'recentlyDeleted' })`; beim Wiederherstellen behalten Felder und Unterdaten ihre Zeitpunkte, nur ‚geändert am‘ ist neu.
- **Gerät:** Wischgefühl, Abgleich zweier Geräte, VoiceOver.

## 16. HIG-Checkliste

Jedes Muster und jede Version wird **vorher** an dieser Liste gemessen (Apple-Abgleich, Zusammenarbeit 0 Nr. 23); Abweichungen
werden genannt und begründet. Die Spalte ‚Regel‘ nennt, wo der Punkt im Katalog steht und geprüft wird; was darüber hinausgeht,
steht in der Spalte ‚außerdem‘ (ohne automatische Prüfung: G-19).

| Nr. | HIG-Punkt | Regel | außerdem |
|---|---|---|---|
| 1 | **Antippflächen** ([Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility)): Standard 44 × 44 pt, nie kleiner als 28 × 28 pt (Schaltflächen in Kapseln und Schalter wie bei Apple ab 28 pt) | R-3.1 | kleine Zeichen und Links bekommen eine unsichtbar größere Antippfläche (Innenabstand), das Layout bleibt gleich |
| 2 | **Schrift:** Fließtext 17 pt, kleinste Schrift 11 pt; Überschriften nach Apple-Textstilen (17 halbfett, 20, 22, 28, 34 pt) | R-10.2 | Hinweise und Zusatzzeilen grau (3) |
| 3 | **Kontrast und Farbe:** mindestens 4,5 : 1 bis 17 pt, 3 : 1 ab 18 pt oder fett – immer hell **und** dunkel | R-10.2, R-3.3 | Farbe nie als einziges Merkmal; Blau = Aktion/Auswahl, Rot = Löschen |
| 4 | **Auswahl** ([Lists and tables](https://developer.apple.com/design/human-interface-guidelines/lists-and-tables)): was zu einem Inhalt führt, bleibt markiert, solange dieser offen ist | R-3.3 | Optionen kurz markieren, dann Häkchen; jede Berührung gibt sichtbare Rückmeldung |
| 5 | **Menüs** ([Menus](https://developer.apple.com/design/human-interface-guidelines/menus)): Gruppen durch Strich getrennt, Untermenüs nur eine Ebene | R-4.1, R-4.9 (Untermenü höchstens 5 Punkte), R-4.10 (Icons in einer Gruppe alle oder keine; **kein „…“** am Ende – die HIG nennt es für weitere Eingaben, Apples iPhone-/iPad-Apps verwenden es nicht, z. B. ‚Move Note‘) | Wichtigstes oben; für Standardaktionen die bekannten Symbole (Teilen, Suchen, Löschen); Beschriftung mit Verb; nicht verfügbare Punkte grau |
| 6 | **Kontextmenüs** ([Context menus](https://developer.apple.com/design/human-interface-guidelines/context-menus)): ganz sichtbar, ohne ‚Öffnen‘ | R-4.2, R-4.10 (höchstens 3 Gruppen; nicht verfügbare Punkte **ausblenden** statt grau) | wenige Punkte; Häufigstes nah am Finger, Löschen rot am Ende; alles auch ohne Kontextmenü erreichbar; in der ganzen App einheitlich |
| 7 | **Abfragen:** Schaltfläche heißt wie die Aktion (‚Löschen‘), ‚Abbrechen‘ ist immer da | R-4.3, R-4.12 (Löschen und Verwerfen immer bestätigen, 10) | – |
| 8 | **Texte** ([Writing](https://developer.apple.com/design/human-interface-guidelines/writing)): deutsch, Anführungszeichen ‚…‘ | R-10.1, R-10.6 (kein ‚wir‘; ‚tippen‘ statt ‚klicken‘) | einfach, ohne Fachbegriffe, so kurz wie möglich; Fehlermeldungen sagen, **was zu tun ist** – ohne Vorwurf, direkt beim Problem; ein leerer Bildschirm nennt den nächsten Schritt; ein Schalter beschreibt, was er eingeschaltet tut |
| 9 | **Fenster:** links x (Abbrechen), rechts Häkchen (Fertig), hervorgehoben, sobald etwas geändert wurde; Schließen mit Änderungen fragt nach | R-4.4 | – |
| 10 | **Sichere Ränder** ([Layout](https://developer.apple.com/design/human-interface-guidelines/layout)): nichts Bedienbares unter Dynamic Island, Ecken oder Home-Leiste; Inhalt darf darunter rollen | R-1.7 | – |
| 11 | **Textfelder** ([Text fields](https://developer.apple.com/design/human-interface-guidelines/text-fields)): ⓧ zum Leeren beim Bearbeiten; Suche ohne Akzente | R-5.6, R-2.3 | – |
| 12 | **Schalter** ([Toggles](https://developer.apple.com/design/human-interface-guidelines/toggles)): gleitet, ziehbar, Haptik, VoiceOver ‚Schalter‘ | R-5.7 | Haptik und Ziehen nur am Gerät |

**Bewusste Abweichungen** (entschieden, werden vom HIG-Prüfskript nicht als Fehler gezählt):

| Was | Messwert | Grund | Entschieden |
|---|---|---|---|
| Kachel dunkel heller als bei Apple, dazu eine feine helle Kante, und blauer Text heller als Apples Systemblau (Apple: #1c1c1e ohne Kante, #0a84ff) | Kachel 1,36 statt 1,23 : 1 · blauer Text auf Kachel 6,3 : 1 | Wunsch des Nutzers (APD-80) | 24.12.2026 |
| Weiße Schrift auf Systemblau (`--accent-fill`): gewählte Zeile, ‚heute‘, Schrittnummern, Häkchen | 4,0 : 1 hell · 3,7 : 1 dunkel | Apple-Systemblau wie in allen Apple-Apps | 09.10.2026 |
| Orange `--warn` (z. B. ‚fehlt‘) | 3,1–3,5 : 1 | bleibt wie es ist | 09.10.2026 |
| Gekürzter Titel als Sprechblase (Apple: Großanzeige in der Mitte) | – | Wunsch des Nutzers (R-2.5); Leisten-Schaltflächen zeigen ab AX1 die Großanzeige wie Apple (R-2.6) | 31.10.2026 |
| Titel antippen statt Statusleiste (Apple: Tipp auf die Statusleiste rollt nach oben) | – | wirkt in der Home-Bildschirm-App für eigene Rollbereiche nicht; Titel antippen rollt nach oben (R-2.7) | 31.10.2026 |
| Feldtext bei xS bis M mindestens 16 px (Apple: 14–16) | – | sonst vergrößert Safari beim Antippen (R-1.3) | 23.10.2026 |
| ⓧ auch in mehrzeiligen Textfeldern (Apple: UITextView – Notizen, Mail, Notizfelder in Kalender, Erinnerungen, Kontakte – hat kein ⓧ; geleert wird mit Auswählen → ‚Ausschneiden‘ bzw. Löschtaste) | – | Wunsch des Nutzers (P-73/1, APD-81); leert sofort, sicher durch das Rückgängig im Feld (APD-124, R-5.6) | 26.10.2026 |
| Rückgängig im Feld nach dem Leeren (Apple: das ⓧ leert nur, Rückgängig über Undo-Taste, drei Finger, Schütteln – ein solches Icon gibt es nicht) | – | Wunsch des Nutzers (APD-124): am iPhone gibt es keine Undo-Taste, Schütteln und drei Finger sind wenig bekannt | 07.11.2026 |
| Cursor am Ende beim Aktivieren eines Felds (Apple: der Cursor steht an der angetippten Stelle) | – | Wunsch des Nutzers (APD-126/W-2): man schreibt am Ende weiter; im aktiven Feld wie Apple (R-5.11) | 08.11.2026 |
| Kapsel ‚Nach oben / Ans Ende‘ auch auf dem iPhone (Apple: Statusleiste antippen bzw. Scroll-Leiste ziehen) | – | der Apple-Weg war dem Nutzer zu schwerfällig (R-3.2); das Ziehen der Scroll-Leiste gibt es dazu als Schnellroll-Griff | 17.10.2026 |
| Suche in der Liste (Seitenleiste, iPhone-Startliste) im Mehr-Menü (Apple: Suchfeld in der Liste immer sichtbar, iPhone unten) | – | Wunsch des Nutzers (APD-91): gleich wie im Eintrag, ruhiger Kopf | 30.10.2026 |
| Geöffnete Suchzeile am iPhone oben (Apple iOS 26: über der Tastatur) | – | oben ohne Springen gemessen (R-4.5, APD-36); in Safaris Leiste über der Tastatur kann eine Web-App nichts einbauen – unten erst mit einer App-Hülle (APD-38, APD-57) | 30.10.2026 |
| Kein Durchwischen einer Kachel (Apple: in SwiftUI ist `allowsFullSwipe` standardmäßig `true` – Durchwischen löst die erste Aktion aus; Notizen nutzt es nicht) | – | wie Notizen (P-108); ein Reiselogbuch mit allen Einträgen soll nie versehentlich weg sein – gelöscht wird nur über die Kapsel, sie fragt, außer der Eintrag geht nach ‚Zuletzt gelöscht‘ (R-4.12, R-7.10) | 18.11.2026 |
| Wischaktionen ohne VoiceOver-Aktionen am Eintrag (Apple: Aktionen-Rotor) | – | im Web nicht möglich; dieselben Aktionen stehen im Kontextmenü (R-7.8, R-1.8) | 15.11.2026 |
| Sprechblase lässt sich nicht wegtippen (Apple: ein Action Sheet am iPad schließt beim Tippen daneben = ‚Abbrechen‘) | Abdunkelung Schwarz 20 % | unsere Sprechblase stellt immer eine Entscheidung, meist vor dem Zerstören – wie der Alert, der sich nicht wegtippen lässt; die HIG rät bei Warnungen vom Popover ab, weil es sich leicht versehentlich schließt (APD-30) | 15.11.2026 |
| Liste schmaler als bei Apple: dort gehen eingerückte Listen über die ganze Breite (Quelle noch offen) | – | Wunsch des Nutzers (RLB-134, 15.17) | 23.12.2026 |
| Deckende Leisten statt Glas-Leiste (Apple iOS 26: Inhalt läuft unter durchscheinende Leisten und wird am Rand weich ausgeblendet – Liquid Glass) | – | schlechter lesbar (1); schwebende Bausteine sind aus Glas (R-3.9); neu bewerten erst mit einem Muster am Gerät (Backlog APD-55) | 06.11.2026 |
| Eigene Einstellung für Hell und Dunkel (Apple: Die Darstellung folgt dem Gerät, die HIG rät von einer Einstellung in der App ab) | – | Hell und Dunkel lassen sich je App wählen, ‚Automatisch‘ ist der Standard (R-1.2) | 31.12.2026 |
| Langes Drücken dauert länger als bei Apple | 0,6 s statt 0,5 s | bleibt wie es ist (R-3.5) | 31.12.2026 |
| Tausenderpunkt schon beim Tippen (Apple: `TextField` in SwiftUI formatiert erst nach der Eingabe) | – | große Beträge sind schon beim Tippen lesbar (R-5.1) | 31.12.2026 |
| Fenster am iPhone in der Mitte (Apple: Blätter liegen am iPhone unten an) | – | dieselbe Bedienung wie am iPad (R-1.1, APD-151/J-2) | 27.11.2026 |
| Gleiche Reihenfolge im Kontextmenü, auch wenn es über der Kachel aufgeht (Apple: Reihenfolge eventuell umdrehen) | – | passt so immer zu den Wischaktionen (R-7.8, APD-143) | 31.12.2026 |
| Pfeile an wischbaren Reihen am iPhone (Apple: nur am Mac und am iPad mit Zeiger) | – | machen das Wischen erkennbar (APD-75) | 24.10.2026 |
| Kein Federn am Rand (Apple: Inhalt federt beim Rollen über das Ende) | – | Leisten stehen fest, die Seite rollt nie (R-2.1) | 31.12.2026 |
| Auswahl-Kapsel wischt, hat mehr Segmente und erlaubt mehrere Auswahlen (Apple: am iPhone höchstens etwa fünf Segmente, eine Auswahl) | – | alle Möglichkeiten bleiben in einer Zeile sichtbar | 31.12.2026 |
| Fenster ‚Neue Version wird geladen‘ (bei Apple ohne Vorbild) | – | Eine Web-App kann Teile aus verschiedenen Ständen laden, eine App aus dem App Store kommt immer ganz | 31.12.2026 |

## 17. Regelkatalog

Jede allgemeine Regel steht **nur hier**, nach Themen geordnet; die Abschnitte 1–16 beschreiben Werte und Bauteile (Spalte
‚Bau‘) und verweisen auf die Regel. Nummer `R-<Thema>.<Nr>` (z. B. R-6.2 = Thema 6, Regel 2) – eine neue Regel wird in ihr Thema
eingefügt, ohne die anderen umzunummerieren, und bekommt sofort Nummer und Prüfung (Zusammenarbeit 0 Nr. 3). Regeln ohne
automatische Prüfung heißen `G-<Nr>` (unten). Alle Präfixe und ihre Regeln: Zusammenarbeit allgemein 2.4 ‚Nummern und Präfixe‘.

**Prüfung:** je Regel ihre automatische Prüfung in `tests/` (AppDesign), mit Datei und Funktion: `hig.mjs` misst jede Ansicht jeder App, `ablauf.mjs`
prüft Regeln, die eine Handlung brauchen (die App ruft sie mit ihren Fenstern auf), dazu `kontextmenue.mjs`, `start.mjs`,
`backup.mjs`, `abgleich.mjs`, `offline.mjs`, `version.mjs`, `doku.mjs`, `pruefseite.mjs` (Bausteine auf der Prüfseite, 14). Jede Meldung beginnt mit der Regelnummer.
`checkCatalog` (`doku.mjs`) prüft, dass jede Regelnummer in einer Meldung (Zeichenkette, nicht nur im Kommentar) einer Prüfdatei steht, die im
Prüflauf läuft, und keine alte Nummer mehr verwendet wird. **Grundregeln:**
die Ablauf-Prüfungen der Apps messen nach jedem Schritt mit denselben Prüfungen aus `hig.mjs` (ohne Drehen) – keine zweite
Prüfung je Regel, nur mehr Zustände. Safari nachgebildet (13): Tastatur über `visualViewport`, kein Fokus beim Antippen einer
Schaltfläche, kein Scroll-Anker; jede Prüfung zusätzlich in WebKit. **Gerät** = zusätzlich am iPad/iPhone zu prüfen; kommt als
Testfall (User) in den Usertest, wenn eine Version es betrifft.

### 1. Aufbau und Grundsätze

| Nr. | Regel | Prüfung | Gerät | Bau |
|---|---|---|---|---|
| R-1.1 | **Gleiche Funktion = gleicher Baustein, gleiche Bedienung** auf iPad und iPhone: eine Umsetzung, nur die Anordnung unterscheidet sich (Seitenleiste = Startliste); Aktionen und Suche oben in der Kapsel, unten nur feste Hinweise (Backup-Kachel) | hig.mjs – Gerätevergleich des Aufbaus | – | 1, 15.17 |
| R-1.2 | **Darstellung** folgt dem Gerät (‚Automatisch‘), im Mehr-Menü der Seitenleiste übersteuerbar (Automatisch · Hell · Dunkel), nie im Menü eines Eintrags | hig.mjs; Bean-Katalog `appearance` (APD-135/T-34, T-35) | – | 2 |
| R-1.3 | **Nie ungewollt vergrößern:** Doppeltippen vergrößert nicht; Eingabefelder mindestens 16 px (sonst vergrößert iOS beim Antippen) | hig.mjs | iOS-Tastatur | 1, 15.11 |
| R-1.4 | **Nur der Vordergrund reagiert – auch für VoiceOver und Tastatur:** offenes Fenster sperrt die Seite (Fenster und Meldung sind modal), Menü und Sprechblase fangen Wischen ab; daneben tippen schließt das Menü, bei der Sprechblase ändert es nichts – dort ist alles daneben eingegraut (Schwarz 20 %), bis eine ihrer Schaltflächen gewählt ist; bei offenem Menü und offener Sprechblase ist alles daneben gesperrt (`inert` – Seite bzw. übriger Fensterinhalt), beim Menü außer der Kopfzeile seiner Schaltfläche (Durchlass: dort wirkt jede andere Schaltfläche beim ersten Tipp, das Menü geht dabei zu); nach jedem Schließen (auch beim Drehen, R-8.1) wieder frei und ohne Grau | hig.mjs (Sperre, modal, nach dem Schließen frei, eingegraut, daneben tippen ändert nichts, Durchlass: frei nur die Kopfzeile der Schaltfläche); Prüfung der Bean `presentation` – `presentation.mjs` (Durchlass beim ersten Tipp, aus APD-149/S-5) | – | 1 |
| R-1.5 | **Offline nutzbar und erkennbar:** die App startet ohne Netz aus dem Speicher – auch unter anderer Adresse und bei hängendem Netz nach höchstens 3 s, nie eine weiße Seite; arbeitet sie offline, steht unten in Seitenleiste bzw. Startliste (unter der Backup-Kachel bzw. ohne sie) grau ‚Offline – alles bleibt auf diesem Gerät‘, beim Wechsel und beim Start ohne Netz kurz die Meldung ‚Du bist offline‘ bzw. ‚Wieder online‘ | offline.mjs | Gerät (Flugmodus) | 11, 15.20 |
| R-1.6 | **Messmodus:** im Mehr-Menü der Seitenleiste bzw. Startliste ‚Messung starten‘ (grau ‚Für Claude: Bewegungen aufzeichnen‘) erst nach langem Drücken auf die graue Versionszeile (bis zum Neustart) und ‚Messung beenden und teilen‘ (grau ‚läuft · m:ss · N Zeilen‘); aus, solange nicht gestartet; je Bild eine Zeile nur bei Änderung, dazu jedes Ereignis; keine Texte (nur Längen und ids); endet nach 5 min bzw. 20 000 Zeilen; Datei `messung-JJJJ-MM-TT-hhmm.txt` über das Teilen-Menü; neu laden verwirft | ablauf.mjs – `checkMessung` | Gerät (Messung, Teilen) | 15.21 |
| R-1.7 | **Sichere Ränder:** nichts fest Stehendes (Schaltfläche, Feld, Titel, Kachel, Leiste) liegt unter Statusleiste bzw. Dynamic Island, Aussparung oder Home-Leiste; Fenster, Menüs und Sprechblasen bleiben ganz innerhalb (am iPad mindestens 10 px bzw. der sichere Rand, das iPhone-Fenster füllt den Bildschirm); Inhalt darf darunter rollen, sein Ende lässt sich bis über die Home-Leiste rollen. `env(safe-area-inset-*)` nur in `--safe-top/-bottom/-left/-right` | hig.mjs – `safe` in jeder gemessenen Ansicht mit Gerätewerten (iPhone hoch 62/34, quer 62 links und rechts/20 unten, iPad 24/20); doku.mjs – nur die vier Festlegungen | Dynamic Island, Home-Leiste | 13 |
| R-1.8 | **VoiceOver:** jedes Bedienelement hat Namen, Rolle und Zustand – Icon-Schaltflächen `aria-label`, Felder über ihr `label`, Icons `aria-hidden`; Menü-Schaltflächen ‚öffnet Menü‘ mit offen/zu (`aria-haspopup`, `aria-expanded`), Einträge mit Häkchen ‚ausgewählt‘ (`menuitemcheckbox`, `aria-checked`), Untermenü-Einträge wie Menü-Schaltflächen; Fenster, Meldung und Blatt heißen wie ihr Titel, die Zusatzzeile ist ihre Beschreibung; die Sprechblase ist eine modale Abfrage mit ihrem Text als Namen. **Fokus:** ins Menü auf den ersten wählbaren Eintrag, in die Sprechblase auf die Blase, ins Fenster auf das Fenster – danach zurück auf die Schaltfläche (fehlt er: Kopfzeile), immer ohne Rollen; iPhone: Eintrag öffnen → Seitentitel, zurück → blaue Zeile bzw. Titel der Startliste. **Ansagen** höflich über die AD-Bean `liveregion` (`AD.liveregion.announce()`, im obersten Fenster, sonst auf der Seite): Treffer der Suche nach 0,7 s Pause, ‚Treffer 2 von 3‘, Filter der Liste, Fehlermeldungen (R-5.3), offline/online; ‚Automatisch gespeichert‘ nicht | hig.mjs – Namen, Rollen, Zustände in jeder Ansicht; ablauf.mjs – `checkFokus`, `ansage` (Ansage-Bereich), `checkFieldErrors` | – (keine VoiceOver-Prüfung am Gerät, Nutzer 23.10.2026) | 1, 15.6, 15.7, 15.9 |
| R-1.9 | **Bedienungshilfen des Geräts:** ‚Kontrast erhöhen‘ schaltet sofort und ohne Neuladen auf die zweite Farbtabelle (2, hell und dunkel), jeder Text und jedes Icon mindestens 4,5 : 1, die Ausgabe bleibt unverändert hell. ‚Bewegung reduzieren‘: erlaubt sind Überblenden (nur Deckkraft bzw. Farbe, bis 0,3 s), kleine Rückmeldungen unter 30 px und Bewegung direkt mit dem Finger; nicht erlaubt sind selbstständige Lageänderungen über 30 px, Zoomen bzw. Verkleinern, Federn, sanftes Rollen durch die App und Dauerschleifen – ‚Nach oben / Ans Ende‘ springen (Überblenden 0,15 s; Apple rollt an der Statusleiste auch dann, WCAG 2.3.3), das Blatt blendet über und die Seite dahinter bleibt groß, das Mikrofon pulsiert nicht | hig.mjs (4,5 : 1 mit ‚Kontrast erhöhen‘, Teile ‚Bedienungshilfen‘); ablauf.mjs – `checkKontrast`, `checkRuhig`; Bewegungswächter in pruefe.mjs (`PRUEF_BEDIENUNG=beide`, Gegenprobe `--gegenprobe bedienung`) | Aussehen mit ‚Kontrast erhöhen‘, Gefühl mit ‚Bewegung reduzieren‘ | 2, 13 |
| R-1.10 | **Textgröße folgt dem Gerät:** die Schrift folgt der Einstellung ‚Textgröße‘ (14–53 pt) sofort und ohne Neuladen, alle Textstile nach Apples Tabelle (3), keine Schrift und keine Zeilenhöhe in px; Leisten wachsen nur bis XXXL (iPhone quer gar nicht); ab AX1 (bei schmalem Inhalt unter 600 px – iPhone hoch, iPad hoch neben der Seitenleiste – ab XXL) steht Nebeneinanderliegendes untereinander; nichts ragt hinaus, **nichts überlappt** (Grundregel); der letzte Eintrag bleibt erreichbar; ein Wechsel wirkt wie das Drehen (R-8.1); Ausgabe und Vorschau unverändert (R-6.2). R-10.2 (mind. 11 pt) und R-1.3 (Felder mind. 16 px) bleiben Untergrenzen. | hig.mjs – `checkText` (Wechsel 17 → 53 px: Apples Wert je Stil, Leisten, Tabellen, Umbau, Ausgabe, letzter Eintrag), Stile ohne px, Grundregel ‚nichts überlappt‘ in jeder Größe; `PRUEF_TEXT` (hig bei 14, 23, 33, 53, Abläufe mit Bewegung bei 53), Gegenprobe `--gegenprobe text` | Aussehen in mehreren Stufen, Wechsel über das Kontrollzentrum | 3, 13 |
| R-1.11 | **Verborgen heißt unsichtbar:** jedes Element mit `hidden` ist nicht zu sehen – eine eigene `display`-Regel hebt `[hidden]` nie auf | hig.mjs – `masseStile` (jede Ansicht, nach jedem Schritt, alle `[hidden]`) | – | 13 |
| R-1.12 | **Gleitbewegungen wie die Seitenleiste in Notizen:** jede Bewegung, mit der die App selbst etwas an einen anderen Ort bringt – Fenster (R-4.6), Navigation und Seitenleiste (R-7.5), das Fenster mit der Tastatur, ‚Titel antippen = nach oben‘ –: öffnen, hinein und nach oben mit einer Feder ohne Nachschwingen, Antwortzeit 0,35 s (gemessen an der Seitenleiste in Notizen, APD-127; CSS `linear()` über 0,5 s); schließen und hinaus mit `ease-in-out` in 0,25 s; nach einer Geste (Ziehen, Zurückwischen) der Rest anteilig, mindestens 0,15 s. Keine Gleitbewegung ist schneller als das Mehr-Menü (R-4.13). Ausgenommen: das Feld beim Antippen springt (Safari, 13, APD-127/W-4), die Wischaktionen (R-7.8: Feder mit 0,5 s Antwortzeit auf und zu, gemessen in Notizen, P-109), Rückmeldungen beim Drücken und Überblenden; ‚Bewegung reduzieren‘ nach R-1.9 | ablauf.mjs – `checkGleiten` (Dauer und Kurve jeder Bewegung, Endlage unverändert) | Gefühl am Gerät | 15 |
| R-1.13 | **AD-Beans – allgemeine Elemente gekapselt:** ein allgemeines Element, das neu entsteht oder umgebaut wird, ist eine **AD-Bean** in `ui.js` (ein Dienst im Service Worker in `serviceworker.js`) – die App legt sie mit `AD.create<Kennung>(…)` an (**Anlegen**), mit Eigenschaften und Standardwerten, Methoden und Ereignissen (`on(…)`), eigenem Zustand und eigenem CSS nur unter `.ad-<kennung>…` – dazu ein Zustand der Seite, den die Bean an `<html>` setzt (`:root.ad-<kennung>-…`, auch im Stil der App), und Elemente, die die App in die Bean gibt (nach einer Klasse der Bean nur noch ein Element mit Typ-Selektor); die Liste der AD-Beans (15) nennt je Bean Kennung, Bereich, Anlegen, Schnittstelle, Regeln und Abschnitt. Jede Bean der Liste hat im Bean-Katalog (14) eine Datei `catalog/<kennung>.js` mit derselben Kennung, demselben Bereich, demselben Anlegen, Schnittstelle (Eigenschaften, Nur lesen, Methoden, Ereignisse) und denselben Regeln wie in der Liste; jede Katalogdatei gehört zu einer Bean der Liste. Beans im Entwurf (14) stehen nur in `catalog/drafts/`, mit einer Kennung, die nicht in der Liste steht. Wer eine Bean neu baut oder ändert, zieht ihre Katalogdatei in derselben AppDesign-Version nach. Die **Kennung** ist englisch wie die ganze Schnittstelle: der Name des Vorbilds (Zusammenarbeit 1, z. B. `swipeactions` nach Apples *swipe actions*), ohne Vorbild sprechend nach der Aufgabe (nie nach Geste oder Technik); keine Nummer, fest und nie wiederverwendet: gleiche Aufgabe in anderer Ausprägung = Eigenschaft, andere Aufgabe = eigene Bean, Ablösung mit ‚ersetzt …‘. Feldarten bauen auf der Grund-Bean `field` auf; ihre Gültigkeitsregeln, Meldungen und Prüfbeispiele stehen in der Bean. Maße und Schwellen der Bedienung legt die Bean fest (nur lesbar); Maße von Schaltflächen wachsen dabei mit der Textgröße wie alle Schaltflächen (R-1.10). Die App nutzt nur die Schnittstelle – kein CSS und keine inneren Namen einer Bean. In AppDesign 6 (`v6/`) hat jede Bean einen Ordner `v6/beans/<kennung>/` mit Code, Aussehen und Steckbrief `bean.json`. Der Steckbrief nennt Schnittstelle, Abhängigkeiten, Regeln, Erfahrungen, Quellen und Abweichungen der Bean. Wer dort eine Bean ändert, liest vorher `node tools/brief.mjs <kennung>` und zieht den Steckbrief in derselben Änderung nach | doku.mjs – `checkBeans` (Liste ↔ `ui.js`, `serviceworker.js` und `design.css`, Kennung einmal, CSS nur unter dem Präfix, Namen in der App, Liste ↔ `catalog/`; Beans im Entwurf ↔ `catalog/drafts/`, Gegenprobe `beans:entwurf`; Namen der Liste – Kennung, Anlegen, Eigenschaften, Nur lesen, Methoden, Ereignisse – ohne Umlaut und ß und ohne ein Wort der Sperrliste deutscher Namen, Gegenprobe `beans:englisch`) · `katalog.mjs` (Katalog lädt fehlerfrei, jede Bean geöffnet – auch die im Entwurf –, Grundregeln, Versionszeile = `AD_VERSION`) · `tools/beans.mjs --check` (Steckbriefe ↔ Code in `v6/`, keine neuen Ringe) · `tools/layers.mjs` (keine neuen Verstöße gegen die Schichten) | – | 14, 15 |
| R-1.14 | **Schnittstelle von ui.js – Namensraum `AD`:** `ui.js` stellt global nur `AD` bereit, alles andere hängt daran (`AD.setHtml(…)`, `AD.createSync(…)`, Bean-Exemplare wie `AD.alert`); die App nutzt nur `AD.<Name>` mit den Namen aus `v5/schnittstelle.json` (Teil `app`), ihre Prüfungen dazu den Teil `pruefungen`; alle Namen sind englisch (Zusammenarbeit 1); keine Deklaration der App heißt `AD`. In AppDesign 6 steht die Schnittstelle einer Bean in ihrem Steckbrief (R-1.13) | schnittstelle.mjs – `checkSchnittstelle` (nur `AD` global, `AD` gegen die Liste, App, Vorlage und Prüfdateien nur `AD.<Name>` aus ihrem Teil, kein alter Name, Namen englisch; Gegenprobe) | – | 14 |
| R-1.15 | **Text nur in Eingabefeldern auswählbar:** langes Drücken, Doppeltippen und Ziehen markieren Text und zeigen Lupe und Callout nur in Eingabefeldern (Textfeld, Textbereich, Suchfeld) und in der Vorschau der Ausgabe (Lesetext zum Kopieren, HIG ‚Labels‘); alles andere – Leisten, Titel, Kacheln, Listen und ihre Köpfe, Hinweise und Backup-Kachel, Menüs, Sprechblasen, Beschriftungen in Fenstern, Schaltflächen und die Flächen dazwischen – markiert nichts | hig.mjs – jeder sichtbare Text (jede Ansicht, nach jedem Schritt); ablauf-p120 der App | Lupe beim langen Drücken | 1, 13 |

### 2. Leisten, Suche, Rollen

| Nr. | Regel | Prüfung | Gerät | Bau |
|---|---|---|---|---|
| R-2.1 | **Leisten stehen fest – keinen Millimeter:** Kopfzeile, Seitenkopf, Seitenleisten-Kopf, mit und ohne Suchzeile, beim Wischen, am Rand, bei offener und beim Schließen der Tastatur; nichts federt; erstes Wischen bei offener Tastatur schließt nur die Tastatur. **Die Seite rollt nie, nur der Inhalt** – Rahmen mit festen Zeilen und Rollbereich, so hoch wie der sichtbare Bereich | hig.mjs – `barStill`: Lage der Leiste beim Rollen des Inhalts gemessen, auch mit nachgebildeter Tastatur; Grundregel ‚Seite rollt nie‘ (`scrollY` bleibt 0) | Federn, Tastatur, Wischgefühl | 13, 15.22 |
| R-2.2 | **Titel in der Leiste:** Titel einer Inhaltsseite steht in der Leiste; unter dem Titel der Seitenleiste bzw. Startliste klein und grau die Anzahl | hig.mjs | – | 15.4, 15.17 |
| R-2.3 | **Suche:** Suchzeile unter der Leiste über die volle Breite; Treffer ‚3 von 57‘ bzw. ‚0‘; nach kurzer Pause steht der Treffer direkt unter der Suchzeile; Pfeile ohne Umlauf; gefiltert auf Einträge mit Treffern; gleich auf iPad und iPhone; beim Tippen bleibt das Suchfeld dasselbe Feld mit Fokus; **mehrere Wörter** (alle müssen vorkommen, Reihenfolge egal, „…“ = genaue Folge, alle markiert; die Einheit legt die App fest, gesucht wird in jeder App gleich); **Smileys** wie Wörter gesucht, markiert und gezählt, auch am Zeilenanfang, markiert als ganzes Zeichen; **geöffnet über ‚Suchen‘ als ersten Punkt im Mehr-Menü** (darunter ein Strich) oder ⌘F, **beendet mit dem runden x rechts in der Suchzeile**, keine Lupe in der Kapsel; **auch in der zentralen Liste** (‚Suchen‘ im Mehr-Menü der Seitenleiste): filtert die Einträge, Kachel ‚N Treffer‘ je Fundstelle wie ‚1 von N‘, Öffnen mit gefüllter Suche, beide Suchfelder offen = 1:1, ‚Keine Treffer‘; **Suche öffnen und ⓧ rollen den Inhalt ganz nach oben**, der Fokus bleibt im Feld; **ohne Akzente** (‚Zurich‘ findet ‚Zürich‘ und umgekehrt, markiert wird das Wort wie im Text; ß, ø, æ sind eigene Buchstaben) | ablauf.mjs – `checkSearch`, `checkListSearch`, `checkSearchWords`, `checkSearchPlace`, Feld bleibt beim Tippen, `checkSearchTop`, `checkSucheBeenden`, `checkCmdF` · pruefseite.mjs (dieselben Prüfungen in der Vorlage) | – | 15.2, 15.4, 15.5 |
| R-2.4 | **iPhone quer: niedrige Leisten** (wie iOS quer): Kopfzeile, Suchzeile und Fensterkopf 32 statt 44 px hoch – Schaltflächen in Kapseln 31 px, runde Schaltflächen 32 × 32 mit Antippfläche 44 × 44, das Suchfeld als Kapsel 32 px (R-3.1: Kapseln ab 28); damit liegen Suche und Felder darunter bei offener Tastatur in der oberen Hälfte (R-4.5). Hoch und am iPad 44 px | hig.mjs – Höhe der Schaltflächen und des Suchfelds in Kopfzeile und Fensterkopf (iPhone quer 32, hoch 44), ganzer Fensterkopf quer (APD-194/T-1) | – | 15.3, 15.8 |
| R-2.5 | **Gekürzter Titel:** ein mit ‚…‘ gekürzter Titel in Kopfzeile oder Fenster-Kopfzeile zeigt beim langen Drücken den ganzen Titel in einer Sprechblase darunter – ganz sichtbar, bis zum nächsten Tippen (das nur sie schließt), Rollen, Esc oder Drehen; ein ganz sichtbarer Titel und kurzes Antippen zeigen nichts | ablauf.mjs – `checkTitelBlase` | – | 15.3, 15.8 |
| R-2.6 | **Großanzeige für Leisten-Schaltflächen:** ab der Textgröße AX1 zeigt langes Drücken (R-3.5) auf eine Schaltfläche einer Leiste (Kopfzeile, Fenster-Kopfzeile, Seitenleiste, schwebende Schaltflächen) Icon und Namen groß in der Mitte des Bildschirms; Gleiten über die Schaltflächen wechselt die Anzeige, Loslassen über einer Schaltfläche löst sie aus, daneben schließt sie nur; unter AX1 und bei kurzem Antippen nichts davon | ablauf.mjs – `checkGrossanzeige` | Gleiten, keine Lupe | 15.1, 15.3, 15.4, 15.8 |
| R-2.7 | **Titel antippen = nach oben:** kurzes Antippen des Titels in Kopfzeile, Seitenleiste oder Fenster-Kopfzeile rollt den zugehörigen Bereich sanft ganz nach oben (‚Bewegung reduzieren‘: sofort); schon oben nichts; Tippen oder Wischen hält das Rollen an | ablauf.mjs – `checkTitelOben` | – | 15.3, 15.4, 15.8 |

### 3. Schaltflächen

| Nr. | Regel | Prüfung | Gerät | Bau |
|---|---|---|---|---|
| R-3.1 | **Antippflächen** 44 pt, in Kapseln und Schaltern mindestens 28 pt; reine Icon-Schaltflächen quadratisch; **rund ist ein Kreis** – runde Schaltflächen und die Markierung bei Icons in Kapseln (36 × 36) haben gleiche Breite und Höhe | hig.mjs | – | 4, 15.5 |
| R-3.2 | **Schweben und Kapseln:** alle Schaltflächen und Suchfelder schweben. Das Licht kommt gerade von oben: oben kein Schatten, nur eine feine Linie, unten eine klare Kante. Alles wirft denselben Schatten – je höher, desto länger: Schaltflächen, Kacheln und Felder, darüber Menüs und Gedrücktes, ganz oben Fenster. Schattenwerte stehen nur im gemeinsamen Design, nie in einer App. Ausgewähltes liegt flach, ohne Schatten, solange es ausgewählt oder sein Menü, seine Abfrage oder sein Fenster offen ist. Mehrere nebeneinander stehen in einer Kapsel; Nach oben / Ans Ende in einer senkrechten Kapsel unten rechts – am iPad und am iPhone in der Inhaltsansicht, nur wenn es etwas zu rollen gibt, **nur mit den Pfeilen, die etwas bewirken** (nah an einem Ende – halbe Höhe des Rollbereichs – fehlt dessen Pfeil; unten fest); sie rollt den Inhalt, steht bei offener Tastatur über ihr und überdeckt **nie Kopf- oder Suchzeile** – passt sie nicht ganz in den Inhalt (volle Kapsel + 2 × 16 px), ist sie ausgeblendet; bei offenem Fenster und im Druck nicht zu sehen. **Schnellroll-Griff** ab drei Höhen Inhalt: erscheint beim Rollen, blendet nach 1,5 s aus (nur Deckkraft), Bahn unter Kopf- bzw. Suchzeile bis über die volle Kapsel, Ziehen springt verhältnisgleich (darüber hinaus = Anfang/Ende), Blase mit der Marke des Abschnitts oben (`data-marke`), Regler für VoiceOver; nicht bei offener Tastatur | hig.mjs (Grundregel ‚Kapsel schneidet keine Leiste‘), ablauf.mjs – `checkFab` (Pfeile je Rollstand, Tastatur quer und Suche, Fenster, Drucken) mit `checkGriff` | Gefühl beim Ziehen, Daumen | 4, 15.1, 15.5 |
| R-3.3 | **Jede Farbe hat eine Bedeutung:** blau gefüllt nur die Hauptaktion – in einem Fenster bzw. einer Sprechblase höchstens eine – sowie die Schaltfläche der Backup-Kachel bzw. des festen Hinweises unten und der gewählte Eintrag der Liste; Gewähltes bleibt blau getönt, solange sein Menü, Fenster oder seine Abfrage offen ist; Grün nur für eingeschaltete Schalter; Rot nur für Löschen | hig.mjs – höchstens eine blaue Hauptaktion, `stays` | – | 4 |
| R-3.4 | **Kein Fokus-Rahmen** beim Antippen und beim Öffnen eines Fensters (keine vorausgewählte Schaltfläche); **Textfelder nie** (auch Suchfeld, auch mit Tab erreicht – der Cursor zeigt den Fokus, auch nicht Safaris `outline: auto`); bei Bedienung mit der Tastatur ein eigener Ring (Akzentfarbe, 2 px Abstand, folgt dem Radius), im Menü ist der Eintrag hinterlegt | hig.mjs (Feld bzw. Schaltfläche mit Rahmen ohne Tastatur), ablauf.mjs – `checkFokus` (Antippen, Tab, Öffnen) | – | 1, 15.2 |
| R-3.5 | **Langes Drücken** (0,6 s; Entfernen, z. B. eines Smileys, 1 s) gilt nur, solange der Finger still steht: wandert er mehr als 10 px oder rollt die Fläche um ihn herum (Leiste seitlich ziehen), ist es abgebrochen – Finger und Maus; kurz antippen bleibt Antippen; **Anheben:** ein Eintrag mit eigener Aktion für langes Drücken (z. B. Smiley) hebt sich ab 0,15 s an (wächst, Schatten – ein Emoji hebt sich auf einem hellen Kreis mit Schatten über die Leiste; ‚Bewegung reduzieren‘: nur Schatten) und senkt sich bei Abbruch wieder | ablauf.mjs – `checkLangDruecken`, `checkAnheben` | Smiley-Leiste ziehen, Anheben | 8, 13, 15.12 |
| R-3.6 | **Rückmeldung beim Berühren:** solange der Finger liegt, hebt sich jede Schaltfläche als helle Fläche mit Schatten und wird größer – 1,3-fach, höchstens aber 24 px breiter (eine Leisten-Schaltfläche über ihre Kapsel; ‚Bewegung reduzieren‘: nur Schatten) –, ausgenommen die Schaltflächen der Auswahl-Kapsel (15.12): sie werden blass (Icon und Text 35 %), ihr Anheben beim langen Drücken regelt R-3.5. Gefüllte Schaltflächen behalten beim Berühren ihre Farbe, auch im Schatten. Eine Listen- oder Tabellenzeile wird grau – Schaltflächen sofort, in Rollbereichen (Liste, Smiley-Leiste, Kapsel) nach 80 ms; mehr als 10 px Bewegung oder Rollen hebt es auf, ohne auszulösen – das Loslassen danach löst nichts aus, wie lange der Finger auch liegt; Loslassen blendet in 0,15 s aus; gesperrte Schaltflächen zeigen nichts; Safaris eigene Antipp-Markierung ist aus (Textauswahl und Lupe: R-1.15) | ablauf.mjs – `checkBeruehren`; katalog.mjs – APD-140/Z-7 | Rollen ohne Aufblitzen | 4, 15.1, 15.4, 15.12 |
| R-3.7 | **Keine Hover-Farbe:** auf iPad und iPhone ändert eine Schaltfläche beim Darüberfahren nichts; Stilregeln mit `:hover` stehen nur unter `@media (hover: hover)` | hig.mjs – `masseStile` (alle Stilregeln der Seite, design.css und App) | – | 4 |
| R-3.8 | **Gesperrt und Abbrechen:** gesperrte Schaltflächen, Schalter und Options-Kapseln 40 % Deckkraft; ‚Abbrechen‘ ohne Icon, normale Schrift | hig.mjs – `masseStile` (jede Ansicht, jedes Fenster, nach jedem Schritt) | – | 4, 15.15, 15.16 |
| R-3.9 | **Schwebendes aus Glas:** die Kapsel Nach oben / Ans Ende, Menü, Untermenü und Kontextmenü sowie Suchfeld und runde Schaltflächen der unteren Leiste (iPhone) sind aus Glas – Grundfarbe (hell Weiß, dunkel `--btn` bzw. `--card`) zu 75 % deckend, Unschärfe 20 px, Sättigung 180 %, Lichtkante und Schatten wie R-3.2; ‚Transparenz reduzieren‘ des Geräts: deckend (Grundfarbe ganz), wo der Browser es meldet (Safari am iPad nicht, 13); ebenso deckend mit dem Schalter ‚Glas‘ aus (Untermenü ‚Darstellung‘, Standard ein, gilt je Gerät; ein Backup bringt die Wahl nur mit, wenn das Gerät noch keine hat); Leisten, Fenster, Sprechblasen und alle übrigen Schaltflächen bleiben deckend | hig.mjs – `masseStile` (Unschärfe und Deckkraft genau an diesen Bausteinen, deckend bei ‚Transparenz reduzieren‘, keine Glas-Leiste); `checkGlas` mit Schalter (`ablauf-glas`, Bean-Katalog `appearance`) | Lesbarkeit und Flüssigkeit am Gerät | 4, 15.1, 15.6, 15.17 |
| R-3.10 | **Hinweise mittig:** in Hinweisen – Hinweisfenster, Ergebnisfenster (z. B. ‚Ausgabe V…‘), Erinnerungen, Hinweis-Kacheln (Backup-Kachel) und leerer Zustand – stehen Text und Schaltflächen mittig, die Schaltfläche in ihrer Breite (nicht über die ganze Breite). Ausnahme: Hinweisleisten und die schwebende Karte (AD-Bean `notice` mit `style: 'bar'` bzw. `'floating'`) mit Text und x in einer Zeile (z. B. ‚gesperrt‘, ‚gelöscht‘, ‚Neue Version‘) bleiben links. Kopfzeilen, Kapseln, Menüs, Sprechblasen und Eingabefenster regeln ihre eigenen Abschnitte | hig.mjs – `masseStile` (jede Ansicht, jedes Fenster, nach jedem Schritt) | – | 4, 7, 15.19, 15.23 |

### 4. Menüs, Abfragen, Fenster

| Nr. | Regel | Prüfung | Gerät | Bau |
|---|---|---|---|---|
| R-4.1 | **Menüs:** Icon vor dem Text, keine Linien zwischen einzelnen Punkten, Gruppen durch eingerückten Strich, ‚… löschen‘ rot am Ende, graue Zusatzinfos unten nach dem Strich, Untermenü eine Ebene; die Mehr-Schaltfläche zeigt bei offenem Menü drei senkrechte Punkte. In einer festen Leiste beginnt das Menü genau am Ende der Leiste, sonst 8 px unter der Schaltfläche in Ruhegröße. | hig.mjs (Infotext: `menuSubtitles`); ablauf.mjs – `checkMehrKnopf`, `checkMenuPosition` | – | 15.6 |
| R-4.2 | **Kontextmenü** einer Kachel: daneben bzw. (iPhone) darunter, reicht der Platz darunter nicht, darüber, passt es auch darüber nicht und ist die Kachel mindestens doppelt so breit wie das Menü (iPhone quer), rechtsbündig auf der Kachel, oben bündig mit ihr – immer vollständig und ganz über der Backup-Kachel (ohne Kachel über der Offline-Zeile bzw. dem Rand); die Liste bleibt dabei stehen, auch beim Schließen; nur wenn das Menü auf keine dieser Arten ganz passt (z. B. große Schrift), rückt sie dafür; ohne ‚Öffnen‘ | kontextmenue.mjs – `checkContextMenus` (Lage, Liste bleibt stehen) · pruefseite.mjs – Teil `menue` (zweite Kachel, Schließen ohne Sprung) | – | 15.4 |
| R-4.3 | **Abfragen und Meldungen:** keine Systemfenster; Abfrage als Sprechblase an der Schaltfläche, rote Schaltfläche mit dem Verb, ‚Abbrechen‘ zuletzt; mehrere Wege: empfohlener blau zuerst, zerstörender rot; Meldung im kleinen Fenster mit höchstens einer Schaltfläche zu den Einzelheiten | hig.mjs | – | 6, 10, 15.7 |
| R-4.4 | **Fenster-Kopfzeile:** x links, Häkchen rechts – grau, nach einer Änderung blau; x mit Änderungen fragt ‚Änderungen verwerfen‘ / ‚Weiter bearbeiten‘ | ablauf.mjs – `checkDialogHead` | – | 6, 15.8 |
| R-4.5 | **Passt immer auf den Bildschirm:** Menü, Sprechblase und Fenster ganz sichtbar (auch iPhone quer), zu hoher Inhalt rollt darin; ein Fenster steht bei offener Tastatur über ihr (R-4.6). Ein Feld mit Fokus steht immer über der Tastatur, **wie bei Apple nur so weit gerollt wie nötig**: es endet 16 px über ihr (im Inhalt 28 px); ein mehrzeiliges Feld, das nicht ganz passt, zeigt die Zeile mit dem Cursor und eine halbe Zeile darunter, auch beim Tippen; liegt es schon darüber, rollt nichts; beim Wechsel bei offener Tastatur höchstens bis zur Mitte des sichtbaren Teils. Das alles **ohne Springen**: Safari verschiebt nichts; Kopfzeile, Suchzeile, Seitenleiste und Fensterkopf stehen in jedem Bild still, das Feld springt nicht, das Fenster gleitet mit der Tastatur; nach dem Schließen der Tastatur ist es wieder so hoch wie vorher, ohne leeren Platz unter dem Inhalt | hig.mjs, ablauf.mjs – `checkFieldVisible` (Safari-Modell: Feld unter der Tastatur antippen), `checkTastaturStill` (jedes Bild), `checkSheet` (Abstand über dem Feld ≥ `RING`, Höhe nach dem Schließen der Tastatur), Reiselogbuch `ablauf-feld-rollen` (APD-115/M-1 bis M-11) | – | 7, 13, 15.7 |
| R-4.6 | **Fenster in der Mitte, nach unten ziehen – auf iPad und iPhone gleich:** jedes Fenster außer Meldungen steht im sichtbaren Bereich in der Mitte, hoch und quer, wie ein Formblatt in iPadOS. Es ist so hoch wie sein Inhalt, oben und unten mindestens 10 px vom Rand und nie unter Statusleiste oder Home-Leiste; zu hoher Inhalt rollt, der Kopf steht still. Ecken rundum, Breite nach R-4.8, Abdunkelung 35 %, die Seite dahinter bleibt groß. Es gleitet beim Öffnen und Schließen von unten; ein ersetztes Fenster gleitet hinaus, das neue herein (R-1.12). Nach unten ziehen schließt wie x: Nur das Fenster fährt mit, die Abdunkelung wird heller, die Seite bleibt – am Kopf immer, im Inhalt, wenn er ganz oben steht, auch kurz und schnell gewischt; waagerecht und im gerollten Inhalt bleibt es; mit Änderungen seit dem Öffnen zieht es sich zäh, federt zurück und fragt am x (R-4.4); ein Zug nach unten schließt zuerst die Tastatur, auch nach einem Stück nach oben – beginnt er auf einem Feld, zieht er im selben Zug das Fenster wie am Kopf (ein Feld, das selbst gerollt ist, rollt weiter), im gerollten Inhalt daneben rollt er weiter. Antippen der Abdunkelung schließt nicht (wie iPadOS), Escape wirkt wie x. Drehen lässt es offen: danach steht es in der Mitte, mit Fokus in einem Feld bleibt es, wo es ganz sichtbar ist. ‚Bewegung reduzieren‘: Überblenden, nach dem Loslassen steht es sofort am Ziel (R-1.9). Ein offenes Fenster ändert durch Eingaben weder Breite noch Lage, Meldungen brechen in der vorhandenen Breite um | ablauf.mjs – `checkSheet` (iPad und iPhone, hoch und quer: Lage und Höhe, Gleiten, Ziehen, Abdunkelung, Tastatur, Drehen; Breite und Lage nach einer Eingabe); App-Ablauf Buchstabe für Buchstabe (Reiselogbuch `ablauf-fenster-breite`) | Gerät (Wischgefühl, Tastatur) | 7, 13, 15.17 |
| R-4.7 | **Hardware-Tastatur (Grundlagen):** Esc und ⌘. schließen das oberste Menü (offenes Untermenü zuerst), die Sprechblase (= Abbrechen) und das Fenster (wie x, mit Änderungen die Rückfrage) – die Taste ist damit verbraucht; ↑ ↓ (Tab wie ↓) mit Umlauf, Pos1/Ende in Menüs und Untermenüs, → öffnet und ← schließt das Untermenü, Eingabe bzw. Leertaste wählt; in der Sprechblase löst Eingabe den empfohlenen bzw. den Weg zurück – **nie die rote** Aktion, Tab und Pfeile markieren, die Leertaste drückt die markierte Schaltfläche; Tab bleibt im Vordergrund (Fenster mit Umlauf) und folgt der sichtbaren Reihenfolge (Leiste → Suche → Inhalt → Kapsel); Esc auf der Seite geht im iPhone-Aufbau zurück; **⌘F** öffnet die Suche im offenen Eintrag, ohne offenen Eintrag die Suche in allen; ist die Suche offen, setzt ⌘F nur den Cursor ins Feld; bei offenem Fenster oder Menü wirkt ⌘F nicht; sonst keine Kurzbefehle | ablauf.mjs – `checkFokus`, `checkCmdF` | Esc, ⌘. (gibt Safari es weiter?), Pfeile, Eingabe, Tab (Tastatursteuerung) | 15.6, 15.7, 15.9 |
| R-4.8 | **Fensterbreite:** ein Fenster (außer Meldungen, R-4.3) ist höchstens 90 % der Breite und mindestens 480 px breit (schmaler nur, wenn der Bildschirm es verlangt); Erfassung und Vorschau bis 1100 px | hig.mjs – `masseStile` (jedes Fenster nach jedem Schritt, iPad und iPhone, quer und hoch) | – | 7 |
| R-4.9 | **Menümaße:** Menü 340 px breit, Einträge 46 px hoch; ein Untermenü hat höchstens 5 Einträge | hig.mjs – `masseStile` (jedes offene Menü und Untermenü, nach jedem Schritt der Abläufe) | – | 15.6 |
| R-4.10 | **Menütexte:** kein ‚…‘ am Ende eines Menüpunkts; in einer Gruppe haben alle Punkte ein Icon oder keiner; ein Kontextmenü hat höchstens 3 Gruppen und zeigt keine gesperrten Punkte (ausblenden statt grau) | hig.mjs – `texteMenues` (jedes offene Menü und Untermenü nach jedem Schritt; jedes Kontextmenü in kontextmenue.mjs) | – | 15.6, 16 |
| R-4.11 | **Menüpunkt und Fenster heißen gleich:** öffnet ein Menüpunkt ein Fenster, ist der Fenstertitel der Text des Menüpunkts; Systembeschriftungen bleiben | ablauf.mjs – `checkMenueFenster` (jeden Menüpunkt mit Fenster antippen) | – | 6 |
| R-4.12 | **Erst fragen, dann zerstören:** jede Lösch-, Ersetz- oder Rücksetz-Aktion (roter Menüpunkt, Schaltfläche mit ‚Löschen‘, ‚Entfernen‘, ‚Ersetzen‘, ‚Zurücksetzen‘) zeigt zuerst die Sprechblase (R-4.3); bis zur Bestätigung ändert sich nichts, ‚Abbrechen‘ lässt alles, wie es war. Ausgenommen ist das Löschen nach ‚Zuletzt gelöscht‘ (R-7.10): es lässt sich rückgängig machen und fragt nicht | ablauf.mjs – `checkErstFragen` (jede solche Aktion in jeder Ansicht antippen, Speicher vorher und nachher vergleichen; Menüpunkte an `red`, Schaltflächen an ihrem Text bzw. `aria-label`; eine Aktion nach ‚Zuletzt gelöscht‘ fragt nicht, der Eintrag liegt danach dort) | – | 10, 16 |
| R-4.13 | **Menüs und Sprechblasen wachsen aus der Schaltfläche:** Menü, Untermenü, Kontextmenü (aus der Kachel) und Sprechblase (R-4.3) wachsen beim Öffnen in 0,35 s aus ihrer Schaltfläche (von 20 % auf volle Größe, Kurve `cubic-bezier(.32,.72,0,1)`) und schrumpfen beim Schließen in 0,25 s dorthin zurück; Schließen während des Öffnens beginnt an der aktuellen Stelle; ‚Bewegung reduzieren‘: nur Überblenden in 0,2 s; die Endlage ist dieselbe wie ohne Bewegung; Fenster und Blatt gleiten nach R-1.12 | ablauf.mjs – `checkWachsen` (Herkunft, Dauer, Endlage, Schließen mitten im Öffnen, ‚Bewegung reduzieren‘) | Gefühl am Gerät | 15.6, 15.7 |
| R-4.14 | **Nicht verfügbare Menüpunkte:** In einem Menü (z. B. Mehr, Ausgabe) bleibt ein Menüpunkt, der gerade nicht ausführbar ist, an seiner Stelle sichtbar: blass, nicht antippbar (`disabled`), mit dem Grund als grauer Unterzeile (z. B. ‚Gesperrt‘). Er wird nicht weggelassen. Kontextmenüs (R-4.10) und Wischaktionen zeigen nur ausführbare Aktionen. | pruefseite.mjs – Teil `menue` (neuer Fall: blasser Eintrag mit `disabled` und Unterzeile, Antippen und Eingabetaste lösen nichts aus; Gegenprobe ohne `disabled` → rot) | – | 15.6 |

### 5. Eingaben

| Nr. | Regel | Prüfung | Gerät | Bau |
|---|---|---|---|---|
| R-5.1 | **Felder:** Bezeichnung und Feld gehören zusammen (Umbruch nur davor); Schaltflächen im Schrittkopf bleiben als Gruppe zusammen und stehen neben dem Titel, wenn alles in eine Zeile passt; Datumsfelder so breit wie das Datum mit Kalender-Icon; Betragsfelder rechtsbündig, ‚4.850,00 €‘, der Tausenderpunkt schon beim Tippen, fehlende Nachkommastellen ergänzt das Feld beim Verlassen (‚,00‘); jedes leere Zahlenfeld zeigt hellgrau sein Muster (‚0,00‘, ‚0,0‘), ein getippter Punkt gilt als Komma, ein eingefügter Betrag, der nicht zum vorhandenen passt, ersetzt ihn ganz, eine Ziffer über der Höchstzahl nimmt es nicht an, der Cursor bleibt beim Tippen an seiner Stelle | hig.mjs; Tippen, Ändern, Einfügen und Verlassen am Bean-Katalog `decimal`, die Anbindung in den Abläufen der App | – | 8, 15.10 |
| R-5.2 | **Texteingabe:** Großbuchstabe am Zeilenanfang, nicht nach einer Korrektur von Hand; nach einem Vorschlag klein weiter; keine doppelten Leerzeichen (Tippen und Einfügen, alle Textfelder); Textfelder leer einzeilig, wachsen mit; Diktieren nur über die Mikrofon-Taste der Tastatur (keine eigene Schaltfläche) | ablauf.mjs – `checkCapital`, `checkSpaces`, dazu `checkFeldCursor` für ‚leer einzeilig, wächst und schrumpft‘ | iOS-Tastatur, Kurzbefehl ‚.‘ | 8 |
| R-5.3 | **Fehlermeldungen:** rot direkt unter dem Feld (Feld rot umrandet), erst nach einer Eingabe bzw. beim Häkchen; Pflichtfelder werden nicht sichtbar gekennzeichnet, VoiceOver nennt sie (`aria-required`); **auch hörbar** – Feld `aria-invalid`, Meldung mit dem Feld verknüpft (`aria-describedby`) und einmal angesagt; beim Häkchen hat das erste fehlerhafte Feld den Fokus (AD-Bean `field`: `setError`, `focusFirstInvalid`). Mit einem Fehler auf der Seite bleibt die geführte Erfassung dort stehen | ablauf.mjs – `checkFieldErrors` | – | 8, 15.11 |
| R-5.4 | **Auswahl-Kapsel und Wischzeile:** mehrere Auswahl-Schaltflächen in einer Kapsel, seitlich wischbar; jeder seitlich wischbare Bereich bis etwa zwei Zeilen Höhe (Kapsel oder Wischzeile) zeigt, wo es weitergeht, mit Verlauf und kleinem Pfeil am Rand (nur Anzeige), am jeweiligen Ende verschwinden beide; Markierung als eigene Form innen, Breite ändert sich nicht | hig.mjs – Verlauf und Pfeile am Rand, kein wischbarer Bereich ohne sie, Breite beim Wählen (Ablauf: `checkKapsel`; Bean-Katalog `segmentedcontrol`) | Wischen, Pfeile verständlich | 15.12 |
| R-5.5 | **Eingabetaste:** einzeilige Felder – ‚Fertig‘, die Eingabetaste schließt die Tastatur, ein Fenster bleibt offen; in der geführten Erfassung geht sie zum nächsten Feld der Seite, sonst zur nächsten Seite; mehrzeilige Felder – Zeilenumbruch; Suchfeld – ‚Suchen‘ | ablauf.mjs – `checkEnterDone` | iOS-Tastatur (Beschriftung, iPhone-Ziffernfeld) | 8 |
| R-5.6 | **ⓧ in Textfeldern (ein- und mehrzeilig), Rückgängig nach dem Leeren:** solange ein Textfeld den Fokus hat und etwas drinsteht, rechts darin ein graues ⓧ (44 × 44, Text läuft nicht darunter) – mehrzeilig oben rechts auf Höhe der ersten Zeile, der Text läuft in allen Zeilen nicht darunter; Antippen leert sofort, auch mehrzeilig; Fokus und Tastatur bleiben, die App erfährt es; die Zwischenablage bleibt, wie sie ist; **an Stelle des ⓧ steht dann ein graues Rückgängig** (Lucide `undo-2` als Linie, 44 × 44) – Antippen holt den ganzen Text zurück, der Cursor steht am Ende, danach wieder das ⓧ; mit der ersten Eingabe oder wenn das Feld den Fokus verliert, verfällt es; geleert und zurückgeholt über den Bearbeiten-Befehl, die Undo-Taste und drei Finger holen den Text ebenso zurück; rollt mit, bleibt nach dem Drehen am Feld; nicht in Datums- und Suchfeldern, je Feld abschaltbar (`data-noclear`) | ablauf.mjs – `checkClear` (dazu Rückgängig, Verfallen, Zwischenablage unverändert) | Antippen, Tastatur bleibt, Rückgängig im Feld, kopieren, leeren, einsetzen, Undo-Taste, drei Finger, iPhone schütteln | 15.11 |
| R-5.7 | **Schalter:** Safaris eingebauter Schalter (`switch`, `role="switch"` – VoiceOver ‚Schalter‘), von Safari gezeichnet in Grün; ohne ihn unser Schalter 51 × 31 | hig.mjs – Attribute, Größe ohne, Systemaussehen und Grün mit eingebautem Schalter (nachgebildet) | Aussehen, Gleiten, Ziehen, Haptik, VoiceOver | 15.15 |
| R-5.8 | **Bezeichnungen:** Feldbezeichnungen und Einheiten nach einem Feld in normaler Schrift (400) und Textgröße; halbfett nur Überschriften und die Bezeichnung im Kasten mit Feldern (sie steht für den Tabellenkopf, R-6.5) | hig.mjs – `bezeichnungen` nach jedem Schritt (Bezeichnung 400 außer `.step-head label`, `.step > label`; Einheit 400 und so groß wie das Feld) | Sicht | 8 |
| R-5.9 | **Schalterzeilen und Options-Kapsel:** Schalterzeilen 52 px hoch, Options-Kapsel 44 px hoch mit Schrift 15 px | hig.mjs – `masseStile` (jedes Fenster mit Schaltern bzw. Kapseln) | – | 15.15, 15.16 |
| R-5.10 | **Automatisch speichern:** ein Erfassungsfenster sichert Eingaben spätestens 10 s nach der Änderung, ohne Häkchen; ‚Änderungen verwerfen‘ (x) stellt danach den Stand beim Öffnen wieder her | ablauf.mjs – `checkAutoSpeichern` (Uhr der Prüfung vorgestellt; die App nennt ihre Erfassungsfenster und ihren Speicher) | – | 8 |
| R-5.11 | **Cursor am Ende:** beim Aktivieren eines Felds (Antippen, Tab, Fokus durch die App) steht der Cursor nach dem letzten Zeichen; im aktiven Feld setzt Antippen ihn an die Stelle | ablauf.mjs – `checkCursorEnde` (Safari-Modell: Feld mitten im Text antippen, dann nochmals antippen) | Antippen am Gerät | 8 |

### 6. Tabellen, Kästen, Ausgabe

| Nr. | Regel | Prüfung | Gerät | Bau |
|---|---|---|---|---|
| R-6.1 | **Kachel mit Feldern:** gelbe Markierung ohne blauen Rand; Linien waagrecht (auch vor dem ersten und nach dem letzten Feld) und senkrecht, Bezeichnung mit Kopfverlauf nur in der Zelle – nebeneinander von links nach rechts, untereinander von oben nach unten | hig.mjs (Zebra auch in App-Tabellen; `kopfVerlauf` – Richtung je nach Anordnung, Linien vor dem ersten und nach dem letzten Feld) | – | 2, 9, 15.10 |
| R-6.2 | **Mustertabelle der Ausgabe** (`outputCss`): jede Tabelle in Ausgabe, Vorschau und Bericht, Kopf mit Kopfverlauf von oben nach unten (Weiß → `#d9d9d9`), Zebra je Tabellenzeile, keine eigene Nachbildung | hig.mjs – Vergleich mit unsichtbarer Mustertabelle (auch der Verlauf des Kopfs) | – | 10, 15.18 |
| R-6.3 | **Kein Text ragt hinaus:** zu lange Wörter und Smiley-Reihen brechen um, hängender Einzug (Folgezeilen unter dem Text) – überall, auch in Fenstern, Vorschauen, Berichten | hig.mjs – jede sichtbare Zelle, auch nach seitlichem Wischen (100 × ‚a‘) | – | 9 |
| R-6.4 | **Ausgabe und Vorschau:** immer hell; Vorschau zeigt genau die Datei, in voller Seitenbreite, seitlich wischen (iPad und iPhone); Kapsel [PDF · Teilen]; Dateinamen nach Muster; das PDF druckt die ganze Ausgabe, nie nur einen Bildschirm | ablauf.mjs – `checkPreview`, `checkPrint` | Teilen, Drucken | 7, 10, 15.22 |
| R-6.5 | **Bezeichnung in der Kachel mit Feldern:** Text in der ersten Spalte halbfett (600), in Textgröße und Textfarbe; Emojis so groß wie im Wert und in einer Zeile; Icon und Text waagrecht mittig zur ersten Zeile des Werts | hig.mjs – `kastenBezeichnung` (600 statt 400, Emoji-Höhe wie im Wert; nach jedem Schritt; Gegenprobe im Reiselogbuch `ablauf-preis-km`) | – | 15.10 |
| R-6.6 | **Einträge immer als Kacheln:** Im Inhalt der App stehen Einträge auf jedem Gerät und in jeder Breite als Kacheln, eine Spalte, nie als Tabelle. Ein Aufbau gilt für alle Geräte, Formate und Zustände (aktiv, gesperrt, gelöscht). Tabellen gibt es nur in Vorschau und Ausgabe (R-6.2). Beim Drehen bleibt oben derselbe Eintrag (R-8.1) | hig.mjs (jede Tabelle im Inhalt, alle Geräte und Breiten; Gegenprobe `masse:tabelle`) | – | 15.13 |
| R-6.7 | **Tabelle in Vorschau und Ausgabe:** Links ohne Unterstreichung, Zahlenspalten rechtsbündig | hig.mjs – `masseStile` (jede Tabelle) | – | 9 |

### 7. Seitenleiste und Liste

| Nr. | Regel | Prüfung | Gerät | Bau |
|---|---|---|---|---|
| R-7.1 | **Zentrale Liste als Kacheln:** höchstens ein Eintrag blau; je Kachel ‚geändert am … · Gerät‘; Kacheln laufen unter dem Kopf und hinter der Backup-Kachel durch; Position bleibt beim Neuaufbau, der gewählte Eintrag bleibt sichtbar; der blaue Eintrag behält Hintergrund und Schriftfarben, auch während sein Kontextmenü offen ist; die Seitenleiste behält ihre Breite, wenn eine Unterliste (z. B. ‚Zuletzt gelöscht‘) die Hauptliste ablöst | hig.mjs; Reiselogbuch `ablauf-beruehren` (P-139/F-1 bis P-139/F-3); `ablauf-zuletzt-geloescht` der App | – | 15.4 |
| R-7.2 | **Start im iPhone-Aufbau in der Startliste:** jedes Neuladen zeigt im iPhone-Aufbau (auch iPad im schmalen Fenster) die Startliste ganz oben ohne blauen Eintrag; der iPad-Aufbau öffnet den aktuellen Eintrag; Rückkehr aus dem Hintergrund ändert nichts | start.mjs | Gerät (App neu öffnen) | 13, 15.17 |
| R-7.3 | **Liste steht still:** solange ein Fenster aus einer Zeile (bzw. einem Kasten) offen ist, bewegt sich die Liste dahinter nicht – auch wenn Safari beim Schreiben die Seite für die Tastatur schiebt; nach dem Schließen (Häkchen oder x) steht sie genau wie vorher – die oberste Zeile an derselben Stelle, auch wenn die Tastatur offen war –, die Zeile wird 2 s blau hinterlegt und blendet in 1 s aus (‚Bewegung reduzieren‘: 2 s ohne Ausblenden; endet, sobald das nächste Fenster aufgeht); auch nach ‹ › im Fenster steht die Liste wie beim Öffnen; iPad und iPhone gleich | ablauf.mjs – `checkListStill` (Start z. B. mit dem ersten fehlenden Tag oben; Zeile oben, 3 tiefer, untere Hälfte, 2 px unter dem Kopf, nach 5× ‹ ›; Häkchen und x; Safari-Tastatur einzeln und zusammen: sichtbarer Bereich, Fensterhöhe, Nachrollen beim Zugehen) | Gerät (echte Tastatur, Diktieren) | 7, 15.9 |
| R-7.4 | **Position beim Öffnen:** ein Eintrag öffnet ganz oben; ein ‚nächster offener‘ Eintrag (von der App bestimmt) steht hervorgehoben direkt unter dem Kopf bzw. Tabellenkopf, nie in der Mitte; legt die App stattdessen einen aktuellen Eintrag fest (z. B. heute), steht er ebenso direkt unter dem Kopf, aber ohne Hervorhebung – hervorgehoben wird nur Offenes, nie Künftiges | ablauf.mjs – `checkOpenAt` (mit `markiert`) | – | 13 |
| R-7.5 | **Navigation und Gesten** (wie iOS 26): im iPhone-Aufbau schiebt sich der Inhalt beim Öffnen herein und beim Zurück hinaus; **Zurückwischen von überall im Inhalt** folgt dem Finger, vom linken Rand (24 px) auch über seitlich rollendem Inhalt, fertig nach halber Breite oder schnellem Wischen, sonst federt es zurück; am iPad hoch und quer holt Wischen nach rechts die ausgeblendete Seitenleiste herein, der Inhalt rückt mit und wird beim Einrasten schmaler, ausblenden nur mit panel-left (gleitet). Vorrang an einer Stelle: senkrechtes Rollen, eigenes waagrechtes Rollen (außer am linken Rand), Felder, Schaltflächen, Kapseln, Schnellroll-Griff; nicht nach langem Drücken und nicht bei offenem Fenster, Menü oder offener Sprechblase; Tastatur schließt zuerst; Drehen beim Ziehen = Zustand wie vorher; Wischen tippt nie an; ‚Bewegung reduzieren‘ überblendet; je Bild nur transform und opacity | ablauf.mjs – `checkNavigation` | Wischgefühl, Rand mit dem Daumen, versehentliches Zurück, Home-Bildschirm-App, VoiceOver | 13, 15.4, 15.17 |
| R-7.6 | **Abschnittsköpfe in der Liste:** jede Gruppe hat eine Überschrift, auch die erste; Schrift wie die Überschrift des Kopfs (Größe, Stärke, Farbe, Schrift), wächst mit der Textgröße; rollt mit; Rolle heading, nicht antippbar; bei der Suche nur Gruppen mit Treffern | hig.mjs | – | 15.4 |
| R-7.7 | **Leerer Zustand:** jeder leere Bereich (keine Einträge, keine Treffer, alles ausgeblendet) zeigt den Baustein 15.23 – Symbol, Titel, Satz, optional eine getönte Schaltfläche –, mittig im freien Bereich; bei der Suche ‚Keine Treffer für ‚…‘‘ mit dem Begriff; in der Seitenleiste neben dem Inhalt nur Symbol und Titel; Symbol (36 pt) und Titel (17 pt halbfett) überall gleich groß | hig.mjs | – | 15.23 |
| R-7.8 | **Wischaktionen der Kacheln:** Wischen nach links auf einer Kachel der zentralen Liste zeigt rechts neben ihr die Aktionen ihres Kontextmenüs (R-4.2) – gleiche Aktionen, gleiche Reihenfolge, die zerstörende rot und ganz außen – als Kapseln 66 × 44 mit Symbol und dem Wort darunter (Kapsel, Symbol und Wort wachsen mit der Textgröße wie die Schaltflächen der Leisten, das Wort nie abgeschnitten), ein Abstand von 11 pt zwischen Kachel und Kapsel, zwischen den Kapseln und rechts außen; nichts ragt aus Seitenleiste oder Bild. Die Kachel folgt dem Finger, bleibt ab halber Aktionsbreite offen, sonst federt sie zurück; die Kachel gleitet auf und zu mit einer Feder ohne Nachschwingen, Antwortzeit 0,5 s, unabhängig vom Weg (gemessen in Notizen, Ausnahme von R-1.12); jede Kapsel steht an ihrem Platz und wächst, sobald die Kachel sie ganz freigibt, mit eigener Zeit aus ihrer Mitte (0,25 s, Deckkraft voll nach 0,1 s); beim Zurückwischen und Tippen auf die offene Kachel vergeht jede, sobald die Kachel sie erreicht, beim Schließen durch Tippen daneben oder auf eine andere Kachel alle zugleich (je 0,23 s); keine rückt dabei nach rechts über ihren Platz hinaus. **Kein Durchwischen:** über die offene Breite hinaus folgt die Kachel nur mit starkem Widerstand (höchstens 60 px), die Kapseln rücken anteilig mit und werden höchstens 6 % größer, keine wird langgezogen; Loslassen federt auf ‚offen‘ und löst nichts aus. Fragt die rote Aktion beim Antippen zuerst (R-4.12), bleibt die Kachel bis zur Entscheidung offen. Höchstens eine Kachel ist offen; sie schließt bei Tippen auf die Kachel oder daneben in der Liste (das Tippen löst sonst nichts aus; Schaltflächen außerhalb der Liste wirken sofort und schließen sie dabei), Rollen, Wischen an einer anderen Kachel, Neuaufbau der Liste, Drehen, Ausblenden der Seitenleiste und Esc. Entschieden wird die Geste wie in R-7.5 (nach 10 px, deutlich waagrecht – sonst rollt die Liste); eine geschlossene Kachel bewegt sich nicht nach rechts; kein Wischen nach langem Drücken, bei offenem Fenster, Menü oder offener Sprechblase und an allem, was kein Kontextmenü hat; Wischen tippt nie an; Drehen oder Abbruch beim Ziehen = Zustand wie vorher. Geschlossen sind die Kapseln für VoiceOver und Tastatur nicht erreichbar (die Aktionen bleiben im Kontextmenü), offen sind sie Schaltflächen mit dem Namen der Aktion. ‚Bewegung reduzieren‘: die Kachel folgt dem Finger, die Kapseln stehen an ihrem Platz in voller Größe und blenden zu denselben Zeitpunkten nur ein und aus; je Bild nur transform und opacity | ablauf.mjs – `checkWischen` | Wischgefühl, Widerstand und Zurückfedern, Rollen gegen Wischen, VoiceOver | 15.4 |
| R-7.9 | **Filter auf ‚Alle‘:** ein Filter der Liste (z. B. ‚Alle / Nur erfasste‘) steht beim Start und beim Öffnen eines Eintrags immer auf ‚Alle‘ | ablauf.mjs – `checkFilterAlle` (die App nennt Filter setzen, Eintrag öffnen und ‚steht auf Alle‘) | – | 15.3 |
| R-7.10 | **Zuletzt gelöscht:** Löschen eines Eintrags der zentralen Liste verschiebt ihn ohne Abfrage nach ‚Zuletzt gelöscht‘ (R-4.12); dort bleibt er mit ganzem Inhalt eine feste Zahl von Tagen (Standard 30, je App), danach wird er endgültig gelöscht. ‚Zuletzt gelöscht‘ ist die letzte Kachel der Liste, mit Papierkorb und Anzahl, nur wenn nicht leer; sie öffnet die Liste der gelöschten Einträge – Kopf mit ‹ und ‚Zuletzt gelöscht‘, darunter der Hinweis zur Frist, zuletzt gelöschte oben, je Kachel ‚Gelöscht am … · noch N Tage‘. Antippen zeigt den Eintrag nur zum Lesen, darüber der Hinweis mit Löschdatum, Restzeit und ‚Wiederherstellen‘. Kontextmenü und Wischen: ‚Wiederherstellen‘ · ‚Endgültig löschen‘ (rot, mit Abfrage). Wiederherstellen setzt den Eintrag an seinen Platz zurück. Löschen, Wiederherstellen und endgültig Löschen gelten beim Abgleich auf beiden Geräten; Wiederherstellen behält die Zeitpunkte der Felder (beim Abgleich gilt je Feld weiter das Neuere, R-9.3); ‚Zuletzt gelöscht‘ kommt mit Löschdatum ins Backup | ablauf.mjs – `checkRecentlyDeleted` (RLB-126/T-1 bis T-15, Teil ‚Wiederherstellen und Abgleich‘); abgleich.mjs Fall 24 | Wischgefühl, Abgleich zweier Geräte | 15.24 (neu) |

### 8. Drehen

| Nr. | Regel | Prüfung | Gerät | Bau |
|---|---|---|---|---|
| R-8.1 | **Drehen ändert nur die Anordnung:** offene Menüs, Untermenüs und Sprechblasen werden neu ausgerichtet (Schaltfläche bleibt blau); die Seitenleiste behält ihren Zustand; oben bleibt derselbe Eintrag stehen, ganz zu sehen unter der Leiste und einem haftenden Tabellenkopf (Safari nachgebildet) – ebenso bei jeder anderen Änderung der Anordnung, z. B. Seitenleiste ein/aus | hig.mjs – Drehprüfung jeder Ansicht, hin und zurück, mit Zwischengrößen (Menü und Sprechblase an ihrer Schaltfläche bzw. neben ihrer Kachel, ‚beside‘), `topKeep` (Inhalt und Seitenleiste); ablauf.mjs – `checkSideToggle` | Drehen | 13, 15.4, 15.6 |

### 9. Backup und Abgleich

| Nr. | Regel | Prüfung | Gerät | Bau |
|---|---|---|---|---|
| R-9.1 | **Backup erstellen:** Backup-Kachel nur, solange heute auf diesem Gerät keines erstellt wurde und es Einträge gibt (kommt um 0:00 wieder), Mehr-Menü mit ‚Letztes Backup …‘; Teilen-Menü; Dateiname; Fenster ✅/⚠️; zählt nur abgeschlossen, je Gerät. Ist die App in zwei Fenstern offen, wird beim Speichern zusammengeführt (R-9.3), nie überschrieben. Ein unlesbarer Speicher wird nie überschrieben: Lesbares bleibt sichtbar, der alte Text bleibt als Kopie | backup.mjs | iCloud, Teilen | 15.19 |
| R-9.2 | **Backup laden:** Abfrage mit Zeitpunkt, Gerät und ‚neuer/älter‘; Kacheln Abgleichen (blau) und Ersetzen (rot) mit Erklärung; unlesbare Datei ⚠️; Abbrechen ändert nichts | backup.mjs | – | 15.19 |
| R-9.3 | **Abgleichen:** je Feld gilt das Neuere; leere Felder überschreiben nichts; Gelöschtes bleibt gelöscht, solange danach nicht geändert (Hinweis nennt die Geräte); ein gesperrter Eintrag (`protect`) wird nie gelöscht und kommt auf dem Gerät, das ihn gelöscht hat, gesperrt zurück; Zähler: größerer Wert; Einstellungen je Gerät | abgleich.mjs (Fälle 1–24, Gegenproben Fall 23 und 24) | – | 15.18 |
| R-9.4 | **Ergebnis:** kleines Fenster ohne Einzelheiten, Schaltfläche ‚Abgleichbericht anzeigen‘ nur bei Inhalt; Bericht als Vorschau wie die Ausgabe | abgleich.mjs | – | 15.18 |

### 10. Texte und Versionen

| Nr. | Regel | Prüfung | Gerät | Bau |
|---|---|---|---|---|
| R-10.1 | **Texte:** deutsch, kein ‚OK‘/‚Close‘/‚Cancel‘; Anführungszeichen ‚…‘; gleiche Aktion = gleiche Bezeichnung und gleiches Icon überall; Teilen nur als Icon; die Feldnamen des Abgleichberichts heißen wie in der App | hig.mjs – auch Icon je Bezeichnung über alle Ansichten; Feldnamen: doku.mjs | – | 5, 6, 12 |
| R-10.2 | **Lesbarkeit:** Schrift mindestens 11 pt; Kontrast 4,5 : 1 bzw. 3 : 1, hell und dunkel | hig.mjs | – | 3, 16 |
| R-10.3 | **Versionskopplung:** ui.js/design.css aus der festen Fassung `fassung/X.Y.Z/` (index.html; sw.js über `AD_FASSUNG` und `serviceworker.js` derselben Fassung), Fassungen unverändert (Prüfsummen), `v5/` = neueste Fassung, `v4/` = Fassung 4.71.1; Versionen stimmen überein, sonst Hinweis beim Start; Versionszeile nennt AppDesign | version.mjs | – | 11, 14 |
| R-10.4 | **README ‚Verwendete Versionen‘** ganz oben, je Version und Link | doku.mjs – `checkDocs`; Katalog selbst: `checkCatalog` | – | 11 |
| R-10.5 | **Icon und Text** eines Eintrags bleiben zusammen – Umbruch nur zwischen Einträgen; **in einer Aufzählung mit ‚·‘ (z. B. ‚8×☀️ · 6×🌧️‘) bleibt jeder Eintrag am Stück, wenn er in die Zeile passt, umgebrochen wird nur nach dem ‚·‘ – die neue Zeile beginnt mit dem nächsten Eintrag; ein Eintrag, der allein nicht passt, bricht im Text um, ein Zusatz in Klammern bleibt ganz, nichts ragt hinaus** | ablauf.mjs – `checkIconText` (Icon und erstes Wort auf derselben Zeile), **`checkAufzaehlung` (keine Zeile endet mit der Anzahl oder beginnt mit ‚·‘; ein Eintrag, der passt, ist nicht getrennt; Klammern nie getrennt; nichts ragt hinaus)** | – | 3 |
| R-10.6 | **Ansprache:** sichtbare Texte ohne ‚wir/uns/unser‘ und ohne ‚klicken‘ (‚tippen‘). Ausgenommen sind die Zusammenfassungen der Quellen im Bean-Katalog | hig.mjs – `texteMenues` (Texte der App, `title`, `aria-label`, Platzhalter) | – | 16 |
| R-10.7 | **Datum und Dateinamen:** Datum in Texten TT.MM.JJJJ, Uhrzeit hh:mm; Dateinamen nach den Mustern aus 10 (Ausgabe, Backup, Abgleichbericht; Datum JJJJ.MM.TT, Uhrzeit hh.mm, nie zwei Leerzeichen) | hig.mjs – `texteMenues` (Datumsangaben und angezeigte Dateinamen nach jedem Schritt); backup.mjs (`dateinameFehler`) | – | 10 |
| R-10.8 | **Dateiname im Hinweisfenster:** steht allein in einer eigenen Zeile unter dem Satz, fett und zentriert, ohne Punkt danach. Am iPad wird das Fenster so breit, dass der Name in einer Zeile steht – mindestens so breit wie sonst, höchstens Bildschirmbreite − 32 px (quer also breiter als hoch); passt er auch dann nicht, bricht er nur nach einem Leerzeichen um – nur ein Wort, das länger ist als die Zeile, bricht in sich (R-6.3). Am iPhone bleibt die Breite wie bei jedem Hinweisfenster | ablauf.mjs – `checkDateiname` (Backup, Ausgabe, Abgleichbericht; vier Lagen, große Schrift; iPad: eine Zeile und Höchstbreite; Gegenprobe) | – | 10, 15.19 |
| R-10.9 | **Begriff ‚Schaltfläche‘:** in Texten, Kommentaren und Prüfmeldungen nie ‚Knopf‘ bzw. ‚Knöpfe‘ (auch nicht in Zusammensetzungen), Ausnahmen wie in 6 | doku.mjs – `checkBegriffe` (AppDesign und App: Doku, `v5/`, Katalog, Prüfungen, `index.html`; Namen im Code ausgenommen; Gegenprobe `--gegenprobe begriffe`) | – | 6 |
| R-10.10 | **Neue Version anbieten:** Liegt eine neuere Version der App vollständig auf dem Gerät, steht unten eine Karte ‚Neue Version‘ mit ‚Neu laden‘ und x. Geprüft wird bei der Rückkehr in die App, sobald wieder Netz da ist, und alle 10 min. Neu geladen wird nur auf Tipp; solange ein Fenster, Menü oder Eingabefeld offen ist, ist die Karte ausgeblendet. Ohne Netz keine Meldung; nach dem x kommt sie für diese Version nicht wieder | offline.mjs | Gerät (Rückkehr in die App) | 11 |

### Regeln ohne automatische Prüfung

Diese Gestaltungsregeln stehen an ihrer Stelle in 1–16 und haben (noch) keine allgemeine automatische Prüfung. Geprüft werden sie
**beim Apple-Abgleich vor dem Muster und im Apple-Review nach der Version** (Zusammenarbeit 0 Nr. 23, 2.3 – ‚Sicht‘), teils am
**Gerät** oder in den **Abläufen der App** (Reiselogbuch: `ablauf-gesamt.mjs` u. a.).

| Nr. | Regel | Stelle | Prüfung |
|---|---|---|---|
| G-3 | Icon-Zuordnung der Tabelle (gleiche Bezeichnung = gleiches Icon prüft R-10.1) | 5 | Sicht |
| G-6 | ‚Neues …‘ öffnet einmal von selbst, wenn es noch keinen Eintrag gibt (danach der leere Zustand, R-7.7) | 7 | Abläufe der App |
| G-9 | Smiley-Leiste: Häufigkeit, Entfernen, Zurücksetzen, Anhängen in der Zeile | 8, 15.12 | Abläufe der App (teilweise) |
| G-10 | Statistik als schlichte Liste | 9 | Sicht |
| G-11 | Speichern über das Teilen-Menü, ehrliche Meldung über Teilen- und Drucken-Menü | 10 | Gerät |
| G-14 | Service Worker ‚network first‘; Versionsnummer, Erstellungszeitpunkt und Cache-Name steigen mit jeder Version | 11 | teilweise `offline.mjs`, `version.mjs`; Veröffentlichungs-Skript |
| G-15 | Emoji-Varianten gleich behandeln | 13 | Sicht |
| G-18 | Info-Icon: ein Tippen blendet den grauen Hinweis ein bzw. aus | 15.14 | Sicht |
| G-19 | HIG ‚außerdem‘ (16): alle Punkte der Spalte | 16 | Sicht |

Vergeben, nicht neu verwenden: G-1, G-2, G-4, G-5, G-7, G-8, G-12, G-13, G-16, G-17 (in R-Regeln aufgegangen, CHANGELOG 4.51.0,
4.52.0 und 4.63.0).

### Zuordnung alt → neu

Die alten Nummern R-01 bis R-52 gelten nicht mehr; sie stehen nur noch in Versionsgeschichten und Changelogs.

| alt | neu | alt | neu | alt | neu | alt | neu |
|---|---|---|---|---|---|---|---|
| R-01 | R-1.4 | R-14 | R-10.1 | R-27 | R-5.1 | R-40 | R-4.2, R-8.1 |
| R-02 | R-3.4 | R-15 | R-4.1 | R-28 | R-2.1 | R-41 | R-9.2 |
| R-03 | R-1.1 | R-16 | R-3.3 | R-29 | R-6.3 | R-42 | R-9.3 |
| R-04 | R-1.3 | R-17 | R-5.2 | R-30 | R-6.1 | R-43 | R-9.3 |
| R-05 | R-2.1 | R-18 | R-4.5 | R-31 | R-7.1 | R-44 | R-9.4 |
| R-06 | R-5.1 | R-19 | R-3.2 | R-32 | R-1.1 | R-45 | R-9.1 |
| R-07 | R-5.2 | R-20 | R-1.3 | R-33 | R-1.2 | R-46 | R-9.2 |
| R-08 | R-6.1 | R-21 | R-2.2 | R-34 | R-10.1 | R-47 | R-8.1 |
| R-09 | R-2.2 | R-22 | R-3.2 | R-35 | R-3.2 | R-48 | R-10.3 |
| R-10 | R-9.1 | R-23 | R-4.3, R-10.1 | R-36 | R-1.1 | R-49 | R-10.4 |
| R-11 | R-3.1 | R-24 | R-10.1 | R-37 | R-6.3 | R-50 | Zusammenarbeit 2.3 |
| R-12 | R-10.2 | R-25 | R-6.1 | R-38 | R-4.3 | R-51 | R-8.1 |
| R-13 | R-10.2 | R-26 | R-5.1 | R-39 | R-4.5 | R-52 | R-6.2 |

## Versionsgeschichte

Steht in `Designmodell Versionsgeschichte.md` (neueste oben); jede neue Version bekommt dort eine Zeile.
