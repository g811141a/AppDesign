# Token sparen in Etappe 1

**Stand 25.12.2026** · Sitzung AppDesign 0078 · Vorschlag, noch nicht entschieden

## Stand

- **Sicherung fertig:** AppDesign, ReiseLogBuch und ReiseLogBuch-Import mit allen Zweigen und der ganzen Geschichte. Jedes Repo ist aus seiner Datei wiederhergestellt und mit GitHub verglichen: gleich. Bitte leg die drei Dateien bei dir ab, z. B. in iCloud Drive.
- **Probe mit `PreCompact`:** läuft seit deinem Ja in einer eigenen Sitzung auf dem Zweig `probe-0078-precompact`. Das Ergebnis melde ich dir.
- **Etappe 1:** freigegeben, gebaut ist noch nichts.

## Was wirklich Token kostet

Bei jedem Aufruf wird der **ganze bisherige Chat** noch einmal gelesen, wenn auch aus dem Zwischenspeicher. Gemessen in diesem Chat nach 32 Aufrufen:

| | Token |
|---|---|
| erneut gelesen aus dem Zwischenspeicher | 5.595.251 |
| neu gelesen | 176.754 |
| geschrieben | 31.889 |
| Größe des Chats jetzt, also je weiterem Aufruf | rund 238.000 |

**Folge:** Viele kleine Schritte in einem großen Chat sind teuer, dieselben Schritte in einem kleinen Kontext billiger. Ein Beispiel, gerechnet und nicht gemessen: 50 Schritte kosten hier rund 12 Millionen erneut gelesene Token, bei einem Hilfsagenten mit im Schnitt 100.000 rund 5 Millionen. **Berichtigung:** Vorhin klang es, als entlasteten Hilfsagenten vor allem diesen Chat. Bei Arbeiten mit vielen Schritten sparen sie auch insgesamt. Bei kleinen Aufgaben lohnt sich das Einlesen nicht.

## Drei Möglichkeiten

| | Token | Qualität | Zeit |
|---|---|---|---|
| **a) Hilfsagenten bauen, dieser Chat steuert (Empfehlung)** | am wenigsten | gleich: Prüfungen und Gegenproben entscheiden, nicht der Bericht des Agenten | kürzer, wo Teile gleichzeitig laufen |
| **b) Weitere Chats** | mehr: Dieser Chat hatte vor dem ersten Schritt 77.869 Token, nach dem Lesen von Übergabe, Regeln und Plan 147.486 | gleich | ähnlich wie a, dazu Abstimmung zwischen den Chats |
| **c) Alles in diesem Chat** | am meisten, `ui.js` allein hat 511.734 Zeichen | Übergabe mitten in der Etappe wahrscheinlich | am längsten |

## So sieht a) aus

| Schritt | Wer | Warum so |
|---|---|---|
| 1.1 Ordner | ein Hilfsagent | ein Werkzeug zerlegt die Dateien, der Beweis ist Zeichen für Zeichen |
| 1.2 Steckbriefe **zusammen mit** 1.5 Quellen | mehrere, je eine Gruppe von Beans | beides landet im selben Steckbrief. So wird jede Bean nur einmal gelesen |
| 1.3 Prüfumgebung | ein bis zwei Hilfsagenten | getrennt von den Steckbriefen |
| 1.4 Safari-Modell | ein Hilfsagent | eigenes Thema |
| 1.6 Namen | ein Hilfsagent, ganz am Schluss | ändert Verweise in fast allen Dateien |

**Dazu feste Gewohnheiten:**
- Ein Hilfsagent meldet höchstens 15 Zeilen, Einzelheiten stehen in seiner Stand-Datei.
- Dieser Chat liest keinen Code mehr am Stück und fasst Befehle zusammen.
- Lange Ausgaben gehen in eine Datei, hier erscheint nur das Ergebnis.
- Nach dem ersten Hilfsagenten messe ich, was er wirklich gebraucht hat, und passe die Größe der Aufträge an.

**Weitere Chats** lohnen sich erst, wenn große Themen getrennt nebeneinander laufen, frühestens ab Schritt 2.5. Dann frage ich dich.

An den Regeln ändert das nichts, es entspricht dem Zusammenarbeitsmodell 0 Nr. 30 und 35.

---

Nächste Version: 0 Punkte bereit · Offen im Backlog: APD-149, APD-136, APD-142, APD-147, APD-202 (Priorität 1), APD-204 (2)
