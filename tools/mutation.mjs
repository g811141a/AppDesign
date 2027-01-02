// AppDesign · tools/mutation.mjs – baut mit Stryker Fehler in Code ein, der ohne Browser geprüft wird, und nennt jeden, den keine Prüfung bemerkt (Zentralkern-Architektur 15.11, APD-149).
//   node tools/mutation.mjs            alle Teile, zwei nebeneinander
//   node tools/mutation.mjs merge days nur diese Teile
//   dazu --list                           nur die Namen der Teile · --config <Datei>  andere Liste statt tools/mutation.json
// mutation.json: groups nennt je Ordner die Prüfung, die Teile (Dateien ohne .js) und mit Grund die Dateien ohne Lauf (without). Jede .js-Datei des Ordners muss vorkommen.
//   Die Prüfung läuft im Ordner als ‚node <test> --file <teil>.js‘ und muss rot sein, wenn sie zu dieser Datei nichts prüft.
//   MUTATION_HOME nennt ihr den Ordner im Repo, falls sie Dateien von daneben liest.
//   harmless: Änderungen, die nichts bewirken, mit Grund. after ist der Text direkt davor, nötig, wenn dieselbe Änderung im Teil mehrmals unbemerkt bleibt.
// Rot: ein unbemerkter Fehler, der nicht in harmless steht, und ein Eintrag dort, den es nicht mehr gibt. Gearbeitet wird nur in einer Kopie im Ordner für Dateien auf Zeit.
// Prüfung mit Gegenproben: node tests/mutation.mjs
import { spawn } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { npmPackages } from './external.mjs';

const STRYKER = '10.2.0', BEFORE = '2026-12-25', PARALLEL = 2;
const argv = process.argv.slice(2), at = argv.indexOf('--config'), config = resolve(at >= 0 ? argv.splice(at, 2)[1] : fileURLToPath(new URL('mutation.json', import.meta.url)));
const stop = text => { console.error(`✗ mutation: ${text}`); process.exit(1); };

// Stryker schaltet einen eingebauten Fehler über die Umgebung ein. In einem eigenen Kontext von node:vm gibt es kein process, dort käme er nie an. Das hier reicht ihn hinein
const PRELOAD = `import vm from 'node:vm';
const id = process.env.__STRYKER_ACTIVE_MUTANT__, { createContext, runInNewContext } = vm;
const pass = context => { if (id !== undefined) Object.defineProperty(context, '__stryker__', { value: { activeMutant: id }, configurable: true }); return context; };
vm.createContext = (context = {}, ...more) => createContext(pass(context), ...more);
vm.runInNewContext = (code, context = {}, ...more) => runInNewContext(code, pass(context), ...more);
`;

const { groups, harmless } = JSON.parse(readFileSync(config, 'utf8')), errors = [];
const parts = groups.flatMap(g => g.parts.map(name => ({ name, file: `${name}.js`, test: g.test, folder: resolve(dirname(config), g.folder) })));
if (argv.includes('--list')) { console.log(parts.map(p => p.name).join('\n')); process.exit(0); }
for (const name of argv) if (!parts.some(p => p.name === name)) stop(`Teil ‚${name}‘ gibt es nicht. Teile: ${parts.map(p => p.name).join(', ')}`);
for (const g of groups) {
  const folder = resolve(dirname(config), g.folder), there = existsSync(folder) ? readdirSync(folder).filter(f => f.endsWith('.js')) : [], known = [...g.parts.map(p => `${p}.js`), ...Object.keys(g.without)];
  for (const f of there) if (!known.includes(f)) errors.push(`${g.folder}/${f} steht nicht in ${config}: unter parts oder mit Grund unter without eintragen`);
  for (const f of known) if (!there.includes(f)) errors.push(`${g.folder}/${f} gibt es nicht mehr: umgezogenen Code in ${config} am neuen Ort eintragen`);
}
for (const h of harmless) { if (!h.reason) errors.push(`${h.part}: ‚${h.old}‘ → ‚${h.new}‘ steht ohne Grund in harmless`); if (!parts.some(p => p.name === h.part)) errors.push(`harmless nennt den Teil ‚${h.part}‘, den es nicht gibt`); }
if (errors.length) stop(errors.join('\n✗ mutation: '));

let program;
try { program = join(dirname(npmPackages(`stryker-${STRYKER}`, [`@stryker-mutator/core@${STRYKER}`], { before: BEFORE }).resolve('@stryker-mutator/core')), '../../bin/stryker.js'); } catch (e) { stop(e.message); }
const temp = mkdtempSync(join(tmpdir(), 'mutation-')), running = new Set();
process.on('exit', () => { for (const p of running) p.kill('SIGKILL'); rmSync(temp, { recursive: true, force: true }); });
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(1));
writeFileSync(join(temp, 'preload.mjs'), PRELOAD);

// Ein Teil: Kopie anlegen, Stryker darin laufen lassen, seinen Bericht lesen
async function run({ name, file, test, folder }) {
  const dir = join(temp, name), copy = join(dir, 'code'), report = join(dir, 'report.json'), began = Date.now();
  mkdirSync(dir); cpSync(folder, copy, { recursive: true });
  writeFileSync(join(dir, 'stryker.json'), JSON.stringify({ testRunner: 'command', commandRunner: { command: `node ${test} --file ${file}` }, plugins: [], checkers: [], mutate: [file], coverageAnalysis: 'off', concurrency: 1,
    reporters: ['json'], jsonReporter: { fileName: report }, tempDirName: join(dir, 'sandbox'), symlinkNodeModules: false, allowConsoleColors: false }));
  const NODE_OPTIONS = `${process.env.NODE_OPTIONS ?? ''} --import=${pathToFileURL(join(temp, 'preload.mjs'))}`.trim();   // gilt auch für Programme, die eine Prüfung startet
  const { code, text } = await new Promise(done => {
    const p = spawn(process.execPath, [program, 'run', join(dir, 'stryker.json')], { cwd: copy, env: { ...process.env, NODE_OPTIONS, MUTATION_HOME: folder } }); let text = ''; running.add(p);
    for (const s of [p.stdout, p.stderr]) s.on('data', d => { text += d; });
    p.on('error', e => { text += e.message; }); p.on('close', code => { running.delete(p); done({ code, text }); });
  });
  if (code !== 0 || !existsSync(report)) return { name, red: [`Stryker ist nicht durchgelaufen, zuerst muss die Prüfung ohne eingebauten Fehler grün sein: ${text.trim().slice(-600)}`] };
  const { mutants, source } = Object.values(JSON.parse(readFileSync(report, 'utf8')).files)[0] ?? { mutants: [], source: '' };
  return { name, ...judge(name, file, mutants, source), seconds: (Date.now() - began) / 1000 };
}

function judge(name, file, mutants, source) {
  const lines = source.split('\n'), offset = ({ line, column }) => lines.slice(0, line - 1).reduce((sum, l) => sum + l.length + 1, 0) + column - 1, short = t => { const s = t.replace(/\s+/g, ' '); return s.length > 160 ? `${s.slice(0, 160)}…` : s; };
  const all = mutants.map(m => ({ status: m.status, line: m.location.start.line, start: offset(m.location.start), old: source.slice(offset(m.location.start), offset(m.location.end)), new: m.replacement }));
  const of = s => all.filter(m => m.status === s), survived = of('Survived'), known = new Set(), red = [];
  for (const h of harmless.filter(h => h.part === name)) {
    const hits = survived.filter(m => m.old === h.old && m.new === h.new && source.slice(0, m.start).endsWith(h.after ?? ''));
    if (hits.length === 1) known.add(hits[0]);
    else red.push(`harmless: ‚${h.after ?? ''}‘ ‚${short(h.old)}‘ → ‚${short(h.new)}‘ ${hits.length ? `passt auf ${hits.length} Stellen, mit after genauer angeben` : 'gibt es nicht mehr oder wird bemerkt, Eintrag streichen'}`);
  }
  const open = survived.filter(m => !known.has(m)), killed = of('Killed').length, timeout = of('Timeout').length, rest = all.length - survived.length - killed - timeout;
  for (const m of open) red.push(`unbemerkt ${file}:${m.line}  alt: ${short(m.old)}  neu: ${short(m.new) || '(nichts)'}`);
  if (rest) red.push(`${rest} eingebaute Fehler sind nicht geprüft`);
  if (!killed) red.push('kein einziger eingebauter Fehler wird bemerkt, vermutlich kommt keiner bei der Prüfung an');
  return { red, count: { all: all.length, killed, open: open.length, timeout, harmless: known.size } };
}

const chosen = parts.filter(p => !argv.length || argv.includes(p.name)), queue = [...chosen], results = [], began = Date.now();
await Promise.all(Array.from({ length: PARALLEL }, async () => {
  for (let p; (p = queue.shift());) {
    const r = await run(p), c = r.count; results.push(r);
    console.log(`${r.red.length ? '✗' : '✓'} ${r.name}: ${c ? `${c.all} eingebaut, ${c.killed} bemerkt, ${c.open} unbemerkt, ${c.timeout} Zeitüberschreitung, ${c.harmless} bekannt harmlos (${r.seconds.toFixed(0)} s)` : 'nicht geprüft'}${r.red.map(t => `\n    ${t}`).join('')}`);
  }
}));
const red = results.filter(r => r.red.length), sum = k => results.reduce((n, r) => n + (r.count?.[k] ?? 0), 0);
console.log(`${red.length ? '✗' : '✓'} mutation: ${results.length} Teile, ${sum('all')} eingebaute Fehler, ${sum('open')} unbemerkt, ${sum('harmless')} bekannt harmlos, ${((Date.now() - began) / 1000).toFixed(0)} s${red.length ? `, rot: ${red.map(r => r.name).join(', ')}` : ''}`);
process.exit(red.length ? 1 : 0);
