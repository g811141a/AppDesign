// AppDesign · werkzeug/architektur.mjs – baut die PDF-Dokumente des Bean-Katalogs (Zentralkern-Architektur 21.2): Titelseite, Inhaltsverzeichnis, Diagramme (Mermaid), Lesezeichen,
// dazu katalog/catalog-documents.js mit Titel, Version, Stand und Prüfsumme je Dokument – daraus zeichnet der Katalog die Links unter ‚Grundlagen‘.
//   node werkzeug/architektur.mjs --module <Ordner>   PDF jedes geänderten Dokuments und katalog/catalog-documents.js schreiben
//                                                     dazu je Dokument eine Kopie mit Version im Dateinamen in <Ordner>/ausgabe/ – nur diese bekommt der Nutzer (Zusammenarbeitsmodell 2.3)
//   node werkzeug/architektur.mjs --check             Rückgabewert 1, wenn ein Text seit seinem PDF geändert ist oder Version und Änderungsverlauf nicht zusammenpassen
//                                                     (läuft in doku-regeln, tests/doku.mjs checkKatalog; Gegenprobe DOCUMENTS_GEGENPROBE=1)
// <Ordner>: außerhalb der Repos, darin npm install marked@18 mermaid@13 pdf-lib@1.17.1 playwright@1.56.1 (nur zum Bauen, nichts davon wird ausgeliefert).
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkCode } from './concept-code.mjs';

const AD = new URL('../', import.meta.url), argv = process.argv.slice(2);
const DOCS = [
  { id: 'architecture', title: 'Zentralkern-Architektur', source: 'README - Zentralkern-Architektur.md', href: 'zentralkern-architektur.pdf', cover: 'Zentralkern-<br>Architektur', name: 'Nucleus-Modell',
    line: 'Wie das Framework aufgebaut ist, wie Apps darauf entstehen und wie es weitergebaut wird', short: /^(2|3|20|23|24|25)\./ },
  { id: 'plan', title: 'Umsetzungsplan', source: 'arbeit/umbau/Umsetzungsplan.md', href: 'umsetzungsplan.pdf', cover: 'Umsetzungsplan', name: 'AppDesign 6',
    line: 'In vier Etappen zum Zielbild, ohne etwas zu verlieren', short: /^\d\./ },
];
const listFile = new URL('katalog/catalog-documents.js', AD), listText = existsSync(listFile) ? readFileSync(listFile, 'utf8') : '';
const before = listText ? JSON.parse(listText.slice(listText.indexOf('['), listText.lastIndexOf(']') + 1)) : [];
const errors = [];
for (const d of DOCS) {
  d.src = readFileSync(new URL(d.source, AD), 'utf8') + (process.env.DOCUMENTS_GEGENPROBE ? '\n' : ''); d.sum = createHash('sha256').update(d.src).digest('hex');
  [, d.version, d.date, d.state] = /^\*\*Version (\d+\.\d+\.\d+)\*\* · Stand (\d\d\.\d\d\.\d{4})(?: · (.+))?$/m.exec(d.src) || [];
  if (!d.version) errors.push(`${d.title}: Zeile ‚**Version X.Y.Z** · Stand TT.MM.JJJJ‘ fehlt`);
  const newest = /## Änderungsverlauf[\s\S]*?\n\| (\d+\.\d+\.\d+) \|/.exec(d.src)?.[1];
  if (newest !== d.version) errors.push(`${d.title}: Änderungsverlauf beginnt mit ${newest}, die Version ist ${d.version}`);
  d.current = before.find(b => b.id === d.id)?.sum === d.sum && existsSync(new URL(`katalog/${d.href}`, AD));
  if (argv.includes('--check') && !d.current) errors.push(`${d.title}: das PDF im Bean-Katalog passt nicht mehr zum Text – node werkzeug/architektur.mjs --module <Ordner>`);
}
if (argv.includes('--check')) errors.push(...checkCode());   // Codeblöcke kommen aus geprüften Dateien; was gebaut ist, steht nicht mehr im Konzept
if (errors.length) { console.error(errors.map(e => `✗ Dokumente: ${e}`).join('\n')); process.exit(1); }
if (argv.includes('--check')) { console.log(`✓ Dokumente: ${DOCS.map(d => `${d.title} ${d.version}`).join(', ')} – Text, Änderungsverlauf und PDF passen zusammen`); process.exit(0); }

const dir = argv[argv.indexOf('--module') + 1];
if (!argv.includes('--module') || !dir) { console.error('✗ Dokumente: --module <Ordner> fehlt (siehe Kopf dieser Datei)'); process.exit(1); }
const req = createRequire(resolve(dir) + '/'), { marked } = req('marked'), { chromium } = req('playwright'), { PDFDocument, PDFName, PDFDict } = req('pdf-lib');

// Oben rechts auf jeder Seite nach dem Inhaltsverzeichnis: Tipp auf ‚↑ Inhalt‘ springt dorthin. Der Browser kann im Seitenkopf keine Links, darum nachträglich; die Fläche ist mit 75 × 16 mm groß genug für den Finger
// Seitenzahlen fürs Inhaltsverzeichnis: Der Browser kennt sie erst nach dem Drucken. Darum zweimal: einmal mit Platzhaltern, dann stehen die Sprungziele mit ihrer Seite im PDF
async function pagesOf(bytes) {
  const pdf = await PDFDocument.load(bytes), refs = pdf.getPages().map(p => String(p.ref)), dests = pdf.catalog.lookup(PDFName.of('Dests'), PDFDict), found = {};
  for (const [name] of dests.entries()) found[decodeURIComponent(name.decodeText())] = refs.indexOf(String(dests.lookup(name).get(0))) + 1;
  return found;
}
async function linkToContents(file) {
  const pdf = await PDFDocument.load(readFileSync(file), { updateMetadata: false }), pages = pdf.getPages(), mm = 72 / 25.4, contents = pages[1];
  for (const page of pages.slice(2)) {
    const { width, height } = page.getSize();
    page.node.addAnnot(pdf.context.register(pdf.context.obj({ Type: 'Annot', Subtype: 'Link', Rect: [width - 80 * mm, height - 17 * mm, width - 5 * mm, height - 1 * mm], Border: [0, 0, 0], F: 4, Dest: [contents.ref, PDFName.of('XYZ'), 0, contents.getHeight(), null] })));
  }
  writeFileSync(file, await pdf.save()); return pages.length - 2;
}

const slug = t => t.toLowerCase().replace(/<[^>]+>/g, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
let toc = [], doc;
marked.use({ renderer: {
  heading({ tokens, depth }) {
    const text = this.parser.parseInline(tokens), id = slug(text);
    if (depth === 1) return '';   // der Titel steht auf der Titelseite
    if (depth <= 3) toc.push({ depth, text, id });
    const fresh = depth === 2 && !doc.short.test(text) && !/^Änderungsverlauf/.test(text);   // kurze Kapitel schließen an
    return `<h${depth} id="${id}"${fresh ? ' class="new"' : ''}>${text}</h${depth}>\n`;
  },
  code({ text, lang }) {
    lang = lang?.split(' ')[0];   // dahinter steht die Datei, aus der der Block kommt
    const safe = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return lang === 'mermaid' ? `<figure><pre class="diagram">${safe}</pre></figure>\n` : `<pre class="code"><code>${safe}</code></pre>\n`;
  },
} });
// Verweise im Text wie ‚(13.4)‘ oder ‚Kapitel 5‘ werden antippbar; nicht in Code, Überschriften, Links, Zitaten und hinter dem Namen des anderen Dokuments
const linkReferences = (html, title) => {
  const ids = Object.fromEntries(toc.map(t => [/^\d+(?:\.\d+)?/.exec(t.text)?.[0], t.id])), link = (n, text = n) => ids[n] ? `<a class="ref" href="#${ids[n]}">${text}</a>` : text;
  // Quellen nennen Kapitel fremder Bücher, der Änderungsverlauf frühere Nummern: dort nichts verlinken
  const end = html.search(/<h2 id="(?:25-quellen|änderungsverlauf)"/), rest = end < 0 ? '' : html.slice(end); if (end >= 0) html = html.slice(0, end);
  let skip = 0;
  return html.split(/(<[^>]+>)/).map(part => {
    const tag = /^<(\/?)(a|code|pre|h[1-6]|figure|svg|blockquote)\b/.exec(part); if (tag) skip += tag[1] ? -1 : 1;
    if (part.startsWith('<') || skip) return part;
    const own = title === 'Zentralkern-Architektur';
    if (own) part = part.replace(/(?<![\d.,:‚/-]|Version |iOS |Fassung |Safari )\b(\d{1,2}\.\d{1,2})\b(?![.:]\d|\d|,\d| ?(?:%|MB|KB|Mio|s\b|ms))/g, m => link(m));
    if (own || !/Konzept|Zentralkern/.test(part)) part = part.replace(/(\((?:siehe )?)(\d{1,2})(?=\))/g, (m, a, n) => a + link(n)).replace(/\bKapitel (\d{1,2})\b(?!\.\d)/g, (m, n) => link(n, m));
    return part;
  }).join('') + rest;
};
const css = `
  @page { size: A4; margin: 20mm 17mm 18mm; } @page :first { margin: 0; }
  * { box-sizing: border-box; } html { -webkit-print-color-adjust: exact; }
  body { font: 10pt/1.5 Inter, -apple-system, sans-serif; color: #1c1c1e; margin: 0; hyphens: auto; }
  .cover { height: 297mm; padding: 60mm 24mm 24mm; background: linear-gradient(160deg, #0a84ff, #0040a8); color: #fff; display: flex; flex-direction: column; break-after: page; }
  .cover small { font-size: 12pt; opacity: .85; } .cover h1 { font-size: 44pt; line-height: 1.08; hyphens: none; margin: 6mm 0; letter-spacing: -.02em; } .cover p { font-size: 15pt; line-height: 1.45; max-width: 130mm; margin: 0; }
  .cover footer { margin-top: auto; font-size: 11pt; line-height: 1.6; }
  .toc { break-after: page; } .toc h2 { break-before: auto; margin-top: 0; } .toc ol { list-style: none; margin: 0; padding: 0; columns: 2; column-gap: 10mm; font-size: 8.6pt; line-height: 1.4; }
  .toc li { margin: 0 0 .7mm; break-inside: avoid; } .toc .d2 { font-weight: 600; margin-top: 1.7mm; } .toc .d3 { padding-left: 5mm; color: #48484a; } .toc a { color: inherit; text-decoration: none; display: flex; align-items: baseline; gap: 1.5mm; } .toc i { flex: 1; min-width: 4mm; border-bottom: .6pt dotted #aeaeb2; } .toc b { font-weight: inherit; font-variant-numeric: tabular-nums; }
  h2 { font-size: 20pt; line-height: 1.2; letter-spacing: -.01em; margin: 0 0 4mm; padding-bottom: 2mm; border-bottom: 1.5pt solid #0a84ff; margin-top: 12mm; break-after: avoid; hyphens: none; } h2.new { break-before: page; margin-top: 0; }
  h3 { font-size: 13pt; margin: 7mm 0 2mm; break-after: avoid; hyphens: none; }
  p, ul, ol { margin: 0 0 3mm; orphans: 3; widows: 3; } p:has(+ figure), p:has(+ table), p:has(+ pre), ol:has(+ table), ul:has(+ table), :is(ol, ul):has(+ table) > li:last-child { break-after: avoid; } .keep { break-inside: avoid; } a.ref { text-decoration: none; } li { margin-bottom: .8mm; } a { color: #0060df; }
  code { font: 8.6pt/1.4 "DejaVu Sans Mono", monospace; background: #f2f2f7; border-radius: 3px; padding: .2mm 1mm; hyphens: none; overflow-wrap: anywhere; }
  pre.code { background: #f7f7fa; border: .5pt solid #d1d1d6; border-radius: 6px; padding: 3mm 3.5mm; margin: 0 0 4mm; white-space: pre-wrap; } pre.code code { background: none; padding: 0; font-size: 7pt; }
  table { width: 100%; border-collapse: collapse; margin: 1mm 0 4mm; font-size: 8.8pt; line-height: 1.4; } th { text-align: left; background: #e9f2ff; } th:empty { padding: 0; }
  th, td { border: .5pt solid #d1d1d6; padding: 1.3mm 1.8mm; vertical-align: top; } tr { break-inside: avoid; } thead { display: table-header-group; } td code { font-size: 7.8pt; } td.short strong, td.short code { white-space: nowrap; } td:first-child:not(:only-child) { min-width: 24mm; } td.number { min-width: 0 !important; } code.whole { white-space: nowrap; }
  blockquote { margin: 0 0 4mm; padding: 2mm 4mm; border-left: 2.5pt solid #0a84ff; background: #f2f7ff; } blockquote p { margin: 0; }
  figure { margin: 3mm 0 5mm; text-align: center; break-inside: avoid; } figure svg { max-width: 100% !important; max-height: 132mm; height: auto; }`;
const browser = await chromium.launch();
try {
for (const d of DOCS.filter(x => !x.current)) {
  doc = d; toc = [];
  // Bilder aus dem Repo (SVG) kommen als Zeichnung ins PDF
  const body = marked.parse(d.src.replace(/^\*\*Version .*$/m, '').replace(/^!\[[^\]]*\]\(([\w./-]+\.svg)\)$/gm, (m, f) => `<figure>${readFileSync(new URL(f, AD), 'utf8').trim().replace(/\n\s*/g, '')}</figure>`));
  const html = `<!doctype html><html lang="de"><head><meta charset="utf-8"><title>${d.title} (${d.name}) ${d.version}</title><style>${css}</style></head><body>
<section class="cover"><small>AppDesign</small><h1>${d.cover}</h1><p><b>${d.name}</b><br>${d.line}</p><footer>Version ${d.version}<br>Stand ${d.date}${d.state ? `<br>${d.state}` : ''}</footer></section>
<nav class="toc"><h2>Inhalt</h2><ol>${toc.map(t => `<li class="d${t.depth}"><a href="#${t.id}"><span>${t.text}</span><i></i><b data-page="${t.id}">00</b></a></li>`).join('')}</ol></nav><main>${linkReferences(body, d.title)}</main></body></html>`;
  const page = await browser.newPage(), failed = [];
  page.on('pageerror', e => failed.push(e.message));
  await page.setContent(html);
  await page.addScriptTag({ path: req.resolve('mermaid/dist/mermaid.min.js') });
  await page.evaluate(async () => {
    mermaid.initialize({ startOnLoad: false, theme: 'base', fontFamily: 'Inter, sans-serif', flowchart: { useMaxWidth: true, htmlLabels: true, curve: 'basis', wrappingWidth: 460, padding: 10, nodeSpacing: 34, rankSpacing: 38 },
      themeVariables: { fontSize: '14px', primaryColor: '#e9f2ff', primaryBorderColor: '#0a84ff', primaryTextColor: '#1c1c1e', lineColor: '#6e6e73', secondaryColor: '#f2f2f7', tertiaryColor: '#f7f7fa', clusterBkg: '#f7f7fa', clusterBorder: '#c7c7cc', edgeLabelBackground: '#ffffff' } });
    await document.fonts.ready;
    // Klasse ‚diagram‘ statt ‚mermaid‘: sonst zeichnet Mermaid schon beim Laden, ohne die Einstellungen oben
    // Kurze Tabellen und Codeblöcke bleiben auf einer Seite; Spalte 1 bricht nur bei langem Text um
    for (const t of document.querySelectorAll('table')) { if (t.offsetHeight < 420) t.classList.add('keep'); for (const c of t.querySelectorAll('td:first-child')) if (c.textContent.length < 26) c.classList.add('short'); for (const c of t.querySelectorAll('td:first-child')) if (c.textContent.trim().length < 8) c.classList.add('number'); }
    for (const c of document.querySelectorAll('td code')) if (c.textContent.length < 26) c.classList.add('whole');   // Namen nie mitten im Wort trennen
    for (const c of document.querySelectorAll('pre.code')) if (c.offsetHeight < 330) c.classList.add('keep');
    const sources = new Map([...document.querySelectorAll('pre.diagram')].map(p => [p, p.textContent]));
    await mermaid.run({ querySelector: 'pre.diagram' });
    // Ein breites Diagramm wird im A4-Format unleserlich klein: dann von oben nach unten zeichnen
    const scale = p => { const g = p.querySelector('svg'); return Math.min(1, 665 / g.viewBox.baseVal.width, 567 / g.viewBox.baseVal.height); };
    for (const [p, text] of sources) if (/^flowchart LR/.test(text.trim()) && scale(p) < .72) {
      const before = scale(p), old = p.innerHTML; p.removeAttribute('data-processed'); p.textContent = text.replace('flowchart LR', 'flowchart TB'); await mermaid.run({ nodes: [p] });
      if (scale(p) <= before) p.innerHTML = old;
    }
    window.smallest = [...sources.keys()].map(p => [Math.round(scale(p) * 100), p.textContent.trim().slice(0, 40)]).sort((a, b) => a[0] - b[0]).slice(0, 5);
  });
  const open = await page.evaluate(() => [...document.querySelectorAll('pre.diagram')].filter(p => !p.querySelector('svg') || p.querySelector('.error-icon')).length);
  if (open || failed.length) throw new Error(`${open} Diagramm(e) nicht gezeichnet ${failed.join(' · ')}`);
  const line = t => `<div style="width:100%;font:7.5pt Inter,sans-serif;color:#6e6e73;padding:0 17mm;display:flex;justify-content:space-between">${t}</div>`;
  const print = path => page.pdf({ ...(path ? { path } : {}), format: 'A4', printBackground: true, preferCSSPageSize: true, displayHeaderFooter: true, tagged: true, outline: true,
    headerTemplate: line(`<span>${d.title} ${d.version}</span><span style="color:#0060df">↑ Inhalt · ${d.name}</span>`), footerTemplate: line(`<span>Stand ${d.date}</span><span>Seite <span class="pageNumber"></span> von <span class="totalPages"></span></span>`) });
  const setPages = found => page.evaluate(f => [...document.querySelectorAll('.toc b')].filter(b => { const n = f[b.dataset.page]; const same = b.textContent === String(n); b.textContent = n ?? '?'; return !n || !same; }).length, found);
  await setPages(await pagesOf(await print()));
  const wrong = await setPages(await pagesOf(await print(fileURLToPath(new URL(`katalog/${d.href}`, AD)))));   // die Zahlen dürfen den Umbruch nicht verschoben haben
  if (wrong) throw new Error(`${d.title}: ${wrong} Seitenzahl(en) im Inhaltsverzeichnis stimmen nicht`);
  // Mit den Augen eines Lesers (Zusammenarbeitsmodell 2.3): kein Sprung ins Leere, keine zerfallene Tabelle, kein Diagramm mit unlesbar kleiner Schrift
  if (process.env.READER_GEGENPROBE) await page.evaluate(() => { document.querySelector('main').insertAdjacentHTML('beforeend', '<a href="#fehlt">Gegenprobe</a><p>| lose | Zeile |</p>'); window.smallest[0][0] = 40; });   // muss alle drei melden
  const reader = await page.evaluate(() => [...[...document.querySelectorAll('a[href^="#"]')].filter(a => !document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1)))).map(a => `Verweis ‚${a.textContent}‘ führt ins Leere`),
    ...[...document.querySelectorAll('main p')].filter(p => /^\||\|\s*---/.test(p.textContent.trim())).map(p => `Tabellenzeile steht als Text da: ‚${p.textContent.trim().slice(0, 40)}‘`),
    ...window.smallest.filter(([percent]) => percent < 50).map(([percent, text]) => `Diagramm ‚${text}‘ ist nur ${percent} % groß`)]);
  if (reader.length) throw new Error(`${d.title}: ${reader.join(' · ')}`);
  if (process.env.DOCUMENTS_REPORT) console.log(await page.evaluate(() => [window.smallest, [...document.querySelectorAll('a.ref')].map(a => a.textContent).length]));
  await page.close();
  const links = await linkToContents(fileURLToPath(new URL(`katalog/${d.href}`, AD)));
  console.log(`✓ katalog/${d.href} · Version ${d.version} · ${(d.src.match(/^```mermaid/gm) || []).length} Diagramme · ${links} Seiten mit Link zum Inhalt\n  Vor dem Weitergeben jede Seite als Leser ansehen (Zusammenarbeitsmodell 2.3)`);
}
  writeFileSync(listFile, `// Erzeugt von werkzeug/architektur.mjs, nicht von Hand ändern: die Dokumente unter ‚Grundlagen‘ im Bean-Katalog\nconst DOCUMENTS = ${JSON.stringify(DOCS.map(({ id, title, name, version, date, state = '', href, sum }) => ({ id, title, name, version, date, state, href, sum })), null, 1)};\n`);
  const out = resolve(dir, 'ausgabe'); mkdirSync(out, { recursive: true });
  for (const d of DOCS) { const to = resolve(out, `${d.title} ${d.version}.pdf`); copyFileSync(new URL(`katalog/${d.href}`, AD), to); console.log(`  Zum Weitergeben: ${to}`); }
} catch (e) { console.error(`✗ Dokumente: ${e.message}`); process.exitCode = 1; } finally { await browser.close(); }
