# Übergabe an die nächste Sitzung

**Stand 25.12.2026, 10:36 UTC** · fortgeführt in ‚AppDesign 0074‘ (neuester Stand in Abschnitt 4, Punkt 4; Abschnitt 1 ist der Stand vom 24.12.) · geschrieben in ‚AppDesign 0068‘ (die Sitzung wurde zusammengefasst, Übergabe nach 0 Nr. 13). Gilt nur auf dem Zweig `vorarbeit-prio1`, auf `main` steht eine andere.

## 1. Lagebild

`main`: AppDesign 5.20.0 (2cc81b7), Reiselogbuch 3.77.0 (25d54fe), ReiseLogBuch-Import 1.5.0 (fc85f64). Chatnummer dieser Übergabe: **0074** (0069 bis 0073 sind vergeben), die nächste ist 0075. Sitzungskette: 0068 hat Tiefe 1 von 8. Modell `claude-opus-5-6`, Aufwand high.

| Version | Zweige | Stand | Usertest |
|---|---|---|---|
| 5.19.3 / 3.76.3 | `main` | veröffentlicht 24.12.2026; Bericht `arbeit/0068 Bericht 5.19.3.md` | P-156 ok (Nutzer 24.12.2026, 0068) |
| 5.20.0 / 3.77.0, Import 1.5.0 | `main` | **veröffentlicht 24.12.2026**, voll grün (222 von 222, kein Wackler), beide Pages-Läufe `success`; Bericht `arbeit/0068 Bericht 5.20.0.md` | **P-149 ok** (Nutzer 24.12.2026 im Fenster, 0074) |
| 5.21.0 / 3.78.0 | `bau-0063-nacht` c83a3a8 / 5dba5a9 | laut 0063 mit 5.19.3, muss 5.20.0 vom `main` noch nachziehen; voller Lauf offen | P-150 |
| 5.22.0 / 3.79.0 und 5.23.0 / 3.80.0 | 384343f / ff11662 und a146d4f / bde8701 (in `bau-0063-field`) | wie oben; laut 0063 nur zusammen veröffentlichen | P-151, P-152 |
| 5.24.0 / 3.81.0, 5.25.0 / 3.82.0, 5.26.0 | a5ab700 / 6423580, c7e5c82 / b52fbaf, ebe0022 / f308576 (`bau-0063-field`) | wie oben | P-153, P-157 (5.25.0); für 5.26.0 bei 0063 nachsehen |

Sitzungen: 0063 = session_01HyGMKQENJHeSLzTQDFLeSR (arbeitet), 0062 = session_01HyGMKQpwQuL3LdXsgfJQAD, 0061 = session_01HyGMKSAwU5JtvbqnxAZWZQ, 0060 = session_01HyGMKQxz78LqxdLxZYSHDw.

## 2. Entscheidungen des Nutzers

- 22.12.: 5.18.0 bis 5.20.0 veröffentlichen, jeweils nach vollem grünem Lauf und nach der Rückmeldung zur vorigen Version; Bus auch im Import, zusammen mit 3.77.0. Selbst gefundene Fehler selbst beheben und danach nennen (0 Nr. 21).
- 5.19.1: gebaut wird auf seine Anweisung (‚Bitte korrigieren …‘). Zum Veröffentlichen hat er nichts gesagt; zugesagt ist, vorher zu fragen.
- 23.12. in 0065, für 5.19.1: ⓧ lässt die Zwischenablage überall in Ruhe (‚Ja, überall‘); ein eingesetzter Betrag, der nicht passt, ersetzt den vorhandenen (‚Ja, ersetzen‘); R-5.1 mit dem Wortlaut dazu (Ja, auch in 0062).
- 23.12. in 0065: ‚Fachlich direkt‘ kommt in die Zusammenarbeit, Abschnitt 1. Wortlaut in `arbeit/0065 Wortlaut R-5.1 und Rueckfragen.md`, Punkt 2. Eingetragen in 5.20.0 (3.31.0). Schon jetzt so fragen: direkt nach dem Wert, ohne Bedienschritte.
- Laut 0063: alle zwölf Regeltexte zu APD-186, RLB-134, APD-189, APD-139 frei. Veröffentlichen von 5.21.0 bis 5.24.0 ist nicht freigegeben.
- 23.12. in 0067 im Fenster: 5.19.2 / 3.76.2 veröffentlichen **Ja**; Designrichtlinie 13 ‚Loslassen nicht gemeldet‘ **Ja, mit 5.20.0**.
- 24.12. in 0068 im Fenster: 5.19.3 / 3.76.3 veröffentlichen **Ja**; P-156 **alles ok**; 5.20.0, 3.77.0 und Import 1.5.0 veröffentlichen, wenn alles grün ist, **Ja** (erledigt).
- 24.12. in 0074 im Fenster: P-149 **alles ok**; Wackler `ablauf-wischen` ins Backlog **Nein**.
- 24.12. in 0074 im Fenster: AppDesign 5.26.0, Reiselogbuch 3.83.0 und Import 1.5.1 nach vollem grünem Lauf auf `main` veröffentlichen **Ja**. 5.21.0 bis 5.25.0 erscheinen nicht einzeln. Danach bestätigt (0074, im Chat): ‚3.83.0 wie geplant veröffentlichen‘, obwohl die Entwicklung des Reiselogbuchs laut 0063 ruht, bis die Zentralkern-Architektur umgesetzt ist.
- Testfälle immer als Datei mitschicken.

## 3. P-148: was gilt

- /1 geklärt: Das iPhone lief beim Test mit 3.75.0 / 5.18.0. Gegentest mit 3.76.0 / 5.19.0: 12,50.
- Die übrigen iPhone-Punkte (/2, /4, /5, /7, /8, /9) galten vermutlich auch der alten Version, darum stehen sie in P-154 noch einmal.
- Einzelheiten: `arbeit/0065 P-148-1 Zwischenablage.md`.

## 4. Auftrag

1. **Erledigt in 0074 (P-149 alles ok). P-149 stellen:** `arbeit/0068 Bericht 5.20.0.md` mit `SendUserFile` (`render`) zeigen, denselben Inhalt mit allen Testfällen /0 bis /9 im Chat, dann das Fenster zur Rückmeldung (ohne Empfehlung, mit ‚(Kontext N)‘).
2. **Wackler `ablauf-wischen` (iPad, WebKit): entschieden.** Nutzer 24.12.2026 im Fenster (0074): **nicht** ins Backlog. Nicht erneut fragen, solange er nicht wieder auftritt.
3. P-149 ok: im Backlog des Reiselogbuchs nach ‚Erledigt‘ (mit der nächsten Version). Nicht ok: 0 Nr. 1, zuerst App- und AppDesign-Version auf dem Gerät erfragen.
4. **5.21.0 / 3.78.0:** 0063 hat die Commits auf `main` gemeldet bekommen und zieht 5.20.0 nach. Vor dem vollen Lauf die geänderte Prüfung `ablauf-abspielen` (APD-169/T-7) selbst ansehen, dem Nutzer zugesagt. **In 0074 gelesen (ca75ee2), nachvollziehbar;** P-150 hat dafür keinen Testfall am iPhone quer, 0063 hat P-150/7 dafür in alle Stände eingetragen. Das Ja zum Veröffentlichen in der eigenen Sitzung einholen, die `los` startet. Danach der Reihe nach weiter.
   - **Stände laut 0063 (24.12.2026, 21:04 UTC), AppDesign / Reiselogbuch, auf 5.20.0 / 3.77.0 nachgezogen, P-149 unter ‚Erledigt‘:** 5.21.0 4018965 / e34e8c5 (`bau-0063-nacht`) · 5.22.0 4fbcc83 / d656d2e · 5.23.0 d33a3d0 / 582b34e · 5.24.0 762db18 / 990b036 · 5.25.0 f68bf70 / b0ff49f · 5.26.0 be84774 / ac98543 (`bau-0063-field`, enthält alle davor). Sie ersetzen die Stände in Abschnitt 1.
   - **Gemeinsam als 3.83.0 (AppDesign 5.26.0), ein voller Lauf:** Nutzer 24.12.2026 im Chat 0063, laut 0063 wörtlich ‚Gemeinsam als 3.83.0 veröffentlichen‘. `los` startet 0074, erst wenn 0063 die endgültigen Commits meldet (gemeinsamer Usertest statt sechs) und der Nutzer hier in 0074 Ja gesagt hat.
   - **Bei gemeinsamer Veröffentlichung:** Import fe11502 (`bau-0072-rlb6`) muss spätestens mit auf dessen `main`, sonst wird sein Selbsttest rot.
   - Nächste freie Nummern laut 0063: APD-202, RLB-143, P-159.
   - **Stand 0074:** Zweige `vorbereitung-5.26.0` (AppDesign 771814e), `vorbereitung-3.83.0` (Reiselogbuch, 62ec30e plus Baudatum), Import 6efabf9 (`vorbereitung-bus`), Selbsttest gegen 3.83.0 grün. Voller Lauf mit `node tests/alle.mjs --gruen-uebernehmen` seit 24.12.2026, 22:15 Uhr (Berlin). Danach `los --app reiselogbuch`, dann Import auf `main`, dann Bericht mit P-158.
   - **5.27.0 veröffentlicht** 25.12.2026, 11:35 Uhr (Berlin), 12c608d auf `main`, 238 von 238 grün ohne Wackler, Pages `success`, kein Usertest. Bericht `arbeit/0074 Bericht 5.27.0.md`. **Kein Usertest offen, keine Version vorbereitet.** Nächste Arbeit: Konzept und Umsetzungsplan, bespricht der Nutzer mit 0063. Die Entwicklung des Reiselogbuchs ruht bis dahin. Die folgenden Punkte zu 5.27.0 sind Verlauf.
   - **5.27.0 freigegeben** (Nutzer 25.12.2026 im Fenster, 0074: ‚Ja, endgültiger Stand‘): `los` ohne `--app`, sobald 0063 den endgültigen Commit meldet. Zweig `vorbereitung-5.27.0`, Stand 1fbf837 (von 0063 als endgültig gemeldet), Stufe voll, `los` seit 25.12.2026, 8:46 Uhr (Berlin). Konzept 0.15.2 und Umsetzungsplan 0.4.9 sind Entwürfe, nicht freigegeben. Wackler `ablauf-drehen-luecke` · chromium: ins Backlog **Ja, Priorität 3** (Nutzer 25.12.2026 im Fenster, 0074), Text an 0063 für die Version nach 5.27.0, Nummer APD-203 laut 0063. 0063 übernimmt auch die Dateien `0074 …` nach `main` 
   - **Import 1.6.0 (RLB-6) veröffentlicht** 25.12.2026, 749fa0a auf `main` (Ja des Nutzers im Fenster, 0074). Eine echte Ausschreibung ist noch nicht geprüft. Danach die Dateien `0074 …` nach `main`.
   - **Danach 5.27.0, nur AppDesign (`los` ohne `--app`, Probe-Prüflauf):** `bau-0063-nacht`, Stand bfcc910, endgültigen Commit und grüne Katalog-Läufe meldet 0063. Freigabe laut 0063 im Chat 0063: ‚Ja, 5.27.0 nach 3.83.0 veröffentlichen, wenn alles grün ist‘. Vor `los` in 0074 selbst bestätigen lassen.
     Stand 24.12.2026, 23:27 UTC: 13eca41, weitere Text-Commits folgen, vor `los` neuesten Commit bei 0063 erfragen, 14 Katalog-Läufe grün. Beim Zusammenführen die Fassung von `bau-0063-nacht` behalten bei `VERLAUF.md` (echtes Reisetagebuch durch ein erfundenes ersetzt; die alte Git-Geschichte bleibt, Nutzer 24.12.2026 in 0063 ‚Nein‘ zum Entfernen, nicht erneut fragen), `0066 Bau-Frage 5.19.2.md` und `0066 P-154-5 Ursache und Vorschlag.md`. Die Dateien `0074 …` und `Lagebild 0074.md` müssen noch nach `main`.
   - **5.26.0, Korrektur in 0074:** `los` brach am Selbsttest APD-128/M-8 ab (Anker aus `index.html` entfallen), behoben auf `vorbereitung-5.26.0` (ca64073), Selbsttest grün. Rest des Laufs seit 25.12.2026, 0:31 Uhr (Berlin).
   - **Veröffentlicht 25.12.2026, 01:37 Uhr (Berlin):** AppDesign 5.26.0 (8bd3d00), Reiselogbuch 3.83.0 (c85842b), Import 1.5.1 (b571b73). 238 von 238 grün, Pages beide `success`. Bericht `arbeit/0074 Bericht 5.26.0.md`. **P-158 alles ok** (Nutzer 25.12.2026 im Fenster, 0074), im Backlog des Reiselogbuchs mit dessen nächster Version nach ‚Erledigt‘. Noch zu fragen: Wackler `ablauf-drehen-luecke` · chromium (Text xxxl, APD-136/Y-46 Vorbereitung: 12.08. statt 20.08.) ins Backlog? Freie Nummer laut 0063 APD-202. Danach 5.27.0.
5. **Offene Entscheidungen der Nacht-Sitzungen 0069 bis 0073** legt 0063 vor (Ergebnisse in `arbeit/` auf `bau-0063-field`): nicht doppelt fragen.
6. Symbol ‚Test ⓧ‘ beim Nutzer erst nach einem Backup löschen lassen. Der Auslöser des Zustands aus P-155 bleibt unbekannt.
7. Am Ende 0060 als Elternsitzung von 0061 informieren: erledigt in 0074.
8. APD-194 steht im Backlog mit Priorität 2, das ist nur ein Vorschlag von Claude.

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
- **`los` in 0068 blockiert:** Der automatische Modus ließ das Veröffentlichen nicht zu, solange das Ja nur in einem anderen Chat stand. Die Veröffentlichen-Frage darum immer in der Sitzung stellen, die `los` startet.
- **Datenverlust, behoben in 5.19.3 / 3.76.3:** 1. Gerät A trägt ein, Gerät B löscht dieselbe Reise: nach dem Abgleich fehlt die Eingabe von A auch nach dem Wiederherstellen (`createSync.merge`). 2. Unlesbarer Bestand: Die App startet leer und überschreibt ihn beim nächsten Speichern.

## 6. Starttext

Der Nutzer hat am 25.12.2026 im Fenster entschieden, 0074 zu beenden und in 0063 mit Konzept und Umsetzungsplan weiterzumachen. Eine neue Hauptsitzung (0075) wurde nicht gestartet; 0063 oder der Nutzer startet sie bei Bedarf, z. B. für die nächste Veröffentlichung:

```
AppDesign 0075 – nächste Veröffentlichung

Du übernimmst das Veröffentlichen von 0074. Arbeite im Repo g811141a/AppDesign, Zweig vorarbeit-prio1, und lies dort zuerst UEBERGABE.md (auf main steht eine andere, der neueste Stand steht in Abschnitt 4 Punkt 4), dann die ganze Zusammenarbeit allgemein vom Branch main und die Überschriften der Designrichtlinie. Hole ReiseLogBuch und ReiseLogBuch-Import nach CLAUDE.md mit add_repo dazu, sobald du sie brauchst. Veröffentlicht sind AppDesign 5.27.0, Reiselogbuch 3.83.0 und Import 1.6.0, kein Usertest ist offen. Frag 0063 (session_01HyGMKQENJHeSLzTQDFLeSR) mit send_message nach dem fertigen Stand der nächsten Version. Das Ja zum Veröffentlichen holst du beim Nutzer in deinem Chat ein. Seine Prioritäten: 1. Qualität, 2. Token, 3. Zeit. Antworten deutsch, per du, kurz.
```
