// Prüfungen zu v6/flow/commands.js und command.js an der ganzen Seite, mit der echten Datenbank und der Bean commands (Zentralkern-Architektur 6.9, 8.15, APD-149). Aufruf: node tests/flow.mjs commands
// Jeden Schritt des Wegs einzeln prüft v6/flow/test.mjs ohne Browser
import { app as help } from './data.mjs';

// boot(Befehle) startet die Probe-App mit den Einträgen A und B und gibt ihr Texte. bar: die Bean commands mit einer Kopfzeile und einem Menü, sel: ihr Zustand
const app = `${help}
window.boot = async (commands, sel = { entry: 'a' }) => {
  await fill(); const texts = { 'trip.unpack': 'Alles auspacken', 'trip.unpack.nothing': 'Es ist noch nichts eingepackt.', 'trip.reset': 'Zurücksetzen', 'trip.reset.confirm': 'Die Tage von <A> gehen verloren.' };
  __flow.flowTasks.push({ id: 'view', start(flow) { window.flow = flow; flow.text = key => texts[key] ?? key; } });
  window.app = make({ uses: ['commands'], commands }); await app.launch(); window.ends = []; app.commands.on('end', ({ id, target, outcome, reason }) => ends.push([id, target?.id ?? target, outcome, reason].filter(Boolean).join(' ')));
  window.bar = flow.container.open().create('commands', { context: sel }); window.off = app.commands.connect(bar); bar.menu('more', [commands.map(c => c.id)], { label: 'Mehr' });
  document.getElementById('app').innerHTML = '<div id="bar"></div>'; bar.toolbar(document.getElementById('bar'), ['more', commands[0].id]);
};
window.unpack = { id: 'trip.unpack', icon: 'rotate-ccw', available: t => t.items.some(x => x.packed) ? null : 'trip.unpack.nothing', execute: (t, app) => app.data.update(t, e => e.items.forEach(x => { x.packed = false; })) };
window.soon = (ms = 50) => new Promise(ok => setTimeout(ok, ms)); window.titles = () => app.data.entries.map(e => e.title).join();`;
const one = { views: ['iPad'], app };

export const cases = {
  'geht gerade nicht': { app, run: async ({ page, t }) => {
    await page.evaluate(() => boot([unpack])); const look = () => page.evaluate(() => [bar.items('more').map(i => [i.label, Boolean(i.disabled), i.sub ?? '']), bar.items('more', { place: 'context' }).length, document.querySelector('[data-command="trip.unpack"]').disabled]);
    t.same('Menü blass mit Grund, Kontextmenü ohne, Kopfzeile blass', await look(), [[['Alles auspacken', true, 'Es ist noch nichts eingepackt.']], 0, true]);
    await page.click('[data-command="more"]'); t.same('der Grund steht im offenen Menü', (await page.textContent('[data-ad-bean="menu"], .menu')).includes('Es ist noch nichts eingepackt.'), true); await page.keyboard.press('Escape');
    await page.evaluate(async () => { app.data.update('a', e => { e.items.push({ title: 'Hut', packed: true }); }); await soon(); }); t.same('nach der Änderung von selbst möglich', await look(), [[['Alles auspacken', false, '']], 1, false]);
    await page.click('[data-command="trip.unpack"]'); await page.waitForFunction(() => ends.length); t.same('getippt: ausgeführt, gespeichert, wieder blass', [await page.evaluate(async () => [ends, (await raw('get', 'a')).values[Object.keys((await raw('get', 'a')).values).find(k => k.endsWith('/packed'))]]), (await look())[2]], [[['trip.unpack a done'], false], true]);
    t.same('auch direkt gerufen geht es nicht, und der Grund kommt mit', await page.evaluate(async () => [await app.commands.run('trip.unpack', 'a'), app.commands.reason('trip.unpack', 'a'), ends.at(-1)]), [{ outcome: 'refused', reason: 'trip.unpack.nothing' }, 'Es ist noch nichts eingepackt.', 'trip.unpack a refused trip.unpack.nothing']);
  } },
  'Löschen steht rot im Menü': { ...one, run: async ({ page, t }) => {
    t.same('Löschen und was nachfragt rot, alles andere nicht', await page.evaluate(async () => { await boot([unpack, { id: 'trip.delete', icon: 'trash', role: 'delete', execute() {} }, { id: 'trip.reset', icon: 'rotate-ccw', role: 'reset', execute() {} }, { id: 'trip.leave', icon: 'x', role: 'remove', execute() {} }]); return bar.items('more').map(i => Boolean(i.red)); }), [false, true, true, false]);
  } },
  'mehrere Einträge, scheitert mittendrin': { ...one, run: async ({ page, open, t }) => {
    t.same('angelegt, gelöscht, geändert: nichts davon ist zu sehen oder gespeichert', await page.evaluate(async () => {
      await boot([{ id: 'trip.mix', icon: 'x', execute: async (e, { data }) => { data.add({ title: 'Neu' }); data.remove('b'); data.update(e, x => { x.title = 'A2'; x.items.push({ title: 'Hut' }); }); await soon(10); throw new Error('mittendrin'); } }]); const before = JSON.stringify(await raw('getAll'));
      const r = await app.commands.run('trip.mix', app.data.get('a')); await soon(); return [r.outcome, titles(), JSON.stringify(await raw('getAll')) === before, notes().length, app.data.unsaved, ends]; }), ['failed', 'A,B', true, 0, [], ['trip.mix a failed']]);
    t.same('der Fehler im Code der App ist zu finden', t.errors().some(e => e.includes('mittendrin')), true);
  } },
  'speichern scheitert nach einem Befehl': { ...one, run: async ({ page, t }) => {
    t.same('bleibt sichtbar, ‚fertig‘ wird nicht gemeldet', await page.evaluate(async () => { await boot([{ id: 'trip.mix', icon: 'x', execute: (e, { data }) => { data.remove('b'); data.update(e, x => { x.title = 'A2'; }); } }]); full(true); await app.commands.run('trip.mix', 'a'); return [titles(), ends, app.data.unsaved.sort()]; }), ['A2', ['trip.mix a unsaved'], ['a', 'b']]);
    await page.reload(); t.same('auch nach dem Neuladen', await page.evaluate(async () => { show(); window.app = make(); await app.launch(); return [titles(), await app.data.save(), (await raw('getAllKeys'))]; }), ['A2', true, ['a']]);
  } },
  'doppelt getippt': { ...one, run: async ({ page, t }) => t.same('es entsteht nur einer, danach geht es wieder', await page.evaluate(async () => {
    await boot([{ id: 'trip.copy', icon: 'plus', execute: async (e, { data }) => { await soon(20); data.add({ title: `${e.title} Kopie` }); } }]); const [x, y, z] = [app.commands.run('trip.copy', 'a'), app.commands.run('trip.copy', app.data.get('a')), app.commands.run('trip.copy', 'b')];
    const all = (await Promise.all([x, y, z])).map(r => r.outcome); return [all, app.data.entries.length, (await app.commands.run('trip.copy', 'a')).outcome, app.data.entries.length];
  }), [['done', 'running', 'done'], 4, 'done', 5]) },
  'nachfragen': { app, run: async ({ page, t }) => {
    await page.evaluate(() => boot([{ id: 'trip.reset', icon: 'rotate-ccw', role: 'reset', execute: (e, { data }) => { data.update(e, x => { x.title = 'leer'; }); } }])); const ask = () => page.click('[data-command="trip.reset"]'), button = name => page.getByRole('button', { name, exact: true }).last();
    await ask(); await page.getByText('Die Tage von <A> gehen verloren.').waitFor(); t.same('zuerst die Frage, geändert ist nichts', await page.evaluate(() => titles()), 'A,B');
    await button('Abbrechen').click(); await page.waitForFunction(() => ends.length); t.same('Nein ändert nichts', await page.evaluate(() => [titles(), ends]), ['A,B', ['trip.reset a cancelled']]);
    await ask(); await page.getByText('gehen verloren').last().waitFor(); await button('Zurücksetzen').click(); await page.waitForFunction(() => ends.length > 1); t.same('Ja führt aus', await page.evaluate(() => [titles(), ends.at(-1), bar.items('more')[0].red]), ['leer,B', 'trip.reset a done', true]);
  } },
  'Befehl für einen Untereintrag': { ...one, run: async ({ page, t }) => {
    t.same('Menü, Ausführen und Grund gehören zu ihm', await page.evaluate(async () => {
      await boot([{ id: 'item.pack', icon: 'check', available: (e, i) => i ? i.packed ? 'item.pack.done' : null : 'x', execute: (e, app, i) => { app.data.update(e, x => { x.items.find(y => y.id === i.id).packed = true; }); } }]); app.data.update('a', e => { e.items.push({ id: 'i', title: 'Hut' }, { id: 'j', title: 'Schal' }); });
      const entry = app.data.get('a'), ctx = id => ({ entry: app.data.get('a'), item: app.data.get('a').items.find(i => i.id === id) }), menu = id => bar.items('more', { ctx: ctx(id) }).map(i => i.disabled ?? false); bar.items('more', { ctx: ctx('j') })[0].act(); const second = app.commands.run('item.pack', { entry: 'a', item: 'i' }), third = await app.commands.run('item.pack', { entry, item: 'j' }); await second; await soon();
      return [app.data.get('a').items.map(i => Boolean(i.packed)), third.outcome, menu('i'), app.commands.reason('item.pack', { entry: 'a', item: 'j' }), app.commands.reason('item.pack', { entry: 'a', item: 'weg' }), ends.length]; }), [[true, true], 'running', [true], 'item.pack.done', '', 2]);
  } },
  'Löschen eines Untereintrags ohne eigene Seiten': { ...one, run: async ({ page, t }) => {
    const button = name => page.getByRole('button', { name, exact: true }).last(); await page.evaluate(async () => { await boot([unpack]); app.data.update('a', e => { e.items.push({ id: 'i', title: 'Hut <1>' }, { id: 'j', title: '' }); }); app.commands.run('item.delete', { entry: 'a', item: 'i' }); });
    t.same('gefragt mit seinem Namen, als Text', await page.textContent('.pop p'), '‚Hut <1>‘ löschen? Das kann nicht rückgängig gemacht werden.'); await button('item löschen').click(); await page.waitForFunction(() => ends.length); t.same('nur er ist weg', await page.evaluate(() => [app.data.get('a').items.map(i => i.id), ends]), [['j'], ['item.delete [object Object] done']]);
    await page.evaluate(() => { app.commands.run('item.delete', { entry: 'a', item: 'j' }); }); t.same('ohne Namen steht dort sein Wort', await page.textContent('.pop:last-of-type p'), '‚item‘ löschen? Das kann nicht rückgängig gemacht werden.'); await button('Abbrechen').click();
    await page.waitForFunction(() => ends.length > 1); t.same('ohne Angabe, welcher, geschieht nichts, und der Fehler ist zu finden', [await page.evaluate(async () => [(await app.commands.run('item.delete', 'a')).outcome, app.data.get('a').items.length]), t.errors().length > 0], [['failed', 1], true]);
  } },
  'Fehler in der Frage und beendet': { ...one, run: async ({ page, t }) => {
    t.same('blass, das Menü geht trotzdem auf', await page.evaluate(async () => { let bad = true; await boot([{ id: 'trip.bad', icon: 'x', available: () => { if (bad) throw new Error('kaputte Frage'); }, execute() {} }]); const before = bar.items('more')[0].disabled; bad = false; return [before, bar.items('more')[0].disabled ?? false]; }), [true, false]);
    t.same('der Fehler ist zu finden', t.errors().some(e => e.includes('kaputte Frage')), true);
    t.same('unbekannter Befehl nennt den ähnlichsten, gelöschter Eintrag ist blass ohne Grund', await page.evaluate(async () => { let m = ''; await app.commands.run('trip.bat').catch(e => { m = e.message; }); return [m, app.commands.reason('trip.bad', 'weg')]; }), ['Befehl ‚trip.bat‘ gibt es nicht, gemeint ist ‚trip.bad‘?', '']);
    t.same('einmal beendet fragt niemand mehr', await page.evaluate(async () => { let n = 0; bar.on('change', () => n++); app.data.update('a', e => { e.title = '1'; }); await soon(); const { data } = app; flow.stop(); data.update('a', e => { e.title = '2'; }); await soon(); return n; }), 1);
  } },
};

const C = 'flow/commands.js', W = 'flow/command.js';
export const faults = {
  'Grund fehlt': { file: C, find: '{ enabled: false, subtitle: reason }', replace: '{ enabled: false }', expect: 'Menü blass mit Grund', step: 'geht gerade nicht' },
  'Löschen ist nicht rot': { file: C, find: "...c.role === 'delete' || c.final ?", replace: '...c.final ?', expect: 'Löschen und was nachfragt rot', step: 'Löschen steht rot im Menü' },
  'nicht neu gefragt': { file: C, find: 'data.entries; commandsBean.revalidate();', replace: 'commandsBean.revalidate();', expect: 'nach der Änderung von selbst', step: 'geht gerade nicht' },
  'am Weg vorbei': { file: W, find: 'data: { get, add, update, remove, restore, purge, get entries() { return change.entries; } }', replace: 'data', expect: 'angelegt, gelöscht, geändert', step: 'mehrere Einträge, scheitert mittendrin' },
  'Fehler verschluckt': { file: C, find: 'if (result.error && !result.error.errors) reportFrom(id)(result.error);', replace: '', expect: 'Code der App ist zu finden', step: 'mehrere Einträge, scheitert mittendrin' },
  'zu früh gemeldet': { file: W, find: "data.unsaved.some(one => ids.includes(one)) ? 'unsaved' : 'done'", replace: "'done'", expect: 'wird nicht gemeldet', step: 'speichern scheitert nach einem Befehl' },
  'zweimal ausgeführt': { file: C, find: 'if (running.has(key))', replace: 'if (false)', expect: 'es entsteht nur einer', step: 'doppelt getippt' },
  'bleibt gesperrt': { file: C, find: 'finally { running.delete(key); }', replace: 'finally { }', expect: 'es entsteht nur einer', step: 'doppelt getippt' },
  'nicht gefragt': { file: C, find: "['delete', 'remove']", replace: "['delete', 'remove', 'reset']", expect: 'bricht ab', step: 'nachfragen' },
  'Text nicht geschützt': { file: C, find: 'esc(c.question?.(entry, item) ?? flow.text(`${c.id}.confirm`))', replace: 'flow.text(`${c.id}.confirm`)', expect: 'bricht ab', step: 'nachfragen' },
  'Menü geht nicht auf': { file: C, find: 'catch (e) { reportFrom(c.id)(e); } return { label', replace: 'catch (e) { throw e; } return { label', expect: 'bricht ab, page.evaluate: Error: kaputte Frage', step: 'Fehler in der Frage und beendet' },
  'Untereintrag fehlt dem Menü': { file: C, find: 'ctx?.item ? { entry: ctx.entry, item: ctx.item } : ctx?.entry', replace: 'ctx?.entry', expect: 'gehören zu ihm', step: 'Befehl für einen Untereintrag' },
  'zwei Untereinträge gelten als einer': { file: C, find: 'JSON.stringify([id, targetOf(target)])', replace: 'JSON.stringify([id, targetOf(target).id])', expect: 'gehören zu ihm', step: 'Befehl für einen Untereintrag' },
  'gelöschter Untereintrag bekommt einen Grund': { file: C, find: ' || at.item !== undefined && !item', replace: '', expect: 'gehören zu ihm', step: 'Befehl für einen Untereintrag' },
  'hört weiter': { file: C, find: 'for (const end of connected) end();', replace: '', expect: 'einmal beendet', step: 'Fehler in der Frage und beendet' },
};
