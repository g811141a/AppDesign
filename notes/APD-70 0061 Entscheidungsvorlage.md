# APD-70 Mehrsprachfähigkeit – Entscheidungsvorlage (Sitzung AppDesign 0061)

**Stand 22.12.2026** · Vorarbeit, nichts gebaut. Gezählt an 5.16.1 und 3.73.1.

## Befund

| Wo | Verschiedene feste Texte, mindestens | Feste Angabe Deutsch (`'de'`) |
|---|---|---|
| `v5/ui.js` | 100 | 8 Zeilen |
| Reiselogbuch `index.html` | 136 | 8 Zeilen |
| Vorlage | 29 | 3 Zeilen |

Gezählt habe ich mit einem einfachen Skript. Zusammengesetzte Texte (‚3 von 7 Einträgen‘, ‚Letztes Backup am …‘) fehlen darin, die wahre Zahl ist also höher. Genau sie machen die Arbeit, weil Mehrzahl und Wortstellung je Sprache anders sind.

- **Fest auf Deutsch gebaut:** Datum und Wochentage, Beträge mit Komma und Punkt, Sortierung, Ansagen für VoiceOver, Ausgabe und PDF.
- **Auch die Prüfungen** suchen Schaltflächen oft über ihren deutschen Namen.

**Bean-Katalog:** kein Baustein für Texte. Jede Bean hält ihre Texte selbst. `dateformatter` und `decimal` (Stufe 4) bringen Datum und Zahl an je eine Stelle. Das ist die halbe Vorarbeit.

## So macht es Apple

- Die App folgt der Reihenfolge der Sprachen des Geräts: [`preferredLocalizations`](https://developer.apple.com/documentation/foundation/bundle/preferredlocalizations).
- Alle Texte stehen an einer Stelle, auch die Mehrzahl: [String Catalog](https://developer.apple.com/documentation/xcode/localizing-and-varying-text-with-a-string-catalog), „manage your localizable strings in one place“.

## Möglichkeiten

- **a) Später, wenn die Beans fertig sind (Empfohlen).** Dann steht jeder Text einer Bean an einer Stelle. Dazu nennst du erst dann die Sprachen.
- b) Jetzt nur vorbereiten: Texte in eine deutsche Tabelle, noch ohne zweite Sprache. Für dich ändert sich nichts, kostet aber einen großen Umbau quer durch alle Dateien, die gerade umziehen.
- c) Jetzt ganz, mit Englisch.
- d) Streichen, wenn niemand außer dir die Apps nutzt.

**Offene Frage für später:** Welche Sprachen, und wer soll die App darin nutzen?

## Testfall-Liste (für den Bau, hier nur der Rahmen)

| Nr. | Prüfung | Handlung | Erwartet |
|---|---|---|---|
| APD-70/T-1 | `schnittstelle` (neu) | Texttabellen vergleichen | jeder Schlüssel in jeder Sprache. **Gegenprobe:** einen löschen, muss rot werden |
| APD-70/T-2 | `schnittstelle` (neu) | `ui.js` und App lesen | kein fester Text außerhalb der Tabelle |
| APD-70/T-3 | `katalog` (neu) | Sprache des Geräts wechseln, fehlende Sprache | Texte und `lang` der Seite folgen, sonst Deutsch |
| APD-70/T-4 | `hig` (erweitern) | längste Sprache, Text 17, 33 und 53 | nichts abgeschnitten |
| APD-70/T-5 | Reiselogbuch | Mehrzahl mit 0, 1 und 2, Datum, Betrag, Sortierung | je Sprache richtig |
| APD-70/T-6 | `backup` | Backup aus einer Sprache in der anderen laden | eigene Texte unverändert |

## Aufwand

Eine belastbare Schätzung geht erst nach der Wahl der Sprachen. Sicher ist: mehrere Versionen, und jede Prüfung mit deutschen Namen muss angepasst werden. **Wirkung von a:** Qualität: gleich. Token und Zeit: spart doppelte Umbauten.
