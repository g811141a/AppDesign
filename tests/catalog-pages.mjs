// AppDesign · Prüfung der Seiten ‚Regeln‘, ‚Quellen‘ und ‚Dokumente‘ und der Vergleichsbilder im Bean-Katalog (werkzeug/catalog-pages.mjs, Umsetzungsplan Schritt 1.2, APD-149/K-1 bis K-7)
// Zählt die Quellen selbst nach und vergleicht sie mit den Dateien im Katalog: jede Regel, Quelle, Abweichung, jedes Bild und Dokument genau einmal. Ein Fehler in einer Kopie auf Zeit wird rot.
// Die Seiten im Browser prüft tests/katalog.mjs (dataPages, APD-149/K-8 bis K-13).
// Aufruf: node tests/catalog-pages.mjs (braucht kein Playwright). Gegenproben, müssen rot werden:
//   --gegenprobe rule   dem Werkzeug fehlt eine Regel · --gegenprobe source   eine Quelle steht zweimal da · --gegenprobe deviation   eine Abweichung fehlt · --gegenprobe picture   ein Bild fehlt
//   --gegenprobe document   ein Dokument fehlt · --gegenprobe stale   es erkennt eine veraltete Datei nicht · --gegenprobe link   es meldet keine unbekannte Bean
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';

const at = process.argv.indexOf('--gegenprobe'), broken = at >= 0 ? process.argv[at + 1] : null;
const root = fileURLToPath(new URL('../', import.meta.url)), dir = mkdtempSync(join(tmpdir(), 'catalog-pages-')), errors = [], check = (ok, text) => { if (!ok) errors.push(text); }, read = f => readFileSync(f, 'utf8');
process.on('exit', () => rmSync(dir, { recursive: true, force: true }));

const WEAKER = {
  rule: ['const lines = list =>', "rules.splice(rules.findIndex(r => r.id === 'R-5.1'), 1);\n  const lines = list =>"],
  source: ['const lines = list =>', 'sources.push(sources[3]);\n  const lines = list =>'],
  deviation: ['const lines = list =>', 'deviations.pop();\n  const lines = list =>'],
  picture: ['const lines = list =>', 'pictures.pop();\n  const lines = list =>'],
  document: ['const lines = list =>', 'documents.shift();\n  const lines = list =>'],
  stale: ['!== text[f]) errors.push(', '!== text[f]) [].push('],
  link: ["if (id !== 'base' && !beans[id]) errors.push(", "if (false) errors.push("],
};
let code = read(`${root}werkzeug/catalog-pages.mjs`);
if (broken) { const [from, to] = WEAKER[broken] ?? []; if (!from || code.split(from).length !== 2) { console.error(`✗ Katalogseiten: Gegenprobe ‚${broken}‘ gibt es nicht oder sie passt nicht mehr`); process.exit(2); } code = code.replace(from, () => to); }
const tool = join(dir, 'catalog-pages.mjs'); writeFileSync(tool, code);
const run = (base, ...args) => { const r = spawnSync(process.execPath, [tool, '--root', base, ...args], { encoding: 'utf8', maxBuffer: 1 << 26 }); return { code: r.status, text: r.stdout + r.stderr }; };

// Kopie auf Zeit mit allem, was das Werkzeug liest
const copy = join(dir, 'repo'), COPIED = ['v6', 'katalog', 'apple-referenz', 'werkzeug/apps.json', 'tests/README.md', 'arbeit/umbau/distribution.json', 'arbeit/umbau/Bestand.md', 'arbeit/umbau/Umsetzungsplan.md', ...readdirSync(root).filter(f => f.endsWith('.md'))];
for (const f of COPIED) cpSync(join(root, f), join(copy, f), { recursive: true });
mkdirSync(join(copy, 'fassung'));

// K-1 der Stand im Repo ist aktuell
if (!broken) { const now = run(root, '--check'); check(now.code === 0, `APD-149/K-1 ${now.text.slice(0, 600)}`); }

// K-2 bis K-6: Dateien der Kopie neu erzeugen und nachzählen, ohne das Werkzeug zu fragen
const made = run(copy); check(made.code === 0, `APD-149/K-1 das Werkzeug schreibt nicht: ${made.text.slice(0, 600)}`);
const pages = {}, index = runInNewContext(`${read(join(copy, 'katalog/page-index.js'))}\n;({ PAGE_COUNTS, PARTS, PICTURE_FOLDER, PICTURES })`);
for (const id of ['rules', 'sources', 'documents']) runInNewContext(read(join(copy, `katalog/page-${id}.js`)), { catalogPage: (name, data) => { pages[name] = data; } });
const beans = Object.fromEntries(readdirSync(join(root, 'v6/beans')).map(id => [id, JSON.parse(read(join(root, `v6/beans/${id}/bean.json`)))])), base = JSON.parse(read(join(root, 'v6/base/sources.json')));
function once(nr, what, wanted, shown) {   // jede erwartete Kennung genau einmal, keine darüber hinaus
  const count = new Map(); for (const x of shown) count.set(x, (count.get(x) ?? 0) + 1);
  const wrong = [...wanted.filter(x => count.get(x) !== 1).map(x => `${x} (${count.get(x) ?? 0}-mal)`), ...[...count.keys()].filter(x => !wanted.includes(x)).map(x => `${x} (unbekannt)`)];
  check(wanted.length > 0 && !wrong.length, `APD-149/${nr} ${what}: ${wanted.length ? `nicht genau einmal da: ${wrong.slice(0, 5).join(', ')}` : 'keine in den Quellen gefunden'}`);
}
const guide = read(join(root, 'README - Designrichtlinie allgemein.md')), catalog = guide.slice(guide.indexOf('\n## 17. Regelkatalog'), guide.indexOf('\n### Zuordnung alt'));
once('K-2', 'Regeln aus Abschnitt 17', [...catalog.matchAll(/^\| ([RG]-[\d.]+) \|/gm)].map(m => m[1]), pages.rules.rules.map(r => r.id));
for (const r of pages.rules.rules) {
  const wanted = Object.keys(beans).filter(id => beans[id].rules?.some(x => x.id === r.id)).sort();
  check(JSON.stringify([...r.beans].sort()) === JSON.stringify(wanted), `APD-149/K-2 ${r.id} nennt ${r.beans.join(', ') || 'keine Bean'}, in den Steckbriefen stehen ${wanted.join(', ') || 'keine'}`);
  check(r.title && r.check && pages.rules.topics[r.topic], `APD-149/K-2 ${r.id} ohne Titel, Prüfung oder Thema`);
}
const all = [base, ...Object.values(beans)];
once('K-3', 'Quellen', all.flatMap(b => b.sources ?? []).map(s => s.url), pages.sources.sources.map(s => s.url));
once('K-3', 'Abweichungen', all.flatMap(b => b.deviations ?? []).map(d => d.text), pages.sources.deviations.map(d => d.text));
check(pages.sources.sources.filter(s => !s.checked).length === all.flatMap(b => b.sources ?? []).filter(s => !s.checked).length, 'APD-149/K-3 Quellen ohne Datum sind nicht als solche zu erkennen');
const files = readdirSync(join(root, 'apple-referenz'), { recursive: true }).filter(f => f.endsWith('.png')), spread = JSON.parse(read(join(root, 'arbeit/umbau/distribution.json'))).images;
once('K-4', 'Vergleichsbilder', files, index.PICTURES.map(p => p.file));
for (const p of index.PICTURES) { const s = spread[`apple-referenz/${p.file}`]; check(p.alt && p.learned && JSON.stringify(p.beans) === JSON.stringify([s?.owner, ...s?.refs ?? []]), `APD-149/K-4 ${p.file}: Alternativtext, Satz oder Beans fehlen (${p.beans.join(', ')})`); }
once('K-5', 'Dokumente im Hauptordner', readdirSync(root).filter(f => f.endsWith('.md')), pages.documents.filter(d => d.group === 'AppDesign' && !d.file.includes('/')).map(d => d.file));
for (const d of pages.documents) {
  const local = d.group === 'AppDesign' && !d.file.endsWith('/') && read(join(root, d.file)), version = local && /^\*\*Version ([\d.]+)\*\*/m.exec(local)?.[1];
  check(d.title && d.text && d.href.startsWith('https://github.com/g811141a/') && (!version || version === d.version), `APD-149/K-5 ${d.title}: Zweck, Link oder Version ${version ?? ''} fehlt`);
  if (d.group.startsWith('Privat')) check(!d.version && !d.file, `APD-149/K-5 ${d.title} ist privat und nennt mehr als Name und Zweck`);
}
// K-6 jeder Verweis hat ein Ziel: eine Katalogdatei oder die kurze Seite aus PARTS
const targets = new Set([...readdirSync(join(copy, 'katalog')).filter(f => /^[a-z]+\.js$/.test(f)).map(f => f.slice(0, -3)), ...Object.keys(index.PARTS)]);
for (const [what, list] of [['Regeln', pages.rules.rules], ['Quellen', pages.sources.sources], ['Abweichungen', pages.sources.deviations], ['Vergleichsbilder', index.PICTURES]]) for (const x of list) for (const id of x.beans) check(targets.has(id), `APD-149/K-6 ${what}: Verweis auf ‚${id}‘ führt ins Leere`);

// K-7 ein eingebauter Fehler wird gemeldet
let n = 0;
function red(what, change, wanted) {
  const saved = {}; n++;
  const edit = (f, fn) => { const p = join(copy, f), t = read(p); saved[f] ??= t; const next = fn(t); check(next !== t, `APD-149/K-7 ${what}: die Stelle in ${f} gibt es nicht mehr`); writeFileSync(p, next); };
  const json = (f, fn) => edit(f, t => { const d = JSON.parse(t); fn(d); return JSON.stringify(d); });
  const undo = change({ edit, json }), r = run(copy, '--check');
  check(r.code !== 0 && wanted.test(r.text), `APD-149/K-7 ${what} wird nicht gemeldet: ${r.text.slice(0, 300)}`);
  for (const [f, t] of Object.entries(saved)) writeFileSync(join(copy, f), t);
  undo?.();
}
const BEAN = 'v6/beans/decimal/bean.json', DISTRIBUTION = 'arbeit/umbau/distribution.json', GUIDE = 'README - Designrichtlinie allgemein.md', CONCEPT = 'README - Zentralkern-Architektur.md', PICTURES = 'apple-referenz/README.md';
red('eine geänderte Regel im Steckbrief', ({ json }) => json(BEAN, b => { b.rules.find(r => r.text).text += ' Neu.'; }), /page-rules\.js ist veraltet/);
red('eine neue Quelle im Steckbrief', ({ json }) => json(BEAN, b => { b.sources.push({ title: 'Neu', url: 'https://example.org/neu', checked: '2026-12-26', text: 'Neu.' }); }), /page-sources\.js ist veraltet/);
red('eine neue Version eines Dokuments', ({ edit }) => edit('CLAUDE.md', t => t.replace(/\*\*Version [\d.]+\*\*/, '**Version 99.0.0**')), /page-documents\.js ist veraltet/);
red('ein geändertes Vergleichsbild', ({ edit }) => edit(PICTURES, t => t.replace('Notiz beim Bearbeiten', 'Notiz beim Schreiben')), /page-index\.js ist veraltet/);
red('eine von Hand geänderte Datei', ({ edit }) => edit('katalog/page-rules.js', t => t.replace('R-1.1', 'R-1.0')), /page-rules\.js ist veraltet/);
red('eine Regel, die nicht im Katalog der Regeln steht', ({ json }) => json(BEAN, b => { b.rules.push({ id: 'R-99.1', title: 'x', text: 'x', check: 'x' }); }), /decimal: Regel R-99\.1 steht nicht im Regelkatalog/);
red('eine doppelte Regel', ({ edit }) => edit(GUIDE, t => t.replace(/^\| R-1\.1 \|.*$/m, l => `${l}\n${l}`)), /Regel R-1\.1 steht zweimal/);
red('eine doppelte Quelle', ({ json }) => json(BEAN, b => { b.sources.push({ ...b.sources[0] }); }), /Quelle https.* steht zweimal da/);
red('eine Regel, die auf eine unbekannte Bean verweist', ({ json }) => json(BEAN, b => { b.rules.push({ id: 'R-1.1', see: 'nothing' }); }), /decimal: Regel R-1\.1 verweist auf die Bean ‚nothing‘/);
red('ein Bild bei einer unbekannten Bean', ({ json }) => json(DISTRIBUTION, d => { Object.values(d.images)[0].refs.push('nothing'); }), /Bean ‚nothing‘ gibt es nicht/);
red('ein Bild ohne Bean', ({ json }) => json(DISTRIBUTION, d => { delete d.images[Object.keys(d.images)[0]]; }), /ist keiner Bean zugeordnet/);
red('ein Bild, das in der Tabelle fehlt', ({ edit }) => edit(PICTURES, t => t.replace(/^\| 3 \| \[notizen-03.*\n/m, '')), /notizen-03-neue-notiz\.png steht nicht in apple-referenz\/README\.md/);
red('ein Bild, das es nicht gibt', () => { const f = join(copy, 'apple-referenz/iphone/notizen/notizen-05-notiz-ansehen.png'); renameSync(f, `${f}.old`); return () => renameSync(`${f}.old`, f); }, /notizen-05-notiz-ansehen\.png fehlt/);
red('eine Abweichung ohne Grund', ({ json }) => json('v6/base/sources.json', d => { d.deviations[0].why = '-'; d.deviations[1].decided = ''; }), /Abweichung ‚.*‘ ohne Grund oder Datum/);
red('ein neues Dokument ohne Platz', () => { const f = join(copy, 'NEU.md'); writeFileSync(f, '# Neu\n'); return () => rmSync(f); }, /Dokument NEU\.md fehlt auf der Seite/);
red('eine neue Zeile in 21.3 ohne Platz', ({ edit }) => edit(CONCEPT, t => t.replace('| offene Themen und Ideen für später |', '| etwas ganz Neues | `NEU.md` |\n| offene Themen und Ideen für später |')), /21\.3: Zeile ‚etwas ganz Neues‘/);
check(existsSync(join(copy, 'katalog/index.html')) && run(copy, '--check').code === 0, 'APD-149/K-7 die Kopie ist nach den Gegenproben nicht wieder wie vorher');

if (errors.length) { console.error(errors.map(e => `✗ Katalogseiten: ${e}`).join('\n')); process.exit(1); }
console.log(`✓ Katalogseiten: ${pages.rules.rules.length} Regeln, ${pages.sources.sources.length} Quellen, ${pages.sources.deviations.length} Abweichungen, ${index.PICTURES.length} Bilder und ${pages.documents.length} Dokumente je genau einmal, ${n} eingebaute Fehler gemeldet (APD-149/K-1 bis K-7)`);
