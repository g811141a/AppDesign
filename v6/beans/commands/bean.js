/* ---------- AD-Bean commands: Befehle (seit 5.0.0, APD-149, R-3.8, R-4.1, R-4.10, R-4.12, R-7.8, R-1.13) ---------- */

// Die App beschreibt Befehle – was es gibt und wann es möglich ist –, nicht die Schaltflächen (Grobentwurf 2.1; Vorbild UIAction/UICommand,
// validate, UIMenu). Derselbe Befehl erscheint je Ort anders (H-7): im Menü gedimmt, im Kontextmenü und beim Wischen fehlt er, zerstörend
// steht er rot zuletzt. Menüs der Kopfzeile erscheinen über die Bean presentation. Prüfung: tests/presentation.mjs (APD-149/S-14, L-1 bis L-3).
// Seit 5.15.0 (APD-149/J-13, Stufe 1, L-1 bis L-6; Prüfung APD-149/S-26 bis S-30): Untertitel (subtitle am Befehl oder aus validate, nur im Menü – Vorbild
// UIMenuElement.subtitle), Einträge anderer Beans in einer Menügruppe ({ items: (ctx, place) => [...] } – fertige Einträge, auch die
// graue Zeile ['line', { note }]), Kopfzeile mit Gruppe in einer Kapsel (.grp, Vorbild UIBarButtonItemGroup), Name als Text (title), blau gefüllt
// (prominent, Vorbild UIBarButtonItem.Style.prominent), Kennung (id) und Ausrichtung des Menüs (align); nach revalidate bleibt der Fokus.
function createCommands({ presentation = null, context = {} } = {}) {
  const commandMap = new Map(), menuMap = new Map(), listeners = { change: new Set(), execute: new Set() }, toolbars = new Set();
  const p = presentation || pagePresentation();
  // Darstellung je Ort (H-7): Menü gedimmt, Kontextmenü und Wischen ohne den Befehl; zerstörend rot und zuletzt
  function itemFor(id, place, ctx) {
    const c = commandMap.get(id); if (!c) { console.error(`commands: unbekannter Befehl ‚${id}‘`); return null; }
    const v = bean.validate(id, ctx);
    if (v.hidden || (!v.enabled && place !== 'menu')) return null;
    const it = { icon: c.icon, label: v.label, act: o => bean.execute(id, o?.sourceView ? { ...ctx, sourceView: o.sourceView } : ctx) };   // Wischen: Kapsel als Quelle
    if (c.role === 'destructive') it.red = true;
    if (!v.enabled) it.disabled = true;
    if (v.state != null) it.tick = v.state === 'on';
    if (place === 'swipe') it.shortTitle = c.shortTitle || c.label;
    if (place === 'menu' && v.subtitle) it.sub = v.subtitle;   // seit 5.15.0 (L-1): grau unter dem Namen, nur im Menü
    return it;
  }
  // seit 5.15.0 (L-2, L-3): ein Lieferant { items } gibt fertige Einträge anderer Beans (backup.menuItems, appearance.menuItem …) bzw. die graue Zeile
  const supplied = (x, place, ctx) => { const r = x.items(ctx, place); return Array.isArray(r) ? r.filter(Boolean) : []; };
  const isSupplier = x => !!x && typeof x === 'object' && typeof x.items === 'function';
  function groupItems(g, place, ctx) {
    if (typeof g === 'string') return [itemFor(g, place, ctx)].filter(Boolean);
    if (isSupplier(g)) return supplied(g, place, ctx);
    if (Array.isArray(g)) return g.flatMap(x => isSupplier(x) ? supplied(x, place, ctx) : [itemFor(x, place, ctx)]).filter(Boolean);
    if (g?.children) {   // Untermenü, eine Ebene (H-2); singleSelection: Häkchen am gewählten, sein Name rechts
      const children = g.children.map(x => itemFor(x, place, ctx)).filter(Boolean);
      if (!children.length) return [];
      const selected = g.singleSelection ? children.find(k => k.tick) : null;
      return place === 'menu' ? [{ icon: g.icon, label: g.title, value: selected?.label || '', submenu: children }] : children;
    }
    return [];
  }
  const bean = {
    context,
    presentation: p,
    get ids() { return [...commandMap.keys()]; },
    add(c) {
      if (!c?.id || commandMap.has(c.id)) { console.error(`commands: Kennung ‚${c?.id}‘ fehlt oder kommt doppelt vor`); return bean; }
      commandMap.set(c.id, c); return bean;
    },
    menu(id, children, { label = '', icon = 'ellipsis' } = {}) { menuMap.set(id, { children, label, icon }); return bean; },
    validate(id, ctx = bean.context) {
      const c = commandMap.get(id);
      if (!c) return { enabled: false, hidden: true, state: null, label: id };
      return { enabled: true, hidden: false, state: null, label: c.label, subtitle: c.subtitle || '', ...(c.validate?.(ctx) || {}) };
    },
    execute(id, ctx = bean.context) {
      const c = commandMap.get(id), v = bean.validate(id, ctx);
      if (!c || !v.enabled || v.hidden) return false;
      presentationEmit(listeners.execute, { id });
      c.execute?.(ctx);
      return true;
    },
    // Neu fragen: Kopfzeilen neu zeichnen, offene Menüs neu füllen (ein offenes Untermenü bleibt offen, APD-149/S-16)
    revalidate(id = null) {
      toolbars.forEach(z => z());
      for (const h of p.stack) if (h.kind === 'menu' && h.commands === bean) h.rerender?.();
      presentationEmit(listeners.change, { id });
    },
    // Einträge eines Menüs; place: menu | context | swipe (H-7); Gruppen durch Abstand getrennt, Zerstörendes zuletzt.
    // Seit 5.15.0 (S-27): nach einer Gruppe, die mit einem Strich bzw. Abstand endet (z. B. ‚Suchen‘ mit Strich), kommt kein zusätzlicher Abstand
    items(menuId, { place = 'menu', ctx = bean.context } = {}) {
      const m = menuMap.get(menuId); if (!m) { console.error(`commands: unbekanntes Menü ‚${menuId}‘`); return []; }
      let groups = m.children.map(g => groupItems(g, place, ctx)).filter(g => g.length);
      if (place !== 'menu') { const red = groups.flat().filter(x => x.red); groups = [...groups.map(g => g.filter(x => !x.red)).filter(g => g.length), ...(red.length ? [red] : [])]; }
      return groups.flatMap((g, i) => i && !['sep', 'line'].includes(groups[i - 1].at(-1)) ? ['sep', ...g] : g);
    },
    // Kopfzeile aus Befehlen und Menüs (Grobentwurf 4): Tippen auf ein Menü öffnet bzw. schließt es, auf einen Befehl führt ihn aus – bei offenem
    // Menü schon beim ersten Tipp, das Menü geht dabei zu (Durchlass H-6, APD-149/J-3, R-1.4).
    // Seit 5.15.0 (APD-149/J-13, L-4 bis L-6): ein Eintrag ist eine Kennung, ein Feld (Gruppe in einer Kapsel <span class="grp">, ihre Schaltflächen ohne .round
    // – ebenso, wenn element selbst die Kapsel ist) oder { command, id, title, prominent, align }: title – Icon und Name als Text (Klasse txt; true: shortTitle
    // bzw. Name), prominent – blau gefüllt (Klasse fill), id – Kennung der Schaltfläche, align – Ausrichtung des Menüs ('left' links bündig, sonst rechts).
    // Nach einem Neuaufbau (revalidate) behält die Schaltfläche mit dem Fokus ihn.
    toolbar(element, entries, { label = 'Kopfzeile' } = {}) {
      const aligns = new Map();
      const button = (e, inCapsule) => {
        const o = typeof e === 'string' ? { command: e } : e && typeof e === 'object' && !Array.isArray(e) ? e : null;
        const id = o?.command; if (!id) return '';
        const m = menuMap.get(id), c = commandMap.get(id), v = m ? { enabled: true } : bean.validate(id);
        if (!m && (!c || v.hidden)) return '';
        const name = m ? m.label : v.label, text = o.title === true ? c?.shortTitle || name : o.title || '';
        if (m && o.align) aligns.set(id, o.align);
        const cls = [inCapsule ? '' : 'round', text ? 'txt' : '', o.prominent ? 'fill' : ''].filter(Boolean).join(' ');
        return `<button type="button"${cls ? ` class="${cls}"` : ''}${o.id ? ` id="${esc(o.id)}"` : ''} data-command="${esc(id)}"${text ? '' : ` aria-label="${esc(name)}"`}${
          m ? ' aria-haspopup="menu" aria-expanded="false"' : ''}${v.enabled ? '' : ' disabled'}>${ic(m ? m.icon : c.icon)}${text ? esc(text) : ''}</button>`;
      };
      const draw = () => {
        if (!element.isConnected) { toolbars.delete(draw); return; }
        const a = document.activeElement, keep = a && element.contains(a) ? (a.id ? '#' + CSS.escape(a.id) : a.dataset?.command ? `[data-command="${CSS.escape(a.dataset.command)}"]` : '') : '';
        const capsule = element.classList.contains('grp');
        element.classList.add('ad-commands-toolbar');
        element.dataset.adToolbar = '';
        element.dataset.adBean = 'commands';
        element.setAttribute('role', 'toolbar');
        element.setAttribute('aria-label', label);
        aligns.clear();
        element.innerHTML = entries.map(e => {
          if (!Array.isArray(e)) return button(e, capsule);
          const inner = e.map(x => button(x, true)).join('');
          return inner ? `<span class="grp">${inner}</span>` : '';
        }).join('');
        element.querySelectorAll('[data-command]').forEach(b => b.onclick = () => {
          const id = b.dataset.command, open = p.stack.find(h => h.kind === 'menu');
          if (menuMap.has(id)) {
            if (open && open.command === id) { p.dismiss(open, { reason: 'user' }); return; }   // eigene Schaltfläche: schließt
            p.present('menu', id, { command: id, commands: bean, align: aligns.get(id) || 'right' });   // H-1: ein anderes Menü ersetzt das offene
            return;
          }
          if (open) p.dismiss(open, { reason: 'replaced' });   // J-3: Menü zu, Befehl wirkt beim ersten Tipp
          bean.execute(id);
        });
        if (keep) { const n = element.querySelector(keep); if (n && !n.disabled) focus(n); }   // seit 5.15.0 (S-28): der Fokus bleibt
        p.refresh();
      };
      toolbars.add(draw);
      draw();
      return () => toolbars.delete(draw);
    },
    on(name, fn) { const s = listeners[name]; return s ? presentationListen(s)(fn) : () => {}; },
  };
  return bean;
}
// der Stapel der Seite, wenn die App keinen eigenen übergibt (der Parameter presentation von createCommands verdeckt den Namen)
function pagePresentation() { return presentation; }

