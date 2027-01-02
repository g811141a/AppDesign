# Antwort – reicht eine saubere Bean?

**Sitzung AppDesign 0044 · 18.12.2026** · zu Vorschlag 2 (`arbeit/0044 Vorschlag Mehr und Wachsen in der App.md`).

## Kurz: Ja, wenn die Bean die Verdrahtung selbst übernimmt

- **Heute** ist das Menü keine geschlossene AD-Bean. `openMenu(anchor, items, align)` (`v5/ui.js` Zeile 935) bekommt die Schaltfläche, aus der es wächst, **von der App**
  (`index.html` Zeilen 842, 1101, 1252, 1291). Genau dieser Teil gehört der App, und deshalb müsste die App ihn prüfen. Im `katalog/` gibt es keine Menü-Bean.
- **Sauber gekapselt:** Die Mehr-Schaltfläche und ihr Menü wären **eine** AD-Bean.
  - Die App übergibt nur die Schaltfläche und die Einträge, die Bean hält den Anker selbst. Kippen, Hervorheben, Wachsen und Esc gehören dann ganz der Bean.
  - Die Bean würde einmal auf der Prüfseite bzw. im Bean-Katalog geprüft (0 Nr. 2, ‚Eine Bean wird einmal geprüft‘). Die App kann sie nicht mehr falsch verdrahten,
    und eine Stichprobe in der App ist unnötig.
- **So macht es Apple:** Das Menü gehört zur Schaltfläche. In UIKit bekommt die Schaltfläche ihr Menü als Eigenschaft `menu`, und mit `showsMenuAsPrimaryAction` öffnet es
  sich beim Antippen (Pull-down-Schaltfläche). Die App ruft kein ‚Menü öffnen an Stelle X‘ auf.
- **Das Thema steht schon im Backlog:** APD-136 (AD-Beans gekapselt) und APD-142 (Allgemeines nach AppDesign, darin ‚Mehr-Menü der Seitenleiste (U-17)‘).

## Vorschlag

- **Stichprobe verwerfen** (keine Nummer vergeben): keine Stichprobe in der App.
- **Vermerk bei APD-142:** ‚Mehr-Schaltfläche mit Menü als **eine** AD-Bean – die Schaltfläche hält ihr Menü (wie `menu` an der Schaltfläche in UIKit), die App gibt nur die
  Einträge; damit prüft die Bean Anker, Kippen und Wachsen einmal auf der Prüfseite, eine Prüfung in der App entfällt (Befund 0044, `checkMehrKnopf`/`checkWachsen`).‘
- Bis die Bean gebaut ist, bleibt die kleine Restlücke: Die App gibt heute überall `e.currentTarget` bzw. den eigenen Anker mit, das Risiko ist also gering.
- **RLB-136** bleibt bereit und wird ohne eigene Version mit dem nächsten passenden Punkt gebaut (0 Nr. 8; Bau-Frage 3.69.2: Nein).

Quellen Apple: [showsMenuAsPrimaryAction](https://developer.apple.com/documentation/uikit/uicontrol/showsmenuasprimaryaction) ·
[Pull-down buttons (HIG)](https://developer.apple.com/design/human-interface-guidelines/pull-down-buttons) ·
[WWDC20 Build with iOS pickers, menus and actions](https://developer.apple.com/videos/play/wwdc2020/10052/)

---

Nächste Version: 1 Punkt bereit (RLB-136) · Offen im Backlog: RLB-134, RLB-135, RLB-6 (Reiselogbuch) · APD-135, APD-136, APD-142, APD-147, APD-149 (Priorität 1, AppDesign).
