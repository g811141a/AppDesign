// Prüfungen zu v6/flow/windows.js und dem Weg von einem Fenster ins andere (data.js, persistence.js), mit echtem Kanal und echter Datenbank (Zentralkern-Architektur 6.3, 11.2, APD-149). Aufruf: node tests/flow.mjs windows
import { app as help } from './data.mjs';

// two() öffnet die Probe-App mit A und B in zwei Fenstern. form(p): Liste und ein Feld, das sein Text nach jeder Änderung in den Eintrag a schreibt
const app = `${help}
window.boot = async more => { show(); window.app = make(more); await app.launch(); };
window.form = () => { document.getElementById('app').innerHTML = '<input id="q"><input id="r"><input type="checkbox" id="c"><div id="l"></div>'; app.data.view(() => { document.getElementById('l').textContent = titles(); }); const q = document.getElementById('q'); q.onchange = () => app.data.update('a', e => { e.note = q.value; }); };
window.titles = () => app.data.entries.map(e => e.title).join(); window.set = (id, title) => { app.data.update(id, e => { e.title = title; }); return app.data.save(); }; window.del = id => { app.data.remove(id); return app.data.save(); };`;
const one = { views: ['iPad'], app }, two = async (page, open, options = { app }) => { await page.evaluate(() => fill()); const other = await open(options); await page.evaluate(() => boot()); await other.evaluate(() => boot()); return other; };
const until = (p, text) => p.waitForFunction(t => titles() === t, text, { timeout: 3000 }).then(() => true, () => false), rest = p => p.waitForTimeout(150), list = p => p.textContent('#l');

export const cases = {
  'das andere Fenster zeigt es von selbst': { app, run: async ({ page, open, t }) => {
    const other = await two(page, open); await page.evaluate(async () => { drawn.length = 0; window.seen = []; app.data.on('change', c => seen.push(c)); }); await other.evaluate(async () => { app.data.update('a', e => { e.title = 'A2'; }); app.data.remove('b'); app.data.add({ id: 'c', title: 'C' }); await app.data.save(); });
    t.same('geändert, gelöscht, angelegt', await until(page, 'A2,C'), true); await rest(page); t.same('gespeichert hat es hier niemand noch einmal, gemeldet ist es als fremd', await page.evaluate(async () => [app.data.unsaved, notes().length, drawn.at(-1), seen.every(c => c.other)]), [[], 0, 'A2,C', true]);
    await page.evaluate(() => set('a', 'zurück')); t.same('und umgekehrt', await until(other, 'zurück,C'), true);
  } },
  'zwei Apps unter derselben Adresse': { ...one, run: async ({ page, open, t }) => {
    await two(page, open); const other = await open({ app }); await other.evaluate(() => boot({ id: 'andere' })); await page.evaluate(() => set('a', 'A2')); await rest(other); t.same('hören einander nicht', await other.evaluate(() => [app.data.entries.length, drawn]), [0, ['']]);
  } },
  'gelöscht, was im anderen gerade offen ist': { app, run: async ({ page, open, t }) => {
    const other = await two(page, open); await page.evaluate(() => { drawn.length = 0; window.h = AD.presentation.present('alert', { title: 'Reise A', message: 'offen' }); }); await other.evaluate(() => del('a')); await rest(page);
    t.same('solange das Fenster offen ist, bewegt sich nichts, der Eintrag ist noch da', await page.evaluate(() => [drawn, app.data.get('a')?.title]), [[], 'A']); await page.evaluate(() => h.dismiss()); t.same('geschlossen: er verschwindet', [await until(page, 'B'), await page.evaluate(() => drawn)], [true, ['B']]);
    await page.evaluate(() => { window.h = AD.presentation.present('alert', { title: 'Reise B', message: 'offen' }); }); await other.evaluate(() => del('b')); await rest(page); await page.evaluate(async () => { await set('b', 'B geändert'); h.dismiss(); });
    t.same('ändert man ihn hier trotzdem, ist er ganz wieder da, in beiden', [await until(page, 'B geändert'), await until(other, 'B geändert')], [true, true]);
  } },
  'mit offenem Feld': { app, run: async ({ page, open, t }) => {
    const other = await two(page, open); await page.evaluate(() => form()); await page.focus('#q'); await page.keyboard.type('getippt'); await other.evaluate(() => set('a', 'A2')); await rest(page);
    t.same('nichts bewegt sich, der Text steht noch da', [await list(page), await page.inputValue('#q')], ['A,B', 'getippt']); await page.keyboard.press('Tab'); await rest(page); t.same('ein Feld weiter: immer noch, der Text ist gespeichert', [await list(page), await page.evaluate(() => [app.data.get('a').note, document.activeElement.id])], ['A,B', ['getippt', 'r']]);
    await page.evaluate(() => document.activeElement.blur()); t.same('nach dem Verlassen sind beide Änderungen da', [await until(page, 'A2,B'), await page.evaluate(() => [app.data.get('a').note, document.getElementById('l').textContent]), await other.waitForFunction(() => app.data.get('a').note).then(() => other.evaluate(() => [app.data.get('a').note, titles()]))], [true, ['getippt', 'A2,B'], ['getippt', 'A2,B']]);
    await page.focus('#q'); await page.evaluate(() => { addEventListener('focusout', e => e.stopImmediatePropagation(), { capture: true, once: true }); document.getElementById('q').remove(); }); await other.evaluate(() => set('a', 'A3')); t.same('ein Feld, das es nicht mehr gibt, hält nichts auf, auch wenn der Browser das nicht meldet', await until(page, 'A3,B'), true);
    await page.evaluate(() => document.getElementById('c').focus()); await other.evaluate(() => set('b', 'B2')); t.same('ein Schalter mit Fokus hält nichts auf', await until(page, 'A3,B2'), true);
  } },
  'ohne Kanal': { ...one, run: async ({ page, open, t }) => {
    const other = await two(page, open, { app: `delete window.BroadcastChannel; ${app}` }); await page.evaluate(() => set('a', 'A2')); await rest(other); t.same('zuerst weiß es nichts davon', await other.evaluate(() => titles()), 'A,B');
    await other.evaluate(() => { drawn.length = 0; dispatchEvent(new Event('focus')); }); t.same('beim Zurückkehren liest es neu', [await until(other, 'A2,B'), await other.evaluate(() => drawn)], [true, ['A2,B']]); await other.evaluate(() => dispatchEvent(new Event('focus'))); await rest(other); t.same('noch einmal zurück: nichts bewegt sich', await other.evaluate(() => drawn), ['A2,B']);
    await other.evaluate(() => set('b', 'B2')); await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); t.same('auch das erste', await until(page, 'A2,B2'), true);
  } },
  'während der Rückfrage gelöscht': { ...one, run: async ({ page, open, t }) => {
    await page.evaluate(() => fill()); const other = await open({ app }); await other.evaluate(() => boot()); await page.evaluate(async () => { await boot({ uses: ['commands'], commands: [{ id: 'trip.reset', role: 'reset', execute: (e, { data }) => { data.update(e, x => { x.title = 'leer'; }); } }] }); window.result = app.commands.run('trip.reset', 'a'); });
    await page.getByText('trip.reset.confirm').waitFor(); await other.evaluate(() => del('a')); await rest(page); await page.getByRole('button', { name: 'trip.reset', exact: true }).click(); t.same('der Befehl läuft nicht mehr, der Eintrag kommt nicht wieder', [await page.evaluate(() => result), await until(page, 'B'), await other.evaluate(() => titles())], [{ outcome: 'gone' }, true, 'B']);
  } },
  'beendet hört es nichts mehr': { ...one, run: async ({ page, open, t }) => {
    await page.evaluate(async () => { await fill(); __flow.flowTasks.push({ id: 'keep', start(flow) { window.flow = flow; window.kept = flow.app.data; } }); await boot(); flow.stop(); }); const other = await open({ app }); await other.evaluate(async () => { await boot(); await set('a', 'A2'); });
    await page.evaluate(() => { dispatchEvent(new Event('focus')); document.body.append(document.createElement('input')); document.body.lastChild.focus(); document.activeElement.blur(); }); await rest(page); t.same('weder Kanal noch Zurückkehren', await page.evaluate(() => kept.get('a').title), 'A');
  } },
};

const W = 'flow/windows.js', D = 'flow/data.js', P = 'flow/persistence.js';
export const faults = {
  'nichts gesagt': { file: W, find: 'channel.postMessage({ format: store.format, changes, replaced });', replace: '', expect: 'geändert, gelöscht, angelegt', step: 'das andere Fenster zeigt es von selbst' },
  'ein Kanal für alle': { file: W, find: '`${app}.changes`', replace: "'changes'", expect: 'hören einander nicht', step: 'zwei Apps unter derselben Adresse' },
  'hinter dem Fenster bewegt es sich': { file: D, find: 'if (!incoming.length || waiting() || typing()) return;', replace: 'if (!incoming.length || typing()) return;', expect: 'solange das Fenster offen ist', step: 'gelöscht, was im anderen gerade offen ist' },
  'beim Tippen bewegt es sich': { file: D, find: 'if (!incoming.length || waiting() || typing()) return;', replace: 'if (!incoming.length || waiting()) return;', expect: 'nichts bewegt sich, der Text', step: 'mit offenem Feld' },
  'zwischen zwei Feldern bewegt es sich': { file: P, find: 'typing: () => Boolean(field?.isConnected)', replace: 'typing: () => Boolean(fieldNow())', expect: 'ein Feld weiter', step: 'mit offenem Feld' },
  'nach dem Feld nicht nachgeholt': { file: P, find: "document.addEventListener('focusout', left);", replace: '', expect: 'nach dem Verlassen', step: 'mit offenem Feld' },
  'entferntes Feld hält auf': { file: P, find: 'Boolean(field?.isConnected)', replace: 'Boolean(field)', expect: 'ein Feld, das es nicht mehr gibt', step: 'mit offenem Feld' },
  'Schalter hält auf': { file: P, find: '[type=checkbox], ', replace: '', expect: 'ein Schalter mit Fokus', step: 'mit offenem Feld' },
  'ohne Kanal kein Start': { file: W, find: 'try { channel = new Channel(`${app}.changes`); } catch { /* gibt es hier nicht */ }', replace: 'channel = new Channel(`${app}.changes`);', expect: 'bricht ab', step: 'ohne Kanal' },
  'nie neu gelesen': { file: W, find: 'if (!page.hidden) data.refresh();', replace: '', expect: 'beim Zurückkehren', step: 'ohne Kanal' },
  'immer neu gezeichnet': { file: D, find: 'old && isSameRecord(old.record, record) ? old : put(id, record)', replace: 'put(id, record)', expect: 'noch einmal zurück', step: 'ohne Kanal' },
  'nach der Frage nicht geprüft': { file: 'flow/command.js', find: 'data.draw(); no = refusal(); if (no) return no;', replace: '', expect: 'der Befehl läuft nicht mehr', step: 'während der Rückfrage gelöscht' },
  'hört weiter': { file: P, find: 'off?.(); disconnect();', replace: 'off?.();', expect: 'weder Kanal', step: 'beendet hört es nichts mehr' },
};
