# APD-136 Paket 3 – Textentwurf (Sitzung AppDesign 0064)

Nicht freigegeben (0 Nr. 29). Der Wortlaut für die Designrichtlinie steht als Ersetzungen in `arbeit/APD-136 Paket 3 0064 Textstellen.mjs` (neue Zeile der Liste in 15, dazu die Stellen mit alten Namen in R-8.1, R-7.4, 13, 15.1 und 15.22), wie in der Bau-Vorlage 0061.

## CHANGELOG AppDesign 5.20.0 (Entwurf)

- **Rollen und Drehen ist jetzt eine AD-Bean** (APD-136 Paket 3, ohne sichtbare Änderung): `scrollview`. `ui.js` legt sie an (`AD.scrollview`). Darin stehen Rollbereich, Kapsel ‚Nach oben / Ans Ende‘, Schnellroll-Griff, Titel antippen, die stille Seite hinter einem Fenster, der oberste Eintrag beim Drehen und die Textgröße.
- **Umstellen in der App:** `AD.scrollView` → `AD.scrollview`, `AD.openAt(e)` → `AD.scrollview.open(e)`, `AD.keepPlace(…)` → `AD.scrollview.keepPlace(…)`. Das Markup der Kapsel (`#fab` mit `#toTop` und `#toEnd`), ihre Icons, die Aufrufe `AD.fabTop` und `AD.fabEnd` und `fab.hidden = …` entfallen: Die Bean legt die Kapsel an, ohne rollbaren Inhalt ist sie von selbst weg.
- **Neu nutzbar:** `scrollsToTop`, `scrollButtons`, `fastScroll` (alle ein), `contentSizeCategory` (`'normal'` · `'xxl'` · `'ax'`), die Ereignisse `scroll` und `contentSizeCategoryChange`.
- **Entfallen:** `scrollView`, `openAt`, `keepPlace`, `fabTop`, `fabEnd`, im Teil `pruefungen` `fastScroll`.
- **CSS:** `.fab` → `.ad-scrollview-buttons`, `.schnell` → `.ad-scrollview-fastscroll`, `.griff` → `.ad-scrollview-handle`, `.blase` → `.ad-scrollview-label`. `.rolle` bleibt.
- **Bean-Katalog:** neue Vorführung mit drei Schaltern, 5 oder 60 Zeilen.
- **Testfälle:** APD-136/Y-30 bis APD-136/Y-39.

## CHANGELOG Reiselogbuch 3.77.0 (Entwurf)

- Rollen, Drehen und die Kapsel ‚Nach oben / Ans Ende‘ kommen aus der AD-Bean `scrollview`, ohne sichtbare Änderung. Markup und Code der Kapsel und `isAx()` sind aus `index.html` weg.

## Usertest

- Auf iPad und iPhone je ein Durchgang: rollen, Griff ziehen, Titel antippen, drehen (der oberste Tag bleibt), ein Fenster mit Tastatur öffnen und schließen (die Liste steht still), Textgröße bei offener App ändern.

## Abweichungen von der Bau-Vorlage

- Der Parameter `scrollView` der AD-Bean `searchfield` behält seinen Namen, nur sein Standard heißt jetzt `AD.scrollview`. Er nennt einen beliebigen Rollbereich, nicht die Bean, und ist in 5.18.0 schon veröffentlicht.
- `updateBar` und das Messen des Platzes unter der Liste bleiben außerhalb der Bean (Kopfzeile bzw. untere Leiste).
- Die Kapsel hat keine Kennung `fab` mehr: Eine Kennung im Markup macht ihren Namen global, und `ui.js` soll nur `AD` global machen (APD-145/T-1).
