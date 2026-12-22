# APD-149 Stufe 2 und APD-147 Prüfstufe ‚Werkzeug‘ – Stand Hilfsagent (Sitzung AppDesign 0061)

**Auftrag:** AppDesign 5.17.0 mit Reiselogbuch 3.74.0 vorbereiten (Bean `quicklook`, Prüfstufe ‚Werkzeug‘). Arbeitsordner `/home/user/bau517/`, Zweige
`vorbereitung-5.17.0` und `vorbereitung-3.74.0`. Kein `los`, nichts auf `main`.

## Erledigt

- Bean `quicklook` in `v5/ui.js`, CSS in `v5/design.css`, Schnittstelle, Katalogdatei `katalog/quicklook.js`, Designrichtlinie 10 und 15.
- Abgleichbericht, Vorlage und Reiselogbuch nutzen die Bean, eigener Code dafür ist weg.
- Prüfstufe ‚Werkzeug‘ in `werkzeug/pruefstufe.mjs` und `werkzeug/veroeffentlichen.mjs`, Selbsttests APD-147/T-35 bis APD-147/T-41 geschrieben.
- Zusammenarbeit 3.30.0: 0 Nr. 2 (Stufe Werkzeug), 0 Nr. 21 (Ausnahme ‚selbst gefundene Fehler‘, Stufe Text, Werkzeug bzw. voll).
- Prüfungen APD-149/S-35 bis APD-149/S-43 (`tests/katalog.mjs`, Gegenprobe `aufraeumen`), `checkPreview`, `checkPrint`; im Reiselogbuch APD-149/T-18 bis APD-149/T-22 und alle
  Prüfungen mit alten Namen umgestellt.
- `vorbereiten --ad 5.17.0 --app reiselogbuch=3.74.0`; Stand vorbereitung-5.16.1 und vorbereitung-3.73.1 (mit RLB-139) zusammengeführt.
- Textentwurf `arbeit/APD-149 0061 Textentwurf 5.17.0.md` (in einer Kopie eingesetzt: `doku-regeln` grün).

## Gerade dran

- Selbsttest des Veröffentlichungs-Skripts läuft in einer Kopie.

## Nächste Schritte

1. Browser-Prüfungen, wenn der Prüflauf der Hauptsitzung fertig ist: `bean-katalog` (dann Gegenprobe `katalog:aufraeumen`), `bausteine-pruefseite`, `schnittstelle-regeln`,
   `version-regeln`, `ablauf-abgleich`, `ablauf-abgleich-ui`, `ablauf-p120`, `ablauf-markierung-menues`, `regeln-ablauf`, `ablauf-gesamt`, `ablauf-sperre`, `ablauf-preis-km`, `link-name`,
   `ablauf-fremdtext`, `text-regeln`, `ablauf-reisemittel-zeile`, `ablauf-seitenleiste-hoch`, `ablauf-suche-tabelle` (Chromium und WebKit).
2. Rot gegen den alten Stand zeigen: APD-149/S-36, APD-149/S-40, APD-149/T-19.

## Prüfungen mit Ergebnis

- `doku-regeln` im Arbeitsstand: 2 Fehler, beide nur, weil der CHANGELOG-Text noch fehlt; mit eingesetztem Textentwurf grün.
- Selbsttest des Veröffentlichungs-Skripts, erster Lauf: APD-147/T-35 bis APD-147/T-39 grün bis auf ein Teil von APD-147/T-41 (Fehler im Testaufbau, behoben); abgebrochen, weil sich der
  Arbeitsstand dabei änderte. Neuer Lauf in einer Kopie.
- Im Browser noch nichts geprüft (Prüflauf der Hauptsitzung läuft).

## Offene Fragen

1. **Fenstertitel des Abgleichberichts:** Die freigegebene Schnittstelle hat keine Angabe für den Titel der Vorschau. Damit der Bericht weiter ‚Abgleichbericht‘ heißt (wie bisher),
   gibt ui.js ihn intern mit (Symbol `PREVIEW_TITLE`, nicht öffentlich). Soll eine App den Titel später selbst setzen können, braucht die Schnittstelle eine weitere Eigenschaft.
2. **AppDesign-`CLAUDE.md`:** nicht geändert – der freigegebene Text (‚Stufe Text, Werkzeug bzw. voll‘) steht als fertige Änderung im Textentwurf, einsetzen soll ihn die Hauptsitzung.
