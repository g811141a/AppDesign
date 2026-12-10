# Warum werden die Prüfläufe trotz Beans mehr? – Meinungsaustausch (AppDesign 0034)

Quellen: Zusammenarbeit 0 Nr. 1 und 2, `arbeit/0161 APD-147 fertiges AppDesign.md`, `arbeit/APD-147 0031 Prüflauf Analyse und Maßnahmen.md`, Dateien in `tests/`.

## Kurz

Mit den Beans ist der **Code** nach AppDesign gezogen, die **Prüfungen** nicht. Heute fügt jede Regel Prüfungen hinzu, keine nimmt welche weg.

## Gründe

1. **Die Prüfungen sind in der App geblieben.** Im Reiselogbuch liegen 66 Prüfdateien (`tests/*.mjs`), in AppDesign 21. Ein großer Teil der App-Prüfungen prüft
   allgemeines Verhalten mit: z. B. `hig.mjs` prüft nach jedem Schritt jeder Prüfung die allgemeinen Regeln. Das ist der größte Block, rund 60 min Browserzeit in beiden
   Browsern zusammen (0031). Zieht ein Baustein als Bean um, kommt oft eine Prüfung in AppDesign dazu (Katalog, Prüfseite), die in der App bleibt aber stehen.
   **Vermutung:** Manches wird also doppelt geprüft. Wie viel, ist nicht gezählt (0161: ‚jeden Lauf als Bean oder App einordnen‘ steht noch aus).
2. **‚Eine Bean wird einmal geprüft‘ gilt noch nicht.** 0 Nr. 2 sagt ausdrücklich: ‚gilt, sobald APD-147 das Werkzeug dafür gebaut hat‘. Das Werkzeug gibt es noch
   nicht (das ist E). Bis dahin laufen alle Bean-Prüfungen bei jeder App-Version mit, auch wenn die Fassung gleich bleibt.
3. **Die Regeln kennen nur ‚dazu‘.** 0 Nr. 1: Jedes ‚nicht ok‘ vom Gerät wird eine feste Prüfung, ‚für immer im vollen Lauf‘. Das ist für die Qualität richtig,
   aber es gibt keinen Schritt, der eine Prüfung wieder herausnimmt, wenn eine Bean-Prüfung sie abdeckt.
4. **Jede neue Prüfdatei zählt vielfach.** Ein Lauf ist eine Prüfdatei je Teil (hell, dunkel, Textgrößen 14/23/33/53, Bedienungshilfen, iPad/iPhone) und Browser
   (0031). Eine neue Datei mit 3 Teilen bringt 6 Läufe.
5. **Die Dauer wächst stärker als die Zahl:** 192 → 202 Läufe, aber 75–86 → rund 130 min. Das kommt vor allem davon, dass nur noch 3 statt 4 Prüfungen
   gleichzeitig laufen (Wackler unter Volllast), nicht von den Beans.

## Meine Meinung

- Beans sparen Prüfzeit erst, wenn die **Prüfungen mitziehen**: Die Bean wird einmal in AppDesign voll geprüft (je Fassung), die App prüft nur ihre eigene Logik und
  mit einer kurzen Stichprobe, ob sie die Bean richtig einbindet.
- Dafür braucht es drei Dinge: (a) jede Prüfung als ‚Bean‘ oder ‚App‘ einordnen und die Zeiten zählen (Messung, keine Regeländerung), (b) das Werkzeug aus 0 Nr. 2
  (E), (c) eine Regel zum **Ausmustern**: eine App-Prüfung, die eine Bean-Prüfung vollständig abdeckt, kommt aus dem vollen Lauf, aber nur mit Gegenprobe
  (Fehler in der Bean → Bean-Prüfung rot).
- **B** (grüne Ergebnisse wiederverwenden) hilft gegen Fehlversuche, aber nicht gegen das Wachstum: Ändert sich die App, laufen wieder alle App-Läufe, auch die,
  die eigentlich Beans prüfen.
- **Qualität · Token · Zeit:** (a) kostet wenig Token und senkt die Qualität nicht. (b) und (c) sparen am meisten Zeit. Das Risiko liegt in (c): Eine App-Prüfung
  findet manchmal Fehler im Zusammenspiel, die die Bean-Prüfung allein nicht sieht. Deshalb nur mit Stichprobe und Gegenprobe.

Ich verändere nichts, der Hilfsagent läuft weiter.
