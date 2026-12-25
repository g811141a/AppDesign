# AppDesign 0070 – Ergebnis: Prüfungen tippen so lange wie ein echter Finger

**Stand 24.12.2026** · Zweig `bau-0070-tippdauer` in AppDesign und ReiseLogBuch, auf dem Stand `bau-0063-field` (6668a3b / 626f967) · nichts veröffentlicht

## Kurz

- Alle Prüfungen in Chromium tippen jetzt mit einem Finger, der 130 ms aufliegt. WebKit klickt weiter mit der Maus, so laufen beide Wege.
- Das hat zwei Fehler gezeigt, die mit der Maus nicht zu sehen waren. Beide sind auf dem Zweig behoben. Einer steckt auch in der veröffentlichten 5.19.2.
- Jede Stelle der AD-Beans, die im Katalog auf Berührung reagiert, wird kurz, lang und mit verlorenem Loslassen geprüft.

## Gefundene Fehler

| Nr. | Fehler | Seit | Ursache | Prüfung |
|---|---|---|---|---|
| F-1 | **Große Schrift (ab AX1): Das ⓧ der Suche in der Liste leert mit dem Finger nicht.** Kein Datenverlust | 5.19.2 / 3.76.2, veröffentlicht; auch 5.20.0 bis 5.24.0 | `touchUpInside`: Dort wirkt nur der Klick, aber das Loslassen setzte die Sperre gegen den doppelten Klick und verwarf ihn. Behoben mit dem Merker `clickOnly` | `ablauf-suche-liste` und `ablauf-iphone` mit Text 53, vorher rot (Chromium). Nachgestellt in Chromium und WebKit, Text 28 und 53, auch am Stand von `main` |
| F-2 | **⌘. schließt das Fenster nicht**, wenn man kurz vorher den Bildschirm berührt hat und gleich nach dem Wechsel in ein Feld ⌘. drückt. Der zweite Versuch wirkt, Esc geht | ab 4.35.0 möglich (aus dem Code gelesen, nicht an alten Fassungen nachgestellt) | Nach dem Rollen zum Feld verwirft `ui.js` 1 s lang den nächsten Klick, auch den eigenen auf das x. Jetzt gibt jede Taste frei | neu APD-124/B-29 (`checkFokus`), vorher rot in iPad quer, iPhone hoch und iPhone quer |
| – | ⓧ und Pfeil ab AX1 mit Skriptfehler (`GROSS_SEL`) | 5.20.0 bis 5.24.0, nie veröffentlicht | Zusammenführen von 5.19.2 | Schon von 0067 und 0063 behoben, hier nur übernommen. Neue Gegenprobe `katalog:tippenGross` |

Warum die Prüfungen F-1 übersahen: `p.click()` ist eine Maus, und die nimmt in `touchUpInside` einen anderen Weg. APD-124/B-24 prüft mit dem Finger nur das lange Drücken.

## Gebaut

- **`tests/tippen.mjs`:** `fingerTipp(p, ziel, { ms, ende, nachgebildet })`. Chromium mit echten Berührungen, WebKit mit nachgebildeten Ereignissen in Safaris Folge, weil Playwright dort kein längeres Tippen kennt. `ende: false` lässt das Loslassen aus wie in der Messung zu P-154/5.
- **Alle 29 Zeilen mit `tap()`** in beiden Repos nutzen `fingerTipp()` (`ablauf`, `presentation`, `abspielen`; Reiselogbuch `ablauf-feld-rollen`, `ablauf-abspielen`, `ablauf-bedienung`).
- **Jedes `click()` in Chromium** auf einer Seite mit Touchscreen ist ein Finger. Abschalten mit `PRUEF_TIPPDAUER=0`, die Maus gibt es weiter mit `p.mouse.click()`.
- **`tests/tippen-katalog.mjs`:** Teile `tippen iPad`, `tippen iPhone`, `tippen Text 28` (AX1) und `tippen Text 53` (AX5) von `bean-katalog`. Je Stelle: kurz 60 ms (APD-124/B-25), lang 400 ms (B-26), Loslassen kommt nicht an (B-27), nächste Berührung daneben (B-28). Maßstab ist dieselbe Stelle ohne Finger ausgelöst. Fünf Gegenproben `tippen…`.
- **Drei Prüfungen angepasst**, weil sie sonst die Prüfung statt der App gemessen hätten:
  - `checkClear` wartet nach dem Öffnen 1,6 s statt 0,35 s und bis das ⓧ steht.
  - ‚Ans Ende‘ (APD-37/F-11) zählt ab dem Klick statt ab dem Aufruf. Die Grenze von 1500 ms ist gleich, die Zeit für das Aufsetzen fällt weg.
  - Die Maus-Fälle in `checkTouchDuration` klicken mit `p.mouse.click()`, sonst wären sie Finger geworden.

## Geprüft

| Lauf | Ergebnis |
|---|---|
| Chromium, alle Prüfungen außer dem Vorlauf, mit Fingerklicks (113 Läufe, 89 min) | 109 grün, 4 rot: `ablauf-iphone` und `ablauf-suche-liste` mit Text 53 (F-1), `bausteine-pruefseite felder` und `kapsel-iphone` (Prüfung angepasst). Alle vier danach einzeln grün |
| Chromium nach der letzten Änderung an `ui.js` | `regeln-ablauf`, `ablauf-preis-km`, `ablauf-bedienung`, `ablauf-feld-rollen`, `ablauf-suche-iphone`, `bean-katalog tippen Text 28` grün. **Kein zweiter voller Lauf** |
| WebKit, 33 Läufe der betroffenen Prüfungen (33 min) | grün, ein Wackler: `bean-katalog tippen iPhone`. Ursache: Die Uhrzeit im Namen der Backup-Datei sprang um eine Minute. Behoben, danach grün |
| Gegenproben `tippen…` | alle 5 in Chromium und WebKit rot mit der passenden Meldung |
| Vorlauf (`doku-regeln`, `version-regeln`, `schnittstelle-regeln`), `lauf-selbsttest` | grün |

Nicht gelaufen: WebKit für die übrigen Prüfungen, alle anderen Gegenproben mit Fingerklicks.

## Laufzeit

- **Neue Teile** (Chromium, unter Last): `tippen iPad` 3:28, `tippen iPhone` 3:40, `tippen Text 53` 2:02 min; `tippen Text 28` ist gleich groß wie Text 53. Je Browser rund 11 min, bei 3 Läufen gleichzeitig rund 4 min, für beide Browser rund 8 min (gerechnet).
- **Fingerklicks:** an zwei Prüfungen einzeln gemessen: `ablauf-gefuehrt` 47 → 60 s, `ablauf-seitenleiste-hoch` 45 → 48 s. Für den ganzen Lauf fehlt ein Vergleich ohne Finger.

## Nicht geprüft, Grenzen

- Am Gerät nichts. In WebKit sind die Berührungen nachgebildet.
- Beans ohne eigene Stelle im Katalog (`serviceworker`) entfallen. Je Bean wird eine von gleich gebauten Stellen getippt; der Durchgang mit zwei je Bauart (`PRUEF_JE_ART=2`) lief nur in Chromium.
- **Verlorenes Loslassen bei anderen Schaltflächen:** Sie wirken erst mit der nächsten Berührung und bleiben bis dahin gehoben; auf einer Kachel geht nach 0,6 s das Kontextmenü auf. Danach bleibt nichts hängen. In der Messung zu P-154/5 endeten andere Berührungen normal.
- **Vermutung, nicht nachgestellt am Gerät:** Kommt der Fokus kurz nach einer Berührung per Programm in ein Feld und geht keine Bildschirmtastatur auf (Hardware-Tastatur), kann das Feld halb unter dem Fensterkopf liegen (`checkClear`, iPad quer: 35 px). Beim gewöhnlichen Antippen im Katalog blieb es sichtbar.

## Entscheidungen für den Nutzer

1. **F-1 in welche Version?** Empfehlung: in 5.20.0 / 3.77.0 mitnehmen, wenn 0067 noch baut, sonst eigene Korrekturversion. Grund: veröffentlichter Fehler, vier Zeilen, feste Prüfung.
2. **Fingerklick in Chromium als Standard behalten?** Empfehlung: ja. Grund: Er fand beide Fehler ohne neue Testfälle.
3. **Die vier Teile `tippen` im vollen Lauf behalten?** Empfehlung: ja, Laufzeit siehe oben.
4. **Vermutung zur Hardware-Tastatur ins Backlog?** Empfehlung: ja, Priorität 3, mit Usertest am iPad mit Tastatur.

Regeltexte und sichtbare Texte der App ändern sich nicht.

## Entwurf CHANGELOG (AppDesign)

**APD-124 – ⓧ der Suche in der Liste wirkt auch bei sehr großer Schrift**

- Ab AX1 leerte das ⓧ der Suche in Seitenleiste und Startliste mit dem Finger nicht, seit 5.19.2. Das Loslassen sperrte den eigenen Klick.
- AD-Bean: `searchfield` (Korrektur in `touchUpInside`)

**R-4.7 – ⌘. schließt das Fenster auch gleich nach dem Wechsel in ein Feld**

- Kurz nach einer Berührung verwarf `ui.js` auch den Klick, den ⌘. selbst auslöst.
- AD-Bean: keine, weil die Korrektur im Tastaturbereich von `ui.js` liegt

**Prüfungen tippen mit dem Finger**

- In Chromium liegt der Finger bei jedem Klick 130 ms auf, WebKit klickt mit der Maus. Neu `fingerTipp()` und die Teile `tippen` von `bean-katalog` (APD-124/B-25 bis APD-124/B-29).

**Testfall (User):** Einstellungen › Anzeige & Helligkeit › Textgröße bzw. Bedienungshilfen › Größerer Text auf eine der großen Stufen stellen. Reiselogbuch öffnen, in der Liste ‚Suchen‘, ein Wort tippen, ⓧ kurz antippen. Erwartet: Das Feld ist leer, alle Einträge sind wieder da.

## Entwurf Backlog

| Thema | Text | Priorität |
|---|---|---|
| APD-124 | ⓧ der Suche in der Liste ab AX1 mit dem Finger ohne Wirkung (seit 5.19.2); behoben auf `bau-0070-tippdauer` | 1 |
| neu | ⌘. gleich nach Berührung und Wechsel in ein Feld schließt das Fenster nicht; behoben auf `bau-0070-tippdauer` | 3 |
| neu | Feld mit Hardware-Tastatur halb unter dem Fensterkopf? (Vermutung, am iPad prüfen) | 3 |
