# Ergebnis: fertige Werkzeuge im Konzept, zwei Funde behoben

**Stand 25.12.2026** · Sitzung AppDesign 0076 · Konzept 0.29.0, Umsetzungsplan 0.4.24, beide Entwurf

## Werkzeuge (15.11, Nucleus/E-51)

- **fast-check, Stryker und axe-core** gelten, eingebaut werden sie beim Umbau (Plan 1.3 und 2.3).
- **ESLint** wird in Schritt 1.3 ausprobiert, bevor wir selbst ein Werkzeug für die Schichten bauen.
- **Drei Grenzen für alle,** auch für den Typprüfer: nie ausgeliefert, feste Version, der Code läuft auch ohne sie.
- **Unsere Regeln gehen vor,** wenn ein Werkzeug strenger ist, etwa axe-core beim Kontrast von Schaltflächen.

## Behobene Funde

| Fund | Jetzt |
|---|---|
| Zwei Geräte ändern dasselbe Feld mit demselben Zeitpunkt und bleiben für immer verschieden (11.3, Nucleus/E-52) | Beide wählen nach derselben festen Regel denselben Wert. Ein ausgefüllter gilt vor einem leeren, der Bericht nennt beide |
| Zwei Regeln der Prüfauswahl waren nicht geprüft | geprüft, dazu zwei weitere Stellen, die Stryker danach noch zeigte |

**Geprüft:** Mit dem alten Code sind die neuen Prüfungen zum Zeitpunkt rot, mit dem neuen grün, auch mit je 20.000 ausgedachten Fällen für drei Regeln.

**Ausnahme:** Hat ein Feld gar keinen Zeitpunkt, behält jedes Gerät wie bisher seinen Wert. Im neuen Datenformat hat jedes Feld einen, das betrifft nur sehr alte Daten.
