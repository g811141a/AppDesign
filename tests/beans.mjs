// AppDesign · Prüfung der Steckbriefe v6/beans/<id>/bean.json und ihrer Werkzeuge (Umsetzungsplan Schritt 1.2, APD-149/B-1 bis APD-149/B-16)
// Jeder Steckbrief passt zu Format und Code; ein eingebauter Fehler in einer Kopie auf Zeit wird rot. Dazu brief.mjs, die Verteilung auf die Steckbriefe und die Quellen der Grundlage (v6/base/sources.json):
// Jede Quelle und jede Abweichung der Bestandsliste steht an genau einem Ort.
// Aufruf: node tests/beans.mjs (braucht kein Playwright). Gegenproben, müssen rot werden:
//   --gegenprobe scope    das Werkzeug vergleicht scope nicht · --gegenprobe needs   es vergleicht die Bezüge nicht · --gegenprobe cycle   es meldet keinen neuen Ring
//   --gegenprobe default  es vergleicht die Vorgaben nicht · --gegenprobe base   es meldet keinen neuen Bezug der Grundlage · --gegenprobe stale   es erkennt eine veraltete Liste der Bezüge nicht
//   --gegenprobe sources  es prüft das Format der Grundlage nicht · --gegenprobe place   es meldet nicht, was nirgends steht · --gegenprobe double   es meldet keinen zweiten Ort · --gegenprobe owner   es meldet keinen falschen Ort
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const at = process.argv.indexOf('--gegenprobe'), broken = at >= 0 ? process.argv[at + 1] : null;
const root = fileURLToPath(new URL('../', import.meta.url)), dir = mkdtempSync(join(tmpdir(), 'beans-')), errors = [], check = (ok, text) => { if (!ok) errors.push(text); }, read = f => readFileSync(f, 'utf8');
process.on('exit', () => rmSync(dir, { recursive: true, force: true }));

const WEAKER = {
  scope: ["if (code.single && b.scope === 'use') E(", "if (false) E("],
  needs: ['for (const n of need[k]) if (!b[k].includes(n)) E(', 'for (const n of []) E('],
  cycle: ['if (!old.has(e)) errors.push(', 'if (false) errors.push('],
  default: ["else if (!('default' in s) || !same(s.default, v)) E(", 'else if (false) E('],
  base: ['if (!was.has(u)) errors.push(', 'if (false) errors.push('],
  sources: ['errors.push(...f.errors); missing.push(...f.missing); return base;', 'return base;'],
  place: ['if (!found.length) errors.push(', 'if (false) errors.push('],
  double: ['if (found.length > 1) errors.push(', 'if (false) errors.push('],
  owner: ['if (found.length === 1 && found[0] !== owner) errors.push(', 'if (false) errors.push('],
  stale: ['if (project.stale) errors.push(', 'if (false) errors.push('],
};
let code = read(`${root}tools/beans.mjs`);
if (broken) { const [from, to] = WEAKER[broken] ?? []; if (!from || !code.includes(from)) { console.error(`✗ beans: Gegenprobe ‚${broken}‘ gibt es nicht oder sie passt nicht mehr`); process.exit(2); } code = code.replace(from, () => to); }
const tool = join(dir, 'beans.mjs'); writeFileSync(tool, code); cpSync(`${root}tools/assemble.mjs`, join(dir, 'assemble.mjs'));
const node = (...args) => { const r = spawnSync(process.execPath, args, { encoding: 'utf8', maxBuffer: 1 << 26 }); return { code: r.status, text: r.stdout + r.stderr }; }, run = base => node(tool, '--root', base, '--check');

// B-1 der Stand im Repo
const now = run(root); check(now.code === 0, `APD-149/B-1 die Steckbriefe passen nicht: ${now.text.slice(0, 600)}`);

// B-2 bis B-9: ein Fehler in einer Kopie wird gemeldet
let n = 0;
function spoiled(change) {
  const base = join(dir, `copy-${++n}`); mkdirSync(join(base, 'notes/rebuild'), { recursive: true }); cpSync(`${root}v6`, join(base, 'v6'), { recursive: true });
  mkdirSync(join(base, 'tools')); cpSync(`${root}tools/apps.json`, join(base, 'tools/apps.json'));
  for (const f of ['dependencies.json', 'known-cycles.json', 'distribution.json', 'eingefroren.json']) cpSync(`${root}notes/rebuild/${f}`, join(base, 'notes/rebuild', f));
  const edit = (f, fn) => { const t = read(join(base, f)), u = fn(t); if (t === u) throw new Error(`Die Prüfung ändert ${f} nicht`); writeFileSync(join(base, f), u); }, data = (f, fn) => edit(f, t => { const o = JSON.parse(t); fn(o); return JSON.stringify(o); });
  change({ base, edit, brief: (id, fn) => data(`v6/beans/${id}/bean.json`, fn), sources: fn => data('v6/base/sources.json', fn), uses: fn => data('notes/rebuild/dependencies.json', fn), known: fn => data('notes/rebuild/known-cycles.json', fn) });
  return run(base);
}
const red = (id, what, change, message) => { const r = spoiled(change); check(r.code === 1 && message.test(r.text), `APD-149/${id} ${what} wird nicht gemeldet (Rückgabewert ${r.code}): ${r.text.slice(0, 200)}`); };
check(spoiled(() => {}).code === 0, 'APD-149/B-2 die unveränderte Kopie ist nicht grün');
red('B-3', 'ein fehlendes Feld', ({ brief }) => brief('decimal', b => { delete b.scope; }), /decimal: Feld ‚scope‘ fehlt/);
red('B-3', 'ein unbekanntes Feld', ({ brief }) => brief('decimal', b => { b.colour = 'blau'; }), /Feld ‚colour‘ gibt es im Steckbrief nicht/);
red('B-3', 'ein fehlender Steckbrief', ({ base }) => rmSync(join(base, 'v6/beans/decimal/bean.json')), /decimal: bean\.json fehlt/);
red('B-3', 'ein unbekannter scope', ({ brief }) => brief('decimal', b => { b.scope = 'page'; }), /scope ‚page‘ gibt es nicht/);
red('B-3', 'eine Vorgabe außerhalb von values', ({ brief }) => brief('notice', b => { b.settings.style.values = ['bar', 'floating']; }), /values muss mindestens zwei Werte und die Vorgabe enthalten/);
red('B-3', 'eine Quelle ohne Adresse', ({ brief }) => brief('decimal', b => { b.sources = [{ title: 'HIG', url: 'HIG', checked: '2026-12-01', text: 'Passende Tastatur je Inhalt' }]; }), /Quelle ‚HIG‘: gebraucht werden/);
red('B-3', 'ein Verweis auf eine Regel, die dort nicht steht', ({ brief }) => brief('decimal', b => { b.rules = [{ id: 'R-5.1', see: 'liveregion' }]; }), /Regel R-5\.1 verweist auf ‚liveregion‘, dort steht sie nicht/);
red('B-4', 'ein falscher scope (einmal je App)', ({ brief }) => brief('scrollview', b => { b.scope = 'use'; }), /scrollview: scope ist ‚use‘, aber der Code legt sie einmal an/);
red('B-4', 'ein falscher scope (je Verwendung)', ({ brief }) => brief('decimal', b => { b.scope = 'app'; }), /decimal: scope ist ‚app‘, der Code legt sie aber für jedes Element neu an/);
red('B-5', 'eine nicht genannte Abhängigkeit', ({ brief }) => brief('validation', b => { b.requires = []; }), /validation: braucht ‚field‘ laut Code \(field\), requires nennt es nicht/);
red('B-5', 'eine nicht genannte mitbenutzte Bean', ({ brief }) => brief('emojibar', b => { b.optional = []; }), /emojibar: benutzt mit ‚textview‘ laut Code/);
red('B-5', 'ein nicht genannter Anschluss', ({ brief }) => brief('quicklook', b => { b.ports = []; }), /quicklook: benutzt den Anschluss ‚share‘/);
red('B-5', 'eine erfundene Abhängigkeit', ({ brief }) => brief('decimal', b => { b.requires.push('notice'); }), /decimal: requires nennt ‚notice‘, im Code gibt es dafür keinen Bezug/);
red('B-6', 'ein neuer Ring', ({ brief, uses }) => { uses(d => { d.uses.dateformatter.autosave = ['createAutosave']; }); brief('dateformatter', b => { b.requires = ['autosave']; }); }, /neuer Ring durch ‚autosave → dateformatter‘: autosave → dateformatter → autosave/);
// Seit Schritt 2.2 gibt es keinen Ring und keinen Bezug der Grundlage nach oben mehr: Die Liste bleibt leer, und jeder neue wird mit seinem Weg gemeldet
{ const k = JSON.parse(read(`${root}notes/rebuild/known-cycles.json`)); check(k.count === 0 && k.baseCount === 0 && !k.edges.length && !k.base.length, `APD-149/B-6 known-cycles.json ist nicht leer: ${JSON.stringify([k.edges, k.base]).slice(0, 200)}`); }
const ring = ({ brief, uses }) => { uses(d => { d.uses.presentation.alert = ['alert']; }); brief('presentation', b => { b.requires.push('alert'); }); }, listed = ({ known }) => known(k => { k.edges.push('alert → presentation', 'presentation → alert'); k.count = 2; });
red('B-6', 'ein aufgelöster Ring, der wiederkommt', ring, /neuer Ring durch ‚presentation → alert‘: presentation → alert → presentation/);
red('B-6', 'ein neuer Bezug in einem bekannten Ring', c => { ring(c); listed(c); c.uses(d => { d.uses.sheet.alert = ['alert']; }); c.brief('sheet', b => { b.requires.push('alert'); }); }, /neuer Ring durch ‚sheet → alert‘: sheet → alert → sheet/);
red('B-6', 'ein aufgelöster Bezug, der noch in der Liste steht', ({ known }) => known(k => { k.edges.push('decimal → notice'); k.count++; }), /Ring-Bezug ‚decimal → notice‘ ist weg/);
red('B-7', 'ein neuer Bezug der Grundlage nach oben', ({ uses }) => uses(d => { d.base['base/text.js'] = { decimal: ['money'] }; }), /die Grundlage benutzt neu eine Bean: base\/text\.js → decimal: money/);
red('B-7', 'ein aufgelöster Bezug der Grundlage, der wiederkommt', ({ uses }) => uses(d => { d.base['base/focus.js'] = { menu: ['liveAnchor'] }; }), /die Grundlage benutzt neu eine Bean: base\/focus\.js → menu: liveAnchor/);
red('B-8', 'eine falsche Vorgabe', ({ brief }) => brief('decimal', b => { b.settings.maximumFractionDigits.default = 3; }), /‚maximumFractionDigits‘: Vorgabe im Code ist 2, im Steckbrief 3/);
red('B-8', 'eine falsche Vorgabe aus einer Konstante', ({ brief }) => brief('longpress', b => { b.settings.minimumPressDuration.default = 500; }), /‚minimumPressDuration‘: Vorgabe im Code ist 600, im Steckbrief 500/);
red('B-8', 'eine fehlende Einstellung', ({ brief }) => brief('decimal', b => { delete b.settings.unit; }), /Einstellung ‚unit‘ steht im Code, aber nicht im Steckbrief/);
red('B-8', 'ein fehlender Wert einer Auswahl', ({ brief }) => brief('searchfield', b => { delete b.settings.scope.values; }), /‚scope‘: der Code kennt den Wert ‚entry‘/);
red('B-9', 'eine fehlende Methode', ({ brief }) => brief('decimal', b => { b.methods = {}; }), /Methode ‚string‘ steht im Code, aber nicht im Steckbrief/);
red('B-9', 'ein erfundenes Ereignis', ({ brief }) => brief('decimal', b => { b.events.close = 'zu'; }), /Ereignis ‚close‘ steht im Steckbrief, aber nicht im Code/);
red('B-9', 'eine fehlende Eigenschaft zum Lesen', ({ brief }) => brief('decimal', b => { b.readOnly = {}; }), /Eigenschaft zum Lesen ‚element‘ steht im Code/);
red('B-10', 'eine veraltete Liste der Bezüge', ({ edit }) => edit('v6/beans/decimal/bean.js', t => t.replace('const decimalInputs', 'const decimalFields')), /Liste der Abhängigkeiten passt nicht mehr zum Code/);

// B-13 bis B-16: die Quellen und Abweichungen der Grundlage, und jede Quelle und Abweichung der Bestandsliste an genau einem Ort
const COLOR = 'https://developer.apple.com/design/human-interface-guidelines/color', at0 = (d, url) => d.sources.findIndex(s => s.url === url);
red('B-13', 'eine fehlende Datei der Grundlage', ({ base }) => rmSync(join(base, 'v6/base/sources.json')), /base: sources\.json fehlt/);
red('B-13', 'ein unbekanntes Feld der Grundlage', ({ sources }) => sources(d => { d.rules = []; }), /base: Feld ‚rules‘ gibt es in sources\.json nicht/);
red('B-13', 'eine Quelle der Grundlage ohne Titel', ({ sources }) => sources(d => { d.sources[0].title = ''; }), /base: Quelle ‚.*‘: gebraucht werden title, url, checked und text/);
red('B-13', 'eine doppelte Adresse in der Grundlage', ({ sources }) => sources(d => { d.sources.push({ ...d.sources[0] }); }), /base: Quelle ‚.*‘ steht doppelt/);
red('B-13', 'ein künftiges Datum der Grundlage', ({ sources }) => sources(d => { d.sources[0].checked = '2999-01-01'; }), /base: Quelle ‚.*‘: checked ‚2999-01-01‘ ist kein vergangener Tag/);
red('B-13', 'eine unbekannte App', ({ sources }) => sources(d => { d.sources[at0(d, COLOR)].app = 'kochbuch'; }), /base: Quelle ‚HIG – Color‘: die App ‚kochbuch‘ gibt es nicht/);
red('B-13', 'eine Quelle der App bei einer Bean', ({ brief }) => brief('backup', b => { b.sources[0].app = 'reiselogbuch'; }), /backup: Quelle ‚.*‘: gebraucht werden title/);
red('B-13', 'eine Quelle, bei der die App nicht mehr genannt ist', ({ sources }) => sources(d => { delete d.sources.find(s => s.app).app; }), /gehört zur App ‚reiselogbuch‘, der Eintrag nennt sie nicht/);
{ const r = spoiled(({ sources }) => sources(d => { const s = d.sources[at0(d, COLOR)]; s.checked = ''; s.text = ''; d.deviations[0].why = ''; })), count = t => +(/(\d+) Angaben fehlen noch/.exec(t)?.[1] ?? NaN); check(r.code === 0 && count(r.text) === count(now.text) + 3, `APD-149/B-13 leere Felder der Grundlage zählen nicht als ‚fehlt noch‘: ${r.text.slice(0, 200)}`); }
red('B-14', 'eine Quelle, die nirgends steht (Grundlage)', ({ sources }) => sources(d => { d.sources.splice(at0(d, COLOR), 1); }), /Quelle ‚HIG – Color‘ .* steht nirgends, vorgesehen ist ‚base‘/);
red('B-14', 'eine Quelle, die nirgends steht (Bean)', ({ brief }) => brief('expansiontooltip', b => { b.sources = []; }), /Quelle .*allowsexpansiontooltips.* steht nirgends, vorgesehen ist ‚expansiontooltip‘/);
red('B-14', 'eine Abweichung, die nirgends steht', ({ sources }) => sources(d => { d.deviations.pop(); }), /Abweichung ‚.*‘ steht nirgends, vorgesehen ist ‚base‘/);
red('B-15', 'eine Quelle an zwei Orten', ({ sources, brief }) => { let s; sources(d => { s = { ...d.sources[at0(d, COLOR)] }; d.sources[0].text += ' Ende.'; }); brief('decimal', b => { b.sources.push({ ...s, url: `${s.url}/` }); }); }, /Quelle .* steht an zwei Orten: base, decimal/);
red('B-15', 'eine Abweichung an zwei Orten', ({ sources, brief }) => { let v; sources(d => { v = { ...d.deviations[0] }; d.sources[0].text += ' Ende.'; }); brief('decimal', b => { b.deviations = [...b.deviations ?? [], v]; }); }, /Abweichung ‚.*‘ steht an zwei Orten: base, decimal/);
red('B-16', 'eine Quelle am falschen Ort', ({ sources, brief }) => { let s; sources(d => { [s] = d.sources.splice(at0(d, COLOR), 1); }); brief('decimal', b => { b.sources.push(s); }); }, /Quelle .* steht bei ‚decimal‘, der Hauptort ist ‚base‘/);

// B-11 brief.mjs läuft für jede Bean und nennt, was dazugehört
if (!broken) {
  const { collect, print } = await import('../tools/brief.mjs');
  for (const id of readdirSync(`${root}v6/beans`)) { let text = ''; try { text = print(collect(id)); } catch (e) { text = e.stack; } check(text.startsWith(`# ${id}: `) && ['## Regeln', '## Abhängigkeiten', '## Prüfungen'].every(h => text.includes(h)), `APD-149/B-11 brief.mjs ${id}: ${text.slice(0, 200)}`); }
  const b = JSON.parse(node(`${root}tools/brief.mjs`, 'expansiontooltip', '--json').text), facts = JSON.parse(read(`${root}tests/safari-facts.json`)).facts.filter(f => f.beans?.includes('expansiontooltip')).length;
  check(b.rules[0].id === 'R-2.5' && b.rules[0].text[0].startsWith('Gekürzter Titel') && b.brief.sources.length && b.brief.deviations.length && b.needs.requires.includes('menu') && b.checks['AppDesign/tests/ablauf.mjs'] !== undefined && (!existsSync(`${root}../ReiseLogBuch/tests`) || b.checks['ReiseLogBuch/tests/ablauf-bausteine.mjs'] !== undefined) && b.facts.length === facts, 'APD-149/B-11 brief.mjs expansiontooltip: Regel, Quelle, Abweichung, Bezug, Prüfung oder Safari-Eigenheit fehlt');
  check(node(`${root}tools/brief.mjs`, 'nothing').code === 1, 'APD-149/B-11 brief.mjs meldet eine unbekannte Bean nicht');
  // B-12 die Verteilung ist vollständig und passt zu ihrem Skript
  const d = node(`${root}notes/rebuild/distribute.mjs`, '--check'); check(d.code === 0, `APD-149/B-12 ${d.text.slice(0, 400)}`);
}

if (errors.length) { console.error(errors.map(e => `✗ beans: ${e}`).join('\n')); process.exit(1); }
console.log(`✓ beans: ${readdirSync(`${root}v6/beans`).length} Steckbriefe passen zum Code, Abweichungen werden gemeldet, jede Quelle und Abweichung hat genau einen Ort, brief.mjs und Verteilung sind vollständig (APD-149/B-1 bis B-16)`);
