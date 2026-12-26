// Prüf-Griff der Bean quicklook (Zentralkern-Architektur 15.3): Vorschau, Teilen und PDF der zwei Exemplare im Katalog (output hoch, wide quer), Teilen- und Drucken-Menü sind nachgebildet
export const quicklookHandle = page => {
  const press = selector => page.locator(selector).evaluate(b => { b.scrollIntoView({ block: 'nearest' }); b.click(); });
  return {
    // command: preview, pdf oder share; in der Vorschau: inPreview
    run: (command, prefix = 'output') => press(`#bkQu${prefix === 'wide' ? 'Quer' : 'Hoch'} [data-command="${prefix}.${command}"]`),
    menu: (prefix = 'output') => press(`#bkQu${prefix === 'wide' ? 'Quer' : 'Hoch'} [data-command="${prefix}"]`),
    inPreview: (command, prefix = 'output') => press(`#dlg [data-command="${prefix}.${command}"]`),
    // share: shared, abort, error, wait (offen, bis finish()), none (keins, dann wird geladen); print: opens (meldet sich wie in Safari) oder ignored (iOS übergeht es)
    mock: (share = 'shared', print = 'opens') => page.evaluate(([share, print]) => { const set = (k, value) => Object.defineProperty(navigator, k, { value, configurable: true }), log = window.__out = { files: [], prints: [] }; set('canShare', share === 'none' ? undefined : () => true);
      set('share', async d => { for (const f of d.files) log.files.push([f.name, f.type, await f.text()]); if (share === 'wait') await new Promise(r => { window.__finish = r; }); if (share === 'abort') throw new DOMException('', 'AbortError'); if (share === 'error') throw new Error('kaputt'); });
      window.print = () => { if (print === 'opens') dispatchEvent(new Event('beforeprint')); const a = document.querySelector('#printout'); log.prints.push({ title: document.title, h1: [...a.querySelectorAll('h1')].map(h => h.textContent), size: [...a.querySelectorAll('style')].map(s => s.textContent.match(/@page\s*\{\s*size: ([^;]+)/)?.[1]).filter(Boolean) }); if (print === 'opens') dispatchEvent(new Event('afterprint')); }; }, [share, print]),
    finish: () => page.evaluate(() => window.__finish()), out: () => page.evaluate(() => window.__out),
    message: () => page.evaluate(() => { const m = document.querySelector('#msg[open]'); return m && { title: m.querySelector('h3').textContent, text: m.querySelector('.ad-alert-message').innerText.replace(/[\u00ad\u200b]/g, '').replace(/\s+/g, ' ').trim(), reminder: Boolean(m.querySelector('#reminder')) }; }),
    closeMessage: () => page.locator('#msg [data-x]').click(), closePreview: () => page.locator('#dlgX').click(),
    // blau gehalten (mit Ort), Titel der Seite, Druckbereich, Vorschau offen
    state: () => page.evaluate(() => ({ held: AD.sourcehighlight.heldItems.map(e => (e.closest('#dlg') ? 'Vorschau ' : '') + e.dataset.command), title: document.title, printout: document.querySelector('#printout')?.innerHTML.length ?? 0, preview: Boolean(document.querySelector('#dlg[open] .ad-quicklook')) })),
    preview: () => page.evaluate(() => { const d = document.querySelector('#dlg'), b = d.querySelector('.ad-quicklook'), s = getComputedStyle(b), r = e => e.getBoundingClientRect(), a = b.querySelector('a'), head = d.querySelector('.dlg-head');
      return { title: head.querySelector('h3, h2')?.textContent, name: head.querySelector('small, .sub')?.textContent, capsule: [...head.querySelectorAll('.grp button')].map(x => x.textContent.trim() || x.getAttribute('aria-label')), check: d.querySelectorAll('#dlgOk').length, colours: [s.backgroundColor, s.color, s.colorScheme], full: r(b).width >= d.clientWidth - 2, page: r(b.firstElementChild.querySelector('.rt')).width, minimum: b.firstElementChild.style.minWidth, room: b.clientWidth, swipes: b.scrollWidth > b.clientWidth + 1, scrolls: b.scrollHeight > b.clientHeight + 1, overflow: s.overflowX, link: a && [a.target, a.rel],
        inside: [...head.querySelectorAll('button')].every(x => r(x).left >= r(d).left && r(x).right <= r(d).right + 1), overflowing: [...b.querySelectorAll('td, th')].filter(c => c.scrollWidth > c.clientWidth + 1).length }; }),
    // ganz nach rechts bzw. unten; gap: Abstand der Tabelle zum rechten Rand des Fensters
    scroll: (x, y = 0) => page.evaluate(([x, y]) => { const b = document.querySelector('#dlg .ad-quicklook'); b.scrollLeft = x * 1e6; b.scrollTop = y * 1e6; return { x: b.scrollLeft, y: b.scrollTop, gap: Math.round(document.querySelector('#dlg').getBoundingClientRect().right - b.querySelector('table').getBoundingClientRect().right) }; }, [x, y]),
    // Mustertabelle, wie der Browser sie zeigt
    table: selector => page.evaluate(selector => { const root = document.querySelector(selector), c = q => getComputedStyle(root.querySelector(q)), px = v => Math.round(parseFloat(v) * 100) / 100, th = c('thead th'), td = c('tbody td'), out = c('tbody tr:last-child td:first-child');
      return { h1: px(c('h1').fontSize), text: px(td.fontSize), created: [px(c('.created').fontSize), c('.created').color], header: [th.backgroundImage.replace(/\s+/g, ' '), th.fontWeight, th.borderTopColor], cell: [td.borderRightColor, td.borderRightWidth, td.padding, td.textAlign, td.verticalAlign], outer: [out.borderLeftColor, out.borderBottomColor], zebra: [1, 2, 3].map(i => c(`tbody tr:nth-child(${i})`).backgroundColor), whole: c('tbody tr').breakInside, exact: td.printColorAdjust || td.webkitPrintColorAdjust }; }, selector),
  };
};
