# 5.12.1 / 3.69.1 vorbereitet – Frage zum Prüflauf (AppDesign 0042)

**Stand 17.12.2026**

## Erledigt (ohne Hilfsagent, wie vereinbart)

- **Vorbereitet:** AppDesign 5.12.1 auf `vorbereitung-5.12.1`, Reiselogbuch 3.69.1 auf `vorbereitung-3.69.1`. Beide Zweige sind hochgeladen, nichts ist veröffentlicht.
- **Prüfung:** `ablauf-beruehren` hat neu die Schritte P-139/F-1 bis P-139/F-3. Die gewählte Kachel wird lange gedrückt, mit offenem Kontextmenü müssen die Farben gleich bleiben, nach dem Schließen ebenso.
- **Vorprüfung b:** Vor der Korrektur war die Prüfung **rot**, und zwar aus dem richtigen Grund. Der kleine Text war `rgb(110, 110, 115)` (dunkel `rgb(152, 152, 157)`) statt `rgba(255, 255, 255, 0.85)`. F-3 war grün.
- **Korrektur:** In `v5/design.css` gilt die Regel für den kleinen Text der gewählten Kachel jetzt auch mit `#side`. Die Fassung 5.12.1 ist neu geschrieben.
- **Texte:**
  - Zusammenarbeit 3.27.0: 0 Nr. 1, 21 und 30 im freigegebenen Wortlaut, mit deinem Zusatz ‚jede Frage zu Prüfungen mit Empfehlung und geschätzter Dauer‘, dazu APD-172.
  - Designrichtlinie 5.12.1: R-7.1.
  - CHANGELOG 5.12.1 und 3.69.1 mit Usertest P-140.
  - Backlogs: APD-172 erledigt, Wackler als APD-173 (Priorität 2), P-140 offen.
- **`doku-regeln`:** grün.
- Kleine Abweichung vom gezeigten Wortlaut: In R-7.1 steht ‚P-139/F-1 bis P-139/F-3‘ statt ‚… bis F-3‘. `doku-regeln` verlangt die Elternnummer.

## Zu ‚Ja, aber ohne Prüflauf Stufe voll‘ – Widerspruch (0 Nr. 18)

- **Was das Skript zulässt (belegt):**
  - `veroeffentlichen.mjs stufe` schlägt **voll** vor, weil AppDesign geändert ist.
  - Mit `--stufe text` bricht `los` ab: ‚--stufe text nur mit --nur-app: AppDesign muss unverändert und schon veröffentlicht sein (Zusammenarbeit 0 Nr. 2)‘.
  - Eine kleinere Stufe gibt es nicht.
- **Ohne vollen Lauf** müsste ich am Skript vorbei veröffentlichen, also die Zweige von Hand nach `main` bringen. Das bricht 0 Nr. 2 (ein Prüflauf je Version, voll, sobald sich mehr als Text ändert) und 0 Nr. 9 (veröffentlichen nur mit dem Skript, ‚fertig‘ erst nach den Prüfungen von Pages und Version).
- **Was die Regeln schützen:** `design.css` gilt für **alle** Apps, die die Fassung laden, und für jede Ansicht. Eine Regel mit höherer Spezifität kann auch anderswo greifen, zum Beispiel bei Seitenleisten anderer Apps. Genau so ist dieser Fehler entstanden: zwei Regeln mit verschiedener Spezifität.
- **Folge:** Ein Fehler in einer anderen Ansicht käme ungeprüft zu dir ans Gerät, und dort findest du ihn später selbst. Das widerspricht Priorität 1 (Qualität).

## Möglichkeiten

| | Was | Dauer (geschätzt) | Empfehlung |
|---|---|---|---|
| **a** | `los` voll jetzt starten. Er läuft unbeaufsichtigt, du bekommst danach den Bericht mit P-140 | etwa 137 min (letzter voller Lauf 137:15) + 2 min Pages | **Empfohlen:** volle Qualität, kaum Token, du musst nichts tun |
| b | Nicht jetzt veröffentlichen. 5.12.1 bleibt vorbereitet und kommt mit der nächsten Version, die ohnehin voll geprüft wird. Bis dahin bleibt der Fehler am Gerät | kein eigener Lauf | wenn dir die Zeit jetzt wichtiger ist als die sofortige Korrektur |
| c | **Abweichung:** nur gezielt prüfen (`doku-regeln`, `version-regeln`, `ablauf-beruehren`, `hig` am iPad, je Chromium und WebKit), dann von Hand veröffentlichen | etwa 20–25 min | nur mit ‚Trotz Abweichung … umsetzen (Umsetzungspflicht)‘; nicht empfohlen |
