# APD-184 bis APD-189 – Stand für die nächste Sitzung (Sitzung AppDesign 0064, 22.12.2026)

Der Nutzer hat diese Punkte am 22.12.2026 in der Sitzung selbst besprochen. **Nichts davon ist gebaut, kein Bau-Ja, kein Regelwortlaut freigegeben.** Zeilennummern: `v5/design.css` und `v5/ui.js` auf `bau-0064-pakete`, sie verschieben sich mit jedem Bau – nach dem Selektor suchen.

**Vorschlag zur Reihenfolge (Claude, nicht entschieden):** APD-184 bis APD-186 zusammen in eine Version nach AppDesign 5.20.0 mit einem Usertest; APD-187 und APD-188 zusammen, weil die neue Prüfung den Fehler von APD-187 zeigt; APD-189 als eigene Version.

## APD-184 – Ausgewähltes liegt flach

- **Entschieden:** Variante A – getönt `--sel-bg`, Haarlinie `--accent`, kein Schatten, kein Leuchten. Gilt für Options-Kapseln und Umschalt-Schaltflächen, die Schaltfläche mit offenem Menü oder Fenster und den gewählten Eintrag der Seitenleiste (bleibt blau gefüllt, ohne Leuchten).
- **Offen:** `.irow.current` ebenso (Vorschlag: ja) · Wortlaut (Entwurf in `arbeit/APD-184 0064 Textentwurf.md`).
- **Fundstellen:** `button.on`, `button[aria-pressed="true"]`, `#side .side-row.current`, `.check.chip:has(input:checked)`, `.irow.current`. Die Prüfung ‚Schaltfläche ohne Schatten‘ (R-3.2) in `tests/hig.mjs` nimmt Ausgewähltes nicht aus und muss der neuen Regel folgen.
- **Muster:** `arbeit/APD-184 0064 Vorher nachher.png`.

## APD-185 – Farbige Schaltflächen behalten beim Drücken ihre Farbe

- **Fehler, vom Nutzer gemeldet.** Gemessen in Chromium: ‚Löschen‘ (Wischaktion) wird gedrückt weiß mit weißem Icon, im dunklen Modus grau; ebenso `.bbar .bnote button`.
- **Fundstelle:** `button.highlighted:not(:is(…, .primary, .danger)) { background: var(--heben); }` – in der Ausnahme fehlen `.ad-swipeactions-button.destructive` und `.bbar .bnote button`.
- **Offen:** nur das Bau-Ja.

## APD-186 – Ein Schatten für alles

- **Entschieden:** Licht gerade von oben (B; ersetzt ‚von links oben‘ aus dem Chat), oben kein Schatten, nur eine feine Linie; gleiche Form, höher = länger, auch für Fenster, Menüs und gedrückte Schaltflächen; Werte nur in `design.css`, nie in der App; Wischaktionen schneiden nichts mehr ab.
- **Offen:** Muster und Werte für Fenster und Menüs (dem Nutzer vor dem Bau zugesagt) · Wortlaut R-3.2, R-3.6, Abschnitte 1, 2 und 4.
- **Fundstellen, Werte, Messung:** `arbeit/APD-186 0064 Schatten Befund.md`. `clip-path: inset(-24px)` statt `overflow: hidden` ist in WebKit nicht geprüft.
- **Muster:** `arbeit/APD-186 0064 Schatten hell.png`, `arbeit/APD-186 0064 Schatten dunkel.png`.

## APD-187 – Mehr-Menü unter der festen Leiste

- **Entschieden:** A – das Menü beginnt genau am Ende der festen Leiste (Kopfzeile, Kopf der Seitenleiste, Fensterkopf), in AppDesign für alle Apps.
- **Ursache des Streifens:** `placeAt` in `v5/ui.js` misst die Schaltfläche, während sie unter dem Finger gewachsen ist. Außerhalb fester Leisten bleibt es bei 8 px, gemessen an der Schaltfläche in Ruhegröße.
- **Offen:** Wortlaut R-4.1 und 15.6.
- **Befund und Muster:** `arbeit/APD-187 0064 Mehr-Menü Befund.md`, `arbeit/APD-187 0064 Mehr-Menü wie am iPad.png`.

## APD-188 – Prüfungen und Bilder wie am Gerät

- **Entschieden, fünf Punkte:** Messmodus schreibt die Menülage mit · Prüfgrößen wie gemessen · Maße aus Gerätefoto als Sollwert · Bilder in Gerätegröße, mit Statusleiste, in WebKit, mit der Fassung des Nutzers · Prüfungen zur Lage tippen wie ein echter Finger (120 ms).
- **Sollwerte iPad quer:** Kopfzeile endet bei 64,5, Menü begann bei 68,0; Seitenleiste endet bei 75,0, Menü begann bei 76,0. Die Fotos liegen nicht im Repo.
- **Befund und Skript:** `arbeit/APD-188 0064 Messung am Gerät.md`, `arbeit/APD-188 0064 Finger messen.mjs`.

## APD-189 – Suche ganz in der AD-Bean `searchfield`

- **Wunsch des Nutzers:** Die App gibt nur Felder und Eintrag mit, die Bean sucht, filtert und zählt.
- **Vorschlag Claude, nicht entschieden:** Was als Treffer zählt, legt die Bean fest; die Darstellung bleibt in der App.
- **Offen:** Muster der Schnittstelle, Wortlaut R-2.3 und 15.2, Prüfung für die gleiche Trefferzahl vor dem Umbau.

## Vom Nutzer gefragt, ohne Auftrag

- **Sperren als AD-Bean:** gibt es nicht; Hinweis (`notice`), Wischen und Schutz beim Abgleich kommen aus AppDesign, der Rest steht in der App. Vorschlag Claude: erst, wenn eine zweite App es braucht. Kein Backlog-Punkt.
- **Ausgabe HTML und PDF:** ist die AD-Bean `quicklook` (5.17.0). Kein weiterer Umbau vorgeschlagen.

## Hier schon gebaut (Bau-Ja des Nutzers, 22.12.2026)

- RLB-140 Reisemittel ‚🚌 Bus‘ und APD-190 Infotext im Menü – je ein Textentwurf in `arbeit/`.
