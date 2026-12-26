// AppDesign · werkzeug/catalog-pages.mjs – Daten der Seiten ‚Regeln‘, ‚Quellen‘ und ‚Dokumente‘ im Bean-Katalog und der Vergleichsbilder auf den Bean-Seiten
// (Zentralkern-Architektur 13.1, 13.4 und 21.3, Umsetzungsplan Schritt 1.2, APD-149). Nichts davon wird von Hand gepflegt.
//   node werkzeug/catalog-pages.mjs           schreibt page-index.js, page-rules.js, page-sources.js und page-documents.js in den Katalog
//   node werkzeug/catalog-pages.mjs --check   Rückgabewert 1, wenn eine Datei nicht mehr passt oder eine Quelle unvollständig ist (läuft in doku-regeln, tests/doku.mjs checkKatalog)
//   --root <Ordner>                           anderer Hauptordner (Prüfung tests/catalog-pages.mjs)
// Quellen: Steckbriefe der Beans (Regeln, Vorbilder, Abweichungen), Regelkatalog der Designrichtlinie (Reihenfolge, Themen und die Regeln der Grundlage), Quellen der Grundlage,
// Verteilung (welche Beans eine Quelle, eine Abweichung oder ein Bild noch benutzen), Tabelle der Vergleichsbilder, Tabelle 21.3 des Konzepts und die Kopfzeile jedes Dokuments.
// page-index.js lädt der Katalog immer (Anzahlen, Bilder, Beans ohne eigene Seite), die drei anderen erst, wenn ihre Seite offen ist.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Alle Pfade stehen nur hier: Schritt 1.6 benennt Ordner und Dokumente um
const PATHS = {
  beans: 'v6/beans', base: 'v6/base/sources.json', out: 'katalog', images: 'apple-referenz', distribution: 'arbeit/umbau/distribution.json', apps: 'werkzeug/apps.json',
  rules: 'README - Designrichtlinie allgemein.md', concept: 'README - Zentralkern-Architektur.md',
};
// Dokumente in der Reihenfolge der Seite: [Datei, Anfang ihrer Zeile in Tabelle 21.3 bzw. 13.4 | null, eigener Zweck | nichts]. Ohne Zeile gilt der erste Satz des Dokuments.
const DOCS = [
  [PATHS.concept, 'wie das Framework aufgebaut ist'], ['arbeit/umbau/Umsetzungsplan.md'], ['arbeit/umbau/Bestand.md', null, 'Was beim Umbau auf AppDesign 6 schon umgezogen ist und was noch fehlt.'],
  [PATHS.rules, 'Regeln zum Zusammenspiel'], ['README - Zusammenarbeit allgemein.md', 'Regeln für die Arbeit mit Claude'], ['README.md'],
  ['CLAUDE.md', null, 'Was Claude zu Beginn jeder Sitzung liest, dazu Technik und Arbeitsumgebung.'],
  ['UEBERGABE.md', 'Stand der letzten Sitzung'], ['BACKLOG.md', 'offene Themen'], ['CHANGELOG.md', 'was sich wann geändert hat'],
  ['README - Designrichtlinie allgemein Versionsgeschichte.md'], ['README - Zusammenarbeit Versionsgeschichte.md'], ['CLAUDE Versionsgeschichte.md'],
  ['VERLAUF.md', 'deine Wünsche der ersten Wochen'], ['ZUORDNUNG.md', 'was alte Nummern bedeuten'], ['tests/README.md', 'wie eine Prüfung arbeitet'], ['v6/README.md'],
  [`${PATHS.images}/README.md`, null, 'Bildschirmfotos aus Apple-Apps als Vorbild, mit dem, was daraus übernommen ist.'],
  ['arbeit/', 'Vergleiche, Muster, Messungen'], ['fassung/', 'wie eine frühere Version aussah'],
];
const FOLDERS = { 'arbeit/': 'Arbeitsdokumente', 'fassung/': 'Feste Fassungen' };
const APP_DOCS = [['PROMPT.md', 'was eine App tut'], ['BACKLOG.md', 'offene Themen'], ['CHANGELOG.md', 'was sich wann geändert hat']];   // je App aus apps.json
const PRIVATE = [['ReiseLogBuch-Import', 'wie alte Reisetagebücher'], ['Kompendien', 'Fachbücher']];   // private Repos: nur Name und Link, kein Inhalt
const IN_CATALOG = ['was eine Bean kann', 'alle Regeln auf einen Blick'];   // Zeilen aus 21.3, die der Katalog selbst beantwortet
const GITHUB = 'https://github.com/g811141a', FILES = ['page-index.js', 'page-rules.js', 'page-sources.js', 'page-documents.js'];

const plain = t => t.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\*\*|`/g, '').replace(/(?<=\s)\*(\p{L}[^*]*)\*(?!\p{L})/gu, '$1').replace(/\\\|/g, '|').replace(/\s+/g, ' ').trim();
const PLACE = { base: 'Grundlage', inner: 'Innere Teile' };   // Überschriften auf ‚Quellen‘, wenn es keinen Bereich gibt
const upper = t => /^(?:iP|x |[\w-]+\.m?js)/.test(t) ? t : t[0].toUpperCase() + t.slice(1), german = d => d.split('-').reverse().join('.'), unique = list => [...new Set(list)];
// Sichtbar heißt es ‚Schaltfläche‘ (R-10.9). Die Tabelle der Vergleichsbilder ist älter als die Regel und nennt außerdem zwei Schaltflächen nach ihrem Icon
const OLD_WORD = 'Kn' + 'opf', renamed = t => t.replace(new RegExp(`((?:\\p{L}+er )*)((?:\\p{L}+-)?)${OLD_WORD}(?!\\p{L})`, 'gu'), (_, adjectives, start) => `${adjectives.replace(/er /g, 'e ')}${start}Schaltfläche`)
  .replace(new RegExp(OLD_WORD.replace('o', 'ö') + 'e(?!\\p{L})', 'gu'), 'Schaltflächen');
const readable = t => renamed(plain(t)).replace(/\bellipsis\b/g, 'Mehr').replace(/\bshare\b/g, 'Teilen');
const cells = line => line.replace(/^\||\|\s*$/g, '').split(/(?<!\\)\|/).map(c => c.trim());
const section = (text, start, end) => { const a = text.indexOf(start), b = text.indexOf(end, a + start.length); return a < 0 ? '' : text.slice(a, b < 0 ? undefined : b); };

export function build(root) {
  const errors = [], read = f => readFileSync(`${root}/${f}`, 'utf8'), json = f => JSON.parse(read(f));
  const ids = readdirSync(`${root}/${PATHS.beans}`).sort(), beans = Object.fromEntries(ids.map(id => [id, json(`${PATHS.beans}/${id}/bean.json`)])), base = json(PATHS.base), spread = json(PATHS.distribution);
  const apps = json(PATHS.apps), pages = new Set(readdirSync(`${root}/${PATHS.out}`).filter(f => /^[a-z]+\.js$/.test(f)).map(f => f.slice(0, -3)));
  // Bezug auf Beans: der Hauptort zuerst; ‚base‘ ist die Grundlage und hat keine Seite
  const refs = (list, what) => unique(list).filter(id => { if (id !== 'base' && !beans[id]) errors.push(`${what}: Bean ‚${id}‘ gibt es nicht`); return id !== 'base'; });

  // ---------- Regeln ----------
  const guide = section(read(PATHS.rules), '\n## 17. Regelkatalog', '\n### Zuordnung alt'), catalog = [], topics = [];
  for (const line of guide.split('\n')) {
    const topic = /^### (?:\d+\. )?(.+)$/.exec(line)?.[1]; if (topic) topics.push(topic);
    if (/^\| (?:R-\d+\.\d+|G-\d+) \|/.test(line)) catalog.push([topics.length - 1, cells(line)]);
  }
  if (!catalog.length) errors.push(`${PATHS.rules}: Regelkatalog nicht gefunden`);
  const known = new Set(catalog.map(([, c]) => c[0]));
  for (const id of ids) for (const r of beans[id].rules ?? []) {
    const nr = r.id; if (!nr) continue;
    if (!known.has(nr)) errors.push(`${id}: Regel ${nr} steht nicht im Regelkatalog`);
    if (r.see && !beans[r.see] && r.see !== 'base') errors.push(`${id}: Regel ${nr} verweist auf die Bean ‚${r.see}‘, die es nicht gibt`);
  }
  const rules = catalog.map(([topic, [id, text, third, fourth, ...rest]]) => {
    const owners = ids.filter(b => beans[b].rules?.some(r => r.id === id && r.text)), followers = ids.filter(b => beans[b].rules?.some(r => r.id === id && r.see));
    const own = owners.map(b => beans[b].rules.find(r => r.id === id && r.text)), device = rest.length ? plain(fourth) : '–', bold = /^\*\*(.+?):?\*\*/.exec(text)?.[1];
    // G-Regeln haben in der Tabelle keinen Titel: der Text bis zum ersten Doppelpunkt, Komma, Strich oder zur Klammer
    const title = plain(own.length === 1 && own[0].title || bold || plain(text).split(/:|,|–| \(/)[0]).replace(/:$/, '');
    const short = t => { const p = plain(t); return p === title ? '' : p.startsWith(`${title}: `) ? upper(p.slice(title.length + 2)) : upper(p); };
    const ownChecks = unique(own.map(r => r.check).filter(Boolean).map(plain)).filter((c, i, all) => !all.some(o => o !== c && o.includes(c))), tableCheck = rest.length ? plain(third) + (device === '–' ? '' : ` · am Gerät: ${device}`) : plain(fourth);
    const rule = { id, topic, title, text: own.length > 1 ? owners.map((b, i) => [b, short(own[i].text)]) : short(own[0]?.text ?? text), check: ownChecks.join(' · ') || tableCheck, beans: refs([...owners, ...followers], id) };
    if (!own.length) rule.base = 1;
    for (const f of ['title', 'check']) if (!rule[f]) errors.push(`Regel ${id}: ${f === 'title' ? 'Titel' : 'Prüfung'} fehlt`);
    return rule;
  });
  for (const id of known) if (catalog.filter(([, c]) => c[0] === id).length > 1) errors.push(`Regel ${id} steht zweimal im Regelkatalog`);

  // ---------- Quellen und Abweichungen ----------
  const spreadOf = (list, find) => { const e = Object.entries(list).find(find)?.[1]; return e ? [e.owner, ...e.refs] : []; }, places = [['base', base], ...ids.map(id => [id, beans[id]])];
  const day = (d, what) => { if (d && !/^\d{4}-\d\d-\d\d$/.test(d)) errors.push(`${what}: Datum ‚${d}‘ heißt nicht JJJJ-MM-TT`); return d ? german(d) : ''; };
  const sources = places.flatMap(([place, b]) => (b.sources ?? []).map(s => {
    if (!/^https:\/\//.test(s.url ?? '') || !s.title || !s.text) errors.push(`${place}: Quelle ‚${s.title ?? s.url}‘ ohne Titel, Link oder Zusammenfassung`);
    const app = s.app && apps.find(a => a.name === s.app); if (s.app && !app) errors.push(`${place}: Quelle ‚${s.title}‘ gehört zur App ‚${s.app}‘, die es nicht gibt`);
    return { title: s.title, url: s.url, text: renamed(s.text), checked: day(s.checked, s.title), group: app ? app.titel : place === 'base' ? PLACE.base : beans[place].area || PLACE.inner, beans: refs([place, ...spreadOf(spread.sources, ([url]) => url === s.url)], s.title) };
  }));
  for (const s of sources) if (sources.filter(x => x.url === s.url).length > 1) errors.push(`Quelle ${s.url} steht zweimal da`);
  const deviations = places.flatMap(([place, b]) => (b.deviations ?? []).map(d => {
    if (!d.text || !d.why || !d.decided) errors.push(`${place}: Abweichung ‚${d.text}‘ ohne Grund oder Datum`);
    return { text: d.text, why: upper(d.why), decided: day(d.decided, d.text), beans: refs([place, ...spreadOf(spread.deviations, ([, x]) => x.text === d.text)], d.text) };
  }));

  // ---------- Vergleichsbilder ----------
  const pictures = []; let before = '';
  for (const [, file, shown, learned] of read(`${PATHS.images}/README.md`).matchAll(/^\| \d+ \| \[[^\]]+\]\(([^)]+)\) \| (.+?) \| (.+) \|$/gm)) {
    const [device, app] = file.split('/'), same = /^Dasselbe (\w+)$/.exec(shown)?.[1], shows = readable(same ? before.replace(/(?<!\p{L})(?:hoch|quer)(?!\p{L})/u, same) : shown), name = `${upper(app)} am ${{ ipad: 'iPad', iphone: 'iPhone' }[device] ?? device}`; before = shown;
    const place = Object.entries(spread.images).find(([f]) => f.slice(f.indexOf('/') + 1) === file)?.[1];
    if (!existsSync(`${root}/${PATHS.images}/${file}`)) { errors.push(`Vergleichsbild ${file} fehlt`); continue; }
    if (!place) errors.push(`Vergleichsbild ${file} ist keiner Bean zugeordnet`);
    const png = readFileSync(`${root}/${PATHS.images}/${file}`);   // Breite und Höhe stehen im Kopf der PNG-Datei
    pictures.push({ file, alt: shows.startsWith(`${upper(app)} `) ? shows.replace(upper(app), name) : `${name}: ${shows}`, learned: readable(learned), width: png.readUInt32BE(16), height: png.readUInt32BE(20), beans: refs(place ? [place.owner, ...place.refs] : [], file) });
  }
  const files = readdirSync(`${root}/${PATHS.images}`, { recursive: true }).filter(f => /\.(png|jpe?g|webp)$/.test(f));
  for (const f of files) if (!pictures.some(p => p.file === f)) errors.push(`Vergleichsbild ${f} steht nicht in ${PATHS.images}/README.md`);
  for (const f of Object.keys(spread.images)) if (!files.includes(f.slice(f.indexOf('/') + 1))) errors.push(`Vergleichsbild ${f} aus der Verteilung gibt es nicht`);

  // ---------- Dokumente ----------
  const concept = read(PATHS.concept), table = t => t.split('\n').filter(l => /^\| (?!---|Du suchst|Dokument )/.test(l)).map(cells);
  const rows = table(section(concept, '\n### 21.3 ', '\n### ')), online = table(section(section(concept, '\n### 13.4 ', '\n### '), '**Wo die Dokumente liegen:**', '\n**Reihenfolge')), used = new Set(IN_CATALOG);
  if (!rows.length) errors.push(`${PATHS.concept}: Tabelle in 21.3 nicht gefunden`);
  const purpose = start => { const row = [...rows, ...online].find(r => plain(r[0]).startsWith(start)); used.add(start); if (!row) errors.push(`${PATHS.concept}: Zeile ‚${start} …‘ fehlt in 21.3 bzw. 13.4`); return row ? `${upper(plain(row[0]))}.` : ''; };
  const link = (repo, file) => `${GITHUB}/${repo}${file ? `/${file.endsWith('/') ? 'tree' : 'blob'}/main/${file.replace(/\/$/, '').split('/').map(encodeURIComponent).join('/')}` : ''}`;
  const firstSentence = t => plain(t.split('\n\n').find(p => /^[\p{L}‚]/u.test(p)) ?? '').replace(/ \([^)]*\.md\)/, '').split(/(?<=[^0-9][.;]) /)[0].replace(/;$/, '.');
  const documents = DOCS.map(([file, start, own]) => {
    if (!existsSync(`${root}/${file}`)) { errors.push(`Dokument ${file} gibt es nicht mehr`); return null; }
    if (file.endsWith('/')) return { group: 'AppDesign', title: FOLDERS[file], file, text: purpose(start), href: link('AppDesign', file) };
    const text = read(file), [, version, date] = /^\*\*Version (\d+\.\d+\.\d+)\*\* · Stand (\d\d\.\d\d\.\d{4})/m.exec(text) ?? [];
    // ohne Versionszeile gilt die neueste Version der Liste; ein Stand allein ändert sich mit jeder Sitzung und steht deshalb nicht da
    const newest = version ? [] : /^(?:## |\| )(\d+\.\d+\.\d+)(?: – | \| )(\d\d\.\d\d\.\d{4})/m.exec(text) ?? [];
    const doc = { group: 'AppDesign', title: plain(/^# (.+)$/m.exec(text)?.[1] ?? file), file, text: start ? purpose(start) : own ?? firstSentence(text), href: link('AppDesign', file) };
    if (version ?? newest[1]) Object.assign(doc, { version: version ?? newest[1], date: date ?? newest[2] });
    if (!doc.text) errors.push(`Dokument ${file}: kein Zweck gefunden`);
    return doc;
  }).filter(Boolean);
  for (const app of apps) documents.push(...APP_DOCS.map(([file, start]) => ({ group: app.titel, title: file, text: purpose(start), href: link(app.repo, file) })));
  documents.push(...PRIVATE.map(([repo, start]) => ({ group: 'Privat, öffnet sich nur mit Anmeldung', title: repo, text: purpose(start), href: link(repo) })));
  for (const r of rows) if (![...used].some(s => plain(r[0]).startsWith(s))) errors.push(`${PATHS.concept} 21.3: Zeile ‚${plain(r[0])}‘ hat auf der Seite ‚Dokumente‘ keinen Platz`);
  for (const dir of ['', 'tests/', 'v6/', `${PATHS.images}/`, 'arbeit/umbau/']) for (const f of readdirSync(`${root}/${dir}`).filter(f => f.endsWith('.md'))) if (!DOCS.some(([d]) => d === dir + f)) errors.push(`Dokument ${dir}${f} fehlt auf der Seite ‚Dokumente‘ (DOCS in werkzeug/catalog-pages.mjs)`);

  // ---------- Dateien ----------
  // Beans ohne Katalogdatei bekommen eine kurze Seite: Name, Vergleichsbilder und Regeln
  const parts = Object.fromEntries(ids.filter(id => !pages.has(id)).map(id => [id, { name: beans[id].title, rules: rules.filter(r => r.beans.includes(id)).map(r => [r.id, r.title]) }]));
  const lines = list => `[\n${list.map(x => '  ' + JSON.stringify(x)).join(',\n')}\n]`, head = what => `// ${what} – erzeugt von werkzeug/catalog-pages.mjs, nicht von Hand ändern\n`;
  const counts = { rules: rules.length, sources: sources.length, deviations: deviations.length, documents: documents.length };
  const text = {
    'page-index.js': `${head('Bean-Katalog: Anzahlen, Vergleichsbilder und Beans ohne eigene Seite')}const PAGE_COUNTS = ${JSON.stringify(counts)};\nconst PARTS = ${JSON.stringify(parts)};\nconst PICTURE_FOLDER = '../${PATHS.images}/';\nconst PICTURES = ${lines(pictures)};\n`,
    'page-rules.js': `${head('Bean-Katalog: Seite ‚Regeln‘')}catalogPage('rules', { topics: ${JSON.stringify(topics)}, rules: ${lines(rules)} });\n`,
    'page-sources.js': `${head('Bean-Katalog: Seite ‚Quellen‘')}catalogPage('sources', { sources: ${lines(sources)}, deviations: ${lines(deviations)} });\n`,
    'page-documents.js': `${head('Bean-Katalog: Seite ‚Dokumente‘')}catalogPage('documents', ${lines(documents)});\n`,
  };
  // der Regeltext von R-10.9 nennt das Wort in Anführungszeichen, Namen von Prüfungen wie checkMehr… bleiben
  const forbidden = OLD_WORD.replace('o', '(?:o|ö)');
  for (const [f, t] of Object.entries(text)) if (new RegExp(`(?<!\\p{L})${forbidden}`, 'u').test(t.replace(new RegExp(`‚${forbidden}e?‘`, 'g'), ''))) errors.push(`${f}: ‚${OLD_WORD}‘ statt ‚Schaltfläche‘ (R-10.9)`);
  return { text, errors, counts, pictures };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const argv = process.argv.slice(2), root = argv.includes('--root') ? resolve(argv[argv.indexOf('--root') + 1]) : fileURLToPath(new URL('../', import.meta.url)).replace(/\/$/, '');
  const { text, errors, counts, pictures } = build(root), out = f => `${root}/${PATHS.out}/${f}`;
  if (argv.includes('--check')) for (const f of FILES) if (!existsSync(out(f)) || readFileSync(out(f), 'utf8') !== text[f]) errors.push(`${PATHS.out}/${f} ist veraltet – node werkzeug/catalog-pages.mjs`);
  if (errors.length) { console.error(errors.map(e => `✗ Katalogseiten: ${e}`).join('\n')); process.exit(1); }
  if (!argv.includes('--check')) for (const f of FILES) writeFileSync(out(f), text[f]);
  console.log(`✓ Katalogseiten: ${counts.rules} Regeln, ${counts.sources} Quellen, ${counts.deviations} Abweichungen, ${counts.documents} Dokumente, ${pictures.length} Vergleichsbilder`);
}
