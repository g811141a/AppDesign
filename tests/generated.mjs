// AppDesign · tests/generated.mjs – Zusammenführen mit ausgedachten Fällen (fast-check): Was muss für alle Stände gelten? 20.000 Fälle je Regel, rund 2 Sekunden (Zentralkern-Architektur 11.3 und 15.11, APD-149)
//   node tests/generated.mjs                   prüft v6/base/merge.js, die festen Fälle dazu stehen in v6/base/test.mjs
//   node tests/generated.mjs --gegenprobe      baut je Regel einen Fehler ein, der genau dort rot werden muss
// Dazu vergleicht es merge.js mit dem Zusammenführen, das heute gilt (v6/ports/sync/port.js): alle Paare aus 17 Werten und 3 Zeitpunkten, erlaubt sind nur die Unterschiede in KNOWN
// Meldet es einen Fehler, nennt es den kleinsten Fall und die Zahl (seed), mit der er wiederkommt. fast-check kommt über tools/external.mjs in fester Version, ohne das Werkzeug ist die Prüfung rot
import { readFileSync } from 'node:fs'; import vm from 'node:vm'; import { fileURLToPath, pathToFileURL } from 'node:url'; import { isDeepStrictEqual as equal } from 'node:util';
import { npmPackages } from '../tools/external.mjs'; import { create as createSyncPort } from '../v6/ports/sync/memory.mjs';
const fc = await import(pathToFileURL(npmPackages('fast-check-5.0.1', ['fast-check@5.0.1', 'pure-rand@8.4.2']).resolve('fast-check'))), source = readFileSync(fileURLToPath(new URL('../v6/base/merge.js', import.meta.url)), 'utf8');
const TWICE = 'zweimal abgleichen ändert nichts mehr', SAME = 'beide Geräte haben danach dasselbe', THREE = 'bei drei Geräten zählt die Reihenfolge nicht';
const BUGS = { [TWICE]: ['at[field] = time(from);', 'at[field] = time(from) + 1;'], [SAME]: ['time(mine) && time(mine) === time(theirs) &&', 'false &&'], [THREE]: ['time(theirs) > time(mine) ||', 'time(theirs) > time(mine) + 1 ||'] };

async function run(code) {
  const merge = vm.runInThisContext(`(() => { ${code}\nreturn merge; })()`), pick = (d, i) => Object.fromEntries(Object.entries(d).map(([k, v]) => [k, v[i]]));
  const side = fc.dictionary(fc.constantFrom('a', 'b', 'c'), fc.tuple(fc.constantFrom('', null, 0, 1, 9, 10, 'x', '!', ['x'], []), fc.integer({ min: 1, max: 4 }))).map(d => ({ values: pick(d, 0), at: pick(d, 1) }));
  const both = (a, b) => { const { values, at } = merge(a, b); return { values, at }; };
  // null, '' und [] sind alle leer: welches davon bleibt, ist gleichgültig
  const plain = s => ({ at: s.at, values: Object.fromEntries(Object.entries(s.values).map(([k, v]) => [k, v === null || v.length === 0 ? '' : v])) }), found = {};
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
  'gleicher Zeitpunkt, false: für sync leer, für merge.js ein Wert': (a, b) => a.at && a.at === b.at && (a.value === false || b.value === false),
  'ohne Zeitpunkte, hier leer: sync holt den Wert von drüben, merge.js behält leer': (a, b) => !a.at && !b.at && empty(a) && a.value !== undefined && !empty(b),
  'hier geleert (Zeitpunkt ohne Feld): merge.js holt einen älteren Wert zurück': (a, b) => a.value === undefined && a.at > b.at && b.value !== undefined,
  'auf beiden geleert (Zeitpunkt ohne Feld): merge.js vergisst den Zeitpunkt': (a, b) => a.value === undefined && b.value === undefined && (a.at || b.at),
  'hier fehlt das Feld, drüben leer: merge.js legt es leer an': (a, b) => a.value === undefined && a.at === b.at && empty(b) && b.value !== undefined,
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
if (process.argv.includes('--gegenprobe')) for (const [what, from, to] of [['neuer Unterschied', 'time(theirs) > time(mine) ||', 'time(theirs) >= time(mine) + 2 ||'], ['erledigter Unterschied', '|| !(field in mine.values) ?', '|| !(field in mine.values) && time(mine) <= time(theirs) ?']]) {
  if (source.split(from).length !== 2) { report(false, `${what}: Stelle der Gegenprobe fehlt`); continue; }
  const { found } = compare(source.replace(from, () => to)); report(found.length, `Gegenprobe ‚${what}‘ ${found.length ? `wird rot: ${found.at(-1).slice(0, 160)}` : 'bleibt unbemerkt'}`);
} else { const { count, found } = compare(source); report(!found.length, `${COMPARE}, ${count} Paare${found.slice(0, 8).map(f => `\n    ${f}`).join('')}`); }
process.exitCode = red ? 1 : 0;
