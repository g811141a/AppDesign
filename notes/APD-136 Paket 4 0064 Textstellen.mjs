// APD-136 Paket 4 (Sitzung AppDesign 0064): Wortlaut-Entwurf für die Richtlinien als Ersetzungen – je [Datei, alt, neu], alt steht genau einmal in der Datei.
// Noch nicht freigegeben (0 Nr. 29); eingesetzt nur in der Wegwerfkopie der Prüfung. Wortlaut nach der Bau-Vorlage ‚APD-136 Paket 4 0061‘.
const DR = 'AppDesign/README - Designrichtlinie allgemein.md';
const LISTE = '| `highlight` | Dienste | ui.js legt die eine Bean der Seite an (`AD.highlight`) |';
export const replacements = [
  [DR, LISTE,
    '| `pathmonitor` | Dienste | ui.js legt die eine Bean der Seite an (`AD.pathmonitor`) | – | `status` (`\'satisfied\'` · `\'unsatisfied\'`) | `lineHtml()` (graue Zeile im Fuß der Liste) | `change` (`{ status }`) | R-1.5, R-1.8, R-1.13 | 15.20 |\n'
    + '| `largecontentviewer` | Aktionen und Menüs | ui.js legt die eine Bean der Seite an (`AD.largecontentviewer`) | `items` (Selektor der Schaltflächen aller Leisten) | `current` | – | – | R-2.6, R-1.10, R-1.13 | 15.3 |\n'
    + '| `expansiontooltip` | Navigation und Suche | ui.js legt die eine Bean der Seite an (`AD.expansiontooltip`) | `items` (Selektor der Titel in Kopfzeile und Fenster-Kopfzeile) | `current` | – | – | R-2.5, R-1.13 | 15.3, 15.8 |\n'
    + LISTE],
  [DR, '- **Gekürzter Titel:** wie in der Fenster-Kopfzeile (15.8, R-2.5).', '- **Gekürzter Titel:** wie in der Fenster-Kopfzeile (15.8, R-2.5). Technisch AD-Bean `expansiontooltip`.'],
  [DR, '  nennt jede Schaltfläche mit Namen (R-1.8).\n- **iPhone quer niedrig**', '  nennt jede Schaltfläche mit Namen (R-1.8). Technisch AD-Bean `largecontentviewer`.\n- **iPhone quer niedrig**'],
  [DR, '(`.offl` im Fuß aus `tileHtml()`', '(`.ad-pathmonitor-line` im Fuß aus `tileHtml()`'],
  [DR, 'weiße Karte unten (`.nettoast`)', 'weiße Karte unten (`.ad-pathmonitor-toast`)'],
  [DR, '- **Technisch:** `ui.js` – `setNet()`, `isOffline()`, `netLineHtml()`; ‚Netz aus‘ meldet Safari', '- **Technisch:** AD-Bean `pathmonitor` (Liste in 15); ‚Netz aus‘ meldet Safari'],
];
