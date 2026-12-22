// APD-149 Stufe 5 (Sitzung AppDesign 0064): Wortlaut-Entwurf für die Richtlinien als Ersetzungen – je [Datei, alt, neu], alt steht genau einmal in der Datei.
// Noch nicht freigegeben (0 Nr. 29); eingesetzt nur in der Wegwerfkopie der Prüfung. Beschreibung: arbeit/APD-149 Stufe 5 0064 Textentwurf.md.
const DR = 'AppDesign/README - Designrichtlinie allgemein.md';
export const replacements = [
  [DR, '| `notice` | Fenster und Meldungen | `AD.createNotice(element, …)` | `message` (`\'\'`, HTML) · `detail` (`\'\'`, grau darunter) · `buttons` (`[]`, je `{ id, label, icon, primary }`) | – | `remove()` | `action` | R-3.10, R-1.13 | 4, 7 |',
    '| `notice` | Fenster und Meldungen | `AD.createNotice(element, …)` | `message` (`\'\'`, HTML) · `detail` (`\'\'`, grau darunter) · `buttons` (`[]`, je `{ id, label, icon, primary }`) · `style` (`\'box\'`; `\'bar\'` = Leiste mit Symbol links) · `icon` (`\'\'`, Symbol der Leiste) · `closable` (aus; ein = x ‚Hinweis ausblenden‘) | – | `remove()` | `action` · `close` | R-3.10, R-1.13 | 4, 7 |'],
  [DR, 'Ausnahme: Hinweisleisten mit Symbol, Text und x in einer Zeile (z. B. ‚gesperrt‘) bleiben links.',
    'Ausnahme: Hinweisleisten (AD-Bean `notice` mit `style: \'bar\'`) mit Symbol, Text und x in einer Zeile (z. B. ‚gesperrt‘, ‚gelöscht‘) bleiben links.'],
];
