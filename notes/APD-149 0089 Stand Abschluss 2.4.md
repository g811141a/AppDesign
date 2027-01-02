# Stand: Abschluss von Schritt 2.4 (Hauptsitzung 0089)

**Stand 02.01.2027** · setzt `notes/APD-149 0088 Stand Abschluss 2.4.md` fort

## Nachprüfung von Teil 2 der Antworten

14 eigene eingebaute Fehler, dazu ein Lauf ohne Fehler (grün). **10 rot, 4 unbemerkt.** Der Code war richtig, drei Lücken der Prüfungen sind geschlossen, je mit Gegenprobe:

| Unbemerkt | Jetzt |
|---|---|
| Ein ganzer Bereich war nicht lesbar, die Liste `unreadable` ist leer: Der Satz vor ‚Ersetzen‘ fehlt | Fall in `v6/flow/tests/rescue.mjs`, ‚ein Teil ist nicht lesbar‘ |
| Ein sehr langes Wort im Titel des Hinweisfensters ragt hinaus | Fall in der Prüfung von `alert`, `longWord` |
| Die beiden Zeilen des Titels sind ungleich lang | Fall in der Prüfung von `alert`, `unevenTitle` |
| `save({ quiet: true })` meldet Erfolg, obwohl nichts gespeichert ist | ohne Folgen, niemand liest den Rückgabewert |

- **Rot wurden:** Notansicht nach schnellem Start, Messen vor dem Einblenden, unvollständige Datei (2), Titel als HTML, Beans nach dem Schließen mit x, Schutz bei falscher Uhr (4).
- **Bild und Muster** angesehen, beide in Ordnung.
- **Geprüft nach der Änderung:** `alert` ganz in beiden Browsern, 13 Gegenproben je Browser rot, `rescue` ganz in beiden Browsern (je 17 Fälle), `tests/beans.mjs`, `v6/flow/test.mjs`, `bestand`, `beans` und `layers` mit `--check`.

## Dokumente

Zentralkern-Architektur 1.3.0 mit den drei Wortlauten aus Teil 2, Umsetzungsplan 1.2.6, beide mit PDF. Geänderte Seiten angesehen, `architektur --check` grün.

## Reiselogbuch in einer Kopie mit `v6/`, Stand nach Teil 2

Läuft. In `hig.mjs` der Kopie stehen die Prüfdaten in der Vergangenheit statt 15 min in der Zukunft, damit auch der Teil danach am iPhone läuft.

- **`bean-katalog` (iPad, iPhone) ist rot, aber nicht wegen `v6/`:** Mit dem veröffentlichten `main` bricht es an derselben Stelle ab. Die Prüfung aus 5.26.0 sucht `#bkArchitecture`, seit 5.27.0 heißt das Element anders. Löst sich, sobald das Reiselogbuch eine neuere Fassung lädt. Der Katalog lädt außerdem `v5/`, über `v6/` sagt er hier nichts.

- **Gewollt, nur ein anderer Titel:** `bausteine-pruefseite` (Werte) erwartet ‚Speichern fehlgeschlagen‘, gesehen ‚Nicht gespeichert‘. Wie `backup-regeln`, in Etappe 4 mitziehen.
- **`hig` Text 14 in WebKit, iPhone quer: alter Fehler in `menu`, `placeAt`.** Die Sprechblase ‚Backup laden‘ ragt 1 px über den unteren sicheren Rand. `fit` vergleicht den Platz mit `scrollHeight`, darin fehlt der Rahmen (je 1 px). Liegt die Höhe höchstens 2 px unter dem Platz, wird nicht begrenzt. Nachgestellt mit 5.26.0 und mit `v6/`: unterer Rand 74 und 75 px, Text 14. Mit `v6/` trifft es in `hig` zufällig genau diese Höhe, weil die Datei dort aus der Zukunft kommt und der Absatz zur Uhr dazukommt. Kein Datenverlust. Behebung mit `menu` in Schritt 2.5, zusammen mit APD-207.
- **Fertig am 02.01.2027, 07:02 UTC:** alle 67 Prüfdateien in Chromium und WebKit, ohne `doku-regeln`, `version-regeln` und `backup-regeln`, Stand `v6/` vor Schritt 2.5. Außer den drei genannten alles grün, kein Wackler.

## Entschieden (Nutzer 02.01.2027, Sitzung AppDesign 0089, im Fenster)

`notes/APD-149 0089 Fragen Abschluss 2.4.html`, alle vier Empfehlungen angenommen:

1. **Schritt 2.5 in zwei Hälften:** zuerst die Bedienung, dann der Usertest 2.6 mit Messung des Starts am Gerät, danach die übrigen Beans. Für den Usertest muss `v6/` veröffentlicht sein, dafür gibt es eine eigene Frage.
2. **Muster ‚Unterpunkt löschen‘** wird so gebaut.
3. **Wortlaute aus Teil 1** gelten alle.
4. **Kleine Punkte:** a (normales Backup nennt Unlesbares) und b (Protokoll nennt ‚Start hängt‘) werden gebaut, c bis f bleiben.

Aufträge: `notes/APD-149 0089 Auftrag 2.5 Erste Hälfte.md`.
