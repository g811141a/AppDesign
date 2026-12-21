# Übergabe an die nächste Sitzung

**Stand 22.12.2026** · geschrieben in ‚AppDesign 0058 – Vorarbeit Priorität 1 (Teil 2)‘ für ‚AppDesign 0059 – Vorarbeit Priorität 1 (Teil 3)‘. Die Sitzung 0056 veröffentlicht gleichzeitig 5.16.0 und 3.73.0. Diese Datei gilt nur auf dem Zweig `vorarbeit-prio1`; auf `main` steht eine andere.

## 1. Lagebild

| Teil | Stand während 0058 |
|---|---|
| AppDesign | `main` 5.15.0 · 5.16.0 auf `vorbereitung-5.16.0` (macht 0056) |
| Reiselogbuch | `main` 3.72.0 · 3.73.0 mit Fassung 5.16.0 auf `vorbereitung-3.73.0` (macht 0056) |

- In 0058 geprüft: `origin/main` hatte noch `AD_VERSION` 5.15.0. Den heutigen Stand zeigt `git fetch origin main` und `AD_VERSION` in `origin/main:v5/ui.js`.
- **Chatnummer:** nächste Sitzung **AppDesign 0059 – Vorarbeit Priorität 1 (Teil 3)**, danach 0060.
- **Modell und Aufwand:** `claude-opus-5-6`, Aufwand hoch. **Arbeitsgrenze:** 331.200. 0058 endete bei rund 310.000.
- **Sitzungskette:** 0058 hat Tiefe 3 von 8 (`get_session`), 0059 also voraussichtlich 4.
- **Nutzungsgrenze:** Fünf-Stunden-Grenze ‚allowed‘ beim Start von 0058.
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
| 2 | APD-142 mit den Stufen 3 bis 5 von APD-149 | **fertig:** `arbeit/APD-142 0058 Entscheidungsvorlage.md` |
| 3 | APD-135, was nach Schritt 4 offen ist | offen, **als Nächstes**, zusammen mit APD-136 lesen |
| 4 | APD-136, welche Elemente noch keine Bean sind | offen |
| 5 | APD-147: Zuordnung Prüfung → Bean, 4 Läufe gleichzeitig, grüne Ergebnisse über Versionen | offen |

**Fragen für das Sammelfenster**

- **Aus Thema 1 (Stufe 2):** Möglichkeit a oder b (Empfehlung a) · PDF quer oder hoch: a) hoch als Standard, Reiselogbuch quer (Empfehlung), b) alles hoch, c) alles quer · Wortlaut Abschnitt 7 · Bau-Frage mit Vorprüfungen, erst nach P-144.
- **Aus Thema 2 (Abschnitt 6 der Vorlage):** Vorlage auf `commands` mit Stufe 2 (Empfehlung ja) · Stufe 3 in zwei Versionen (a) · Breite der Seitenleiste wie die Hauptliste (a) · Stufe 4 mit vier kleinen Beans (a) · Fehler im Betragsfeld mit Stufe 2 beheben und ins Backlog des Reiselogbuchs, Priorität 1 (a) · Hinweisleiste als Form von `notice` (a).
- **In der Sammeldatei ganz nach oben:** der Fehler im Betragsfeld. Er speichert ohne Meldung einen falschen Betrag (Vorlage APD-142, Abschnitt 4; nachgestellt in Chromium und WebKit gegen 3.73.0).
- Zusammen sind das schon mehr als 4 Fragen. Deshalb gilt die Antwortzeile (2.1).

**Lesenotizen zu APD-135 und APD-136** (aus Backlog-Eintrag, Plan und Befund U; im Code noch nicht nachgeprüft):

- Offen sind genau zwei Dinge: **APD-135/B-3.4** (Gruppe C und D auf einer Musterseite prüfen) und **Paket 7** (APD-135/B-5 und Stufe ‚App‘). Zu Paket 7 ist entschieden: APD-135/B-5 ist festes Ziel, Schritte je mit eigener Bau-Frage (APD-135/J-27 neu). Stufe ‚App‘ erst mit der Prüfseite (APD-135/J-22), und nach einer kleineren Stufe fragt Claude jedes Mal (APD-135/J-23). Nicht neu fragen.
- **Gruppe C (11):** Rahmen, Seite still, Schwebende Schaltfläche, Schnellroll-Griff, Kompakte Ansicht, Kopfzeile, Oberster Eintrag, Textgröße, Navigation, Blatt, Offline. **Gruppe D (2):** Sichtbarer Bereich, Feld über der Tastatur (zuletzt oder nie, das zeigt nur das Gerät). Kopfzeile, Kompakte Ansicht und Navigation gehen voraussichtlich in Stufe 3 von APD-149 auf.
- **Beans in `ui.js` heute (18):** `longpress`, `liveregion`, `appearance`, `highlight`, `sourcehighlight`, `sync`, `alert`, `notice`, `application`, `storage`, `backup`, `recentlydeleted`, `segmentedcontrol`, `swipeactions`, `searchfield`, `scrollanchor`, `presentation`, `commands`; dazu `serviceworker` in einer eigenen Datei.
- **Schritte 1 bis 8 von APD-135/B-5:** `arbeit/APD-135 Befund U Bausteine ui.js.md` ab Zeile 198. Aus Schritt 3 fehlen danach noch Cursor am Ende, Eingabetaste, Leerzeichen, Feldfehler, Großschreibung und die beiden Titel-Bausteine – das ist der Stoff für die Grund-Bean `field` (APD-136, Vorlage APD-142 Abschnitt 3 Möglichkeit b). `ui.js` hat 5273 Zeilen, 23 Zeilen melden einen `resize`-Hörer an (Befund U zählte 21 Größen-Hörer).
- **Vorschlag für die Möglichkeiten** (Vermutung, zu prüfen): kein eigener Schritt APD-135/B-3.4 mehr, sondern jedes Element der Gruppe C beim Umbau zur Bean im Bean-Katalog prüfen, wie bei den Schritten 3 und 4. Dann blieben von APD-135 nur die Bündelung der Hörer und APD-135/B-5, und die Liste ‚noch keine Bean‘ stünde einmal in APD-136.
- **APD-147:** zuerst `arbeit/APD-147 0035 Zählung.md`, `arbeit/APD-147 0036 Entscheidung B E Ausmustern.md` und `arbeit/APD-147 0043 Messung Wartezeiten und Möglichkeiten.md`.

## 4. Auftrag und Regeln für 0059

1. Nur Zweig `vorarbeit-prio1`: dorthin committen und hochladen. **Nichts auf `main`, nichts auf die `vorbereitung-`-Zweige**, kein `los`, kein `vorbereiten`, kein `fassung`. An `v5/`, `tests/`, `werkzeug/` und am Reiselogbuch ändert sich nichts.
2. Je Thema `arbeit/<Thema> <Chatnummer> Entscheidungsvorlage.md`: Befund mit Quellen, Blick in den Bean-Katalog, Apple-Abgleich mit Quellen, Möglichkeiten mit Empfehlung; bei kleinen Themen dazu Testfall-Liste, Wortlaut-Entwurf und Bau-Frage. Schon Entschiedenes nicht neu fragen.
3. **Keine Zwischenfenster.** Am Ende eine Sammeldatei mit allen Entscheidungen und ein Fenster (bis 4 Fragen, sonst die Antwortzeile, 2.1). Das Fenster stellt die letzte Sitzung. An der Arbeitsgrenze selbst übergeben.
4. Jeder Wortlaut bleibt ein Entwurf (0 Nr. 29).

## 5. Danach

- Nach der Rückmeldung zu P-144 der Bau in kleinen Versionen, zuerst APD-149 Stufe 2, jeweils mit eigener Bau-Frage.
- APD-166 mit dem nächsten Vorlage-Thema; RLB-Themen erst nach den APD-Themen.
- Auffällig, nur genannt: R-3.3 nennt noch `setOpener(selector)`; Ursache von APD-176 weiter unbekannt. Toter Code zu `sideOver` steht jetzt in der Vorlage APD-142 (APD-142/F-6).

## 6. Arbeitsweise

- **Sparsam lesen:** 0057 und 0058 verbrauchten je ein Thema fast den ganzen Kontext. Schon der Beginn (Pflichtlektüre) kostet rund 120.000. Backlog-Einträge einzeln und erst beim Thema lesen (`node werkzeug/backlog.mjs APD-n | cut -c1-6000`), Code nur in Zeilenbereichen, Ausgaben mit `cut` und `head` kürzen.
- `doku-regeln` vor jedem Push von `arbeit/` oder `UEBERGABE.md`: im Ordner ReiseLogBuch `node tests/doku-regeln.mjs`; vorher in `ReiseLogBuch/tests` `npm install playwright@1.56.1` (`package.json` und `package-lock.json` danach löschen). Damit startet auch WebKit: `createRequire('/home/user/ReiseLogBuch/tests/')('playwright')`; Chromium über das vorinstallierte `require('playwright')`.
- Reiselogbuch zum Lesen: `add_repo` mit `access: read`, dann `git clone --depth 1 --branch vorbereitung-3.73.0 https://github.com/g811141a/reiselogbuch /home/user/ReiseLogBuch`; dazu `ln -sfn AppDesign /home/user/appdesign`.
- Nummern in `arbeit/` immer mit Themennummer (`APD-149/T-1`), auch die zweite in derselben Zeile, wenn ein anderer Buchstabe folgt.
- Apple-Seiten liefert `curl -sL https://developer.apple.com/documentation/<Pfad>.md` als Text.

## 7. Neue Vereinbarungen

- Keine.

## 8. Zuerst lesen

- Diese Datei, die ganze Zusammenarbeit (3.29.0), die Überschriften der Designrichtlinien, `node werkzeug/backlog.mjs`; dann Abschnitt 3 dieser Datei und die Quellen zu APD-135 und APD-136.

## 9. Starttext für die neue Sitzung

```
AppDesign 0059 – Vorarbeit Priorität 1 (Teil 3)

Arbeite im Repo g811141a/AppDesign auf dem Zweig vorarbeit-prio1 und lies dort zuerst UEBERGABE.md (auf main steht eine andere), dann die GANZE Zusammenarbeit allgemein (3.29.0), die Überschriften der Designrichtlinien und die Backlog-Köpfe mit node werkzeug/backlog.mjs. Hole g811141a/ReiseLogBuch nur zum Lesen dazu (Zweig vorbereitung-3.73.0). Auftrag: Vorarbeit nach 0 Nr. 25 zu den Themen mit Priorität 1 fortsetzen, Stand und Reihenfolge in UEBERGABE Abschnitt 3: APD-135, APD-136, APD-147. Nur vorbereiten, nichts bauen. Nur auf den Zweig vorarbeit-prio1 hochladen, nichts auf main, los nicht starten. Ich schlafe: keine Zwischenfenster, am Ende eine Sammeldatei und ein Fenster mit allen Entscheidungen, auch denen zu APD-149 Stufe 2 aus 0057 und zu APD-142 aus 0058. An der Arbeitsgrenze selbst übergeben und die nächste Sitzung selbst starten, so viele wie nötig bis zum Limit der Kette. Die Sitzung 0056 veröffentlicht gleichzeitig 5.16.0; warte nicht auf sie. Prioritäten: 1. Qualität, 2. Token, 3. Zeit.
```

**Name der neuen Sitzung:** ‚AppDesign 0059 – Vorarbeit Priorität 1 (Teil 3)‘. **Umgebung:** dieselbe wie 0058, Modell `claude-opus-5-6`, Aufwand hoch.
