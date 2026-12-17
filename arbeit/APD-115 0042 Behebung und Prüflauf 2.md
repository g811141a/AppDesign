# Behebung M-5 und 2. Prüflauf 5.12.0 – AppDesign 0042

**Stand 13.12.2026** · Möglichkeit a gewählt (im Fenster)

## Behebung (erledigt)

- **`tests/ablauf-feld-rollen.mjs`** (Reiselogbuch, Zweig `vorbereitung-3.69.0`, Commit `7be0f3d`):
  - M-5 rechnet den Fokus-Schatten des Felds ein, wie `fokusRand` in `ui.js`.
  - Reicht der Platz nicht für Schatten und 1½ Zeilen (iPhone quer), gilt die Rangfolge von `ui.js`: Die Cursorzeile steht ganz über der Tastatur und oben unter dem Schatten. Die halbe Zeile darunter wird nur gemeldet (ℹ).
  - Sonst bleibt die Prüfung wie bisher.
  - Neue Gegenprobe `PRUEF_M5=unten|oben`.
- **CHANGELOG 3.69.0:** Abschnitt ‚APD-168, APD-169 – Prüfungen‘, neuer Punkt zu M-5.
- **Testfall-Liste APD-115/M-5** ergänzt (AppDesign, Zweig `vorbereitung-5.12.0`, Commit `daff677`).

## Prüfungen (in dieser Sitzung)

| Lauf | Ergebnis |
|---|---|
| `ablauf-feld-rollen`, 4 Ansichten, Chromium | alles in Ordnung. Dazu die Meldung ‚ℹ iPhone quer: Platz knapp (58 px für Schatten 25 px und 1½ Zeilen), die halbe Zeile reicht 4 px unter die Tastatur‘ |
| dasselbe in WebKit | alles in Ordnung, dieselbe Meldung |
| Gegenprobe `PRUEF_M5=unten`, Chromium und WebKit | rot wie erwartet: Cursorzeile 88–113 px |
| Gegenprobe `PRUEF_M5=oben`, Chromium | rot wie erwartet: Cursorzeile 58–83 px, liegt also unter dem Schatten |
| `doku-regeln` | alles in Ordnung |

## 2. Prüflauf (13.12.2026) – Abbruch im Vorlauf

- `node werkzeug/veroeffentlichen.mjs stufe --app reiselogbuch`: Vorschlag **voll**, weil AppDesign geändert ist.
- `los --app reiselogbuch` startete um 11:53 UTC. Es hat `main` in `vorbereitung-5.12.0` zusammengeführt, der Selbsttest war grün.
- **Abbruch um 11:54 UTC im Vorlauf**, vor den übrigen 198 Läufen. `doku-regeln` (Chromium) meldete: ‚`AppDesign/UEBERGABE.md:31`: Präfix B- unbekannt – mit Elternnummer zitieren (APD-n/B-3)‘.
  - **Ursache:** Die Übergabe von 0041 kam erst mit dem Zusammenführen von `main` in den Zweig. Sie nennt in Zeile 31 Dateinamen von APD-135 aus 0041, in denen eine Unternummer ohne Elternnummer steht. Mein Lauf von `doku-regeln` lag vor dem Zusammenführen und konnte das nicht sehen.
  - **Behebung (17.12.2026):** Zeile 31 nennt die Dateien jetzt als ‚die drei Dateien `APD-135 0041 …` (Möglichkeiten, Zuschnitt Beans, Wortlaut Beans)‘. Der Inhalt bleibt gleich.
  - Danach im Vorlauf alles grün: `doku-regeln`, `schnittstelle-regeln`, `version-regeln` (Chromium und WebKit).
- Die Meldung des Wächters kam erst nach einem Neustart des Arbeitsprozesses am 17.12. an.

## 3. Start von `los` (17.12.2026)

- `los --app reiselogbuch` läuft losgelöst, wieder Stufe voll. Grüne Ergebnisse des 1. Laufs werden übernommen.
- Ein Wächter läuft höchstens 2 h.

## Nebenfund (0 Nr. 1 ‚Fehlverhalten der Prüfungen‘)

Die Gegenprobe `PRUEF_V=alt` von `ablauf-feld-rollen` war **grün statt rot**. Das liegt nicht an der Änderung.

- **Ursache:** Die Gegenprobe ersetzt nur `fassung/4.56.0/ui.js` durch eine alte Fassung. Die App lädt heute `fassung/5.12.0/`, also greift der Austausch nicht.
- Dieselbe Lücke haben `ablauf-feld-cursor` (ersetzt `fassung/4.57.0/ui.js`) und `regeln-ablauf` (ersetzt `fassung/4.57.0/ui.js`).
- **Folge:** Diese drei Gegenproben zeigen nicht mehr, dass die Prüfungen einen Fehler finden würden. Die Prüfungen selbst laufen weiter.
- **Vorschlag:** neuer Punkt im Backlog des Reiselogbuchs, **Priorität 2 (mittel)**:
  - Die Gegenproben ersetzen die `ui.js` jeder Fassung, statt einer festen Nummer.
  - Eine Prüfung meldet rot, wenn eine Gegenprobe nichts ersetzt hat.
  - Eintragen erst nach `los`, weil das Backlog während `los` nicht geändert wird.
