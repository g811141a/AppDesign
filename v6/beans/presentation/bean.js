/* ---------- AD-Bean presentation: Stapel (seit 5.0.0, APD-149, R-1.4, R-1.8, R-3.3, R-4.1, R-4.13, R-8.1, R-1.13) ---------- */

// Alles, was erscheint und wieder geht – Fenster, Hinweisfenster, Menü, Untermenü, Sprechblase, laufende Aktion –, liegt auf einem Stapel
// (arbeit/APD-149 Grobentwurf V-3.md 2.2, Muster im Bean-Katalog bis 5.0.0). Die App sagt nur present(…) und dismiss(); Tönung der Quelle
// (sourcehighlight), aria-expanded, Mehr-Icon, Sperre (R-1.4, mit Durchlass in der Kopfzeile), Escape, Fokus und Lage leitet die Bean nach jeder
// Änderung und jedem Neuaufbau selbst ab (derive). Grundsätze H-1 bis H-9: nur ein Menü bzw. eine Sprechblase (H-1), Untermenü eine Ebene (H-2),
// ein Fenster (H-3), Hinweisfenster in einer Warteschlange (H-4), Menü schließt vor Fenster und Hinweis daraus (H-5), Durchlass (H-6, APD-149/J-3),
// nur eine laufende Aktion (H-8), shouldDismiss vor jedem Schließen durch den Nutzer – Escape, Ziehen nach unten, x (H-9).
// Die Navigation (Ebenen mit ‹, navPush/navPop) ist kein Eintrag im Stapel; vor jedem Ebenenwechsel leert sie ihn (APD-149/J-7, S-17).
// ui.js legt die eine Bean für die Seite an (AD.presentation). Prüfung: tests/presentation.mjs (APD-149/S-1 bis S-19, S-24, L-1 bis L-4).
// Seit 5.18.0 (APD-136 Paket 1) ist present der einzige Weg für Menüs, Fenster, Sprechblasen und Meldungen – die alten Wege (openMenu, openDialog, confirmPop,
// choosePop, inform, dlgDirty) und ihre Sonderfälle sind weg. Getönt und freigegeben (sourcehighlight hold/release) wird nur hier. Seit 5.14.0 (APD-149/J-10) kamen die Teile, die bis 5.13.0 nur openMenu hatte: Versionszeile mit langem Drücken (R-1.6), Kontextmenü
// nach dem Loslassen neu ausrichten (R-4.2), langes Menü rollt mit den Pfeiltasten mit (R-4.7), Schalter auch im Untermenü, neue Suche der Quelle beim Drehen.
// Seit 5.15.0 (APD-149/J-13, Stufe 1, L-7, L-10 bis L-12; Prüfung APD-149/S-31 bis S-34): Griff replace(content, opts) – neuer Inhalt im offenen Fenster ohne
// Gleiten, die Abdunkelung bleibt; die Hörer des alten Inhalts bekommen dismiss mit reason 'replaced' und werden entfernt, der Griff bleibt offen, die Quelle
// folgt opts. Ein Fenster mit dirty ohne shouldDismiss fragt beim Schließen mit Änderungen von selbst (x, Escape, ⌘., Ziehen; Sprechblase am x wie der alte
// Weg). dismiss eines Fensters nennt returnValue (wie HTMLDialogElement.returnValue: 'ok' beim Häkchen, 'cancel' bei x bzw. Escape). Der Griff eines Fensters
// hat el (das Dialog-Element). wide (breites Fenster) gab es schon.
const PRESENTATION_MENUS = new Set(['menu', 'submenu']), PRESENTATION_EXPANDS = new Set(['menu', 'submenu', 'popover']);
const presentationEmit = (set, data) => set.forEach(fn => { try { fn(data); } catch (e) { console.error(e); } });
const presentationListen = set => fn => { if (typeof fn !== 'function') return () => {}; set.add(fn); return () => { set.delete(fn); }; };
// Schritt 2.2: Eine Bean, die Menüs erweitert, meldet sich hier an, presentation kennt sie nicht. Alles läuft sofort:
//   placed(el, source)  nach jedem Stellen eines Menüs
//   hidden              true, solange ein versteckter Eintrag auf langes Drücken der grauen Zeile (.note.halten) wartet
//   reveal(items)       gibt ihn frei und liefert die Einträge mit ihm
let menuExtension = null;
// Schritt 2.4: Vor einem Wechsel der Ansicht fragt der Ablauf, was offen ist. asksToLeave.get(presentation)() → true, false oder ein Versprechen darauf, wenn der Benutzer gefragt wird.
// Gefragt wird dasselbe wie beim Schließen mit x (shouldDismiss), geschlossen wird hier noch nichts. Läuft gerade eine solche Frage, ist die Antwort false
const asksToLeave = new WeakMap();
function extendMenus(extension) { menuExtension = extension; }
function createPresentation(root = document.body) {
  const stack = [], queue = [], listeners = { change: new Set(), reject: new Set() };
  let unlock = null, sheetEntry = null, focusTarget = null, acting = false;

  // Quelle über die Kennung (data-command) bzw. sourceItem – nach jedem Neuaufbau neu gesucht (APD-150)
  const sourceFinder = (command, sourceItem) => () => {
    if (sourceItem instanceof Element) return sourceItem.isConnected ? sourceItem : wiederFinden(sourceItem);
    if (typeof sourceItem === 'string' && sourceItem) return root.querySelector(sourceItem);
    return command ? root.querySelector(`[data-command="${CSS.escape(command)}"]`) : null;
  };
  const isShown = el => !!el?.isConnected && el.getClientRects().length > 0;
  const notifyChange = () => presentationEmit(listeners.change, { stack: stack.map(h => h.kind) });
  const expands = h => PRESENTATION_EXPANDS.has(h.kind);

  // Folgen aus dem Stapel: Tönung, aria-expanded, Mehr-Icon, Sperre und Lage – nach jeder Änderung und jedem Neuaufbau, beim Drehen,
  // bei neuer Größe und Tastatur
  function derive() {
    for (const h of stack) {
      const el = h.find();
      if (el !== h.source) { if (h.source) releaseSource(h); h.source = el; }
      if (!el) continue;
      highlightSource(h, el);
    }
    root.querySelectorAll('[data-ad-presentation-source][aria-expanded="true"]').forEach(x => {
      if (!stack.some(h => h.source === x && expands(h))) { x.setAttribute('aria-expanded', 'false'); toggleMore(x, false); }
    });
    // ein Menü ohne Schaltfläche schließt (R-8.1)
    for (const h of stack.filter(h => PRESENTATION_MENUS.has(h.kind) && !isShown(h.source))) remove(h, 'app');
    lockOthers();
    layout();
  }
  function highlightSource(h, el) {
    sourcehighlight.hold(el);
    el.dataset.adPresentationSource = '';
    if (PRESENTATION_MENUS.has(h.kind)) el.setAttribute('aria-haspopup', 'menu');   // R-1.8: auch eine Kachel mit Kontextmenü sagt ‚öffnet Menü‘
    if (expands(h)) el.setAttribute('aria-expanded', 'true');
    if (h.kind === 'menu') toggleMore(el, true);
  }
  function releaseSource(h) {
    const el = h.source; if (!el) return;
    // seit 5.14.0 (APD-149/J-10): hält ein anderer Eintrag dieselbe Quelle (z. B. die Abfrage beim Backup laden über der laufenden Aktion), bleibt sie getönt
    if (stack.some(o => o !== h && o.source === el)) return;
    sourcehighlight.release(el);
    if (expands(h)) el.setAttribute('aria-expanded', 'false');
    if (h.kind === 'menu') toggleMore(el, false);
  }
  // Mehr-Icon (R-4.1) nur bei Wechsel setzen – sonst meldet der MutationObserver den eigenen Tausch immer wieder
  function toggleMore(el, open) { const s = el.querySelector(':scope > svg[data-mehr]'); if (s && s.dataset.adOpen !== String(open)) { s.dataset.adOpen = String(open); mehrKippen(el, open); } }

  // Sperre bei offenem Menü (R-1.4): alles inert außer Menüs, Ebene und der Kopfzeile der Quelle ([data-ad-toolbar]) – Durchlass (H-6, APD-149/J-3, J-5)
  function lockOthers() {
    unlock?.(); unlock = null;
    if (acting) return;   // seit 5.15.0: während act eines Menüeintrags bleibt die Seite frei (choose)
    const menu = stack.find(h => h.kind === 'menu');
    if (!menu) return;
    const free = [menu.layer, ...stack.filter(h => PRESENTATION_MENUS.has(h.kind)).map(h => h.el)];
    const bar = menu.source?.closest('[data-ad-toolbar]');
    if (bar) free.push(bar);
    const path = new Set(); free.forEach(f => { for (let e = f; e && e !== menu.host.parentNode; e = e.parentElement) path.add(e); });
    const locked = [];
    path.forEach(e => { if (free.includes(e)) return; for (const c of e.children) if (!path.has(c) && !c.inert && !/^(SCRIPT|STYLE)$/.test(c.tagName)) { c.inert = true; locked.push(c); } });
    unlock = () => locked.forEach(c => { c.inert = false; });
  }
  // Lage: eine layout() für alle Arten im Stapel; Fenster und Hinweisfenster legt ui.js selbst (placeDialogs, alert), die Sprechblase legt choosePopInner
  function layout() {
    for (const h of stack) {
      if (h.kind === 'menu' && h.source) { placeAt(h.el, h.source, h.align); menuExtension?.placed(h.el, h.source); cutOut(h); }
      if (h.kind === 'submenu' && h.source) placeSubmenu(h);
    }
  }
  // Die Ebene deckt die Kopfzeile der Quelle nicht ab (H-6): ein Loch über ihr (clip-path wirkt auch auf das Antippen). Außerhalb schluckt die
  // Ebene den Klick nach dem Schließen weiter (blockingLayer, klickVerschlucken – Safari gibt ihn sonst an die Seite darunter).
  function cutOut(h) {
    const bar = h.source.closest('[data-ad-toolbar]');
    if (!bar) { h.layer.style.clipPath = ''; return; }
    const r = bar.getBoundingClientRect(), W = innerWidth, H = innerHeight;
    h.layer.style.clipPath = `polygon(evenodd, 0 0, ${W}px 0, ${W}px ${H}px, 0 ${H}px, 0 0, ${r.left}px ${r.top}px, ${r.left}px ${r.bottom}px, ${r.right}px ${r.bottom}px, ${r.right}px ${r.top}px, ${r.left}px ${r.top}px)`;
  }
  // Untermenü neben dem Menü, oben bündig mit seinem Eintrag
  function placeSubmenu(h) {
    const s = h.el, m = h.parent.el, b = h.source;
    s.style.maxHeight = ''; s.style.overflowY = '';
    const { L, R, T, B } = popoverMargins(), room = innerHeight - T - B;
    if (s.scrollHeight > room) { s.style.maxHeight = room + 'px'; s.style.overflowY = 'auto'; }
    const growing = m.getAnimations?.().length, ml = parseFloat(m.style.left), w = s.offsetWidth;
    const mr = growing ? { left: ml, right: ml + m.offsetWidth } : m.getBoundingClientRect();
    const top = growing ? parseFloat(m.style.top) + m.clientTop + b.offsetTop - m.scrollTop : b.getBoundingClientRect().top;
    s.style.left = Math.max(L, mr.left - w - 8 >= L ? mr.left - w - 8 : Math.min(mr.right + 8, innerWidth - w - R)) + 'px';
    s.style.top = Math.max(T, Math.min(top, innerHeight - s.offsetHeight - B)) + 'px';
  }

  // Menü bzw. Untermenü aus Einträgen (Befehle über commands.items bzw. fertige Einträge)
  function renderMenu(h, items) {
    const host = h.host;
    h.items = items;
    const el = h.el || document.createElement('div');
    el.className = h.kind === 'submenu' ? 'menu submenu' : 'menu' + (h.align === 'beside' ? ' kontext' : '');
    el.setAttribute('role', 'menu');
    const name = h.kind === 'submenu' ? h.label : h.source?.getAttribute('aria-label') || h.source?.textContent.trim();
    if (name) el.setAttribute('aria-label', name);
    el.innerHTML = menuHtml(items);
    el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => choose(h, items[b.dataset.i], b));
    // R-1.6 (seit 4.40.0, APD-77; im Stapel seit 5.14.0, APD-149/J-10): langes Drücken auf die graue Zeile mit der Version schaltet den Messmodus
    // bis zum Neustart frei – das Menü bleibt offen und zeigt ‚Messung starten‘ an seinem Platz; kurzes Tippen tut nichts
    if (menuExtension?.hidden) el.querySelectorAll('.note.halten').forEach(n => createLongpress(n).on('longpress', () => {   // AD-Bean longpress (APD-135/B-3.3)
      if (!menuExtension.hidden || !h.open) return;
      renderMenu(h, menuExtension.reveal(h.items));
      if (h.source) layout(o => o === h || o.parent === h);
    }));
    if (!h.el) {
      h.el = el;
      if (h.kind === 'menu') { h.layer = blockingLayer(() => requestDismiss(h)); host.append(h.layer); }
      host.append(el);
    }
  }
  // Neu füllen bei offenem Menü (revalidate): ein offenes Untermenü bleibt offen und bekommt seine neuen Einträge, Quelle ist der neue Eintrag
  // gleichen Namens; der Fokus bleibt auf dem Eintrag an derselben Stelle (APD-149/S-16)
  function rerenderMenu(h, items) {
    const a = document.activeElement, at = a?.closest?.('.menu'), place = at ? [...at.querySelectorAll('.mi')].indexOf(a) : -1;
    renderMenu(h, items);
    for (const o of stack.filter(o => o.kind === 'submenu' && o.parent === h)) {
      const i = items.findIndex(it => it && it.submenu && it.label === o.label);
      if (i < 0) { remove(o, 'parent'); continue; }
      o.find = () => h.el?.querySelector(`.mi[data-i="${i}"]`) || null;
      renderMenu(o, items[i].submenu);
    }
    if (at?.isConnected && place >= 0) focus(at.querySelectorAll('.mi')[place]);
    derive();
  }
  function choose(h, it, b) {
    if ('schalter' in it) { it.schalter = !it.schalter; b.setAttribute('aria-checked', String(it.schalter)); it.act(it.schalter); return; }   // Schalter, auch im Untermenü: das Menü bleibt offen
    if (it.submenu) {
      const open = stack.find(o => o.kind === 'submenu' && o.parent === h);
      if (open) remove(open, open.source === b ? 'user' : 'replaced', { restoreFocus: open.source === b });
      if (open?.source !== b) bean.present('submenu', it.submenu, { sourceItem: b, label: it.label });
      return;
    }
    // Auswahl: der Befehl läuft, solange das Menü noch offen ist – ein Fenster, Hinweis oder eine Abfrage daraus schließt es (H-5, reason
    // 'replaced') und übernimmt seine Quelle; zeigt der Befehl nichts, schließt das Menü danach (reason 'user', Fokus zurück).
    // seit 5.15.0 (APD-149/J-13): während act ist die Seite frei, damit der Befehl den Fokus setzen kann (z. B. ‚Suchen‘ ins Suchfeld, fertige Einträge
    // anderer Beans); der Fokus geht danach nur zurück auf die Schaltfläche, wenn act ihn nicht woandershin gesetzt hat
    unlock?.(); unlock = null; acting = true;
    const vorher = document.activeElement;
    try { it.act(); } finally {
      acting = false;
      const m = stack.find(o => o.kind === 'menu'), jetzt = document.activeElement;
      const woanders = jetzt !== vorher && jetzt !== document.body && !stack.some(o => PRESENTATION_MENUS.has(o.kind) && o.el?.contains(jetzt));
      if (m) remove(m, 'user', { restoreFocus: !woanders }); else lockOthers();
    }
  }
  // R-4.7: Tasten für das oberste Menü (über den Tastenstapel von ui.js)
  function keys(e) {
    const h = [...stack].reverse().find(o => PRESENTATION_MENUS.has(o.kind)); if (!h) return;
    if (istAbbruch(e)) { verbrauchen(e); requestDismiss(h); return; }
    const mis = [...h.el.querySelectorAll('.mi:not(:disabled)')]; if (!mis.length) return;
    const i = mis.indexOf(document.activeElement), k = e.key;
    const go = j => {
      verbrauchen(e);
      const m = mis[(j + mis.length) % mis.length], l = h.el;
      focus(m);
      // R-4.7 (seit 5.14.0 auch im Stapel, APD-149/J-10, S-24): ein langes Menü rollt mit – der gewählte Eintrag ist immer ganz sichtbar
      if (m.offsetTop < l.scrollTop) l.scrollTop = m.offsetTop;
      else if (m.offsetTop + m.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = m.offsetTop + m.offsetHeight - l.clientHeight;
    };
    if (k === 'ArrowDown' || (k === 'Tab' && !e.shiftKey)) return go(i + 1);
    if (k === 'ArrowUp' || (k === 'Tab' && e.shiftKey)) return go(i < 0 ? -1 : i - 1);
    if (k === 'Home') return go(0);
    if (k === 'End') return go(-1);
    if (k === 'ArrowLeft' && h.kind === 'submenu') { verbrauchen(e); remove(h, 'user', { restoreFocus: true }); return; }
    if (i >= 0 && ((k === 'ArrowRight' && mis[i].getAttribute('aria-haspopup')) || k === 'Enter' || k === ' ')) { verbrauchen(e); mis[i].click(); }
  }

  // Schließen durch den Nutzer (daneben tippen beim Menü, Escape, x, Ziehen nach unten): vorher shouldDismiss (H-9)
  // seit 5.15.0 (APD-149/J-13): ohne Rückfrage (shouldDismiss gibt gleich true, z. B. die Standardfrage ohne Änderungen) schließt es sofort – das Ziehen
  // nach unten (releaseSheet) fährt das Blatt sonst noch einmal hoch, bevor es zugeht (APD-127/B-1)
  async function requestDismiss(h) {
    if (!h.open || h.asking) return false;
    if (h.shouldDismiss) {
      h.asking = true;
      let ok = false;
      try { ok = h.shouldDismiss(); if (ok && typeof ok.then === 'function') ok = await ok; } finally { h.asking = false; }
      if (!ok || !h.open) return false;
    }
    remove(h, 'user', { restoreFocus: true });
    return true;
  }
  function askToLeave(asked = stack.filter(h => h.shouldDismiss).reverse()) {
    const [h, ...rest] = asked; if (!h) return true; if (h.asking) return false; if (!h.open) return askToLeave(rest);
    const answer = ok => Boolean(ok || !h.open) && askToLeave(rest), end = () => { h.asking = false; }; h.asking = true; let ok; try { ok = h.shouldDismiss(); } catch (e) { end(); throw e; }
    if (typeof ok?.then === 'function') return Promise.resolve(ok).finally(end).then(answer); end(); return answer(ok);
  }
  function remove(h, reason, { restoreFocus = false } = {}) {
    if (!h.open) { const q = queue.findIndex(x => x[0] === h); if (q >= 0) queue.splice(q, 1); return; }
    for (const o of stack.filter(o => o.parent === h)) remove(o, 'parent');
    h.open = false;
    stack.splice(stack.indexOf(h), 1);
    if (PRESENTATION_MENUS.has(h.kind)) {
      if (h.el.isConnected) schrumpfen(h.el, h.source);
      h.el.remove(); h.layer?.remove();
      tastenStapel.splice(tastenStapel.indexOf(keys) >>> 0, stack.some(o => PRESENTATION_MENUS.has(o.kind)) ? 0 : 1);
      document.querySelectorAll('.side-list[data-padded]').forEach(l => { l.style.paddingBottom = ''; delete l.dataset.padded; });
    }
    if (h.kind === 'popover' && h.pop?.isConnected) h.closePop?.(null);   // seit 5.14.0 schließt choosePopInner sie selbst (bis 5.13.0 über ein nachgebildetes Esc)
    // R-1.8: nach Fenster und Hinweisfenster zurück auf die Quelle – nach dem Fokus von ui.js (dessen close-Hörer läuft zuerst)
    // seit 5.15.0 (APD-149/J-13): die Quelle wird erst beim Zurückgeben gesucht – baut die App in ihrem Hörer dismiss neu auf (z. B. render), bekommt die neue
    // Schaltfläche den Fokus (bis 5.14.0 die beim Schließen gefundene, dann schon ersetzte)
    if ((h.kind === 'sheet' || h.kind === 'alert') && reason !== 'replaced') focusTarget = h;
    // seit 5.15.0 (APD-149/J-13): schließt der Stapel das Fenster selbst (x, Escape, dismiss der App), gibt er die Seite gleich frei – das close-Ereignis kommt
    // erst später, die App baut aber schon in ihrem Hörer dismiss neu auf; wie beim Häkchen (und bis 5.14.0 bei dlg.onclose) zuerst Rollstand und oberste Zeile
    // zurück, dann der Neuaufbau (R-7.3)
    if (h.kind === 'sheet') { sheetEntry = null; if (reason !== 'replaced' && dlg.open && !h.closed) { dlg.close('cancel'); unlockPage(); } }
    if (h.kind === 'alert' && !h.closed) presenters.get('alert').close();
    releaseSource(h);
    lockOthers();
    // seit 5.15.0 (L-11): beim Fenster auch returnValue ('ok' beim Häkchen, 'cancel' bei x, Escape und dismiss der App, '' beim Ersetzen)
    presentationEmit(h.listeners.dismiss, h.kind === 'sheet' ? { reason, kind: h.kind, returnValue: dlg.returnValue } : { reason, kind: h.kind });
    if (restoreFocus && PRESENTATION_MENUS.has(h.kind)) fokusZurueck(h.source && liveAnchor(h.source), h.host);
    if (h.kind === 'alert' && queue.length) { const [q, content, opts] = queue.shift(); show(q, content, opts); }
    notifyChange();
  }

  // seit 5.15.0 (L-10): die Standardfrage eines Fensters mit dirty ohne shouldDismiss – mit Änderungen als Sprechblase am x
  const askDiscard = h => () => !h.dirty?.() || bean.present('popover', { message: 'Die Änderungen in diesem Fenster gehen verloren.',
    buttons: [{ label: 'Änderungen verwerfen', cls: 'danger', value: true }, { label: 'Weiter bearbeiten', value: false }] }, { sourceItem: dlg.querySelector('.dlg-head .hl button:not([hidden])') || dlg.querySelector('#dlgX') }).result.then(v => v === true);
  // Angaben eines Fensters, die replace neu setzt (seit 5.15.0, L-7): Befehl, Quelle, dirty, shouldDismiss bzw. die Standardfrage
  function takeSheetOptions(h, opts) {
    h.command = opts.command || '';
    h.find = opts.from ? (f => () => f())(opts.from.find) : sourceFinder(opts.command, opts.sourceItem);
    h.dirty = opts.dirty || null;
    h.revealSel = typeof opts.sourceItem === 'string' ? opts.sourceItem : '';   // seit 5.15.0: Zeile zum Hervorheben nach dem Schließen (R-7.3)
    h.shouldDismiss = opts.shouldDismiss || (h.dirty ? askDiscard(h) : null);
  }
  // seit 5.15.0 (L-7): neuer Inhalt im offenen Fenster – ohne Gleiten, die Abdunkelung bleibt, der Inhalt beginnt oben (openDialogInner bei offenem Fenster)
  function replaceSheet(h, content, opts = {}) {
    if (h.kind !== 'sheet' || !h.open || sheetEntry !== h) { console.error('presentation: replace nur für das offene Fenster des Stapels'); return h; }
    const before = h.listeners.dismiss;
    h.listeners.dismiss = new Set();
    presentationEmit(before, { reason: 'replaced', kind: h.kind, returnValue: dlg.returnValue });
    takeSheetOptions(h, opts);
    if ('wide' in opts) h.wide = !!opts.wide;
    openDialogInner(content, h.wide);
    wireSheet(h);
    derive();
    notifyChange();
    return h;
  }
  // x, Escape und ⌘. (ui.js drückt dann x) und Ziehen mit Änderungen fragen über shouldDismiss; sheetDirty für das Häkchen (refreshOk) und das zähe Ziehen
  function wireSheet(h) {
    sheetDirty = h.dirty;
    sheetRevealSel = h.revealSel;
    endReveal();   // APD-23: eine laufende Hervorhebung endet, sobald das nächste Fenster aufgeht
    const x = dlg.querySelector('#dlgX');
    if (x) x.onclick = () => requestDismiss(h);
  }
  function createHandle(kind, opts) {
    const h = { kind, command: opts.command || '', open: false, queued: false, source: null, el: null, layer: null, parent: null,
      align: opts.align || 'right', label: opts.label || '', shouldDismiss: opts.shouldDismiss || null, listeners: { dismiss: new Set() },
      wide: !!opts.wide,
      dismiss: () => remove(h, 'app'), on: (name, fn) => name === 'dismiss' ? presentationListen(h.listeners.dismiss)(fn) : () => {},
      replace: (content, o) => replaceSheet(h, content, o) };   // seit 5.15.0 (L-7)
    h.find = sourceFinder(opts.command, opts.sourceItem);
    if (kind === 'sheet') takeSheetOptions(h, opts);
    return h;
  }
  // Hinweisfenster zeigen (die Bean, die sich dafür angemeldet hat, kinds.js); erfüllt, wenn es zu ist
  const showAlert = (h, content) => presenters.get('alert').show(content)
    .then(() => { h.closed = true; if (h.open) remove(h, 'user'); });
  function show(h, content, opts) {
    h.open = true; h.queued = false;
    stack.push(h);
    h.source = h.find();
    if (h.kind === 'menu' || h.kind === 'submenu') {
      const a = h.find();
      h.host = (h.kind === 'submenu' ? h.parent.host : a?.closest('dialog')) || document.body;
      const cmds = opts.commands || null, place = h.align === 'beside' ? 'context' : 'menu';
      if (typeof content === 'string' && !cmds) console.error(`presentation: Menü ‚${content}‘ ohne commands`);
      if (typeof content === 'string' && cmds) { h.commands = cmds; h.rerender = () => rerenderMenu(h, cmds.items(content, { place })); }
      renderMenu(h, typeof content === 'string' ? (cmds ? cmds.items(content, { place }) : []) : content);
      if (a && h.kind === 'menu') { placeAt(h.el, a, h.align); menuExtension?.placed(h.el, a); wachsen(h.el, a); }   // R-4.13: wächst aus der Schaltfläche bzw. der Kachel (Kontextmenü)
      if (a && h.kind === 'submenu') { placeSubmenu(h); wachsen(h.el, a); }   // R-4.13: wächst aus seinem Menüpunkt
      if (!tastenStapel.includes(keys)) tastenStapel.push(keys);
      focus(h.el.querySelector('.mi:not(:disabled)'));   // V5: Fokus auf den ersten wählbaren Eintrag
      // R-4.2 (seit 4.11.0, im Stapel seit 5.14.0, APD-149/J-10): Kontextmenü (lange drücken) – nach dem Loslassen noch einmal ausrichten; erst
      // dann lässt iOS die Liste sicher rücken
      if (h.kind === 'menu' && h.align === 'beside') {
        const again = () => { document.removeEventListener('pointerup', again, true); document.removeEventListener('touchend', again, true); replaceSoon(); };
        document.addEventListener('pointerup', again, true);
        document.addEventListener('touchend', again, true);
      }
    } else if (h.kind === 'popover') {
      // ohne Quelle bzw. mit einer, die nicht zu sehen ist, steht sie mittig
      const r = choosePopInner(h.find(), content.message, content.buttons || [{ label: 'Ok', value: true }], { feld: content.feld || null });
      h.closePop = r.zu;
      h.result = r.then(v => { if (h.open) remove(h, 'user'); return v; });
      h.pop = [...document.querySelectorAll('.pop')].at(-1);
    } else if (h.kind === 'sheet') {
      sheetEntry = h;
      // H-3 mit Gleiten: das alte Fenster gleitet als Abbild hinaus, das neue gleitet wie beim Öffnen herein; die Abdunkelung bleibt
      const replaced = dlg.open;
      if (replaced) createSheetGhost();
      openDialogInner(content, !!opts.wide);
      if (replaced && dlg.open) dlg.animate(bewegungRuhig() ? [{ opacity: 0 }, { opacity: 1 }] : [{ translate: `0 ${Math.round(sheetClosedOffset())}px` }, { translate: '0 0' }],
        bewegungRuhig() ? { duration: 200, easing: 'ease-out' } : { duration: GLEIT_AUF_MS, easing: GLEIT_FEDER });
      wireSheet(h);
      h.el = dlg;   // seit 5.15.0 (L-12): der Griff nennt das Dialog-Element
    } else if (h.kind === 'alert') {
      const shown = showAlert(h, content);
      if (h.settle) shown.then(h.settle); else h.result = shown;
    } else if (h.kind === 'activity') {
      h.result = Promise.resolve().then(content).finally(() => { if (h.open) remove(h, 'app'); });
    }
    derive();
    notifyChange();
    return h;
  }

  const bean = {
    get stack() { return [...stack]; },
    get top() { return stack.at(-1) || null; },
    present(kind, content, opts = {}) {
      if (!PRESENTATION_KINDS.includes(kind)) { console.error(`presentation: unbekannte Art ‚${kind}‘`); return null; }
      if (kind === 'alert' && !presenters.has(kind)) { console.error(`presentation: für die Art ‚${kind}‘ ist keine Bean angemeldet`); return null; }
      const top = stack.at(-1);
      if (kind === 'submenu' && top?.kind !== 'menu') { console.error('presentation: ein Untermenü nur aus einem Menü (H-2)'); return null; }
      if (kind === 'activity' && stack.some(h => h.kind === 'activity')) { presentationEmit(listeners.reject, { kind, command: opts.command || '' }); return null; }   // H-8
      const h = createHandle(kind, opts);
      if (kind === 'submenu') { h.parent = top; h.host = top.host; }
      // H-5: aus einem offenen Menü übernimmt alles außer einem Untermenü bzw. Menü die Quelle des Menüs; Menüs schließen (replaced)
      const menu = stack.find(o => o.kind === 'menu');
      if (menu && kind !== 'submenu') {
        if (kind !== 'menu') { const f = menu.find; h.find = () => f(); h.command ||= menu.command; }
        remove(menu, 'replaced');
      }
      if (opts.from) { const f = opts.from.find; h.find = () => f(); }
      if (kind === 'popover') for (const o of stack.filter(o => o.kind === 'popover')) remove(o, 'replaced');   // H-1
      if (kind === 'sheet') { const old = stack.find(o => o.kind === 'sheet'); if (old) remove(old, 'replaced'); }   // H-3
      if (kind === 'alert' && stack.some(o => o.kind === 'alert')) {   // H-4
        h.queued = true; h.result = new Promise(r => { h.settle = r; }); queue.push([h, content, opts]); notifyChange(); return h;
      }
      return show(h, content, opts);
    },
    dismiss(handle = stack.at(-1), { reason = 'app' } = {}) { if (handle) remove(handle, reason, { restoreFocus: reason === 'user' }); },
    refresh() { derive(); },
    on(name, fn) { const s = listeners[name]; return s ? presentationListen(s)(fn) : () => {}; },
  };
  asksToLeave.set(bean, () => askToLeave());
  new MutationObserver(() => { if (stack.length) derive(); }).observe(root, { childList: true, subtree: true });
  // seit 5.15.0 (APD-149/J-13, Designrichtlinie 13 ‚Am oberen Rand kein Klick‘, APD-118/X-1, X-2): im Loch der Ebene (Kopfzeile der Quelle, H-6) schließt
  // ein Tipp auf die Schaltfläche des Menüs bzw. auf eine freie Stelle der Kopfzeile wie auf der Ebene schon beim Loslassen – am oberen Rand schickt Safari
  // keinen click; der Klick danach entfällt (klickVerschlucken), sonst öffnete er das Menü wieder. Eine andere Schaltfläche der Kopfzeile öffnet ihr Menü
  // wie bisher über den Klick (Durchlass). Seit 5.16.1 (APD-118/X-8): bleibt dieser Klick aus (oberer Rand) oder lässt er das Menü offen, schließt es nach
  // BAR_CLICK_WAIT_MS; der Fokus geht nur dann auf die Quelle zurück, wenn ihn kein anderes Element bekommen hat (z. B. ein Suchfeld der Kopfzeile)
  const BAR_CLICK_WAIT_MS = 100;
  const closeWithoutClick = h => {
    if (!h.open) return;
    const a = document.activeElement;
    remove(h, 'user', { restoreFocus: !a || a === document.body || a === h.source || h.el.contains(a) });
  };
  let lochTipp = null;
  addEventListener('pointerdown', e => {
    lochTipp = null;
    const h = stack.find(o => o.kind === 'menu' && o.layer);
    const bar = h?.source?.closest('[data-ad-toolbar]');
    if (!bar || !e.isPrimary || e.button > 0 || !bar.contains(e.target)) return;
    const k = e.target.closest('button, a, input');
    lochTipp = { h, id: e.pointerId, x: e.clientX, y: e.clientY, other: !!k && k !== h.source };
  }, true);
  addEventListener('pointercancel', () => { lochTipp = null; }, true);
  addEventListener('pointerup', e => {
    const t = lochTipp; lochTipp = null;
    if (!t || t.id !== e.pointerId || !t.h.open || Math.hypot(e.clientX - t.x, e.clientY - t.y) > SCHICHT_WEG) return;
    if (t.other) { setTimeout(closeWithoutClick, BAR_CLICK_WAIT_MS, t.h); return; }
    klickVerschlucken(e.clientX, e.clientY);
    remove(t.h, 'user', { restoreFocus: true });
  }, true);
  floating.add(() => { if (stack.length) derive(); });   // Drehen, Größe, Tastatur (R-8.1); mit neuer Suche der Quelle
  // Fenster: neben das Fenster tippen schließt nicht (wie am iPad und bei Apple – Schließen über x, Escape und Ziehen nach unten). Schließt ui.js
  // es selbst (Häkchen, Ziehen), ist es zu (reason 'user'). Escape geht an das oberste (Grobentwurf 2.2): beim Fenster über shouldDismiss
  dlg.addEventListener('cancel', e => { if (!sheetEntry) return; e.preventDefault(); if (stack.at(-1) === sheetEntry) requestDismiss(sheetEntry); });
  dlg.addEventListener('close', () => {
    const h = sheetEntry; if (!h?.open) return;
    h.closed = true; remove(h, 'user');
  });
  for (const d of [dlg, msg]) d.addEventListener('close', () => { const z = focusTarget?.find(); focusTarget = null; if (z) focus(z); });
  (root === document.body ? document.documentElement : root).dataset.adBean = 'presentation';
  return bean;
}
const presentation = createPresentation(document.body);
// APD-149/J-7 (S-17): vor jedem Ebenenwechsel der Navigation (navPush, navPop) ist der Stapel leer – von oben nach unten geschlossen (reason 'app').
// Ein Hinweis, der noch wartet, geht nicht verloren: er erscheint, sobald der offene zu ist (H-4, APD-136/Y-14)
function dismissPresented() { for (const h of [...presentation.stack].reverse()) presentation.dismiss(h); }

