// AppDesign · Prüfung von werkzeug/assemble.mjs und der Ordner in v6/ (Umsetzungsplan Schritt 1.1, APD-149/O-1 bis APD-149/O-9)
// Zusammengesetzt sind ui.js, design.css und serviceworker.js Zeichen für Zeichen gleich wie die Fassung in v6/order.json; jede Abweichung in einer Kopie auf Zeit wird rot.
// Aufruf: node tests/assemble.mjs (braucht kein Playwright). Gegenproben, müssen rot werden:
//   --gegenprobe compare   das Werkzeug vergleicht nicht · --gegenprobe list   es meldet keine Datei, die in order.json fehlt · --gegenprobe rest   es meldet kein übriges Stück
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const at = process.argv.indexOf('--gegenprobe'), broken = at >= 0 ? process.argv[at + 1] : null;
const root = fileURLToPath(new URL('../', import.meta.url)), dir = mkdtempSync(join(tmpdir(), 'assemble-')), errors = [], check = (ok, text) => { if (!ok) errors.push(text); };
const read = f => readFileSync(f, 'utf8'), MARK = '/* ===== part ===== */\n', OUTPUTS = ['ui.js', 'design.css', 'serviceworker.js'];
process.on('exit', () => rmSync(dir, { recursive: true, force: true }));

const tool = join(dir, 'assemble.mjs'), WEAKER = { compare: ['if (d) errors.push(d);', ''], list: ['errors.push(`${path} steht nicht in order.json`)', 'void 0'], rest: ['errors.push(`${path}: ${list.length} Stücke, in order.json nur ${n}`)', 'void 0'] };
let code = read(`${root}werkzeug/assemble.mjs`);
if (broken) { const [from, to] = WEAKER[broken] ?? []; if (!from || !code.includes(from)) { console.error(`✗ assemble: Gegenprobe ‚${broken}‘ gibt es nicht oder sie passt nicht mehr`); process.exit(2); } code = code.replace(from, () => to); }
writeFileSync(tool, code);
const run = (base, ...args) => { const r = spawnSync(process.execPath, [tool, '--root', base, ...args], { encoding: 'utf8' }); return { code: r.status, text: r.stdout + r.stderr }; };

// O-1 der Stand im Repo · O-2 --out schreibt dieselben Zeichen
const order = JSON.parse(read(`${root}v6/order.json`)), now = run(root, '--check');
check(now.code === 0, `APD-149/O-1 v6/ ergibt nicht ${order.source}: ${now.text}`);
const written = run(root, '--out', join(dir, 'out'));
check(written.code === 0 && OUTPUTS.every(f => readFileSync(join(dir, 'out', f)).equals(readFileSync(join(root, order.source, f)))), `APD-149/O-2 --out schreibt andere Zeichen: ${written.text}`);

// O-3 bis O-7: ein Fehler in einer Kopie wird gemeldet
let n = 0;
function spoiled(change) {
  const base = join(dir, `copy-${++n}`), v6 = join(base, 'v6'); mkdirSync(join(base, order.source), { recursive: true }); cpSync(`${root}v6`, v6, { recursive: true });
  for (const f of OUTPUTS) cpSync(join(root, order.source, f), join(base, order.source, f));
  const edit = (f, fn) => { const t = read(join(v6, f)), u = fn(t); if (t === u) throw new Error(`Die Prüfung ändert ${f} nicht`); writeFileSync(join(v6, f), u); };
  change({ v6, edit, editOrder: fn => edit('order.json', t => { const o = JSON.parse(t); fn(o.files); return JSON.stringify(o); }) });
  return run(base, '--check');
}
const red = (id, what, change, message) => { const r = spoiled(change); check(r.code === 1 && message.test(r.text), `${id} ${what} wird nicht gemeldet (Rückgabewert ${r.code}): ${r.text.slice(0, 200)}`); };
check(spoiled(() => {}).code === 0, 'APD-149/O-3 die unveränderte Kopie ist nicht grün');
for (const f of ['beans/field/bean.js', 'beans/menu/bean.css', 'beans/serviceworker/bean.js']) red('APD-149/O-3', `ein geändertes Zeichen in ${f}`, ({ edit }) => edit(f, t => t.replace('e', 'E')), new RegExp(`weicht ab Zeile \\d+ ab \\(Stück aus ${f}\\)`));
red('APD-149/O-4', 'ein fehlendes Stück', ({ edit }) => edit('beans/sheet/bean.js', t => t.split(MARK).slice(0, -1).join(MARK)), /beans\/sheet\/bean\.js: Stück \d+ fehlt/);
red('APD-149/O-4', 'eine fehlende Datei', ({ v6 }) => rmSync(join(v6, 'beans/alert/bean.js')), /beans\/alert\/bean\.js steht in order\.json, fehlt aber/);
red('APD-149/O-5', 'eine nicht genannte Datei', ({ v6 }) => writeFileSync(join(v6, 'base/new.js'), '// neu\n'), /base\/new\.js steht nicht in order\.json/);
red('APD-149/O-5', 'ein übriges Stück', ({ edit }) => edit('base/text.js', t => `${t}${MARK}// übrig\n`), /base\/text\.js: 2 Stücke, in order\.json nur 1/);
red('APD-149/O-6', 'eine vertauschte Reihenfolge', ({ editOrder }) => editOrder(o => { const u = o['ui.js']; [u[3], u[4]] = [u[4], u[3]]; }), /ui\.js weicht ab Zeile \d+ ab/);
red('APD-149/O-6', 'ein doppelt genanntes Stück', ({ editOrder }) => editOrder(o => o['design.css'].push('base/tokens.css')), /base\/tokens\.css: Stück \d+ fehlt/);
red('APD-149/O-7', 'eine Ergebnisdatei, die in order.json fehlt', ({ editOrder, v6 }) => { editOrder(o => { delete o['serviceworker.js']; }); rmSync(join(v6, 'beans/serviceworker/bean.js')); }, /serviceworker\.js fehlt in order\.json/);

// O-8 jede Bean der Liste hat einen Ordner mit Code; ihr CSS liegt bei ihr, in base/ nur Regeln für mehrere (shared.css)
const beans = [...read(`${root}README - Designrichtlinie allgemein.md`).split('**Liste der AD-Beans**')[1].split('### 15.1 ')[0].matchAll(/^\| `([a-z]+)` \|/gm)].map(m => m[1]);
const css = read(join(root, order.source, 'design.css')), plain = t => t.replace(/\/\*[\s\S]*?\*\//g, '');
check(beans.length >= 35, `APD-149/O-8 die Liste der AD-Beans hat nur ${beans.length} Einträge`);
for (const b of beans) {
  const f = join(root, 'v6/beans', b, 'bean'), own = new RegExp(`\\.ad-${b}(?![a-z])`);
  check(existsSync(`${f}.js`) && read(`${f}.js`).trim(), `APD-149/O-8 ${b}: kein Code in v6/beans/${b}/`);
  if (b !== 'appearance' && own.test(plain(css))) check(existsSync(`${f}.css`) && own.test(plain(read(`${f}.css`))), `APD-149/O-8 ${b}: CSS fehlt in v6/beans/${b}/`);
  if (b !== 'appearance') for (const g of readdirSync(join(root, 'v6/base'))) if (g.endsWith('.css') && g !== 'shared.css') check(!own.test(plain(read(join(root, 'v6/base', g)))), `APD-149/O-8 base/${g}: enthält CSS der Bean ${b}`);
}
// O-9 jede Datei ist für sich gültiger Code: nie mitten in einer Funktion oder Regel geschnitten
for (const f of new Set(Object.values(order.files).flat())) {
  if (!existsSync(join(root, 'v6', f))) continue;
  const parts = f === 'base/namespace.js' ? [read(join(root, 'v6', f))] : read(join(root, 'v6', f)).split(MARK);   // namespace.js umschließt alles: Anfang und Ende gehören zusammen
  for (const [i, t] of parts.entries()) {
    if (f.endsWith('.js')) { try { new vm.Script(t); } catch (e) { errors.push(`APD-149/O-9 ${f}, Stück ${i + 1}: ${e.message}`); } }
    else { let depth = 0, low = 0; for (const c of plain(t)) { if (c === '{') depth++; else if (c === '}') low = Math.min(low, --depth); } check(depth === 0 && low === 0 && !/\*\/|\/\*/.test(plain(t)), `APD-149/O-9 ${f}, Stück ${i + 1}: Klammern oder Kommentar offen`); }
  }
}

if (errors.length) { console.error(errors.map(e => `✗ assemble: ${e}`).join('\n')); process.exit(1); }
console.log(`✓ assemble: v6/ ergibt ${order.source} Zeichen für Zeichen, ${beans.length} Beans haben ihren Ordner, Abweichungen werden gemeldet (APD-149/O-1 bis O-9)`);
