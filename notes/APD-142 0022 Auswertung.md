# APD-142 – Auswertung der Bestandsaufnahme (Sitzung AppDesign 0022)

**Stand 05.12.2026** · Ergebnis des Hilfsagenten: `arbeit/APD-142 0022 Bestandsaufnahme.md` (Commit `c20a006`). Nichts gebaut, keine Prüfung ausgeführt.

## Bericht

Der Hilfsagent hat `index.html` (Reiselogbuch 3.61.0, 2449 Zeilen) ohne Lücke in 90 Blöcke geteilt und `sw.js` in 2 Blöcke. **32 Blöcke mit 653 Zeilen gehören nach AppDesign**, 11 Blöcke mit 239 Zeilen sind unklar, 47 Blöcke mit 1527 Zeilen bleiben in der App. Dazu kommen 62 der 69 Zeilen von `sw.js` als Bean. Der alte Befund U-25 vom 17.11. nannte rund 450 Zeilen. Seitdem hat `v5/` davon fast nichts übernommen, und die App ist um 311 Zeilen gewachsen. Gut 40 % der neuen oder geänderten Zeilen (266 von 641) liegen in Blöcken, die nach AppDesign gehören.

**Stichproben, die ich selbst geprüft habe:**
- Die App druckt A4 quer (`index.html` Zeile 118).
- Die Designrichtlinie 10 verlangt Hochformat (Zeile 370).
- Die 150-px-Grenze von `keepTurned` steht in `v5/ui.js` Zeile 2639.
- `sideOver` ist seit 3.43.0 nie wahr (Kommentar in `index.html` Zeile 1284).

## Vorgeschlagene Beans (Zeilen aus `index.html`)

| Bean (Kennung) | Zeilen | was |
|---|---|---|
| `searchfield` | 145 | beide Suchzeilen (Inhalt und Liste) |
| `scrollanchor` | 98 | Rollstand der Liste beim Drehen (`sideRestore`), Name nach CSS Scroll Anchoring – neu gegenüber U-25 |
| `splitview` | 77 | Seitenleiste und Startliste |
| `backup` | 71 | Backup erstellen und laden (APD-148) |
| `quicklook` | 70 | Vorschau und PDF, dazu die zweite Kopie `openReport` |
| `navigationbar` | 48 | Kopfzeile (heute 5 Kopien in der App) |
| `application`, `storage`, `decimal` | Rest | Versionsprüfung, Start, Service Worker; Laden und Speichern; Dezimalfeld (APD-136) |

## Weitere Befunde

- `ui.js` liest weiterhin globale Namen der App: `onDialogOpen`, `db`, `save()`, `render()`.
- `--bar-h` und `--side-w` setzt nur die App, obwohl `design.css` sie liest.
- `sideOver` ist immer falsch, also toter Code.
- In `outputCss` fehlt die Linkfarbe `#1a5fb4` der Mustertabelle aus Designrichtlinie 10.

## Vorgeschlagene Reihenfolge (eine Version je Schritt)

APD-142/J-1 bleibt; neu kommt nur `scrollanchor` als 3. Schritt dazu.

1. `application` (Versionsprüfung, Start) – danach die `sw.js`-Basis in einer eigenen Version, weil sie vorher einen Versuch in Safari braucht
2. `searchfield`
3. `scrollanchor`
4. `backup` und `storage`
5. `quicklook` mit `openReport`
6. `navigationbar` und `splitview`
7. `decimal`

Danach kommen die 11 unklaren Blöcke. Schätzungen der Zeilen und die betroffenen Prüfungen je Schritt stehen in der Bestandsaufnahme, Abschnitt 5.

## Fragen jetzt (im Fenster)

1. Reihenfolge mit `scrollanchor` als 3. Schritt? – Empfehlung ja: Der Rollstand ist von 18 auf 98 Zeilen gewachsen und doppelt die Drehen-Erkennung von `ui.js`.
2. Schritte 1 bis 3 auf Priorität 1? – Empfehlung ja: APD-147 (eine Bean nur einmal prüfen) spart erst, wenn der Code in Beans steht.
3. Versionsprüfung und `sw.js`-Basis in getrennten Versionen? – Empfehlung ja, wegen des Versuchs in Safari.
4. Passen die Kennungen `application`, `storage`, `searchfield`, `scrollanchor`, `backup`, `quicklook`, `navigationbar`, `splitview`? – Empfehlung ja: Sie folgen den Vorbildern von Web-Plattform und Apple (`UISplitViewController`, `UINavigationBar`, Quick Look).

## Fragen später (bei ihrem Schritt)

- **PDF quer oder hoch** (Schritt 5, `quicklook`): Die App druckt A4 quer, die Designrichtlinie 10 verlangt hoch. Die Empfehlung des Hilfsagenten ist, die Designrichtlinie an quer anzupassen. Das ändert eine Regel und braucht deshalb deinen Wortlaut nach 0 Nr. 29.
- **Smiley-Leiste** (84 Zeilen unklar): bleibt unklar, bis eine zweite App sie braucht.

## Danach

Ich trage die Entscheidungen in APD-142 ein. Dann kläre ich Schritt 1 (`application`) nach 0 Nr. 25: Möglichkeiten der Umsetzung, Apple-Abgleich, Testfall-Liste und erst danach die Bau-Frage.
