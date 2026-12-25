// AppDesign 5.10.0 · Lagebild per Werkzeug (APD-170/J-4, J-5, arbeit/APD-170 0038 Sitzungen und Token.md Abschnitt 9; Zusammenarbeit 0 Nr. 15 und
// 2.5 ‚Lagebild per Werkzeug‘). Schreibt das Lagebild als arbeit/Lagebild <Chatnummer>.md:
//   Versionen (je App aus werkzeug/apps.json: App und Fassung; AppDesign: Arbeitsstand und neueste Fassung; Zusammenarbeit; beide CLAUDE.md) ·
//   offene Usertests vollständig (Abschnitt ‚Auf iPad und iPhone prüfen‘ jedes Backlogs, wie werkzeug/backlog.mjs) · Backlog-Spitze ·
//   main (Commit) und Pages-Lauf (GitHub-API mit gh wie veroeffentlichen.mjs; ohne Netz ‚⚠ Pages nicht lesbar‘) · Modell, Aufwand und Rückfall
//   (model_fallback) aus der Sitzungsdatei (so wie werkzeug/messung.mjs sie findet) · Autocompact und Bremse aus der Umgebung und den settings.json.
// Vor jeder Auffälligkeit steht ‚⚠ …‘: offener Usertest, Rückfall bzw. anderes Modell als eingestellt, Aufwand anders als eingestellt (CLAUDE_EFFORT),
// CLAUDE_CODE_EFFORT_LEVEL gesetzt, Autocompact an, ohne Bremse aus bzw. Schwelle unter der Grenze für die Übergabe (GRENZE, messung.mjs), Pages nicht lesbar bzw. rot.
// Seit 5.16.0: vor dem Lesen von main holt es main je Repo selbst (APD-171; nicht mit --ohne-netz) – scheitert das, ‚⚠ main nicht geholt …‘; schreibt die
// Umgebung keine Sitzungsdatei, ‚⚠ in dieser Umgebung nicht messbar …‘ (APD-174, nichtMessbar aus messung.mjs);
// fehlt nur die Datei zur Kennung, ‚⚠ Datei zur Kennung fehlt – neueste genommen‘ (APD-182).
// Nutzungsgrenze und Schwelle aus get_session ergänzt Claude von Hand (Zeile ‚(aus get_session ergänzen)‘).
//   node werkzeug/lagebild.mjs <Chatnummer> [--datei <sitzung.jsonl>] [--ohne-netz] [--stdout]
// Rückgabewert 0 = Datei geschrieben (bzw. ausgegeben), 1 = Aufruf falsch. Prüfung: tests/lagebild.mjs (Gegenprobe --gegenprobe).
import { readFileSync, writeFileSync, existsSync, readdirSync, realpathSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { basename, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { repos, zerlege, titel } from './backlog.mjs';
import { sitzungsdatei, nichtMessbar, NICHT_MESSBAR, GRENZE, zahl } from './messung.mjs';

const AD = new URL('../', import.meta.url);
const lies = u => { try { return readFileSync(u, 'utf8'); } catch { return null; } };
const version = t => t?.match(/\*\*Version (\d+\.\d+\.\d+)\*\*/)?.[1] || null;
const WARN = '⚠';

// Sitzungsdatei lesen (unlesbare Zeilen fallen weg, wie messung.mjs)
export function sitzung(datei) {
  const t = datei && lies(datei);
  return t ? t.split('\n').flatMap(z => { try { return z.trim() ? [JSON.parse(z)] : []; } catch { return []; } }) : [];
}

// Modell, Aufwand und Rückfall aus den Zeilen der Sitzungsdatei (nur die eigenen, ohne Hilfsagenten – isSidechain)
export function modellUndAufwand(zeilen) {
  const eigen = zeilen.filter(z => !z.isSidechain);
  const aufrufe = eigen.filter(z => z.type === 'assistant' && z.message?.model && z.message.model !== '<synthetic>');
  const modell = aufrufe.at(-1)?.message.model || null;
  const eingestellt = eigen.findLast(z => z.type === 'attachment' && z.attachment?.type === 'model' && z.attachment.identity?.modelId)?.attachment.identity.modelId || null;
  const aufwand = {};
  for (const z of aufrufe) if (typeof z.effort === 'string') aufwand[z.effort] = (aufwand[z.effort] || 0) + 1;
  const rueckfall = eigen.filter(z => z.subtype === 'model_fallback' || z.type === 'model_fallback' || z.attachment?.type === 'model_fallback')
    .map(z => String(z.content || z.attachment?.content || `${z.original_model || '?'} → ${z.fallback_model || '?'}`).replace(/\s+/g, ' ').trim());
  return { modell, eingestellt, aufwand, aufrufe: aufrufe.length, rueckfall };
}

// Autocompact aus der Umgebung und den settings.json (soweit lesbar): an/aus, Prozent, Fenster, Schwelle; Bremse = Hook mit context-guard.mjs,
// ablehnen = Hook PreCompact, der das Zusammenfassen verbietet, falls der Schalter fehlt (APD-149, Schritt 0.6)
export function autocompact(env, settings = []) {
  const aus = ['DISABLE_AUTO_COMPACT', 'DISABLE_COMPACT'].filter(n => env[n] && env[n] !== '0' && env[n] !== 'false');
  if (settings.some(s => s?.autoCompactEnabled === false)) aus.push('autoCompactEnabled');
  const bremse = settings.some(s => JSON.stringify(s?.hooks?.PreToolUse ?? '').includes('context-guard.mjs'));
  const ablehnen = settings.some(s => JSON.stringify(s?.hooks?.PreCompact ?? '').includes('exit 2'));
  const pct = env.CLAUDE_AUTOCOMPACT_PCT_OVERRIDE ? +env.CLAUDE_AUTOCOMPACT_PCT_OVERRIDE : null;
  const fenster = env.CLAUDE_CODE_AUTO_COMPACT_WINDOW ? +env.CLAUDE_CODE_AUTO_COMPACT_WINDOW : null;
  const schwelle = pct && fenster ? Math.round(fenster * pct / 100) : null;
  return { aus, bremse, ablehnen, pct, fenster, schwelle };
}

// Pages-Lauf des neuesten Commits von main (gh api wie veroeffentlichen.mjs); null = nicht lesbar
export function pagesLauf(dir, { ohneNetz = false } = {}) {
  if (ohneNetz) return null;
  try {
    const [owner, repo] = execFileSync('git', ['-C', fileURLToPath(dir), 'remote', 'get-url', 'origin'], { encoding: 'utf8' }).trim().replace(/\.git$/, '').split('/').slice(-2);
    const j = JSON.parse(execFileSync('gh', ['api', `repos/${owner}/${repo}/actions/runs?per_page=5`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 20000 }));
    const r = j.workflow_runs?.find(x => /pages/i.test(x.name)) || j.workflow_runs?.[0];
    return r ? { sha: r.head_sha?.slice(0, 7) || '?', status: r.status, conclusion: r.conclusion } : null;
  } catch { return null; }
}

// seit 5.16.0 (APD-171): origin/main holen, höchstens 30 s; null = geholt (bzw. ohne Netz nicht versucht), sonst { stand: Zeit des letzten Holens oder null }.
// Mit ausdrücklicher Refspec: enthält die des Klons main nicht (flacher Klon eines Zweigs), schreibt ‚git fetch origin main‘ nur FETCH_HEAD.
const HOLEN_MS = 30000;
export function holeMain(dir, { ohneNetz = false } = {}) {
  if (ohneNetz) return null;
  const pfad = fileURLToPath(dir);
  // Zeit vor dem Versuch lesen – ein gescheitertes Holen leert FETCH_HEAD; ohne Zeile für main (anderer Zweig geholt, frischer Klon) unbekannt
  let stand = null;
  try {
    const f = resolve(pfad, execFileSync('git', ['-C', pfad, 'rev-parse', '--git-path', 'FETCH_HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim());
    if (/\tbranch 'main' of /.test(readFileSync(f, 'utf8'))) stand = statSync(f).mtime;
  } catch {}
  try {
    execFileSync('git', ['-C', pfad, 'fetch', '--quiet', 'origin', '+refs/heads/main:refs/remotes/origin/main'], { stdio: 'ignore', timeout: HOLEN_MS, env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } });
    return null;
  } catch { return { stand }; }
}

// main eines Repos: Kurzname und Betreff von origin/main (ohne origin/main der lokale main)
export function mainStand(dir) {
  for (const ref of ['origin/main', 'main']) try {
    const [sha, betreff] = execFileSync('git', ['-C', fileURLToPath(dir), 'log', '-1', '--format=%h%x09%s', ref], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim().split('\t');
    if (sha) return { sha, betreff, ref };
  } catch {}
  return null;
}

// Alles sammeln, was das Lagebild braucht (Dateien, git, gh); lagebild() macht daraus den Text
const settingsAus = f => { try { return JSON.parse(readFileSync(f, 'utf8')); } catch { return null; } };
export function sammle({ ad = AD, env = process.env, wurzel, datei = sitzungsdatei(env.CLAUDE_CODE_SESSION_ID, wurzel), gesucht = false, ohneNetz = false } = {}) {
  const ui = lies(new URL('v5/ui.js', ad)) || '';
  let apps = [];
  try { apps = JSON.parse(lies(new URL('werkzeug/apps.json', ad)) || '[]'); } catch {}
  const fassungen = existsSync(fileURLToPath(new URL('fassung/', ad))) ? readdirSync(fileURLToPath(new URL('fassung/', ad))).filter(f => /^\d+\.\d+\.\d+$/.test(f))
    .sort((a, b) => a.split('.').map(Number).reduce((s, x, i) => s || x - b.split('.').map(Number)[i], 0)) : [];
  return {
    ad: { arbeitsstand: ui.match(/const AD_VERSION = '([\d.]+)'/)?.[1] || null, fassung: fassungen.at(-1) || null, claude: version(lies(new URL('CLAUDE.md', ad))),
      zusammenarbeit: version(lies(new URL('README - Zusammenarbeit allgemein.md', ad))), nichtGeholt: holeMain(ad, { ohneNetz }), main: mainStand(ad), pages: pagesLauf(ad, { ohneNetz }) },
    apps: apps.map(a => { const dir = new URL(`../${a.repo}/`, ad), html = lies(new URL('index.html', dir));
      return { titel: a.titel, da: html !== null, version: html?.match(/const APP_VERSION = '([\d.]+)'/)?.[1] || null, fassung: html?.match(/const AD_NEEDED = '([\d.]+)'/)?.[1] || null,
        claude: version(lies(new URL('CLAUDE.md', dir))), nichtGeholt: html !== null ? holeMain(dir, { ohneNetz }) : null, main: html !== null ? mainStand(dir) : null }; }),
    backlogs: repos(ad).map(([name, u]) => ({ name, text: lies(new URL('BACKLOG.md', u)) })),
    datei, zeilen: sitzung(datei), env, settings: [new URL('.claude/settings.json', ad), ...(env.HOME ? [resolve(env.HOME, '.claude/settings.json')] : [])].map(settingsAus), nichtMessbar: !datei && nichtMessbar(env, wurzel),
    // seit 5.16.0 (APD-182): selbst gesucht, aber die Datei zur Kennung fehlt – sitzungsdatei() nimmt dann die neueste einer anderen Sitzung
    fremdeDatei: Boolean(gesucht && datei && env.CLAUDE_CODE_SESSION_ID && basename(datei) !== `${env.CLAUDE_CODE_SESSION_ID}.jsonl`),
  };
}

const datum = d => `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`;
const zeitpunkt = d => d.toISOString().replace(/^(\d+)-(\d+)-(\d+)T(\d+:\d+).*$/, '$3.$2.$1 $4 UTC');
const AUFWAND = { low: 'niedrig', medium: 'mittel', high: 'hoch', xhigh: 'sehr hoch', max: 'maximal' };
const kern = m => m?.replace(/\[[^\]]*\]$/, '') || m;

// Das Lagebild als Markdown (rein: nur aus den gesammelten Daten)
export function lagebild(d, { chat = '????', jetzt = new Date() } = {}) {
  const out = [`# Lagebild – AppDesign ${chat}`, '', `**Stand ${datum(jetzt)}** · erzeugt mit \`node werkzeug/lagebild.mjs ${chat}\``, ''];
  const warn = [];
  const W = t => { warn.push(t); return `${WARN} ${t}`; };
  // Versionen
  out.push('## Versionen', '', '| Teil | Version | Beleg |', '|---|---|---|');
  for (const a of d.apps) out.push(a.da ? `| ${a.titel} | **${a.version || '?'}**, lädt Fassung **${a.fassung || '?'}** | \`index.html\`: \`APP_VERSION\`, \`AD_NEEDED\` |`
    : `| ${a.titel} | nicht geholt | – |`);
  for (const [name, r] of [['AppDesign', d.ad], ...d.apps.map(a => [a.titel, a])]) if (r.nichtGeholt)
    W(`main nicht geholt (${r.nichtGeholt.stand ? `Stand von ${zeitpunkt(r.nichtGeholt.stand)}` : 'Zeit des letzten Holens unbekannt'}) – ${name}`);
  const pg = d.ad.pages;
  const pages = !pg ? W('Pages nicht lesbar') : pg.status !== 'completed' ? `Pages-Lauf (${pg.sha}) ‚${pg.status}‘` : pg.conclusion === 'success' ? `Pages-Lauf (${pg.sha}) ‚success‘`
    : W(`Pages-Lauf (${pg.sha}) ‚${pg.conclusion}‘`);
  out.push(`| AppDesign | Arbeitsstand **${d.ad.arbeitsstand || '?'}** (\`AD_VERSION\`), neueste Fassung **${d.ad.fassung || '?'}**; \`main\` = \`${d.ad.main?.sha || '?'}\`${d.ad.main ? ` (${d.ad.main.betreff.slice(0, 60)})` : ''}; ${pages} | \`v5/ui.js\`, \`fassung/\`, \`git\`, \`gh api\` |`);
  for (const a of d.apps) if (a.main) out.push(`| ${a.titel} \`main\` | \`${a.main.sha}\` (${a.main.betreff.slice(0, 60)}) | \`git\` |`);
  out.push(`| Zusammenarbeit allgemein | **${d.ad.zusammenarbeit || '?'}** | Dateikopf |`);
  out.push(`| \`CLAUDE.md\` | AppDesign **${d.ad.claude || '?'}**${d.apps.filter(a => a.da).map(a => ` · ${a.titel} **${a.claude || '?'}**`).join('')} | Dateiköpfe |`, '');
  // Offene Usertests – vollständig
  out.push('## Offene Usertests', '');
  let offen = 0;
  for (const b of d.backlogs) {
    if (b.text === null) continue;
    for (const e of zerlege(b.text).teile[1]) { offen++; out.push(`- ${W(`Offener Usertest ${b.name}:`)} ${e.zeile.trim()}`); }
  }
  if (!offen) out.push(`- **Keine** (${d.backlogs.filter(b => b.text !== null).map(b => b.name).join(' und ')}: ‚Auf iPad und iPhone prüfen: keine‘).`);
  out.push('');
  // Backlog-Spitze
  out.push('## Backlog-Spitze', '');
  for (const b of d.backlogs) {
    if (b.text === null) { out.push(`- **${b.name}:** noch kein Backlog`); continue; }
    const { bereit, teile } = zerlege(b.text);
    out.push(`- **${b.name} – Nächste Version:** ${bereit || '(Zeile ‚N Punkte bereit‘ fehlt)'}${teile[0].length ? ' ' + teile[0].map(e => `${e.nr} ${titel(e.thema)}`).join(' · ') : ''}`);
    for (const p of ['1', '2']) {
      const k = teile[2].filter(e => e.prio === p);
      if (k.length) out.push(`- **${b.name}, Priorität ${p}:** ${p === '1' ? k.map(e => `${e.nr} ${titel(e.thema)}`).join(' · ') : k.map(e => e.nr).join(', ')}`);
    }
  }
  out.push('');
  // Modell, Aufwand, Rückfall, Autocompact
  out.push('## Modell, Aufwand, Autocompact, Nutzungsgrenze', '');
  const m = modellUndAufwand(d.zeilen);
  if (d.fremdeDatei) out.push(`- ${W('Datei zur Kennung fehlt – neueste genommen')} (\`${basename(d.datei)}\`): Modell, Rückfall und Aufwand können von einer anderen Sitzung stammen.`);
  if (d.nichtMessbar) out.push(`- ${W(NICHT_MESSBAR)} (Modell und Aufwand nicht lesbar).`);
  else if (!d.zeilen.length) out.push(`- ${W('Sitzungsdatei nicht lesbar')} (${d.datei || 'keine gefunden'}) – Modell und Aufwand aus \`get_session\` ergänzen.`);
  else {
    const anders = m.modell && m.eingestellt && kern(m.modell) !== kern(m.eingestellt);
    out.push(`- **Modell:** ${m.modell ? `\`${m.modell}\`` : '?'}${m.eingestellt ? ` (eingestellt \`${m.eingestellt}\`)` : ''}${anders ? ` – ${W('anderes Modell als eingestellt')}` : ''}`);
    out.push(m.rueckfall.length ? `- ${W(`Rückfall (model_fallback, ${m.rueckfall.length}×):`)} ${m.rueckfall.at(-1)}` : '- **Rückfall:** keiner (kein `model_fallback` in der Sitzungsdatei).');
    const stufen = Object.entries(m.aufwand), soll = d.env.CLAUDE_EFFORT || null;
    const ist = stufen.map(([k, n]) => `${AUFWAND[k] || k} ${n} von ${m.aufrufe}`).join(', ') || 'nicht in der Sitzungsdatei';
    const abw = soll && stufen.some(([k]) => k !== soll);
    out.push(`- **Aufwand:** ${soll ? `eingestellt ${AUFWAND[soll] || soll} (\`CLAUDE_EFFORT\`)` : 'eingestellt: aus `get_session` ergänzen'}, tatsächlich ${ist}${abw ? ` – ${W('Aufwand anders als eingestellt')}` : ''}.`);
  }
  out.push(d.env.CLAUDE_CODE_EFFORT_LEVEL ? `- ${W(`\`CLAUDE_CODE_EFFORT_LEVEL\` gesetzt (${d.env.CLAUDE_CODE_EFFORT_LEVEL})`)} – übergeht die Einstellung im Chat (2.5).` : '- `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.');
  const ac = autocompact(d.env, d.settings);
  if (ac.aus.length) out.push(ac.bremse ? `- **Automatisches Zusammenfassen:** aus (${ac.aus.join(', ')}), Bremse an der Arbeitsgrenze eingerichtet; mit get_session bestätigen (\`autocompact_state\`), wenn es den Wert nennt.`
    : `- ${W(`Automatisches Zusammenfassen aus (${ac.aus.join(', ')}), aber ohne Bremse`)} – die Sitzung endet am vollen Fenster (0 Nr. 13).`);
  else if (ac.schwelle !== null) out.push(`- **Autocompact:** an, Schwelle ${zahl(ac.schwelle)} (${ac.pct} % von ${zahl(ac.fenster)}) – ${W('das Gespräch kann gekürzt werden (0 Nr. 13)')}${ac.schwelle < GRENZE ? ` – ${W(`Schwelle unter der Grenze für die Übergabe (${zahl(GRENZE)}, 0 Nr. 13)`)}` : ''}.`);
  else out.push(`- **Autocompact:** an${ac.pct ? ` (\`CLAUDE_AUTOCOMPACT_PCT_OVERRIDE\` = ${ac.pct} %)` : ''} – ${W('das Gespräch kann gekürzt werden (0 Nr. 13)')}; Schwelle (aus get_session ergänzen).`);
  out.push(ac.ablehnen ? '- **Zweite Sicherung:** Der Hook `PreCompact` lehnt jedes automatische Zusammenfassen ab.' : `- ${W('Hook `PreCompact` fehlt')} – ohne den Schalter würde gekürzt (0 Nr. 13).`);
  out.push('- **Nutzungsgrenze, Schwelle:** (aus get_session ergänzen)', '');
  out.push('## Auffälligkeiten', '', ...(warn.length ? warn.map(w => `- ${WARN} ${w}`) : ['- keine']), '');
  return out.join('\n');
}

export function hauptprogramm(argv = process.argv.slice(2), env = process.env, ad = AD, wurzel) {
  const chat = argv.find(a => /^\d{4}$/.test(a));
  if (!chat) { console.error('✗ lagebild: Chatnummer fehlt – node werkzeug/lagebild.mjs <Chatnummer, vierstellig> [--datei <sitzung.jsonl>] [--ohne-netz] [--stdout]'); return 1; }
  const opt = n => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : undefined; };
  const text = lagebild(sammle({ ad, datei: opt('--datei') || sitzungsdatei(env.CLAUDE_CODE_SESSION_ID, wurzel), gesucht: !opt('--datei'), wurzel, env, ohneNetz: argv.includes('--ohne-netz') }), { chat });
  if (argv.includes('--stdout')) { process.stdout.write(text); return 0; }
  const ziel = new URL('arbeit/' + `Lagebild ${chat}.md`, ad);
  writeFileSync(ziel, text);
  console.log(`✓ lagebild: ${fileURLToPath(ziel)} geschrieben${text.includes(WARN) ? ` – Auffälligkeiten: ${(text.split('## Auffälligkeiten')[1].match(/^- ⚠ .*$/gm) || []).length}` : ''}; Nutzungsgrenze und Schwelle aus get_session ergänzen`);
  return 0;
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) process.exitCode = hauptprogramm();
