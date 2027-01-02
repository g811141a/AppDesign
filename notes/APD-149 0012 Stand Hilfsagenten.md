# Stand der Hilfsagenten – Sitzung AppDesign 0012 (Bau v5/ fertigstellen)

## Auftrag APD-149/E-1 – Seitenleiste beim Drehen mit offenem Menü (R-8.1)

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
  halten darum z3 im Bild, z13 bleibt außerhalb (APD-149/E-1).
- Gegenprobe der Ursache: mit einer Prüfkopie von `ui.js`, in der die Aktion die Kachel vor `hold` über `wiederFinden` neu sucht, rollt die Liste quer
  auf 570 (z13 ganz sichtbar, Lücke 6 px), nach ‚Abbrechen‘ ist keine Kachel mehr blau.
- Dieselbe Stelle steht schon in 4.71.1 (`adSourcehighlight.hold(row)`): der Fehler ist auch in Reiselogbuch 3.59.3 vorhanden.

### Berichtigt (`v5/ui.js`, Bean `recentlydeleted`, `actions(row)`, Aktion ‚Endgültig löschen‘)
- Die Aktion sucht die Kachel vor `hold` und `confirmPop` über `wiederFinden(row)` neu (alte Kachel nach einem Neuaufbau); hält nur eine eingehängte
  Kachel. `index.html` bleibt unverändert (die Gegenprobe drehen:springt trifft ihre Stelle in `sideRestore` weiter genau einmal).
- `node werkzeug/veroeffentlichen.mjs fassung` gelaufen (fassung/5.0.0/ui.js, PRUEFSUMMEN).
- Nachstellung mit der Berichtigung (`e1/nach2.mjs`, iPad hoch und quer als Start, Chromium und WebKit): Liste rückt quer nur so weit, dass die
  unterste Kachel ganz sichtbar ist (Lücke 6 px), zurück hoch wieder z2 oben; Sprechblase nach gedrehtem Menü neben ihrer Kachel (vorher mittig);
  nach ‚Abbrechen‘ ist keine Kachel mehr blau (vorher blieb sie blau und gehalten).

### Gerade dran
- Fertig; Bericht an die Hauptsitzung.

### Nächste Schritte
- Keine (Texte CHANGELOG/Backlog macht die Hauptsitzung).

### Prüfungen
- Rot vorher: `hig` hell Chromium (4:26) – 1 Abweichung: ‚R-8.1 Menü offen, obwohl seine Kachel nach dem Drehen nicht mehr im sichtbaren Teil der
  Liste steht (1180×820) – APD-154 Kontextmenü an der untersten Kachel (hell hoch) – gedreht‘. WebKit rot (4:41, gegen eine Kopie mit der alten
  `ui.js` im Notizordner `e1/alt/`) – dieselbe eine Abweichung.
- Grün nachher: `hig` hell Chromium 4:32, hell WebKit 4:44 – keine Abweichungen (die Sprechblase ‚Endgültig löschen‘ wird jetzt wirklich gedreht
  gemessen: vorher hatte sie nach dem gedrehten Menü keine blaue Kachel, measure drehte sie nicht).
- `doku-regeln`: nur der bekannte Fehler der Hauptsitzung (CHANGELOG /0); die Funde zu meinen Verweisen (APD-149/E-1 stand als bloßes ‚E-1‘ da) sind berichtigt.
- Sammellauf `--alle --nur hig,ablauf-seitenleiste-drehen,ablauf-seitenleiste-kontextmenue,ablauf-zuletzt-geloescht,ablauf-wischen`: alle 28 Läufe
  grün in 29:54 (Chromium und WebKit, alle 8 Teile von `hig`).
- Gegenprobe drehen:springt rot in Chromium (2:23, 7 Abweichungen, u. a. ‚R-8.1 in der Seitenleiste steht oben ein anderer Eintrag (z0 … statt z2 …)‘)
  und WebKit (2:27); die Stelle in `sideRestore` (`index.html`) ist unverändert und wird genau einmal getroffen.
