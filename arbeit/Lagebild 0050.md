# Lagebild – AppDesign 0050

**Stand 19.12.2026** · erzeugt mit `node werkzeug/lagebild.mjs 0050`

## Versionen

| Teil | Version | Beleg |
|---|---|---|
| Reiselogbuch | **3.71.0**, lädt Fassung **5.14.0** | `index.html`: `APP_VERSION`, `AD_NEEDED` |
| AppDesign | Arbeitsstand **5.14.0** (`AD_VERSION`), neueste Fassung **5.14.0**; `main` = `f45bb0e` (Übergabe 0049 → 0050 (Usertest P-142), Bericht 5.14.0); Pages-Lauf (f45bb0e) ‚in_progress‘ | `v5/ui.js`, `fassung/`, `git`, `gh api` |
| Reiselogbuch `main` | `859105f` (Merge vorbereitung-3.71.0: Reiselogbuch 3.71.0) | `git` |
| Zusammenarbeit allgemein | **3.27.0** | Dateikopf |
| `CLAUDE.md` | AppDesign **2.18.0** · Reiselogbuch **3.13.0** | Dateiköpfe |

## Offene Usertests

- ⚠ Offener Usertest Reiselogbuch: | P-142 | 1 | **Reiselogbuch 3.71.0 mit AppDesign 5.14.0 – Menüs, Fenster, Sprechblasen und Meldungen über einen Stapel** (AppDesign APD-149 Schritt 1): P-142/0 Version prüfen, P-142/1 Mehr-Menü der Seitenleiste (iPad), P-142/2 Fenster aus dem Menü (iPad und iPhone), P-142/3 Kontextmenü an einem Reiselogbuch (iPad), P-142/4 Meldung nach dem Teilen (iPad), P-142/5 Messmodus über die Versionszeile (iPhone) – jeweils ‚wie vorher‘; Schritte im CHANGELOG 3.71.0 | prüfen |

## Backlog-Spitze

- **AppDesign – Nächste Version:** Keine Punkte bereit.
- **AppDesign, Priorität 1:** APD-135 Konsolidierung 3 über alle Repos · APD-136 AD-Beans – allgemeine Elemente gekapselt bauen · APD-149 Framework mit Steuer-Bean · APD-142 Allgemeines aus der App nach AppDesign · APD-147 Schneller prüfen
- **AppDesign, Priorität 2:** APD-139, APD-141, APD-155, APD-161, APD-173, APD-174, APD-175
- **Reiselogbuch – Nächste Version:** Keine Punkte bereit.
- **Reiselogbuch, Priorität 2:** RLB-134, RLB-135

## Modell, Aufwand, Autocompact, Nutzungsgrenze

- **Modell:** `claude-opus-5-5` (eingestellt `claude-opus-5-5`)
- **Rückfall:** keiner (kein `model_fallback` in der Sitzungsdatei).
- **Aufwand:** eingestellt hoch (`CLAUDE_EFFORT`), tatsächlich hoch 17 von 17.
- `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
- **Autocompact:** an (`CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` = 92 %); `get_session` liefert diesmal kein `autocompact_state`, nur das Fenster (`context_usage.max_tokens` 400.000). Die Schwelle ist damit nicht belegt – Vermutung: etwa 92 % davon, rund 368.000. Sie liegt in jedem Fall unter der Übergabegrenze von 500.000 (0 Nr. 13). **Empfehlung:** wie im Starttext bei **330.000** übergeben.
- **Nutzungsgrenze (get_session):** Fünf-Stunden-Grenze, Status ‚allowed‘, keine Überziehung, Rücksetzung **19.12.2026 13:40 MEZ**.
- **Kontext jetzt:** 126.544 (`messung.mjs`).

## Auffälligkeiten

- ⚠ Offener Usertest Reiselogbuch: P-142 (3.71.0 / 5.14.0), sechs Testfälle – unten vollständig. (Das Werkzeug schnitt diese Zeile nach dem Doppelpunkt ab.)
- ⚠ Pages-Lauf AppDesign für `f45bb0e` (nur Übergabe und `arbeit/`) noch nicht fertig: zuletzt ‚queued‘. Reiselogbuch `859105f`: ‚success‘. 5.14.0 selbst war laut Bericht 0049 auf beiden Pages ‚success‘.

## Usertest P-142 – Testfälle vollständig (CHANGELOG Reiselogbuch 3.71.0)

Link der App: https://g811141a.github.io/ReiseLogBuch/ – bitte in der **App vom Home-Bildschirm**, zuerst die App ganz schließen und neu öffnen. Für dich sieht die App aus wie vorher.

**P-142/0 – Version prüfen**
1. Auf iPhone und iPad die App ganz schließen (vom unteren Rand nach oben wischen und wegschieben) und mit Netz neu öffnen; steht danach noch die alte Version da, die App noch einmal ganz schließen und neu öffnen.
2. In der Startliste (iPhone) bzw. Seitenleiste (iPad) ‚Reiselogbücher‘ oben auf ‚…‘ (Mehr) tippen.
3. Erwartet auf beiden Geräten: unten grau ‚Reiselogbuch · Version 3.71.0 · erstellt am … · AppDesign 5.14.0‘ und kein Fenster ‚Neue Version wird geladen‘. Automatisch geprüft in `version-regeln`.

**P-142/1 – Mehr-Menü der Seitenleiste (iPad)**
1. iPad quer; in der Seitenleiste ‚Reiselogbücher‘ oben auf ‚…‘ (Mehr) tippen.
2. Erwartet: Das Menü wächst aus der Schaltfläche, ‚…‘ ist blau hinterlegt; der Rest der Seite reagiert nicht.
3. Neben das Menü tippen. Erwartet: Das Menü schrumpft zur Schaltfläche zurück und ist zu, ‚…‘ ist nicht mehr blau hinterlegt. Automatisch geprüft in `ablauf-markierung-menues` (APD-149/S-20) und `hig`.

**P-142/2 – Fenster aus dem Menü (iPad und iPhone)**
1. Ein Reiselogbuch öffnen; oben rechts auf ‚…‘ (Mehr) und dann auf ‚Reiselogbuch einstellen‘ tippen.
2. Erwartet auf beiden Geräten: Das Menü ist zu, das Fenster ist offen, ‚…‘ bleibt blau hinterlegt, solange das Fenster offen ist.
3. Das Fenster mit x schließen. Erwartet: ‚…‘ ist nicht mehr blau hinterlegt. Automatisch geprüft in `ablauf-markierung-menues` (APD-149/S-21).

**P-142/3 – Kontextmenü an einem Reiselogbuch (iPad)**
1. iPad quer; in der Seitenleiste lange auf ein Reiselogbuch drücken und loslassen.
2. Erwartet: Das Kontextmenü steht neben der Kachel, die Kachel ist hervorgehoben; nach dem Loslassen bleibt das Menü an seinem Platz neben der Kachel.
3. Neben das Menü tippen. Erwartet: Menü zu, die Kachel sieht wieder aus wie vorher. Automatisch geprüft in `ablauf-seitenleiste-kontextmenue`.

**P-142/4 – Meldung nach dem Teilen (iPad)**
1. Ein Reiselogbuch öffnen; oben auf Teilen und dann auf ‚HTML‘ tippen; im Teilen-Menü ‚In Dateien sichern‘ wählen und sichern.
2. Erwartet: Die Meldung ‚Ausgabe V…‘ erscheint; die Schaltfläche Teilen bleibt blau hinterlegt, solange die Meldung offen ist.
3. Die Meldung schließen. Erwartet: Teilen ist nicht mehr blau hinterlegt. Automatisch geprüft in `ablauf-markierung-menues` (APD-149/S-22).

**P-142/5 – Messmodus über die Versionszeile (iPhone)**
1. In der Startliste ‚Reiselogbücher‘ oben auf ‚…‘ (Mehr) tippen.
2. Lange auf die graue Zeile ‚Reiselogbuch · Version 3.71.0 …‘ drücken.
3. Erwartet: Das Menü bleibt offen, an der Stelle steht ‚Messung starten‘. Menü schließen, ohne die Messung zu starten. Automatisch geprüft in `ablauf-bausteine`.

## Wackler fürs Backlog (0 Nr. 2, Nr. 24)

Im vollen Prüflauf 5.14.0 / 3.71.0 (Sitzung 0049) wackelte **`ablauf-navigation (Text 53) · webkit`** (Reiselogbuch): unter Last rot (`locator.click` auf `#side .side-row[data-id="a"]`, ‚not visible‘, 30 s), allein grün. Er steht in keinem Backlog-Punkt; `vorbereiten` bricht ab, bis er drinsteht.

- **Vorschlag:** neuer Punkt **APD-176 · Priorität 2 · Wackler `ablauf-navigation (Text 53)` in WebKit** (allgemein, offen), wie APD-173 (Wackler `hig` in WebKit). Inhalt: Name, Teil und Browser, Version 5.14.0 / 3.71.0, Fehlerbild wie oben.
- **So macht es Apple:** entfällt (Prüfwerkzeug, kein Bedienthema).
- **Wirkung (0 Nr. 31):** Qualität – der Wackler bleibt sichtbar und wird später untersucht; Token und Zeit – nur ein Eintrag jetzt.

## Fragen

1. Rückmeldung zu P-142/0 bis /5.
2. Wackler als APD-176 mit Priorität 2 ins Backlog übernehmen?

Danach (laut Übergabe): Fehler aus P-142 zuerst beseitigen, dann **APD-149 Schritt 2** (die App auf `commands`, zusammen mit APD-142).
