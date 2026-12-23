# Übergabe an die nächste Sitzung

**Stand 23.12.2026** · geschrieben in ‚AppDesign 0065‘ für ‚AppDesign 0066 – 5.19.1 prüfen und veröffentlichen‘. Gilt nur auf dem Zweig `vorarbeit-prio1`, auf `main` steht eine andere.
Sitzungskette: 0065 Tiefe 7 von 8, 0066 ist die letzte, die von selbst starten kann. Danach muss der Nutzer einen neuen Chat mit dem Starttext öffnen (im Lagebild sagen).

## 1. Lagebild

`main`: AppDesign 5.19.0 (938a14a), Reiselogbuch 3.76.0 (8c5038a), Pages success.

| Version | Zweige | Stand | Usertest |
|---|---|---|---|
| 5.19.1 / 3.76.1 | `vorbereitung-5.19.1` 519b02e, `vorbereitung-3.76.1` 5f7dcae | erster voller Lauf angehalten (`ablauf-preis-km` in Chromium rot, Fehler der Prüfung, berichtigt: B-15 misst gegen das Feld); neuer voller Lauf seit 23.12. 11:40 UTC, danach den Nutzer fragen. 0063 übernimmt 519b02e erst nach der Grünmeldung | P-154 |
| 5.20.0 / 3.77.0 | `vorbereitung-5.20.0` 842d962, `vorbereitung-3.77.0` ee714c3, Import `vorbereitung-bus` 25d1a23 (1.5.0) | enthält 5.19.1, voller Lauf offen | P-149 |
| 5.21.0 / 3.78.0 | `bau-0063-nacht` 5cd04d5 / 4e53961 | enthält 5.19.1, voller Lauf offen | P-150 |
| 5.22.0 / 3.79.0 und 5.23.0 / 3.80.0 | 87a6f0f / 1b339c2 und c49f7ae / 90c1527 (in `bau-0063-field`) | enthalten 5.19.1, voller Lauf offen; laut 0063 nur zusammen veröffentlichen | P-151, P-152 |
| 5.24.0 / 3.81.0 | `bau-0063-field` 19fcbeb / c44b493 | enthält 5.19.1, voller Lauf offen; 0063 prüft nur, was 5.19.1 berührt | P-153 |

Sitzungen: 0062 = session_01HyGMKQpwQuL3LdXsgfJQAD, 0063 = session_01HyGMKQENJHeSLzTQDFLeSR, 0061 = session_01HyGMKSAwU5JtvbqnxAZWZQ, 0065 = session_01HyGMKTUbduuaEnwA9CHk8t.

## 2. Entscheidungen des Nutzers

- 22.12.: 5.18.0 bis 5.20.0 veröffentlichen, jeweils nach vollem grünem Lauf und nach der Rückmeldung zur vorigen Version; Bus auch im Import, zusammen mit 3.77.0. Selbst gefundene Fehler selbst beheben und danach nennen (0 Nr. 21).
- 5.19.1: gebaut wird auf seine Anweisung (‚Bitte korrigieren …‘). Zum Veröffentlichen hat er nichts gesagt; zugesagt ist, vorher zu fragen.
- 23.12. in 0065, für 5.19.1: ⓧ lässt die Zwischenablage überall in Ruhe (‚Ja, überall‘); ein eingesetzter Betrag, der nicht passt, ersetzt den vorhandenen (‚Ja, ersetzen‘); R-5.1 mit dem Wortlaut dazu (Ja, auch in 0062).
- 23.12. in 0065: ‚Fachlich direkt‘ kommt in die Zusammenarbeit, Abschnitt 1. Wortlaut in `arbeit/0065 Wortlaut R-5.1 und Rueckfragen.md`, Punkt 2. **Noch nicht eingetragen**, vorgesehen beim Zusammenführen für 5.20.0. Schon jetzt so fragen: direkt nach dem Wert, ohne Bedienschritte.
- Laut 0063: alle zwölf Regeltexte zu APD-186, RLB-134, APD-189, APD-139 frei. Veröffentlichen von 5.21.0 bis 5.24.0 ist nicht freigegeben.
- Testfälle immer als Datei mitschicken.

## 3. P-148: was gilt

- /1 geklärt: Das iPhone lief beim Test mit 3.75.0 / 5.18.0. Gegentest mit 3.76.0 / 5.19.0: 12,50.
- Die übrigen iPhone-Punkte (/2, /4, /5, /7, /8, /9) galten vermutlich auch der alten Version, darum stehen sie in P-154 noch einmal.
- Einzelheiten: `arbeit/0065 P-148-1 Zwischenablage.md`.

## 4. Auftrag

1. Endstand von 0062 abwarten (sie meldet beide Commits als fertig, vorher keinen vollen Lauf). Unterschied zu aa78c82 / 5f7dcae ansehen.
2. Endstand 0063 nennen, 0063 übernimmt ihn in alle späteren Stände.
3. Voller Lauf von 5.19.1 / 3.76.1, dann den Nutzer fragen, `los`, Bericht und Testfälle P-154 als Datei. Im Bericht nennen: die sieben Teile, die nie mitliefen.
4. Nach 5.19.1 den Nutzer fragen: Hinweis in der App, wenn eine neue Version bereitliegt, ins Backlog und mit welcher Priorität? Heute bleibt die alte Version ohne Hinweis stehen, bis die App neu startet.
5. Danach 5.20.0 mit Import, dann der Reihe nach weiter. Vor 5.21.0 die geänderte Prüfung `ablauf-abspielen` (APD-169/T-7) selbst ansehen, dem Nutzer zugesagt.
6. Am Ende 0060 als Elternsitzung von 0061 informieren: session_01HyGMKQxz78LqxdLxZYSHDw.

## 5. Gemessen und gelernt

- `ablauf-p120`: Die sieben Teile, die in `alle.mjs` fehlten, sind gegen aa78c82 / 4c8d696 in Chromium und WebKit alle grün (14 Läufe in 0065). Seit 5f7dcae stehen sie in der Liste.
- Seiten desselben Browsers teilen sich in WebKit die Zwischenablage: Einsetz-Prüfungen nacheinander.
- `tap()` in Playwright ist kürzer als 80 ms und löst den Berühr-Effekt nie aus: mit mindestens 130 ms prüfen.
- Lauf vorziehen: `node tests/alle.mjs --jobs 4` im Reiselogbuch-Ordner, dann `los --app reiselogbuch --jobs 4` im selben Ordnerpaar übernimmt die grünen Ergebnisse.
- `los` verlangt im CHANGELOG je Thema genau ‚- AD-Bean: …‘. Pages-Stand über api.github.com, github.io ist vom Netz gesperrt.
- Vor einer Fehlersuche nach dem Usertest zuerst App- und AppDesign-Version auf dem Gerät erfragen.
- Das Repo ist öffentlich: Gerätefotos, Videos, private Reisen und Angaben zur Person nicht hochladen.

- **Fensterkopf am iPhone quer (Fund 0063):** ‚Automatisch gespeichert um …‘ macht ihn 11,6 px höher und schiebt den Inhalt nach unten, gegen R-2.4, älter als 5.19.1. 0063 fragt den Nutzer, geplant für 5.24.0.
- Jede Änderung in `fassung/X/` macht alle übernommenen grünen Ergebnisse ungültig (`baseSum` in `tests/lauf.mjs`). Prüfungen darum vor dem vollen Lauf fertigstellen.

## 6. Starttext

```
AppDesign 0066 – 5.19.1 prüfen und veröffentlichen

Du übernimmst die Hauptsitzung von 0065. Arbeite im Repo g811141a/AppDesign, Zweig vorarbeit-prio1, und lies dort zuerst UEBERGABE.md (auf main steht eine andere), dann die ganze Zusammenarbeit allgemein und die Überschriften der Designrichtlinie. Hole ReiseLogBuch nach CLAUDE.md mit add_repo dazu, ReiseLogBuch-Import erst, wenn 5.20.0 ansteht. Auftrag: UEBERGABE Abschnitt 4. 0062 und 0063 wissen, dass ihre Meldungen an dich gehen, sobald du dich bei ihnen meldest: tu das zuerst mit send_message. Was der Nutzer freigegeben hat und was nicht, steht in Abschnitt 2; 5.19.1 vor dem Veröffentlichen fragen. Prioritäten des Nutzers: 1. Qualität, 2. Token, 3. Zeit. Antworten deutsch, per du, kurz.
```
