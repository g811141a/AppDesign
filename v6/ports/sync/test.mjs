// Prüfungen des Anschlusses sync (Zentralkern-Architektur 10, 11.3 und 11.7). Aufruf und Aufbau: node tests/ports.mjs sync [--browser webkit] [--countercheck]
// contract: was beim Zusammenführen gilt, je Zusage mit dem Wert genau an der Grenze. browser: Zeitzonen, Zeitumstellung und falsch gehende Uhren an der ganzen Seite, dazu AD.createSync.
// Die 24 Anwendungsfälle (Designmodell 15.18) und die Texte des Berichts prüft tests/abgleich.mjs an einer App, den Unterschied zu v6/base/merge.js tests/generated.mjs.
const file = 'ports/sync/port.js', report = 'beans/backup/report.js';

export const port = 'syncPort';

export async function contract(port, t, device) {
  const sync = port.create({ list: 'items', sub: 'days', maxFields: ['count'], protect: e => e.locked, recentlyDeleted: 'trash' }), copy = v => JSON.parse(JSON.stringify(v));
  const D = (items, deleted = [], trash = []) => ({ items, deleted, trash }), merge = (a, b) => sync.merge(copy(a), copy(b)), both = (a, b) => [merge(a, b), merge(b, a)];
  // Ein Eintrag mit einem Feld f und dessen Zeitpunkt. undefined: Feld fehlt, 0: ohne Zeitpunkt
  const F = (value, at, more = {}) => D([{ id: 'a', ...value === undefined ? {} : { f: value }, metaAt: at ? { f: at } : {}, changedAt: at, ...more }]), f = (a, b) => both(a, b).map(r => r.data.items[0].f ?? null), item = r => r.data.items.find(e => e.id === 'a') ?? null;

  // Je Feld gilt das Neuere (R-9.3). Erst hier mit drüben, dann umgekehrt
  t.same('neuer um 1 ms gilt auf beiden Geräten', f(F('alt', 5), F('neu', 6)), ['neu', 'neu']);
  t.same('gleich alt: jedes Gerät behält seinen Wert', f(F('A', 5), F('B', 5)), ['A', 'B']);   // in merge.js gewinnt auf beiden derselbe
  t.same('gleich alt: Fehlendes kommt dazu', [f(F(undefined, 5), F('B', 5)), f(F('', 5), F('B', 5)), f(F(null, 0), F('B', 0)), f(F(false, 0), F('B', 0)), f(F([], 0), F('B', 0))], Array(5).fill(['B', 'B']));
  t.same('0 ist ein Wert, nicht leer', f(F(0, 5), F(7, 5)), [0, 7]);
  t.same('geleert gilt, auch ohne Feld', [f(F(undefined, 6), F('alt', 5)), f(F('', 6), F('alt', 5))], [[null, null], ['', '']]);
  t.same('der Zeitpunkt eines geleerten Felds bleibt', both(F(undefined, 6), F(undefined, 5)).map(r => item(r).metaAt), [{ f: 6 }, { f: 6 }]);
  t.same('verschiedene Felder: beide gelten', copy(item(merge(D([{ id: 'a', x: 1, y: 1, metaAt: { x: 9, y: 1 } }]), D([{ id: 'a', x: 2, y: 2, metaAt: { x: 1, y: 9 } }])))), { id: 'a', x: 1, y: 2, metaAt: { x: 9, y: 9 }, days: {}, daysAt: {}, count: 0 });
  t.same('ein Zeitpunkt für den ganzen Eintrag (ältere Daten)', [5, 7].map(at => f(D([{ id: 'a', f: 'alt', metaAt: at }]), F('neu', 6))), [['neu', 'neu'], ['alt', 'alt']]);
  t.same('ein Zeitpunkt für den ganzen Tag (ältere Daten)', [5, 7].map(at => item(merge(D([{ id: 'a', days: { k: { x: 'alt' } }, daysAt: { k: at } }]), D([{ id: 'a', days: { k: { x: 'neu' } }, daysAt: { k: { x: 6 } } }]))).days.k.x), ['neu', 'alt']);
  t.same('unbekannte Felder bleiben', item(merge(D([{ id: 'a' }]), D([{ id: 'a', future: { deep: [1, null] }, metaAt: { future: 3 } }]))).future, { deep: [1, null] });
  t.same('Unterdaten: je Tag und Feld', item(merge(D([{ id: 'a', days: { '2026-10-25': { x: 'hier', y: 'hier' } }, daysAt: { '2026-10-25': { x: 9, y: 1 } } }]), D([{ id: 'a', days: { '2026-10-25': { x: 'dort', y: 'dort' }, '2026-10-26': { x: 'dort' } }, daysAt: { '2026-10-25': { x: 1, y: 9 }, '2026-10-26': { x: 1 } } }]))).days, { '2026-10-25': { x: 'hier', y: 'dort' }, '2026-10-26': { x: 'dort' } });
  t.same('Zähler nehmen den größeren Wert', both(F('A', 5, { count: 3 }), F('B', 6, { count: 2 })).map(r => item(r).count), [3, 3]);
  const mine = F('A', 9), theirs = F('B', 5), a = JSON.stringify(mine), b = JSON.stringify(theirs); sync.merge(mine, theirs); t.same('beide Stände bleiben unverändert', [JSON.stringify(mine) === a, JSON.stringify(theirs) === b], [true, true]);
  const whole = (id, x, at) => ({ id, x, metaAt: { x: at }, days: {}, daysAt: {}, changedAt: at, changedOn: 'iPad', count: 0 }), there = D([whole('a', 2, 2), whole('c', 3, 1)]), once = merge(D([whole('a', 1, 1), whole('b', 1, 1)], [{ id: 'z', at: 4 }]), there).data; t.same('zweimal abgleichen ändert nichts mehr', merge(once, there).data, once);
  t.same('Einstellungen bleiben die dieses Geräts', merge({ ...D([]), settings: { theme: 'dark' } }, { ...D([]), settings: { theme: 'light' } }).data.settings, { theme: 'dark' });

  // Gelöscht bleibt gelöscht, solange danach nichts geändert wurde
  const gone = (at, more = {}) => D([], [{ id: 'a', at, on: 'iPad', ...more }]), ids = r => r.data.items.map(e => e.id), names = r => Object.entries(r.stats).filter(([, v]) => Array.isArray(v) ? v.length : v).map(([k]) => k);
  t.same('nach der Änderung gelöscht: auf beiden weg', both(F('A', 5), gone(6)).map(ids), [[], []]);
  t.same('nach dem Löschen geändert: auf beiden da', both(F('A', 7), gone(6)).map(r => [ids(r), names(r)]), [[['a'], ['keptChanged', 'same']], [['a'], ['added']]]);
  t.same('im selben Augenblick: jedes Gerät bleibt, wie es ist', both(F('A', 6), gone(6)).map(ids), [['a'], []]);
  t.same('von zwei Löschungen gilt die spätere', merge(gone(5), gone(6)).data.deleted.map(x => x.at), [6]);
  // Gesperrt geht vor gelöscht
  t.same('Gesperrtes wird nie gelöscht', both(F('A', 5, { locked: true }), gone(6)).map(r => [ids(r), r.data.deleted, names(r)]), [[['a'], [], ['same', 'keptProtected']], [['a'], [], ['added', 'restored']]]);
  // ‚Zuletzt gelöscht‘
  const binned = (at, more) => D([], [{ id: 'a', at, on: 'iPad', ...more }], [{ id: 'a', item: { id: 'a', f: 'A', metaAt: { f: 5 }, changedAt: 5 }, at, on: 'iPad' }]), bins = r => r.data.trash.map(x => [x.id, x.at]), now = Date.now();
  t.same('gelöscht: liegt auf beiden in ‚Zuletzt gelöscht‘', both(F('A', 5), binned(now)).map(bins), [[['a', now]], [['a', now]]]);
  t.same('endgültig gelöscht: auch dort weg', [bins(merge(binned(6), D([], [{ id: 'a', at: 6, purged: true }]))), bins(merge(F('A', 5), D([], [{ id: 'a', at: 6, purged: true }])))], [[], []]);
  t.same('drüben fehlt ‚Zuletzt gelöscht‘: der Eintrag kommt hier hinein', bins(merge(F('A', 5), gone(now))), [['a', now]]);
  t.same('noch 30 Tage', merge(binned(now), F('A', 5)).stats.keptDeleted.map(x => x.left), [30]);

  // Zeitpunkte setzen
  const data = D([{ id: 'a', f: 'A', g: 'G', days: { k: { x: 1 } } }]), first = sync.snapshot(data); sync.stamp(data, first, 10, 'iPad'); t.same('unverändert: kein Zeitpunkt', data.items[0], { id: 'a', f: 'A', g: 'G', days: { k: { x: 1 } }, daysAt: {}, metaAt: {} });
  data.items[0].f = 'B'; data.items[0].days.k.y = 2; const second = sync.stamp(data, first, 20, 'iPad'); t.same('nur das geänderte Feld bekommt einen', [data.items[0].metaAt, data.items[0].daysAt, data.items[0].changedAt, data.items[0].changedOn], [{ f: 20 }, { k: { y: 20 } }, 20, 'iPad']);
  data.items[0].g = ''; const third = sync.stamp(data, second, 30, 'iPhone'); t.same('geleert zählt als Änderung', [data.items[0].metaAt, data.items[0].changedOn], [{ f: 20, g: 30 }, 'iPhone']);
  data.items = []; sync.stamp(data, third, 40, 'iPhone'); t.same('gelöscht wird vermerkt', data.deleted, [{ id: 'a', at: 40, on: 'iPhone' }]);
  const back = { id: 'a', f: 'A', days: {}, metaAt: { f: 3 }, daysAt: {}, changedAt: 3, changedOn: 'iPad' }, kept = sync.stamps(back); back.metaAt.f = 9; back.changedAt = 9; sync.restoreStamps(back, kept); t.same('stamps merkt, restoreStamps stellt wieder her', [back.metaAt, back.changedAt], [{ f: 3 }, 3]);
  // Die Uhr geht nach (11.7): Der Stand hier ist von 100, die Uhr zeigt erst 50. Was jetzt geschieht, ist trotzdem das Neuere, je Feld, je Unterpunkt und beim Löschen
  const state = () => D([{ id: 'a', f: 'alt', g: 'G', metaAt: { f: 100, g: 90 }, days: { k: { x: 'alt' } }, daysAt: { k: { x: 100 } }, changedAt: 100, changedOn: 'iPhone', count: 0 }]);
  const own = (d, name) => { let snap = sync.snapshot(d); return { d, act(now, fn) { fn(d); snap = sync.stamp(d, snap, now, name); return d.items.find(e => e.id === 'a'); }, load(other) { Object.assign(d, merge(d, other).data); snap = sync.snapshot(d); return d.items.find(e => e.id === 'a'); } }; };
  const late = (fn, d = state()) => { const ipad = own(d, 'iPad'); ipad.act(50, fn); return ipad; }, e0 = d => d.items[0], x = d => e0(d).days.k;
  t.same('Uhr geht nach: das Feld ist neuer als der Stand davor', (({ metaAt, daysAt, changedAt, changedOn }) => ({ metaAt, daysAt, changedAt, changedOn }))(e0(late(d => { e0(d).f = 'neu'; }).d)), { metaAt: { f: 101, g: 90 }, daysAt: { k: { x: 100 } }, changedAt: 101, changedOn: 'iPad' });
  t.same('Uhr geht nach: der Unterpunkt ist neuer als der Stand davor', (({ metaAt, daysAt, changedAt }) => ({ metaAt, daysAt, changedAt }))(e0(late(d => { x(d).x = 'neu'; }).d)), { metaAt: { f: 100, g: 90 }, daysAt: { k: { x: 101 } }, changedAt: 101 });
  t.same('Uhr geht nach: ein neues Feld bekommt die Uhrzeit, der Eintrag bleibt neuer als davor', (({ metaAt, changedAt }) => [metaAt.h, changedAt])(e0(late(d => { e0(d).h = 'neu'; }).d)), [50, 101]);
  t.same('Uhr geht nach: geändert und geleert gilt auf beiden Geräten', [d => { e0(d).f = 'neu'; }, d => { e0(d).f = ''; }, d => { x(d).x = 'neu'; }, d => { x(d).x = ''; }].map(fn => both(late(fn).d, state()).map(r => [item(r).f || '', item(r).days.k?.x || ''])), [['neu', 'alt'], ['', 'alt'], ['alt', 'neu'], ['alt', '']].map(v => [v, v]));
  const thrice = own(state(), 'iPad'); t.same('Uhr geht nach: dreimal geändert, jedes Mal neuer', [[50, 'eins'], [60, 'zwei'], [55, 'drei']].map(([now, v]) => thrice.act(now, d => { e0(d).f = v; }).metaAt.f), [101, 102, 103]);
  t.same('Uhr geht nach: dreimal geändert, die letzte gilt auf beiden Geräten', both(thrice.d, state()).map(r => item(r).f), ['drei', 'drei']);
  t.same('die Uhr stimmt wieder: es gilt die Uhrzeit', thrice.act(500, d => { e0(d).f = 'vier'; }).metaAt.f, 500);
  const legacy = D([{ id: 'a', f: 'alt', metaAt: 100, days: { k: { x: 'alt' } }, daysAt: { k: 100 }, changedAt: 100 }]); t.same('Uhr geht nach, ältere Daten mit einem Zeitpunkt für alles', (e => [e.metaAt, e.daysAt])(e0(late(d => { e0(d).f = 'neu'; x(d).x = 'neu'; }, legacy).d)), [{ f: 101 }, { k: { x: 101 } }]);
  const broken = D([{ id: 'a', f: 'alt', metaAt: { f: 'kaputt' }, days: {}, daysAt: {}, changedAt: null }]); t.same('unlesbarer Zeitpunkt davor: es gilt die Uhrzeit', (e => [e.metaAt.f, e.changedAt])(e0(late(d => { e0(d).f = 'neu'; }, broken).d)), [50, 50]);
  // zurücknehmen wie die App: speichern, Zeitpunkte zurück, speichern. Danach gilt wieder der Stand von drüben, und die nächste Änderung ist wieder neuer
  const undo = own(state(), 'iPad'), opened = sync.stamps(e0(undo.d)); undo.act(50, d => { e0(d).f = 'neu'; }); undo.act(51, d => { e0(d).f = 'alt'; }); sync.restoreStamps(e0(undo.d), opened);
  t.same('Uhr geht nach: zurückgenommen ist wie nie geändert', undo.act(52, () => {}), e0(state())); t.same('Uhr geht nach: nach dem Zurücknehmen geändert', undo.act(53, d => { e0(d).f = 'neu'; }).metaAt.f, 101);
  // löschen, wiederherstellen, endgültig löschen wie die Bean recentlydeleted: wiederherstellen nimmt den Vermerk in deleted weg
  const drop = d => { const e = e0(d); d.items = []; d.trash = [{ id: 'a', item: copy(e), at: 50, on: 'iPad' }]; }, back2 = d => { d.items = [d.trash[0].item]; d.trash = []; d.deleted = []; };
  const bin = late(drop); t.same('Uhr geht nach: gelöscht ist neuer als der Stand davor', bin.d.deleted, [{ id: 'a', at: 101, on: 'iPad' }]); t.same('Uhr geht nach: gelöscht gilt auf beiden Geräten', both(bin.d, state()).map(ids), [[], []]);
  const bound = late(d => { d.items = []; }); t.same('Uhr geht nach: gelöscht ohne ‚Zuletzt gelöscht‘', both(bound.d, state()).map(ids), [[], []]);
  const phone = own(state(), 'iPhone'); phone.load(bin.d); bin.act(51, back2); t.same('Uhr geht nach: wiederhergestellt ist neuer als das Löschen', [e0(bin.d).changedAt, e0(bin.d).metaAt], [102, { f: 100, g: 90 }]); t.same('Uhr geht nach: wiederhergestellt gilt auf beiden Geräten', both(bin.d, phone.d).map(ids), [['a'], ['a']]);
  const edited = late(d => { e0(d).f = 'neu'; }); edited.act(51, drop); edited.act(52, d => { d.trash = []; if (d.deleted[0]) d.deleted[0].purged = true; }); t.same('Uhr geht nach: geändert und endgültig gelöscht', both(edited.d, state()).map(r => [ids(r), bins(r), r.data.deleted]), Array(2).fill([[], [], [{ id: 'a', at: 102, on: 'iPad', purged: true }]]));
  const again = own(phone.d, 'iPhone'); again.load(edited.d); t.same('Uhr geht nach: neu angelegt mit derselben Kennung schlägt das Löschen', (e => [e.changedAt, e.metaAt])(again.act(40, d => { d.items = [{ id: 'a', f: 'wieder', days: {} }]; })), [103, { id: 103, f: 103 }]);
  t.same('letzte Änderung: geändert oder gelöscht', [sync.latest(D([{ id: 'a', changedAt: 5 }], [{ id: 'b', at: 7 }])), sync.latest(D([{ id: 'a', changedAt: 9 }], [{ id: 'b', at: 7 }])), sync.latest(D([]))], [7, 9, 0]);
  t.same('Beschreibung mit Standardwerten', (({ protect, ...c }) => c)(port.create({ list: 'x', sub: 'parts' }).config), { list: 'x', sub: 'parts', subAt: 'partsAt', maxFields: [], nouns: ['Eintrag', 'Einträge', 'Einträgen'], labels: {}, values: {}, recentlyDeleted: null, app: '' });
}
export const devices = { browser: {}, memory: {} };

// Uhren und Zeitzonen (11.7). Jede Zone läuft auf einer eigenen Seite, dort stellt __timeZone die Uhr
const ZONES = ['America/Los_Angeles', 'Europe/Berlin', 'Asia/Tokyo', 'Pacific/Kiritimati'];
const inZone = async (page, url, timezoneId, work, arg) => { const context = await page.context().browser().newContext({ locale: 'de-DE', timezoneId }); try { const p = await context.newPage(); await p.goto(url); return await p.evaluate(work, arg); } finally { await context.close(); } };
// Ein Gerät ändert einen Eintrag: stamp mit der Uhr dieses Geräts
const edit = ([state, field, value, now, on]) => { const sync = AD.createSync({ list: 'items', sub: 'days' }), before = sync.snapshot(state), [key, k] = field; if (k) (state.items[0].days[key] ??= {})[k] = value; else state.items[0][key] = value; sync.stamp(state, before, now, on); return state; };
const join = ([mine, theirs]) => JSON.stringify(AD.createSync({ list: 'items', sub: 'days' }).merge(mine, theirs).data);
const START = { items: [{ id: 'a', title: 'Alt', days: { '2026-10-25': { program: 'alt' } } }], deleted: [] }, HOUR = 36e5;

export const browser = {
  'Zeitzonen': async ({ page, url, t }) => {
    // iPad in Berlin, iPhone in Tokio, dort steht die Ortszeit 8 Stunden weiter. Der Zeitpunkt zählt, nicht die Anzeige
    const at = Date.UTC(2026, 9, 12, 20, 0), ipad = await inZone(page, url, 'Europe/Berlin', edit, [structuredClone(START), ['title'], 'iPad, später', at + 1, 'iPad']), iphone = await inZone(page, url, 'Asia/Tokyo', edit, [structuredClone(START), ['title'], 'iPhone, früher', at, 'iPhone']);
    const seen = new Set(); for (const zone of ZONES) for (const pair of [[ipad, iphone], [iphone, ipad]]) seen.add(await inZone(page, url, zone, join, pair));
    t.same('in jeder Zone und Richtung dasselbe Ergebnis', seen.size, 1); t.same('die spätere Änderung gilt, auch wenn die Ortszeit früher aussieht', JSON.parse([...seen][0]).items[0].title, 'iPad, später');
    const shown = []; for (const zone of ZONES) shown.push(await inZone(page, url, zone, at => { const s = AD.createSync({ list: 'items', sub: 'days' }), box = document.createElement('div'); box.innerHTML = s.reportHtml(s.merge({ items: [{ id: 'a', title: 'x', days: {} }] }, { items: [{ id: 'a', title: 'x', days: { '2026-10-25': { program: 'neu' } }, daysAt: { '2026-10-25': { program: at } } }] }).stats, at, 'iPhone', 'iPad'); return [...box.querySelectorAll('tbody[data-kind] td')].map(x => x.textContent).filter((x, i) => i === 0 || i === 5); }, at));
    t.same('der Reisetag bleibt derselbe, der Zeitpunkt steht in Ortszeit', shown, [['So, 25.10.2026', '12.10.2026 13:00'], ['So, 25.10.2026', '12.10.2026 22:00'], ['So, 25.10.2026', '13.10.2026 05:00'], ['So, 25.10.2026', '13.10.2026 10:00']]);
  },
  'Zeitumstellung': async ({ page, url, t }) => {
    // 25.10.2026, Berlin: 02:30 gibt es zweimal, erst in Sommerzeit, eine Stunde später in Winterzeit
    const summer = Date.UTC(2026, 9, 25, 0, 30), early = await inZone(page, url, 'Europe/Berlin', edit, [structuredClone(START), ['2026-10-25', 'program'], 'erstes 02:30', summer, 'iPad']), late = await inZone(page, url, 'Europe/Berlin', edit, [structuredClone(START), ['2026-10-25', 'program'], 'zweites 02:30', summer + HOUR, 'iPhone']);
    for (const [name, pair] of [['hier', [early, late]], ['drüben', [late, early]]]) t.same(`zweimal 02:30, ${name}: die spätere gilt`, JSON.parse(await inZone(page, url, 'Europe/Berlin', join, pair)).items[0].days, { '2026-10-25': { program: 'zweites 02:30' } });
    t.same('beide Male steht dieselbe Uhrzeit da', await inZone(page, url, 'Europe/Berlin', ([a, b]) => { const s = AD.createSync({ list: 'items', sub: 'days' }); return [a, b].map(x => s.changedLine({ changedAt: x })); }, [summer, summer + HOUR]), Array(2).fill('<small class="chg">geändert am 25.10.2026 um 02:30</small>'));
    // Frist von ‚Zuletzt gelöscht‘ über die Umstellung: 23 und 25 Stunden sind je ein Tag
    const left = zone => inZone(page, url, zone, days => days.map(([y, m, d]) => { const real = Date, now = new real(y, m, d + 1, 0, 30).getTime(), at = new real(y, m, d, 23, 30).getTime(); window.Date = class extends real { constructor(...a) { if (a.length) super(...a); else super(now); } static now() { return now; } };
      const s = AD.createSync({ list: 'items', sub: 'days', recentlyDeleted: 'trash' }), item = { id: 'a', title: 'x', days: {}, changedAt: 1 }; const r = s.merge({ items: [], deleted: [{ id: 'a', at }], trash: [{ id: 'a', item, at }] }, { items: [item], deleted: [] }); window.Date = real; return r.stats.keptDeleted[0].left; }), [[2026, 2, 28], [2026, 2, 29], [2026, 9, 24], [2026, 9, 25]]);
    for (const zone of ZONES) t.same(`Frist in ${zone}: gestern gelöscht, noch 29 Tage`, await left(zone), [29, 29, 29, 29]);
  },
  'Falsch gehende Uhren': async ({ page, url, t }) => {
    const noon = Date.UTC(2026, 9, 12, 12, 0), run = (state, ...more) => page.evaluate(edit, [structuredClone(state), ...more]), title = async (a, b) => [JSON.parse(await page.evaluate(join, [a, b])).items[0].title, JSON.parse(await page.evaluate(join, [b, a])).items[0].title];
    // Uhr des iPhones geht 10 Minuten vor: Seine ältere Änderung sieht neuer aus. Das kann keine Rechnung erkennen, der Bericht nennt deshalb beide Werte
    const ahead = await run(START, ['title'], 'iPhone, 12:00 (Uhr 12:10)', noon + 6e5, 'iPhone'), right = await run(START, ['title'], 'iPad, 12:05', noon + 3e5, 'iPad');
    t.same('eine Uhr geht vor, beide ohne voneinander zu wissen: die ältere Änderung gewinnt', await title(ahead, right), Array(2).fill('iPhone, 12:00 (Uhr 12:10)'));
    t.same('der Bericht nennt beide Werte', await page.evaluate(([a, b]) => { const s = AD.createSync({ list: 'items', sub: 'days' }), html = s.reportHtml(s.merge(a, b).stats, 0, 'iPhone', 'iPad'); return ['iPhone, 12:00 (Uhr 12:10)', 'iPad, 12:05'].map(x => html.includes(x)); }, [right, ahead]), [true, true]);
    t.same('verschiedene Felder gehen nie verloren, egal wie die Uhren gehen', JSON.parse(await page.evaluate(join, [await run(START, ['title'], 'iPad', noon, 'iPad'), await run(START, ['place'], 'iPhone', noon - 9e7, 'iPhone')])).items[0], { id: 'a', title: 'iPad', place: 'iPhone', metaAt: { title: noon, place: noon - 9e7 }, days: { '2026-10-25': { program: 'alt' } }, daysAt: {}, changedAt: noon, changedOn: 'iPad' });
    // Uhr des iPads geht 10 Minuten nach: Es ändert den Stand, den es gerade vor sich hat. Das ist die neuere Änderung, egal was die Uhr sagt (changedAt in base/days.js)
    const other = await run(START, ['title'], 'iPhone, 12:00', noon, 'iPhone'), behind = await run(other, ['title'], 'iPad, 12:05 (Uhr 11:55)', noon - 3e5, 'iPad');
    t.same('eine Uhr geht nach: die neuere Änderung bleibt', await title(behind, other), Array(2).fill('iPad, 12:05 (Uhr 11:55)'));
  },
  'AD.createSync': async ({ page, t }) => {
    t.same('alle Methoden wie in 5.26.0', await page.evaluate(() => Object.keys(AD.createSync({ list: 'items', sub: 'days' })).sort()), ['ask', 'changedLine', 'choices', 'config', 'latest', 'merge', 'openReport', 'question', 'reportHtml', 'restoreStamps', 'resultText', 'showResult', 'snapshot', 'stamp', 'stamps'].sort());
    t.same('Name der App: aus dem Titel der Seite oder wie angegeben', await page.evaluate(() => [{}, { app: 'Probe' }].map(x => { const s = AD.createSync({ list: 'items', sub: 'days', ...x }); return [s.config.app, /Erstellt mit (\S*)/.exec(s.reportHtml(s.merge({ items: [] }, { items: [] }).stats, 0))[1]]; })), [['Anschlüsse', 'Anschlüsse'], ['Probe', 'Probe']]);
    t.same('die Einstellungen wirken im Bericht', await page.evaluate(() => { const s = AD.createSync({ list: 'items', sub: 'days', labels: { f: 'Feld F' }, values: { f: v => `Wert ${v}` }, subLabel: k => `Teil ${k}`, nouns: ['Ding', 'Dinge', 'Dingen'] }), html = s.reportHtml(s.merge({ items: [{ id: 'a', title: 'x', days: {} }] }, { items: [{ id: 'a', title: 'x', days: { k: { f: 1 } } }] }).stats, 0); return ['Feld F', 'Wert 1', 'Teil k', '(Dinge)'].map(x => html.includes(x)); }), [true, true, true, true]);
  },
  // Eine App ohne Vorschau: ui.js ohne die Verbindung im Ablauf (flow/beans.js). Das Paket ganz ohne quicklook prüft tests/flow.mjs
  'Bericht ohne quicklook': async ({ page, url, t }) => {
    const text = await page.evaluate(() => fetch('ui.js').then(r => r.text())), cut = text.replace(/^if \(BRIEFS\.backup && BRIEFS\.quicklook\) connectReport.*$/m, ''), broken = [], said = []; t.same('Anmeldung herausgenommen', text.length - cut.length > 60, true);
    const p = await page.context().newPage(); p.on('pageerror', e => broken.push(e.message)); p.on('console', m => { if (m.type() === 'error' && m.text().startsWith('backup:')) said.push(m.text()); }); await p.route('**/ui.js', r => r.fulfill({ contentType: 'text/javascript; charset=utf-8', body: cut })); await p.goto(url);
    await p.evaluate(() => { const s = AD.createSync({ list: 'items', sub: 'days' }); s.showResult(s.merge({ items: [] }, { items: [{ id: 'a', title: 'x', days: {} }] }).stats, 0, 'iPhone'); });
    await p.locator('#msg[open] .ad-alert-button').click(); await p.waitForFunction(() => document.querySelector('#msg[open] h3')?.textContent === 'Abgleichbericht');
    t.same('ein Hinweis statt eines Abbruchs', [await p.locator('#msg .ad-alert-message').innerText(), said, broken], ['Der Abgleichbericht lässt sich nicht anzeigen, in dieser App fehlt die Vorschau.', ['backup: Die Bean quicklook fehlt, sie zeigt den Abgleichbericht'], []]); await p.close();
  },
};

// expect nennt die Zusage, die rot werden muss
const time = 'const useR = ra > la || (ra === la && !filled(l?.[k]) && filled(r?.[k]));';
export const faults = {
  'neuer erst ab 2 ms': { file, find: time, replace: time.replace('ra > la', 'ra > la + 1'), expect: 'neuer um 1 ms gilt auf beiden Geräten' },
  'gleich alt: drüben gewinnt': { file, find: time, replace: time.replace('ra > la', 'ra >= la'), expect: 'gleich alt: jedes Gerät behält seinen Wert' },
  'gleich alt: Fehlendes fehlt weiter': { file, find: time, replace: 'const useR = ra > la;', expect: 'gleich alt: Fehlendes kommt dazu' },
  '0 gilt als leer': { file, find: "v === '' || v === false", replace: "v === '' || !v", expect: '0 ist ein Wert, nicht leer' },
  'leer überschreibt nie': { file, find: time, replace: time.replace('ra > la', 'ra > la && filled(r?.[k])'), expect: 'geleert gilt, auch ohne Feld' },
  'Zeitpunkt des geleerten Felds fehlt': { file, find: 'const stampedOf = at => at &&', replace: 'const stampedOf = at => false && at &&', expect: 'der Zeitpunkt eines geleerten Felds bleibt' },
  'Zeitpunkt für den ganzen Eintrag': { file, find: "typeof e.metaAt === 'number' ? e.metaAt : ", replace: '', expect: 'ein Zeitpunkt für den ganzen Eintrag' },
  'Zeitpunkt für den ganzen Tag': { file, find: "typeof a === 'number' ? a : ", replace: '', expect: 'ein Zeitpunkt für den ganzen Tag' },
  'unbekanntes Feld weg': { file, find: '.filter(k => !STAMPS.includes(k))', replace: ".filter(k => !STAMPS.includes(k) && k !== 'future')", expect: 'unbekannte Felder bleiben' },
  'ganzer Tag statt Feld': { file, find: 'k => subTime(l, key, k), k => subTime(r, key, k)', replace: 'k => 0, k => 0', expect: 'Unterdaten: je Tag und Feld' },
  'kleinerer Zähler': { file, find: 'e[k] = Math.max(', replace: 'e[k] = Math.min(', expect: 'Zähler nehmen den größeren Wert' },
  'Stand hier verändert': { file, find: 'const del = new Map();', replace: 'const del = new Map(); local.seen = 1;', expect: 'beide Stände bleiben unverändert' },
  'zweimal ist nicht einmal': { file, find: 'if (Math.max(la, ra)) at[k] = useR ? ra : la;', replace: 'if (Math.max(la, ra)) at[k] = Math.max(la, ra) + 1;', expect: 'zweimal abgleichen ändert nichts mehr' },
  'Einstellungen von drüben': { file, find: 'const result = { ...local,', replace: 'const result = { ...local, ...remote,', expect: 'Einstellungen bleiben die dieses Geräts' },
  'Gelöschtes bleibt da': { file, find: '} else if (gone && gone.at > (l.changedAt || 0)) stats.removed', replace: '} else if (gone && gone.at > (l.changedAt || 0) + 1) stats.removed', expect: 'nach der Änderung gelöscht: auf beiden weg' },
  'Änderung nach dem Löschen verloren': { file, find: '} else if (gone && gone.at >= (r.changedAt || 0) && !protectedWith', replace: '} else if (gone && !protectedWith', expect: 'nach dem Löschen geändert: auf beiden da' },
  'im selben Augenblick gelöscht': { file, find: '} else if (gone && gone.at > (l.changedAt || 0)) stats.removed', replace: '} else if (gone && gone.at >= (l.changedAt || 0)) stats.removed', expect: 'im selben Augenblick' },
  'frühere Löschung gilt': { file, find: 'del.get(x.id).at < x.at ||', replace: 'del.get(x.id).at > x.at ||', expect: 'von zwei Löschungen gilt die spätere' },
  'Sperre schützt hier nicht': { file, find: 'if (gone && gone.at > (l.changedAt || 0) && protectedWith(l, trashed(remote, id))) {', replace: 'if (false) {', expect: 'Gesperrtes wird nie gelöscht' },
  'Sperre schützt drüben nicht': { file, find: ' && !protectedWith(r, trashed(local, id))) {', replace: ') {', expect: 'Gesperrtes wird nie gelöscht' },
  'endgültig Gelöschtes kommt zurück': { file, find: 'inList.has(x.id) && del.has(x.id) && !del.get(x.id).purged)', replace: 'inList.has(x.id) && del.has(x.id))', expect: 'endgültig gelöscht: auch dort weg' },
  'gleich alt: endgültig zählt nicht': { file, find: ' || (del.get(x.id).at === x.at && x.purged)', replace: '', expect: 'endgültig gelöscht: auch dort weg' },
  'verschwindet sofort': { file, find: 'for (const [id, l] of L) { const g', replace: 'for (const [id, l] of []) { const g', expect: 'drüben fehlt ‚Zuletzt gelöscht‘' },
  'Resttage fehlen': { file, find: 'if (kept.has(k.id)) k.left =', replace: 'if (kept.has(k.id)) k.rest =', expect: 'noch 30 Tage' },
  'alles bekommt einen Zeitpunkt': { file, find: 'if (!b || b.meta[k] !== a.meta[k]) {', replace: '{', expect: 'unverändert: kein Zeitpunkt' },
  'ganzer Tag bekommt einen': { file, find: 'if (bs[k] !== as[k]) {', replace: '{', expect: 'unverändert: kein Zeitpunkt' },
  'geleert zählt nicht': { file, find: "for (const k of new Set([...Object.keys(b?.meta || {}), ...Object.keys(a.meta)])) {", replace: 'for (const k of Object.keys(a.meta)) {', expect: 'geleert zählt als Änderung' },
  'Löschen nicht vermerkt': { file, find: 'if (!b.deleted && (!next.has(id)', replace: 'if (false && (!next.has(id)', expect: 'gelöscht wird vermerkt' },
  'Zeitpunkte nicht wiederhergestellt': { file, find: 'else item[k] = structuredClone(saved[k]);', replace: '', expect: 'stamps merkt, restoreStamps stellt wieder her' },
  'Löschen ist keine Änderung': { file, find: ', ...(data.deleted || []).map(x => x.at || 0));', replace: ');', expect: 'letzte Änderung: geändert oder gelöscht' },
  'kein Standard für subAt': { file, find: 'subAt = `${sub}At`', replace: 'subAt', expect: 'Beschreibung mit Standardwerten' },
  'Ortszeit statt Zeitpunkt': { file, find: 'const metaTime = (e, k) =>', replace: "const metaTime = (e, k) => e.changedOn === 'iPhone' ? (e.metaAt?.[k] || 0) + 9 * 36e5 : ", expect: 'die spätere Änderung gilt, auch wenn die Ortszeit früher aussieht' },
  'Ergebnis hängt an der Zone': { file, find: 'const useR = ra > la ||', replace: 'const useR = ra - new Date(ra).getTimezoneOffset() > la - 540 ||', expect: 'in jeder Zone und Richtung dasselbe Ergebnis' },
  'Reisetag umgerechnet': { file: report, find: "? dateformatter.string(key, 'weekday') + key.slice(0, 4)", replace: "? dateformatter.string(new Date(key).getTime(), 'dateTime')", expect: 'der Reisetag bleibt derselbe' },
  'Winterzeit eine Stunde falsch': { file, find: 'const subTime = (e, key, k) => {', replace: 'const subTime = (e, key, k) => { const s = e[subAt]?.[key]?.[k]; if (s) return s - new Date(s).getTimezoneOffset() * 6e4;', expect: 'zweimal 02:30' },
  'Frist in Stunden': { file: 'base/shared.js', find: 'Math.round((Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) - Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000)', replace: 'Math.floor((n - d) / 86400000)', expect: 'Frist in Europe/Berlin' },
  'Bericht nennt nur einen Wert': { file: report, find: 'before: esc(valueText(f.old, f.k))', replace: "before: esc('')", expect: 'der Bericht nennt beide Werte' },
  'falsche Uhr kostet ein Feld': { file, find: 'const mergeItem = (l, r) => {', replace: 'const mergeItem = (l, r) => { if ((l.changedAt || 0) - (r.changedAt || 0) > 864e5) return { e: l, rows: [], newerRows: [], subs: 0 };', expect: 'verschiedene Felder gehen nie verloren' },
  'Uhr geht nach: Feld': { file, find: 'e.metaAt[k] = give(metaTime(was, k));', replace: 'e.metaAt[k] = now;', expect: 'eine Uhr geht nach: die neuere Änderung bleibt' },
  'Uhr geht nach: Unterpunkt': { file, find: 'e[subAt][key][k] = give(subTime(was, key, k));', replace: 'e[subAt][key][k] = now;', expect: 'der Unterpunkt ist neuer als der Stand davor' },
  'Uhr geht nach: Eintrag': { file, find: 'e.changedAt = Math.max(later(latestOf(e.changedAt, b?.at)), newest);', replace: 'e.changedAt = now;', expect: 'der Eintrag bleibt neuer als davor' },
  'Uhr geht nach: Zeitpunkt für den ganzen Eintrag': { file, find: 'const was = { metaAt: e.metaAt, [subAt]: { ...e[subAt] } };', replace: "const was = { metaAt: typeof e.metaAt === 'object' ? e.metaAt : {}, [subAt]: { ...e[subAt] } };", expect: 'ältere Daten mit einem Zeitpunkt für alles' },
  'Uhr geht nach: Löschen': { file, find: 'const at = later(latestOf(b.at, gone.get(id)));', replace: 'const at = now;', expect: 'gelöscht ist neuer als der Stand davor' },
  'Uhr geht nach: Löschen nicht gemerkt': { file, find: 'if (next.has(id)) next.get(id).at = at;', replace: '', expect: 'wiederhergestellt ist neuer als das Löschen' },
  'Uhr geht nach: nur dreimal dieselbe': { file, find: 'const later = previous => changedAt(previous, now)', replace: 'const later = previous => Math.max(now, Math.min(previous + 1, 101))', expect: 'dreimal geändert, jedes Mal neuer' },
  'Uhr geht nach: Vermerk in deleted vergessen': { file, find: 'latestOf(previous, b ? 0 : gone.get(e.id))', replace: 'latestOf(previous)', expect: 'neu angelegt mit derselben Kennung' },
  'unlesbarer Zeitpunkt bleibt': { file, find: '...times.filter(Number.isFinite)', replace: '...times', expect: 'unlesbarer Zeitpunkt davor' },
  'Methoden von backup fehlen': { file: report, find: 'syncViews = (sync,', replace: 'const unused = (sync,', expect: 'AD.createSync' },
  'Name der App fehlt': { file, find: 'app = document.title, ...options', replace: "app = '', ...options", expect: 'Name der App' },
  'subLabel wirkt nicht': { file: report, find: 'const keyText = key => subLabel ?', replace: 'const keyText = key => false ?', expect: 'die Einstellungen wirken im Bericht' },
  'ohne quicklook bricht es ab': { file: report, find: 'if (!reportViewer) {', replace: 'if (false) {', expect: 'Bericht ohne quicklook' },
};
