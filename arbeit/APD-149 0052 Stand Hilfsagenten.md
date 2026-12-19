# APD-149 0052 – Stand Hilfsagent (AppDesign 5.15.0 mit Reiselogbuch 3.72.0)

**Auftrag:** `arbeit/APD-149 0052 Stufe 1 Schnittstelle Testfall-Liste Bau-Frage.md` Abschnitt 2 und 3; dazu APD-178, APD-179.

## Erledigt

- APD-178: `tests/schnittstelle.mjs` ALTE_NAMEN – Ziele `appearance.menuItem` und `segmentedcontrol.html mit row` (APD-149/T-16)
- APD-179: `werkzeug/messung.mjs` – `arbeitsgrenze({ fenster, prozent })`, `fensterAus(zeilen)` (context_usage.max_tokens aus get_session, sonst [1m]), `messe(…, grenze)`; Zeile ‚ℹ messung: Arbeitsgrenze …‘; `tests/messung.mjs` APD-149/T-17 mit Gegenprobe `--gegenprobe arbeitsgrenze`

- `v5/ui.js`: commands L-1 bis L-6 (subtitle, Lieferanten { items }, toolbar mit Kapsel, title, prominent, id, align, Fokus bleibt), presentation L-7, L-10 bis L-12
  (replace, dirty → Standardfrage, returnValue, Griff el, wide); Abgleichbericht › Teilen und ‚Messung beenden und teilen‘ als laufende Aktion
- `v5/design.css`: `.ad-commands-toolbar` nur außerhalb von Kopfzeilen gestaltet (App-Kopfzeilen bleiben gleich)
- Vorführung `katalog/presentation.js` (zweite Leiste, side.more mit Lieferanten, Nächster Eintrag, Breites Fenster), `katalog/commands.js` (Texte)
- `tests/presentation.mjs` S-26 bis S-34

## Gerade dran

- Breitenlauf (2. Versuch nach Neustart der Umgebung) der betroffenen Prüfungen des Reiselogbuchs: `node tests/alle.mjs --alle --nur …` (54 Prüfungen, Chromium und WebKit)
- im 1. Versuch rot und behoben (ui.js): ablauf-liste-still (Seite beim Schließen per x erst nach dem Neuaufbau frei; Zeile nicht hervorgehoben),
  ablauf-suche-menue, ablauf-suche-woerter, regeln-ablauf (‚Suchen‘ aus dem Menü des Stapels: Fokus nicht im Suchfeld) – einzeln jetzt grün

## Nächste Schritte

1. Breitenlauf auswerten, Rote beheben
2. Gegenproben (presentation, pruefseite, schnittstelle, katalog), Bericht

## Prüfungen mit Ergebnis

- APD-149/T-16: 5.14.0 Ziele appearanceMenuItem/scrollRowHtml (rot), jetzt appearance.menuItem / segmentedcontrol.html mit row (grün)
- APD-149/T-17 `node tests/messung.mjs`: gegen 5.14.0 rot (Export arbeitsgrenze fehlt, rc 1); jetzt grün; Gegenprobe `--gegenprobe` rot (3 Fehler, rc 0), `--gegenprobe arbeitsgrenze` rot (T-17, rc 0)
- S-26 bis S-34 gegen 5.14.0 (nur Block S-26–S-34): 67 Fehler, alle Fälle rot außer Teile ‚ohne Untertitel‘ in S-26
- S-26 bis S-34 `PRUEF_TEIL=presentation node tests/bean-katalog.mjs` (im Reiselogbuch): Chromium alles in Ordnung, WebKit alles in Ordnung
- APD-149/T-1 bis T-4, T-8 (`ablauf-markierung-menues`): gegen 3.71.0 rot (7 Fehler mit T-9 ohne Soll); jetzt Chromium und WebKit alles in Ordnung (T-9 mit T9_SOLL aus 3.71.0 gleich)
- APD-149/T-5 (`ablauf-abgleich`), T-10 bis T-12 (`ablauf-fenster`): Chromium und WebKit alles in Ordnung
- APD-149/T-7 (`bausteine-pruefseite` Teil messung): gegen 5.14.0 rot (3 Ansichten); jetzt Chromium und WebKit alles in Ordnung
- APD-149/T-15 (`schnittstelle-regeln`): gegen 3.71.0 rot (8 alte Wege); jetzt grün; Gegenprobe `PRUEF_GEGENPROBE=schnittstelle:alte-wege` rot
