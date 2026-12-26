// Prüfungen der Bean quicklook (Zentralkern-Architektur 7.2 und 15, APD-149). Aufruf: node tests/bean.mjs quicklook. Die Fälle S-35 bis S-43 (APD-149) stammen aus tests/katalog.mjs.
// Die geteilte Datei bleibt nach jedem Teilen in der Liste der Ereignisse, dort vergleicht tests/bean.mjs sie Zeichen für Zeichen, alt gegen neu.
// Anderswo geprüft: der Dateiname in der Meldung (R-10.8) und ihre Höhe in alert; Umbruch in Tabellen (R-6.3) und Mustertabelle (R-6.2, R-6.7) an echten Ausgaben in tests/hig.mjs; Kacheln und Tabellen der App (R-6.1, R-6.6) in tests/hig.mjs; Zähler und Muster der Dateinamen im Prüfskript der App; Abgleichbericht in backup und tests/abgleich.mjs; breites Fenster (R-4.8) in sheet; R-1.13 in tests/beans.mjs. Nur am Gerät (G-11): das echte Teilen- und Drucken-Menü.
import { quicklookHandle } from './handle.mjs';

const behaviour = { dark: false };
const NAME = 'Vorführung hoch 2026.12.22 V001', WIDE = 'Vorführung quer 2026.12.22 V001', HINT = 'Wenn du ‚In Dateien sichern‘ gewählt hast, liegt die Datei im gewählten Ordner.', PRINT_HINT = 'Dort über ‚Teilen‘ → ‚In Dateien sichern‘ als PDF ablegen.';
const complete = (type, title, completed = true) => `complete – ${type} · Ausgabe ${title} · completed ${completed}`;
const TABLE = { h1: 26.67, text: 14.67, created: [12, 'rgb(107, 107, 107)'], header: ['linear-gradient(rgb(255, 255, 255) 0%, rgb(255, 255, 255) 25%, rgb(246, 246, 246) 50%, rgb(233, 233, 233) 75%, rgb(217, 217, 217) 100%)', '700', 'rgb(165, 165, 165)'], cell: ['rgb(153, 153, 153)', '1px', '6px 8px', 'left', 'top'], outer: ['rgb(165, 165, 165)', 'rgb(165, 165, 165)'], zebra: ['rgba(0, 0, 0, 0)', 'rgb(245, 245, 245)', 'rgba(0, 0, 0, 0)'], whole: 'avoid', exact: 'exact' };
const open = async (t, prefix) => { const h = quicklookHandle(t.page, t.settle); await h.run('preview', prefix); await t.settle(); return h; };
const checkPreview = async (t, h, name, width) => {
  const p = await h.preview(), text = JSON.stringify(p); t.is('APD-149/S-35 Kopf mit Dateiname, Kapsel, ohne Häkchen', [p.title, p.name, p.capsule, p.check, p.inside], ['Vorschau', name, ['PDF', 'Teilen'], 0, true]); t.is('APD-149/S-35 R-6.4 immer hell, volle Fensterbreite', [p.colours, p.full], [['rgb(255, 255, 255)', 'rgb(0, 0, 0)', 'light'], true]);
  t.ok(`APD-149/S-35 mindestens ${width} px breit, sonst seitlich wischbar (${text})`, p.page >= width - 1 && (p.swipes || p.room >= p.page) && p.overflow === 'auto' && p.minimum === `${width}px`); if (p.link) t.is('Links in einem neuen Fenster', p.link, ['_blank', 'noopener']); t.is('R-6.3 kein Text ragt hinaus', p.overflowing, 0);
};
// Teilen auf einem Weg: Meldung, blaue Quelle, complete genau einmal. Die Datei kommt danach in die Ereignisse
const share = (how, sign, text, completed) => async t => {
  const h = quicklookHandle(t.page, t.settle); await h.mock(how); await t.events(); await h.run('share'); await t.settle(); t.is(`APD-149/S-37 ${how}: Meldung`, await h.message(), { title: 'Ausgabe hoch', text: `${sign} ${text.replace('‹Datei›', `${NAME}.html`)}`, reminder: false });
  t.is('blau, bis die Meldung zu ist; complete genau einmal', [(await h.state()).held, await t.events()], [['output.share'], [complete('share', 'hoch', completed)]]); await t.page.evaluate(() => { for (const f of window.__out.files) window.__events.push(`Datei ${f.join(' · ')}`); });
};
const closed = async (t, held = []) => { const h = quicklookHandle(t.page, t.settle); await h.closeMessage(); await t.settle(); t.is('danach nichts mehr davon blau', [(await h.state()).held, await h.message()], [held, null]); };
const own = (page, item, options = {}) => page.evaluate(([item, options]) => { window.ownItem = item; window.own = AD.createQuicklook({ item: () => window.ownItem, commands: AD.createCommands(), prefix: 'probe', ...options }); }, [item, options]);
const LONG_NAME = `Reiselogbuch ${'Australien und Neuseeland mit Zwischenstopp in Singapur '.repeat(4).trim()}`;
const rows = n => `<div class="rt"><h1>Lang</h1><table class="grid"><thead><tr><th>Ort</th><th>Notiz</th></tr></thead><tbody>${Array.from({ length: n }, (_, i) => `<tr><td>Ort ${i + 1}</td><td>Donaudampfschifffahrtsgesellschaftskapitän ${'und weiter '.repeat(12)}</td></tr>`).join('')}</tbody></table></div>`;

export default {
  objects: () => window.own ? { own: window.own } : {},
  steps: [
    ['Menü der Ausgabe', async t => {
      const h = quicklookHandle(t.page, t.settle); t.is('die Befehle stehen in commands', await t.page.evaluate(() => ['#bkQuHoch', '#bkQuQuer'].map(s => [...document.querySelectorAll(`${s} [data-command]`)].map(b => b.dataset.command))), [['output.preview', 'output.pdf', 'output.share', 'output'], ['wide.preview', 'wide.pdf', 'wide.share', 'wide']]); await h.menu(); await t.settle();
      t.is('G-11 HTML über das Teilen-Menü, PDF über das Drucken-Menü', await t.page.evaluate(() => [...document.querySelectorAll('.menu .mi')].map(e => [e.textContent.trim(), e.nextElementSibling?.classList.contains('sub') ? e.nextElementSibling.textContent.trim() : ''])), [['Vorschau', ''], ['HTML', 'Im Teilen-Menü ‚In Dateien sichern‘ wählen'], ['PDF (mit iOS 27 zurzeit nicht möglich)', 'Im Drucken-Menü Teilen, dann ‚In Dateien sichern‘']]);
    }],
    ['HTML aus dem Menü', async t => { const h = quicklookHandle(t.page, t.settle); await h.mock(); await t.events(); await t.page.locator('.menu .mi').filter({ hasText: 'HTML' }).evaluate(b => b.click()); await t.settle(); t.is('teilt die Datei, blau ist das Menü', [(await h.out()).files.map(f => f[0]), (await h.state()).held, await t.events()], [[`${NAME}.html`], ['output'], [complete('share', 'hoch')]]); await closed(t); }, behaviour],
    ['Vorschau hoch', async t => { const h = await open(t, 'output'); await checkPreview(t, h, NAME, 760); t.is('R-6.2 Mustertabelle', await h.table('#dlg .ad-quicklook'), TABLE); t.is('erhöht keinen Zähler, meldet nichts', await t.events(), []); }],
    ['Vorschau ganz rechts', async t => { const h = quicklookHandle(t.page, t.settle); await t.page.evaluate(() => document.documentElement.style.setProperty('--safe-right', '59px')); await t.settle(); const s = await h.scroll(1); await t.settle(); if (t.phone) t.is(`APD-149/S-36 R-1.7 endet vor der Aussparung (${JSON.stringify(s)})`, [s.x > 0, s.gap >= 59], [true, true]); }],
    ['Vorschau gedreht', async t => { await t.page.evaluate(() => document.documentElement.style.removeProperty('--safe-right')); await (t.phone ? t.resize(812, 402) : t.resize(834, 1162)); await quicklookHandle(t.page, t.settle).redraw(); await checkPreview(t, quicklookHandle(t.page, t.settle), NAME, 760); }],
    ['Vorschau zurückgedreht', async t => { await (t.phone ? t.resize(402, 812) : t.resize(1194, 802)); }],
    ['Aus der Vorschau teilen', async t => { const h = quicklookHandle(t.page, t.settle); if (!(await h.state()).preview) await open(t, 'output'); await h.mock(); await t.events(); await h.inPreview('share'); await t.settle(); const s = await h.state(); t.is('APD-149/S-37 sie bleibt offen, blau sind ihre Quelle und darin die eigene Schaltfläche', [s.preview, s.held, (await h.message()).title, await t.events()], [true, ['output.preview', 'Vorschau output.share'], 'Ausgabe hoch', [complete('share', 'hoch')]]); }],
    ['Aus der Vorschau drucken', async t => { const h = quicklookHandle(t.page, t.settle); await closed(t, ['output.preview']); await t.events(); await h.inPreview('pdf'); await t.settle(); t.is('ebenso', [(await h.state()).held, (await h.out()).prints.length, await t.events()], [['output.preview', 'Vorschau output.pdf'], 1, [complete('print', 'hoch')]]); await closed(t, ['output.preview']); await h.closePreview(); await t.settle(); t.is('zu', [(await h.state()).preview, await t.page.locator('#dlg[open]').count()], [false, 0]); }, behaviour],
    ['Vorschau hoch zu', async t => { const h = quicklookHandle(t.page, t.settle); if (await h.message()) await closed(t, ['output.preview']); if ((await h.state()).preview) await h.closePreview(); await t.settle(); await t.events(); }],
    ['Vorschau quer', async t => { await checkPreview(t, await open(t, 'wide'), WIDE, 960); }],
    ['Vorschau quer zu', async t => { await quicklookHandle(t.page, t.settle).closePreview(); await t.settle(); }],
    ['Geteilt', share('shared', '✅', `Teilen-Menü abgeschlossen für ‹Datei› ${HINT}`, true)],
    ['Die Datei', async t => {
      const h = quicklookHandle(t.page, t.settle), [[name, type, text]] = (await h.out()).files, css = await t.page.evaluate(() => AD.outputCss('.rt')); t.is('eine HTML-Datei', [name, type], [`${NAME}.html`, 'text/html']);
      t.is('Gerüst Zeichen für Zeichen', text.replace(css, '‹CSS›').replace(/<body>[^]*<\/body>/, '<body>‹Inhalt›</body>'), `<!doctype html>\n<html lang="de"><head><meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${NAME}</title>\n<style>body { margin: 24px; background: #fff; color: #000; } @media print { body { margin: 0; } }</style>\n<style>‹CSS›</style></head>\n<body>‹Inhalt›</body></html>`);
      t.is('R-6.4 derselbe Inhalt wie in der Vorschau', await t.page.evaluate(text => { const d = new DOMParser().parseFromString(text, 'text/html'); return [d.querySelectorAll('.rt').length, d.querySelector('h1').textContent, d.querySelectorAll('tbody tr').length, d.querySelector('a').getAttribute('href')]; }, text), [1, 'Hochformat', 4, 'https://www.apple.com/de/']);
    }, behaviour],
    ['Geteilt, zu', t => closed(t)],
    ['Abgebrochen', share('abort', '⚠️', 'Teilen-Menü abgebrochen – nicht gespeichert: ‹Datei›', false)], ['Abgebrochen, zu', t => closed(t)],
    ['Gescheitert', share('error', '⚠️', 'Konnte nicht übergeben werden: ‹Datei›', false), behaviour], ['Gescheitert, zu', t => closed(t), behaviour],
    ['Ohne Teilen-Menü', share('none', '✅', 'Wird geladen: ‹Datei› Du findest die Datei in der Dateien-App unter ‚Downloads‘.', true), behaviour], ['Ohne Teilen-Menü, zu', t => closed(t), behaviour],
    ['Teilen läuft', async t => { const h = quicklookHandle(t.page, t.settle); await h.mock('wait'); await t.events(); await h.run('share'); await t.settle(); await h.run('share'); await h.run('share', 'wide'); await t.settle(); t.is('APD-149/S-38 R-3.3 kein zweites Teilen-Menü, keine Meldung', [(await h.out()).files.length, await h.message(), (await h.state()).held, await t.events()], [1, null, ['output.share'], []]); }],
    ['Teilen fertig', async t => { const h = quicklookHandle(t.page, t.settle); await h.finish(); await t.settle(); t.is('APD-149/S-38 genau eine Meldung', [(await h.message()).title, await t.events()], ['Ausgabe hoch', [complete('share', 'hoch')]]); await closed(t); }],
    ['PDF', async t => {
      const h = quicklookHandle(t.page, t.settle); await h.mock(); await t.events(); await h.run('pdf'); await t.settle(); t.is('APD-149/S-39 beim Drucken: Dateiname als Titel, Inhalt, Seitenlage', (await h.out()).prints, [{ title: NAME, h1: ['Hochformat'], size: ['210mm 297mm'] }]);
      t.is('Meldung, blaue Quelle, complete', [await h.message(), (await h.state()).held, await t.events()], [{ title: 'Ausgabe hoch', text: `✅ Drucken-Menü geöffnet für ${NAME}.pdf ${PRINT_HINT}`, reminder: false }, ['output.pdf'], [complete('print', 'hoch')]]);
    }],
    ['Im Druck', async t => {
      await t.page.emulateMedia({ media: 'print' }); await t.settle(); const h = quicklookHandle(t.page, t.settle);
      t.is('R-6.4 nur der Inhalt, weiß, nichts auf Bildschirmhöhe begrenzt', await t.page.evaluate(() => { const s = [document.documentElement, document.body].map(e => getComputedStyle(e)), seen = [...document.body.children].filter(e => getComputedStyle(e).display !== 'none' && !/^(SCRIPT|STYLE)$/.test(e.tagName)).map(e => e.id || e.className); return [seen, s.map(c => c.backgroundColor), s.some(c => /hidden/.test(c.overflowY)), s[1].paddingLeft]; }), [['printout'], ['rgb(255, 255, 255)', 'rgb(255, 255, 255)'], false, '0px']);
      t.is('R-6.2 dieselbe Mustertabelle', await h.table('#printout'), TABLE);
    }],
    ['Nach dem Druck', async t => { await t.page.emulateMedia({ media: null }); await t.settle(); await closed(t); const s = await quicklookHandle(t.page, t.settle).state(); t.is('APD-149/S-39 Titel und Druckbereich wie vorher', [s.title, s.printout], ['Bean-Katalog', 0]); }],
    ['Drucken übergangen', async t => {
      const h = quicklookHandle(t.page, t.settle); await h.mock('shared', 'ignored'); await t.events(); await h.run('pdf'); await t.settle(); t.is('APD-149/S-40 kein complete, der Titel bleibt bis zum Schließen', [(await h.out()).prints.length, await t.events(), (await h.state()).title], [1, [], NAME]); await closed(t); const s = await h.state(); t.is('danach wie vorher', [s.title, s.printout], ['Bean-Katalog', 0]);
      await t.page.evaluate(() => { dispatchEvent(new Event('beforeprint')); dispatchEvent(new Event('afterprint')); }); t.is('späteres Drucken der Seite meldet nichts nach', await t.events(), []);
    }, behaviour],
    ['Seitenmaß', async t => {
      const h = quicklookHandle(t.page, t.settle); await h.mock(); for (const [prefix, css, pt] of [['output', '210mm 297mm', '595×842'], ['wide', '297mm 210mm', '842×595'], ['output', '210mm 297mm', '595×842']]) {
        await h.run('pdf', prefix); await t.settle(); t.is(`APD-149/S-41 ${prefix}: @page`, (await h.out()).prints.at(-1).size, [css]);
        if (t.browser === 'chromium') { const pdf = (await t.page.pdf({ preferCSSPageSize: true })).toString('latin1'); t.is(`APD-149/S-41 ${prefix}: Maß im PDF (pt)`, [...new Set([...pdf.matchAll(/\/MediaBox\s*\[\s*0\s+0\s+([\d.]+)\s+([\d.]+)/g)].map(m => `${Math.round(m[1])}×${Math.round(m[2])}`))], [pt]); } await closed(t); }
      await t.events();
    }, behaviour],
    // Beide in einem Zug: 50 ms später druckt das erste schon
    ['Zwei zugleich', async t => { const h = quicklookHandle(t.page, t.settle); await h.mock(); await t.page.evaluate(() => { for (const c of ['output.pdf', 'wide.pdf']) document.querySelector(`#bkProbe [data-command="${c}"]`).click(); }); await t.settle(); t.is('APD-149/S-41 es druckt nur das zweite', (await h.out()).prints, [{ title: WIDE, h1: ['Querformat'], size: ['297mm 210mm'] }]); while (await h.message()) { await h.closeMessage(); await t.settle(); } const s = await h.state(); t.is('danach Titel und Druckbereich wie vorher', [s.title, s.printout, s.held], ['Bean-Katalog', 0, []]); await t.events(); }, behaviour],
    ['Ohne Erinnerung', async t => { const h = quicklookHandle(t.page, t.settle); for (const [how, command, expected] of [['abort', 'share', false], ['error', 'share', false], ['shared', 'pdf', true]]) { await h.mock(how); await h.run(command, 'wide'); await t.settle(); t.is(`APD-149/S-42 ${command} ${how}: Erinnerung`, (await h.message()).reminder, expected); await closed(t); } await t.events(); }, behaviour],
    ['Mit Erinnerung ans Backup', async t => { const h = quicklookHandle(t.page, t.settle); await h.mock(); await h.run('share', 'wide'); await t.settle(); t.is('APD-149/S-42 R-9.1 heute noch kein Backup', [(await h.message()).reminder, await t.page.locator('#msg #result').innerText().then(x => x.includes(`${WIDE}.html`))], [true, true]); }],
    ['Backup aus der Meldung', async t => { const h = quicklookHandle(t.page, t.settle); await t.page.locator('#msg #reminder button').evaluate(b => b.click()); await t.settle(); t.is('gesichert', await t.page.locator('#msg #reminder button').count(), 0); await closed(t); await h.run('share', 'wide'); await t.settle(); t.is('APD-149/S-42 heute schon eins: keine Erinnerung', (await h.message()).reminder, false); await closed(t); await t.events(); }],
    ['Langer Name', async t => {
      const h = quicklookHandle(t.page, t.settle); await own(t.page, { title: 'Ausgabe', name: LONG_NAME, html: rows(3), css: await t.page.evaluate(() => AD.outputCss('.rt')) }); await h.mock(); await t.page.evaluate(() => own.preview({ sourceItem: '#bkQuHoch button' })); await t.settle(); const p = await h.preview(); t.is('APD-149/S-43 offen, der Kopf passt, keine Zelle läuft über', [await t.page.evaluate(() => own.open), p.inside, p.overflowing, p.name], [true, true, 0, LONG_NAME]);
    }],
    ['Langer Name in der Meldung', async t => { const h = quicklookHandle(t.page, t.settle); await h.closePreview(); await t.settle(); await t.page.evaluate(() => own.print({ sourceItem: '#bkQuHoch button' })); await t.settle(); t.ok('APD-149/S-43 R-10.8 der ganze Name', (await h.message()).text.includes(`${LONG_NAME}.pdf`)); }],
    ['Langer Name, zu', t => closed(t)],
    ['Sehr langer Inhalt', async t => {
      const h = quicklookHandle(t.page, t.settle); await t.page.evaluate(html => { window.ownItem = { ...window.ownItem, name: 'Lang', html }; own.preview({ sourceItem: '#bkQuHoch button' }); }, rows(200)); await t.settle(); const s = await h.scroll(0, 1); t.ok('APD-149/S-43 rollt', s.y > 0); await h.closePreview(); await t.settle();
      await t.page.evaluate(() => own.print({ sourceItem: '#bkQuHoch button' })); await t.settle(); if (t.browser === 'chromium') t.ok('R-6.4 das PDF hat mehrere Seiten', ((await t.page.pdf({ preferCSSPageSize: true })).toString('latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length > 3); await closed(t);
    }, behaviour],
    ['Leerer Inhalt', async t => { await t.page.evaluate(() => { window.ownItem = { title: 'Ausgabe', name: 'Leer', html: '<div class="rt"><h1>Leer</h1><p>Keine Einträge</p></div>', css: AD.outputCss('.rt') }; own.preview({ sourceItem: '#bkQuHoch button' }); }); await t.settle(); t.is('APD-149/S-43', [await t.page.locator('#dlg .rt').innerText()].map(x => x.replace(/\s+/g, ' ').trim()), ['Leer Keine Einträge']); }],
    ['Leerer Inhalt, zu', async t => { await quicklookHandle(t.page, t.settle).closePreview(); await t.settle(); }],
    ['Nichts auszugeben', async t => { const h = quicklookHandle(t.page, t.settle); await t.events(); await t.page.evaluate(() => { window.ownItem = null; own.preview(); own.share(); own.print(); }); await t.settle(); const s = await h.state(); t.is('APD-149/S-43 es geschieht nichts', [s, await h.message(), await t.events()], [{ held: [], title: 'Bean-Katalog', printout: 0, preview: false }, null, []]); }, behaviour],
    ['Schnittstelle', async t => {
      t.is('Standardwerte, Ereignis, abmelden, falsche Werte', await t.page.evaluate(async () => {
        const commands = AD.createCommands(), it = { title: 'T <b>', name: 'N <i>&', html: '<p class="rt">x</p>' }, q = AD.createQuicklook({ item: () => it, commands }), seen = [], error = console.error, said = [], r = { standard: [q.prefix, q.orientation, q.pageWidth, q.backup, q.open, q.commands === commands] };
        const bad = q.on('complete', () => { throw new Error('Fehler der App'); }), off = q.on('complete', e => seen.push([e.item === it, e.activityType, e.completed])); q.on('gibtesnicht', () => {})(); q.on('complete', 'keine Funktion'); console.error = e => said.push(e.message ?? e); q.share(); while (!document.querySelector('#msg[open]')) await __idle(); r.escaped = document.querySelector('#msg h3').textContent; r.file = window.__out.files.at(-1).slice(0, 1).concat(window.__out.files.at(-1)[2].match(/<title>.*<\/title>/)); off(); bad(); document.querySelector('#msg [data-x]').click(); await __idle(); await __idle(); r.seen = seen;
        const wrong = AD.createQuicklook({ prefix: 'x' }); console.error = error; r.said = [...new Set(said)]; r.open = wrong.open; return r;
      }), { standard: ['output', 'portrait', 760, null, false, true], escaped: 'T <b>', file: ['N <i>&.html', '<title>N &lt;i&gt;&amp;</title>'], seen: [[true, 'share', true]], said: ['Fehler der App', 'quicklook: item (Funktion) und commands sind Pflicht'], open: false }); await t.settle();
    }, behaviour],
  ],
  counterchecks: {
    rule: { red: ['test'], both: true, file: 'beans/quicklook/bean.js', from: "complete(it, 'share', result === 'shared' || result === 'downloaded');", to: "complete(it, 'share', true);", steps: ['Abgebrochen'] },
    behaviour: { red: ['test', 'compare'], file: 'beans/quicklook/bean.js', from: "area.innerHTML = '';", to: '', steps: ['PDF', 'Nach dem Druck'] },
    structure: { red: ['compare'], file: 'beans/quicklook/bean.js', from: "a.rel = 'noopener'; });", to: "a.rel = 'noopener'; a.title = 'x'; });", steps: ['Vorschau quer'] },
    appearance: { red: ['picture'], file: 'beans/quicklook/bean.js', from: 'border: 1px solid #999; padding: 6px 8px;', to: 'border: 1px solid #aaa; padding: 6px 8px;', steps: ['Vorschau quer'] },
  },
};
