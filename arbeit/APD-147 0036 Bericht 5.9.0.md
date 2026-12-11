# Bericht AppDesign 5.9.0 – APD-147 B (Sitzung AppDesign 0036)

**Veröffentlicht:** AppDesign 5.9.0 · Designrichtlinie 5.9.0 · Zusammenarbeit 3.25.0, Commit `f9c8ce9` auf `main`, Pages-Lauf
‚success‘ (78 s). Reiselogbuch bleibt auf 3.66.0 mit Fassung 5.8.0. Kein Usertest, weil es keine neue App-Version gibt.

## Was geändert ist

- **`tests/read-trace.mjs` (neu):** Vorlademodul über `--import`. Es schreibt jede Datei auf, die der Prozess einer Prüfung liest
  (Module und Dateien), und bildet daraus die Lesespur.
- **`tests/lauf.mjs`:** bildet je Lauf eine Prüfsumme aus Lesespur, ausgelieferten Dateien der App, Fassung, `katalog/`, Playwright,
  Browser-Revision und Teil, und legt sie in `tests/out/gruen.json` ab. Mit `--gruen-uebernehmen` übernimmt es grüne Ergebnisse
  derselben Version, wenn die Prüfsumme gleich ist. Wackler, rote Läufe, Vorlauf und Gegenproben laufen immer neu. Die Ausgabe
  zeigt ‚= übernommen: …‘ und ‚davon N übernommen‘, dazu entsteht `tests/out/uebernommen.json`.
- **`werkzeug/veroeffentlichen.mjs`:** `los` gibt den Schalter weiter. Beim Probe-Prüflauf wird die `gruen.json` der Kopie als
  `tests/out/gruen-probe.json` im App-Repo gesichert und in die nächste Kopie gelegt. Das hat der Hilfsagent über den Auftrag hinaus
  ergänzt, weil sonst ein Probe-Prüflauf nie etwas übernehmen könnte.
- **Korrektur, während des Baus gefunden:** Nach einem Abbruch hat `los` die liegengebliebene Kopie gelöscht, ohne ihre grünen
  Ergebnisse zu sichern. Jetzt sichert es zuerst und löscht dann.
- **Selbsttests:** `lauf-selbsttest` APD-147/T-13 bis T-27, dazu eine Gegenprobe ohne Lesespur (`PRUEF_LESESPUR_AUS=1`).
  `veroeffentlichen-selbsttest` APD-147/T-28 mit dem neuen Fall ‚nach Abbruch‘. APD-128/M-16 ist angepasst.
- **Zusammenarbeit 3.25.0:** 0 Nr. 2 ‚Grüne Ergebnisse gelten weiter‘ (APD-147/W-6), Prüfung `lauf.mjs` mit Gegenprobe (W-7).
- **Texte:** CHANGELOG 5.9.0, Backlog (APD-147 erledigt-Zeile), Versionsgeschichten.

## Ergebnis des Prüflaufs

| | |
|---|---|
| Selbsttest AppDesign | `lauf-selbsttest` alles in Ordnung · `veroeffentlichen-selbsttest` alle Fälle grün |
| 1. `los` | abgebrochen beim Neustart des Containers, mitten im Probe-Prüflauf; bis dahin 89 Läufe grün |
| 2. `los` | **alle 202 Läufe grün in 69:34 – davon 89 übernommen**, 1 Wackler |
| Wackler | `ablauf-fenster (Text 53) · webkit` (Reiselogbuch, Probe): rot unter Last, allein grün |

**B wirkt im echten Fall:** Der zweite Start hat 89 grüne Ergebnisse übernommen und nur 113 Läufe neu laufen lassen. Ohne die
Korrektur aus diesem Bau wären die 89 verloren gewesen.

## Lücke im Werkzeug, gefunden und behoben

- **Was:** Nach einem Abbruch hat `createProbe` die alte Kopie mit `removeProbe` gelöscht, ohne vorher `keepProbeGreen` aufzurufen.
- **Warum die Prüfungen sie nicht gefunden haben:** APD-147/T-27 prüft die Übernahme nur in `lauf.mjs`, und T-28 nur die normale
  Folge von grünem Probe-Lauf und nächster Kopie. Den Fall ‚Kopie liegt nach einem Abbruch noch da‘ hat kein Testfall abgedeckt.
- **Behoben:** `keepProbeGreen(a); removeProbe(a);` in `createProbe`. Neuer Testfall ‚APD-147/T-28 nach Abbruch‘. Gegenprobe ohne
  die Korrektur: rot (‚in der neuen Kopie null‘). Mit der Korrektur: grün.

## Wackler (Meldepflicht 0 Nr. 2)

`ablauf-fenster (Text 53) · webkit`, Ausgabe unter Last:
> iPhone quer hell · Text 53 · Tageserfassung, langer Inhalt: R-4.5 APD-151/M-8 `#fPlace` steht bei offener Tastatur −4 px unter dem
> oberen Rand des Inhalts statt 25 px – es passt nicht ganz darüber (39–131 px, Tastatur ab 117 px)

Allein war der Lauf grün. Zu genau dieser Prüfung gibt es noch keinen Backlog-Punkt. Verwandt ist APD-161, ein anderer Fall
(Feldwechsel in `ablauf-feld-rollen`). Ausgabe: `ReiseLogBuch/tests/out/wackelt-ablauf-fenster-Text_53-webkit.txt`.
**Vorschlag:** neuer Punkt APD-169, Priorität 2, allgemein (Prüfungen) – wie APD-167. Bis er eingetragen ist, bricht `vorbereiten`
ab (APD-147 M-2).

## Aufgeräumt

Der lokale Zweig `vorbereitung-5.9.0` ist gelöscht. Auf GitHub bleibt er stehen, weil Löschen aus der Cloud nicht geht (403).

## Nächste Schritte

- Die Übergabe ist fällig (messung: ‚⚠ Übergabe fällig‘). Ich schreibe `UEBERGABE.md` für AppDesign 0037 mit dem Starttext.
- Danach im Backlog: E erst nach B entscheiden (B Variante b, über Versionen hinweg), das Ausmustern neu bewerten, APD-142
  Schritt 3 `scrollanchor` (Priorität 1).
- Die echte Seite (github.io) prüfst du mit /0 ‚Version prüfen‘. Diese Umgebung kann github.io nicht erreichen.
