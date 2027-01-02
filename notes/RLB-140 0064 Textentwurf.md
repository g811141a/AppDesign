# RLB-140 – Reisemittel ‚🚌 Bus‘: Textentwurf (Sitzung AppDesign 0064)

**Freigabe:** Nutzer 22.12.2026, im Chat: ‚Ja, Bus einbauen‘ (vorgesehen für Reiselogbuch 3.77.0). Zweig `bau-0064-pakete`. Bild: `arbeit/RLB-140 0064 Reisemittel Bus.png`.

## CHANGELOG Reiselogbuch

- **Neues Reisemittel ‚🚌 Bus‘ (RLB-140):** steht zwischen Schiff und Wohnmobil – in ‚Neues Reiselogbuch‘, ‚Reiselogbuch einstellen‘, im Kopf des Reiselogbuchs und in der Ausgabe. Bestehende Reiselogbücher bleiben unverändert.

Testfälle:

1. Reiselogbuch öffnen, Mehr → ‚Reiselogbuch einstellen‘. Erwartet: ‚🚌 Bus‘ steht zwischen ‚🚢 Schiff‘ und ‚🚐 Wohnmobil‘ (am iPhone nach links wischen).
2. ‚🚌 Bus‘ antippen, Häkchen. Erwartet: im Kopf steht bei ‚Reisemittel:‘ ‚🚌 Bus‘ an derselben Stelle der Reihenfolge.
3. Teilen → Vorschau. Erwartet: ‚🚌 Bus‘ steht auch dort bei ‚Reisemittel:‘.

Hinweis im Usertest: Vor dem Wählen beide Geräte aktualisieren. Eine ältere Version kennt ‚Bus‘ nicht und lässt ihn beim Sichern von ‚Reiselogbuch einstellen‘ weg.

## BACKLOG Reiselogbuch (erledigt)

| RLB-140 | **Reisemittel ‚🚌 Bus‘** vor Wohnmobil (Nutzer 22.12.2026, Sitzung AppDesign 0064); Prüfungen RLB-140/T-1 bis RLB-140/T-4 in `ablauf-reisemittel-zeile` | 3.77.0 | 22.12.2026 |

## Schon geändert

`index.html` (Liste `TRANSPORT`), `PROMPT.md` (Abschnitte 2 und 3), `tests/ablauf-reisemittel-zeile.mjs` (`checkBus`).

## Offen

- ReiseLogBuch-Import ist in dieser Sitzung nicht geklont: Prüfen, ob dort die Reisemittel eigens aufgezählt sind.
