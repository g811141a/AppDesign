# APD-181 – Entscheidungsvorlage (Sitzung AppDesign 0054)

**Thema:** Wackler `offline-regeln` in WebKit · Priorität 3 · AppDesign (Prüfung) · kleines Thema

## Befund (mit Quellen)

1. **Aufgetreten:** einmal im vollen Prüflauf Reiselogbuch 3.72.0 / AppDesign 5.15.0 (20.12.2026) – unter Last rot, allein grün; Meldung ‚der Browser hat den Speicher des Service Workers zweimal verloren (Netzprozess des Browsers abgestürzt) – nicht prüfbar‘ (`arbeit/APD-149 0053 Bericht 5.15.0.md`, Zeile 7 und 34).
2. **Bekannte Eigenheit der Prüfumgebung** seit 4.16.1 (APD-11): unter Last stürzt der Netzprozess von WebKit ab, der Speicher des Service Workers (bei Playwright nur im Arbeitsspeicher) ist danach leer; am Gerät liegt er dauerhaft – kein Fehler der App (`tests/offline.mjs`, Kommentar Zeile 217–222).
3. **Heutige Behandlung:** je Ansicht höchstens **2 Versuche** in einem frischen Kontext **desselben Browsers** (`tests/offline.mjs` Zeile 345, 348, 379–382); beim zweiten Verlust rot. Eine weiße Seite bei gefülltem Speicher bleibt sofort rot (Zeile 373–374) – diese Unterscheidung schützt die Aussage der Prüfung.
4. **Lücke:** Der Browser wird von außen übergeben (`checkOffline(appDir, browser, …)`, Zeile 51); ein neuer Kontext nutzt denselben Netzprozess. Ob der Netzprozess nach dem Absturz in einem neuen Kontext stabiler ist, ist nicht gemessen (Vermutung: unter derselben Last stürzt er mit ähnlicher Wahrscheinlichkeit wieder ab).
5. `lauf.mjs` fängt den Fall heute schon auf (rot unter Last → allein grün → ‚wackelt‘), der Lauf bleibt grün; nur die Meldepflicht (0 Nr. 2) bringt jedes Mal einen Bericht- und Backlog-Eintrag.

**Bean-Katalog:** betrifft die Prüfung der Bean `application`/Service Worker (`tests/offline.mjs`), nicht die Bean selbst. **Apple-Abgleich:** nicht betroffen (Prüfumgebung).

## Möglichkeiten

| | Was sie kann | Einbau | Testfälle (automatisch) | Prüflauf |
|---|---|---|---|---|
| **a (Empfohlen)** | bis zu **3 Versuche** je Ansicht, vor jedem neuen Versuch 2 s Pause (der Netzprozess startet neu); rot erst beim dritten Verlust; weiße Seite bei gefülltem Speicher bleibt sofort rot | `tests/offline.mjs` (Zeile 345, 381) | 3 (+ Gegenprobe) | nur bei einem Absturz + rund 20 s je Versuch |
| b | wie a, aber der dritte Versuch in einem **frisch gestarteten Browser** (neuer Netzprozess) | `tests/offline.mjs` + Aufruf in der App (`ReiseLogBuch/tests/offline-regeln.mjs` gibt eine Startfunktion mit) – 2 Repos | 3 (+ Gegenprobe) | wie a, + 1 s Browserstart |
| c | nichts ändern; APD-181 bleibt offen und sammelt die Fälle (wie oft, welche Version) | – | 0 | ± 0 |

**Grund für a:** kleinster Eingriff, schützt die Aussage (weiße Seite sofort rot), senkt die Zahl der Wackler; b ist stärker, ändert aber auch das App-Repo – erst, wenn a nicht genügt (mit der Ausgabe aus APD-173 messbar).

## Testfall-Liste (Möglichkeit a)

- APD-181/T-1: Speicherverlust zweimal simuliert (Prüfvariable leert den Speicher in den ersten beiden Versuchen) → grün, zwei ℹ-Zeilen ‚… wird neu geprüft (Versuch 2/3, 3/3)‘.
- APD-181/T-2: Speicherverlust dreimal → rot ‚dreimal verloren … nicht prüfbar‘.
- APD-181/T-3: weiße Seite bei gefülltem Speicher → sofort rot (unverändert, kein neuer Versuch).
- Gegenprobe: mit 2 Versuchen bleibt APD-181/T-1 rot.

## Wortlaut

Keine Regel ändert sich (R-1.5 und Designrichtlinie 15.20 nennen die Anzahl der Versuche nicht; sie steht im Kommentar der Prüfung).

## Umsetzung (0 Nr. 30)

Rund 20 min, 1 Datei → Hauptsitzung selbst.

## Bau-Frage (gebündelt nach 0 Nr. 8, siehe Sammeldatei)

Mit APD-173 in einer Version (Wackler-Werkzeug), Prüflauf voll.
