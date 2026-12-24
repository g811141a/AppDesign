// AppDesign · werkzeug/bauplan.mjs – baut katalog/bauplan.pdf aus ‚README - Bauplan.md‘ (Bauplan 18.2): Titelseite, Inhaltsverzeichnis, Diagramme (Mermaid), Lesezeichen.
//   node werkzeug/bauplan.mjs --module <Ordner>   PDF und katalog/bauplan.sha256 schreiben
//   node werkzeug/bauplan.mjs --check             Rückgabewert 1, wenn der Text seit dem letzten PDF geändert ist oder Version und Änderungsverlauf nicht zusammenpassen
// <Ordner>: außerhalb der Repos, darin npm install marked@18 mermaid@13 playwright@1.56.1 (nur zum Bauen, nichts davon wird ausgeliefert).
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const AD = new URL('../', import.meta.url), argv = process.argv.slice(2);
const src = readFileSync(new URL('README - Bauplan.md', AD), 'utf8'), sum = createHash('sha256').update(src).digest('hex');
const pdf = new URL('katalog/bauplan.pdf', AD), sumFile = new URL('katalog/bauplan.sha256', AD);
const [, version, date, state] = /^\*\*Version (\d+\.\d+\.\d+)\*\* · Stand (\d\d\.\d\d\.\d{4})(?: · (.+))?$/m.exec(src) || [];
const errors = [];
if (!version) errors.push('Zeile ‚**Version X.Y.Z** · Stand TT.MM.JJJJ‘ fehlt');
const newest = /## Änderungsverlauf[\s\S]*?\n\| (\d+\.\d+\.\d+) \|/.exec(src)?.[1];
if (newest !== version) errors.push(`Änderungsverlauf beginnt mit ${newest}, die Version ist ${version}`);
if (argv.includes('--check')) {
  if (!existsSync(pdf) || !existsSync(sumFile)) errors.push('katalog/bauplan.pdf fehlt');
  else if (readFileSync(sumFile, 'utf8').trim() !== sum) errors.push('das PDF passt nicht mehr zum Text – node werkzeug/bauplan.mjs --module <Ordner>');
}
if (errors.length) { console.error(errors.map(e => `✗ Bauplan: ${e}`).join('\n')); process.exit(1); }
if (argv.includes('--check')) { console.log(`✓ Bauplan ${version}: Text, Änderungsverlauf und PDF passen zusammen`); process.exit(0); }

const dir = argv[argv.indexOf('--module') + 1];
if (!argv.includes('--module') || !dir) { console.error('✗ Bauplan: --module <Ordner> fehlt (siehe Kopf dieser Datei)'); process.exit(1); }
const req = createRequire(resolve(dir) + '/'), { marked } = req('marked'), { chromium } = req('playwright');

const slug = t => t.toLowerCase().replace(/<[^>]+>/g, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
const toc = [];
marked.use({ renderer: {
  heading({ tokens, depth }) {
    const text = this.parser.parseInline(tokens), id = slug(text);
    if (depth === 1) return '';   // der Titel steht auf der Titelseite
    if (depth <= 3) toc.push({ depth, text, id });
    const fresh = depth === 2 && !/^(2|3|4|16|20|21|22)\.|^Änderungsverlauf/.test(text);   // kurze Kapitel schließen an
    return `<h${depth} id="${id}"${fresh ? ' class="new"' : ''}>${text}</h${depth}>\n`;
  },
  code({ text, lang }) {
    const safe = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return lang === 'mermaid' ? `<figure><pre class="mermaid">${safe}</pre></figure>\n` : `<pre class="code"><code>${safe}</code></pre>\n`;
  },
} });
const body = marked.parse(src.replace(/^\*\*Version .*$/m, ''));
const css = `
  @page { size: A4; margin: 20mm 17mm 18mm; } @page :first { margin: 0; }
  * { box-sizing: border-box; } html { -webkit-print-color-adjust: exact; }
  body { font: 10pt/1.5 Inter, -apple-system, sans-serif; color: #1c1c1e; margin: 0; hyphens: auto; }
  .cover { height: 297mm; padding: 60mm 24mm 24mm; background: linear-gradient(160deg, #0a84ff, #0040a8); color: #fff; display: flex; flex-direction: column; break-after: page; }
  .cover small { font-size: 12pt; opacity: .85; } .cover h1 { font-size: 54pt; line-height: 1.05; margin: 6mm 0; letter-spacing: -.02em; } .cover p { font-size: 15pt; line-height: 1.45; max-width: 130mm; margin: 0; }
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
const html = `<!doctype html><html lang="de"><head><meta charset="utf-8"><title>Bauplan ${version} – AppDesign als Framework</title><style>${css}</style></head><body>
<section class="cover"><small>AppDesign</small><h1>Bauplan</h1><p>Wie das Framework aufgebaut ist, wie Apps darauf entstehen und wie es weitergebaut wird</p><footer>Version ${version}<br>Stand ${date}${state ? `<br>${state}` : ''}</footer></section>
<nav class="toc"><h2>Inhalt</h2><ol>${toc.map(t => `<li class="d${t.depth}"><a href="#${t.id}">${t.text}</a></li>`).join('')}</ol></nav><main>${body}</main></body></html>`;

const browser = await chromium.launch();
try {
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
  await page.pdf({ path: fileURLToPath(pdf), format: 'A4', printBackground: true, preferCSSPageSize: true, displayHeaderFooter: true, tagged: true, outline: true,
    headerTemplate: line(`<span>Bauplan ${version}</span><span>AppDesign als Framework</span>`), footerTemplate: line(`<span>Stand ${date}</span><span>Seite <span class="pageNumber"></span> von <span class="totalPages"></span></span>`) });
  writeFileSync(sumFile, sum + '\n');
  console.log(`✓ katalog/bauplan.pdf · Version ${version} · ${(src.match(/^```mermaid/gm) || []).length} Diagramme`);
} catch (e) { console.error(`✗ Bauplan: ${e.message}`); process.exitCode = 1; } finally { await browser.close(); }
