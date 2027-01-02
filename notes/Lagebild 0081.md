# Lagebild – AppDesign 0081

**Stand 31.12.2026** · erzeugt mit `node tools/lagebild.mjs 0081`

## Versionen

| Teil | Version | Beleg |
|---|---|---|
| Reiselogbuch | **3.83.0**, lädt Fassung **5.26.0** | `index.html`: `APP_VERSION`, `AD_NEEDED` |
| AppDesign | Arbeitsstand **5.27.0** (`AD_VERSION`), neueste Fassung **5.27.0**; `main` = `12c608d` (Merge vorbereitung-5.27.0: AppDesign 5.27.0); Pages-Lauf (12c608d) ‚success‘ | `v5/ui.js`, `fassung/`, `git`, `gh api` |
| Reiselogbuch `main` | `c85842b` (Merge vorbereitung-3.83.0: Reiselogbuch 3.83.0) | `git` |
| Zusammenarbeit allgemein | **3.36.0** | Dateikopf |
| `CLAUDE.md` | AppDesign **2.21.0** · Reiselogbuch **3.13.0** | Dateiköpfe |

## Offene Usertests

- ⚠ Offener Usertest Reiselogbuch: | P-158 | 1 | **Usertest Reiselogbuch 3.83.0 / AppDesign 5.26.0**, gemeinsam für 3.78.0 bis 3.83.0 – P-158/0 ‚Version prüfen‘ auf iPad und iPhone; iPad quer: P-158/1 ‚Tage als Kacheln und Drehen‘, P-158/2 ‚Mehr-Menüs unter der festen Leiste‘, P-158/3 ‚Ausgewähltes liegt flach‘, P-158/4 ‚Gesperrtes Reiselogbuch‘, P-158/5 ‚Vorschau unverändert‘, P-158/6 ‚Titel bei gleichem Zeitraum‘, P-158/7 ‚iPad dunkel‘; iPhone: P-158/8 ‚Schatten und ‚Löschen‘‘, P-158/9 ‚Gelöschtes Reiselogbuch‘, P-158/10 ‚Kacheln und Quartierliste‘, P-158/11 ‚Suche in allen‘, P-158/12 ‚Einen Tag geführt erfassen‘, P-158/13 ‚Verwerfen‘, P-158/14 ‚‚Ort‘ bei offener Tastatur, Hinweis neben dem Titel‘ (quer), P-158/15 ‚Dunkler Modus‘; Schritte im CHANGELOG 3.83.0 | prüfen |
- ⚠ Offener Usertest Reiselogbuch: | P-148 | Geprüft: P-148/0, /2, /3, /5 bis /8, /10 und /11 in Ordnung (Rückmeldung 23.12.2026, Sitzung AppDesign 0061, im Chat); /1 Punkt im Preis, /4 ⓧ nach dem Vorschlag und /9 Pfeil nicht in Ordnung, behoben in 3.76.1, Usertest P-154 | 3.76.0 | 23.12.2026 |
- ⚠ Offener Usertest Reiselogbuch: | P-147 | Geprüft: P-147/0 bis /5 in Ordnung, zwei Abweichungen (Rückmeldung 23.12.2026, Sitzung AppDesign 0061, im Chat): /6 ⓧ leerte erst beim zweiten Tippen, /7 ‚Entsperren‘ stand am iPad hoch neben dem Text; beide mit 3.76.0 behoben, nachgeprüft mit P-148: /10 und /11 in Ordnung, /9 nicht | 3.75.0 | 23.12.2026 |
- ⚠ Offener Usertest Reiselogbuch: | P-155 | **Usertest Reiselogbuch 3.76.2 / AppDesign 5.19.2:** alle Testfälle ok (Nutzer 23.12.2026, Sitzung AppDesign 0067, im Chat). Die Rückmeldung kam am Tag der Veröffentlichung, der Auslöser aus P-154/5 ist unbekannt: Wirken ⓧ oder Pfeil nach längerer Benutzung wieder nicht, gehört das zu APD-124 | 3.76.2 | 23.12.2026 |
- ⚠ Offener Usertest Reiselogbuch: | P-154 | **Usertest Reiselogbuch 3.76.1 / AppDesign 5.19.1:** P-154/5 nicht ok (ⓧ und Pfeil am iPad), behoben in 3.76.2, Usertest P-155; die übrigen Testfälle ok (Nutzer 23.12.2026, Sitzung AppDesign 0066) | 3.76.2 | 23.12.2026 |

## Backlog-Spitze

- **AppDesign – Nächste Version:** 0 Punkte bereit.
- **AppDesign, Priorität 1:** APD-149 Framework mit Steuer-Bean · APD-202 Mehrere Apps unter derselben Adresse · APD-147 Schneller prüfen · APD-136 AD-Beans – allgemeine Elemente gekapselt bauen · APD-142 Allgemeines aus der App nach AppDesign
- **AppDesign, Priorität 2:** APD-204, APD-205, APD-206, APD-207, APD-208, APD-209
- **Reiselogbuch – Nächste Version:** 0 Punkte bereit.

## Modell, Aufwand, Autocompact, Nutzungsgrenze

- **Modell:** `claude-opus-5-6` (eingestellt `claude-opus-5-6`)
- **Rückfall:** keiner (kein `model_fallback` in der Sitzungsdatei).
- **Aufwand:** eingestellt hoch (`CLAUDE_EFFORT`), tatsächlich hoch 88 von 88.
- `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
- **Automatisches Zusammenfassen:** aus (autoCompactEnabled), Bremse an der Arbeitsgrenze eingerichtet; mit get_session bestätigen (`autocompact_state`), wenn es den Wert nennt.
- **Zweite Sicherung:** Der Hook `PreCompact` lehnt jedes automatische Zusammenfassen ab.
- **Nutzungsgrenze:** nicht erreicht (`allowed`), nächste Rücksetzung 31.12.2026, 14:30 UTC. `autocompact_state` nennt `get_session` nicht. **Kette:** Tiefe 6 von 8.

## Auffälligkeiten

- ⚠ Offener Usertest Reiselogbuch:
- ⚠ Offener Usertest Reiselogbuch:
- ⚠ Offener Usertest Reiselogbuch:
- ⚠ Offener Usertest Reiselogbuch:
- ⚠ Offener Usertest Reiselogbuch:

**Dazu:** Die fünf gemeldeten Usertests sind alle geprüft (`UEBERGABE.md`, Abschnitt 1), sie stehen im Backlog des Reiselogbuchs nur im falschen Abschnitt.

## Etappe 2

- **Fertig:** Wackler APD-208 und APD-209 behoben, auf dem Arbeitszweig.
- **Läuft:** Schritt 2.1, Probe `decimal`, mit einem Hilfsagenten.
- **Danach:** Versuch mit der Typprüfung, dann deine Entscheidung zu Web Components und Typprüfung.
