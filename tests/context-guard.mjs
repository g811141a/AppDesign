// AppDesign · Prüfung der Bremse an der Arbeitsgrenze werkzeug/context-guard.mjs (Umsetzungsplan Schritt 0.6, APD-149/B-1 bis APD-149/B-10)
// mit künstlichen Sitzungsdateien in einem Ordner auf Zeit; das Werkzeug läuft dabei als eigener Prozess, so wie Claude Code es aufruft.
// Aufruf: node tests/context-guard.mjs (braucht kein Playwright). Gegenproben, müssen rot werden:
//   --gegenprobe limit   die Grenze gilt nicht · --gegenprobe agent   der Hilfsagent bekommt den Stand der Hauptsitzung · --gegenprobe shell   jeder Befehl gilt als erlaubt
//   --gegenprobe compact   der Hook PreCompact lässt das Zusammenfassen zu
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync, cpSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const at = process.argv.indexOf('--gegenprobe'), broken = at >= 0 ? process.argv[at + 1] : null;
const dir = mkdtempSync(join(tmpdir(), 'guard-')), source = fileURLToPath(new URL('../werkzeug/', import.meta.url)), tools = join(dir, 'werkzeug');
const errors = [], check = (ok, text) => { if (!ok) errors.push(text); };
mkdirSync(tools); for (const f of ['context-guard.mjs', 'messung.mjs']) cpSync(source + f, join(tools, f));
const replace = (from, to) => { const f = join(tools, 'context-guard.mjs'), t = readFileSync(f, 'utf8'); if (!t.includes(from)) throw new Error(`Gegenprobe passt nicht mehr: ${from}`); writeFileSync(f, t.replace(from, to)); };
if (broken === 'limit') replace('if (tokens < limit) return', 'if (true) return');
if (broken === 'agent') replace('if (!main || !agent) return main || null;', 'return main;');
if (broken === 'shell') replace("tool === 'Bash' && commandAllowed(input.command || '')", "tool === 'Bash'");

const session = join(dir, 'abc.jsonl'), agentDir = join(dir, 'abc', 'subagents'); mkdirSync(agentDir, { recursive: true });
const call = tokens => JSON.stringify({ type: 'assistant', message: { usage: { input_tokens: 2, cache_read_input_tokens: tokens - 1002, cache_creation_input_tokens: 1000, output_tokens: 9 } } });
const write = (file, tokens, after = '') => writeFileSync(file, `${call(1000 + 5)}\n${call(tokens)}\n${after}`);
let id = 0;
function guard(tool, input = {}, { agent, env = {}, windowSize = 1000000, sessionId = `s${++id}`, path = session } = {}) {
  const r = spawnSync(process.execPath, [join(tools, 'context-guard.mjs')], { encoding: 'utf8', env: { PATH: process.env.PATH, TMPDIR: dir, ...env },
    input: JSON.stringify({ session_id: sessionId, transcript_path: path, tool_name: tool, tool_input: input, agent_id: agent, context_window: { context_window_size: windowSize } }) });
  const out = r.stdout.trim() ? JSON.parse(r.stdout).hookSpecificOutput : {};
  return { code: r.status, denied: out.permissionDecision === 'deny', reason: out.permissionDecisionReason || '', hint: out.additionalContext || '', err: r.stderr };
}

// B-1 darunter nichts, B-2 ab 90 % ein Hinweis und nur einmal, B-3 ab der Grenze gesperrt
write(session, 449000); let r = guard('Agent');
check(r.code === 0 && !r.denied && !r.hint, `APD-149/B-1 unter 90 %: weder Hinweis noch Sperre (${JSON.stringify(r)})`);
write(session, 455000); r = guard('Agent', {}, { sessionId: 'gleich' });
check(!r.denied && /Kontext 455\.000, Arbeitsgrenze 500\.000/.test(r.hint), `APD-149/B-2 ab 90 %: Hinweis (${JSON.stringify(r)})`);
check(!guard('Agent', {}, { sessionId: 'gleich' }).hint, 'APD-149/B-2 derselbe Hinweis kommt nicht zweimal');
write(session, 465000); check(guard('Agent', {}, { sessionId: 'gleich' }).hint, 'APD-149/B-2 nach 10.000 Token kommt er wieder');
write(session, 500000);
for (const [tool, input] of [['Agent'], ['Grep', { pattern: 'x' }], ['AskUserQuestion'], ['WebSearch'], ['Read', { file_path: '/a/v5/ui.js' }], ['Write', { file_path: '/a/v5/ui.js' }], ['Edit', { file_path: '/a/x.mjs' }]]) {
  r = guard(tool, input); check(r.denied && /nur noch Sichern und Übergeben/.test(r.reason), `APD-149/B-3 an der Grenze gesperrt: ${tool} ${JSON.stringify(input ?? '')}`);
}
// B-4 Sichern und Übergeben geht weiter
for (const [tool, input] of [['Read', { file_path: '/a/UEBERGABE.md' }], ['Write', { file_path: '/a/notes/stand.md' }], ['Edit', { file_path: '/a/BACKLOG.md' }], ['mcp__claude-code-remote__create_session'],
  ['mcp__claude-code-remote__get_session'], ['SendUserFile'], ['SubagentHandback']]) check(!guard(tool, input).denied, `APD-149/B-4 bleibt erlaubt: ${tool} ${JSON.stringify(input ?? '')}`);
// B-5 Befehle: nur Sichern, auch verkettet; kein Umweg über Umleitung, Verschachtelung oder angehängte Befehle
for (const c of ['git status -sb', 'cd /home/user/AppDesign && git add -A && git commit -q -m "Übergabe; fertig & gut\n\nZeile (zwei)" && git push origin bau 2>&1 | tail -1', 'node werkzeug/messung.mjs', 'node werkzeug/bestand.mjs --check',
  'git merge --ff-only origin/bau', 'node werkzeug/veroeffentlichen.mjs fassung', "git commit -m 'mit `Code` darin'"]) check(!guard('Bash', { command: c }).denied, `APD-149/B-5 erlaubter Befehl: ${c}`);
for (const c of ['cat v5/ui.js', 'git status && cat v5/ui.js', 'git log > v5/ui.js', 'git commit -m "$(cat v5/ui.js)"', 'node werkzeug/veroeffentlichen.mjs los', 'node tests/alle.mjs', 'git status; node -e 1', 'git status\nls -R', 'echo `ls`', ''])
  check(guard('Bash', { command: c }).denied, `APD-149/B-5 gesperrter Befehl: ${JSON.stringify(c)}`);
// B-6 Hilfsagent: sein eigener Stand zählt, nicht der der Hauptsitzung
write(session, 100000); write(join(agentDir, 'agent-x1.jsonl'), 510000);
r = guard('Grep', {}, { agent: 'x1' }); check(r.denied && /neuer Hilfsagent/.test(r.reason), `APD-149/B-6 Hilfsagent an seiner Grenze gesperrt (${JSON.stringify(r)})`);
check(guard('Grep', {}, { agent: 'agent-x1' }).denied, 'APD-149/B-6 Kennung mit Vorsatz agent-');
write(session, 510000); write(join(agentDir, 'agent-x2.jsonl'), 100000);
check(!guard('Grep', {}, { agent: 'x2' }).denied, 'APD-149/B-6 kleiner Hilfsagent darf weiter, auch wenn die Hauptsitzung an der Grenze ist');
// B-7 Grenze: kleines Fenster, Probe-Grenze nur nach unten
write(session, 185000); check(guard('Grep', {}, { windowSize: 200000 }).denied, 'APD-149/B-7 Fenster 200.000: Grenze 180.000');
check(guard('Grep', {}, { env: { CONTEXT_GUARD_LIMIT: '150000' } }).denied, 'APD-149/B-7 CONTEXT_GUARD_LIMIT senkt die Grenze');
write(session, 510000); check(guard('Grep', {}, { env: { CONTEXT_GUARD_LIMIT: '900000' } }).denied, 'APD-149/B-7 CONTEXT_GUARD_LIMIT hebt die Grenze nicht');
// B-8 lange Datei: große Werkzeug-Ergebnisse und Meldungen ohne Token nach dem letzten Aufruf, halbe letzte Zeile
write(session, 510000, `${JSON.stringify({ type: 'user', message: { content: 'x"usage"'.repeat(200000) } })}\n${JSON.stringify({ type: 'assistant', message: { usage: { input_tokens: 0 } } })}\n{"type":"assistant","usage"`);
check(guard('Grep').denied, 'APD-149/B-8 letzter Aufruf wird auch hinter 1,6 MB gefunden');
// B-9 Fehler sperren nicht, stehen aber da
r = guard('Grep', {}, { path: join(dir, 'fehlt.jsonl') }); check(r.code === 0 && !r.denied && /Sitzungsdatei fehlt/.test(r.err), `APD-149/B-9 ohne Sitzungsdatei keine Sperre, aber ein Hinweis (${JSON.stringify(r)})`);
r = spawnSync(process.execPath, [join(tools, 'context-guard.mjs')], { input: 'kein JSON', encoding: 'utf8' }); check(r.status === 1 && !r.stdout && /nichts gesperrt/.test(r.stderr), 'APD-149/B-9 unlesbare Eingabe sperrt nicht (Rückgabewert 1, nicht 2)');
// B-10 Sperre in .claude/settings.json: Schalter aus, und fehlt er einmal, lehnt der Hook PreCompact jedes automatische Zusammenfassen ab (Rückgabewert 2)
const settings = JSON.parse(readFileSync(new URL('../.claude/settings.json', import.meta.url), 'utf8'));
check(settings.autoCompactEnabled === false, 'APD-149/B-10 autoCompactEnabled ist nicht false');
const hook = settings.hooks?.PreCompact?.find(h => ['', '*', 'auto'].includes(h.matcher ?? ''))?.hooks?.[0]?.command ?? '';
r = spawnSync('sh', ['-c', broken === 'compact' ? hook.replace('exit 2', 'exit 0') : hook], { input: '{"trigger":"auto"}', encoding: 'utf8' });
check(r.status === 2, `APD-149/B-10 PreCompact lehnt nicht ab (Rückgabewert ${r.status})`);

rmSync(dir, { recursive: true, force: true });
if (errors.length) { console.error(errors.map(e => `✗ context-guard: ${e}`).join('\n')); process.exit(1); }
console.log('✓ context-guard: Hinweis ab 90 %, Sperre an der Arbeitsgrenze, Sichern und Übergeben frei, Hilfsagenten einzeln, Zusammenfassen gesperrt (APD-149/B-1 bis B-10)');
