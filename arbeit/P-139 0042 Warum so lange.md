# Warum dauert die kleine CSS-Korrektur so lange? (AppDesign 0042)

**Stand 17.12.2026**

## Der Unterschied zu vorhin

| | vorhin (APD-169/T-7, 4. Start von `los`) | jetzt (P-139/1) |
|---|---|---|
| Was sich ändert | eine **Prüfdatei** im Reiselogbuch (`ablauf-abspielen.mjs`) | eine Zeile in **`design.css`** von AppDesign |
| Wen das betrifft | nur diese eine Prüfung | **jede** Prüfung, denn jede lädt `design.css`, und die Fassung ist Teil der Prüfsumme (0 Nr. 2) |
| Übernommene grüne Ergebnisse | 177 von 202 | keines, alle 202 laufen neu |
| Prüflauf | **16:14** (belegt) | etwa **137 min** (belegt: voller Lauf 13.12.: 137:15) |

Vorhin war es keine CSS-Änderung: Die Prüfung APD-169/T-7 hat jetzt mehr Spielraum, die App blieb gleich. Deshalb liefen nur wenige Prüfungen neu.

## Warum die Regel so ist

- 0 Nr. 2 legt fest: Ändert sich mehr als Text, läuft der Prüflauf voll, in Chromium und WebKit.
- Eine Zeile in `design.css` kann jede Ansicht treffen. Welche Prüfungen betroffen sind, rechnet heute kein Werkzeug aus. Das ist genau das offene Thema **APD-147 ‚Schneller prüfen‘** (Priorität 1).
- Den Prüflauf zu verkürzen wäre eine Regeländerung (0 Nr. 29). Ich schlage sie hier nicht vor, weil sie Qualität kostet (Priorität 1).

## Was ich verkürzen kann

- **Ohne Hilfsagent:** Die Änderung ist ein kurzer Schritt: eine Zeile CSS und ein Block in einer Prüfung, wie vorhin bei M-5. Das mache ich selbst, so sparen wir etwa 15–30 min und Token. Geschätzt dauert es dann etwa **20 min Arbeit + 137 min Prüflauf + 2 min Pages**, zusammen etwa 2,5 h.
- **Du musst dabei nichts tun.** Der Prüflauf läuft von selbst. Du bekommst am Ende den Bericht mit Usertest P-140.

## Möglichkeiten

| | Was | Dauer | Wirkung |
|---|---|---|---|
| **a (Empfohlen)** | Jetzt bauen, ohne Hilfsagent, mit APD-172 | etwa 2,5 h, fast alles unbeaufsichtigt | Qualität: Fehler behoben, feste Prüfung. Token: wenig, der Lauf selbst kostet kaum Token. Zeit: einmal 2,5 h |
| b | Später: die Korrektur mit der nächsten Version bauen, die ohnehin voll geprüft wird (z. B. APD-135 weiter) | kein eigener Lauf | Der Fehler bleibt bis dahin am Gerät: Der Text der gewählten Kachel ist unlesbar, solange ihr Kontextmenü offen ist. Das war schon in 3.68.0 so. Weicht von 0 Nr. 8 ‚Korrekturen sofort‘ ab, mit deinem Einverständnis erlaubt |
