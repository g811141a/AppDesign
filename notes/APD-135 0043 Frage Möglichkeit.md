# APD-135 Schritte 1 bis 3: Was streichen? (AppDesign 0043)

**Stand 17.12.2026** · Grundlage: Nachweis-Tabelle des Hilfsagenten, `arbeit/APD-135 0043 Baustein-Anteil Nachweis-Tabelle.md` (Commit `4eed9f0`, gemessen in Chromium, alle 7 Läufe grün). Es ist nichts geändert.

## Ergebnis

- 44 Aufrufstellen in 8 Prüfdateien der App rufen Prüffunktionen der Bausteine aus Schritt 1 bis 3 auf. Das sind 122 Aufrufe je Browser, zusammen **675 s in Chromium**.
- **Wirklich doppelt ist wenig.** Die meisten Aufrufe der App prüfen etwas, das Prüfseite und Katalog nicht haben:
  - Safari-Modell mit Tastatur, Tab-Reihenfolge;
  - dunkel, Kontrast, ‚Bewegung reduzieren‘, Textgröße 33;
  - rollende Smiley-Leiste, Kapsel, lange Listen;
  - Suchfeld und Logik der App.
- Die Schätzung aus 0036 (bis 31:28 Browser-Minuten doppelt) war fast eine Größenordnung zu hoch.
- `ablauf-bedienung` bleibt ganz. Sie ist das Ziel von `--gegenprobe bedienung` (22 Fälle).

## Möglichkeiten

| | Was | Qualität | Token | Zeit je vollem Lauf |
|---|---|---|---|---|
| **c (Empfohlen von mir)** | **nichts streichen.** Der Schritt gilt als ‚geprüft, nichts zu streichen‘, weiter mit Schritt 4. APD-135/T-14 bleibt als Nachtrag | gleich | keine | keine Ersparnis |
| b (Empfehlung des Hilfsagenten) | nur reine Doppelungen streichen: 24 Aufrufe an 17 Stellen (`regeln-ablauf` am iPhone hoch, helle Ansichten in `ablauf-beruehren`, Liste mit 3 Einträgen in `kontextmenue-regeln`). Dazu eine neue Gegenprobe im Katalog (gesperrte Schaltfläche), Testfall-Liste APD-135/T-17 bis T-27 | praktisch gleich. Restrisiko (Vermutung): Ein Fehler nur im CSS der App und nur in einer gestrichenen Ansicht bliebe unentdeckt | einmal ein Hilfsagent, etwa 7 Dateien, 1–1,5 h | −1:24 Wandzeit (1,1 %) |
| a | alles mit Abdeckung streichen bis auf je einen Zusammenspiel-Fall | geringer: Es fallen Fälle ohne Gegenprobe in AppDesign weg, das widerspricht 0 Nr. 31 | mittel bis hoch | −2:52 Wandzeit (2,2 %) |

**Warum ich c empfehle, anders als der Hilfsagent:** 0 Nr. 31 erlaubt ‚schneller‘ nur, wenn die Qualität nicht sinkt **und** es nicht mehr Token kostet. Bei b kosten Umbau und Gegenproben einmal Token, und ein kleines Restrisiko bleibt. Dafür spart b nur etwa 1,4 min je Lauf. APD-147/M-3 spart nach der Messung voraussichtlich ein Vielfaches (Vermutung: 20–30 min). Der Gewinn an Übersicht (weniger Mehrgleisigkeit, Ziel von APD-135) ist bei b klein, weil fast alles echte Zusatzfälle sind.

## Weitere Befunde (schlage ich danach einzeln vor)

1. **Lücke seit 4.65.0:** Keine Prüfung der App ruft noch `checkMehrKnopf` oder `checkWachsen` auf. 0 Nr. 2 verlangt aber, dass der Prüflauf der App das Ergebnis jeder Bean in der App prüft.
2. **Gegenproben `PRUEF_V=alt` ohne Wirkung** (`regeln-ablauf`, `ablauf-feld-cursor`): steht schon im Backlog als **RLB-135**, kein neuer Punkt.
