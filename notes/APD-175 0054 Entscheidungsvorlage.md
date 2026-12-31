# APD-175 – Entscheidungsvorlage (Sitzung AppDesign 0054)

**Thema:** `backlog.mjs` gibt Schritt-Nummern einzeln aus · Priorität 2 · AppDesign (Werkzeug) · kleines Thema

## Befund (mit Quellen, in dieser Sitzung nachgestellt)

Nachgestellt mit einem Probe-Backlog (Kopie von `werkzeug/backlog.mjs` im Notizordner, Zeile `| APD-135/B-3.3 | 1 | Schritt | … |` unter ‚0.‘, `APD-135` unter ‚2.‘):

1. **Köpfe:** richtig – `APD-135/B-3.3 · 1 · Schritt · bereit seit …` steht einmal unter ‚Nächste Version‘, `APD-135` einmal unter ‚In Klärung‘ (`kopfBlock`, Zeile 88–99; `zerlege` nimmt jede Nummer, die mit `[A-Z]+-\d+` beginnt).
2. **`eintrag('APD-135/B-3.3')`:** richtig – gibt die ganze Zeile zurück; `APD-135/B-3.31` wird dabei nicht mitgenommen (Zeile 104–113).
3. **Einzelabruf `node werkzeug/backlog.mjs APD-135/B-3.3`:** ‚✗ backlog: APD-135/B-3.3 steht in keinem Backlog‘, Rückgabewert 1 – `hauptprogramm` lässt nur `^[A-Z]+-\d+$` zu (Zeile 120). Das ist die einzige Ursache.
4. Folge in `doku-regeln` (`tests/doku.mjs` – `checkBacklogHeads`, Zeile 322–326): APD-158/T-4 ruft den ersten Eintrag aus ‚0.‘ einzeln ab – mit einer Schritt-Nummer rot. Weicht man auf die Nummer des Themas aus (`APD-135` unter ‚0.‘ und ‚2.‘), steht sie zweimal in der Ausgabe – APD-158/T-1 rot (Zeile 300–304). So entstand die Meldung in Sitzung 0045 (`arbeit/APD-135 0045 Bau-Frage.md`, Abschnitt 1b).
5. Randfall: `eintrag('APD-135/B-3.3')` träfe auch eine Zeile `APD-135/B-3.3.1` (die Sperre danach schließt `.` nicht aus, Zeile 105) – heute gibt es keine solche Nummer.

**Bean-Katalog:** nicht betroffen. **Apple-Abgleich:** nicht betroffen.

## Möglichkeiten

| | Was sie kann | Einbau | Testfälle (automatisch) | Prüflauf |
|---|---|---|---|---|
| **a (Empfohlen)** | Einzelabruf nimmt auch `APD-n/X-m` (Unterpunkt nach Zusammenarbeit 2.4, Ziffern mit Punkt); die Sperre nach der Nummer schließt auch `.` + Ziffer aus | `backlog.mjs` (Zeile 105 und 120); Prüfung in `tests/doku.mjs` – `checkBacklogHeads`: APD-158/T-4 zusätzlich mit einer Schritt-Nummer | 2 (+ Gegenprobe) | ± 0 (`doku-regeln` läuft ohnehin) |
| b | Schritte nie unter ‚0.‘, nur das Thema mit Hinweis im Titel | keine Code-Änderung, aber eine Regel in 2.4 | 0 | ± 0 |

**Grund für a:** 2.4 erlaubt Unterpunkte mit Schrägstrich ausdrücklich; ein Schritt eines großen Themas (APD-135, APD-149) muss als bereit unter ‚0.‘ stehen können, ohne dass `doku-regeln` rot wird.

## Testfall-Liste (Möglichkeit a)

- APD-175/T-1: Probe-Backlog mit `APD-135/B-3.3` unter ‚0.‘ → Einzelabruf gibt die ganze Zeile aus, Rückgabewert 0.
- APD-175/T-2: `APD-135/B-3.3` trifft nicht `APD-135/B-3.31` und nicht `APD-135/B-3.3.1`.
- APD-175/T-3: unbekannter Schritt `APD-135/B-9.9` → Abbruch mit Meldung, Rückgabewert ≠ 0 (wie APD-158/T-4).
- Gegenprobe: mit der alten Zeile 120 wird APD-175/T-1 rot.
- Ort: `tests/doku.mjs` – `checkBacklogHeads` (APD-158/T-4 erweitert, keine neue Prüfdatei; Probe-Backlog im Notizordner der Prüfung).

## Wortlaut

Keine Regel ändert sich (2.4 ‚Lesen‘ nennt `APD-n` als Beispiel; Unterpunkte erlaubt 2.4 ‚Nummern und Präfixe‘ schon).

## Umsetzung (0 Nr. 30)

Rund 20 min, 2 Dateien (`werkzeug/backlog.mjs`, `tests/doku.mjs`) → Hauptsitzung selbst.

## Bau-Frage (gebündelt nach 0 Nr. 8, siehe Sammeldatei)

Mit APD-165 in einer Version (beides Werkzeuge rund ums Veröffentlichen/Backlog), Prüflauf voll.
