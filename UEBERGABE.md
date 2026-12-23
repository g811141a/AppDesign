# Übergabe an die nächste Sitzung

**Stand 23.12.2026** · geschrieben in ‚AppDesign 0066‘ für ‚AppDesign 0067 – 5.19.2 bauen (P-154/5), dann 5.20.0‘. Gilt nur auf dem Zweig `vorarbeit-prio1`, auf `main` steht eine andere.
Sitzungskette: 0066 war die letzte, die von selbst starten konnte (Tiefe 8 von 8). 0067 öffnet der Nutzer selbst mit dem Starttext unten; `send_later` und `create_session` sind in 0066 gesperrt.

## 1. Lagebild

`main`: AppDesign 5.19.1 (0545877), Reiselogbuch 3.76.1 (b2aa038), Pages beide success (23.12.2026, freigegeben vom Nutzer in 0066 im Fenster).

| Version | Zweige | Stand | Usertest |
|---|---|---|---|
| 5.19.1 / 3.76.1 | `main` | **veröffentlicht 23.12.2026**, voll grün (216 von 216); Bericht `arbeit/0066 Bericht 5.19.1.md`, P-154/5 nicht ok, Rest ok | P-154 |
| 5.20.0 / 3.77.0 | `vorbereitung-5.20.0` 984cd29, `vorbereitung-3.77.0` ee714c3, Import `vorbereitung-bus` 25d1a23 (1.5.0) | enthält 5.19.1 (519b02e), voller Lauf offen | P-149 |
| 5.21.0 / 3.78.0 | `bau-0063-nacht` 5d6fedb / 4e53961 | enthält 5.19.1 (519b02e), voller Lauf offen | P-150 |
| 5.22.0 / 3.79.0 und 5.23.0 / 3.80.0 | 1bb3d6a / 1b339c2 und 30e1a57 / 90c1527 (in `bau-0063-field`) | enthalten 5.19.1 (519b02e), voller Lauf offen; laut 0063 nur zusammen veröffentlichen | P-151, P-152 |
| 5.24.0 / 3.81.0 | `bau-0063-field` c000d31 / ea48b6e | fertig gebaut, enthält 5.19.1; dazu die elf Regeltexte zu RLB-141 und der Fensterkopf iPhone quer (APD-194), laut 0063 vom Nutzer dort mit ‚Ja‘ freigegeben; betroffene Prüfungen laut 0063 in beiden Browsern grün, voller Lauf offen, Veröffentlichen nicht freigegeben | P-153 |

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

1. **5.19.2 / 3.76.2 bauen** (P-154/5; Nutzer 23.12.2026, 0066, im Fenster: **Ja, bauen**, Prüflauf **Stufe voll**, Vorprüfungen **voll**, Suchfelder **ohne Pfeil**). Umfang und Testfälle: `arbeit/0066 Bau-Frage 5.19.2.md`; Befund mit Nachträgen 1 bis 5: `arbeit/0066 P-154-5 Ursache und Vorschlag.md`; erprobter Entwurf: `arbeit/0066 P-154-5 Entwurf Behebung.py` (Text in `neu`) und `… Entwurf Pruefung.mjs`.
   - Reihenfolge: neue Prüfung rot gegen 5.19.1, beheben (`field`; `searchfield` über dieselbe Stelle), betroffene Prüfungen in Chromium und WebKit, Gegenproben, voller Lauf. **Veröffentlichen nur nach eigener Frage.**
   - Basis `origin/main` bb3e95d, inhaltlich gleich 5.19.1 (Testfassung hinzugefügt und wieder entfernt).
   - Ehrlich im Bericht: Auslöser des Zustands unbekannt, nach Neustart ging alles; die Behebung ist am Gerät noch nicht erprobt. Der Usertest muss ⓧ nach Neustart und nach längerer Benutzung prüfen.
   - Symbol ‚Test ⓧ‘ beim Nutzer: erst nach einem Backup löschen lassen (gleiche Internetadresse wie die App, Wirkung auf die Daten nicht geprüft).
   - Vorher 5.20.0 nicht veröffentlichen. Danach 0063 informieren, damit die späteren Stände es übernehmen.
2. Hinweis in der App, wenn eine neue Version bereitliegt: **Ja, ins Backlog** (Nutzer 23.12.2026 im Chat von 0065, ersetzt sein Nein aus 0066). Eingetragen als APD-195 auf `vorbereitung-5.20.0`, Priorität 2 (bestätigt). Nur der Eintrag, kein Bau.
3. 5.20.0 / 3.77.0 mit Import 1.5.0: `origin/main` in die Zweige zusammenführen, Unterschied ansehen, Backlog nachziehen (P-147, P-148 geprüft, Rückmeldungen in `arbeit/0061 P-147 Rueckmeldung.md` und `arbeit/0061 P-148 Rueckmeldung.md`), ‚Fachlich direkt‘ eintragen (Abschnitt 2), dann voller Lauf. Der Nutzer hat 5.20.0 am 22.12. freigegeben, aber erst nach grünem Lauf und nach P-154.
4. Danach der Reihe nach weiter; 5.21.0 bis 5.24.0 sind nicht freigegeben. Vor 5.21.0 die geänderte Prüfung `ablauf-abspielen` (APD-169/T-7) selbst ansehen, dem Nutzer zugesagt.
5. Vorschlag für das Backlog: weitere Prüfungen tippen kürzer als 80 ms (`tests/ablauf.mjs` checkClear B-12/B-13 und Treffer ↑, `tests/presentation.mjs`, Reiselogbuch `tests/ablauf-feld-rollen.mjs`; Fund 0062).
6. Am Ende 0060 als Elternsitzung von 0061 informieren: session_01HyGMKQxz78LqxdLxZYSHDw.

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

## 6. Starttext

```
AppDesign 0067 – 5.19.2 bauen (P-154/5), dann 5.20.0

Du übernimmst die Hauptsitzung von 0066. Arbeite im Repo g811141a/AppDesign, Zweig vorarbeit-prio1, und lies dort zuerst UEBERGABE.md (auf main steht eine andere), dann die ganze Zusammenarbeit allgemein und die Überschriften der Designrichtlinie. Hole ReiseLogBuch und ReiseLogBuch-Import nach CLAUDE.md mit add_repo dazu. Auftrag: UEBERGABE Abschnitt 4. Melde dich zuerst mit send_message bei 0063 (session_01HyGMKQENJHeSLzTQDFLeSR). Was ich freigegeben habe und was nicht, steht in Abschnitt 2. Meine Prioritäten: 1. Qualität, 2. Token, 3. Zeit. Antworten deutsch, per du, kurz.
```
