// AppDesign · tests/generated.mjs – Zusammenführen mit ausgedachten Fällen (fast-check): Was muss für alle Stände gelten? 20.000 Fälle je Regel, rund 2 Sekunden (Zentralkern-Architektur 11.3 und 15.11, APD-149)
//   node tests/generated.mjs                   prüft v6/base/merge.js, die festen Fälle dazu stehen in v6/base/test.mjs
//   node tests/generated.mjs --gegenprobe      baut je Regel einen Fehler ein, der genau dort rot werden muss
// Dazu vergleicht es merge.js mit dem Zusammenführen, das heute gilt (v6/ports/sync/port.js): alle Paare aus 17 Werten und 3 Zeitpunkten, erlaubt sind nur die Unterschiede in KNOWN
// Und es prüft das Backup einer App mit Beschreibung (v6/flow/backupfile.js): hin und zurück übersetzt, zwischen zwei Geräten abgeglichen, zweimal geladen. Feste Fälle dazu in v6/flow/test.mjs
// Meldet es einen Fehler, nennt es den kleinsten Fall und die Zahl (seed), mit der er wiederkommt. fast-check kommt über tools/external.mjs in fester Version, ohne das Werkzeug ist die Prüfung rot
import { readFileSync } from 'node:fs'; import vm from 'node:vm'; import { fileURLToPath, pathToFileURL } from 'node:url'; import { isDeepStrictEqual as equal } from 'node:util';
import { npmPackages } from '../tools/external.mjs'; import { create as createSyncPort } from '../v6/ports/sync/memory.mjs';
const fc = await import(pathToFileURL(npmPackages('fast-check-5.0.1', ['fast-check@5.0.1', 'pure-rand@8.4.2']).resolve('fast-check'))), source = readFileSync(fileURLToPath(new URL('../v6/base/merge.js', import.meta.url)), 'utf8');
const TWICE = 'zweimal abgleichen ändert nichts mehr', SAME = 'beide Geräte haben danach dasselbe', THREE = 'bei drei Geräten zählt die Reihenfolge nicht';
const BUGS = { [TWICE]: ['at[field] = time(from);', 'at[field] = time(from) + 1;'], [SAME]: ['time(mine) === time(theirs) && there', 'false && there'], [THREE]: ['time(theirs) > time(mine) ?', 'time(theirs) > time(mine) + 1 ?'] };

async function run(code) {
  const merge = vm.runInThisContext(`(() => { ${code}\nreturn merge; })()`), pick = (d, i) => Object.fromEntries(Object.entries(d).filter(([, v]) => v[i] !== undefined).map(([k, v]) => [k, v[i]]));   // undefined: geleert, der Zeitpunkt ist da, das Feld fehlt
  const side = fc.dictionary(fc.constantFrom('a', 'b', 'c'), fc.tuple(fc.constantFrom(undefined, '', null, false, 0, 1, 9, 10, 'x', '!', ['x'], []), fc.integer({ min: 1, max: 4 }))).map(d => ({ values: pick(d, 0), at: pick(d, 1) }));
  const both = (a, b) => { const { values, at } = merge(a, b); return { values, at }; };
  // fehlt, '', null, false und [] sind alle leer: welches davon bleibt, ist gleichgültig
  const plain = s => ({ at: s.at, values: Object.fromEntries(Object.entries(s.values).filter(([, value]) => !empty({ value }))) }), found = {};
  const rule = async (name, sides, holds) => { try { await fc.assert(fc.property(...sides, holds), { numRuns: 20000 }); found[name] = null; } catch (e) { found[name] = e.message.split('\n').filter(l => /seed|Counterexample/.test(l)).join(' ') || e.message; } };
  await rule(TWICE, [side, side], (a, b) => equal(both(both(a, b), b), both(a, b)));
  await rule(SAME, [side, side], (a, b) => equal(plain(both(a, b)), plain(both(b, a))));
  await rule(THREE, [side, side, side], (a, b, c) => equal(plain(both(both(a, b), c)), plain(both(both(c, b), a))));
  return found;
}
// Heute gilt sync, merge.js kommt mit der Datenbank (Umsetzungsplan 2.4 und 4.2). Bis dahin darf kein Unterschied dazukommen, und ein erledigter muss hier heraus.
// Je Feld: here und there haben value (undefined = fehlt) und at, empty nach sync ('', null, [], false oder fehlt)
const KNOWN = {
  'gleicher Zeitpunkt, beide ausgefüllt: sync behält den Wert hier, die Geräte bleiben verschieden': (a, b) => a.at && a.at === b.at && !empty(a) && !empty(b),
};
const empty = ({ value: v }) => v === undefined || v === null || v === '' || v === false || Array.isArray(v) && !v.length;
function compare(code) {
  const merge = vm.runInThisContext(`(() => { ${code}\nreturn merge; })()`), sync = createSyncPort().create({ list: 'items', sub: 'days' }), seen = new Set(), found = [], text = JSON.stringify;
  const fields = ['', null, false, 0, 1, 9, 10, true, 'x', '!', [], ['x'], ['y', 'x'], {}, { a: 1, b: 2 }, { b: 2, a: 1 }, undefined].flatMap(value => [0, 1, 2].map(at => ({ value, at })));
  const plain = f => ({ values: f.value === undefined ? {} : { f: f.value }, at: f.at ? { f: f.at } : {} }), entry = f => { const { values, at } = plain(f); return { items: [structuredClone({ id: '1', ...values, metaAt: at })], deleted: [] }; };
  for (const a of fields) for (const b of fields) {
    const [now] = sync.merge(entry(a), entry(b)).data.items, next = merge(plain(a), plain(b)), same = text([now.f, now.metaAt.f || 0]) === text([next.values.f, next.at.f || 0]); if (same) continue;
    const reason = Object.keys(KNOWN).find(k => KNOWN[k](a, b)); if (reason) seen.add(reason); else found.push(`${text(a)} und ${text(b)}: sync ${text(now.f)}, merge.js ${text(next.values.f)}`);
  }
  for (const k of Object.keys(KNOWN)) if (!seen.has(k)) found.push(`kein Unterschied mehr: ${k}`);
  return { count: fields.length ** 2, found };
}
let red = 0; const report = (ok, text) => { if (!ok) red++; console.log(`${ok ? '✓' : '✗'} ${text}`); };
if (process.argv.includes('--gegenprobe')) for (const [name, [from, to]] of Object.entries(BUGS)) {
  if (source.split(from).length !== 2) { report(false, `${name}: Stelle der Gegenprobe fehlt`); continue; }
  const found = (await run(source.replace(from, () => to)))[name]; report(found, `Gegenprobe ‚${name}‘ ${found ? `wird rot: ${found.trim().slice(0, 160)}` : 'bleibt unbemerkt'}`);
} else for (const [name, found] of Object.entries(await run(source))) report(!found, found ? `${name}: ${found}` : name);
const COMPARE = 'merge.js und sync unterscheiden sich nur wie in KNOWN beschrieben';
if (process.argv.includes('--gegenprobe')) for (const [what, from, to] of [['neuer Unterschied', 'time(theirs) > time(mine) ?', 'time(theirs) >= time(mine) + 2 ?'], ['geleertes Feld kommt zurück', 'time(theirs) > time(mine) ?', 'time(theirs) > time(mine) || !(field in mine.values) ?'], ['Zeitpunkt geht verloren', ', ...Object.keys(side.at)', ''],
  ['false ist ein Wert', 'v === false || ', ''], ['ohne Zeitpunkte bleibt leer', ' && (time(mine) || !here)', ' && time(mine)'], ['erledigter Unterschied', ' && (time(mine) || !here)', ' && !here']]) {
  if (source.split(from).length !== 2) { report(false, `${what}: Stelle der Gegenprobe fehlt`); continue; }
  const { found } = compare(source.replace(from, () => to)); report(found.length, `Gegenprobe ‚${what}‘ ${found.length ? `wird rot: ${found.at(-1).slice(0, 160)}` : 'bleibt unbemerkt'}`);
} else { const { count, found } = compare(source); report(!found.length, `${COMPARE}, ${count} Paare${found.slice(0, 8).map(f => `\n    ${f}`).join('')}`); }
// Backup: ganze Stände zweier Geräte, mit Untereinträgen, Geleertem, Gelöschtem, Unbekanntem und Feldern ohne Zeitpunkt
const BACK = 'Backup hin und zurück übersetzt ist genau dasselbe', CLEAN = 'die eigene Datei besteht die Prüfung', TWO = 'in beide Richtungen abgeglichen haben zwei Geräte denselben Stand', AGAIN = 'zweimal laden ändert nichts mehr', TRUE = 'der Bericht nennt genau, was sich geändert hat', PAST = 'überholte Vermerke bewirken nichts', SPACE = 'Ersetzen macht aus jedem Stand genau den des Backups', DEVICE = 'das Gerät der letzten Änderung entscheidet nie etwas';
const BACKUP_BUGS = { [BACK]: ["? `/${key}` : key", "? key : key"], [CLEAN]: ['changedAt: lastChange(at),', "changedAt: 'x',"], [TWO]: ["at: { '#deleted': end + 1 } }", "at: { '#deleted': end } }"], [AGAIN]: ['let change = there ??', 'let change = (there && { ...there, at: Object.fromEntries(Object.entries(there.at).map(([k, t]) => [k, Math.max(t, lastChange(old?.at ?? {}) + 1)])) }) ??'], [TRUE]: ['gone ?? at[path + k] ?? 0, cleared', 'gone ?? at[k] ?? 0, cleared'], [PAST]: ['if (next.entry) continue;', ''], [SPACE]: ["...Object.fromEntries(Object.entries(deleted).map(([id, at]) => [id, { deleted: at }]))", ''], [DEVICE]: ["k !== 'changedOn' && ", ''] };
async function runBackup(code) {
  const text = f => readFileSync(fileURLToPath(new URL(`../v6/${f}`, import.meta.url)), 'utf8'), LIST = { app: 'probe', format: 1, list: 'entries' }, found = {};
  const { toBackup, fromBackup, moreChecks, mergeBackup, allChanges, mergeEntry, checkData, toEntry, binOf, lastChange } = vm.runInThisContext(`(() => { ${['base/days.js', 'base/merge.js', 'base/checkdata.js', 'ports/sync/port.js', 'flow/entry.js', 'flow/format.js', 'flow/data.js'].map(text).join('\n')}\n${code}\nreturn { toBackup, fromBackup, moreChecks, mergeBackup, allChanges, mergeEntry, checkData, toEntry, binOf, lastChange }; })()`);
  const time = fc.integer({ min: 1, max: 6 }), value = fc.constantFrom('', null, false, 0, 1, 'x', '!', ['x'], [], { a: 1 }), none = Symbol('fehlt');
  const sides = all => ({ values: Object.fromEntries(Object.entries(all).filter(([, [v]]) => v !== none)), at: Object.fromEntries(Object.entries(all).filter(([, [, t]]) => t !== none)) }), clean = ({ values, at }) => ({ values: Object.fromEntries(Object.entries(values).map(([k, [v]]) => [k, v])), at: Object.fromEntries(Object.entries(at).map(([k, [, t]]) => [k, t])) });
  const field = fc.tuple(fc.oneof({ weight: 5, arbitrary: value }, fc.constant(none)), fc.oneof({ weight: 9, arbitrary: time }, fc.constant(none))).filter(([v, t]) => v !== none || t !== none), flag = fc.tuple(fc.constantFrom(true, none), time), place = fc.tuple(fc.integer({ min: 0, max: 3 }), time);
  const item = id => fc.record({ [`items/${id}/`]: flag, [`items/${id}/#`]: place, [`items/${id}/title`]: field, [`items/${id}/id`]: field }, { requiredKeys: [] });
  const bin = fc.option(fc.tuple(fc.integer({ min: 1, max: 6 }), fc.constantFrom('iPad', 'iPhone'), fc.boolean(), time), { nil: null });
  const record = fc.tuple(fc.dictionary(fc.constantFrom('title', 'note', '', 'metaAt', 'items', '/id', 'new/part/', 'items/'), field, { maxKeys: 4 }), item('i'), item('k/l'), bin, fc.option(fc.tuple(fc.constantFrom('iPad', 'iPhone', 5), fc.oneof({ weight: 1, arbitrary: time }, { weight: 3, arbitrary: fc.constant(0) })), { nil: null })).map(([top, i, k, b, device]) => {
    const { values, at } = clean(sides({ ...top, ...i, ...k })); if (device) { values['#on'] = device[0]; at['#on'] = device[1] || lastChange(at); } if (!b) return { values, at }; const [when, on, latest, t] = b; return { values: { ...values, '#deleted': { at: when, on } }, at: { ...at, '#deleted': latest ? Math.max(t, lastChange(at)) : t } };
  });
  // je Kennung: Eintrag, endgültig gelöscht, Frist um oder nichts
  const one = fc.oneof({ weight: 5, arbitrary: record.map(r => ({ r })) }, time.map(t => ({ t })), time.map(t => ({ t, expired: true })), fc.constant({})), own = fc.dictionary(fc.constantFrom('a.b', 'c.d'), fc.tuple(value, time));
  const state = fc.tuple(one, one, fc.option(own, { nil: null }), fc.option(own, { nil: null })).map(([a, b, settings, future]) => {
    const all = Object.entries({ a, b }), over = all.filter(([, x]) => x.expired).map(([id, x]) => [id, x.t]), entries = Object.fromEntries(all.filter(([, x]) => x.r).map(([id, x]) => [id, x.r]));
    if (settings) entries['#settings'] = clean(sides(settings)); if (over.length) entries['#expired'] = { values: Object.fromEntries(over.map(([id]) => [id, true])), at: Object.fromEntries(over) }; if (future) entries['#new'] = clean(sides(future));
    return { entries, deleted: Object.fromEntries(all.filter(([, x]) => x.t).map(([id, x]) => [id, x.t])) };
  });
  const send = s => JSON.parse(JSON.stringify(toBackup(s, LIST))), read = s => fromBackup(send(s), LIST), options = { left: at => at - 3, now: () => 7, hasItems: true }, compare = (a, b) => mergeBackup(a, read(b), options);
  const apply = (s, changes) => { const entries = { ...s.entries }, deleted = { ...s.deleted }; for (const [id, c] of Object.entries(changes)) { const next = mergeEntry(entries[id] ?? null, deleted[id] ?? 0, c); if (next.gone) deleted[id] = next.gone; if (next.entry) entries[id] = next.entry; else delete entries[id]; } return { entries, deleted }; }, load = (a, b) => apply(a, compare(a, b).changes);
  // Gleichgültig ist nur, welches Leere dasteht und ob ein fehlender Zeitpunkt 0 heißt
  const noDevice = s => ({ ...s, entries: Object.fromEntries(Object.entries(s.entries).map(([id, { values: { '#on': _, ...values }, at: { '#on': __, ...at } }]) => [id, { values, at }])) });
  const plain = s => { const { entries, deleted } = noDevice(read(s)); return { deleted, entries: Object.fromEntries(Object.entries(entries).map(([id, r]) => [id, { values: Object.fromEntries(Object.entries(r.values).filter(([, v]) => !empty({ value: v }))), at: Object.fromEntries(Object.entries(r.at).filter(([, t]) => t)) }])) }; };
  const seen = s => Object.fromEntries(Object.entries(s.entries).filter(([id, r]) => !id.startsWith('#') && !binOf(r)).map(([id, r]) => { const { changedAt, changedOn, items, ...fields } = toEntry(id, r, true), filledOnly = o => Object.entries(o).filter(([, v]) => !empty({ value: v })).sort(([a], [b]) => a < b ? -1 : 1); return [id, [filledOnly(fields), items.map(i => filledOnly(i))]]; }));
  const rule = async (name, args, holds) => { try { await fc.assert(fc.property(...args, holds), { numRuns: 10000 }); found[name] = null; } catch (e) { found[name] = e.message.split('\n').filter(l => /seed|Counterexample/.test(l)).join(' ') || e.message; } };
  await rule(BACK, [state], s => equal(read(s), s));
  await rule(CLEAN, [state], s => { const { error, problems } = checkData(JSON.stringify(toBackup(s, LIST)), { list: 'entries', sub: 'items', recentlyDeleted: 'recentlyDeleted', now: 7, more: moreChecks('probe', { format: 1, fields: {} }, 'entries') }); return !error && !problems.length; });
  // War dort nur die Frist um, beginnt sie hier neu, das braucht ein drittes Mal. Sonst reicht einmal hin und einmal her. Was hier noch in ‚Zuletzt gelöscht‘ liegt und dort schon abgelaufen ist,
  // läuft auch hier von selbst ab: Das ist der einzige Unterschied, der bleiben darf
  const settled = (s, other, first) => { const over = Object.keys(s.entries).filter(id => binOf(s.entries[id]) && first.entries[id] && binOf(first.entries[id]) && other.deleted[id] && !other.entries[id]); return plain({ ...s, entries: Object.fromEntries(Object.entries(s.entries).filter(([id]) => !over.includes(id))), deleted: { ...s.deleted, ...Object.fromEntries(over.map(id => [id, other.deleted[id]])) } }); };
  await rule(TWO, [state, state], (a, b) => { const expired = a.entries['#expired'] || b.entries['#expired']; let x = load(a, b); const y = load(b, x); if (expired) x = load(x, y); const drop = s => ({ ...s, entries: Object.fromEntries(Object.entries(s.entries).filter(([id]) => id !== '#expired')) }); return expired ? equal(drop(settled(x, y, a)), drop(settled(y, x, b))) : equal(plain(x), plain(y)); });
  await rule(AGAIN, [state, state], (a, b) => { const x = load(a, b), { stats } = compare(x, b); return equal(load(x, b), x) && !stats.updated.length && !stats.added.length && !stats.removed.length; });
  await rule(TRUE, [state, state], (a, b) => {
    const { stats } = compare(a, b), x = load(a, b), [before, after] = [seen(a), seen(x)], ids = Object.keys({ ...before, ...after }), differ = ids.filter(id => before[id] && after[id] && !equal(before[id], after[id])).length;
    const placed = (r, { at }) => Object.entries(r.at).some(([k, t]) => /^items\/.*\/#?$/.test(k) && t === at) || !at;   // umgestellt
    const at = Object.values(x.entries).every(Boolean) && stats.updated.flatMap(u => u.rows.flatMap(r => r.fields.map(f => [r.key, f]))).every(([key, f]) => Object.entries(x.entries).some(([id, r]) => !id.startsWith('#') && (f.k === '#' ? placed(r, f) : [key === null ? f.k : `items/${key}/${f.k.slice(6)}`, ...key === null ? [] : [`items/${key}/`]].some(path => (r.at[path] ?? 0) === f.at))));
    return at && stats.updated.length === differ && stats.added.length === ids.filter(id => !before[id]).length && stats.removed.length === ids.filter(id => !after[id]).length && stats.same === ids.filter(id => before[id] && after[id]).length - differ;
  });
  await rule(DEVICE, [state, state], (a, b) => {
    const result = (x, y) => { const { changes, stats } = compare(x, y); return [Object.keys(changes), noDevice(load(x, y)), JSON.parse(JSON.stringify(stats, (k, v) => k === 'on' ? undefined : v))]; }; return equal(result(a, b), result(noDevice(a), noDevice(b)));
  });
  await rule(PAST, [state, state, time], (a, b, t) => { const old = s => ({ ...s, deleted: { ...Object.fromEntries(Object.entries(s.entries).filter(([id, r]) => !id.startsWith('#') && lastChange(r.at) > t).map(([id]) => [id, t])), ...s.deleted } }), withNote = s => { const d = send(s); for (const [id, at] of Object.entries(old(s).deleted)) if (s.entries[id] && !d.deleted.some(x => x.id === id)) d.deleted.push({ id, at }); return fromBackup(d, LIST); }; return equal(plain(load(old(a), b)), plain(load(a, b))) && equal(withNote(b), read(b)); });
  await rule(SPACE, [state], s => { const all = allChanges(read(s)); return equal({ entries: Object.fromEntries(Object.entries(all).filter(([, c]) => !c.deleted)), deleted: Object.fromEntries(Object.entries(all).filter(([, c]) => c.deleted).map(([id, c]) => [id, c.deleted])) }, s); });
  return found;
}
{
  const path = fileURLToPath(new URL('../v6/flow/backupfile.js', import.meta.url)), code = readFileSync(path, 'utf8');
  if (process.argv.includes('--gegenprobe')) for (const [name, [from, to]] of Object.entries(BACKUP_BUGS)) {
    if (code.split(from).length !== 2) { report(false, `${name}: Stelle der Gegenprobe fehlt`); continue; }
    const found = (await runBackup(code.replace(from, () => to)))[name]; report(found, `Gegenprobe ‚${name}‘ ${found ? `wird rot: ${found.trim().slice(0, 160)}` : 'bleibt unbemerkt'}`);
  } else for (const [name, found] of Object.entries(await runBackup(code))) report(!found, found ? `${name}: ${found.slice(0, 1500)}` : name);
}
process.exitCode = red ? 1 : 0;
