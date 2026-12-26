// Prüf-Griff der Bean sidebarlist (Zentralkern-Architektur 15.3): die Liste im Bereich root, z. B. #side
export const sidebarlistHandle = (page, root = '#side') => {
  const list = page.locator(root), row = id => list.locator(`.side-row[data-id="${id}"]`);
  const box = `(e => { const r = e?.getBoundingClientRect(); return r && r.height ? { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height } : null; })`;
  return {
    show: () => list.evaluate(e => e.scrollIntoView({ block: 'center' })),
    showRow: id => row(id).evaluate(e => e.scrollIntoView({ block: 'center' })),
    tap: id => row(id).click(),
    // Maus auf die Zeile und liegen lassen, bis release()
    press: async id => { const b = await row(id).boundingBox(); await page.mouse.move(b.x + 40, b.y + b.height / 2); await page.mouse.down(); },
    release: () => page.mouse.up(),
    // to: 0 = Anfang, 1 = Ende
    swipe: to => list.locator('.side-list').evaluate((l, to) => { l.scrollTop = (l.scrollHeight - l.clientHeight) * to; }, to),
    head: () => list.locator('.side-head .ttl').evaluate(e => [e.querySelector('h2').textContent, e.querySelector('small').textContent]),
    // Inhalt der Liste: ‚# Abschnitt‘, Zeilen mit * für gewählt, Zeilen im Titel getrennt durch ‚ · ‘; alles andere mit seinem Text
    items: () => list.locator('.side-list').evaluate(l => [...l.children].map(e => e.matches('h3') ? `# ${e.textContent}` : e.matches('.side-row') ? `${e.classList.contains('current') ? '*' : ''}${[...e.querySelectorAll('b, small')].map(x => x.textContent).join(' · ')}` : e.textContent.trim().replace(/\s+/g, ' '))),
    titles: () => list.locator('.side-list .side-row b').allTextContents(),
    // Aussehen einer Zeile: Farben und Form
    look: id => row(id).evaluate(e => { const c = getComputedStyle(e), small = e.querySelector('small'); return { colour: c.color, back: c.backgroundColor, small: small && getComputedStyle(small).color, icon: getComputedStyle(e.querySelector(':scope > .ic')).color, radius: c.borderRadius, shadow: c.boxShadow, select: c.userSelect || c.webkitUserSelect, on: e.classList.contains('on'), lifted: e.classList.contains('lifted') }; }),
    // Schrift: Kopf, Abschnitte, Zeile
    fonts: () => list.evaluate(e => { const f = s => { const x = e.querySelector(s); if (!x) return null; const c = getComputedStyle(x); return [c.fontSize, c.fontWeight, c.color, c.fontFamily].join(' '); }; return { title: f('.side-head h2'), count: f('.side-head small'), section: f('.side-sec'), name: f('.side-row b'), detail: f('.side-row:not(.current) small'), changed: f('.side-row:not(.current) small.chg') }; }),
    layout: () => list.evaluate((e, box) => { const at = eval(box), l = e.querySelector('.side-list'), rows = [...e.querySelectorAll('.side-list .side-row')]; return { side: at(e), head: at(e.querySelector('.side-head')), title: at(e.querySelector('.side-head h2')), count: at(e.querySelector('.side-head small')), hide: at(e.querySelector('#sideHide')), list: at(l), scrolled: l?.scrollTop, more: l && l.scrollHeight > l.clientHeight + 1, first: at(rows[0]), last: at(rows.at(-1)), section: at(e.querySelector('.side-sec')), tile: at(e.querySelector('.side-foot .bhint')), offline: at(e.querySelector('.ad-pathmonitor-line')), rows: rows.length }; }, box),
  };
};
