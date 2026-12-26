// Prüf-Griff der Bean commands (Zentralkern-Architektur 15.3): eine Leiste aus Befehlen (toolbar) und das offene Menü
export const commandsHandle = (page, toolbar = '') => {
  const button = name => page.locator(toolbar).getByRole('button', { name, exact: true }), menu = page.locator('.menu').last(), row = name => menu.locator('.mi').filter({ hasText: name });
  return {
    tap: name => button(name).click(),
    // Klick ohne Finger: Sonst misst das Menü seinen Platz, während sich die Schaltfläche vom Finger zurückbewegt (Unterschied 0,02 px)
    click: name => button(name).evaluate(b => b.click()),
    focus: name => button(name).evaluate(b => b.focus()),
    choose: name => row(name).first().evaluate(b => b.click()),
    // Schaltflächen je Gruppe: [Name, gefüllt, gesperrt]; eine Gruppe in einer Kapsel ist ein Feld
    buttons: () => page.locator(toolbar).evaluate(e => { const one = b => [b.getAttribute('aria-label') ?? b.textContent, b.classList.contains('fill'), b.disabled]; return [...e.children].map(x => x.matches('.grp') ? [...x.children].map(one) : one(x)); }),
    // Punkte des obersten Menüs: Name, dazu ‚rot‘, ‚gesperrt‘, ‚✓‘, ‚›‘, Wert und Untertitel; Trenner als ‚–‘ (Gruppe) und ‚—‘ (Strich), graue Zeile in Klammern
    items: () => menu.evaluate(m => [...m.children].flatMap(e => {
      if (e.matches('.sep')) return ['–']; if (e.matches('.line')) return ['—']; if (e.matches('.note')) return [`(${e.textContent.trim()})`]; if (e.matches('.sub')) return [`· ${e.textContent.trim()}`]; const val = e.querySelector('.val')?.textContent ?? '', copy = e.cloneNode(true); copy.querySelectorAll('.val, .sub').forEach(x => x.remove());
      return [[copy.textContent.trim(), val, e.matches('.red') && 'rot', (e.disabled || e.getAttribute('aria-disabled') === 'true') && 'gesperrt', e.querySelector('.tick svg') && '✓', e.querySelector('.chev') && '›', e.matches('.sw') && (e.getAttribute('aria-checked') === 'true' ? 'ein' : 'aus')].filter(Boolean).join(' ')];
    })),
    opacity: name => row(name).first().evaluate(b => getComputedStyle(b).opacity),
    icons: () => menu.evaluate(m => { const groups = [[]]; for (const e of m.children) if (e.matches('.sep, .line')) groups.push([]); else if (e.matches('.mi')) groups.at(-1).push(!!e.querySelector('svg:not(.chev svg)')); return groups.filter(g => g.length).map(g => new Set(g).size === 1); }),
    menus: () => page.locator('.menu').count(),
    menuBox: () => menu.evaluate(m => { const r = m.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom }; }),
    box: name => button(name).evaluate(b => { const r = b.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height }; }),
  };
};
