# APD-176 – Entscheidungsvorlage (Sitzung AppDesign 0054)

**Thema:** Wackler `ablauf-navigation (Text 53)` in WebKit · Priorität 3 · AppDesign (Prüfung) · kleines Thema

## Befund (mit Quellen)

1. **Aufgetreten:** einmal im vollen Prüflauf 5.14.0 / 3.71.0 (19.12.2026) – unter Last nach 43 s rot, allein in 4:11 min grün. Fehler: `locator.click` auf `#side .side-row[data-id="a"]` nach 30 s abgebrochen, Zeile ‚not visible‘ (`fassung/5.14.0/tests/ablauf.mjs:1724`, `oeffne` in `checkNavigation`; `arbeit/APD-149 0049 Bericht 5.14.0.md`, Abschnitt ‚Wackler‘). Die Ausgabe lag nur im Container (`tests/out/wackelt-…`), sie ist weg.
2. **Seitdem nicht wieder:** Prüflauf 5.15.0 ohne diesen Wackler (`arbeit/APD-149 0053 Bericht 5.15.0.md`).
3. **Stelle heute:** `const oeffne = async () => { await p.locator(eintrag).first().click(); await ruhig(); await wait(p, 100); }` (`tests/ablauf.mjs` Zeile 1740). Sie klickt **ohne** vorher zu prüfen, ob die Startliste wieder zu sehen ist; davor steht jeweils ein Zurück-Schritt (`zu(…)`, z. B. Zeile 1768–1786). ‚not visible‘ heißt: die Zeile hatte keine Fläche oder war verborgen – die Startliste war nach dem vorigen Zurück noch nicht wieder da (Vermutung: unter Last endete das Zurückgleiten später, als `ruhig()` wartete; bei Text 53 ist die Seitenleiste am längsten im Aufbau).
4. 43 s nach dem Start liegt früh in der Prüfung – welcher der zehn Aufrufe von `oeffne` (Zeile 1768–1913) es war, ist ohne Ausgabe nicht bestimmbar.
5. Bezug: 0 Nr. 1 ‚Messen nach einer Bewegung‘ verlangt, auf den Zustand zu warten (Obergrenze), nicht nur eine feste Zeit; `oeffne` wartet vor dem Klick gar nicht und fällt sonst erst nach 30 s mit einer Playwright-Meldung um, die den vorigen Schritt nicht nennt.

**Bean-Katalog:** betrifft die Prüfung der Navigation (`checkNavigation`), nicht die Bean. **Apple-Abgleich:** nicht betroffen (Prüfung).

## Möglichkeiten

| | Was sie kann | Einbau | Testfälle (automatisch) | Prüflauf |
|---|---|---|---|---|
| **a (Empfohlen)** | `oeffne` wartet vor dem Klick auf den Zustand ‚Zeile sichtbar und ruhig‘ (über zwei Bilder gleich, Obergrenze 5 s); bleibt sie verborgen, eigene Meldung ‚APD-61 Startliste nach <vorigem Schritt> nicht sichtbar‘ nach 5 s statt Abbruch nach 30 s | `tests/ablauf.mjs` (Zeile 1740, Name des vorigen Schritts aus `zu`/`offen` merken) | 2 (+ Gegenprobe) | ± 0 (im grünen Fall wartet es nicht länger) |
| b | nur beobachten (1-mal in 2 vollen Läufen seit 5.14.0); mit APD-173 a kommt beim nächsten Mal die Ausgabe | – | 0 | ± 0 |

**Grund für a:** folgt 0 Nr. 1 (auf den Zustand warten), macht einen künftigen echten Fehler deutbar (Meldung nennt den vorigen Schritt) und kostet im grünen Fall keine Zeit.

## Testfall-Liste (Möglichkeit a)

- APD-176/T-1: Zurückgleiten künstlich um 1 s verlängert (Stil in der Prüfseite) → `oeffne` wartet, Prüfung grün.
- APD-176/T-2: Startliste bleibt verborgen (Stil `visibility: hidden`) → rot nach höchstens 5 s mit ‚Startliste nach … nicht sichtbar‘.
- Gegenprobe: ohne das Warten bleibt APD-176/T-1 rot.
- Ort: die vorhandene Prüfung `ablauf-navigation` (iPhone hoch, Text 53, Chromium und WebKit), keine neue Prüfdatei.

## Wortlaut

Keine Regel ändert sich (0 Nr. 1 deckt das Warten auf den Zustand schon ab).

## Umsetzung (0 Nr. 30)

Rund 25 min, 1 Datei → Hauptsitzung selbst. `tests/ablauf.mjs` liegt in der Fassung – das Reiselogbuch muss auf die neue Fassung gehoben werden (Rückfrage nach R-10.3 in der Bau-Frage).

## Bau-Frage (gebündelt nach 0 Nr. 8, siehe Sammeldatei)

Mit APD-161 in einer Version (beides `ablauf`-Prüfungen der Navigation bzw. Felder) oder mit APD-173/APD-181; Prüflauf voll.
