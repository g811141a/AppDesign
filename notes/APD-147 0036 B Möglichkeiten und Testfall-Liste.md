# APD-147 B: Möglichkeiten der Umsetzung und Testfall-Liste (AppDesign 0036)

**Stand 10.12.2026** · Entschieden: B Variante a. Wortlaut freigegeben: APD-147/W-6, W-7 (`arbeit/APD-147 0036 B Wortlaut.md`).
Grundlage im Code: `tests/lauf.mjs` (264 Zeilen) startet jede Prüfung als eigenen Node-Prozess (`spawn`, Schlüssel `name:teil|browser`),
`werkzeug/veroeffentlichen.mjs` ruft in `los` `node tests/alle.mjs` auf; Node 22.23.

## Gemeinsam für alle Möglichkeiten

- **Ablage:** `tests/out/gruen.json` im App-Ordner – je Schlüssel Prüfsumme, Version (App und AppDesign) und Zeit. Gilt wie `wackelt.json` nur im
  selben Container.
- **Nur in `los`:** `veroeffentlichen.mjs` gibt `lauf.mjs` einen Schalter mit; `node tests/alle.mjs` bei der Arbeit übernimmt nie etwas.
- **Nie übernommen:** Vorlauf (`doku-regeln`, `version-regeln`, `schnittstelle-regeln` – kurz, liest Doku beider Repos), Gegenproben, Wackler, rote
  Prüfungen, andere Version.
- **Ausgabe:** je übernommener Prüfung eine Zeile ‚= übernommen: … (grün am …)‘, in der Schlusszeile ‚davon N übernommen‘; `los` nennt sie im
  Ergebnis, Claude im Bericht.
- **AD-Bean:** keine, weil nur Werkzeug (`tests/lauf.mjs`, `werkzeug/veroeffentlichen.mjs`) und Zusammenarbeit geändert werden.
- **Voller Prüflauf:** dauert nicht länger (Prüfsummen bilden: Sekunden). Neue Fälle nur im Selbsttest `tests/lauf-selbsttest.mjs` (ohne Browser).

## Möglichkeiten

| | **1. Lesespur** (Empfohlen) | 2. Liste aus den Importen | 3. Grob – alles |
|---|---|---|---|
| **Was in die Prüfsumme kommt** | jede Datei, die der Prozess der Prüfung tatsächlich liest (Importe und Dateizugriffe, aufgezeichnet von einem kleinen Vorlademodul über `--import`), dazu immer: ausgelieferte Dateien der App, `fassung/X.Y.Z/`, `katalog/`, Playwright-Version, Browser-Revision, Teil | Prüfdatei und ihre Importe (aus dem Quelltext gelesen), dazu dasselbe ‚immer‘ | das ganze App-Repo, `fassung/X.Y.Z/`, `katalog/`, Playwright, Browser |
| **Qualität** | am sichersten: auch Dateien, die eine Prüfung ohne Import liest (z. B. Doku), stehen in der Summe | Lücke: liest eine Prüfung eine Datei ohne Import, merkt B deren Änderung nicht | sicher für das App-Repo; liest eine Prüfung andere AppDesign-Dateien, fehlen sie |
| **Wann es spart** | nach Wacklern oder Abbruch fast alles; nach einer Korrektur in einer Prüfdatei nur diese neu (4.70.1: ≈ 4 statt 52 min – Vermutung) | wie 1 | nur, wenn sich gar nichts geändert hat (Wackler, Abbruch); jede Korrektur, auch in einer Prüfdatei, lässt alles neu laufen |
| **Token** | mittel: Vorlademodul, Ablage, Selbsttest | mittel | wenig |
| **Einbau** | `lauf.mjs` (Vorlademodul, Prüfsumme, Ablage, Übernahme), `veroeffentlichen.mjs` (Schalter), Selbsttest | ebenso, statt Vorlademodul ein Import-Leser | `lauf.mjs`, `veroeffentlichen.mjs`, Selbsttest |
| **Neue Testfälle (automatisch)** | 15 im Selbsttest + 1 in `veroeffentlichen-selbsttest` | etwa 13 + 1 (Schätzung) | etwa 11 + 1 (Schätzung) |
| **Voller Prüflauf länger** | nein | nein | nein |

**Empfehlung 1:** gleich sicher wie 3, spart aber auch nach einer Korrektur an einer Prüfung – gerade dieser Fall war bei 4.70.1 der teuerste.

## Testfall-Liste (automatisch) zu Möglichkeit 1 – alle im Selbsttest `tests/lauf-selbsttest.mjs` mit Schein-Tests

| Nr. | Fall | Erwartet |
|---|---|---|
| APD-147/T-13 | Prüfung grün beim ersten Versuch, zweiter Lauf mit Schalter, nichts geändert | startet nicht, ‚= übernommen‘, Schlusszeile ‚davon 1 übernommen‘ |
| APD-147/T-14 | Prüfdatei geändert | läuft neu |
| APD-147/T-15 | ein importiertes Hilfsmodul geändert | läuft neu |
| APD-147/T-16 | eine Datei geändert, die die Prüfung nur liest (`readFileSync`) | läuft neu |
| APD-147/T-17 | ausgelieferte Datei der App (`index.html`) geändert | alle Prüfungen laufen neu |
| APD-147/T-18 | Datei in `fassung/X.Y.Z/` oder `katalog/` geändert | läuft neu |
| APD-147/T-19 | Playwright-Version oder Browser-Revision anders | läuft neu |
| APD-147/T-20 | andere Version (App oder AppDesign), Prüfsumme sonst gleich | läuft neu |
| APD-147/T-21 | Wackler im ersten Lauf (rot unter Last, allein grün) | läuft im zweiten Lauf neu |
| APD-147/T-22 | rote Prüfung im ersten Lauf | läuft neu |
| APD-147/T-23 | Vorlauf | läuft immer |
| APD-147/T-24 | ohne Schalter (`node tests/alle.mjs` bei der Arbeit) | nichts übernommen, `gruen.json` trotzdem geschrieben |
| APD-147/T-25 | `--gegenprobe …` | nie übernommen, `gruen.json` unverändert |
| APD-147/T-26 | zwei Teile einer Prüfung: Teil A grün, Teil B rot | nur Teil B läuft neu |
| APD-147/T-27 | Abbruch mitten im Lauf (Prozess beendet), Neustart | was vor dem Abbruch grün war, wird übernommen |

- **Gegenprobe:** Selbsttest mit abgeschalteter Lesespur – APD-147/T-15 und T-16 müssen rot werden.
- **`veroeffentlichen.mjs`:** `los` gibt den Schalter mit und nennt ‚N übernommen‘ – ein Fall im Selbsttest `werkzeug/veroeffentlichen-selbsttest.mjs`
  (APD-147/T-28).
- **Testfälle (User):** keine – nur Werkzeug; /0 ‚Version prüfen‘ wie immer.

## Danach

Bau-Frage mit Möglichkeit, Stufe und Version (0 Nr. 21); den Bau übernimmt ein Hilfsagent (0 Nr. 30, Opus 5.5, Aufwand hoch, 2-h-Erinnerung).
