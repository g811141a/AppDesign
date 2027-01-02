// Prüf-Griff der Bean expansiontooltip (Zentralkern-Architektur 15.3): der gekürzte Titel title (Selektor) und seine Sprechblase
export const expansiontooltipHandle = (page, title) => {
  const at = page.locator(title), bubble = page.locator('.ad-expansiontooltip');
  const centre = async () => { const b = await at.boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
  return {
    down: async () => { await page.mouse.move(...await centre()); await page.mouse.down(); },
    up: () => page.mouse.up(),
    tap: async () => page.mouse.click(...await centre()),
    move: async (dx, dy) => { const [x, y] = await centre(); await page.mouse.move(x + dx, y + dy); },
    cut: () => at.evaluate(e => e.scrollWidth > e.clientWidth + 1),
    isOpen: async () => await bubble.count() > 0,
    text: () => bubble.textContent(),
    // Text des Titels mit offener Sprechblase
    current: () => page.evaluate(() => AD.expansiontooltip.current?.textContent.trim() ?? null),
    // Lage zum Titel und zur Leiste, Schrift, Pfeil
    layout: () => at.evaluate(e => { const b = document.querySelector('.ad-expansiontooltip'), r = b.getBoundingClientRect(), t = e.getBoundingClientRect(), c = getComputedStyle(b), d = getComputedStyle(e), row = e.closest('.dlg-head, .ad-navigationbar'), arrow = getComputedStyle(b, '::before');
      const buttons = [...row.querySelectorAll('button')].map(k => k.getBoundingClientRect()).filter(k => k.height), bottom = Math.max(t.bottom, ...buttons.filter(k => k.top < t.bottom && k.bottom > t.top).map(k => k.bottom)), tip = r.left + parseFloat(arrow.left) + parseFloat(arrow.width) / 2;
      return { gap: r.top - bottom, left: r.left, right: innerWidth - r.right, bottom: innerHeight - r.bottom, width: r.width, whole: b.scrollWidth <= b.clientWidth + 1 && b.scrollHeight <= b.clientHeight + 1, arrow: Math.abs(tip - (t.left + t.width / 2)), font: c.fontSize === d.fontSize && c.fontWeight === d.fontWeight, hidden: b.getAttribute('aria-hidden'), host: b.parentElement.tagName, events: c.pointerEvents, select: d.userSelect || d.webkitUserSelect }; }),
  };
};
