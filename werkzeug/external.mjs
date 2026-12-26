// AppDesign · werkzeug/external.mjs – richtet fertige Werkzeuge in fester Version ein, außerhalb der Repos (Zentralkern-Architektur 15.11, APD-149).
// Sie liegen in ~/.cache/appdesign-tools (anders mit der Umgebungsvariablen APPDESIGN_TOOLS). Beim ersten Mal braucht es Netz, danach nicht mehr.
// Geht das Einrichten nicht, gibt es einen Fehler mit Grund: Eine Prüfung, die ihr Werkzeug nicht hat, darf nie grün sein.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { join } from 'node:path';

const root = () => process.env.APPDESIGN_TOOLS || join(homedir(), '.cache', 'appdesign-tools');
const GITLEAKS = '8.30.1';

// Erst in einen Ordner auf Zeit, dann umbenennen: Ein abgebrochenes Einrichten hinterlässt nichts Halbes
function setUp(name, install) {
  const dir = join(root(), name); if (existsSync(dir)) return dir;
  mkdirSync(root(), { recursive: true });
  const temp = mkdtempSync(join(root(), '.new-'));
  try {
    const r = install(temp);
    if (r.error || r.status !== 0) throw new Error(`${name} lässt sich nicht einrichten: ${(r.error?.message || r.stderr || r.stdout || `Rückgabewert ${r.status}`).trim().split('\n').slice(-3).join(' · ').slice(0, 400)}`);
    try { renameSync(temp, dir); } catch (e) { if (!existsSync(dir)) throw e; }   // gleichzeitig von einem anderen Lauf eingerichtet
    return dir;
  } finally { rmSync(temp, { recursive: true, force: true }); }
}

// Pakete von npm: packages nennt alle mit genauer Version, auch die mittelbar benötigten. Sind das zu viele, legt before (JJJJ-MM-TT) sie fest:
// npm nimmt dann nur, was es an diesem Tag schon gab. Ergebnis: require-Funktion für diese Pakete
export function npmPackages(name, packages, { before } = {}) {
  const dir = setUp(name, temp => {
    writeFileSync(join(temp, 'package.json'), '{"private":true}\n');
    return spawnSync('npm', ['install', '--save-exact', '--ignore-scripts', '--no-audit', '--no-fund', ...before ? [`--before=${before}`] : [], ...packages], { cwd: temp, encoding: 'utf8' });
  });
  return createRequire(join(dir, 'x.js'));
}

// Gitleaks: die fertige Datei bei GitHub ist in der Cloud gesperrt, deshalb aus dem Quellcode gebaut (rund eine Minute, braucht Go). Ergebnis: Pfad des Programms
export function gitleaks() {
  const module = 'github.com/zricethezav/gitleaks/v8', bin = join(setUp(`gitleaks-${GITLEAKS}`, temp =>
    spawnSync('go', ['install', '-ldflags', `-X ${module}/version.Version=${GITLEAKS}`, `${module}@v${GITLEAKS}`], { env: { ...process.env, GOBIN: temp }, encoding: 'utf8' })), 'gitleaks');
  const r = spawnSync(bin, ['version'], { encoding: 'utf8' });
  if (r.stdout?.trim() !== GITLEAKS) throw new Error(`Gitleaks ${GITLEAKS} startet nicht oder ist eine andere Version (${bin}): ${(r.error?.message || r.stdout || r.stderr).trim()}`);
  return bin;
}
