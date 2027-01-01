// Prüfungen zu v6/flow/format.js an der ganzen Seite, mit der echten Datenbank (Zentralkern-Architektur 11.4, APD-149). Aufruf: node tests/flow.mjs format
// Die Schritte selbst prüft v6/flow/test.mjs, den Vorgang in der Datenbank v6/ports/storage/test.mjs
import { app as help } from './data.mjs';

// v(n): die Probe-App im Format n. 2 nennt title in name um, 3 schreibt ihn groß
const app = `${help}
window.steps = { 2: (e, { rename }) => { rename(e, 'title', 'name'); }, 3: e => { e.name = e.name.toUpperCase(); } };
window.v = (n, more = steps) => { const field = n > 1 ? 'name' : 'title'; __flow.flowTasks.length = before; __flow.flowTasks.push({ id: 'view', start: ({ app }) => { app.data.view(() => { drawn.push(app.data.entries.map(e => e[field]).join()); }); } });
  const migrations = Object.fromEntries(Object.entries(more).filter(([k]) => k <= n)); return window.app = make({ model: { entry: 'trip', format: n, ...n > 1 ? { migrations } : {}, fields: { [field]: { type: 'toggle' } }, items: { entry: 'item', fields: { title: { type: 'toggle' } } } } }); };
window.before = __flow.flowTasks.length; window.launch = async (...a) => { drawn.length = 0; await v(...a).launch(); return drawn; }; window.store = () => __flow.storagePort.openStore('probe');`;
const one = { views: ['iPad'], app };

export const cases = {
  'alte Daten, neue App': { ...one, run: async ({ page, t }) => {
    await page.evaluate(async () => { await fill(); localStorage.setItem('probe.pending.1.x', JSON.stringify({ a: E({ title: 'nachgeholt' }, 5) })); });
    t.same('angehoben, bevor etwas zu sehen ist, auch was beim Beenden liegen blieb', await page.evaluate(async () => [await launch(3), notes().length, (await store().previous()).entries.a.values.title]), [['NACHGEHOLT,B'], 0, 'A']);
    await page.reload(); t.same('beim nächsten Start nicht noch einmal', await page.evaluate(async () => { const all = await launch(3, { 2: () => { throw new Error('noch einmal'); }, 3: () => { throw new Error('noch einmal'); } }); app.data.update('a', e => { e.name = 'klein'; }); return [[...all], await app.data.save()]; }), [['NACHGEHOLT,B'], true]);
  } },
  'bricht mittendrin ab': { ...one, run: async ({ page, t }) => {
    t.same('die App startet nicht, die Daten sind unverändert', await page.evaluate(async () => { await fill(); const e = await launch(3, { 2: steps[2], 3: e => { if (e.id === 'b') throw new Error('kaputter Schritt'); } }).then(() => null, e => e.message); return [e, drawn, (await raw('getAll')).map(e => e.values.title), await store().previous()]; }), ['kaputter Schritt', [], ['A', 'B'], null]);
    await page.reload(); t.same('der nächste Start hebt an', await page.evaluate(() => launch(3)), ['A,B']);
  } },
  'zwei Fenster, eines mit der alten Fassung': { ...one, run: async ({ page, open, t }) => {
    await page.evaluate(async () => { await fill(); await launch(1); }); const other = await open({ app }); await other.evaluate(() => launch(2));
    t.same('das alte Fenster speichert nicht mehr dazwischen, die Änderung bleibt sichtbar', await page.evaluate(async () => { app.data.update('a', e => { e.title = 'im alten geändert'; }); return [await app.data.save(), app.data.get('a').title, app.data.error.name, app.data.unsaved]; }), [false, 'im alten geändert', 'VersionError', ['a']]);
    t.same('das neue arbeitet weiter', await other.evaluate(async () => { app.data.update('b', e => { e.name = 'B2'; }); return app.data.save(); }), true); const next = await open({ app }); t.same('der nächste Start hat beides', await next.evaluate(() => launch(2)), ['im alten geändert,B2']);
  } },
  'zwei Fenster starten zugleich': { ...one, run: async ({ page, open, t }) => {
    await page.evaluate(() => fill()); const other = await open({ app }); const run = p => p.evaluate(() => launch(2, { 2: (e, { rename }) => { rename(e, 'title', 'name'); e.name += '!'; } }));
    t.same('angehoben wird einmal', await Promise.all([run(page), run(other)]), [['A!,B!'], ['A!,B!']]);
  } },
  'Daten aus einer neueren App': { ...one, run: async ({ page, open, t }) => {
    await page.evaluate(async () => { await fill(); await launch(3); app.data.update('a', e => { e.stars = 5; e.items.push({ title: 'Hut', color: 'rot' }); }); await app.data.save(); }); const old = await open({ app });
    t.same('die ältere App startet und ändert, was sie kennt', await old.evaluate(async () => { await launch(1); app.data.update('a', e => { e.title = 'alt'; e.items[0].title = 'Mütze'; }); return app.data.save(); }), true);
    const next = await open({ app }); t.same('nichts ging verloren, und es wird nicht noch einmal angehoben', await next.evaluate(async () => { await launch(3); const { id, changedAt, items: [{ id: _, ...item }], ...a } = app.data.get('a'); return [a, item]; }), [{ name: 'A', stars: 5, title: 'alt', changedOn: 'iPad' }, { title: 'Mütze', color: 'rot' }]);
  } },
};

const F = 'flow/format.js', D = 'flow/data.js';
export const faults = {
  'nicht angehoben': { file: D, find: 'await store.upgrade(); let error', replace: 'let error', expect: 'bricht ab', step: 'alte Daten, neue App' },
  'Abbruch verschwiegen': { file: D, find: 'await store.upgrade(); let error', replace: 'await store.upgrade().catch(() => {}); let error', expect: 'die App startet nicht', step: 'bricht mittendrin ab' },
  'ein Schritt ausgelassen': { file: F, find: 'let n = from + 1', replace: 'let n = from + 2', expect: 'bricht ab', step: 'alte Daten, neue App' },
  'altes Fenster speichert dazwischen': { file: 'ports/storage/store.js', find: 'else checkFormat(there.result);', replace: '', expect: 'bricht ab', step: 'zwei Fenster, eines mit der alten Fassung' },
  'zweimal angehoben': { file: 'ports/storage/store.js', find: "info.put(format, 'format');", replace: '', expect: 'angehoben wird einmal', step: 'zwei Fenster starten zugleich' },
  'Unbekanntes gelöscht': { file: 'base/merge.js', find: 'if (field in from.values) values[field]', replace: "if (field in from.values && field !== 'name') values[field]", expect: 'nichts ging verloren', step: 'Daten aus einer neueren App' },
};
