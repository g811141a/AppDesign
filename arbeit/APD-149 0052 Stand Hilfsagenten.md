# APD-149 0052 – Stand Hilfsagent (AppDesign 5.15.0 mit Reiselogbuch 3.72.0)

**Auftrag:** `arbeit/APD-149 0052 Stufe 1 Schnittstelle Testfall-Liste Bau-Frage.md` Abschnitt 2 und 3; dazu APD-178, APD-179.

## Erledigt

- APD-178: `tests/schnittstelle.mjs` ALTE_NAMEN – Ziele `appearance.menuItem` und `segmentedcontrol.html mit row` (T-16)
- APD-179: `werkzeug/messung.mjs` – `arbeitsgrenze({ fenster, prozent })`, `fensterAus(zeilen)` (context_usage.max_tokens aus get_session, sonst [1m]), `messe(…, grenze)`; Zeile ‚ℹ messung: Arbeitsgrenze …‘; `tests/messung.mjs` T-17 mit Gegenprobe `--gegenprobe arbeitsgrenze`

- `v5/ui.js`: commands L-1 bis L-6 (subtitle, Lieferanten { items }, toolbar mit Kapsel, title, prominent, id, align, Fokus bleibt), presentation L-7, L-10 bis L-12
  (replace, dirty → Standardfrage, returnValue, Griff el, wide); Abgleichbericht › Teilen und ‚Messung beenden und teilen‘ als laufende Aktion
- `v5/design.css`: `.ad-commands-toolbar` nur außerhalb von Kopfzeilen gestaltet (App-Kopfzeilen bleiben gleich)
- Vorführung `katalog/presentation.js` (zweite Leiste, side.more mit Lieferanten, Nächster Eintrag, Breites Fenster), `katalog/commands.js` (Texte)
- `tests/presentation.mjs` S-26 bis S-34

## Gerade dran

- Reiselogbuch `index.html` umgebaut (commands/presentation, keine alten Wege mehr; Zwischenstand gesichert, Prüfungen laufen noch)
- Prüfungen T-1 ff. geschrieben: RLB `ablauf-markierung-menues` (T-1–T-4, T-6, T-8, T-9, T-13, T-14), `ablauf-abgleich` (T-5),
  `ablauf-fenster` (T-10–T-12); AppDesign `tests/ablauf.mjs` (T-7)
- `v5/ui.js`: Fokus nach dem Schließen sucht die Quelle erst beim Zurückgeben (App baut in dismiss neu auf)
- offen: Mehr-Menü schloss bei render() (iPad hoch) – Kopfleiste jetzt gleich nach dem Aufbau gefüllt; neu prüfen

## Nächste Schritte

1. ablauf-markierung-menues neu (S-20, E-7, S-21), T-1 rot gegen 3.71.0 (Worktree /home/user/rlb-371), T9_SOLL eintragen
2. ablauf-fenster, ablauf-abgleich, bausteine-pruefseite (messung), schnittstelle-regeln (T-15), doku-regeln, weitere Prüfungen mit Menüs/Fenstern – Chromium und WebKit
3. Gegenproben, Bericht

## Prüfungen mit Ergebnis

- T-16: 5.14.0 Ziele appearanceMenuItem/scrollRowHtml (rot), jetzt appearance.menuItem / segmentedcontrol.html mit row (grün)
- T-17 `node tests/messung.mjs`: gegen 5.14.0 rot (Export arbeitsgrenze fehlt, rc 1); jetzt grün; Gegenprobe `--gegenprobe` rot (3 Fehler, rc 0), `--gegenprobe arbeitsgrenze` rot (T-17, rc 0)
- S-26 bis S-34 gegen 5.14.0 (nur Block S-26–S-34): 67 Fehler, alle Fälle rot außer Teile ‚ohne Untertitel‘ in S-26
- S-26 bis S-34 `PRUEF_TEIL=presentation node tests/bean-katalog.mjs` (im Reiselogbuch): Chromium alles in Ordnung, WebKit alles in Ordnung
