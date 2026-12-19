# APD-149 0052 – Stand Hilfsagent (AppDesign 5.15.0 mit Reiselogbuch 3.72.0)

**Auftrag:** `arbeit/APD-149 0052 Stufe 1 Schnittstelle Testfall-Liste Bau-Frage.md` Abschnitt 2 und 3; dazu APD-178, APD-179.

## Erledigt

- APD-178: `tests/schnittstelle.mjs` ALTE_NAMEN – Ziele `appearance.menuItem` und `segmentedcontrol.html mit row` (T-16)
- APD-179: `werkzeug/messung.mjs` – `arbeitsgrenze({ fenster, prozent })`, `fensterAus(zeilen)` (context_usage.max_tokens aus get_session, sonst [1m]), `messe(…, grenze)`; Zeile ‚ℹ messung: Arbeitsgrenze …‘; `tests/messung.mjs` T-17 mit Gegenprobe `--gegenprobe arbeitsgrenze`

## Gerade dran

- Prüfungen S-26 bis S-34 (Vorführung und tests/presentation.mjs)

## Nächste Schritte

1. APD-178 (`tests/schnittstelle.mjs` ALTE_NAMEN, T-16)
2. APD-179 (`werkzeug/messung.mjs` Arbeitsgrenze, T-17 in `tests/messung.mjs`)
3. Prüfungen S-26 bis S-34 (`tests/presentation.mjs`, Vorführung `katalog/presentation.js`) und T-1 ff. schreiben, rot gegen 5.14.0 / 3.71.0
4. `v5/ui.js`: commands (L-1 bis L-6), presentation (L-7, L-10 bis L-12), Abgleichbericht und Messung als laufende Aktion
5. Reiselogbuch `index.html` auf commands/presentation
6. Prüfungen Chromium und WebKit, Gegenproben

## Prüfungen mit Ergebnis

- T-16: 5.14.0 Ziele appearanceMenuItem/scrollRowHtml (rot), jetzt appearance.menuItem / segmentedcontrol.html mit row (grün)
- T-17 `node tests/messung.mjs`: gegen 5.14.0 rot (Export arbeitsgrenze fehlt, rc 1); jetzt grün; Gegenprobe `--gegenprobe` rot (3 Fehler, rc 0), `--gegenprobe arbeitsgrenze` rot (T-17, rc 0)
