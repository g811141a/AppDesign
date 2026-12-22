# Übergabe an die nächste Sitzung

**Stand 22.12.2026** · geschrieben in ‚AppDesign 0060 – Katalog und Vorlage aus Beans‘ für ‚AppDesign 0061 – Entscheidungen Vorarbeit Priorität 1‘. Diese Datei gilt nur auf dem Zweig `vorarbeit-prio1`; auf `main` steht eine andere.

## 1. Lagebild

- In 0060 stand `origin/main` auf dem Commit `7b00269` (AppDesign 5.15.0). 5.16.0 mit 3.73.0 veröffentlicht die Sitzung 0056. Stand zu Beginn prüfen: `git fetch origin main` und `AD_VERSION` in `origin/main:v5/ui.js`.
- **Chatnummer:** nächste Sitzung **AppDesign 0061 – Entscheidungen Vorarbeit Priorität 1**, danach 0062. **Sitzungskette:** 0060 hatte Tiefe 5 von 8, 0061 also voraussichtlich 6.
- **Modell und Aufwand:** `claude-opus-5-6`, Aufwand hoch. **Arbeitsgrenze:** 331.200.
- **Usertest P-144** (Reiselogbuch 3.73.0): Bericht und Rückfrage macht 0056.
- Grund der Übergabe: 0060 wurde automatisch zusammengefasst (0 Nr. 13).

## 2. Entscheidungen des Nutzers

- 22.12.2026, in 0056: 5.16.0 und 3.73.0 veröffentlicht nur 0056 · Priorität 1 nur Vorarbeit · neue Sitzungen selbst starten bis zum Limit der Kette.
- 22.12.2026, im Chat von 0059, wörtlich: ‚Nicht nur aufnehmen sondern gleich umbauen. Gute nacht!‘ Das ist das Ja zum Umbau von Bean-Katalog und Vorlage. Zum Veröffentlichen hat der Nutzer nichts gesagt.
- In 0060 hat der Nutzer nichts geschrieben und nichts entschieden.

## 3. Erledigt in 0060

- **Teil A:** `vorlage/index.html`, `katalog/index.html` und 5 Katalogdateien sind auf `commands`, `presentation` und `scrollanchor` umgebaut, mit Prüfungen in `tests/schnittstelle.mjs`, `tests/katalog.mjs` und `tests/pruefseite.mjs`. Testfälle: `arbeit/APD-136 0060 Testfall-Liste.md`, Ergebnisse: `arbeit/APD-136 0060 Stand Hilfsagenten.md`.
- **Offen aus Teil A:** `bausteine-pruefseite`, Teil `schicht-oben`, ist in beiden Browsern rot (APD-118/X-8). Ursache in der Bean `presentation`, das Reiselogbuch 3.73.0 ist auch betroffen. Behebung in einer Kopie erprobt: `arbeit/APD-118 0060 Tipp am oberen Rand.md`. `v5/` ist unverändert.
- **Teil B:** Sammeldatei `arbeit/0060 Entscheidungen Vorarbeit.md` mit 16 Entscheidungen, Antwortzeile und Wortlaut. **Das Fenster ist noch nicht gestellt.**

## 4. Auftrag für 0061

1. Stand von `main` prüfen. Ist 5.16.0 mit 3.73.0 veröffentlicht, das in der Sammeldatei nachtragen (Abschnitt 3).
2. Sammeldatei mit `SendUserFile` (`display: 'render'`) zeigen, ihren Inhalt auch im Chat (0 Nr. 4, 2.1). Ganz oben bleibt der Fehler im Betragsfeld, der ohne Meldung falsche Beträge speichert.
3. Danach **ein** Fenster mit der Antwortzeile (16 Fragen, 2.1), Kontext direkt davor mit `node werkzeug/messung.mjs` lesen. Dann auf die Antwort warten.
4. Nach der Antwort: Entscheidungen eintragen. **Gebaut und veröffentlicht wird nur, wozu der Nutzer ausdrücklich Ja sagt** (0 Nr. 21), Wortlaut erst nach seiner Freigabe (0 Nr. 29). 5.16.1 erst, wenn 5.16.0 mit 3.73.0 auf `main` steht.

Bis zur Antwort gilt: nur auf `vorarbeit-prio1` hochladen, nichts auf `main`, kein `los`, kein `vorbereiten`, kein `fassung`; `fassung/5.16.0/` nie ändern (R-10.3).

## 5. Für den Bau von 5.16.1 (nur nach dem Ja)

- **Betragsfeld:** `bindMoney` im Reiselogbuch, Behebung und Nachweis in `arbeit/APD-142 0060 Betragsfeld prüfen.mjs`, Testfälle APD-142/T-41 und APD-142/T-42.
- **Tipp am oberen Rand:** Ergänzung in `v5/ui.js` (`lochTipp`); dort steht auch, was für den Bau noch fehlt (Prüfung in der App, Gegenprobe, Name der Wartezeit).
- Vorlage und Katalog sind fertig, beim Zusammenführen mit `main` aus diesem Zweig übernehmen, nicht aber diese `UEBERGABE.md`.
- Die Prüfseite liest die Vorlage ihrer eigenen Umgebung; für Versuche AppDesign und Reiselogbuch in eine Kopie legen.

## 6. Auffällig, nur genannt

- Der Stapel sucht die Quelle über `data-command` im ganzen Dokument (`v5/ui.js`, Zeile 4518): zwei Leisten mit gleicher Kennung stören sich. Der Katalog hat deshalb die eigene Kennung `catalog.more`.
- R-3.3 nennt noch `setOpener(selector)`; Ursache von APD-176 weiter unbekannt.

## 7. Arbeitsweise

- **Sparsam lesen:** Die Pflichtlektüre kostet rund 120.000. Die fünf Vorlagen nur bei Rückfragen lesen, die Sammeldatei genügt.
- `doku-regeln` vor jedem Push von `arbeit/` oder `UEBERGABE.md`: im Ordner ReiseLogBuch `node tests/doku-regeln.mjs`; vorher in `ReiseLogBuch/tests` `npm install playwright@1.56.1` (`package.json` und `package-lock.json` danach löschen).
- Reiselogbuch zum Lesen: `add_repo` mit `access: read`, dann `git clone --depth 1 --branch vorbereitung-3.73.0 https://github.com/g811141a/reiselogbuch /home/user/ReiseLogBuch`; dazu `ln -sfn AppDesign /home/user/appdesign`.
- Chromium für Playwright 1.56.1 braucht die Verweise aus der AppDesign-`CLAUDE.md` (‚Tests einrichten‘).
- Nummern in `arbeit/` immer mit Themennummer, auch die zweite in derselben Zeile.

## 8. Neue Vereinbarungen

- Keine.

## 9. Zuerst lesen

- Diese Datei, die ganze Zusammenarbeit (3.29.0), die Überschriften der Designrichtlinien, `node werkzeug/backlog.mjs`; dann `arbeit/0060 Entscheidungen Vorarbeit.md`.

## 10. Starttext für die neue Sitzung

```
AppDesign 0061 – Entscheidungen Vorarbeit Priorität 1

Arbeite im Repo g811141a/AppDesign auf dem Zweig vorarbeit-prio1 und lies dort zuerst UEBERGABE.md (auf main steht eine andere), dann die GANZE Zusammenarbeit allgemein (3.29.0), die Überschriften der Designrichtlinien und die Backlog-Köpfe mit node werkzeug/backlog.mjs. Auftrag nach UEBERGABE Abschnitt 4: Stand von main prüfen, die Sammeldatei arbeit/0060 Entscheidungen Vorarbeit.md als Datei und im Chat zeigen, danach ein Fenster mit der Antwortzeile (16 Entscheidungen) und auf die Antwort warten. Vorher nichts bauen. Nur auf den Zweig vorarbeit-prio1 hochladen, nichts auf main, los nicht starten, bis der Nutzer ausdrücklich Ja sagt. Prioritäten: 1. Qualität, 2. Token, 3. Zeit.
```

**Name der neuen Sitzung:** ‚AppDesign 0061 – Entscheidungen Vorarbeit Priorität 1‘. **Umgebung:** dieselbe wie 0060, Modell `claude-opus-5-6`, Aufwand hoch.
