# APD-135 Schritt 4 Rest – Bau-Frage (AppDesign 0045)

**Stand 18.12.2026** · Wortlaut ganz freigegeben (`arbeit/APD-135 0045 Schritt 4 Wortlaut Beans.md`, mit Nachtrag Abschnitt 6). Im Backlog bei APD-135 als bereit vermerkt. Unter ‚0. Nächste Version‘ steht der Punkt nicht, siehe Abschnitt 1b.

## 1b. Zweiter Fund: Schritt eines Themas lässt sich nicht unter ‚0.‘ eintragen

- **Belegt:** Ich hatte ‚APD-135‘ unter ‚0.‘ eingetragen und hochgeladen (`f34c02f`). Danach meldete `doku-regeln` **APD-158/T-1**: APD-135 steht zweimal in der Ausgabe von `backlog.mjs` (in 0. und 2.). Mit ‚APD-135/B-3.3‘ meldete es **APD-158/T-4**: `node werkzeug/backlog.mjs APD-135/B-3.3` gibt nichts aus. Das Werkzeug nimmt beim Einzelabruf nur `APD-n` (Zeile 120). Das war der Hinweis ‚keine Schrägstrich-Nummern als erster Eintrag unter 0.‘ aus UEBERGABE 0044.
- **Behoben für jetzt:** ‚0.‘ wieder leer, der Vermerk ‚bereit‘ steht bei APD-135. `doku-regeln`: alles in Ordnung. Das geht mit diesem Commit hoch. Bis dahin war `main` kurz mit einem Doku-Fehler oben.
- **Vorschlag, neuer Backlog-Punkt (Priorität 2):** `backlog.mjs` gibt beim Einzelabruf auch Nummern wie `APD-135/B-3.3` aus, die Zeile aus ‚0.‘. Dann kann ein Schritt eines offenen Themas unter ‚0.‘ stehen. Gegenprobe über APD-158/T-5 bzw. T-4.

## 1. Warum ‚Kontext: Fehler‘? (deine Frage)

- **Ursache (belegt):** `werkzeug/messung.mjs` liest die Sitzungsdatei `/root/.claude/projects/…/<Sitzungskennung>.jsonl` (Zeile 16 und 20–25). Diesen Ordner gibt es in dieser Umgebung nicht. Auf der Platte liegt auch sonst keine `.jsonl` der Sitzung, obwohl die Kennung `CLAUDE_CODE_SESSION_ID` gesetzt ist. Diese Sitzung läuft in der Claude-App mit Arbeitsbereich in der Cloud, nicht als Claude-Code-Sitzung. Hier wird kein Protokoll auf die Platte geschrieben, und das Werkzeug `get_session` fehlt ebenfalls.
- **Folge:** Der Kontextstand ist in dieser Sitzung **nicht messbar**, auch Modell und Aufwand nicht (`lagebild.mjs` liest dieselbe Datei). Die Grenze für die Übergabe (500.000, 0 Nr. 13) kann ich nicht überwachen. Es bleibt nur das automatische Zusammenfassen (laut Umgebung bei 80 %).
- **Fehlverhalten des Werkzeugs (0 Nr. 1):** Das Werkzeug meldet richtig einen Fehler und schätzt nicht. Es sagt aber nicht, dass die Umgebung keine Sitzungsdatei schreibt.
- **Vorschlag, neuer Backlog-Punkt (Priorität 2):** `messung.mjs` und `lagebild.mjs` erkennen diese Umgebung (Kennung gesetzt, kein Ordner `projects`) und melden ‚in dieser Umgebung nicht messbar – Übergabe nach dem Thema, Grenze nicht überwacht‘. Dazu prüfen, ob es eine andere Quelle gibt. Gegenprobe: fehlender Ordner → genau diese Meldung.
- **Bis dahin:** Ich setze weiter ‚(Kontext: Fehler – keine Sitzungsdaten gefunden)‘ in die Fenster (2.2). Die Übergabe schlage ich nach dem Thema vor (0 Nr. 13).

## 2. Bau-Frage (0 Nr. 21)

**Soll ich Version AppDesign 5.13.0 / Reiselogbuch 3.70.0 mit APD-135 Schritt 4 Rest erstellen (Prüflauf Stufe voll)?**

- **Nummern:** voraussichtlich, `vorbereiten` legt sie fest. Neue Beans ergeben eine Nebenversion, wie bei 5.12.0 / 3.69.0.
- **Inhalt:**
  - AD-Beans `appearance` und `segmentedcontrol`.
  - `data-theme` wird zu `ad-appearance-light` / `ad-appearance-dark`.
  - Gegenprobe für `setHtml`.
  - Reiselogbuch: 6 Aufrufe, 1 CSS-Zeile, `AD.appearance.on('change', render)`.
  - Testfälle APD-135/T-33 bis T-46.
- **Stufe voll**, weil sich `v5/` und `tests/` ändern.
- **Wer setzt um (0 Nr. 30):** ein Hilfsagent (Opus 5.5, Aufwand hoch), einzeln.
  - Grund: viel mehr als 3 Dateien (`v5/ui.js`, `v5/design.css`, 2 Katalog-Dateien, `katalog/index.html`, `vorlage/index.html`, `tests/katalog.mjs`, `tests/schnittstelle.mjs`, `tests/pruefseite.mjs`, `tests/start.mjs`, `tests/pruefe.mjs`, Designrichtlinie, App) und deutlich über 30 min.
  - Er sichert Stand-Datei, Commit und Push nach jedem Teilschritt. Erinnerungen alle 2 h.
  - Ich schreibe CHANGELOG, Backlog und Versionsgeschichten und starte `los`.
- **Dauer (Schätzung, nicht gemessen):** Umsetzung 2–3 h, voller Prüflauf rund 130 min (`CLAUDE.md`).
- **RLB-136** ist im Reiselogbuch bereit. Nach 0 Nr. 8 käme der Punkt mit. Nach deiner Vereinbarung sind die RLB-Themen zurückgestellt. **Empfehlung: ohne RLB-136.**

## 3. Vorprüfungen vor `los` (0 Nr. 21)

- **a) voll (Empfohlen), Schätzung 40–60 min:**
  - Die neuen Prüfungen werden rot gegen 5.12.1.
  - Nach der Änderung laufen `bean-katalog`, `schnittstelle-regeln`, Teil `suche`, `start`, `ablauf-kapsel-pfeile`, `ablauf-glas` und `ablauf-smiley-leiste` in Chromium und WebKit.
  - Dazu die Gegenproben `katalog`, `pruefseite:setHtml` und `schnittstelle`.
  - Grund: Der erste volle Prüflauf von 5.12.0 (Schritt 3) war rot (`arbeit/APD-135 0041 Prüflauf 5.12.0 rot.md`). Ein roter Lauf kostet rund 130 min neu.
- **b) knapp, Schätzung 10–15 min:** nur rot gegen 5.12.1, ein Browser.
- **c) keine:** Der volle Prüflauf zeigt alles, aber erst nach rund 130 min.
- **`hig`** läuft erst im vollen Prüflauf (laut Zählung 0035 die längste Prüfung).

Nächste Version: AppDesign 1 Punkt bereit (APD-135 Schritt 4 Rest), Reiselogbuch 1 Punkt bereit (RLB-136, zurückgestellt) · Offen im Backlog: APD-135 (B-3.4, B-5), APD-136, APD-142, APD-147, APD-149 (Priorität 1).
