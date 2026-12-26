// AppDesign · Prüfung der Safari-Erfahrungen tests/safari-facts.json (Umsetzungsplan Schritt 1.4, APD-149/SM-1 bis APD-149/SM-22; Zentralkern-Architektur 15.9).
// In der Datei stehen alle Erfahrungen aus Designrichtlinie 13 mit Messwert, Gerät, Datum, Quelle, betroffenen Beans und Prüfung, dazu die Zahlen des
// Safari-Modells (model – tests/safari.mjs liest sie dort) und die Messungen in tests/messungen/ mit der Prüfung, die sie nachspielt.
// Aufruf: node tests/safari-facts.mjs                                    die Datei selbst, ohne Browser (AppDesign und ReiseLogBuch liegen nebeneinander)
//         [PRUEF_BROWSER=webkit] node tests/safari-facts.mjs --browser   dazu, was der Prüfbrowser selbst zeigen kann (Playwright aus ReiseLogBuch/tests)
//         … --gegenprobe <Fall>     baut einen Fehler ein, der Lauf muss rot werden (Fälle: COUNTERCHECKS und PROBES)
//         … --gegenproben           alle Gegenproben nacheinander, jede muss mit ihrer Nummer rot werden (mit --browser auch die im Browser)
// Felder der Datei:
//   facts[]: id · title (eigener Titel) · behavior (was Safari tut) · measurements[] bzw. notMeasured · sources[] ({ file, text } – text steht so in der Datei;
//     die erste ist der Punkt in Designrichtlinie 13) · beans[] (Kennung, auch die neuen von AppDesign 6, base = Grundlage, app = die App) · checks[] bzw. knowledgeOnly (Grund)
//   measurements[]: what · value ([von, bis] = Spanne) · unit · model (Zahl des Modells; value fehlt, wenn sie gleich ist) · deviation (warum das Modell davon
//     abweicht) · assumed (nicht gemessen, warum angenommen) · device · mode · system · date · source · evidence (Zeile der Messdatei, wird nachgelesen)
//   evidence: file und line mit columns (Spalten), text oder keyboard (Höhe der Tastatur = ih + sy − vh), oder from und to (Zeit zwischen zwei Zeilen in ms)
//   checks[]: file · function (falls die Prüfung eine Funktion ist) · case (Text im Code) · run (Prüfdatei, die sie startet)
//   recordings[]: file · facts · replayed[] (wie checks, name: true = die Prüfung nennt die Datei, sonst spielt sie den ganzen Ordner ab)
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as model from './safari.mjs';
import { lies } from './abspielen.mjs';

const TESTS = dirname(fileURLToPath(import.meta.url)), FASSUNG = /[\\/]fassung[\\/][\d.]+[\\/]tests$/.test(TESTS);
const AD = FASSUNG ? resolve(TESTS, '..', '..', '..') : resolve(TESTS, '..'), HOME = resolve(AD, '..'), APP = join(HOME, 'ReiseLogBuch');
const UNKNOWN = 'nicht belegt', DR = 'README - Designrichtlinie allgemein.md', SELF = 'AppDesign/tests/safari-facts.mjs';
const text = new Map(), read = f => { if (!text.has(f)) text.set(f, existsSync(f) ? readFileSync(f, 'utf8') : null); return text.get(f); };
// Pfade in der Datei beginnen mit dem Repo; die Prüfungen von AppDesign gelten in der Fassung, in der diese Datei liegt
const pathOf = f => f.startsWith('AppDesign/tests/') && !f.startsWith('AppDesign/tests/messungen/') ? join(TESTS, f.slice(16)) : join(HOME, f);
const code = f => read(f)?.split('\n').map(l => l.replace(/(^|\s)\/\/.*$/, '')).join('\n') ?? null;   // ohne Kommentare: ein Fall zählt nur, wenn der Code ihn nennt
const at = (o, p) => p.split('.').reduce((x, k) => x?.[k], o);
const leaves = (o, p = '') => Object.entries(o).flatMap(([k, v]) => v && typeof v === 'object' ? leaves(v, `${p}${k}.`) : [[p + k, v]]);
const squash = t => t.replace(/\s+/g, ' ');

// Die Prüfdatei der App und alles, was sie lädt (…/fassung/X/tests/ zählt als der Arbeitsstand daneben)
function loaded(file, seen = new Set()) {
  if (seen.has(file) || !existsSync(file)) return seen; seen.add(file);
  for (const [, f] of code(file).matchAll(/(?:from|import\()\s*'(\.{1,2}\/[^']+\.mjs)'/g)) {
    const inAd = f.match(/AppDesign\/(?:fassung\/[\d.]+\/)?tests\/(.+)$/); loaded(inAd ? join(TESTS, inAd[1]) : resolve(dirname(file), f), seen);
  }
  return seen;
}
const body = (t, name) => { const i = t.search(new RegExp(`^(?:export )?(?:async )?function ${name}\\(`, 'm')); if (i < 0) return null; const j = t.indexOf('\n}', i); return t.slice(i, j < 0 ? undefined : j); };

// Gibt es die Prüfung, nennt ihr Code den Fall, und wird sie gestartet?
function checkProblem(c) {
  const t = code(pathOf(c.file)); if (t == null) return `${c.file} gibt es nicht`;
  const part = c.function ? body(t, c.function) : t;
  if (part == null) return `${c.file} hat keine Funktion ${c.function}`;
  if (!c.case || !part.includes(c.case)) return `${c.file}${c.function ? ` ${c.function}` : ''} nennt den Fall ‚${c.case ?? ''}‘ nicht`;
  const run = c.run ?? c.file; if (run === SELF) return null;
  if (!run.startsWith('ReiseLogBuch/tests/')) return `${c.file}: welche Prüfdatei sie startet, fehlt (run)`;
  if (code(pathOf(run)) == null) return `${run} gibt es nicht`;
  if (!code(join(APP, 'tests', 'alle.mjs'))?.includes(`'${basename(run, '.mjs')}'`)) return `${run} steht nicht in tests/alle.mjs der App`;
  const files = loaded(pathOf(run)); if (!files.has(pathOf(c.file))) return `${run} lädt ${c.file} nicht`;
  // aufgerufen oder in einer Tabelle der Abläufe genannt; die Zeilen mit import zählen nicht
  if (c.function && ![...files].some(f => new RegExp(`(?<!function )\\b${c.function}(?=\\(| *[,}\\]])`).test(code(f).replace(/^import [^;]*;/gm, '')))) return `${run} ruft ${c.function} nicht auf`;
  return null;
}
// Spielt die Prüfung den ganzen Ordner ab, darf sie die Messung nicht ausnehmen (aus: true, datei === '…' bzw. datei.startsWith('…') vor continue)
function skipped(t, file) {
  if (new RegExp(`'${file.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}':\\s*\\{[^}]*\\baus: true`).test(t)) return true;
  return [...t.matchAll(/^ *if \(((?:(?!^ *(?:if|for|const) )[\s\S])*?)\) continue;/gm)].some(([, cond]) =>
    [...cond.matchAll(/datei === '([^']+)'/g)].some(m => m[1] === file) || [...cond.matchAll(/datei\.startsWith\('([^']+)'\)/g)].some(m => file.startsWith(m[1])));
}
const lineTime = l => Number(l.trim().split(/\s+/)[0]);
function evidenceProblem(m, value) {
  const e = m.evidence, f = pathOf(e.file.startsWith('AppDesign/') ? e.file : `AppDesign/${e.file}`), lines = read(f)?.split('\n');
  if (!lines) return `Messdatei ${e.file} gibt es nicht`;
  if (!m.date || !e.file.includes(m.date)) return `Datum ${m.date} passt nicht zu ${e.file}`;
  const head = lines.slice(0, 5).join('\n'), version = head.match(/Version\/([\d.]+)/)?.[1];
  if (`Safari ${version}` !== m.system) return `System ‚${m.system}‘, im Kopf von ${e.file} steht Safari ${version}`;
  const isPad = /iPad|Macintosh/.test(head.match(/Mozilla\/5\.0 \(([^)]*)\)/)?.[1] ?? '');
  if (!m.device?.startsWith(isPad ? 'iPad' : 'iPhone')) return `Gerät ‚${m.device}‘ passt nicht zum Kopf von ${e.file}`;
  if (e.from) { const d = lineTime(lines[e.to - 1]) - lineTime(lines[e.from - 1]); return [value].flat().includes(d) ? null : `Zeilen ${e.from} bis ${e.to}: ${d} ms statt ${value}`; }
  const l = lines[e.line - 1] ?? '';
  if (e.text) return l.includes(e.text) ? null : `Zeile ${e.line} enthält ‚${e.text}‘ nicht`;
  const names = lines.find(x => /^t\s+sy\s/.test(x))?.trim().split(/\s+/) ?? [], cells = l.split(' ! ')[0].trim().split(/\s+/), cell = n => Number(cells[names.indexOf(n)]);
  if (e.keyboard) { const h = cell('ih') + cell('sy') - cell('vh'); return h === value ? null : `Zeile ${e.line}: Tastatur ${h} px statt ${value}`; }
  const wrong = Object.entries(e.columns ?? {}).filter(([n, v]) => cell(n) !== v);
  if (!Object.keys(e.columns ?? {}).length) return 'Beleg ohne columns, text, keyboard oder from/to';
  return wrong.length ? `Zeile ${e.line}: ${wrong.map(([n, v]) => `${n} ${cell(n)} statt ${v}`).join(', ')}` : null;
}
const within = (x, v) => Array.isArray(v) ? x >= v[0] && x <= v[1] : x === v;
const filled = s => typeof s === 'string' && s.trim().length > 0;

export function checkFacts(data) {
  const errors = [], E = (nr, t) => errors.push(`APD-149/${nr} ${t}`), { facts, recordings } = data;
  const dr = read(FASSUNG ? join(TESTS, '..', DR) : join(AD, DR));
  // SM-1: jeder Punkt aus Designrichtlinie 13 ist genau einmal da, in derselben Reihenfolge
  const points = [...dr.slice(dr.indexOf('## 13. Safari'), dr.indexOf('## 14. ')).matchAll(/^- .+$/gm)].map(m => m[0]);
  if (!points.length) E('SM-1', 'in Designrichtlinie 13 keine Erfahrung gefunden – die Prüfung prüft nichts');
  if (facts.length !== points.length) E('SM-1', `${facts.length} Erfahrungen statt ${points.length} wie in Designrichtlinie 13`);
  points.forEach((p, i) => { const f = facts[i], first = f?.sources?.[0];
    if (f?.id !== `Safari ${i + 1}`) E('SM-1', `an Stelle ${i + 1} steht ‚${f?.id ?? 'nichts'}‘ statt ‚Safari ${i + 1}‘`);
    else if (first?.file !== DR || !p.startsWith(first.text)) E('SM-1', `${f.id}: die erste Quelle ist nicht der Punkt ‚${p.slice(2, 60)}…‘ in Designrichtlinie 13`); });
  if (new Set(facts.map(f => f.title)).size !== facts.length) E('SM-1', 'zwei Erfahrungen haben denselben Titel');
  const beans = new Set(['base', 'app', ...[...dr.slice(dr.indexOf('**Liste der AD-Beans**'), dr.indexOf('### 15.1 ')).matchAll(/^\| `([a-z]+)` \|/gm)].map(m => m[1]),
    ...[...read(join(AD, 'arbeit', 'umbau', 'bestand.json')).matchAll(/\bbean:([a-z]+)/g)].map(m => m[1])]);   // dazu die neuen Beans von AppDesign 6 (z. B. keyboardlayoutguide)
  for (const f of facts) {
    // SM-2: vollständig; was nicht belegt ist, steht ausdrücklich da
    for (const k of ['title', 'behavior']) if (!filled(f[k])) E('SM-2', `${f.id}: ${k} fehlt`);
    if (f.title?.length > 60) E('SM-2', `${f.id}: der Titel ist länger als 60 Zeichen`);
    const list = f.measurements ?? [];
    if (!list.length && !f.notMeasured?.startsWith(UNKNOWN)) E('SM-2', `${f.id}: kein Messwert und nicht als ‚${UNKNOWN}‘ gekennzeichnet`);
    if (list.length && f.notMeasured) E('SM-2', `${f.id}: Messwert und zugleich ‚${UNKNOWN}‘`);
    for (const m of list) { const w = `${f.id} ‚${m.what}‘`;
      if (!filled(m.what)) E('SM-2', `${f.id}: Messwert ohne Bezeichnung (what)`);
      if (m.assumed) { if (!filled(m.assumed) || !m.model) E('SM-2', `${w}: angenommen ohne Grund oder ohne Zahl des Modells`); continue; }
      for (const k of ['device', 'system', 'date']) if (!filled(m[k])) E('SM-2', `${w}: ${k} fehlt (sonst ausdrücklich ‚${UNKNOWN}‘)`);
      if (filled(m.date) && m.date !== UNKNOWN && !/^\d{4}-\d\d-\d\d$/.test(m.date)) E('SM-2', `${w}: Datum ‚${m.date}‘ nicht JJJJ-MM-TT`);
      if (m.value === undefined && !m.model) E('SM-2', `${w}: ohne Wert`);
      if (!m.source && !m.evidence) E('SM-3', `${w}: Messwert ohne Quelle`);
      // SM-4: der Wert steht so in der Messdatei
      if (m.evidence) { const p = evidenceProblem(m, m.value ?? at(data.model, m.model)); if (p) E('SM-4', `${w}: ${p}`); }
    }
    // SM-3: keine Erfahrung ohne Quelle, und die Quelle gibt es mit diesem Wortlaut
    if (!f.sources?.length) E('SM-3', `${f.id}: keine Quelle`);
    for (const s of [...f.sources ?? [], ...list.map(m => m.source).filter(Boolean)]) {
      if (s.url) { if (!/^https:\/\//.test(s.url)) E('SM-3', `${f.id}: Adresse ‚${s.url}‘ beginnt nicht mit https://`); continue; }
      const t = s.file && read(s.file === DR ? (FASSUNG ? join(TESTS, '..', DR) : join(AD, DR)) : pathOf(`AppDesign/${s.file}`));
      if (t == null) E('SM-3', `${f.id}: Quelle ‚${s.file}‘ gibt es nicht`);
      else if (!filled(s.text) || !squash(t).includes(squash(s.text))) E('SM-3', `${f.id}: ‚${s.text ?? ''}‘ steht nicht in ${s.file}`);
    }
    // SM-6: betroffene Beans gibt es
    if (!f.beans?.length) E('SM-6', `${f.id}: keine betroffene Bean (sonst base bzw. app)`);
    for (const b of f.beans ?? []) if (!beans.has(b)) E('SM-6', `${f.id}: Bean ‚${b}‘ gibt es nicht`);
    // SM-7: jede Erfahrung hat eine Prüfung, die es gibt, oder ist mit Grund ‚nur Wissen‘
    if (!!f.checks?.length === !!f.knowledgeOnly) E('SM-7', `${f.id}: ${f.knowledgeOnly ? 'Prüfung und zugleich ‚nur Wissen‘' : 'weder Prüfung noch ‚nur Wissen‘'}`);
    if (f.knowledgeOnly !== undefined && !(filled(f.knowledgeOnly) && f.knowledgeOnly.length >= 40)) E('SM-7', `${f.id}: ‚nur Wissen‘ ohne Grund`);
    for (const c of f.checks ?? []) { const p = checkProblem(c); if (p) E('SM-7', `${f.id}: ${p}`); }
  }
  // SM-5: jede Zahl des Modells steht nur hier, gehört zu einer Erfahrung und passt zur Messung; tests/safari.mjs nimmt sie von hier
  const used = facts.flatMap(f => (f.measurements ?? []).filter(m => m.model).map(m => ({ f, m, x: at(data.model, m.model) })));
  for (const { f, m, x } of used) { const w = `${f.id} ‚${m.what}‘`;
    if (typeof x !== 'number') { E('SM-5', `${w}: im Modell gibt es ‚${m.model}‘ nicht`); continue; }
    if (m.value === undefined) continue;
    if (m.value === x) E('SM-5', `${w}: ${x} steht doppelt (value und model)`);
    else if (!within(x, m.value) && !filled(m.deviation)) E('SM-5', `${w}: das Modell rechnet mit ${x}, gemessen ist ${[m.value].flat().join('–')} – ohne Begründung (deviation)`);
  }
  for (const [p, v] of leaves(data.model)) if (v !== 0 && !used.some(u => u.m.model === p)) E('SM-5', `Zahl des Modells ‚${p}‘ (${v}) gehört zu keiner Erfahrung`);
  for (const [k, v] of Object.entries(data.model)) if (k in model && JSON.stringify(model[k]) !== JSON.stringify(v)) E('SM-5', `tests/safari.mjs rechnet bei ${k} mit ${JSON.stringify(model[k])} statt ${JSON.stringify(v)}`);
  const own = code(join(TESTS, 'safari.mjs')).match(/^export const [A-Z_]+ = [\d{[].*$/m)?.[0]; if (own) E('SM-5', `tests/safari.mjs legt wieder eine eigene Zahl fest: ${own.slice(0, 60)}`);
  // SM-8: jede Messung vom Gerät wird nachgespielt oder ist mit Grund gekennzeichnet
  const folder = readdirSync(join(AD, 'tests', 'messungen')).filter(f => f.endsWith('.txt')).sort(), listed = recordings.map(r => r.file);
  for (const f of folder) if (listed.filter(x => x === f).length !== 1) E('SM-8', `Messung ‚${f}‘ steht ${listed.filter(x => x === f).length}-mal in der Liste`);
  for (const r of recordings) {
    if (!folder.includes(r.file)) { E('SM-8', `Messung ‚${r.file}‘ gibt es nicht`); continue; }
    if (!r.facts?.length || r.facts.some(id => !facts.some(f => f.id === id))) E('SM-8', `Messung ‚${r.file}‘ gehört zu keiner bekannten Erfahrung`);
    if (!r.replayed?.length && !filled(r.knowledgeOnly)) E('SM-8', `Messung ‚${r.file}‘ wird nirgends nachgespielt`);
    for (const c of r.replayed ?? []) { const p = checkProblem(c); if (p) { E('SM-8', `Messung ‚${r.file}‘: ${p}`); continue; }
      const run = pathOf(c.run ?? c.file), t = c.name ? [...loaded(run)].map(code).join('\n') : code(run);
      if (c.name ? !t.includes(`'${r.file}'`) : !/readdirSync\(ORDNER\)/.test(t) || skipped(t, r.file)) E('SM-8', `Messung ‚${r.file}‘: ${c.file} spielt sie nicht ab${c.name ? '' : ' (ausgenommen)'}`); }
  }
  // SM-9: die gemessenen sicheren Ränder sind die, mit denen hig.mjs prüft (streng: mindestens so groß, hoch oben 62 statt 0)
  const safe = code(join(TESTS, 'hig.mjs')).match(/const SAFE = (\{.+\});/)?.[1], margins = data.margins ?? (safe && Function(`return ${safe}`)());   // data.margins nur für die Gegenprobe
  for (const [f, view] of [['2026-10-22 iPhone hoch Ränder.txt', 'iPhone hoch'], ['2026-10-22 iPhone quer Ränder.txt', 'iPhone quer']]) { const r = lies(read(join(AD, 'tests', 'messungen', f))).raender, s = margins?.[view];
    if (!r || !s || s.top < r.oben || s.bottom !== r.unten || s.left !== r.links || s.right !== r.rechts) E('SM-9', `${f}: gemessen ${JSON.stringify(r)}, hig.mjs prüft mit ${JSON.stringify(s)}`); }
  return errors;
}

// ---------- im Browser: was der Prüfbrowser selbst zeigen kann; ändert ein neuer Playwright das Verhalten, wird es hier rot. broken = Gegenprobe ----------
const TAPS = '2026-11-02 iPad quer Titel antippen Messmodus.txt';
export const PROBES = {
  'SM-11': { what: 'env(safe-area-inset-top) ist im Prüfbrowser 0 (Safari 1)', want: '0px', run: async (p, broken) => {
    await p.setContent(`<div id="a" style="padding-top:${broken ? '62px' : 'env(safe-area-inset-top, 5px)'}"></div>`); return p.evaluate(() => getComputedStyle(document.getElementById('a')).paddingTop); } },
  'SM-12': { what: 'Rollbreite 500 px Inhalt mit 40 px Innenabstand rechts (Safari 2)', want: { webkit: 500, chromium: 540 }, run: async (p, broken, name) => {
    const gap = broken && name === 'chromium' ? 0 : 40, inner = broken && name === 'webkit' ? 'width:540px' : 'width:500px';
    await p.setContent(`<div id="a" style="box-sizing:border-box;width:200px;overflow-x:auto;padding-right:${gap}px"><div style="${inner};height:20px"></div></div>`); return p.evaluate(() => document.getElementById('a').scrollWidth); } },
  'SM-13': { what: 'der Prüfbrowser kennt Safaris Schalter nicht (Safari 3)', want: false, run: async (p, broken) => {
    await p.setContent('<input type="checkbox" switch>'); return p.evaluate(b => { if (b) HTMLInputElement.prototype.switch = true; const r = 'switch' in HTMLInputElement.prototype; if (b) delete HTMLInputElement.prototype.switch; return r; }, broken); } },
  'SM-14': { what: 'hidden mit display im CSS bleibt sichtbar, erst eine eigene Regel verbirgt es (Safari 9)', want: ['block', 'none'], run: async (p, broken) => {
    await p.setContent(`<style>.a{display:block}${broken ? '[hidden]{display:none!important}' : ''}.b[hidden]{display:none}</style><p class="a" hidden>x</p><p class="a b" hidden>x</p>`);
    return p.evaluate(() => [...document.querySelectorAll('p')].map(e => getComputedStyle(e).display)); } },
  'SM-15': { what: 'Inhalt darüber wächst um 400 px: WebKit rückt nicht nach (Safari 11)', want: { webkit: 0, chromium: 400 }, run: async (p, broken, name) => {
    await p.setContent('<div id="a" style="height:300px;overflow:auto"><div id="b" style="height:500px"></div><div style="height:3000px"></div></div>');
    return p.evaluate(async ([broken, name]) => { const a = document.getElementById('a'), b = document.getElementById('b'), wait = ms => new Promise(r => setTimeout(r, ms));
      if (broken && name === 'chromium') a.style.overflowAnchor = 'none';
      a.scrollTop = 1000; await wait(100); b.style.height = '900px'; if (broken && name === 'webkit') a.scrollTop += 400; await wait(200); return a.scrollTop - 1000; }, [broken, name]); } },
  'SM-16': { what: 'Antippen: :focus-visible gilt in Textfeldern, bei der Schaltfläche nicht (Safari 21)', want: [true, true, false], run: async (p, broken) => {
    await p.setContent(`<input id="a"><textarea id="b"></textarea><button id="c">x</button>`); const out = [];
    for (const id of broken ? ['c', 'b', 'a'] : ['a', 'b', 'c']) { await p.locator(`#${id}`).tap(); out.push(await p.evaluate(id => document.getElementById(id).matches(':focus-visible'), id)); } return out; } },
  'SM-17': { what: 'Rückgängig nach dem Leeren: über value nichts, über den Bearbeiten-Befehl der ganze Text (Safari 22)', want: ['', 'Hallo Welt', 'deleteContentBackward historyUndo'], run: async (p, broken) => {
    await p.setContent('<textarea id="a"></textarea>'); const type = async () => { await p.click('#a'); await p.evaluate(() => { document.getElementById('a').value = ''; }); await p.keyboard.type('Hallo Welt'); };
    const undo = byCommand => p.evaluate(byCommand => { const a = document.getElementById('a'), kinds = []; a.oninput = e => kinds.push(e.inputType);
      if (byCommand) { a.select(); document.execCommand('delete'); } else a.value = ''; document.execCommand('undo'); a.oninput = null; return [a.value, kinds.join(' ')]; }, byCommand);
    await type(); const [byValue] = await undo(false); await type(); return [byValue, ...await undo(!broken)]; } },
  'SM-18': { what: 'nach dem Leeren getippt: so viele Schritte braucht Rückgängig (Safari 22)', want: { webkit: 1, chromium: 2 }, run: async (p, broken) => {
    await p.setContent('<textarea id="a"></textarea>'); await p.click('#a'); await p.keyboard.type('Hallo Welt');
    if (broken) await p.evaluate(() => { document.getElementById('a').value = ''; }); else await p.evaluate(() => { document.getElementById('a').select(); document.execCommand('delete'); });
    await p.keyboard.type('Neu'); return p.evaluate(() => { for (let i = 1; i < 6; i++) { document.execCommand('undo'); if (document.getElementById('a').value === 'Hallo Welt') return i; } return 'nie'; }); } },
  'SM-19': { what: 'weiches Rollen endet mit den Schritten von stop() der AD-Bean scrollview (Safari 24)', want: 'steht', run: async (p, broken) => {
    await p.setContent('<div id="a" style="height:300px;overflow:auto"><div style="height:200000px"></div></div>');
    return p.evaluate(async broken => { const a = document.getElementById('a'), wait = ms => new Promise(r => setTimeout(r, ms)); a.scrollTo({ top: 150000, behavior: 'smooth' }); await wait(120);
      const y = a.scrollTop; if (!(y > 0 && y < 150000)) return `Vorbereitung: rollt nicht (${y})`;
      if (!broken) { a.style.overflowY = 'hidden'; a.scrollTop = y; void a.offsetHeight; a.style.overflowY = ''; a.scrollTop = y; }
      const y1 = a.scrollTop; await wait(1200); return a.scrollTop === y1 || (a.scrollTop - y1 < 2000 && a.scrollTop < 100000) ? 'steht' : 'rollt weiter'; }, broken); } },
  // SM-20: Messung vom 02.11.2026 nachgespielt – die Tipps auf den Titel an ihrer Stelle, mit Hörern am document (Messmodus) kommt jeder Klick an, ohne keiner
  'SM-20': { what: `Tipps auf den Titel aus ‚${TAPS}‘: Klicks mit Hörer am document, ohne (Safari 25)`, want: ['alle', 'keiner'], run: async (p, broken) => {
    const rows = lies(read(join(AD, 'tests', 'messungen', TAPS))).zeilen, taps = [];
    rows.forEach((z, i) => { const d = z.ereignis.match(/^zeiger down (\d+) (\d+) touch span\.nb-title/); if (!d) return;
      const next = rows.slice(i + 1).findIndex(x => x.ereignis.startsWith('zeiger down')), part = rows.slice(i + 1, next < 0 ? undefined : i + 1 + next);
      if (part.some(x => x.ereignis === 'tippen -')) taps.push([+d[1], +d[2]]); });
    if (taps.length < 2) return `Vorbereitung: ${taps.length} Tipps mit Klick in der Messung`;
    await p.setViewportSize({ width: 1194, height: 802 }); const out = [];
    for (const listener of [!broken, false]) {
      await p.setContent('<span class="nb-title" style="position:fixed;left:0;top:0;width:1194px;height:62px">Titel</span>'); await p.evaluate(`(${model.safariKlick})()`);
      await p.evaluate(on => { window.__came = 0; window.addEventListener('click', () => { window.__came++; }, true); if (on) document.addEventListener('click', () => {}); }, listener);
      for (const [x, y] of taps) await p.mouse.click(x, y);
      const n = await p.evaluate(() => window.__came); out.push(n === taps.length ? 'alle' : n ? `${n} von ${taps.length}` : 'keiner');
      await p.goto('about:blank');
    } return out; } },
  'SM-21': { what: '‚Transparenz reduzieren‘ als Abfrage: beide Prüfbrowser kennen sie (Safari 7)', want: true, run: (p, broken) =>
    p.evaluate(q => matchMedia(q).media !== 'not all' && /reduced-transparency/.test(matchMedia(q).media), broken ? '(prefers-reduced-transparenz)' : '(prefers-reduced-transparency: reduce)') },
  'SM-22': { what: 'Klick: der Prüfbrowser schickt ihn auch ohne Hörer – darum das Modell safariKlick (Safari 25)', want: 1, run: async (p, broken) => {
    await p.setContent('<span id="a" style="position:fixed;left:0;top:0;width:200px;height:60px">Text</span>'); if (broken) await p.evaluate(`(${model.safariKlick})()`);
    await p.evaluate(() => { window.__came = 0; window.addEventListener('click', () => { window.__came++; }, true); }); await p.mouse.click(50, 30); return p.evaluate(() => window.__came); } },
};
async function checkBrowser(name, only = null, broken = false) {
  const pw = createRequire(join(APP, 'tests', '/'))('playwright'), b = await pw[name].launch(), errors = [];
  try { for (const [nr, x] of Object.entries(PROBES).filter(([n]) => !only || n === only)) {
    const c = await b.newContext({ viewport: { width: 400, height: 700 }, hasTouch: true }), p = await c.newPage();
    const want = x.want?.[name] ?? x.want; let is; try { is = await x.run(p, broken, name); } catch (e) { is = `bricht ab: ${e.message.split('\n')[0]}`; }
    if (JSON.stringify(is) !== JSON.stringify(want)) errors.push(`APD-149/${nr} ${name} · ${x.what}: ist ${JSON.stringify(is)}, soll ${JSON.stringify(want)}`);
    await c.close(); } } finally { await b.close(); }
  return errors;
}

// ---------- Gegenproben: ein Fehler in einer Kopie der Daten, [Nummer, die rot werden muss, Änderung] ----------
const fact = (d, n) => d.facts[n - 1], firstMeasured = (d, test) => d.facts.flatMap(f => f.measurements ?? []).find(test);
export const COUNTERCHECKS = {
  missing: ['SM-1', d => { d.facts.splice(11, 1); }],
  swapped: ['SM-1', d => { [d.facts[4], d.facts[5]] = [d.facts[5], d.facts[4]]; }],
  device: ['SM-2', d => { delete firstMeasured(d, m => m.device).device; }],
  unmarked: ['SM-2', d => { delete d.facts.find(f => f.notMeasured).notMeasured; }],
  source: ['SM-3', d => { fact(d, 13).sources = []; }],
  sourceText: ['SM-3', d => { fact(d, 23).sources.push({ file: 'arbeit/APD-67 Testfall-Liste.md', text: 'diesen Satz gibt es dort nicht' }); }],
  value: ['SM-4', d => { firstMeasured(d, m => m.evidence?.columns).evidence.columns = { sy: 9999 }; }],
  system: ['SM-4', d => { firstMeasured(d, m => m.evidence).system = 'Safari 1.0'; }],
  twice: ['SM-5', d => { const m = firstMeasured(d, m => m.model && m.value === undefined && !m.assumed); m.value = at(d.model, m.model); }],
  model: ['SM-5', d => { d.model.WISCH_SCHWELLE = 40; }],
  unused: ['SM-5', d => { d.model.NEU = 7; }],
  bean: ['SM-6', d => { fact(d, 14).beans = ['scrolanchor']; }],
  noCheck: ['SM-7', d => { delete fact(d, 26).checks; }],
  wrongCase: ['SM-7', d => { fact(d, 27).checks[0].case = 'APD-124/B-999'; }],
  comment: ['SM-7', d => { fact(d, 26).checks[0].case = 'Selbsttest des Safari-Modells ‚Klick nach dem Wischen‘'; }],   // steht nur in einem Kommentar
  notStarted: ['SM-7', d => { fact(d, 12).checks[0].run = 'ReiseLogBuch/tests/README.md'; }],
  noReason: ['SM-7', d => { d.facts.find(f => f.knowledgeOnly).knowledgeOnly = 'geht nicht'; }],
  recording: ['SM-8', d => { d.recordings.pop(); }],
  margins: ['SM-9', d => { d.margins = { 'iPhone hoch': { top: 62, bottom: 34, left: 0, right: 0 }, 'iPhone quer': { top: 0, bottom: 20, left: 0, right: 0 } }; }],
  skipped: ['SM-8', d => { d.recordings.at(-1).replayed = [{ ...d.recordings[0].replayed[0] }]; }],   // die Messung vom 13.12. nimmt ablauf-abspielen im Ordner aus
};

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const argv = process.argv.slice(2), browser = argv.includes('--browser') ? process.env.PRUEF_BROWSER || 'chromium' : null, broken = argv.includes('--gegenprobe') ? argv[argv.indexOf('--gegenprobe') + 1] : null;
  const load = () => JSON.parse(readFileSync(join(TESTS, 'safari-facts.json'), 'utf8')), run = name => { const d = load(); if (name) COUNTERCHECKS[name][1](d); return checkFacts(d); };
  let errors = [], done;
  if (broken && !COUNTERCHECKS[broken] && !(browser && PROBES[broken])) { console.error(`✗ safari-facts: Gegenprobe ‚${broken}‘ gibt es nicht (${[...Object.keys(COUNTERCHECKS), ...Object.keys(PROBES)].join(', ')})`); process.exit(2); }
  if (argv.includes('--gegenproben')) {
    for (const [name, [nr]] of Object.entries(COUNTERCHECKS)) if (!run(name).some(e => e.startsWith(`APD-149/${nr} `))) errors.push(`Gegenprobe ‚${name}‘ bleibt grün (${nr})`);
    if (browser) for (const nr of Object.keys(PROBES)) { const r = await checkBrowser(browser, nr, true); if (!r.length || r.some(e => /bricht ab|Vorbereitung/.test(e))) errors.push(`Gegenprobe ‚${nr}‘ ${r.length ? `ungültig: ${r[0]}` : `bleibt grün (${browser})`}`); }
    done = `${Object.keys(COUNTERCHECKS).length}${browser ? ` und ${Object.keys(PROBES).length} im Browser (${browser})` : ''} Gegenproben, alle rot`;
  } else {
    if (!broken || COUNTERCHECKS[broken]) errors.push(...run(broken));
    if (browser && !COUNTERCHECKS[broken]) errors.push(...await checkBrowser(browser, broken, !!broken));
    const d = load(), only = d.facts.filter(f => f.knowledgeOnly).length;
    done = `${d.facts.length} Erfahrungen (${d.facts.length - only} mit Prüfung, ${only} nur Wissen), ${d.recordings.length} Messungen${browser ? `, ${Object.keys(PROBES).length} Fälle in ${browser}` : ''}`;
  }
  if (errors.length) { console.error(errors.map(e => `✗ safari-facts: ${e}`).join('\n')); process.exitCode = 1; } else console.log(`✓ safari-facts: ${done}`);
}
