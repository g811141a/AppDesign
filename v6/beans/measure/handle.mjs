// Prüf-Griff des Messmodus (Zentralkern-Architektur 15.3): Punkte im Mehr-Menü #adSeiteMehr der Vorführung von presentation und was aufgezeichnet wird
import { longpressHandle } from '../longpress/handle.mjs';
import { menuHandle } from '../menu/handle.mjs';

export const measureHandle = page => {
  const menu = menuHandle(page), item = page.locator('.menu .mi').filter({ hasText: 'Messung' }), SOURCE = '#adSeiteMehr';
  return {
    openMenu: () => menu.click(SOURCE), escape: () => menu.escape(), menus: () => menu.count(), source: () => menu.source(SOURCE), box: () => menu.box(),
    versionRow: () => longpressHandle(page, '.menu .note.halten'),
    // Menü von oben nach unten: Punkte mit grauer Zeile, — für Lücke oder Strich
    items: () => page.locator('.menu').evaluate(m => [...m.children].filter(e => !e.matches('.sub')).map(e => e.matches('.mi') ? [e.textContent.trim(), e.nextElementSibling?.matches('.sub') ? e.nextElementSibling.textContent.trim() : null].filter(Boolean).join(' · ') : e.matches('.note') ? '(Text)' : '—')),
    item: () => item.count(), icon: () => item.locator('svg').count(), choose: () => item.evaluate(b => b.click()),
    // Text nicht auswählbar, kein Safari-Menü beim langen Drücken
    selectable: () => page.locator('.menu .note.halten').evaluate(e => { const c = getComputedStyle(e); return [c.userSelect || c.webkitUserSelect, getSelection().toString()]; }),
    // Die Messung selbst: an, Zeilen. freeze: keine Zeile je Bild mehr, sonst ruht die Seite nie
    running: () => page.evaluate(() => AD.measurement && AD.measurement.an), freeze: () => page.evaluate(() => cancelAnimationFrame(AD.measurement.bild)), lines: () => page.evaluate(() => [...AD.measurement.zeilen]),
    // so tun, als liefe sie seit seconds mit count Zeilen, und das Menü im selben Augenblick öffnen, sonst zeigen alt und neu manchmal eine andere Sekunde. Läuft sie, zählt das Tippen auf die Schaltfläche mit
    openMenuAfter: (seconds, count) => page.evaluate(([s, n, source]) => { const m = AD.measurement; m.start = performance.now() - s * 1000; const length = n + (m.an ? 1 : 2); while (m.zeilen.length < length) m.zeilen.push('0'); m.zeilen.length = length; document.querySelector(source).click(); }, [seconds, count, SOURCE]),
    // seit fünf Minuten und einer Sekunde: die nächste Zeile beendet sie
    timeUp: () => page.evaluate(() => { AD.measurement.start = performance.now() - AD.MEASURE_MAX_MS - 1000; AD.measureLine('grenze'); }),
    // work() in der Seite ausführen: welche Ereignisse kamen dazu?
    recorded: (work, arg) => page.evaluate(`(async () => { const n = AD.measurement.zeilen.length; await (${work})(${JSON.stringify(arg) ?? ''}); return AD.measurement.zeilen.slice(n).filter(z => z.includes('! ')).map(z => z.slice(z.indexOf('! ') + 2)); })()`),
    // work() mit dem Griff einer anderen Bean ausführen: welche Zeilen kamen dazu, die mit word beginnen?
    during: async (word, work) => { const n = await page.evaluate(() => AD.measurement.zeilen.length); await work(); return page.evaluate(([n, word]) => AD.measurement.zeilen.slice(n).filter(z => z.includes(`! ${word} `)).map(z => z.slice(z.indexOf('! ') + 2)), [n, word]); },
    // bis nichts mehr gleitet
    still: () => page.waitForFunction(() => !document.getAnimations().some(a => a.playState === 'running' || a.pending) && !/nav-|sheet-/.test(document.documentElement.className) && !window.__timers.open.size),
    // Teilen-Menü nachgebildet: bleibt offen, bis die Prüfung es mit finish() beendet
    share: () => page.evaluate(() => { window.__shared = []; Object.defineProperty(navigator, 'canShare', { value: () => true, configurable: true }); Object.defineProperty(navigator, 'share', { value: ({ files }) => { window.__shared.push(...files); return new Promise((done, fail) => { window.__finish = r => r === 'shared' ? done() : fail(new DOMException('', r)); }); }, configurable: true }); }),
    noShare: () => page.evaluate(() => { delete navigator.canShare; delete navigator.share; for (const k of ['canShare', 'share']) if (k in navigator) Object.defineProperty(navigator, k, { value: undefined, configurable: true }); }),
    finish: result => page.evaluate(r => window.__finish(r), result), files: () => page.evaluate(() => Promise.all(window.__shared.map(async f => [f.name, f.type, await f.text()]))),
    stack: () => page.evaluate(() => AD.presentation.stack.map(h => h.kind).join(' › ')),
    // Lage von Seitenleiste, Kopfzeile, Vorführung und allem direkt an body (darunter wächst das Protokoll): Die Messung verschiebt nichts und zeigt nichts
    boxes: () => page.evaluate(() => [...document.querySelectorAll('body > *, #side *, #bar, #bar *, #bkProbe *')].filter(e => !e.closest('script, svg')).map(e => { const r = e.getBoundingClientRect(); return `${e.tagName} ${r.left} ${r.top} ${r.width} ${r.height}`; }).join('\n')),
  };
};
