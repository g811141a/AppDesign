# APD-135 Schritt 4 Rest + RLB-136 – Stand Hilfsagent (Sitzung AppDesign 0046)

**Zweig:** `claude/gracious-albattani-vwau19` (AppDesign und ReiseLogBuch) · Version AppDesign 5.13.0 / Reiselogbuch 3.70.0 (vorbereitet, nicht veröffentlicht)

## Erledigt
- `v5/ui.js`, `v5/design.css`: AD-Beans `appearance` und `segmentedcontrol`; `schnittstelle.json` (+appearance, +segmentedcontrol; −appearanceMenuItem, applyTheme, capHtml, scrollRowHtml, mountCap)
- Katalog: `index.html`, neu `appearance.js`, `segmentedcontrol.js`; Vorlage (`AD.appearance.on('change', render)`, `AD.appearance.menuItem()`)
- Prüfungen AppDesign umgestellt: hig, ablauf, pruefe, pruefseite, start; schnittstelle (ALTE_KLASSEN +ohne-glas/cap/weiter/pf, `keinDataTheme` APD-135/T-45 mit Gegenprobe `dataTheme`, BEAN_UMBAU APD-135/T-44); doku (W-72/W-73 `cssUnterPraefix`, Gegenprobe `beans:praefix`)
- Reiselogbuch `index.html` (7 Aufrufe, 1 CSS-Zeile, `AD.appearance.on('change', render)`, Rollfläche der Smiley-Leiste über id `<id>Strip`); Prüfungen glas, kapsel-pfeile, reisemittel-zeile, suche-tabelle, gesamt, preis-km; RLB-136 in ablauf-bedienung
- Fund durch APD-135/T-45: hig R-1.2, checkKontrast (ablauf.mjs), ablauf-gesamt, ablauf-preis-km lasen noch `dataset.theme` – umgestellt

- katalog.mjs: appearance (APD-135/T-34, APD-135/T-35 über #sideMore am iPad, APD-135/T-36 Seite ohne storage), segmentedcontrol (APD-135/T-38 bis APD-135/T-41), Gegenproben glas, pfeil (APD-135/T-42); pruefseite.mjs Gegenprobe setHtml (APD-135/T-43)

- checkKapsel (ablauf.mjs) und ablauf-kapsel-pfeile melden fehlende Pfeile bzw. eine fehlende Rollfläche, statt abzubrechen

## Gerade dran
- fertig – Bericht an die Hauptsitzung

## Nächste Schritte
- keine (Hauptsitzung: Texte, `los`)

## Prüfungen (Befehl · Browser · Ergebnis)
- doku-regeln · chromium · nur die 2 Meldungen zu Texten der Hauptsitzung (CHANGELOG /0, Versionsgeschichte Designrichtlinie)
- schnittstelle-regeln · chromium · grün; version-regeln · chromium · grün
- bean-katalog · chromium und webkit · grün
- Gegenproben: katalog:glas, katalog:pfeil · chromium · rot wie verlangt; pruefseite:setHtml (Teil suche) · chromium · rot; schnittstelle:dataTheme · rot; beans:praefix · rot (W-72, W-73)
- rot gegen 5.12.1: schnittstelle-regeln (alte index.html: 7× APD-135/T-44, 1× APD-135/T-45); checkBeans mit altem v5 (W-72 createAppearance/createSegmentedcontrol fehlen)
- grün über Hilfsskript ohne doku-Vorlauf (Chromium, dann WebKit): 73 Läufe (version, schnittstelle, start, kapsel-pfeile, glas, smiley-leiste, reisemittel-zeile, kapsel-iphone, bedienung, suche-tabelle, preis-km, beruehren, gesamt, jahre, leer, fremdtext, markierung-menues, regeln-ablauf, iphone, navigation je mit Teilen, bausteine-pruefseite alle Teile, bean-katalog beide Teile) · alle grün, kein Wackler; nach der Änderung an checkKapsel erneut 10 Läufe (kapsel-pfeile, reisemittel-zeile, kapsel-iphone, bean-katalog) · grün
- Gegenproben webkit: katalog:glas, katalog:pfeil, pruefseite:setHtml · rot; bedienung · 44 von 44 rot mit passender Meldung (esc mit R-4.7 in beiden Browsern); alte ablauf-bedienung.mjs mit bedienung:esc · bricht ab ohne R-4.7 (RLB-136 belegt)
- rot gegen 5.12.1/3.69.1 (chromium): ablauf-suche-tabelle, ablauf-reisemittel-zeile, ablauf-glas, ablauf-kapsel-pfeile, start-regeln · rot mit Meldungen; neuer Katalog mit altem v5 · lädt nicht (Abbruch)
