// Prüf-Griff der Bean recentlydeleted (Zentralkern-Architektur 15.3): Kachel, Liste und Hinweis im Bereich root
export const recentlydeletedHandle = (page, root) => {
  const at = page.locator(root), row = id => at.locator(`[data-id="${id}"]`), clean = s => s.replace(/\s+/g, ' ').trim();
  return {
    tap: name => at.getByRole('button', { name, exact: true }).click(),
    open: () => at.locator('.ad-recentlydeleted-entry').click(),
    back: () => at.locator('.ad-recentlydeleted-back').click(),
    // lange drücken, bis das Menü da ist: Maus liegen lassen, danach release()
    press: async id => { await row(id).scrollIntoViewIfNeeded(); const b = await row(id).boundingBox(); await page.mouse.move(b.x + 40, b.y + b.height / 2); await page.mouse.down(); }, release: () => page.mouse.up(),
    // Klick ohne Finger, sonst misst das nächste Fenster seinen Platz, während die Schaltfläche noch zurückfedert
    choose: name => page.locator('.menu .mi, .pop button').and(page.getByText(name, { exact: true })).or(page.locator('.menu .mi, .pop button').filter({ hasText: name })).first().evaluate(b => b.click()),
    // Kachel ‚Zuletzt gelöscht‘: Titel, Anzahl, Symbol; null: keine
    entry: () => at.evaluate(e => { const x = e.querySelector('.ad-recentlydeleted-entry'); return x && { title: x.querySelector('b').textContent, count: x.querySelector('.ad-recentlydeleted-count').textContent, icon: Boolean(x.querySelector('.ad-recentlydeleted-icon svg')), last: x === [...x.parentElement.children].filter(c => c.matches('button, .irow, [data-id]')).at(-1) }; }),
    list: async () => { const l = await at.evaluate(e => { const h = e.querySelector('.ad-recentlydeleted-back'); return h && { back: h.getAttribute('aria-label'), title: e.querySelector('h2').textContent, count: e.querySelector('.ttl small').textContent, note: e.querySelector('.ad-recentlydeleted-note').textContent, rows: [...e.querySelectorAll('[data-id]')].map(r => [r.dataset.id, ...[...r.querySelectorAll('b, small')].map(x => x.textContent)].join(' | ')) }; }); return l && { ...l, note: clean(l.note) }; },
    menu: () => page.locator('.menu .mi').allTextContents(), question: () => page.locator('.pop p').allTextContents(),
    tinted: id => row(id).evaluate(e => e.classList.contains('on')),
  };
};
