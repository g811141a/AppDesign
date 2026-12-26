// AppDesign · arbeit/umbau/create-briefs.mjs – legt v6/beans/<id>/bean.json an, erzeugt aus der Liste der AD-Beans (Designrichtlinie 15), den Beschreibungen im Bean-Katalog und dem Code (Umsetzungsplan Schritt 1.2, APD-149)
//   node arbeit/umbau/create-briefs.mjs                schreibt nur, was fehlt: ein vorhandener Steckbrief behält alles, was darin steht
//   node arbeit/umbau/create-briefs.mjs --out <Ordner> schreibt alle neu nach <Ordner>/<id>/bean.json, zum Vergleichen
// Was sich nicht belegen lässt, bleibt leer. werkzeug/beans.mjs zählt es als ‚fehlt noch‘.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import vm from 'node:vm';
import { knows, needsOf, readProject } from '../../werkzeug/beans.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url)), read = f => readFileSync(root + f, 'utf8'), argv = process.argv.slice(2), at = argv.indexOf('--out'), out = at >= 0 ? resolve(argv[at + 1]) : `${root}v6/beans`;
const project = readProject(root.slice(0, -1)), errors = [];
// Bean-Liste: Kennung → Spalten. Der Katalog hat dieselben Namen (checkBeans hält beide gleich) und dazu je Name eine Beschreibung
const list = new Map([...read('README - Designrichtlinie allgemein.md').split('**Liste der AD-Beans**')[1].split('### 15.1 ')[0].matchAll(/^\| `([a-z]+)` \|(.+)\|$/gm)].map(([, id, row]) => { const [area, create, settings, readOnly, methods, events, rules] = row.split(/ \| ?/).map(c => c.trim()); return [id, { area, create, settings, readOnly, methods, events, rules: rules.split(/, ?/) }]; }));
const catalog = {}, sandbox = vm.createContext({ catalogBean: b => { catalog[b.id] = b; } });
for (const f of readdirSync(`${root}katalog`)) if (list.has(f.slice(0, -3))) vm.runInContext(read(`katalog/${f}`), sandbox);
const plain = t => String(t).replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const texts = pairs => Object.fromEntries((pairs ?? []).map(p => [p[0], plain(p.at(-1))]));

// Teile von ui.js, die in 6 eigene Beans werden (Umsetzungsplan Kapitel 6). title ist die Überschrift ihres Abschnitts im Code, rules steht in bestand.json
const NEW = { menu: 'Menüs und Sprechblasen', sheet: 'Dialoge', keyboardlayoutguide: 'Tastatur und sichtbarer Bereich', measure: 'Messmodus' };
const SCOPE = {
  sheet: 'use',            // Zentralkern-Architektur 6.5
  backup: 'app',           // sichert die Daten der App, hängt eigene Hörer an die Seite und wird nie beendet
  commands: 'use',         // der Anschluss sync legt für seinen Bericht eigene Befehle an
  quicklook: 'use',        // der Anschluss sync legt für seinen Bericht eine eigene Vorschau an
};
const places = JSON.parse(read('arbeit/umbau/bestand.json')).bestand, placed = id => Object.entries(places).filter(([k, v]) => /^[RG]-/.test(k) && String([v].flat()[0]).split(' · ').includes(`bean:${id}`)).map(([k]) => k);

// Werte bei fester Auswahl: 'a' (…) · 'b' in der Liste, die der Code als Text kennt
function choices(id, name, value) {
  if (typeof value !== 'string' || !value) return null;
  const cell = list.get(id).settings, from = cell.indexOf(`\`${name}\``); if (from < 0) return null;
  const text = cell.slice(from).split(/ · (?=`[a-zA-Z]+` \()/)[0], found = [...new Set([...text.matchAll(/`'([\w-]+)'`/g)].map(m => m[1]))].filter(v => knows(project.all, v));
  return found.length > 1 && found.includes(value) ? found : null;
}
function brief(id) {
  const row = list.get(id), page = catalog[id], code = project.code[id], need = needsOf(id, project), described = new Map((page?.properties ?? []).map(p => [p[0], plain(p[2] ?? '')])), settings = {};
  if (row && !page) errors.push(`${id}: keine Katalogseite`);
  for (const [n, v] of Object.entries(code?.settings ?? {})) {
    const s = {}, must = row && new RegExp(`\`${n}\` \\(Pflicht(?! mit)`).test(row.settings), values = row && choices(id, n, v);
    if (must) s.required = true;
    if (v === undefined) { if (!must) s.default = null; } else if (v && typeof v === 'object' && 'code' in v) s.defaultCode = v.code; else s.default = v;
    if (values) s.values = values;
    s.text = described.get(n) ?? ''; settings[n] = s;
  }
  const scope = SCOPE[id] ?? (code?.single ? 'app' : code?.element ? 'use' : '');
  return { id, title: page?.name ?? NEW[id] ?? '', area: row?.area ?? '', summary: plain(page?.abstract ?? ''), since: page?.since ?? '', scope, ...need, settings, readOnly: texts(page?.readOnly), methods: texts(page?.methods), events: texts(page?.events), rules: row?.rules ?? placed(id) };
}
// Lesbar: Einträge auf einer Zeile, Listen von Namen ebenso
export function format(b) {
  const j = v => JSON.stringify(v), one = v => v && typeof v === 'object' && !Array.isArray(v) ? `{ ${Object.entries(v).map(([k, x]) => `${j(k)}: ${one(x)}`).join(', ')} }` : Array.isArray(v) ? `[${v.map(one).join(', ')}]` : j(v);
  const value = (k, v) => {
    if (Array.isArray(v)) return ['requires', 'optional', 'ports'].includes(k) || !v.length || v.every(x => typeof x === 'string' && x.length < 8) ? one(v) : `[\n${v.map(x => `    ${one(x)}`).join(',\n')}\n  ]`;
    if (v && typeof v === 'object') return Object.keys(v).length ? `{\n${Object.entries(v).map(([n, x]) => `    ${j(n)}: ${one(x)}`).join(',\n')}\n  }` : '{}';
    return j(v);
  };
  return `{\n${Object.entries(b).map(([k, v]) => `  ${j(k)}: ${value(k, v)}`).join(',\n')}\n}\n`;
}
const empty = v => v === undefined || v === '' || v && typeof v === 'object' && !Object.keys(v).length;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  let written = 0, kept = 0;
  for (const id of project.ids) {
    if (!list.has(id) && !NEW[id]) { errors.push(`${id}: steht weder in der Liste der AD-Beans noch bei den neuen Beans`); continue; }
    const f = `${out}/${id}/bean.json`, fresh = brief(id), old = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null;
    const b = old && at < 0 ? { ...Object.fromEntries(Object.entries(fresh).map(([k, v]) => [k, empty(old[k]) ? v : old[k]])), ...Object.fromEntries(Object.entries(old).filter(([k]) => !(k in fresh))) } : fresh;
    if (old && JSON.stringify(old) === JSON.stringify(b)) { kept++; continue; }
    mkdirSync(`${out}/${id}`, { recursive: true }); writeFileSync(f, format(b)); written++;
  }
  for (const id of list.keys()) if (!project.ids.includes(id)) errors.push(`${id}: kein Ordner in v6/beans/`);
  if (errors.length) { console.error(errors.map(e => `✗ ${e}`).join('\n')); process.exit(1); }
  console.log(`✓ Steckbriefe: ${written} geschrieben, ${kept} unverändert`);
}
