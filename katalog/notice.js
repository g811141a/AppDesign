// Bean-Katalog (AppDesign katalog/, APD-140, seit 4.65.0) – AD-Bean `notice` (Hinweis-Kasten, seit 4.70.0, P-122/F-2, R-3.10).
// Kennung, Bereich, Anlegen, Schnittstelle (properties, readOnly, methods, events) und Regeln wie in der Liste der AD-Beans (Designrichtlinie 15);
// checkBeans (R-1.13, tests/doku.mjs) vergleicht beides. Wer die Bean ändert, zieht diese Datei in derselben AppDesign-Version nach.
// demo(el, log) baut ‚Ausprobieren‘ mit der echten Bean aus v5/ und gibt eine Abmelde-Funktion zurück.
'use strict';
catalogBean({
  id: 'notice', name: 'Hinweis-Kasten', area: 'Fenster und Meldungen', icon: 'info', since: '4.70.0', section: '4, 7',
  abstract: 'Kasten für ein Ergebnis oder eine Erinnerung im Fenster oder im Hinweisfenster: Text, darunter grau ein Detail, darunter Schaltflächen – alles mittig. Oder als Leiste über dem Inhalt: Symbol, Text, Schaltfläche und x. Oder als schwebende Karte unten, die stehen bleibt.',
  create: 'AD.createNotice(element, { message, detail, buttons, style, icon, closable })',
  properties: [['message', "''", 'Text des Kastens (HTML); setzen baut den Kasten neu auf.'], ['detail', "''", 'Grauer Text darunter (HTML), leer = keiner.'],
    ['buttons', '[]', 'Schaltflächen darunter, mittig – je { id, label, icon, primary }.'],
    ['style', "'box'", '‚box‘ = Kasten, alles mittig; ‚bar‘ = Leiste mit Symbol links, steht beim Rollen unter der Kopfzeile fest; ‚floating‘ = schwebende Karte unten über der Seite.'],
    ['icon', "''", 'Symbol der Leiste, z. B. lock oder trash.'], ['closable', 'aus', 'Ein = x ‚Hinweis ausblenden‘ in der Leiste.']],
  readOnly: [],
  methods: [['remove()', 'Entfernt den Kasten.']],
  events: [['action', 'Eine Schaltfläche wurde angetippt – { id }.'], ['close', 'Das x der Leiste wurde angetippt; danach nimmt die Bean sie weg.']],
  rules: [['R-3.10', 'Hinweise mittig'], ['R-1.13', 'AD-Beans']],
  history: [['5.24.0', 'Schwebende Karte: style ‚floating‘ (APD-195).'],
    ['5.19.0', 'Hinweisleiste: style, icon, closable und close (APD-149 Stufe 5).'],
    ['4.70.0', 'Neu als AD-Bean (P-122/F-2, Nutzer 22.11.2026); Ergebnis und Backup-Erinnerung im Fenster und im Hinweisfenster.']],
  howTo: 'Einen Fall antippen – der Kasten zeigt ihn. ‚Mit Schaltfläche‘: antippen meldet action. ‚Als Leiste mit x‘: das x meldet close und nimmt die Leiste weg. ‚Als schwebende Karte‘: sie steht unten über der Seite, bis man das x antippt.',
  demo(el, log) {
    el.innerHTML = `<div class="step" id="bkNotice"></div><div class="ilist">${[['nur', 'Nur Text'], ['detail', 'Mit Detail'], ['knopf', 'Mit Schaltfläche'], ['leiste', 'Als Leiste'], ['leisteX', 'Als Leiste mit x'], ['karte', 'Als schwebende Karte']]
      .map(([k, t]) => `<button type="button" class="irow" data-n="${k}"><span class="t"><b>${t}</b></span>${AD.ic('chevron-right')}</button>`).join('')}</div>`;
    const box = el.querySelector('#bkNotice'), liste = el.querySelector('.ilist'), n = AD.createNotice(box, { message: '✅ Teilen-Menü abgeschlossen.' });
    const leiste = closable => { n.style = 'bar'; n.icon = 'lock'; n.closable = closable; n.detail = '';
      n.message = '<b>Dieser Eintrag ist gesperrt.</b><br>Er lässt sich lesen, aber nicht ändern oder löschen.'; n.buttons = [{ id: 'bkUnlock', label: 'Entsperren', icon: 'lock-open' }]; };
    // die Karte ist ein eigener Hinweis am Ende der Seite, höchstens eine zugleich
    let karte = null;
    const schwebend = () => { karte?.remove(); const k = document.body.appendChild(document.createElement('div'));
      karte = AD.createNotice(k, { style: 'floating', message: '<b>Neue Version</b>', detail: 'Bean-Katalog 9.9.9', buttons: [{ id: 'bkReload', label: 'Neu laden' }], closable: true });
      karte.on('action', ({ id }) => log(`action – ${id}`)); karte.on('close', () => { log('close'); karte = null; }); };
    const faelle = {
      nur: () => { n.buttons = []; n.detail = ''; n.message = '✅ Teilen-Menü abgeschlossen.'; },
      detail: () => { n.buttons = []; n.message = '<strong>💾 Denk daran, auch ein Backup zu erstellen.</strong>'; n.detail = 'Letztes Backup erstellt am 19.11.2026.'; },
      knopf: () => { n.message = '<strong>💾 Denk daran, auch ein Backup zu erstellen.</strong>'; n.detail = 'Letztes Backup erstellt am 19.11.2026.';
        n.buttons = [{ id: 'bkNow', label: 'Backup erstellen', icon: 'save', primary: true }]; },
      leiste: () => leiste(false), leisteX: () => leiste(true),
    };
    el.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { if (b.dataset.n === 'karte') return schwebend(); const bar = b.dataset.n.startsWith('leiste');
      if (!box.isConnected) liste.before(box);   // nach dem x ist die Leiste weg
      box.classList.toggle('step', !bar); if (!bar) n.style = 'box';
      faelle[b.dataset.n](); });
    const ab = [n.on('action', ({ id }) => log(`action – ${id}`)), n.on('close', () => log('close'))];
    return () => { ab.forEach(f => f()); karte?.remove(); };
  },
});
