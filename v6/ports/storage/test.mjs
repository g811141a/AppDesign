// Prüfungen des Anschlusses storage (Zentralkern-Architektur 10 und 11.2). Aufruf und Aufbau: node tests/ports.mjs storage [--browser webkit] [--countercheck]
// contract läuft im Browser und im Arbeitsspeicher. browser prüft, was nur eine echte Datenbank zeigt: zwei Fenster, Abbruch mitten im Schreiben, Notizen, ein wirklich voller Speicher.
// Die festen Fälle zu merge und changedAt stehen in v6/base/test.mjs, die Bean storage prüft tests/bean.mjs.

// Hilfen in der Seite. E: Eintrag, dessen Felder alle zum Zeitpunkt t geändert wurden. s: Datenbank der App packliste.
const HELP = () => {
  window.E = (values, t) => ({ values, at: Object.fromEntries(Object.keys(values).map(k => [k, t])) }); window.s = __ports.port.openStore('packliste');
  window.notes = () => Object.keys(localStorage).filter(k => k.startsWith('packliste.pending.'));
};
const ready = async p => { await p.evaluate(HELP); return p; };
// Schreibt am Anschluss vorbei. Fehlt der Bereich, ist es ein Fehler und kein endloses Warten
const spoil = "(app, id, value) => new Promise((done, failed) => { const r = indexedDB.open(app); r.onsuccess = () => { try { const db = r.result, t = db.transaction('entries', 'readwrite'); t.objectStore('entries').put(value, id); t.oncomplete = () => { db.close(); done(); }; t.onabort = () => failed(t.error); } catch (e) { failed(e); } }; })";

export const port = 'storagePort';

export async function contract(port, t, device) {
  const E = (values, time) => ({ values, at: Object.fromEntries(Object.keys(values).map(k => [k, time])) }), nameOf = async run => { try { await run(); return 'kein Fehler'; } catch (e) { return e.name; } };
  // Text
  t.same('unbekannter Schlüssel: null', [await port.read('fehlt'), port.readNow('fehlt')], [null, null]);
  await port.write('a', 'Grüße 👋\n"\\'); t.same('Text kommt unverändert zurück', [await port.read('a'), port.readNow('a')], ['Grüße 👋\n"\\', 'Grüße 👋\n"\\']);
  await port.write('a', ''); t.same('leerer Text bleibt leer', [await port.read('a'), port.readNow('a')], ['', '']);
  const writing = port.write('b', 'x'); t.same('schreibt sofort, nicht erst nach dem Promise', port.readNow('b'), 'x'); port.writeNow('b', 'y'); t.same('writeNow', await port.read('b'), 'y');
  t.same('gibt immer ein Promise zurück', [writing, port.read('a'), port.persist()].map(x => x instanceof Promise), [true, true, true]); await writing;
  await device('voll'); await t.fails('voll', () => port.write('b', 'z'), 'QuotaExceededError'); await t.fails('voll, sofort', async () => port.writeNow('b', 'z'), 'QuotaExceededError'); await device('wieder frei'); t.same('voll: der alte Text bleibt', await port.read('b'), 'y');
  await device('gesperrt'); await t.fails('gesperrt, lesen', () => port.read('b'), 'NotAllowedError'); await t.fails('gesperrt, sofort lesen', async () => port.readNow('b'), 'NotAllowedError'); await t.fails('gesperrt, schreiben', () => port.write('b', 'z'), 'NotAllowedError'); await device('wieder frei');
  // Dauerhafter Speicher
  await device('dauerhaft'); t.same('dauerhafter Speicher gewährt', await port.persist(), true); await device('nicht dauerhaft'); t.same('dauerhafter Speicher nicht gewährt', await port.persist(), false);
  // Datenbank
  const s = port.openStore('probe'); t.same('unbekannter Eintrag: null', [await s.read('fehlt'), await s.readFile('fehlt')], [null, null]);
  await s.write({ a: E({ t: 1 }, 1), b: E({ t: 'ä👋' }, 1) }); t.same('mehrere Einträge auf einmal', [await s.read('a'), await s.read('b')], [{ values: { t: 1 }, at: { t: 1 } }, { values: { t: 'ä👋' }, at: { t: 1 } }]);
  await s.write({ a: E({ n: 3 }, 2) }); await s.write({ a: E({ t: 0, n: 0 }, 1) }); t.same('Feld für Feld, das Neuere gilt', await s.read('a'), { values: { t: 1, n: 3 }, at: { t: 1, n: 2 } });
  await Promise.all(Array.from({ length: 50 }, (_, i) => s.write({ [`e${i}`]: E({ n: i }, 1), x: E({ [`n${i}`]: i }, 1) }))); const all = await Promise.all(Array.from({ length: 50 }, (_, i) => s.read(`e${i}`)));
  t.same('50 Schreibvorgänge zugleich', [all.filter((e, i) => e?.values.n === i).length, Object.keys((await s.read('x')).values).length], [50, 50]);
  const own = E({ n: 1 }, 1), later = s.write({ own }); own.values.n = 99; await later; t.same('Was danach geändert wird, gehört nicht dazu', (await s.read('own')).values.n, 1);
  t.same('zweites Öffnen: dieselben Daten, andere App: eigene', [(await port.openStore('probe').read('a')).values.t, await port.openStore('andere').read('a')], [1, null]);
  // Ganz oder gar nicht
  t.same('nicht speicherbarer Wert', [await nameOf(() => s.write({ a: E({ t: 9 }, 9), bad: { values: { f() {} }, at: { f: 9 } } })), (await s.read('a')).values.t, await s.read('bad')], ['DataCloneError', 1, null]);
  for (const [what, bad] of [['Zahl', 5], ['ohne at', { values: {} }], ['Zeitpunkt als Text', { values: { t: 9 }, at: { t: '9' } }], ['leeres Löschen', { deleted: 0 }], ['null', null]]) t.same(`unbrauchbarer Eintrag, ${what}`, [await nameOf(() => s.write({ a: E({ t: 9 }, 9), bad })), (await s.read('a')).values.t, await nameOf(() => s.read('bad'))], ['TypeError', 1, 'kein Fehler']);
  await device('Datenbank voll'); await t.fails('Datenbank voll', () => s.write({ a: E({ t: 9 }, 9), c: E({ t: 9 }, 9) }), 'QuotaExceededError'); await device('wieder frei'); t.same('Datenbank voll: kein Eintrag ist geändert', [(await s.read('a')).values.t, await s.read('c')], [1, null]);
  // Endgültig gelöscht
  await s.write({ b: { deleted: 5 } }); t.same('gelöscht', await s.read('b'), null); await s.write({ b: E({ t: 'alt' }, 5) }); t.same('gelöscht bleibt gelöscht', await s.read('b'), null); await s.write({ b: E({ t: 'neu' }, 6) }); t.same('danach geändert gilt', (await s.read('b'))?.values, { t: 'neu' });
  await s.write({ b: { deleted: 5 } }); t.same('älteres Löschen nimmt nichts weg', (await s.read('b'))?.values, { t: 'neu' }); await s.write({ nie: { deleted: 5 } }); await s.write({ nie: E({ t: 1 }, 4) }); t.same('vor dem Eintrag gelöscht', await s.read('nie'), null);
  await s.write({ frist: { deleted: 9 } }); await s.write({ frist: { deleted: 5 } }); await s.write({ frist: E({ t: 1 }, 7) }); t.same('es gilt das späteste Löschen', await s.read('frist'), null);
  await s.write({ ohne: { values: { t: 'alt' }, at: {} } }); await s.write({ ohne: { values: { t: 'neu' }, at: {} } }); t.same('ohne Zeitpunkte gilt, was zuletzt geschrieben wird', (await s.read('ohne')).values, { t: 'neu' });
  // Dateien
  await s.writeFile('f', new Blob([new Uint8Array([0, 200, 3])], { type: 'image/png' })); const f = await s.readFile('f'); t.same('Datei mit Art', [f.type, ...new Uint8Array(await f.arrayBuffer())], ['image/png', 0, 200, 3]); await device('Datei voll'); await t.fails('Datei passt nicht', () => s.writeFile('f', new Blob(['neu'])), 'QuotaExceededError'); await device('wieder frei'); t.same('Datei passt nicht: die alte bleibt', (await s.readFile('f')).size, 3); await s.writeFile('f', null); t.same('Datei gelöscht', await s.readFile('f'), null);
  // Unlesbares
  t.same('keine Kopie ohne Anlass', await s.copies(), []); await device('Eintrag unlesbar'); await t.fails('unlesbarer Eintrag', () => s.read('kaputt'), 'NotReadableError'); await s.write({ kaputt: E({ t: 1 }, 1) });
  t.same('Unlesbares bleibt als Kopie', [(await s.read('kaputt')).values, (await s.copies()).map(({ id, value }) => [id, value])], [{ t: 1 }, [['kaputt', { alt: 'Rom' }]]]);
  await device('Eintrag unlesbar'); await s.write({ kaputt: { deleted: 9 } }); t.same('auch beim Löschen', [await s.read('kaputt'), (await s.copies()).length], [null, 2]);
}

export const devices = {
  browser: {
    voll: () => { const p = Storage.prototype; window.__set ??= p.setItem; p.setItem = () => { throw new DOMException('voll', 'QuotaExceededError'); }; },
    gesperrt: () => { window.__local ??= Object.getOwnPropertyDescriptor(window, 'localStorage'); Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new DOMException('gesperrt', 'SecurityError'); } }); },
    // der zweite Eintrag scheitert, der erste ist dann schon geschrieben
    'Datenbank voll': () => { const p = IDBObjectStore.prototype, put = window.__put ??= p.put; let n = 0; p.put = function (...a) { if (++n > 1) throw new DOMException('voll', 'QuotaExceededError'); return put.apply(this, a); }; },
    'Datei voll': () => { const p = IDBObjectStore.prototype; window.__put ??= p.put; p.put = () => { throw new DOMException('voll', 'QuotaExceededError'); }; },
    'wieder frei': () => { if (window.__set) Storage.prototype.setItem = window.__set; if (window.__put) IDBObjectStore.prototype.put = window.__put; if (window.__local) Object.defineProperty(window, 'localStorage', window.__local); },
    dauerhaft: () => { Object.defineProperty(navigator, 'storage', { configurable: true, value: { persisted: async () => false, persist: async () => true } }); },
    'nicht dauerhaft': () => { Object.defineProperty(navigator, 'storage', { configurable: true, value: { persisted: async () => false, persist: async () => false } }); },
    'Eintrag unlesbar': new Function(`return (${spoil})('probe', 'kaputt', { alt: 'Rom' });`),
  },
  memory: {
    voll: p => { p.device.full = true; }, gesperrt: p => { p.device.locked = true; }, 'Datenbank voll': p => { p.device.databaseFull = true; }, 'Datei voll': p => { p.device.databaseFull = true; }, 'wieder frei': p => { Object.assign(p.device, { full: false, databaseFull: false, locked: false }); },
    dauerhaft: p => { p.device.persistent = true; }, 'nicht dauerhaft': p => { p.device.persistent = false; }, 'Eintrag unlesbar': p => { p.spoil('probe', 'kaputt', { alt: 'Rom' }); },
  },
};

export const browser = {
  'Dauerhafter Speicher': async ({ page, t }) => {
    t.same('schon gewährt fragt nicht noch einmal, ohne navigator.storage false, ein Fehler geht weiter', await page.evaluate(async () => {
      const run = async value => { Object.defineProperty(navigator, 'storage', { configurable: true, value }); try { return await __ports.port.persist(); } catch (e) { return e.message; } finally { delete navigator.storage; } }; let asked = 0;
      return [await run({ persisted: async () => true, persist: async () => { asked++; return true; } }), asked, await run(undefined), await run({ persisted: async () => { throw new Error('nein'); }, persist: async () => true })];
    }), [true, 0, false, 'nein']);
  },
  'Unbekannte Fehler': async ({ page, t }) => t.same('gehen unverändert weiter', await page.evaluate(async () => { const e = new RangeError('etwas anderes'); Storage.prototype.setItem = () => { throw e; }; return __ports.port.write('a', 'x').then(() => null, x => x === e); }), true),
  'Zwei Fenster': async ({ page, context, url, t }) => {
    const other = await context.newPage(); await other.goto(url); await ready(page); await ready(other); await page.evaluate(() => s.write({ trip: E({ a: 'alt', b: 'alt' }, 1) }));
    let good = 0; for (let i = 0; i < 20; i++) { await Promise.all([[page, 'a'], [other, 'b']].map(([w, f]) => w.evaluate(([f, i]) => s.write({ trip: E({ [f]: i }, 10 + i) }), [f, i]))); const v = await page.evaluate(async () => (await s.read('trip')).values); if (v.a === i && v.b === i) good++; }
    t.same('20 mal zugleich geschrieben, beide Änderungen bleiben', good, 20);
  },
  'Großer Eintrag': async ({ page, t }) => { await ready(page); t.same('passt nicht in localStorage und wird trotzdem gespeichert', await page.evaluate(async () => { await s.write({ big: E({ t: 'x'.repeat(6e6) }, 1) }); return [(await s.read('big')).values.t.length, notes().length]; }), [6e6, 0]); },
  Foto: async ({ page, t }) => {
    await ready(page); t.same('zugleich mit einem Eintrag, ohne Notiz', await page.evaluate(async () => {
      let most = 0; const set = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { most = Math.max(most, v.length); return set.call(this, k, v); };
      const photo = new Blob([new Uint8Array(3e5).fill(7)], { type: 'image/jpeg' }); await Promise.all([s.writeFile('f', photo), s.write({ y: E({ n: 1 }, 1) })]); const f = await s.readFile('f'), bytes = new Uint8Array(await f.arrayBuffer());
      return [f.type, bytes.length, bytes.every(b => b === 7), (await s.read('y')).values.n, most < 200, notes().length];
    }), ['image/jpeg', 3e5, true, 1, true, 0]);
  },
  'Abbruch mitten im Schreiben': async ({ page, context, url, t }) => {
    await ready(page); await page.evaluate(() => s.write({ x: E({ n: 1 }, 1) }));
    // hält die Datenbank besetzt, damit das Schreiben sicher nicht mehr fertig wird, dann schließt sich das Fenster
    await page.evaluate(() => new Promise((ok, failed) => { window.busy = true; indexedDB.open('packliste').onsuccess = e => { try { const o = e.target.result.transaction('entries', 'readwrite').objectStore('entries'); (function hold() { o.get('x').onsuccess = () => { ok(); if (busy) hold(); }; })(); } catch (e) { failed(e); } }; }));
    for (let i = 0; i < 5; i++) { const w = await context.newPage(); await w.goto(url); await ready(w); await w.evaluate(i => { s.write({ [`c${i}`]: E({ t: 'x'.repeat(3e5) }, 1) }); }, i); await w.close(); }
    await page.evaluate(() => { busy = false; }); await page.reload(); await ready(page);
    t.same('der nächste Start holt alles nach', await page.evaluate(async () => { const all = async () => (await Promise.all([0, 1, 2, 3, 4].map(i => s.read(`c${i}`)))).filter(e => e?.values.t.length === 3e5).length, before = await all(); await s.recover(); return [before, await all(), notes().length]; }), [0, 5, 0]);
  },
  'Alte Notizen': async ({ page, t }) => {
    await ready(page); t.same('bringen Gelöschtes nicht zurück, spätere Änderungen gelten, fremde Notizen bleiben', await page.evaluate(async () => {
      await s.write({ x: E({ t: 1 }, 1), y: E({ t: 1 }, 1), z: E({ t: 1, n: 1 }, 1) }); await s.write({ x: { deleted: 5 }, y: { deleted: 5 } }); const put = (n, v) => localStorage.setItem(`packliste.pending.${n}`, JSON.stringify(v));
      put(1, { x: E({ t: 2 }, 2) }); put(2, { y: E({ t: 3 }, 7) }); put(3, { z: { deleted: 3 } }); localStorage.setItem('packliste-test.pending.1', '{"x":1}'); await s.write({ z: E({ t: 4 }, 4) });
      await s.recover(); return [await s.read('x'), (await s.read('y')).values.t, (await s.read('z')).values, notes().length, localStorage.getItem('packliste-test.pending.1')];
    }), [null, 3, { t: 4, n: 1 }, 0, '{"x":1}']);
  },
  'Unlesbare Notiz': async ({ page, t }) => {
    await ready(page); t.same('kommt als Kopie beiseite und hält die anderen nicht auf', await page.evaluate(async () => {
      localStorage.setItem('packliste.pending.1', '{"x":{"val'); localStorage.setItem('packliste.pending.2', '{"x":{"alt":1}}'); localStorage.setItem('packliste.pending.3', JSON.stringify({ x: E({ t: 1 }, 1) })); await s.recover();
      return [(await s.copies()).map(c => [c.id, c.value, c.at > 0]).sort(), (await s.read('x')).values, notes().length];
    }), [[['packliste.pending.1', '{"x":{"val', true], ['packliste.pending.2', '{"x":{"alt":1}}', true]], { t: 1 }, 0]);
  },
  'Eine Notiz scheitert': async ({ page, t }) => {
    await ready(page); t.same('die anderen kommen trotzdem an, der Fehler auch', await page.evaluate(async () => {
      const put = IDBObjectStore.prototype.put, keys = [1, 2, 3].map(i => `packliste.pending.${i}`); for (const [i, k] of keys.entries()) localStorage.setItem(k, JSON.stringify({ [`n${i}`]: E({ t: i }, 1) }));
      const first = Object.keys(localStorage).find(k => keys.includes(k)), bad = `n${keys.indexOf(first)}`;   // die erste, die recover() nimmt
      IDBObjectStore.prototype.put = function (value, id) { if (id === bad) throw new DOMException('voll', 'QuotaExceededError'); return put.call(this, value, id); };
      const error = await s.recover().then(() => null, e => e.name); IDBObjectStore.prototype.put = put;
      return [error, (await Promise.all([0, 1, 2].map(i => s.read(`n${i}`)))).filter(Boolean).length, notes().length];
    }), ['QuotaExceededError', 2, 1]);
  },
  'Datenbank gestört': async ({ page, t }) => {
    await ready(page); t.same('der Fehler kommt an, die Notiz bleibt, recover() holt die Änderung nach', await page.evaluate(async () => {
      await s.write({ a: E({ t: 1 }, 1) }); const put = IDBObjectStore.prototype.put, name = run => run().then(() => 'kein Fehler', e => e.name); IDBObjectStore.prototype.put = () => { throw new DOMException('voll', 'QuotaExceededError'); };
      const failed = [await name(() => s.write({ a: E({ t: 2 }, 2) })), await name(() => s.recover()), notes().length]; IDBObjectStore.prototype.put = put; const before = (await s.read('a')).values.t; await s.recover(); return [...failed, before, (await s.read('a')).values.t, notes().length];
    }), ['QuotaExceededError', 'QuotaExceededError', 1, 1, 2, 0]);
    t.same('vom Browser abgebrochen: kein AbortError, der hieße ‚vom Benutzer abgebrochen‘', await page.evaluate(async () => {
      const put = IDBObjectStore.prototype.put; IDBObjectStore.prototype.put = function (...a) { const r = put.apply(this, a); this.transaction.abort(); return r; };
      const e = await s.write({ a: E({ t: 3 }, 3) }).then(() => null, e => e); IDBObjectStore.prototype.put = put; return [e?.name, (await s.read('a')).values.t];
    }), ['Error', 2]);
    t.same('Datenbank lässt sich nicht öffnen: Fehler, danach geht es wieder', await page.evaluate(async () => {
      const w = __ports.port.openStore('neu'), open = IDBFactory.prototype.open; IDBFactory.prototype.open = () => { throw new DOMException('weg', 'UnknownError'); }; const e = await w.write({ a: E({ t: 1 }, 1) }).then(() => null, e => e.name); IDBFactory.prototype.open = open; return [e, await w.recover().then(async () => (await w.read('a')).values.t, e => e.name)];
    }), ['UnknownError', 1]);
  },
  'Name der Datenbank': async ({ page, t }) => t.same('ist die Kennung der App', await page.evaluate(async () => { for (const app of ['packliste', 'packliste-test']) await __ports.port.openStore(app).copies(); return (await indexedDB.databases()).map(d => d.name).sort(); }), ['packliste', 'packliste-test']),
  'Neuere Fassung der Datenbank': async ({ page, t }) => {
    await ready(page); t.same('ein offenes Fenster hält das Anheben nicht auf', await page.evaluate(async () => {
      await s.write({ a: E({ t: 1 }, 1) }); const raised = await new Promise(done => { const r = indexedDB.open('packliste', 2); r.onblocked = () => done('blockiert'); r.onsuccess = () => { r.result.close(); done('angehoben'); }; });
      const e = await s.write({ a: E({ t: 2 }, 2) }).then(() => null, e => e.name); return [raised, e, notes().length];   // die Notiz bleibt für die neuere App
    }), ['angehoben', 'VersionError', 1]);
  },
  'Wirklich voll': async ({ page, context, t }) => {
    await ready(page); t.same('localStorage: der Browser lehnt ab, der alte Text bleibt', await page.evaluate(async () => {
      const p = __ports.port; await p.write('alt', 'x'); let size = 1 << 21; for (let i = 0; size > 512 && i < 99; i++) try { p.writeNow(`fill${i}`, 'x'.repeat(size)); } catch { size >>= 1; } const e = await p.write('alt', 'neu'.repeat(1000)).then(() => null, e => e.name); return [e, await p.read('alt')];
    }), ['QuotaExceededError', 'x']);
    if (context.browser().browserType().name() !== 'chromium') return;   // nur Chromium lässt den Platz der Datenbank einstellen
    const cdp = await context.newCDPSession(page), origin = new URL(page.url()).origin; await page.evaluate(() => { localStorage.clear(); }); await cdp.send('Storage.overrideQuotaForOrigin', { origin, quotaSize: 2e5 });   // vor dem ersten Zugriff, danach merkt sich Chromium den Platz
    t.same('Datenbank: ganz oder gar nicht', await page.evaluate(async () => { await s.write({ a: E({ t: 1 }, 1) }); const e = await s.write({ a: E({ t: 2 }, 2), big: E({ t: Array.from({ length: 3e5 }, Math.random).join() }, 2) }).then(() => null, e => e.name); return [e, (await s.read('a')).values.t, await s.read('big') === null]; }), ['QuotaExceededError', 1, true]);
  },
};

const PORT = 'ports/storage/port.js', STORE = 'ports/storage/store.js';
export const faults = {
  'null': { file: PORT, find: 'localStorage.getItem(key))', replace: "localStorage.getItem(key) ?? '')", expect: 'unbekannter Schlüssel' },
  'leerer Text': { file: PORT, find: 'localStorage.getItem(key))', replace: 'localStorage.getItem(key) || null)', expect: 'leerer Text' },
  'Text verändert': { file: PORT, find: 'localStorage.setItem(key, text);', replace: 'localStorage.setItem(key, text.trim().normalize("NFD"));', expect: 'unverändert' },
  'nicht sofort': { file: PORT, find: 'write: async (key, text) => writeNow(key, text)', replace: 'write: async (key, text) => { await null; writeNow(key, text); }', expect: 'schreibt sofort' },
  'kein Promise': { file: PORT, find: 'read: async key', replace: 'read: key', expect: 'immer ein Promise' },
  'voll verschwiegen': { file: PORT, find: 'localStorage.setItem(key, text);', replace: 'try { localStorage.setItem(key, text); } catch {}', expect: 'voll: kein Fehler' },
  'voll löscht': { file: PORT, find: 'localStorage.setItem(key, text);', replace: 'localStorage.removeItem(key); localStorage.setItem(key, text);', expect: 'der alte Text bleibt' },
  'gesperrt ohne Namen': { file: PORT, find: "e?.name === 'SecurityError'", replace: 'false', expect: 'gesperrt, lesen: SecurityError' },
  'fremder Fehler umbenannt': { file: PORT, find: "e?.name === 'SecurityError'", replace: "e?.name !== 'QuotaExceededError'", expect: 'gehen unverändert weiter' },
  'nicht gefragt': { file: PORT, find: ' || await navigator.storage.persist()', replace: '', expect: 'dauerhafter Speicher gewährt' },
  'Antwort nicht gelesen': { file: PORT, find: 'await navigator.storage.persist()', replace: 'navigator.storage.persist()', expect: 'nicht gewährt' },
  'zweimal gefragt': { file: PORT, find: 'await navigator.storage.persisted() || ', replace: '', expect: 'fragt nicht noch einmal' },
  'ohne Zusammenführen': { file: STORE, find: 'before ? merge(mine, before) : mine', replace: 'mine', expect: 'Feld für Feld' },
  'zwei Vorgänge statt einem': { file: STORE, find: 'note(key, copy); await commit(copy);', replace: "note(key, copy); for (const id in copy) { const e = copy[id].deleted ? null : await get('entries', id); if (isEntry(e)) { const { values, at } = merge(copy[id], e); await change(['entries'], (_, x) => { x.put({ values, at }, id); }); delete copy[id]; } } await commit(copy);", expect: 'Zwei Fenster' },
  'halb geschrieben': { file: STORE, find: 'catch (e) { cause ??= e; t.abort(); }', replace: 'catch (e) { }', expect: 'Datenbank voll: kein' },
  'Notiz statt Fehler': { file: STORE, find: 'await commit(copy); forget(key);', replace: 'await commit(copy).catch(() => {}); forget(key);', expect: 'der Fehler kommt an' },
  'Form nicht geprüft': { file: STORE, find: 'if (!isChange(changes)) throw', replace: 'if (false) throw', expect: 'unbrauchbarer Eintrag' },
  'keine eigene Kopie': { file: STORE, find: 'copy = structuredClone(changes)', replace: 'copy = changes', expect: 'gehört nicht dazu' },
  'eine Datenbank für alle': { file: STORE, find: 'indexedDB.open(app, 1)', replace: "indexedDB.open('alle', 1)", expect: 'Name der Datenbank' },
  'früheres Löschen gilt': { file: STORE, find: 'Math.max(gone.result ?? 0, mine.deleted ?? 0)', replace: '(mine.deleted ?? gone.result ?? 0)', expect: 'es gilt das späteste Löschen' },
  'verkehrt herum zusammengeführt': { file: STORE, find: 'merge(mine, before)', replace: 'merge(before, mine)', expect: 'ohne Zeitpunkte gilt' },
  'eine Notiz hält die anderen auf': { file: STORE, find: 'catch (e) { error ??= e; }', replace: 'catch (e) { throw e; }', expect: 'Eine Notiz scheitert' },
  'Gelöschtes kommt wieder': { file: STORE, find: 'gone.result ?? 0', replace: '0', expect: 'gelöscht bleibt gelöscht' },
  'Löschen gewinnt immer': { file: STORE, find: 'if (end && last(at) <= end)', replace: 'if (end)', expect: 'danach geändert gilt' },
  'Notiz bringt Gelöschtes': { file: STORE, find: 'if (end) deleted.put(end, id);', replace: '', expect: 'bringen Gelöschtes nicht zurück' },
  'fremde Notiz': { file: STORE, find: 'const prefix = `${app}.pending.`', replace: 'const prefix = app', expect: 'fremde Notizen bleiben' },
  'Foto als Text': { file: STORE, find: 'bytes: await file.arrayBuffer()', replace: 'bytes: await file.text()', expect: 'Datei mit Art' },
  'Art fehlt': { file: STORE, find: 'new Blob([f.bytes], { type: f.type })', replace: 'new Blob([f.bytes])', expect: 'Datei mit Art' },
  'Foto in der Notiz': { file: STORE, find: 'async writeFile(id, file) {', replace: "async writeFile(id, file) { note(prefix, { file: 'x'.repeat(file?.size ?? 0) });", expect: 'ohne Notiz' },
  'Datei bleibt': { file: STORE, find: 'files.delete(id)', replace: 'void 0', expect: 'Datei gelöscht' },
  'großer Eintrag scheitert': { file: STORE, find: 'catch { /* zu groß oder gesperrt */ }', replace: 'catch (e) { throw e; }', expect: 'Großer Eintrag' },
  'keine Notiz': { file: STORE, find: 'note(key, copy); await', replace: 'await', expect: 'Abbruch mitten im Schreiben' },
  'Notiz bleibt liegen': { file: STORE, find: 'await commit(copy); forget(key);', replace: 'await commit(copy);', expect: 'ohne Notiz' },
  'Unlesbares überschrieben': { file: STORE, find: 'if (found !== undefined && !before) setAside(unreadable, id, found);', replace: '', expect: 'Unlesbares bleibt als Kopie' },
  'Unlesbares gezeigt': { file: STORE, find: "if (e !== null && !isEntry(e)) throw portError('NotReadableError', `Eintrag ${id}`);", replace: '', expect: 'unlesbarer Eintrag' },
  'unlesbare Notiz weg': { file: STORE, find: '{ setAside(unreadable, key, text); }', replace: '{ }', expect: 'Unlesbare Notiz' },
  'Abbruch als AbortError': { file: STORE, find: "t.error && t.error.name !== 'AbortError' ? t.error : new Error('Die Datenbank hat das Schreiben abgebrochen')", replace: "t.error ?? new DOMException('', 'AbortError')", expect: 'kein AbortError' },
  'nach einem Fehler tot': { file: STORE, find: '.catch(e => { opening = null; throw e; })', replace: '', expect: 'danach geht es wieder' },
  'Anheben blockiert': { file: STORE, find: 'db.onversionchange = db.onclose', replace: 'db.onclose', expect: 'Anheben' },
};
