// AppDesign 5.10.0 · Prüfung des Werkzeugs werkzeug/lagebild.mjs (APD-170/J-4, J-5; Zusammenarbeit 2.5 ‚Lagebild per Werkzeug‘) mit künstlichen
// Repos (AppDesign und eine App nebeneinander in einem Ordner unter tmp) und künstlicher Sitzungsdatei:
//   APD-170/L-1 Versionen: App und Fassung der App, AppDesign (Arbeitsstand, neueste Fassung), Zusammenarbeit, beide CLAUDE.md
//   APD-170/L-2 offener Usertest vollständig (ganze Zeile) mit ‚⚠‘ – auch unter ‚Auffälligkeiten‘
//   APD-170/L-3 Rückfall (model_fallback) mit ‚⚠‘ und dem Text aus der Sitzungsdatei; anderes Modell als eingestellt mit ‚⚠‘
//   APD-170/L-4 Aufwand anders als eingestellt (CLAUDE_EFFORT) mit ‚⚠‘ und den Zahlen aus der Sitzungsdatei (ohne Hilfsagenten)
//   APD-170/L-5 CLAUDE_CODE_EFFORT_LEVEL gesetzt mit ‚⚠‘
//   APD-170/L-6 Autocompact: an mit ‚⚠‘, dazu Schwelle unter der Grenze für die Übergabe (GRENZE); aus ohne Bremse mit ‚⚠‘ (seit APD-149, Schritt 0.6)
//   APD-170/L-7 ohne Netz ‚⚠ Pages nicht lesbar‘ statt Abbruch
//   APD-170/L-8 die Zeile ‚(aus get_session ergänzen)‘ für Nutzungsgrenze und Schwelle
//   APD-170/L-9 alles in Ordnung: kein ‚⚠‘, ‚Auffälligkeiten: keine‘
//   APD-170/L-10 hauptprogramm schreibt arbeit/Lagebild <Chatnummer>.md; ohne Chatnummer Rückgabewert 1
//   seit 5.16.0 APD-174/T-4 (arbeit/APD-174 0054 Entscheidungsvorlage.md): Kennung ohne Ordner projects – ‚⚠ in dieser Umgebung nicht messbar …‘ unter
//   ‚Auffälligkeiten‘ statt ‚aus get_session ergänzen‘
//   seit 5.16.0 APD-171/T-1 bis T-3 (arbeit/APD-171 0054 Entscheidungsvorlage.md) mit Wegwerf-Repos als origin (file://, ohne Netz; gh ist ein Ersatz, der scheitert):
//   APD-171/T-1 der neuere Commit von main steht im Lagebild (flacher Klon; auch ein Klon, dessen Fetch-Refspec main nicht enthält); APD-171/T-2 origin nicht erreichbar –
//   ‚⚠ main nicht geholt (Stand von …)‘, Rückgabewert 0; APD-171/T-3 --ohne-netz holt nicht und warnt nicht
//   seit 5.16.0 APD-182/T-1 die Datei zur Kennung fehlt, eine andere ist da – ‚⚠ Datei zur Kennung fehlt – neueste genommen‘ unter ‚Auffälligkeiten‘;
//   APD-182/T-2 die Datei zur Kennung ist da – keine Warnung (auch nicht mit --datei)
// Gegenprobe: node tests/lagebild.mjs --gegenprobe – das Lagebild verliert die Zeilen des offenen Usertests und des Rückfalls (wie ein Werkzeug, das
// sie vergisst); die Prüfung muss rot werden (Rückgabewert 0 = rot wie erwartet). Seit 5.16.0 dazu --gegenprobe umgebung (der fehlende Ordner ist da und
// leer: alter Hinweis, APD-174/T-4 muss rot werden) und --gegenprobe holen (main wird nicht geholt, APD-171/T-1 muss rot werden)
// und --gegenprobe fremd (die Warnung fällt weg, APD-182/T-1 muss rot werden).
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync, utimesSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { lagebild, sammle, hauptprogramm } from '../werkzeug/lagebild.mjs';
import { GRENZE } from '../werkzeug/messung.mjs';

const gpi = process.argv.indexOf('--gegenprobe'), gpFall = gpi >= 0 ? process.argv[gpi + 1] || '' : null;
const gegenprobe = gpFall === '', gpUmgebung = gpFall === 'umgebung', gpHolen = gpFall === 'holen', gpFremd = gpFall === 'fremd';   // Fälle seit 5.16.0 (APD-174, APD-171, APD-182)
const fehler = [];
const pruefe = (ok, was) => { if (!ok) { fehler.push(was); console.log(`✗ ${was}`); } };

// Künstliche Repos
const wurzel = mkdtempSync(join(tmpdir(), 'lagebild-'));
const schreibe = (pfad, text) => { mkdirSync(join(wurzel, pfad, '..'), { recursive: true }); writeFileSync(join(wurzel, pfad), text); };
const backlog = usertest => `# Backlog\n\n**Stand 11.12.2026 · Aktuelle Version 1.0.0**\n\n## 0. Nächste Version\n\nKeine Punkte bereit.\n\n| Nr. | Prio | Thema | bereit seit |\n|---|---|---|---|\n\n` +
  `## 1. Auf iPad und iPhone prüfen\n\n| Nr. | Prio | Thema | Version |\n|---|---|---|---|\n${usertest ? '| P-9 | 1 | **Usertest P-9:** /1 Liste drehen – Erwartet: oben derselbe Eintrag | 1.0.0 |\n' : ''}\n` +
  `## 2. In Klärung\n\n| Nr. | Prio | Thema | Status |\n|---|---|---|---|\n| XY-3 | 1 | **Wichtiges Thema** (mit Zusatz) | offen |\n\n## 3. Später\n\n| Nr. | Prio | Thema | Status |\n|---|---|---|---|\n`;
schreibe('AppDesign/v5/ui.js', "const AD_VERSION = '5.10.0';\n");
mkdirSync(join(wurzel, 'AppDesign/fassung/5.9.0'), { recursive: true }); mkdirSync(join(wurzel, 'AppDesign/fassung/5.10.0'), { recursive: true });
schreibe('AppDesign/werkzeug/apps.json', JSON.stringify([{ name: 'probeapp', titel: 'Probe-App', repo: 'ProbeApp', cache: 'probeapp' }]));
schreibe('AppDesign/CLAUDE.md', '# AppDesign\n\n**Version 2.18.0** · Stand 10.12.2026\n');
schreibe('AppDesign/README - Zusammenarbeit allgemein.md', '# Zusammenarbeit allgemein\n\n**Version 3.26.0** · Stand 11.12.2026\n');
schreibe('AppDesign/BACKLOG.md', backlog(false));
schreibe('AppDesign/arbeit/.leer', '');
schreibe('ProbeApp/index.html', "<script>\nconst APP_VERSION = '3.67.0';\nconst AD_NEEDED = '5.10.0';\n</script>\n");
schreibe('ProbeApp/CLAUDE.md', '# Probe-App\n\n**Version 3.11.0** · Stand 05.12.2026\n');
const ad = pathToFileURL(join(wurzel, 'AppDesign') + '/');

// Künstliche Sitzungsdatei
const T = s => new Date(Date.parse('2026-12-11T08:00:00Z') + s * 1000).toISOString();
const aufruf = (s, effort, model = 'claude-opus-5-5', extra = {}) => ({ type: 'assistant', timestamp: T(s), effort, message: { id: `m${s}`, model, usage: { input_tokens: 1 } }, ...extra });
const sitzung = rueckfall => [
  { type: 'user', timestamp: T(0), message: { content: 'Start' } },
  { type: 'attachment', timestamp: T(1), attachment: { type: 'model', identity: { modelId: 'claude-opus-5-5' } } },
  aufruf(2, 'high'), aufruf(3, 'high'), aufruf(4, 'medium', 'claude-opus-5-5', { isSidechain: true }),   // Hilfsagent zählt nicht
  ...(rueckfall ? [{ type: 'system', subtype: 'model_fallback', timestamp: T(5), content: 'Switched to Opus 5 due to high demand for Opus 5.5' }, aufruf(6, 'medium', 'claude-opus-5')] : [])];
const dateiMit = (name, zeilen) => { const f = join(wurzel, name); writeFileSync(f, zeilen.map(z => JSON.stringify(z)).join('\n') + '\n{kaputt\n'); return f; };

// Fall 1: alles auffällig
schreibe('ProbeApp/BACKLOG.md', backlog(true));
const env1 = { CLAUDE_EFFORT: 'high', CLAUDE_CODE_EFFORT_LEVEL: 'medium', CLAUDE_AUTOCOMPACT_PCT_OVERRIDE: '40', CLAUDE_CODE_AUTO_COMPACT_WINDOW: '1000000' };
let text = lagebild(sammle({ ad, datei: dateiMit('a.jsonl', sitzung(true)), env: env1, ohneNetz: true }), { chat: '0001', jetzt: new Date('2026-12-11T09:00:00') });
if (gegenprobe) text = text.split('\n').filter(z => !/Offener Usertest|Rückfall/.test(z)).join('\n');
const warnungen = (text.split('## Auffälligkeiten')[1] || '').match(/^- ⚠ .*$/gm) || [];
pruefe(text.includes('| Probe-App | **3.67.0**, lädt Fassung **5.10.0** |'), 'APD-170/L-1 Version und Fassung der App');
pruefe(/Arbeitsstand \*\*5\.10\.0\*\*.*neueste Fassung \*\*5\.10\.0\*\*/.test(text), 'APD-170/L-1 AppDesign Arbeitsstand und neueste Fassung (5.10.0 nach 5.9.0)');
pruefe(text.includes('| Zusammenarbeit allgemein | **3.26.0** |') && text.includes('AppDesign **2.18.0** · Probe-App **3.11.0**'), 'APD-170/L-1 Zusammenarbeit und CLAUDE.md');
pruefe(text.includes('⚠ Offener Usertest Probe-App:** ') || text.includes('- ⚠ Offener Usertest Probe-App: | P-9 | 1 | **Usertest P-9:** /1 Liste drehen – Erwartet: oben derselbe Eintrag | 1.0.0 |'),
  'APD-170/L-2 offener Usertest vollständig mit ⚠');
pruefe(warnungen.some(w => w.includes('Offener Usertest Probe-App')), 'APD-170/L-2 offener Usertest unter ‚Auffälligkeiten‘');
pruefe(/⚠ Rückfall \(model_fallback, 1×\):.*Switched to Opus 5 due to high demand for Opus 5\.5/.test(text), 'APD-170/L-3 Rückfall mit ⚠ und Text aus der Sitzungsdatei');
pruefe(/`claude-opus-5` \(eingestellt `claude-opus-5-5`\) – ⚠ anderes Modell als eingestellt/.test(text), 'APD-170/L-3 anderes Modell als eingestellt mit ⚠');
pruefe(/eingestellt hoch \(`CLAUDE_EFFORT`\), tatsächlich hoch 2 von 3, mittel 1 von 3 – ⚠ Aufwand anders als eingestellt/.test(text), 'APD-170/L-4 Aufwand anders als eingestellt (ohne Hilfsagent)');
pruefe(text.includes('⚠ `CLAUDE_CODE_EFFORT_LEVEL` gesetzt (medium)'), 'APD-170/L-5 CLAUDE_CODE_EFFORT_LEVEL gesetzt mit ⚠');
pruefe(GRENZE === 500000 && text.includes('Schwelle 400.000 (40 % von 1.000.000) – ⚠ das Gespräch kann gekürzt werden (0 Nr. 13) – ⚠ Schwelle unter der Grenze für die Übergabe (500.000'), 'APD-170/L-6 Autocompact an und Schwelle unter der Grenze mit ⚠');
pruefe(text.includes('⚠ Pages nicht lesbar'), 'APD-170/L-7 ohne Netz ‚⚠ Pages nicht lesbar‘');
pruefe(text.includes('- **Nutzungsgrenze, Schwelle:** (aus get_session ergänzen)'), 'APD-170/L-8 Zeile ‚(aus get_session ergänzen)‘');
pruefe(warnungen.length === 9, `APD-170/L-2 bis L-7 neun Auffälligkeiten (ist ${warnungen.length})`);
const aus = lagebild(sammle({ ad, datei: dateiMit('b.jsonl', sitzung(false)), env: { DISABLE_AUTO_COMPACT: '1' }, ohneNetz: true }), { chat: '0001' });
pruefe(aus.includes('⚠ Hook `PreCompact` fehlt'), 'APD-170/L-6 fehlender Hook PreCompact mit ⚠');
pruefe(aus.includes('⚠ Automatisches Zusammenfassen aus (DISABLE_AUTO_COMPACT), aber ohne Bremse'), 'APD-170/L-6 Autocompact aus ohne Bremse mit ⚠');

// Fall 2: alles in Ordnung – gekürzt wird nie, die Bremse ist eingerichtet (APD-149, Schritt 0.6)
schreibe('AppDesign/.claude/settings.json', JSON.stringify({ autoCompactEnabled: false, hooks: { PreToolUse: [{ hooks: [{ type: 'command', command: 'node werkzeug/context-guard.mjs' }] }], PreCompact: [{ matcher: 'auto', hooks: [{ type: 'command', command: 'echo gesperrt >&2; exit 2' }] }] } }));
schreibe('ProbeApp/BACKLOG.md', backlog(false));
const d = sammle({ ad, datei: dateiMit('c.jsonl', sitzung(false)), env: { CLAUDE_EFFORT: 'high', CLAUDE_AUTOCOMPACT_PCT_OVERRIDE: '80', CLAUDE_CODE_AUTO_COMPACT_WINDOW: '980000' }, ohneNetz: true });
d.ad.pages = { sha: 'abc1234', status: 'completed', conclusion: 'success' };
const gut = lagebild(d, { chat: '0002' });
pruefe(!gut.includes('⚠') && /## Auffälligkeiten\n\n- keine/.test(gut), `APD-170/L-9 alles in Ordnung ohne ⚠ (${(gut.match(/⚠[^\n]*/g) || []).join(' | ')})`);
pruefe(gut.includes('- **Keine** (AppDesign und Probe-App: ‚Auf iPad und iPhone prüfen: keine‘).') && gut.includes('XY-3 Wichtiges Thema'), 'APD-170/L-9 keine Usertests, Backlog-Spitze mit Titel');
pruefe(gut.includes('Zusammenfassen:** aus (autoCompactEnabled), Bremse an der Arbeitsgrenze eingerichtet') && gut.includes('Pages-Lauf (abc1234) ‚success‘'), 'APD-170/L-9 Sperre, Bremse und Pages');

// APD-170/L-10 hauptprogramm
const fe = console.error, fl = console.log; console.error = () => {}; console.log = () => {};
const rc0 = hauptprogramm([], {}, ad), rc1 = hauptprogramm(['0003', '--datei', join(wurzel, 'c.jsonl'), '--ohne-netz'], {}, ad);
console.error = fe; console.log = fl;
const ziel = join(wurzel, 'AppDesign', 'arbeit', 'Lagebild 0003.md');
pruefe(rc0 === 1 && rc1 === 0 && existsSync(ziel) && readFileSync(ziel, 'utf8').startsWith('# Lagebild – AppDesign 0003'), `APD-170/L-10 Datei geschrieben, ohne Chatnummer Rückgabewert 1 (rc ${rc0}/${rc1})`);

// APD-174/T-4 (seit 5.16.0): Umgebung ohne Ordner projects
const auffaellig = t => (t.split('## Auffälligkeiten')[1] || '').match(/^- ⚠ .*$/gm) || [];
mkdirSync(join(wurzel, 'leer'));
const NICHT = '- ⚠ in dieser Umgebung nicht messbar – Übergabegrenze nicht überwacht, nach dem Thema übergeben';
const HINWEIS = 'Modell und Aufwand aus `get_session` ergänzen';
const ohneDatei = ordner => lagebild(sammle({ ad, datei: null, env: { CLAUDE_CODE_SESSION_ID: 'abc' }, ohneNetz: true, wurzel: join(wurzel, ordner) }), { chat: '0004' });
const nicht = ohneDatei(gpUmgebung ? 'leer' : 'fehlt');
pruefe(auffaellig(nicht).includes(NICHT) && !nicht.includes(HINWEIS), `APD-174/T-4 ohne Ordner projects: ‚⚠ in dieser Umgebung nicht messbar …‘ statt ‚aus get_session ergänzen‘ (${auffaellig(nicht).join(' | ')})`);
const leer = ohneDatei('leer');
pruefe(leer.includes(HINWEIS) && !leer.includes('nicht messbar'), 'APD-174/T-4 Ordner da, keine Datei: Hinweis wie bisher');
// hauptprogramm mit den Meldungen ins Leere; gibt Rückgabewert und das geschriebene Lagebild zurück
const lauf = (chat, argv, env, ordnerAd, projekte) => {
  const f = console.error, l = console.log; console.error = console.log = () => {};
  try { return [hauptprogramm([chat, ...argv], env, ordnerAd, projekte), readFileSync(new URL('arbeit/' + `Lagebild ${chat}.md`, ordnerAd), 'utf8')]; } finally { console.error = f; console.log = l; }
};
let [rc, bild] = lauf('0004', ['--ohne-netz'], { CLAUDE_CODE_SESSION_ID: 'abc' }, ad, join(wurzel, gpUmgebung ? 'leer' : 'fehlt'));
pruefe(rc === 0 && auffaellig(bild).includes(NICHT), `APD-174/T-4 über hauptprogramm (Rückgabewert ${rc})`);

// APD-182/T-1, T-2 (seit 5.16.0): im Ordner liegt nur die Datei einer anderen Sitzung bzw. auch die eigene
const FREMD = '- ⚠ Datei zur Kennung fehlt – neueste genommen';
mkdirSync(join(wurzel, 'projekte/ordner'), { recursive: true });
const andere = dateiMit('projekte/ordner/andere.jsonl', sitzung(false));
[rc, bild] = lauf('0005', ['--ohne-netz'], { CLAUDE_CODE_SESSION_ID: 'abc' }, ad, join(wurzel, 'projekte'));
if (gpFremd) bild = bild.split('\n').filter(z => !z.includes('Datei zur Kennung fehlt')).join('\n');
pruefe(rc === 0 && auffaellig(bild).includes(FREMD) && bild.includes('`andere.jsonl`'), `APD-182/T-1 Datei zur Kennung fehlt: Warnung mit dem Namen der genommenen Datei (Rückgabewert ${rc}; ${auffaellig(bild).join(' | ')})`);
[rc, bild] = lauf('0005', ['--ohne-netz', '--datei', andere], { CLAUDE_CODE_SESSION_ID: 'abc' }, ad, join(wurzel, 'projekte'));
pruefe(rc === 0 && !bild.includes('Datei zur Kennung fehlt'), `APD-182/T-2 --datei: keine Warnung (Rückgabewert ${rc})`);
dateiMit('projekte/ordner/abc.jsonl', sitzung(false));
[rc, bild] = lauf('0005', ['--ohne-netz'], { CLAUDE_CODE_SESSION_ID: 'abc' }, ad, join(wurzel, 'projekte'));
pruefe(rc === 0 && !bild.includes('Datei zur Kennung fehlt'), `APD-182/T-2 Datei zur Kennung da: keine Warnung (Rückgabewert ${rc})`);

// APD-171/T-1 bis T-3 (seit 5.16.0): Wegwerf-Repos als origin, ohne Netz
const git = (repo, ...a) => execFileSync('git', ['-C', join(wurzel, repo), '-c', 'user.name=Probe', '-c', 'user.email=probe@example.invalid', '-c', 'commit.gpgsign=false', ...a],
  { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], env: { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null' } }).trim();
const commit = (repo, text) => { git(repo, 'add', '-A'); git(repo, 'commit', '-q', '--allow-empty', '-m', text); return git(repo, 'rev-parse', '--short', 'HEAD'); };
schreibe('bin/gh', '#!/bin/sh\nexit 1\n'); execFileSync('chmod', ['755', join(wurzel, 'bin/gh')]);
process.env.PATH = `${join(wurzel, 'bin')}:${process.env.PATH}`;   // pagesLauf fragt sonst GitHub
schreibe('origin/AppDesign/werkzeug/apps.json', JSON.stringify([{ name: 'probeapp', titel: 'Probe-App', repo: 'ProbeApp', cache: 'probeapp' }]));
schreibe('origin/AppDesign/arbeit/.leer', '');
schreibe('origin/ProbeApp/index.html', "<script>\nconst APP_VERSION = '3.67.0';\nconst AD_NEEDED = '5.10.0';\n</script>\n");
mkdirSync(join(wurzel, 'klon'));
const alt = {}, neu = {};
for (const r of ['AppDesign', 'ProbeApp']) {
  git(`origin/${r}`, 'init', '-q', '-b', 'main'); commit(`origin/${r}`, 'erster'); alt[r] = commit(`origin/${r}`, 'alter Stand'); git(`origin/${r}`, 'branch', 'zweig');
  // flach wie in der Cloud; AppDesign nur mit dem Zweig – dann aktualisiert ‚git fetch origin main‘ allein origin/main nicht, nur FETCH_HEAD
  git('klon', 'clone', '-q', '--depth', '1', '-b', r === 'AppDesign' ? 'zweig' : 'main', pathToFileURL(join(wurzel, 'origin', r)).href, r);
  neu[r] = commit(`origin/${r}`, 'neuer Stand');
}
const adKlon = pathToFileURL(join(wurzel, 'klon/AppDesign') + '/'), mitDatei = ['--datei', join(wurzel, 'c.jsonl')];
const zeigt = (t, r, sha) => t.includes(r === 'AppDesign' ? `\`main\` = \`${sha}\`` : `| Probe-App \`main\` | \`${sha}\``);
[rc, bild] = lauf('0005', [...mitDatei, '--ohne-netz'], {}, adKlon);
pruefe(rc === 0 && zeigt(bild, 'ProbeApp', alt.ProbeApp) && !bild.includes('main nicht geholt') && !existsSync(join(wurzel, 'klon/ProbeApp/.git/FETCH_HEAD')), `APD-171/T-3 --ohne-netz: nicht geholt, keine Warnung (Rückgabewert ${rc})`);
[rc, bild] = lauf('0006', gpHolen ? [...mitDatei, '--ohne-netz'] : mitDatei, {}, adKlon);
pruefe(rc === 0 && zeigt(bild, 'ProbeApp', neu.ProbeApp) && !bild.includes('main nicht geholt'), `APD-171/T-1 flacher Klon: neuerer Commit ${neu.ProbeApp} von main (${bild.match(/^\| Probe-App `main`.*$/m)?.[0]})`);
pruefe(zeigt(bild, 'AppDesign', neu.AppDesign), `APD-171/T-1 Klon ohne main in der Fetch-Refspec: neuerer Commit ${neu.AppDesign} (${bild.match(/`main` = [^;]*/)?.[0]})`);
// APD-171/T-2: Zeit des letzten Holens bei der App bekannt (FETCH_HEAD), bei AppDesign nicht (wie nach dem Klonen)
git('klon/ProbeApp', 'fetch', '-q', 'origin', 'main'); rmSync(join(wurzel, 'klon/AppDesign/.git/FETCH_HEAD'), { force: true });
utimesSync(join(wurzel, 'klon/ProbeApp/.git/FETCH_HEAD'), new Date('2026-12-01T10:05:00Z'), new Date('2026-12-01T10:05:00Z'));
for (const r of ['AppDesign', 'ProbeApp']) git(`klon/${r}`, 'remote', 'set-url', 'origin', pathToFileURL(join(wurzel, 'origin/weg')).href);
[rc, bild] = lauf('0007', mitDatei, {}, adKlon);
pruefe(rc === 0 && zeigt(bild, 'ProbeApp', neu.ProbeApp) && auffaellig(bild).includes('- ⚠ main nicht geholt (Stand von 01.12.2026 10:05 UTC) – Probe-App'), `APD-171/T-2 origin nicht erreichbar: Warnung mit Zeit, Lagebild entsteht (Rückgabewert ${rc}; ${auffaellig(bild).join(' | ')})`);
pruefe(auffaellig(bild).includes('- ⚠ main nicht geholt (Zeit des letzten Holens unbekannt) – AppDesign'), 'APD-171/T-2 ohne bekannte Zeit steht das da');
rmSync(wurzel, { recursive: true, force: true });

const gp = gpFall === null ? '' : ` (Gegenprobe${gpFall ? ' ' + gpFall : ''})`;
console.log(fehler.length ? `lagebild${gp}: ${fehler.length} Fehler` : `lagebild${gp}: alles in Ordnung`);
// Gegenprobe: rot heißt bestanden; bei den Fällen umgebung und holen muss ihr Testfall rot sein (seit 5.16.0)
const muss = gpUmgebung ? 'APD-174/T-4' : gpHolen ? 'APD-171/T-1' : gpFremd ? 'APD-182/T-1' : '';
process.exit(gpFall !== null ? (fehler.some(f => f.startsWith(muss)) ? 0 : 1) : (fehler.length ? 1 : 0));
