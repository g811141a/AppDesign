// Bean-Katalog (AppDesign katalog/, APD-140, seit 4.65.0) – AD-Bean `pathmonitor` (Offline-Hinweis, seit 5.20.0, APD-136 Paket 4).
// Kennung, Bereich, Anlegen, Schnittstelle (properties, readOnly, methods, events) und Regeln wie in der Liste der AD-Beans (Designrichtlinie 15);
// checkBeans (R-1.13, tests/doku.mjs) vergleicht beides. Wer die Bean ändert, zieht diese Datei in derselben AppDesign-Version nach.
// demo(el, log) baut ‚Ausprobieren‘ mit der echten Bean aus v5/ (eine für die ganze Seite) und gibt eine Abmelde-Funktion zurück.
// Geprüft in tests/katalog.mjs (APD-136/Y-41): #bkPmAus und #bkPmAn melden den Wechsel wie Safari, #bkPmStatus zeigt status, #bkPmZeile die Zeile (lineHtml).
'use strict';
catalogBean({
  id: 'pathmonitor', name: 'Offline-Hinweis', area: 'Dienste', icon: 'wifi', since: '5.20.0', section: '15.20',
  abstract: 'Merkt, ob die App offline arbeitet: graue Zeile unten in der Liste, beim Wechsel eine kurze Meldung und eine Ansage.',
  create: 'ui.js legt die eine Bean der Seite an (AD.pathmonitor)',
  properties: [],
  readOnly: [['status', "'satisfied' (online) oder 'unsatisfied' (offline)."]],
  methods: [['lineHtml()', 'Graue Zeile ‚Offline – alles bleibt auf diesem Gerät‘ für den Fuß der Liste – die Bean blendet sie beim Wechsel ein und aus.']],
  events: [['change', 'Der Zustand hat gewechselt – { status }.']],
  rules: [['R-1.5', 'Offline'], ['R-1.8', 'VoiceOver'], ['R-1.13', 'AD-Beans']],
  history: [['5.20.0', 'Als AD-Bean gekapselt (APD-136 Paket 4); neu status und change, das Verhalten bleibt wie seit 4.15.1.']],
  howTo: '‚Netz aus‘ – unten erscheint kurz ‚Du bist offline‘, die graue Zeile steht hier und unten in der Liste · noch einmal ‚Netz aus‘ ändert nichts · ‚Netz an‘ – ‚Wieder online‘, die Zeile ist weg.',
  demo(el, log) {
    const m = AD.pathmonitor, status = () => { el.querySelector('#bkPmStatus').textContent = m.status; };
    el.innerHTML = `<div class="ilist"><div class="irow bk-zeile"><span class="t"><b><code id="bkPmStatus"></code></b><small>status</small></span></div>
      ${[['bkPmAus', 'Netz aus (nachgebildet)'], ['bkPmAn', 'Netz an (nachgebildet)']].map(([id, t]) => `<button type="button" class="irow" id="${id}"><span class="t"><b>${t}</b></span>${AD.ic('chevron-right')}</button>`).join('')}</div>
      <div id="bkPmZeile">${m.lineHtml()}</div>`;
    status();
    el.querySelector('#bkPmAus').onclick = () => dispatchEvent(new Event('offline'));
    el.querySelector('#bkPmAn').onclick = () => dispatchEvent(new Event('online'));
    const off = m.on('change', e => { status(); log('change', e.status); });
    return () => { off(); if (navigator.onLine && m.status !== 'satisfied') dispatchEvent(new Event('online')); };
  },
});
