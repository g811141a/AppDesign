# Lagebild – AppDesign 0043

**Stand 17.12.2026** · erzeugt mit `node werkzeug/lagebild.mjs 0043`

## Versionen

| Teil | Version | Beleg |
|---|---|---|
| Reiselogbuch | **3.69.0**, lädt Fassung **5.12.0** | `index.html`: `APP_VERSION`, `AD_NEEDED` |
| AppDesign | Arbeitsstand **5.12.0** (`AD_VERSION`), neueste Fassung **5.12.0**; `main` = `d4142a8` (Übergabe an AppDesign 0043 (Sitzung 0042: 5.12.0 veröffentli); Pages-Lauf (d4142a8) ‚in_progress‘ | `v5/ui.js`, `fassung/`, `git`, `gh api` |
| Reiselogbuch `main` | `0180fac` (Backlog: P-139/1 als 3.69.1 vorbereitet, mit der nächsten vo) | `git` |
| Zusammenarbeit allgemein | **3.26.0** | Dateikopf |
| `CLAUDE.md` | AppDesign **2.18.0** · Reiselogbuch **3.12.0** | Dateiköpfe |

## Offene Usertests

- ⚠ Offener Usertest Reiselogbuch: | P-139 | 1 | **Reiselogbuch 3.69.0 mit AppDesign 5.12.0 – AD-Beans `highlight`, `longpress`, `liveregion`; Fenster gleitet beim Drehen nicht mehr** (AppDesign APD-135/B-3.3 Schritt 3, APD-167, APD-168, APD-169): P-139/0 Version prüfen, P-139/1 Berühren und langes Drücken einer Kachel (iPad), P-139/2 Smiley entfernen (iPhone), P-139/3 Drehen mit offenem Fenster (iPhone), P-139/4 Feld bei offener Tastatur (iPhone quer); Schritte im CHANGELOG 3.69.0 · **Rückmeldung 17.12.2026 (Sitzung AppDesign 0042):** P-139/0, /2, /3, /4 ok; **P-139/1 nicht ok** – langes Drücken auf die gewählte (blaue) Kachel: mit offenem Kontextmenü wird der kleine Text dunkelgrau und ist auf Blau unlesbar, die Schriftfarbe soll bleiben (Ursache `design.css` `#side .side-row.on small` stärker als `.side-row.current small`, schon in 3.68.0) | nicht ok (/1) |

## Backlog-Spitze

- **AppDesign – Nächste Version:** 2 Punkte bereit. APD-172 Zusammenarbeit 3.27.0 – 0 Nr. 30 Erinnerung auf die Rücksetzzeit · P-139/1 Korrektur: gewählte Kachel behält mit offenem Kontextmenü ihre Farben, mit …
- **AppDesign, Priorität 1:** APD-135 Konsolidierung 3 über alle Repos · APD-136 AD-Beans – allgemeine Elemente gekapselt bauen · APD-149 Framework mit Steuer-Bean · APD-142 Allgemeines aus der App nach AppDesign · APD-147 Schneller prüfen
- **AppDesign, Priorität 2:** APD-139, APD-141, APD-150, APD-155, APD-161, APD-173
- **Reiselogbuch – Nächste Version:** 1 Punkt bereit. P-139/1 Korrektur: gewählte Kachel behält mit offenem Kontextmenü ihre Farben
- **Reiselogbuch, Priorität 2:** RLB-134, RLB-135

## Modell, Aufwand, Autocompact, Nutzungsgrenze

- **Modell:** `claude-opus-5-5` (eingestellt `claude-opus-5-5`)
- **Rückfall:** keiner (kein `model_fallback` in der Sitzungsdatei).
- **Aufwand:** eingestellt hoch (`CLAUDE_EFFORT`), tatsächlich hoch 16 von 16.
- `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
- **Autocompact:** an (`CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` = 80 %); Schwelle: `get_session` liefert diesmal kein `autocompact_state` – nicht belegt (Kontextfenster laut `get_session` 1.000.000 Token).
- **Nutzungsgrenze:** ‚allowed‘ im 5-h-Fenster, Rücksetzung 17.12.2026 20:00 UTC, keine Überziehung (`get_session`, `rate_limit_info`).
- **Modell und Aufwand laut `get_session`:** `claude-opus-5-5`, Aufwand hoch, zuletzt bedient `claude-opus-5-5`.
- **Sitzungskette:** Tiefe 7 von 8 (`get_session`, `lineage`) – 0044 hätte Tiefe 8 = Grenze; Vermutung: ab 0044 startet der Nutzer die nächste Sitzung selbst (neuer Chat mit Starttext).

## Auffälligkeiten

- ⚠ Offener Usertest Reiselogbuch: P-139 ist beantwortet (/0, /2, /3, /4 ok, /1 nicht ok). Die Korrektur von /1 liegt fertig als AppDesign 5.12.1 / Reiselogbuch 3.69.1 auf `vorbereitung-5.12.1` und `vorbereitung-3.69.1` und geht nach deiner Entscheidung aus 0042 mit der nächsten voll geprüften Version hinaus (dann Usertest P-140). Für dich ist damit kein Usertest offen.
- Zusammenarbeit: veröffentlicht 3.26.0; **3.27.0 freigegeben und gilt schon** (0 Nr. 21 Vorprüfungen, 0 Nr. 30 Hilfsagent nur, wenn er sich lohnt), Text auf `vorbereitung-5.12.1`.
- Pages-Lauf von `d4142a8` (nur die Übergabe) lief beim Erzeugen noch.

## Startfrage: Was möchtest du als Nächstes tun?

a) **AppDesign 5.12.0 – APD-147 ‚Schneller prüfen‘ (Empfohlen).** Grund: Der nächste volle Prüflauf nimmt 5.12.1 / 3.69.1 ohnehin mit. APD-147 würde volle Läufe nach kleinen CSS-Änderungen kürzen, und genau das war in 0042 der Anlass für den Aufschub. Vorgeschlagener erster Schritt laut Backlog: messen, wo die Zeit hängt, dann ein Vorschlag mit Möglichkeiten (0 Nr. 25).
b) **5.12.1 / 3.69.1 jetzt allein veröffentlichen** (voller Prüflauf, in 0042 etwa 137 min). Danach Usertest P-140. Das entspricht 0 Nr. 8 ‚Korrekturen sofort‘, du hattest in 0042 aber anders entschieden.
c) **Reiselogbuch 3.69.0 – RLB-135** ‚Gegenproben `PRUEF_V=alt` greifen nicht mehr‘ (Priorität 2), danach RLB-134.
d) Ich schreibe im Chat.
