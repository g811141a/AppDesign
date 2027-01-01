// Prüfungen zu v6/flow/launch.js und description.js an der ganzen Seite (Zentralkern-Architektur 5.2, 6.2, APD-149). Aufruf: node tests/flow.mjs launch
// Jede Meldung zu einer falschen Beschreibung einzeln prüft v6/flow/test.mjs ohne Browser
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const example = (root, f) => readFileSync(join(root, 'notes/rebuild/code', f), 'utf8');
const small = `window.small = (more = {}) => ({ id: 'probe', version: '1.0.0', requires: AD.AD_VERSION, uses: ['decimal'], model: { entry: 'trip', format: 1, fields: { days: { type: 'decimal' } } }, ...more });`;

export const cases = {
  'der bisherige Aufruf bleibt gleich': async ({ page, open, t }) => {
    const look = () => {
      const out = {}, call = (name, ...args) => { try { const a = AD.createApplication(...args); out[name] = [Object.keys(a), a.name, a.version, a.built, a.requires, typeof a.launch, typeof a.refresh]; } catch (e) { out[name] = `${e.name}: ${e.message}`; } };
      call('wie das Reiselogbuch', { name: 'N', version: '1.0.0', built: '1.1.2027', requires: AD.AD_VERSION, serviceWorker: '' }); call('mit fremden Angaben', { name: 'N', version: '1.0.0', requires: AD.AD_VERSION, serviceWorker: '', id: 'x', uses: [] });
      call('ohne Angaben'); call('leer', {}); call('ohne Namen', { version: '1.0.0', requires: '0.0.0', serviceWorker: '' });
      const own = () => 'eigene'; AD.createApplication = own; out['lässt sich ersetzen'] = [AD.createApplication === own, AD.createApplication()];
      return out;
    };
    const now = await page.evaluate(look), said = t.errors(), before = await open({ old: true }), old = await before.evaluate(look);
    t.same('alt gegen neu', now, old); t.same('dieselben Meldungen in der Konsole', said, t.errors()); t.same('es ist die Bean application', now['wie das Reiselogbuch'].slice(1, 5), ['N', '1.0.0', '1.1.2027', await page.evaluate(() => AD.AD_VERSION)]);
  },
  'hinter AD. kommt nur define dazu': async ({ page, open, t }) => {
    const names = () => Object.getOwnPropertyNames(AD).sort(), kinds = () => Object.fromEntries(Object.entries(Object.getOwnPropertyDescriptors(AD)).filter(([n]) => n !== 'define').map(([n, d]) => [n, [typeof AD[n], Boolean(d.set), d.enumerable]]));
    const old = await open({ old: true }); t.same('Namen', await page.evaluate(names), [...await old.evaluate(names), 'define'].sort()); t.same('Art jedes Namens und ob man ihn setzen kann', await page.evaluate(kinds), await old.evaluate(kinds));
  },
  'das Beispiel aus dem Konzept': { views: ['iPad'], run: async ({ page, t, root }) => {
    await page.addScriptTag({ content: example(root, 'rules.js') }); await page.addScriptTag({ content: example(root, 'app.js').replace(/^app\.launch\(\);$/m, '') });
    t.same('die Beschreibung ist richtig', await page.evaluate(() => Object.keys(app)), ['launch']);
    const wrong = await page.evaluate(() => { const d = { id: 'packliste', version: '1.0.0', requires: '6.0.0', uses: ['decimal', 'recentlydeletet'], model: { entry: 'trip', format: 1, fields: { days: { type: 'decimall' } } }, beans: { recentlydeleted: { day: 90 } } }; try { AD.createApplication(d); } catch (e) { return [e.name, e.message, e.problems.length]; } });
    t.same('alle Fehler auf einmal, mit Stelle und Vorschlag', wrong, ['DescriptionError', 'Die Beschreibung der App hat 4 Fehler:\nuses: Bean ‚recentlydeletet‘ gibt es nicht, gemeint ist ‚recentlydeleted‘?\ntrip.days: Art ‚decimall‘ gibt es nicht, gemeint ist ‚decimal‘?\nbeans.recentlydeleted: die Bean fehlt in uses\nbeans.recentlydeleted: Einstellung ‚day‘ gibt es nicht, gemeint ist ‚days‘?', 4]);
  } },
  'eine falsche Beschreibung hält die App an': { views: ['iPad'], app: `addEventListener('error', e => { window.seen = e.error.name; }); AD.createApplication({ id: 'probe', version: '1.0.0', requires: '6.0.0', uses: [] }).launch(); window.after = true;`, run: async ({ page, t }) => {
    t.same('der Fehler kommt am Fenster an, danach läuft nichts weiter', await page.evaluate(() => [window.seen ?? null, window.after ?? null]), ['DescriptionError', null]);
    t.same('Klartext in der Konsole', t.errors().filter(e => e.includes('‚model‘ fehlt')).length, 1);
  } },
  'woran man eine Beschreibung erkennt': { views: ['iPad'], app: small, run: async ({ page, t }) => {
    const r = await page.evaluate(() => { const kind = d => { try { const a = AD.createApplication(d); return Object.keys(a).join() === 'launch' ? 'Beschreibung' : 'Bean'; } catch (e) { return e.message.split('\n')[1]; } }; const { model, ...rest } = small();
      return [kind(small()), kind(small({ name: 'N' })), kind(rest), kind({ uses: [] , ...rest, id: undefined }), kind({ name: 'N', version: '1', requires: AD.AD_VERSION, serviceWorker: '', id: 'x' })]; });
    t.same('model, id oder uses', r, ['Beschreibung', 'Beschreibung: ‚name‘ gibt es nicht', 'Beschreibung: ‚model‘ fehlt', 'Beschreibung: ‚id‘ fehlt', 'Bean']); t.errors();
  } },
  'Aufgaben starten der Reihe nach': { views: ['iPad'], app: small, run: async ({ page, t }) => {
    const r = await page.evaluate(async () => {
      const log = [], wait = ms => new Promise(ok => setTimeout(ok, ms)), { createFlow } = __flow;
      const flow = createFlow(small({ uses: ['decimal', 'note'] }), { own: [{ id: 'note', source: 'app', part: { scope: 'app', defaults: { text: '', size: 1 }, create: (use, o) => { log.push(`Bean ${JSON.stringify(o)}`); return { o, disconnect: () => log.push('Bean zu') }; } } }], tasks: [
        { id: 'data', settings: f => { log.push('Vorgaben data'); return { note: { text: 'von data', size: 2 } }; }, start: async f => { log.push('data'); await wait(30); log.push('data fertig'); return { entries: 3 }; }, stop: () => log.push('data zu') },
        { id: 'view', settings: f => { log.push('Vorgaben view'); f.levels.device['note.size'] = 5; }, start: f => { log.push(`view mit ${f.app.data.entries}, Bean ${f.container.get('note').o.text}`); }, stop: () => log.push('view zu') }, { id: 'quiet' }] });
      const first = flow.app.launch(), second = flow.app.launch(); await first; const names = Object.keys(flow.app), started = log.splice(0); flow.stop(); flow.stop(); return { started, names, same: first === second, ended: log, left: Object.keys(flow.app) };
    });
    t.same('erst alle Vorgaben, dann die Beans, dann Aufgabe für Aufgabe', r.started, ['Vorgaben data', 'Vorgaben view', 'Bean {"text":"von data","size":5}', 'data', 'data fertig', 'view mit 3, Bean von data']);
    t.same('das Ergebnis steht an der App', r.names, ['launch', 'data']); t.same('zweimal starten startet einmal', r.same, true); t.same('beendet wird rückwärts und nur einmal', [r.ended, r.left], [['view zu', 'data zu', 'Bean zu'], ['launch']]);
  } },
  'scheitert der Start, bleibt nichts halb stehen': { views: ['iPad'], app: small, run: async ({ page, t }) => {
    const r = await page.evaluate(async () => {
      const log = [], { createFlow } = __flow, own = [{ id: 'note', source: 'app', part: { scope: 'app', create: () => ({ disconnect: () => log.push('Bean zu') }) } }], seen = []; addEventListener('unhandledrejection', e => { seen.push(e.reason.message); e.preventDefault(); });
      const task = (id, start) => ({ id, start, stop: () => { log.push(`${id} zu`); if (id === 'b') throw new Error('b klemmt'); } });
      const flow = createFlow(small({ uses: ['note', 'decimal'] }), { own, tasks: [task('a', () => 1), task('b', () => 2), task('c', async () => { throw new Error('Daten nicht lesbar'); }), task('d', () => { log.push('nie'); })] });
      flow.app.launch(); await new Promise(ok => setTimeout(ok, 50)); const double = createFlow(small(), { own: [], tasks: [{ id: 'launch', start: () => 1 }] }); let message; await double.app.launch().catch(e => { message = e.message; }); return { log, seen, message };
    });
    t.same('beendet ist alles, was schon lief, auch nach einem zweiten Fehler', r.log, ['c zu', 'b zu', 'a zu', 'Bean zu']); t.same('der Fehler kommt am Fenster an, auch ohne await', r.seen, ['Daten nicht lesbar']);
    t.same('der Fehler beim Beenden steht in der Konsole', t.errors().filter(e => e.includes('b klemmt')).length, 1); t.same('eine Aufgabe darf launch nicht verdecken', r.message, 'Aufgabe ‚launch‘: diesen Namen gibt es an der App schon');
  } },
  'die Bean application bekommt Name und Version': { views: ['iPad'], app: small, run: async ({ page, t }) => {
    t.same('aus Titel und Beschreibung, der Rest aus beans', await page.evaluate(async () => { const flow = __flow.createFlow(small({ uses: ['application', 'decimal'], version: '1.2.3', beans: { application: { serviceWorker: '', built: 'heute' } } })); await flow.app.launch(); const a = flow.container.get('application'); return [a.name, a.version, a.built, a.requires === AD.AD_VERSION]; }), ['Prüfapp', '1.2.3', 'heute', true]);
  } },
};

const file = 'flow/launch.js';
export const faults = {
  'der bisherige Aufruf geht an den Ablauf': { file, find: "'model' in options || !('name' in options) &&", replace: "'model' in options ||", expect: 'alt gegen neu', step: 'der bisherige Aufruf bleibt gleich' },
  'der bisherige Aufruf verliert eine Angabe': { file, find: 'createApplication(...args);', replace: 'createApplication({ ...args[0], built: undefined });', expect: 'alt gegen neu', step: 'der bisherige Aufruf bleibt gleich' },
  'createApplication lässt sich nicht ersetzen': { file: 'base/namespace.js', find: 'set createApplication(v) { openApplication = v; },', replace: 'set createApplication(v) {},', expect: 'alt gegen neu', step: 'der bisherige Aufruf bleibt gleich' },
  'ein Name hinter AD. fehlt': { file: 'base/namespace.js', find: '  get esc() { return esc; }, set esc(v) { esc = v; },\n', replace: '', expect: 'Namen', step: 'hinter AD. kommt nur define dazu' },
  'ein Name lässt sich nicht mehr setzen': { file: 'base/namespace.js', find: ' set esc(v) { esc = v; },', replace: '', expect: 'Art jedes Namens', step: 'hinter AD. kommt nur define dazu' },
  'ein vergessenes model fällt nicht auf': { file, find: "('id' in options || 'uses' in options)", replace: 'false', expect: 'model, id oder uses', step: 'woran man eine Beschreibung erkennt' },
  'die Beschreibung wird nicht geprüft': { file, find: 'if (problems.length) throw', replace: 'if (problems.length > 99) throw', expect: 'alle Fehler auf einmal', step: 'das Beispiel aus dem Konzept' },
  'eine Feldart fehlt': { file: 'flow/description.js', find: ", toggle: null", replace: '', expect: 'bricht ab', step: 'das Beispiel aus dem Konzept' },
  'eine falsche Beschreibung wird nur geloggt': { file, find: 'if (problems.length) throw Object.assign(', replace: 'if (problems.length) console.error(', expect: 'der Fehler kommt am Fenster an', step: 'eine falsche Beschreibung hält die App an' },
  'nur die erste Aufgabe wird beendet': { file, find: 'while (started.length)', replace: 'if (started.length)', expect: 'beendet wird rückwärts', step: 'Aufgaben starten der Reihe nach' },
  'niemand wartet auf eine Aufgabe': { file, find: 'await task.start?.(flow)', replace: 'task.start?.(flow)', expect: 'erst alle Vorgaben', step: 'Aufgaben starten der Reihe nach' },
  'die Vorgaben kommen nach den Beans': { file, find: '      container.start(values);\n', replace: '', expect: 'bricht ab', step: 'Aufgaben starten der Reihe nach' },
  'das Gerät hat nicht das letzte Wort': { file, find: "['appdesign', undefined].includes", replace: "['appdesign', 'device', undefined].includes", expect: 'erst alle Vorgaben', step: 'Aufgaben starten der Reihe nach' },
  'jeder Aufruf startet noch einmal': { file, find: 'launched ??= run()', replace: 'launched = run()', expect: 'zweimal starten', step: 'Aufgaben starten der Reihe nach' },
  'nach einem Fehler läuft alles weiter': { file, find: 'catch (e) { stop(); throw e; }', replace: 'catch (e) { throw e; }', expect: 'beendet ist alles', step: 'scheitert der Start, bleibt nichts halb stehen' },
  'der Startfehler wird verschluckt': { file, find: 'catch (e) { stop(); throw e; }', replace: 'catch (e) { stop(); }', expect: 'am Fenster an', step: 'scheitert der Start, bleibt nichts halb stehen' },
  'ein Fehler beim Beenden hält den Rest auf': { file, find: 'try { end(); } catch (e) { console.error(e); }', replace: 'end();', expect: 'beendet ist alles', step: 'scheitert der Start, bleibt nichts halb stehen' },
  'application bekommt keinen Namen': { file, find: 'name: document.title, ', replace: '', expect: 'bricht ab', step: 'die Bean application bekommt Name und Version' },
};
