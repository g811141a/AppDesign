# APD-173 – Entscheidungsvorlage (Sitzung AppDesign 0054)

**Thema:** Wackler `hig (Text 23)` in WebKit · Priorität 2 · AppDesign (Prüfung) · kleines Thema

## Befund (mit Quellen)

1. **Einmal aufgetreten:** im 3. Start des Prüflaufs 5.12.0 / 3.69.0 (17.12.2026) unter Last rot; die Wiederholung allein brach der Neustart des Containers ab; danach allein grün, im 4. Start grün (`arbeit/APD-169 0042 Ursache Prüflauf.md`, Zeile 8, 17, 71–74).
2. **Seitdem nicht wieder:** vier volle Prüfläufe ohne diesen Wackler – 5.12.1 (202 grün, `arbeit/0043 Bericht 5.12.1.md`), 5.13.0 (202 von 202 grün, UEBERGABE in Commit `073dad4`), 5.14.0 (ein anderer Wackler, `ablauf-navigation`, `arbeit/APD-149 0049 Bericht 5.14.0.md`), 5.15.0 (ein anderer Wackler, `offline-regeln`, `arbeit/APD-149 0053 Bericht 5.15.0.md`).
3. **Warum die Ausgabe fehlt (Ursache, belegt):** `tests/lauf.mjs` schreibt die Ausgabe eines Wacklers erst, **nachdem** die Wiederholung allein grün war (Zeile 322–323: `tests/out/wackelt-<Name>-<Browser>.txt`). Bricht die Wiederholung ab (Neustart, Zeitgrenze), geht die Ausgabe des roten Versuchs verloren – auch bei jedem künftigen Wackler. Das ist ein Fehlverhalten der Prüfwerkzeuge nach 0 Nr. 1 (Lücke).
4. **Ohne Ausgabe keine Ursache:** `hig (Text 23)` (Reiselogbuch `tests/alle.mjs` Zeile 51–55: dunkel, Textgröße 23) prüft alle vier Ansichten mit Drehen; welche der Regeln rot war, ist unbekannt. Eine Behebung ohne Ausgabe wäre geraten (0 Nr. 27).

**Bean-Katalog:** nicht betroffen (Prüfwerkzeug). **Apple-Abgleich:** nicht betroffen.

## Möglichkeiten

| | Was sie kann | Einbau | Testfälle (automatisch) | Prüflauf |
|---|---|---|---|---|
| **a (Empfohlen)** | `lauf.mjs` sichert die Ausgabe jedes roten Versuchs **sofort** in `tests/out/rot-<Name>[-<Teil>]-<Browser>.txt`, bevor er allein wiederholt wird; allein grün → wird zu `wackelt-…` (wie heute), bestätigt rot → bleibt `rot-…`. APD-173 selbst gilt als ‚nicht wieder aufgetreten‘ (4 volle Läufe) und wird mit diesem Bau erledigt; tritt er wieder auf, kommt er mit Ausgabe als neuer Punkt | `tests/lauf.mjs`, Selbsttest `tests/lauf-selbsttest.mjs` | 3 (+ Gegenprobe) | ± 0 |
| b | nur beobachten: APD-173 offen lassen, nichts bauen | – | 0 | ± 0 |
| c | in `hig.mjs` auf Verdacht an den Drehstellen auf den Zustand warten (wie APD-147/M-3) | `tests/hig.mjs` (1.389 Zeilen) | 0–2 | unklar |

**Grund für a:** schließt die Lücke für **alle** künftigen Wackler (auch APD-176, APD-181) und kostet keine Prüfzeit; c rät ohne Befund.

## Testfall-Liste (Möglichkeit a, im Selbsttest `lauf-selbsttest`)

- APD-173/T-1: Probe-Prüfung rot unter Last → `tests/out/rot-<Name>-<Browser>.txt` existiert mit der Ausgabe, **bevor** die Wiederholung allein startet (die Probe-Prüfung sieht beim zweiten Aufruf nach).
- APD-173/T-2: Wiederholung grün → `wackelt-…` mit derselben Ausgabe wie heute, `rot-…` ist weg.
- APD-173/T-3: Wiederholung rot (bestätigt rot) → `rot-…` bleibt.
- Gegenprobe: ohne das sofortige Sichern bleibt APD-173/T-1 rot.

## Wortlaut-Entwurf (0 Nr. 29) – Zusammenarbeit 0 Nr. 2

**Alt:** „… grün heißt ‚wackelt‘, seine Ausgabe bleibt in `tests/out/wackelt-<Name>-<Browser>.txt`; wieder rot heißt **bestätigt rot**; …“

**Neu:** „… die Ausgabe des roten Versuchs sichert das Werkzeug sofort in `tests/out/rot-<Name>-<Browser>.txt`; grün heißt ‚wackelt‘, die Ausgabe bleibt dann in `tests/out/wackelt-<Name>-<Browser>.txt`; wieder rot heißt **bestätigt rot**; …“

## Umsetzung (0 Nr. 30)

Rund 30 min, 2 Dateien → Hauptsitzung selbst.

## Bau-Frage (gebündelt nach 0 Nr. 8, siehe Sammeldatei)

Mit APD-181 in einer Version (beides Wackler-Werkzeug), Prüflauf voll.
