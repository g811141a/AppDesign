# Warum 75 min (alt) und rund 130 min (neu)? – zu APD-147 W-2 a

Sitzung AppDesign 0034, 10.12.2026 · Quellen: die Arbeitsdateien unten, alle in dieser Sitzung gelesen.

## Kurz

Der volle Lauf ist nicht langsamer geworden, weil die Prüfungen langsamer wurden. Es gibt zwei Gründe: Seit 5.7.0 laufen **3 statt 4 Prüfungen gleichzeitig**, und es gibt **mehr Läufe**.
Die ~75 min standen seit Mitte November in der `CLAUDE.md` und wurden seitdem nicht nachgeführt.

## Die Zahlen

| Wann | Läufe | gleichzeitig | Dauer | Quelle |
|---|---|---|---|---|
| bis 18.11.2026 (`CLAUDE.md` 2.13.0) | weniger | 4 (= Kerne) | **~75 min** | `CLAUDE Versionsgeschichte.md` (W-3), `arbeit/0156 … Stand.md` |
| 22.–23.11.2026 | 192 | 4 | 86 min | Backlog APD-147 (Sitzung 0157) |
| 5.6.0, Lauf 3 (10.12.) | 202 | 4 | 87:34 min (Abbruch an 3 Wacklern) | `arbeit/APD-147 0031 …` Z. 19, 30 |
| **5.7.0 (10.12.)** | **202** | **3** | **124:21 min**, alle grün | `arbeit/APD-157 0032 Bericht 5.7.0.md` Z. 7 |
| 5.6.0, Lauf 4 | 202 | 3 | 129:01 min | `UEBERGABE.md` (0033) |

## Gründe

1. **3 statt 4 gleichzeitig (Hauptgrund, rund +33 %).** Die Browserzeit eines vollen Laufs liegt bei rund 344 min (Lauf 3: Chromium 186, WebKit 159 min). Auf 4 Kerne
   verteilt sind das rund 88 min, auf 3 rund 2 h (`arbeit/APD-147 0031 …` Z. 31 und Z. 51). Wir sind auf 3 gegangen, weil WebKit mit 4 Browsern auf 4 Kernen Fehlalarme
   (Wackler) erzeugte – drei volle Läufe von 5.6.0 waren daran gescheitert (APD-147/W-2, Zusammenarbeit 0 Nr. 2, seit 5.7.0 Standard in `lauf.mjs`).
2. **Mehr Läufe.** Jedes ‚nicht ok‘ vom Gerät bringt eine neue feste Prüfung für immer in den vollen Lauf (0 Nr. 1). So kam die Zahl von 192 auf 202 Läufe, und einzelne
   Prüfungen wurden länger (z. B. `ablauf-blatt (iPhone)` 7,6 min).
3. **75 min war schon im November knapp.** Am 22.11. wurden schon 86 min gemessen; die `CLAUDE.md` blieb trotzdem bei ~75.

## Was das für dich heißt

- 3 gleichzeitig ist langsamer, aber dafür grün statt an Wacklern abgebrochen. Ein abgebrochener Lauf kostete 52–88 min plus einen ganzen neuen Lauf.
- Schneller machen das, was in APD-147 als Nächstes kommt: **A** (Wackler führen nicht mehr zum Abbruch), **B** (grüne Ergebnisse wiederverwenden), danach E/G messen,
  D2 (mehrere Rechner, geschätzt 30–35 min) ist zurückgestellt.
- Der neue Text in der `CLAUDE.md` nennt deshalb die Zahl, die heute gilt: ‚voll rund 130 min mit dem Standard `--jobs` = Kerne − 1‘.
