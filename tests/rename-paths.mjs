// AppDesign · tests/rename-paths.mjs – Prüfung von tools/rename-paths.mjs: neue Namen für Ordner und Dokumente (Umsetzungsplan Schritt 1.6, APD-149). Aufruf: node tests/rename-paths.mjs
// NA-1 zieht um, ersetzt nur Pfade und Namen, passt den Artikel an · NA-2 lässt feste Fassungen, Code von 5.26.0, Geschichte und Geduldetes stehen · NA-3 ein zweiter Lauf ändert nichts
// NA-4 --check ist danach grün · NA-5 Gegenproben: jeder eingebaute alte Name, jeder Verweis ins Leere und jede Lücke in ZUORDNUNG.md wird rot, dieselbe Stelle in der Geschichte nicht
// NA-6 die alte Adresse des Katalogs leitet weiter und behält Suchteil und Sprungziel · NA-7 Gegenprobe dazu. Alles in einem kleinen Repo im Notizordner des Systems, nicht am eigenen Stand.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { DOCUMENTS, FOLDERS } from '../tools/rename-paths.mjs';

const here = fileURLToPath(new URL('../', import.meta.url)), dir = mkdtempSync(join(tmpdir(), 'rename-paths-')), root = join(dir, 'AppDesign'), errors = [], E = (id, t) => errors.push(`APD-149/${id} ${t}`);
process.on('exit', () => rmSync(dir, { recursive: true, force: true }));
const git = (...a) => execFileSync('git', ['-C', root, '-c', 'user.email=test@example.com', '-c', 'user.name=Test', ...a], { encoding: 'utf8' });
const write = (f, t) => { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), t); }, read = f => existsSync(join(root, f)) ? readFileSync(join(root, f), 'utf8') : '(fehlt)';
const run = (...a) => { const r = spawnSync(process.execPath, [join(here, 'tools/rename-paths.mjs'), '--root', root, ...a], { encoding: 'utf8' }); return { code: r.status, text: r.stdout + r.stderr }; };
const same = (id, f, want) => { if (read(f) !== want) E(id, `${f}: ‚${read(f).trim()}‘ statt ‚${want.trim()}‘`); };

// ---------- ein kleines AppDesign mit den alten Namen ----------
mkdirSync(root); git('init', '-q', '-b', 'main');
const OLD = 'siehe `arbeit/umbau/APD-n Plan.md`, `werkzeug/a.mjs` und die Designrichtlinie allgemein\n';
for (const [old] of DOCUMENTS) write(old, `# ${old.slice(9, -3)}\n`);
write('README.md', `Das Werkzeug für die Arbeit an der Vorlage und am Katalog, ${OLD}In der Designrichtlinie 14 und in [Regeln](README%20-%20Designrichtlinie%20allgemein.md), nicht in der Designrichtlinie Reiselogbuch.\nEine Fassung hat \`fassung/5.0.0/vorlage/index.html\`.\n`);
write('CHANGELOG.md', `# Änderungen\n\nWerkzeuge in \`werkzeug/\`.\n\n## 5.0.0 – 01.01.2030\n\n${OLD}`);
write('BACKLOG.md', `# Offen\n\n${OLD}\n## Erledigt\n\n${OLD}`);
write('ZUORDNUNG.md', `# Zuordnung\n\n## 9. Ordner und Dokumente\n\n| alt | neu | |\n|---|---|---|\n${[...FOLDERS.map(([a, b]) => `| \`${a}/\` | \`${b}/\` | |`), ...DOCUMENTS.map(([a, b]) => `| \`${a}\` | \`${b}\` | |`)].join('\n')}\n`);
write('arbeit/umbau/APD-n Plan.md', 'Der Plan nennt `tests/messungen/a.txt`.\n'); write('arbeit/APD-n Notiz.md', OLD); write('werkzeug/a.mjs', "const page = 'katalog/index.html', re = /^arbeit\\/umbau\\//;\n");
write('katalog/index.html', '<p>Katalog</p>\n'); write('katalog/entwurf/x.js', '1;\n'); write('vorlage/index.html', '<p>Vorlage</p>\n'); write('apple-referenz/README.md', '# Bilder\n'); write('tests/messungen/a.txt', 'werkzeug/a.mjs\n');
write('v6/base/x.js', '// werkzeug/a.mjs\n'); write('v6/base/x.json', '{ "file": "werkzeug/a.mjs" }\n'); write('v5/ui.js', '// werkzeug/a.mjs\n'); write('v4/ui.js', '// werkzeug/a.mjs\n'); write('fassung/5.0.0/README - Designrichtlinie allgemein.md', OLD);
write('.gitignore', 'werkzeug/out/\n'); write('werkzeug/out/zahl.json', '{}\n');
git('add', '-A'); git('commit', '-qm', 'Anfang');

// ---------- NA-1 bis NA-4 ----------
const fixed = ['v6/base/x.js', 'v5/ui.js', 'v4/ui.js', 'fassung/5.0.0/README - Designrichtlinie allgemein.md'], before = Object.fromEntries(fixed.map(f => [f, read(f)]));
const shown = run(); if (shown.code || !/ℹ würde umziehen: /.test(shown.text) || git('status', '--porcelain')) E('NA-1', `ohne --write soll nichts geschehen: ${shown.text.slice(-200)}`);
const wrote = run('--write'); if (wrote.code) E('NA-1', `--write bricht ab: ${wrote.text.slice(-300)}`);
for (const f of ['notes/rebuild/APD-n Plan.md', 'notes/APD-n Notiz.md', 'tools/a.mjs', 'tools/out/zahl.json', 'catalog/index.html', 'catalog/drafts/x.js', 'template/index.html', 'references/README.md', 'tests/recordings/a.txt', ...DOCUMENTS.map(d => d[1])]) if (!existsSync(join(root, f))) E('NA-1', `${f} fehlt nach dem Umzug`);
for (const [old] of [...FOLDERS, ...DOCUMENTS]) if (existsSync(join(root, old))) E('NA-1', `${old} liegt noch am alten Ort`);
const NEW = 'siehe `notes/rebuild/APD-n Plan.md`, `tools/a.mjs` und das Designmodell\n';
same('NA-1', 'README.md', `Das Werkzeug für die Arbeit an der Vorlage und am Katalog, ${NEW}Im Designmodell 14 und in [Regeln](Designmodell.md), nicht in der Designrichtlinie Reiselogbuch.\nEine Fassung hat \`fassung/5.0.0/vorlage/index.html\`.\n`);
same('NA-1', 'tools/a.mjs', "const page = 'catalog/index.html', re = /^notes\\/rebuild\\//;\n"); same('NA-1', 'notes/rebuild/APD-n Plan.md', 'Der Plan nennt `tests/recordings/a.txt`.\n'); same('NA-1', 'v6/base/x.json', '{ "file": "tools/a.mjs" }\n'); same('NA-1', '.gitignore', 'tools/out/\n');
for (const f of fixed) same('NA-2', f, before[f]);
same('NA-2', 'CHANGELOG.md', `# Änderungen\n\nWerkzeuge in \`tools/\`.\n\n## 5.0.0 – 01.01.2030\n\n${OLD}`); same('NA-2', 'BACKLOG.md', `# Offen\n\n${NEW}\n## Erledigt\n\n${OLD}`);
same('NA-2', 'notes/APD-n Notiz.md', OLD); same('NA-2', 'tests/recordings/a.txt', 'werkzeug/a.mjs\n');
git('add', '-A'); git('commit', '-qm', 'Umzug');
for (const f of ['index.html', 'entwurf/index.html']) write(`katalog/${f}`, readFileSync(join(here, 'katalog', f), 'utf8').replace(/ Prüfung: \S+/, ''));   // die Seiten der alten Adresse bleiben dort liegen
git('add', '-A'); git('commit', '-qm', 'Alte Adresse');
const again = run('--write'); if (again.code || git('status', '--porcelain')) E('NA-3', `ein zweiter Lauf ändert etwas: ${git('status', '--porcelain').slice(0, 200)}`);
const clean = run('--check'); if (clean.code || !/^✓ Namen/m.test(clean.text)) E('NA-4', `--check nach dem Umzug nicht grün: ${clean.text.slice(0, 400)}`);

// ---------- NA-5 Gegenproben: [was, Datei, Änderung, Meldung oder null = bleibt grün] ----------
const plus = t => s => s + t, CASES = [
  ['alter Ordner im Satz', 'README.md', plus('Neu in `arbeit/APD-n Plan.md`.\n'), /README\.md:\d+: alter Name ‚arbeit‘/],
  ['alter Ordner, zusammengesetzt', 'README.md', plus('Neu in `tests/messungen`.\n'), /alter Name ‚tests\/messungen‘/],
  ['alter Name eines Dokuments', 'README.md', plus('Neu in `README - Zusammenarbeit allgemein.md`.\n'), /alter Name ‚README - Zusammenarbeit allgemein\.md‘/],
  ['alter Name im Satz', 'README.md', plus('Das steht in der Designrichtlinie 13.\n'), /alter Name ‚in der Designrichtlinie‘/],
  ['alter Ordner in einem Muster', 'tools/a.mjs', plus('const a = /^werkzeug\\/out/;\n'), /tools\/a\.mjs:\d+: alter Name ‚werkzeug‘/],
  ['alter Ordner als einzelner Text', 'tools/a.mjs', plus("join(root, 'katalog');\n"), /'katalog' ist ein alter Ordnername/],
  ['alter Ordner in einer Auswahl', 'tools/a.mjs', plus('const a = /^(fassung|arbeit)$/;\n'), /arbeit ist ein alter Ordnername/],
  ['innerer Ordner allein', 'README.md', plus('Neu in `entwurf/x.js`.\n'), /alter Name ‚entwurf\/‘/],
  ['alter Name in einem Steckbrief', 'v6/base/x.json', () => '{ "file": "werkzeug/a.mjs" }\n', /v6\/base\/x\.json:1: alter Name ‚werkzeug‘/],
  ['Verweis auf eine Datei, die es nicht gibt', 'README.md', plus('Siehe `tools/fehlt.mjs`.\n'), /‚tools\/fehlt\.mjs‘ gibt es nicht/],
  ['Verweis mit Leerzeichen ins Leere', 'README.md', plus('Siehe `notes/APD-n Fehlt ganz.md`.\n'), /‚notes\/APD-n Fehlt ganz\.md‘ gibt es nicht/],
  ['Link ins Leere', 'README.md', plus('[Plan](Plan.md)\n'), /Link ‚Plan\.md‘ führt ins Leere/],
  ['Datei am alten Ort', 'arbeit/APD-n neu.md', () => 'Text\n', /arbeit\/APD-n neu\.md liegt noch am alten Ort, neu notes\/APD-n neu\.md/],
  ['weitere Seite an der alten Adresse', 'katalog/neu.html', () => '<p>Text</p>\n', /katalog\/neu\.html liegt noch am alten Ort/],
  ['Dokument fehlt', 'Designmodell.md', () => null, /Designmodell\.md fehlt/],
  ['Zeile fehlt in ZUORDNUNG.md', 'ZUORDNUNG.md', s => s.replace(/^\| `vorlage\/`.*\n/m, ''), /‚vorlage → template‘ fehlt/],
  ['unbekannte Zeile in ZUORDNUNG.md', 'ZUORDNUNG.md', plus('| `alt/` | `neu/` | |\n'), /‚alt → neu‘ kennt tools\/rename-paths\.mjs nicht/],
  ['alter Name in einem Eintrag des CHANGELOG', 'CHANGELOG.md', plus('Neu in `werkzeug/a.mjs`.\n'), null],
  ['alter Name unter ‚Erledigt‘', 'BACKLOG.md', plus('Neu in `werkzeug/a.mjs`.\n'), null],
  ['alter Name in einem Arbeitsdokument', 'notes/APD-n Notiz.md', plus('Neu in `werkzeug/a.mjs`.\n'), null],
  ['gewöhnliche Wörter', 'README.md', plus('Werkzeug, Arbeit, Vorlage und Katalog; ein Entwurf vor dem Umbau.\n'), null],
];
for (const [what, f, change, want] of CASES) {
  const old = existsSync(join(root, f)) ? read(f) : null, now = change(old ?? ''); if (now === old) { E('NA-5', `${what}: die Gegenprobe ändert nichts`); continue; }
  if (now === null) rmSync(join(root, f)); else write(f, now);
  const r = run('--check'); if (want ? r.code !== 1 || !want.test(r.text) : r.code !== 0) E('NA-5', `${what}: ${want ? 'nicht gemeldet' : 'zu Unrecht gemeldet'}: ${r.text.slice(0, 300)}`);
  if (old === null) rmSync(join(root, f)); else write(f, old);
}

// ---------- NA-6 alte Adresse des Katalogs ----------
// Das Skript der Seite mit einer nachgebildeten Adresse ausführen: wohin leitet sie?
const target = (html, address) => { const u = new URL(address); let to = null; const location = { href: u.href, pathname: u.pathname, search: u.search, hash: u.hash, replace: t => { to = new URL(t, u).href; } };
  for (const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) runInNewContext(m[1], { location, URL }); return to; };
const page = f => readFileSync(join(here, f), 'utf8'), SITE = 'https://example.org/AppDesign/', HOME = 'katalog/index.html', DRAFTS = 'katalog/entwurf/index.html';
const REDIRECTS = [
  [HOME, 'katalog/', 'catalog/index.html'], [HOME, 'katalog/index.html', 'catalog/index.html'], [HOME, 'katalog/#menu', 'catalog/index.html#menu'], [HOME, 'katalog/?bean=sheet', 'catalog/index.html?bean=sheet'],
  [HOME, 'katalog/index.html?bean=sheet&x=%C3%A4#menu', 'catalog/index.html?bean=sheet&x=%C3%A4#menu'], [DRAFTS, 'katalog/entwurf/?bean=a#b', 'catalog/index.html?bean=a#b'],
  ['404.html', 'katalog/umsetzungsplan.pdf#page=3', 'catalog/umsetzungsplan.pdf#page=3'], ['404.html', 'katalog/entwurf/x.js?v=1', 'catalog/drafts/x.js?v=1'], ['404.html', 'fehlt.html', null], ['404.html', 'catalog/fehlt.pdf', null],
];
const wrong = (change = h => h) => REDIRECTS.filter(([f, from, to]) => target(change(page(f)), SITE + from) !== (to && SITE + to)).map(([, from, to]) => `${from} leitet nicht auf ${to ?? 'sich selbst'}`);
wrong().forEach(t => E('NA-6', t));
for (const f of [HOME, DRAFTS]) { const link = /<a href="([^"]+)"/.exec(page(f))?.[1]; if (!link || !existsSync(join(here, dirname(f), link))) E('NA-6', `${f}: der Link ohne JavaScript führt ins Leere`); }
for (const part of [' + location.search', ' + location.hash']) if (!wrong(h => h.replace(part, '')).length) E('NA-7', `ohne ‚${part.slice(3)}‘ bleibt die Prüfung grün`);
if (!wrong(h => h.replaceAll('catalog/', 'katalog/')).length) E('NA-7', 'mit dem falschen Ziel bleibt die Prüfung grün');

if (errors.length) { console.error(errors.map(e => `✗ rename-paths: ${e}`).join('\n')); process.exit(1); }
console.log(`✓ rename-paths: Umzug, Grenze zur Geschichte und zweiter Lauf stimmen, ${CASES.length} Gegenproben wie erwartet, die alte Adresse des Katalogs leitet an ${REDIRECTS.length} Fällen richtig (APD-149/NA-1 bis NA-7)`);
