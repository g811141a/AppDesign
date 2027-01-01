// Prüfungen zu v6/flow/beans.js und briefs.js: der Container mit den echten Beans (Zentralkern-Architektur 6.5, 7.3, 12.4, APD-149). Aufruf: node tests/flow.mjs beans
// Den Container für sich prüft v6/flow/test.mjs ohne Browser
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { readCode, readProject } from '../../../tools/beans.mjs';

// Für die Fälle: start({ uses, beans, given, own }) → laufender Ablauf. given sind Vorgaben, wie sie sonst eine Aufgabe liefert
const app = `window.start = async ({ uses, beans, given = {}, own = [], device = {} }) => {
  const flow = __flow.createFlow({ id: 'probe', version: '1.0.0', requires: AD.AD_VERSION, uses, beans, model: { entry: 'trip', format: 1, fields: { done: { type: 'toggle' } } } }, { own, tasks: [{ id: 'given', settings: f => { Object.assign(f.levels.device, device); return given; } }] });
  await flow.app.launch(); return flow; };
window.fails = run => { try { run(); return 'kein Fehler'; } catch (e) { return e.message; } };
window.place = (html = '') => { document.getElementById('side').hidden = true; const e = document.createElement('div'); e.innerHTML = html; document.getElementById('app').append(e); return e; };
// Was backup und storage brauchen. Später liefern es die Aufgaben des Ablaufs
window.data = () => { const sync = AD.createSync({ list: 'items', sub: 'days', app: 'Prüfapp' }); return { storage: { key: 'probe.v1', sync, normalize: d => ({ items: [], ...d }) }, backup: { app: 'Prüfapp', sync, list: 'items' } }; };`;

// Kleinste Angaben je Bean, die eine App mehrmals anlegt: [HTML, was zum Element wird, Angaben]. Läuft in der Seite
const samples = () => {
  const box = place, one = (html, s) => box(html).querySelector(s), commands = () => AD.createCommands();
  return {
    autosave: () => ({ element: AD.presentation.present('sheet', '<form method="dialog"><input id="a"></form>'), value: () => 1, save: () => true }), commands: () => ({}), datepicker: () => ({ element: box(), value: '2027-01-01' }), decimal: () => ({ element: box(), unit: '€' }),
    emojibar: () => ({ element: box(), defaults: ['😀'], usage: () => ({}), hidden: () => [] }), guidedform: () => ({ element: one('<form><p id="s1">a</p></form>', 'form'), pages: [] }), longpress: () => ({ element: box() }), navigationbar: () => ({ element: box(), title: 'T' }),
    notice: () => ({ element: box(), message: 'M' }), quicklook: () => ({ item: () => ({ title: 'T', name: 'N', html: '', css: '' }), commands: commands() }), recentlydeleted: () => ({ element: box(), data: () => ({ items: [] }), list: 'items' }), scrollanchor: () => ({ element: box() }),
    searchfield: () => ({ element: box(), prefix: 'x' }), sidebarlist: () => ({ element: box(), items: () => [] }), swipeactions: () => ({ element: box('<p data-id="1">a</p>'), rows: '[data-id]', actions: () => [] }), textview: () => ({ element: one('<textarea></textarea>', 'textarea') }), validation: () => ({ element: box(), rules: {} }),
  };
};

export const cases = {
  'die Steckbriefe sind die einzige Quelle': { views: ['iPad'], run: async ({ page, t, root }) => {
    const briefs = await page.evaluate(() => JSON.parse(JSON.stringify(__flow.BRIEFS))), want = {}, { all, code } = readProject(root);
    for (const id of readdirSync(join(root, 'v6/beans')).filter(id => id !== 'serviceworker')) {
      const { scope, requires, optional, settings } = JSON.parse(readFileSync(join(root, `v6/beans/${id}/bean.json`), 'utf8'));
      want[id] = { scope, requires, optional, settings: Object.fromEntries(Object.entries(settings).map(([n, s]) => [n, JSON.parse(JSON.stringify({ default: s.default, required: s.required, values: s.values }))])) };
    }
    t.same('jede Bean von ui.js mit dem, was ihr bean.json sagt', briefs, want);
    // Wie eine Bean entsteht, muss zum Code passen: einmal beim Laden, für ein Element, nur mit Angaben oder ohne eigenes Objekt
    const kinds = await page.evaluate(() => Object.fromEntries(['PAGE_BEANS', 'ELEMENT_BEANS', 'OPTION_BEANS', 'LOADED_BEANS'].flatMap(k => Object.keys(__flow[k]).map(id => [id, k])))), real = {};
    for (const id of Object.keys(want)) { const c = code[id]; real[id] = !c ? 'LOADED_BEANS' : c.single === 'der Code legt sie einmal an' ? 'PAGE_BEANS' : c.element ? 'ELEMENT_BEANS' : 'OPTION_BEANS'; }
    t.same('wie jede Bean entsteht', Object.fromEntries(Object.entries(kinds).sort()), Object.fromEntries(Object.entries(real).sort())); t.same('der Code ist gelesen', all.length > 100000, true);
  } },
  'jede Bean entsteht über den Container': { app, run: async ({ page, t }) => {
    const r = await page.evaluate(async source => {
      const make = (0, eval)(`(${source})`)(), out = {}, names = o => Object.getOwnPropertyNames(o).sort().join(), uses = Object.keys(__flow.BRIEFS);
      const flow = await start({ uses, given: { ...data(), splitview: { primary: () => {}, secondary: () => {} } }, beans: { application: { serviceWorker: '' } } });
      for (const id of Object.keys(__flow.PAGE_BEANS)) out[id] = flow.container.get(id) === AD[id];
      for (const id of ['application', 'backup', 'storage', 'splitview']) out[id] = names(flow.container.get(id)) === names(id === 'application' ? AD.createApplication({ name: 'N', version: '1.0.0', requires: AD.AD_VERSION, serviceWorker: '' }) : id === 'backup' ? AD.createBackup(data().backup) : id === 'storage' ? AD.createStorage({ key: 'b' }) : AD.splitview);
      const view = flow.container.open(), close = () => { if (AD.presentation.top) AD.presentation.dismiss(); };
      for (const [id, sample] of Object.entries(make)) { const create = AD[`create${id[0].toUpperCase()}${id.slice(1)}`], { element, ...options } = sample(), old = element ? create(element, options) : create(options); close(); const now = view.create(id, sample()); close(); out[id] = names(now) === names(old) || [names(now), names(old)]; }
      for (const id of Object.keys(__flow.LOADED_BEANS)) if (__flow.BRIEFS[id].scope === 'app') out[id] = flow.container.get(id) === null;
      return { out, missing: uses.filter(id => !(id in out)) };
    }, samples.toString());
    t.same('dieselbe Schnittstelle wie über AD.', Object.entries(r.out).filter(([, v]) => v !== true), []); t.same('alle Beans geprüft, außer sheet', r.missing, ['sheet']);
    t.errors();   // Beispielangaben ohne Seite dahinter: Die Meldungen der Beans prüft tests/bean.mjs
  } },
  'Einstellungen kommen an': { views: ['iPad'], app, run: async ({ page, t }) => {
    const r = await page.evaluate(async () => {
      const flow = await start({ uses: ['decimal', 'notice', 'scrollview'], beans: { decimal: { unit: '€', maximumFractionDigits: 0 }, scrollview: { fastScroll: false } }, device: { 'decimal.unit': '$' } }), view = flow.container.open(), look = o => { const e = place(), d = view.create('decimal', { element: e, value: 7, ...o }); return [e.textContent.trim(), d.string(7.25)]; };
      return { fields: [look({}), look({ unit: 'km', maximumFractionDigits: 1 })], page: [AD.scrollview.fastScroll, AD.scrollview.scrollButtons], from: ['decimal.unit', 'decimal.maximumFractionDigits', 'decimal.allowsZero', 'recentlydeleted.days'].map(k => [flow.settings.get(k), flow.settings.origin(k)]) };
    });
    t.same('App und Gerät, der Aufruf geht vor', r.fields, [['$', '7'], ['km', '7,3']]); t.same('auch bei einer Bean der Seite', r.page, [false, true]); t.same('woher ein Wert kommt', r.from, [['$', 'device'], [0, 'app'], [true, 'appdesign'], [30, 'appdesign']]);
  } },
  'Vorgaben überschreiben nicht, was der Benutzer gewählt hat': { views: ['iPad'], app, run: async ({ page, t }) => {
    t.same('dunkel bleibt dunkel', await page.evaluate(async () => { AD.createStorage({ key: 'wahl' }); AD.appearance.preferredColorScheme = 'dark'; const flow = await start({ uses: ['appearance'] }), during = AD.appearance.preferredColorScheme; flow.stop(); return [during, AD.appearance.preferredColorScheme]; }), ['dark', 'dark']);
    t.same('ausdrücklich gesetzt gilt', await page.evaluate(async () => { await start({ uses: ['appearance'], device: { 'appearance.preferredColorScheme': 'light' } }); return AD.appearance.preferredColorScheme; }), 'light');
    t.same('was sich nach dem Laden nicht ändern lässt, ist ein Fehler', await page.evaluate(() => ['highlight', 'expansiontooltip', 'largecontentviewer'].map(id => { const name = Object.keys(__flow.BRIEFS[id].settings)[0]; try { __flow.createFlow({ id: 'p', version: '1.0.0', requires: '6.0.0', uses: [id], beans: { [id]: { [name]: 1 } }, model: { entry: 'e', format: 1, fields: {} } }); } catch (e) { return e.problems; } })),
      [['beans.highlight.delay: lässt sich nicht einstellen, die Bean entsteht schon beim Laden'], ['beans.expansiontooltip.items: lässt sich nicht einstellen, die Bean entsteht schon beim Laden'], ['beans.largecontentviewer.items: lässt sich nicht einstellen, die Bean entsteht schon beim Laden']]);
  } },
  'beenden lässt die Beans der Seite leben': { views: ['iPad'], app, run: async ({ page, t }) => {
    t.same('nach dem Beenden geht es weiter', await page.evaluate(async () => {
      let ended = 0; AD.alert.disconnect = () => { ended++; }; const flow = await start({ uses: ['decimal', 'alert'] }), view = flow.container.open(), e = place(), log = []; view.create('decimal', { element: e, value: 5 }); view.close(); flow.stop();
      AD.presentation.present('alert', { title: 'T', message: 'noch da' }); const shown = document.querySelector('#msg[open]')?.textContent.includes('noch da'); AD.presentation.dismiss(); const again = await start({ uses: ['decimal'] }); return [shown, ended, again.container.get('field') === AD.field]; }), [true, 0, true]);
  } },
  'klare Meldung statt eines Absturzes': { views: ['iPad'], app, run: async ({ page, t }) => {
    t.same('Meldungen', await page.evaluate(async () => {
      const flow = await start({ uses: ['decimal', 'quicklook', 'autosave'] }), v = flow.container.open(), late = await start({ uses: ['storage'] }).then(() => 'kein Fehler', e => e.message);
      return [() => v.create('decimall'), () => v.create('datepicker'), () => v.create('alert'), () => v.create('decimal', {}), () => v.create('quicklook', {}), () => v.create('autosave', { value: () => 1 }), () => v.create('sheet')].map(fails).concat(late);
    }), ['‚decimall‘ gibt es nicht, gemeint ist ‚decimal‘?', '‚datepicker‘ fehlt in uses', '‚alert‘ gibt es nur einmal', '‚decimal‘ braucht ‚element‘', '‚quicklook‘ braucht ‚item‘, ‚commands‘', '‚autosave‘ braucht ‚element‘, ‚save‘', "‚sheet‘ öffnet man mit presentation.present('sheet', …)", '‚storage‘ braucht ‚key‘']);
  } },
  'eigene Bean mit gleichem Namen': { views: ['iPad'], app, run: async ({ page, t, root }) => {
    await page.evaluate(text => { new Function('AD', text)({ define: __flow.define }); }, readFileSync(join(root, 'notes/rebuild/code/override.js'), 'utf8'));
    await page.evaluate(async () => { const flow = __flow.createFlow({ id: 'p', version: '1.0.0', requires: AD.AD_VERSION, uses: ['decimal'], model: { entry: 'e', format: 1, fields: {} } }, { tasks: [] }); await flow.app.launch(); const e = place(); window.price = flow.container.open().create('decimal', { element: e, unit: '€' }); });
    t.same('sie ändert nur, was sie nennt', await page.evaluate(() => [price.string(0), price.string(5), price.value]), ['kostenlos', '5,00', null]);
    const input = page.locator('#app input'); await input.click(); await page.keyboard.type('1234,5'); await page.keyboard.press('Tab');
    t.same('der Wert des Felds ist der getippte', await page.evaluate(() => price.value), 1234.5); await page.evaluate(() => { price.value = 3; }); t.same('setzen wirkt im Feld', await input.inputValue(), '3,00');
    t.same('AD.createDecimal bleibt, wie es ist', await page.evaluate(() => AD.createDecimal(place(), {}).string(0)), '0,00');
    t.same('eine ganz eigene Bean, mit settings wie im Steckbrief', await page.evaluate(async () => { __flow.define('sum', { scope: 'use', requires: ['decimal'], settings: { start: { default: 2 }, name: { required: true } }, create: (use, o) => ({ o, field: typeof use.decimal }) });
      const d = beans => ({ id: 'p', version: '1.0.0', requires: AD.AD_VERSION, uses: ['sum'], model: { entry: 'e', format: 1, fields: { n: { type: 'decimal' } } }, beans }), flow = __flow.createFlow(d({ sum: { name: 'S' } }), { tasks: [] }); await flow.app.launch(); const b = flow.container.open().create('sum'); return [b, fails(() => __flow.createFlow(d({ sum: { nam: 1 } }))).split('\n')[1]]; }),
      [{ o: { start: 2, name: 'S' }, field: 'function' }, 'beans.sum: Einstellung ‚nam‘ gibt es nicht, gemeint ist ‚name‘?']);
    t.same('zweimal anmelden oder falsch anmelden', await page.evaluate(() => [() => __flow.define('decimal', { create() {} }), () => __flow.define('x', {}), () => __flow.define('x', { create() {} }, 'appdesign')].map(fails)), ['‚decimal‘ gibt es in ‚app‘ schon', '‚x‘: create fehlt', '‚x‘: Herkunft ‚appdesign‘ gibt es nicht']);
  } },
  'quicklook und backup zusammen': { app, run: async ({ page, t }) => {
    t.same('der Ablauf verbindet beide, die Meldung nach dem Teilen erinnert an das Backup', await reminder(page), true); t.same('der Bericht öffnet die Vorschau', await report(page), ['sheet', 'Abgleichbericht']);
    t.same('was der Aufruf nennt, geht vor', await page.evaluate(async () => {
      const own = { today: true, remind() {} }, flow = await start({ uses: ['quicklook', 'backup', 'storage'], given: data() }), view = flow.container.open(), make = o => view.create('quicklook', { item: () => ({}), commands: AD.createCommands(), ...o }).backup;
      return [make({ backup: own }) === own, make({}) === flow.container.get('backup')];
    }), [true, true]);
  } },
  'quicklook ohne backup in uses': { views: ['iPad'], app, run: async ({ page, t }) => {
    t.same('keine Erinnerung', await reminder(page, ['quicklook']), false);
    t.same('backup allein lässt sich anlegen', await page.evaluate(async () => { const flow = await start({ uses: ['backup', 'storage'], given: data() }); return typeof flow.container.get('backup').open; }), 'function');
  } },
  'Paket ohne backup': { views: ['iPad'], app, without: ['backup'], run: async ({ page, t }) => {
    t.same('die Vorschau geht, ohne Erinnerung', await reminder(page, ['quicklook']), false); t.same('die Bean gibt es nicht', await page.evaluate(() => ['backup' in __flow.BRIEFS, fails(() => __flow.createFlow({ id: 'p', version: '1.0.0', requires: '6.0.0', uses: ['backup'], model: { entry: 'e', format: 1, fields: {} } }))]), [false, 'Die Beschreibung der App hat einen Fehler:\nuses: Bean ‚backup‘ gibt es nicht']);
  } },
  'Paket ohne quicklook': { views: ['iPad'], app, without: ['quicklook'], run: async ({ page, t }) => {
    t.same('statt des Berichts ein Hinweis', await report(page), ['alert', 'Abgleichbericht']); t.same('mit Meldung in der Konsole', t.errors(), ['backup: Die Bean quicklook fehlt, sie zeigt den Abgleichbericht']);
  } },
  'Paket ohne beide': { views: ['iPad'], app, without: ['quicklook', 'backup'], run: async ({ page, t }) => {
    t.same('ein Feld geht', await page.evaluate(async () => { const flow = await start({ uses: ['decimal', 'storage'], given: { storage: { key: 'probe.v1' } } }); return flow.container.open().create('decimal', { element: place() }).string(1); }), '1,00');
  } },
};
// HTML-Datei teilen und die Meldung danach lesen: erinnert sie an ein Backup?
const reminder = async (page, uses = ['quicklook', 'backup', 'storage']) => {
  await page.evaluate(async uses => { AD.shareFiles = async () => 'shared'; navigator.canShare = () => true; navigator.share = async () => {}; const flow = await start({ uses, given: uses.includes('backup') ? data() : {} }); flow.container.open().create('quicklook', { item: () => ({ title: 'T', name: 'N', html: '<p>x</p>', css: '' }), commands: AD.createCommands() }).share(); }, uses);
  await page.waitForSelector('#msg[open]'); return page.evaluate(() => { const text = document.querySelector('#msg').textContent; AD.presentation.dismiss(); return /Backup/.test(text); });
};
const report = async page => {
  await page.evaluate(() => { const s = AD.createSync({ list: 'items', sub: 'days', app: 'Prüfapp' }); s.openReport(s.merge({ items: [] }, { items: [{ id: 'a', title: 'x', days: {} }] }).stats, 0, 'iPhone'); }); await page.waitForSelector('dialog[open]');
  return page.evaluate(() => [document.querySelector('#msg[open]') ? 'alert' : 'sheet', document.querySelector('dialog[open] h3')?.textContent]);
};

const file = 'flow/beans.js', wired = 'quicklook und backup zusammen';
export const faults = {
  'eine Bean fehlt in der Liste': { file, find: ', validation: () => createValidation', replace: '', expect: 'wie jede Bean entsteht', step: 'die Steckbriefe sind die einzige Quelle' },
  'eine Bean entsteht mit der falschen Funktion': { file, find: 'commands: () => createCommands', replace: 'commands: () => createQuicklook', expect: 'dieselbe Schnittstelle', step: 'jede Bean entsteht über den Container' },
  'eine Bean der Seite ist eine andere': { file, find: 'scrollview: () => scrollview', replace: 'scrollview: () => ({ ...scrollview })', expect: 'dieselbe Schnittstelle', step: 'jede Bean entsteht über den Container' },
  'das Element kommt nicht an': { file, find: 'make()(element, options, repeat)', replace: 'make()(options)', expect: 'App und Gerät', step: 'Einstellungen kommen an' },
  'Einstellungen einer Bean der Seite wirken nicht': { file, find: 'if (bean[n] !== v) bean[n] = v;', replace: '{}', expect: 'auch bei einer Bean der Seite', step: 'Einstellungen kommen an' },
  'die Vorgabe überschreibt die Wahl': { file, find: 'return { ...part, page: true, fixed:', replace: 'return { ...part, defaults: Object.fromEntries(names.map(n => [n, settings[n].default])), page: true, fixed:', expect: 'dunkel bleibt dunkel', step: 'Vorgaben überschreiben nicht, was der Benutzer gewählt hat' },
  'eine Einstellung ohne Wirkung fällt nicht auf': { file, find: 'fixed: names.filter(n => isFixed(bean, n)), ', replace: '', expect: 'ist ein Fehler', step: 'Vorgaben überschreiben nicht, was der Benutzer gewählt hat' },
  'der Container beendet die Beans der Seite': { file: 'flow/container.js', find: 'if (!chain(id).at(-1).page) appBeans.push(bean);', replace: 'appBeans.push(bean);', expect: 'nach dem Beenden', step: 'beenden lässt die Beans der Seite leben' },
  'fehlende Pflichtangaben fallen nicht auf': { file, find: 'if (missing.length) throw', replace: 'if (missing.length > 9) throw', expect: 'Meldungen', step: 'klare Meldung statt eines Absturzes' },
  'fehlt in uses wird nicht gesagt': { file: 'flow/launch.js', find: 'createContainer({ known: Object.keys(cards) })', replace: 'createContainer()', expect: 'Meldungen', step: 'klare Meldung statt eines Absturzes' },
  'die eigene Bean bekommt eine Kopie statt des Originals': { file: 'flow/container.js', find: 'Object.create(original, Object.getOwnPropertyDescriptors(bean))', replace: '({ ...original, ...bean })', expect: 'der Wert des Felds', step: 'eigene Bean mit gleichem Namen' },
  'settings einer eigenen Bean zählen nicht': { file: 'flow/launch.js', find: 'defaults: { ...fromSettings, ...part.defaults }', replace: 'defaults: { ...part.defaults }', expect: 'eine ganz eigene Bean', step: 'eigene Bean mit gleichem Namen' },
  'define nimmt alles an': { file: 'flow/launch.js', find: "if (typeof part?.create !== 'function')", replace: 'if (false)', expect: 'zweimal anmelden', step: 'eigene Bean mit gleichem Namen' },
  'der Bericht ist nicht verbunden': { file, find: 'if (BRIEFS.backup && BRIEFS.quicklook) connectReport(reportPreview);', replace: '', expect: 'der Bericht öffnet', step: wired },
  'quicklook kennt backup nicht': { file, find: "if (options[n] === undefined && use[n] && typeof use[n] !== 'function') options[n] = use[n];", replace: '{}', expect: 'erinnert an das Backup', step: wired },
  'der Ablauf übergeht, was der Aufruf nennt': { file, find: 'options[n] === undefined && use[n]', replace: 'use[n]', expect: 'was der Aufruf nennt', step: wired },
  'verbunden wird auch ohne backup': { file, find: 'if (BRIEFS.backup && BRIEFS.quicklook)', replace: 'if (BRIEFS.quicklook)', expect: 'connectReport', step: 'Paket ohne backup' },
  'verbunden wird auch ohne quicklook': { file, find: 'if (BRIEFS.backup && BRIEFS.quicklook)', replace: 'if (BRIEFS.backup)', expect: 'reportPreview', step: 'Paket ohne quicklook' },
  'eine Bean wird gleich beim Laden verlangt': { file, find: 'quicklook: () => createQuicklook', replace: 'quicklook: createQuicklook', expect: 'createQuicklook', step: 'Paket ohne beide' },
  'quicklook meldet sich auch ungefragt bei backup': { file, find: "if (options[n] === undefined && use[n] && typeof use[n] !== 'function') options[n] = use[n];", replace: "if (n === 'backup') options[n] ??= use[n] ?? { today: false, remind: e => { e.textContent = 'Backup'; } };", expect: 'keine Erinnerung', step: 'quicklook ohne backup in uses' },
};
