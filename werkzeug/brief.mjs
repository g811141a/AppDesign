// AppDesign · werkzeug/brief.mjs – alles zu einer Bean, bevor jemand sie ändert (Zentralkern-Architektur 21.8, Umsetzungsplan Schritt 1.2, APD-149)
//   node werkzeug/brief.mjs <bean>          Steckbrief, Regeln, Safari-Eigenheiten, wer sie benutzt, Prüfungen, offene Themen
//   node werkzeug/brief.mjs <bean> --json   dasselbe als JSON
// Quellen: der Steckbrief in v6/beans/<bean>/, die Erfahrungen mit Safari (tests/safari-facts.json), Regeltexte, Bestandsliste, Backlog, die Prüfungen von AppDesign und, wenn es daneben liegt, vom Reiselogbuch.
// Solange die Steckbriefe gefüllt werden (Etappe 1), nennt es auch die Sätze der Designrichtlinie, die zu der Bean gehören und dort noch fehlen (arbeit/umbau/distribute.mjs).
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkAll, cycles, path } from './beans.mjs';
import { titel, zerlege } from './backlog.mjs';
import { sentences } from './sentences.mjs';
import { named, work } from '../arbeit/umbau/distribute.mjs';

const root = fileURLToPath(new URL('../', import.meta.url)), read = f => readFileSync(root + f, 'utf8'), DOC = 'README - Designrichtlinie allgemein.md';

const kept = new Map(), once = (key, make) => { if (!kept.has(key)) kept.set(key, make()); return kept.get(key); };   // für mehrere Beans in einem Lauf
export function collect(id) {
  const { beans, graph, project, missing } = once('all', () => checkAll(root.slice(0, -1))), brief = beans[id]; if (!brief) return null;
  const guide = once('guide', () => sentences(read(DOC))), distribution = JSON.parse(read('arbeit/umbau/distribution.json')), open = work(id), textOf = nr => guide.filter(s => s.part === nr).map(s => s.text);
  // Regeln: Wortlaut aus dem Steckbrief, bei Verweis oder bloßer Nummer aus der Designrichtlinie
  const rules = brief.rules.map(r => { const nr = typeof r === 'string' ? /^[RG]-\d+(?:\.\d+)?$/.exec(r)?.[0] : r.id; return typeof r === 'string' && !nr ? { text: [r] } : { id: nr, title: r.title, text: r.text ? [r.text] : textOf(nr), check: r.check, from: r.text ? '' : r.see && r.see !== 'base' ? `Wortlaut bei ${r.see}` : 'Designrichtlinie' }; });
  const shown = new Set(rules.map(r => r.id)), interplay = guide.filter(s => !shown.has(s.part) && !/^1[35]\. /.test(s.part) && !/^Technisch /.test(s.text) && named(s.text).includes(id)).filter(s => !open.mine.some(m => m.text === s.text));
  const facts = existsSync(`${root}tests/safari-facts.json`) ? JSON.parse(read('tests/safari-facts.json')).facts.filter(f => f.beans?.includes(id)) : null;
  const usedBy = Object.keys(beans).filter(b => beans[b].requires.includes(id)).sort(), usedWith = Object.keys(beans).filter(b => beans[b].optional.includes(id)).sort(), ports = Object.keys(project.uses).filter(u => u.startsWith('port:') && project.uses[u][id]), base = Object.entries(project.base).filter(([, u]) => u[id]).map(([f]) => f);
  const { rings } = cycles(graph), ring = rings.find(r => r.includes(id)) ? path(graph, id, id) : null;
  // Prüfungen: laut Bestandsliste, dazu jede Datei, die die Bean anlegt, anspricht oder eine Regel prüft, deren Wortlaut hier liegt
  const places = JSON.parse(read('arbeit/umbau/bestand.json')).bestand, own = Object.entries(distribution.rules).filter(([, e]) => e.owner === id).map(([k]) => k), checks = new Map(), add = (f, why) => checks.set(f, [...new Set([...(checks.get(f) ?? []), why])]);
  for (const [k, v] of Object.entries(places)) { const m = /^(AppDesign|Reiselogbuch) ([\w-]+\.mjs)$/.exec(k); if (m && [v].flat()[0].split(' · ').includes(`bean:${id}`)) add(`${m[1] === 'AppDesign' ? 'AppDesign' : 'ReiseLogBuch'}/tests/${m[2]}`, 'Bestandsliste'); }
  for (const [repo, dir] of [['AppDesign', `${root}tests/`], ['ReiseLogBuch', resolve(root, '../ReiseLogBuch/tests') + '/']]) if (existsSync(dir)) for (const f of readdirSync(dir)) if (/\.mjs$/.test(f) && f !== 'beans.mjs') {
    const t = once(dir + f, () => readFileSync(dir + f, 'utf8')); if (new RegExp(`\\bad-${id}\\b|\\bAD\\.${id}\\b|\\bcreate${id}\\b|\\['"]${id}['"]\\s*[,:)]`, 'i').test(t)) add(`${repo}/tests/${f}`, 'spricht sie an'); for (const r of own) if (new RegExp(`(?<![\\w-])${r.replace('.', '\\.')}(?![\\d.]*\\d)`).test(t)) add(`${repo}/tests/${f}`, r); }
  add('AppDesign/tests/katalog.mjs', 'öffnet jede Bean im Katalog'); add('AppDesign/tests/beans.mjs', 'Steckbrief gegen Code');
  const mentions = t => named(t).includes(id) || new RegExp(`\`${id}\``).test(t), topics = Object.values(zerlege(read('BACKLOG.md')).teile).flat().filter(e => mentions(e.zeile)).map(e => ({ nr: e.nr, topic: titel(e.thema).replace(/\*\*/g, ''), here: e.thema.replace(/\*\*/g, '').split(/(?<=[.;]) | · /).filter(mentions).map(t => t.length > 240 ? `${t.slice(0, 240)} …` : t).slice(0, 3) }));   // ganzer Eintrag: node werkzeug/backlog.mjs <Nummer>
  return { brief, rules, interplay: interplay.map(s => ({ part: s.part, text: s.text })), facts, needs: { requires: brief.requires, optional: brief.optional, ports: brief.ports }, usedBy, usedWith, usedByPorts: ports, usedByBase: base, ring, checks: Object.fromEntries([...checks].sort()), topics, waiting: { sentences: open.open.map(s => `${s.part}: ${s.text}`), sources: open.sources.map(([u, e]) => `${e.title || ''} ${u}`.trim()), images: open.images }, missing: missing.filter(m => m.startsWith(`${id}: `)).map(m => m.slice(id.length + 2)) };
}
export function print(c) {
  const b = c.brief, out = [], H = (t, list) => { if (list.length) out.push('', `## ${t}`, ...list); }, entries = o => Object.entries(o ?? {}), list = a => a.length ? a.join(', ') : '–';
  out.push(`# ${b.id}: ${b.title}`, `${b.area || 'Bereich fehlt noch'} · seit ${b.since || '?'} · ${b.scope === 'app' ? 'einmal je App' : b.scope === 'use' ? 'je Verwendung neu' : 'scope fehlt noch'}`, b.summary);
  H('Einstellungen', entries(b.settings).map(([n, s]) => `- ${n} (${s.required ? 'Pflicht' : s.defaultCode ?? JSON.stringify(s.default)}${s.values ? `; ${s.values.join(' · ')}` : ''}): ${s.text}${s.deprecated ? ` – veraltet: ${JSON.stringify(s.deprecated)}` : ''}`));
  H('Nur lesen, Methoden, Ereignisse', [...entries(b.readOnly).map(([n, t]) => `- ${n}: ${t}`), ...entries(b.methods).map(([n, t]) => `- ${n}: ${t}`), ...entries(b.events).map(([n, t]) => `- Ereignis ${n}: ${t}`)]);
  H('Regeln', c.rules.map(r => `- ${r.id ? `${r.id} ` : ''}${r.title ? `${r.title}: ` : ''}${r.text.filter(t => !t.startsWith(`${r.id} · `)).join(' ')}${r.check ? ` · Prüfung: ${r.check}` : ''}${r.from ? ` [${r.from}]` : ''}`));
  H('Regeln zum Zusammenspiel, die sie nennen', c.interplay.map(s => `- ${s.part}: ${s.text}`));
  H('Erfahrungen und Begründungen', (b.notes ?? []).map(n => `- ${n}`)); H('Bewusste Abweichungen', (b.deviations ?? []).map(d => `- ${d.text} – ${d.why} (${d.decided})`)); H('Vorbilder und Quellen', (b.sources ?? []).map(s => `- ${s.title}: ${s.text} (${s.url}, geprüft ${s.checked})`));
  if (c.facts === null) out.push('', '## Safari', 'tests/safari-facts.json gibt es noch nicht (Schritt 1.4), Abschnitt 13 der Designrichtlinie lesen'); else H('Safari', c.facts.map(f => `- ${f.id} ${f.title}: ${f.behavior}${f.measurements?.length ? ` [${f.measurements.length} Messwerte in tests/safari-facts.json]` : ''}`));
  H('Abhängigkeiten', [`- braucht: ${list(c.needs.requires)}`, `- benutzt mit: ${list(c.needs.optional)}`, `- Anschlüsse: ${list(c.needs.ports)}`, `- wird gebraucht von: ${list([...c.usedBy, ...c.usedByPorts, ...c.usedByBase])}`, `- wird mitbenutzt von: ${list(c.usedWith)}`, ...(c.ring ? [`- liegt in einem Ring: ${c.ring.join(' → ')}`] : [])]);
  H('Prüfungen', entries(c.checks).map(([f, why]) => `- ${f} (${why.join(', ')})`)); H('Offene Themen', c.topics.map(t => `- ${t.nr} ${t.topic}${t.here.length ? `: ${t.here.join(' | ')}` : ''}`));
  const w = c.waiting; if (w.sentences.length + w.sources.length) out.push('', `## Noch nicht im Steckbrief: ${w.sentences.length} Sätze, ${w.sources.length} Quellen`, ...w.sentences.map(s => `- ${s}`), ...w.sources.map(s => `- Quelle ${s}`));
  H('Vergleichsbilder', w.images.map(i => `- ${i}`)); if (c.missing.length) out.push('', `Fehlt noch: ${c.missing.join(' · ')}`);
  return out.join('\n');
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const id = process.argv[2], c = id && !id.startsWith('-') ? collect(id) : null; if (!c) { console.error(id ? `✗ brief: die Bean ‚${id}‘ gibt es nicht` : 'Aufruf: node werkzeug/brief.mjs <bean> [--json]'); process.exit(1); }
  console.log(process.argv.includes('--json') ? JSON.stringify(c, null, 2) : print(c));
}
