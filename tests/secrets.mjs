// AppDesign · Prüfung von werkzeug/secrets.mjs, der Suche nach Passwörtern und Schlüsseln (Zentralkern-Architektur 15.11, Umsetzungsplan Schritt 1.3, APD-149/GL-1 bis APD-149/GL-6)
// Der Schlüssel ist erfunden und entsteht erst beim Lauf in einem Repo auf Zeit, damit er nirgends steht.
// Aufruf: node tests/secrets.mjs (braucht kein Playwright, beim ersten Mal Netz und Go für Gitleaks). Gegenproben, müssen rot werden:
//   --gegenprobe commits   Commits nicht geprüft · --gegenprobe files   offene Änderungen nicht geprüft · --gegenprobe allow   die Ausnahmeliste lässt alles durch · --gegenprobe push   hochgeladen wird trotz Fund
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const at = process.argv.indexOf('--gegenprobe'), broken = at >= 0 ? process.argv[at + 1] : null;
const root = fileURLToPath(new URL('../', import.meta.url)), dir = mkdtempSync(join(tmpdir(), 'secrets-test-')), errors = [], check = (ok, text) => { if (!ok) errors.push(text); };
process.on('exit', () => rmSync(dir, { recursive: true, force: true }));
const WEAKER = { commits: ['secrets.mjs', "if (git(repo, 'rev-list'", "if (false && git(repo, 'rev-list'"], files: ['secrets.mjs', 'if (!history) {', 'if (false) {'], allow: ['gitleaks.toml', "'''^reise(", "'''.*|^reise("], push: ['secrets.mjs', 'if (found.length) throw', 'if (found.length && mode !== "--push") throw'] };
for (const f of ['secrets.mjs', 'gitleaks.toml', 'external.mjs']) {
  let text = readFileSync(`${root}werkzeug/${f}`, 'utf8'); const [file, from, to] = WEAKER[broken] ?? [];
  if (broken && (!file || file === f && !text.includes(from))) { console.error(`✗ secrets: Gegenprobe ‚${broken}‘ gibt es nicht oder sie passt nicht mehr`); process.exit(2); }
  if (file === f) text = text.replace(from, () => to); writeFileSync(join(dir, f), text);
}
const key = ['ghp', randomBytes(60).toString('base64').replace(/[^A-Za-z0-9]/g, '').slice(0, 36)].join('_');   // sieht aus wie ein Zugang zu GitHub
const repo = join(dir, 'repo'), origin = join(dir, 'origin.git'), git = (...a) => { const r = spawnSync('git', ['-C', repo, ...a], { encoding: 'utf8' }); if (r.status !== 0) throw new Error(`git ${a.join(' ')}: ${r.stderr}`); return r.stdout.trim(); };
const run = (args, env) => { const r = spawnSync(process.execPath, [join(dir, 'secrets.mjs'), ...args, '--repo', repo], { encoding: 'utf8', env: { ...process.env, ...env } }); return { code: r.status, text: r.stdout + r.stderr }; };
const write = (f, t) => writeFileSync(join(repo, f), t), commit = t => { git('add', '-A'); git('commit', '-qm', t); };
const remote = () => spawnSync('git', ['-C', origin, 'rev-parse', 'main'], { encoding: 'utf8' }).stdout.trim();
const red = (id, what, r, where) => { check(r.code === 1 && r.text.includes(where), `${id} ${what} wird nicht gefunden (Rückgabewert ${r.code}): ${r.text.slice(0, 300).replaceAll(key, '…')}`); check(!r.text.includes(key), `${id} ${what}: die Meldung nennt den Wert`); };
const green = (id, what, r) => check(r.code === 0, `${id} ${what}: ${r.text.slice(0, 300).replaceAll(key, '…')}`);

mkdirSync(repo); spawnSync('git', ['init', '-q', '--bare', '-b', 'main', origin]); git('init', '-q', '-b', 'main'); git('config', 'user.email', 'test@example.com'); git('config', 'user.name', 'Test'); git('remote', 'add', 'origin', origin);
write('a.js', "const STORAGE_KEY = 'reiselogbuch.v1', OLD_STORAGE_KEY = 'reiselogbuch.muster-apd115';\n"); commit('Anfang');
green('APD-149/GL-1', 'ein Fehlalarm aus der Ausnahmeliste ist nicht grün', run(['--check']));
green('APD-149/GL-1', 'ein sauberer Stand lässt sich nicht hochladen', run(['--push', '-q', 'origin', 'main'])); const before = git('rev-parse', 'HEAD'); check(remote() === before, 'APD-149/GL-1 --push hat nichts hochgeladen');
// GL-2 offene Änderung und neue Datei
write('a.js', `const token = '${key}';\n`); red('APD-149/GL-2', 'ein Schlüssel in einer offenen Änderung', run(['--check']), 'a.js:1, noch nicht im Commit');
git('checkout', '-q', '--', 'a.js'); write('neu.txt', `${key}\n`); red('APD-149/GL-2', 'ein Schlüssel in einer neuen Datei', run(['--check']), 'neu.txt:1, noch nicht im Commit');
write('.gitignore', 'neu.txt\n'); green('APD-149/GL-2', 'eine ignorierte Datei wird gemeldet, obwohl sie nie hochgeladen wird', run(['--check'])); rmSync(join(repo, '.gitignore'));
// GL-3 im Commit, auch wenn ein späterer ihn wieder entfernt; --push lädt nichts hoch
commit('mit Schlüssel'); git('rm', '-q', 'neu.txt'); git('commit', '-qm', 'wieder entfernt');
red('APD-149/GL-3', 'ein Schlüssel in einem früheren Commit', run(['--check']), 'neu.txt:1 in Commit'); red('APD-149/GL-3', 'ein Schlüssel beim Hochladen', run(['--push', '-q', 'origin', 'main']), 'nichts hochladen'); check(remote() === before, 'APD-149/GL-3 trotz Fund hochgeladen');
red('APD-149/GL-3', 'ein Schlüssel in der Geschichte', run(['--history']), 'neu.txt:1 in Commit');
// GL-4 nur beim Zusammenführen dazugekommen
git('reset', '-q', '--hard', before); git('checkout', '-q', '-b', 'side'); write('b.js', '1;\n'); commit('Seite'); git('checkout', '-q', 'main'); write('c.js', '1;\n'); commit('main'); git('merge', '-q', '--no-commit', '--no-ff', 'side'); write('d.txt', `${key}\n`); commit('zusammengeführt');
red('APD-149/GL-4', 'ein Schlüssel aus dem Zusammenführen', run(['--check']), 'd.txt:1 in Commit'); git('reset', '-q', '--hard', before);
// GL-5 Vermerke im Code schalten nichts ab
write('a.js', `const token = '${key}'; // gitleaks:allow\n`); red('APD-149/GL-5', 'ein Schlüssel mit dem Vermerk gitleaks:allow', run(['--check']), 'a.js:1'); git('checkout', '-q', '--', 'a.js');
// GL-6 ohne Gitleaks nie grün: leerer Ordner für Werkzeuge, kein Zugriff aufs Netz
const none = run(['--push', '-q', 'origin', 'main'], { APPDESIGN_TOOLS: join(dir, 'none'), GOPROXY: 'off', GOMODCACHE: join(dir, 'mod'), GOFLAGS: '-modcacherw' }); check(none.code === 1 && /gitleaks-[\d.]+ lässt sich nicht einrichten/.test(none.text), `APD-149/GL-6 ohne Gitleaks: ${none.code} ${none.text.slice(0, 300)}`);

if (errors.length) { console.error(errors.map(e => `✗ secrets: ${e}`).join('\n')); process.exit(1); }
console.log('✓ secrets: Schlüssel in offenen Änderungen, neuen Dateien, früheren und zusammengeführten Commits werden gefunden, ohne Gitleaks wird nichts hochgeladen (APD-149/GL-1 bis GL-6)');
