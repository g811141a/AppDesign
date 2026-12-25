// AppDesign · arbeit/umbau/dependencies.mjs – welche Datei in v6/ benutzt Namen aus welcher anderen? Erste Liste für die Steckbriefe (Umsetzungsplan Schritt 1.2, APD-149).
//   node arbeit/umbau/dependencies.mjs --module <Ordner>   schreibt arbeit/umbau/dependencies.json und nennt Ringe
// <Ordner>: außerhalb der Repos, darin npm install espree@10.4.0 eslint-scope@8.4.0. Gezählt werden echte Bezüge (ein gleichnamiger Parameter zählt nicht),
// die Liste der öffentlichen Namen am Ende von ui.js nicht. ‚code‘ ist die Prüfsumme des gelesenen Codes: werkzeug/beans.mjs erkennt daran eine veraltete Liste. Nicht erfasst: Bezüge über Texte, z. B. ein Selektor mit der CSS-Klasse einer anderen Bean.
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { assemble, readParts } from '../../werkzeug/assemble.mjs';

const argv = process.argv.slice(2), at = argv.indexOf('--module'); if (at < 0) { console.error('Aufruf: node arbeit/umbau/dependencies.mjs --module <Ordner mit espree und eslint-scope>'); process.exit(1); }
const load = createRequire(resolve(argv[at + 1], 'x.js')), espree = load('espree'), { analyze } = load('eslint-scope'), root = fileURLToPath(new URL('../../', import.meta.url));

const { source, outputs, errors } = readParts(`${root}v6`); if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
const parts = outputs['ui.js'], text = assemble(parts), ends = []; parts.reduce((n, p) => (ends.push(n + p.text.length), n + p.text.length), 0);
const fileAt = i => parts[ends.findIndex(e => i < e)].path, partOf = f => f.startsWith('base/') ? 'base' : f.split('/').slice(0, 2).join('/').replace('beans/', '').replace('ports/', 'port:');
const ast = espree.parse(text, { ecmaVersion: 2024, range: true }), scopes = analyze(ast, { ecmaVersion: 2024 }), exported = ast.body.at(-1).declarations[0].init.callee.body.body.at(-1).range[0];
const inner = scopes.scopes.find(s => s.type === 'function' && s.upper === scopes.globalScope), graph = {}, baseFiles = {};
const add = (o, from, to, name) => { ((o[from] ??= {})[to] ??= new Set()).add(name); };
for (const f of new Set(Object.values(outputs).flat().map(p => p.path))) if (f.endsWith('.js')) graph[partOf(f)] ??= {};
for (const v of inner.variables) if (v.defs.length) for (const r of v.references) {
  const from = fileAt(r.identifier.range[0]), to = fileAt(v.defs[0].name.range[0]); if (r.identifier.range[0] > exported || partOf(from) === partOf(to)) continue;
  add(graph, partOf(from), partOf(to), v.name); if (from.startsWith('base/')) add(baseFiles, from, partOf(to), v.name);
}
const plain = o => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a < b ? -1 : 1).map(([k, u]) => [k, Object.fromEntries(Object.entries(u).sort(([a], [b]) => a < b ? -1 : 1).map(([t, s]) => [t, [...s].sort()]))]));
const uses = plain(graph);

// Ringe: Gruppen, in denen jede jede erreicht
function rings(names) {
  const reach = n => { const seen = new Set(), todo = [n]; while (todo.length) for (const t of Object.keys(uses[todo.pop()] ?? {})) if (names.has(t) && !seen.has(t)) { seen.add(t); todo.push(t); } return seen; };
  const all = new Map([...names].map(n => [n, reach(n)])), done = new Set(), out = [];
  for (const n of names) if (!done.has(n) && all.get(n).has(n)) { const g = [...all.get(n)].filter(m => all.get(m).has(n)).sort(); g.forEach(m => done.add(m)); out.push(g); }
  return out;
}
const beans = [...readFileSync(`${root}README - Designrichtlinie allgemein.md`, 'utf8').split('**Liste der AD-Beans**')[1].split('### 15.1 ')[0].matchAll(/^\| `([a-z]+)` \|/gm)].map(m => m[1]);
const all = new Set(Object.keys(uses)), code = createHash('sha256').update(text).digest('hex').slice(0, 16), result = { source, code, rings: { listed: rings(new Set(beans)), withoutBase: rings(new Set([...all].filter(n => n !== 'base'))), all: rings(all) }, uses, base: plain(baseFiles) };
const json = v => JSON.stringify(v), block = o => `{\n${Object.entries(o).map(([k, v]) => `    ${json(k)}: ${Object.keys(v).length ? `{\n${Object.entries(v).map(([t, n]) => `      ${json(t)}: ${json(n)}`).join(',\n')}\n    }` : '{}'}`).join(',\n')}\n  }`;
writeFileSync(`${root}arbeit/umbau/dependencies.json`, `{\n  "source": ${json(source)},\n  "code": ${json(code)},\n  "rings": {\n${Object.entries(result.rings).map(([k, v]) => `    ${json(k)}: ${json(v)}`).join(',\n')}\n  },\n  "uses": ${block(uses)},\n  "base": ${block(result.base)}\n}\n`);
JSON.parse(readFileSync(`${root}arbeit/umbau/dependencies.json`, 'utf8'));
for (const [k, v] of Object.entries(result.rings)) console.log(`${k}: ${v.map(r => `${r.length} im Ring – ${r.join(', ')}`).join(' | ') || 'kein Ring'}`);
