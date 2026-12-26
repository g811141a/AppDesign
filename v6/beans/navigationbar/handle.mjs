// Prüf-Griff der Bean navigationbar (Zentralkern-Architektur 15.3): die Kopfzeile des Inhalts
export const navigationbarHandle = page => {
  const bar = page.locator('#app > .ad-navigationbar'), button = name => bar.getByRole('button', { name, exact: true });
  return {
    tap: name => button(name).click(),
    // Klick ohne Finger: für Menüs, sonst messen sie ihren Platz, während sich die Schaltfläche noch vom Finger zurückbewegt
    click: name => button(name).evaluate(b => b.click()),
    title: () => bar.locator('.ad-navigationbar-title').textContent(),
    // Schaltflächen, die zu sehen sind: links und rechts, mit Namen
    buttons: () => bar.evaluate(b => ['leading', 'trailing'].map(side => [...b.querySelectorAll(`.ad-navigationbar-${side} button`)].filter(x => x.getClientRects().length).map(x => x.getAttribute('aria-label') ?? x.textContent))),
    symbol: () => bar.evaluate(b => { const s = b.querySelector('.ad-navigationbar-symbol'); return s && { role: s.getAttribute('role'), name: s.getAttribute('aria-label'), first: b.querySelector('.ad-navigationbar-title').firstChild === s, height: s.getBoundingClientRect().height / parseFloat(getComputedStyle(s).fontSize) }; }),
    layout: () => bar.evaluate(b => {
      const box = e => { const r = e?.getBoundingClientRect(); return r && { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height }; }, title = b.querySelector('.ad-navigationbar-title'), t = getComputedStyle(title), c = getComputedStyle(b), after = e => { const a = e && getComputedStyle(e, '::after'); return a && a.content !== 'none' ? [a.width, a.height] : null; }, round = b.querySelector('.round');
      const range = document.createRange(); range.selectNodeContents(title);
      return { bar: box(b), title: box(title), text: box(range), leading: box(b.querySelector('.ad-navigationbar-leading > *')), trailing: box(b.querySelector('.ad-navigationbar-trailing > *')), capsule: [...b.querySelectorAll('.grp button')].map(x => box(x).height), round: box(round), reach: after(round), search: box(b.querySelector('.ad-searchfield')), content: box(document.querySelector('#rolle')),
        cut: title.scrollWidth > title.clientWidth, font: [t.fontSize, t.fontWeight], shown: t.opacity === '1', line: !/rgba\(.*, 0\)|transparent/.test(c.borderBottomColor), solid: !/rgba\(.*, 0\)|transparent/.test(c.backgroundColor), filter: c.backdropFilter || c.webkitBackdropFilter || 'none' };
    }),
  };
};
