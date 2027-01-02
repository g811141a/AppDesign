// AppDesign · Prüfung von tools/assemble.mjs und der Ordner in v6/ (Umsetzungsplan Schritt 1.1, APD-149/O-1 bis APD-149/O-11)
// Zusammengesetzt sind ui.js, design.css und serviceworker.js Zeichen für Zeichen gleich wie die Fassung in v6/order.json, bis auf die umgebauten Dateien, die dort unter rebuilt stehen; jede Abweichung in einer Kopie auf Zeit wird rot.
// Aufruf: node tests/assemble.mjs (braucht kein Playwright). Gegenproben, müssen rot werden:
//   --gegenprobe compare   das Werkzeug vergleicht nicht · --gegenprobe list   es meldet keine Datei, die in order.json fehlt · --gegenprobe rest   es meldet kein übriges Stück
//   --gegenprobe idle   es meldet keinen überflüssigen Eintrag unter rebuilt · --gegenprobe range   es meldet keine falschen Zeilen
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

const tool = join(dir, 'assemble.mjs'), WEAKER = { compare: ['if (d) errors.push(d);', ''], list: ['errors.push(`${path} steht nicht in order.json`)', 'void 0'], rest: ['errors.push(`${path}: ${list.length} Stücke, in order.json nur ${n}`)', 'void 0'],
  idle: ['if (Object.keys(old).every(', 'if (false && Object.keys(old).every('], range: ['errors.push(`rebuilt: Zeilen ${from}', 'void (`rebuilt: Zeilen ${from}'] };
let code = read(`${root}tools/assemble.mjs`);
if (broken) { const [from, to] = WEAKER[broken] ?? []; if (!from || !code.includes(from)) { console.error(`✗ assemble: Gegenprobe ‚${broken}‘ gibt es nicht oder sie passt nicht mehr`); process.exit(2); } code = code.replace(from, () => to); }
writeFileSync(tool, code);
const run = (base, ...args) => { const r = spawnSync(process.execPath, [tool, '--root', base, ...args], { encoding: 'utf8' }); return { code: r.status, text: r.stdout + r.stderr }; };

// O-1 der Stand im Repo · O-2 --out schreibt dieselben Zeichen
const order = JSON.parse(read(`${root}v6/order.json`)), now = run(root, '--check');
check(now.code === 0, `APD-149/O-1 v6/ ergibt nicht ${order.source}: ${now.text}`);
// eigene Rechnung, unabhängig vom Werkzeug: Stücke in Reihenfolge, und die Fassung ohne die Zeilen, die umgebaute Dateien ersetzen
const pieces = f => { const seen = {}; return order.files[f].map(path => ({ path, text: read(join(root, 'v6', path)).split(MARK)[seen[path] = (seen[path] ?? -1) + 1] })); }, rebuilt = order.rebuilt ?? {};
const kept = f => { const gone = Object.values(rebuilt).flatMap(x => x.replaces[f] ?? []); return read(join(root, order.source, f)).split('\n').filter((l, i) => !gone.some(([from, to]) => i + 1 >= from && i + 1 <= to)).join('\n'); };
for (const f of OUTPUTS) check(pieces(f).filter(x => !rebuilt[x.path]).map(x => x.text).join('') === kept(f), `APD-149/O-1 ${f}: ohne die umgebauten Dateien nicht gleich wie ${order.source}`);
const written = run(root, '--out', join(dir, 'out'));
// O-11 in flow/briefs.js setzt das Werkzeug die Steckbriefe ein: Hier kommt die Stelle zurück, und der Inhalt wird mit jedem bean.json verglichen
const BRIEFS = /(?<=^const BRIEFS = )\{\n.*?\n\}(?=;$)/ms, writtenText = f => read(join(dir, 'out', f)).replace(f === 'ui.js' ? BRIEFS : /$^/, '{/* Steckbriefe */}');
check(written.code === 0 && OUTPUTS.every(f => writtenText(f) === pieces(f).map(x => x.text).join('')), `APD-149/O-2 --out schreibt andere Zeichen: ${written.text}`);
const wanted = Object.fromEntries([...new Set(order.files['ui.js'].flatMap(f => /^beans\/(\w+)\//.exec(f)?.[1] ?? []))].sort().map(id => { const b = JSON.parse(read(join(root, `v6/beans/${id}/bean.json`))), pick = (o, names) => Object.fromEntries(names.filter(n => n in o).map(n => [n, o[n]]));
  return [id, { ...pick(b, ['scope', 'requires', 'optional']), settings: Object.fromEntries(Object.entries(b.settings).map(([n, s]) => [n, pick(s, ['default', 'required', 'values'])])) }]; }));
check(JSON.stringify(vm.runInNewContext(`(${BRIEFS.exec(read(join(dir, 'out', 'ui.js')))?.[0]})`)) === JSON.stringify(wanted), 'APD-149/O-11 die eingesetzten Steckbriefe sind andere als in bean.json');

// O-12 rescue.js ist neu, steht also in keiner Fassung, und teilt sich Dateien mit ui.js: geschrieben wie genannt, für sich gültiger Code
{ const out = join(dir, 'out', 'rescue.js'), text = existsSync(out) ? read(out) : ''; check(text && text === pieces('rescue.js').map(x => x.text).join('') && order.files['rescue.js'].some(f => order.files['ui.js'].includes(f)), 'APD-149/O-12 rescue.js ist nicht, was in order.json steht'); try { new vm.Script(text); } catch (e) { errors.push(`APD-149/O-12 rescue.js: ${e.message}`); } }

// O-3 bis O-7: ein Fehler in einer Kopie wird gemeldet
let n = 0;
function spoiled(change) {
  const base = join(dir, `copy-${++n}`), v6 = join(base, 'v6'); mkdirSync(join(base, order.source), { recursive: true }); cpSync(`${root}v6`, v6, { recursive: true });
  for (const f of OUTPUTS) cpSync(join(root, order.source, f), join(base, order.source, f));
  const edit = (f, fn) => { const t = read(join(v6, f)), u = fn(t); if (t === u) throw new Error(`Die Prüfung ändert ${f} nicht`); writeFileSync(join(v6, f), u); };
  change({ v6, edit, editOrder: fn => edit('order.json', t => { const o = JSON.parse(t); fn(o.files, o.rebuilt); return JSON.stringify(o); }) });
  return run(base, '--check');
}
const red = (id, what, change, message) => { const r = spoiled(change); check(r.code === 1 && message.test(r.text), `${id} ${what} wird nicht gemeldet (Rückgabewert ${r.code}): ${r.text.slice(0, 200)}`); };
check(spoiled(() => {}).code === 0, 'APD-149/O-3 die unveränderte Kopie ist nicht grün');
for (const f of ['beans/textview/bean.js', 'beans/searchfield/bean.css', 'beans/serviceworker/bean.js']) red('APD-149/O-3', `ein geändertes Zeichen in ${f}`, ({ edit }) => edit(f, t => t.replace('e', 'E')), new RegExp(`weicht ab Zeile \\d+ ab \\(Stück aus ${f}\\)`));
red('APD-149/O-4', 'ein fehlendes Stück', ({ edit }) => edit('beans/searchfield/bean.js', t => t.split(MARK).slice(0, -1).join(MARK)), /beans\/searchfield\/bean\.js: Stück \d+ fehlt/);
red('APD-149/O-12', 'ein fehlendes Stück, das auch in ui.js steht', ({ editOrder }) => editOrder(o => o['rescue.js'].push('base/merge.js')), /base\/merge\.js: Stück 2 fehlt/);
red('APD-149/O-12', 'ein Ergebnis, das die Fassung nicht hat, mit einem nicht umgebauten Stück', ({ editOrder }) => editOrder(o => o['rescue.js'].push('base/safearea.js')), /rescue\.js fehlt/);
red('APD-149/O-11', 'ein unlesbarer Steckbrief', ({ edit }) => edit('beans/menu/bean.json', t => t.slice(1)), /flow\/briefs\.js: ein Steckbrief ist nicht lesbar/);
red('APD-149/O-11', 'die fehlende Stelle für die Steckbriefe', ({ edit }) => edit('flow/briefs.js', t => t.replace('{/* Steckbriefe */}', '{}')), /flow\/briefs\.js: die Stelle .* fehlt oder steht doppelt/);
red('APD-149/O-4', 'eine fehlende Datei', ({ v6 }) => rmSync(join(v6, 'beans/alert/bean.js')), /beans\/alert\/bean\.js steht in order\.json, fehlt aber/);
red('APD-149/O-5', 'eine nicht genannte Datei', ({ v6 }) => writeFileSync(join(v6, 'base/new.js'), '// neu\n'), /base\/new\.js steht nicht in order\.json/);
red('APD-149/O-5', 'ein übriges Stück', ({ edit }) => edit('base/text.js', t => `${t}${MARK}// übrig\n`), /base\/text\.js: 3 Stücke, in order\.json nur 2/);
red('APD-149/O-6', 'eine vertauschte Reihenfolge', ({ editOrder }) => editOrder(o => { const u = o['ui.js'], i = u.indexOf('base/icons.js'); [u[i], u[i + 1]] = [u[i + 1], u[i]]; }), /ui\.js weicht ab Zeile \d+ ab/);
red('APD-149/O-6', 'ein doppelt genanntes Stück', ({ editOrder }) => editOrder(o => o['design.css'].push('base/tokens.css')), /base\/tokens\.css: Stück \d+ fehlt/);
red('APD-149/O-7', 'eine Ergebnisdatei, die in order.json fehlt', ({ editOrder, v6 }) => { editOrder(o => { delete o['serviceworker.js']; }); rmSync(join(v6, 'beans/serviceworker/bean.js')); }, /serviceworker\.js fehlt in order\.json/);

// O-10 umgebaute Dateien: genannt mit Grund und genau den Zeilen, die sie ersetzen; alles daneben bleibt geprüft
const D = 'beans/decimal/bean.js';
check(spoiled(({ edit }) => edit(D, t => t.replace('Zahlenfeld', 'Feld für Zahlen'))).code === 0, 'APD-149/O-10 eine umgebaute Datei darf sich weiter ändern');
red('APD-149/O-10', 'eine umgebaute Datei, die nicht genannt ist', ({ editOrder }) => editOrder((o, r) => { delete r[D]; }), new RegExp(`ui\\.js weicht ab Zeile \\d+ ab \\(Stück aus ${D}\\)`));
red('APD-149/O-10', 'ein geändertes Zeichen gleich daneben', ({ edit }) => edit('beans/datepicker/bean.js', t => t.replace('AD-Bean', 'AD-bean')), /ui\.js weicht ab Zeile 891 ab \(Stück aus beans\/datepicker\/bean\.js\)/);
red('APD-149/O-10', 'eine Zeile zu viel', ({ editOrder }) => editOrder((o, r) => { r[D].replaces['ui.js'][0][1]++; }), /ui\.js weicht ab Zeile \d+ ab/);
red('APD-149/O-10', 'eine Zeile, die es nicht gibt', ({ editOrder }) => editOrder((o, r) => { r[D].replaces['ui.js'].push([99998, 99999]); }), /rebuilt: Zeilen 99998 bis 99999 von ui\.js gibt es nicht oder doppelt/);
red('APD-149/O-10', 'eine doppelt genannte Zeile', ({ editOrder }) => editOrder((o, r) => { r[D].replaces['ui.js'].push([890, 890]); }), /rebuilt: Zeilen 890 bis 890 von ui\.js gibt es nicht oder doppelt/);
red('APD-149/O-10', 'ein Umbau ohne Grund', ({ editOrder }) => editOrder((o, r) => { r[D].why = ''; }), /beans\/decimal\/bean\.js: rebuilt braucht why und replaces/);
red('APD-149/O-10', 'eine genannte Datei, die niemand umgebaut hat', ({ v6, editOrder }) => editOrder((o, r) => { r['beans/datepicker/bean.js'] = { why: 'Prüfung', replaces: linesOf('beans/datepicker/bean.js') }; }), /beans\/datepicker\/bean\.js steht unter rebuilt, ist aber unverändert/);
// --lines nennt für jede noch nicht umgebaute Datei genau ihre Zeilen, auch hinter einer umgebauten
function linesOf(path) { const r = run(root, '--lines', path); return r.code ? {} : JSON.parse(`{${r.text}}`)[path].replaces; }
for (const path of ['base/text.js', 'beans/datepicker/bean.js', 'beans/searchfield/bean.css', 'beans/serviceworker/bean.js', 'beans/searchfield/bean.js']) {
  const text = Object.entries(linesOf(path)).map(([f, list]) => list.map(([from, to]) => read(join(root, order.source, f)).split(/(?<=\n)/).slice(from - 1, to).join('')).join('')).join('');
  check(text === read(join(root, 'v6', path)).replaceAll(MARK, ''), `APD-149/O-10 --lines ${path} nennt andere Zeilen`);
}
check(/ist schon umgebaut/.test(run(root, '--lines', D).text), 'APD-149/O-10 --lines meldet eine schon umgebaute Datei nicht');

// O-8 jede Bean der Liste hat einen Ordner mit Code; ihr CSS liegt bei ihr, in base/ nur Regeln für mehrere (shared.css)
const beans = [...read(`${root}Designmodell.md`).split('**Liste der AD-Beans**')[1].split('### 15.1 ')[0].matchAll(/^\| `([a-z]+)` \|/gm)].map(m => m[1]);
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
  const parts = ['base/namespace.js', 'flow/rescue.js'].includes(f) ? [read(join(root, 'v6', f))] : read(join(root, 'v6', f)).split(MARK);   // beide umschließen alles: Anfang und Ende gehören zusammen
  for (const [i, t] of parts.entries()) {
    if (f.endsWith('.js')) { try { new vm.Script(t); } catch (e) { errors.push(`APD-149/O-9 ${f}, Stück ${i + 1}: ${e.message}`); } }
    else { let depth = 0, low = 0; for (const c of plain(t)) { if (c === '{') depth++; else if (c === '}') low = Math.min(low, --depth); } check(depth === 0 && low === 0 && !/\*\/|\/\*/.test(plain(t)), `APD-149/O-9 ${f}, Stück ${i + 1}: Klammern oder Kommentar offen`); }
  }
}

// O-10 --app setzt eine ganze App zusammen und merkt, wenn Kennung, Version oder die Stelle der Notansicht nicht passen
const app = run(root, '--app', join(root, 'template/v6'), '--out', join(dir, 'app')), page = f => read(join(dir, 'app', f));
check(app.code === 0 && page('lib/ui.js') === read(join(dir, 'out', 'ui.js')) && page('index.html').includes('const createRescue') && page('app.js') === read(join(root, 'template/v6/app.js')) && existsSync(join(dir, 'app/texts/de.json')), `APD-149/O-10 --app schreibt nicht die ganze App: ${app.text}`);
for (const [what, file, from, to, want] of [['andere Kennung', 'index.html', "app: 'neueapp'", "app: 'andere'", 'andere Kennung oder Version'], ['andere Version', 'app.js', "version: '0.1.0'", "version: '0.2.0'", 'andere Kennung oder Version'], ['Stelle fehlt', 'index.html', '/* rescue.js */', '', 'fehlt oder steht doppelt'], ['andere Fassung', 'app.js', "requires: '", "requires: '9", 'requires nennt']]) {
  const copy = join(dir, `app-${what}`); cpSync(join(root, 'template/v6'), copy, { recursive: true }); writeFileSync(join(copy, file), read(join(copy, file)).replace(from, () => to)); const r = run(root, '--app', copy, '--out', join(dir, 'weg')); check(r.code === 1 && r.text.includes(want), `APD-149/O-10 ${what} wird nicht gemeldet: ${r.text}`);
}

if (errors.length) { console.error(errors.map(e => `✗ assemble: ${e}`).join('\n')); process.exit(1); }
console.log(`✓ assemble: v6/ ergibt ${order.source} Zeichen für Zeichen${Object.keys(rebuilt).length ? ` bis auf ${Object.keys(rebuilt).length} umgebaute Dateien` : ''}, ${beans.length} Beans haben ihren Ordner, Abweichungen werden gemeldet (APD-149/O-1 bis O-12)`);
