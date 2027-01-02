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
  await port.write('reise.1', 'x'); await port.write('reise.2', 'y'); await port.write('reise-2.1', 'z'); t.same('Schlüssel mit einem Anfang', port.keysNow('reise.').sort(), ['reise.1', 'reise.2']); port.removeNow('reise.1'); port.removeNow('fehlt'); t.same('einer gelöscht, sofort', [port.keysNow('reise.'), port.readNow('reise-2.1')], [['reise.2'], 'z']);
  await device('gesperrt'); await t.fails('gesperrt, auflisten', async () => port.keysNow('r'), 'NotAllowedError'); await t.fails('gesperrt, löschen', async () => port.removeNow('reise.2'), 'NotAllowedError'); await device('wieder frei'); t.same('danach noch da', port.readNow('reise.2'), 'y');
  // Nur dieses Fenster
  port.sessionWriteNow('nur.hier', 'y'); port.writeNow('nur.hier', 'überall'); t.same('nur in diesem Fenster, getrennt vom Speicher für alle', [port.sessionReadNow('nur.hier'), port.sessionReadNow('reise.2')], ['y', null]); port.sessionRemoveNow('nur.hier'); port.sessionRemoveNow('fehlt'); t.same('dort gelöscht, sonst nicht', [port.sessionReadNow('nur.hier'), port.readNow('nur.hier')], [null, 'überall']);
  port.sessionWriteNow('nur.hier', 'alt'); await device('voll'); await t.fails('voll, in diesem Fenster', async () => port.sessionWriteNow('nur.hier', 'neu'), 'QuotaExceededError'); await device('wieder frei'); await device('gesperrt');
  for (const [what, run] of Object.entries({ lesen: () => port.sessionReadNow('nur.hier'), schreiben: () => port.sessionWriteNow('nur.hier', 'x'), löschen: () => port.sessionRemoveNow('nur.hier') })) await t.fails(`gesperrt, in diesem Fenster ${what}`, async () => run(), 'NotAllowedError'); await device('wieder frei'); t.same('in diesem Fenster noch da', port.sessionReadNow('nur.hier'), 'alt');
  const used = await port.usage(); t.same('belegter Speicher', used === null || used.usage >= 0 && (used.quota === null || used.quota > 0), true); t.same('offline bereit: Hier ist nichts abgelegt', await port.offlineReady(), false);
  // Dauerhafter Speicher
  await device('dauerhaft'); t.same('dauerhafter Speicher gewährt', await port.persist(), true); await device('nicht dauerhaft'); t.same('dauerhafter Speicher nicht gewährt', [await port.persist(), await port.persisted()], [false, false]);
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
  const keptOf = async () => { try { await s.write({ rest: E({ t: 1 }, 1), rest2: E({ t: 1 }, 1) }); return 'gespeichert'; } catch (e) { return e.kept; } }; await device('Datenbank voll'); const noted = await keptOf(); await device('voll'); const lost = await keptOf(); await device('wieder frei'); t.same('scheitert es, sagt der Fehler, ob die Änderung als Notiz einen Neustart übersteht', [noted, lost], [true, false]);
  // Endgültig gelöscht
  await s.write({ b: { deleted: 5 } }); t.same('gelöscht', await s.read('b'), null); await s.write({ b: E({ t: 'alt' }, 5) }); t.same('gelöscht bleibt gelöscht', await s.read('b'), null); await s.write({ b: E({ t: 'neu' }, 6) }); t.same('danach geändert gilt', (await s.read('b'))?.values, { t: 'neu' });
  await s.write({ b: { deleted: 5 } }); t.same('älteres Löschen nimmt nichts weg', (await s.read('b'))?.values, { t: 'neu' }); await s.write({ nie: { deleted: 5 } }); await s.write({ nie: E({ t: 1 }, 4) }); t.same('vor dem Eintrag gelöscht', await s.read('nie'), null);
  await s.write({ frist: { deleted: 9 } }); await s.write({ frist: { deleted: 5 } }); await s.write({ frist: E({ t: 1 }, 7) }); t.same('es gilt das späteste Löschen', await s.read('frist'), null);
  await s.write({ ohne: { values: { t: 'alt' }, at: {} } }); await s.write({ ohne: { values: { t: 'neu' }, at: {} } }); t.same('ohne Zeitpunkte gilt, was zuletzt geschrieben wird', (await s.read('ohne')).values, { t: 'neu' });
  // Alles auf einmal
  const w = port.openStore('alles'), nothing = { entries: {}, deleted: {}, unreadable: [], pending: [] }; t.same('leere Datenbank', await w.readAll(), nothing);
  await w.write({ c: E({ t: 3 }, 1), a: E({ t: 1 }, 1), b: E({ t: 2 }, 1), d: { deleted: 7 } }); await w.write({ b: { deleted: 5 } });
  const every = await w.readAll(); t.same('alle Einträge und was gelöscht ist, sortiert nach Kennung', [every, Object.keys(every.entries)], [{ entries: { a: E({ t: 1 }, 1), c: E({ t: 3 }, 1) }, deleted: { b: 5, d: 7 }, unreadable: [], pending: [] }, ['a', 'c']]);
  every.entries.a.values.t = 99; t.same('jedes Lesen gibt eine eigene Kopie', (await w.readAll()).entries.a.values.t, 1);
  // Datenformat. up: hängt an, aus welchem Format angehoben wurde
  const up = (id, e, from) => { e.values.t += `<${from}`; return e; }, v1 = port.openStore('format'); await v1.upgrade(); await v1.write({ a: E({ t: 'A' }, 1), b: E({ t: 'B' }, 1), d: { deleted: 3 } });
  t.same('leer und gleiches Format: nichts anzuheben', [await v1.previous(), (await v1.read('a')).values.t], [null, 'A']); const v3 = port.openStore('format', { format: 3, raise: up });
  await device('Datenbank voll'); await t.fails('Anheben, der Speicher ist voll', () => v3.upgrade(), 'QuotaExceededError'); await device('wieder frei'); t.same('dann ist nichts angehoben, und das alte Fenster arbeitet weiter', [(await v1.read('a')).values.t, (await v1.read('b')).values.t, await v1.previous(), await nameOf(() => v1.write({ c: E({ t: 'C' }, 1) }))], ['A', 'B', null, 'kein Fehler']);
  await t.fails('ein Schritt scheitert', () => port.openStore('format', { format: 3, raise: (id, e, from) => { if (id === 'b') throw new DOMException('Schritt', 'NotReadableError'); return up(id, e, from); } }).upgrade(), 'NotReadableError'); t.same('auch dann ist nichts halb angehoben', [(await v1.read('a')).values.t, (await v1.read('c')).values.t, await v1.previous()], ['A', 'C', null]);
  await Promise.all([v3.upgrade(), port.openStore('format', { format: 3, raise: up }).upgrade()]); await v3.upgrade(); t.same('doppelt gestartet: jeder Eintrag genau einmal, Gelöschtes bleibt gelöscht', (({ entries, deleted }) => [Object.values(entries).map(e => e.values.t), deleted])(await v3.readAll()), [['A<1', 'B<1', 'C<1'], { d: 3 }]);
  const before = await v3.previous(); t.same('der alte Bestand liegt als Kopie daneben', [before.format, Object.keys(before.entries), before.entries.a, before.at > 1e12], [1, ['a', 'b', 'c'], E({ t: 'A' }, 1), true]);
  t.same('ein Fenster mit der alten Fassung schreibt nicht mehr dazwischen', [await nameOf(() => v1.write({ a: E({ t: 'alt' }, 9) })), (await v3.read('a')).values.t, await nameOf(() => v1.readAll()), v1.format, v3.format], ['VersionError', 'A<1', 'VersionError', 1, 3]);
  const v2 = port.openStore('format', { format: 2, raise: up }); await v2.upgrade(); await v2.write({ a: E({ n: 5 }, 9) }); await v3.upgrade(); t.same('eine ältere App liest und schreibt, ohne etwas umzubauen, und das Format bleibt das neuere', [(await v3.read('a')).values, (await v3.previous()).format, v2.format, await nameOf(() => v3.write({ b: E({ t: 'B2' }, 9) }))], [{ t: 'A<1', n: 5 }, 1, 3, 'kein Fehler']);
  const fresh = port.openStore('format-neu', { format: 3, raise: up }); await fresh.upgrade(); await fresh.write({ a: E({ t: 'A' }, 1) }); await port.openStore('format-neu', { format: 3, raise: up }).upgrade(); t.same('neu angelegt: schon im Format der App, auch nach dem nächsten Start', [(await fresh.read('a')).values.t, await fresh.previous()], ['A', null]);
  // Die Kopie löschen, Tage der Benutzung, wegräumen ohne Zusammenführen
  const asked = []; await v3.forgetPrevious(at => { asked.push(at); return false; }); t.same('die Kopie bleibt, solange run nein sagt', [asked, (await v3.previous()).format], [[(await v3.previous()).at], 1]); await v3.forgetPrevious(() => true); await v3.forgetPrevious(() => asked.push('nie')); t.same('dann ist sie weg, und die Daten bleiben', [await v3.previous(), asked.length, (await v3.read('a')).values.n, v3.format], [null, 1, 5, 3]);
  const u = port.openStore('tage'); await u.readAll(); const none = u.knownDays; t.same('Tage: zuerst null, dann was zuletzt galt', [await u.useDays(d => [String(d)]), await u.useDays(d => [...d, 'b'])], [['null'], ['null', 'b']]);
  const known = port.openStore('tage'), early = known.knownDays; await known.readAll(); t.same('Tage: bekannt ist, was readAll gelesen hat', [none, u.knownDays, early, known.knownDays], [null, null, null, ['null', 'b']]); await Promise.all(['c', 'd'].map(x => port.openStore('tage').useDays(d => [...d, x]))); t.same('zwei Fenster zugleich: keiner geht verloren', await u.useDays(d => d), ['null', 'b', 'c', 'd']);
  await device('Datenbank voll'); await nameOf(() => u.useDays(d => d)); await t.fails('Tage, voll', () => u.useDays(d => [...d, 'e']), 'QuotaExceededError'); await device('wieder frei'); t.same('dann gilt weiter, was war', [await u.useDays(d => d), await port.openStore('tage-andere').useDays(d => d)], [['null', 'b', 'c', 'd'], null]);
  const r = port.openStore('wegräumen'); await r.write({ a: E({ t: 'A', weg: 1 }, 5), b: E({ t: 'B', weg: 1 }, 5) }); const less = ({ values, at }) => { const side = s => { const { weg, ...rest } = s; return rest; }; return { values: side(values), at: side(at) }; };
  await r.revise(['a', 'b', 'nie'], e => e.values.t === 'A' ? less(e) : null); t.same('weggeräumt ohne Spur, null lässt ihn, und was es nicht gibt, entsteht nicht', (await r.readAll()).entries, { a: E({ t: 'A' }, 5), b: E({ t: 'B', weg: 1 }, 5) }); await r.write({ a: E({ weg: 2 }, 1) }); t.same('danach gilt auch ein älterer Stand wieder', (await r.read('a')).values.weg, 2);
  await device('Datenbank voll'); await t.fails('wegräumen, voll', () => r.revise(['a', 'b'], less), 'QuotaExceededError'); await device('wieder frei'); t.same('ganz oder gar nicht', Object.values((await r.readAll()).entries).map(e => 'weg' in e.values), [true, true]);
  await r.upgrade(); await port.openStore('wegräumen', { format: 2 }).upgrade(); t.same('ein anderes Fenster hat angehoben', await nameOf(() => r.revise(['a'], less)), 'VersionError');
  // Ein Backup laden (load): dazu oder an die Stelle von allem, ganz oder gar nicht
  const l = port.openStore('laden'), held = async () => { const { entries, deleted } = await l.readAll(); return [Object.fromEntries(Object.entries(entries).map(([id, e]) => [id, e.values.t])), deleted]; }; await l.write({ a: E({ t: 'A' }, 5), b: E({ t: 'B' }, 5), d: { deleted: 5 } });
  await l.load({ a: E({ t: 'älter' }, 4), b: E({ t: 'neuer' }, 6), c: E({ t: 'C' }, 1), d: E({ t: 'vorher gelöscht' }, 5) }); t.same('dazu: je Feld gilt das Neuere, wie bei write', await held(), [{ a: 'A', b: 'neuer', c: 'C' }, { d: 5 }]);
  t.same('falsche Form', await nameOf(() => l.load({ a: { t: 1 } }, { replace: true })), 'TypeError'); await device('Datenbank voll'); for (const replace of [false, true]) await t.fails(`voll, ${replace ? 'ersetzen' : 'dazu'}`, () => l.load({ a: E({ t: 'X' }, 9), neu: E({ t: 'N' }, 9) }, { replace }), 'QuotaExceededError'); await device('wieder frei');
  await l.recover(); t.same('danach ist alles wie vorher, auch nach dem nächsten Start', [await held(), (await l.readAll()).pending], [[{ a: 'A', b: 'neuer', c: 'C' }, { d: 5 }], []]);
  await l.load({ a: E({ t: 'alt' }, 1), e: { deleted: 2 } }, { replace: true }); t.same('ersetzt: auch Neueres ist weg, und was gelöscht war', await held(), [{ a: 'alt' }, { e: 2 }]); await l.load({}, { replace: true }); t.same('auch durch nichts', await held(), [{}, {}]);
  await v1.load({}).then(() => 'ging', e => e.name).then(name => t.same('nicht in ein anderes Format', name, 'VersionError'));
  // Dateien
  await s.writeFile('f', new Blob([new Uint8Array([0, 200, 3])], { type: 'image/png' })); const f = await s.readFile('f'); t.same('Datei mit Art', [f.type, ...new Uint8Array(await f.arrayBuffer())], ['image/png', 0, 200, 3]); await device('Datei voll'); await t.fails('Datei passt nicht', () => s.writeFile('f', new Blob(['neu'])), 'QuotaExceededError'); await device('wieder frei'); t.same('Datei passt nicht: die alte bleibt', (await s.readFile('f')).size, 3); await s.writeFile('f', null); t.same('Datei gelöscht', await s.readFile('f'), null);
  // Unlesbares
  t.same('keine Kopie ohne Anlass', await s.copies(), []); await device('Eintrag unlesbar'); const rest = await s.readAll(); t.same('alles lesen: Unlesbares hält die anderen nicht auf und wird genannt', [rest.unreadable, rest.entries.kaputt ?? null, rest.entries.e7.values.n], [['kaputt'], null, 7]);
  await t.fails('unlesbarer Eintrag', () => s.read('kaputt'), 'NotReadableError'); await s.write({ kaputt: E({ t: 1 }, 1) });
  t.same('Unlesbares bleibt als Kopie', [(await s.read('kaputt')).values, (await s.copies()).map(({ id, value }) => [id, value])], [{ t: 1 }, [['kaputt', { alt: 'Rom' }]]]);
  await device('Eintrag unlesbar'); await s.write({ kaputt: { deleted: 9 } }); t.same('auch beim Löschen', [await s.read('kaputt'), (await s.copies()).length], [null, 2]);
  await device('Eintrag unlesbar'); await s.load({}, { replace: true }); t.same('und beim Ersetzen', [(await s.readAll()).unreadable, (await s.copies()).length], [[], 3]);
}

export const devices = {
  browser: {
    voll: () => { const p = Storage.prototype; window.__set ??= p.setItem; p.setItem = () => { throw new DOMException('voll', 'QuotaExceededError'); }; },
    gesperrt: () => { window.__local ??= Object.getOwnPropertyDescriptor(window, 'localStorage'); Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new DOMException('gesperrt', 'SecurityError'); } }); window.__session ??= Object.getOwnPropertyDescriptor(window, 'sessionStorage'); Object.defineProperty(window, 'sessionStorage', { configurable: true, get() { throw new DOMException('gesperrt', 'SecurityError'); } }); },
    // der zweite Eintrag scheitert, der erste ist dann schon geschrieben
    'Datenbank voll': () => { const p = IDBObjectStore.prototype, put = window.__put ??= p.put; let n = 0; p.put = function (...a) { if (++n > 1) throw new DOMException('voll', 'QuotaExceededError'); return put.apply(this, a); }; },
    'Datei voll': () => { const p = IDBObjectStore.prototype; window.__put ??= p.put; p.put = () => { throw new DOMException('voll', 'QuotaExceededError'); }; },
    'wieder frei': () => { if (window.__set) Storage.prototype.setItem = window.__set; if (window.__put) IDBObjectStore.prototype.put = window.__put; if (window.__local) Object.defineProperty(window, 'localStorage', window.__local); if (window.__session) Object.defineProperty(window, 'sessionStorage', window.__session); },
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
  'Belegter Speicher, offline bereit': async ({ page, t }) => {
    t.same('nur, wenn der Browser es sagt', await page.evaluate(async () => { const run = async value => { Object.defineProperty(navigator, 'storage', { configurable: true, value }); try { return [await __ports.port.usage(), await __ports.port.persisted()]; } finally { delete navigator.storage; } }; return [await run({ estimate: async () => ({ usage: 5, quota: 9 }), persisted: async () => true }), await run({ estimate: async () => ({}) }), await run({ estimate: async () => ({ usage: 0 }) }), await run(undefined)]; }),
      [[{ usage: 5, quota: 9 }, true], [null, false], [{ usage: 0, quota: null }, false], [null, false]]);
    t.same('offline bereit, sobald die Seite abgelegt ist, unter einem der beiden Namen', await page.evaluate(async () => { const out = []; for (const name of ['anderes.html', './', 'index.html']) { const c = await caches.open('packliste@1'); await c.put(name, new Response('x')); out.push(await __ports.port.offlineReady()); await caches.delete('packliste@1'); } return out; }), [false, true, true]);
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
  'Neuer Versuch nach einem Fehler': async ({ page, t }) => {
    await ready(page); await page.evaluate(() => {
      window.putBefore = IDBObjectStore.prototype.put; window.broken = on => { IDBObjectStore.prototype.put = on ? () => { throw new DOMException('voll', 'QuotaExceededError'); } : putBefore; };
      window.tryWrite = async c => s.write(c).then(() => null, e => e.kept); window.texts = () => notes().map(k => JSON.parse(localStorage.getItem(k))); window.ts = () => texts().map(c => Object.entries(c).map(([id, e]) => `${id}=${e.deleted ?? e.values.t}`).join()).sort();
    });
    t.same('fünfmal dasselbe und zuletzt etwas Neues: eine Notiz, die neueste', await page.evaluate(async () => { broken(true); const r = []; for (let i = 0; i < 5; i++) r.push(await tryWrite({ x: E({ t: 1 }, 1) })); r.push(await tryWrite({ x: { values: { n: 1, t: 2 }, at: { n: 2, t: 2 } } })); return [r, ts()]; }), [[true, true, true, true, true, true], ['x=2']]);
    t.same('was in der neuen nicht steckt, bleibt: ein anderer Eintrag, ein anderes Feld, ein späteres Löschen', await page.evaluate(async () => {
      await tryWrite({ y: E({ t: 1 }, 1) }); await tryWrite({ x: { values: { t: 3 }, at: { t: 3 } } }); await tryWrite({ z: { deleted: 9 } }); await tryWrite({ z: E({ t: 4 }, 4) }); return ts(); }), ['x=2', 'x=3', 'y=1', 'z=4', 'z=9']);
    t.same('gelöscht ersetzt das Frühere', await page.evaluate(async () => { await tryWrite({ y: { deleted: 8 } }); return ts(); }), ['x=2', 'x=3', 'y=8', 'z=4', 'z=9']);
    t.same('die Notiz eines anderen Fensters bleibt, auch wenn dasselbe darin steht', await page.evaluate(async () => { const other = JSON.stringify({ y: { deleted: 8 } }); localStorage.setItem('packliste.pending.1.fremd', other); await tryWrite({ y: { deleted: 8 } }); return [localStorage.getItem('packliste.pending.1.fremd') === other, ts().filter(x => x === 'y=8').length]; }), [true, 2]);
    t.same('kein Platz für zwei: Die neue nimmt den Platz der alten', await page.evaluate(async () => { localStorage.clear(); const big = n => String(n).repeat(1e6); const a = await tryWrite({ x: E({ t: big(1) }, 1) }); let full = ''; for (let n = 2e6; n >= 1e5; n /= 2) for (;;) try { localStorage.setItem('voll', full + 'v'.repeat(n)); full += 'v'.repeat(n); } catch { break; } const b = await tryWrite({ x: E({ t: big(2) }, 2) }); return [a, b, texts().map(c => c.x.values.t[0])]; }), [true, true, ['2']]);
    t.same('passt sie auch dort nicht hinein, bleibt die alte', await page.evaluate(async () => { const c = await tryWrite({ x: E({ t: '3'.repeat(6e6) }, 3) }); return [c, texts().map(c => c.x.values.t[0])]; }), [false, ['2']]);
    t.same('gelungen: keine Notiz mehr, auch wenn für die neue kein Platz war', await page.evaluate(async () => { broken(false); return [await tryWrite({ x: E({ t: '4'.repeat(6e6) }, 4) }), notes().length, (await s.read('x')).values.t.length]; }), [null, 0, 6e6]);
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
  'Alles lesen': async ({ page, t }) => {
    await ready(page); t.same('gibt der Browser einen Eintrag nicht her, kommen die anderen trotzdem', await page.evaluate(async () => {
      await s.write({ a: E({ t: 1 }, 1), b: E({ t: 2 }, 1), c: E({ t: 3 }, 1) }); const p = IDBObjectStore.prototype, { get, getAll } = p, broken = () => { throw new DOMException('weg', 'DataError'); };
      p.getAll = function (...a) { return this.name === 'entries' ? broken() : getAll.apply(this, a); }; p.get = function (id) { return this.name === 'entries' && id === 'b' ? broken() : get.call(this, id); };
      const r = await s.readAll(); Object.assign(p, { get, getAll }); return [Object.keys(r.entries), r.unreadable, (await s.read('b')).values.t, (await s.copies()).length];
    }), [['a', 'c'], ['b'], 2, 0]);
    t.same('ist die ganze Datenbank weg, ist das ein Fehler und keine leere App', await page.evaluate(async () => {
      const p = IDBObjectStore.prototype, { get, getAll } = p; p.get = p.getAll = () => { throw new DOMException('Verbindung weg', 'UnknownError'); }; const e = await s.readAll().then(() => null, e => e.name); Object.assign(p, { get, getAll });
      const open = IDBFactory.prototype.open; IDBFactory.prototype.open = () => { throw new DOMException('weg', 'UnknownError'); }; const f = await __ports.port.openStore('neu').readAll().then(() => null, e => e.name); IDBFactory.prototype.open = open; return [e, f];
    }), ['UnknownError', 'UnknownError']);
    t.same('dasselbe, wenn nur noch das Lesen der Einträge scheitert und danach die Verbindung weg ist', await page.evaluate(async () => {
      const p = IDBObjectStore.prototype, { get, getAll } = p; p.get = function (...a) { if (this.name === 'info') return get.apply(this, a); throw new DOMException('Verbindung weg', 'UnknownError'); }; p.getAll = function (...a) { return this.name === 'entries' ? p.get() : getAll.apply(this, a); };
      const e = await s.readAll().then(() => null, e => e.name); Object.assign(p, { get, getAll }); return e;
    }), 'UnknownError');
    t.same('Notizen, die nicht in die Datenbank passen, gehören trotzdem dazu', await page.evaluate(async () => {
      const put = IDBObjectStore.prototype.put, note = (n, v) => localStorage.setItem(`packliste.pending.${n}`, JSON.stringify(v)); await s.write({ d: { deleted: 5 } });
      note(1, { a: E({ t: 10 }, 2), neu: E({ t: 4 }, 2) }); note(2, { c: { deleted: 9 }, d: E({ t: 1 }, 4) }); localStorage.setItem('packliste.pending.3', '{"x'); IDBObjectStore.prototype.put = IDBObjectStore.prototype.add = () => { throw new DOMException('voll', 'QuotaExceededError'); };
      const e = await s.recover().then(() => null, e => e.name), r = await s.readAll(); IDBObjectStore.prototype.put = put; return [e, Object.fromEntries(Object.entries(r.entries).map(([id, x]) => [id, x.values.t])), r.deleted, r.pending.sort(), notes().length];
    }), ['QuotaExceededError', { a: 10, b: 2, neu: 4 }, { c: 9, d: 5 }, ['a', 'c', 'd', 'neu'], 3]);
  },
  'Backup laden': async ({ page, t }) => {
    await ready(page); t.same('dazu: keine Notiz, auch nicht, wenn es scheitert', await page.evaluate(async () => { await s.write({ a: E({ t: 1 }, 1) }); const { put } = IDBObjectStore.prototype, seen = []; IDBObjectStore.prototype.put = function (...a) { seen.push(notes().length); return put.apply(this, a); };
      await s.load({ a: E({ t: 2 }, 2) }); IDBObjectStore.prototype.put = () => { throw new DOMException('voll', 'QuotaExceededError'); }; const e = await s.load({ a: E({ t: 3 }, 3) }).then(() => null, e => e.name); IDBObjectStore.prototype.put = put; return [Math.max(...seen), e, notes().length, (await s.read('a')).values.t]; }), [0, 'QuotaExceededError', 0, 2]);
    t.same('ersetzt: Eine liegen gebliebene Notiz bringt nichts zurück, auch wenn das Aufräumen nicht mehr dazu kam', await page.evaluate(async () => { localStorage.setItem('packliste.pending.1.alt', JSON.stringify({ a: E({ t: 9 }, 9), weg: E({ t: 9 }, 9) })); const { removeItem } = Storage.prototype; Storage.prototype.removeItem = () => { throw new Error('beendet'); };
      await s.load({ a: E({ t: 1 }, 1) }, { replace: true }); Storage.prototype.removeItem = removeItem; const left = notes().length, read = await s.readAll(); await s.recover(); return [left, Object.keys(read.entries), read.pending, notes().length, (await s.read('a')).values.t, await s.read('weg')]; }), [1, ['a'], [], 0, 1, null]);
    t.same('danach gilt eine neue Notiz wieder', await page.evaluate(async () => { localStorage.setItem('packliste.pending.1.neu', JSON.stringify({ a: E({ t: 5 }, 5) })); await s.recover(); return [(await s.read('a')).values.t, notes().length]; }), [5, 0]);
    t.same('scheitert das Ersetzen mittendrin, bleibt auch die Notiz', await page.evaluate(async () => { localStorage.setItem('packliste.pending.1.neu', JSON.stringify({ a: E({ t: 6 }, 6) })); const { put } = IDBObjectStore.prototype; let n = 0; IDBObjectStore.prototype.put = function (...a) { if (++n === 3) throw new DOMException('voll', 'QuotaExceededError'); return put.apply(this, a); };
      const e = await s.load({ x: E({ t: 1 }, 1), y: E({ t: 1 }, 1), z: E({ t: 1 }, 1) }, { replace: true }).then(() => null, e => e.name); IDBObjectStore.prototype.put = put; const { entries, pending } = await s.readAll(); return [e, Object.keys(entries), entries.a.values.t, pending]; }), ['QuotaExceededError', ['a'], 6, ['a']]);
    t.same('was der Browser nicht hergibt, hält das Ersetzen nicht auf', await page.evaluate(async () => { await s.write({ b: E({ t: 1 }, 1) }); const p = IDBObjectStore.prototype, { get } = p; p.get = function (id) { const r = get.call(this, id); if (id !== 'b') return r; const bad = new EventTarget(); Object.defineProperty(bad, 'error', { value: new DOMException('kaputt', 'UnknownError') }); setTimeout(() => bad.onerror(new Event('error'))); return bad; };
      const e = await s.load({ c: E({ t: 1 }, 1) }, { replace: true }).then(() => null, e => e.name); p.get = get; return [e, Object.keys((await s.readAll()).entries)]; }), [null, ['c']]);
  },
  'Anheben, echte Fenster': async ({ page, context, url, t }) => {
    const start = async p => { await ready(p); await p.evaluate(() => { window.up = (id, e, from) => { e.values.t += `<${from}`; return e; }; window.v2 = __ports.port.openStore('packliste', { format: 2, raise: up }); }); return p; }; await start(page);
    await page.evaluate(() => s.write(Object.fromEntries(Array.from({ length: 300 }, (_, i) => [`e${1000 + i}`, E({ t: `${i}` }, 1)])))); const other = await start(await context.newPage().then(async p => { await p.goto(url); return p; }));
    t.same('bricht mittendrin ab: kein Eintrag ist angehoben', await page.evaluate(async () => { const { put } = IDBObjectStore.prototype; let n = 0; IDBObjectStore.prototype.put = function (...a) { if (++n === 150) throw new DOMException('voll', 'QuotaExceededError'); return put.apply(this, a); }; const e = await v2.upgrade().then(() => null, e => e.name); IDBObjectStore.prototype.put = put; const r = await s.readAll(); return [e, Object.values(r.entries).filter(e => e.values.t.includes('<')).length, await s.previous()]; }), ['QuotaExceededError', 0, null]);
    await Promise.all([page, other].map(p => p.evaluate(() => v2.upgrade()))); t.same('zwei Fenster starten zugleich', await page.evaluate(async () => { const r = Object.values((await v2.readAll()).entries); return [r.length, r.filter(e => /^\d+<1$/.test(e.values.t)).length, Object.keys((await v2.previous()).entries).length]; }), [300, 300, 300]);
    const late = await start(await context.newPage().then(async p => { await p.goto(url); return p; })); t.same('ein Fenster hat noch das alte Format gelesen, das andere war schneller: nicht noch einmal', await late.evaluate(async () => {
      const p = IDBObjectStore.prototype, { get } = p; p.get = function (id) { if (id !== 'format') return get.call(this, id); p.get = get; const old = { result: undefined }; setTimeout(() => old.onsuccess(), 50); return old; }; await v2.upgrade(); return [(await v2.read('e1001')).values.t, v2.format]; }), ['1<1', 2]);
    t.same('ein noch offenes Fenster der alten Fassung: seine Änderung bleibt als Notiz', await other.evaluate(async () => [await s.write({ e1000: E({ t: 'alt geändert' }, 9) }).then(() => null, e => e.name), notes().length]), ['VersionError', 1]);
    t.same('sie gehört zum Bestand, angehoben, und der nächste Start holt sie nach', await page.evaluate(async () => { const r = await v2.readAll(); await v2.recover(); return [r.entries.e1000.values.t, r.pending, (await v2.read('e1000')).values.t, notes().length]; }), ['alt geändert<1', ['e1000'], 'alt geändert<1', 0]);
    t.same('eine Notiz aus einer neueren App bleibt für sie liegen', await page.evaluate(async () => { localStorage.setItem('packliste.pending.3.x', JSON.stringify({ e1000: E({ t: 'neuer' }, 99) })); const r = await v2.readAll(); await v2.recover(); return [r.entries.e1000.values.t, r.pending, notes()]; }), ['alt geändert<1', [], ['packliste.pending.3.x']]);
    t.same('eine ältere App, die nicht anheben kann, lässt auch eine ältere Notiz liegen', await page.evaluate(async () => { localStorage.clear(); localStorage.setItem('packliste.pending.1.x', JSON.stringify({ e1000: E({ t: 'alt' }, 99) })); const old = __ports.port.openStore('packliste', { format: 1 }); await old.upgrade(); await old.recover(); const r = await old.readAll(); return [r.entries.e1000.values.t, notes().length]; }), ['alt geändert<1', 1]);
    t.same('gibt der Browser einen Eintrag nicht her, werden die anderen angehoben, er bleibt', await page.evaluate(async () => {
      localStorage.clear(); const p = IDBObjectStore.prototype, { get } = p, v3 = __ports.port.openStore('packliste', { format: 3, raise: up });
      p.get = function (id) { const r = get.call(this, id); if (this.name === 'entries' && id === 'e1001') { const fail = {}; r.onsuccess = () => fail.onerror({ preventDefault() {}, stopPropagation() {} }); return fail; } return r; };
      await v3.upgrade(); p.get = get; return [(await v3.read('e1002')).values.t, (await v3.read('e1001')).values.t, (await v3.previous()).format]; }), ['2<1<2', '1<1', 2]);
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

const PORT = 'ports/storage/port.js', STORE = 'ports/storage/store.js', MERGE = 'base/merge.js';
export const faults = {
  'das Fenster benutzt den Speicher für alle': { file: PORT, find: 'attempt(() => sessionStorage.getItem(key))', replace: 'readNow(key)', expect: 'nur in diesem Fenster' },
  'im Fenster bleibt es liegen': { file: PORT, find: 'attempt(() => { sessionStorage.removeItem(key); })', replace: 'attempt(() => {})', expect: 'dort gelöscht' },
  'im Fenster gesperrt, der Name fehlt': { file: PORT, find: 'attempt(() => { sessionStorage.setItem(key, text); })', replace: 'sessionStorage.setItem(key, text)', expect: 'gesperrt, in diesem Fenster schreiben' },
  'Schlüssel mit demselben Wort': { file: PORT, find: 'key.startsWith(prefix))), removeNow', replace: "key.startsWith(prefix.split('.')[0]))), removeNow", expect: 'Schlüssel mit einem Anfang' },
  'nicht gelöscht': { file: PORT, find: 'localStorage.removeItem(key);', replace: '', expect: 'einer gelöscht' },
  'Auflisten nennt den Fehler nicht': { file: PORT, find: 'keysNow: prefix => attempt(() => Object.keys(localStorage).filter(key => key.startsWith(prefix)))', replace: 'keysNow: prefix => Object.keys(localStorage).filter(key => key.startsWith(prefix))', expect: 'gesperrt, auflisten' },
  'belegten Speicher erfunden': { file: PORT, find: 'Number.isFinite(now?.usage) ?', replace: 'now ?', expect: 'wenn der Browser es sagt' },
  'offline bereit behauptet': { file: PORT, find: "Boolean(globalThis.caches && (await caches.match('./') ?? await caches.match('index.html')))", replace: "(await caches.keys()).length > 0", expect: 'sobald die Seite abgelegt ist' },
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
  'ohne Zusammenführen': { file: MERGE, find: 'before ? merge(mine, before) : mine', replace: 'mine', expect: 'Feld für Feld' },
  'zwei Vorgänge statt einem': { file: STORE, find: 'try { await commit(copy); } catch (e) { if (kept) failed.set(key, copy); e.kept = kept; throw e; }', replace: "for (const id in copy) { const e = copy[id].deleted ? null : await get('entries', id); if (isEntry(e)) { const { values, at } = merge(copy[id], e); await change(['entries'], (_, x) => { x.put({ values, at }, id); }); delete copy[id]; } } await commit(copy);", expect: 'Zwei Fenster' },
  'halb geschrieben': { file: STORE, find: 'catch (e) { cause ??= e; t.abort(); }', replace: 'catch (e) { }', expect: 'Datenbank voll: kein' },
  'Notiz statt Fehler': { file: STORE, find: 'e.kept = kept; throw e;', replace: '', expect: 'der Fehler kommt an' },
  'Notiz nicht gemeldet': { file: STORE, find: 'e.kept = kept; throw e;', replace: 'throw e;', expect: 'ob die Änderung als Notiz' },
  'Form nicht geprüft': { file: STORE, find: 'if (!isChange(changes)) throw', replace: 'if (false) throw', expect: 'unbrauchbarer Eintrag' },
  'keine eigene Kopie': { file: STORE, find: 'copy = structuredClone(changes)', replace: 'copy = changes', expect: 'gehört nicht dazu' },
  'eine Datenbank für alle': { file: STORE, find: 'indexedDB.open(app, 1)', replace: "indexedDB.open('alle', 1)", expect: 'Name der Datenbank' },
  'früheres Löschen gilt': { file: MERGE, find: 'Math.max(gone, mine.deleted ?? 0)', replace: '(mine.deleted ?? gone)', expect: 'es gilt das späteste Löschen' },
  'verkehrt herum zusammengeführt': { file: MERGE, find: 'merge(mine, before)', replace: 'merge(before, mine)', expect: 'ohne Zeitpunkte gilt' },
  'eine Notiz hält die anderen auf': { file: STORE, find: 'catch (e) { error ??= e; }', replace: 'catch (e) { throw e; }', expect: 'Eine Notiz scheitert' },
  'jeder Versuch legt eine Notiz dazu': { file: STORE, find: '.filter(([, before]) => covers(copy, before))', replace: '.filter(() => false)', expect: 'eine Notiz, die neueste' },
  'auch anderes wird ersetzt': { file: STORE, find: 'return after(old) === after(changes[id]);', replace: 'return true;', expect: 'was in der neuen nicht steckt' },
  'anderer Eintrag wird ersetzt': { file: STORE, find: 'if (!Object.hasOwn(changes, id)) return false;', replace: 'if (!Object.hasOwn(changes, id)) return true;', expect: 'was in der neuen nicht steckt' },
  'an Stelle der alten nicht versucht': { file: STORE, find: 'if (!kept && older.length) {', replace: 'if (false) {', expect: 'Die neue nimmt den Platz' },
  'alte Notiz verloren': { file: STORE, find: 'try { localStorage.setItem(k, texts[i]); }', replace: 'try { }', expect: 'bleibt die alte' },
  'alte Notiz bleibt nach dem Gelingen': { file: STORE, find: 'forget(key); drop();', replace: 'forget(key);', expect: 'gelungen: keine Notiz mehr' },
  'Gelöschtes kommt wieder': { file: STORE, find: 'gone.result ?? 0', replace: '0', expect: 'gelöscht bleibt gelöscht' },
  'Löschen gewinnt immer': { file: MERGE, find: 'end && lastChange(at) <= end', replace: 'end', expect: 'danach geändert gilt' },
  'Notiz bringt Gelöschtes': { file: STORE, find: 'if (next.gone) deleted.put(next.gone, id);', replace: '', expect: 'bringen Gelöschtes nicht zurück' },
  'fremde Notiz': { file: STORE, find: 'const prefix = `${app}.pending.`', replace: 'const prefix = app', expect: 'fremde Notizen bleiben' },
  'Foto als Text': { file: STORE, find: 'bytes: await file.arrayBuffer()', replace: 'bytes: await file.text()', expect: 'Datei mit Art' },
  'Art fehlt': { file: STORE, find: 'new Blob([f.bytes], { type: f.type })', replace: 'new Blob([f.bytes])', expect: 'Datei mit Art' },
  'Foto in der Notiz': { file: STORE, find: 'async writeFile(id, file) {', replace: "async writeFile(id, file) { note(prefix, { file: 'x'.repeat(file?.size ?? 0) });", expect: 'ohne Notiz' },
  'Datei bleibt': { file: STORE, find: 'files.delete(id)', replace: 'void 0', expect: 'Datei gelöscht' },
  'großer Eintrag scheitert': { file: STORE, find: 'catch { return false; /* zu groß oder gesperrt */ }', replace: 'catch (e) { throw e; }', expect: 'Großer Eintrag' },
  'keine Notiz': { file: STORE, find: 'let kept = note(key, copy);', replace: 'let kept = true;', expect: 'Abbruch mitten im Schreiben' },
  'Notiz bleibt liegen': { file: STORE, find: 'throw e; } forget(key);', replace: 'throw e; }', expect: 'ohne Notiz' },
  'Unlesbares überschrieben': { file: STORE, find: 'if (found !== undefined && !before) setAside(unreadable, id, found);', replace: '', expect: 'Unlesbares bleibt als Kopie' },
  'Unlesbares gezeigt': { file: STORE, find: "if (e !== null && !isEntry(e)) throw portError('NotReadableError', `Eintrag ${id}`);", replace: '', expect: 'unlesbarer Eintrag' },
  'unlesbare Notiz weg': { file: STORE, find: '{ setAside(unreadable, key, text); }', replace: '{ }', expect: 'Unlesbare Notiz' },
  'Abbruch als AbortError': { file: STORE, find: "t.error && t.error.name !== 'AbortError' ? t.error : new Error('Die Datenbank hat das Schreiben abgebrochen')", replace: "t.error ?? new DOMException('', 'AbortError')", expect: 'kein AbortError' },
  'nach einem Fehler tot': { file: STORE, find: '.catch(e => { opening = null; throw e; })', replace: '', expect: 'danach geht es wieder' },
  'ein Eintrag hält alle auf': { file: STORE, find: "all('entries', 'getAll').catch(() => null)", replace: "all('entries', 'getAll')", expect: 'Alles lesen: bricht ab' },
  'Unlesbares verschwiegen': { file: STORE, find: 'else unreadable.push(id);', replace: '', expect: 'hält die anderen nicht auf' },
  'Gelöschtes nicht gelesen': { file: STORE, find: 'deleted = Object.fromEntries(goneIds.map((id, i) => [id, times[i]]))', replace: 'deleted = {}', expect: 'was gelöscht ist' },
  'kaputte Datenbank sieht leer aus': { file: STORE, find: "if (unreadable.length) await get('deleted', '');", replace: '', expect: 'danach die Verbindung weg ist' },
  'liegen gebliebene Notiz nicht gezeigt': { file: STORE, find: 'pending.add(id);', replace: 'continue;', expect: 'gehören trotzdem dazu' },
  'nicht im selben Vorgang geprüft': { file: STORE, find: 'if (from >= format) return;             // ein', replace: '// ein', expect: 'das andere war schneller' },
  'Fehler im Schritt verschluckt': { file: STORE, find: 'if (isEntry(r.result)) entries.put(raise(id, structuredClone(r.result), from), id); done();', replace: 'try { if (isEntry(r.result)) entries.put(raise(id, structuredClone(r.result), from), id); } catch { } done();', expect: 'ein Schritt scheitert' },
  'keine Kopie': { file: STORE, find: "info.put({ format: from, at: Date.now(), entries: old }, 'previous');", replace: '', expect: 'Vertrag: bricht ab' },
  'altes Fenster schreibt dazwischen': { file: STORE, find: 'else checkFormat(there.result);', replace: '', expect: 'schreibt nicht mehr dazwischen' },
  'neueres Format herabgesetzt': { file: STORE, find: 'current = there ?? (count ? 1 : format); if', replace: 'current = Math.min(format, there ?? (count ? 1 : format)); if', expect: 'Vertrag: bricht ab' },
  'alte Notiz nicht angehoben': { file: STORE, find: 'e.deleted ? e : raise(id, e, from)', replace: 'e', expect: 'sie gehört zum Bestand, angehoben' },
  'neuere Notiz übernommen': { file: STORE, find: 'if (from > current || current !== format) return null;', replace: '', expect: 'neueren App bleibt' },
  'Format nicht gemerkt': { file: STORE, find: "info.put(current, 'format'); else checkFormat", replace: 'void 0; else checkFormat', expect: 'neu angelegt' },
  'Anheben blockiert': { file: STORE, find: 'database.onversionchange = database.onclose', replace: 'database.onclose', expect: 'Anheben' },
  'Laden schreibt eine Notiz': { file: STORE, find: 'await commit(changes, { replace, kept });', replace: "note(`${prefix}${current}.x`, changes); await commit(changes, { replace, kept });", expect: 'keine Notiz' },
  'Ersetzen räumt nicht auf': { file: STORE, find: 'entries.clear(); deleted.clear();', replace: '', expect: 'auch Neueres ist weg' },
  'alte Notizen gelten weiter': { file: STORE, find: "info.put(kept, 'outdated');", replace: '', expect: 'bringt nichts zurück' },
  'Unlesbares weg': { file: STORE, find: 'if (!isEntry(r.result)) setAside(unreadable, id, r.result); cleared();', replace: 'cleared();', expect: 'und beim Ersetzen' },
  'Kopie ungefragt gelöscht': { file: STORE, find: 'if (r.result && run(r.result.at)) info', replace: 'if (r.result) info', expect: 'Vertrag: bricht ab' },
  'Kopie bleibt für immer': { file: STORE, find: "info.delete('previous');", replace: 'void 0;', expect: 'dann ist sie weg' },
  'Tage in zwei Vorgängen': { file: STORE, find: 'async useDays(run) { let days; await change', replace: "async useDays(run) { let days; const before = await get('info', 'useDays'), given = run; run = () => given(before); await change", expect: 'keiner geht verloren' },
  'Tage beim Lesen vergessen': { file: STORE, find: 'days = noted ?? null;', replace: '', expect: 'Tage: bekannt ist' },
  'Tage nicht gespeichert': { file: STORE, find: "info.put(days, 'useDays');", replace: '', expect: 'Vertrag: bricht ab' },
  'Wegräumen in falscher Fassung': { file: STORE, find: 'there.onsuccess = () => attempt(() => checkFormat(there.result ?? current));', replace: '', expect: 'hat angehoben' },
  'Wegräumen führt zusammen': { file: STORE, find: 'if (next) entries.put(next, id);', replace: 'if (next) entries.put(mergeEntry(r.result, 0, next).entry, id);', expect: 'weggeräumt ohne Spur' },
  'falsche Form geladen': { file: STORE, find: 'check(changes); const kept', replace: 'const kept', expect: 'falsche Form' },
};
