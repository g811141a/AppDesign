// AppDesign · Prüfung von werkzeug/mutation.mjs, dem Lauf mit Stryker (Zentralkern-Architektur 15.11, Umsetzungsplan Schritt 1.3, APD-149/MU-1 bis APD-149/MU-6)
// Geprüft wird an einem kleinen Beispiel in einem Ordner auf Zeit, nicht am echten Code: Der braucht rund eine Minute (node werkzeug/mutation.mjs).
// Aufruf: node tests/mutation.mjs (braucht kein Playwright, beim ersten Mal Netz für Stryker). Gegenproben, müssen rot werden:
//   --gegenprobe survived   ein unbemerkter Fehler gilt als grün · --gegenprobe stale   veraltete Einträge in harmless fallen nicht auf
//   --gegenprobe reach   eingebaute Fehler kommen in einem Kontext von node:vm nicht an · --gegenprobe files   nicht eingetragene Dateien fallen nicht auf
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const at = process.argv.indexOf('--gegenprobe'), broken = at >= 0 ? process.argv[at + 1] : null, began = Date.now();
const root = fileURLToPath(new URL('../', import.meta.url)), dir = mkdtempSync(join(tmpdir(), 'mutation-test-')), errors = [], check = (ok, text) => { if (!ok) errors.push(text); };
process.on('exit', () => rmSync(dir, { recursive: true, force: true }));
const WEAKER = { survived: ['for (const m of open) red.push(', 'for (const m of []) red.push('], stale: ['if (hits.length === 1) known.add(hits[0]);', 'if (hits.length < 2) hits.forEach(h => known.add(h));'],
  reach: ["Object.defineProperty(context, '__stryker__'", "Object.defineProperty({}, '__stryker__'"], files: ['if (!known.includes(f)) errors.push(', 'if (false) errors.push('] };
let tool = readFileSync(`${root}werkzeug/mutation.mjs`, 'utf8');
if (broken) { const [from, to] = WEAKER[broken] ?? []; if (!from || !tool.includes(from)) { console.error(`✗ mutation: Gegenprobe ‚${broken}‘ gibt es nicht oder sie passt nicht mehr`); process.exit(2); } tool = tool.replace(from, () => to); }
writeFileSync(join(dir, 'mutation.mjs'), tool); writeFileSync(join(dir, 'external.mjs'), readFileSync(`${root}werkzeug/external.mjs`));

// Das Beispiel: höchstens max. Bei n gleich max ist es gleichgültig, welcher der beiden gilt, dieser eine Fehler ist also harmlos
const CODE = '// Beispiel\nconst limit = (n, max) => n > max ? max : n;\n', EQUAL = { part: 'limit', old: 'n > max', new: 'n >= max', reason: 'bei Gleichstand sind beide Werte gleich' };
const CASES = { full: '[[1, 5, 1], [9, 5, 5]]', weak: '[[9, 5, 5]]', wrong: '[[1, 5, 2]]' };   // weak: abgeschwächt, der Wert unter der Grenze wird nicht mehr geprüft
const test = cases => `import vm from 'node:vm'; import { readFileSync } from 'node:fs';
const c = vm.createContext({}), limit = vm.runInContext(readFileSync('limit.js', 'utf8') + '\\nlimit', c);
if (process.argv[2] !== '--file' || process.argv[3] !== 'limit.js') process.exit(1);
for (const [n, max, want] of ${CASES[cases]}) if (limit(n, max) !== want) process.exit(1);
`;
function sample(name, { cases = 'full', harmless = [EQUAL], extra = {}, parts = ['limit'] } = {}) {
  const home = join(dir, name), code = join(home, 'code'); mkdirSync(code, { recursive: true });
  for (const [f, text] of Object.entries({ 'limit.js': CODE, 'test.mjs': test(cases), ...extra })) writeFileSync(join(code, f), text);
  writeFileSync(join(home, 'list.json'), JSON.stringify({ groups: [{ folder: 'code', test: 'test.mjs', parts, without: {} }], harmless })); return home;
}
const run = (home, args = [], env = {}) => new Promise(done => {
  const p = spawn(process.execPath, [join(dir, 'mutation.mjs'), ...args, '--config', join(home, 'list.json')], { cwd: home, env: { ...process.env, TMPDIR: join(home, 'temp'), ...env } }); let text = '';
  for (const s of [p.stdout, p.stderr]) s.on('data', d => { text += d; }); p.on('close', code => done({ code, text }));
});
const expect = (id, what, r, code, ...texts) => check(r.code === code && texts.every(t => r.text.includes(t)), `${id} ${what}: Rückgabewert ${r.code}, erwartet ${code}${texts.length ? ` mit ${texts.map(t => `‚${t}‘`).join(', ')}` : ''}: ${r.text.slice(0, 700)}`);
const CASE = [
  // MU-1 gute Prüfung: grün, die Zahlen stimmen, nichts bleibt liegen
  async () => {
    const home = sample('good'); mkdirSync(join(home, 'temp')); const r = await run(home);
    expect('APD-149/MU-1', 'eine gute Prüfung', r, 0, '✓ limit: 5 eingebaut, 4 bemerkt, 0 unbemerkt, 0 Zeitüberschreitung, 1 bekannt harmlos');
    check(String(readdirSync(home).sort()) === 'code,list.json,temp' && String(readdirSync(join(home, 'code')).sort()) === 'limit.js,test.mjs' && !readdirSync(join(home, 'temp')).some(f => f.startsWith('mutation-')), `APD-149/MU-1 es bleibt etwas liegen: ${readdirSync(home, { recursive: true }).join(', ')}`);
    check(readFileSync(join(home, 'code', 'limit.js'), 'utf8') === CODE, 'APD-149/MU-1 der Code ist verändert');
  },
  // MU-2 abgeschwächte Prüfung: rot, nennt Datei, Zeile, alt und neu
  async () => expect('APD-149/MU-2', 'eine abgeschwächte Prüfung', await run(sample('weak', { cases: 'weak' })), 1, '1 unbemerkt', 'unbemerkt limit.js:2  alt: n > max  neu: true'),
  // MU-3 harmless: ohne Eintrag rot, ein veralteter oder ungenauer Eintrag rot
  async () => expect('APD-149/MU-3', 'ein unbemerkter Fehler ohne Eintrag', await run(sample('open', { harmless: [] })), 1, 'neu: n >= max'),
  async () => expect('APD-149/MU-3', 'ein veralteter Eintrag', await run(sample('stale', { harmless: [EQUAL, { ...EQUAL, new: 'n < max' }] })), 1, '0 unbemerkt', '‚n > max‘ → ‚n < max‘ gibt es nicht mehr oder wird bemerkt'),
  // MU-4 schon ohne eingebauten Fehler rot
  async () => expect('APD-149/MU-4', 'eine Prüfung, die schon vorher rot ist', await run(sample('wrong', { cases: 'wrong' })), 1, 'nicht geprüft', 'ohne eingebauten Fehler grün'),
  // MU-5 Dateien und Teile, die nicht zur Liste passen; ein Eintrag ohne Grund
  async () => {
    expect('APD-149/MU-5', 'eine neue Datei', await run(sample('added', { extra: { 'neu.js': '1;\n' } })), 1, 'code/neu.js steht nicht in');
    expect('APD-149/MU-5', 'eine umgezogene Datei', await run(sample('moved', { parts: ['limit', 'weg'] })), 1, 'code/weg.js gibt es nicht mehr');
    expect('APD-149/MU-5', 'ein unbekannter Teil', await run(sample('unknown'), ['nix']), 1, 'Teil ‚nix‘ gibt es nicht');
    expect('APD-149/MU-5', 'ein Eintrag ohne Grund', await run(sample('reason', { harmless: [{ ...EQUAL, reason: '' }] })), 1, 'ohne Grund');
  },
  // MU-6 ohne Stryker nie grün: leerer Ordner für Werkzeuge, kein Zugriff aufs Netz
  async () => expect('APD-149/MU-6', 'ohne Stryker', await run(sample('none'), [], { APPDESIGN_TOOLS: join(dir, 'none'), npm_config_offline: 'true', npm_config_cache: join(dir, 'cache') }), 1, 'lässt sich nicht einrichten'),
];
for (const name of ['weak', 'open', 'stale', 'wrong', 'added', 'moved', 'unknown', 'reason', 'none']) mkdirSync(join(dir, name, 'temp'), { recursive: true });
await CASE.shift()();   // zuerst allein: richtet Stryker ein, falls es fehlt
await Promise.all([1, 2].map(async () => { for (let next; (next = CASE.shift());) await next(); }));
for (const f of ['.stryker-tmp', 'reports', 'stryker.log', 'node_modules', 'package.json']) check(!existsSync(root + f), `APD-149/MU-1 ${f} liegt im Repo`);

if (errors.length) { console.error(errors.map(e => `✗ mutation: ${e}`).join('\n')); process.exit(1); }
console.log(`✓ mutation: Eine abgeschwächte Prüfung, ein unbemerkter Fehler, veraltete Einträge und neue Dateien fallen auf, ohne Stryker ist nichts grün (APD-149/MU-1 bis MU-6, ${((Date.now() - began) / 1000).toFixed(0)} s)`);
