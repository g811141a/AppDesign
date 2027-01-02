// Prüf-Griff der Bean menu (Zentralkern-Architektur 15.3): Menü und Untermenü, geöffnet über AD.presentation
import { commandsHandle } from '../commands/handle.mjs';

export const menuHandle = page => {
  const menu = page.locator('.menu:not(.submenu)'), sub = page.locator('.menu.submenu'), { items, icons } = commandsHandle(page);
  const box = e => e.evaluate(e => { const r = e.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height }; });
  return {
    items, icons,   // des obersten Menüs
    count: () => page.locator('.menu').count(),
    ghosts: () => page.locator('.zu-geist').count(),
    box: () => box(menu), subBox: () => box(sub), anchorBox: target => box(page.locator(target)), rowBox: name => box(menu.locator('.mi').filter({ hasText: name })),
    // ohne Finger, sonst misst das Menü seinen Platz, während sich die Schaltfläche zurückbewegt
    click: target => page.locator(target).evaluate(b => b.click()),
    choose: name => page.locator('.menu').last().locator('.mi').filter({ hasText: name }).first().evaluate(b => b.click()),
    escape: () => page.keyboard.press('Escape'), key: k => page.keyboard.press(k),
    focused: () => page.evaluate(() => document.activeElement?.closest('.menu') ? document.activeElement.textContent.trim() : document.activeElement?.id || document.activeElement?.tagName),
    look: () => menu.evaluate(m => { const c = getComputedStyle(m); return { radius: c.borderRadius, role: m.getAttribute('role'), name: m.getAttribute('aria-label'), blur: (c.backdropFilter || c.webkitBackdropFilter || 'none') !== 'none', scrolls: m.scrollHeight > m.clientHeight + 1, heights: [...m.querySelectorAll('.mi:not(.has-sub)')].map(e => Math.round(e.getBoundingClientRect().height)) }; }),
    // was VoiceOver je Punkt weiß: Rolle, gewählt, Untermenü, Beschreibung
    voice: () => page.locator('.menu').last().evaluate(m => [...m.querySelectorAll('.mi')].map(e => [e.getAttribute('role'), e.getAttribute('aria-checked'), e.getAttribute('aria-haspopup'), e.getAttribute('aria-expanded'), document.getElementById(e.getAttribute('aria-describedby') ?? '')?.textContent ?? null, e.disabled])),
    source: target => page.locator(target).evaluate(e => ({ tinted: e.classList.contains('on'), expanded: e.getAttribute('aria-expanded'), popup: e.getAttribute('aria-haspopup'), dots: (c => c.length === 3 ? new Set(c.map(x => x.getAttribute('cx'))).size === 1 ? 'senkrecht' : 'waagrecht' : null)([...e.querySelectorAll('svg circle')]) })),
    // Finger bzw. Maus: aufsetzen, dx und dy weit bewegen, loslassen
    press: async (x, y, dx = 0, dy = 0) => { await page.mouse.move(x, y); await page.mouse.down(); if (dx || dy) await page.mouse.move(x + dx, y + dy, { steps: 4 }); await page.mouse.up(); },
  };
};
