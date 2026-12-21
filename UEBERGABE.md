# Übergabe an die nächste Sitzung

**Stand 22.12.2026** · geschrieben in ‚AppDesign 0057 – Vorarbeit Priorität 1‘ für ‚AppDesign 0058 – Vorarbeit Priorität 1 (Teil 2)‘. Die Sitzung 0056 veröffentlicht gleichzeitig 5.16.0 und 3.73.0. Diese Datei gilt nur auf dem Zweig `vorarbeit-prio1`; auf `main` steht eine andere.

## 1. Lagebild

| Teil | Stand, als 0057 begann |
|---|---|
| AppDesign | `main` 5.15.0 · 5.16.0 auf `vorbereitung-5.16.0` (macht 0056) |
| Reiselogbuch | `main` 3.72.0 · 3.73.0 mit Fassung 5.16.0 auf `vorbereitung-3.73.0` (macht 0056) |

- Ob 5.16.0 inzwischen auf `main` ist, habe ich nicht geprüft. Es zeigt `git fetch origin main` und `AD_VERSION` in `origin/main:v5/ui.js`.
- **Chatnummer:** nächste Sitzung **AppDesign 0058 – Vorarbeit Priorität 1 (Teil 2)**, danach 0059.
- **Modell und Aufwand:** `claude-opus-5-6`, Aufwand hoch. **Arbeitsgrenze:** 331.200. 0057 endete bei rund 295.000.
- **Sitzungskette:** 0057 hat Tiefe 2 von 8 (`get_session`), 0058 also voraussichtlich 3.
- **Nutzungsgrenze:** Fünf-Stunden-Grenze ‚allowed‘ beim Start von 0057.
- **Usertest P-144** (nur Reiselogbuch 3.73.0): Bericht und Rückfrage macht 0056. Die Vorarbeit wartet nicht darauf.

## 2. Entscheidungen des Nutzers (22.12.2026, im Fenster, in 0056)

Der Nutzer schläft. Wortlaut: `arbeit/0056 Fragen für die Nacht.md`.

1. 5.16.0 und 3.73.0 auf `main`, wenn der volle Prüflauf grün ist – **nur 0056**.
2. Priorität 1: **nur Vorarbeit**, nichts bauen.
3. Neue Sitzungen selbst starten, so viele wie nötig, höchstens bis zum Limit der Kette.
4. Fehler, die 5.16.0 aufhalten, darf 0056 auch in der App und in `ui.js` beheben.

## 3. Stand der Vorarbeit

| Nr. | Thema | Stand |
|---|---|---|
| 1 | APD-149 Stufe 2 `quicklook` | **fertig:** `arbeit/APD-149 Stufe 2 0057 Entscheidungsvorlage.md` |
| 2 | APD-142 mit den Stufen 3 bis 5 von APD-149 | offen, **als Nächstes** |
| 3 | APD-135, was nach Schritt 4 offen ist | offen |
| 4 | APD-136, welche Elemente noch keine Bean sind | offen |
| 5 | APD-147: Zuordnung Prüfung → Bean, 4 Läufe gleichzeitig, grüne Ergebnisse über Versionen | offen |

**Fragen für das Sammelfenster aus Thema 1:** Möglichkeit a oder b (Empfehlung a) · PDF quer oder hoch: a) hoch als Standard, Reiselogbuch quer (Empfehlung), b) alles hoch, c) alles quer · Wortlaut Abschnitt 7 · Bau-Frage mit Vorprüfungen, erst nach P-144.

**Hinweise für die offenen Themen** (beim Lesen aufgefallen, dort noch prüfen):

- **APD-142, Mehr-Schaltfläche mit Menü als eine Bean:** `commands.toolbar` (seit 5.15.0) zeichnet die Schaltfläche, kennt ihr Menü und öffnet es; die App gibt keinen Anker mehr an. Der Wunsch scheint damit im Code erfüllt. Offen ist, ob die Prüfungen `checkMehrKnopf` und `checkWachsen` am Katalog laufen.
- **APD-142, Lage der Seitenleiste beim Drehen:** gebaut als `scrollanchor` in 5.10.0.
- **Stufen 3 bis 5** bauen auf Stufe 2 auf: nur Befund und Möglichkeiten (0 Nr. 25). Grundlage: `arbeit/APD-149 0051 Analyse App auf Beans.md` (APD-149/K-7 bis APD-149/K-13), `arbeit/APD-142 0022 Bestandsaufnahme.md` (APD-142/B-33, APD-142/B-42, APD-142/B-45, APD-142/B-49).
- **`data-command` doppelt im Dokument:** `presentation` nimmt bei der Suche nach der Quelle den ersten Treffer im Dokument. Kopfzeile und Fenster brauchen deshalb verschiedene Kennungen (APD-149/T-20). Das betrifft auch `navigationbar`.
- **APD-135:** APD-135/B-3.4 ist laut Backlog-Eintrag ein eigener Schritt, dazu Paket 7 mit APD-135/B-5 (`ui.js` in Module). Quelle: `arbeit/APD-135 Konsolidierung 3 Befund und Plan.md`.
- **APD-147:** zuerst `arbeit/APD-147 0035 Zählung.md`, `arbeit/APD-147 0036 Entscheidung B E Ausmustern.md` und `arbeit/APD-147 0043 Messung Wartezeiten und Möglichkeiten.md`.

## 4. Auftrag und Regeln für 0058

1. Nur Zweig `vorarbeit-prio1`: dorthin committen und hochladen. **Nichts auf `main`, nichts auf die `vorbereitung-`-Zweige**, kein `los`, kein `vorbereiten`, kein `fassung`. An `v5/`, `tests/`, `werkzeug/` und am Reiselogbuch ändert sich nichts.
2. Je Thema `arbeit/<Thema> <Chatnummer> Entscheidungsvorlage.md`: Befund mit Quellen, Blick in den Bean-Katalog, Apple-Abgleich mit Quellen, Möglichkeiten mit Empfehlung; bei kleinen Themen dazu Testfall-Liste, Wortlaut-Entwurf und Bau-Frage. Schon Entschiedenes nicht neu fragen.
3. **Keine Zwischenfenster.** Am Ende eine Sammeldatei mit allen Entscheidungen und ein Fenster (bis 4 Fragen, sonst die Antwortzeile, 2.1). Das Fenster stellt die letzte Sitzung. An der Arbeitsgrenze selbst übergeben.
4. Jeder Wortlaut bleibt ein Entwurf (0 Nr. 29).

## 5. Danach

- Nach der Rückmeldung zu P-144 der Bau in kleinen Versionen, zuerst APD-149 Stufe 2, jeweils mit eigener Bau-Frage.
- APD-166 mit dem nächsten Vorlage-Thema; RLB-Themen erst nach den APD-Themen.
- Auffällig, nur genannt: R-3.3 nennt noch `setOpener(selector)`; toter Code `sideOver` im Reiselogbuch; Ursache von APD-176 weiter unbekannt.

## 6. Arbeitsweise

- **Sparsam lesen:** 0057 verbrauchte für ein Thema fast den ganzen Kontext. Backlog-Einträge einzeln und erst beim Thema lesen (`node werkzeug/backlog.mjs APD-n | cut -c1-6000`), Code nur in Zeilenbereichen, Ausgaben mit `cut` und `head` kürzen.
- `doku-regeln` vor jedem Push von `arbeit/` oder `UEBERGABE.md`: im Ordner ReiseLogBuch `node tests/doku-regeln.mjs`; vorher in `ReiseLogBuch/tests` `npm install playwright@1.56.1` (`package.json` und `package-lock.json` danach löschen).
- Nummern in `arbeit/` immer mit Themennummer (`APD-149/T-1`), auch die zweite in derselben Zeile, wenn ein anderer Buchstabe folgt.
- Apple-Seiten liefert `curl -sL https://developer.apple.com/documentation/<Pfad>.md` als Text.

## 7. Neue Vereinbarungen

- Keine.

## 8. Zuerst lesen

- Diese Datei, die ganze Zusammenarbeit (3.29.0), die Überschriften der Designrichtlinien, `node werkzeug/backlog.mjs`; dann der Eintrag APD-142.

## 9. Starttext für die neue Sitzung

```
AppDesign 0058 – Vorarbeit Priorität 1 (Teil 2)

Arbeite im Repo g811141a/AppDesign auf dem Zweig vorarbeit-prio1 und lies dort zuerst UEBERGABE.md (auf main steht eine andere), dann die GANZE Zusammenarbeit allgemein (3.29.0), die Überschriften der Designrichtlinien und die Backlog-Köpfe mit node werkzeug/backlog.mjs. Hole g811141a/ReiseLogBuch nur zum Lesen dazu (Zweig vorbereitung-3.73.0). Auftrag: Vorarbeit nach 0 Nr. 25 zu den Themen mit Priorität 1 fortsetzen, Stand und Reihenfolge in UEBERGABE Abschnitt 3: APD-142 (mit den Stufen 3 bis 5 von APD-149), APD-135, APD-136, APD-147. Nur vorbereiten, nichts bauen. Nur auf den Zweig vorarbeit-prio1 hochladen, nichts auf main, los nicht starten. Ich schlafe: keine Zwischenfenster, am Ende eine Sammeldatei und ein Fenster mit allen Entscheidungen, auch denen zu APD-149 Stufe 2 aus 0057. An der Arbeitsgrenze selbst übergeben und die nächste Sitzung selbst starten, so viele wie nötig bis zum Limit der Kette. Die Sitzung 0056 veröffentlicht gleichzeitig 5.16.0; warte nicht auf sie. Prioritäten: 1. Qualität, 2. Token, 3. Zeit.
```

**Name der neuen Sitzung:** ‚AppDesign 0058 – Vorarbeit Priorität 1 (Teil 2)‘. **Umgebung:** dieselbe wie 0057, Modell `claude-opus-5-6`, Aufwand hoch.
