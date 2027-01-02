# Lagebild – AppDesign 0065

**Stand 23.12.2026, 09:15 UTC** · Quellen: `UEBERGABE.md` (Zweig `vorarbeit-prio1`), `git`, `gh api`, `get_session`, `werkzeug/lagebild.mjs`

## Frage an dich: Preisfeld (P-148/1)

Du hast gemeldet: 12.50 wird zu 1.250,00.

- **Nachgestellt:** Im Feld steht schon ein Betrag, der mit ‚12.‘ beginnt (z. B. 12.000,00), und er wird durch 12.50 ersetzt.
- **Auch möglich:** Im Feld steht schon 1.250,00, und 12.50 wird dazu eingefügt. Dann bleibt der alte Betrag stehen.
- **Nicht nachgestellt:** Im leeren Feld kommt richtig 12,50 heraus.

Darum zwei kurze Fragen:

1. Stand im Preisfeld schon ein Betrag, bevor du 12.50 eingegeben hast?
2. Hast du 12.50 getippt oder eingefügt?

Weißt du noch, welcher Betrag vorher im Feld stand, schreib ihn mir im Chat.

## Versionen

| Version (AppDesign / Reiselogbuch) | Stand | Usertest |
|---|---|---|
| 5.19.0 / 3.76.0 | veröffentlicht, Pages beider Repos ‚success‘ | P-148: /1, /4, /9 und das ⓧ außerhalb des Felds nicht ok, alles andere ok |
| 5.19.1 / 3.76.1 | Korrektur dazu, baut Sitzung 0062, noch kein Commit | P-154 |
| 5.20.0 / 3.77.0, mit Import 1.5.0 | gebaut, wartet auf 5.19.1 und einen neuen vollen Prüflauf | P-149 |
| 5.21.0 / 3.78.0 | gebaut, voller Prüflauf angehalten | P-150 |
| 5.22.0 / 3.79.0 und 5.23.0 / 3.80.0 | gebaut, laut 0063 nur zusammen zu veröffentlichen | P-151, P-152 |
| 5.24.0 / 3.81.0 | Kacheln am iPad, baut Sitzung 0063 | P-153 |

## Offene Usertests

- **P-148:** wartet auf die Korrektur 5.19.1. Du musst jetzt nichts mehr prüfen.
- **P-147:** geprüft; die zwei Abweichungen gingen in 5.19.0 ein. Der Eintrag im Backlog auf `main` ist noch nicht nachgezogen, das kommt mit 3.77.0.

## So geht es weiter

1. 0062 baut die Korrektur fertig, ich sehe sie an.
2. Voller Prüflauf von 5.19.1 / 3.76.1.
3. Ich frage dich, bevor ich 5.19.1 / 3.76.1 veröffentliche.
4. Danach 5.20.0, dann die übrigen der Reihe nach, jeweils nach deiner Rückmeldung. 5.21.0 bis 5.24.0 hast du noch nicht zum Veröffentlichen freigegeben.

## Sitzung

- **Modell und Aufwand:** `claude-opus-5-6`, hoch; eingestellt und tatsächlich gleich, kein Rückfall.
- **Arbeitsgrenze:** 331.200 Token.
- **Nutzungsgrenze:** Status ‚allowed‘, setzt um 09:20 UTC zurück.
- **Sitzungskette:** Tiefe 7 von 8. Nach dieser kann nur noch eine Sitzung von selbst starten.
