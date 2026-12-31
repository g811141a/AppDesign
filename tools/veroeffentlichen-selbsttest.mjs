// AppDesign 4.14.1 · Selbsttest des Veröffentlichungs-Skripts (APD-5 Testfall-Liste Teil E und APD-5/D-4) in Kopien der Repos
// AppDesign und Reiselogbuch, mit lokalen Schein-Remotes (kein echter Push) und nachgebildetem Pages-Lauf.
// Aufruf in AppDesign: node tools/veroeffentlichen-selbsttest.mjs (AppDesign und ReiseLogBuch liegen nebeneinander).
// Seit 5.8.0 (APD-147/T-10 bis T-12): Meldepflicht M-2 – los schreibt tools/out/wackler.json, vorbereiten bricht ab, solange ein Wackler nicht im Backlog steht.
// Seit 5.9.0 (APD-147/T-28): los startet tests/alle.mjs mit --gruen-uebernehmen (im App-Repo, im Probe-Prüflauf und mit --stufe text) und nennt ‚N übernommen‘;
// Seit 5.17.0 (APD-147/T-35 bis APD-147/T-41): Prüfstufe Werkzeug – Vorschlag, los --stufe werkzeug mit und ohne vorbereitete App, Gegenprobe VEROEFF_GEGENPROBE=werkzeug.
// gruen.json der Kopie bleibt als tests/out/gruen-probe.json im App-Repo und kommt mit der nächsten Kopie zurück.
import { mkdtempSync, mkdirSync, copyFileSync, writeFileSync, readFileSync, rmSync, cpSync, existsSync, realpathSync, readdirSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { arbeitsOrdner, releaseName, checkVersions as checkVersionsQuelle } from '../tests/version.mjs';

const QUELLE = fileURLToPath(new URL('../../', import.meta.url)), TMP = mkdtempSync(join(tmpdir(), 'veroeff-'));
let r;   // letzte Ausgabe des Skripts – bei einem roten Fall mit ausgegeben
const fehler = [], pruefe = (ok, t) => { console.log(`${ok ? '✓' : '✗'} ${t}`); if (!ok) { fehler.push(t); console.log((r?.text || '').trim().split('\n').slice(-6).map(l => '    | ' + l).join('\n')); } };
const git = (dir, ...a) => execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const lies = (dir, f) => readFileSync(join(dir, f), 'utf8');
const schreibe = (dir, f, t) => writeFileSync(join(dir, f), t);
const ersetze = (dir, f, a, b) => schreibe(dir, f, lies(dir, f).replace(a, b));
let nr = 0;

const OLD_PLACE = 'tests/alter-ort.mjs', newPlace = t => t === "new URL('../../AppDesign/tests/recordings/', import.meta.url);\n";
// Kopie beider Repos (Arbeitsstand, ohne Bilder und node_modules) mit Schein-Remote, auf einem Vorbereitungs-Zweig.
function kopie() {
  const wurzel = join(TMP, String(++nr)), dirs = {};
  for (const repo of ['AppDesign', 'ReiseLogBuch']) {
    const von = join(QUELLE, repo), nach = join(wurzel, repo), origin = join(wurzel, 'origin', repo + '.git');
    for (const f of git(von, 'ls-files', '-z', '-co', '--exclude-standard').split('\0').filter(f => f && !f.startsWith('references/'))) {
      mkdirSync(dirname(join(nach, f)), { recursive: true }); copyFileSync(join(von, f), join(nach, f));
    }
    // eine Prüfung der App, die die Messungen noch am alten Ort liest (Umsetzungsplan Schritt 1.6, APD-149)
    if (repo === 'ReiseLogBuch') writeFileSync(join(nach, OLD_PLACE), "new URL('../../AppDesign/tests/messungen/', import.meta.url);\n");
    execFileSync('git', ['init', '-q', '--bare', '-b', 'main', origin]);
    git(nach, 'init', '-q', '-b', 'main'); git(nach, 'config', 'user.email', 'test@example.com'); git(nach, 'config', 'user.name', 'Selbsttest');
    git(nach, 'add', '-A'); git(nach, 'commit', '-qm', 'Ausgangsstand'); git(nach, 'remote', 'add', 'origin', origin); git(nach, 'push', '-q', 'origin', 'main');
    git(nach, 'checkout', '-q', '-b', 'vorbereitung-test');
    dirs[repo] = nach;
  }
  // seit 5.21.0 (APD-191): das Repo mit dem Selbsttest daneben, nachgebildet – SCHEIN_IMPORT_ROT=1 → rot; schreibt, gegen welche Version der App es lief
  const imp = join(wurzel, 'ReiseLogBuch-Import');
  mkdirSync(join(imp, 'werkzeug/node_modules'), { recursive: true });
  writeFileSync(join(imp, 'werkzeug/pruefen.mjs'), `import { readFileSync, writeFileSync } from 'node:fs';
const v = readFileSync(new URL('../../ReiseLogBuch/index.html', import.meta.url), 'utf8').match(/const APP_VERSION = '([\\d.]+)'/)[1];
writeFileSync(new URL('../lief', import.meta.url), v + ' ' + process.argv.slice(2).join(' '));
process.exit(process.env.SCHEIN_IMPORT_ROT ? 1 : 0);
`);
  return { ad: dirs.AppDesign, app: dirs.ReiseLogBuch, imp };
}
// Die App liest die Messungen schon am neuen Ort, wie nach ihrer ersten Version seit der Umbenennung. Sonst ändert vorbereiten ihre Prüfungen, und die Stufen Text und Werkzeug scheiden zu Recht aus (APD-149/NA-9)
const atNewPlace = k => { for (const f of readdirSync(join(k.app, 'tests')).filter(f => f.endsWith('.mjs'))) if (lies(k.app, `tests/${f}`).includes('AppDesign/tests/messungen/')) schreibe(k.app, `tests/${f}`, lies(k.app, `tests/${f}`).replaceAll('AppDesign/tests/messungen/', 'AppDesign/tests/recordings/')); };
const skript = (k, env, ...a) => {
  const r = spawnSync(process.execPath, [join(k.ad, 'tools/veroeffentlichen.mjs'), ...a, '--ad-dir', k.ad], { encoding: 'utf8',
    env: { ...process.env, VEROEFF_WARTE_MS: '1', VEROEFF_PAGES: 'success', ...env } });
  return { code: r.status, text: r.stdout + r.stderr };
};
const remote = (k, repo, ref = 'main') => git(k[repo], 'ls-remote', 'origin', ref);
const commitAlle = (k, t) => { for (const d of [k.ad, k.app]) { git(d, 'add', '-A'); git(d, 'commit', '-qm', t, '--allow-empty'); } };
// Texte, die Claude zwischen ‚vorbereiten‘ und ‚los‘ schreibt; Prüfungen der App nachgebildet (SCHEIN_ROT=1 → rot).
function texte(k, X, Y) {
  ersetze(k.ad, 'CHANGELOG.md', /\n## /, `\n## ${X} – 01.01.2030 (Neben)\n\n**Selbsttest**\n\n- AD-Bean: keine, weil Selbsttest (0 Nr. 25, seit 4.64.0)\n\n## `);
  ersetze(k.app, 'CHANGELOG.md', /\n## /, `\n## ${Y} – 01.01.2030 (Neben)\n\nTestfälle P-99\n\n**P-99/0 – Version prüfen**\n1. Versionszeile ansehen. Erwartet: Reiselogbuch ${Y} · AppDesign ${X}\n\n## `);
  // seit 4.42.0 (APD-85/W-11): SCHEIN_WACKELT=1 → ein Wackler in tests/out/wackelt.json (seit 5.8.0, APD-147/T-10 bis T-12: ein anderer Wert ist der Name des Wacklers)
  // seit 5.9.0 (APD-147/T-28): tests/out/argv-los = Aufrufparameter, SCHEIN_UEBERNOMMEN=n → n übernommene Prüfungen in tests/out/uebernommen.json
  // seit 4.47.0 (APD-102): tests/out/geprueft = geprüfter Stand (Baum von HEAD); SCHEIN_MAIN_NEU=[origin, datei, inhalt] → während des
  // Prüflaufs kommt ein neuer Commit auf main dieses Remotes (APD-102/M-5, M-6)
  schreibe(k.app, 'tests/alle.mjs', `import { mkdirSync, writeFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
mkdirSync('tests/out', { recursive: true });
writeFileSync('tests/out/wackelt.json', JSON.stringify(process.env.SCHEIN_WACKELT ? [process.env.SCHEIN_WACKELT === '1' ? 'ablauf-blatt · webkit' : process.env.SCHEIN_WACKELT] : []));
writeFileSync('tests/out/geprueft', execFileSync('git', ['rev-parse', 'HEAD^{tree}'], { encoding: 'utf8' }).trim());
writeFileSync('tests/out/argv-los', JSON.stringify(process.argv.slice(2)));
writeFileSync('tests/out/uebernommen.json', JSON.stringify(Array.from({ length: +(process.env.SCHEIN_UEBERNOMMEN || 0) }, (_, i) => 'schein-' + i + ' · chromium')));
if (process.env.SCHEIN_MAIN_NEU) { const [origin, datei, inhalt] = JSON.parse(process.env.SCHEIN_MAIN_NEU), d = mkdtempSync(join(tmpdir(), 'main-neu-'));
  const g = (...a) => execFileSync('git', ['-C', d, ...a], { stdio: 'ignore' });
  execFileSync('git', ['clone', '-q', origin, d], { stdio: 'ignore' }); g('config', 'user.email', 'test@example.com'); g('config', 'user.name', 'Selbsttest');
  writeFileSync(join(d, datei), inhalt); g('add', '-A'); g('commit', '-qm', 'main während des Prüflaufs'); g('push', '-q', 'origin', 'HEAD:main'); }
process.exit(+(process.env.SCHEIN_ROT || 0));
`);
}
// APD-102: ein neuer Commit auf main des Remotes (wie eine Übergabe aus einer anderen Sitzung), der Vorbereitungs-Zweig bleibt ausgecheckt
const originVon = (k, repo) => git(k[repo], 'remote', 'get-url', 'origin');
function mainNeu(k, repo, datei, inhalt) {
  const d = join(TMP, `neu-${++nr}`);
  execFileSync('git', ['clone', '-q', originVon(k, repo), d]); git(d, 'config', 'user.email', 'test@example.com'); git(d, 'config', 'user.name', 'Selbsttest');
  schreibe(d, datei, inhalt); git(d, 'add', '-A'); git(d, 'commit', '-qm', `main neuer: ${datei}`); git(d, 'push', '-q', 'origin', 'HEAD:main');
  return git(d, 'rev-parse', 'HEAD');
}
const geprueft = k => { try { return lies(k.app, 'tests/out/geprueft').trim(); } catch { return ''; } };
const istIn = (dir, sha, ref) => { try { git(dir, 'merge-base', '--is-ancestor', sha, ref); return true; } catch { return false; } };
const V0 = arbeitsOrdner(pathToFileURL(join(QUELLE, 'AppDesign') + '/'));   // seit 5.0.0 (APD-145/T-12): Arbeitsstand vN/
const X0 = lies(join(QUELLE, 'AppDesign'), `${V0}/ui.js`).match(/const AD_VERSION = '([\d.]+)'/)[1];
const Y0 = lies(join(QUELLE, 'ReiseLogBuch'), 'index.html').match(/const APP_VERSION = '([\d.]+)'/)[1];
const hoch = v => v.replace(/^(\d+)\.(\d+)\.\d+$/, (_, a, b) => `${a}.${+b + 1}.0`);
const X = hoch(X0), Y = hoch(Y0);
const esc = v => v.replace(/\./g, '\\.');

try {
  // ——— Kopie 1: APD-5/D-4 und APD-5/E-2 (Fassung gibt es schon) ———
  let k = kopie();
  r = skript(k, {}, 'vorbereiten', '--ad', X);
  // seit 4.58.0: die App kann auf einer älteren Fassung stehen als AppDesign (nicht gehoben) – verglichen wird mit ihrer eigenen Fassung F0
  const F0 = lies(join(QUELLE, 'ReiseLogBuch'), 'index.html').match(/const AD_NEEDED = '([\d.]+)'/)[1];
  pruefe(r.code === 0 && new RegExp(`Reiselogbuch nutzt die Fassung ${F0.replace(/\./g, '\\.')}`).test(r.text) && lies(k.app, 'index.html').includes(`AD_NEEDED = '${F0}'`),
    'APD-5/D-4 nur AppDesign erhöht: Skript nennt die App auf der älteren Fassung und hebt sie nicht');
  // APD-142/S-8 (seit 5.5.0): vorbereiten --ad setzt AD_VERSION auch in vN/serviceworker.js, die Fassung X enthält serviceworker.js mit dieser Version
  pruefe(lies(k.ad, `${V0}/serviceworker.js`).includes(`const AD_VERSION = '${X}';`) && lies(k.ad, `${V0}/serviceworker.js`).startsWith(`// AppDesign ${X} ·`) &&
    lies(k.ad, `fassung/${X}/serviceworker.js`).includes(`const AD_VERSION = '${X}';`), `APD-142/S-8 vorbereiten --ad ${X}: ${V0}/serviceworker.js und fassung/${X}/serviceworker.js nennen AD_VERSION ${X}`);
  // APD-165/T-3 (seit 5.16.0): X liegt noch nicht auf origin/main – der Hinweis nennt es nicht ‚schon veröffentlicht‘
  pruefe(new RegExp(`Reiselogbuch nutzt die Fassung ${esc(F0)} .*: nach dem Veröffentlichen von ${esc(X)}: vorbereiten --app reiselogbuch=X\\.Y\\.Z --fassung ${esc(X)} bzw\\. zusammen mit --ad`).test(r.text) &&
    !/schon veröffentlicht/.test(r.text), `APD-165/T-3 direkt nach vorbereiten --ad ${X}: der Hinweis nennt ${X} nicht ‚schon veröffentlicht‘`);

  // ——— APD-164 (seit 5.3.0): vorbereiten --app … --fassung A hebt die App auf eine schon veröffentlichte Fassung (V-1 bis V-4, V-6) ———
  // AppDesign X wie veröffentlicht: der Stand von D-4 kommt auf main der Kopie (fassung/X/ auf origin/main, neuer als F0)
  git(k.ad, 'add', '-A'); git(k.ad, 'commit', '-qm', `AppDesign ${X} veröffentlicht`); git(k.ad, 'push', '-q', 'origin', 'HEAD:main');
  const beide = () => [git(k.ad, 'status', '--porcelain'), git(k.app, 'status', '--porcelain')].join('|'), fassungen = () => readdirSync(join(k.ad, 'fassung')).join();
  // APD-164/V-5 (seit 5.3.0; seit 5.16.0 mit veröffentlichter Fassung X, APD-165/T-3): derselbe Hinweis nennt beide Wege – --fassung (schon veröffentlicht) und zusammen mit --ad
  r = skript(k, {}, 'vorbereiten', '--app', `reiselogbuch=${Y}`);
  pruefe(r.code === 0 && new RegExp(`Reiselogbuch nutzt die Fassung ${esc(F0)} .*: vorbereiten --app reiselogbuch=X\\.Y\\.Z --fassung ${esc(X)} \\(schon veröffentlicht\\) bzw\\. zusammen mit --ad: vorbereiten --ad … --app reiselogbuch=X\\.Y\\.Z`).test(r.text),
    'APD-164/V-5 der Hinweis auf die ältere Fassung nennt --fassung (schon veröffentlicht) und den Weg mit --ad');
  git(k.app, 'checkout', '-q', '--', '.');
  // APD-165/T-2 (seit 5.16.0): --fassung ohne --app nennt den Fehler
  const stand165 = beide();
  r = skript(k, {}, 'vorbereiten', '--fassung', X);
  pruefe(r.code === 1 && new RegExp(`--fassung ${esc(X)} braucht --app`).test(r.text) && beide() === stand165, 'APD-165/T-2 --fassung ohne --app → Abbruch ‚braucht --app‘, nichts geändert');
  // APD-165/T-1 (seit 5.16.0): der Zweig liegt hinter origin/main (fassung/X/ fehlt im Arbeitsordner) – README der App nennt die Richtlinien-Version der Fassung X,
  // nicht des Arbeitsstands (X0); mit dem alten Rückgriff (VEROEFF_GEGENPROBE=fassungstext) rot
  git(k.ad, 'checkout', '-q', '-b', 'hinter', 'HEAD~1');
  const t1 = env => {
    r = skript(k, env, 'vorbereiten', '--app', `reiselogbuch=${Y}`, '--fassung', X);
    const readme = lies(k.app, 'README.md');
    git(k.app, 'checkout', '-q', '--', '.');
    return r.code === 0 && !existsSync(join(k.ad, 'fassung', X)) && readme.includes(`| AppDesign | ${X} |`) && readme.includes(`| Designrichtlinie allgemein | ${X} |`);
  };
  pruefe(!t1({ VEROEFF_GEGENPROBE: 'fassungstext' }), 'APD-165/T-1 Gegenprobe: mit dem stillen Rückgriff auf den Arbeitsstand ist APD-165/T-1 rot');
  pruefe(t1({}), `APD-165/T-1 Zweig hinter origin/main: die Texte kommen aus fassung/${X}/ auf origin/main (Designrichtlinie allgemein ${X}, nicht ${X0})`);
  git(k.ad, 'checkout', '-q', 'vorbereitung-test');
  let stand164 = beide();
  r = skript(k, {}, 'vorbereiten', '--ad', hoch(X), '--app', `reiselogbuch=${Y}`, '--fassung', X);
  pruefe(r.code === 1 && /--ad [\d.]+ und --fassung [\d.]+ zusammen/.test(r.text) && beide() === stand164 && !existsSync(join(k.ad, 'fassung', hoch(X))),
    'APD-164/V-4 --ad und --fassung zusammen → Abbruch, nichts geändert');
  // V-1: index.html (AD_NEEDED, beide Pfade), sw.js und tests/*.mjs laden fassung/X/; README, PROMPT.md, eigene Designrichtlinie und BACKLOG-Kopf
  // nennen AppDesign X und die Richtlinien-Versionen der Fassung X; AppDesign bleibt unverändert (keine neue Fassung, git status leer)
  const versionIn = f => lies(k.ad, `fassung/${X}/${releaseName(f)}`).match(/\*\*Version (\d+\.\d+\.\d+)\*\*/)[1];
  const RA = versionIn('Designmodell.md'), ZUS = versionIn('Zusammenarbeitsmodell.md');
  const v1 = async env => {
    const f0 = fassungen();
    r = skript(k, env, 'vorbereiten', '--app', `reiselogbuch=${Y}`, '--fassung', X);
    const h = lies(k.app, 'index.html'), sw = lies(k.app, 'sw.js'), ref = `../AppDesign/fassung/${X}/`, readme = lies(k.app, 'README.md');
    const tests = git(k.app, 'ls-files', 'tests/*.mjs').split('\n').filter(Boolean).map(f => lies(k.app, f)).join('\n');
    const v = await checkVersionsQuelle(pathToFileURL(k.app + '/'));
    return r.code === 0 && new RegExp(`Reiselogbuch → ${esc(Y)} \\(Fassung ${esc(X)}\\)`).test(r.text) && !v.length &&
      h.includes(`const AD_NEEDED = '${X}';`) && h.includes(`"${ref}ui.js"`) && h.includes(`"${ref}design.css"`) && !h.includes(`fassung/${F0}/`) &&
      // seit 5.5.0 (APD-142/S-8): sw.js mit 5 Zeilen – CACHE und AD_FASSUNG gesetzt, serviceworker.js eingebunden, ui.js und design.css nicht genannt
      sw.includes(`const CACHE = 'reiselogbuch-${Y}';`) && sw.includes(`const AD_FASSUNG = '${ref}';`) && sw.includes("importScripts(AD_FASSUNG + 'serviceworker.js');") &&
      !/ui\.js|design\.css/.test(sw) && !sw.includes(`fassung/${F0}/`) &&
      newPlace(lies(k.app, OLD_PLACE)) && !tests.includes('AppDesign/tests/messungen/') && tests.includes(`'../../AppDesign/fassung/${X}/tests/`) && !tests.includes(`AppDesign/fassung/${F0}/tests/`) &&
      readme.includes(`| AppDesign | ${X} |`) && readme.includes(`| Designrichtlinie allgemein | ${RA} |`) && readme.includes(`| Zusammenarbeit allgemein | ${ZUS} |`) &&
      readme.includes(`AppDesign/blob/main/fassung/${X}/README%20-%20Designrichtlinie%20allgemein.md`) &&
      lies(k.app, 'PROMPT.md').includes(`Reiselogbuch ${Y} · AppDesign ${X} (Designrichtlinie allgemein ${RA}) · Designrichtlinie Reiselogbuch ${Y} · Zusammenarbeit allgemein ${ZUS}`) &&
      lies(k.app, 'README - Designrichtlinie Reiselogbuch.md').includes(`Designrichtlinie allgemein aus AppDesign (Version ${RA})`) &&
      new RegExp(`Aktuelle Version: Reiselogbuch ${esc(Y)} · AppDesign ${esc(X)}$`, 'm').test(lies(k.app, 'BACKLOG.md')) &&
      !git(k.ad, 'status', '--porcelain') && fassungen() === f0;
  };
  // V-6 zuerst (danach die App zurück auf den Ausgangsstand), dann V-1
  pruefe(!(await v1({ VEROEFF_GEGENPROBE: 'fassung' })), 'APD-164/V-6 Gegenprobe: übernimmt die Zeile F = … --fassung nicht, ist V-1 rot');
  git(k.app, 'checkout', '-q', '--', '.');
  pruefe(!(await v1({ VEROEFF_GEGENPROBE: 'recordings' })) && r.code === 0 && !newPlace(lies(k.app, OLD_PLACE)), 'APD-149/NA-8 Gegenprobe: ersetzt vorbereiten den alten Ort der Messungen nicht, ist APD-164/V-1 rot');
  git(k.app, 'checkout', '-q', '--', '.');
  pruefe(await v1({}), `APD-164/V-1 vorbereiten --app reiselogbuch=${Y} --fassung ${X}: index.html, sw.js (CACHE, AD_FASSUNG – APD-142/S-8) und tests/ laden fassung/${X}/, AD_NEEDED = ${X}, ` +
    `README, PROMPT.md, eigene Designrichtlinie und BACKLOG nennen AppDesign ${X} (Designrichtlinie allgemein ${RA}, Zusammenarbeit allgemein ${ZUS}), version.mjs grün, AppDesign unverändert`);
  // V-3: die App steht jetzt auf X – X (gleich alt) und F0 (älter) brechen ab
  stand164 = beide();
  const v3 = [X, F0].map(A => { r = skript(k, {}, 'vorbereiten', '--app', `reiselogbuch=${hoch(Y)}`, '--fassung', A);
    return r.code === 1 && new RegExp(`Fassung ${esc(A)} ist nicht neuer als ihre bisherige Fassung ${esc(X)} – nichts geändert`).test(r.text); });
  pruefe(v3.every(Boolean) && beide() === stand164, `APD-164/V-3 --fassung gleich alt (${X}) bzw. älter (${F0}) als die Fassung der App → Abbruch, nichts geändert`);

  mkdirSync(join(k.ad, 'fassung', hoch(X)), { recursive: true }); schreibe(k.ad, `fassung/${hoch(X)}/ui.js`, '');
  const vorher = git(k.ad, 'status', '--porcelain');
  r = skript(k, {}, 'vorbereiten', '--ad', hoch(X));
  pruefe(r.code === 1 && /gibt es schon/.test(r.text) && git(k.ad, 'status', '--porcelain') === vorher, 'APD-5/E-2 Fassung gibt es schon → Abbruch, nichts geändert');
  // APD-164/V-2: fassung/<hoch(X)>/ liegt jetzt nur im Arbeitsordner, nicht auf origin/main
  stand164 = beide();
  r = skript(k, {}, 'vorbereiten', '--app', `reiselogbuch=${hoch(Y)}`, '--fassung', hoch(X));
  pruefe(r.code === 1 && new RegExp(`Fassung ${esc(hoch(X))} liegt nicht auf origin/main`).test(r.text) && beide() === stand164,
    `APD-164/V-2 --fassung ${hoch(X)} nur im Arbeitsordner, nicht auf origin/main → Abbruch, nichts geändert`);

  // ——— Kopie 1b: APD-145/T-12 (seit 5.0.0) Hauptversion – vorbereiten setzt die Version nur im neuen Ordner, der alte bleibt unberührt ———
  k = kopie();
  const N = +V0.slice(1) + 1, XH = `${N}.0.0`, altUi = lies(k.ad, `${V0}/ui.js`), altCss = lies(k.ad, `${V0}/design.css`);
  const stand1b = git(k.ad, 'status', '--porcelain');
  r = skript(k, {}, 'vorbereiten', '--ad', XH);
  pruefe(r.code === 1 && new RegExp(`zuerst den Ordner v${N}/`).test(r.text) && git(k.ad, 'status', '--porcelain') === stand1b,
    `APD-145/T-12 Hauptversion ${XH} ohne Ordner v${N}/ → Abbruch, nichts geändert`);
  cpSync(join(k.ad, V0), join(k.ad, `v${N}`), { recursive: true }); commitAlle(k, `v${N} als Kopie`);
  r = skript(k, {}, 'vorbereiten', '--ad', XH);
  pruefe(r.code === 0 && lies(k.ad, `v${N}/ui.js`).includes(`const AD_VERSION = '${XH}';`) && lies(k.ad, `v${N}/design.css`).includes(`--ad-version: "${XH}";`) &&
    lies(k.ad, `${V0}/ui.js`) === altUi && lies(k.ad, `${V0}/design.css`) === altCss &&
    lies(k.ad, `fassung/${XH}/ui.js`) === lies(k.ad, `v${N}/ui.js`) && lies(k.ad, 'template/index.html').includes(`../fassung/${XH}/ui.js"`),
    `APD-145/T-12 Hauptversion ${XH}: Version in v${N}/, ${V0}/ unberührt, fassung/${XH}/ aus v${N}/`);

  // ——— Kopie 2: APD-5/E-1, APD-5/E-2, APD-5/E-3, APD-5/E-4, APD-5/E-6 (hängt), APD-5/E-8 (--nur-app), APD-5/E-7 ———
  k = kopie(); const adStart = remote(k, 'ad');
  r = skript(k, {}, 'vorbereiten', '--ad', X, '--app', `reiselogbuch=${Y}`);
  pruefe(r.code === 0, `APD-5/E-1 vorbereiten --ad ${X} --app reiselogbuch=${Y} läuft durch`);
  const { checkVersions } = await import(pathToFileURL(join(k.ad, 'tests/version.mjs')));
  const { checkDocs, checkCollab } = await import(pathToFileURL(join(k.ad, 'tests/doku.mjs')));
  const appUrl = pathToFileURL(k.app + '/');
  const v = await checkVersions(appUrl);
  pruefe(!v.length, `APD-5/E-1 danach version.mjs grün${v.length ? ': ' + v.join(' | ') : ''}`);
  // CHANGELOG, Testfälle und die Zeile der Versionsgeschichte schreibt Claude erst nach ‚vorbereiten‘ – nur diese Meldungen sind hier erlaubt
  // (seit 4.63.0 auch APD-135/M-2: seit 4.61.0 rot, unbemerkt, weil kein Skript diesen Selbsttest startete – APD-135/C-47).
  const d = [...checkDocs(appUrl, 'Reiselogbuch'), ...checkCollab(appUrl, 'Reiselogbuch')].filter(e => !/CHANGELOG|APD-135\/M-2 .*Versionsgeschichte/.test(e));
  pruefe(!d.length, `APD-5/E-1 danach doku.mjs grün (außer CHANGELOG)${d.length ? ': ' + d.join(' | ') : ''}`);
  pruefe(lies(k.app, 'index.html').includes(`../AppDesign/fassung/${X}/ui.js"`) && lies(k.app, 'tests/hig.mjs').includes(`AppDesign/fassung/${X}/tests/`) &&
    lies(k.app, 'README.md').includes(`AppDesign/blob/main/fassung/${X}/README%20-%20Designrichtlinie%20allgemein.md`) && !/blob\/v\d/.test(lies(k.app, 'README.md')) &&
    lies(k.ad, `fassung/${X}/README - Zusammenarbeit allgemein.md`).length > 0,
    'APD-5/E-1 App lädt die Fassung, Prüfskripte binden ihre Prüfungen ein, README verlinkt den Richtlinien-Text der Fassung (APD-5/D-2, APD-5/D-6)');
  const stand = git(k.app, 'status', '--porcelain');
  r = skript(k, {}, 'vorbereiten', '--ad', X, '--app', `reiselogbuch=${Y}`);
  pruefe(r.code === 1 && /nicht höher/.test(r.text) && git(k.app, 'status', '--porcelain') === stand, 'APD-5/E-2 Version nicht höher → Abbruch, nichts geändert');
  r = skript(k, {}, 'los');
  pruefe(r.code === 1 && /offene Änderungen/.test(r.text), 'APD-5/E-3 offene Änderungen ohne Commit → Abbruch');
  commitAlle(k, 'Versionen');
  r = skript(k, {}, 'los');
  pruefe(r.code === 1 && /CHANGELOG/.test(r.text), 'APD-5/E-3 CHANGELOG-Eintrag fehlt → Abbruch');
  texte(k, X, Y); commitAlle(k, 'Texte');
  git(k.app, 'checkout', '-q', 'main'); git(k.app, 'merge', '-q', '--ff-only', 'vorbereitung-test');   // vorbereitet, aber auf main
  r = skript(k, {}, 'los');
  pruefe(r.code === 1 && /Reiselogbuch: steht auf main/.test(r.text) && remote(k, 'ad') === adStart, 'APD-5/E-3 falscher Zweig (main) → Abbruch vor dem Push');
  git(k.app, 'checkout', '-q', 'vorbereitung-test'); git(k.app, 'branch', '-f', 'main', 'origin/main');
  ersetze(k.ad, `${V0}/ui.js`, /$/, '\n// nachträglich geändert\n'); commitAlle(k, `${V0} geändert`);
  r = skript(k, {}, 'los');
  pruefe(r.code === 1 && /weicht von fassung/.test(r.text), `APD-5/E-3 ${V0}/ nach dem Anlegen der Fassung geändert → Abbruch (APD-5/D-5)`);
  r = skript(k, {}, 'fassung'); commitAlle(k, 'Fassung neu');
  pruefe(r.code === 0, 'Fassung neu angelegt (vor dem Veröffentlichen erlaubt)');
  const mainVorher = [remote(k, 'ad'), remote(k, 'app')].join();
  r = skript(k, { SCHEIN_ROT: '1' }, 'los');
  pruefe(r.code === 1 && /rot – nichts veröffentlicht/.test(r.text) && [remote(k, 'ad'), remote(k, 'app')].join() === mainVorher, 'APD-5/E-4 eine Prüfung rot → Abbruch, nichts veröffentlicht');
  r = skript(k, { VEROEFF_PAGES: 'haengt', VEROEFF_PAGES_MAX_S: '1' }, 'los');
  pruefe(r.code === 1 && /nicht fertig/.test(r.text) && /--nur-app/.test(r.text) && remote(k, 'app') === mainVorher.split(',')[1],
    'APD-5/E-6 Pages-Lauf von AppDesign hängt → Abbruch nach der Zeitgrenze, App unverändert, Hinweis ‚--nur-app‘');
  pruefe(git(k.ad, 'show', `origin/main:fassung/${X}/ui.js`).includes(`'${X}'`) && git(k.ad, 'show', `origin/main:${V0}/ui.js`).includes(`'${X}'`) &&
    git(k.ad, 'log', '-1', '--format=%P', 'origin/main').split(' ').length === 2 && !git(k.ad, 'ls-remote', '--tags', 'origin'),
    'APD-5/E-5 AppDesign mit Fassung --no-ff auf main, ohne Markierung (Schein-Remote)');
  r = skript(k, {}, 'los');
  pruefe(r.code === 1 && /schon veröffentlicht/.test(r.text), 'APD-5/E-2 AppDesign schon veröffentlicht → los ohne --nur-app bricht ab');
  r = skript(k, {}, 'los', '--nur-app');
  pruefe(r.code === 0 && /Fertig/.test(r.text) && git(k.app, 'show', 'origin/main:index.html').includes(`APP_VERSION = '${Y}'`) &&
    git(k.app, 'log', '-1', '--format=%P', 'origin/main').split(' ').length === 2, 'APD-5/E-7/E-8 los --nur-app: App mit --no-ff auf main, ‚Fertig‘ mit Zusammenfassung');

  // ——— Kopie 3: APD-5/E-6 (failure bei AppDesign) ———
  k = kopie();
  skript(k, {}, 'vorbereiten', '--ad', X, '--app', `reiselogbuch=${Y}`); texte(k, X, Y); commitAlle(k, 'bereit');
  const appVorher = remote(k, 'app');
  r = skript(k, { VEROEFF_PAGES: 'failure' }, 'los');
  pruefe(r.code === 1 && /failure/.test(r.text) && remote(k, 'app') === appVorher, 'APD-5/E-6 Pages-Lauf von AppDesign ‚failure‘ → Abbruch, App unverändert');

  // ——— Kopie 4: APD-5/E-7 alles grün in einem Lauf, APD-5/E-8 App scheitert ———
  k = kopie();
  skript(k, {}, 'vorbereiten', '--ad', X, '--app', `reiselogbuch=${Y}`); texte(k, X, Y); commitAlle(k, 'bereit');
  r = skript(k, { VEROEFF_PAGES: 'success,failure' }, 'los');
  pruefe(r.code === 1 && /lädt weiter ihre bisherige Fassung/.test(r.text) && /los --nur-app/.test(r.text), 'APD-5/E-8 AppDesign online, App scheitert → Hinweis, die App lädt weiter ihre alte Fassung');
  k = kopie();
  skript(k, {}, 'vorbereiten', '--ad', X, '--app', `reiselogbuch=${Y}`); texte(k, X, Y); commitAlle(k, 'bereit');
  r = skript(k, { SCHEIN_WACKELT: '1', SCHEIN_UEBERNOMMEN: '2' }, 'los');
  pruefe(r.code === 0 && /⚠ 1 Prüfung wackelt \(rot unter Last, allein grün – APD-85\): Reiselogbuch: ablauf-blatt · webkit/.test(r.text), 'APD-85/W-11 Wackler in der Zusammenfassung, Version trotzdem veröffentlicht');
  // APD-147/T-28 (seit 5.9.0): los gibt tests/alle.mjs den Schalter --gruen-uebernehmen und nennt im Ergebnis ‚Reiselogbuch: 2 übernommen‘ (tests/out/uebernommen.json)
  { let av = null; try { av = JSON.parse(lies(k.app, 'tests/out/argv-los')); } catch {}
    pruefe(r.code === 0 && Array.isArray(av) && av.includes('--gruen-uebernehmen') &&
      /Fertig[\s\S]*\n  Grüne Ergebnisse übernommen \(früherer Prüflauf dieser Version, Prüfsumme gleich – APD-147 B\): Reiselogbuch: 2 übernommen\n/.test(r.text),
      `APD-147/T-28 los: tests/alle.mjs mit --gruen-uebernehmen (${JSON.stringify(av)}), Ergebnis nennt ‚Reiselogbuch: 2 übernommen‘`); }
  pruefe(r.code === 0 && new RegExp(`AppDesign ${X.replace(/\./g, '\\.')}: Commit`).test(r.text) && new RegExp(`Reiselogbuch ${Y.replace(/\./g, '\\.')}: Commit`).test(r.text) &&
    r.text.indexOf(`✓ AppDesign ${X}: `) < r.text.indexOf(`✓ Reiselogbuch ${Y}: `) && r.text.indexOf(`✓ AppDesign ${X}: `) >= 0, 'APD-5/E-7 los: erst AppDesign, dann die App, ‚Fertig‘ mit Versionen, Commits und Pages-Läufen');
  pruefe(r.code === 0 && !/main ist neuer/.test(r.text) && !/main hat sich während/.test(r.text), 'APD-102/M-1 main nicht neuer: kein Zusammenführen vor dem Prüflauf, kein Hinweis');
  // APD-191/T-1 (seit 5.21.0): vor dem Prüflauf lief der Selbsttest von ReiseLogBuch-Import gegen die vorbereitete Version
  pruefe(r.code === 0 && existsSync(join(k.imp, 'lief')) && lies(k.imp, 'lief') === `${Y} --selbsttest` && r.text.indexOf('— Selbsttest ReiseLogBuch-Import') >= 0 &&
    r.text.indexOf('— Selbsttest ReiseLogBuch-Import') < r.text.indexOf('— Prüfungen Reiselogbuch'), `APD-191/T-1 los: Selbsttest von ReiseLogBuch-Import gegen Reiselogbuch ${Y}, vor dem Prüflauf`);
  {
    const k = kopie(), vorher = () => [remote(k, 'ad'), remote(k, 'app')].join();
    skript(k, {}, 'vorbereiten', '--ad', X, '--app', `reiselogbuch=${Y}`); texte(k, X, Y); commitAlle(k, 'bereit');
    const stand = vorher();
    // APD-191/T-2 rot → Abbruch · APD-191/T-3 Repo bzw. node_modules fehlt → Abbruch vor allem · APD-191/T-4 Gegenprobe: ohne die Selbsttests ginge die Version trotz rotem Import hinaus
    let r = skript(k, { SCHEIN_IMPORT_ROT: '1' }, 'los');
    pruefe(r.code === 1 && /Selbsttest ReiseLogBuch-Import rot gegen Reiselogbuch/.test(r.text) && !/— Prüfungen Reiselogbuch/.test(r.text) && vorher() === stand, 'APD-191/T-2 Selbsttest des Imports rot → Abbruch vor dem Prüflauf, nichts veröffentlicht');
    rmSync(join(k.imp, 'werkzeug/node_modules'), { recursive: true });
    r = skript(k, {}, 'los');
    pruefe(r.code === 1 && r.text.includes('ReiseLogBuch-Import: werkzeug/node_modules fehlt – npm install') && vorher() === stand, 'APD-191/T-3 node_modules des Imports fehlt → Abbruch mit dem Weg');
    rmSync(k.imp, { recursive: true });
    r = skript(k, {}, 'los');
    pruefe(r.code === 1 && /ReiseLogBuch-Import liegt nicht neben AppDesign/.test(r.text) && vorher() === stand, 'APD-191/T-3 Repo des Imports fehlt → Abbruch, nichts still ausgelassen');
    r = skript(k, { SCHEIN_IMPORT_ROT: '1', VEROEFF_GEGENPROBE: 'selbsttests' }, 'los');
    pruefe(r.code === 0 && vorher() !== stand, 'APD-191/T-4 Gegenprobe: ohne die Selbsttests bleibt ein kaputtes Prüfwerkzeug unbemerkt (APD-191/T-2 und APD-191/T-3 wären rot)');
  }
  // APD-162/F-4 (seit 5.2.0): derselbe grüne Lauf mit vorbereiteter App – keine Probe, keine Kopie, der Prüflauf läuft im App-Repo
  pruefe(r.code === 0 && !/Probe-Prüflauf|Keine App vorbereitet/.test(r.text) && /— Prüfungen Reiselogbuch \(node tests\/alle\.mjs\) —/.test(r.text) &&
    geprueft(k) === git(k.app, 'rev-parse', 'vorbereitung-test^{tree}') && !existsSync(join(dirname(k.ad), '.probe-reiselogbuch')),
    'APD-162/F-4 mit vorbereiteter App: kein Probe-Prüflauf, keine Kopie, Prüflauf im App-Repo wie bisher');

  // ——— APD-147/T-10 bis T-12 (seit 5.8.0, APD-147 A, Meldepflicht M-2): los schreibt die Wackler nach tools/out/wackler.json (von Git ignoriert) und nennt
  // die Meldepflicht; vorbereiten bricht ab, solange ein Wackler in keinem offenen Backlog-Punkt steht (Name mit Teil und Browser in einer Zeile, vor ‚Erledigt‘).
  // Ein erfundener Name, damit kein echter Backlog-Punkt der Kopie (z. B. APD-167 ‚ablauf-blatt (iPhone)‘) ihn zufällig nennt ———
  {
    const k = kopie(), W = 'ablauf-schein-wackler (Text 53) · webkit', liste = () => { try { return JSON.parse(lies(k.ad, 'tools/out/wackler.json')); } catch { return null; } };
    skript(k, {}, 'vorbereiten', '--ad', X, '--app', `reiselogbuch=${Y}`); texte(k, X, Y); commitAlle(k, 'bereit');
    r = skript(k, { SCHEIN_WACKELT: W }, 'los');
    const l = liste();
    pruefe(r.code === 0 && Array.isArray(l) && l.length === 1 && l[0].pruefung === W && l[0].app === 'reiselogbuch' && l[0].probe === false &&
      /\n  ⚠ 1 Prüfung wackelt [^\n]*\n  Meldepflicht: Bericht und Backlog \(0 Nr\. 2\)/.test(r.text) && !git(k.ad, 'status', '--porcelain'),
      'APD-147/T-12 los mit Wackler: tools/out/wackler.json nennt ihn (App, Prüfung), der Schluss nennt ‚Meldepflicht: Bericht und Backlog (0 Nr. 2)‘, Arbeitsordner ohne offene Änderungen');
    // nach dem Veröffentlichen steht los auf main – die nächste Version auf einem neuen Vorbereitungs-Zweig
    for (const d of [k.ad, k.app]) git(d, 'checkout', '-q', '-b', 'vorbereitung-zwei');
    // APD-147/T-10: Wackler in keinem Backlog-Punkt → vorbereiten bricht ab, nennt ihn, ändert nichts (Arbeitsordner beider Repos, Fassungen)
    const X2 = hoch(X), Y2 = hoch(Y), vorb = () => skript(k, {}, 'vorbereiten', '--ad', X2, '--app', `reiselogbuch=${Y2}`);
    const stand = () => [k.ad, k.app].map(d => git(d, 'status', '--porcelain') + git(d, 'diff')).join('|') + readdirSync(join(k.ad, 'fassung')).join();
    const bricht = () => { const s0 = stand(); r = vorb(); return r.code === 1 && r.text.includes(`Meldepflicht (Zusammenarbeit 0 Nr. 2, APD-147 M-2): 1 Wackler aus dem letzten los steht in keinem offenen Backlog-Punkt – Reiselogbuch: ${W}`) &&
      /Nichts geändert\./.test(r.text) && stand() === s0; };
    pruefe(bricht(), `APD-147/T-10 Wackler nicht im Backlog: vorbereiten --ad ${X2} bricht ab, nennt ‚Reiselogbuch: ${W}‘, nichts geändert`);
    // APD-147/T-11 Gegenprobe: derselbe Name mit Teil und Browser nur unter ‚Erledigt‘ (Ende der Datei) → weiter Abbruch; ebenso offen, aber ohne den Teil
    const zeile = teil => `| APD-999 | 2 | **Prüfung \`ablauf-schein-wackler${teil ? ' (Text 53)' : ''}\` wackelt in WebKit** (Selbsttest) | offen |`;
    ersetze(k.ad, 'BACKLOG.md', /\n*$/, `\n${zeile(true)}\n`);
    pruefe(/^## Erledigt[\s\S]*ablauf-schein-wackler \(Text 53\)/m.test(lies(k.ad, 'BACKLOG.md')) && bricht(), 'APD-147/T-11 Gegenprobe: derselbe Name mit Teil und Browser nur unter ‚Erledigt‘ → vorbereiten bricht ab');
    ersetze(k.ad, 'BACKLOG.md', /\n## Erledigt/, `\n${zeile(false)}\n\n## Erledigt`);
    pruefe(bricht(), 'APD-147/T-11 offener Punkt nennt Name und Browser, aber nicht den Teil (Text 53) → vorbereiten bricht ab');
    // APD-147/T-11: im offenen Punkt mit Teil und Browser → vorbereiten läuft
    ersetze(k.ad, 'BACKLOG.md', zeile(false), zeile(true));
    r = vorb();
    pruefe(r.code === 0 && new RegExp(`Versionen erhöht – AppDesign ${esc(X)} → ${esc(X2)}`).test(r.text) && !/Meldepflicht/.test(r.text),
      `APD-147/T-11 Wackler im offenen Backlog-Punkt (Name, Teil und Browser in einer Zeile): vorbereiten --ad ${X2} läuft`);
    // APD-147/T-12: los ohne Wackler leert die Datei, keine Meldepflicht
    texte(k, X2, Y2); commitAlle(k, 'neue Version');
    r = skript(k, {}, 'los');
    const l2 = liste();
    pruefe(r.code === 0 && Array.isArray(l2) && !l2.length && !/Meldepflicht|wackelt/.test(r.text), 'APD-147/T-12 los ohne Wackler: tools/out/wackler.json leer ([]), keine Meldepflicht im Schluss');
  }

  // ——— APD-102: main ist neuer als der Vorbereitungs-Zweig (M-2 bis M-7) und Gegenprobe (M-8) ———
  const bereit = () => { const k = kopie(); skript(k, {}, 'vorbereiten', '--ad', X, '--app', `reiselogbuch=${Y}`); texte(k, X, Y); commitAlle(k, 'bereit'); return k; };
  // M-2 (und M-8): AppDesign-main neuer ohne Konflikt – neue UEBERGABE.md
  const m2 = (env = {}) => {
    const k = bereit(), neu = mainNeu(k, 'ad', 'UEBERGABE.md', '# Übergabe aus einer anderen Sitzung\n');
    r = skript(k, env, 'los');
    const t = r.text, vor = t.indexOf('main ist neuer – in den Zweig zusammengeführt'), pr = t.indexOf('— Prüfung');
    return r.code === 0 && vor >= 0 && pr > vor && istIn(k.ad, neu, 'vorbereitung-test') && istIn(k.ad, neu, 'origin/main') && istIn(k.ad, 'vorbereitung-test', 'origin/main') &&
      git(k.ad, 'rev-parse', 'origin/main^{tree}') === git(k.ad, 'rev-parse', 'vorbereitung-test^{tree}') && !/main hat sich während/.test(t);
  };
  pruefe(m2(), 'APD-102/M-2 AppDesign-main neuer ohne Konflikt: vor dem Prüflauf in den Zweig zusammengeführt, veröffentlicht genau der geprüfte Stand, main enthält beides');
  // M-3 (und M-8): AppDesign-main neuer mit Konflikt (dieselbe Datei in beiden geändert, wie Sitzung 0062)
  const m3 = (env = {}) => {
    const k = bereit(); schreibe(k.ad, 'UEBERGABE.md', '# Übergabe im Zweig\n'); commitAlle(k, 'Übergabe im Zweig');
    const kopf = git(k.ad, 'rev-parse', 'HEAD'), ad0 = remote(k, 'ad'), app0 = remote(k, 'app');
    mainNeu(k, 'ad', 'UEBERGABE.md', '# Übergabe auf main\n');
    r = skript(k, env, 'los');
    return r.code === 1 && /main ist neuer als vorbereitung-test und lässt sich nicht konfliktfrei zusammenführen – UEBERGABE\.md/.test(r.text) && /Von Hand zusammenführen/.test(r.text) &&
      !/— Prüfung/.test(r.text) && !geprueft(k) && git(k.ad, 'rev-parse', 'HEAD') === kopf && !git(k.ad, 'status', '--porcelain') &&
      git(k.ad, 'rev-parse', '--abbrev-ref', 'HEAD') === 'vorbereitung-test' && remote(k, 'app') === app0 && remote(k, 'ad') !== ad0;
  };
  pruefe(m3(), 'APD-102/M-3 AppDesign-main neuer mit Konflikt: Abbruch vor dem Prüflauf, Meldung mit Datei und Weg, Zweig und Arbeitsordner unverändert, nichts gepusht');
  // M-4: dasselbe im Repo der App – ohne Konflikt zusammengeführt; mit Konflikt Abbruch vor allem, AppDesign nicht veröffentlicht
  k = bereit(); let neu = mainNeu(k, 'app', 'BACKLOG-NOTIZ.md', 'neu auf main\n');
  r = skript(k, {}, 'los');
  pruefe(r.code === 0 && /Reiselogbuch: main ist neuer – in den Zweig zusammengeführt/.test(r.text) && r.text.indexOf('Reiselogbuch: main ist neuer') < r.text.indexOf('— Prüfung') &&
    istIn(k.app, neu, 'origin/main') && geprueft(k) === git(k.app, 'rev-parse', 'origin/main^{tree}'), 'APD-102/M-4 App-main neuer ohne Konflikt: zusammengeführt, geprüft und veröffentlicht derselbe Stand');
  k = bereit(); schreibe(k.app, 'BACKLOG.md', lies(k.app, 'BACKLOG.md') + '\nZweig\n'); commitAlle(k, 'Backlog im Zweig');
  { const ad0 = remote(k, 'ad'), kopf = git(k.app, 'rev-parse', 'HEAD');
    mainNeu(k, 'app', 'BACKLOG.md', lies(k.app, 'BACKLOG.md').replace(/\nZweig\n$/, '\nmain\n'));
    r = skript(k, {}, 'los');
    pruefe(r.code === 1 && /Reiselogbuch: main ist neuer .* – BACKLOG\.md/.test(r.text) && !/— Prüfung/.test(r.text) && remote(k, 'ad') === ad0 &&
      git(k.app, 'rev-parse', 'HEAD') === kopf && !git(k.app, 'status', '--porcelain'), 'APD-102/M-4 App-main neuer mit Konflikt: Abbruch vor allem, AppDesign nicht veröffentlicht, Zweig der App unverändert'); }
  // M-5: main ändert sich während des Prüflaufs noch einmal (ohne Konflikt) – zusammengeführt beim Veröffentlichen, Hinweis im Ergebnis
  k = bereit();
  r = skript(k, { SCHEIN_MAIN_NEU: JSON.stringify([originVon(k, 'ad'), 'UEBERGABE.md', '# während des Prüflaufs\n']) }, 'los');
  pruefe(r.code === 0 && /⚠ AppDesign .*main hat sich während des Prüflaufs geändert – zusammengeführt ohne neue Prüfung/.test(r.text) &&
    git(k.ad, 'show', 'origin/main:UEBERGABE.md') === '# während des Prüflaufs', 'APD-102/M-5 main während des Prüflaufs geändert: beim Veröffentlichen zusammengeführt, Hinweis im Ergebnis');
  // M-6: wie M-5, mit Konflikt – Abbruch ohne Push, Meldung mit Datei und Weg
  k = bereit(); schreibe(k.ad, 'UEBERGABE.md', '# Übergabe im Zweig\n'); commitAlle(k, 'Übergabe im Zweig');
  { const ad0 = git(k.ad, 'ls-remote', 'origin', 'main');
    r = skript(k, { SCHEIN_MAIN_NEU: JSON.stringify([originVon(k, 'ad'), 'UEBERGABE.md', '# während des Prüflaufs\n']) }, 'los');
    const nachher = git(k.ad, 'ls-remote', 'origin', 'main');
    pruefe(r.code === 1 && /AppDesign .*: main hat sich während des Prüflaufs geändert und lässt sich nicht konfliktfrei zusammenführen – UEBERGABE\.md/.test(r.text) && /Nichts gepusht/.test(r.text) &&
      nachher !== ad0 && git(k.ad, 'show', 'origin/main:UEBERGABE.md') === '# während des Prüflaufs' && git(k.ad, 'rev-parse', '--abbrev-ref', 'HEAD') === 'vorbereitung-test' && !git(k.ad, 'status', '--porcelain'),
      'APD-102/M-6 main während des Prüflaufs geändert mit Konflikt: Abbruch ohne Push, Meldung mit Datei und Weg, zurück auf dem Zweig'); }
  // M-7: git fetch scheitert zuerst – Wiederholung
  k = bereit();
  r = skript(k, { VEROEFF_FETCH_FEHLT: '2' }, 'los');
  pruefe(r.code === 0 && /git fetch gescheitert – neuer Versuch/.test(r.text) && /Fertig/.test(r.text), 'APD-102/M-7 git fetch scheitert zuerst: Wiederholung, danach veröffentlicht');
  // M-8: Gegenprobe – ohne Zusammenführen vor dem Prüflauf werden M-2 und M-3 rot
  pruefe(!m2({ VEROEFF_OHNE_VORHER: '1' }) && !m3({ VEROEFF_OHNE_VORHER: '1' }), 'APD-102/M-8 Gegenprobe: ohne Zusammenführen vor dem Prüflauf sind M-2 und M-3 rot');
  // ——— APD-128 (seit 4.58.0): Prüfstufe Text oder voll – Testfall-Liste notes/APD-128 Testfall-Liste.md ———
  {
    const { bewerte, GRUNDPRUEFUNGEN } = await import(pathToFileURL(join(QUELLE, 'AppDesign/tools/pruefstufe.mjs')));
    // seit Reiselogbuch 3.74.0 stehen die Befehle der Ausgabe in der AD-Bean quicklook (ui.js) – die Fälle bekommen den Befehl von 3.73.1 als Muster zurück
    const MUSTER = "// seit 3.55.1 (RLB-124/W-1): Muster des Selbsttests\n  .add({ id: 'output.pdf', label: 'PDF (mit iOS 27 zurzeit nicht möglich)', shortTitle: 'PDF', subtitle: 'Im Drucken-Menü Teilen, dann ‚In Dateien sichern‘' })";
    const mitMuster = t => t.includes("label: 'PDF (mit iOS 27 zurzeit nicht möglich)'") ? t : t.replace("\n  .add({ id: 'trip.delete',", () => `\n  ${MUSTER}\n  .add({ id: 'trip.delete',`);
    const RLB = join(QUELLE, 'ReiseLogBuch'), H = mitMuster(lies(RLB, 'index.html')), SW = lies(RLB, 'sw.js'), GES = lies(RLB, 'tests/ablauf-gesamt.mjs');
    const NAMEN = ['doku-regeln', 'version-regeln', 'text-regeln', 'ablauf-gesamt', 'hig', 'link-name', 'ablauf-abgleich', 'regeln-ablauf', 'ablauf-texte-ablaeufe', 'ablauf-blatt', 'start-regeln'];
    const PR = Object.fromEntries(NAMEN.map(n => [n, lies(RLB, `tests/${n}.mjs`)]));
    const LABEL = "label: 'PDF (mit iOS 27 zurzeit nicht möglich)'", KOMMENTAR = /\n *\/\/ seit 3\.55\.1 \(RLB-124\/W-1\)[^\n]*/;
    const ersetzt = (t, a, b) => { if (!(a instanceof RegExp ? a.test(t) : t.includes(a))) throw new Error(`Anker fehlt: ${a}`); return t.replace(a, b); };
    const versionHoch = t => t.replace(/const APP_VERSION = '[^']*';/, "const APP_VERSION = '9.9.9';").replace(/const APP_BUILT = '[^']*';/, "const APP_BUILT = '01.01.2030 um 10:00';");
    const md = { f: 'CHANGELOG.md', alt: '# alt\n', neu: '# neu\n' }, sw = { f: 'sw.js', alt: SW, neu: SW.replace(/const CACHE = 'reiselogbuch-[\d.]+';/, "const CACHE = 'reiselogbuch-9.9.9';") };
    const html = (alt, neu = alt) => ({ f: 'index.html', alt, neu: versionHoch(neu) });
    const B = (aen, o = {}) => bewerte({ aenderungen: aen, pruefungen: PR, cache: 'reiselogbuch', ...o });
    const istVoll = (e, re) => e.stufe === 'voll' && (!re || e.gruende.some(g => re.test(g)));
    let e;
    // M-1: Nachbau 3.55.1 ohne Kommentarzeile
    const altPdf = ersetzt(H, LABEL, "label: 'PDF'"), gesAlt = ersetzt(GES, "'PDF (mit iOS 27 zurzeit nicht möglich)'", "'PDF'");
    e = B([html(altPdf, H), sw, md, { f: 'tests/ablauf-gesamt.mjs', alt: gesAlt, neu: GES }]);
    pruefe(e.stufe === 'text' && GRUNDPRUEFUNGEN.every(p => e.pruefungen.includes(p)) && e.pruefungen.includes('ablauf-gesamt') && !e.pruefungen.includes('hig') &&
      e.pruefungen.includes('link-name') && !e.pruefungen.includes('start-regeln'), `APD-128/M-1 Menütext ‚PDF‘ → ‚PDF (mit iOS 27 …)‘: Stufe Text, Grundprüfungen + Texttreffer + geänderte Prüfdatei, ohne hig (${e.stufe}: ${e.pruefungen.join(', ') || e.gruende.join(' · ')})`);
    // M-2: nur Doku und Versionsstellen
    e = B([html(H), sw, md]);
    pruefe(e.stufe === 'text' && e.pruefungen.join() === GRUNDPRUEFUNGEN.join(), `APD-128/M-2 nur Doku und Versionsstellen: Stufe Text, nur die drei Grundprüfungen (${e.pruefungen.join(', ')})`);
    // M-3: das echte 3.55.1 – Text und eine neue Kommentarzeile (V-4)
    e = B([html(ersetzt(altPdf, KOMMENTAR, ''), H), sw, md]);
    pruefe(e.stufe === 'text', `APD-128/M-3 Text und neue Kommentarzeile: Stufe Text (V-4) (${e.gruende.join(' · ')})`);
    // M-4: Textteil einer Vorlage `…${n}…`
    e = B([html(H, ersetzt(H, '${count} erfasste${', '${count} gezählte${'))]);
    pruefe(e.stufe === 'text', `APD-128/M-4 Textteil einer Vorlage geändert: Stufe Text (${e.gruende.join(' · ')})`);
    // M-5: Ausdruck in ${…}
    const m5 = [html(H, ersetzt(H, '${count} erfasste${', '${count + 1} erfasste${'))];
    e = B(m5); pruefe(istVoll(e, /Code geändert/), `APD-128/M-5 Ausdruck in \${…} geändert: voll – Code geändert (${e.gruende.join(' · ')})`);
    // M-6: Zahl bzw. Vergleich – mit Zeile
    const z6 = H.split('\n').findIndex(l => l.includes('erfasste${count === 1')) + 1, m6 = [html(H, ersetzt(H, 'erfasste${count === 1', 'erfasste${count === 2'))];
    e = B(m6); pruefe(istVoll(e, new RegExp(`index\\.html Zeile ${z6}: Code geändert`)), `APD-128/M-6 Vergleich geändert: voll – ‚index.html Zeile ${z6}: Code geändert‘ (${e.gruende.join(' · ')})`);
    // M-7: HTML bzw. CSS in einer Zeichenkette
    const css = H.indexOf('const OUTPUT_CSS'), cssNeu = H.slice(0, css) + H.slice(css).replace(/(\d+)px/, (_, n) => `${+n + 1}px`);
    const e7a = B([html(H, ersetzt(H, "subtitle: 'Im Drucken-Menü Teilen,", "subtitle: 'Im Drucken-Menü <b>Teilen</b>,"))]), e7b = B([html(H, cssNeu)]);
    pruefe(istVoll(e7a, /kein Text/) && istVoll(e7b), `APD-128/M-7 HTML bzw. CSS in einer Zeichenkette: voll (${e7a.gruende.join(' · ')} | ${e7b.gruende.join(' · ')})`);
    // M-8: Schlüssel, Ereignis, Klasse (seit 5.26.0 das erste Ereignis der App statt ok/click – der Baustein kam mit Reiselogbuch 3.83.0 in die AD-Bean validation)
    const e8 = [B([html(H, ersetzt(H, "'reiselogbuch.v1'", "'reiselogbuch.v2'"))]), B([html(H, ersetzt(H, /\.addEventListener\('\w+'/, ".addEventListener('pointercancel'"))]),
      B([{ f: 'index.html', alt: "<script>el.className = 'mi on';</script>", neu: "<script>el.className = 'mi off';</script>" }])];
    pruefe(e8.every(x => istVoll(x, /kein Text/)), `APD-128/M-8 Schlüssel, Ereignis, Klasse: je voll (${e8.map(x => x.stufe).join(', ')})`);
    // M-9: <style>
    const st = H.indexOf('<style>'), m9 = [html(H, H.slice(0, st) + H.slice(st).replace(/gap: 2px 14px/, 'gap: 3px 14px'))];
    e = B(m9); pruefe(istVoll(e, /<style> geändert/), `APD-128/M-9 Änderung in <style>: voll (${e.gruende.join(' · ')})`);
    // M-10: manifest.json bzw. Icon
    const e10 = [B([{ f: 'manifest.json', alt: '{}', neu: '{ }' }]), B([{ f: 'icon-180.png', alt: 'a', neu: 'b' }])];
    pruefe(istVoll(e10[0], /manifest\.json geändert/) && istVoll(e10[1], /icon-180\.png geändert/), 'APD-128/M-10 manifest.json bzw. Icon geändert: voll, Datei genannt');
    // M-11: AppDesign geändert
    const e11 = [B([html(H, H.replace(/const AD_NEEDED = '[\d.]+';/, "const AD_NEEDED = '9.9.9';"))]), B([html(H), md], { adOnline: false })];
    pruefe(e11.every(x => istVoll(x, /AppDesign geändert/)), `APD-128/M-11 AD_NEEDED geändert bzw. AppDesign vorbereitet: voll – ‚AppDesign geändert‘ (${e11.map(x => x.gruende.join(' · ')).join(' | ')})`);
    // M-12: sw.js außerhalb von CACHE
    e = B([{ f: 'sw.js', alt: SW, neu: SW.replace("'manifest.json',", "'manifest.json', 'neu.png',") }]);
    pruefe(istVoll(e, /sw\.js außerhalb von CACHE/), `APD-128/M-12 sw.js außerhalb von CACHE: voll (${e.gruende.join(' · ')})`);
    // M-13: vorige Version mit Stufe Text
    e = B([html(H), md], { vorigeText: true });
    pruefe(istVoll(e, /vorige Version mit Stufe Text/), 'APD-128/M-13 vorige Version mit Stufe Text: voll (D-4)');
    // M-18: \', URL mit //, Regex mit Anführungszeichen, Kommentar
    const S = "<script>\nconst a = 'Geht\\'s Los'; // alt\nx('https://a.b/c', 1);\ns.replace(/'/g, 'Ä');\ny = 2;\n</script>";
    const e18 = { text: B([{ f: 'index.html', alt: S, neu: S.replace("'Geht\\'s Los'", "'Geht\\'s weiter Los'") }]), kommentar: B([{ f: 'index.html', alt: S, neu: S.replace('// alt', '// neu Text') }]),
      url: B([{ f: 'index.html', alt: S, neu: S.replace("'https://a.b/c', 1", "'https://a.b/c', 2") }]), regex: B([{ f: 'index.html', alt: S, neu: S.replace('y = 2', 'y = 3') }]) };
    pruefe(e18.text.stufe === 'text' && e18.kommentar.stufe === 'text' && istVoll(e18.url, /Zeile 3: Code/) && istVoll(e18.regex, /Zeile 5: Code/),
      `APD-128/M-18 \\', URL mit // und Regex mit ' richtig zerlegt (${Object.entries(e18).map(([k, x]) => `${k} ${x.stufe}`).join(', ')})`);
    // M-17: Gegenprobe – ohne Codevergleich werden M-5, M-6 und M-9 rot
    pruefe([m5, m6, m9].every(a => B(a, { ohneCode: true }).stufe === 'text'), 'APD-128/M-17 Gegenprobe: ohne Codevergleich wären M-5, M-6 und M-9 Stufe Text (rot)');

    // M-14 bis M-16 und M-13 in Kopien: die Prüfungen der App nachgebildet (tests/alle.mjs mit der echten Liste, schreibt die Aufrufparameter)
    const appBereit = (aendere, moved = true) => {
      const k = kopie(), alle = lies(k.app, 'tests/alle.mjs');
      schreibe(k.app, 'tests/alle.mjs', "import { mkdirSync, writeFileSync } from 'node:fs';\n" + alle.replace(/^import .*$/gm, '').replace(/^process\.exit\(await lauf\(.*$/m,
        "mkdirSync('tests/out', { recursive: true }); writeFileSync('tests/out/argv', JSON.stringify(process.argv.slice(2))); writeFileSync('tests/out/wackelt.json', '[]');"));
      schreibe(k.app, 'index.html', mitMuster(lies(k.app, 'index.html'))); if (moved) atNewPlace(k);
      git(k.app, 'add', '-A'); git(k.app, 'commit', '-qm', 'Prüfungen nachgebildet'); git(k.app, 'push', '-q', 'origin', 'HEAD:main'); git(k.app, 'fetch', '-q', 'origin');
      skript(k, {}, 'vorbereiten', '--app', `reiselogbuch=${Y}`);
      ersetze(k.app, 'CHANGELOG.md', /\n## /, `\n## ${Y} – 01.01.2030 (Korrektur)\n\nTestfälle P-99\n\n**P-99/0 – Version prüfen**\n1. Versionszeile ansehen. Erwartet: Reiselogbuch ${Y} · AppDesign ${X0}\n\n## `);
      aendere(k); git(k.app, 'add', '-A'); git(k.app, 'commit', '-qm', 'bereit');
      return k;
    };
    const textAenderung = k => { ersetze(k.app, 'index.html', LABEL, "label: 'PDF (mit iOS 27 leider nicht möglich)'");
      ersetze(k.app, 'tests/ablauf-gesamt.mjs', "'PDF (mit iOS 27 zurzeit nicht möglich)'", "'PDF (mit iOS 27 leider nicht möglich)'"); };
    const argvVon = k => { try { return JSON.parse(lies(k.app, 'tests/out/argv')); } catch { return null; } };
    // M-14: Code geändert, trotzdem --stufe text → Abbruch vor dem Prüflauf
    k = appBereit(k => ersetze(k.app, 'index.html', 'erfasste${count === 1', 'erfasste${count === 2'));
    { const kopf = git(k.app, 'rev-parse', 'HEAD'), app0 = remote(k, 'app');
      r = skript(k, {}, 'los', '--nur-app', '--app', 'reiselogbuch', '--stufe', 'text');
      pruefe(r.code === 1 && /Stufe Text passt nicht – index\.html Zeile \d+: Code geändert/.test(r.text) && !/— Prüfungen/.test(r.text) && argvVon(k) === null &&
        git(k.app, 'rev-parse', 'HEAD') === kopf && remote(k, 'app') === app0, 'APD-128/M-14 los --stufe text bei Code-Änderung: Abbruch vor dem Prüflauf mit Grund, Zweig unverändert, nichts gepusht');
      r = skript(k, {}, 'los', '--app', 'reiselogbuch', '--stufe', 'text');
      pruefe(r.code === 1 && /--stufe text nur mit --nur-app/.test(r.text), 'APD-128/M-14 los --stufe text ohne --nur-app: Abbruch'); }
    // APD-149/NA-9: Die erste Version der App nach der Umbenennung ändert ihre Prüfungen mit und läuft deshalb voll, auch wenn sonst nur ein Text neu ist
    k = appBereit(textAenderung, false); r = skript(k, {}, 'stufe', '--app', 'reiselogbuch');
    pruefe(/Vorschlag voll – Grund: [^\n]*AppDesign\/tests\/messungen\/‘ → /.test(r.text), 'APD-149/NA-9 erste Version der App nach der Umbenennung: voll, weil sich ihre Prüfungen mit ändern');
    // M-15 (und M-1 im echten Ablauf): stufe schlägt Text vor, los --stufe text prüft genau diese Liste und markiert den Merge-Commit
    k = appBereit(textAenderung);
    r = skript(k, {}, 'stufe', '--app', 'reiselogbuch');
    const liste = (r.text.match(/Vorschlag Stufe Text – \d+ Prüfungen: (.*)/) || [])[1]?.split(', ') || [];
    pruefe(r.code === 0 && liste.includes('ablauf-gesamt') && GRUNDPRUEFUNGEN.every(p => liste.includes(p)) && !liste.includes('hig'), `APD-128/M-15 stufe: ‚Vorschlag Stufe Text‘ mit Liste (${liste.join(', ')})`);
    r = skript(k, {}, 'los', '--nur-app', '--app', 'reiselogbuch', '--stufe', 'text');
    const av = argvVon(k) || [], subj = git(k.app, 'log', '-1', '--format=%s', 'origin/main');
    pruefe(r.code === 0 && av[0] === '--nur' && av[1] === liste.join(',') && subj.endsWith('(Prüfstufe Text)') && new RegExp(`Prüfstufe Text: ${liste.length} Prüfungen`).test(r.text) &&
      !/— Prüfung AppDesign/.test(r.text), `APD-128/M-15 los --stufe text: genau die Liste, ohne messung, Merge-Commit ‚${subj}‘`);
    pruefe(r.code === 0 && av.at(-1) === '--gruen-uebernehmen', `APD-147/T-28 los --stufe text: tests/alle.mjs auch mit --gruen-uebernehmen (${JSON.stringify(av)})`);
    // M-13 im echten Ablauf: die nächste Version schlägt voll vor
    skript(k, {}, 'vorbereiten', '--app', `reiselogbuch=${hoch(Y)}`);
    r = skript(k, {}, 'stufe', '--app', 'reiselogbuch');
    pruefe(/Vorschlag voll – Grund: vorige Version mit Stufe Text/.test(r.text), 'APD-128/M-13 nach einer Version mit Stufe Text schlägt stufe voll vor (Merge-Commit auf main)');
    // M-16: ohne --stufe voll wie bisher
    k = appBereit(textAenderung);
    r = skript(k, {}, 'los', '--nur-app', '--app', 'reiselogbuch');
    // seit 5.9.0 (APD-147/T-28) mit --gruen-uebernehmen als einzigem Parameter
    pruefe(r.code === 0 && JSON.stringify(argvVon(k)) === '["--gruen-uebernehmen"]' && !/Prüfstufe/.test(git(k.app, 'log', '-1', '--format=%s', 'origin/main')),
      'APD-128/M-16 los ohne --stufe: voll wie bisher (nur --gruen-uebernehmen), Merge-Commit ohne Zusatz');
  }

  // ——— APD-147/T-35 bis APD-147/T-41 (seit 5.17.0): Prüfstufe Werkzeug – Vorlage notes/APD-147 0059 Entscheidungsvorlage.md ———
  {
    const { geladeneModule, GRUNDPRUEFUNGEN } = await import(pathToFileURL(join(QUELLE, 'AppDesign/tools/pruefstufe.mjs')));
    // Schein-Prüfungen wie oben (tests/alle.mjs mit der echten Liste, schreibt die Aufrufparameter) und Schein-Selbsttests, die ihren Namen merken – alles auf main
    const SELBST = ['tests/lauf-selbsttest.mjs', 'tools/veroeffentlichen-selbsttest.mjs', 'tests/messung.mjs', 'tests/lagebild.mjs'];
    const basis = () => {
      const k = kopie(), alle = lies(k.app, 'tests/alle.mjs');
      atNewPlace(k);
      schreibe(k.app, 'tests/alle.mjs', "import { mkdirSync, writeFileSync } from 'node:fs';\n" + alle.replace(/^import .*$/gm, '').replace(/^process\.exit\(await lauf\(.*$/m,
        "mkdirSync('tests/out', { recursive: true }); writeFileSync('tests/out/argv', JSON.stringify(process.argv.slice(2))); writeFileSync(process.env.SCHEIN_ARGV || 'tests/out/argv2', JSON.stringify(process.argv.slice(2))); writeFileSync('tests/out/wackelt.json', '[]');"));
      for (const f of SELBST) schreibe(k.ad, f, `import { appendFileSync } from 'node:fs';\nif (process.env.SCHEIN_SELBST) appendFileSync(process.env.SCHEIN_SELBST, '${f}\\n');\n`);
      for (const d of [k.app, k.ad]) { git(d, 'add', '-A'); git(d, 'commit', '-qm', 'Prüfungen nachgebildet'); git(d, 'push', '-q', 'origin', 'HEAD:main'); git(d, 'fetch', '-q', 'origin'); }
      // Steht die App noch auf einer älteren Fassung, zählt, ob ihr letzter Stand älter ist als AppDesign (ermittleWerkzeug). In der Kopie entsteht sie nach AppDesign, darum ein
      // letzter Commit an ui.js, ein paar Sekunden später – sonst wären APD-147/T-35 bis APD-147/T-38 und APD-147/T-41 rot, sobald AppDesign ohne die App veröffentlicht ist
      ersetze(k.ad, `${V0}/ui.js`, /$/, '\n'); git(k.ad, 'add', '-A'); execFileSync('git', ['-C', k.ad, 'commit', '-qm', 'zuletzt AppDesign'], { env: { ...process.env, GIT_COMMITTER_DATE: `${Math.floor(Date.now() / 1000) + 5} +0000` } });
      git(k.ad, 'push', '-q', 'origin', 'HEAD:main'); git(k.ad, 'fetch', '-q', 'origin');
      return k;
    };
    // vorbereiten + Texte + Änderung; mitApp: die App wird mit gehoben, sonst Probe-Prüflauf
    const bereit = (aendere = () => {}, mitApp = true, k = basis(), x = X, y = Y) => {
      const v = skript(k, {}, 'vorbereiten', '--ad', x, ...(mitApp ? ['--app', `reiselogbuch=${y}`] : []));
      if (v.code !== 0) throw new Error(v.text);
      ersetze(k.ad, 'CHANGELOG.md', /\n## /, `\n## ${x} – 01.01.2030 (Neben)\n\n**Selbsttest**\n\n- AD-Bean: keine, weil Selbsttest\n\n## `);
      if (mitApp) ersetze(k.app, 'CHANGELOG.md', /\n## /, `\n## ${y} – 01.01.2030 (Neben)\n\nTestfälle P-99\n\n**P-99/0 – Version prüfen**\n1. Versionszeile ansehen. Erwartet: Reiselogbuch ${y} · AppDesign ${x}\n\n## `);
      ersetze(k.ad, 'Zusammenarbeitsmodell.md', '## ', 'Ein Satz mehr.\n\n## ');
      aendere(k);
      const f = skript(k, {}, 'fassung'); if (f.code !== 0) throw new Error(f.text);
      commitAlle(k, 'bereit');
      return k;
    };
    const vorschlag = (k, env = {}) => { r = skript(k, env, 'stufe', '--app', 'reiselogbuch');
      return { werkzeug: (r.text.match(/Vorschlag Stufe Werkzeug – \d+ Prüfungen: (.*)/) || [])[1]?.split(', ') || null, voll: (r.text.match(/Vorschlag voll – Grund: (.*)/) || [])[1] || '' }; };
    const los = (k, ...a) => { const merk = join(TMP, `selbst-${++nr}`), arg = join(TMP, `argv-${nr}`); r = skript(k, { SCHEIN_SELBST: merk, SCHEIN_ARGV: arg }, 'los', ...a);
      const lese = f => { try { return readFileSync(f, 'utf8'); } catch { return ''; } };
      return { selbst: lese(merk).trim().split('\n').filter(Boolean), argv: lese(arg) ? JSON.parse(lese(arg)) : null }; };
    const kopfzeile = (k, wo) => git(k[wo], 'log', '-1', '--format=%s', 'origin/main'), nurGrund = l => !!l && [...l].sort().join() === [...GRUNDPRUEFUNGEN].sort().join();
    const anfuegen = f => k => schreibe(k.ad, f, lies(k.ad, f) + '\nconst zusatzSelbsttest = 1;\n');

    // APD-147/T-35: nur Zusammenarbeit, CHANGELOG, Versionsstellen – mit gehobener App und im Probe-Prüflauf
    k = bereit(); let v = vorschlag(k);
    pruefe(nurGrund(v.werkzeug), `APD-147/T-35 nur Zusammenarbeit, CHANGELOG und Versionsstellen: Vorschlag Stufe Werkzeug, nur die Grundprüfungen (${v.werkzeug?.join(', ') || v.voll})`);
    let l = los(k, '--app', 'reiselogbuch', '--stufe', 'werkzeug');
    pruefe(r.code === 0 && nurGrund(l.argv?.[0] === '--nur' ? l.argv[1].split(',') : null) && !l.selbst.length && ['ad', 'app'].every(w => kopfzeile(k, w).endsWith('(Prüfstufe Werkzeug)')) && /Prüfstufe Werkzeug: 3 Prüfungen/.test(r.text),
      `APD-147/T-35 los --stufe werkzeug: genau diese Prüfungen, kein Selbsttest, beide Merge-Commits mit ‚(Prüfstufe Werkzeug)‘ (${JSON.stringify(l.argv)})`);
    // APD-147/T-41: die nächste Version danach läuft voll – vorgeschlagen und bei --stufe werkzeug mit Abbruch vor dem Prüflauf
    for (const d of [k.ad, k.app]) git(d, 'checkout', '-qB', 'vorbereitung-danach');
    bereit(undefined, true, k, hoch(X), hoch(Y)); v = vorschlag(k);
    pruefe(/vorige Version von AppDesign mit Stufe Werkzeug geprüft/.test(v.voll), `APD-147/T-41 die vorige Version lief mit Stufe Werkzeug: Vorschlag voll (${v.voll || v.werkzeug})`);
    const stand = [remote(k, 'ad'), remote(k, 'app')].join(); l = los(k, '--app', 'reiselogbuch', '--stufe', 'werkzeug');
    pruefe(r.code === 1 && /Stufe Werkzeug passt nicht – vorige Version/.test(r.text) && !l.argv && [remote(k, 'ad'), remote(k, 'app')].join() === stand, 'APD-147/T-41 los --stufe werkzeug dann: Abbruch vor dem Prüflauf, nichts gepusht');
    // APD-147/T-36: dazu tests/hig.mjs – im Probe-Prüflauf (App bleibt auf ihrer Fassung)
    k = bereit(anfuegen('tests/hig.mjs'), false); v = vorschlag(k);
    const texte = {}; for (const [wo, d] of [['app', k.app], ['ad', k.ad]]) for (const f of readdirSync(join(d, 'tests')).filter(f => f.endsWith('.mjs'))) texte[`${wo}/${f}`] = lies(d, `tests/${f}`);
    const direkt = Object.keys(texte).filter(n => n.startsWith('app/') && /from '[^']*\/AppDesign\/[^']*tests\/hig\.mjs'/.test(texte[n])).map(n => n.slice(4, -4)).filter(n => lies(k.app, 'tests/alle.mjs').includes(`'${n}'`));
    pruefe(v.werkzeug && direkt.length > 5 && [...direkt, 'hig', 'bean-katalog', 'bausteine-pruefseite', ...GRUNDPRUEFUNGEN].every(n => v.werkzeug.includes(n)) && v.werkzeug.every(n => GRUNDPRUEFUNGEN.includes(n) || geladeneModule(`app/${n}.mjs`, texte).has('ad/hig.mjs')),
      `APD-147/T-36 tests/hig.mjs geändert: Stufe Werkzeug mit allen Prüfungen, die hig.mjs laden – direkt oder über ein Modul (${v.werkzeug?.length || v.voll}; direkt ${direkt.length})`);
    l = los(k, '--stufe', 'werkzeug');
    pruefe(r.code === 0 && l.argv?.[1] === v.werkzeug?.join(',') && /Probe-Prüflauf Reiselogbuch mit Fassung .*grün/.test(r.text) && kopfzeile(k, 'ad').endsWith('(Prüfstufe Werkzeug)') && !/Prüfstufe/.test(kopfzeile(k, 'app')),
      'APD-147/T-36 los --stufe werkzeug ohne vorbereitete App: der Probe-Prüflauf prüft genau diese Liste');
    // APD-147/T-37: dazu tests/lauf.mjs – sein Selbsttest läuft
    k = bereit(anfuegen('tests/lauf.mjs')); v = vorschlag(k); l = los(k, '--app', 'reiselogbuch', '--stufe', 'werkzeug');
    pruefe(v.werkzeug && r.code === 0 && l.selbst.join() === 'tests/lauf-selbsttest.mjs', `APD-147/T-37 tests/lauf.mjs geändert: Stufe Werkzeug, der Selbsttest von lauf.mjs läuft (${l.selbst.join(', ') || v.voll || '–'})`);
    // APD-147/T-38: Codezeile in ui.js; Gegenprobe ohne den Vergleich
    k = bereit(anfuegen(`${V0}/ui.js`)); v = vorschlag(k);
    pruefe(!v.werkzeug && new RegExp(`${V0}/ui\\.js geändert`).test(v.voll), `APD-147/T-38 Codezeile in ${V0}/ui.js: voll (${v.voll || v.werkzeug})`);
    pruefe(!!vorschlag(k, { VEROEFF_GEGENPROBE: 'werkzeug' }).werkzeug, 'APD-147/T-38 Gegenprobe: wird ui.js nicht verglichen, ist APD-147/T-38 rot');
    l = los(k, '--app', 'reiselogbuch', '--stufe', 'werkzeug');
    pruefe(r.code === 1 && /Stufe Werkzeug passt nicht/.test(r.text) && !l.argv, 'APD-147/T-38 los --stufe werkzeug: Abbruch vor dem Prüflauf');
    // APD-147/T-39: design.css, Katalog, Vorlage
    for (const [f, tue] of [[`${V0}/design.css`, t => t.replace(/border-radius: 22px/, 'border-radius: 23px')], ['catalog/notice.js', t => t + '\n'], ['template/index.html', t => t.replace('Unterpunkt', 'Unterpunkte')]]) {
      k = bereit(k => { const alt = lies(k.ad, f), neu = tue(alt); if (alt === neu) throw new Error(`Anker fehlt: ${f}`); schreibe(k.ad, f, neu); }); v = vorschlag(k);
      pruefe(!v.werkzeug && v.voll.includes(`${f} geändert`), `APD-147/T-39 ${f} geändert: voll (${v.voll || v.werkzeug})`);
    }
    // APD-147/T-40: Codezeile in der App
    k = bereit(k => ersetze(k.app, 'index.html', /\nconst APP_BUILT/, '\nconst zusatzSelbsttest = 1;\nconst APP_BUILT')); v = vorschlag(k);
    pruefe(!v.werkzeug && /App index\.html geändert/.test(v.voll), `APD-147/T-40 Codezeile in index.html der App: voll (${v.voll || v.werkzeug})`);
    r = skript(k, {}, 'los', '--nur-app', '--stufe', 'werkzeug');
    pruefe(r.code === 1 && /--stufe werkzeug nicht mit --nur-app/.test(r.text), 'APD-147 los --stufe werkzeug mit --nur-app: Abbruch');
  }

  // ——— APD-135/Z-11 bis Z-13 (C-47, seit 4.63.0): los startet die Selbsttests der Werkzeuge, die sich seit main geändert haben ———
  {
    const SELBST = ['tests/lauf-selbsttest.mjs', 'tools/veroeffentlichen-selbsttest.mjs', 'tests/messung.mjs'];
    // Schein-Selbsttests (auf main der Kopie): schreiben ihren Namen in eine Merkdatei, rot mit SCHEIN_SELBST_ROT=<Datei>
    const selbstBereit = (aendere) => {
      const k = kopie(), merk = join(TMP, `selbst-${++nr}.txt`);
      for (const f of SELBST) schreibe(k.ad, f, `import { appendFileSync } from 'node:fs'; appendFileSync(${JSON.stringify(merk)}, '${f}\\n'); process.exit(process.env.SCHEIN_SELBST_ROT === '${f}' ? 1 : 0);\n`);
      git(k.ad, 'add', '-A'); git(k.ad, 'commit', '-qm', 'Schein-Selbsttests'); git(k.ad, 'push', '-q', 'origin', 'HEAD:main'); git(k.ad, 'fetch', '-q', 'origin');
      skript(k, {}, 'vorbereiten', '--ad', X, '--app', `reiselogbuch=${Y}`); texte(k, X, Y); aendere(k); skript(k, {}, 'fassung'); commitAlle(k, 'bereit');
      return { k, gelaufen: () => { try { return lies(merk, '').trim().split('\n').filter(Boolean); } catch { return []; } } };
    };
    // Z-11: tests/lauf.mjs geändert → lauf-selbsttest läuft vor den Prüfungen, nur er; rot → Abbruch, nichts veröffentlicht
    let s = selbstBereit(k => ersetze(k.ad, 'tests/lauf.mjs', /\n/, '\n// geändert (Selbsttest Z-11)\n'));
    r = skript(s.k, {}, 'los');
    pruefe(r.code === 0 && s.gelaufen().join(',') === 'tests/lauf-selbsttest.mjs' && r.text.indexOf('— Selbsttest AppDesign (node tests/lauf-selbsttest.mjs)') < r.text.indexOf('— Prüfungen'),
      `APD-135/Z-11 lauf.mjs geändert: los startet lauf-selbsttest vor den Prüfungen, nur ihn (gelaufen: ${s.gelaufen().join(', ') || '–'})`);
    s = selbstBereit(k => ersetze(k.ad, 'tests/lauf.mjs', /\n/, '\n// geändert (Selbsttest Z-11)\n'));
    { const ad0 = remote(s.k, 'ad');
      r = skript(s.k, { SCHEIN_SELBST_ROT: 'tests/lauf-selbsttest.mjs' }, 'los');
      pruefe(r.code === 1 && /tests\/lauf-selbsttest\.mjs rot – nichts veröffentlicht/.test(r.text) && !/— Prüfungen/.test(r.text) && remote(s.k, 'ad') === ad0,
        'APD-135/Z-11 lauf-selbsttest rot: Abbruch vor den Prüfungen, nichts veröffentlicht'); }
    // APD-165/T-4 (seit 5.16.0): nur tests/offline.mjs geändert → lauf-selbsttest läuft (APD-181/T-1 bis T-3 liegen dort)
    s = selbstBereit(k => ersetze(k.ad, 'tests/offline.mjs', /\n/, '\n// geändert (Selbsttest APD-165)\n'));
    r = skript(s.k, {}, 'los');
    pruefe(r.code === 0 && s.gelaufen().join(',') === 'tests/lauf-selbsttest.mjs', `APD-165/T-4 offline.mjs geändert: los startet lauf-selbsttest, nur ihn (gelaufen: ${s.gelaufen().join(', ') || '–'})`);
    // Z-12: pruefstufe.mjs geändert → veroeffentlichen-selbsttest; rot → Abbruch
    s = selbstBereit(k => ersetze(k.ad, 'tools/pruefstufe.mjs', /\n/, '\n// geändert (Selbsttest Z-12)\n'));
    r = skript(s.k, { SCHEIN_SELBST_ROT: 'tools/veroeffentlichen-selbsttest.mjs' }, 'los');
    pruefe(r.code === 1 && s.gelaufen().join(',') === 'tools/veroeffentlichen-selbsttest.mjs' && /veroeffentlichen-selbsttest\.mjs rot – nichts veröffentlicht/.test(r.text),
      `APD-135/Z-12 pruefstufe.mjs geändert: los startet veroeffentlichen-selbsttest, rot → Abbruch (gelaufen: ${s.gelaufen().join(', ') || '–'})`);
    // Z-13: kein Werkzeug geändert → kein Selbsttest, auch messung nicht
    s = selbstBereit(() => {});
    r = skript(s.k, {}, 'los');
    pruefe(r.code === 0 && !s.gelaufen().length && !/— Selbsttest AppDesign|— Prüfung AppDesign/.test(r.text), `APD-135/Z-13 ohne Änderung an den Werkzeugen: kein Selbsttest (gelaufen: ${s.gelaufen().join(', ') || '–'})`);
  }

  // ——— APD-157/T-11, T-12 (seit 5.7.0, APD-147/W-4 ‚Kein blinder Neustart‘): los merkt sich rote Prüfläufe je Version (tools/out/rote-prueflaeufe.json,
  // von Git ignoriert); nach zwei roten bricht der dritte Start vor dem Prüflauf ab, solange notes/<Thema> <Chatnummer> Ursache Prüflauf.md mit der Version
  // fehlt; Gegenprobe: mit der Datei läuft er; eine neue Version beginnt bei 0 ———
  {
    const k = kopie(), key = `AppDesign ${X} · Reiselogbuch ${Y}`, ursache = ['notes', 'APD-999 0001 Ursache Prüflauf.md'].join('/');
    skript(k, {}, 'vorbereiten', '--ad', X, '--app', `reiselogbuch=${Y}`); texte(k, X, Y); commitAlle(k, 'bereit');
    const vorher = [remote(k, 'ad'), remote(k, 'app')].join(), lief = t => /— Prüfungen Reiselogbuch/.test(t);
    const r1 = skript(k, { SCHEIN_ROT: '1' }, 'los'), r2 = skript(k, { SCHEIN_ROT: '1' }, 'los');
    r = r2;
    pruefe(r1.code === 1 && r2.code === 1 && lief(r1.text) && lief(r2.text) && r1.text.includes(`(1. roter Prüflauf von ${key})`) &&
      r2.text.includes(`(2. roter Prüflauf von ${key} – kein blinder Neustart`) && !git(k.ad, 'status', '--porcelain'),
      'APD-157/T-11 zwei rote Prüfläufe derselben Version: los zählt sie (1., 2. – mit Hinweis auf die Ursachen-Datei), Arbeitsordner bleibt ohne offene Änderungen');
    r = skript(k, {}, 'los');
    const t11 = r.code === 1 && new RegExp(`${esc(key)}: der Prüflauf war schon 2-mal rot – kein blinder Neustart`).test(r.text) && /notes\/<Thema> <Chatnummer> Ursache Prüflauf\.md/.test(r.text) &&
      !lief(r.text) && [remote(k, 'ad'), remote(k, 'app')].join() === vorher;
    pruefe(t11, 'APD-157/T-11 dritter Start ohne Ursachen-Datei → Abbruch vor dem Prüflauf mit dem Weg (notes/… Ursache Prüflauf.md), nichts gepusht');
    // eine Ursachen-Datei einer anderen Version hebt die Sperre nicht auf
    schreibe(k.ad, ursache, '# Ursache Prüflauf AppDesign 0.0.1\n'); commitAlle(k, 'alte Ursache');
    r = skript(k, {}, 'los');
    pruefe(r.code === 1 && /kein blinder Neustart/.test(r.text) && !lief(r.text), 'APD-157/T-11 Ursachen-Datei ohne die Version → weiter Abbruch vor dem Prüflauf');
    // Gegenprobe: mit Ursachen-Datei, die die Version nennt, läuft der Prüflauf
    schreibe(k.ad, ursache, `# Ursache Prüflauf AppDesign ${X}\n\nMuster, Prüfungen allein und unter Last, Vorschlag.\n`); commitAlle(k, 'Ursache');
    r = skript(k, { SCHEIN_ROT: '1' }, 'los');
    pruefe(r.code === 1 && lief(r.text) && r.text.includes(`Ursache in ${ursache}`) && r.text.includes(`(3. roter Prüflauf von ${key}`),
      'APD-157/T-11 Gegenprobe: mit notes/… Ursache Prüflauf.md (nennt die Version) startet der Prüflauf wieder (3. roter gezählt)');
    // APD-157/T-12: neue Version nach den roten der alten – der Zähler beginnt bei 0 (ohne Ursachen-Datei)
    rmSync(join(k.ad, ursache)); commitAlle(k, 'Ursache weg');
    const X2 = hoch(X), Y2 = hoch(Y);
    r = skript(k, {}, 'vorbereiten', '--ad', X2, '--app', `reiselogbuch=${Y2}`);
    if (r.code === 0) { texte(k, X2, Y2); commitAlle(k, 'neue Version'); r = skript(k, { SCHEIN_ROT: '1' }, 'los'); }
    pruefe(r.code === 1 && lief(r.text) && r.text.includes(`(1. roter Prüflauf von AppDesign ${X2} · Reiselogbuch ${Y2})`) && !/kein blinder Neustart: der/.test(r.text),
      `APD-157/T-12 neue Version (${X2}, ${Y2}) nach drei roten der alten: der Prüflauf startet, der Zähler beginnt bei 0`);
  }

  // ——— APD-138/D-15 bis D-18 (seit 4.64.0, Zusammenarbeit 0 Nr. 25): ändert sich ui.js oder design.css, verlangt los je Thema ‚AD-Bean: …‘ ———
  {
    const beanBereit = (aendere, changelog) => {
      const k = kopie();
      skript(k, {}, 'vorbereiten', '--ad', X, '--app', `reiselogbuch=${Y}`); texte(k, X, Y);
      ersetze(k.ad, 'CHANGELOG.md', /\n## [\d.]+ – 01\.01\.2030 \(Neben\)\n\n[\s\S]*?\n\n## /, `\n## ${X} – 01.01.2030 (Neben)\n\n${changelog}\n\n## `);
      aendere(k); skript(k, {}, 'fassung'); commitAlle(k, 'bereit');
      return k;
    };
    const uiNeu = k => ersetze(k.ad, `${V0}/ui.js`, /$/, '\nfunction neuesElement() {}\n');
    const zweiThemen = '**Thema A**\n\n- AD-Bean: `hinweis` (neu)\n\n**Thema B**\n\n- etwas ohne Zeile';
    const d15 = env => { const k = beanBereit(uiNeu, zweiThemen), ad0 = remote(k, 'ad');
      r = skript(k, { SCHEIN_ROT: '1', ...env }, 'los');
      return r.code === 1 && /AD-Bean: .*fehlt \(Zusammenarbeit 0 Nr\. 25/.test(r.text) && new RegExp(`Thema B \\(geändert: ${V0}\\/ui\\.js\\)`).test(r.text) && !/Thema A/.test(r.text) &&
        !/— Prüfungen/.test(r.text) && remote(k, 'ad') === ad0; };
    pruefe(d15({}), 'APD-138/D-15 ui.js geändert, ein Thema ohne ‚AD-Bean: …‘ → Abbruch vor dem Prüflauf mit dem Thema, nichts gepusht');
    let k = beanBereit(uiNeu, '**Thema A**\n\n- AD-Bean: `hinweis` (neu)\n\n**Thema B**\n\n- AD-Bean: keine, weil nur Prüfungen');
    r = skript(k, { SCHEIN_ROT: '1' }, 'los');
    pruefe(r.code === 1 && /rot – nichts veröffentlicht/.test(r.text) && !/AD-Bean: .*fehlt/.test(r.text), 'APD-138/D-16 jedes Thema mit ‚AD-Bean: …‘ → weiter bis zum Prüflauf');
    k = beanBereit(() => {}, zweiThemen);
    r = skript(k, { SCHEIN_ROT: '1' }, 'los');
    pruefe(r.code === 1 && /rot – nichts veröffentlicht/.test(r.text) && !/AD-Bean: .*fehlt/.test(r.text), 'APD-138/D-17 nur die Versionsstellen in ui.js und design.css geändert → keine Zeile verlangt');
    pruefe(!d15({ VEROEFF_GEGENPROBE: 'adbean' }), 'APD-138/D-18 Gegenprobe: prüft das Skript die Zeile nicht, ist D-15 rot');
  }

  // ——— APD-149/GL-7 bis GL-9 (Umsetzungsplan Schritt 1.3): Passwörter und Schlüssel – der Schlüssel ist erfunden und entsteht erst hier ———
  {
    const key = ['ghp', randomBytes(60).toString('base64').replace(/[^A-Za-z0-9]/g, '').slice(0, 36)].join('_');
    // im Zweig hinzugefügt und wieder entfernt: Der frühere Commit käme trotzdem auf main
    const mitSchluessel = (repo, env = {}) => { const k = bereit(), stand = [remote(k, 'ad'), remote(k, 'app')].join();
      schreibe(k[repo], 'zugang.txt', `${key}\n`); commitAlle(k, 'mit Schlüssel'); rmSync(join(k[repo], 'zugang.txt')); commitAlle(k, 'wieder entfernt');
      r = skript(k, env, 'los');
      return r.code === 1 && /mögliche Passwörter oder Schlüssel – nichts geprüft, nichts veröffentlicht:\n +zugang\.txt:1 in Commit/.test(r.text) && !r.text.includes(key) && !geprueft(k) && [remote(k, 'ad'), remote(k, 'app')].join() === stand; };
    pruefe(mitSchluessel('ad'), 'APD-149/GL-7 ein Schlüssel in einem früheren Commit von AppDesign → Abbruch vor dem Prüflauf mit der Stelle, ohne den Wert, nichts gepusht');
    pruefe(mitSchluessel('app'), 'APD-149/GL-7 ein Schlüssel im Zweig der App → auch AppDesign wird nicht veröffentlicht');
    pruefe(!mitSchluessel('ad', { VEROEFF_GEGENPROBE: 'geheimnisse' }), 'APD-149/GL-8 Gegenprobe: sucht das Skript nicht, ist GL-7 rot');
    const k = bereit(), stand = [remote(k, 'ad'), remote(k, 'app')].join();
    r = skript(k, { APPDESIGN_TOOLS: join(TMP, 'ohne'), GOPROXY: 'off', GOMODCACHE: join(TMP, 'mod'), GOFLAGS: '-modcacherw' }, 'los');
    pruefe(r.code === 1 && /AppDesign: Suche nach Passwörtern und Schlüsseln nicht möglich – gitleaks-[\d.]+ lässt sich nicht einrichten/.test(r.text) && !geprueft(k) && [remote(k, 'ad'), remote(k, 'app')].join() === stand,
      'APD-149/GL-9 Gitleaks fehlt und lässt sich nicht einrichten → Abbruch vor dem Prüflauf mit Grund, nichts gepusht');
  }

  // ——— APD-162 (seit 5.2.0): Probe-Prüflauf ohne vorbereitete App – Testfall-Liste notes/APD-162 Testfall-Liste.md (F-1 bis F-3) ———
  {
    // nachgebildete Prüfungen der App: merken, wo und mit welchen Parametern sie laufen und was die Kopie zu diesem Zeitpunkt lädt
    const scheinAlle = merk => `import { readFileSync, readdirSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
const lies = f => readFileSync(f, 'utf8'), refs = t => [...t.matchAll(/fassung\\/([\\d.]+)\\//g)].map(m => m[1]), html = lies('index.html');
writeFileSync(${JSON.stringify(merk)}, JSON.stringify({ cwd: process.cwd(), argv: process.argv.slice(2), html: refs(html), sw: refs(lies('sw.js')),
  swFassung: lies('sw.js').match(/const AD_FASSUNG = '\\.\\.\\/AppDesign\\/fassung\\/([\\d.]+)\\/';/)?.[1],
  tests: readdirSync('tests').filter(f => f.endsWith('.mjs')).flatMap(f => refs(lies('tests/' + f))), needed: html.match(/const AD_NEEDED = '([\\d.]+)'/)?.[1],
  readme: lies('README.md').match(/^\\| AppDesign \\| ([\\d.]+) \\|/m)?.[1], marke: existsSync('tests/node_modules/schein/marke') ? lies('tests/node_modules/schein/marke') : null,
  prompt: lies('PROMPT.md').match(/ · AppDesign ([\\d.]+) \\(/)?.[1], p0: (lies('CHANGELOG.md').split('\\n## ')[1] || '').match(/\\*\\*P-\\d+\\/0 – [^*]+\\*\\*\\n[\\s\\S]*?AppDesign ([\\d.]+)/)?.[1],
  alt: existsSync('alt'), place: lies('${OLD_PLACE}') }));
mkdirSync('tests/out', { recursive: true }); writeFileSync('tests/out/wackelt.json', JSON.stringify(process.env.SCHEIN_WACKELT ? ['ablauf-blatt · webkit'] : []));
writeFileSync('tests/out/gruen.json', JSON.stringify({ lauf: (existsSync('tests/out/gruen.json') ? JSON.parse(lies('tests/out/gruen.json')).lauf : 0) + 1 }));
if (process.env.SCHEIN_WACKELT) writeFileSync('tests/out/wackelt-ablauf-blatt-webkit.txt', 'Ausgabe des roten Laufs in ' + process.cwd() + '\\n');
process.exit(+(process.env.SCHEIN_ROT || 0));
`;
    // AppDesign X vorbereitet, die App nicht (Version wie auf main); tests/node_modules der App mit einer Marke (ignoriert, wie Playwright)
    const probeBereit = () => {
      const k = kopie(), merk = join(TMP, `probe-${++nr}.json`);
      schreibe(k.app, 'tests/alle.mjs', scheinAlle(merk));
      mkdirSync(join(k.app, 'tests/node_modules/schein'), { recursive: true }); schreibe(k.app, 'tests/node_modules/schein/marke', 'da');
      git(k.app, 'add', '-A'); git(k.app, 'commit', '-qm', 'Prüfungen nachgebildet'); git(k.app, 'push', '-q', 'origin', 'HEAD:main'); git(k.app, 'fetch', '-q', 'origin');
      skript(k, {}, 'vorbereiten', '--ad', X);
      ersetze(k.ad, 'CHANGELOG.md', /\n## /, `\n## ${X} – 01.01.2030 (Neben)\n\n**Selbsttest**\n\n- AD-Bean: keine, weil Selbsttest (0 Nr. 25, seit 4.64.0)\n\n## `);
      git(k.ad, 'add', '-A'); git(k.ad, 'commit', '-qm', 'bereit');
      return { k, probe: join(realpathSync(dirname(k.ad)), '.probe-reiselogbuch'), lauf: () => { try { return JSON.parse(lies(merk, '')); } catch { return null; } },
        kopf: git(k.app, 'rev-parse', 'HEAD'), zweig: git(k.app, 'rev-parse', '--abbrev-ref', 'HEAD'), html: lies(k.app, 'index.html') };
    };
    // F-3: Kopie weg, App-Repo unverändert (git status leer, HEAD und Zweig wie vorher, index.html lädt weiter fassung/<alt>/, node_modules unberührt)
    const sauber = p => !existsSync(p.probe) && !git(p.k.app, 'status', '--porcelain') && git(p.k.app, 'rev-parse', 'HEAD') === p.kopf &&
      git(p.k.app, 'rev-parse', '--abbrev-ref', 'HEAD') === p.zweig && lies(p.k.app, 'index.html') === p.html &&
      p.html.includes(`../AppDesign/fassung/${F0}/ui.js"`) && p.html.includes(`const AD_NEEDED = '${F0}';`) && lies(p.k.app, 'tests/node_modules/schein/marke') === 'da';
    // tests/: die eigene Fassung ist überall ersetzt; ältere Fassungen, die einzelne Prüfungen absichtlich laden (Gegenproben, z. B. 4.56.0), bleiben
    const nurX = a => Array.isArray(a) && a.length > 0 && a.every(v => v === X), mitX = a => Array.isArray(a) && a.includes(X) && !a.includes(F0);
    const Xre = X.replace(/\./g, '\\.');
    // F-1: Probe grün – eine alte Kopie eines abgebrochenen Laufs liegt noch da
    let p = probeBereit();
    mkdirSync(join(p.probe, 'alt'), { recursive: true }); schreibe(p.probe, 'alt/rest', 'x');
    const app0 = remote(p.k, 'app');
    r = skript(p.k, { SCHEIN_WACKELT: '1' }, 'los');
    const l = p.lauf() || {}, t = r.text;
    // seit 5.5.0 (APD-142/S-8): die Kopie lädt fassung/X/ auch in sw.js über AD_FASSUNG
    const ok1 = r.code === 0 && l.cwd === p.probe && Array.isArray(l.argv) && !l.argv.includes('--nur') && nurX(l.html) && nurX(l.sw) && l.swFassung === X && mitX(l.tests) && l.needed === X &&
      l.readme === X && l.prompt === X && l.p0 === X && l.marke === 'da' && l.alt === false && newPlace(l.place);
    pruefe(ok1, `APD-162/F-1 ohne vorbereitete App: tests/alle.mjs läuft in .probe-reiselogbuch/ ohne --nur; dort laden index.html, sw.js (AD_FASSUNG) und tests/ fassung/${X}/ statt ${F0}, AD_NEEDED = ${X}, Doku-Versionen (README, PROMPT.md, /0) ${X}` +
      (ok1 ? '' : ` (${JSON.stringify({ ...l, tests: [...new Set(l.tests || [])] })})`));
    pruefe(r.code === 0 && /ℹ Keine App vorbereitet – .* – Probe-Prüflauf über eine Kopie/.test(t) && t.indexOf('— Probe-Prüflauf Reiselogbuch') >= 0 &&
      t.indexOf('— Probe-Prüflauf Reiselogbuch') < t.indexOf(`✓ AppDesign ${X}: `) && git(p.k.ad, 'show', `origin/main:fassung/${X}/ui.js`).includes(`'${X}'`) && remote(p.k, 'app') === app0 &&
      new RegExp(`Fertig[\\s\\S]*Probe-Prüflauf Reiselogbuch mit Fassung ${Xre}: grün \\(App bleibt auf ${F0.replace(/\./g, '\\.')}\\)`).test(t) &&
      /⚠ 1 Prüfung wackelt .*Reiselogbuch \(Probe\): ablauf-blatt · webkit/.test(t),
      `APD-162/F-1 danach veröffentlicht los AppDesign ${X} (App unverändert), die Zusammenfassung nennt die Probe und ihren Wackler`);
    pruefe(sauber(p), 'APD-162/F-3 nach grünem Probe-Prüflauf: Kopie weg, App-Repo unverändert (git status leer, HEAD gleich), index.html lädt weiter die alte Fassung');
    // APD-163 (seit 5.3.0): die Ausgabe des Wacklers aus der Kopie liegt im App-Repo unter tests/out/ (von Git ignoriert), die Meldung nennt den Pfad
    const WDATEI = 'tests/out/wackelt-ablauf-blatt-webkit.txt', wInhalt = p => { try { return lies(p.k.app, WDATEI); } catch { return null; } };
    const w1 = (p, r) => r.code === 0 && wInhalt(p) === `Ausgabe des roten Laufs in ${p.probe}\n` && sauber(p) &&
      new RegExp(`Fertig[\\s\\S]*\\n  Ausgabe der Wackler aus dem Probe-Prüflauf Reiselogbuch gesichert \\(APD-163\\): ${esc(join(p.k.app, WDATEI))}\\n`).test(r.text);
    pruefe(w1(p, r), `APD-163/W-1 grüner Probe-Prüflauf mit Wackler: ${WDATEI} liegt im App-Repo mit dem Inhalt aus der Kopie, die Zusammenfassung nennt den Pfad, F-3 gilt weiter`);
    // APD-147/T-28 (seit 5.9.0): Probe-Prüflauf mit --gruen-uebernehmen, Ergebnis nennt ‚Reiselogbuch (Probe): 0 übernommen‘; gruen.json der Kopie liegt danach als
    // tests/out/gruen-probe.json im App-Repo und kommt mit der nächsten Kopie (probe) zurück nach tests/out/gruen.json
    { const gp = (() => { try { return lies(p.k.app, 'tests/out/gruen-probe.json'); } catch { return null; } })();
      const rp = skript(p.k, {}, 'probe'), zurueck = (() => { try { return lies(p.probe, 'tests/out/gruen.json'); } catch { return null; } })();
      // Abbruch (z. B. Neustart des Containers): die Kopie bleibt mit neueren grünen Ergebnissen liegen, gruen-probe.json fehlt oder ist älter – die nächste
      // Kopie übernimmt die gruen.json der liegengebliebenen (sonst gingen die grünen Ergebnisse des abgebrochenen Laufs verloren)
      writeFileSync(join(p.probe, 'tests', 'out', 'gruen.json'), '{"lauf":2}'); rmSync(join(p.k.app, 'tests', 'out', 'gruen-probe.json'), { force: true });
      const ra = skript(p.k, {}, 'probe'), nachAbbruch = (() => { try { return lies(p.probe, 'tests/out/gruen.json'); } catch { return null; } })();
      skript(p.k, {}, 'probe', '--loeschen');
      pruefe(ra.code === 0 && nachAbbruch === '{"lauf":2}', `APD-147/T-28 nach Abbruch: die liegengebliebene Kopie gibt ihre gruen.json an die neue weiter (in der neuen Kopie ${nachAbbruch})`);
      pruefe(l.argv?.includes('--gruen-uebernehmen') && /Grüne Ergebnisse übernommen \(.*\): Reiselogbuch \(Probe\): 0 übernommen/.test(t) && gp === '{"lauf":1}' &&
        rp.code === 0 && zurueck === gp && sauber(p),
        `APD-147/T-28 Probe-Prüflauf: --gruen-uebernehmen (${JSON.stringify(l.argv)}), ‚0 übernommen‘, gruen-probe.json ${gp}, in der nächsten Kopie ${zurueck}`); }
    // F-2: Probe rot
    p = probeBereit();
    { const vorher = [remote(p.k, 'ad'), remote(p.k, 'app')].join();
      r = skript(p.k, { SCHEIN_ROT: '1' }, 'los');
      pruefe(r.code === 1 && new RegExp(`Probe-Prüflauf Reiselogbuch mit Fassung ${Xre} rot – nichts veröffentlicht`).test(r.text) && (p.lauf() || {}).cwd === p.probe &&
        [remote(p.k, 'ad'), remote(p.k, 'app')].join() === vorher, 'APD-162/F-2 Probe-Prüflauf rot: Abbruch ‚… rot – nichts veröffentlicht‘, origin/main beider Repos unverändert'); }
    pruefe(sauber(p), 'APD-162/F-3 nach rotem Probe-Prüflauf: Kopie weg, App-Repo unverändert (git status leer, HEAD gleich), index.html lädt weiter die alte Fassung');
    // APD-163/W-3: derselbe Lauf ohne Wackler – nichts gesichert, keine Zeile dazu
    { let out = []; try { out = readdirSync(join(p.k.app, 'tests/out')).filter(f => f.startsWith('wackelt-')); } catch {}
      pruefe(r.code === 1 && !out.length && !/Ausgabe der Wackler/.test(r.text), `APD-163/W-3 Probe-Prüflauf ohne Wackler: nichts nach tests/out/ gesichert, keine Zeile dazu${out.length ? ` (${out.join(', ')})` : ''}`); }
    // APD-163/W-2: roter Probe-Prüflauf mit Wackler-Datei – ebenso gesichert, die Abbruchmeldung nennt sie
    p = probeBereit();
    r = skript(p.k, { SCHEIN_ROT: '1', SCHEIN_WACKELT: '1' }, 'los');
    pruefe(r.code === 1 && wInhalt(p) === `Ausgabe des roten Laufs in ${p.probe}\n` && sauber(p) &&
      new RegExp(`✗ Abbruch: Probe-Prüflauf Reiselogbuch mit Fassung ${Xre} rot – nichts veröffentlicht[^\\n]*\\n  Ausgabe der Wackler aus dem Probe-Prüflauf Reiselogbuch gesichert \\(APD-163\\): ${esc(join(p.k.app, WDATEI))}$`, 'm').test(r.text),
      `APD-163/W-2 roter Probe-Prüflauf mit Wackler-Datei: ${WDATEI} ebenso im App-Repo, die Abbruchmeldung nennt sie, F-3 gilt weiter`);
    // APD-163/W-4: Gegenprobe – ohne das Sichern (VEROEFF_GEGENPROBE=wackler) ist W-1 rot
    p = probeBereit();
    r = skript(p.k, { SCHEIN_WACKELT: '1', VEROEFF_GEGENPROBE: 'wackler' }, 'los');
    pruefe(r.code === 0 && !w1(p, r), 'APD-163/W-4 Gegenprobe: sichert das Skript die Ausgabe nicht, ist W-1 rot');
  }
} finally { rmSync(TMP, { recursive: true, force: true }); }

console.log(fehler.length ? `\n✗ ${fehler.length} Fälle rot` : '\n✓ Selbsttest Veröffentlichungs-Skript: alle Fälle grün');
process.exit(fehler.length ? 1 : 0);
