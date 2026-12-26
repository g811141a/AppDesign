// Prüfungen der Bean recentlydeleted (Zentralkern-Architektur 7.2 und 15, APD-149). Aufruf: node tests/bean.mjs recentlydeleted. Y-8 (APD-136) stammt aus tests/katalog.mjs, die Fälle RLB-126 aus checkRecentlyDeleted in tests/ablauf.mjs.
// Anderswo geprüft: Abgleich zwischen den Geräten und Bericht tests/ablauf.mjs (RLB-126, R-9.3), Backup backup, Wischen swipeactions (R-7.8; hier nur, welche Aktionen kommen), Hinweisleiste notice, Breite der Seitenleiste splitview, R-1.13 tests/beans.mjs.
// Den Eintrag selbst, nur zum Lesen, zeichnet die App (ReiseLogBuch/tests/ablauf-zuletzt-geloescht.mjs).
import { recentlydeletedHandle } from './handle.mjs';
import { swipeactionsHandle } from '../swipeactions/handle.mjs';

const behaviour = { dark: false };
const DEMO = '#bkRd', DAY = 86400000;
const demo = t => recentlydeletedHandle(t.page, DEMO), own = t => recentlydeletedHandle(t.page, '#side');
const spoken = page => page.evaluate(() => document.querySelector('.live-region')?.textContent ?? '');
const data = t => t.page.evaluate(() => { const d = window.__own.data; return { trips: d.trips.map(x => x.id), gone: d.trash.map(x => x.id), purged: d.deleted.filter(x => x.purged).map(x => x.id) }; });
const press = async (t, h, id) => { await h.press(id); await t.settle(); await h.release(); await t.settle(); };
const NOTE = 'Gelöschte Reisen bleiben hier 7 Tage. Danach werden sie endgültig gelöscht.';

// Eigene Liste in der Seitenleiste mit eigener Frist und eigenen Wörtern; gelöscht vor 0, 1, 6, 7 und 9 Tagen, dazu ein kaputter Eintrag. Im Inhalt der Hinweis über der Vorschau
const ownList = () => {
  const day = 86400000, now = Date.now(), gone = (id, title, days) => ({ id, item: { id, name: title, note: `<i>${title}</i>` }, at: now - days * day, on: 'iPhone' });
  const d = { trips: [{ id: 't1', name: 'Rom' }, { id: 't2', name: 'Wien & <b>Graz</b>' }], trash: [gone('g1', 'Gestern', 1), gone('g6', 'Fast weg', 6), gone('g7', 'Heute abgelaufen', 7), gone('g9', 'Alt', 9), gone('g0', 'Eben', 0), { id: 'kaputt', at: now }], deleted: [{ id: 'g0', at: now }, { id: 'g1', at: now }, { id: 'g6', at: now }] };
  const o = window.__own = { data: d, open: false, current: null };
  const r = o.bean = AD.createRecentlydeleted(side, { data: () => d, list: 'trips', field: 'trash', days: 7, nouns: ['Reise', 'Reisen', 'Diese Reise'], label: x => x.name, detail: x => x.note || '', question: x => `Reise ‚${AD.esc(x.name)}‘ für immer löschen?` });
  o.draw = () => {
    AD.setHtml(side, o.open && r.items.length ? r.listHtml({ current: o.current, end: '<button type="button" class="round" aria-label="Ende">E</button>' }) : `<div class="side-head"><div class="ttl"><h2>Reisen</h2><small>${d.trips.length} Reisen</small></div></div><div class="side-list">${d.trips.map(x => `<button type="button" class="side-row" data-id="${x.id}"><span class="t"><b>${AD.esc(x.name)}</b></span></button>`).join('')}${r.entryHtml()}</div>`);
    side.querySelectorAll('.side-list [data-id]').forEach(b => { const l = AD.createLongpress(b); l.on('longpress', () => AD.presentation.present('menu', o.open ? r.actions(b) : [{ label: 'Löschen', red: true, act: () => r.remove(d.trips.find(x => x.id === b.dataset.id)) }], { sourceItem: b, align: 'beside' })); l.on('tap', () => { o.current = b.dataset.id; o.draw(); o.preview(); }); });
  };
  o.preview = () => { let box = document.querySelector('#ownPreview'); if (!box) { box = document.createElement('div'); box.id = 'ownPreview'; (document.querySelector('#bkProbe') ?? document.body).prepend(box); } box.innerHTML = r.noticeHtml(o.current); };
  for (const n of ['change', 'restore', 'purge', 'open', 'close']) r.on(n, e => { protokoll(`own ${n}`, e ? `${e.id}${e.origin ? `, ${e.origin}` : ''}` : ''); if (n === 'open') o.open = true; if (n === 'close') o.open = false; o.draw(); });
  o.swipe = AD.createSwipeactions(side, { rows: '.side-list [data-id]', actions: b => o.open ? r.actions(b) : [] }); o.draw();
};

export default {
  steps: [
    ['Ansehen', async t => { t.is('R-7.10 nichts gelöscht: keine Kachel', [await demo(t).entry(), await t.page.locator(`${DEMO} .irow b`).allTextContents()], [null, ['Rom', 'Wien']]); }],
    ['Gelöscht', async t => {
      await t.page.locator(`${DEMO} [data-del="k1"]`).click(); await t.settle(); t.is('R-4.12 verschiebt ohne Abfrage', [await t.page.locator('.pop, .menu, dialog[open]').count(), await t.page.locator(`${DEMO} .irow b`).allTextContents(), await t.events()], [0, ['Wien'], ['change']]);
      t.is('R-7.10 letzte Kachel mit Papierkorb und Anzahl', await demo(t).entry(), { title: 'Zuletzt gelöscht', count: '1', icon: true, last: true }); t.is('R-1.8 angesagt', await spoken(t.page), '‚Rom‘ nach ‚Zuletzt gelöscht‘ verschoben');
    }],
    ['Liste offen', async t => { await demo(t).open(); await t.settle(); t.is('R-7.10 Kopf mit ‹, Anzahl, Hinweis zur Frist, Kachel mit Datum und Restzeit', await demo(t).list(), { back: 'Einträge', title: 'Zuletzt gelöscht', count: '1 Eintrag', note: 'Gelöschte Einträge bleiben hier 30 Tage. Danach werden sie endgültig gelöscht.', rows: ['k1 | Rom | Gelöscht am 19.11.2026 · noch 30 Tage'] }); }],
    ['Kontextmenü', async t => { await press(t, demo(t), 'k1'); t.is('R-7.10, APD-136/Y-8 dieselben zwei Aktionen, Kachel getönt', [await demo(t).menu(), await demo(t).tinted('k1')], [['Wiederherstellen', 'Endgültig löschen'], true]); }],
    ['Wiederhergestellt', async t => { await t.events(); await demo(t).choose('Wiederherstellen'); await t.settle(); t.is('APD-136/Y-8 zurück in der Liste, nichts mehr offen', [await t.page.locator(`${DEMO} .irow b`).allTextContents(), await demo(t).entry(), await t.events(), await t.page.locator('.menu, .pop, .on').count()], [['Wien', 'Rom'], null, ['change', 'restore – k1'], 0]); t.is('R-1.8 angesagt', await spoken(t.page), '‚Rom‘ wiederhergestellt'); }],
    ['Endgültig gelöscht', async t => {
      await t.page.locator(`${DEMO} [data-del="k2"]`).click(); await t.settle(); await demo(t).back(); await t.settle(); await demo(t).open(); await t.settle(); await press(t, demo(t), 'k2'); await t.events(); await demo(t).choose('Endgültig löschen'); await t.settle(); t.is('R-4.12 fragt mit Standardtext, noch nichts geschehen', [await demo(t).question(), await t.events()], [['‚Wien‘ endgültig löschen? Das kann nicht rückgängig gemacht werden.'], []]);
      await demo(t).choose('Endgültig löschen'); await t.settle(); t.is('weg, die Liste ist leer und schließt', [await t.events(), await demo(t).entry(), await t.page.locator(`${DEMO} .irow b`).allTextContents()], [['change', 'purge – k2'], null, ['Rom']]);
    }, behaviour],

    ['In der Seitenleiste', async t => { if (t.phone) { await t.page.locator('#back').click(); await t.settle(); } await t.events(); await t.page.evaluate(ownList); await t.settle(); t.is('R-7.10 abgelaufen (nach 7 Tagen) und kaputt fällt weg, gemeldet', [await own(t).entry(), await t.events(), (await data(t)).gone], [{ title: 'Zuletzt gelöscht', count: '3', icon: true, last: true }, ['own change'], ['g1', 'g6', 'g0']]); t.is('größerer Abstand darüber, Anzahl grau rechts', await t.page.locator('#side .ad-recentlydeleted-entry').evaluate(e => [getComputedStyle(e).marginTop, getComputedStyle(e.querySelector('.ad-recentlydeleted-count')).marginLeft !== '0px']), ['18px', true]); }],
    ['Eigene Liste offen', async t => { await t.events(); await own(t).open(); await t.settle(); t.is('zuletzt gelöschte oben, eigene Frist und Wörter, Zeile der App, ‚noch 1 Tag‘', [await own(t).list(), await t.events()], [{ back: 'Reisen', title: 'Zuletzt gelöscht', count: '3 Reisen', note: NOTE, rows: ['g0 | Eben | Eben | Gelöscht am 19.11.2026 · noch 7 Tage', 'g1 | Gestern | Gestern | Gelöscht am 18.11.2026 · noch 6 Tage', 'g6 | Fast weg | Fast weg | Gelöscht am 13.11.2026 · noch 1 Tag'] }, ['own open']]);
      const l = await t.page.evaluate(() => { const r = s => side.querySelector(s).getBoundingClientRect(), n = side.querySelector('.ad-recentlydeleted-note'), c = getComputedStyle(n); return { round: r('.ad-recentlydeleted-back').width, order: r('.ad-recentlydeleted-back').right <= r('h2').left && r('h2').right <= r('[aria-label="Ende"]').left, inside: Boolean(n.closest('.side-list')), font: c.fontSize }; }); t.is('‹ links, end rechts, der Hinweis rollt mit der Liste', l, { round: 44, order: true, inside: true, font: '13px' }); }],
    ['Eintrag angetippt', async t => {
      await t.page.locator('#side [data-id="g6"]').click(); await t.settle(); t.is('blau ist nur er', await t.page.locator('#side .current').evaluateAll(l => l.map(e => e.dataset.id)), ['g6']);
      const n = t.page.locator('#ownPreview .ad-recentlydeleted-notice'); t.is('R-7.10 Hinweis mit Löschdatum und Restzeit', [(await n.locator('.ad-notice-content').innerText()).replace(/\s+/g, ' ').trim(), await n.getByRole('button').allTextContents()], ['Diese Reise ist gelöscht. Gelöscht am 13.11.2026 – wird in 1 Tag endgültig gelöscht. Wiederherstellen', ['Wiederherstellen']]);
    }],
    ['Aus dem Hinweis zurückgeholt', async t => { await t.events(); await t.page.locator('#ownPreview').getByRole('button', { name: 'Wiederherstellen' }).evaluate(b => b.click()); await t.settle(); t.is('RLB-126 zurück in den Daten, nicht mehr als gelöscht vermerkt', [await data(t), await t.events(), await t.page.evaluate(() => [window.__own.data.trips.at(-1), window.__own.data.deleted.map(x => x.id)])], [{ trips: ['t1', 't2', 'g6'], gone: ['g1', 'g0'], purged: [] }, ['own change', 'own restore · g6, notice'], [{ id: 'g6', name: 'Fast weg', note: '<i>Fast weg</i>' }, ['g0', 'g1']]]); await t.page.evaluate(() => document.querySelector('#ownPreview').remove()); }, behaviour],
    ['Abfrage an der Kachel', async t => { await t.page.evaluate(() => { window.__own.current = null; window.__own.draw(); }); await press(t, own(t), 'g1'); await own(t).choose('Endgültig löschen'); await t.settle(); t.is('R-4.12 eigener Text, Kachel getönt', [await own(t).question(), await own(t).tinted('g1')], [['Reise ‚Gestern‘ für immer löschen?'], true]); }],
    ['Liste neu gebaut', async t => { await t.page.evaluate(() => window.__own.draw()); await t.settle(); t.is('APD-154/T-3 die Abfrage bleibt an der neuen Kachel', [(await own(t).question()).length, await own(t).tinted('g1')], [1, true]); }, behaviour],
    ['Abgelehnt', async t => { await t.events(); await own(t).choose('Abbrechen'); await t.settle(); t.is('R-4.12 alles, wie es war', [(await own(t).list()).rows.length, await own(t).tinted('g1'), await t.page.locator('.pop').count(), await t.events()], [t.theme === 'light' ? 2 : 3, false, 0, []]); }],
    ['Gewischt', async t => { const s = swipeactionsHandle(t.page, '#side'); await s.drag('[data-id="g1"]', [-160, 0]); await s.release(); await t.settle(); const l = await s.look('[data-id="g1"]'); t.is('R-7.8 dieselben Aktionen, kurze Wörter', l.buttons.map(b => [b.name, b.word]), [['Wiederherstellen', 'Wiederherstellen'], ['Endgültig löschen', 'Löschen']]); }],
    ['Abfrage an der Kapsel', async t => { await swipeactionsHandle(t.page, '#side').choose('Endgültig löschen'); await t.settle(); t.is('R-4.12 fragt', (await own(t).question()).length, 1); }],
    ['An der Kapsel bestätigt', async t => { await t.events(); await own(t).choose('Endgültig löschen'); await t.settle(); const d = await data(t); t.is('RLB-126 weg, für den Abgleich vermerkt', [d.gone.includes('g1'), d.purged, await t.events()], [false, ['g1'], ['own change', 'own purge · g1']]); }],
    ['Zurück', async t => { await own(t).back(); await t.settle(); t.is('‹ führt zur Hauptliste', [await own(t).list(), await t.events()], [null, ['own close']]); }],
    ['Löschen über das Menü', async t => { await press(t, own(t), 't2'); await t.events(); await own(t).choose('Löschen'); await t.settle(); const d = await data(t); t.is('ohne Abfrage, Zeitpunkt und Gerät gemerkt', [await t.page.locator('.pop').count(), d.gone[0], await t.events(), await t.page.evaluate(() => { const x = window.__own.data.trash[0]; return [x.at === Date.now(), x.on === AD.deviceName(), x.item.name]; })], [0, 't2', ['own change'], [true, true, 'Wien & <b>Graz</b>']]); await own(t).open(); await t.settle(); t.ok('Titel ist Text', (await own(t).list()).rows[0].startsWith('t2 | Wien & <b>Graz</b> | Gelöscht am 19.11.2026')); }],
    ['Über Mitternacht', async t => { await t.events(); await t.elapse(10 * 3600000); t.is('um 0:00 ein Tag weniger', (await own(t).list()).rows.map(r => r.split(' · ')[1]), Array((await data(t)).gone.length).fill('noch 6 Tage')); }, behaviour],
    ['Frist vorbei', async t => { await t.events(); await t.elapse(7 * 24 * 3600000); await t.page.evaluate(() => window.__own.draw()); t.is('R-7.10 weg, gemeldet, keine Kachel', [(await data(t)).gone, (await t.events()).includes('own change'), await own(t).entry()], [[], true, null]); }, behaviour],

    ['Schnittstelle', async t => {
      t.is('daysLeft, purgeAll, unbekannte Einträge, Zeitumstellung, Fehler', await t.page.evaluate(DAY => {
        window.__own.swipe.disconnect(); const d = { list: [{ id: 'a', title: 'A' }], deleted: [{ id: 'a' }, { id: 'b' }] }, seen = [], r = {}, now = Date.now(), box = document.createElement('div'), b = AD.createRecentlydeleted(box, { data: () => d, list: 'list' }); for (const n of ['change', 'restore', 'purge']) b.on(n, e => seen.push(e ? `${n} ${e.id}` : n)); b.on('gibtesnicht', () => {})(); b.on('change', 'keine Funktion')();
        r.empty = [b.items, d.recentlyDeleted, b.entryHtml(), b.noticeHtml('x'), b.actions(null), b.actions(box), b.daysLeft('x')]; b.remove(null); b.restore('x'); b.purge('x'); b.purgeAll(); r.silent = [...seen];
        const item = d.list[0]; b.remove(item); item.title = 'geändert'; r.copy = [b.items[0].item.title, b.daysLeft('a')]; b.remove({ id: 'b', title: '' }); r.twice = [b.items.length, (b.remove({ id: 'b', title: 'B' }), b.items.length)]; r.plural = /2 Einträge/.test(b.listHtml()); r.short = b.actions({ dataset: { id: 'a' } }).map(x => x === 'sep' ? x : [x.shortTitle, Boolean(x.red)]);
        seen.length = 0; b.purgeAll(); r.all = [seen.splice(0), b.items.length, d.deleted.map(x => x.purged ?? false)];
        d.recentlyDeleted = [{ id: 'z', item: { title: 'Z' }, at: new Date(2026, 9, 24, 23, 59).getTime() }, { id: 'y', item: { title: 'Y' }, at: now + DAY }]; r.dst = b.daysLeft('z') + Math.round((Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()) - Date.UTC(2026, 9, 24)) / DAY); r.future = b.daysLeft('y');
        const error = console.error, said = []; console.error = x => said.push(x); const none = AD.createRecentlydeleted(null, { data: () => null, list: 'x' }); r.none = [none.items, none.entryHtml()]; none.remove({ id: 'q' }); none.purgeAll(); console.error = error; r.said = said; r.mark = box.dataset.adBean; return r;
      }, DAY), { empty: [[], [], '', '', [], [], 0], silent: [], copy: ['A', 30], twice: [2, 2], plural: true, short: [['Wiederherstellen', false], 'sep', ['Löschen', true]], all: [['change', 'purge b', 'purge a'], 0, [true, true]], dst: 30, future: 31, none: [[], ''], said: ['recentlydeleted: root fehlt'], mark: 'recentlydeleted' });
    }, behaviour],
  ],
  counterchecks: {
    rule: { red: ['test'], both: true, file: 'beans/recentlydeleted/bean.js', from: "n === 1 ? 'noch 1 Tag' : `noch ${n} Tage`", to: "n === 1 ? 'noch 1 Tag' : `noch ${n - 1} Tage`", steps: ['Gelöscht', 'Liste offen'] },
    behaviour: { red: ['test', 'compare', 'picture'], file: 'beans/recentlydeleted/bean.js', from: '.sort((a, b) => b.at - a.at)', to: '.sort((a, b) => a.at - b.at)', steps: ['In der Seitenleiste', 'Eigene Liste offen'] },
    structure: { red: ['compare'], file: 'beans/recentlydeleted/bean.js', from: '<span class="ad-recentlydeleted-count">', to: '<span class="ad-recentlydeleted-count" title="x">', steps: ['Gelöscht'] },
    appearance: { red: ['picture'], file: 'beans/recentlydeleted/bean.css', from: 'flex: none; color: var(--accent); }', to: 'flex: none; color: var(--danger); }', steps: ['Gelöscht'] },
  },
};
