# Übergabe an die nächste Sitzung

**Stand 22.12.2026** · geschrieben in ‚AppDesign 0056 – Veröffentlichung 5.16.0‘ für ‚AppDesign 0057 – Vorarbeit Priorität 1‘. Beide Sitzungen laufen über Nacht **gleichzeitig**: 0056 veröffentlicht 5.16.0, 0057 macht die Vorarbeit.

## 1. Lagebild

| Teil | auf `main`, als diese Datei entstand | Vorbereitungs-Zweig |
|---|---|---|
| AppDesign | 5.15.0 (`7b00269`) | 5.16.0 – `vorbereitung-5.16.0` (macht 0056) |
| Reiselogbuch | 3.72.0, Fassung 5.15.0 (`0a6b1c7`) | 3.73.0, Fassung 5.16.0 – `vorbereitung-3.73.0` (macht 0056) |

- Ob 5.16.0 inzwischen veröffentlicht ist, zeigt `git fetch origin main` und `AD_VERSION` in `origin/main:v5/ui.js`.
- **Chatnummer:** nächste Sitzung **AppDesign 0057 – Vorarbeit Priorität 1**, danach 0058.
- **Modell und Aufwand:** `claude-opus-5-6`, Aufwand hoch. **Arbeitsgrenze:** 331.200 (Fenster 400.000, Autocompact 92 %).
- **Sitzungskette:** 0056 hat Tiefe 1 von 8.
- **Nutzungsgrenze:** `get_session` nannte in 0056 keine. Aus 0053: Sieben-Tage-Grenze ‚allowed_warning‘, Rücksetzung 24.12.2026 08:00 MEZ.
- **Usertest P-144** (nur Reiselogbuch 3.73.0) gilt erst nach der Veröffentlichung; Bericht und Rückfrage dazu macht 0056. 0057 wartet nicht darauf.

## 2. Entscheidungen des Nutzers (22.12.2026, im Fenster, in 0056)

Der Nutzer schläft. Wortlaut: `arbeit/0056 Fragen für die Nacht.md`.

1. 5.16.0 und 3.73.0 auf `main`, wenn der volle Prüflauf grün ist – **nur 0056**.
2. Priorität 1: **nur Vorarbeit**, nichts bauen.
3. Neue Sitzungen selbst starten, so viele wie nötig, höchstens bis zum Limit der Kette.
4. Fehler, die 5.16.0 aufhalten, darf 0056 auch in der App und in `ui.js` beheben.

## 3. Auftrag für 0057: Vorarbeit (0 Nr. 25)

1. **Zweig:** nur `vorarbeit-prio1` (von `vorbereitung-5.16.0` abgezweigt). Dorthin committen und hochladen. **Nichts auf `main`, nichts auf die `vorbereitung-`-Zweige**, kein `los`, kein `vorbereiten`, kein `fassung`; an `v5/`, `tests/`, `werkzeug/` und am Reiselogbuch ändert sich nichts.
2. **Reihenfolge:** APD-149 Stufe 2 (`quicklook`, zugleich APD-142 Schritt 5) · APD-142 (Mehr-Schaltfläche mit Menü als eine Bean, Lage der Seitenleiste beim Drehen, Teile aus APD-142/J-13) mit den Stufen 3 bis 5 von APD-149 · APD-135 (was nach Schritt 4 noch offen ist) · APD-136 (welche Elemente noch keine Bean sind) · APD-147 (Zuordnung Prüfung → Bean, 4 Läufe gleichzeitig, grüne Ergebnisse über Versionen).
3. **Je Thema** `arbeit/<Thema> 0057 Entscheidungsvorlage.md`: Befund mit Quellen, Blick in den Bean-Katalog, Apple-Abgleich mit Quellen, Möglichkeiten mit Empfehlung; bei kleinen Themen dazu Testfall-Liste, Wortlaut-Entwurf und Bau-Frage. Was auf Ungebautem aufbaut, bekommt nur Befund und Möglichkeiten. Schon Entschiedenes nicht neu fragen – es steht im Backlog-Eintrag.
4. **Keine Zwischenfenster.** Am Ende eine Sammeldatei mit allen Entscheidungen und ein Fenster (bis 4 Fragen, sonst die Antwortzeile, 2.1). An der Arbeitsgrenze selbst übergeben (0058 …); das Sammelfenster stellt die letzte Sitzung.
5. **Regeln:** Jeder Wortlaut bleibt ein Entwurf (0 Nr. 29).

## 4. Danach

- Nach der Rückmeldung zu P-144 der Bau in kleinen Versionen, zuerst APD-149 Stufe 2, jeweils mit eigener Bau-Frage.
- APD-166 mit dem nächsten Vorlage-Thema; RLB-Themen erst nach den APD-Themen.
- Auffällig, nur genannt: R-3.3 nennt noch `setOpener(selector)`; toter Code `sideOver` im Reiselogbuch. Die Ursache des Wacklers APD-176 ist weiter unbekannt (`arbeit/APD-161 0056 Stand Hilfsagenten.md`).

## 5. Arbeitsweise

- **Sparsam lesen:** gezielt Zeilen; nie `grep` auf `BACKLOG.md` ohne `cut -c`; Einträge mit `node werkzeug/backlog.mjs APD-n`.
- `doku-regeln` vor jedem Push von `arbeit/` oder `UEBERGABE.md`: im Ordner ReiseLogBuch `node tests/doku-regeln.mjs`; vorher in `ReiseLogBuch/tests` `npm install playwright@1.56.1` (`package.json` und `package-lock.json` danach löschen).
- Nummern in `arbeit/` immer mit Themennummer (`APD-149/T-1`).

## 6. Neue Vereinbarungen

- Keine Regeländerung.

## 7. Zuerst lesen

- Diese Datei, die ganze Zusammenarbeit (3.29.0), die Überschriften der Designrichtlinien, `node werkzeug/backlog.mjs`; dann die Einträge APD-149 und APD-142.

## 8. Starttext für die neue Sitzung

```
AppDesign 0057 – Vorarbeit Priorität 1

Arbeite im Repo g811141a/AppDesign auf dem Zweig vorarbeit-prio1 (gibt es ihn auf GitHub noch nicht: von origin/vorbereitung-5.16.0 anlegen) und lies dort zuerst UEBERGABE.md (auf main steht eine andere), dann die GANZE Zusammenarbeit allgemein (3.29.0), die Überschriften der Designrichtlinien und die Backlog-Köpfe mit node werkzeug/backlog.mjs. Hole g811141a/ReiseLogBuch nur zum Lesen dazu (Zweig vorbereitung-3.73.0). Auftrag: Vorarbeit nach 0 Nr. 25 zu den Themen mit Priorität 1 in der Reihenfolge aus UEBERGABE Abschnitt 3: APD-149 Stufe 2, APD-142, APD-135, APD-136, APD-147. Nur vorbereiten, nichts bauen. Nur auf den Zweig vorarbeit-prio1 hochladen, nichts auf main, los nicht starten. Ich schlafe: keine Zwischenfenster, am Ende eine Sammeldatei und ein Fenster mit allen Entscheidungen. An der Arbeitsgrenze selbst übergeben und die nächste Sitzung selbst starten, so viele wie nötig bis zum Limit der Kette. Die Sitzung 0056 veröffentlicht gleichzeitig 5.16.0; warte nicht auf sie. Prioritäten: 1. Qualität, 2. Token, 3. Zeit.
```

**Name der neuen Sitzung:** ‚AppDesign 0057 – Vorarbeit Priorität 1‘. **Umgebung:** dieselbe wie 0056 (mit WebKit), Modell `claude-opus-5-6`, Aufwand hoch.
