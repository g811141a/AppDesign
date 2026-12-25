// AppDesign · werkzeug/context-guard.mjs – Bremse an der Arbeitsgrenze (Umsetzungsplan Schritt 0.6, APD-149; Zusammenarbeitsmodell 0 Nr. 13).
// Claude Code ruft sie als Hook ‚PreToolUse‘ vor jedem Werkzeug auf, auch in Hilfsagenten, und gibt die Angaben als JSON auf der Eingabe mit.
//   unter 90 % der Arbeitsgrenze   nichts
//   ab 90 %                        einmal je 10.000 Token ein Hinweis: Schritt zu Ende bringen, nichts Langes mehr beginnen
//   ab der Arbeitsgrenze           nur noch Sichern und Übergeben (Liste unten), alles andere wird mit Grund abgelehnt
// Das automatische Zusammenfassen schaltet nicht dieses Werkzeug ab, sondern ‚autoCompactEnabled: false‘ in derselben settings.json.
// Kontextstand: letzter Modell-Aufruf der eigenen Sitzungsdatei; bei einem Hilfsagenten dessen Datei unter <sitzung>/subagents/.
// CONTEXT_GUARD_LIMIT kann die Grenze nur senken, nie heben (für Proben mit kleiner Grenze).
// Lässt sich der Stand nicht lesen, wird nichts gesperrt: Ein Fehler im Werkzeug darf keine Sitzung lahmlegen. Der Grund steht auf der Fehlerausgabe.
// Prüfung: node tests/context-guard.mjs (Gegenproben --gegenprobe limit | agent | shell)
import { openSync, readSync, closeSync, fstatSync, readFileSync, writeFileSync, existsSync, realpathSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { arbeitsgrenze, zahl } from './messung.mjs';

export const WARNING_SHARE = 0.9;

// Arbeitsgrenze: dieselbe Rechnung wie messung.mjs, das Fenster nennt hier Claude Code selbst
export function workLimit({ windowSize = null, percent = null, override = null } = {}) {
  const limit = arbeitsgrenze({ fenster: windowSize, prozent: percent ?? 100 }), lower = Number(override);
  return lower > 0 ? Math.min(limit, lower) : limit;
}

export function transcriptOf({ transcript_path: main, agent_id: agent }) {
  if (!main || !agent) return main || null;
  const name = `${agent.startsWith('agent-') ? agent : `agent-${agent}`}.jsonl`;
  return join(main.replace(/\.jsonl$/, ''), 'subagents', name);
}

// Von hinten lesen: Die Datei einer langen Sitzung hat viele Megabyte, gebraucht wird nur der letzte Modell-Aufruf
export function contextTokens(file) {
  const fd = openSync(file, 'r');
  try {
    const { size } = fstatSync(fd);
    for (let length = Math.min(size, 262144); ; length = Math.min(size, length * 4)) {
      const buffer = Buffer.alloc(length); readSync(fd, buffer, 0, length, size - length);
      const lines = buffer.toString('utf8').split('\n'); if (length < size) lines.shift();   // die erste Zeile ist angeschnitten
      for (const line of lines.reverse()) {
        if (!line.includes('"usage"')) continue;
        try {
          const entry = JSON.parse(line), u = entry.type === 'assistant' && entry.message?.usage;
          const sum = u ? (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0) : 0;
          if (sum) return sum;   // eigene Meldungen von Claude Code tragen 0
        } catch { /* halb geschriebene Zeile */ }
      }
      if (length === size) return null;
    }
  } finally { closeSync(fd); }
}

// Was nach der Grenze noch geht: Texte schreiben, mit Git sichern, Prüfungen der Dokumente, übergeben
const ALLOWED_TOOLS = /^(ToolSearch|WrapUp|SendUserFile|SendMessage|SubagentHandback|TaskStop|ReadNotifications|mcp__claude-code-remote__(create_session|get_session|send_message|send_later))$/;
const ALLOWED_COMMANDS = [
  /^cd( \S+)?$/, /^(true|pwd)$/, /^(tail|head)( -n)? -?\d+$/,
  /^git( -C \S+)? (status|add|commit|push|fetch|log|diff|rev-parse|branch|show)\b/, /^git merge --(no-edit|ff-only)\b/,
  /^node (\S*\/)?werkzeug\/(messung|bestand|architektur|sentences)\.mjs( --check)?$/, /^node (\S*\/)?werkzeug\/veroeffentlichen\.mjs fassung$/,
];
export function commandAllowed(command) {
  if (/`|\$\(|<\(|>\(/.test(command.replace(/'[^']*'/g, ''))) return false;   // Befehl im Befehl
  const plain = command.replace(/'[^']*'|"(?:\\.|[^"\\])*"/g, 'TEXT').replace(/\d?>&\d|&>\s*\/dev\/null|\d?>\s*\/dev\/null/g, '');
  if (/[<>]/.test(plain)) return false;
  const parts = plain.split(/&&|\|\||[;|&\n]/).map(p => p.trim()).filter(Boolean);
  return parts.length > 0 && parts.every(p => ALLOWED_COMMANDS.some(re => re.test(p)));
}
export function toolAllowed(tool, input = {}) {
  if (ALLOWED_TOOLS.test(tool)) return true;
  if (['Read', 'Write', 'Edit'].includes(tool)) return /\.md$/.test(input.file_path || '');
  return tool === 'Bash' && commandAllowed(input.command || '');
}

export function decide({ tokens, limit, tool, input, agent = false }) {
  if (tokens === null || tokens < limit * WARNING_SHARE) return { action: 'none' };
  const state = `Kontext ${zahl(tokens)}, Arbeitsgrenze ${zahl(limit)}`;
  if (tokens < limit) return { action: 'warn', text: `${state}: Bring den laufenden Schritt zu Ende und beginne nichts Langes mehr. ${agent ? 'Sichere dann deinen Stand und ende.' : 'Übergib danach.'} (Zusammenarbeitsmodell 0 Nr. 13)` };
  if (toolAllowed(tool, input)) return { action: 'none' };
  return { action: 'deny', text: `${state} erreicht: Jetzt geht nur noch Sichern und Übergeben. Erlaubt sind .md-Dateien lesen und schreiben, Git zum Sichern${agent
    ? '. Schreib die Stand-Datei, committe, pushe und ende; ein neuer Hilfsagent macht weiter.' : ' und create_session. Schreib UEBERGABE.md, committe, pushe und starte die neue Sitzung.'} (Zusammenarbeitsmodell 0 Nr. 13)` };
}

// Der Hinweis kommt nur einmal je 10.000 Token, sonst stünde er bei jedem Werkzeug
function firstTime(key, tokens) {
  const file = join(tmpdir(), `context-guard-${key.replace(/[^\w-]/g, '')}`), step = String(Math.floor(tokens / 10000));
  if (existsSync(file) && readFileSync(file, 'utf8') === step) return false;
  writeFileSync(file, step); return true;
}

export function run(raw, env = process.env) {
  const event = JSON.parse(raw), file = transcriptOf(event);
  if (!file || !existsSync(file)) return { note: `Sitzungsdatei fehlt (${file})` };
  const tokens = contextTokens(file), limit = workLimit({ windowSize: event.context_window?.context_window_size, percent: env.CLAUDE_AUTOCOMPACT_PCT_OVERRIDE, override: env.CONTEXT_GUARD_LIMIT });
  const { action, text } = decide({ tokens, limit, tool: event.tool_name, input: event.tool_input, agent: Boolean(event.agent_id) });
  const answer = more => ({ output: { hookSpecificOutput: { hookEventName: 'PreToolUse', ...more } } });
  if (action === 'deny') return answer({ permissionDecision: 'deny', permissionDecisionReason: text });
  if (action === 'warn' && firstTime(`${event.session_id}-${event.agent_id || 'main'}`, tokens)) return answer({ additionalContext: text });
  return {};
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  try {
    const { output, note } = run(readFileSync(0, 'utf8'));
    if (note) console.error(`ℹ context-guard: ${note}`);
    if (output) console.log(JSON.stringify(output));
  } catch (e) { console.error(`✗ context-guard: ${e.message} – nichts gesperrt`); process.exit(1); }
}
