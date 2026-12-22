// Bean-Katalog (AppDesign katalog/, APD-140, seit 4.65.0) – AD-Bean `longpress` (Langes Drücken, seit 5.12.0, APD-135/B-3.3 Schritt 3).
// Kennung, Bereich, Anlegen, Schnittstelle (properties, readOnly, methods, events) und Regeln wie in der Liste der AD-Beans (Designrichtlinie 15);
// checkBeans (R-1.13, tests/doku.mjs) vergleicht beides. Wer die Bean ändert, zieht diese Datei in derselben AppDesign-Version nach.
// demo(el, log) baut ‚Ausprobieren‘ mit der echten Bean aus v5/ und gibt eine Abmelde-Funktion zurück.
// Geprüft in tests/katalog.mjs (APD-135/T-5, T-6): Kacheln #bkLp1 bis #bkLp3 – langes Drücken öffnet ein Kontextmenü (.menu), kurz antippen meldet tap.
'use strict';
catalogBean({
  id: 'longpress', name: 'Langes Drücken', area: 'Aktionen und Menüs', icon: 'hand', since: '5.12.0', section: '4, 13, 15.12',
  abstract: 'Langes Drücken auf ein Element: ab 0,15 s hebt es sich an, nach 0,6 s kommt die Aktion (z. B. das Kontextmenü). Es gilt nur, solange der Finger still steht – Wegziehen oder Rollen senkt das Element wieder.',
  create: 'AD.createLongpress(element, { minimumPressDuration, allowableMovement, liftDelay })',
  properties: [['minimumPressDuration', '600', 'So lange (ms) muss der Finger liegen; 1000 für ‚Entfernen‘.'],
    ['allowableMovement', '10', 'So weit (px) darf der Finger wandern, sonst ist es abgebrochen.'],
    ['liftDelay', '150', 'Danach (ms) hebt sich das Element; in einer Kapsel auf einem hellen Kreis über der Leiste.']],
  readOnly: [],
  methods: [['disconnect()', 'Nimmt alle Hörer ab.']],
  events: [['longpress', 'Frist erreicht – { element }.'], ['tap', 'Kurz angetippt – { element }.']],
  rules: [['R-3.5', 'Langes Drücken'], ['R-1.15', 'Keine Textauswahl beim Halten'], ['R-3.6', 'Rückmeldung beim Berühren']],
  history: [['5.12.0', 'Neu als AD-Bean (APD-135/B-3.3 Schritt 3); ersetzt AD.onLongPress (statt { entfernen: true } jetzt minimumPressDuration: 1000).']],
  howTo: 'Eine Kachel lange drücken – sie hebt sich, dann kommt das Kontextmenü · kurz antippen meldet tap · beim Halten wegziehen senkt sie wieder · ‚Kachel 3 abmelden‘ (disconnect) – danach tut langes Drücken auf Kachel 3 nichts mehr.',
  demo(el, log) {
    el.innerHTML = `<div class="ilist">${[1, 2, 3].map(i => `<button type="button" class="irow" id="bkLp${i}"><span class="t"><b>Kachel ${i}</b><small>lange drücken – Kontextmenü</small></span>${AD.ic('chevron-right')}</button>`).join('')}</div>
      <div class="bk-knoepfe bk-liste"><button type="button" id="bkLpAb">Kachel 3 abmelden (disconnect)</button></div>`;
    const beans = [1, 2, 3].map(i => {
      const k = el.querySelector(`#bkLp${i}`), l = AD.createLongpress(k);
      l.on('longpress', () => { log('longpress', `Kachel ${i}`); 
        AD.presentation.present('menu', [{ icon: 'info', label: 'Nur Vorführung', act: () => log('Menüpunkt gewählt') }], { sourceItem: k, align: 'beside' }); });
      l.on('tap', () => log('tap', `Kachel ${i}`));
      return l;
    });
    el.querySelector('#bkLpAb').onclick = () => { beans[2].disconnect(); log('disconnect', 'Kachel 3'); };
    return () => beans.forEach(l => l.disconnect());
  },
});
