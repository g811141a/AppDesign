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

- Breitenlauf 4 der betroffenen Prüfungen des Reiselogbuchs (`node tests/alle.mjs --alle --nur …`, 54 Prüfungen, Chromium und WebKit): alle 179 Läufe grün (109:53); jetzt Gegenproben
- Lauf 3: 177 von 179 grün, rot nur ablauf-blatt (iPad, iPhone) in Chromium – APD-127/B-1: requestDismiss war auch ohne Rückfrage async, das Blatt fuhr
  nach dem Ziehen noch einmal hoch (behoben)
- in den Läufen 1–3 rot und in ui.js behoben: ablauf-liste-still (Seite beim x erst nach dem Neuaufbau frei, Zeile nicht hervorgehoben), ablauf-suche-menue,
  ablauf-suche-woerter, regeln-ablauf (‚Suchen‘: Fokus nicht im Suchfeld), ablauf-bausteine (APD-118/X-1, X-2: Tipp am oberen Rand im Loch der Ebene),
  ablauf-seitenleiste-drehen (RLB-132/T-2: sourcehighlight.refresh änderte die Reihenfolge)

## Nächste Schritte

1. Breitenlauf 4 auswerten
2. Gegenproben (presentation, pruefseite, schnittstelle, katalog), Bericht

## Gegenproben (Hauptsitzung 0053)

- schnittstelle: alle 11 Läufe rot mit passender Meldung · katalog: alle 14 Läufe rot · presentation, ohneAD: angepasst in 0052
- pruefseite: alle Fälle rot außer zwei, beide behoben und einzeln neu geprüft (rot in Chromium und WebKit mit passender Meldung):
  - `fenster:tauschVergessen` – Stelle an den neuen Code von `refresh` angepasst; dass die alte Stelle fehlte, meldete nur der Teil ‚werte‘ – jetzt meldet jeder Teil eine fehlende Stelle (R-10.3 ‚Gegenprobe: …‘)
  - `titel-oben:hoererWindow` – seit 5.11.0 wirkungslos: der Hörer der Kachel ‚Backup‘ (APD-142/W-27) am document ließ das Safari-Modell jeden Klick durch; die Gegenprobe verlegt ihn jetzt mit ans window
- `doku-regeln`: rot nur ‚CHANGELOG /0 nennt nicht App- und AppDesign-Version‘ (CHANGELOG folgt)

## Prüfungen mit Ergebnis

- APD-149/T-16: 5.14.0 Ziele appearanceMenuItem/scrollRowHtml (rot), jetzt appearance.menuItem / segmentedcontrol.html mit row (grün)
- APD-149/T-17 `node tests/messung.mjs`: gegen 5.14.0 rot (Export arbeitsgrenze fehlt, rc 1); jetzt grün; Gegenprobe `--gegenprobe` rot (3 Fehler, rc 0), `--gegenprobe arbeitsgrenze` rot (T-17, rc 0)
- S-26 bis S-34 gegen 5.14.0 (nur Block S-26–S-34): 67 Fehler, alle Fälle rot außer Teile ‚ohne Untertitel‘ in S-26
- S-26 bis S-34 `PRUEF_TEIL=presentation node tests/bean-katalog.mjs` (im Reiselogbuch): Chromium alles in Ordnung, WebKit alles in Ordnung
- APD-149/T-1 bis T-4, T-8 (`ablauf-markierung-menues`): gegen 3.71.0 rot (7 Fehler mit T-9 ohne Soll); jetzt Chromium und WebKit alles in Ordnung (T-9 mit T9_SOLL aus 3.71.0 gleich)
- APD-149/T-5 (`ablauf-abgleich`), T-10 bis T-12 (`ablauf-fenster`): Chromium und WebKit alles in Ordnung
- APD-149/T-7 (`bausteine-pruefseite` Teil messung): gegen 5.14.0 rot (3 Ansichten); jetzt Chromium und WebKit alles in Ordnung
- APD-149/T-15 (`schnittstelle-regeln`): gegen 3.71.0 rot (8 alte Wege); jetzt grün; Gegenprobe `PRUEF_GEGENPROBE=schnittstelle:alte-wege` rot
