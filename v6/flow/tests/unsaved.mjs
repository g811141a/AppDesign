// Prüfungen zu v6/flow/unsaved.js: ‚Noch nicht gespeichert‘ bleibt, bis es gelungen ist (Zentralkern-Architektur 6.6 und 6.9, APD-149). Aufruf: node tests/flow.mjs unsaved
import { app as help } from './data.mjs';

// boot() startet die Probe-App, look() ist, was ein Hinweis zeigen würde, states: alle Wechsel
const app = `${help}
window.boot = async more => { window.app = make(more); await app.launch(); window.states = []; app.unsaved.on('change', () => states.push(app.unsaved.state)); };
window.look = () => [app.unsaved.state, app.unsaved.error?.name ?? null, app.unsaved.kept]; window.set = (id, title) => { app.data.update(id, e => { e.title = title; }); return app.data.save(); };
window.locked = on => { const s = Storage.prototype; window.setItem0 ??= s.setItem; s.setItem = on ? () => { throw new DOMException('voll', 'QuotaExceededError'); } : window.setItem0; };`;
const one = { views: ['iPad'], app };

export const cases = {
  'bleibt, bis es gelungen ist': { ...one, run: async ({ page, t }) => {
    t.same('vorher nichts, danach offen', await page.evaluate(async () => { await fill(); await boot(); const before = look(); full(true); await set('a', 'A2'); return [before, look(), states]; }), [[null, null, true], ['open', 'QuotaExceededError', true], ['open']]);
    t.same('erneut versucht, es geht immer noch nicht: der Hinweis bleibt', await page.evaluate(async () => { states.length = 0; const run = app.unsaved.retry(); const same = app.unsaved.retry() === run; return [same, await run, states, look()[0]]; }), [true, false, ['saving', 'open'], 'open']);
    await page.reload(); t.same('auch nach dem Neuladen, mit der Änderung', await page.evaluate(async () => { full(true); await boot(); return [look(), app.data.get('a').title]; }), [['open', 'QuotaExceededError', true], 'A2']);
    t.same('wieder Platz: gespeichert, der Hinweis ist weg', await page.evaluate(async () => { full(false); return [await app.unsaved.retry(), states, look(), (await raw('get', 'a')).values.title]; }), [true, ['saving', null], [null, null, true], 'A2']);
    t.same('die nächste Änderung räumt ihn ebenso weg', await page.evaluate(async () => { full(true); await set('a', 'A3'); const open = look()[0]; full(false); await set('b', 'B2'); return [open, look()[0], (await raw('get', 'a')).values.title]; }), ['open', null, 'A3']);
  } },
  'übersteht keinen Neustart': { ...one, run: async ({ page, t }) => {
    t.same('weder Datenbank noch Notiz: kept ist false, bis es wieder geht', await page.evaluate(async () => { await fill(); await boot(); full(true); locked(true); await set('a', 'A2'); const now = look(); locked(false); await app.unsaved.retry(); return [now, look()]; }), [['open', 'QuotaExceededError', false], ['open', 'QuotaExceededError', true]]);
  } },
  'die App ist anderswo schon neuer': { ...one, run: async ({ page, t }) => {
    const raise = () => page.evaluate(async () => { await fill(); await boot(); await __flow.storagePort.openStore('probe', { format: 2, raise: (id, e) => e }).upgrade(); });
    await raise(); await page.evaluate(() => { locked(true); window.still = true; return set('a', 'A2'); }); await page.click('#msg [data-x]'); t.same('ohne Notiz lädt es nicht neu', await page.evaluate(async () => [await app.unsaved.retry(), await new Promise(ok => setTimeout(ok, 200, still)), look()]), [false, true, ['open', 'VersionError', false]]);
    const loaded = page.waitForEvent('load'); await page.evaluate(() => { locked(false); app.unsaved.retry().catch(() => {}); }); await loaded; t.same('mit Notiz lädt es neu, und die neue Fassung hat die Änderung', await page.evaluate(async () => {
      window.app = make({ model: { entry: 'trip', format: 2, migrations: { 2: () => {} }, fields: { title: { type: 'toggle' } } } }); await app.launch(); return ['still' in window, app.data.get('a').title, look()[0]]; }), [false, 'A2', null]);
  } },
  'Backup erstellen': { ...one, run: async ({ page, open, t }) => {
    t.same('ruft die Bean backup, der Hinweis bleibt', await page.evaluate(async () => { window.calls = []; __flow.define('backup', { scope: 'app', create: () => ({ create: a => { calls.push(a); return 'Datei'; } }) }); await fill(); await boot({ uses: ['backup'] }); full(true); await set('a', 'A2'); return [await app.unsaved.backup('#knopf'), calls, look()[0]]; }), ['Datei', ['#knopf'], 'open']);
    const plain = await open({ app }); t.same('ohne die Bean gibt es die Schaltfläche nicht', await plain.evaluate(async () => { await boot(); return app.unsaved.backup; }), null);
  } },
};

const U = 'flow/unsaved.js';
export const faults = {
  'beim Start vergessen': { file: U, find: "data.on('save', look); look();", replace: "data.on('save', look);", expect: 'auch nach dem Neuladen', step: 'bleibt, bis es gelungen ist' },
  'verschwindet beim Versuch': { file: U, find: "saving ? 'saving' : 'open'", replace: "saving ? null : 'open'", expect: 'erneut versucht', step: 'bleibt, bis es gelungen ist' },
  'bleibt danach stehen': { file: U, find: "data.on('save', look);", replace: '', expect: 'die nächste Änderung räumt', step: 'bleibt, bis es gelungen ist' },
  'zwei Versuche zugleich': { file: U, find: 'saving ??= (async', replace: 'saving = (async', expect: 'erneut versucht', step: 'bleibt, bis es gelungen ist' },
  'Gefahr verschwiegen': { file: U, find: 'data.error?.kept !== false', replace: 'true', expect: 'weder Datenbank noch Notiz', step: 'übersteht keinen Neustart' },
  'lädt neu und verliert': { file: 'flow/navigation.js', find: ' || data.unsaved.length && data.error?.kept === false) return false;', replace: ') return false;', expect: 'bricht ab', step: 'die App ist anderswo schon neuer' },
  'lädt nie neu': { file: U, find: 'await app.navigation?.reload();', replace: ';', expect: 'bricht ab', step: 'die App ist anderswo schon neuer' },
};
