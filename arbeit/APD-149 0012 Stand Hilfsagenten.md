# Stand der Hilfsagenten – Sitzung AppDesign 0012 (Bau v5/ fertigstellen)

## Auftrag E-1 – Seitenleiste beim Drehen mit offenem Menü (R-8.1)

**Stand 03.12.2026**

### Erledigt
- Gelesen: Bericht Auftrag 4 (Teil B, Offen 1/2), Entscheidungen 0011, R-8.1, 15.4, 15.6, RLB-128 bis RLB-130.
- Nachgestellt (Notizordner `e1/nach.mjs`, Chromium): iPad hoch, ‚Zuletzt gelöscht‘ mit 14 Einträgen, Liste gerollt (z2 oben); Kontextmenü an z3, drehen
  hin und zurück; ‚Endgültig löschen‘ → Sprechblase, drehen hin und zurück, ‚Abbrechen‘; Kontextmenü an z13, nach quer drehen → Liste bleibt bei
  `scrollTop` 238 (z2 oben), z13 liegt außerhalb (sichtbarer Teil −246 px), das Menü bleibt offen. Der Fehler ist damit gezeigt.

### Ursache (nachgewiesen – liegt in `v5/ui.js`, nicht in `index.html`)
- Beim Drehen mit offenem Kontextmenü baut das Reiselogbuch die Seitenleiste neu auf (Wechsel hoch ↔ quer, `render()`); die Kachel z3 ist danach ein
  neues Element. Die Aktion ‚Endgültig löschen‘ der AD-Bean `recentlydeleted` (`actions(row)` in `v5/ui.js`) arbeitet aber mit dem alten Element `row`
  aus der Zeit des langen Drückens:
  - `sourcehighlight.hold(row)` hält das alte, nicht mehr eingehängte Element (die Zuordnung alt → neu hat die Bean beim Schließen des Menüs gelöscht);
  - `confirmPop(row, …)` sieht die Kachel als nicht sichtbar: die Sprechblase steht mittig statt neben der Kachel, die Kachel ist nicht blau, und am
    Ende gibt die Sprechblase nichts frei.
  - Beim nächsten Neuaufbau findet `sourcehighlight.refresh` das alte Element über `data-id` wieder und tönt die neue Kachel z3 – sie bleibt nach
    ‚Abbrechen‘ dauerhaft blau und gehalten (R-3.3 verletzt).
- Folge in `index.html`: `sideMenuRow()` nimmt die erste blaue Kachel (z3) statt der Kachel des offenen Menüs (z13); `sideRestore`/`keepSideScroll`
  halten darum z3 im Bild, z13 bleibt außerhalb (E-1).
- Gegenprobe der Ursache: mit einer Prüfkopie von `ui.js`, in der die Aktion die Kachel vor `hold` über `wiederFinden` neu sucht, rollt die Liste quer
  auf 570 (z13 ganz sichtbar, Lücke 6 px), nach ‚Abbrechen‘ ist keine Kachel mehr blau.
- Dieselbe Stelle steht schon in 4.71.1 (`adSourcehighlight.hold(row)`): der Fehler ist auch in Reiselogbuch 3.59.3 vorhanden.

### Gerade dran
- Berichtigung in `v5/ui.js` (Bean `recentlydeleted`, Aktion ‚Endgültig löschen‘), danach `node werkzeug/veroeffentlichen.mjs fassung`.

### Nächste Schritte
- `hig` rot festhalten (hell Chromium, hell WebKit – laufen), dann Berichtigung, `fassung`, `hig` + `ablauf-seitenleiste-drehen` +
  `ablauf-seitenleiste-kontextmenue` in beiden Browsern, Gegenprobe drehen:springt, `doku-regeln`.

### Prüfungen
- (laufen)
