# APD-149 Stufe 2 und APD-147 Prüfstufe ‚Werkzeug‘ – Stand Hilfsagent (Sitzung AppDesign 0061)

**Auftrag:** AppDesign 5.17.0 mit Reiselogbuch 3.74.0 vorbereiten (Bean `quicklook`, Prüfstufe ‚Werkzeug‘). Arbeitsordner `/home/user/bau517/`, Zweige
`vorbereitung-5.17.0` und `vorbereitung-3.74.0`. Kein `los`, nichts auf `main`.

## Erledigt

- Bean `quicklook` in `v5/ui.js`, CSS in `v5/design.css`, Schnittstelle, Katalogdatei `katalog/quicklook.js`, Designrichtlinie 10 und 15.
- Abgleichbericht, Vorlage und Reiselogbuch nutzen die Bean, eigener Code dafür ist weg.
- Prüfstufe ‚Werkzeug‘ in `werkzeug/pruefstufe.mjs` und `werkzeug/veroeffentlichen.mjs` (noch ohne Selbsttest).
- Zusammenarbeit 3.30.0: 0 Nr. 2 (Stufe Werkzeug), 0 Nr. 21 (Ausnahme ‚selbst gefundene Fehler‘, Stufe Text, Werkzeug bzw. voll).

## Gerade dran

- Selbsttests APD-147/T-35 bis APD-147/T-41 in `werkzeug/veroeffentlichen-selbsttest.mjs`.

## Nächste Schritte

1. Prüfungen APD-149/S-35 bis APD-149/S-43 (`tests/katalog.mjs`) und APD-149/T-18 bis APD-149/T-22 (Reiselogbuch), bestehende Prüfungen anpassen.
2. `vorbereiten --ad 5.17.0 --app reiselogbuch=3.74.0`, Textentwurf.
3. Browser-Prüfungen erst, wenn der Prüflauf der Hauptsitzung fertig ist.

## Prüfungen mit Ergebnis

- Noch nichts im Browser geprüft (Prüflauf der Hauptsitzung läuft).

## Offene Fragen

1. **Fenstertitel des Abgleichberichts:** Die freigegebene Schnittstelle hat keine Angabe für den Titel der Vorschau. Damit der Bericht weiter ‚Abgleichbericht‘ heißt (wie bisher),
   gibt ui.js ihn intern mit (Symbol `PREVIEW_TITLE`, nicht öffentlich). Soll eine App den Titel später selbst setzen können, braucht die Schnittstelle eine weitere Eigenschaft.
2. **AppDesign-`CLAUDE.md`:** nicht geändert – der freigegebene Text (‚Stufe Text, Werkzeug bzw. voll‘) steht als fertige Änderung im Textentwurf, einsetzen soll ihn die Hauptsitzung.
