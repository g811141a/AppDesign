// Prüf-Griff der Bean segmentedcontrol (Zentralkern-Architektur 15.3): Auswahl-Kapsel oder Wischzeile mit der Kennung id
export const segmentedcontrolHandle = (page, id) => {
  const strip = page.locator(`#${id}`), item = text => strip.getByRole('button', { name: text, exact: true });
  return {
    tap: text => item(text).click(),
    // unter dem Pfeil rechts antippen, Ergebnis: Name der Schaltfläche, die dort liegt
    tapUnderArrow: async () => { const p = await strip.evaluate(s => { const r = s.parentElement.querySelector('.trailing').getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2; return { x, y, name: document.elementFromPoint(x, y)?.closest('button')?.textContent }; }); await page.mouse.click(p.x, p.y); return p.name; },
    show: () => strip.evaluate(s => s.scrollIntoView({ block: 'center' })),
    // to: 0 = Anfang, 1 = Ende
    swipe: to => strip.evaluate((s, to) => { s.scrollLeft = (s.scrollWidth - s.clientWidth) * to; }, to),
    chosen: () => strip.evaluate(s => [...s.querySelectorAll('[aria-pressed="true"]')].map(b => b.textContent)),
    // zu sehen: Pfeile ‹ und ›, ob der Inhalt wischt
    look: () => strip.evaluate(s => { const box = s.parentElement, on = x => getComputedStyle(box.querySelector(`.${x}`)).opacity === '1', c = getComputedStyle(s);
      return { arrows: `${on('leading') ? '‹' : ''}${on('trailing') ? '›' : ''}`, faded: (c.maskImage || c.webkitMaskImage || 'none') !== 'none', swipes: s.scrollWidth > s.clientWidth + 2 }; }),
    size: () => strip.evaluate(s => { const r = s.parentElement.getBoundingClientRect(); return [r.width, r.height]; }),
  };
};
