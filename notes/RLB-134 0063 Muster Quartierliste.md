# RLB-134 – Muster Quartierliste (Sitzung AppDesign 0063, 22.12.2026)

**Nur Muster, nichts gebaut.** Bild: `RLB-134 0063 Muster Quartierliste.png`, links heute, rechts neu (iPhone hoch, hell).

- **Breite:** nur so breit wie die breiteste Zeile, höchstens die ganze Breite.
- **Linien:** links und rechts 16 px eingerückt wie in der Tageskachel.
- **Wo:** in `design.css` für jede Liste ohne einzelne Kacheln (`.ilist:not(.tiles)`), zwei Zeilen CSS. Im Reiselogbuch ist das nur die Quartierliste, auch am iPad ab der großen Schrift AX1.
- **Unverändert:** Tabelle am iPad mit normaler Schrift, Startliste (Kacheln), Druck und Ausgabe.
- **Apple-Abgleich:** noch ohne Quelle. Eingerückte Listen gehen bei Apple meines Wissens über die ganze Breite; die schmale Liste wäre dann eine bewusste Abweichung.
- **Prüfung beim Bau:** Breite = breiteste Zeile, Linie rechts 16 px vor dem Rand, langer Name bricht um, große Schrift.
