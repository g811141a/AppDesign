/* ---------- Aufgabe views: Liste, Inhalt und Menüs aus der Beschreibung (Zentralkern-Architektur 5.2, 8.2, 8.14 und 9.7) ---------- */

// Nennt die App sidebarlist in uses, zeichnet der Ablauf ihre Seiten selbst und gibt sie der Navigation (flow.views). Ohne sidebarlist zeichnet die App, was sie in einer eigenen Aufgabe angibt
//   Liste     Titel, Anzahl, ‚plus‘ und Mehr, Zeilen nach Titel sortiert, mit list.detail der App · searchfield: Suche in allen · recentlydeleted: ‚Zuletzt gelöscht‘ · backup: Kachel
//   Inhalt    Titel, list.detail und die Zeilen aus detail.sections der App, [{ items, row: Untereintrag → { title, value } }]. Antippen öffnet das Fenster (form.js), langes Drücken oder Rechtsklick ein Menü: bearbeiten und löschen
//   Mehr      in der Liste auch ‚Über diese App‘ · Suchen, Anlegen, Bearbeiten, die Befehle der App, Löschen · quicklook mit output der App: Teilen. output(Eintrag, Hilfen) → { name, html }, html steht unter .rt
// Hilfen für die Funktionen der App: { text, language, esc }. Was eine Zeile zeigt, ist Text, kein HTML.
// Gesucht wird im Titel und in Textfeldern der Untereinträge, soweit ihre Zeile sie zeigt, ohne Untereinträge in den Textfeldern des Eintrags. So stimmt ‚1 von N‘ mit dem überein, was gelb ist.
// Steht der Begriff nur im Titel, bleiben alle Zeilen stehen, sonst nur die mit Treffer
// Die Wörter hier gehören AppDesign, was vom Geschlecht eines Worts abhängt, kommt aus den Formen in texts/<Sprache>.json (texts.js)
const VIEW_BEANS = ['splitview', 'navigationbar', 'commands', 'validation', 'autosave'], ROW_NAMES = ['title', 'value'];
const viewsStop = new WeakMap();
// Die Zeilen eines Eintrags, [{ item, title, value }]. Ohne detail zeigt jede den Namen des Untereintrags
function rowsOfEntry({ text, language, description }, entry) {
  const { model: { items: sub } } = description, rowOf = (row, item) => { const r = row(item), wrong = Object.keys(r).find(k => !ROW_NAMES.includes(k)); if (wrong) throw new Error(`detail.sections, row: ${notThere(wrong, ROW_NAMES)}`); return { title: String(r.title ?? ''), value: 'value' in r ? String(r.value ?? '') : null }; };
  const sections = description.detail?.sections?.(entry, { text, language, esc }) ?? (sub ? [{ items: entry.items, row: item => ({ title: titleOf(item, sub) }) }] : []);
  return sections.flatMap(({ items, row }) => items.map(item => ({ item, ...rowOf(row, item) })));
}
// So heißt ein Untereintrag in seinem Fenster und in der Frage vor dem Löschen: wie in seiner Zeile, ohne Titel sein Wort
const itemTitle = (flow, entry, item) => rowsOfEntry(flow, entry).find(r => r.item.id === item.id)?.title || flow.text(flow.description.model.items.entry, { form: 'one' });
// Der Name eines Eintrags: das Feld title, sonst das erste. Was ein altes Backup als Zahl mitbringt, ist hier Text
const titleField = ({ fields }) => Object.hasOwn(fields, 'title') ? 'title' : Object.keys(fields)[0], titleOf = (part, model) => String(part?.[titleField(model)] ?? '');
flowTasks.push({
  id: 'views',
  start(flow) {
    const { description, app, beans } = flow, { model } = description, { data } = app, has = id => beans.includes(id); if (!description.uses.includes('sidebarlist')) return;
    const missing = VIEW_BEANS.filter(id => !has(id)); if (missing.length) throw new Error(`‚sidebarlist‘ braucht in uses auch ${missing.map(id => `‚${id}‘`).join(', ')}`);
    const side = document.getElementById('side'), content = document.getElementById('app'), split = flow.container.get('splitview'), group = flow.container.open(), { create } = group, offs = [];
    const nav = () => app.navigation, name = document.title, sub = model.items, tools = { text: flow.text, language: flow.language, esc }, word = (form, { entry } = model) => flow.text(entry, { form }), nounOf = n => word(n === 1 ? 'one' : 'other');
    const detailOf = entry => description.list?.detail?.(entry, tools) ?? '', title = entry => titleOf(entry, model), sorted = () => [...data.entries].sort((a, b) => title(a).localeCompare(title(b), flow.language));
    const current = () => data.get(nav()?.current ?? '') ?? null, inList = () => split.isCollapsed && split.topColumn === 'primary', redraw = () => nav()?.draw();

    const rowsOf = entry => rowsOfEntry(flow, entry);
    const textFields = ({ fields }) => Object.keys(fields).filter(f => ['text', 'textview'].includes(fields[f].type)), isSearched = (shown, item) => Boolean(shown) && textFields(sub).some(f => item[f] === shown);

    // Suche: im Eintrag mit Pfeilen, in der Liste ohne. Ein Begriff gilt für beide, sind beide offen (15.4)
    const searched = { entries: entry => sub ? [{ item: null, title: title(entry) }, ...rowsOf(entry)] : [entry], fields: (_, x) => sub ? x.item === null ? [x.title] : [x.title, x.value].filter(v => isSearched(v, x.item)) : textFields(model).map(f => x[f] ?? ''), scope: 'entry' };
    const itemSearch = has('searchfield') ? create('searchfield', { element: content, ...searched, hits: () => [...content.querySelectorAll('#rolle mark')], row: '.irow', sourceItem: '#mainMore', available: () => Boolean(current()) && !nav().view.deleted && !inList() }) : null;
    const listSearch = has('searchfield') ? create('searchfield', { element: side, ...searched, linkedSearchfield: itemSearch, available: () => data.entries.length > 0 && !nav().view.deleted, placeholder: 'In allen suchen', navigator: false, prefix: 'l', sourceItem: '#sideMore', scrollView: null,
      announcement: () => side.querySelector('.side-row') ? side.querySelector('.side-head small').textContent : 'Keine Treffer' }) : null;
    for (const event of ['input', 'present', 'dismiss']) { offs.push(itemSearch?.on(event, redraw), listSearch?.on(event, () => { flow.listAnchor?.reset(); redraw(); })); }
    const listWords = () => listSearch?.active ? listSearch.words : [], hitsOf = entry => listWords().length ? listSearch.resultCountOf(entry) : 0;
    let wanted = null, last = null;                                                // wanted: Begriff, mit dem ein Eintrag aus der Liste aufgeht · last: welcher Eintrag zuletzt gezeichnet ist

    // Fenster zum Erfassen
    const rowSource = id => ({ sourceItem: `#side .side-row[data-id="${CSS.escape(id)}"]` }), itemSource = id => ({ sourceItem: `#app .irow[data-id="${CSS.escape(id)}"]` });
    const addEntry = source => openForm(flow, { title: word('new'), source, done: id => nav().open(id) });
    const editEntry = (entry, source) => openForm(flow, { entry, title: `${word('one')} bearbeiten`, source });
    const addItem = (entry, source) => openForm(flow, { entry, isItem: true, title: word('new', sub), sub: title(entry), source });
    const editItem = (entry, item) => openForm(flow, { entry, item, isItem: true, title: itemTitle(flow, entry, item), sub: title(entry), source: itemSource(item.id) });

    // Befehle und Menüs. Löschen geht den festen Weg (command.js). Ohne ‚Zuletzt gelöscht‘ wäre es endgültig, dann wird gefragt
    const bean = create('commands', { context: { get entry() { return current(); } } }), own = (description.commands ?? []).map(c => c.id), DELETE = `${model.entry}.delete`, DELETE_ITEM = sub && `${sub.entry}.delete`, more = { command: 'more' };
    const sourceOf = x => x.row ? rowSource(x.entry.id) : more;
    bean.add({ id: 'flow.add', label: word('new'), icon: 'plus', execute: () => addEntry({ command: 'flow.add' }) }).add({ id: 'flow.edit', label: `${word('one')} bearbeiten`, icon: 'pencil', execute: x => editEntry(x.entry, sourceOf(x)) });
    if (sub) bean.add({ id: 'flow.addItem', label: word('new', sub), icon: 'plus', execute: x => addItem(x.entry, more) }).add({ id: 'flow.editItem', label: `${word('one', sub)} bearbeiten`, icon: 'pencil', execute: x => { nav().open(x.entry, x.item); } }).menu('item', [['flow.editItem'], [DELETE_ITEM]]);
    offs.push(app.commands.connect(bean)); const others = own.filter(id => id !== DELETE && id !== DELETE_ITEM);
    const outputOf = entry => { const { name: file, html } = description.output(entry, tools); return { title: 'Ausgabe', name: file || name, css: outputCss('.rt'), html: `<div class="rt">${html}\n<p class="created">${esc(name)} ${esc(description.version)}</p></div>` }; };
    const hasOutput = Boolean(description.output) && has('quicklook'); if (hasOutput) create('quicklook', { item: () => current() && outputOf(current()), commands: bean, ...app.backup ? { backup: app.backup } : {} });
    const inMeasure = { kopf: '#bar', such: '#app [data-ad-bean=searchfield]', tag: '#app .irow', lkopf: '.side-head', lsuch: '#side [data-ad-bean=searchfield]' };
    bean.menu('more', [[...itemSearch ? [itemSearch.command()] : [], ...sub ? ['flow.addItem'] : [], 'flow.edit'], others, [DELETE]], { label: 'Mehr', icon: 'ellipsis' })
      .menu('output', [['output.preview', 'output.html', 'output.pdf'], [{ items: x => ['line', { note: [detailOf(x.entry), `Dateiname: ${outputOf(x.entry).name}`].filter(Boolean).join(' · ') }] }]], { label: 'Ausgabe', icon: 'share' })
      .menu('row', [['flow.edit'], others, [DELETE]])
      .menu('side.more', [[...listSearch ? [listSearch.command()] : [], { items: () => app.backup?.menuItems('#sideMore') ?? [] }], [{ items: () => BRIEFS.appearance ? [appearance.menuItem()] : [] }],
        [{ items: () => [{ icon: 'info', label: 'Über diese App', act: () => { app.about.open('#sideMore'); } }, ...BRIEFS.measure ? measureMenuItems({ app: `${name} ${description.version}`, elements: inMeasure, scrollers: { lroll: '.side-list' } }) : [], 'line', ...has('application') ? [flow.container.get('application').versionItem()] : [], ...has('storage') ? [flow.container.get('storage').noteItem()] : []] }]], { label: 'Mehr', icon: 'ellipsis' });

    // Liste
    const bin = has('recentlydeleted') ? create('recentlydeleted', { element: side, nouns: [word('one'), word('other'), word('this')], label: title, detail: entry => esc(detailOf(entry)) }) : null;
    let binOpen = false, chosen = null, toolbarOff = null;
    const emptyHtml = place => contentUnavailableHtml({ icon: 'book-open', title: word('none'), ...place === 'side' ? { compact: true } : { description: `${word('add')} mit ‚plus‘ ${place === 'phone' ? '' : 'in der Seitenleiste '}anlegen.` }, ...place === 'content' ? { actions: { id: 'leerNeu', label: word('new') } } : {} });
    const changedLine = ({ changedAt, changedOn }) => changedAt ? `<small class="chg">geändert am ${dateformatter.string(changedAt, 'dateTime')}${changedOn ? ` · ${esc(changedOn)}` : ''}</small>` : '';
    const list = create('sidebarlist', { element: side, title: word('other'), ...listSearch ? { searchfield: listSearch } : {}, footer: () => app.backup?.tileHtml() ?? '',
      subtitle: shown => { const n = data.entries.length; return listWords().length ? `${shown.length} von ${n} ${esc(n === 1 ? word('one') : word('dative'))}` : n ? `${n} ${esc(nounOf(n))}` : ''; },
      items: () => sorted().map(entry => ({ entry, hits: hitsOf(entry) })).filter(x => !listWords().length || x.hits).map(({ entry, hits }) => ({ id: entry.id, titleHtml: esc(title(entry)), current: entry.id === chosen,
        detailHtml: `<small>${esc(detailOf(entry))}</small>${listWords().length ? `<small class="chg hits">${hits} Treffer</small>` : changedLine(entry)}` })),
      placeholder: () => listWords().length ? searchUnavailableHtml(listSearch.text.trim(), !isPhone()) : emptyHtml(isPhone() ? 'phone' : 'side'),
      accessory: () => listWords().length ? '' : bin?.entryHtml() ?? '', replacement: end => binOpen ? bin.listHtml({ current: chosen, end }) : '' });
    const openRow = async id => {
      if (binOpen) return nav().openDeleted(id);
      wanted = listWords().length ? listSearch.text : ''; if (!await nav().open(id)) { wanted = null; return; }
      if (wanted !== null) redraw(); if (itemSearch?.active) itemSearch.scrollToResult();   // wanted: Er stand schon da und wurde nicht neu gezeichnet
    };
    const rowMenu = row => { const entry = data.get(row.dataset.id); if (binOpen || entry) presentation.present('menu', binOpen ? bin.actions(row) : bean.items('row', { place: 'context', ctx: { entry, row } }), { sourceItem: row, align: 'beside' }); };
    offs.push(list.on('refresh', () => { toolbarOff?.(); toolbarOff = bean.toolbar(side.querySelector('.side-head .grp'), [{ command: 'flow.add', id: 'newItem' }, { command: 'side.more', id: 'sideMore', align: 'left' }], { label: word('other') }); }),
      list.on('select', ({ id }) => { openRow(id); }), list.on('contextmenu', ({ row }) => rowMenu(row)));
    const drawList = (isBin, id) => { binOpen = isBin; chosen = id; if (itemSearch && inList()) itemSearch.active = false; if (listSearch && !data.entries.length) { listSearch.active = false; listSearch.text = ''; } list.refresh(); };
    // ‚Zuletzt gelöscht‘: breit steht das zuletzt Gelöschte gleich daneben. Aus der Leiste Wiederhergestelltes bleibt offen, mit dem letzten Eintrag geht die Liste zu
    if (bin) offs.push(bin.on('open', () => { nav().openDeleted(split.isCollapsed ? null : bin.items[0]?.id); }), bin.on('close', () => { nav().open(null); }),
      bin.on('restore', ({ id, origin }) => { if (origin === 'notice') nav().open(id); else if (!bin.items.length) nav().open(null); }), bin.on('purge', () => { if (!bin.items.length) nav().open(null); }));

    // Inhalt
    let presses = null;                                                            // langes Drücken auf die Zeilen, die gerade dastehen
    const bar = create('navigationbar', { element: content, ...itemSearch ? { searchfield: itemSearch } : {}, commands: bean });
    const page = (html, more) => { presses?.close(); presses = null; Object.assign(bar, { title: '', trailingItems: [], backTitle: word('other'), ...more }); setHtml(content, `${bar.html()}<div class="rolle" id="rolle">${html()}</div>`); bar.refresh(); presentation.refresh(); };
    const headHtml = (entry, words = []) => `<h1>${markWords(esc(title(entry)), words)}</h1>${detailOf(entry) ? `<p class="hint">${esc(detailOf(entry))}</p>` : ''}`;
    const rowsHtml = (rows, words, readOnly = false) => {
      const mark = (shown, item) => words.length && isSearched(shown, item) ? markWords(esc(shown), words) : esc(shown), tag = readOnly ? 'div' : 'button';
      return `<div class="ilist">${rows.map(({ item, title, value }) => `<${tag}${readOnly ? '' : ' type="button"'} class="irow" data-id="${esc(item.id)}"><span class="t"><b>${mark(title, item)}</b>${value === null ? '' : `<small>${mark(value, item) || '–'}</small>`}</span>${readOnly ? '' : ic('chevron-right')}</${tag}>`).join('')}</div>`;
    };
    const drawEntry = ({ entry }) => {
      if (itemSearch && (wanted !== null || (entry?.id ?? null) !== last)) { itemSearch.text = wanted ?? ''; itemSearch.active = Boolean(wanted); } wanted = null; last = entry?.id ?? null;
      if (!entry) { page(() => emptyHtml('content')); content.querySelector('#leerNeu').onclick = () => addEntry({ sourceItem: '#leerNeu' }); return; }
      const words = itemSearch?.active ? itemSearch.words : [], found = words.length ? itemSearch.visibleEntries(entry) : null, hits = new Set(found?.flatMap(x => x.item?.id ?? []));
      const rows = rowsOf(entry).filter(r => !found || (hits.size ? hits.has(r.item.id) : found.length));
      const emptyItems = () => contentUnavailableHtml({ icon: 'list-chevrons-up-down', title: word('none', sub), description: `${word('add', sub)} über das Mehr-Menü anlegen.`, actions: { id: 'leerPunkt', label: word('new', sub) } });
      page(() => headHtml(entry, words) + (rows.length ? rowsHtml(rows, words) : found && !found.length ? searchUnavailableHtml(itemSearch.text.trim()) : sub ? emptyItems() : ''),
        { title: title(entry), trailingItems: [[...hasOutput ? [{ command: 'output', id: 'shareBtn' }] : [], { command: 'more', id: 'mainMore' }]] });
      const empty = content.querySelector('#leerPunkt'); if (empty) empty.onclick = () => addItem(entry, { sourceItem: '#leerPunkt' });
      // Beim Tippen in der Suche bleiben die Elemente stehen und bekommen einen anderen Untereintrag (setHtml), deshalb zählt data-id erst beim Drücken
      const openMenu = row => {
        const now = data.get(entry.id), item = now?.items.find(i => i.id === row.dataset.id);
        if (item) presentation.present('menu', bean.items('item', { place: 'context', ctx: { entry: now, item, sourceView: row } }), { sourceItem: row, align: 'beside' });
      };
      presses = flow.container.open();
      for (const row of content.querySelectorAll('.irow')) {
        const press = presses.create('longpress', { element: row }); press.on('tap', () => { nav().open(entry, row.dataset.id); }); press.on('longpress', () => openMenu(row));
        row.oncontextmenu = () => openMenu(row);                                   // Maus und Menütaste. Die Ebene des Menüs nimmt der Zeile den Zeiger weg, das beendet das Drücken
      }
    };
    const drawDeleted = ({ id }) => {
      if (itemSearch) { itemSearch.active = false; itemSearch.text = ''; } last = null; const { item } = data.recentlyDeleted.find(x => x.id === id) ?? {}; if (!item) return;
      const rows = rowsOf(item); page(() => bin.noticeHtml(id) + headHtml(item) + (rows.length ? rowsHtml(rows, [], true) : ''), { title: title(item), backTitle: 'Zuletzt gelöscht' });
    };
    if (app.backup) offs.push(app.backup.on('change', redraw)); if (BRIEFS.appearance) offs.push(appearance.on('change', redraw));
    flow.views = { list: ({ current: id }) => drawList(false, id), deleted: ({ current: id }) => drawList(true, id), entry: drawEntry, deletedEntry: drawDeleted,
      window: ({ entry, item }) => editItem(entry, item), start: (entries, before) => entries.some(e => e.id === before) ? before : sorted()[0]?.id };
    viewsStop.set(flow, () => { offs.forEach(off => off?.()); toolbarOff?.(); presses?.close(); group.close(); });
  },
  // Löschen bringt der Ablauf mit, auch ohne eigene Seiten: app.commands.run('trip.delete', eintrag) und app.commands.run('item.delete', { entry, item }).
  // In ‚Zuletzt gelöscht‘ kommen nur ganze Einträge, deshalb wird vor dem Löschen eines Untereintrags immer gefragt
  settings(flow) {
    const { description: { model, uses } } = flow, word = (form, { entry } = model) => flow.text(entry, { form });
    flow.commands.push({ id: `${model.entry}.delete`, role: 'delete', icon: 'trash', final: !uses.includes('recentlydeleted'), label: () => `${word('one')} löschen`,
      question: entry => `‚${titleOf(entry, model)}‘${model.items ? ` mit allen ${word('dative', model.items)}` : ''} löschen? Das kann nicht rückgängig gemacht werden.`, execute: (entry, app) => { app.data.remove(entry); } });
    if (model.items) flow.commands.push({ id: `${model.items.entry}.delete`, role: 'delete', icon: 'trash', final: true, label: () => `${word('one', model.items)} löschen`,
      question: (entry, item) => `‚${itemTitle(flow, entry, item)}‘ löschen? Das kann nicht rückgängig gemacht werden.`, execute: (entry, app, item) => { app.data.update(entry, e => { e.items = e.items.filter(i => i.id !== item.id); }); } });
    return {};
  },
  stop(flow) { viewsStop.get(flow)?.(); viewsStop.delete(flow); },
});
