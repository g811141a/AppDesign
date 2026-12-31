# Lagebild – AppDesign 0053

**Stand 20.12.2026** · erzeugt mit `node werkzeug/lagebild.mjs 0053`

## Versionen

| Teil | Version | Beleg |
|---|---|---|
| Reiselogbuch | **3.72.0**, lädt Fassung **5.15.0** | `index.html`: `APP_VERSION`, `AD_NEEDED` |
| AppDesign | Arbeitsstand **5.15.0** (`AD_VERSION`), neueste Fassung **5.15.0**; `main` = `c0295ef` (Übergabe 0052 → 0053 (Bau 5.15.0)); Pages-Lauf (c0295ef) ‚success‘ | `v5/ui.js`, `fassung/`, `git`, `gh api` |
| Reiselogbuch `main` | `6a1f658` (Backlog: RLB-137 entschieden – mit AppDesign APD-149 Schritt) | `git` |
| Zusammenarbeit allgemein | **3.28.0** | Dateikopf |
| `CLAUDE.md` | AppDesign **2.18.0** · Reiselogbuch **3.13.0** | Dateiköpfe |

## Offene Usertests

- ⚠ Offener Usertest Reiselogbuch: | P-142 | 1 | **Reiselogbuch 3.71.0 mit AppDesign 5.14.0 – Menüs, Fenster, Sprechblasen und Meldungen über einen Stapel** (AppDesign APD-149 Schritt 1): P-142/0 Version prüfen, P-142/1 Mehr-Menü der Seitenleiste (iPad), P-142/2 Fenster aus dem Menü (iPad und iPhone), P-142/3 Kontextmenü an einem Reiselogbuch (iPad), P-142/4 Meldung nach dem Teilen (iPad), P-142/5 Messmodus über die Versionszeile (iPhone) – jeweils ‚wie vorher‘; Schritte im CHANGELOG 3.71.0. **Rückmeldung (19.12.2026, Sitzung AppDesign 0050): /0 bis /3 und /5 ok, /4 nicht ok** – Teilen während des Teilen-Menüs nicht blau → RLB-137 | prüfen |

## Backlog-Spitze

- **AppDesign – Nächste Version:** 5 Punkte bereit. APD-149 Framework mit Steuer-Bean · APD-179 Vorarbeit und selbständige Übergabe · APD-177 Zusammenarbeit 0 Nr. 25: vor den Möglichkeiten im Bean-Katalog nachsehen · APD-178 `ALTE_NAMEN` in `tests/schnittstelle.mjs` nennt veraltete Ziele · APD-180 Zusammenarbeit 0 Nr. 30: Erinnerung auf die Rücksetzzeit der Nutzungsgrenze immer
- **AppDesign, Priorität 1:** APD-135 Konsolidierung 3 über alle Repos · APD-136 AD-Beans – allgemeine Elemente gekapselt bauen · APD-142 Allgemeines aus der App nach AppDesign · APD-147 Schneller prüfen
- **AppDesign, Priorität 2:** APD-139, APD-141, APD-155, APD-161, APD-173, APD-174, APD-175
- **Reiselogbuch – Nächste Version:** 1 Punkt bereit. RLB-137 P-142/4: Teilen ist nicht blau, solange das Teilen-Menü des Systems offen ist
- **Reiselogbuch, Priorität 2:** RLB-134, RLB-135

## Modell, Aufwand, Autocompact, Nutzungsgrenze

- **Modell:** `claude-opus-5-5` (eingestellt `claude-opus-5-5`)
- **Rückfall:** keiner (kein `model_fallback` in der Sitzungsdatei).
- **Aufwand:** eingestellt hoch (`CLAUDE_EFFORT`), tatsächlich hoch 18 von 18.
- `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
- **Autocompact:** an (`CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` = 92 %), Fenster 400.000 (`get_session` `context_usage.max_tokens`) → Arbeitsgrenze **331.200** (`messung.mjs`).
- **Nutzungsgrenze (get_session):** Sieben-Tage-Grenze, ‚allowed_warning‘, Rücksetzung **24.12.2026 08:00 MEZ**.
- **Sitzungskette:** `lineage depth 7, limit 8` – die nächste selbst gestartete Sitzung (0054) ist die letzte mögliche.

## Auffälligkeiten

- ⚠ Offener Usertest Reiselogbuch:

## Offene Frage (0 Nr. 29) – Wortlaut APD-179 in 0 Nr. 25

In Zusammenarbeit 3.28.0 (Zweig `vorbereitung-5.15.0`) weicht eine Stelle vom freigegebenen Wortlaut ab, weil `checkCollab` (doku-regeln) sonst rot ist: eine ‚Antwortzeile‘ darf nur zusammen mit ‚mehr als 4 Fragen‘ stehen (0 Nr. 7). Sinn gleich.

- **Freigegeben (0051/0052):** … dann ein Fenster (bis 4 Fragen, sonst Antwortzeile, 2.1) – …
- **Jetzt in 3.28.0:** … dann ein Fenster (bis 4 Fragen; bei mehr als 4 Fragen die Antwortzeile, 2.1) – …

**Empfehlung: Ja** – sonst ist `doku-regeln` rot und `los` bricht im Vorlauf ab.

## Stand der Arbeit (0053)

- Gegenprobe schnittstelle: alle 11 Läufe rot mit passender Meldung (wie verlangt) ✓
- Gegenproben katalog und pruefseite laufen.
- Gegenprobenstelle `pruefseite:tauschVergessen` an den neuen Code von `refresh` in `v5/ui.js` angepasst (war 0-mal im Arbeitsstand, `doku-regeln` rot).
- Danach: CHANGELOG beider Repos mit Testfällen P-143, `fassung`, `stufe`, `los --app reiselogbuch` (voll), Bericht.
