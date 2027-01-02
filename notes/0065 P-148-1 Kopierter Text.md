# P-148/1 – noch eine Ursache gefunden

**Stand 23.12.2026** · Sitzung AppDesign 0065

Dein ‚Ja, ersetzen‘ ist eingetragen und bei Sitzung 0062.

## Leeres Feld: ein Satzzeichen hinter dem Betrag

Kopierst du einen Punkt oder ein Komma mit, wird der Betrag auch im leeren Feld falsch:

| Kopierter Text | Im leeren Feld |
|---|---|
| 12.50 | 12,50, richtig |
| 12.50. | **1.250,00** |
| 12.50, | **1.250,00** |
| 12.50 mit Anführungszeichen | leer |

Das Feld hält das letzte Satzzeichen für das Komma und den Punkt davor für einen Tausenderpunkt. Das wird in 5.19.1 behoben: Satzzeichen und Anführungszeichen am Rand zählen nicht mehr, ein Tausenderpunkt gilt nur vor genau drei Ziffern.

## Was ich von dir brauche

Ob es bei dir so war, sehe ich am kopierten Text selbst:

1. Kopiere 12.50 noch einmal genau so und von derselben Stelle wie beim Test.
2. Setze es hier im Chat ein und schicke es ab, ohne etwas dazu zu schreiben.

- Steht ein Satzzeichen dabei, ist die Ursache gefunden.
- Steht nur 12.50 da, baue ich dir eine kleine Messseite für das iPhone.
