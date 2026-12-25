# P-148 – Rückmeldung des Nutzers (23.12.2026, Sitzung AppDesign 0061, im Chat)

Reiselogbuch 3.76.0 mit AppDesign 5.19.0, Wortlaut:

> Rückmeldung zu p-148:
> Add 1) funktioniert nicht. 12.50 wird zu 1.250,00
> Add 4) fehler: der vorschlag steht im fehlt aber das x fehlt
> Add 9) tippen auf pfeil fügt den text nicht ein. Stattdessen erschein ein submenü mit paste. Alles danach ist auch fehlerhaft und hat in den vorversionen bestens funktioniert
>
> Weitere entdeckte fehler:
> 1. wenn ich im preisfeld auf x klicke erscheint außerhalb vom feld eine x schaltfläche. Im feld gegangene kilometer ist es auch so. Bitte korrigieren und prüfen ob es bei anderen eingabefeldern auch so ist.
> Alle anderen punkte ok

Damit in Ordnung: P-148/0, /2, /3, /5 bis /8, /10 und /11. **5.20.0 / 3.77.0 nicht veröffentlichen**, bevor das behoben ist (enthält denselben Code).

## Ursachen (0061, nachgestellt in WebKit mit 130 ms Tippdauer, `0061 P-148 Nachstellung.cjs`)

1. **ⓧ und Pfeil am falschen Platz (P-148/9, ‚x außerhalb vom Feld‘):** zwei Fehler zusammen.
   - `design.css`: die Regel `:where(button.highlighted, button.highlight-fade):not(…) { position: relative; z-index: 3 }` soll laut Kommentar eine eigene Lage lassen. Das `:not(…)` steht außerhalb von `:where`
     und zählt, darum gewinnt sie gegen `.ad-field-clear { position: absolute }`. Solange der Finger länger als 80 ms liegt, rutscht die Schaltfläche in den Textfluss.
   - `ui.js` `fxZeigen` misst seit 5.19.0 schon im `touchend`, also in diesem Zustand und noch vergrößert, und behält die falsche Lage (44 bis 260 px daneben). Der Tipp auf den Platz des Pfeils trifft das Feld,
     iOS zeigt ‚Einsetzen‘ – das passt genau zur Rückmeldung.
   - Betroffen in der Nachstellung: alle fünf geprüften Felder (Preis, Kilometer, Verlauf, Quartier, Ort).
   - **Auch P-147/6 erklärt das:** in 5.17.0 und 5.18.0 leert ein Tipp von 130 ms in der Nachstellung gar nicht, weil die Schaltfläche unter dem Finger wegrutscht. Die Text-Geste von iOS war eine falsche Vermutung.
   - **Durchgerutscht:** `tap()` in den Prüfungen dauert kürzer als 80 ms, der Berühr-Effekt kommt nie.
   - **Behebung (`0061 P-148 Behebung.patch`):** `:not(…)` in `:where(…)`; Lage über die Mitte der Schaltfläche messen. Mit 20, 130 und 400 ms: 0 von 28 Zuständen daneben, Leeren und Pfeil immer richtig.
2. **Preis 12.50 → 1.250,00 (P-148/1):** gefunden ist ein Weg: Steht schon ein Betrag im Feld, der mit ‚12.‘ beginnt (12.000,00, 12.500), und wird er durch 12.50 ersetzt, hält `typed` den Tausenderpunkt für gleichen Anfang und
   liest nur ‚50‘ als eingefügt. Außerdem lässt das Feld einen Betrag wie 1.250,00 stehen, wenn 12.50 dazu eingefügt wird. **Im leeren Feld nicht nachgestellt**; Ablauf am Gerät beim Nutzer erfragt.
3. **ⓧ fehlt nach dem Vorschlag (P-148/4):** nicht nachgestellt, mit 20 und 130 ms steht es richtig. Vermutlich Folge von 1, offen.
