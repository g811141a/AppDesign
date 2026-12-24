# Übergabe an die nächste Sitzung

**Stand 23.12.2026** · geschrieben in ‚AppDesign 0067‘ für die nächste Sitzung (0068). Gilt nur auf dem Zweig `vorarbeit-prio1`, auf `main` steht eine andere.

## 1. Lagebild

`main`: AppDesign 5.19.2 (fea192d), Reiselogbuch 3.76.2 (b2385e6), freigegeben vom Nutzer in 0067 im Fenster.

| Version | Zweige | Stand | Usertest |
|---|---|---|---|
| 5.19.2 / 3.76.2 | `main` | **veröffentlicht 23.12.2026**, voll grün (218 von 218); Bericht `arbeit/0067 Bericht 5.19.2.md` | P-155 ok (Nutzer 23.12.2026, 0067) |
| 5.20.0 / 3.77.0 | `vorbereitung-5.20.0`, `vorbereitung-3.77.0`, Import `vorbereitung-bus` 25d1a23 (1.5.0) | enthält 5.19.2, Zusammenarbeit 3.31.0 und Designrichtlinie 13 ‚Loslassen nicht gemeldet‘; Backlog P-147, P-148, APD-194 nachgezogen; voller Lauf in 0067 gestartet | P-149 |
| 5.21.0 / 3.78.0 | `bau-0063-nacht` ef60612 / d2a75e9 | enthält 5.19.2 (laut 0063), voller Lauf offen | P-150 |
| 5.22.0 / 3.79.0 und 5.23.0 / 3.80.0 | 3f76370 / bccf517 und 0edf375 / 6d16592 (in `bau-0063-field`) | enthalten 5.19.2 (laut 0063), voller Lauf offen; laut 0063 nur zusammen veröffentlichen | P-151, P-152 |
| 5.24.0 / 3.81.0 | `bau-0063-field` fc3d2e4 / 247c07e | fertig gebaut, enthält 5.19.2 (laut 0063), voller Lauf offen, Veröffentlichen nicht freigegeben | P-153 |

Sitzungen: 0062 = session_01HyGMKQpwQuL3LdXsgfJQAD, 0063 = session_01HyGMKQENJHeSLzTQDFLeSR, 0061 = session_01HyGMKSAwU5JtvbqnxAZWZQ, 0065 = session_01HyGMKTUbduuaEnwA9CHk8t.

## 2. Entscheidungen des Nutzers

- 22.12.: 5.18.0 bis 5.20.0 veröffentlichen, jeweils nach vollem grünem Lauf und nach der Rückmeldung zur vorigen Version; Bus auch im Import, zusammen mit 3.77.0. Selbst gefundene Fehler selbst beheben und danach nennen (0 Nr. 21).
- 5.19.1: gebaut wird auf seine Anweisung (‚Bitte korrigieren …‘). Zum Veröffentlichen hat er nichts gesagt; zugesagt ist, vorher zu fragen.
- 23.12. in 0065, für 5.19.1: ⓧ lässt die Zwischenablage überall in Ruhe (‚Ja, überall‘); ein eingesetzter Betrag, der nicht passt, ersetzt den vorhandenen (‚Ja, ersetzen‘); R-5.1 mit dem Wortlaut dazu (Ja, auch in 0062).
- 23.12. in 0065: ‚Fachlich direkt‘ kommt in die Zusammenarbeit, Abschnitt 1. Wortlaut in `arbeit/0065 Wortlaut R-5.1 und Rueckfragen.md`, Punkt 2. Eingetragen in 5.20.0 (3.31.0). Schon jetzt so fragen: direkt nach dem Wert, ohne Bedienschritte.
- Laut 0063: alle zwölf Regeltexte zu APD-186, RLB-134, APD-189, APD-139 frei. Veröffentlichen von 5.21.0 bis 5.24.0 ist nicht freigegeben.
- 23.12. in 0067 im Fenster: 5.19.2 / 3.76.2 veröffentlichen **Ja**; Designrichtlinie 13 ‚Loslassen nicht gemeldet‘ **Ja, mit 5.20.0**.
- Testfälle immer als Datei mitschicken.

## 3. P-148: was gilt

- /1 geklärt: Das iPhone lief beim Test mit 3.75.0 / 5.18.0. Gegentest mit 3.76.0 / 5.19.0: 12,50.
- Die übrigen iPhone-Punkte (/2, /4, /5, /7, /8, /9) galten vermutlich auch der alten Version, darum stehen sie in P-154 noch einmal.
- Einzelheiten: `arbeit/0065 P-148-1 Zwischenablage.md`.

## 4. Auftrag

**Stand 24.12.2026, 02:20 UTC:** 5.20.0 / 3.77.0 voll grün (218 von 218, 1 Wackler `ablauf-wischen` iPad WebKit), **nicht veröffentlicht**. **Nutzer 24.12.2026 in 0067 im Fenster: ‚Zuerst die Korrektur‘** (5.19.3 / 3.76.3, Usertest P-156, bei 0063 lokal vorbereitet). Das ist nur die Reihenfolge: Umfang, Bau und Veröffentlichen der Korrektur brauchen noch sein eigenes Ja, die Frage stellt 0063. Seine Freigabe für 5.20.0 vom 22.12. gilt damit erst nach der Korrektur und der Rückmeldung zu P-156. Bericht: `arbeit/0067 Bericht 5.20.0.md`.
**Fehler in 5.19.2 und 5.20.0:** Ab AX1 leert das ⓧ der Suchen mit dem Finger nicht, `pointerup` setzt `doneAt` und der eigene Klick gilt als erledigt. Behebung laut 0063: c45faa2 auf `bau-0069-fehlersuche`. B-24 prüft nur das lange Drücken, kurzes Tippen ab AX1 fehlt.

1. **Reihenfolge:** Korrektur 5.19.3 / 3.76.3 mit 0063 abstimmen (nicht doppelt bauen, nicht doppelt fragen). Danach `origin/main` in `vorbereitung-5.20.0`, `vorbereitung-3.77.0` übernehmen, ESLint `no-undef` über `v5/ui.js`, betroffene Prüfungen, neuer voller Lauf (`--jobs 4`, zuletzt 113 min), dann 5.20.0 / 3.77.0 und Import 1.5.0 (`vorbereitung-bus`) veröffentlichen. Die grünen Ergebnisse aus 0067 gelten dann nicht mehr.
2. **P-155 ist ok**, der Auslöser des Zustands bleibt unbekannt (nach längerer Benutzung weiter darauf achten). Symbol ‚Test ⓧ‘ beim Nutzer erst nach einem Backup löschen lassen.
3. Danach der Reihe nach weiter; 5.21.0 bis 5.24.0 sind nicht freigegeben. Vor 5.21.0 die geänderte Prüfung `ablauf-abspielen` (APD-169/T-7) selbst ansehen, dem Nutzer zugesagt.
4. Laut 0063 vom 23.12.2026 laufen fünf eigene Sitzungen, alle ab `bau-0063-field`, ohne Veröffentlichen: 0069 Fehlersuche in 5.24.0, 0070 Prüfungen tippen so lange wie ein echter Finger (Fund 0062), 0071 APD-195, 0072 RLB-6, 0073 APD-80 (nur Muster). Auftrag: `bau-0063-field`, `arbeit/0063 Auftrag Nacht 24.12.2026.md`. 0063 lässt nachts volle Läufe für 5.24.0, 5.21.0 und 5.23.0 laufen.
5. Am Ende 0060 als Elternsitzung von 0061 informieren: session_01HyGMKQxz78LqxdLxZYSHDw.
6. APD-194 steht im Backlog von 5.20.0 mit Priorität 2, das ist nur ein Vorschlag von Claude.

## 5. Gemessen und gelernt

- `ablauf-p120`: Die sieben Teile, die in `alle.mjs` fehlten, sind gegen aa78c82 / 4c8d696 in Chromium und WebKit alle grün (14 Läufe in 0065). Seit 5f7dcae stehen sie in der Liste.
- Seiten desselben Browsers teilen sich in WebKit die Zwischenablage: Einsetz-Prüfungen nacheinander.
- `tap()` in Playwright ist kürzer als 80 ms und löst den Berühr-Effekt nie aus: mit mindestens 130 ms prüfen.
- Lauf vorziehen: `node tests/alle.mjs --jobs 4` im Reiselogbuch-Ordner, dann `los --app reiselogbuch --jobs 4` im selben Ordnerpaar übernimmt die grünen Ergebnisse.
- `los` verlangt im CHANGELOG je Thema genau ‚- AD-Bean: …‘. Pages-Stand über api.github.com, github.io ist vom Netz gesperrt.
- Vor einer Fehlersuche nach dem Usertest zuerst App- und AppDesign-Version auf dem Gerät erfragen.
- Das Repo ist öffentlich: Gerätefotos, Videos, private Reisen und Angaben zur Person nicht hochladen.

- **Fensterkopf am iPhone quer (Fund 0063):** ‚Automatisch gespeichert um …‘ macht ihn 11,6 px höher und schiebt den Inhalt nach unten, gegen R-2.4, älter als 5.19.1. In 5.24.0 behoben (APD-194, laut 0063 freigegeben).
- Hintergrundbefehle enden nach 2 h, ein voller Lauf dauert länger: danach `node tests/alle.mjs --gruen-uebernehmen` erneut starten, grüne Ergebnisse bleiben.
- Jede Änderung in `fassung/X/` macht alle übernommenen grünen Ergebnisse ungültig (`baseSum` in `tests/lauf.mjs`). Prüfungen darum vor dem vollen Lauf fertigstellen.
- Spätere Stände zusammenführen: `arbeit/0067 merge.py` gleicht vor dem Dreiwege-Vergleich Pfade und Versionswerte an, von 72 Konflikten im Reiselogbuch blieben 8.
- `bean-katalog` ist in 5.19.2 nach Beans geteilt (`felder`), ab 5.20.0 nach Gerät (`iPad`, `iPhone`). Beim Zusammenführen gilt die Teilung nach Gerät.
- Namen beim Zusammenführen: 5.19.2 brachte `GROSS_SEL` nach 5.20.0, dort heißt die Liste `BAR_ITEMS`. `node --check` und die Regelprüfungen finden so etwas nicht, ESLint mit `no-undef` über `v5/ui.js` in Sekunden (nur `onDialogOpen` ist dort erlaubt). Vor jedem vollen Lauf nach einem Zusammenführen machen.
- **Datenverlust, gemeldet von 0069/0072 über 0063 (nicht nachgeprüft, schon in 3.76.2):** 1. Gerät A trägt ein, Gerät B löscht dieselbe Reise: nach dem Abgleich fehlt die Eingabe von A auch nach dem Wiederherstellen (`createSync.merge`). 2. Unlesbarer Bestand: Die App startet leer und überschreibt ihn beim nächsten Speichern. Ob es eine eigene Korrekturversion gibt, entscheidet der Nutzer.

## 6. Starttext

```
AppDesign 0068 – Korrektur 5.19.3, dann 5.20.0

Du übernimmst die Hauptsitzung von 0067. Arbeite im Repo g811141a/AppDesign, Zweig vorarbeit-prio1, und lies dort zuerst UEBERGABE.md (auf main steht eine andere), dann die ganze Zusammenarbeit allgemein und die Überschriften der Designrichtlinie. Hole ReiseLogBuch und ReiseLogBuch-Import nach CLAUDE.md mit add_repo dazu. Auftrag: UEBERGABE Abschnitt 4. Melde dich zuerst mit send_message bei 0063 (session_01HyGMKQENJHeSLzTQDFLeSR). Was ich freigegeben habe und was nicht, steht in Abschnitt 2. Meine Prioritäten: 1. Qualität, 2. Token, 3. Zeit. Antworten deutsch, per du, kurz.
```
