// Prüfungen der Grundlage, die ohne Browser gehen: merge, days und calendar (Zentralkern-Architektur 11.3 und 11.7, APD-149)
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
  const order = (a, b, base) => merge(st({ o: a }, { o: 5 }), st({ o: b }, { o: 6 }), st({ o: base }, {})).conflicts;
  is('gleiche Werte in anderer Reihenfolge sind kein Konflikt', order({ a: 1, b: { c: 2, d: 3 } }, { b: { d: 3, c: 2 }, a: 1 }, { a: 0 }), []);
  is('andere Werte und anders geordnete Listen sind einer', [order({ a: 1, b: 2 }, { b: 1, a: 2 }, {}), order([1, 2], [2, 1], [])], [['o'], ['o']]);
});

part('Zeitpunkte und falsch gehende Uhren', 'days.js', () => {
  const { changedAt, clockIsOff } = load('days.js', '{ changedAt, clockIsOff }'), now = Date.now();
  is('eine Änderung ist nie älter als der Stand davor', [changedAt(500, 100), changedAt(500, 500), changedAt(500, 900)], [501, 501, 900]);
  is('ohne Angaben gilt die Uhr des Geräts', [changedAt() >= now, changedAt(now + 6e4) === now + 60001], [true, true]);
  is('Backup aus der Zukunft, mehr als fünf Minuten', [[400000, 0], [200000, 0], [300000, 0], [300001, 0], [1000000, 900000], [1000000, 600000]].map(x => clockIsOff(...x)), [true, false, false, true, false, true]);
  is('ohne Angabe gilt die Uhr des Geräts', [clockIsOff(now + 36e5), clockIsOff(now)], [true, false]);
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
