# Auftrag Schritt 2.1: Probe `decimal`

**Stand 31.12.2026** · Sitzung AppDesign 0081 · dazu gilt der gemeinsame Auftrag (`notes/APD-149 0081 Auftrag Hilfsagenten.md`), zuerst lesen

`decimal` ist die erste Bean ganz nach dem Zielbild. Ihr Weg wird das Muster für alle weiteren, deshalb zählt hier auch, was unterwegs gestört hat.

**Lesen:** Zentralkern-Architektur 7.2 bis 7.9, 9.2, 15.3, 15.5, 21.2 · `notes/rebuild/code/field.js` mit seinen Fällen in `check.mjs` und seinem Eintrag in `index.json` · `v6/README.md`

**Dateien:** `v6/beans/decimal/`, `catalog/decimal.js`, `tests/bean.mjs`, `tools/assemble.mjs`, `tests/assemble.mjs`, `tools/beans.mjs`, `tests/beans.mjs`, die neue Prüfung der Eingabefelder, dazu Steckbrief, Bestandsliste und Konzept wie im gemeinsamen Auftrag. **Browser:** höchstens zwei zugleich. Es läuft kein anderer Agent.

## Teil A: Umbau

1. **Gewollte Unterschiede:** `v6/` darf ab jetzt von 5.26.0 abweichen. `tests/bean.mjs` braucht einen Weg, einzelne gewollte Unterschiede mit Grund zu nennen, am besten in `test.mjs` der Bean. Alles andere bleibt rot, ein überholter Eintrag wird rot. Beides mit Gegenprobe. `assemble.mjs --check` und `tests/assemble.mjs` vergleichen heute mit 5.26.0 Zeichen für Zeichen: Umgebaute Beans müssen genannt sein, alle übrigen Stücke bleiben Zeichen für Zeichen geprüft.
2. **Eine Datei, ein Stück:** Code und Aussehen von `decimal` stehen in je einem Stück, soweit die Reihenfolge es erlaubt. `thousands`, `money` und `formatEuro` stehen heute im ersten Stück: Wer benutzt sie, und wohin gehören sie nach Zentralkern-Architektur 4.2 und Umsetzungsplan Kapitel 6?
3. **Alle Eingabefelder gleich (7.9):** `value`, `required`, `disabled`, `readOnly`, `error`, `focus()`, `change`. Das Aussehen dafür gibt es schon (gesperrt: `input:disabled`, Fehler: `setError` in `field`). Nichts Neues erfinden, kein neuer Ring. Fehlt für einen Zustand ein Aussehen, etwa `readOnly`, leg ein Muster vor und bau es nicht ein.
4. **Gemeinsame Prüfung aller Eingabefelder:** aus `notes/rebuild/code/field.js`, läuft am echten `decimal` im Browser. So gebaut, dass eine weitere Feldart nur einen kleinen Eintrag braucht. Gegenproben je Zusicherung. Danach den Teil aus dem Konzept nehmen (21.2).
5. **Lebenslauf (7.4):** `disconnect()` meldet alle Ereignisse ab. Mit Prüfung.
6. **Griff** nach 15.3: Prüfungen benutzen nur ihn. **Texte:** `decimal` hat keine eigenen Wörter. Schreibweise der Zahlen nach Sprache kommt erst in 3.2. Halte fest, was dafür zu tun ist.
7. **Katalog:** `required`, `disabled`, `readOnly` und `error` zum Ausprobieren, soweit das Aussehen feststeht. Der Katalog lädt `v5/`, die alte Bean kennt die neuen Namen nicht: Die Seite muss mit beiden laufen.

## Teil B: Versuch als Web Component

Nur ein Versuch, außerhalb von `v6/`: im Notizordner bauen, Ergebnis nach `notes/APD-149 0081 Versuch Web Component.md`. Einmal mit Shadow DOM, einmal ohne (nur eigenes Element). **Messen und belegen:**

- Zeilen und Bytes, Zeit zum Anlegen von 100 Feldern, je Chromium und WebKit, mehrere Läufe
- Was bricht: gemeinsames Aussehen aus `v6/base/`, ⓧ und Rückgängig aus `field`, Schriftgrößen, `document.activeElement` und Tastatur (`keyboardlayoutguide`), Bezeichnung mit `label for`, VoiceOver-Name (`ariaSnapshot`), axe-core, `setHtml` beim Neuaufbau, Drucken und Vorschau
- Wie viele Fälle der Bean-Prüfung und der gemeinsamen Feldprüfung laufen ohne Änderung
- Was es an Schutz bringt, den die Prüfung der Schichten nicht schon gibt
- **Empfehlung** mit geschätztem Aufwand für alle 39 Beans

## Fertig, wenn

- `node tests/bean.mjs decimal` in beiden Browsern grün, alle Gegenproben wie erwartet, die Beans grün, die `decimal` oder die verschobenen Hilfen benutzen
- gemeinsame Feldprüfung grün, Gegenproben rot
- `tests/assemble.mjs`, `tests/beans.mjs` und die Prüfungen aus dem gemeinsamen Auftrag grün
- **`notes/APD-149 0081 Anleitung Umbau.md`:** höchstens zwei Seiten, wie die nächste Bean umgebaut wird, mit Dauer je Teil und Fallen
- Stand-Datei: `notes/APD-149 0081 Stand 2.1.md`

Die Typprüfung mit TypeScript macht danach ein eigener Agent, nicht du.
