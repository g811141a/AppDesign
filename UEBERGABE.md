# Übergabe an die nächste Sitzung

**Stand 22.12.2026** · geschrieben in ‚AppDesign 0059 – Vorarbeit Priorität 1 (Teil 3)‘ für ‚AppDesign 0060 – Katalog und Vorlage aus Beans‘. Diese Datei gilt nur auf dem Zweig `vorarbeit-prio1`; auf `main` steht eine andere.

## 1. Lagebild

- In 0059 stand `origin/main` auf dem Commit `7b00269` (Übergabe 0054 → 0055). 5.16.0 mit 3.73.0 veröffentlicht die Sitzung 0056. Stand zu Beginn prüfen: `git fetch origin main` und `AD_VERSION` in `origin/main:v5/ui.js`.
- **Chatnummer:** nächste Sitzung **AppDesign 0060 – Katalog und Vorlage aus Beans**, danach 0061. **Sitzungskette:** 0059 hatte Tiefe 4 von 8, 0060 also voraussichtlich 5.
- **Modell und Aufwand:** `claude-opus-5-6`, Aufwand hoch. **Arbeitsgrenze:** 331.200.
- **Usertest P-144** (Reiselogbuch 3.73.0): Bericht und Rückfrage macht 0056.

## 2. Entscheidungen des Nutzers

- 22.12.2026, in 0056: 5.16.0 und 3.73.0 veröffentlicht nur 0056 · Priorität 1 nur Vorarbeit · neue Sitzungen selbst starten bis zum Limit der Kette.
- **22.12.2026, im Chat von 0059, wörtlich:** ‚Bei Gelegenheit adaptieren: der katalog (vorlage?) sollte auch mit den beans gestaltet werden‘ und danach **‚Nicht nur aufnehmen sondern gleich umbauen. Gute nacht!‘** Das ist das Ja zum Umbau von Bean-Katalog und Vorlage. Zum Veröffentlichen hat der Nutzer nichts gesagt.

## 3. Auftrag für 0060

**Teil A, zuerst: Bean-Katalog und Vorlage auf die heutigen Beans umbauen.**

1. Umfang und Befund: `arbeit/APD-136 0059 Entscheidungsvorlage.md`, Abschnitt 2 (APD-136/X-1, X-7) und Abschnitt 4 (Tabelle, Zeile ‚jetzt‘); für die Vorlage dazu `arbeit/APD-142 0058 Entscheidungsvorlage.md`, Abschnitt 1 (APD-142/T-38 bis T-40).
   - `katalog/index.html` (253 Zeilen): Mehr-Menü über `commands`, Liste mit `scrollanchor`; die 5 Katalogdateien `backup`, `longpress`, `recentlydeleted`, `sourcehighlight`, `swipeactions` ohne `openMenu`, `confirmPop`, `inform`. Zeigt eine Datei einen alten Weg absichtlich vor, bleibt er und wird genannt.
   - `vorlage/index.html` (416 Zeilen): Menüs über `commands`, Fenster, Sprechblase und Meldung über `presentation`; danach kein `openMenu`, `openDialog`, `confirmPop`, `inform`, `dlgDirty` und kein `sourcehighlight.sourceItem` mehr. Vorbild für die Umstellung: `index.html` des Reiselogbuchs 3.73.0 (nutzt keinen alten Weg mehr).
   - Kopfzeile und Seitenleiste bleiben, wie sie sind (kommen mit Stufe 3). `v5/ui.js` und `v5/design.css` bleiben unverändert. Fehlt einer Bean etwas, nicht in `ui.js` bauen, sondern notieren.
2. Testfall-Liste vor dem Bau (0 Nr. 1) in `arbeit/` (APD-136, Chatnummer 0060), danach bauen. Aussehen und Bedienung bleiben gleich. Hilfsagent oder selbst nach 0 Nr. 30.
3. Prüfen: neue Prüfung erst rot gegen den Stand vor dem Umbau, danach `bean-katalog`, `bausteine-pruefseite` (alle Teile) und `schnittstelle-regeln` in Chromium und WebKit, dazu `--gegenprobe katalog` und `--gegenprobe pruefseite`. Die Prüfseite liest die Vorlage der **Fassung** 5.16.0, für den Umbau also gegen eine Kopie prüfen, nie `fassung/5.16.0/` ändern (R-10.3). Prüfdateien in `tests/` dürfen dafür angepasst werden.
4. Nur auf `vorarbeit-prio1` hochladen. **Nichts auf `main`, kein `los`, kein `vorbereiten`, kein `fassung`.** Die Veröffentlichung kommt als Bau-Frage in das Sammelfenster.

**Teil B, danach: Sammeldatei und Fenster.** Alle fünf Vorlagen sind fertig. Eine Datei mit allen Entscheidungen, dann ein Fenster (mehr als 4 Fragen, also Antwortzeile, 2.1). In der Sammeldatei ganz oben: der Fehler im Betragsfeld, der ohne Meldung falsche Beträge speichert (Vorlage APD-142, Abschnitt 4).

| Vorlage | Fragen mit Empfehlung |
|---|---|
| `arbeit/APD-149 Stufe 2 0057 Entscheidungsvorlage.md` | Möglichkeit a · PDF hoch als Standard, Reiselogbuch quer (a) · Wortlaut Abschnitt 7 · Bau-Frage Abschnitt 8 mit Vorprüfungen a, erst nach P-144 |
| `arbeit/APD-142 0058 Entscheidungsvorlage.md` | Abschnitt 6. Frage 1 (Vorlage auf `commands`) ist durch den Auftrag entschieden. **Frage 4 ist ersetzt** durch Frage 1 der Vorlage APD-136, weil die alte Empfehlung R-1.13 widerspricht |
| `arbeit/APD-135 0059 Entscheidungsvorlage.md` | abschließen, Rest in APD-136 (a) |
| `arbeit/APD-136 0059 Entscheidungsvorlage.md` | Stufe 4 mit `field` davor (a) · Pakete 1 bis 4 (a) |
| `arbeit/APD-147 0059 Entscheidungsvorlage.md` | neue Stufe ‚Werkzeug‘ mit Wortlaut (a) · 4 Läufe gleichzeitig beim nächsten vollen Prüflauf einmal versuchen (a) |
| neu aus Teil A | Umbau von Katalog und Vorlage mit welcher Version veröffentlichen? |

**Regeln:** keine Zwischenfenster, der Nutzer schläft. Jeder Wortlaut bleibt ein Entwurf (0 Nr. 29). An der Arbeitsgrenze selbst übergeben.

## 4. Auffällig, nur genannt

- Die Zahlen in APD-135, APD-136 und APD-147 stammen aus eigener Zerlegung von `ui.js` und dem Vergleich der Fassungen; das Messskript für die Hörer liegt in `arbeit/APD-135 0059 Hörer messen.mjs`.
- R-3.3 nennt noch `setOpener(selector)`; Ursache von APD-176 weiter unbekannt.

## 5. Danach

- Nach der Rückmeldung zu P-144 der Bau in kleinen Versionen, zuerst APD-149 Stufe 2, jeweils mit eigener Bau-Frage. APD-166 mit dem nächsten Vorlage-Thema; RLB-Themen erst nach den APD-Themen.

## 6. Arbeitsweise

- **Sparsam lesen:** Schon der Beginn (Pflichtlektüre) kostet rund 120.000. Backlog-Einträge einzeln und erst beim Thema lesen (`node werkzeug/backlog.mjs APD-n | cut -c1-6000`), Code nur in Zeilenbereichen, Ausgaben mit `cut` und `head` kürzen.
- `doku-regeln` vor jedem Push von `arbeit/` oder `UEBERGABE.md`: im Ordner ReiseLogBuch `node tests/doku-regeln.mjs`; vorher in `ReiseLogBuch/tests` `npm install playwright@1.56.1` (`package.json` und `package-lock.json` danach löschen). Damit startet auch WebKit: `createRequire('/home/user/ReiseLogBuch/tests/')('playwright')`; Chromium über das vorinstallierte `require('playwright')`.
- Reiselogbuch zum Lesen: `add_repo` mit `access: read`, dann `git clone --depth 1 --branch vorbereitung-3.73.0 https://github.com/g811141a/reiselogbuch /home/user/ReiseLogBuch`; dazu `ln -sfn AppDesign /home/user/appdesign`.
- Nummern in `arbeit/` immer mit Themennummer (`APD-149/T-1`), auch die zweite in derselben Zeile, wenn ein anderer Buchstabe folgt.
- Apple-Seiten liefert `curl -sL https://developer.apple.com/documentation/<Pfad>.md` als Text.
- Chromium für Playwright 1.56.1 braucht die Verweise aus der AppDesign-`CLAUDE.md` (‚Tests einrichten‘), sonst meldet die Prüfung ‚chromium fehlt‘.

## 7. Neue Vereinbarungen

- Keine.

## 8. Zuerst lesen

- Diese Datei, die ganze Zusammenarbeit (3.29.0), die Überschriften der Designrichtlinien, `node werkzeug/backlog.mjs`; dann die in Abschnitt 3 Teil A genannten Stellen. Die übrigen Vorlagen erst für Teil B.

## 9. Starttext für die neue Sitzung

```
AppDesign 0060 – Katalog und Vorlage aus Beans

Arbeite im Repo g811141a/AppDesign auf dem Zweig vorarbeit-prio1 und lies dort zuerst UEBERGABE.md (auf main steht eine andere), dann die GANZE Zusammenarbeit allgemein (3.29.0), die Überschriften der Designrichtlinien und die Backlog-Köpfe mit node werkzeug/backlog.mjs. Hole g811141a/ReiseLogBuch nur zum Lesen dazu (Zweig vorbereitung-3.73.0). Auftrag nach UEBERGABE Abschnitt 3: Teil A Bean-Katalog und Vorlage auf die heutigen Beans umbauen (der Nutzer hat das am 22.12.2026 im Chat von 0059 angeordnet: ‚gleich umbauen‘), mit Testfall-Liste und Prüfungen; Teil B Sammeldatei und ein Fenster mit allen Entscheidungen aus den fünf Vorlagen. Nur auf den Zweig vorarbeit-prio1 hochladen, nichts auf main, los nicht starten. Der Nutzer schläft: keine Zwischenfenster. An der Arbeitsgrenze selbst übergeben und die nächste Sitzung selbst starten, bis zum Limit der Kette. Prioritäten: 1. Qualität, 2. Token, 3. Zeit.
```

**Name der neuen Sitzung:** ‚AppDesign 0060 – Katalog und Vorlage aus Beans‘. **Umgebung:** dieselbe wie 0059, Modell `claude-opus-5-6`, Aufwand hoch.
