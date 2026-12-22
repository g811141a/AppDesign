// Bean-Katalog (AppDesign katalog/, APD-140, seit 4.65.0) – AD-Bean `largecontentviewer` (Großanzeige der Leisten-Schaltflächen, seit 5.20.0, APD-136 Paket 4).
// Kennung, Bereich, Anlegen, Schnittstelle (properties, readOnly, methods, events) und Regeln wie in der Liste der AD-Beans (Designrichtlinie 15);
// checkBeans (R-1.13, tests/doku.mjs) vergleicht beides. Wer die Bean ändert, zieht diese Datei in derselben AppDesign-Version nach.
// demo(el, log) baut ‚Ausprobieren‘ mit der echten Bean aus v5/ (eine für die ganze Seite) und gibt eine Abmelde-Funktion zurück.
// Geprüft in tests/katalog.mjs (APD-136/Y-43) im Fenster aus #bkLcFenster: dessen Kopfzeile hat zwei Schaltflächen (#dlgX, #dlgOk).
'use strict';
catalogBean({
  id: 'largecontentviewer', name: 'Großanzeige', area: 'Aktionen und Menüs', icon: 'eye', since: '5.20.0', section: '15.3',
  abstract: 'Ab der Textgröße AX1 zeigt langes Drücken auf eine Schaltfläche einer Leiste ihr Icon und ihren Namen groß in der Mitte; Gleiten wechselt, Loslassen über einer Schaltfläche löst sie aus.',
  create: 'ui.js legt die eine Bean der Seite an (AD.largecontentviewer)',
  properties: [['items', "':is(.ad-navigationbar, .bbar, .dlg-head, .side-head, #side .ad-searchfield, .ad-scrollview-buttons) button'", 'Selektor der Schaltflächen aller Leisten.']],
  readOnly: [['current', 'Die gezeigte Schaltfläche oder null.']],
  methods: [],
  events: [],
  rules: [['R-2.6', 'Großanzeige'], ['R-1.10', 'Textgröße der Leisten'], ['R-1.13', 'AD-Beans']],
  history: [['5.20.0', 'Als AD-Bean gekapselt (APD-136 Paket 4); das Verhalten bleibt wie seit 4.48.0.']],
  howTo: 'Nur bei sehr großer Schrift (Einstellungen → Bedienungshilfen → Anzeige & Textgröße → Größerer Text): eine Schaltfläche einer Leiste lange drücken, z. B. im Fenster ‚Abbrechen‘, dann zu ‚Fertig‘ gleiten. Esc schließt, ohne etwas auszulösen.',
  demo(el, log) {
    const large = document.documentElement.classList.contains('ts-ax');
    el.innerHTML = `<p id="bkLcText">${large ? 'Die Schrift ist groß genug: eine Schaltfläche einer Leiste lange drücken.' : 'Die Schrift ist kleiner als AX1 – langes Drücken zeigt hier nichts.'}</p>
      <div class="ilist"><button type="button" class="irow" id="bkLcFenster"><span class="t"><b>Fenster mit zwei Schaltflächen</b></span>${AD.ic('chevron-right')}</button></div>`;
    el.querySelector('#bkLcFenster').onclick = () => {
      const h = AD.presentation.present('sheet', `<form method="dialog">${AD.dlgHead('Großanzeige')}<div class="dlg-body"><p>‚Abbrechen‘ oben lange drücken und zu ‚Fertig‘ gleiten.</p></div></form>`, { sourceItem: '#bkLcFenster' });
      h.on('dismiss', e => log('Fenster zu', e.reason));
    };
    // current im Protokoll, sobald es wechselt (die Bean meldet kein Ereignis)
    let last = null;
    const name = b => b ? (b.getAttribute('aria-label') || b.textContent).trim() : 'null';
    const timer = setInterval(() => { const c = AD.largecontentviewer.current; if (c === last) return; last = c; log('current', name(c)); }, 50);
    return () => clearInterval(timer);
  },
});
