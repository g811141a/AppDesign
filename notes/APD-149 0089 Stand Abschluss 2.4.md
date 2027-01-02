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

## Vorgelegt

`notes/APD-149 0089 Fragen Abschluss 2.4.html`, vier Fragen: Schritt 2.5, Muster ‚Unterpunkt löschen‘, Wortlaute aus Teil 1, kleine offene Punkte.
