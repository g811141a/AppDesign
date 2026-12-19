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

- Rot-Lauf S-26 bis S-34 gegen 5.14.0 (Kopie in scratchpad/ad-514), danach Reiselogbuch `index.html` und T-1 ff.

## Nächste Schritte

1. T-1 ff. in den Prüfungen des Reiselogbuchs (ablauf-markierung-menues, ablauf-abgleich, ablauf-fenster, schnittstelle-regeln) und T-7 (ablauf.mjs), T-1 rot gegen 3.71.0
2. Reiselogbuch `index.html` auf commands/presentation
3. Prüfungen Chromium und WebKit, Gegenproben

## Prüfungen mit Ergebnis

- T-16: 5.14.0 Ziele appearanceMenuItem/scrollRowHtml (rot), jetzt appearance.menuItem / segmentedcontrol.html mit row (grün)
- T-17 `node tests/messung.mjs`: gegen 5.14.0 rot (Export arbeitsgrenze fehlt, rc 1); jetzt grün; Gegenprobe `--gegenprobe` rot (3 Fehler, rc 0), `--gegenprobe arbeitsgrenze` rot (T-17, rc 0)
- S-26 bis S-34 `PRUEF_TEIL=presentation node tests/bean-katalog.mjs` (im Reiselogbuch): Chromium alles in Ordnung, WebKit alles in Ordnung
