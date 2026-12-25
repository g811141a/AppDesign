# Etappe 1: Stand der Hilfsagenten (Hauptsitzung führt diese Liste)

**Stand 25.12.2026, 23:05 UTC** · Sitzung AppDesign 0078

| Auftrag | Stand |
|---|---|
| 1.1 Ordner `v6/` | fertig, nachgeprüft |
| 1.2a Gerüst der Steckbriefe | fertig, nachgeprüft |
| 1.2 und 1.5 Gruppe 1 und 2 | läuft |
| 1.2 und 1.5 Gruppe 3 bis 6, Grundlage (1.029 Sätze, noch ohne Ort) | nach der Rücksetzung der Nutzungsgrenze (23:40 UTC) |
| 1.3a Schichten, Oxlint, Gitleaks | läuft |
| 1.3b Prüfung je Bean, alt gegen neu, Bildvergleich, unbekannte und doppelte Namen | offen |
| 1.3c axe-core je Bean, Stryker | offen |
| 1.4 Safari-Modell | läuft |
| 1.2b Seiten ‚Regeln‘, ‚Dokumente‘, ‚Quellen‘ im Bean-Katalog | offen, nach den Steckbriefen |
| 1.6 Namen | offen, ganz zuletzt |

## Kleine Punkte für die Hauptsitzung

- `tests/beans.mjs` in `WERKZEUG_SELBSTTESTS` aufnehmen, sobald 1.3a `veroeffentlichen.mjs` freigibt.
- Konzept 7.3 um `readOnly`, `required`, `defaultCode` und Regeln als Objekt ergänzen (nur Nachtrag, Nr. 33).

## Fragen für den Nutzer am Morgen

- Oxlint oder eigene Prüfung
- Wortlaut der Regeln, die sich mit Etappe 1 ändern
- `v6/` auf `main` erst nach einer Version mit der Korrektur in `tests/version.mjs`
- Plan Kapitel 5: Die Ringe sind größer als beschrieben (`arbeit/APD-149 0078 Stand 1.1.md`, `… Stand 1.2a.md`)
- `scope` für `menu`, `keyboardlayoutguide`, `measure`
