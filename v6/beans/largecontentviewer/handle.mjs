// Prüf-Griff der Bean largecontentviewer (Zentralkern-Architektur 15.3): Finger auf einer Schaltfläche einer Leiste und die Großanzeige
export const largecontentviewerHandle = page => {
  const view = page.locator('.ad-largecontentviewer'), centre = async target => { const b = await page.locator(target).first().boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
  return {
    down: async target => { await page.mouse.move(...await centre(target)); await page.mouse.down(); },
    glide: async target => page.mouse.move(...await centre(target)),
    // neben die Schaltflächen
    away: () => page.mouse.move(page.viewportSize().width / 2, page.viewportSize().height / 2),
    move: async (target, dx) => { const [x, y] = await centre(target); await page.mouse.move(x + dx, y); },
    up: () => page.mouse.up(),
    isOpen: async () => await view.count() > 0,
    text: () => view.textContent(),
    // Name der gezeigten Schaltfläche
    current: () => page.evaluate(() => { const b = AD.largecontentviewer.current; return b && (b.getAttribute('aria-label') ?? b.textContent.trim()); }),
    marked: () => page.evaluate(() => [...document.querySelectorAll('.highlighted')].map(b => b.getAttribute('aria-label') ?? b.textContent.trim())),
    layout: () => view.evaluate(v => { const r = v.getBoundingClientRect(), c = getComputedStyle(v), s = v.querySelector('svg')?.getBoundingClientRect(); return { x: Math.abs(r.left + r.width / 2 - innerWidth / 2), y: Math.abs(r.top + r.height / 2 - innerHeight / 2), margin: Math.min(r.left, r.top, innerWidth - r.right, innerHeight - r.bottom), icon: s?.width ?? 0, font: parseFloat(c.fontSize), hidden: v.getAttribute('aria-hidden'), host: v.parentElement.tagName, events: c.pointerEvents, whole: v.scrollHeight <= v.clientHeight + 1 && v.scrollWidth <= v.clientWidth + 1 }; }),
  };
};
