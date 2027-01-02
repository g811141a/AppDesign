// AppDesign · tools/beans.mjs – die Steckbriefe v6/beans/<id>/bean.json (Zentralkern-Architektur 7.3, Umsetzungsplan Schritt 1.2, APD-149): Format, Vergleich mit dem Code, Abhängigkeiten und Ringe
// Dazu v6/base/sources.json, die Quellen und Abweichungen ohne eigene Bean (13.4): dasselbe Format, bei Vorbildern einer App zusätzlich "app" mit ihrem Namen aus tools/apps.json.
// Jede Quelle aus notes/rebuild/eingefroren.json und jede Abweichung aus notes/rebuild/distribution.json steht an genau einem Ort, dem Hauptort (owner) der Verteilung.
//   node tools/beans.mjs            Übersicht: was jede Bean braucht, wer sie benutzt, Ringe mit ihrem Weg, was noch fehlt
//   node tools/beans.mjs --check    Rückgabewert 1 bei falschem Format, Abweichung vom Code, neuem Ring, neuem Bezug der Grundlage nach oben oder einer Quelle ohne oder mit zwei Orten
//   node tools/beans.mjs --known    schreibt notes/rebuild/known-cycles.json neu, nur wenn die Liste dabei kürzer wird
//   --root <Ordner>                    anderer Hauptordner (Prüfung tests/beans.mjs)
// Bezüge zwischen den Beans liefert notes/rebuild/dependencies.mjs. Die bekannten Ringe stehen gezählt in notes/rebuild/known-cycles.json und dürfen nur weniger werden (Schritt 2.2).
// Nicht erkannt: ein Bezug über Text, z. B. die CSS-Klasse einer anderen Bean in einem Selektor.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { assemble, readParts } from './assemble.mjs';

export const AREAS = ['Aktionen und Menüs', 'Navigation und Suche', 'Fenster und Meldungen', 'Eingabe', 'Inhalt', 'Dienste'];
const REQUIRED = { id: 'string', title: 'string', area: 'string', summary: 'string', since: 'string', scope: 'string', requires: 'list', optional: 'list', ports: 'list', settings: 'object', methods: 'object', events: 'object', rules: 'list' };
// readOnly: Eigenschaften, die man nur lesen kann (Spalte ‚Nur lesen‘ der Bean-Liste); 7.3 nennt dafür noch kein Feld
const ALLOWED = { ...REQUIRED, readOnly: 'object', notes: 'list', sources: 'list', deviations: 'list', deprecated: 'object' };
const SETTING = ['default', 'defaultCode', 'required', 'text', 'values', 'deprecated'];
const typeOf = v => Array.isArray(v) ? 'list' : v === null ? 'null' : typeof v, same = (a, b) => JSON.stringify(a) === JSON.stringify(b), DAY = /^\d{4}-\d\d-\d\d$/;

// ---------- Code lesen, ohne Parser ----------
// Gleich langer Text, in dem Kommentare, Texte und reguläre Ausdrücke nur noch Leerzeichen sind: Klammern darin zählen nicht mehr
export function mask(src) {
  const out = src.split(''), hide = (a, b) => { for (let k = a; k < b; k++) if (out[k] !== '\n') out[k] = ' '; };
  const quoted = (i, q) => { for (i++; src[i] !== q; i++) if (src[i] === '\\') i++; return i + 1; };
  const template = i => { for (i++; src[i] !== '`'; i++) { if (src[i] === '\\') i++; else if (src[i] === '$' && src[i + 1] === '{') i = code(i + 2, true) - 1; } return i + 1; };
  const regex = i => { for (let set = false, k = i + 1; ; k++) { if (src[k] === '\\') k++; else if (src[k] === '[') set = true; else if (src[k] === ']') set = false; else if (src[k] === '/' && !set) return k + 1; } };
  function code(i, inner) {
    for (let depth = 0, last = ''; i < src.length;) {
      const c = src[i], start = i;
      if (c === '/' && src[i + 1] === '/') { i = src.indexOf('\n', i); if (i < 0) i = src.length; hide(start, i); continue; }
      if (c === '/' && src[i + 1] === '*') { i = src.indexOf('*/', i) + 2; hide(start, i); continue; }
      if (c === "'" || c === '"') { i = quoted(i, c); hide(start + 1, i - 1); last = 'x'; continue; }
      if (c === '`') { i = template(i); hide(start + 1, i - 1); last = 'x'; continue; }
      if (c === '/' && (!last || /[(,=:[!&|?{};+\-*%<>~^]/.test(last) || /(?:^|\W)(?:return|typeof|case)\s*$/.test(src.slice(Math.max(0, i - 12), i)))) { i = regex(i); hide(start, i); last = 'x'; continue; }
      if (c === '{') depth++;
      if (c === '}') { if (inner && !depth) return i + 1; depth--; }
      if (!/\s/.test(c)) last = c; i++;
    }
    return i;
  }
  code(0, false); return out.join('');
}
const close = (m, i) => { for (let depth = 0; i < m.length; i++) { if ('([{'.includes(m[i])) depth++; else if (')]}'.includes(m[i]) && !--depth) return i; } return -1; };
// Teile zwischen zwei Klammern, getrennt an den Kommas der obersten Ebene
function items(src, m, from, to) {
  const out = []; let depth = 0, at = from;
  for (let i = from; i <= to; i++) { if (i === to || m[i] === ',' && !depth) { if (m.slice(at, i).trim()) out.push([src.slice(at, i), m.slice(at, i)]); at = i + 1; } else if ('([{'.includes(m[i])) depth++; else if (')]}'.includes(m[i])) depth--; }
  return out;
}
// Schnittstelle einer Bean im Code: { settings: { name: Vorgabe | { code } | undefined }, methods, events, readOnly, writable, single (Beleg, dass es sie nur einmal gibt), element (angelegt für ein Element) }; null ohne Fabrik-Funktion
export function readCode(id, src, all = src) {
  const m = mask(src), head = [...m.matchAll(/^function (create[A-Z]\w*)\(/gm)].find(h => h[1].toLowerCase() === `create${id}`); if (!head) return null;
  const open = head.index + head[0].length - 1, end = close(m, open), body = m.indexOf('{', end), last = close(m, body), args = items(src, m, open + 1, end);
  const literal = text => { try { return { value: vm.runInNewContext(`(${text})`, {}, { timeout: 100 }) }; } catch { return null; } };
  const valueOf = text => {
    const t = text.trim(), plain = v => v === null || typeof v !== 'function' && v !== undefined;
    if (/=>/.test(t)) return { code: t };
    if (/^[A-Z]\w+$/.test(t)) { const d = new RegExp(`(?:const |, )${t} = `).exec(all); if (!d) return { code: t }; const rest = all.slice(d.index + d[0].length), mr = mask(rest), stop = [...mr].findIndex((c, i) => c === ';' || c === ',' && !/[([{]/.test(mr.slice(0, i))), v = literal(rest.slice(0, stop)); return v && plain(v.value) ? v.value : { code: t }; }
    const v = literal(t); return v && plain(v.value) ? JSON.parse(JSON.stringify(v.value)) : { code: t };
  };
  const settings = {}; let element = false;
  for (const [raw, masked] of args) {
    if (!masked.trim().startsWith('{')) { element = true; continue; }
    const a = masked.indexOf('{');
    for (const [r, k] of items(raw, masked, a + 1, close(masked, a))) { const eq = k.indexOf('='); settings[(eq < 0 ? k : k.slice(0, eq)).trim()] = eq < 0 ? undefined : valueOf(r.slice(eq + 1)); }
  }
  // das Objekt der Bean: const bean = { … } oder return { … } auf der obersten Ebene, dazu Object.assign(bean, { … }) und bean.name = …
  const methods = new Set(), getters = new Set(), setters = new Set(), fields = new Set(), inner = m.slice(body, last), top = [];
  const place = [/^ {2}(?:const bean = |return )(?:Object\.freeze\()?\{/m, /^ {2}const bean = .*\{/m].map(r => r.exec(inner)).find(Boolean);
  if (place) top.push(body + place.index + place[0].lastIndexOf('{'));
  for (const a of inner.matchAll(/Object\.assign\(bean, \{/g)) top.push(body + a.index + a[0].length - 1);
  for (const o of top) for (const [r, k] of items(src, m, o + 1, close(m, o))) {
    const text = k.trim(), get = /^(get|set) ([\w$]+)\(/.exec(text), name = /^(?:async )?([\w$]+)/.exec(text)?.[1];
    // Getter und Setter ohne Komma dazwischen gibt es nicht, aber zwei auf einer Zeile
    if (get) (get[1] === 'get' ? getters : setters).add(get[2]);
    else if (name && (/^(?:async )?[\w$]+\(/.test(text) || /^[\w$]+: ?(?:async ?)?(?:\(.*?\)|[\w$]+) ?=>/s.test(text) || /^[\w$]+: ?[\w$]+$/.test(text) && new RegExp(`^\\s*(?:async )?(?:function ${text.split(/: ?/)[1]}\\b|const ${text.split(/: ?/)[1]} = (?:async )?(?:\\(|\\w+ =>))`, 'm').test(m) || !text.includes(':') && new RegExp(`(?:function ${name}\\(|const ${name} = (?:async )?(?:\\(|\\w+ =>))`).test(m))) methods.add(name);
    else if (name) fields.add(name);
  }
  for (const a of inner.matchAll(/^\s*bean\.([\w$]+) = (?:async )?(?:\(|function|\w+ =>)/gm)) if (!setters.has(a[1])) methods.add(a[1]);
  methods.delete('on');
  const events = new Set([...(/(?:hoerer|listeners) = \{([^}]*)\}/.exec(inner)?.[1] ?? '').matchAll(/([\w$]+): new Set\(\)/g)].map(x => x[1]));
  const compared = {}; for (const n of Object.keys(settings)) { const v = [...src.slice(body, last).matchAll(new RegExp(`(?<![.\\w']|typeof )${n} ?[!=]== ?'([^']+)'`, 'g'))].map(x => x[1]); if (v.length) compared[n] = [...new Set(v)]; }
  const single = new RegExp(`^(?:const|let) ${id} = ${head[1]}\\(`, 'm').test(m) ? 'der Code legt sie einmal an' : new RegExp(`if \\(!?${id}\\)`).test(inner) ? 'der Code lässt nur ein Exemplar zu' : new RegExp(`${id} \\|\\|= bean`).test(inner) ? 'der Code behält nur das erste Exemplar' : /self\.addEventListener\(|navigator\.serviceWorker|sw\.register\(/.test(inner) ? 'sie hängt am Service Worker der Seite' : '';
  return { create: head[1], settings, methods: [...methods].sort(), events: [...events].sort(), readOnly: [...new Set([...getters, ...fields])].filter(n => !setters.has(n) && !(n in settings)).sort(), writable: [...setters].sort(), compared, single, element };
}

// ---------- Steckbriefe, Bezüge, Ringe ----------
const read = p => readFileSync(p, 'utf8'), sorted = list => [...list].sort();
export function readBeans(root) {
  const dir = `${root}/v6/beans`, beans = {}, errors = [];
  for (const id of readdirSync(dir).sort()) {
    const f = `${dir}/${id}/bean.json`; if (!existsSync(f)) { errors.push(`${id}: bean.json fehlt`); continue; }
    try { beans[id] = JSON.parse(read(f)); } catch (e) { errors.push(`${id}: bean.json ist kein gültiges JSON – ${e.message}`); }
  }
  return { beans, errors };
}
// Zusammenhängende Gruppen, in denen jede jede erreicht, und der kürzeste Weg von a nach b
const reach = (g, n) => { const seen = new Set(), todo = [n]; while (todo.length) for (const t of g[todo.pop()] ?? []) if (!seen.has(t)) { seen.add(t); todo.push(t); } return seen; };
export function path(g, a, b) { const from = new Map([[a, null]]), todo = [a]; while (todo.length) { const n = todo.shift(); for (const t of sorted(g[n] ?? [])) if (t === b) { const way = [b]; for (let x = n; x; x = from.get(x)) way.unshift(x); return way; } else if (!from.has(t)) { from.set(t, n); todo.push(t); } } return null; }
export function cycles(g) {
  const all = new Map(Object.keys(g).map(n => [n, reach(g, n)])), done = new Set(), rings = [], edges = [];
  for (const n of sorted(all.keys())) if (!done.has(n) && all.get(n).has(n)) { const ring = sorted([...all.get(n)].filter(m => all.get(m)?.has(n))); ring.forEach(m => done.add(m)); rings.push(ring); for (const a of ring) for (const b of sorted(g[a])) if (ring.includes(b)) edges.push(`${a} → ${b}`); }
  return { rings, edges };
}
// Was Steckbrief und Code zusammen an Bezügen haben: Beans und Anschlüsse, ohne die Grundlage und ohne den Ablauf, der alle Beans benutzen darf
export function graphOf(beans, uses) {
  const g = {}; for (const id of new Set([...Object.keys(beans), ...Object.keys(uses)])) if (id !== 'base' && id !== 'flow') g[id] = new Set([...(beans[id]?.requires ?? []), ...(beans[id]?.optional ?? []), ...(beans[id]?.ports ?? []).map(p => `port:${p}`), ...Object.keys(uses[id] ?? {})].filter(t => t !== 'base'));
  return g;
}
// Einstellungen, die nur so heißen wie ein Anschluss: serviceworker bekommt die Dateinamen der App
const NAME_ONLY = { serviceworker: ['files'] };
// Welche Beans und Anschlüsse der Code verlangt. Eine Bean, deren Exemplar die App anlegt (let <id> = null), wird nur mitbenutzt, ebenso eine, die als Einstellung hineinkommt
export function needsOf(id, { uses, code, ids, ports, byApp }) {
  const requires = new Set(), optional = new Set(), port = new Set();
  for (const [t, names] of Object.entries(uses[id] ?? {})) if (t.startsWith('port:')) port.add(t.slice(5)); else if (t !== 'base') (byApp.has(t) && same(names, [t]) ? optional : requires).add(t);
  for (const [n, v] of Object.entries(code[id]?.settings ?? {})) { if (n === id || v != null || NAME_ONLY[id]?.includes(n)) continue; if (ids.includes(n)) { if (!requires.has(n)) { if (v === undefined) requires.add(n); else optional.add(n); } } else if (ports.includes(n)) port.add(n); }
  optional.forEach(n => requires.has(n) && optional.delete(n));
  return { requires: sorted(requires), optional: sorted(optional), ports: sorted(port) };
}
export function readProject(root) {
  const { outputs, errors } = readParts(`${root}/v6`), all = assemble(outputs['ui.js']), { uses, base, code: sum } = JSON.parse(read(`${root}/notes/rebuild/dependencies.json`));
  const ids = readdirSync(`${root}/v6/beans`).sort(), ports = readdirSync(`${root}/v6/ports`).sort(), code = {}, byApp = new Set();
  for (const id of ids) { const f = `${root}/v6/beans/${id}/bean.js`; if (!existsSync(f)) continue; const src = read(f); code[id] = readCode(id, src, all); if (new RegExp(`^let ${id} = null`, 'm').test(src)) byApp.add(id); }
  const stale = createHash('sha256').update(all).digest('hex').slice(0, 16) !== sum;
  return { root, all, uses, base, ids, ports, code, byApp, stale, errors };
}

// ---------- Prüfen: { errors, missing } ----------
// Quellen und Abweichungen, gleich im Steckbrief und in der Grundlage; apps = Namen der Apps, nur in der Grundlage darf eine Quelle zu einer App gehören
const address = url => String(url).replace(/\/$/, '');
function checkEntries(b, today, E, M, apps = null) {
  const urls = new Set();
  for (const s of b.sources ?? []) {
    const n = `Quelle ‚${s?.title ?? s?.url ?? '?'}‘`;
    if (typeOf(s) !== 'object' || Object.keys(s).some(k => !['title', 'url', 'checked', 'text', ...(apps ? ['app'] : [])].includes(k)) || !s.title?.trim() || !/^https:\/\/\S+$/.test(s.url ?? '')) { E(`${n}: gebraucht werden title, url, checked und text`); continue; }
    if (urls.has(address(s.url))) E(`${n} steht doppelt`); urls.add(address(s.url));
    if ('app' in s && !apps.includes(s.app)) E(`${n}: die App ‚${s.app}‘ gibt es nicht`);
    if (!s.checked) M(`${n}: Datum der letzten Prüfung`); else if (!DAY.test(s.checked) || s.checked > today) E(`${n}: checked ‚${s.checked}‘ ist kein vergangener Tag JJJJ-MM-TT`);
    if (!s.text?.trim()) M(`${n}: eigene Zusammenfassung`); else if (s.text.trim().split(/\s+/).length < 4) E(`${n}: die Zusammenfassung ist zu kurz`);
  }
  for (const d of b.deviations ?? []) {
    if (typeOf(d) !== 'object' || Object.keys(d).some(k => !['text', 'why', 'decided'].includes(k)) || !d.text?.trim()) { E('Abweichung: gebraucht werden text, why und decided'); continue; }
    const n = `Abweichung ‚${d.text.slice(0, 40)}‘`; if (!d.why?.trim()) M(`${n}: Grund`); if (!d.decided) M(`${n}: Datum`); else if (!DAY.test(d.decided) || d.decided > today) E(`${n}: decided ‚${d.decided}‘ ist kein vergangener Tag JJJJ-MM-TT`);
  }
}
export function checkFormat(id, b, today = new Date().toISOString().slice(0, 10)) {
  const errors = [], missing = [], E = t => errors.push(`${id}: ${t}`), M = t => missing.push(`${id}: ${t}`);
  for (const k of Object.keys(REQUIRED)) if (!(k in b)) E(`Feld ‚${k}‘ fehlt`);
  for (const [k, v] of Object.entries(b)) if (!ALLOWED[k]) E(`Feld ‚${k}‘ gibt es im Steckbrief nicht`); else if (typeOf(v) !== ALLOWED[k]) E(`Feld ‚${k}‘ hat die falsche Art`);
  if (errors.length) return { errors, missing };
  if (b.id !== id || !/^[a-z]+$/.test(b.id)) E(`id ‚${b.id}‘ passt nicht zum Ordner`);
  for (const k of ['title', 'area', 'summary', 'since', 'scope']) if (!b[k].trim()) M(k);
  if (b.area && !AREAS.includes(b.area)) E(`Bereich ‚${b.area}‘ gibt es nicht`);
  if (b.since && !/^\d+\.\d+\.\d+$/.test(b.since)) E(`since ‚${b.since}‘ ist keine Version`);
  if (b.scope && !['app', 'use'].includes(b.scope)) E(`scope ‚${b.scope}‘ gibt es nicht, nur ‚app‘ oder ‚use‘`);
  for (const k of ['requires', 'optional', 'ports']) { if (!b[k].every(x => typeof x === 'string')) E(`${k} enthält etwas anderes als Namen`); if (new Set(b[k]).size !== b[k].length) E(`${k} nennt etwas doppelt`); }
  for (const x of b.requires) if (b.optional.includes(x)) E(`‚${x}‘ steht in requires und in optional`);
  for (const [n, s] of Object.entries(b.settings)) {
    if (typeOf(s) !== 'object') { E(`Einstellung ‚${n}‘ ist kein Objekt`); continue; }
    for (const k of Object.keys(s)) if (!SETTING.includes(k)) E(`Einstellung ‚${n}‘: ‚${k}‘ gibt es nicht`);
    if (!('default' in s) && !('defaultCode' in s) && s.required !== true) E(`Einstellung ‚${n}‘ hat keine Vorgabe`);
    if ('default' in s && 'defaultCode' in s) E(`Einstellung ‚${n}‘ hat zwei Vorgaben`);
    if (!s.text?.trim()) M(`Beschreibung der Einstellung ‚${n}‘`);
    if ('values' in s && (typeOf(s.values) !== 'list' || s.values.length < 2 || !s.values.includes(s.default))) E(`Einstellung ‚${n}‘: values muss mindestens zwei Werte und die Vorgabe enthalten`);
  }
  for (const k of ['methods', 'events', 'readOnly']) for (const [n, t] of Object.entries(b[k] ?? {})) if (typeof t !== 'string') E(`${k} ‚${n}‘: Beschreibung ist kein Text`); else if (!t.trim()) M(`Beschreibung in ${k} ‚${n}‘`);
  // Regeln: Text, oder mit Nummer { id, title, text, check }, oder Verweis { id, see } auf die Bean mit dem Wortlaut (‚base‘ = Grundlage); eine bloße Nummer heißt ‚Wortlaut fehlt noch‘
  for (const r of b.rules) {
    const nr = typeof r === 'string' ? /^(?:R-\d+\.\d+|G-\d+)$/.exec(r)?.[0] : null; if (nr) { M(`Wortlaut der Regel ${nr}`); continue; }
    if (typeof r === 'string') { if (!r.trim()) E('eine Regel ist leer'); continue; }
    if (typeOf(r) === 'object' && 'see' in r) { if (!same(Object.keys(r).sort(), ['id', 'see']) || r.see === id) E(`Regel ‚${r.id}‘: ein Verweis hat nur id und see und zeigt auf eine andere Bean oder ‚base‘`); continue; }
    if (typeOf(r) !== 'object' || !/^(?:R-\d+\.\d+|G-\d+)$/.test(r.id ?? '') || !r.text?.trim() || Object.entries(r).some(([k, v]) => !['id', 'title', 'text', 'check'].includes(k) || typeof v !== 'string')) E(`Regel ‚${r?.id ?? JSON.stringify(r)}‘: erlaubt sind id (Nummer), title, text und check`);
  }
  if (!b.rules.length) M('Regeln');
  if (!(b.notes ?? []).every(n => typeof n === 'string' && n.trim())) E('notes enthält etwas anderes als Text');
  checkEntries(b, today, E, M);
  return { errors, missing };
}
// Kennt der Code einen Wert: als Text 'bar' oder als Schlüssel bar: einer Tabelle
export const knows = (all, value) => all.includes(`'${value}'`) || new RegExp(`[{,] *${value}: `).test(all);
const compare = (E, what, brief, code) => { for (const n of code) if (!brief.includes(n)) E(`${what} ‚${n}‘ steht im Code, aber nicht im Steckbrief`); for (const n of brief) if (!code.includes(n)) E(`${what} ‚${n}‘ steht im Steckbrief, aber nicht im Code`); };
export function checkCode(id, b, project) {
  const errors = [], missing = [], E = t => errors.push(`${id}: ${t}`), M = t => missing.push(`${id}: ${t}`), code = project.code[id], need = needsOf(id, project), names = o => Object.keys(o ?? {}).map(n => n.split('(')[0]);
  for (const [k, what] of [['requires', 'braucht'], ['optional', 'benutzt mit'], ['ports', 'benutzt den Anschluss']]) {
    for (const n of need[k]) if (!b[k].includes(n)) E(`${what} ‚${n}‘ laut Code (${(project.uses[id]?.[k === 'ports' ? `port:${n}` : n] ?? ['als Einstellung']).slice(0, 4).join(', ')}), ${k} nennt es nicht`);
    for (const n of b[k]) if (!need[k].includes(n)) E(`${k} nennt ‚${n}‘, im Code gibt es dafür keinen Bezug`);
    for (const n of b[k]) if (!(k === 'ports' ? project.ports : project.ids).includes(n)) E(`${k} nennt ‚${n}‘, das gibt es nicht`);
  }
  if (!code) { M('Fabrik-Funktion im Code, Schnittstelle nicht prüfbar'); return { errors, missing }; }
  const own = code.settings, given = b.settings;
  compare(E, 'Einstellung', Object.keys(given), Object.keys(own));
  for (const [n, s] of Object.entries(given)) if (n in own) {
    const v = own[n];
    if (v === undefined) { if ('default' in s && s.default !== null || 'defaultCode' in s) E(`Einstellung ‚${n}‘: Vorgabe steht im Steckbrief, der Code hat keine`); }
    else if (typeOf(v) === 'object' && 'code' in v) { if (s.defaultCode !== v.code) E(`Einstellung ‚${n}‘: Vorgabe im Code ist ${v.code}, im Steckbrief ${s.defaultCode ?? JSON.stringify(s.default)}`); }
    else if (!('default' in s) || !same(s.default, v)) E(`Einstellung ‚${n}‘: Vorgabe im Code ist ${JSON.stringify(v)}, im Steckbrief ${JSON.stringify(s.default ?? s.defaultCode)}`);
    for (const x of code.compared[n] ?? []) if (!s.values?.includes(x)) E(`Einstellung ‚${n}‘: der Code kennt den Wert ‚${x}‘, values nennt ihn nicht`);
    for (const x of s.values ?? []) if (!knows(project.all, x)) E(`Einstellung ‚${n}‘: den Wert ‚${x}‘ kennt der Code nicht`);
  }
  compare(E, 'Methode', names(b.methods), code.methods); compare(E, 'Ereignis', names(b.events), code.events);
  compare(E, 'Eigenschaft zum Lesen', names(b.readOnly), code.readOnly);
  for (const n of code.writable) if (!(n in given)) E(`Eigenschaft ‚${n}‘ lässt sich setzen, steht aber nicht in settings`);
  if (code.single && b.scope === 'use') E(`scope ist ‚use‘, aber ${code.single}`);
  if (!code.single && code.element && b.scope === 'app') E('scope ist ‚app‘, der Code legt sie aber für jedes Element neu an');
  return { errors, missing };
}
export function checkCycles(graph, base, known) {
  const { edges } = cycles(graph), errors = [], old = new Set(known.edges), text = e => { const [a, b] = e.split(' → '); return [a, ...path(graph, b, a) ?? [b]].join(' → '); };
  for (const e of edges) if (!old.has(e)) errors.push(`neuer Ring durch ‚${e}‘: ${text(e)}`);
  for (const e of old) if (!edges.includes(e)) errors.push(`Ring-Bezug ‚${e}‘ ist weg – aus known-cycles.json streichen, damit er nicht wiederkommt`);
  const up = upward(base), was = new Set(known.base);
  for (const u of up) if (!was.has(u)) errors.push(`die Grundlage benutzt neu eine Bean: ${u}`);
  for (const u of was) if (!up.includes(u)) errors.push(`Bezug der Grundlage ‚${u}‘ ist weg – aus known-cycles.json streichen`);
  if (known.count !== known.edges.length || known.baseCount !== known.base.length) errors.push('known-cycles.json: die Anzahl passt nicht zur Liste');
  return errors;
}
// Die Grundlage: v6/base/sources.json mit sources und deviations
const jsonOf = (root, f) => { try { return JSON.parse(read(`${root}/${f}`)); } catch { return null; } };
export function checkBase(b, apps, today = new Date().toISOString().slice(0, 10)) {
  const errors = [], missing = [], E = t => errors.push(`base: ${t}`), M = t => missing.push(`base: ${t}`), own = ['sources', 'deviations'];
  if (typeOf(b) !== 'object') { E('sources.json fehlt oder ist kein gültiges JSON'); return { errors, missing }; }
  for (const k of Object.keys(b)) if (!own.includes(k)) E(`Feld ‚${k}‘ gibt es in sources.json nicht`);
  for (const k of own) if (typeOf(b[k]) !== 'list') E(`Feld ‚${k}‘ fehlt oder hat die falsche Art`);
  if (own.every(k => typeOf(b[k]) === 'list')) checkEntries(b, today, E, M, apps);
  return { errors, missing };
}
// Jede Quelle und jede Abweichung der Bestandsliste an genau einem Ort: places = { base, <bean>: … }, frozen = eingefroren.json, plan = distribution.json
export function checkPlaces(places, frozen, plan) {
  if (!frozen?.quellen || !plan?.sources || !plan?.deviations) return ['notes/rebuild/eingefroren.json oder distribution.json fehlt oder ist unlesbar – ohne sie ist nicht zu prüfen, ob jede Quelle ihren Ort hat'];
  const errors = [], key = t => (String(t).match(/[\p{L}\p{N}]+/gu) ?? []).join(' '), where = (field, of) => { const at = new Map(); for (const [p, b] of Object.entries(places)) for (const x of typeOf(b?.[field]) === 'list' ? b[field] : []) if (x) { const k = of(x); at.set(k, [...new Set([...(at.get(k) ?? []), p])]); } return at; };
  const sources = where('sources', s => address(s.url)), deviations = where('deviations', d => key(d.text)), wanted = new Map(), short = t => t.length > 60 ? `${t.slice(0, 60)} …` : t;
  for (const [u, q] of Object.entries(frozen.quellen)) wanted.set(`s ${address(u)}`, [`Quelle ‚${q.titel || u}‘ (${u})`, plan.sources[u]?.owner ?? '?']);
  for (const d of Object.values(plan.deviations)) wanted.set(`d ${key(d.text)}`, [`Abweichung ‚${short(d.text)}‘`, d.owner]);
  // auch was neu dazukam, steht nur an einem Ort
  for (const u of sources.keys()) if (!wanted.has(`s ${u}`)) wanted.set(`s ${u}`, [`Quelle ${u}`, null]); for (const d of deviations.keys()) if (!wanted.has(`d ${d}`)) wanted.set(`d ${d}`, [`Abweichung ‚${short(d)}‘`, null]);
  for (const [k, [name, owner]] of wanted) {
    const found = (k[0] === 's' ? sources : deviations).get(k.slice(2)) ?? [];
    if (!found.length) errors.push(`${name} steht nirgends, vorgesehen ist ‚${owner}‘`);
    if (found.length > 1) errors.push(`${name} steht an zwei Orten: ${found.join(', ')}`);
    if (owner === null) continue;
    if (found.length === 1 && found[0] !== owner) errors.push(`${name} steht bei ‚${found[0]}‘, der Hauptort ist ‚${owner}‘`);
  }
  const app = new Map((places.base?.sources ?? []).map?.(s => [address(s?.url), s?.app]) ?? []);
  for (const [u, e] of Object.entries(plan.sources)) if (e.app && app.has(address(u)) && app.get(address(u)) !== e.app) errors.push(`Quelle ‚${e.title || u}‘ gehört zur App ‚${e.app}‘, der Eintrag nennt sie nicht`);
  return errors;
}
export const upward = base => Object.entries(base).flatMap(([f, u]) => Object.entries(u).flatMap(([t, names]) => names.map(n => `${f} → ${t}: ${n}`))).sort();
export function checkAll(root) {
  const project = readProject(root), { beans, errors } = readBeans(root), missing = []; errors.push(...project.errors);
  if (project.stale) errors.push('Die Liste der Abhängigkeiten passt nicht mehr zum Code in v6/ – node notes/rebuild/dependencies.mjs --module <Ordner>');
  for (const [id, b] of Object.entries(beans)) { const f = checkFormat(id, b); errors.push(...f.errors); missing.push(...f.missing); if (f.errors.some(e => /fehlt$|falsche Art$/.test(e))) continue; const c = checkCode(id, b, project); errors.push(...c.errors); missing.push(...c.missing); }
  // Quellen und Abweichungen der Grundlage, dann: jede genau einmal
  const readBase = () => { const base = jsonOf(root, 'v6/base/sources.json'), f = checkBase(base, (jsonOf(root, 'tools/apps.json') ?? []).map(a => a.name)); errors.push(...f.errors); missing.push(...f.missing); return base; };
  const base = readBase(); errors.push(...checkPlaces({ base, ...beans }, jsonOf(root, 'notes/rebuild/eingefroren.json'), jsonOf(root, 'notes/rebuild/distribution.json')));
  // Verweise auf Regeln: Der Wortlaut steht dort, oder die Bean nennt die Nummer schon
  for (const [id, b] of Object.entries(beans)) for (const r of typeOf(b.rules) === 'list' ? b.rules : []) if (r?.see && r.see !== 'base' && !beans[r.see]?.rules?.some(x => x === r.id || x?.id === r.id && x.text)) errors.push(`${id}: Regel ${r.id} verweist auf ‚${r.see}‘, dort steht sie nicht`);
  const graph = graphOf(beans, project.uses), known = `${root}/notes/rebuild/known-cycles.json`;
  errors.push(...checkCycles(graph, project.base, existsSync(known) ? JSON.parse(read(known)) : { edges: [], count: 0, base: [], baseCount: 0 }));
  return { project, beans, base, graph, errors, missing };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const argv = process.argv.slice(2), at = argv.indexOf('--root'), root = resolve(at >= 0 ? argv[at + 1] : fileURLToPath(new URL('../', import.meta.url)));
  const { beans, base, graph, project, errors, missing } = checkAll(root), { rings, edges } = cycles(graph);
  if (argv.includes('--known')) {
    const f = `${root}/notes/rebuild/known-cycles.json`, old = existsSync(f) ? JSON.parse(read(f)) : null, base = upward(project.base), more = old ? [...edges.filter(e => !old.edges.includes(e)), ...base.filter(e => !old.base.includes(e))] : [];
    if (more.length) { console.error(`✗ Steckbriefe: die Liste darf nicht wachsen, neu wären ${more.join(' · ')}`); process.exit(1); }
    writeFileSync(f, JSON.stringify({ about: 'Bekannte Ringe zwischen Beans und Bezüge der Grundlage auf Beans, erlaubt bis Umsetzungsplan Schritt 2.2. Erzeugt von tools/beans.mjs --known, darf nur kürzer werden.', count: edges.length, edges, baseCount: base.length, base }, null, 1) + '\n'); console.log(`✓ known-cycles.json: ${edges.length} Bezüge in Ringen, ${base.length} der Grundlage nach oben`); process.exit(0);
  }
  if (!argv.includes('--check')) {
    const usedBy = id => sorted(Object.keys(beans).filter(x => [...beans[x].requires, ...beans[x].optional].includes(id)));
    for (const [id, b] of Object.entries(beans)) console.log(`${id} (${b.scope || 'scope fehlt'}): braucht ${b.requires.join(', ') || '–'}${b.optional.length ? ` · mitbenutzt ${b.optional.join(', ')}` : ''}${b.ports.length ? ` · Anschlüsse ${b.ports.join(', ')}` : ''} · benutzt von ${usedBy(id).join(', ') || '–'}`);
    for (const r of rings) console.log(`\nRing mit ${r.length}: ${r.join(', ')}\n  kürzester Weg: ${r.map(n => path(graph, n, n)).sort((a, b) => a.length - b.length)[0].join(' → ')}`);
    console.log(`\nDie Grundlage benutzt Beans an ${upward(project.base).length} Stellen (erlaubt bis Schritt 2.2)`);
    if (missing.length) console.log(`\nFehlt noch (${missing.length}):\n${['base', ...Object.keys(beans)].map(id => [id, missing.filter(m => m.startsWith(`${id}: `)).map(m => m.slice(id.length + 2))]).filter(x => x[1].length).map(([id, m]) => `  ${id}: ${m.join(' · ').replace(/ · Wortlaut der Regel /g, ', ')}`).join('\n')}`);
  }
  if (errors.length) { console.error(errors.map(e => `✗ Steckbriefe: ${e}`).join('\n')); process.exit(1); }
  console.log(`✓ Steckbriefe: ${Object.keys(beans).length} Beans passen zum Code, ${Object.values({ base, ...beans }).reduce((n, b) => n + (b.sources?.length ?? 0), 0)} Quellen und ${Object.values({ base, ...beans }).reduce((n, b) => n + (b.deviations?.length ?? 0), 0)} Abweichungen haben je einen Ort, ${missing.length} Angaben fehlen noch, ${rings.length} bekannte Ringe mit ${edges.length} Bezügen, ${upward(project.base).length} Bezüge der Grundlage nach oben`);
}
