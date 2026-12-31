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

## Hilfsagent 2 (Bau, 0043)

Auftrag: APD-135/B-3.3 Möglichkeit b (reine Doppelungen streichen) und APD-135/T-14 umsetzen, prüfen, committen, pushen – kein Veröffentlichen. Zweige: AppDesign
`vorbereitung-5.12.1` (auf `bb2631a` von Hilfsagent 1), Reiselogbuch `vorbereitung-3.69.1`.

### Erledigt

- Nachweis-Tabelle, Stand-Datei, Backlog APD-135, `arbeit/0043 Vorschlag 2 Prüfung alte CSS-Klassen.md` gelesen
- Dauer vorher (Chromium, je ein Lauf, alle grün, Stand `2419104`): `regeln-ablauf` 229 s, `ablauf-beruehren` 130 s, `kontextmenue-regeln` 183 s
- Reiselogbuch umgesetzt: `tests/regeln-ablauf.mjs` (Zeile 57 gestrichen, 56, 59, 61, 85, 86, 90, 92, 95, 98, 107 nur noch iPad quer), `tests/ablauf-beruehren.mjs`
  (Kopfzeile und Tage, Seitenleiste, ‚Nach oben‘, gesperrte Schaltfläche, Vorschlag außerhalb der Leisten nur noch dunkel), `tests/kontextmenue-regeln.mjs`
  (ohne 3 Einträge), `tests/README.md`
- AppDesign umgesetzt: `tests/katalog.mjs` (neue Gegenprobe `katalog:gesperrt` APD-135/T-24; `katalog:beruehren` verlangt APD-135/T-2 und APD-135/T-3),
  `tests/schnittstelle.mjs` (APD-135/T-14: `ALTE_KLASSEN`, `alteKlassen`, Gegenprobe `alteKlasse`), `tests/README.md`; `veroeffentlichen.mjs fassung`
- Abweichungen von der Nachweis-Tabelle: in `ablauf-beruehren` sind die Zeilennummern verschoben (P-139/1 kam dazu): 47 → 49, 50 → 52, 54 → 69, 67 → 82, 74 → 89;
  in `regeln-ablauf` stimmen die Zeilen. Die Grundregeln-Schritte nach den gestrichenen Fällen (‚nach dem ⓧ …‘) entfallen in iPhone hoch mit.

- Commits: AppDesign `864a117`, Reiselogbuch `9e9bf10` (gepusht)
- Geprüft (Ergebnisse unten): die 3 App-Dateien, `bean-katalog`, `schnittstelle-regeln` grün in Chromium und WebKit; Gegenproben APD-135/T-14, APD-135/T-17
  bis APD-135/T-25 rot in beiden Browsern mit der erwarteten Meldung
- Abweichung APD-135/T-25: `pruefseite:listeRueckt` wird im Teil `menue` nur in iPhone quer rot, nicht in allen 4 Ansichten. Gegenprobe dazu: dieselbe
  eingeschleuste Stelle gegen den alten Fall der App mit 3 Einträgen (Kopie von `kontextmenue-regeln` vor dem Streichen, nur 3 Einträge, im Notizordner gelöscht)
  wird ebenfalls nur in iPhone quer rot (8 Meldungen, Chromium und WebKit) – die Prüfseite deckt also genau das ab, was der gestrichene Fall fand

- Gegenprobe APD-135/T-27 (`node tests/alle.mjs --gegenprobe bedienung`, 44 Läufe): 21 von 22 Fällen rot mit passender Meldung in Chromium und WebKit
  (darunter `beschreibung`, APD-135/T-17); **`esc` (K1) meldet die Gegenprobe nicht** – in beiden Browsern bricht `ablauf-bedienung` vorher ab
  (‚Mehr-Menü der Seitenleiste offen: page.click: Timeout 30000ms‘): Zeile 35 schließt das Mehr-Menü mit Esc, mit dem eingeschleusten Fehler bleibt es offen und
  seine Ebene fängt den Klick auf `#sideMore` in Zeile 36. **Schon auf `main` so** (Reiselogbuch `origin/main` mit Fassung 5.12.0 in einem Arbeitsbaum im
  Notizordner, danach entfernt: derselbe Abbruch) – nicht durch APD-135/B-3.3 oder APD-147/M-3; `ablauf-bedienung` ist unverändert. Offen, Entscheidung
  der Hauptsitzung bzw. des Nutzers.
- `doku-regeln` (Reiselogbuch): alles in Ordnung

### Gerade dran

- nichts – Bericht an die Hauptsitzung

### Offen

- Gegenprobe `bedienung:esc` prüft nichts (siehe oben, schon auf `main`)
- Gegenprobe für Leerzeichen im Suchfeld gibt es weiterhin nicht (APD-135/T-22: das Suchfeld bleibt in `regeln-ablauf` iPad quer)
- Voller Prüflauf (APD-135/T-26) mit `los` durch die Hauptsitzung

### Prüfungen mit Ergebnis

- `node tests/schnittstelle.mjs ../ReiseLogBuch` (ohne Browser): alles in Ordnung; mit `PRUEF_GEGENPROBE=schnittstelle:alteKlasse` rot mit
  ‚R-1.14 APD-135/T-14 index.html Z. 147: alte Klasse .tippziel (Selektor)‘
- Dauer nachher (Chromium, je ein Lauf, 3 gleichzeitig wie vorher): `regeln-ablauf` 165 s (−64 s), `ablauf-beruehren` 90 s (−40 s), `kontextmenue-regeln` 158 s
  (−25 s); zusammen −129 s (Nachweis-Tabelle geschätzt −122,8 s). WebKit nachher: 168 s, 91 s, 164 s (vorher nicht gemessen)
- grün in Chromium und WebKit: `regeln-ablauf`, `ablauf-beruehren`, `kontextmenue-regeln`, `bean-katalog` (175 s / 182 s), `schnittstelle-regeln`
- Gegenproben (direkt mit `PRUEF_GEGENPROBE`, je Browser ein Lauf, alle rot mit dem Zeichen der Gegenprobe):
  `schnittstelle:alteKlasse` (APD-135/T-14), `pruefseite:ohneInvalid` (APD-135/T-17), `pruefseite:haekchenGrau` (APD-135/T-18, alle 4 Ansichten),
  `pruefseite:enterBleibt` (APD-135/T-19), `pruefseite:keinX` (APD-135/T-20), `pruefseite:kleinAmAnfang` (APD-135/T-21), `pruefseite:doppelLeer` (APD-135/T-22)
  – Teil `felder` je rot in iPad quer und iPhone hoch; `katalog:beruehren` (APD-135/T-23: APD-135/T-2 und APD-135/T-3 rot), `katalog:gesperrt` (APD-135/T-24:
  nur APD-135/T-4 rot), `pruefseite:listeRueckt` (APD-135/T-25, nur iPhone quer, siehe oben)
- Hinweis: während der Gegenproben der Prüfseite meldete der Proxy 6 abgewiesene Verbindungen zu `pruefseite.test` – die Läufe waren rot mit dem
  erwarteten Zeichen, die Meldungen betreffen keine Prüfung
