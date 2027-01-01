// Prüfungen zu den Einstellungen des Benutzers in den Daten (v6/flow/persistence.js, Zentralkern-Architektur 5.6, Ebene 3, APD-149). Aufruf: node tests/flow.mjs settings
import { app as help } from './data.mjs';

// boot() startet die Probe-App mit ‚Zuletzt gelöscht‘ (App: 90 Tage) und merkt sich den Ablauf. days(): was gilt und woher
const app = `${help}
window.boot = async (beans = { recentlydeleted: { days: 90 } }) => { __flow.flowTasks.push({ id: 'view', start(f) { window.flow = f; f.app.data.view(() => { drawn.push(f.settings.get('recentlydeleted.days')); }); } }); window.app = make({ uses: ['recentlydeleted', 'searchfield'], beans }); await app.launch(); };
window.days = () => [flow.settings.get('recentlydeleted.days'), flow.settings.origin('recentlydeleted.days')];`;
const one = { views: ['iPad'], app };

export const cases = {
  'eingestellt und wieder da': { ...one, run: async ({ page, open, t }) => {
    t.same('zuerst gilt die App, dann der Benutzer, und die Ansicht zeichnet neu', await page.evaluate(async () => { await fill(); await boot(); const before = days(); app.data.set('recentlydeleted.days', 7); const now = days(); await app.data.save(); return [before, now, drawn, app.data.entries.length]; }), [[90, 'app'], [7, 'user'], [90, 7], 2]);
    const other = await open({ app }); t.same('beim nächsten Start', await other.evaluate(async () => { await boot(); return [days(), drawn]; }), [[7, 'user'], [7]]);
    await page.evaluate(() => { app.data.set('recentlydeleted.days', 14); }); t.same('im anderen Fenster von selbst', await other.waitForFunction(() => drawn.at(-1) === 14).then(() => other.evaluate(() => days())), [14, 'user']);
    t.same('zurückgesetzt gilt wieder die App, auf dem Gerät steht nichts davon', await page.evaluate(() => { app.data.set('recentlydeleted.days', undefined); return [days(), localStorage.getItem('probe.device')]; }), [[90, 'app'], null]);
    t.same('eine neue Bean bekommt sie', await page.evaluate(() => { app.data.set('searchfield.scope', 'entry'); return [flow.settings.get('searchfield.scope'), flow.settings.origin('searchfield.scope')]; }), ['entry', 'user']);
  } },
  'falsch und unbekannt': { ...one, run: async ({ page, t }) => {
    t.same('ein Fehler nennt den Vorschlag, geändert ist nichts', await page.evaluate(async () => { await boot(); const e = (k, v) => { try { app.data.set(k, v); return ''; } catch (x) { return x.message; } }; return [e('recentlydeleted.day', 1), e('searchfield.scope', 'entri'), app.data.settings]; }), ['Einstellung ‚recentlydeleted.day‘ gibt es nicht, gemeint ist ‚recentlydeleted.days‘?', 'Einstellung ‚searchfield.scope‘: ‚entri‘ gibt es nicht, gemeint ist ‚entry‘?', {}]);
    await page.reload(); t.same('aus einer neueren App: gilt nicht und bleibt gespeichert', await page.evaluate(async () => { await fill({ '#settings': E({ 'neu.bar': 1, 'searchfield.scope': 'all', 'recentlydeleted.days': 5 }) }); await boot(); app.data.set('recentlydeleted.days', 6); await app.data.save(); return [days()[0], flow.settings.get('searchfield.scope'), (await raw('get', '#settings')).values]; }), [6, 'item', { 'neu.bar': 1, 'searchfield.scope': 'all', 'recentlydeleted.days': 6 }]);
  } },
};

const P = 'flow/persistence.js', D = 'flow/data.js';
export const faults = {
  'nicht nach jeder Änderung gelesen': { file: P, find: '{ configurable: true, get: () => Object.fromEntries(Object.entries(data.settings).filter(([key, value]) => fits(key, value))) }', replace: '{ configurable: true, value: Object.fromEntries(Object.entries(data.settings).filter(([key, value]) => fits(key, value))) }', expect: 'dann der Benutzer', step: 'eingestellt und wieder da' },
  'Unbekanntes gilt': { file: P, find: '.filter(([key, value]) => fits(key, value))', replace: '', expect: 'aus einer neueren App', step: 'falsch und unbekannt' },
  'nicht geprüft': { file: D, find: 'if (value !== undefined) checkSetting(key, value);', replace: '', expect: 'ein Fehler nennt den Vorschlag', step: 'falsch und unbekannt' },
  'steht unter den Einträgen': { file: D, find: 'found?.entry && !found.bin && !isOwn(id)', replace: 'found?.entry && !found.bin', expect: 'zuerst gilt die App', step: 'eingestellt und wieder da' },
};
