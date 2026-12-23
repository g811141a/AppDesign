# Stufe 4 – Stand (Sitzung AppDesign 0063)

**Zweig:** `bau-0063-stufe4` in AppDesign und ReiseLogBuch, setzt auf `bau-0063-field` auf. Texte: `arbeit/APD-149 Stufe 4 0063 Textentwurf.md`.

## Fertig

- `textview`, `decimal`, `datepicker` und `dateformatter` mit Katalogseite, das Reiselogbuch ist umgestellt.
- ‚Ein getippter Punkt gilt als Komma‘ steht in einem eigenen Commit (nur AppDesign).

## Geprüft

| Was | Chromium | WebKit |
|---|---|---|
| APD-149/S-83, APD-149/S-84 (`textview`) | grün | grün |
| APD-149/S-70 bis APD-149/S-74, APD-149/S-77 (`decimal`) | grün | grün |
| APD-149/S-78 (`datepicker`), APD-149/S-80 (`dateformatter`) | grün | grün |
| Gegenproben `katalog:rollenVergessen`, `katalog:cursorEnde`, `katalog:utcTag` | rot, wie verlangt | nicht gelaufen |
| APD-149/S-75 gegen den Stand davor | rot, wie verlangt | nicht gelaufen |
| APD-149/S-82 gegen den Stand davor | rot, wie verlangt | läuft nur einmal |
| `ablauf-gesamt`, `ablauf-einstellen`, `ablauf-abgleich`, `ablauf-suche-tabelle`, `ablauf-preis-km`, `backup-regeln` | grün | grün |
| `ablauf-feld-cursor`, `ablauf-feld-rollen`, `ablauf-feld-tastatur` (APD-149/S-85) | grün | grün |
| Voller Prüflauf in der Wegwerfkopie, mit dem freigegebenen Wortlaut | 101 von 102 Läufen grün | 101 von 102 Läufen grün |

Rot war im vollen Prüflauf in beiden Browsern nur `bean-katalog`, und dort nur `quicklook`, wie im Ausgangsstand (`arbeit/APD-136 field 0063 Stand.md`).

**Nach dem vollen Prüflauf zusammengeführt:** `vorbereitung-5.17.0` (9f3d953) und `vorbereitung-3.74.0` (c86d331). Damit kommen die berichtigte Prüfung für `quicklook` und APD-142/T-46 bis APD-142/T-50. Am Kilometerfeld gab es einen Konflikt, dort bleibt `decimal`. `v5/` ist dabei gleich geblieben. Danach gelaufen:

| Was | Chromium | WebKit |
|---|---|---|
| `bean-katalog` mit allen AD-Beans, auch `quicklook` | grün | grün |
| `ablauf-preis-km` mit APD-142/T-41 bis APD-142/T-50, `ablauf-suche-tabelle` | grün | grün |
| `doku-regeln`, `schnittstelle-regeln`, `version-regeln` | grün | laufen nur einmal |

Ein zweiter voller Prüflauf mit dem zusammengeführten Stand ist nicht gelaufen.

## Auffällig

- **APD-149/S-82 sucht `padStart(2`, nicht jedes `padStart`.** Das Reiselogbuch füllt damit noch die Nummer der Ausgabe auf (‚V001‘), das ist kein Datum.
- **Text 53 am iPhone hoch:** Ab 100.000,00 € ist die Zahl breiter als die Seite und rollt im Feld. Vorher ragte das ganze Feld über den Rand. Solange der Cursor im Feld steht, fehlen auch bei 4.850,00 €
  12 px.
- **Datum mit Wochentag und Jahr** (‚Do, 05.03.2026‘, Fensterkopf am iPhone und Abgleichbericht) hat keine eigene Form. Es entsteht aus `weekday` und dem Jahr.
- **`doku-regeln`** ist erst mit den Zeilen aus dem freigegebenen Wortlaut grün.
