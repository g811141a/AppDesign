// Prüfungen der Grundlage, die ohne Browser gehen: merge, days, checkdata und calendar (Zentralkern-Architektur 11.3 und 11.7, APD-149)
//   node v6/base/test.mjs [--file merge.js]     mit --file nur, was diese Datei prüft (so ruft es tools/mutation.mjs auf); prüft sie nichts, ist es rot
// Dazu 20.000 ausgedachte Fälle je Regel für merge: tests/generated.mjs. Das übrige prüfen tests/bean.mjs und tests/ports.mjs an der ganzen Seite
import { readFileSync } from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert/strict'; import { spawnSync } from 'node:child_process';
const read = f => readFileSync(new URL(f, import.meta.url), 'utf8'), load = (f, n) => vm.runInThisContext(`(() => { ${read(f)}\nreturn ${n}; })()`), is = (n, a, b) => assert.equal(JSON.stringify(a), JSON.stringify(b), n);
const only = process.argv[2] === '--file' ? process.argv[3] : null; let red = 0, count = 0;
function part(name, file, run) {
  if (only && only !== file) return;
  try { run(); count++; console.log(`✓ ${name}`); } catch (e) { red++; console.log(`✗ ${name}: ${e.message.replace(/\s*\n\s*/g, ' ').slice(0, 300)}`); }
}
const ZONES = ['Europe/Vienna', 'America/Los_Angeles', 'Asia/Tokyo', 'Pacific/Kiritimati'];
const inZone = (TZ, code) => { const r = spawnSync(process.execPath, ['-e', code], { env: { ...process.env, TZ }, encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); return JSON.parse(r.stdout); };

part('Zusammenführen', 'merge.js', () => {
  const merge = load('merge.js', 'merge'), st = (values, at) => ({ values, at });
  is('Zusammenführen ohne Server: neueres Feld gilt', merge(st({ a: 1, b: 1, c: 'x' }, { a: 5, b: 1, c: 1 }), st({ a: 2, b: 3, c: '', d: 4 }, { a: 2, b: 4, c: 0, d: 1 })), { values: { a: 1, b: 3, c: 'x', d: 4 }, at: { a: 5, b: 4, c: 1, d: 1 }, conflicts: [] });
  is('absichtlich geleert gilt', merge(st({ a: 'x' }, { a: 1 }), st({ a: '' }, { a: 2 })).values, { a: '' });
  is('ohne Zeitpunkte bleibt Vorhandenes, Fehlendes kommt dazu', merge(st({ a: 1 }, {}), st({ a: 2, b: 3 }, {})).values, { a: 1, b: 3 });
  is('mit Server: Konflikt nur beim selben Feld', merge(st({ a: 2, b: 1, c: 2 }, { a: 5, c: 9 }), st({ a: 1, b: 3, c: 4 }, { b: 6, c: 8 }), st({ a: 1, b: 1, c: 1 }, {})), { values: { a: 2, b: 3, c: 2 }, at: { a: 5, b: 6, c: 9 }, conflicts: ['c'] });
  is('mit Server: ältere Änderung geht nicht verloren', merge(st({ a: 1 }, { a: 9 }), st({ a: 2 }, { a: 3 }), st({ a: 1 }, {})).values, { a: 2 });
  for (const [x, y, wins] of [['A', 'B', 'B'], ['', 'A', 'A'], [null, 'A', 'A'], [[], ['A'], ['A']], [9, 10, 9]])
    is('gleicher Zeitpunkt: beide Geräte wählen dasselbe', [merge(st({ a: x }, { a: 5 }), st({ a: y }, { a: 5 })).values.a, merge(st({ a: y }, { a: 5 }), st({ a: x }, { a: 5 })).values.a], [wins, wins]);
  is('Zeitpunkt ohne Wert gilt als leer', [merge(st({}, { a: 5 }), st({ a: 'A' }, { a: 5 })).values, merge(st({ a: 'A' }, { a: 5 }), st({}, { a: 5 })).values], [{ a: 'A' }, { a: 'A' }]);
  // Geleert heißt: Der Zeitpunkt ist da, das Feld fehlt. So entsteht es beim Leeren, heute in sync und in der Datenbank
  is('hier geleert bleibt leer, der Zeitpunkt bleibt', [merge(st({}, { a: 5 }), st({ a: 'alt' }, { a: 3 })), merge(st({}, { a: 5 }), st({ a: 'alt' }, {}))], Array(2).fill({ values: {}, at: { a: 5 }, conflicts: [] }));
  is('ein geleertes Feld gibt es danach nicht mehr', ['a' in merge(st({}, { a: 5 }), st({ a: 'alt' }, { a: 3 })).values, 'a' in merge(st({ a: 'alt' }, { a: 3 }), st({}, { a: 5 })).values], [false, false]);
  is('drüben geleert nimmt den älteren Wert weg', merge(st({ a: 'alt', b: 1 }, { a: 3, b: 1 }), st({}, { a: 5 })), { values: { b: 1 }, at: { a: 5, b: 1 }, conflicts: [] });
  is('auf beiden geleert: der spätere Zeitpunkt bleibt', [merge(st({}, { a: 5 }), st({}, { a: 3 })), merge(st({}, { a: 3 }), st({}, { a: 5 }))], Array(2).fill({ values: {}, at: { a: 5 }, conflicts: [] }));
  is('danach kommt auch aus einem alten Stand nichts zurück', merge(merge(st({}, { a: 5 }), st({}, { a: 3 })), st({ a: 'alt' }, { a: 4 })).values, {});
  is('geleert und später wieder ausgefüllt gilt', merge(st({}, { a: 5 }), st({ a: 'neu' }, { a: 6 })).values, { a: 'neu' });
  is('gleicher Zeitpunkt: false ist leer', [merge(st({ a: false }, { a: 5 }), st({ a: '!' }, { a: 5 })).values.a, merge(st({ a: '!' }, { a: 5 }), st({ a: false }, { a: 5 })).values.a], ['!', '!']);
  is('false ist sonst ein Wert wie jeder andere', [merge(st({ a: true }, { a: 5 }), st({ a: false }, { a: 6 })).values.a, merge(st({ a: false }, { a: 6 }), st({ a: true }, { a: 5 })).values.a], [false, false]);
  is('0 ist nicht leer', [merge(st({ a: 0 }, { a: 5 }), st({ a: '' }, { a: 5 })).values.a, merge(st({ a: '' }, { a: 5 }), st({ a: 0 }, { a: 5 })).values.a], [0, 0]);
  for (const x of ['', null, [], false]) is('ohne Zeitpunkte, hier leer: der Wert von drüben gilt', [merge(st({ a: x }, {}), st({ a: 'drüben' }, {})).values.a, merge(st({ a: 'hier' }, {}), st({ a: x }, {})).values.a], ['drüben', 'hier']);
  is('beide leer: nichts kommt dazu', merge(st({}, { a: 5 }), st({ a: '' }, { a: 5 })).values, {});
  is('mit Server: hier geleert, drüben unverändert', merge(st({}, { a: 5 }), st({ a: 'alt' }, { a: 9 }), st({ a: 'alt' }, {})), { values: {}, at: { a: 5 }, conflicts: [] });
  is('mit Server: hier geleert, drüben geändert ist ein Konflikt, auf beiden geleert keiner', [merge(st({}, { a: 5 }), st({ a: 'neu' }, { a: 9 }), st({ a: 'alt' }, {})).conflicts, merge(st({}, { a: 5 }), st({ a: '' }, { a: 9 }), st({ a: 'alt' }, {})).conflicts], [['a'], []]);
  const order = (a, b, base) => merge(st({ o: a }, { o: 5 }), st({ o: b }, { o: 6 }), st({ o: base }, {})).conflicts;
  is('gleiche Werte in anderer Reihenfolge sind kein Konflikt', order({ a: 1, b: { c: 2, d: 3 } }, { b: { d: 3, c: 2 }, a: 1 }, { a: 0 }), []);
  is('andere Werte und anders geordnete Listen sind einer', [order({ a: 1, b: 2 }, { b: 1, a: 2 }, {}), order([1, 2], [2, 1], [])], [['o'], ['o']]);
});

part('Ein ganzer Eintrag', 'merge.js', () => {
  const mergeEntry = load('merge.js', 'mergeEntry'), E = (a, t) => ({ values: { a }, at: { a: t } }), run = (...args) => { const { entry, gone } = mergeEntry(...args); return [entry?.values ?? null, entry?.at ?? null, gone]; };
  is('neu, und Feld für Feld dazu', [run(null, 0, E(1, 5)), run({ values: { a: 1, b: 2 }, at: { a: 5, b: 5 } }, 0, E(3, 6))], [[{ a: 1 }, { a: 5 }, 0], [{ a: 3, b: 2 }, { a: 6, b: 5 }, 0]]);
  is('neu ohne Zeitpunkte', run(null, 0, { values: { a: 1 }, at: {} }), [{ a: 1 }, {}, 0]);
  const on = (a, t, name, when) => ({ values: { a, '#on': name }, at: { a: t, '#on': when } }), merge = load('merge.js', 'merge');
  is('das Gerät der letzten Änderung: das spätere bleibt, auf beiden Geräten dasselbe', [run(on(1, 5, 'iPad', 5), 0, on(2, 6, 'iPhone', 6)), run(on(2, 6, 'iPhone', 6), 0, on(1, 5, 'iPad', 5)), run(on(1, 5, 'iPad', 5), 0, on(1, 5, 'iPhone', 5))[0]['#on'], run(on(1, 5, 'iPhone', 5), 0, on(1, 5, 'iPad', 5))[0]['#on']], [...Array(2).fill([{ a: 2, '#on': 'iPhone' }, { a: 6, '#on': 6 }, 0]), 'iPhone', 'iPhone']);
  is('es hält kein Löschen auf und ist mit Server kein Konflikt', [run(on(1, 5, 'iPad', 9), 0, { deleted: 7 }), merge(on(1, 5, 'iPad', 5), on(1, 6, 'iPhone', 6), on(1, 1, 'Mac', 1))], [[null, null, 7], { values: { a: 1, '#on': 'iPhone' }, at: { a: 6, '#on': 6 }, conflicts: [] }]);
  is('löschen', [run(E(1, 5), 0, { deleted: 5 }), run(null, 0, { deleted: 5 })], Array(2).fill([null, null, 5]));
  is('danach geändert gilt, in beiden Reihenfolgen', [run(E(1, 6), 0, { deleted: 5 }), run(null, 5, E(1, 6))], Array(2).fill([{ a: 1 }, { a: 6 }, 5]));
  is('gelöscht bleibt gelöscht, auch im selben Augenblick und ohne Zeitpunkte', [run(null, 5, E(1, 5)), run(null, 5, { values: { a: 1 }, at: {} })], Array(2).fill([null, null, 5]));
  is('es gilt das späteste Löschen', [run(null, 9, { deleted: 5 }), run(null, 5, { deleted: 9 })], Array(2).fill([null, null, 9]));
  is('es zählt das zuletzt geänderte Feld', run({ values: { a: 1, b: 2 }, at: { a: 9, b: 1 } }, 0, { deleted: 5 }), [{ a: 1, b: 2 }, { a: 9, b: 1 }, 5]);
  is('ohne Zeitpunkte gilt, was zuletzt geschrieben wird', run({ values: { a: 'alt' }, at: {} }, 0, { values: { a: 'neu' }, at: {} })[0], { a: 'neu' });
});

part('Zeitpunkte und falsch gehende Uhren', 'days.js', () => {
  const { changedAt, clockIsOff } = load('days.js', '{ changedAt, clockIsOff }'), now = Date.now();
  is('eine Änderung ist nie älter als der Stand davor', [changedAt(500, 100), changedAt(500, 500), changedAt(500, 900)], [501, 501, 900]);
  is('ohne Angaben gilt die Uhr des Geräts', [changedAt() >= now, changedAt(now + 6e4) === now + 60001], [true, true]);
  is('Backup aus der Zukunft, mehr als fünf Minuten', [[400000, 0], [200000, 0], [300000, 0], [300001, 0], [1000000, 900000], [1000000, 600000]].map(x => clockIsOff(...x)), [true, false, false, true, false, true]);
  is('ohne Angabe gilt die Uhr des Geräts', [clockIsOff(now + 36e5), clockIsOff(now)], [true, false]);
});

part('Datei von außen', 'checkdata.js', () => {
  const checkData = vm.runInThisContext(`(() => { ${read('days.js')}\n${read('checkdata.js')}\nreturn checkData; })()`), NOW = 1_000_000_000, LATE = 5 * 60_000;
  const about = { list: 'items', sub: 'days', maxFields: ['count'], recentlyDeleted: 'trash', now: NOW }, run = (data, more = {}) => checkData(typeof data === 'string' ? data : JSON.stringify(data), { ...about, ...more });
  const found = (data, more) => run(data, more).problems.map(p => `${p.path.join('.')}: ${p.reason}`), one = (e, more) => found({ items: [{ id: 'a', ...e }] }, more);
  const good = { items: [{ id: 'a', title: 'Rom', days: { '2026-08-24': { program: '' } }, daysAt: { '2026-08-24': { program: 5 } }, metaAt: { title: 5 }, changedAt: 5, changedOn: 'iPad', count: 2, future: [null] }], deleted: [{ id: 'z', at: 7, on: 'iPad' }], trash: [{ id: 'z', item: { id: 'z' }, at: 7 }], settings: {}, savedAt: 9, other: 1 };
  is('alles in Ordnung, Unbekanntes bleibt', run(good), { error: null, data: good, problems: [], clockOff: false });
  // Nichts übernehmen
  is('kein lesbarer Inhalt', ['', 'kein Backup', '{"items":[{"id":"a"'].map(x => run(x)), Array(3).fill({ error: 'content', data: null, problems: [], clockOff: false }));
  is('nicht von dieser App', ['null', '5', '"x"', '[]', '{}', '{"trips":[]}', '{"items":{}}', '{"items":null}'].map(x => run(x).error), Array(8).fill('app'));
  const asked = []; is('was nur eine App prüft', [() => 'app', () => null, (data, wrong, latest) => { asked.push(data.x, latest); wrong(['x'], 'type', null); return null; }].map(more => { const { error, data, problems } = run({ items: [], x: 1, savedAt: NOW + 5 }, { more }); return [error, data?.x ?? null, problems]; }), [['app', null, []], [null, 1, []], [null, 1, [{ path: ['x'], reason: 'type', title: null }]]]); is('bekommt den Inhalt und bis wann ein Zeitpunkt gilt', asked, [1, NOW + 5]);
  const text = '{"items":[]}'; is('zu groß erst über der Grenze', [text.length, text.length - 1, undefined].map(largest => run(text, { largest }).error), [null, 'size', null]);
  is('die Grenze ohne Angabe', [5e7, 5e7 + 1].map(n => checkData({ length: n, toString: () => text }, about).error), [null, 'size']);
  // Ältere Dateien: Was fehlt, ist kein Fehler
  is('ältere Datei', [found({ items: [] }), one({}), one({ metaAt: 5, daysAt: { k: 5 }, days: null, changedAt: null, count: null }), found({ items: [], deleted: null, trash: null, settings: null, savedAt: null })], [[], [], [], []]);
  // Einzelne falsche Werte, alle auf einmal und mit Namen
  is('alle auf einmal', run({ items: [{ id: 'a', title: 'Rom', changedAt: 'x', count: 'viel' }, null, { title: 5 }] }).problems, [{ path: ['items', 0, 'changedAt'], reason: 'type', title: 'Rom' }, { path: ['items', 0, 'count'], reason: 'type', title: 'Rom' }, { path: ['items', 1], reason: 'type', title: null }, { path: ['items', 2, 'id'], reason: 'missing', title: null }]);
  is('kein Eintrag', found({ items: ['a', 5, [], null] }), ['items.0: type', 'items.1: type', 'items.2: type', 'items.3: type']);
  is('Kennung', found({ items: [{ id: '' }, { id: null }, { id: {} }, { id: 0 }, { id: '0' }] }), ['items.0.id: missing', 'items.1.id: missing', 'items.2.id: type']);
  is('Kennung doppelt, jede weitere', [run({ items: [{ id: 'a', title: 'eins' }, { id: 'b' }, { id: 'a', title: 'zwei' }, { id: 'a', title: 3 }] }).problems, found({ items: [{ id: '' }, { id: '' }, {}, {}] })], [[{ path: ['items', 2, 'id'], reason: 'twice', title: 'zwei' }, { path: ['items', 3, 'id'], reason: 'twice', title: null }], ['items.0.id: missing', 'items.1.id: missing', 'items.2.id: missing', 'items.3.id: missing']]);
  is('Unterdaten', [one({ days: 'abc' }), one({ days: [] }), one({ days: { k: null, l: 5, m: {} } }), one({ daysAt: 5 })], [['items.0.days: type'], ['items.0.days: type'], ['items.0.days.k: type', 'items.0.days.l: type'], ['items.0.daysAt: type']]);
  is('Zeitpunkte von falscher Art', [one({ metaAt: { a: '5', b: -1, c: 0, d: true, e: 5 } }), one({ metaAt: 'x' }), one({ metaAt: [] }), one({ daysAt: { k: { x: 'y' }, l: 'z' } })], [['items.0.metaAt.a: type', 'items.0.metaAt.b: type', 'items.0.metaAt.d: type'], ['items.0.metaAt: type'], ['items.0.metaAt: type'], ['items.0.daysAt.k.x: type', 'items.0.daysAt.l: type']]);
  is('Zeitpunkt in der Zukunft: erst nach fünf Minuten', [one({ changedAt: NOW + LATE }), one({ changedAt: NOW + LATE + 1 }), one({ metaAt: { title: NOW + LATE + 1 } })], [[], ['items.0.changedAt: future'], ['items.0.metaAt.title: future']]);
  const ahead = savedAt => { const r = run({ items: [{ id: 'a', changedAt: savedAt + LATE }, { id: 'b', changedAt: savedAt + LATE + 1 }], savedAt }); return [r.clockOff, r.problems.map(p => p.path[1])]; };
  is('geht die Uhr des anderen Geräts vor, zählt seine Zeit', [ahead(NOW + LATE), ahead(NOW + LATE + 1)], [[false, [1]], [true, [1]]]);
  is('Zähler', [one({ count: 0 }), one({ count: '2' }), one({ count: '2' }, { maxFields: undefined })], [[], ['items.0.count: type'], []]);
  is('Gelöschtes', [found({ items: [], deleted: {} }), found({ items: [], deleted: [null, { at: 5 }, { id: 'a' }, { id: 'b', at: 'x' }, { id: 'c', at: 0 }] })], [['deleted: type'], ['deleted.0: type', 'deleted.1.id: missing', 'deleted.2.at: missing', 'deleted.3.at: type']]);
  const trash = [5, { id: 'a', at: 5 }, { id: 'b', at: 5, item: { id: 'b', title: 'Rom', changedAt: 'x' } }]; is('‚Zuletzt gelöscht‘ mit Inhalt', [run({ items: [], trash }).problems, found({ items: [], trash, null: 5 }, { recentlyDeleted: undefined })], [[{ path: ['trash', 0], reason: 'type', title: null }, { path: ['trash', 1, 'item'], reason: 'type', title: null }, { path: ['trash', 2, 'item', 'changedAt'], reason: 'type', title: 'Rom' }], []]);
  is('Kopf der Datei', [found({ items: [], settings: [] }), found({ items: [], settings: 'x' }), found({ items: [], savedAt: 'gestern' }), run({ items: [], savedAt: 'gestern' }).clockOff], [['settings: type'], ['settings: type'], ['savedAt: type'], false]);
  is('Name des Felds für die Zeitpunkte: wie angegeben', one({ dayAt: 5 }, { subAt: 'dayAt' }), ['items.0.dayAt: type']);
  const later = Date.now() + 36e5; is('ohne Angabe gilt die Uhr des Geräts', [run({ items: [], savedAt: later }, { now: undefined }).clockOff, run({ items: [], savedAt: Date.now() }, { now: undefined }).clockOff], [true, false]);
});

part('Kalendertage', 'calendar.js', () => {
  const code = `${read('calendar.js')}
    const Real = Date, at = (...a) => { const now = new Real(...a); Date = class extends Real { constructor(...x) { x.length ? super(...x) : super(now); } }; const day = calendar.today(); Date = Real; return day; };
    console.log(JSON.stringify([at(2026, 2, 29, 0, 5), at(2026, 11, 31, 23, 55), calendar.adding('2026-03-28', 1), calendar.adding('2026-10-24', 2), calendar.adding('2028-02-28', 1), calendar.adding('2027-01-01', -1), calendar.days('2026-03-28', '2026-03-30'), calendar.days('2026-10-26', '2026-10-24'), calendar.days('2026-12-31', '2026-12-31'),
      ['2026-02-28', '2026-13-01', '2026', '2026-01-01T00:00', '+002026-01-01', ['2026-01-01'], null].map(calendar.isDate)]))`;
  for (const TZ of ZONES) is(TZ, inZone(TZ, code), ['2026-03-29', '2026-12-31', '2026-03-29', '2026-10-26', '2028-02-29', '2026-12-31', 2, -2, 0, [true, false, false, false, false, false, false]]);
});

if (only && !count && !red) { red++; console.log(`✗ ${only}: dafür gibt es keine Prüfung`); }
console.log(red ? `${red} rot` : `Grundlage: ${count} Teile in Ordnung`); process.exitCode = red ? 1 : 0;
