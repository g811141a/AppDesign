// Prüfungen der Bean sidebarlist (Zentralkern-Architektur 7.2 und 15, APD-149). Aufruf: node tests/bean.mjs sidebarlist. Die Fälle APD-201/T-1 bis T-4 stammen aus tests/katalog.mjs.
// Anderswo geprüft: Lage der Liste beim Neuaufbau und gewählter Eintrag im Bild scrollanchor, Breite (auch bei einer Unterliste, keepWidth), Ein- und Ausblenden splitview, Wischen einer Kachel swipeactions, langes Drücken longpress (R-3.5), Suche und Treffer zählen searchfield (R-2.3),
// Lage des Kontextmenüs menu und tests/kontextmenue.mjs (R-4.2), Kapsel und Mehr-Menü commands, Backup-Kachel backup (R-9.1), leerer Zustand tests/hig.mjs (R-7.7), R-1.13 tests/beans.mjs. Punkte in Mehr- und Kontextmenü wählt die App.
import { sidebarlistHandle } from './handle.mjs';

const behaviour = { dark: false };
const DEMO = '#bkSlBox', ACCENT = 'rgb(255, 255, 255)';
const near = (a, b, d = 1) => Math.abs(a - b) <= d;
const demo = t => sidebarlistHandle(t.page, DEMO), own = t => sidebarlistHandle(t.page);
const change = async (t, values) => { await t.page.evaluate(v => { Object.assign(window.__own, v); window.__own.list.refresh(); }, values); await t.settle(); };

// Eigene Liste in der Seitenleiste (iPhone: Startliste) mit allem, was eine App hineingibt: drei Jahre, Suche, Backup-Kachel, ‚Zuletzt gelöscht‘ mit Unterliste
const ownList = () => {
  const places = ['Hafen', 'Markt', 'Leuchtturm', 'Ein Ausflug mit einem sehr langen Namen, der umbricht', 'Museum', 'Strand', 'Burg', 'Insel', 'Wald', 'See', 'Turm', 'Garten'];
  const o = window.__own = { rows: places.map((title, n) => ({ id: `r${n}`, title, year: String(2026 - Math.floor(n / 4)), changed: n % 3 !== 1 })), current: 'r1', tile: true, deleted: false };
  const search = o.search = AD.createSearchfield(side, { prefix: 'l', placeholder: 'In allen suchen', navigator: false, scrollView: null, fields: r => [r.title], announcement: () => '' });
  const shown = () => search.active && search.text.trim() ? o.rows.filter(search.matches) : o.rows;
  const list = o.list = AD.createSidebarlist(side, { title: 'Ausflüge', searchfield: search, subtitle: rows => rows.length === o.rows.length ? `${rows.length} Ausflüge` : `${rows.length} von ${o.rows.length} Ausflügen`,
    items: () => shown().map(r => ({ id: r.id, section: r.year, current: r.id === o.current, titleHtml: AD.markWords(AD.esc(r.title), search.active ? search.words : []), detailHtml: `<small>01.05.${r.year} · geplant</small>${r.changed ? '<small class="chg">geändert am 19.11.2026 um 14:07 · iPad</small>' : ''}` })),
    placeholder: () => o.rows.length ? AD.searchUnavailableHtml(search.text.trim(), true) : AD.contentUnavailableHtml({ icon: 'book-open', title: 'Noch kein Ausflug', compact: true }),
    accessory: () => search.active || !o.rows.length ? '' : '<button type="button" class="side-row" id="ownDeleted"><span class="t"><b>Zuletzt gelöscht</b><small>2</small></span></button>',
    footer: () => `<div class="side-foot">${o.tile ? `<div class="bhint"><div>Noch kein Backup erstellt</div><button type="button" id="hintBackup">${AD.ic('save')}Backup erstellen</button></div>` : ''}${AD.pathmonitor.lineHtml()}</div>`,
    replacement: hideButton => o.deleted ? `<div class="side-head"><div class="ttl"><h2>Zuletzt gelöscht</h2><small>2 Ausflüge</small></div>${hideButton}</div><div class="side-list"><button type="button" class="side-row" data-id="d1"><span class="t"><b>Alter Hafen</b><small>noch 29 Tage</small></span>${AD.ic('chevron-right')}</button></div>` : '' });
  for (const name of ['input', 'present', 'dismiss']) search.on(name, () => list.refresh());
  list.on('select', ({ id }) => { protokoll('select', id); if (!o.deleted) o.current = id; list.refresh(); });
  list.on('contextmenu', ({ id, row }) => { protokoll('contextmenu', id); AD.presentation.present('menu', [{ icon: 'info', label: 'Einstellungen', act() {} }], { sourceItem: row, align: 'beside' }); });
  // wie die App: nach jedem Aufbau die Lage der Liste, sonst hängt data-ad-bean davon ab, ob splitview nach dem Drehen noch einmal zeichnet
  listAnchor.reset(); list.on('refresh', () => { if (!o.deleted) listAnchor.restore(); protokoll('refresh'); side.querySelector('.side-head .grp').innerHTML = `<button type="button" aria-label="Neu">${AD.ic('plus')}</button><button type="button" aria-label="Mehr">${AD.ic('ellipsis')}</button>`; });
  list.refresh();
};
// der letzte Eintrag endet über Backup-Kachel, Offline-Zeile bzw. Rand
const clear = l => l.last.bottom <= Math.min(l.tile?.top ?? Infinity, l.offline?.top ?? Infinity, l.side.bottom) + 1;

export default {
  steps: [
    ['Ansehen', async t => {
      const h = demo(t); t.is('APD-201/T-1 Kopf und Zeilen mit Abschnitten', [await h.head(), await h.items()], [['Ausflüge', '3 Ausflüge'], ['# 2026', '*Hafen · 2026', 'Markt · 2026', '# 2025', 'Leuchtturm · 2025']]);
    }],
    ['Zeile angetippt', async t => { const h = demo(t); await h.show(); await t.events(); await h.tap('b'); await t.settle(); t.is('APD-201/T-2 antippen wählt aus', [await h.items(), await t.events()], [['# 2026', 'Hafen · 2026', '*Markt · 2026', '# 2025', 'Leuchtturm · 2025'], ['select · b']]); }],
    ['Zeile lange gedrückt', async t => { const h = demo(t); await h.press('c'); await t.settle(); t.is('APD-201/T-2 meldet contextmenu und wählt nicht aus', [await t.events(), (await h.items()).at(-1)], [['contextmenu · c'], 'Leuchtturm · 2025']); }],
    ['Losgelassen', async t => { await demo(t).release(); await t.settle(); t.is('kein Antippen', await t.events(), []); }],
    ['Geleert', async t => { const h = demo(t); await t.page.locator('#bkSlEmpty').click(); await t.settle(); t.is('APD-201/T-3 leerer Zustand', [await h.head(), await h.items()], [['Ausflüge', '0 Ausflüge'], ['Noch kein Ausflug']]); }],

    ['In der Seitenleiste', async t => {
      if (t.phone) { await t.page.locator('#back').click(); await t.settle(); } await t.events(); await t.page.evaluate(ownList); await t.settle(); const h = own(t), l = await h.layout(), f = await h.fonts(), items = await h.items();
      t.is('refresh gemeldet, damit die App ihre Schaltflächen einsetzt', await t.events(), ['refresh']); t.is('R-2.2 Titel, darunter die Anzahl', await h.head(), ['Ausflüge', '12 Ausflüge']); t.ok('R-2.2 Anzahl unter dem Titel, linksbündig', l.count.top >= l.title.bottom - 1 && near(l.count.left, l.title.left));
      t.is('R-7.6 jede Gruppe mit Kopf, auch die erste; dahinter ‚Zuletzt gelöscht‘', [items.filter(x => x.startsWith('#')), items[0], items.at(-1)], [['# 2026', '# 2025', '# 2024'], '# 2026', 'Zuletzt gelöscht · 2']);
      t.is('R-7.1 höchstens ein Eintrag blau', items.filter(x => x.startsWith('*')), ['*Markt · 01.05.2026 · geplant']); t.is('geändert am: dritte Zeile, sonst entfällt sie', [items[1], items[2]], ['Hafen · 01.05.2026 · geplant · geändert am 19.11.2026 um 14:07 · iPad', '*Markt · 01.05.2026 · geplant']);
      t.is('R-7.6 Abschnitt genau wie die Überschrift des Kopfs', f.section, f.title); t.ok(`Größen Kopf, Zeile, zweite und dritte Zeile (${f.title}, ${f.name}, ${f.detail}, ${f.changed})`, f.title.startsWith('20px 700') && f.name.startsWith('17px 600') && f.detail.startsWith('15px') && f.changed.startsWith('13px'));
      t.is('Kapsel im Kopf, ausblenden nur am iPad', [await t.page.locator('#side .side-head .grp button').count(), !!l.hide], [2, !t.phone]); t.ok('Kachel mindestens 60 px hoch', l.first.height >= 60); t.is('Rundung der Kachel', (await h.look('r0')).radius, '22px');
      t.is('R-7.6 Abschnitt: Überschrift, nicht antippbar, haftet nicht', await t.page.locator('#side .side-sec').first().evaluate(e => [e.tagName, e.tabIndex, e.closest('button, a, [data-id]'), getComputedStyle(e).position]), ['H3', -1, null, 'static']);
      const row = await h.look('r1'); t.is('gewählt: weiß auf Blau, ohne Schatten', [row.colour, row.small, row.icon, row.shadow], [ACCENT, 'rgba(255, 255, 255, 0.85)', 'rgba(255, 255, 255, 0.85)', 'none']); t.ok('andere Zeilen mit Schatten', (await h.look('r0')).shadow !== 'none'); t.is('R-1.15 keine Textauswahl', row.select, 'none');
    }],
    ['Abschnitt angetippt', async t => { await t.events(); await t.page.locator('#side .side-sec').first().click(); await t.settle(); t.is('R-7.6 nichts geschieht', await t.events(), []); }, behaviour],
    ['Halb gerollt', async t => {
      const h = own(t), before = await h.layout(); await h.swipe(0.4); await t.settle(); const l = await h.layout();
      t.is('nur die Liste rollt, Kopf und Backup-Kachel nie', [l.head, l.tile], [before.head, before.tile]); t.ok('R-7.1 die Kacheln laufen unter dem Kopf und hinter der Backup-Kachel durch', l.first.top < l.head.bottom && l.last.bottom > l.tile.top && near(l.list.top, l.head.bottom) && l.list.bottom > l.tile.bottom);
      t.ok('R-7.6 der Abschnitt rollt mit', near(before.section.top - l.section.top, l.scrolled - before.scrolled));
    }],
    ['Ganz unten', async t => { const h = own(t); await h.swipe(1); await t.settle(); const l = await h.layout(); t.ok(`R-7.1 der letzte Eintrag endet über der Backup-Kachel (${l.tile.top - l.last.bottom} px)`, l.more && clear(l) && l.tile.top - l.last.bottom < 70); }],
    ['Andere Zeile gewählt', async t => { const h = own(t); await h.showRow('r9'); await t.settle(); await t.events(); await h.tap('r9'); await t.settle(); t.is('blau ist nur noch diese', [(await h.items()).filter(x => x.startsWith('*')).length, (await h.items()).find(x => x.startsWith('*')), (await t.events())[0]], [1, '*See · 01.05.2024 · geplant · geändert am 19.11.2026 um 14:07 · iPad', 'select · r9']); }, behaviour],
    ['Kontextmenü', async t => {
      const h = own(t); await h.swipe(0); await t.settle(); await t.events(); await h.press('r2'); await t.settle(); await h.release(); await t.settle(); const l = await h.look('r2');
      t.is('R-4.2 Menü an der Zeile, sie ist blau getönt', [await t.page.locator('.menu').count(), l.on, await t.events()], [1, true, ['contextmenu · r2']]); t.ok('getönt statt gefüllt, Schrift bleibt dunkel bzw. hell', l.colour !== ACCENT || t.theme === 'dark'); t.ok('Rand innen', l.shadow.includes('inset'));
    }],
    ['Kontextmenü, neu gezeichnet', async t => { await t.page.evaluate(() => window.__own.list.refresh()); await t.settle(); t.is('R-3.3 die Zeile bleibt getönt', [(await own(t).look('r2')).on, await t.page.locator('.menu').count()], [true, 1]); }],
    ['Kontextmenü zu', async t => { await t.page.keyboard.press('Escape'); await t.settle(); t.is('nicht mehr getönt', [(await own(t).look('r2')).on, await t.page.locator('.menu').count()], [false, 0]); }],
    ['Kontextmenü der gewählten Zeile', async t => {   // P-139/1: die gewählte Zeile bleibt blau gefüllt, auch ihre zweite Zeile weiß
      await change(t, { current: 'r2' }); const h = own(t), before = await h.look('r2'); await h.press('r2'); await t.settle(); await h.release(); await t.settle(); const l = await h.look('r2');
      t.is('R-7.1 Hintergrund und Schriftfarben bleiben', [l.on, l.back, l.colour, l.small], [true, before.back, before.colour, before.small]);
    }],
    ['Menü der gewählten Zeile zu', async t => { await t.page.keyboard.press('Escape'); await t.settle(); t.is('zu', await t.page.locator('.menu').count(), 0); }],
    ['Suche offen', async t => { await t.page.evaluate(() => window.__own.search.present()); await t.settle(); const l = await own(t).layout(), s = await t.page.locator('#lsearch').boundingBox(); t.ok('Suchzeile unter dem Kopf, darunter die Liste', s.y >= l.head.bottom - 1 && s.y + s.height <= l.list.top + 1); t.is('Fokus im Feld', await t.page.evaluate(() => document.activeElement.id), 'lsearch'); }],
    ['Gesucht', async t => { await t.page.keyboard.type('ar'); await t.settle(); const h = own(t); t.is('nur Gruppen mit Treffern haben einen Kopf (R-7.6), Anzahl ‚2 von 12‘', [await h.titles(), (await h.items()).filter(x => x.startsWith('#')), await h.head()], [['Markt', 'Garten'], ['# 2026', '# 2024'], ['Ausflüge', '2 von 12 Ausflügen']]); t.is('das Feld behält Fokus und Text', await t.page.evaluate(() => [document.activeElement.id, document.activeElement.value]), ['lsearch', 'ar']); t.ok('Backup-Kachel bleibt', !!(await h.layout()).tile); }],
    ['Keine Treffer', async t => { await t.page.keyboard.type('xyz'); await t.settle(); const h = own(t); t.is('R-7.7 leerer Zustand der Suche', [await h.titles(), (await h.items()).join().includes('Keine Treffer für ‚arxyz‘'), await h.head()], [[], true, ['Ausflüge', '0 von 12 Ausflügen']]); }],
    ['Suche beendet', async t => { await t.page.locator('#lsclose').click(); await t.settle(); t.is('alles wieder da', [(await own(t).titles()).length, await t.page.locator('#lsearch').count()], [13, 0]); }],
    ['Unterliste', async t => { await t.events(); await change(t, { deleted: true }); const h = own(t), l = await h.layout(); t.is('ersetzt Kopf, Suche und Liste, ohne refresh; der Fuß bleibt', [await h.head(), await h.titles(), await t.events(), !!l.tile], [['Zuletzt gelöscht', '2 Ausflüge'], ['Alter Hafen'], [], true]); await h.tap('d1'); await t.settle(); t.is('auch dort wählt Antippen', await t.events(), ['select · d1']); }],
    ['Offline', async t => { await change(t, { deleted: false }); await t.page.evaluate(() => dispatchEvent(new Event('offline'))); await t.elapse(5000); await own(t).swipe(1); await t.settle(); const l = await own(t).layout(); t.ok('Zeile unter der Backup-Kachel, der letzte Eintrag endet darüber', l.offline.top >= l.tile.bottom && clear(l)); }],
    ['Offline ohne Backup-Kachel', async t => { await change(t, { tile: false }); await own(t).swipe(1); await t.settle(); const l = await own(t).layout(); t.ok('R-1.5 die Zeile steht auch ohne Kachel und über keinem Eintrag', !l.tile && l.offline && clear(l)); }],
    ['Leer und offline', async t => { const rows = await t.page.evaluate(() => window.__own.rows); await change(t, { rows: [] }); const h = own(t), l = await h.layout(); t.is('leer, die Zeile bleibt', [await h.items(), l.rows, !!l.offline], [['Noch kein Ausflug'], 0, true]); await t.page.evaluate(r => { window.__own.saved = r; }, rows); }],
    ['Online ohne Backup-Kachel', async t => { await t.page.evaluate(() => { window.__own.rows = window.__own.saved; dispatchEvent(new Event('online')); window.__own.list.refresh(); }); await t.elapse(5000); await own(t).swipe(1); await t.settle(); const l = await own(t).layout(); t.ok('läuft bis an den unteren Rand', !l.tile && !l.offline && clear(l) && l.side.bottom - l.last.bottom < 60); }],
    ['Anderes Format', async t => {   // iPad hoch bzw. iPhone quer
      await change(t, { tile: true }); await (t.phone ? t.resize(812, 402) : t.resize(802, 1194)); if (!t.phone && !await t.page.locator('#side').isVisible()) { await t.page.evaluate(() => AD.splitview.show('primary')); await t.settle(); }
      await t.page.evaluate(() => window.__own.list.refresh()); await t.settle(); await own(t).swipe(1); await t.settle(); const l = await own(t).layout(); t.ok('der letzte Eintrag bleibt erreichbar', l.head.top >= 0 && clear(l));
    }],
    ['Format zurück', async t => { await (t.phone ? t.resize(402, 812) : t.resize(1194, 802)); await t.page.evaluate(() => window.__own.list.refresh()); await t.settle(); t.ok('wieder da', (await own(t).layout()).rows === 13); }],
    ['Große Schrift', async t => { const before = await own(t).fonts(); await t.textSize('ax3'); await t.page.evaluate(() => window.__own.list.refresh()); await t.settle(); const h = own(t), f = await h.fonts(); await h.swipe(1); await t.settle(); t.ok(`R-1.10 alles wächst (${f.title}, ${f.name})`, ['title', 'count', 'section', 'name', 'detail', 'changed'].every(k => parseFloat(f[k]) > parseFloat(before[k]))); t.is('R-7.6 der Abschnitt wie der Kopf', f.section, f.title); t.ok('R-7.1 der letzte Eintrag über der gewachsenen Kachel', clear(await h.layout())); }, behaviour],
    ['Schrift zurück', async t => { await t.textSize(null); await t.page.evaluate(() => window.__own.list.refresh()); await t.settle(); }, behaviour],
    ['Ausgeblendet', async t => { if (t.phone) return; await t.page.locator('#sideHide').click(); await t.settle(); t.is('panel-left blendet die Seitenleiste aus', await t.page.locator('#side').isVisible(), false); }, behaviour],

    ['Kalender, Zeichen, Kachel mit Feldern (APD-201/T-4)', async t => {
      t.is('APD-201/T-4 Kalendertage über Zeitumstellung, Schaltjahr und Jahreswechsel', await t.page.evaluate(() => { const c = AD.calendar; return [c.adding('2026-03-28', 2), c.adding('2026-10-24', 2), c.adding('2028-02-28', 1), c.adding('2026-01-01', -1), c.days('2026-03-28', '2026-03-30'), c.isDate('2026-1-1'), c.isDate(c.today())]; }), ['2026-03-30', '2026-10-26', '2028-02-29', '2025-12-31', 2, false, true]);
      t.is('APD-201/T-4 Zeichen und Smileys', await t.page.evaluate(() => [AD.graphemes('a🤷🏻‍♂️b').length, AD.emojis('Tee ☕️ und 🤷🏻‍♂️ 3'), AD.graphemes(null)]), [3, ['☕️', '🤷🏻‍♂️'], []]);
      t.is('APD-201/T-4 Kachel mit Feldern: leere fehlen', await t.page.evaluate(() => { const d = document.createElement('div'); d.innerHTML = AD.fieldTileHtml({ headHtml: 'Mo', fields: [{ label: 'Verlauf', word: true, valueHtml: 'Hafen' }, { label: '🚶km', valueHtml: '' }, { label: '🚶km', valueHtml: '4' }], interactive: true }); const b = d.firstElementChild; return [b.getAttribute('role'), [...b.querySelectorAll('.kv')].map(k => k.innerText.replace(/\s+/g, ''))]; }), ['button', ['VerlaufHafen', '🚶km4']]);
    }, behaviour],
    ['Schnittstelle', async t => {
      t.is('Voreinstellungen, Text statt HTML, abmelden, Fehler', await t.page.evaluate(() => {
        const box = document.createElement('div'), seen = [], r = {}, given = []; document.body.append(box); const items = () => [{ id: '"x"', titleHtml: '<i>A</i>', section: '<b>1</b>' }, { id: 'y', titleHtml: 'B', section: '<b>1</b>' }, { id: 'z', titleHtml: 'C' }];
        const l = AD.createSidebarlist(box, { items, subtitle: rows => { given.push(rows.length); return ''; } }); r.start = [l.title, l.items === items, l.searchfield, box.dataset.adBean, box.className, box.innerHTML]; const off = l.on('select', e => seen.push(e)); l.on('gibtesnicht', () => {})(); l.on('select', 'keine Funktion')();
        l.title = '<b>Titel</b>'; l.refresh(); r.html = [box.querySelector('h2').textContent, [...box.querySelectorAll('.side-list > *')].map(e => e.textContent.trim()), box.querySelector('.side-row i') !== null, given]; box.querySelector('.side-row').click(); off(); box.querySelector('.side-row').click(); r.seen = seen; l.title = null; r.empty = l.title;
        const error = console.error, said = []; console.error = x => said.push(x); AD.createSidebarlist(null, { items }).on('select', () => {})(); AD.createSidebarlist(box, {}); l.on('select', () => { throw new Error('App'); }); l.on('select', e => seen.push(e)); box.querySelector('.side-row').click(); console.error = error; r.said = said.map(String); r.after = seen.length; box.remove(); return r;
      }), { start: ['', true, null, 'sidebarlist', 'ad-sidebarlist', ''], html: ['<b>Titel</b>', ['<b>1</b>', 'A', 'B', 'C'], true, [3]], seen: [{ id: '"x"' }, { id: '"x"' }], empty: '', said: ['sidebarlist: element oder items fehlt', 'sidebarlist: element oder items fehlt', 'Error: App'], after: 2 });
    }, behaviour],
  ],
  counterchecks: {
    rule: { red: ['test'], both: true, file: 'beans/sidebarlist/bean.js', from: '<h2>${esc(title)}</h2>', to: '<h2>${title}</h2>', steps: ['Schnittstelle'] },
    behaviour: { red: ['test', 'compare', 'picture'], file: 'beans/sidebarlist/bean.js', from: '(!i || all[i - 1].section !== x.section)', to: 'i && all[i - 1].section !== x.section', steps: ['Ansehen'] },
    structure: { red: ['compare'], file: 'beans/sidebarlist/bean.js', from: '<span class="grp"></span>', to: '<span class="grp" title="x"></span>', steps: ['geöffnet'] },
    appearance: { red: ['picture'], file: 'beans/sidebarlist/bean.css', from: ':is(#side, .ad-sidebarlist) .side-row > .ic { color: var(--th-line); }', to: ':is(#side, .ad-sidebarlist) .side-row > .ic { color: var(--muted); }', steps: ['geöffnet'] },
  },
};
