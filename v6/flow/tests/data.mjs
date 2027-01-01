// Prüfungen zu v6/flow/persistence.js, data.js und entry.js an der ganzen Seite, mit der echten Datenbank (Zentralkern-Architektur 6.1 bis 6.3, 11.2, APD-149). Aufruf: node tests/flow.mjs data
// Jeder Weg, auf dem etwas verloren gehen könnte, ist ein Fall. Ohne Browser prüft v6/flow/test.mjs data.js und entry.js einzeln

// make() legt die App an und merkt sich, was ihre Ansicht zeigt. fill() schreibt an der App vorbei, wie es die App beim letzten Mal getan hätte
export const app = `
window.make = (more = {}) => AD.createApplication({ id: 'probe', version: '1.0.0', requires: AD.AD_VERSION, uses: [], model: { entry: 'trip', format: 1, fields: { title: { type: 'toggle' } }, items: { entry: 'item', fields: { title: { type: 'toggle' } } } }, ...more });
window.drawn = []; window.show = () => __flow.flowTasks.push({ id: 'view', start: ({ app }) => { app.data.view(() => { drawn.push(app.data.entries.map(e => e.title).join()); }); } });
window.E = (values, t = 1) => ({ values, at: Object.fromEntries(Object.keys(values).map(k => [k, t])) });
window.fill = (entries = { a: E({ title: 'A' }), b: E({ title: 'B' }) }) => __flow.storagePort.openStore('probe').write(entries);
window.notes = () => Object.keys(localStorage).filter(k => k.startsWith('probe.pending.'));
window.raw = (way, ...args) => new Promise((ok, no) => { const r = indexedDB.open('probe'); r.onerror = () => no(r.error); r.onsuccess = () => { const t = r.result.transaction('entries', 'readwrite'), q = t.objectStore('entries')[way](...args); t.oncomplete = () => { r.result.close(); ok(q.result); }; }; });
window.full = on => { const p = IDBObjectStore.prototype; window.put ??= p.put; p.put = on ? () => { throw new DOMException('voll', 'QuotaExceededError'); } : window.put; };
// hält die Datenbank besetzt: Was danach kommt, wird nicht fertig, bevor release() gerufen ist oder sich das Fenster schließt
window.hold = () => new Promise(ok => { let busy = true; window.release = () => { busy = false; }; indexedDB.open('probe').onsuccess = e => { const o = e.target.result.transaction(['entries', 'deleted'], 'readwrite').objectStore('entries'); (function again() { o.get('a').onsuccess = () => { ok(); if (busy) again(); }; })(); }; });`;
const start = (page, more) => page.evaluate(async more => { show(); window.app = make(more); await app.launch(); return app.data.entries.map(e => e.title); }, more), one = { views: ['iPad'], app };

export const cases = {
  'zuerst lesen, dann die erste Ansicht': { ...one, run: async ({ page, open, t }) => {
    await page.evaluate(async () => { await fill(); localStorage.setItem('probe.pending.1', JSON.stringify({ b: E({ title: 'nachgeholt' }, 2), c: E({ title: 'C' }, 2) })); });
    const next = await open({ app }); await page.evaluate(() => hold()); await next.evaluate(() => { show(); window.app = make(); window.ready = app.launch(); });
    await next.waitForTimeout(150); t.same('solange die Datenbank nicht antwortet, ist nichts zu sehen, auch keine leere Liste', await next.evaluate(() => [drawn, 'data' in app]), [[], false]);
    await page.evaluate(() => release()); t.same('dann alles auf einmal, mit dem, was beim letzten Beenden nicht fertig wurde', await next.evaluate(async () => { await ready; return [drawn, notes().length]; }), [['A,nachgeholt,C'], 0]);
  } },
  'leere Datenbank': { ...one, run: async ({ page, t }) => {
    t.same('startet mit leerer Liste, der erste Eintrag bleibt', [await start(page), await page.evaluate(async () => { app.data.add({ title: 'Erster', items: [{ title: 'Hut' }] }); return [drawn, await app.data.save()]; })], [[], [['', 'Erster'], true]]);
    await page.reload(); t.same('nach dem Neuladen', [await start(page), await page.evaluate(() => app.data.entries[0].items[0].title)], [['Erster'], 'Hut']);
  } },
  'Datenbank lässt sich nicht lesen': { ...one, run: async ({ page, t }) => {
    t.same('kein Start mit leerer Liste', await page.evaluate(async () => { await fill(); show(); const get = IDBObjectStore.prototype.getAllKeys; IDBObjectStore.prototype.getAllKeys = () => { throw new DOMException('weg', 'UnknownError'); };
      window.app = make(); const e = await app.launch().then(() => null, e => e.name); IDBObjectStore.prototype.getAllKeys = get; return [e, drawn, 'data' in app]; }), ['UnknownError', [], false]);
    await page.reload(); t.same('beim nächsten Mal ist alles da', await start(page), ['A', 'B']);
  } },
  'unlesbarer Eintrag': { ...one, run: async ({ page, t }) => {
    await page.evaluate(async () => { await fill(); await raw('put', { alt: 'Rom' }, 'kaputt'); }); t.same('die anderen sind da', await start(page), ['A', 'B']);
    t.same('er wird genannt und bleibt, wie er ist, auch nach dem Speichern', await page.evaluate(async () => { app.data.update('a', e => { e.title = 'A2'; }); return [app.data.unreadable, await app.data.save(), await raw('get', 'kaputt')]; }), [['kaputt'], true, { alt: 'Rom' }]);
  } },
  'Seite wird während des Speicherns verlassen': { ...one, run: async ({ page, open, t }) => {
    await page.evaluate(() => fill()); const closed = await open({ app }), loaded = await open({ app }); await start(closed); await start(loaded); await page.evaluate(() => hold());
    // zwei schnelle Änderungen hintereinander, eine davon gelöscht, und weg
    await closed.evaluate(() => { app.data.update('a', e => { e.title = 'A2'; }); app.data.update('a', e => { e.items.push({ title: 'Hut' }); }); app.data.add({ id: 'c', title: 'C' }); }); await closed.close({ runBeforeUnload: false });
    await loaded.evaluate(() => { app.data.remove('b'); app.data.add({ id: 'd', title: 'D' }); }); await loaded.goto('about:blank');
    t.same('noch nicht in der Datenbank, nur als Notiz', await page.evaluate(() => notes().length), 5); await page.evaluate(() => release()); const next = await open({ app });
    t.same('der nächste Start hat alles', [await start(next), await next.evaluate(() => [app.data.get('a').items.map(i => i.title), notes().length])], [['A2', 'C', 'D'], [['Hut'], 0]]);
  } },
  'Speichern scheitert': { ...one, run: async ({ page, open, t }) => {
    await page.evaluate(() => fill()); await start(page);
    t.same('die Änderung bleibt sichtbar und wird als offen genannt', await page.evaluate(async () => { full(true); window.log = []; app.data.on('error', ({ error, ids }) => log.push(`${error.name} ${ids}`)); app.data.on('save', () => log.push('gespeichert')); app.data.update('a', e => { e.title = 'A2'; }); return [await app.data.save(), app.data.get('a').title, app.data.unsaved, drawn.at(-1), log]; }),
      [false, 'A2', ['a'], 'A2,B', ['QuotaExceededError a']]);
    const next = await open({ app }); await next.evaluate(() => full(true)); t.same('neu gestartet, der Speicher ist noch voll: sie ist trotzdem da', [await start(next), await next.evaluate(() => [app.data.unsaved, app.data.error.name, notes().length])], [['A2', 'B'], [['a'], 'QuotaExceededError', 1]]);
    t.same('sobald es geht, ist sie gespeichert und die Notiz weg', await next.evaluate(async () => { full(false); return [await app.data.save(), app.data.unsaved, notes().length, (await raw('get', 'a')).values.title]; }), [true, [], 0, 'A2']);
    t.same('auch im ersten Fenster mit der nächsten Änderung', await page.evaluate(async () => { full(false); app.data.update('b', e => { e.title = 'B2'; }); return [await app.data.save(), app.data.unsaved, log.at(-1), (await raw('get', 'b')).values.title, notes().length]; }), [true, [], 'gespeichert', 'B2', 0]);
  } },
  'Verlassen der App versucht es noch einmal': { ...one, run: async ({ page, t }) => {
    await page.evaluate(() => fill()); await start(page);
    t.same('offene Änderung', await page.evaluate(async () => {
      let tries = 0; const write = IDBObjectStore.prototype.put, hide = v => { Object.defineProperty(document, 'hidden', { configurable: true, value: v }); document.dispatchEvent(new Event('visibilitychange')); }; full(true); app.data.update('a', e => { e.title = 'A2'; }); await app.data.save(); full(false);
      IDBObjectStore.prototype.put = function (...a) { if (this.name === 'entries') tries++; return write.apply(this, a); }; hide(false); await new Promise(ok => setTimeout(ok, 50)); const shown = tries; hide(true); await new Promise(ok => setTimeout(ok, 100)); const left = tries; hide(true); await new Promise(ok => setTimeout(ok, 50)); return [shown, left > 0, tries === left, app.data.unsaved, (await raw('get', 'a')).values.title];
    }), [0, true, true, [], 'A2']);
  } },
  'Zwei Fenster ändern denselben Untereintrag': { ...one, app: `delete window.BroadcastChannel;${app}`, run: async ({ page, open, t }) => {
    await page.evaluate(() => fill({ a: E({ title: 'A', 'items/i/': true, 'items/i/#': 1, 'items/i/title': 'Hut' }) })); const other = await open({ app: `delete window.BroadcastChannel;${app}` }); await start(page); await start(other);
    // das zweite Fenster kennt die Änderung des ersten nicht und speichert danach
    await other.evaluate(() => { app.data.update('a', e => { e.items[0].title = 'Mütze'; e.items.push({ title: 'neu' }); }); return app.data.save(); }); await page.waitForTimeout(10); await page.evaluate(() => { app.data.update('a', e => { e.items[0].packed = true; }); return app.data.save(); });
    const next = await open({ app }); await start(next); t.same('beide Änderungen bleiben', await next.evaluate(() => app.data.get('a').items.map(({ id, ...i }) => i)), [{ title: 'Mütze', packed: true }, { title: 'neu' }]);
  } },
  'Einstellungen dieses Geräts': { app, run: async ({ page, open, t }) => {
    await page.evaluate(() => { localStorage.setItem('probe.device', JSON.stringify({ settings: { appearance: 'dark', glas: false } })); return fill(); }); const more = { uses: ['storage', 'appearance'], beans: { appearance: { preferredColorScheme: 'light', reducedTransparency: false } } };
    const next = await open({ app: `${app}\nwindow.app = make(${JSON.stringify(more)}); window.ready = app.launch(); window.first = [document.documentElement.classList.contains('ad-appearance-dark'), AD.appearance.reducedTransparency, 'data' in app];` });
    t.same('dunkel gilt sofort, noch bevor die Daten da sind, und geht vor die App', await next.evaluate(() => first), [true, true, false]);
    const plain = await open({ app: `${app}\nwindow.app = make({ uses: ['storage'] }); window.ready = app.launch(); window.first = document.documentElement.classList.contains('ad-appearance-dark');` }); t.same('auch ohne die Bean appearance in uses', await plain.evaluate(async () => { await ready; return first; }), true); await plain.close();
    t.same('eine neue Wahl bleibt in localStorage und kommt nicht in die Daten', await next.evaluate(async () => { await ready; AD.appearance.preferredColorScheme = 'auto'; return [JSON.parse(localStorage.getItem('probe.device')).settings.appearance, await raw('getAllKeys')]; }), ['auto', ['a', 'b']]);
    await next.evaluate(() => { localStorage.setItem('probe.device', '{"sett'); }); await next.reload(); t.same('unlesbar: die App startet mit ihrer Vorgabe, gespeichert wird sie nicht', await next.evaluate(async () => { await ready; return [AD.appearance.preferredColorScheme, app.data.entries.length, localStorage.getItem('probe.device')]; }), ['light', 2, '{"sett']);
    await next.evaluate(() => { localStorage.setItem('probe.device', '{"settings":{"appearance":"toString","glas":"ja"}}'); }); await next.reload(); t.same('unbekannte Werte zählen nicht', await next.evaluate(async () => { await ready; return [AD.appearance.preferredColorScheme, AD.appearance.reducedTransparency]; }), ['light', false]);
  } },
  'eigener Schlüssel der App': { ...one, run: async ({ page, t }) => t.same('gilt auch für das Lesen vor dem ersten Bild', await page.evaluate(async () => {
    localStorage.setItem('mein.key', '{"settings":{"appearance":"dark","glas":false}}'); const flow = __flow.createFlow({ id: 'probe', version: '1.0.0', requires: AD.AD_VERSION, uses: ['storage', 'appearance'], model: { entry: 'trip', format: 1, fields: { title: { type: 'toggle' } } }, beans: { storage: { key: 'mein.key' }, appearance: { preferredColorScheme: 'light' } } });
    await flow.app.launch(); return [AD.appearance.preferredColorScheme, AD.storage.key, ...['preferredColorScheme', 'reducedTransparency'].flatMap(n => [flow.settings.get(`appearance.${n}`), flow.settings.origin(`appearance.${n}`)])];
  }), ['dark', 'mein.key', 'dark', 'device', true, 'device']) },
  'ohne appearance im Paket': { ...one, without: ['quicklook', 'appearance'], run: async ({ page, t }) => { await page.evaluate(() => fill()); t.same('Daten gehen trotzdem', await start(page), ['A', 'B']); } },
  'dauerhafter Speicher': { ...one, run: async ({ page, open, t }) => {
    const asked = async (p, uses) => { await p.evaluate(() => { window.asked = 0; Object.defineProperty(navigator, 'storage', { configurable: true, value: { persisted: async () => false, persist: async () => { asked++; throw new Error('nein'); } } }); }); await start(p, { uses }); return p.evaluate(() => asked); };
    t.same('einmal darum gebeten, mit und ohne die Bean storage, ein Nein stört nicht', [await asked(page, []), await asked(await open({ app }), ['storage'])], [1, 1]);
  } },
  'Feld mit Fokus und Rollbereich bleiben': { app, run: async ({ page, t }) => {
    await page.evaluate(async () => {
      await fill(Object.fromEntries(Array.from({ length: 80 }, (_, i) => [`e${100 + i}`, E({ title: `Zeile ${i}` })]))); window.app = make(); await app.launch(); window.text = ''; window.times = 0;
      app.data.view(() => { times++; AD.setHtml(document.getElementById('app'), `<div class="head"><input id="q" value="${AD.esc(text)}"></div><div class="rolle" id="roll" style="height:300px;overflow:auto">${app.data.entries.map(e => `<div style="height:40px" data-id="${e.id}">${AD.esc(e.title)}</div>`).join('')}</div>`); });
      document.getElementById('q').addEventListener('input', e => { text = e.target.value; });
      window.look = () => { const q = document.getElementById('q'), r = document.getElementById('roll'); return [q === window.q0, r === window.r0, document.activeElement === q, q.value, q.selectionStart, r.scrollTop, r.children[3].textContent, times]; };
    });
    await page.focus('#q'); await page.keyboard.type('Rom'); await page.keyboard.press('ArrowLeft');
    const change = title => page.evaluate(async title => { window.q0 = document.getElementById('q'); window.r0 = document.getElementById('roll'); r0.scrollTop = 120; app.data.update('e103', e => { e.title = title; }); app.data.update('e104', e => { e.title = title; }); await new Promise(requestAnimationFrame); return look(); }, title);
    t.same('mit Fokus: dasselbe Feld, Text, Cursor und Rollstand', await change('neu'), [true, true, true, 'Rom', 2, 120, 'neu', 2]); await page.evaluate(() => document.activeElement.blur());
    const r = await change('noch neuer'); t.same('ohne Fokus: derselbe Rollbereich', [r[1], r[5], r[6], r[7]], [true, 120, 'noch neuer', 3]);
  } },
  'hinter einem offenen Fenster bewegt sich nichts': { app, run: async ({ page, t }) => {
    await page.evaluate(() => fill()); await start(page);
    t.same('offen: nicht gezeichnet, aber gespeichert', await page.evaluate(async () => { drawn.length = 0; window.h = AD.presentation.present('alert', { title: 'Frage', message: 'Text' }); app.data.update('a', e => { e.title = '1'; }); app.data.update('a', e => { e.title = '2'; }); const ok = await app.data.save(); await new Promise(r => setTimeout(r, 50)); return [drawn, ok, (await raw('get', 'a')).values.title]; }), [[], true, '2']);
    // ohne Fokus im Fenster: Sonst zeichnete schon das Verlassen des Felds
    await page.evaluate(async () => { document.activeElement.blur(); await new Promise(r => setTimeout(r, 50)); h.dismiss(); }); await page.waitForFunction(() => drawn.length); await page.waitForTimeout(100); t.same('geschlossen: einmal', await page.evaluate(() => drawn), ['2,B']);
  } },
  'eine Ansicht scheitert': { ...one, run: async ({ page, t }) => {
    await page.evaluate(() => fill()); await start(page); t.same('die übrigen zeichnen, gespeichert ist auch', await page.evaluate(async () => { let bad = false; const view = app.data.view(() => { app.data.get('a'); if (bad) throw new Error('kaputte Ansicht'); }); const later = []; app.data.view(() => { later.push(app.data.get('a').title); }); bad = true; app.data.update('a', e => { e.title = 'A2'; }); const ok = await app.data.save(); view.close(); return [drawn.at(-1), later, ok]; }), ['A2,B', ['A', 'A2'], true]);
    t.same('der Fehler kommt am Fenster an', t.errors().filter(e => e.includes('kaputte Ansicht')).length > 0, true);
  } },
  'beendet hört sie auf nichts mehr': { ...one, run: async ({ page, t }) => {
    t.same('weder Verlassen noch Fenster', await page.evaluate(async () => {
      await fill(); show(); const flow = __flow.createFlow({ id: 'probe', version: '1.0.0', requires: AD.AD_VERSION, uses: [], model: { entry: 'trip', format: 1, fields: { title: { type: 'toggle' } } } }); await flow.app.launch(); const { data } = flow.app; full(true); data.update('a', e => { e.title = 'x'; }); await data.save(); full(false); flow.stop();
      Object.defineProperty(document, 'hidden', { configurable: true, value: true }); document.dispatchEvent(new Event('visibilitychange')); await new Promise(ok => setTimeout(ok, 50)); const saved = (await raw('get', 'a')).values.title;
      const h = AD.presentation.present('alert', { title: 'Frage', message: 'Text' }); drawn.length = 0; data.update('b', e => { e.title = 'y'; }); await new Promise(ok => setTimeout(ok, 50)); h.dismiss(); await new Promise(ok => setTimeout(ok, 400)); return [saved, drawn, 'data' in flow.app];
    }), ['A', [], false]);
  } },
  'die heutigen Apps merken nichts': { ...one, run: async ({ page, open, t }) => {
    const look = async p => p.evaluate(async () => { const s = AD.createStorage({ key: 'alt.v1' }); s.data.x = 1; const ok = s.save(); await new Promise(r => setTimeout(r, 50)); return [ok, localStorage.getItem('alt.v1'), Object.keys(localStorage), (await indexedDB.databases()).length]; }), old = await open({ app, old: true });
    t.same('keine Datenbank, alles in localStorage wie bisher', await look(page), [true, '{"settings":{},"x":1}', ['alt.v1'], 0]); await page.evaluate(() => localStorage.clear()); await old.waitForFunction(() => !localStorage.length); t.same('alt gegen neu', await look(old), [true, '{"settings":{},"x":1}', ['alt.v1'], 0]);
  } },
};

const DATA = 'flow/data.js', TASK = 'flow/persistence.js', ENTRY = 'flow/entry.js', LOOK = 'beans/appearance/bean.js', STORE = 'ports/storage/store.js', LEFT = 'Seite wird während des Speicherns verlassen', FAILED = 'Speichern scheitert', DEVICE = 'Einstellungen dieses Geräts';
export const faults = {
  'Ansicht vor dem Lesen': { file: DATA, find: 'await store.upgrade(); let error = null; try { await store.recover(); } catch (e) { error = e; }\n  const stored = await store.readAll(),', replace: 'let error = null; const late = async () => { await store.upgrade(); await store.recover(); return store.readAll(); };\n  const stored = await Promise.race([late(), new Promise(ok => setTimeout(ok, 50, { entries: {}, deleted: {}, unreadable: [], pending: [] }))]),', expect: 'dann alles auf einmal', step: 'zuerst lesen, dann die erste Ansicht' },
  'nichts nachgeholt': { file: DATA, find: 'try { await store.recover(); } catch (e) { error = e; }', replace: '', expect: 'nicht fertig wurde', step: 'zuerst lesen, dann die erste Ansicht' },
  'ohne Notiz': { file: STORE, find: 'const kept = note(key, copy);', replace: 'const kept = true;', expect: 'nur als Notiz', step: LEFT },
  'Notizen nicht gelesen': { file: STORE, find: 'await (mine ? commit(mine)', replace: 'await (changes ? null', expect: 'der nächste Start hat alles', step: LEFT },
  'eine Änderung wartet auf die vorige': { file: DATA, find: 'const run = send([...ids, ...before], ids)', replace: 'const run = Promise.all([...running]).then(() => send([...ids, ...before], ids))', expect: 'nur als Notiz', step: LEFT },
  'Lesefehler sieht aus wie leer': { file: DATA, find: 'const stored = await store.readAll(),', replace: 'const stored = await store.readAll().catch(() => ({ entries: {}, deleted: {}, unreadable: [], pending: [] })),', expect: 'kein Start mit leerer Liste', step: 'Datenbank lässt sich nicht lesen' },
  'leere Datenbank scheitert': { file: DATA, find: 'deleted = stored.deleted;', replace: "if (!Object.keys(stored.entries).length) throw new Error('leer'); deleted = stored.deleted;", expect: 'bricht ab', step: 'leere Datenbank' },
  'Unlesbares verschwiegen': { file: DATA, find: 'get unreadable() { return [...unreadable]; }', replace: 'get unreadable() { return []; }', expect: 'er wird genannt', step: 'unlesbarer Eintrag' },
  'zurück nach einem Fehler': { file: DATA, find: "mark(ids, 'failed', number); error = e;", replace: "mark(ids, 'failed', number); error = e; for (const id of ids) state.delete(id); list = null;", expect: 'bricht ab', step: FAILED },
  'Fehler verschwiegen': { file: DATA, find: "mark(ids, 'failed', number); error = e;", replace: 'return true;', expect: 'als offen genannt', step: FAILED },
  'beim Start nicht gezeigt': { file: STORE, find: 'pending.add(id);', replace: 'continue;', expect: 'der Speicher ist noch voll', step: FAILED },
  'Notizen bleiben liegen': { file: DATA, find: 'leftOver = false; await store.recover().catch(() => {});', replace: 'leftOver = false;', expect: 'die Notiz weg', step: FAILED },
  'kein Versuch beim Verlassen': { file: TASK, find: "document.addEventListener('visibilitychange', leave);", replace: '', expect: 'offene Änderung', step: 'Verlassen der App versucht es noch einmal' },
  'auch beim Zurückkommen': { file: TASK, find: 'document.hidden && ', replace: '', expect: 'offene Änderung', step: 'Verlassen der App versucht es noch einmal' },
  'der ganze Untereintrag gilt': { file: ENTRY, find: "if (text === JSON.stringify(values[key])) return false;", replace: '', expect: 'beide Änderungen bleiben', step: 'Zwei Fenster ändern denselben Untereintrag' },
  'Stil erst nach dem Lesen': { file: TASK, find: 'if (BRIEFS.appearance) appearance.refresh();', replace: 'await null; appearance.refresh();', expect: 'auch ohne die Bean', step: DEVICE },
  'die App überschreibt die Wahl': { file: TASK, find: "levels.device['appearance.preferredColorScheme'] = saved.appearance;", replace: 'void 0;', expect: 'vor dem ersten Bild', step: 'eigener Schlüssel der App' },
  'das Glas vergessen': { file: TASK, find: "levels.device['appearance.reducedTransparency'] = !saved.glas;", replace: 'void 0;', expect: 'vor dem ersten Bild', step: 'eigener Schlüssel der App' },
  'Vorgabe der App verloren': { file: LOOK, find: "? v : eigen.preferredColorScheme;", replace: '? v : preferredColorScheme;', expect: 'mit ihrer Vorgabe', step: DEVICE },
  'unbekannter Wert gilt': { file: LOOK, find: "Object.hasOwn(APPEARANCES, v ?? '')", replace: '(v in APPEARANCES)', expect: 'unbekannte Werte', step: DEVICE },
  'eigener Schlüssel übergangen': { file: TASK, find: 'description.beans?.storage?.key ?? ', replace: '', expect: 'vor dem ersten Bild', step: 'eigener Schlüssel der App' },
  'braucht appearance': { file: TASK, find: 'if (BRIEFS.appearance) ', replace: '', expect: 'bricht ab', step: 'ohne appearance im Paket' },
  'dauerhafter Speicher doppelt': { file: TASK, find: 'if (!pageStorage()) ', replace: '', expect: 'einmal darum gebeten', step: 'dauerhafter Speicher' },
  'dauerhafter Speicher vergessen': { file: TASK, find: 'storagePort.persist().catch(() => {});', replace: ';', expect: 'einmal darum gebeten', step: 'dauerhafter Speicher' },
  'jede Änderung einzeln gezeichnet': { file: DATA, find: 'queueMicrotask(draw);', replace: 'draw();', expect: 'mit Fokus', step: 'Feld mit Fokus und Rollbereich bleiben' },
  'setHtml ersetzt alles': { file: 'base/html.js', find: "if (!f?.matches?.('input, textarea') || !el.contains(f) || !f.id || !tpl.content.getElementById(f.id)) {", replace: 'if (true) { el.innerHTML = html; return;', expect: 'mit Fokus', step: 'Feld mit Fokus und Rollbereich bleiben' },
  'zeichnet hinter dem Fenster': { file: TASK, find: 'Boolean(windows?.stack.length)', replace: 'false', expect: 'offen: nicht gezeichnet', step: 'hinter einem offenen Fenster bewegt sich nichts' },
  'nach dem Fenster vergessen': { file: TASK, find: "windows?.on('change', () => data.draw()),", replace: 'null,', expect: 'bricht ab', step: 'hinter einem offenen Fenster bewegt sich nichts' },
  'ein Fehler hält die anderen auf': { file: DATA, find: 'report(e); } finally { reading = outer; }', replace: 'throw e; } finally { reading = outer; }', expect: 'die übrigen zeichnen', step: 'eine Ansicht scheitert' },
  'Hörer bleibt': { file: TASK, find: "document.removeEventListener('visibilitychange', leave);", replace: '', expect: 'weder Verlassen', step: 'beendet hört sie auf nichts mehr' },
  'Fenster bleibt verbunden': { file: TASK, find: 'off?.(); disconnect();', replace: 'disconnect();', expect: 'Fehler der Seite', step: 'beendet hört sie auf nichts mehr' },
  'heutige App bekommt eine Datenbank': { file: 'beans/storage/bean.js', find: "  storage ||= bean;", replace: "  storagePort.openStore('alt').copies(); storage ||= bean;", expect: 'keine Datenbank', step: 'die heutigen Apps merken nichts' },
};
