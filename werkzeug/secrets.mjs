// AppDesign · werkzeug/secrets.mjs – sucht mit Gitleaks nach Passwörtern und Schlüsseln, bevor etwas hochgeladen wird (Zentralkern-Architektur 15.11, APD-149).
//   node werkzeug/secrets.mjs --check                 offene Änderungen, neue Dateien und alle Commits, die noch nicht hochgeladen sind
//   node werkzeug/secrets.mjs --push origin <Zweig>   dasselbe, danach git push mit diesen Angaben; bei einem Fund oder ohne Gitleaks wird nichts hochgeladen
//   node werkzeug/secrets.mjs --history               die ganze Geschichte, soweit sie im Klon liegt (AppDesign über 10 Minuten)
//   dazu --repo <Ordner>                              anderes Repo statt AppDesign
// Ein Fund nennt Datei, Zeile und Commit, nie den Wert. Fehlalarme stehen mit Grund in werkzeug/gitleaks.toml. Rückgabewert 1 bei einem Fund oder wenn nicht geprüft werden konnte.
// Prüfung mit Gegenproben: node tests/secrets.mjs. Das Veröffentlichen ruft findSecrets vor dem Prüflauf auf.
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gitleaks } from './external.mjs';

const CONFIG = fileURLToPath(new URL('gitleaks.toml', import.meta.url)), FOUND = 9;   // eigener Rückgabewert: 1 meldet Gitleaks auch bei einem Fehler
const git = (repo, ...a) => { const r = spawnSync('git', ['-C', repo, ...a], { encoding: 'utf8', maxBuffer: 1e9 }); if (r.status !== 0) throw new Error(`git ${a[0]}: ${r.stderr.trim()}`); return r.stdout; };

// Funde als Text. base: geprüft wird, was HEAD mehr hat als dieser Stand; ohne base alles, was auf keinem Zweig von origin liegt. history: alles
export function findSecrets(repo, { base, history } = {}) {
  const bin = gitleaks(), temp = mkdtempSync(join(tmpdir(), 'secrets-')), found = [];
  const scan = (command, target, options, name) => {
    const report = join(temp, 'report.json'); rmSync(report, { force: true });
    const r = spawnSync(bin, [command, target, '--config', CONFIG, '--gitleaks-ignore-path', temp, '--ignore-gitleaks-allow', '--redact=100', '--no-banner', '--no-color', '--exit-code', String(FOUND), '--report-format', 'json', '--report-path', report, ...options], { encoding: 'utf8', maxBuffer: 1e9 });
    // Kann Gitleaks die Commits nicht lesen, meldet es das nur im Text und endet trotzdem mit 0
    if (![0, FOUND].includes(r.status) || !existsSync(report) || /\bERR\b|fatal:/.test(r.stderr)) throw new Error(`Gitleaks konnte ${repo} nicht prüfen: ${(r.error?.message || r.stderr).trim().slice(-300)}`);
    for (const f of JSON.parse(readFileSync(report, 'utf8'))) found.push(name(f));
  };
  try {
    const range = history ? '--all' : base ? `HEAD --not ${base}` : 'HEAD --not --remotes=origin';
    if (git(repo, 'rev-list', '--max-count=1', ...range.split(' ')).trim()) scan('git', repo, [`--log-opts=--diff-merges=first-parent ${range}`], f => `${f.File}:${f.StartLine} in Commit ${f.Commit.slice(0, 7)} (${f.RuleID})`);
    if (!history) {
      const files = new Set([...git(repo, 'diff', '--name-only', '-z', 'HEAD').split('\0'), ...git(repo, 'ls-files', '-z', '--others', '--exclude-standard').split('\0')].filter(Boolean)), copy = join(temp, 'files');
      for (const f of files) if (existsSync(join(repo, f)) && lstatSync(join(repo, f)).isFile()) { mkdirSync(dirname(join(copy, f)), { recursive: true }); copyFileSync(join(repo, f), join(copy, f)); }
      if (existsSync(copy)) scan('dir', copy, [], f => `${relative(copy, f.File)}:${f.StartLine}, noch nicht im Commit (${f.RuleID})`);
    }
  } finally { rmSync(temp, { recursive: true, force: true }); }
  return [...new Set(found)];
}

function main() {
  const argv = process.argv.slice(2), at = argv.indexOf('--repo'), repo = resolve(at >= 0 ? argv.splice(at, 2)[1] : fileURLToPath(new URL('../', import.meta.url))), mode = argv[0];
  if (!['--check', '--push', '--history'].includes(mode)) throw new Error('Aufruf: node werkzeug/secrets.mjs --check | --push origin <Zweig> | --history [--repo <Ordner>]');
  const found = findSecrets(repo, { history: mode === '--history' });
  if (found.length) throw new Error(`${found.length === 1 ? 'möglicher Schlüssel oder Passwort' : `${found.length} mögliche Schlüssel oder Passwörter`} in ${repo}, nichts hochladen:\n${found.map(f => `    ${f}`).join('\n')}\n  Echt: beim Anbieter ungültig machen und den Commit neu machen. Fehlalarm: mit Grund in werkzeug/gitleaks.toml`);
  console.log(`✓ secrets: ${repo}: nichts gefunden`);
  if (mode === '--push') process.exit(spawnSync('git', ['-C', repo, 'push', ...argv.slice(1)], { stdio: 'inherit' }).status ?? 1);
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) { try { main(); } catch (e) { console.error(`✗ secrets: ${e.message}`); process.exit(1); } }
