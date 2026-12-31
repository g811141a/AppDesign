// Zusammenführen mit ausgedachten Fällen (fast-check): Was muss für alle Stände gelten? 20.000 Fälle je Regel, unter 2 Sekunden
//   node notes/rebuild/code/generated.mjs <Ordner mit node_modules/fast-check>
import { readFileSync } from 'node:fs'; import vm from 'node:vm'; import { createRequire } from 'node:module'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url'; import { isDeepStrictEqual as equal } from 'node:util';
const fc = await import(pathToFileURL(createRequire(resolve(process.argv[2]) + '/').resolve('fast-check')));
const merge = vm.runInThisContext(`(() => { ${readFileSync(new URL('merge.js', import.meta.url), 'utf8')}\nreturn merge; })()`);
const pick = (d, i) => Object.fromEntries(Object.entries(d).map(([k, v]) => [k, v[i]]));
const side = fc.dictionary(fc.constantFrom('a', 'b', 'c'), fc.tuple(fc.constantFrom('', null, 0, 1, 9, 10, 'x', '!', ['x'], []), fc.integer({ min: 1, max: 4 }))).map(d => ({ values: pick(d, 0), at: pick(d, 1) }));
const both = (a, b) => { const { values, at } = merge(a, b); return { values, at }; };
// null, '' und [] sind alle leer: welches davon bleibt, ist gleichgültig
const plain = s => ({ at: s.at, values: Object.fromEntries(Object.entries(s.values).map(([k, v]) => [k, v === null || v.length === 0 ? '' : v])) });
let red = 0;
const rule = async (name, sides, holds) => {
  try { await fc.assert(fc.property(...sides, holds), { numRuns: 20000 }); console.log(`✓ ${name}`); }
  catch (e) { red++; console.log(`✗ ${name}: ${e.message.split('\n').filter(l => /seed|Counterexample/.test(l)).join(' ')}`); }
};
await rule('zweimal abgleichen ändert nichts mehr', [side, side], (a, b) => equal(both(both(a, b), b), both(a, b)));
await rule('beide Geräte haben danach dasselbe', [side, side], (a, b) => equal(plain(both(a, b)), plain(both(b, a))));
await rule('bei drei Geräten zählt die Reihenfolge nicht', [side, side, side], (a, b, c) => equal(plain(both(both(a, b), c)), plain(both(both(c, b), a))));
process.exitCode = red ? 1 : 0;
