# Vorschlag 1 – Gegenprobe `bedienung:esc` prüft nichts

**Sitzung AppDesign 0044 · 18.12.2026** · Usertest P-140: alles ok (im Backlog des Reiselogbuchs als erledigt eingetragen).

## Befund

- Die Gegenprobe der Bedienungshilfen (`node tests/alle.mjs --gegenprobe bedienung`) wurde in 0043 rot in 21 von 22 Fällen. Nur **`esc` (K1)** wurde nicht mit seiner Meldung rot, und zwar in Chromium und in WebKit
  (`arbeit/APD-135 0043 Stand Hilfsagenten.md`, Zeilen 51–55).
- Den Fehler gab es **schon auf `main` mit Fassung 5.12.0**. Er kommt also nicht aus 5.12.1.

## Ursache

- Der eingeschleuste Fehler (`tests/pruefe.mjs` Zeile 389) fängt jedes Esc ab, solange ein Menü offen ist.
- `ReiseLogBuch/tests/ablauf-bedienung.mjs` Zeile 35 schließt das Mehr-Menü `#mainMore` mit Esc, **ohne zu prüfen**, ob es zu ist. Mit dem Fehler bleibt es offen.
  Seine Ebene fängt dann den Klick auf `#sideMore` in Zeile 36 ab, und nach 30 s bricht der Ablauf iPad quer ab.
- Die eigentliche Prüfung kommt erst danach: `checkFokus` (`tests/ablauf.mjs` Zeile 2659, ‚R-4.7 Esc schließt das Menü nicht‘). Sie wird deshalb nie erreicht.
- Im normalen Lauf (ohne Fehler) bleibt die Prüfung wirksam. Ein echter Esc-Fehler würde aber nur als ‚Timeout 30000ms‘ rot, nicht mit der Meldung R-4.7.

## Möglichkeiten

| | Was sie tut | Qualität | Token | Zeit |
|---|---|---|---|---|
| **a (Empfohlen)** | Zeile 35 prüft nach dem Esc, ob das Menü zu ist. Ist es noch offen, meldet sie ‚Mehr-Menü `#mainMore`: R-4.7 Esc schließt das Menü nicht‘ und schließt es über die Ebene (so wie `checkFokus`). | Die Gegenprobe `esc` wird wieder rot. Ein Esc-Fehler nur am Menü `#mainMore` bekommt eine eigene Meldung statt des Timeouts. | gering (1 Datei, etwa 3 Zeilen) | voller Lauf ±0 s; die Gegenprobe `esc` wartet nicht mehr 30 s |
| b | Zeile 35 schließt das Menü statt mit Esc über die Ebene (wie Zeile 38). | Die Gegenprobe wird rot, aber Esc am Menü `#mainMore` prüft dann niemand mehr. | gering | ±0 s |
| c | Nur ins Backlog, nichts ändern | Die Lücke bleibt: Jede Gegenprobe `bedienung` meldet weiter ‚prüft nichts‘. | – | – |

- **Wo:** nur in der Prüfung der App (Reiselogbuch, `tests/ablauf-bedienung.mjs`). AppDesign bleibt unverändert. **AD-Bean:** keine, weil nur eine Prüfung der App geändert wird.
- **Neue Testfälle (automatisch):** keiner neu. Die vorhandene Prüfung `ablauf-bedienung` wird erweitert (0 Nr. 1). Es kommt keine neue Prüfdatei dazu.
- **Wer setzt um:** die Hauptsitzung selbst: 1 Datei, Schätzung etwa 15 min ohne Prüflauf (0 Nr. 30).

## Testfall-Liste (Möglichkeit a)

- **RLB-136/T-1:** Die Gegenprobe `bedienung:esc` wird in Chromium und WebKit rot, mit der Meldung ‚R-4.7 Esc schließt das Menü nicht‘ (heute bricht sie ohne diese Meldung ab).
- **RLB-136/T-2:** Ohne eingeschleusten Fehler bleibt `ablauf-bedienung` in Chromium und WebKit grün (iPad quer, iPad hoch, iPhone hoch).
- **RLB-136/T-3:** Die ganze Gegenprobe `bedienung` meldet keine Prüfung mehr, die nichts prüft (22 von 22 rot).

## Version (0 Nr. 8)

- Für diese eine Kleinigkeit gibt es keine eigene Version. Vorschlag: in ‚0. Nächste Version‘ des Reiselogbuchs eintragen und zusammen mit verwandten Prüfungs-Punkten bauen.
  Verwandt sind **RLB-135** (Gegenproben `PRUEF_V=alt` greifen nicht mehr) oder der folgende Vorschlag 2 (`checkMehrKnopf`, `checkWachsen`).
- Weil eine Prüfdatei der App geändert wird, braucht diese Version den Prüflauf **voll**. Stufe Text gilt nur für reine Textänderungen (0 Nr. 2).

## Backlog

- **Ins Backlog übernehmen?** Als **RLB-136** (App, Priorität 2 wie RLB-135, gleiche Art: eine Gegenprobe greift nicht). Empfehlung: ja, mit Möglichkeit a.
- **So macht es Apple:** nicht betroffen. Es geht nur um eine Prüfung. Das Verhalten der App (Esc schließt das Menü, R-4.7) bleibt gleich.

---

Nächste Version 3.69.2: keine Punkte bereit · Offen im Backlog: RLB-134, RLB-135, RLB-6 (Reiselogbuch) · APD-135, APD-136, APD-142, APD-147, APD-149 (Priorität 1, AppDesign).
