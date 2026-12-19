# Übergabe an die nächste Sitzung

**Stand 19.12.2026** · geschrieben in ‚AppDesign 0049 – APD-149‘. Übergabe ohne Rückfrage nach dem Zusammenfassen der Sitzung (0 Nr. 13), nach dem Veröffentlichen und dem Bericht.

Die vorige Fassung dieser Datei (AppDesign 0048) steht im Git-Verlauf, Commit `907877c`.

## 1. Lagebild

| Teil | Version |
|---|---|
| Reiselogbuch | **3.71.0** (Fassung 5.14.0), `main` `859105f` |
| AppDesign | **5.14.0**, `main` `937effd` (danach nur diese Datei und `arbeit/`) |
| Zusammenarbeit allgemein | **3.27.0** |
| `CLAUDE.md` | AppDesign **2.18.0** · Reiselogbuch **3.13.0** |

- **Chatnummer:** nächste Sitzung **AppDesign 0050 – Usertest P-142**, danach 0051.
- **Modell und Aufwand (get_session):** `claude-opus-5-5`, Aufwand hoch, kein Rückfall. Umgebung ‚anthropic_cloud‘ mit WebKit.
- **Autocompact (get_session):** an, `threshold` 367.000 (Fenster 380.000); Arbeitsgrenze der Hauptsitzung **330.000**. Die Sitzung 0049 wurde trotzdem zusammengefasst, während `los` lief. Wie hoch der Kontext da stand, ist nicht gemessen; vor `los` zeigte `messung.mjs` 257.326.
- **Nutzungsgrenze:** Fünf-Stunden-Grenze, Status ‚allowed‘, Rücksetzung 19.12.2026 13:40 MEZ.
- **Offene Usertests:** **P-142** (Reiselogbuch 3.71.0 / AppDesign 5.14.0), sechs Fälle P-142/0 bis /5 – vollständig im CHANGELOG 3.71.0 des Reiselogbuchs und in `arbeit/APD-149 0049 Bericht 5.14.0.md`.
- **Sitzungsgröße bei der Übergabe:** Kontext rund 113.000 nach einer Zusammenfassung (`messung.mjs`).

## 2. Ergebnisse der Sitzung 0049

- **APD-149 Schritt 1 gebaut** (Möglichkeit c, Nutzer im Fenster): AppDesign 5.14.0 – die alten Wege von `ui.js` (`openMenu`, `confirmPop`/`choosePop`, `openDialog`, `alert`/`inform`, Dateiauswahl `backup`, Wischen in `recentlydeleted`) legen ihren Eintrag auf `AD.presentation`; getönt und freigegeben wird nur noch dort. APD-150 mit gelöst. Neue Option `sourceItem` für `AD.inform`/`AD.alert.showModal` (Nachtrag zum Wortlaut freigegeben). Reiselogbuch 3.71.0 nutzt sie für die Meldung zur Ausgabe. Umgesetzt durch einen Hilfsagenten; Stand `arbeit/APD-149 0049 Stand Hilfsagenten.md`.
- **Veröffentlicht:** voller Prüflauf, 202 Läufe in 124:45 min grün, Pages beide ‚success‘. Bericht: `arbeit/APD-149 0049 Bericht 5.14.0.md`.
- **Wackler:** `ablauf-navigation (Text 53) · webkit` (Reiselogbuch) – unter Last rot (`locator.click` auf `#side .side-row[data-id="a"]`, ‚not visible‘, 30 s), allein grün. **Noch in keinem Backlog-Punkt** – `vorbereiten` bricht ab, bis er drinsteht.
- **Hinweise zu P-141/1 und APD-135/T-35** stehen jetzt in beiden CHANGELOGs (erledigt, Abschnitt 3 Punkt 4 der vorigen Übergabe).
- **Fehler in dieser Sitzung (gelernt):** Eine Kette `… | tail -1 && git push` verdeckte ein rotes `doku-regeln`. Dadurch kam ein fehlerhafter Backlog-Stand auf `main` und wurde danach korrigiert. Lehre: `doku-regeln` nie in einer Röhre vor `&&`. Ein Schritt eines offenen Themas wird nur als Vermerk im Eintrag ‚bereit‘ genannt, nicht als Zeile in ‚0.‘ (APD-158/T-1, T-4).

## 3. Nächster Schritt (für AppDesign 0050)

1. **Lagebild als eigene Antwort** (`lagebild.mjs 0050`, ergänzt aus get_session), denn es gibt den offenen Usertest P-142 (0 Nr. 15, Nr. 22). Im Fenster die Rückmeldung zu P-142/0 bis /5 abfragen, ohne Empfehlung.
2. Im selben Fenster: **Wackler `ablauf-navigation (Text 53) · webkit` ins Backlog?** (0 Nr. 2, Nr. 24) – Vorschlag: neuer Punkt APD-176, Priorität 2 wie APD-173. Text: Name, Teil und Browser in einer Zeile, Version 5.14.0 / 3.71.0, Fehlerbild wie oben. Muss vor dem nächsten `vorbereiten` erledigt sein.
3. Gefundene Fehler aus P-142 zuerst beseitigen.
4. Danach **APD-149 Schritt 2:** die App auf `commands` zusammen mit APD-142 (Mehr-Schaltfläche); Kasten ‚Ereignisse‘ nur auf Nachfrage. Nach 0 Nr. 25 (Stand im Eintrag, Möglichkeiten, Testfall-Liste, Wortlaut, Bau-Frage).
5. Danach laut Reihenfolge: APD-142 mit APD-136, APD-147 b/c; dann Priorität 2 (APD-173 zuerst, APD-174, APD-175), dann Priorität 3.

## 4. Danach

- RLB-Themen erst nach den APD-Themen.
- ‚APD-169 Programm 26 px‘ nur auf Nachfrage.
- Kleinigkeit für einen nächsten Bau (noch nicht im Backlog, mit ‚Ins Backlog übernehmen?‘ fragen): `ALTE_NAMEN` in `tests/schnittstelle.mjs` nennt die veralteten Ziele `appearanceMenuItem` und `scrollRowHtml` (richtig: `AD.appearance.menuItem`, `AD.segmentedcontrol.html` mit `row`).
- Vorschlag an den Nutzer (noch nicht gestellt): Regel für die Übergabe vor dem automatischen Zusammenfassen (0 Nr. 13 und 2.2: liegt die Autocompact-Schwelle unter 500.000, gilt eine Grenze von etwa 90 % der Schwelle). Wortlaut vorlegen. Neue Beobachtung aus 0049: Die Sitzung wurde während des langen `los` zusammengefasst, obwohl die Arbeitsgrenze 330.000 beachtet war. Der Kontext wuchs offenbar durch die Wächter- und Hintergrundmeldungen. Vorschlag dazu: vor einem `los` über etwa 250.000 erst übergeben und die neue Sitzung `los` starten lassen.
- Die wöchentliche Backlog-Erinnerung (geplante Aufgabe) schlug am 14.12.2026 fehl, weil die Nutzungsgrenze erreicht war. Nur zur Kenntnis.

## 5. Arbeitsweise

- `los` losgelöst (`setsid nohup … > <log> &`) mit Wächter (Bash im Hintergrund, `while kill -0 <pid>`); der Wächter endet nach höchstens 2 h – dann neu starten.
- `doku-regeln` (im Reiselogbuch `node tests/doku-regeln.mjs`) vor jedem Push von Backlog, `arbeit/` oder `UEBERGABE.md` – allein ausführen und das Ergebnis lesen, nicht in einer Röhre. Lokale Nummern immer mit Elternnummer je Zeile (APD-149/S-19, nicht S-19), auch im CHANGELOG (APD-78/S-1).
- `los` verlangt bei jedem fett gesetzten Absatz im neuen CHANGELOG-Abschnitt eine Zeile ‚AD-Bean: …‘, auch bei einem Hinweis (‚AD-Bean: keine, weil …‘).
- `lagebild.mjs` liest den lokalen Zweig `main` (APD-171): vorher `git fetch origin main`.
- `stufe` gibt eine sehr lange Zeile aus – nur gekürzt lesen.
- Den Kontext vor jedem größeren Schritt mit `messung.mjs` ablesen.

## 6. Neue Vereinbarungen

- Keine neuen Regeln. Freigegeben in 0049: Wortlaut der Designrichtlinie, Liste 15, Zeilen `presentation` und `alert` (steht in Designrichtlinie allgemein 5.14.0).

## 7. Zuerst lesen

- Diese Datei, die ganze Zusammenarbeit (3.27.0), die Überschriften der Designrichtlinien, `node werkzeug/backlog.mjs`.
- Für P-142: CHANGELOG 3.71.0 im Reiselogbuch (Testfälle) oder `arbeit/APD-149 0049 Bericht 5.14.0.md`.
- Für APD-149 Schritt 2: `node werkzeug/backlog.mjs APD-149` und die dort genannten `arbeit/`-Dateien.

## 8. Starttext für die neue Sitzung

```
AppDesign 0050 – Usertest P-142

Lies im Repo g811141a/AppDesign zuerst UEBERGABE.md (Branch main), dann die GANZE Zusammenarbeit allgemein (main 3.27.0), die Überschriften der Designrichtlinien und die Backlog-Köpfe mit node werkzeug/backlog.mjs. Hole g811141a/ReiseLogBuch dazu. AppDesign 5.14.0 und Reiselogbuch 3.71.0 sind veröffentlicht, Usertest P-142 ist offen. Zuerst das Lagebild (lagebild.mjs 0050, ergänzt aus get_session) als eigene Antwort mit der Frage nach P-142 und nach dem Wackler ablauf-navigation (Text 53) · webkit fürs Backlog (UEBERGABE Abschnitt 3); danach APD-149 Schritt 2. Komm dem automatischen Zusammenfassen zuvor (Grenze 330.000). Prioritäten: 1. Qualität, 2. Token, 3. Zeit.
```

**Name der neuen Sitzung:** ‚AppDesign 0050 – Usertest P-142‘. **Umgebung:** dieselbe wie 0049 (mit WebKit).
