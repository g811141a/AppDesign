// AppDesign · werkzeug/architektur.mjs – baut die PDF-Dokumente des Bean-Katalogs (Zentralkern-Architektur 21.2): Titelseite, Inhaltsverzeichnis, Diagramme (Mermaid), Lesezeichen,
// dazu katalog/catalog-documents.js mit Titel, Version, Stand und Prüfsumme je Dokument – daraus zeichnet der Katalog die Links unter ‚Grundlagen‘.
//   node werkzeug/architektur.mjs --module <Ordner>   PDF jedes geänderten Dokuments und katalog/catalog-documents.js schreiben
//   node werkzeug/architektur.mjs --check             Rückgabewert 1, wenn ein Text seit seinem PDF geändert ist oder Version und Änderungsverlauf nicht zusammenpassen
//                                                     (läuft in doku-regeln, tests/doku.mjs checkKatalog; Gegenprobe DOCUMENTS_GEGENPROBE=1)
// <Ordner>: außerhalb der Repos, darin npm install marked@18 mermaid@13 pdf-lib@1.17.1 playwright@1.56.1 (nur zum Bauen, nichts davon wird ausgeliefert).
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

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
if (errors.length) { console.error(errors.map(e => `✗ Dokumente: ${e}`).join('\n')); process.exit(1); }
if (argv.includes('--check')) { console.log(`✓ Dokumente: ${DOCS.map(d => `${d.title} ${d.version}`).join(', ')} – Text, Änderungsverlauf und PDF passen zusammen`); process.exit(0); }

const dir = argv[argv.indexOf('--module') + 1];
if (!argv.includes('--module') || !dir) { console.error('✗ Dokumente: --module <Ordner> fehlt (siehe Kopf dieser Datei)'); process.exit(1); }
const req = createRequire(resolve(dir) + '/'), { marked } = req('marked'), { chromium } = req('playwright'), { PDFDocument, PDFName } = req('pdf-lib');

// Oben rechts auf jeder Seite nach dem Inhaltsverzeichnis: Tipp auf ‚↑ Inhalt‘ springt dorthin. Der Browser kann im Seitenkopf keine Links, darum nachträglich; die Fläche ist mit 75 × 16 mm groß genug für den Finger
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
    const safe = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return lang === 'mermaid' ? `<figure><pre class="mermaid">${safe}</pre></figure>\n` : `<pre class="code"><code>${safe}</code></pre>\n`;
  },
} });
const css = `
  @page { size: A4; margin: 20mm 17mm 18mm; } @page :first { margin: 0; }
  * { box-sizing: border-box; } html { -webkit-print-color-adjust: exact; }
  body { font: 10pt/1.5 Inter, -apple-system, sans-serif; color: #1c1c1e; margin: 0; hyphens: auto; }
  .cover { height: 297mm; padding: 60mm 24mm 24mm; background: linear-gradient(160deg, #0a84ff, #0040a8); color: #fff; display: flex; flex-direction: column; break-after: page; }
  .cover small { font-size: 12pt; opacity: .85; } .cover h1 { font-size: 44pt; line-height: 1.08; hyphens: none; margin: 6mm 0; letter-spacing: -.02em; } .cover p { font-size: 15pt; line-height: 1.45; max-width: 130mm; margin: 0; }
  .cover footer { margin-top: auto; font-size: 11pt; line-height: 1.6; }
  .toc { break-after: page; } .toc h2 { break-before: auto; } .toc ol { list-style: none; margin: 0; padding: 0; columns: 2; column-gap: 10mm; font-size: 8.6pt; line-height: 1.4; }
  .toc li { margin: 0 0 .7mm; break-inside: avoid; } .toc .d2 { font-weight: 600; margin-top: 1.7mm; } .toc .d3 { padding-left: 5mm; color: #48484a; } .toc a { color: inherit; text-decoration: none; }
  h2 { font-size: 20pt; line-height: 1.2; letter-spacing: -.01em; margin: 0 0 4mm; padding-bottom: 2mm; border-bottom: 1.5pt solid #0a84ff; margin-top: 12mm; break-after: avoid; hyphens: none; } h2.new { break-before: page; margin-top: 0; }
  h3 { font-size: 13pt; margin: 7mm 0 2mm; break-after: avoid; hyphens: none; }
  p, ul, ol { margin: 0 0 3mm; } li { margin-bottom: .8mm; } a { color: #0060df; }
  code { font: 8.6pt/1.4 "DejaVu Sans Mono", monospace; background: #f2f2f7; border-radius: 3px; padding: .2mm 1mm; hyphens: none; overflow-wrap: anywhere; }
  pre.code { background: #f7f7fa; border: .5pt solid #d1d1d6; border-radius: 6px; padding: 3mm 3.5mm; margin: 0 0 4mm; white-space: pre-wrap; } pre.code code { background: none; padding: 0; font-size: 7pt; }
  table { width: 100%; border-collapse: collapse; margin: 1mm 0 4mm; font-size: 8.8pt; line-height: 1.4; } th { text-align: left; background: #e9f2ff; } th:empty { padding: 0; }
  th, td { border: .5pt solid #d1d1d6; padding: 1.3mm 1.8mm; vertical-align: top; } tr { break-inside: avoid; } thead { display: table-header-group; } td code { font-size: 7.8pt; } td:first-child strong, td:first-child code { white-space: nowrap; }
  blockquote { margin: 0 0 4mm; padding: 2mm 4mm; border-left: 2.5pt solid #0a84ff; background: #f2f7ff; } blockquote p { margin: 0; }
  figure { margin: 3mm 0 5mm; text-align: center; break-inside: avoid; } figure svg { max-width: 100% !important; max-height: 150mm; height: auto; }`;
const browser = await chromium.launch();
try {
for (const d of DOCS.filter(x => !x.current)) {
  doc = d; toc = [];
  // Bilder aus dem Repo (SVG) kommen als Zeichnung ins PDF
  const body = marked.parse(d.src.replace(/^\*\*Version .*$/m, '').replace(/^!\[[^\]]*\]\(([\w./-]+\.svg)\)$/gm, (m, f) => `<figure>${readFileSync(new URL(f, AD), 'utf8').trim().replace(/\n\s*/g, '')}</figure>`));
  const html = `<!doctype html><html lang="de"><head><meta charset="utf-8"><title>${d.title} (${d.name}) ${d.version}</title><style>${css}</style></head><body>
<section class="cover"><small>AppDesign</small><h1>${d.cover}</h1><p><b>${d.name}</b><br>${d.line}</p><footer>Version ${d.version}<br>Stand ${d.date}${d.state ? `<br>${d.state}` : ''}</footer></section>
<nav class="toc"><h2>Inhalt</h2><ol>${toc.map(t => `<li class="d${t.depth}"><a href="#${t.id}">${t.text}</a></li>`).join('')}</ol></nav><main>${body}</main></body></html>`;
  const page = await browser.newPage(), failed = [];
  page.on('pageerror', e => failed.push(e.message));
  await page.setContent(html);
  await page.addScriptTag({ path: req.resolve('mermaid/dist/mermaid.min.js') });
  await page.evaluate(async () => {
    mermaid.initialize({ startOnLoad: false, theme: 'base', fontFamily: 'Inter, sans-serif', flowchart: { useMaxWidth: true, htmlLabels: true, curve: 'basis', wrappingWidth: 460, padding: 10, nodeSpacing: 34, rankSpacing: 38 },
      themeVariables: { fontSize: '14px', primaryColor: '#e9f2ff', primaryBorderColor: '#0a84ff', primaryTextColor: '#1c1c1e', lineColor: '#6e6e73', secondaryColor: '#f2f2f7', tertiaryColor: '#f7f7fa', clusterBkg: '#f7f7fa', clusterBorder: '#c7c7cc', edgeLabelBackground: '#ffffff' } });
    await document.fonts.ready;
    await mermaid.run({ querySelector: 'pre.mermaid' });
  });
  const open = await page.evaluate(() => [...document.querySelectorAll('pre.mermaid')].filter(p => !p.querySelector('svg') || p.querySelector('.error-icon')).length);
  if (open || failed.length) throw new Error(`${open} Diagramm(e) nicht gezeichnet ${failed.join(' · ')}`);
  const line = t => `<div style="width:100%;font:7.5pt Inter,sans-serif;color:#6e6e73;padding:0 17mm;display:flex;justify-content:space-between">${t}</div>`;
  await page.pdf({ path: fileURLToPath(new URL(`katalog/${d.href}`, AD)), format: 'A4', printBackground: true, preferCSSPageSize: true, displayHeaderFooter: true, tagged: true, outline: true,
    headerTemplate: line(`<span>${d.title} ${d.version}</span><span style="color:#0060df">↑ Inhalt · ${d.name}</span>`), footerTemplate: line(`<span>Stand ${d.date}</span><span>Seite <span class="pageNumber"></span> von <span class="totalPages"></span></span>`) });
  await page.close();
  const links = await linkToContents(fileURLToPath(new URL(`katalog/${d.href}`, AD)));
  console.log(`✓ katalog/${d.href} · Version ${d.version} · ${(d.src.match(/^```mermaid/gm) || []).length} Diagramme · ${links} Seiten mit Link zum Inhalt`);
}
  writeFileSync(listFile, `// Erzeugt von werkzeug/architektur.mjs, nicht von Hand ändern: die Dokumente unter ‚Grundlagen‘ im Bean-Katalog\nconst DOCUMENTS = ${JSON.stringify(DOCS.map(({ id, title, name, version, date, state = '', href, sum }) => ({ id, title, name, version, date, state, href, sum })), null, 1)};\n`);
} catch (e) { console.error(`✗ Dokumente: ${e.message}`); process.exitCode = 1; } finally { await browser.close(); }
