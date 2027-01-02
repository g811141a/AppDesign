# Auftrag Schritt 2.1, Rest: Aussehen der Zustände und fremde CSS-Klassen

**Stand 31.12.2026** · Sitzung AppDesign 0081 · dazu gilt der gemeinsame Auftrag (`notes/APD-149 0081 Auftrag Hilfsagenten.md`), zuerst lesen

Vom Nutzer am 31.12.2026 im Fenster entschieden.

**Lesen:** `notes/APD-149 0081 Anleitung Umbau.md` · `notes/APD-149 0081 Muster readOnly.png` · Zentralkern-Architektur 7.6 und 15.10 · Kopf von `tools/layers.mjs` und `tests/layers.mjs`

## 1. Aussehen in `decimal`

- **Nur lesen (B):** nur der Text und die Einheit, ohne Rahmen, Fläche und Schatten, linksbündig wie im Muster. Der Text lässt sich auswählen.
- **Gesperrt (E):** auch die Einheit ist blass, gleich stark wie das Feld.
- Dasselbe Aussehen gilt später für jedes Eingabefeld. Was dafür in die Grundlage oder zu `field` gehört, schreib auf, bau es aber nur in `decimal`. Dort steht nur, was keine andere Bean berührt.
- Schritte in `test.mjs` für beide Zustände, hell und dunkel, große Schrift, dazu Gegenproben. Gewollte Unterschiede einzeln mit Grund.
- Katalogseite: `readOnly` zum Ausprobieren, sie muss mit `v5/` weiter laufen. Steckbrief nachziehen.

## 2. Fremde CSS-Klassen melden

- `tools/layers.mjs` meldet, wenn eine Bean oder ein Anschluss eine CSS-Klasse `.ad-<andere Bean>…` benutzt, im Code oder im Aussehen. Gleiche Behandlung wie bei den Schichten: bekannte Stellen in einer Liste, die nur kürzer werden darf, neue sind rot, die Meldung nennt Datei, Zeile und den richtigen Weg. Klassen aus der Grundlage sind erlaubt.
- Der Versuch hat 112 Zugriffe gezählt. Zähl nach und nenn den Unterschied, falls es einen gibt.
- Gegenproben in `tests/layers.mjs`: neuer Zugriff im Code, im CSS, überholter Eintrag in der Liste.

**Dateien:** `v6/beans/decimal/`, `catalog/decimal.js`, `tools/layers.mjs`, `tools/layers.json`, `tests/layers.mjs`, dazu, was der gemeinsame Auftrag zum Mitziehen nennt. **Browser:** einer. Es laufen schon ein langer Prüflauf mit zwei Browsern und ein Agent, der selten einen braucht.

**Stand-Datei:** `notes/APD-149 0081 Stand 2.1 Rest.md`
