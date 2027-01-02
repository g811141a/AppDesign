# Stand: Abschluss von Schritt 2.4 (Hauptsitzung 0088)

**Stand 02.01.2027** · noch offen: Nachprüfung von Teil 2, Rest des Reiselogbuchs mit `v6/`, PDFs

## Voller Lauf, Stand `1b0e122`

- **Alle 127 Aufgaben grün:** jede der 39 Beans in Chromium und WebKit, iPad und iPhone, hell und dunkel, die Gegenproben des Ablaufs in WebKit, `tools/mutation.mjs` mit allen Teilen. `tests/beans.mjs` grün.
- **Ausnahmen der Bedienungshilfen:** Die Kontrolle ‚trifft nirgends mehr zu‘ läuft nur ohne Aufteilung. Die Kopie hat deshalb mitgeschrieben, welche benutzt werden: keine ist übrig, in beiden Browsern.
- **Danach geändert** und nur einzeln geprüft: der Schutz bei falscher Uhr, der Start, die Antworten Teil 1 und 2.

## Der langsamere Start

Gemessen vom Aufruf der Seite bis zur ersten Zeile, 30 Einträge zu je 10 Unterpunkten, iPad quer, je 20 Starts im Wechsel, ruhige Maschine:

| | alte Vorlage | neue, vorher | neue, jetzt |
|---|---|---|---|
| Chromium, Median | 59 ms | 105 ms | 104 ms |
| WebKit, Median | 82 ms | 163 ms | 156 ms |

- **Keine einzelne Ursache.** `ui.js` ist um die Hälfte größer, seine Ausführung dauert aber gleich lang (Chromium 13 ms, WebKit 12 und 14 ms). Dazu kommen das Lesen der Daten (Chromium 20, WebKit 37 ms), Beschreibung und Container (rund 8 und 11 ms), Texte (2 und 7 ms) und die Uhr (4 ms).
- **Die Datenbank selbst** braucht je Schritt rund 1 ms. Teuer ist das Warten: Dazwischen arbeitet der Browser anderes ab.
- **Eingebaut:** Die Benutzungstage kommen mit dem Lesen der Daten (`knownDays` in `store.js`) und werden nebenher notiert. Die Aufgabe `data` wird dadurch in Chromium 6 ms, in WebKit 3 ms kürzer, im Ganzen liegt der Gewinn in der Streuung.
- **Versucht und verworfen,** weil ohne messbaren Gewinn: Texte vorab laden, Zeitzone anders bestimmen, alles in einem einzigen Vorgang lesen.
- **Nicht gemessen:** iPhone und iPad. Empfehlung: im Usertest 2.6 die ‚Dauer des Starts‘ aus der technischen Auskunft ablesen und erst dann entscheiden, ob sich mehr lohnt.

## Schutz bei falscher Uhr ab 7 Tagen (Antwort 2)

- `v6/flow/usedays.js`: 7 Tage Abstand oder mehr zählen als Sprung, bei einer kürzeren Frist schon, was länger ist als sie.
- **Folge:** Wer die App nur einmal in der Woche öffnet, bei dem wird später aufgeräumt.
- Neuer Fall ‚die Uhr geht eine Woche vor‘ mit Gegenprobe. Drei Fälle hatten Daten mit 7 oder mehr Tagen Abstand, sie sind an die neue Regel angepasst.
- **Geprüft:** `clock`, `data`, `format`, `recentlydeleted`, `template`, `rescue` in beiden Browsern, `ports storage` in beiden, Gegenproben zu `clock` und `ports storage` in Chromium ganz, in WebKit acht ausgewählte.

## Reiselogbuch in einer Kopie mit `v6/` (Stand `208f256` und `49a85a1`, noch ohne Teil 2)

- **Chromium:** 67 Prüfdateien, ohne `doku-regeln`, `version-regeln`, `backup-regeln`. Was lief, ist grün, mit zwei Ausnahmen:
  - `schnittstelle-regeln` (R-1.13): `usedays.js` schrieb ein Datum selbst zusammen. Behoben, danach grün.
  - `hig` (hell, dunkel) am iPhone: gewollter Unterschied. Die Prüfdaten liegen 15 min in der Zukunft, und der Hinweis ‚Der Zeitpunkt der letzten Änderung liegt in der Zukunft‘ aus Schritt 2.3 erscheint. Mit 5.26.0 grün, rot seit `967cac5`.
- **Nicht gelaufen oder beim Schreiben noch nicht fertig:** `hig` mit Textgrößen und Bedienungshilfen, `ablauf-wischen`, `bausteine-pruefseite`, `bean-katalog`, WebKit ganz, alles nach Teil 2.

## Nachprüfung von Teil 1 der Antworten

16 eigene eingebaute Fehler: 7 rot, 9 unbemerkt. Der Code war nach dem Lesen richtig, die fehlenden Fälle kamen mit Teil 2, laut Hilfsagent werden alle neun jetzt rot. **Teil 2 ist noch nicht nachgeprüft.**
