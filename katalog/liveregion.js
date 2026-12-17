// Bean-Katalog (AppDesign katalog/, APD-140, seit 4.65.0) – AD-Bean `liveregion` (Ansage, seit 5.12.0, APD-135/B-3.3 Schritt 3).
// Kennung, Bereich, Anlegen, Schnittstelle (properties, readOnly, methods, events) und Regeln wie in der Liste der AD-Beans (Designrichtlinie 15);
// checkBeans (R-1.13, tests/doku.mjs) vergleicht beides. Wer die Bean ändert, zieht diese Datei in derselben AppDesign-Version nach.
// demo(el, log) baut ‚Ausprobieren‘ mit der echten Bean aus v5/ (eine für die ganze Seite) und gibt eine Abmelde-Funktion zurück.
// Geprüft in tests/katalog.mjs (APD-135/T-8): #bkLrJetzt, #bkLrPause, #bkLrFenster – der Text steht wörtlich im Ansage-Bereich .live-region.
'use strict';
catalogBean({
  id: 'liveregion', name: 'Ansage', area: 'Dienste', icon: 'info', since: '5.12.0', section: '1, 8',
  abstract: 'Ergebnisse höflich ansagen: VoiceOver liest sie, sobald es fertig gesprochen hat – im obersten offenen Fenster, sonst auf der Seite.',
  create: 'ui.js legt die eine Bean der Seite an (AD.liveregion)',
  properties: [],
  readOnly: [],
  methods: [['announce(text, { delay })', 'Höflich ansagen (aria-live="polite"); delay: erst nach einer Pause (ms). Eine neue Ansage ersetzt eine wartende; derselbe Text wird noch einmal gelesen.']],
  events: [],
  rules: [['R-1.8', 'VoiceOver']],
  history: [['5.12.0', 'Neu als AD-Bean (APD-135/B-3.3 Schritt 3); ersetzt AD.announce.']],
  howTo: '‚Jetzt ansagen‘ – mit VoiceOver hörst du ‚Drei Treffer‘ · ‚Nach 0,7 s‘ wartet erst · ‚Im Hinweisfenster‘ sagt im offenen Fenster an. Ohne VoiceOver ist nichts zu sehen – das Protokoll nennt den Text.',
  demo(el, log) {
    const l = AD.liveregion;
    el.innerHTML = `<div class="ilist">${[['bkLrJetzt', 'Jetzt ansagen'], ['bkLrPause', 'Nach 0,7 s ansagen'], ['bkLrFenster', 'Im Hinweisfenster ansagen']]
      .map(([id, t]) => `<button type="button" class="irow" id="${id}"><span class="t"><b>${t}</b></span>${AD.ic('chevron-right')}</button>`).join('')}</div>`;
    el.querySelector('#bkLrJetzt').onclick = () => { l.announce('Drei Treffer'); log('announce', 'Drei Treffer'); };
    el.querySelector('#bkLrPause').onclick = () => { l.announce('Zwei Treffer', { delay: 700 }); log('announce', 'Zwei Treffer · delay 700'); };
    el.querySelector('#bkLrFenster').onclick = () => { AD.alert.showModal('Ansage', 'Die Ansage steht im Hinweisfenster.'); l.announce('Im Hinweisfenster angesagt'); log('announce', 'im Hinweisfenster'); };
    return () => {};
  },
});
