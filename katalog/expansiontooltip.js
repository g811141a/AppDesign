// Bean-Katalog (AppDesign katalog/, APD-140, seit 4.65.0) – AD-Bean `expansiontooltip` (ganzer Titel beim langen Drücken, seit 5.20.0, APD-136 Paket 4).
// Kennung, Bereich, Anlegen, Schnittstelle (properties, readOnly, methods, events) und Regeln wie in der Liste der AD-Beans (Designrichtlinie 15);
// checkBeans (R-1.13, tests/doku.mjs) vergleicht beides. Wer die Bean ändert, zieht diese Datei in derselben AppDesign-Version nach.
// demo(el, log) baut ‚Ausprobieren‘ mit der echten Bean aus v5/ (eine für die ganze Seite) und gibt eine Abmelde-Funktion zurück.
// Geprüft in tests/katalog.mjs (APD-136/Y-42): #bkExLang öffnet ein Fenster mit gekürztem Titel, #bkExKurz eins mit ganz sichtbarem.
'use strict';
catalogBean({
  id: 'expansiontooltip', name: 'Gekürzter Titel', area: 'Navigation und Suche', icon: 'ellipsis', since: '5.20.0', section: '15.3, 15.8',
  abstract: 'Ist der Titel einer Kopfzeile mit ‚…‘ gekürzt, zeigt langes Drücken ihn ganz in einer Sprechblase darunter – bis zum nächsten Tippen, Rollen, Esc oder Drehen.',
  create: 'ui.js legt die eine Bean der Seite an (AD.expansiontooltip)',
  properties: [['items', "'.dlg-head h3, .ad-navigationbar-title'", 'Selektor der Titel in Kopfzeile und Fenster-Kopfzeile.']],
  readOnly: [['current', 'Der Titel mit offener Sprechblase oder null.']],
  methods: [],
  events: [],
  rules: [['R-2.5', 'Gekürzter Titel'], ['R-1.13', 'AD-Beans']],
  history: [['5.20.0', 'Als AD-Bean gekapselt (APD-136 Paket 4); das Verhalten bleibt wie seit 4.47.0.']],
  howTo: '‚Langer Titel‘ öffnen und den Titel im Fenster lange drücken – er steht ganz darunter; der nächste Tipp schließt nur die Sprechblase. Bei ‚Kurzer Titel‘ zeigt langes Drücken nichts.',
  demo(el, log) {
    const titles = { bkExLang: 'Ein sehr langer Titel, der in keiner Kopfzeile ganz Platz hat, weder am iPhone noch am breiten iPad', bkExKurz: 'Kurz' };
    el.innerHTML = `<div class="ilist">${[['bkExLang', 'Langer Titel'], ['bkExKurz', 'Kurzer Titel']]
      .map(([id, t]) => `<button type="button" class="irow" id="${id}"><span class="t"><b>${t}</b></span>${AD.ic('chevron-right')}</button>`).join('')}</div>`;
    el.querySelectorAll('.irow').forEach(b => b.onclick = () => AD.presentation.present('sheet',
      `<form method="dialog">${AD.dlgHead(titles[b.id])}<div class="dlg-body"><p>Den Titel oben lange drücken.</p></div></form>`, { sourceItem: '#' + b.id }));
    const released = () => { const t = AD.expansiontooltip.current; if (t) log('current', t.textContent.trim()); };
    addEventListener('pointerup', released);
    return () => removeEventListener('pointerup', released);
  },
});
