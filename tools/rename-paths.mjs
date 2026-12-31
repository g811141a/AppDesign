// AppDesign · werkzeug/rename-paths.mjs – Ordner und Dokumente umbenennen, samt allen Verweisen (Umsetzungsplan Schritt 1.6, APD-149)
//   node werkzeug/rename-paths.mjs            zeigt nur, was sich ändert: Umzüge, jede Stelle je Datei
//   node werkzeug/rename-paths.mjs --write    zieht mit git mv um und schreibt die Verweise; ein zweiter Lauf ändert nichts
//   node werkzeug/rename-paths.mjs --check    Rückgabewert 1 bei einem alten Namen in einer lebenden Datei, einem Verweis ins Leere oder einer Lücke in ZUORDNUNG.md; läuft in doku-regeln
//   dazu --root <Ordner> (anderes AppDesign, für die Prüfung) und bei --check --list (nennt jede geduldete Stelle mit Grund)
// Nur Pfade und Namen: ‚arbeit‘, ‚werkzeug‘ und ‚vorlage‘ sind auch gewöhnliche Wörter und bleiben im Satz stehen. Prüfung mit Gegenproben: node tests/rename-paths.mjs
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// ---------- alt → neu; dieselbe Tabelle steht in ZUORDNUNG.md, Abschnitt 9 ----------
export const FOLDERS = [
  ['arbeit/umbau', 'notes/rebuild'], ['arbeit', 'notes'], ['werkzeug', 'tools'], ['katalog/entwurf', 'catalog/drafts'], ['katalog', 'catalog'],
  ['vorlage', 'template'], ['apple-referenz', 'references'], ['tests/messungen', 'tests/recordings'],
];
export const DOCUMENTS = [
  ['README - Zentralkern-Architektur.md', 'Zentralkern-Architektur.md'],
  ['README - Zusammenarbeit allgemein.md', 'Zusammenarbeitsmodell.md'], ['README - Zusammenarbeit Versionsgeschichte.md', 'Zusammenarbeitsmodell Versionsgeschichte.md'],
  ['README - Designrichtlinie allgemein.md', 'Designmodell.md'], ['README - Designrichtlinie allgemein Versionsgeschichte.md', 'Designmodell Versionsgeschichte.md'],
];
// Alte Adresse des Bean-Katalogs: Diese Seiten liegen mit Absicht noch dort und leiten weiter (bis Schritt 4.5), sobald der Katalog umgezogen ist. Für einzelne Dateien wie die PDF leitet 404.html
const REDIRECTS = ['katalog/index.html', 'katalog/entwurf/index.html'], stays = (f, files) => REDIRECTS.includes(f) && files.includes('catalog/index.html');
// Neuer Ort einer Datei; path zählt ab dem Hauptordner von AppDesign
export function newPath(path) {
  const document = DOCUMENTS.find(([old]) => old === path), folder = FOLDERS.find(([old]) => path === old || path.startsWith(`${old}/`));
  return document ? document[1] : folder ? folder[1] + path.slice(folder[0].length) : path;
}

// ---------- lebend oder Geschichte ----------
// Nie anfassen: feste Fassungen, alte Hauptversionen und der Code in v6/, der Zeichen für Zeichen 5.26.0 entspricht (v6/order.json)
const UNTOUCHED = /^(?:fassung|v4|v5)\//, V6_CODE = /^v6\/.*(?<!test|handle)\.(?:js|css)$|^v6\/order\.json$/;
// Geschichte: Der Inhalt bleibt, wie er war; die Namen darin löst ZUORDNUNG.md auf. [Muster, Grund]
const HISTORY = [
  [/^VERLAUF\.md$/, 'Wortlaut der Nachrichten vom Oktober 2026'],
  [/^ZUORDNUNG\.md$/, 'die Tabelle alt → neu selbst'],
  [/^(?:arbeit|notes)\/(?:umbau|rebuild)\/(?:eingefroren|sentences)\.json$/, 'eingefrorener Beweis vom Beginn des Umbaus; bestand.mjs und sentences.mjs übersetzen beim Lesen'],
  [/^(?:werkzeug|tools)\/(?:umbenennen|bestand-einfrieren)\.mjs$/, 'einmalige Skripte, gelaufen auf den Stand von damals'],
  [/^(?:(?:werkzeug|tools)|tests)\/rename-paths\.mjs$/, 'dieses Skript und seine Prüfung kennen beide Namen'],
  [/^tests\/regelwaechter-faelle\.json$/, 'echte Antworten aus den Sitzungen 0050 und 0051'],
];
// Arbeitsdokumente halten den Stand ihrer Sitzung fest. Lebend sind nur der Umbau und, was laufend ergänzt oder als Anleitung benutzt wird
const LIVING_NOTES = /^(?:arbeit|notes)\/(?:(?:umbau|rebuild)\/|APD-149 0078 (?:Auftrag|Stand) Hilfsagenten\.md$|APD-149 0078 Anleitung Steckbriefe\.md$|APD-149 0079 (?:Anleitung|Auftrag) Bean-Prüfungen\.md$|APD-149 0079 Fragen Speichern und Drehen\.md$)/;
// Erzeugte Dateien schreibt ihr Werkzeug neu; geprüft werden sie wie jede lebende Datei. bean-changes.js kommt aus dem CHANGELOG
const GENERATED = /^(?:(?:katalog|catalog)\/(?:page-[a-z]+|catalog-documents|bean-changes)\.js|(?:arbeit\/umbau|notes\/rebuild)\/(?:Bestand\.md|distribution\.json))$/, FROM_CHANGELOG = /^(?:katalog|catalog)\/bean-changes\.js$/;
const BINARY = /\.(?:png|jpe?g|gif|heic|pdf|ico|webp|zip)$/i, RECORDING = /^tests\/(?:messungen|recordings)\//;
export const historyOf = f => UNTOUCHED.test(f) ? 'unveränderlich' : V6_CODE.test(f) ? 'Code von 5.26.0' : RECORDING.test(f) ? 'Messung vom Gerät' : FROM_CHANGELOG.test(f) ? 'erzeugt aus dem CHANGELOG'
  : HISTORY.find(([re]) => re.test(f))?.[1] ?? (/^(?:arbeit|notes)\//.test(f) && !LIVING_NOTES.test(f) ? 'Arbeitsdokument, Stand seiner Sitzung' : '');
// Welche Zeilen einer lebenden Datei Geschichte sind: Einträge im CHANGELOG und unter ‚Erledigt‘, Zeilen einer Versionsgeschichte
function livingLines(file, text) {
  const lines = text.split('\n'), end = file === 'CHANGELOG.md' ? lines.findIndex(l => /^## \d/.test(l)) : file === 'BACKLOG.md' ? lines.findIndex(l => /^## Erledigt/.test(l)) : -1;
  return lines.map((l, i) => (end < 0 || i < end) && !/^\| \d+\.\d+(?:\.\d+)? \| \d\d\.\d\d\.\d{4} \|/.test(l));
}

// ---------- ersetzen ----------
const esc = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), web = t => encodeURI(t);
// ‚arbeit/‘ als Pfad, auch im regulären Ausdruck (arbeit\/); zusammengesetzte Namen wie ‚tests/messungen‘ auch ohne Schrägstrich am Ende
const FOLDER_RULES = FOLDERS.map(([old, now]) => [new RegExp(`(?<![\\p{L}\\p{N}_-])${old.split('/').join('(\\\\?/)')}${old.includes('/') ? '(?![\\p{L}\\p{N}_-])' : '(?=\\\\?/)'}`, 'gu'), (m, slash) => now.replace('/', typeof slash === 'string' ? slash : '/')]);
const DOCUMENT_RULES = DOCUMENTS.flatMap(([old, now]) => [[new RegExp(esc(old), 'g'), () => now], [new RegExp(esc(web(old)), 'g'), () => web(now)]]);
// Der Name dieses Dokuments im Satz. Grammatik zuerst: Nur Artikel und Endung ändern sich (grammar)
// ‚eigene Designrichtlinie‘ ist die einer App
const GUIDE = '(?<!eigene )Designrichtlinie(?: allgemein)?(?![\\p{L}\\p{N}]| (?:Reiselogbuch|<App>|allgemein|der App|einer App|\\$\\{))';
const GUIDE_RULES = [
  ['([Ii])n der ', (m, i) => `${i}m Designmodell`], ['([Aa]us|[Vv]on|[Mm]it|[Zz]u|[Bb]ei|[Nn]ach) der ', (m, w) => `${w} dem Designmodell`],
  ['([Dd])er ', (m, d) => `${d}es Designmodells`], ['([Dd])ie ', (m, d) => `${d}as Designmodell`], ['([Gg])anze ', (m, g) => `${g}anzes Designmodell`],
].map(([before, to]) => [new RegExp(`(?<![\\p{L}\\p{N}])${before}${GUIDE}`, 'gu'), to, true]);
const GUIDE_NAME = [new RegExp(`(?<![\\p{L}\\p{N}-])${GUIDE}`, 'gu'), () => 'Designmodell'];
// Im Code ist ‚Designrichtlinie allgemein‘ oft ein fester Text der App (README ‚Verwendete Versionen‘, PROMPT.md): dort nur mit Abschnitt dahinter und in Kommentaren
const GUIDE_CODE = [new RegExp('(?<![\\p{L}\\p{N}-])(?<!eigene )Designrichtlinie(?: allgemein)?(?=,? (?:Abschnitt )?\\d+(?![\\d.]*\\d\\.\\d))', 'gu'), () => 'Designmodell'];
const isCode = f => /\.(?:mjs|js|html|css)$/.test(f), comment = l => /^\s*(?:\/\/|\*|<!--)/.test(l);

// Stellen, an denen ein alter Name stehen bleibt: [Datei am neuen Ort, Muster in der Zeile, Grund]. Das Muster umfasst genau die geduldete Stelle
export const KEEP = [
  ['notes/rebuild/Umsetzungsplan.md', /^\| `[^|]*\| `[^|]*(?:\| (?:1\.6|ab 6)[^|]*)?\|$|`README - Designrichtlinie allgemein\.md`|‚Designrichtlinie‘ wird/, 'die Tabelle alt → neu im Plan'],
  ['tools/veroeffentlichen.mjs', /'katalog\/(?:entwurf\/)?index\.html'/, 'die Seiten der alten Adresse, bis Schritt 4.5'],
  ['404.html', /\\\/katalog\\\/\(entwurf|alten Adresse katalog\//, 'erkennt die alte Adresse und leitet weiter'],
  ['UEBERGABE.md', /nennt noch `werkzeug\/`|\*\*`katalog\/`:\*\*/, 'spricht über den alten Namen'],
  ['CLAUDE.md', /Ordner `werkzeug` von ReiseLogBuch-Import|git checkout -- werkzeug\/package-lock\.json/, 'Ordner im Repo ReiseLogBuch-Import'],
  [/^tools\/(?:apps\.json|veroeffentlichen(?:-selbsttest)?\.mjs)$/, /werkzeug\/(?:pruefen\.mjs|package-lock\.json|node_modules)/, 'Ordner im Repo ReiseLogBuch-Import'],
  [/^(?:README|Designmodell)\.md$/, /`tests\/`, `vorlage\/index\.html`|und `vorlage\/index\.html`, seit 4\.14\.1/, 'Aufbau der festen Fassung, bleibt bis releases/ (ab 6.0.0)'],
  ['tests/pruefseite.mjs', /in der festen Fassung liegen ui\.js und vorlage\//, 'Aufbau der festen Fassung, bleibt bis releases/ (ab 6.0.0)'],
  ['tests/version.mjs', /'(?:vorlage\/index\.html|README - (?:Designrichtlinie|Zusammenarbeit) allgemein\.md)'(?=: ')/, 'Aufbau der festen Fassung, bleibt bis releases/ (ab 6.0.0)'],
  [/^(?:Designmodell\.md|tests\/doku\.mjs)$/, /AppDesign, Designrichtlinie(?: allgemein)?(?:$|,)|'Designrichtlinie allgemein': version/, 'Zeile in der README jeder App (R-10.4), steht im Repo der App'],
  [/^catalog\/(?:commands|presentation)\.js$/, /katalog\/entwurf\/presentation-commands\.js/, 'Entwurf von damals, seit 5.0.0 gebaut und gelöscht'],
  [/^notes\/rebuild\/(?:bestand\.json|Bestand\.md)$/, /Zweig [\w-]+: [^"|]+/, 'Datei auf einem anderen Zweig, heißt dort weiter so'],
  ['tools/bestand.mjs', /'arbeit\/', 'arbeit › '/, 'Dateien auf anderen Zweigen, dort weiter unter arbeit/'],
  [/^(?:catalog\/index\.html|tests\/katalog\.mjs)$/, /\/entwurf\/i/, 'Stand eines Dokuments ‚Entwurf‘, kein Ordner'],
  ['tests/safari-facts.json', /(?<="file": "(?:AppDesign\/)?(?:arbeit|notes)\/[^"]*", "text": ")[^"]*/, 'wörtlich aus einem Arbeitsdokument'],
  [/^notes\/rebuild\/(?:bestand|distribution)\.json$/, /"(?:werkzeug|katalog)"/, 'Kennung eines Platzes, kein Ordner'],
  [/^tools\/(?:veroeffentlichen(?:-selbsttest)?|pruefstufe|regelwaechter)\.mjs$/, /'werkzeug'/, 'Prüfstufe ‚Werkzeug‘ bzw. Art eines Aufrufs, kein Ordner'],
  ['tests/lauf.mjs', /'katalog'(?=, 'version'|\) \{)/, 'Name der Gegenprobe, kein Ordner'],
  ['tests/doku.mjs', /\(\?:arbeit\|notes\)|\^umbau\\\/|\(bis zum Umbau arbeit\/ und darin umbau\/|katalog\\\/entwurf\\\//, 'findet Verweise in CHANGELOG und Apps, die noch den alten Namen nennen'],
  ['tools/sentences.mjs', /\(\?:arbeit\|notes\|/, 'ein Nachweis darf auf keines von beiden zeigen'],
  [/^tools\/veroeffentlichen(?:-selbsttest)?\.mjs$/, /AppDesign\\?\/tests\\?\/messungen\\?\//, 'alter Ort der Messungen in den Prüfungen einer App, vorbereiten und die Probe-Kopie ersetzen ihn'],
];
// Stellen, die keine Regel sicher erkennt (ein Name ohne Schrägstrich, ein Satz über zwei Zeilen): [Datei am alten Ort, Text nach den Regeln, neu, Grammatik]
export const BY_HAND = [
  ['tests/bean.mjs', "join(root, 'katalog'", "join(root, 'catalog'"],
  ['tests/beans.mjs', "join(base, 'werkzeug')", "join(base, 'tools')"],
  ['tests/catalog-pages.mjs', "'katalog', 'apple-referenz'", "'catalog', 'references'"], ['tests/catalog-pages.mjs', "join(root, 'apple-referenz')", "join(root, 'references')"], ['tests/catalog-pages.mjs', "join(copy, 'katalog')", "join(copy, 'catalog')"],
  ['tests/context-guard.mjs', "join(dir, 'werkzeug')", "join(dir, 'tools')"],
  ['tests/doku.mjs', "'arbeit' + '/APD-99", "'notes' + '/APD-99"],
  ['tests/doku.mjs', '(^|\\/)messungen\\/', '(^|\\/)recordings\\/'], ['tests/doku.mjs', '"entwurf/', '"drafts/'], ['tests/doku.mjs', "'entwurf/'", "'drafts/'"], ['tests/doku.mjs', 'lädt entwurf/', 'lädt drafts/'],
  ['tests/doku.mjs', '\\/README - [^/]*\\.md$/', '\\/(?:README - [^/]*|(?:Designmodell|Zusammenarbeitsmodell|Zentralkern-Architektur)(?: Versionsgeschichte)?)\\.md$/'],
  ['tests/schnittstelle.mjs', 'der Ordner ‚arbeit‘', 'der Ordner ‚notes‘'],
  ['tests/lagebild.mjs', "'AppDesign', 'arbeit', ", "'AppDesign', 'notes', "],
  ['tests/lauf.mjs', "join(ctx.ad, 'katalog')", "join(ctx.ad, 'catalog')"],
  ['tests/pruefseite.mjs', "'tests', 'messungen')", "'tests', 'recordings')"], ['tests/pruefseite.mjs', "path.join(hier, 'messungen')", "path.join(hier, 'recordings')"],
  ['tests/safari-facts.mjs', "'arbeit', 'umbau'", "'notes', 'rebuild'"], ['tests/safari-facts.mjs', "'tests', 'messungen'", "'tests', 'recordings'"],
  ['tests/schnittstelle.mjs', "'AppDesign', 'katalog'", "'AppDesign', 'catalog'"], ['tests/schnittstelle.mjs', "path.join(katalog, 'entwurf')", "path.join(katalog, 'drafts')"],
  ['arbeit/umbau/create-briefs.mjs', '${root}katalog`', '${root}catalog`'],
  ['werkzeug/catalog-pages.mjs', "out: 'katalog', images: 'apple-referenz'", "out: 'catalog', images: 'references'"],
  ['werkzeug/layers.mjs', "join(root, 'katalog')", "join(root, 'catalog')"], ['werkzeug/layers.mjs', "group === 'katalog'", "group === 'catalog'"],
  ['werkzeug/layers.mjs', ', katalog: list(shop', ', catalog: list(shop'], ['werkzeug/layers.mjs', 'code.katalog', 'code.catalog'],
  ['werkzeug/concept-code.mjs', ' (oder heute tools/, template/)', ''], ['werkzeug/concept-code.mjs', "'template/', 'tools/', 'template/']", "'template/']"], ['werkzeug/concept-code.mjs', '(v6|tools|werkzeug)', '(v6|tools)'],
  ['werkzeug/veroeffentlichen.mjs', '(fassung|arbeit|apple-referenz)', '(fassung|notes|references)'], ['arbeit/umbau/bestand.json', 'AppDesign/README - Zusammenarbeit*', 'AppDesign/Zusammenarbeitsmodell*'],
  ['werkzeug/veroeffentlichen.mjs', "'v6', 'katalog'", "'v6', 'catalog'"], ['werkzeug/veroeffentlichen.mjs', "'catalog', 'apple-referenz'", "'catalog', 'references'"],
  ['werkzeug/veroeffentlichen.mjs', 'ohne die Designrichtlinie, deren Versionszeile', 'ohne das Designmodell, dessen Versionszeile'],
  ['werkzeug/veroeffentlichen-selbsttest.mjs', "['arbeit', 'APD-999", "['notes', 'APD-999"],
  ['werkzeug/brief.mjs', "}` : 'Designrichtlinie' }", "}` : 'Designmodell' }"], ['werkzeug/brief.mjs', 'Abschnitt 13 der Designrichtlinie lesen', 'Abschnitt 13 des Designmodells lesen'],
  ['katalog/index.html', 'Datei entwurf/', 'Datei drafts/'], ['README - Designrichtlinie allgemein.md', '(die Zusammenarbeit, die\n  Designmodell', '(die Zusammenarbeit, das\n  Designmodell', true],
  ['katalog/index.html', '· Designrichtlinie ${b.section}', '· Designmodell ${b.section}'], ['katalog/index.html', '"entwurf/', '"drafts/'],
  ['CHANGELOG.md', 'gleich der Version des Designmodells\nallgemein. Hauptversion', 'gleich der Version des Designmodells.\nHauptversion', true],
  ['tests/doku.mjs', "'Mehrzahl in der Designrichtlinie', 'Designrichtlinie allgemein'", "'Mehrzahl im Designmodell', 'Designmodell'"],
  ['tests/doku.mjs', "const docs = { 'Designrichtlinie allgemein': noHistory", "const docs = { 'Designmodell': noHistory"], ['tests/doku.mjs', "[['Designrichtlinie allgemein', noHistory(", "[['Designmodell', noHistory("],
  ['tests/doku.mjs', "['Designrichtlinie allgemein', ad, ", "['Designmodell', ad, "], ['tests/doku.mjs', 'eine alte Fassung der Designrichtlinie allgemein`', 'eine alte Fassung des Designmodells`'],
];

const spans = (list, file, line) => list.filter(([f]) => f instanceof RegExp ? f.test(file) : f === file).flatMap(([, re, why]) => [...line.matchAll(new RegExp(re.source, re.flags.includes('g') ? re.flags : `${re.flags}g`))].map(m => [m.index, m.index + m[0].length, why]));
const ALWAYS = [
  [/./, /fassung\/[^\s`'"‘,;)|]*?\/(?:vorlage\/index\.html|README(?: |%20)-(?: |%20)[^`'"‘)|]*?\.md)/, 'Aufbau der festen Fassung, bleibt bis releases/ (ab 6.0.0)'],
  [/./, /ReiseLogBuch(?:-Import)?\/[^\s`'"‘,;)|]+/, 'Datei in einem anderen Repo'],
];
// Eine Zeile ersetzen; gibt den neuen Text und die Stellen zurück
export function renameLine(file, line) {
  const kept = spans([...ALWAYS, ...KEEP], newPath(file), line).sort((a, b) => a[0] - b[0]), code = isCode(file), hits = [];
  const rules = [...DOCUMENT_RULES, ...FOLDER_RULES, ...(code && !comment(line) ? [GUIDE_CODE] : [...GUIDE_RULES, GUIDE_NAME])];
  let out = '', at = 0;
  const work = part => { for (const [re, to, grammar] of rules) part = part.replace(re, (...m) => { const now = to(...m); hits.push({ old: m[0], now, grammar: !!grammar }); return now; }); return part; };
  for (const [from, to] of kept) { if (from < at) continue; out += work(line.slice(at, from)) + line.slice(from, to); at = to; }
  return { text: out + work(line.slice(at)), hits };
}
export function renameText(file, text) {
  const living = livingLines(newPath(file), text), hits = [];
  let lines = text.split('\n').map((l, i) => { if (!living[i]) return l; const r = renameLine(file, l); r.hits.forEach(h => hits.push({ line: i + 1, ...h })); return r.text; }).join('\n');
  for (const [f, old, now, grammar = false] of BY_HAND) if (f === file && lines.includes(old)) { hits.push(...Array(lines.split(old).length - 1).fill({ line: 0, old, now, grammar })); lines = lines.replaceAll(old, () => now); }
  return { text: lines, hits };
}

// ---------- Dateien ----------
const filesOf = root => execFileSync('git', ['-C', root, 'ls-files', '-z', '-co', '--exclude-standard'], { encoding: 'utf8', maxBuffer: 1e9 }).split('\0').filter(f => f && existsSync(join(root, f)) && statSync(join(root, f)).isFile());
const livingFiles = files => files.filter(f => !BINARY.test(f) && !historyOf(f));

// ---------- prüfen ----------
// Alte Namen ohne Schrägstrich in Code und JSON: ein ganzer Text wie 'arbeit' oder ein Glied wie (arbeit|fassung) ist dort fast immer ein Ordner. Wörter mit eigener Bedeutung stehen in KEEP
const NAMES = FOLDERS.map(([o]) => o.split('/').at(-1)).join('|'), LONELY = new RegExp(`(['"\`])(?:${NAMES})\\1|(?<=[(|])(?:${NAMES})(?=\\|)|(?<=\\|)(?:${NAMES})(?=\\))|(?<=\\})(?:${NAMES})(?=\`)`, 'g');
// Ein innerer Ordner allein: ‚entwurf/<name>.js‘, von catalog/ aus gesehen
const INNER = /(?<![\p{L}\p{N}_-])(?:entwurf|umbau|messungen)(?=\\?\/)/gu;
const REF = /(?<![\p{L}\p{N}_/.-])(?:(?:\.\.\/)*AppDesign\/)?((?:(?:notes|tests\/recordings)\/[^`'"‚‘“”\n|()<>*$…{}[\]:;]*?|(?:tools|catalog|template|references|tests|v[456])\/[^\s`'"‚‘“”|()<>*$…{}[\],:;]*?[\w-])\.(?:mjs|cjs|md|json|js|css|html|txt|pdf|svg|png|toml|py|patch))(?![\p{L}\p{N}])/gu;
// Verweise auf Dateien, die es mit Absicht nicht gibt: [Datei, Muster, Grund]
export const NO_FILE = [
  ['Zentralkern-Architektur.md', /^tools\/(?:create|upgrade)-app\.mjs$/, 'Zielbild, entsteht in Etappe 3'],
  [/^(?:Zusammenarbeitsmodell|BACKLOG)\.md$/, /^notes\/APD-n /, 'Muster für einen Dateinamen'],
  [/^tests\/(?:lauf-selbsttest|layers|pruefseite)\.mjs$/, /./, 'Dateien, die die Prüfung selbst anlegt'],
  ['tools/veroeffentlichen-selbsttest.mjs', /^tests\/alter-ort\.mjs$/, 'legt der Selbsttest in seiner Kopie an'],
];
export function check(root) {
  const errors = [], kept = [], files = filesOf(root), known = new Set(files), app = join(root, '../ReiseLogBuch'), appHere = existsSync(join(app, 'tests'));
  for (const f of files) if (newPath(f) !== f && !stays(f, files)) errors.push(`${f} liegt noch am alten Ort, neu ${newPath(f)}`);
  for (const f of livingFiles(files)) {
    const text = readFileSync(join(root, f), 'utf8'), living = livingLines(f, text);
    text.split('\n').forEach((line, i) => {
      if (!living[i]) return;
      const free = spans([...ALWAYS, ...KEEP], f, line), covered = (a, b) => free.find(([x, y]) => x <= a && b <= y);
      for (const h of renameLine(f, line).hits) errors.push(`${f}:${i + 1}: alter Name ‚${h.old}‘, neu ‚${h.now}‘`);
      if (/\.(?:mjs|js|json|html)$/.test(f)) for (const m of line.matchAll(LONELY)) if (!covered(m.index, m.index + m[0].length)) errors.push(`${f}:${i + 1}: ${m[0]} ist ein alter Ordnername; meint er etwas anderes, gehört die Stelle mit Grund in KEEP`);
      for (const m of line.matchAll(INNER)) if (!covered(m.index, m.index + m[0].length)) errors.push(`${f}:${i + 1}: alter Name ‚${m[0]}/‘`);
      for (const [a, b, why] of free) if (why !== ALWAYS[1][2]) kept.push(`${f}:${i + 1}: ${line.slice(a, b)} – ${why}`);
      for (const m of line.matchAll(REF)) {
        const to = m[1]; if (/^(?:tests|tools)\/out\//.test(to)) continue;   // entsteht erst beim Lauf, von Git ignoriert
        if (known.has(to) || covered(m.index, m.index + m[0].length) || (to.startsWith('tests/') && (!appHere || existsSync(join(app, to))))) continue;
        if (!NO_FILE.some(([g, re]) => (g instanceof RegExp ? g.test(f) : g === f) && re.test(to))) errors.push(`${f}:${i + 1}: ‚${to}‘ gibt es nicht`);
      }
      if (f.endsWith('.md')) for (const m of line.matchAll(/\]\((?!https?:|#|mailto:|\.\.\.)([^)#]+)[^)]*\)/g)) if (!existsSync(join(root, dirname(f), decodeURI(m[1])))) errors.push(`${f}:${i + 1}: Link ‚${m[1]}‘ führt ins Leere`);
    });
  }
  for (const [, name] of DOCUMENTS) if (!known.has(name)) errors.push(`${name} fehlt`);
  // Die Namen der Geschichte löst ZUORDNUNG.md auf: dieselben Zeilen wie hier, keine mehr und keine weniger
  const table = [...(readFileSync(join(root, 'ZUORDNUNG.md'), 'utf8').split(/^## 9\. /m)[1]?.split(/^## /m)[0] ?? '').matchAll(/^\| `([^`]+?)\/?` \| `([^`]+?)\/?` \|/gm)].map(m => `${m[1]} → ${m[2]}`), want = [...FOLDERS, ...DOCUMENTS].map(([a, b]) => `${a} → ${b}`);
  for (const w of want) if (!table.includes(w)) errors.push(`ZUORDNUNG.md, Abschnitt 9: ‚${w}‘ fehlt`);
  for (const t of table) if (!want.includes(t)) errors.push(`ZUORDNUNG.md, Abschnitt 9: ‚${t}‘ kennt tools/rename-paths.mjs nicht`);
  return { errors, kept, living: livingFiles(files).length };
}

// ---------- Aufruf ----------
const argv = process.argv.slice(2);
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = argv.includes('--root') ? resolve(argv[argv.indexOf('--root') + 1]) : fileURLToPath(new URL('../', import.meta.url)).replace(/\/$/, '');
  if (argv.includes('--check')) {
    const { errors, kept, living } = check(root);
    if (argv.includes('--list')) console.log(kept.map(k => `  bleibt: ${k}`).join('\n'));
    console.log(errors.length ? errors.slice(0, 60).map(e => `✗ Namen: ${e}`).join('\n') + (errors.length > 60 ? `\n✗ Namen: … und ${errors.length - 60} weitere` : '') : `✓ Namen: kein alter Name in ${living} lebenden Dateien, jeder Verweis führt zu einer Datei, ${kept.length} Stellen bleiben mit Grund`);
    process.exitCode = errors.length ? 1 : 0;
  } else {
    const write = argv.includes('--write'), files = filesOf(root), moves = files.filter(f => newPath(f) !== f && !stays(f, files)); let places = 0, changed = 0;
    for (const f of livingFiles(files).filter(f => !GENERATED.test(f))) {
      const text = readFileSync(join(root, f), 'utf8'), r = renameText(f, text); if (r.text === text) continue;
      changed++; places += r.hits.length;
      console.log(`${f}: ${r.hits.length} Stellen`); if (!write) for (const h of r.hits) console.log(`  ${h.line || 'von Hand'}: ${h.old} → ${h.now}${h.grammar ? '   (Grammatik)' : ''}`);
      if (write) writeFileSync(join(root, f), r.text);
    }
    if (write) {
      // Erst der äußere Ordner, dann der innere, der dabei schon mitgewandert ist (arbeit/umbau liegt danach in notes/umbau)
      const depth = ([a]) => a.split('/').length, here = a => `${newPath(dirname(a))}/${a.split('/').at(-1)}`.replace(/^\.\//, '');
      for (const [a, b] of [...FOLDERS.filter(([a]) => moves.some(f => f.startsWith(`${a}/`))).sort((x, y) => depth(x) - depth(y)), ...DOCUMENTS.filter(([a]) => files.includes(a))]) execFileSync('git', ['-C', root, 'mv', here(a), b]);
      // Was Git nicht kennt (werkzeug/out), bleibt beim Umzug eines Ordners liegen: mitnehmen, nie löschen
      for (const [a, b] of FOLDERS) if (existsSync(join(root, a)) && !filesOf(root).some(f => f.startsWith(`${a}/`))) for (const e of readdirSync(join(root, a))) if (!existsSync(join(root, b, e))) renameSync(join(root, a, e), join(root, b, e));
    }
    console.log(`${write ? '✓ umgezogen' : 'ℹ würde umziehen'}: ${moves.length} Dateien; ${places} Stellen in ${changed} Dateien${write ? '' : ' – schreiben mit --write'}`);
  }
}
