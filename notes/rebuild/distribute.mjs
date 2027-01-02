// AppDesign · notes/rebuild/distribute.mjs – verteilt Sätze, Quellen, Abweichungen und Vergleichsbilder auf die Steckbriefe (Umsetzungsplan Schritte 1.2 und 1.5, APD-149)
//   node notes/rebuild/distribute.mjs                schreibt notes/rebuild/distribution.json: jeder Eintrag genau einmal (owner), dazu weitere Beans (refs)
//   node notes/rebuild/distribute.mjs --check        Rückgabewert 1, wenn etwas fehlt, doppelt ist oder die Datei nicht zum Skript passt
//   node notes/rebuild/distribute.mjs --work <bean>  alles, was zu dieser Bean gehört und noch keinen Nachweis im Steckbrief hat (‚base‘ = Grundlage); --all auch das Erledigte
//   node notes/rebuild/distribute.mjs --move <Kennung> <bean>       ein Satz gehört zu einer anderen Bean (merkt distribution-moves.json)
//   node notes/rebuild/distribute.mjs --prove <Kennung> <bean> "<neuer Wortlaut>"   trägt den Nachweis in sentences-proof.json ein, wenn der Wortlaut im Steckbrief steht
//   node notes/rebuild/distribute.mjs --prove-heads <bean>          trägt die Nachweise für die Titelzeilen der Regeln ein (id und title im Steckbrief)
// Woher der Platz kommt (by): move = von Hand, name = der Satz nennt genau diese Bean, place = notes/rebuild/bestand.json, word = Stichwort bei mehreren möglichen Beans, before = wie der Satz davor.
import { closeSync, existsSync, openSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { newPath } from '../../tools/rename-paths.mjs';
import { checkSentences, storedSentences, translated } from '../../tools/sentences.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url)), U = `${root}notes/rebuild/`, read = p => readFileSync(p, 'utf8'), json = p => existsSync(p) ? JSON.parse(read(p)) : {};
const DOC = 'Designmodell.md', OUT = `${U}distribution.json`, MOVES = `${U}distribution-moves.json`, PROOF = `${U}sentences-proof.json`;
const beans = readdirSync(`${root}v6/beans`).sort(), frozen = json(`${U}eingefroren.json`), places = json(`${U}bestand.json`).bestand, sentences = translated(storedSentences()).filter(s => s.doc === DOC && !s.app);

// Dokumente und Bilder heißen in eingefroren.json wie zu Beginn des Umbaus (Schritt 1.6)
for (const q of Object.values(frozen.quellen)) q.in = q.in.map(newPath);
frozen.bilder = Object.fromEntries(Object.entries(frozen.bilder).map(([f, s]) => [newPath(f), s]));

// Stichworte je Bean: entscheiden nur, wo die Bestandsliste mehrere Beans nennt, und liefern sonst die Verweise
const WORDS = {
  alert: /Hinweisfenster|Meldung(?:en)?\b|\bAlert/, appearance: /Darstellung|Dunkelmodus|\bGlas\b|Transparenz/, application: /Versionskarte|neue Version|App-Start/, autosave: /automatisch (?:ge)?speicher|Zwischenstand|alle 10 Sekunden/i,
  backup: /Backup/, commands: /\bBefehl/, dateformatter: /Datumstext|Wochentag|JJJJ|TT\.MM|Uhrzeit/, datepicker: /Datumsfeld|Kalender-Icon/, decimal: /Betr[aä]g|Zahlenfeld|Tausenderpunkt|Nachkommastelle|Dezimal/,
  emojibar: /Smiley/, expansiontooltip: /[Gg]ekürzte[rn]? Titel|ganzer Titel/, field: /Eingabefeld|Feldtext|Textfeld|ⓧ|Rückgängig|Fehlermeldung am Feld/, guidedform: /Schritt für Schritt|geführte|Schrittkopf|Kasten \(Schritt\)|Übersicht der Schritte/i,
  highlight: /Berühr|\bgrau beim Antippen|Hervorhebung/, keyboardlayoutguide: /Tastatur/, largecontentviewer: /Großanzeige/, liveregion: /VoiceOver|\bAnsage|vorgelesen/, longpress: /[Ll]ange[sn]? [Dd]rück/, measure: /Messmodus|Messung(?:en)? senden/,
  menu: /\bMenü|Untermenü|Kontextmenü/, navigationbar: /Kopfzeile/, notice: /Hinweis-Kasten|Hinweis-Leiste|schwebende Karte/, pathmonitor: /[Oo]ffline/, presentation: /Sprechblase|\bAbfrage|Stapel/, quicklook: /Vorschau|PDF|\bDruck|HTML-Datei|Teilen/,
  recentlydeleted: /Zuletzt gelöscht/, scrollanchor: /oberster sichtbarer|Lage der Liste|Stelle der Liste/, scrollview: /Rollbereich|Nach oben|Ans Ende|Schnellroll|\brollt?\b|\bRollen/, searchfield: /[Ss]uchfeld|Suchzeile|Treffer|\bSuche\b/,
  segmentedcontrol: /Auswahl-Kapsel|Wischzeile|Verlauf und (?:kleine[mr]? )?Pfeil/, serviceworker: /Service Worker|sw\.js/, sheet: /\bFenster\b|Fenster-Kopfzeile|\bBlatt/, sidebarlist: /Kachel|Seitenleiste|Anzahl/, sourcehighlight: /[Qq]uelle.*(?:getönt|hervorgehoben)|getönt/,
  splitview: /Spalte|Wischen vom Rand|Zurück-Wischen|Seitenleiste (?:ein|aus)/, storage: /localStorage|gespeicherte Daten/, swipeactions: /Wischaktion/, textview: /mehrzeilig|Notizfeld/, validation: /Pflichtfeld|Pflichtangabe/,
};
// Quellen in der Reihenfolge von eingefroren.json (steht fest): Nummern → Bean mit dem Hauptort, dann Verweise. Von Hand zugeordnet nach Titel und Fundstelle.
// ‚@reiselogbuch‘ = Vorbild einer App, kein Teil von AppDesign: Bis die App ihren eigenen Ort hat, steht es in v6/base/sources.json mit "app"
const SOURCES = `0-9 base|7 base sidebarlist highlight|6 base commands|10 sheet|11 presentation sheet|12 field|13 datepicker|14 splitview|15 searchfield|16 navigationbar commands|17 sidebarlist splitview|18 menu longpress sidebarlist|19 menu|20-21 presentation|22 alert presentation
23 guidedform|24 emojibar segmentedcontrol|25-26 base|27 quicklook backup|28 backup|29 scrollview|30 base liveregion|31 base|32 menu commands|33 menu|34 menu datepicker|35 application|36 notice alert|37-38 application|39 storage application|40 appearance|41 quicklook
42-44 base @reiselogbuch|45-46 base keyboardlayoutguide|47-50 swipeactions|51-54 base|55 splitview|56 presentation sheet|57 presentation|58 commands menu|59 menu commands|60 sheet presentation|61 splitview|62 presentation sourcehighlight|63-67 base|68-72 recentlydeleted
73 largecontentviewer|74 highlight longpress|75 base keyboardlayoutguide|76-77 field keyboardlayoutguide|78-79 liveregion|80-81 highlight|82 longpress|83-88 appearance|89-90 segmentedcontrol|91-92 scrollview|93-94 field|95 largecontentviewer|96 pathmonitor|97 expansiontooltip|98 keyboardlayoutguide|99 field textview
100 validation field|101 field|102-103 application|104-107 serviceworker application|108-110 searchfield|111 navigationbar|112-114 splitview|115 decimal|116 field textview|117 dateformatter|118-119 notice|120-122 presentation menu|123 menu commands|124 sheet|125 menu commands|126 commands navigationbar
127-129 presentation sheet|130 presentation|131 sheet|132-133 presentation|134-135 commands|136-138 menu commands|139 commands menu|140 commands|141 navigationbar commands|142 commands menu|143 quicklook|144-146 quicklook|147-149 decimal|150-151 datepicker|152 dateformatter|153 textview|154 sheet|155 base appearance|156-157 splitview
158-159 keyboardlayoutguide|160 datepicker|161-162 swipeactions|163-164 presentation|165-169 base|170 base splitview|171 sheet appearance|172 base|173-174 base|175 notice|176 base|177-179 splitview|180 menu|181-183 base @reiselogbuch`;
// Abweichungen von Apple in der Reihenfolge der Tabelle in Abschnitt 16
const DEVIATIONS = ['base appearance sidebarlist', 'base', 'base', 'expansiontooltip largecontentviewer', 'scrollview navigationbar', 'field base', 'textview field', 'field', 'field', 'scrollview', 'searchfield sidebarlist', 'searchfield keyboardlayoutguide', 'swipeactions', 'swipeactions liveregion', 'presentation', 'base sidebarlist splitview', 'navigationbar base appearance',
  'appearance', 'longpress', 'decimal', 'sheet', 'menu', 'segmentedcontrol', 'scrollview', 'segmentedcontrol', 'application'];
// Regeln, deren Hauptort nicht dort liegt, wo die meisten ihrer Sätze sind: R-3.2 gilt für alles, was schwebt, nur Kapsel und Schnellroll-Griff gehören zu scrollview
const RULES = { 'R-3.2': 'base' };
// Vergleichsbilder: Dateiname ohne Nummer → Beans
const IMAGES = { 'einstellungen-01-hoch': 'splitview sidebarlist', 'einstellungen-02-quer': 'splitview sidebarlist', 'notizen-01-hoch': 'splitview sidebarlist', 'notizen-02-quer': 'splitview navigationbar', 'notizen-01-notiz-bearbeiten': 'navigationbar field', 'notizen-02-ordner-kontextmenue': 'menu longpress',
  'notizen-03-neue-notiz': 'navigationbar', 'notizen-04-notiz-menue': 'menu', 'notizen-05-notiz-ansehen': 'navigationbar scrollview', 'notizen-06-notizliste': 'sidebarlist', 'notizen-07-ordner': 'sidebarlist navigationbar', 'notizen-08-suche-leer': 'searchfield keyboardlayoutguide', 'notizen-09-suche-treffer': 'searchfield' };

// Spalte ‚Abschnitt‘ der Bean-Liste: 15.x → Beans, für die Verweise
const sections = {}; for (const [, id, row] of read(root + DOC).split('**Liste der AD-Beans**')[1].split('### 15.1 ')[0].matchAll(/^\| `([a-z]+)` \|(.+)\|$/gm)) for (const n of row.split(' | ').pop().split(';')[0].match(/15\.\d+/g) ?? []) (sections[n] ??= []).push(id);
const placeOf = part => { const k = /^(?:R-\d|G-\d)/.test(part) ? part : /^(15\.\d+) /.exec(part)?.[1] ?? (/^(\d+)\. /.test(part) ? `Abschnitt ${/^\d+/.exec(part)[0]}` : null); return k && places[k] ? { key: k, list: [places[k]].flat()[0].split(' · ') } : { key: null, list: [] }; };
const split = (text, extra = {}) => { const [owner, ...rest] = text.split(' '), app = rest.find(x => x.startsWith('@'))?.slice(1); return { owner, refs: rest.filter(x => !x.startsWith('@')), ...(app ? { app } : {}), ...extra }; };
// Name einer Bean im Satz: nur wenn ‚AD-Bean‘ oder create… davor steht oder der Name eindeutig ist (field, menu, alert sind auch gewöhnliche Wörter)
const PLAIN = new Set(['alert', 'field', 'menu', 'sheet', 'measure', 'highlight', 'storage', 'backup', 'notice', 'commands', 'application', 'presentation', 'decimal', 'validation', 'appearance']);
export const named = t => beans.filter(b => new RegExp(PLAIN.has(b) ? `AD-Beans? (?:\\w+,? (?:und )?)*${b}\\b|\\bAD\\.${b}\\b|\\bcreate${b}\\b|\\.ad-${b}\\b|\\b${b} \\(Bean\\)` : `\\b${b}\\b`, 'i').test(t));
const worded = t => beans.filter(b => WORDS[b]?.test(t));

export function distribute() {
  const moves = json(MOVES), out = { sentences: {}, rules: {}, sources: {}, deviations: {}, images: {} }, errors = []; let before = null, table = -1;
  for (const s of sentences) {
    const { key, list } = placeOf(s.part), able = list.filter(p => p.startsWith('bean:')).map(p => p.slice(5)).filter(b => beans.includes(b)), names = named(s.text), words = worded(s.text), place = list.join(' · ') || 'Kopf';
    const row = s.part.startsWith('15. ') ? /^([a-z]+) · /.exec(s.text)?.[1] : null; if (row && beans.includes(row)) table = row; else if (!s.part.startsWith('15. ')) table = -1;
    let owner, by, line = false;
    if (moves[s.id]) [owner, by] = [moves[s.id], 'move'];
    else if (table !== -1) [owner, by, line] = [table, 'name', true];                                   // Zeile der Bean-Liste, auch ihre langen Zellen
    else if (s.part.startsWith('16. ')) { const n = deviationRow(s); [owner, by] = n === null ? ['base', 'place'] : [DEVIATIONS[n].split(' ')[0], 'name']; }
    else if (list[0] === 'safari' || !able.length && names.length !== 1) [owner, by] = ['base', 'place'];
    else if (names.length === 1 && (!able.length || able.includes(names[0]) || !PLAIN.has(names[0]))) [owner, by] = [names[0], 'name'];
    else if (list[0]?.startsWith('port:') && able.length === 1) [owner, by] = words.includes(able[0]) || /Bericht/.test(s.text) ? [able[0], 'word'] : ['base', 'place'];   // Abgleich: gehört zum Anschluss sync, nur der Bericht zu backup
    else if (able.length === 1) [owner, by] = [able[0], 'place'];
    else { const hit = able.filter(b => names.includes(b) || words.includes(b)); if (hit.length === 1) [owner, by] = [hit[0], 'word']; else if (before?.key === key && able.includes(before.owner)) [owner, by] = [hit.includes(before.owner) || !hit.length ? before.owner : hit[0], 'before']; else [owner, by] = [hit[0] ?? able[0], hit.length ? 'word' : 'place']; }
    before = { key, owner };
    if (owner !== 'base' && !beans.includes(owner)) errors.push(`Satz ${s.id}: Bean ‚${owner}‘ gibt es nicht`);
    out.sentences[s.id] = { owner, by, ...(line ? { list: true } : {}), ...(owner === 'base' ? { place } : {}), refs: [...new Set([...names, ...able, ...(sections[/^15\.\d+/.exec(s.part)?.[0]] ?? []), ...words])].filter(b => b !== owner).slice(0, 5) };
  }
  // Regeln: Hauptort ist, wo die meisten ihrer Sätze liegen; bei Gleichstand der erste Platz der Bestandsliste
  for (const id of Object.keys(places).filter(k => /^(?:R-\d|G-\d)/.test(k))) {
    const mine = sentences.filter(s => s.part === id).map(s => out.sentences[s.id].owner), first = placeOf(id).list.map(p => p.startsWith('bean:') ? p.slice(5) : 'base'), count = b => mine.filter(x => x === b).length;
    const all = [...new Set([...first, ...mine])].sort((a, b) => (b === RULES[id]) - (a === RULES[id]) || count(b) - count(a) || (first.indexOf(a) + 99) % 99 - (first.indexOf(b) + 99) % 99); out.rules[id] = { owner: all[0], refs: all.slice(1) };
    if (!mine.length) errors.push(`Regel ${id}: kein Satz`);
  }
  const urls = Object.keys(frozen.quellen); for (const part of SOURCES.split(/[|\n]/)) { const [range, ...who] = part.split(' '), [a, b = a] = range.split('-').map(Number); for (let i = a; i <= b; i++) { if (out.sources[urls[i]] && b > a) errors.push(`Quelle ${i} doppelt`); out.sources[urls[i]] = split(who.join(' '), { title: frozen.quellen[urls[i]].titel, in: frozen.quellen[urls[i]].in }); } }
  deviations.forEach((t, i) => { out.deviations[`Abweichung ${i + 1}`] = split(DEVIATIONS[i] ?? '?', { text: t.split(' | ')[0] }); });
  for (const f of Object.keys(frozen.bilder)) out.images[f] = split(IMAGES[f.split('/').pop().replace('.png', '')] ?? '?');
  if (deviations.length !== DEVIATIONS.length) errors.push(`${deviations.length} Abweichungen, zugeordnet ${DEVIATIONS.length}`);
  for (const [k, n] of [['sentences', sentences.length], ['sources', urls.length], ['deviations', deviations.length], ['images', Object.keys(frozen.bilder).length]]) if (Object.keys(out[k]).length !== n) errors.push(`${k}: ${Object.keys(out[k]).length} zugeordnet, ${n} gibt es`);
  for (const [k, o] of Object.entries(out)) for (const [id, e] of Object.entries(o)) for (const b of [e.owner, ...e.refs]) if (b !== 'base' && !beans.includes(b)) errors.push(`${k} ${id}: ‚${b}‘ gibt es nicht`);
  return { ...out, errors };
}
const plain = t => t.replace(/\*\*|`/g, '').replace(/\s+/g, ' ').trim(), doc = read(root + DOC);
const deviations = [...doc.slice(doc.indexOf('**Bewusste Abweichungen**'), doc.indexOf('## 17. Regelkatalog')).matchAll(/^\| (?!Was |---)(.+)\|$/gm)].map(m => plain(m[1]));
function deviationRow(s) { const t = plain(s.text), cells = t.split(' · '), i = deviations.findIndex(d => d.includes(t) || cells.length > 1 && cells.filter(c => c.length > 2).length && cells.every(c => d.includes(c)) ); return i < 0 ? null : i; }

// Gruppen für die nächsten Agenten: etwa gleich viel Material, Beans mit vielen Bezügen beieinander
const GROUPS = [
  ['field', 'textview', 'decimal', 'datepicker', 'dateformatter', 'validation', 'autosave', 'keyboardlayoutguide'],
  ['searchfield', 'navigationbar', 'commands', 'expansiontooltip', 'largecontentviewer', 'highlight', 'longpress'],
  ['sidebarlist', 'splitview', 'scrollanchor', 'swipeactions', 'recentlydeleted'],
  ['menu', 'presentation', 'alert', 'sheet', 'sourcehighlight', 'notice', 'liveregion'],
  ['scrollview', 'measure', 'emojibar', 'segmentedcontrol', 'guidedform', 'appearance'],
  ['backup', 'storage', 'quicklook', 'application', 'serviceworker', 'pathmonitor'],
];
function withGroups(d) {
  const text = new Map(sentences.map(s => [s.id, s.text.length])), size = b => Object.entries(d.sentences).filter(([, e]) => e.owner === b).reduce((n, [id]) => n + text.get(id), 0), count = (k, b) => Object.values(d[k]).filter(e => e.owner === b).length;
  const load = b => size(b) + 350 * count('sources', b) + 200 * count('deviations', b) + 200 * count('images', b) + 400, all = GROUPS.flat(), errors = [...d.errors];
  if (all.length !== beans.length || beans.some(b => !all.includes(b))) errors.push('Gruppen: nicht jede Bean genau einmal');
  const groups = GROUPS.map((g, i) => ({ group: i + 1, beans: g, load: g.reduce((n, b) => n + load(b), 0), sentences: g.reduce((n, b) => n + count('sentences', b), 0), sources: g.reduce((n, b) => n + count('sources', b), 0) }));
  return { result: { about: 'Erzeugt von notes/rebuild/distribute.mjs, nicht von Hand ändern. owner = Hauptort, genau einer (base = Grundlage), refs = weitere Beans. load = Zeichen der Sätze und Zuschlag je Quelle, Abweichung und Bild.', groups, sentences: d.sentences, rules: d.rules, sources: d.sources, deviations: d.deviations, images: d.images }, errors };
}
const print = r => { const l = o => Object.entries(o).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n'); return `{\n"about": ${JSON.stringify(r.about)},\n"groups": [\n${r.groups.map(g => `  ${JSON.stringify(g)}`).join(',\n')}\n],\n${['sentences', 'rules', 'sources', 'deviations', 'images'].map(k => `"${k}": {\n${l(r[k])}\n}`).join(',\n')}\n}\n`; };

// Mehrere Agenten schreiben in dieselbe Datei: lesen, ändern und schreiben unter einer Sperrdatei
function update(file, change) {
  const lock = `${file}.lock`; let fd; for (let i = 0; fd === undefined; i++) try { fd = openSync(lock, 'wx'); } catch { if (i > 200) throw new Error(`${lock} ist seit 10 Sekunden gesperrt`); Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 50); }
  try { const v = json(file); change(v); writeFileSync(file, `${JSON.stringify(v, null, 1)}\n`); } finally { closeSync(fd); unlinkSync(lock); }
}
// Titelzeilen ohne eigene Aussage: Nummer mit Titel, Prüfung und Abschnitt einer Regel, ‚Technisch AD-Bean …‘, Titel und Datum einer Abweichung. { as } steht so im Steckbrief, { error } nennt, was dort fehlt
export function headProof(s, brief) {
  const cells = s.text.split(' · ').map(c => c.trim()), rule = (brief.rules ?? []).find(r => r?.id === s.part && r.text), number = c => /^(?:–|[\d., ]+|[RG]-[\d., RG-]+)$/.test(c);
  if (/^[RG]-/.test(s.part) && (cells[0] === s.part || cells.every(number))) {
    if (!rule) return { error: `${s.part}: im Steckbrief fehlt die Regel mit Wortlaut` };
    const lost = cells.filter(c => !number(c) && !words(`${rule.title ?? ''} ${rule.text} ${rule.check ?? ''}`).includes(words(c))); return lost.length ? { error: `${s.part}: title oder check fehlt ‚${lost.join('‘, ‚')}‘` } : { as: `"id": "${s.part}"` };
  }
  if (new RegExp(`^Technisch (?:die )?AD-Bean ${brief.id}(?: \\(15\\))?\\.$`).test(s.text)) return { as: `"id": "${brief.id}", "title": "${brief.title}"` };
  const day = cells.map(c => /^(\d\d)\.(\d\d)\.(\d{4})$/.exec(c)).find(Boolean), d = s.part.startsWith('16. ') && (brief.deviations ?? []).find(d => words(d.text) === words(cells[0]));
  return d ? day && d.decided !== `${day[3]}-${day[2]}-${day[1]}` ? { error: `Abweichung ‚${d.text.slice(0, 40)}‘: decided passt nicht zu ${day[0]}` } : { as: `"text": "${d.text}"` } : null;
}
const words = t => (t.match(/[\p{L}\p{N}]+/gu) ?? []).join(' '), briefFile = b => b === 'base' ? 'v6/base/sources.json' : `v6/beans/${b}/bean.json`;
let proven = null;
export function work(bean, all = false) {
  const d = json(OUT), { moved } = proven ??= checkSentences(), mine = sentences.filter(s => d.sentences[s.id]?.owner === bean), open = mine.filter(s => (all || !moved.has(s.id)) && !d.sentences[s.id].list), row = mine.filter(s => d.sentences[s.id].list), of = k => Object.entries(d[k]).filter(([, e]) => e.owner === bean), brief = json(root + briefFile(bean));
  const have = new Set((brief.sources ?? []).map(s => s.url)), deviating = Object.keys(d.deviations);
  return { mine: mine.filter(s => !row.includes(s)), open, row, rules: of('rules'), sources: of('sources').filter(([u]) => all || !have.has(u)), deviations: of('deviations').filter(([, e]) => all || !(brief.deviations ?? []).some(v => words(v.text) === words(e.text))).map(([k]) => [k, deviations[deviating.indexOf(k)]]), images: of('images').map(([f]) => f), refs: Object.entries(d.sources).filter(([, e]) => e.refs.includes(bean)), bare: (brief.rules ?? []).filter(r => typeof r === 'string' && /^[RG]-[\d.]+$/.test(r)).map(id => [id, d.rules[id]?.owner, sentences.some(s => s.part === id && d.sentences[s.id].owner === bean)]) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const argv = process.argv.slice(2), arg = n => argv[argv.indexOf(n) + 1], die = t => { console.error(`✗ Verteilung: ${t}`); process.exit(1); };
  if (argv.includes('--move')) { const [id, b] = argv.slice(argv.indexOf('--move') + 1); if (!sentences.some(s => s.id === id)) die(`Satz ${id} gibt es nicht`); if (b !== 'base' && !beans.includes(b)) die(`Bean ‚${b}‘ gibt es nicht`); update(MOVES, v => { v[id] = b; }); }
  if (argv.includes('--prove') || argv.includes('--prove-heads')) {
    const add = (id, b, as) => { const f = briefFile(b); if (b !== 'base' && !beans.includes(b) || !sentences.some(s => s.id === id)) die(`Satz ${id} oder Bean ‚${b}‘ gibt es nicht`); if (words(as).split(' ').length < 3 || !words(read(root + f)).includes(words(as))) return `${id}: ‚${as.slice(0, 60)}‘ steht nicht in ${f}`; update(PROOF, v => { v[id] = { to: f, as }; }); return ''; };
    if (argv.includes('--prove')) { const e = add(...argv.slice(argv.indexOf('--prove') + 1)); if (e) die(e); console.log('✓ Nachweis eingetragen'); }
    else { const b = arg('--prove-heads'), { open } = work(b), done = [], left = [], brief = json(root + briefFile(b)); for (const s of open) { const h = headProof(s, brief); if (!h) continue; const e = h.error ?? add(s.id, b, h.as); (e ? left : done).push(e || s.id); } console.log(`✓ ${done.length} Titelzeilen nachgewiesen${left.length ? `\n${left.map(l => `  offen: ${l}`).join('\n')}` : ''}`); }
    process.exit(0);
  }
  if (argv.includes('--work')) {
    const b = arg('--work'); if (b !== 'base' && !beans.includes(b)) die(`Bean ‚${b}‘ gibt es nicht`);
    const w = work(b, argv.includes('--all')), d = json(OUT); let part = '';
    console.log(`# ${b}: ${w.open.length} von ${w.mine.length} Sätzen ${argv.includes('--all') ? '' : 'noch ohne Nachweis'}`);
    for (const s of w.open) { if (s.part !== part) console.log(`\n## ${part = s.part}`); const e = d.sentences[s.id]; console.log(`${s.id} ${s.text}${e.refs.length ? `  → auch ${e.refs.join(', ')}` : ''}`); }
    if (w.row.length) console.log(`\n## Ihre Zeile in der Bean-Liste (Inhalt mit dem Steckbrief vergleichen, kein Nachweis: Die Liste entsteht später aus den Steckbriefen)\n${w.row.map(s => s.text).join(' ')}`);
    if (w.bare.length) console.log(`\n## Regelnummern ohne Wortlaut\n${w.bare.map(([id, o, own]) => own ? `${id}: Sätze oben, als { "id": "${id}", "title": …, "text": … } eintragen` : `{ "id": "${id}", "see": "${o}" }`).join('\n')}`);
    if (w.deviations.length) console.log(`\n## Abweichungen (Was | Messwert | Grund | Entschieden)\n${w.deviations.map(([k, t]) => `${k}: ${t}`).join('\n')}`);
    if (w.sources.length) console.log(`\n## Quellen noch ohne Eintrag\n${w.sources.map(([u, e]) => `${e.title || '(ohne Titel)'} ${u}\n   in: ${e.in.join(' · ')}`).join('\n')}`);
    if (w.refs.length) console.log(`\n## Quellen anderer Beans, die sie auch betreffen (nicht eintragen)\n${w.refs.map(([u, e]) => `${e.owner}: ${e.title || u}`).join('\n')}`);
    if (w.images.length) console.log(`\n## Vergleichsbilder\n${w.images.join('\n')}`);
    process.exit(0);
  }
  const { result, errors } = withGroups(distribute()), text = print(result);
  if (argv.includes('--check')) { if (!existsSync(OUT) || read(OUT) !== text) errors.push('distribution.json passt nicht zum Skript – node notes/rebuild/distribute.mjs'); } else if (!errors.length) writeFileSync(OUT, text);
  if (errors.length) die(errors.join('\n✗ Verteilung: '));
  const by = {}; for (const e of Object.values(result.sentences)) by[e.by] = (by[e.by] ?? 0) + 1;
  console.log(`✓ Verteilung: ${sentences.length} Sätze (${Object.entries(by).map(([k, v]) => `${v} ${k}`).join(', ')}), ${Object.keys(result.rules).length} Regeln, ${Object.keys(result.sources).length} Quellen, ${Object.keys(result.deviations).length} Abweichungen, ${Object.keys(result.images).length} Bilder, jeder Eintrag genau einmal`);
  if (!argv.includes('--check')) { for (const g of result.groups) console.log(`  Gruppe ${g.group}: ${g.load} (${g.sentences} Sätze, ${g.sources} Quellen) ${g.beans.map(b => `${b} ${Object.values(result.sentences).filter(e => e.owner === b).length}`).join(', ')}`); console.log(`  Grundlage: ${Object.values(result.sentences).filter(e => e.owner === 'base').length} Sätze`); }
}
