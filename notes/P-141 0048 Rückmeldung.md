# P-141 – Rückmeldung und Ursache (AppDesign 0048)

**Stand 18.12.2026**

## Rückmeldung (Nutzer, im Fenster)

- P-141/0, /2, /3: **ok**.
- P-141/1 (Darstellung umschalten, iPad): **nicht ok – c) das Menü schließt sich** nach ‚Dunkel‘, ‚Hell‘ bzw. ‚Automatisch‘.

## Ursache: der Testfall war falsch, nicht die App

- Die App schließt das Menü nach einer Wahl im Untermenü absichtlich – unverändert seit früheren Fassungen: `close(); x.act();` in `fassung/5.11.0/ui.js` Zeile 976, `fassung/5.12.1/ui.js` Zeile 1008 und `v5/ui.js` Zeile 1044. Offen bleibt das Menü nur beim Schalter ‚Glas‘ (seit 4.54.0, APD-120). Was du gesehen hast, ist also ‚wie vorher‘.
- Der Text von P-141/1 (CHANGELOG Reiselogbuch 3.70.0) verspricht aber: „das Menü bleibt offen“. Das stimmt nur für den Schalter ‚Glas‘ (P-141/2).
- **Warum es durchgerutscht ist:** Den Testfall habe ich aus der Zeile APD-135/T-35 im CHANGELOG von AppDesign 5.13.0 abgeleitet: „… Schalter ‚Glas‘; das Menü bleibt offen“. Gemeint war dort nur der Schalter. Die Prüfung `bean-katalog` (T-35) wählt ‚Dunkel‘ und schließt danach alle Menüs mit Escape. Sie prüft also gar nicht, ob das Menü nach der Wahl offen oder zu ist. `doku.mjs` prüft nur die Form der Testfälle (Schritte, ‚Erwartet‘), nicht ob die Angabe ‚Automatisch geprüft in …‘ zur Prüfung passt.

## So macht es Apple

- UIKit: Wählt man einen Eintrag, schließt sich das Menü, das ist der Standard. Offen bleibt es nur, wenn die App es pro Eintrag ausdrücklich einstellt (`UIMenuElement.Attributes.keepsMenuPresented`). In SwiftUI dient dazu `menuActionDismissBehavior(_:)`.
- Quellen: https://developer.apple.com/documentation/uikit/uimenuelement/attributes · https://developer.apple.com/documentation/swiftui/view/menuactiondismissbehavior(_:)
- Die App macht es also wie Apples Standard.

## Möglichkeiten

- **a) (Empfohlen) Verhalten bleibt, nur der Text wird korrigiert.** P-141 gilt als erledigt, mit dem Vermerk „P-141/1: Erwartung falsch formuliert, Auswahl schließt das Menü – wie vorher und wie Apple“. Die Korrektur kommt als Hinweis in den Backlog und in die nächste Version des Reiselogbuchs, keine eigene Version für diese Kleinigkeit (0 Nr. 8). Dazu ein Backlog-Vorschlag mit eigener Frage (Nr. 24): APD-135/T-35 soll künftig prüfen, dass das Menü nach der Wahl zu ist (Gegenprobe), beim nächsten Bau, der `tests/` ändert.
  Grund: Die App ist richtig und unverändert. Die Wirkung auf die Prioritäten: Qualität bleibt (kein Fehler in der App), kaum Token, keine Zeit für einen Prüflauf.
- **b) Das Menü soll bei ‚Darstellung‘ offen bleiben** (wie `keepsMenuPresented`). Das ist neues Verhalten, also ein neues Thema für den Backlog nach 0 Nr. 25: zuerst Muster, Testfall-Liste und Bau-Frage.
