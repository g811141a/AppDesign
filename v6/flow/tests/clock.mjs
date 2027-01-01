// Prüfungen der Uhr an der ganzen Seite: v6/flow/clock.js, usedays.js und schedule.js (Zentralkern-Architektur 6.1, 11.6, 16.3 und 16.4, APD-149). Aufruf: node tests/flow.mjs clock
// Die Zeit kommt von außen, nur die Datenbank läuft echt. Ohne Browser prüft v6/flow/test.mjs die Uhr und die Tage einzeln
import { app as help } from './data.mjs';

// boot() startet, days() und gone() lesen die Datenbank
const app = `${help}
const DAY = 86400000; window.ago = days => Date.now() - days * DAY; window.binned = (title, days) => ({ values: { title, '#deleted': { at: ago(days), on: 'iPad' } }, at: { title: 1, '#deleted': ago(days) } });
window.boot = async more => { window.app = make({ uses: ['recentlydeleted'], ...more }); await app.launch(); await idle(); };
window.store = (...a) => __flow.storagePort.openStore('probe', ...a); window.gone = async () => Object.keys((await store().readAll()).deleted); window.days = () => store().useDays(d => d);
window.idle = async () => { for (let i = 0; i < 4; i++) { if (app.data && !app.data.unsaved.length) await app.data.save(); await days(); } };
window.turn = hidden => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => hidden ? 'hidden' : 'visible' }); document.dispatchEvent(new Event('visibilitychange')); };`;
// Uhr und Zeitgeber in der Hand der Prüfung, vor ui.js: Die Zeit steht, bis elapse(ms) sie weiterstellt. Zeitgeber ab 50 ms warten darauf, kürzere laufen echt. Die Uhr des Geräts gilt für alle Fenster, auch nach dem
// Neuladen, die Zeit seit dem Laden beginnt jedes Mal neu. intervals: alle setInterval, die gerade laufen. asked: was der Service Worker gefragt wird
export const head = `<script>{
  const RealDate = Date, set = window.setTimeout, clear = window.clearTimeout, held = new Map(), wall = () => Number(localStorage.getItem('__wall') ?? RealDate.parse('2027-01-05T09:00:00+01:00')); let mono = 1000, next = 1e9;
  window.Date = class extends RealDate { constructor(...a) { if (a.length) super(...a); else super(wall()); } static now() { return wall(); } }; performance.now = () => mono; window.pause = () => new Promise(ok => set(ok, 0));
  window.setClock = at => localStorage.setItem('__wall', typeof at === 'number' ? at : RealDate.parse(at)); window.intervals = new Map(); window.timers = 0;
  window.setTimeout = (fn, ms = 0, ...a) => { timers++; if (!(ms >= 50)) return set(fn, ms, ...a); held.set(++next, { fn: () => fn(...a), at: mono + ms }); return next; }; window.clearTimeout = id => { held.delete(id); clear(id); };
  window.setInterval = (fn, ms, ...a) => { held.set(++next, { fn: () => fn(...a), at: mono + ms, every: ms }); intervals.set(next, ms); return next; }; window.clearInterval = id => { held.delete(id); intervals.delete(id); };
  window.elapse = async ms => { const end = mono + ms, move = to => { setClock(wall() + to - mono); mono = to; }; for (let d; (d = [...held].sort(([, a], [, b]) => a.at - b.at)[0]) && d[1].at <= end;) { const [id, t] = d; move(Math.max(mono, t.at)); if (t.every) t.at += t.every; else held.delete(id); t.fn(); await pause(); if (window.app?.data) await idle(); } move(end); await pause(); };
  window.asked = []; const worker = { controller: { postMessage: m => asked.push(m.netz ?? 'Version') }, register: async () => {}, getRegistration: async () => null, addEventListener() {}, startMessages() {} }; Object.defineProperty(navigator, 'serviceWorker', { configurable: true, get: () => worker });
}</script>`;
const one = { views: ['iPad'], app, head };
// go(page, ms) lässt die Zeit vergehen, jump(page, Zeitpunkt) verstellt die Uhr, und eine Minute später hat die App es gemerkt
const go = (page, ms) => page.evaluate(async ms => { await elapse(ms); if (window.app?.data) await idle(); }, ms), jump = async (page, at) => { await page.evaluate(at => setClock(at), at); await go(page, 61000); };

export const cases = {
  'eine Uhr für alle Beans': { ...one, run: async ({ page, t }) => {
    t.same('ohne Ablauf stellt pathmonitor seinen eigenen Zeitgeber', await page.evaluate(() => [...intervals.values()]), [10000]);
    t.same('im Ablauf keiner mehr', await page.evaluate(async () => {
      __flow.flowTasks.push({ id: 'form', start: flow => { window.flow = flow; return flow.container.open(); } }); await fill(); await boot({ uses: ['autosave', 'application', 'recentlydeleted'] });
      asked.length = 0;
      window.saved = []; window.text = 'a'; window.sheetStub = { on: (n, f) => { window.dismiss = f; } }; window.auto = app.form.create('autosave', { element: sheetStub, value: () => text, save: v => { saved.push(v); } }); text = 'b';
      return [intervals.size, typeof app.clock.repeat];
    }), [0, 'function']);
    await go(page, 9000); t.same('autosave nach 9 s noch nicht', await page.evaluate(() => saved), []); await go(page, 1500); t.same('nach 10 s', await page.evaluate(() => saved), ['b']); await go(page, 20000); t.same('ohne Änderung nicht noch einmal. pathmonitor fragt alle 10 s', await page.evaluate(() => [saved, asked]), [['b'], ['pruefe', 'pruefe', 'pruefe']]);
    t.same('mit dem Fenster endet autosave', await page.evaluate(() => { dismiss({ returnValue: 'ok' }); text = 'c'; return saved.length; }), 1); await go(page, 20000); t.same('und bleibt still', await page.evaluate(() => saved.length), 1);
    await page.evaluate(() => { asked.length = 0; turn(true); timers = 0; }); await go(page, 3600000); t.same('im Hintergrund steht alles', await page.evaluate(() => [asked, timers]), [[], 0]); await page.evaluate(() => turn(false)); await go(page, 10); t.same('zurück: einmal nachgesehen, nicht für jede versäumte Runde', await page.evaluate(() => asked), ['pruefe', 'Version']);
    t.same('beendet: kein Zeitgeber mehr', await page.evaluate(() => { asked.length = 0; flow.stop(); timers = 0; return intervals.size; }), 0); await go(page, 3600000); t.same('auch danach nicht', await page.evaluate(() => [timers, asked]), [0, []]);
  } },
  'application fragt mit derselben Uhr, der Ablauf startet sie': { ...one, run: async ({ page, t }) => {
    await page.evaluate(async () => { __flow.flowTasks.push({ id: 'inner', start: flow => { window.launched = flow.container.get('application'); } }); await boot({ uses: ['application'] }); });
    const versions = () => page.evaluate(() => asked.filter(a => a === 'Version').length); const first = await versions();
    await go(page, 599000); t.same('vor 10 Minuten nicht', [await versions() - first, await page.evaluate(() => intervals.size)], [0, 0]); await go(page, 2000); t.same('dann einmal', await versions() - first, 1);
    await page.evaluate(() => turn(true)); await go(page, 7200000); await page.evaluate(() => turn(false)); await go(page, 10); t.same('zurück nach zwei Stunden: einmal', await versions() - first, 2);
  } },
  'über Mitternacht offen': { app, head, run: async ({ page, t }) => {
    await page.evaluate(async () => { setClock('2027-01-05T23:58:00+01:00');
      await fill({ a: E({ title: 'A' }), alt: binned('alt', 29), neu: binned('neu', 3) }); __flow.flowTasks.push({ id: 'form', start: flow => flow.container.open() }); await boot(); window.bin = app.form.create('recentlydeleted', { element: document.getElementById('app'), nouns: ['Reise', 'Reisen', 'Diese Reise'] });
      app.data.view(() => { app.data.get('a'); AD.setHtml(document.getElementById('app'), '<input id="suche"><p>' + new Date().getDate() + '</p>' + bin.listHtml()); }); window.field = document.querySelector('#app input'); field.focus(); window.look = () => [document.querySelector('#app p').textContent, [...document.querySelectorAll('.ad-recentlydeleted-left')].map(x => x.textContent.split(' · ')[1])];
    });
    t.same('vorher', await page.evaluate(() => look()), ['5', ['noch 27 Tage', 'noch 1 Tag']]); await go(page, 119000); t.same('eine Sekunde davor', await page.evaluate(() => look()[0]), '5');
    await go(page, 1500); t.same('‚heute‘ und die Fristen stellen sich um, Abgelaufenes ist endgültig weg', await page.evaluate(async () => [look(), await gone(), app.data.recentlyDeleted.length, await days()]), [['6', ['noch 26 Tage']], ['alt'], 1, ['2027-01-02', '2027-01-05', '2027-01-06']]); t.same('das Feld ist dasselbe', await page.evaluate(() => [document.querySelector('#app input') === field, document.activeElement === field]), [true, true]);
    await page.evaluate(() => turn(true)); await go(page, 4 * 86400000); t.same('im Hintergrund bewegt sich nichts', await page.evaluate(() => look()[0]), '6'); await page.evaluate(() => turn(false)); await go(page, 10); t.same('nach vier Tagen zurück', await page.evaluate(() => look()), ['10', ['noch 22 Tage']]);
  } },
  'die Uhr geht weit vor': { ...one, run: async ({ page, open, t }) => {
    await page.evaluate(async () => { await fill({ a: E({ title: 'A' }, Date.now()), b: binned('B', 2), w: { values: { title: 'W', 'items/i/title': 'weg' }, at: { title: 1, 'items/i/': ago(2), 'items/i/title': 1 } } }); await boot(); });
    const all = () => page.evaluate(async () => [app.data.recentlyDeleted.map(x => x.id), await gone(), 'items/i/title' in (await store().read('w')).values]);
    await jump(page, '2028-01-05T09:00:00+01:00'); t.same('ein Jahr vor, die App ist offen: nichts ist weg', await all(), [['b'], [], true]); await page.evaluate(async () => { app.data.update('a', e => { e.title = 'mit falscher Uhr'; }); await app.data.save(); }); await page.reload(); await page.evaluate(() => boot()); t.same('auch nicht nach dem nächsten Start', await all(), [['b'], [], true]);
    t.same('und nicht, wenn jemand expire() ruft', await page.evaluate(async () => { app.recentlyDeleted.expire(); await app.data.save(); return gone(); }), []);
    const other = await open({ app, head }); await other.evaluate(() => boot()); t.same('ein zweites Fenster mit derselben falschen Uhr auch nicht', await all(), [['b'], [], true]); await other.close();
    await jump(page, '2027-01-06T09:00:00+01:00'); t.same('zurückgestellt: Der Sprung ist vergessen', await page.evaluate(async () => [app.data.recentlyDeleted.map(x => x.id), await days()]), [['b'], ['2027-01-05', '2027-01-06']]);
    for (const day of ['11', '16', '21', '27']) await jump(page, `2027-01-${day}T09:00:00+01:00`); await jump(page, '2027-02-01T09:00:00+01:00'); t.same('mit richtiger Uhr nach 29 Tagen noch da', (await all())[0], ['b']); await jump(page, '2027-02-02T09:00:00+01:00'); t.same('nach 30 Tagen weg, samt dem Rest des Untereintrags', await all(), [[], ['b'], false]);
  } },
  'die Uhr geht eine Woche vor': { ...one, run: async ({ page, t }) => {   // kürzer als die Frist: Von b ist bis dahin alles abgelaufen, endgültig weg ist es nur ohne Schutz
    await page.evaluate(async () => { await fill({ a: E({ title: 'A' }, Date.now()), b: binned('B', 27) }); await boot(); });
    await jump(page, '2027-01-12T09:00:00+01:00'); t.same('sieben Tage Abstand: nichts ist weg', await page.evaluate(() => gone()), []);
    await jump(page, '2027-01-06T09:00:00+01:00'); await jump(page, '2027-01-12T09:00:00+01:00'); t.same('sechs Tage: weg', await page.evaluate(() => gone()), ['b']);
  } },
  'lange zu': { ...one, run: async ({ page, t }) => {
    await page.evaluate(async () => { await fill({ a: E({ title: 'A' }, Date.now()), b: binned('B', 1) }); await boot(); }); const start = async at => { await page.evaluate(at => setClock(at), at); await page.reload(); await page.evaluate(() => boot()); return page.evaluate(() => gone()); };
    const seen = []; for (const day of ['05', '06', '07', '07', '09', '12', '13', '14']) seen.push((await start(`2027-03-${day}T09:00:00+01:00`)).length); t.same('zwei Monate zu: erst am siebten Tag danach aufgeräumt', seen, [0, 0, 0, 0, 0, 0, 0, 1]);
  } },
  'die Kopie vor dem Anheben': { ...one, run: async ({ page, t }) => {
    await page.evaluate(async () => { await fill(); const raised = { model: { entry: 'trip', format: 2, migrations: { 2: () => {} }, fields: { title: { type: 'toggle' } } } }; window.again = async () => { await boot(raised); return Boolean(await store({ format: 2 }).previous()); }; await again(); });
    t.same('29 Tage damit gearbeitet: noch da', await page.evaluate(async () => { await store().useDays(() => Array.from({ length: 29 }, (_, i) => '2027-01-' + String(i + 5).padStart(2, '0')).filter(d => d <= '2027-01-31').concat(['2027-02-01', '2027-02-02'])); return Boolean(await store({ format: 2 }).previous()); }), true);
    const at = async day => { await jump(page, `${day}T09:00:00+01:00`); return page.evaluate(async () => Boolean(await store({ format: 2 }).previous())); };
    t.same('am dreißigsten Tag springt die Uhr: Sie bleibt', await at('2029-01-01'), true);
    await page.evaluate(() => { app.data.expireItems = async () => { throw new Error('Absicht'); }; }); t.same('mit richtiger Uhr ist sie danach weg, auch wenn das Aufräumen davor scheitert', await at('2027-02-03'), false); t.same('der Fehler wird gemeldet', t.errors().some(e => e.includes('Absicht')), true);
  } },
  'Felder gelöschter Untereinträge': { ...one, run: async ({ page, open, t }) => {
    await page.evaluate(async () => { await fill({ a: { values: { title: 'A', 'items/i/': true, 'items/i/#': 1, 'items/i/title': 'Hut', 'items/w/title': 'weg', 'items/w/#': 2, 'items/n/title': 'neulich' }, at: { title: 1, 'items/i/': 1, 'items/i/#': 1, 'items/i/title': 1, 'items/w/': ago(30), 'items/w/title': 1, 'items/w/#': 1, 'items/n/': ago(29), 'items/n/title': 1 } }, gestern: E({ title: 'G' }, ago(1)) }); });
    // Das andere Fenster ging einen Tag früher auf und hat noch alles
    const other = await open({ app, head }); const held = await other.evaluate(async () => { setClock('2027-01-04T09:00:00+01:00'); window.app = make(); await app.launch(); await idle(); setClock('2027-01-05T09:00:00+01:00'); return 'items/w/title' in app.data.state().entries.a.values; });
    await page.evaluate(() => boot({ uses: [] })); const values = () => page.evaluate(async () => Object.keys((await store().read('a')).values).sort()), want = ['items/i/', 'items/i/#', 'items/i/title', 'items/n/title', 'title'];
    t.same('auch ohne ‚Zuletzt gelöscht‘: nach 30 Tagen weg, was jünger ist, bleibt', [held, await values()], [true, want]);
    await other.waitForFunction(() => !('items/w/title' in app.data.state().entries.a.values)); await other.evaluate(async () => { app.data.update('a', e => { e.title = 'A2'; }); await app.data.save(); }); t.same('ein anderes Fenster bringt sie nicht zurück', await values(), ['#on', ...want]);
    t.same('ein altes Backup holt den Untereintrag nicht zurück, und die Reste verschwinden wieder', await page.evaluate(async () => { const old = { values: { title: 'A', 'items/w/': true, 'items/w/#': 2, 'items/w/title': 'weg' }, at: { title: 1, 'items/w/': 1, 'items/w/#': 1, 'items/w/title': 1 } }; await app.data.load({ a: old }); return app.data.get('a').items.map(i => i.title); }), ['Hut']);
    await jump(page, '2027-01-06T09:00:00+01:00'); t.same('am nächsten Tag auch der andere', await values(), ['#on', 'items/i/', 'items/i/#', 'items/i/title', 'title']);
  } },
  'eine eigene Frist gilt auch für Untereinträge': { ...one, run: async ({ page, t }) => {
    await page.evaluate(async () => { await fill({ a: { values: { title: 'A', 'items/w/title': 'weg', 'items/n/title': 'neulich' }, at: { title: 1, 'items/w/': ago(10), 'items/w/title': 1, 'items/n/': ago(9), 'items/n/title': 1 } }, heute: E({ title: 'H' }, Date.now()) }); await boot({ beans: { recentlydeleted: { days: 10 } } }); });
    t.same('nach 10 statt 30 Tagen weg', await page.evaluate(async () => Object.keys((await store().read('a')).values).sort()), ['items/n/title', 'title']);
  } },
  'noch nicht gespeichert: die Uhr versucht es weiter': { ...one, run: async ({ page, t }) => {
    await page.evaluate(async () => { await fill(); await boot(); window.tries = 0; const write = IDBObjectStore.prototype.put; window.open = on => { IDBObjectStore.prototype.put = on ? function (...a) { if (this.name !== 'entries') return write.apply(this, a); tries++; throw new DOMException('voll', 'QuotaExceededError'); } : write; }; open(true); app.data.update('a', e => { e.title = 'A2'; }); await app.data.save(); tries = 0; });
    await go(page, 170000); t.same('nicht ständig', await page.evaluate(() => tries), 0); await go(page, 400000); t.same('alle 3 Minuten', await page.evaluate(() => [tries, app.unsaved.state]), [3, 'open']);
    await page.evaluate(() => open(false)); await go(page, 180000); t.same('wieder Platz: von selbst gespeichert', await page.evaluate(async () => [app.unsaved.state, (await raw('get', 'a')).values.title]), [null, 'A2']); await page.evaluate(() => { window.states = []; app.unsaved.on('change', () => states.push(app.unsaved.state)); window.retries = 0; const { retry } = app.unsaved; app.unsaved.retry = (...a) => { retries++; return retry(...a); }; }); await go(page, 400000); t.same('danach ist Ruhe', await page.evaluate(() => [states, retries]), [[], 0]);
  } },
  'die Uhr lädt nie neu': { ...one, run: async ({ page, t }) => {
    await page.evaluate(async () => { await fill(); await boot(); await store({ format: 2, raise: (id, e) => e }).upgrade(); window.still = true; app.data.update('a', e => { e.title = 'A2'; }); await app.data.save(); });
    await go(page, 400000); t.same('die App ist anderswo neuer: Der Hinweis bleibt', await page.evaluate(() => ['still' in window, app.unsaved.state, app.unsaved.error.name]), [true, 'open', 'VersionError']);
    const loaded = page.waitForEvent('load'); await page.evaluate(() => { app.unsaved.retry({ reload: false }); app.unsaved.retry().catch(() => {}); }); await loaded; t.same('Tippt jemand, während die Uhr es gerade versucht, gilt der Tipp', await page.evaluate(() => 'still' in window), false);
  } },
  'ein Fehler stört die anderen nicht': { ...one, run: async ({ page, t }) => {
    await page.evaluate(async () => { __flow.flowTasks.push({ id: 'mine', start: ({ app }) => { window.runs = []; app.clock.repeat(() => { runs.push('kaputt'); throw new Error('Absicht'); }, 1000); app.clock.repeat(async () => { runs.push('später'); throw new Error('Absicht'); }, 1000); app.clock.repeat(() => { runs.push('gut'); }, 1000); return true; } }); await boot(); });
    await go(page, 1000); await go(page, 1000); t.same('jede läuft weiter', await page.evaluate(() => runs), ['kaputt', 'später', 'gut', 'kaputt', 'später', 'gut']); t.same('und jeder Fehler wird gemeldet', t.errors().filter(e => e.includes('Absicht')).length >= 4, true);
  } },
};
const C = 'flow/clock.js', U = 'flow/usedays.js', T = 'flow/schedule.js';
export const faults = {
  'Der Ablauf startet application nicht': { file: 'flow/offline.js', find: "flow.container.get('application').launch();", replace: 'void 0;', expect: 'dann einmal', step: 'application fragt mit derselben Uhr, der Ablauf startet sie' },
  'autosave mit eigenem Zeitgeber': { file: T, find: 'return { autosave: { repeat } };', replace: 'return {};', expect: 'im Ablauf keiner mehr', step: 'eine Uhr für alle Beans' },
  'repeat kommt bei der Bean nicht an': { file: 'flow/beans.js', find: 'make()(element, options, repeat)', replace: 'make()(element, options)', expect: 'im Ablauf keiner mehr', step: 'eine Uhr für alle Beans' },
  'pathmonitor behält seinen': { file: 'beans/pathmonitor/bean.js', find: 'timer.stop(); timer = repeat(check, 10000);', replace: 'timer = repeat(check, 10000);', expect: 'im Ablauf keiner mehr', step: 'eine Uhr für alle Beans' },
  'pathmonitor fragt bei der Rückkehr doppelt': { file: 'beans/pathmonitor/bean.js', find: "addEventListener('visibilitychange', () => timer.run());", replace: "addEventListener('visibilitychange', check);", expect: 'zurück: einmal nachgesehen', step: 'eine Uhr für alle Beans' },
  'autosave endet nicht': { file: 'beans/autosave/bean.js', find: 'running = false; timer.stop();', replace: '', expect: 'und bleibt still', step: 'eine Uhr für alle Beans' },
  'läuft im Hintergrund': { file: C, find: 'on && !page.hidden ?', replace: 'on ?', expect: 'im Hintergrund steht alles', step: 'eine Uhr für alle Beans' },
  'läuft nach dem Ende weiter': { file: T, find: 'stop(flow) { flowClocks.get(flow).stop(); }', replace: 'stop() {}', expect: 'auch danach nicht', step: 'eine Uhr für alle Beans' },
  'application mit eigenem Zeitgeber': { file: T, find: "ownTimers.get(container.get('application'))?.(repeat);", replace: '{}', expect: 'vor 10 Minuten nicht', step: 'application fragt mit derselben Uhr, der Ablauf startet sie' },
  'application fragt bei der Rückkehr doppelt': { file: 'beans/application/bean.js', find: "addEventListener('visibilitychange', timer.run);", replace: "addEventListener('visibilitychange', check);", expect: 'zurück nach zwei Stunden', step: 'application fragt mit derselben Uhr, der Ablauf startet sie' },
  'kein Tageswechsel': { file: C, find: 'if (next !== key)', replace: 'if (false)', expect: '‚heute‘ und die Fristen', step: 'über Mitternacht offen' },
  'Ansichten bleiben stehen': { file: T, find: 'onDayChange(data.redraw);', replace: '', expect: 'nach vier Tagen zurück', step: 'über Mitternacht offen' },
  'am neuen Tag nicht aufgeräumt': { file: T, find: 'recentlyDeleted?.expire();', replace: '', expect: '‚heute‘ und die Fristen', step: 'über Mitternacht offen' },
  'jedem Sprung geglaubt': { file: U, find: 'return last.at(last.slice(1).findIndex((d, i) => calendar.days(last[i], d) >= jump));', replace: 'return last.at(-1);', expect: 'nichts ist weg', step: 'die Uhr geht weit vor' },
  'Schutz erst ab der Frist': { file: U, find: 'jump = Math.min(DAYS_SURE, limit + 1)', replace: 'jump = limit + 1', expect: 'sieben Tage Abstand', step: 'die Uhr geht eine Woche vor' },
  'nach dem Neustart vergessen': { file: 'ports/storage/store.js', find: "info.put(days, 'useDays');", replace: '', expect: 'nach dem nächsten Start', step: 'die Uhr geht weit vor' },
  'Zurückstellen hilft nicht': { file: U, find: 'days.filter(d => d < day)', replace: 'days.filter(d => d !== day)', expect: 'Der Sprung ist vergessen', step: 'die Uhr geht weit vor' },
  'räumt nie wieder auf': { file: U, find: 'DAYS_SURE = 7', replace: 'DAYS_SURE = 30', expect: 'erst am siebten Tag', step: 'lange zu' },
  'räumt zu bald auf': { file: U, find: 'DAYS_SURE = 7', replace: 'DAYS_SURE = 2', expect: 'erst am siebten Tag', step: 'lange zu' },
  'Kopie nie gelöscht': { file: T, find: ', useDays.forgetPrevious]', replace: ']', expect: 'mit richtiger Uhr ist sie danach weg', step: 'die Kopie vor dem Anheben' },
  'Kopie trotz Sprung gelöscht': { file: U, find: ' && d <= trusted(DAYS_KEPT)', replace: '', expect: 'Sie bleibt', step: 'die Kopie vor dem Anheben' },
  'Reste bleiben liegen': { file: T, find: '() => data.expireItems(useDays.isOver(settings.get(\'recentlydeleted.days\') ?? 30)), ', replace: '', expect: 'nach 30 Tagen weg', step: 'Felder gelöschter Untereinträge' },
  'das andere Fenster liest nicht neu': { file: 'flow/windows.js', find: 'if (message.replaced) data.refresh(); else', replace: 'if (message.replaced) return; else', expect: 'bricht ab', step: 'Felder gelöschter Untereinträge' },
  'immer 30 Tage': { file: T, find: "settings.get('recentlydeleted.days') ?? 30", replace: '30', expect: 'nach 10 statt 30 Tagen', step: 'eine eigene Frist gilt auch für Untereinträge' },
  'ein Fehler beim Aufräumen hält den Rest auf': { file: T, find: "await step().catch(reportFrom('clock'))", replace: 'await step()', expect: 'auch wenn das Aufräumen davor scheitert', step: 'die Kopie vor dem Anheben' },
  'kein neuer Versuch': { file: T, find: 'repeat(() => unsaved.state && unsaved.retry({ reload: false }), RETRY_EVERY);', replace: '', expect: 'alle 3 Minuten', step: 'noch nicht gespeichert: die Uhr versucht es weiter' },
  'versucht es auch ohne Grund': { file: T, find: 'unsaved.state && unsaved.retry', replace: 'unsaved.retry', expect: 'danach ist Ruhe', step: 'noch nicht gespeichert: die Uhr versucht es weiter' },
  'lädt von selbst neu': { file: T, find: 'unsaved.retry({ reload: false })', replace: 'unsaved.retry()', expect: 'bricht ab', step: 'die Uhr lädt nie neu' },
  'der Tipp geht verloren': { file: 'flow/unsaved.js', find: 'mayReload ||= reload;', replace: 'if (!saving) mayReload = reload;', expect: 'bricht ab', step: 'die Uhr lädt nie neu' },
  'ein Fehler hält die Uhr an': { file: C, find: 'try { result = job.run(); } catch (e) { report(e); }', replace: 'result = job.run();', expect: 'Absicht', step: 'ein Fehler stört die anderen nicht' },
};
