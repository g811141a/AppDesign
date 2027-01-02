# APD-141 Bearbeiten-Menü in Eingabefeldern – Entscheidungsvorlage (Sitzung AppDesign 0061)

**Stand 22.12.2026** · Vorarbeit, nichts gebaut.

## Befund

Dein Wunsch vom 19.11.2026: nach langem Drücken eine Kapsel wie in Notizen, mit Ausschneiden, Kopieren, Einfügen, Auswählen, Link hinzufügen, Trennlinie und Formatieren. Darin stecken zwei verschiedene Dinge:

1. **Befehle für reinen Text** (Ausschneiden, Kopieren, Einfügen, Auswählen, Alles auswählen). Unsere Felder sind gewöhnliche Textfelder. iOS bringt dafür ein eigenes Menü mit. **Vermutung:** Es erscheint auch in der App auf dem Home-Bildschirm, nachgesehen habe ich das nicht.
2. **Formatierter Text** (Fett, Kursiv, Einrückung, Link, Trennlinie). Unsere Felder speichern nur reinen Text. Das beträfe Datenmodell, Backup, Abgleich, Suche, Ausgabe und Import.

**Bean-Katalog:** Nichts Passendes vorhanden. Die Bean `field` (5.20.0) und `textview` (5.21.0) wären die Grundlage.

## So macht es Apple

[HIG Edit menus](https://developer.apple.com/design/human-interface-guidelines/edit-menus): „creating a custom menu that presents the same commands is redundant and likely to be confusing“. Eigene Befehle gehören zu den Befehlen des Systems. Das kann eine Web-App nicht: Sie kann das Menü von Safari nicht erweitern (**Vermutung**, eine Schnittstelle dafür kenne ich nicht).

## Möglichkeiten

- **a) Kein eigenes Menü, Thema schließen (Empfohlen).** Für reinen Text genügt das Menü von iOS, und Apple rät von einem zweiten ab.
- **b) Formatierter Text als eigenes, neues Thema.** Dann mit einer Leiste über der Tastatur wie in Notizen. Das ist das größte Thema in diesem Ordner, weil jede Stelle betroffen ist, die Text liest oder schreibt. Dazu braucht es zuerst ein Muster und eine Entscheidung zum Datenformat.
- **c) Eigene Kapsel nur für reinen Text.** Spricht gegen Apples Rat und müsste das Menü von Safari unterdrücken.

**Eine Frage an dich:** Fehlt dir im Alltag wirklich etwas am Menü von iOS, oder ging es dir um Fett und Kursiv? Bei a gilt: Wenn du später formatieren willst, wird es ein neues Thema.

## Testfall-Liste

Bei a keine, es ändert sich nichts. Einmal am Gerät ansehen:

| Nr. | Prüfung | Gerät | Handlung | Erwartet |
|---|---|---|---|---|
| APD-141/T-1 | User | iPhone, App auf dem Home-Bildschirm | im Feld ‚Verlauf‘ ein Wort lange drücken | Menü von iOS mit Kopieren und Einfügen |

## Aufwand

a: nur der Backlog-Eintrag, kein Prüflauf. b: nicht seriös zu schätzen, bevor Datenformat und Umfang feststehen. **Wirkung von a:** Qualität: gewohntes Verhalten. Token und Zeit: keine Kosten.
