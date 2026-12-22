// Bean-Katalog (AppDesign katalog/, APD-140, seit 4.65.0) – AD-Bean `presentation` (Stapel, seit 5.0.0, APD-149; bis dahin Muster als Entwurf
// katalog/entwurf/presentation-commands.js). Kennung, Bereich, Anlegen, Schnittstelle (properties, readOnly, methods, events) und Regeln wie in der
// Liste der AD-Beans (Designrichtlinie 15); checkBeans (R-1.13, tests/doku.mjs) vergleicht beides. Wer die Bean ändert, zieht diese Datei in derselben
// AppDesign-Version nach. demo(el, log) baut ‚Ausprobieren‘ mit den echten Beans aus v5/ (AD.presentation und AD.createCommands) und gibt eine
// Abmelde-Funktion zurück; dieselbe Vorführung zeigt die Bean commands (katalog/commands.js). Prüfung: tests/presentation.mjs (APD-149/S-1 bis S-19,
// S-24, L-1 bis L-4, seit 5.15.0 S-26 bis S-34) gegen katalog/index.html#presentation.
'use strict';
// Vorführung für beide Beans: Kopfzeile aus Befehlen (+, Ausgabe, Mehr mit Untermenü), Fenster, Hinweisfenster, Teilen, Kacheln wie ‚Zuletzt gelöscht‘
// (RLB-126) mit Kontextmenü und Wischen. Die Prüfung erreicht die Befehle über window.__catalogCommands.
// Seit 5.15.0 (APD-149/J-13, Stufe 1): Ausgabe und Mehr in einer Kapsel (Feld der Kopfzeile, Durchlass in der Gruppe), eine zweite Kopfzeile wie die
// gesperrte Seite des Reiselogbuchs (Mehr links bündig, ‚PDF‘ als Text, Teilen blau gefüllt, mit id), Untertitel (fest und aus validate), Einträge anderer
// Beans über einen Lieferanten (Darstellung, Schalter, Messung, graue Zeilen mit Versionszeile), Fenster mit dirty ohne shouldDismiss (Standardfrage),
// Fenster blättern (replace), breites Fenster (wide), dismiss mit returnValue im Protokoll. Teilen geht direkt im Antippen auf (laufende Aktion).
function presentationDemo(el, log) {
  const p = AD.presentation, ctx = { selection: true, view: 'compact', locked: false, demoSwitch: false };
  const c = window.__catalogCommands = AD.createCommands({ presentation: p, context: ctx });
  const sheet = (title, withWays, source = {}, long = false) => {
    // long: Inhalt höher als der Bildschirm – er rollt, der Fensterkopf steht still
    const places = long ? Array.from({ length: 14 }, (_, i) => `<div class="step"><label for="adOrt${i + 1}">Ort ${i + 1}</label><input type="text" id="adOrt${i + 1}" value="Station ${i + 1}" autocapitalize="sentences"></div>`).join('') : '';
    const html = `<form method="dialog">${AD.dlgHead(title)}<div class="dlg-body">
      <div class="step"><label for="adTitel">Titel</label><input type="text" id="adTitel" value="Rom" autocapitalize="sentences"></div>${places}
      ${withWays ? `<div class="ilist">${[['adHinweis', 'Hinweisfenster über dem Fenster'], ['adZwei', 'Zwei Hinweisfenster nacheinander'], ['adAnderes', 'Anderes Fenster öffnen'], ['adLang', 'Fenster mit langem Inhalt'],
        ['adBlaettern', 'Nächster Eintrag (Inhalt ersetzen)'], ['adBreit', 'Breites Fenster']]
        .map(([id, t]) => `<button type="button" class="irow" id="${id}"><span class="t"><b>${t}</b></span>${AD.ic('chevron-right')}</button>`).join('')}</div>` : ''}</div></form>`;
    // seit 5.15.0 (L-10): nur dirty, kein shouldDismiss – mit Änderungen fragen x, Escape und Ziehen von selbst (Standardfrage am x)
    const dirty = () => (h?.el?.querySelector('#adTitel')?.value ?? 'Rom') !== 'Rom';
    let h = null;
    h = p.present('sheet', html, { command: withWays ? 'entry.edit' : 'entry.add', ...source, dirty });
    // seit 5.15.0 (L-11): dismiss nennt beim Fenster returnValue
    h.on('dismiss', e => log(`Fenster ‚${title}‘ zu`, `${e.reason} · returnValue ‚${e.returnValue}‘`));
    wire(h, title);
  };
  // Wege im Fenster ‚Eintrag bearbeiten‘ (über h.el, seit 5.15.0 L-12)
  const wire = (h, title) => {
    const d = h.el, notice = (t, s) => p.present('alert', { title: t, message: s }, { sourceItem: d.querySelector('#adHinweis') });
    d.querySelector('#adHinweis')?.addEventListener('click', () => notice('Hinweis', 'Das Hinweisfenster liegt über dem Fenster.'));
    d.querySelector('#adZwei')?.addEventListener('click', () => { notice('Erster Hinweis', 'Der zweite kommt, wenn dieser zu ist (H-4).'); notice('Zweiter Hinweis', 'Jetzt der zweite.'); });
    d.querySelector('#adAnderes')?.addEventListener('click', () => sheet('Anderes Fenster', false, { from: h }));   // H-3: das alte schließt zuerst
    d.querySelector('#adLang')?.addEventListener('click', () => sheet('Langes Fenster', false, { from: h }, true));
    d.querySelector('#adBreit')?.addEventListener('click', () => sheet('Breites Fenster', false, { from: h, wide: true }));   // L-8: wide
    // seit 5.15.0 (L-7): Blättern – neuer Inhalt im offenen Fenster ohne Gleiten, Quelle ist die Kachel des nächsten Eintrags
    d.querySelector('#adBlaettern')?.addEventListener('click', () => {
      const next = `<form method="dialog">${AD.dlgHead('Nächster Eintrag')}<div class="dlg-body"><div class="step"><label for="adTitel">Titel</label>
        <input type="text" id="adTitel" value="Rom" autocapitalize="sentences"></div></div></form>`;
      const dirty = () => (h.el.querySelector('#adTitel')?.value ?? 'Rom') !== 'Rom';
      h.replace(next, { sourceItem: '#adListe [data-id="z2"]', dirty });
      h.on('dismiss', e => log('Fenster ‚Nächster Eintrag‘ zu', `${e.reason} · returnValue ‚${e.returnValue}‘`));
      log(`Fenster ‚${title}‘ ersetzt`, 'replace');
    });
  };
  // Teilen direkt im Antippen (Safari öffnet das Teilen-Menü sonst nicht), dann laufende Aktion bis zum Ende, die Meldung übernimmt ihre Quelle
  const share = () => {
    const name = 'Vorführung Bean-Katalog.txt';
    if (p.stack.some(x => x.kind === 'activity')) { p.present('activity', () => null, { command: 'output.share' }); log('Teilen abgelehnt', 'es läuft schon eins (H-8)'); return; }
    const sharing = AD.shareFiles([{ name, content: 'Nur Vorführung.', type: 'txt' }]);
    const h = p.present('activity', () => sharing, { command: 'output.share' });
    log('Teilen läuft');
    h.result.then(r => p.present('alert', { title: 'Teilen', message: AD.shareResultText(r, name) }, { from: h }));
  };
  // seit 5.15.0 (L-1): Untertitel fest (Teilen) bzw. aus validate (Drucken)
  c.add({ id: 'entry.add', label: 'Neuer Eintrag', icon: 'plus', execute: () => sheet('Neuer Eintrag', false) })
    .add({ id: 'output.share', label: 'Teilen', icon: 'share', subtitle: 'Im Teilen-Menü ‚In Dateien sichern‘ wählen', execute: share })
    .add({ id: 'output.print', label: 'Drucken', icon: 'file-text', validate: x => ({ subtitle: x.selection ? '1 Eintrag ausgewählt' : 'Alle Einträge' }),
      execute: () => p.present('alert', { title: 'Drucken', message: 'Nur Vorführung – gedruckt wird nichts.' }, { command: 'output.print' }) })
    .add({ id: 'entry.edit', label: 'Bearbeiten', icon: 'pencil', execute: () => sheet('Eintrag bearbeiten', true) })
    .add({ id: 'entry.info', label: 'Info', icon: 'info', execute: () => p.present('alert', { title: 'Info', message: 'Das Hinweisfenster hält die Schaltfläche des Menüs, bis es zu ist.' }) })
    .add({ id: 'view.compact', label: 'Kompakt', validate: x => ({ state: x.view === 'compact' ? 'on' : 'off' }), execute: x => { x.view = 'compact'; c.revalidate(); log('Ansicht kompakt'); } })
    .add({ id: 'view.large', label: 'Groß', validate: x => ({ state: x.view === 'large' ? 'on' : 'off' }), execute: x => { x.view = 'large'; c.revalidate(); log('Ansicht groß'); } })
    .add({ id: 'entry.delete', label: 'Eintrag löschen', shortTitle: 'Löschen', icon: 'trash', role: 'destructive', validate: x => ({ enabled: x.selection }),
      execute: () => p.present('popover', { message: 'Eintrag löschen? (nur Vorführung)', buttons: [{ label: 'Löschen', cls: 'danger', value: true }, { label: 'Abbrechen', value: false }] })
        .result.then(v => log(v ? '‚Löschen‘ bestätigt' : '‚Löschen‘ abgebrochen')) })
    // seit 5.15.0 (L-3): graue Zeile über einen Lieferanten – nach dem Strich kein zusätzlicher Abstand
    .menu('output', [['output.share', 'output.print'], [{ items: x => ['line', { note: `${x.selection ? 1 : 2} Einträge zur Ausgabe` }] }]], { label: 'Ausgabe', icon: 'share' })
    // seit 5.15.0 (L-2): fertige Einträge anderer Beans über Lieferanten – Untermenü mit Häkchen, ein Schalter, Messung und Versionszeile (langes Drücken
    // schaltet frei), graue Zeile. ‚Darstellung‘ (AD.appearance.menuItem) steht nur im Mehr-Menü der Seitenleiste (R-1.2) – hier ein Untermenü gleicher Art.
    .menu('side.more', [[{ items: x => [{ icon: 'chevrons-up-down', label: 'Zeilenhöhe', value: x.size === 'large' ? 'Groß' : 'Normal',
      submenu: [['normal', 'Normal'], ['large', 'Groß']].map(([k, l]) => ({ tick: (x.size || 'normal') === k, label: l, act: () => { x.size = k; log(`Zeilenhöhe ${l}`); } })) }] }],
      [{ items: x => [{ label: 'Schalter (Vorführung)', schalter: !!x.demoSwitch, act: on => { x.demoSwitch = on; log(`Schalter ${on ? 'ein' : 'aus'}`); } }] }],
      [{ items: () => [...AD.measureMenuItems({ app: 'Bean-Katalog', elements: { kopf: '#adLeiste' } }), 'line', { note: `Bean-Katalog · Vorführung · AppDesign ${AD.AD_VERSION}`, longPress: true },
        { note: 'Graue Zeile aus einem Lieferanten.' }] }]], { label: 'Mehr', icon: 'ellipsis' })
    .menu('more', [['entry.edit', 'entry.info'], { title: 'Ansicht', icon: 'eye', children: ['view.compact', 'view.large'], singleSelection: true }, ['entry.delete']], { label: 'Mehr', icon: 'ellipsis' });
  // Listen-Ebene wie ‚Zuletzt gelöscht‘ (RLB-126): Wiederherstellen und Endgültig löschen im Kontextmenü und beim Wischen (H-7)
  const rows = [{ id: 'z1', title: 'Rom 2025', sub: 'Gelöscht am 20.11.2026 · noch 23 Tage' }, { id: 'z2', title: 'Wien 2024 (gesperrt)', sub: 'Endgültig löschen gesperrt', locked: true }];
  let row = null;
  c.add({ id: 'row.restore', label: 'Wiederherstellen', shortTitle: 'Zurück', icon: 'rotate-ccw', subtitle: 'Zurück in die Liste', execute: () => log('Wiederherstellen', row?.title) })
    .add({ id: 'row.purge', label: 'Endgültig löschen', shortTitle: 'Löschen', icon: 'trash', role: 'destructive', validate: x => ({ enabled: !x.row?.locked && x.selection }),
      execute: x => p.present('popover', { message: `‚${AD.esc(row?.title || '')}‘ endgültig löschen? Das lässt sich nicht widerrufen.`, buttons: [{ label: 'Endgültig löschen', cls: 'danger', value: true }, { label: 'Abbrechen', value: false }] }, { sourceItem: x.sourceView })
        .result.then(v => log(v ? '‚Endgültig löschen‘ bestätigt' : '‚Endgültig löschen‘ abgebrochen', row?.title)) })
    .menu('row', [['row.restore'], ['row.purge']]);
  const rowCtx = k => { row = rows.find(z => z.id === k.dataset.id); return { ...ctx, row }; };
  el.innerHTML = `<div id="adLeiste"></div><div id="adLeiste2" style="justify-content: space-between"></div>
    <div class="ilist"><div class="swlist"><label class="check sw"><span>Eintrag ausgewählt</span><input type="checkbox" switch role="switch" id="adAuswahl" checked></label></div>
      <div class="swlist"><label class="check sw"><span>Kopfzeile alle 2 s neu aufbauen</span><input type="checkbox" switch role="switch" id="adNeu"></label></div>
      <div class="irow bk-zeile"><span class="t"><b>Stapel</b><small id="adStapel">leer</small></span></div></div>
    <div class="bk-liste" id="adListe">${rows.map(z => `<button type="button" class="bk-kachel" data-id="${z.id}"><span class="t"><b>${AD.esc(z.title)}</b><small>${AD.esc(z.sub)}</small></span>${AD.ic('chevron-right')}</button>`).join('')}</div>`;
  const bar = el.querySelector('#adLeiste');
  // seit 5.15.0 (L-4 bis L-6): Ausgabe und Mehr in einer Kapsel; zweite Kopfzeile wie die gesperrte Seite – Mehr links bündig, ‚PDF‘ als Text, Teilen gefüllt
  const barOff = c.toolbar(bar, ['entry.add', ['output', 'more']], { label: 'Kopfzeile (Vorführung)' });
  const bar2Off = c.toolbar(el.querySelector('#adLeiste2'), [{ command: 'side.more', id: 'adSeiteMehr', align: 'left' },
    [{ command: 'output.print', id: 'adPdf', title: 'PDF' }, { command: 'output.share', id: 'adTeilen', prominent: true }]], { label: 'Kopfzeile wie die gesperrte Seite (Vorführung)' });
  el.querySelector('#adAuswahl').onchange = e => { ctx.selection = e.target.checked; c.revalidate(); log(`Auswahl ${ctx.selection ? 'ja' : 'nein'}`, 'revalidate'); };
  let timer = null;
  el.querySelector('#adNeu').onchange = e => { clearInterval(timer); timer = e.target.checked ? setInterval(() => c.revalidate(), 2000) : null; };
  const list = el.querySelector('#adListe');
  const swipe = AD.createSwipeactions(list, { rows: '[data-id]', actions: k => c.items('row', { place: 'swipe', ctx: rowCtx(k) }) });
  list.querySelectorAll('[data-id]').forEach(k => { const l = AD.createLongpress(k);   // seit 5.12.0 AD-Bean longpress (APD-135/B-3.3)
    l.on('longpress', () => {
      const items = c.items('row', { place: 'context', ctx: rowCtx(k) });
      if (items.length) p.present('menu', items, { sourceItem: k, align: 'beside' });
    });
    l.on('tap', () => log('Kachel angetippt', k.querySelector('b').textContent)); });
  const stackText = el.querySelector('#adStapel');
  const off = [p.on('change', ({ stack }) => { stackText.textContent = stack.length ? stack.join(' › ') : 'leer'; log('Stapel', stack.join(' › ') || 'leer'); }),
    p.on('reject', ({ kind }) => log('abgelehnt', kind)), c.on('execute', ({ id }) => log('execute', id))];
  return () => { clearInterval(timer); off.forEach(f => f()); barOff(); bar2Off(); swipe.disconnect(); [...p.stack].reverse().forEach(h => p.dismiss(h)); };
}
catalogBean({
  id: 'presentation', name: 'Stapel', area: 'Dienste', icon: 'list-chevrons-up-down', since: '5.0.0', section: '15.6, 15.7, 15.9',
  abstract: 'Alles, was erscheint und wieder geht – Fenster, Hinweisfenster, Menü, Untermenü, Sprechblase, laufende Aktion – liegt auf einem Stapel. Tönung der Quelle, aria-expanded, Sperre, Escape, Fokus und Lage folgen aus ihm, auch nach einem Neuaufbau.',
  create: 'AD.createPresentation(root)',
  properties: [],
  readOnly: [['stack', 'Die offenen Einträge von unten nach oben (Griffe).'], ['top', 'Der oberste Eintrag oder null.']],
  methods: [['present(kind, content, { command, sourceItem, from, shouldDismiss, dirty, wide, align })', 'Zeigt sheet, alert, menu, submenu, popover oder activity; gibt einen Griff { kind, command, el, open, result, replace(content, opts), dismiss(), on(\'dismiss\') } zurück. Die Quelle kommt über data-command bzw. sourceItem. replace gibt dem offenen Fenster neuen Inhalt ohne Gleiten; ein Fenster mit dirty ohne shouldDismiss fragt beim Schließen mit Änderungen von selbst; wide: breites Fenster; dismiss nennt reason, beim Fenster auch returnValue.'],
    ['dismiss(handle, { reason })', 'Schließt den Eintrag (ohne Griff: den obersten); reason user | app | replaced | parent.'], ['refresh()', 'Leitet Tönung, aria-expanded, Sperre und Lage neu ab (nach einem Neuaufbau geschieht es von selbst).']],
  events: [['change', 'Der Stapel hat sich geändert – { stack }.'], ['reject', 'Eine zweite laufende Aktion wurde abgelehnt (H-8) – { kind, command }.']],
  rules: [['R-1.4', 'Nur der Vordergrund reagiert'], ['R-1.8', 'VoiceOver'], ['R-3.3', 'Jede Farbe hat eine Bedeutung'], ['R-4.1', 'Menüs'], ['R-4.9', 'Menümaße'],
    ['R-4.13', 'Menüs und Sprechblasen wachsen aus der Schaltfläche'], ['R-7.3', 'Liste steht still'], ['R-8.1', 'Drehen ändert nur die Anordnung'], ['R-1.13', 'AD-Beans']],
  history: [['5.18.0', 'Einziger Weg für Menüs, Fenster, Sprechblasen und Meldungen: die alten Wege openMenu, openDialog, confirmPop, choosePop, inform und dlgDirty sind weg; Hinweise warten immer nacheinander, auch bei einem Ebenenwechsel (APD-136 Paket 1).'],
    ['5.15.0', 'Griff replace(content, opts) – neuer Inhalt im offenen Fenster ohne Gleiten, alte Hörer mit reason replaced; Fenster mit dirty ohne shouldDismiss fragen von selbst (Standardfrage am x); dismiss nennt beim Fenster returnValue; Griff el beim Fenster; wide genannt (APD-149/J-13, Stufe 1).'],
    ['5.14.0', 'Auch openMenu, openDialog, confirmPop, choosePop, inform und die Dateiauswahl der AD-Bean backup legen ihren Eintrag auf den Stapel – getönt und freigegeben wird nur dort; dazu Versionszeile mit langem Drücken, Kontextmenü nach dem Loslassen neu ausgerichtet, langes Menü rollt mit den Pfeiltasten mit (APD-149/J-10).'],
    ['5.0.0', 'Neu als AD-Bean in ui.js (APD-149): Grobentwurf V-3 mit H-1 bis H-9, Durchlass in der Kopfzeile (J-3, R-1.4); navPush und navPop leeren vorher den Stapel (J-7). Vorher Muster im Bean-Katalog als Entwurf (Sitzungen AppDesign 0002 bis 0006).']],
  howTo: '‚Mehr‘ öffnen und gleich auf ‚Ausgabe‘ oder ‚+‘ tippen – ein Tipp genügt · Ansicht im Untermenü · ‚Bearbeiten‘: Fenster, darin Hinweis, zwei Hinweise, anderes Fenster, langes Fenster, nächster Eintrag (ohne Gleiten), breites Fenster · Titel ändern und x, nach unten ziehen oder Escape – es fragt; neben das Fenster tippen schließt nicht · ‚Ausgabe › Teilen‘ · zweite Kopfzeile: Mehr links bündig mit Darstellung, Schalter und Versionszeile (lange drücken), ‚PDF‘ und Teilen · Kachel lange drücken oder wischen · Schalter ‚Eintrag ausgewählt‘ aus: Löschen gedimmt bzw. weg.',
  demo: (el, log) => presentationDemo(el, log),
});
