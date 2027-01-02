// Prüf-Griff der Bean sourcehighlight (Zentralkern-Architektur 15.3): die eine Bean der Seite und welche Elemente gerade getönt sind
export const sourcehighlightHandle = page => ({
  // Zeile der Vorführung antippen (src1, src2, src0, hold, release, neu)
  run: key => page.locator(`[data-q="${key}"]`).click(),
  tinted: () => page.evaluate(() => [...document.querySelectorAll('#bkProbe .on')].map(e => e.id)),
  held: () => page.evaluate(() => AD.sourcehighlight.heldItems.map(i => typeof i === 'string' ? i : `${i.id}${i.isConnected ? '' : ' (alt)'}`)),
  source: () => page.evaluate(() => AD.sourcehighlight.sourceItem),
  colours: target => page.locator(target).evaluate(e => { const c = getComputedStyle(e), probe = document.createElement('i'); document.body.append(probe); const of = v => { probe.style.color = v; return getComputedStyle(probe).color; }, r = { fill: c.backgroundColor === of('var(--sel-bg)'), accent: [c.borderTopColor, c.boxShadow].some(x => x.includes(of('var(--accent)'))) }; probe.remove(); return r; }),
  openMenu: () => page.locator('#bkMenu').evaluate(b => b.click()),   // ohne Finger, sonst liegt das Menü zufällig 0,02 px daneben
  choose: () => page.locator('.menu .mi').evaluate(b => b.click()),
  escape: () => page.keyboard.press('Escape'),
  menus: () => page.locator('.menu').count(),
});
