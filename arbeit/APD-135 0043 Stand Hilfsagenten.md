# APD-135 0043 – Stand Hilfsagent Nachweis-Tabelle Baustein-Anteil

Stand: 17.12.2026 (Sitzung AppDesign 0043, Hilfsagent)

## Erledigt

- Backlog-Eintrag APD-135 gelesen
- Regeln gelesen (Zusammenarbeit 0 Nr. 1, 2, 25, 30, 31), Arbeitsdateien zu B-3.3 Schritt 1 bis 3 (CHANGELOG 4.65.0, 4.69.0, 5.12.0, `arbeit/0149 …`, `arbeit/APD-135 0041 … Zuschnitt Beans.md`), `arbeit/APD-147 0035 Zählung.md`, `arbeit/APD-147 0036 Entscheidung B E Ausmustern.md`
- Aufrufstellen erfasst: `regeln-ablauf`, `ablauf-bedienung`, `ablauf-beruehren`, `ablauf-smiley-leiste`, `ablauf-feld-cursor`, `kontextmenue-regeln`, `ablauf-backup-kachel` (B19, B20), `ablauf-zuletzt-geloescht` (Ansage); Prüfseite (`menue`, `sprechblase`, `fenster`, `felder`) und Katalog (`highlight`, `longpress`, `liveregion`) gelesen
- Befund: `ablauf-bedienung` ist Ziel der Gegenprobe `--gegenprobe bedienung` (22 Fälle `GEGENPROBEN_BEDIENUNG`, `pruefe.mjs`)

- Nachweis-Tabelle geschrieben: `arbeit/APD-135 0043 Baustein-Anteil Nachweis-Tabelle.md` (44 Aufrufstellen, Möglichkeiten a/b/c, Empfehlung b, Testfall-Liste APD-135/T-14, T-17 bis T-32)

## Gerade dran

- nichts – Auftrag fertig, Bericht an die Hauptsitzung

## Nächste Schritte

1. Hauptsitzung: Entscheidung des Nutzers (a, b oder c), danach Umsetzung durch einen Hilfsagenten (Abschnitt 8 der Nachweis-Tabelle)

## Prüfungen mit Ergebnis

- Zeitmessung je Aufruf (Chromium, Lade-Hook über `node --import` im Notizordner, Repos unverändert), alle grün: `regeln-ablauf` 232 s, `ablauf-beruehren` 128 s, `kontextmenue-regeln` 184 s, `ablauf-bedienung` 66 s, `ablauf-feld-cursor` 120 s, `ablauf-smiley-leiste` 117 s, `ablauf-backup-kachel` 207 s (Dateizeit; Summen je Aufrufstelle in der Nachweis-Tabelle)
- `doku-regeln` (Reiselogbuch, Chromium): alles in Ordnung
