// Bean-Katalog (AppDesign katalog/, APD-140, seit 4.65.0) – AD-Bean `highlight` (Berühren und Klicksperre, seit 5.12.0, APD-135/B-3.3 Schritt 3).
// Kennung, Bereich, Anlegen, Schnittstelle (properties, readOnly, methods, events) und Regeln wie in der Liste der AD-Beans (Designrichtlinie 15);
// checkBeans (R-1.13, tests/doku.mjs) vergleicht beides. Wer die Bean ändert, zieht diese Datei in derselben AppDesign-Version nach.
// demo(el, log) baut ‚Ausprobieren‘ mit der echten Bean aus v5/ (eine für die ganze Seite) und gibt eine Abmelde-Funktion zurück.
// Geprüft in tests/katalog.mjs (APD-135/T-2, T-3, T-4, T-7): #bkHlKnopf, #bkHlAus (gesperrt), Rollbereich #bkHlListe mit Zeilen [data-z],
// Wischfläche #bkHlWisch (eigene Sperre über clickLock()), #bkHlEigen (click(element) trotz Sperre).
'use strict';
catalogBean({
  id: 'highlight', name: 'Berühren', area: 'Dienste', icon: 'hand', since: '5.12.0', section: '4, 13',
  abstract: 'Rückmeldung, solange der Finger liegt: eine Schaltfläche hebt sich, eine Zeile wird grau – in Rollbereichen erst nach einem kurzen Verzug. Wischen oder Wegziehen bricht ab, und das Loslassen danach löst nichts aus.',
  create: 'ui.js legt die eine Bean der Seite an (AD.highlight)',
  properties: [['delay', '80', 'Verzug in Rollbereichen (ms), damit beim Rollen nichts aufblitzt.'],
    ['rows', "'.side-row, .irow, .menu .mi, tr, .box, li'", 'Zeilen, die grau werden, wenn die App ihnen ein onclick gibt.'],
    ['exclude', "'input, textarea, select, label, a, dialog, .layer, .side-shade, .nav-schleier, .menu .note'", 'Elemente ohne Rückmeldung.'],
    ['allowableMovement', '10', 'So weit (px) darf der Finger wandern; mehr Weg bricht ab.']],
  readOnly: [['current', 'Das berührte Element oder null.']],
  methods: [['cancel()', 'Bricht ab; das Loslassen danach löst nichts aus.'], ['clear()', 'Nimmt die Hervorhebung sofort weg.'],
    ['clickLock()', 'Sperre { begin(), end(), release(), active, take() } – Wischen tippt nie an: begin() bis zum Loslassen, end() danach noch 400 ms für genau ein Antippen, take() verbraucht es.'],
    ['click(element)', 'Antippen, das ui.js selbst auslöst, ohne Sperre.']],
  events: [],
  rules: [['R-3.6', 'Rückmeldung beim Berühren'], ['R-1.15', 'Keine Textauswahl beim Halten']],
  history: [['5.12.0', 'Neu als AD-Bean (APD-135/B-3.3 Schritt 3); fasst die Rückmeldung beim Berühren, die Sperre nach dem Wischen und das Antippen durch ui.js selbst zusammen.']],
  howTo: '‚Schaltfläche‘ halten – sie hebt sich · eine Zeile der Liste halten – sie wird nach kurzem Verzug grau; rollen oder wegziehen hebt das auf · ‚Gesperrt‘ zeigt nichts · über die Wischfläche wischen – das Loslassen danach löst nichts aus · ‚Von ui.js auslösen‘ kommt trotz Sperre an.',
  demo(el, log) {
    const h = AD.highlight;
    this.lock ??= h.clickLock();   // eine Sperre für den Katalog (clickLock hängt einen Tasten-Hörer an, der bleibt)
    const lock = this.lock;
    el.innerHTML = `<div class="bk-knoepfe"><button type="button" id="bkHlKnopf">Schaltfläche</button> <button type="button" id="bkHlAus" disabled>Gesperrt</button>
      <button type="button" id="bkHlEigen">Von ui.js auslösen (click)</button></div>
      <div class="ilist"><div class="bk-rollliste" id="bkHlListe">${Array.from({ length: 12 }, (_, i) => `<div class="irow" data-z="${i + 1}"><span class="t"><b>Zeile ${i + 1}</b><small>halten wird grau</small></span></div>`).join('')}</div></div>
      <div class="ilist bk-liste"><div class="irow" id="bkHlWisch"><span class="t"><b>Wischfläche</b><small>waagrecht wischen – das Loslassen löst nichts aus (clickLock)</small></span></div></div>`;
    el.querySelector('#bkHlKnopf').onclick = () => log('Schaltfläche angetippt', h.current ? 'current gesetzt' : '');
    el.querySelectorAll('[data-z]').forEach(z => z.onclick = () => log('Zeile angetippt', z.dataset.z));
    const wisch = el.querySelector('#bkHlWisch');
    let start = null;
    const ab = [];
    const hoere = (ziel, typ, fn, o) => { ziel.addEventListener(typ, fn, o); ab.push(() => ziel.removeEventListener(typ, fn, o)); };
    hoere(wisch, 'click', () => log('Wischfläche angetippt'));
    hoere(wisch, 'pointerdown', e => { if (!e.isPrimary) return; lock.release(); start = { x: e.clientX, y: e.clientY }; });
    hoere(window, 'pointermove', e => { if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 10) lock.begin(); }, true);
    hoere(window, 'pointerup', () => { if (start) { start = null; lock.end(); } }, true);
    hoere(window, 'click', e => { if (lock.take()) { e.preventDefault(); e.stopImmediatePropagation(); log('gesperrt', 'clickLock'); } }, true);
    el.querySelector('#bkHlEigen').onclick = () => { lock.begin(); lock.end(); h.click(wisch); log('click(element)', lock.active ? 'Sperre bleibt' : ''); lock.release(); };
    return () => { ab.forEach(f => f()); lock.release(); };
  },
});
