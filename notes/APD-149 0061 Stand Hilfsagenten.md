# APD-149 Stufe 2 und APD-147 Prüfstufe ‚Werkzeug‘ – Stand Hilfsagent (Sitzung AppDesign 0061)

**Auftrag:** AppDesign 5.17.0 mit Reiselogbuch 3.74.0 vorbereiten (Bean `quicklook`, Prüfstufe ‚Werkzeug‘). Arbeitsordner `/home/user/bau517/`, Zweige
`vorbereitung-5.17.0` und `vorbereitung-3.74.0` (mit `main` 5.16.1 bzw. 3.73.1 zusammengeführt). Kein `los`, nichts auf `main`.

## Erledigt

- Bean `quicklook` in `v5/ui.js`, CSS in `v5/design.css`, Schnittstelle, Katalogdatei `katalog/quicklook.js`, Designrichtlinie 10 und 15.
- Abgleichbericht, Vorlage und Reiselogbuch nutzen die Bean, eigener Code dafür ist weg.
- Prüfstufe ‚Werkzeug‘ in `werkzeug/pruefstufe.mjs` und `werkzeug/veroeffentlichen.mjs` mit Selbsttests APD-147/T-35 bis APD-147/T-41.
- Zusammenarbeit 3.30.0: 0 Nr. 2 (Stufe Werkzeug), 0 Nr. 21 (Ausnahme ‚selbst gefundene Fehler‘, Stufe Text, Werkzeug bzw. voll).
- Feste Prüfungen APD-149/S-35 bis APD-149/S-43 und APD-149/T-18 bis APD-149/T-22, bestehende Prüfungen umgestellt.
- CHANGELOG beider Repos mit Testfällen P-146, Backlog beider Repos (neu APD-183: Wackler `offline-regeln` · webkit), Versionsgeschichte der Designrichtlinie und der Zusammenarbeit.

## Offen für die Hauptsitzung

1. AppDesign-`CLAUDE.md` 2.20.0 – fertiger Text in `arbeit/APD-149 0061 Textentwurf 5.17.0.md`, Abschnitt 4 (offene Frage 2).
2. `los` nach dem Usertest P-145 (Vorschlag des Skripts: Stufe voll).
3. Reiselogbuch `PROMPT.md` Abschnitt 10 erst nach dem Usertest P-146.

## Prüfungen mit Ergebnis (22.12.2026)

- Browser, je Chromium und WebKit, alle 64 Läufe grün: `ablauf-abgleich`, `ablauf-abgleich-ui`, `ablauf-p120`, `ablauf-markierung-menues`, `regeln-ablauf`, `ablauf-gesamt`,
  `ablauf-sperre`, `ablauf-preis-km`, `link-name`, `ablauf-fremdtext`, `text-regeln`, `ablauf-reisemittel-zeile`, `ablauf-seitenleiste-hoch`, `ablauf-suche-tabelle`,
  `bausteine-pruefseite`, `bean-katalog`. Dazu `offline-regeln` und `hig` (alle Teile) mit `doku-regeln`, 19 Läufe grün, und `version-regeln` (beide), `schnittstelle-regeln` (Chromium, läuft nur dort) grün.
- Rot gegen 3.73.1, grün mit 3.74.0, je Chromium und WebKit: APD-149/S-36 (Vorschau am iPhone quer) und APD-149/T-19 (Abgleichbericht nach übergangenem Drucken, zugleich der
  Nachweis zu APD-149/S-40).
- Gegenproben, je Chromium und WebKit rot mit der passenden Meldung: `katalog:aufraeumen` (APD-149/S-40), ohne Aufräumen auch APD-149/T-19.
- Selbsttest des Veröffentlichungs-Skripts: alle Fälle grün, in einer Kopie des Endstands.
- `doku-regeln` (mit `checkCollab`): grün.

## Nicht geprüft

- Die übrigen Prüfungen der App und die übrigen Gegenproben – sie laufen in `los`.
- Das echte Teilen-Menü und Drucken-Menü von iPadOS und iOS (in den Prüfungen nachgebildet) – Usertest P-146. Das Seitenmaß im PDF misst nur Chromium, WebKit prüft die Angabe `@page`.

## Offene Fragen

1. **Fenstertitel des Abgleichberichts:** Die freigegebene Schnittstelle hat keine Angabe für den Titel der Vorschau. Damit der Bericht weiter ‚Abgleichbericht‘ heißt (wie bisher),
   gibt ui.js ihn intern mit (Symbol `PREVIEW_TITLE`, nicht öffentlich). Soll eine App den Titel später selbst setzen können, braucht die Schnittstelle eine weitere Eigenschaft.
2. **AppDesign-`CLAUDE.md`:** vom Hilfsagenten nicht geändert – eine Nachricht zwischen Agenten kann eine Änderung an `CLAUDE.md` nicht freigeben. Einsetzen soll sie die Hauptsitzung.
