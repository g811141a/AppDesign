# P-148/1 – zwei Dinge für dich

**Stand 23.12.2026** · Sitzung AppDesign 0065

Dein ‚Ja, überall‘ ist eingetragen: Das ⓧ lässt ab 5.19.1 die Zwischenablage in Ruhe.

## 1. Was ich noch gefunden habe

Dass es bei dir nie geklappt hat, passt zu einem alten Betrag im Feld. Steht dort schon 1.250,00, scheitert fast jeder Weg:

| Vorher im Feld | Du machst | Ergebnis heute |
|---|---|---|
| 1.250,00 | ⓧ, einsetzen | 1.250,00 (kommt aus der Zwischenablage) |
| 1.250,00 | antippen, einsetzen | 1.250,00 (das Feld lehnt 12.50 ohne Hinweis ab) |
| 80,00 | antippen, einsetzen | 80,00 (ebenso) |
| 12.500,00 | alles auswählen, einsetzen | 1.250,00 (Rechenfehler im Feld) |
| leer, nie gefüllt | einsetzen | 12,50, richtig |

**Rechenfehler (letzter Weg mit 12.500,00):** Den behebe ich ohne Frage in 5.19.1.

**Vorschlag für ‚antippen, einsetzen‘:** Passt ein eingesetzter Betrag nicht zu dem, was schon dasteht, ersetzt er den alten Betrag ganz. Aus 1.250,00 wird dann 12,50. Heute passiert nichts, und du siehst nicht, warum.
Text, der kein Betrag ist (z. B. ‚abc‘), ändert weiter nichts. Einzelne Ziffern in der Mitte einsetzen geht wie heute. Kein Regeltext ändert sich, denn R-5.1 sagt dazu nichts.

## 2. Kurzer Test am iPhone (etwa 1 Minute, mit der jetzigen Version 3.76.0)

Damit wird klar, ob es noch eine weitere Ursache gibt.

1. ‚Test‘ öffnen und einen Tag antippen, bei dem noch **nie** ein Preis eingetragen war. Im Feld ‚Preis‘ steht hellgrau ‚0,00‘.
2. **Danach** in einer anderen App ‚12.50‘ kopieren (ohne Anführungszeichen).
3. Zurück zur App, in das Feld ‚Preis‘ tippen und ‚Einsetzen‘ wählen. Das ⓧ nicht benutzen.
4. Neben das Feld tippen.
5. Erwartet: Im Feld steht ‚12,50‘.
