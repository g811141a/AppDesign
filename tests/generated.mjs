// AppDesign · tests/generated.mjs – Zusammenführen mit ausgedachten Fällen (fast-check): Was muss für alle Stände gelten? 20.000 Fälle je Regel, rund 2 Sekunden (Zentralkern-Architektur 11.3 und 15.11, APD-149)
//   node tests/generated.mjs                   prüft v6/base/merge.js, die festen Fälle dazu stehen in v6/base/test.mjs
//   node tests/generated.mjs --gegenprobe      baut je Regel einen Fehler ein, der genau dort rot werden muss
// Meldet es einen Fehler, nennt es den kleinsten Fall und die Zahl (seed), mit der er wiederkommt. fast-check kommt über tools/external.mjs in fester Version, ohne das Werkzeug ist die Prüfung rot
import { readFileSync } from 'node:fs'; import vm from 'node:vm'; import { fileURLToPath, pathToFileURL } from 'node:url'; import { isDeepStrictEqual as equal } from 'node:util';
import { npmPackages } from '../tools/external.mjs';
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
let red = 0; const report = (ok, text) => { if (!ok) red++; console.log(`${ok ? '✓' : '✗'} ${text}`); };
if (process.argv.includes('--gegenprobe')) for (const [name, [from, to]] of Object.entries(BUGS)) {
  if (source.split(from).length !== 2) { report(false, `${name}: Stelle der Gegenprobe fehlt`); continue; }
  const found = (await run(source.replace(from, () => to)))[name]; report(found, `Gegenprobe ‚${name}‘ ${found ? `wird rot: ${found.trim().slice(0, 160)}` : 'bleibt unbemerkt'}`);
} else for (const [name, found] of Object.entries(await run(source))) report(!found, found ? `${name}: ${found}` : name);
process.exitCode = red ? 1 : 0;
