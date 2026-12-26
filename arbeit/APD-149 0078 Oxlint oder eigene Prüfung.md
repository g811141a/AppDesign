# Oxlint oder eigene Prüfung für die Schichten?

**Stand 26.12.2026** · Umsetzungsplan Schritt 1.3 · Entscheidung des Nutzers

## Worum es geht

AppDesign 6 besteht aus Schichten: App, Ablauf, Beans, Anschlüsse, Grundlage. Jede darf nur bestimmte andere benutzen, und nur ein Anschluss spricht mit dem Gerät (Speicher, Teilen, Netz). Ein Werkzeug soll das bei jeder Änderung prüfen, sonst schleichen sich verbotene Abkürzungen ein. Die Regeln stehen in der Zentralkern-Architektur, 4.1 und 15.10.

**Zu entscheiden:** Nehmen wir das fertige Werkzeug **Oxlint** oder eine **eigene kleine Prüfung**?

**Die Schwierigkeit:** Der Code hat keine Module. Alle Dateien in `v6/` teilen sich ihre Namen, keine Datei sagt, woher ein Name kommt. Oxlint liest immer nur eine Datei. Es braucht deshalb eine Liste, welcher Name wem gehört, und die muss ein eigenes Skript erzeugen.

## Empfehlung

**Eigene Prüfung.** Beide finden fast dasselbe. Den Unterschied machen drei Punkte:

1. **Sie übersieht weniger:** 1 statt 5 von 17 Schreibweisen im Test, 0 statt 3 Stellen im echten Code.
2. **Oxlint spart keinen eigenen Code.** Die Liste der Namen, die Tabelle ‚wer darf was‘ und die Liste der bekannten Verstöße brauchen beide. Oxlint ersetzt nur das Lesen des Codes, das sind 38 Zeilen. Dafür kommen Skripte hinzu, die seine Einstellung erzeugen und seine Meldungen auswerten.
3. **Die Regeln bleiben lesbar.** Sie stehen an einer Stelle auf Deutsch. Die erzeugte Einstellung für Oxlint hat 1,9 Millionen Zeichen, weil sie jeden verbotenen Namen für jeden Teil einzeln nennt.

**Was dagegen spricht:** Den eigenen Code müssen wir selbst pflegen. Oxlint wird von anderen gepflegt und könnte nebenbei weitere Fehler finden.

## Gemessen

Gemessen mit Oxlint 1.99.0 am 25.12.2026 in der Cloud an `v6/` und an 77 eingebauten Fällen.

| | Eigene Prüfung | Oxlint |
|---|---|---|
| Verstöße aus der Tabelle in 15.10: 20 Fälle, je als heutiger Code und als Modul | 40 von 40 | 40 von 40 |
| Andere Schreibweisen desselben Verstoßes | 16 von 17 | 12 von 17 |
| Erlaubter Code, der grün bleiben muss | 20 von 20 | 20 von 20 |
| Benutzungen im echten Code, die gegen die Tabelle sind (mit Ausnahmen) | 194 | 191, alle auch in den 194 |
| Dauer eines Laufs | 0,5 bis 0,6 s | 0,1 bis 0,2 s, dazu das Erzeugen der Einstellung |
| Einrichten beim ersten Mal, mit erstem Lauf bzw. ohne | 1 s, 1,4 MB, acht Pakete | 3 s, 19 MB, ein Paket mit Programm je Betriebssystem |
| Meldung mit eigenem Text und richtigem Weg | ja | ja, davor ein englischer Satz |

**Was Oxlint übersah:** Zugriff über `window.navigator.share`, die Ereignisse ‚offline‘ und ‚online‘, Kopieren über `execCommand` und `navigator`, das erst in eine andere Variable gelegt wird. Beide übersehen Code, der als Text ausgeführt wird (`eval`).

**Fehler in Oxlint 1.99.0:** Schaltet man die Option `checkGlobalObject` ein, meldet es Zugriffe der Form `a[NAME]` nicht mehr. Der Vergleich lief deshalb ohne sie.

## Wenn die Beans später echte Module werden

Dann steht in jeder Datei, woher ein Name kommt. Oxlint bräuchte keine Liste der Namen mehr, die Einstellung würde viel kleiner, und seine Regel `import/no-cycle` findet Ringe (kurz ausprobiert, sie meldet einen Ring aus zwei Dateien). Beim Gerätezugriff bliebe der Abstand. Die eigene Prüfung liest Module schon heute.

Geplant sind solche Module bisher nicht: Das Paket setzt Dateien nur zusammen (14.2), und eine Bean bekommt vom Container nur, was ihr Steckbrief nennt (6.5). **Kommen sie doch, lohnt sich die Frage noch einmal.**

## Was vorläufig eingebaut ist

- `werkzeug/layers.mjs` prüft, `tests/layers.mjs` enthält zu jeder Zeile der Tabelle einen eingebauten Verstoß.
- **55 Verstöße** des alten Codes stehen gezählt in `werkzeug/layers.json`. Ein neuer wird rot, ein behobener muss aus der Liste.

| Bekannte Verstöße | Anzahl |
|---|---|
| Beans sprechen direkt mit dem Gerät | 22 |
| Grundlage benutzt Beans | 14 |
| Anschlüsse benutzen Beans | 14 |
| Anschlüsse benutzen andere Anschlüsse | 3 |
| Bean ruft die App | 2 |

- **Zwei Ausnahmen** mit Grund: die Datei, die alles zusammensetzt, und der Service Worker, der getrennt von der Seite läuft. Sie erlauben 139 Benutzungen.
- Beans, die einander benutzen, zählen hier nicht als Verstoß, weil ihr Steckbrief sie nennt. Ringe meldet `werkzeug/beans.mjs`.
- Beim Veröffentlichen läuft die Prüfung mit, wenn sich `v6/` oder das Werkzeug geändert hat.

## Wie man wechselt

Nur das Lesen des Codes in `layers.mjs` (`readUses`) wird durch einen Aufruf von Oxlint ersetzt, Tabelle und Liste der Verstöße bleiben. Danach muss `tests/layers.mjs` wieder grün sein. Die Fälle, die Oxlint nicht kennt, würden rot: Für sie bräuchte es eigenen Code neben Oxlint, oder du gibst sie ausdrücklich auf.

## Deine Entscheidung

- **A (empfohlen):** Die eigene Prüfung bleibt.
- **B:** Oxlint ersetzt das Lesen des Codes.
