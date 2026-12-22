// APD-136 Paket 3 (Sitzung AppDesign 0064): Wortlaut-Entwurf für die Richtlinien als Ersetzungen – je [Datei, alt, neu], alt steht genau einmal in der Datei.
// Noch nicht freigegeben (0 Nr. 29); eingesetzt nur in der Wegwerfkopie der Prüfung. Wortlaut nach der Bau-Vorlage ‚APD-136 Paket 3 scrollview 0061‘.
const DR = 'AppDesign/README - Designrichtlinie allgemein.md';
const SPLIT = '| `splitview` | Navigation und Suche |';
export const replacements = [
  [DR, SPLIT,
    '| `scrollview` | Inhalt | ui.js legt die eine Bean der Seite an (`AD.scrollview`) | `scrollsToTop` (ein, Titel antippen rollt nach oben) · `scrollButtons` (ein, Kapsel ‚Nach oben / Ans Ende‘) · `fastScroll` (ein, Schnellroll-Griff) | `element` · `y` · `max` · `remaining` · `contentSizeCategory` | `to(y, smooth)` · `by(d)` · `end(smooth)` · `stop()` · `open(element)` · `keepPlace(change)` | `scroll` · `contentSizeCategoryChange` | R-2.1, R-2.7, R-3.2, R-7.3, R-7.4, R-8.1, R-1.10, R-1.13 | 15.1, 15.22 |\n' + SPLIT],
  [DR, '`keepPlace(() => { …; render(); })`', '`AD.scrollview.keepPlace(() => { …; render(); })`'],
  [DR, '`openAt(element | null)` in ui.js (R-7.4)', '`open(element | null)` der AD-Bean `scrollview` (R-7.4)'],
  [DR, '`overflow: hidden` bekommt – `scrollView.stop()` (ui.js).', '`overflow: hidden` bekommt – `stop()` der AD-Bean `scrollview`.'],
  [DR, '`scrollView` (`AD.scrollView`; `null`', '`scrollView` (`AD.scrollview`; `null`'],
  [DR, '- **Nach oben / Ans Ende** (`.fab`):', '- **Nach oben / Ans Ende** (`.ad-scrollview-buttons`, AD-Bean `scrollview`):'],
  [DR, '- **Schnellroll-Griff** (`.schnell` mit `.griff` und `.blase`, legt ui.js an)', '- **Schnellroll-Griff** (AD-Bean `scrollview`)'],
  [DR, '`scrollView.end()` zählt diesen Platz nicht', '`scrollview.end()` zählt diesen Platz nicht'],
  [DR, '`ui.js` – `scrollView` (`scrollView.y`, `scrollView.max`, `scrollView.remaining`,\n  `scrollView.to(y, weich)`, `scrollView.by(d)`, `scrollView.end()`, `scrollView.stop()`), `onRoll(fn)`, `fabTop()`/`fabEnd()`. Die App ruft **nie**',
    'AD-Bean `scrollview` (Liste in 15) – Rollen, Lage beim Drehen (R-8.1),\n  Position beim Öffnen (R-7.4), Kapsel und Schnellroll-Griff (15.1). Die App ruft **nie**'],
  [DR, 'beziehen sich `scrollView` und `onRoll` auf das Fenster', 'beziehen sich `scrollview` und das Ereignis `scroll` auf das Fenster'],
];
