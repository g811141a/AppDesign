// Prüfungen zu ‚Zuletzt gelöscht‘ im Ablauf (v6/flow/backup.js, data.js): die Bean recentlydeleted mit den Einträgen aus der Datenbank (R-7.10, R-4.12, Zentralkern-Architektur 11.6, APD-149)
// Aufruf: node tests/flow.mjs recentlydeleted. Aussehen und Verhalten der Bean selbst prüft tests/bean.mjs recentlydeleted
import { app as help } from './data.mjs';

// boot() startet die Probe-App mit der Bean in einer Ansicht: Liste, darunter die Kachel ‚Zuletzt gelöscht‘, oder nach open deren Liste. look() ist, was dort steht
const app = `${help}
const DAY = 86400000; window.ago = days => Date.now() - days * DAY; window.binned = (title, days, more = {}) => ({ values: { title, ...more, '#deleted': { at: ago(days), on: 'iPad' } }, at: { title: 1, '#deleted': ago(days) } });
window.boot = async more => {
  window.app = make({ uses: ['recentlydeleted'], ...more }); await app.launch(); window.flow = app; const el = document.getElementById('side'); window.log = []; window.opened = false;
  window.bin = __views.create('recentlydeleted', { element: el, nouns: ['Reise', 'Reisen', 'Diese Reise'] }); for (const n of ['change', 'restore', 'purge', 'open', 'close']) bin.on(n, i => log.push(i?.id ? n + ' ' + i.id : n)); bin.on('open', () => { opened = true; view.draw(); }); bin.on('close', () => { opened = false; view.draw(); });
  window.view = app.data.view(() => { const list = app.data.entries; AD.setHtml(el, opened ? bin.listHtml() : list.map(e => '<button data-id="' + e.id + '">' + e.title + '</button>').join('') + bin.entryHtml() + bin.items.map(x => bin.noticeHtml(x.id)).join('')); });
};
window.look = () => { const side = document.getElementById('side'); return [...side.querySelectorAll('[data-id]')].map(b => b.textContent.trim()).concat(side.querySelector('.ad-recentlydeleted-count')?.textContent ?? '-'); };
window.reading = async id => { const store = __flow.storagePort.openStore('probe'); return store.read(id); }; window.gone = async () => (await __flow.storagePort.openStore('probe').readAll()).deleted;
// Was E mit dem Container macht: eine Ansicht öffnen
__flow.flowTasks.push({ id: 'views', start: flow => { window.__views = flow.container.open(); return true; } });`;
const one = { views: ['iPad'], app }, soon = page => page.evaluate(() => new Promise(ok => setTimeout(ok, 50)));

export const cases = {
  'löschen, ansehen, wiederherstellen': { app, run: async ({ page, t }) => {
    const live = () => page.evaluate(() => look()); await page.evaluate(async () => { await fill({ a: E({ title: 'A', note: 'bleibt', 'items/i/': true, 'items/i/#': 1, 'items/i/title': 'Hut', 'items/w/title': 'früher gelöscht' }, 5), b: E({ title: 'B' }) }); await boot(); });
    t.same('vorher keine Kachel', await live(), ['A', 'B', '-']); await page.evaluate(() => bin.remove(app.data.get('a'))); await soon(page); t.same('gelöscht ohne Frage: aus der Liste, die Kachel zeigt 1', [await live(), await page.evaluate(() => [log, document.querySelectorAll('.pop').length, app.data.get('a')])], [['B', '1'], [['change'], 0, null]]);
    t.same('in der Datenbank bleibt er ganz', await page.evaluate(async () => { await app.data.save(); const { values, at } = await reading('a'); const { '#deleted': d, ...rest } = values; return [rest, Math.abs(Date.now() - d.at) < 5000, d.on.length > 0, at.title, await gone()]; }), [{ title: 'A', note: 'bleibt', 'items/i/': true, 'items/i/#': 1, 'items/i/title': 'Hut', 'items/w/title': 'früher gelöscht' }, true, true, 5, {}]);
    await page.evaluate(() => document.querySelector('.ad-recentlydeleted-entry').click()); t.same('ansehen: in der Liste, mit der Frist', await page.evaluate(() => [log.splice(0), document.querySelector('.ad-recentlydeleted-left').textContent.includes('noch 30 Tage'), document.querySelector('.ad-recentlydeleted-note').textContent, bin.items[0].item.items]), [['change', 'open'], true, 'Gelöschte Reisen bleiben hier 30 Tage. Danach werden sie endgültig gelöscht.', [{ title: 'Hut', id: 'i' }]]);
    await page.reload(); await page.evaluate(() => boot()); t.same('auch nach dem Neuladen', await live(), ['B', '1']);
    await page.evaluate(() => document.querySelector('.ad-recentlydeleted-notice button').click()); await soon(page); t.same('wiederhergestellt, mit Untereintrag, der früher gelöschte bleibt weg', [await live(), await page.evaluate(async () => { await app.data.save(); return [log, app.data.get('a').items, (await reading('a')).at.title, '#deleted' in (await reading('a')).values]; })], [['A', 'B', '-'], [['change', 'restore a'], [{ title: 'Hut', id: 'i' }], 5, false]]);
  } },
  'endgültig löschen': { app, run: async ({ page, t }) => {
    await page.evaluate(async () => { await fill({ a: E({ title: 'A' }), b: binned('B', 1), c: binned('C', 2), d: binned('D', 3) }); await boot(); opened = true; view.draw(); });
    t.same('zuletzt Gelöschtes zuerst', await page.evaluate(() => bin.items.map(x => x.id)), ['b', 'c', 'd']);
    const act = await page.evaluateHandle(() => { const a = bin.actions(document.querySelector('[data-id="b"]')); window.done = a[2].act({ sourceView: document.querySelector('[data-id="b"]') }); return a; }); await act.dispose(); await page.locator('.pop button', { hasText: 'Abbrechen' }).click(); t.same('fragt zuerst, Abbrechen ändert nichts', await page.evaluate(async () => { await done; return bin.items.length; }), 3);
    await page.evaluate(() => { window.done = bin.actions(document.querySelector('[data-id="b"]'))[2].act({}); }); await page.locator('.pop button', { hasText: 'Endgültig löschen' }).click(); t.same('weg, auch aus der Datenbank', await page.evaluate(async () => { await done; await app.data.save(); return [bin.items.map(x => x.id), log, await reading('b'), Object.keys(await gone()), await reading('#expired')]; }), [['c', 'd'], ['change', 'purge b'], null, ['b'], null]);
    t.same('alle auf einmal', await page.evaluate(async () => { log.length = 0; bin.purgeAll(); await app.data.save(); return [bin.items, log, Object.keys(await gone()), app.data.entries.length]; }), [[], ['change', 'purge c', 'purge d'], ['b', 'c', 'd'], 1]);
  } },
  'die Frist': { ...one, run: async ({ page, open, t }) => {
    await page.evaluate(async () => { await fill({ a: binned('A', 29), b: binned('B', 30), c: binned('C', 6), d: binned('D', 8), heute: E({ title: 'H' }, Date.now()) }); await boot(); }); t.same('30 Tage: beim Start weggeräumt, was darüber ist', await page.evaluate(async () => { await app.data.save(); return [bin.items.map(x => [x.id, bin.daysLeft(x.id)]), Object.keys(await gone()), (await reading('#expired'))?.values ?? null]; }), [[['c', 24], ['d', 22], ['a', 1]], ['b'], { b: true }]);
    const own = await open({ app }); await own.evaluate(async () => { await boot({ beans: { recentlydeleted: { days: 7 } } }); await app.data.save(); }); t.same('die App stellt 7 Tage ein', await own.evaluate(async () => [bin.items.map(x => x.id), Object.keys(await gone())]), [['c'], ['a', 'b', 'd']]);
    await own.evaluate(async () => { app.data.set('recentlydeleted.days', 5); await app.data.save(); }); await own.reload(); await own.evaluate(async () => { await boot(); await app.data.save(); }); t.same('der Benutzer 5 Tage', await own.evaluate(async () => [bin.items, Object.keys(await gone()).length]), [[], 4]);
  } },
  'ohne brauchbare Frist': { ...one, run: async ({ page, t }) => {
    for (const days of [0, -5]) t.same(`${days} Tage: nichts wird weggeräumt`, await page.evaluate(async days => { await fill({ b: binned('B', 400), d: binned('D', 1) }); await boot({ beans: { recentlydeleted: { days } } }); app.recentlyDeleted.expire(); await app.data.save(); const r = [app.data.recentlyDeleted.length, Object.keys(await gone())]; app.stop?.(); return r; }, days), [2, []]);
  } },
  'die Frist läuft ab, solange die App offen ist': { ...one, run: async ({ page, t }) => {
    await page.evaluate(async () => { await fill({ a: binned('A', 29), b: E({ title: 'B' }, Date.now()) }); await boot(); const now = Date.now; Date = class extends Date { constructor(...a) { super(...a.length ? a : [now() + 2 * 86400000]); } static now() { return now() + 2 * 86400000; } }; });
    t.same('zu sehen ist er nicht mehr, auch bevor ihn jemand wegräumt', await page.evaluate(() => [bin.items, app.data.recentlyDeleted.length]), [[], 1]); t.same('die Uhr (Teil C) räumt mit app.recentlyDeleted.expire() auf', await page.evaluate(async () => { app.recentlyDeleted.expire(); await app.data.save(); return [app.data.recentlyDeleted, Object.keys(await gone())]; }), [[], ['a']]);
  } },
  'Befehl mit der Rolle delete': { ...one, run: async ({ page, t }) => {
    const commands = { commands: [{ id: 'trip.delete', role: 'delete', execute: null }] }; t.same('fragt nicht und verschiebt', await page.evaluate(async c => { await fill(); c.commands[0].execute = (trip, { data }) => data.remove(trip); await boot(c); const r = await app.commands.run('trip.delete', 'a'); return [r, look(), bin.items.map(x => x.id)]; }, commands), [{ outcome: 'done' }, ['B', '1'], ['a']]);
    const plain = await page.evaluate(async () => { const other = make({ id: 'ohne' }); await other.launch(); other.data.add({ id: 'x', title: 'X' }); other.data.remove('x'); return [other.data.recentlyDeleted, 'recentlyDeleted' in other]; }); t.same('ohne die Bean ist es endgültig', plain, [[], false]);
  } },
  'zwei Fenster': { ...one, run: async ({ page, open, t }) => {
    await page.evaluate(async () => { await fill(); await boot(); }); const other = await open({ app }); await other.evaluate(() => boot()); await page.evaluate(() => bin.remove(app.data.get('a'))); t.same('dort gelöscht, hier auch', await other.waitForFunction(() => look().join() === 'B,1').then(() => true, () => false), true);
    await other.evaluate(() => bin.restore('a')); t.same('hier wiederhergestellt, dort auch', await page.waitForFunction(() => look().join() === 'A,B,-').then(() => true, () => false), true);
  } },
};

const F = 'flow/backup.js', D = 'flow/data.js', B = 'beans/recentlydeleted/bean.js';
export const faults = {
  'löscht gleich endgültig': { file: 'flow/persistence.js', find: "useBin: description.uses.includes('recentlydeleted')", replace: 'useBin: false', expect: 'die Kachel zeigt 1', step: 'löschen, ansehen, wiederherstellen' },
  'Gerät fehlt': { file: 'flow/persistence.js', find: 'device: deviceName,', replace: '', expect: 'in der Datenbank bleibt er ganz', step: 'löschen, ansehen, wiederherstellen' },
  'beim Start nicht geprüft': { file: F, find: ')); expire(); return', replace: ')); return', expect: '30 Tage', step: 'die Frist' },
  'Frist 0 räumt alles weg': { file: 'flow/usedays.js', find: 'limit > 0 ? trusted(limit) : null', replace: 'trusted(limit)', expect: 'nichts wird weggeräumt', step: 'ohne brauchbare Frist' },
  'ein Tag zu früh': { file: 'flow/usedays.js', find: 'day) >= limit;', replace: 'day) >= limit - 1;', expect: '30 Tage', step: 'die Frist' },
  'feste Frist': { file: F, find: "isOver(flow.settings.get('recentlydeleted.days'))", replace: 'isOver(30)', expect: 'die App stellt 7 Tage ein', step: 'die Frist' },
  'Abgelaufenes noch zu sehen': { file: B, find: '.filter(x => left(x.at) > 0)', replace: '.slice()', expect: 'auch bevor ihn jemand wegräumt', step: 'die Frist läuft ab, solange die App offen ist' },
  'nur der erste wird endgültig gelöscht': { file: F, find: 'ids.forEach(id => t.purge(id));', replace: 't.purge(ids[0]);', expect: 'alle auf einmal', step: 'endgültig löschen' },
  'Ablauf gilt als endgültig': { file: D, find: '[EXPIRED_ID]: { values:', replace: "['#x']: { values:", expect: '30 Tage', step: 'die Frist' },
  'andere Fenster erfahren nichts': { file: 'flow/windows.js', find: 'else data.receive(message.changes);', replace: '', expect: 'dort gelöscht, hier auch', step: 'zwei Fenster' },
  'ohne die Bean bleibt Unsichtbares liegen': { file: D, find: 'if (!useBin) {', replace: 'if (false) {', expect: 'ohne die Bean', step: 'Befehl mit der Rolle delete' },
};
