# APD-161 – Entscheidungsvorlage (Sitzung AppDesign 0054)

**Thema:** Prüfung ‚Feldwechsel mit Tastatur zu einem Feld über dem oberen Rand‘ · Priorität 2 · AppDesign (Prüfung, Code im Reiselogbuch) · kleines Thema

## Befund (mit Quellen)

1. **Verhalten in `ui.js` (seit 5.0.0, APD-151):** `feldZeigen(f)` (`v5/ui.js` Zeile 4353–4370): liegt die Oberkante des Feldes über `oben + rand` (Oberkante des Bereichs plus Fokus-Umrandung und Schatten, `fokusRand`), rollt der Bereich in **einem** Schub, bis das Feld bei `oben + max(16, rand)` beginnt; ein zu hohes Feld (höher als der sichtbare Teil) beginnt bei `oben + rand`; ein mehrzeiliges zu hohes Feld behält die Cursorzeile oben unter dem Schatten. Ein Feld, das schon ganz unter dem Schatten liegt, rollt nicht.
2. **Was die Prüfungen heute zeigen:** `ablauf-feld-rollen` (Reiselogbuch, 231 Zeilen) prüft den Feldwechsel bei offener Tastatur nur **nach unten** (Quartier → Ort, APD-115/M-7, Zeile 130–175: Fenster oben, unten, geschoben; ‚Pfeil‘ = Fokus direkt, Zeile 157–158). Den Wechsel zu einem Feld **über** dem oberen Rand prüft keine Prüfung; die Berichtigung von 5.0.0 war nur am iPhone quer in Chromium geprüft, WebKit zeigte ein halb verdecktes Feld nur als ℹ (Backlog APD-161; Bericht APD-151/ablauf-feld-rollen in `arbeit/APD-149 0011 Berichte Hilfsagenten.md`, Offen Punkt 7).
3. **Am Gerät:** der Pfeil ‚vorheriges Feld‘ über der Tastatur (iPhone) springt zu einem Feld, das darüber aus dem Bild gerollt sein kann – genau dieser Fall ist ungeprüft.

**Bean-Katalog:** keine Bean kapselt das Rollen zum Feld (`feldZeigen` ist Kern von `ui.js`; Katalog: `alert` … `swipeactions`, keine Feld-Bean) – die Prüfung bleibt deshalb in der vorhandenen App-Prüfung; wird das Rollen später eine Bean (APD-136/APD-142), zieht der Fall mit um. **Apple-Abgleich (Vermutung, am Gerät zu bestätigen):** In Notizen und Kontakte rollt iOS beim Pfeil ‚vorheriges Feld‘ nur so weit wie nötig, bis das Feld ganz sichtbar ist (R-4.5 ‚wie Apple nur so weit gerollt wie nötig‘) – deshalb der Testfall (User).

## Möglichkeiten

| | Was sie kann | Einbau | Testfälle (automatisch) | Prüflauf |
|---|---|---|---|---|
| **a (Empfohlen)** | `ablauf-feld-rollen` erweitern: Tastatur offen, Ziel-Feld (Quartier) mit der Oberkante −10, 5 bzw. 40 px unter dem oberen Rand des Fensterinhalts, Fokus wie mit dem Pfeil; erwartet ein Schub bis `oben + max(16, rand)` (−10 und 5), nichts (40), zu hohes Textfeld höchstens ein Schub; halb verdeckt ist auch in WebKit rot (statt ℹ); iPhone hoch und quer, iPad quer; Chromium und WebKit | `ReiseLogBuch/tests/ablauf-feld-rollen.mjs` | rund 10 | + 30–60 s je Browser |
| b | dasselbe als neuer Fall in einer AppDesign-Prüfung (Bean-Katalog) | – | – | – |

b scheidet aus, solange es keine Feld-Bean gibt (oben). Eine Möglichkeit genügt (einfacher Einbau, 0 Nr. 25).

## Testfall-Liste (Möglichkeit a)

- APD-161/T-1 bis APD-161/T-3: iPhone quer, Quartier −10 / 5 / 40 px → Oberkante danach bei `oben + max(16, rand)` ± 1 / ebenso / unverändert; je genau ein Schub.
- APD-161/T-4 bis APD-161/T-6: dasselbe iPhone hoch.
- APD-161/T-7 bis APD-161/T-9: dasselbe iPad quer (Kommentar-Feld).
- APD-161/T-10: zu hohes Textfeld (langer Verlauf) über dem Rand → höchstens ein Schub, Cursorzeile unter dem Schatten.
- In WebKit ist ‚halb verdeckt‘ rot (heute ℹ).
- Gegenprobe: `PRUEF_V=alt` mit `ui.js` der Fassung 4.71.1 → APD-161/T-1, APD-161/T-2 rot.
- **Testfall (User)** im nächsten Usertest: ‚Pfeil über der Tastatur am iPhone quer‘ – Tag bearbeiten, Feld ‚Ort‘ antippen, Fenster so rollen, dass ‚Quartier‘ oben aus dem Bild ist, Pfeil nach oben antippen. Erwartet: ‚Quartier‘ rollt in einem Zug ganz ins Bild, knapp unter den Fensterkopf; nichts springt.

## Wortlaut

Keine Regel ändert sich (R-4.5 deckt das Verhalten ab).

## Umsetzung (0 Nr. 30)

Rund 45 min (Safari-Modell in drei Lagen und zwei Browsern), 1 Datei im Reiselogbuch → über 30 min, deshalb ein Hilfsagent; gebündelt mit APD-176 (ebenfalls Prüfungen zur Bewegung, `tests/ablauf.mjs`) in einem Auftrag.

## Bau-Frage (gebündelt nach 0 Nr. 8, siehe Sammeldatei)

AppDesign-Version mit APD-176 und Reiselogbuch-Version mit APD-161 (Reiselogbuch auf die neue Fassung heben), Prüflauf voll.
