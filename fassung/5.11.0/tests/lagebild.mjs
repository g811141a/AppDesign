// AppDesign 5.10.0 · Prüfung des Werkzeugs werkzeug/lagebild.mjs (APD-170/J-4, J-5; Zusammenarbeit 2.5 ‚Lagebild per Werkzeug‘) mit künstlichen
// Repos (AppDesign und eine App nebeneinander in einem Ordner unter tmp) und künstlicher Sitzungsdatei:
//   APD-170/L-1 Versionen: App und Fassung der App, AppDesign (Arbeitsstand, neueste Fassung), Zusammenarbeit, beide CLAUDE.md
//   APD-170/L-2 offener Usertest vollständig (ganze Zeile) mit ‚⚠‘ – auch unter ‚Auffälligkeiten‘
//   APD-170/L-3 Rückfall (model_fallback) mit ‚⚠‘ und dem Text aus der Sitzungsdatei; anderes Modell als eingestellt mit ‚⚠‘
//   APD-170/L-4 Aufwand anders als eingestellt (CLAUDE_EFFORT) mit ‚⚠‘ und den Zahlen aus der Sitzungsdatei (ohne Hilfsagenten)
//   APD-170/L-5 CLAUDE_CODE_EFFORT_LEVEL gesetzt mit ‚⚠‘
//   APD-170/L-6 Autocompact: Schwelle unter der Grenze für die Übergabe (GRENZE) mit ‚⚠‘; aus mit ‚⚠‘
//   APD-170/L-7 ohne Netz ‚⚠ Pages nicht lesbar‘ statt Abbruch
//   APD-170/L-8 die Zeile ‚(aus get_session ergänzen)‘ für Nutzungsgrenze und Schwelle
//   APD-170/L-9 alles in Ordnung: kein ‚⚠‘, ‚Auffälligkeiten: keine‘
//   APD-170/L-10 hauptprogramm schreibt arbeit/Lagebild <Chatnummer>.md; ohne Chatnummer Rückgabewert 1
// Gegenprobe: node tests/lagebild.mjs --gegenprobe – das Lagebild verliert die Zeilen des offenen Usertests und des Rückfalls (wie ein Werkzeug, das
// sie vergisst); die Prüfung muss rot werden (Rückgabewert 0 = rot wie erwartet).
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { lagebild, sammle, hauptprogramm } from '../werkzeug/lagebild.mjs';
import { GRENZE } from '../werkzeug/messung.mjs';

const gegenprobe = process.argv.includes('--gegenprobe');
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
pruefe(GRENZE === 500000 && text.includes('Schwelle 400.000 (40 % von 1.000.000) – ⚠ Schwelle unter der Grenze für die Übergabe (500.000'), 'APD-170/L-6 Schwelle unter der Grenze mit ⚠');
pruefe(text.includes('⚠ Pages nicht lesbar'), 'APD-170/L-7 ohne Netz ‚⚠ Pages nicht lesbar‘');
pruefe(text.includes('- **Nutzungsgrenze, Schwelle:** (aus get_session ergänzen)'), 'APD-170/L-8 Zeile ‚(aus get_session ergänzen)‘');
pruefe(warnungen.length === 7, `APD-170/L-2 bis L-7 sieben Auffälligkeiten (ist ${warnungen.length})`);
const aus = lagebild(sammle({ ad, datei: dateiMit('b.jsonl', sitzung(false)), env: { DISABLE_AUTO_COMPACT: '1' }, ohneNetz: true }), { chat: '0001' });
pruefe(aus.includes('⚠ Autocompact aus (DISABLE_AUTO_COMPACT)'), 'APD-170/L-6 Autocompact aus mit ⚠');

// Fall 2: alles in Ordnung
schreibe('ProbeApp/BACKLOG.md', backlog(false));
const d = sammle({ ad, datei: dateiMit('c.jsonl', sitzung(false)), env: { CLAUDE_EFFORT: 'high', CLAUDE_AUTOCOMPACT_PCT_OVERRIDE: '80', CLAUDE_CODE_AUTO_COMPACT_WINDOW: '980000' }, ohneNetz: true });
d.ad.pages = { sha: 'abc1234', status: 'completed', conclusion: 'success' };
const gut = lagebild(d, { chat: '0002' });
pruefe(!gut.includes('⚠') && /## Auffälligkeiten\n\n- keine/.test(gut), `APD-170/L-9 alles in Ordnung ohne ⚠ (${(gut.match(/⚠[^\n]*/g) || []).join(' | ')})`);
pruefe(gut.includes('- **Keine** (AppDesign und Probe-App: ‚Auf iPad und iPhone prüfen: keine‘).') && gut.includes('XY-3 Wichtiges Thema'), 'APD-170/L-9 keine Usertests, Backlog-Spitze mit Titel');
pruefe(gut.includes('Schwelle 784.000 (80 % von 980.000)') && gut.includes('Pages-Lauf (abc1234) ‚success‘'), 'APD-170/L-9 Schwelle und Pages');

// APD-170/L-10 hauptprogramm
const fe = console.error, fl = console.log; console.error = () => {}; console.log = () => {};
const rc0 = hauptprogramm([], {}, ad), rc1 = hauptprogramm(['0003', '--datei', join(wurzel, 'c.jsonl'), '--ohne-netz'], {}, ad);
console.error = fe; console.log = fl;
const ziel = join(wurzel, 'AppDesign', 'arbeit', 'Lagebild 0003.md');
pruefe(rc0 === 1 && rc1 === 0 && existsSync(ziel) && readFileSync(ziel, 'utf8').startsWith('# Lagebild – AppDesign 0003'), `APD-170/L-10 Datei geschrieben, ohne Chatnummer Rückgabewert 1 (rc ${rc0}/${rc1})`);
rmSync(wurzel, { recursive: true, force: true });

console.log(fehler.length ? `lagebild${gegenprobe ? ' (Gegenprobe)' : ''}: ${fehler.length} Fehler` : `lagebild${gegenprobe ? ' (Gegenprobe)' : ''}: alles in Ordnung`);
process.exit(gegenprobe ? (fehler.length ? 0 : 1) : (fehler.length ? 1 : 0));
