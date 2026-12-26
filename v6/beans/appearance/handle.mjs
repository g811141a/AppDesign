// Prüf-Griff der Bean appearance (Zentralkern-Architektur 15.3): Darstellung der ganzen Seite, umgeschaltet in der Vorführung oder im Mehr-Menü der Seitenleiste
import { menuHandle } from '../menu/handle.mjs';

const PRESS = { auto: '#bkApAuto', light: '#bkApHell', dark: '#bkApDunkel', glass: '#bkApGlas' };
// Klassen an <html>, was gilt und was gewählt ist, und ob der Hintergrund wirklich hell ist
const look = () => { const c = document.documentElement.classList, a = AD.appearance, rgb = getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g).map(Number); return { classes: ['light', 'dark', 'reduced-transparency'].filter(k => c.contains(`ad-appearance-${k}`)).join(' '), scheme: a.colorScheme, preferred: a.preferredColorScheme, opaque: a.reducedTransparency, page: rgb[0] > 127 ? 'light' : 'dark' }; };
export const appearanceHandle = page => {
  const menu = menuHandle(page), sub = page.locator('.menu.submenu');
  return {
    press: what => page.locator(PRESS[what]).evaluate(b => b.click()), pressed: () => page.evaluate(p => Object.entries(p).filter(([, s]) => document.querySelector(s).getAttribute('aria-pressed') === 'true').map(([k]) => k), PRESS),
    look: () => page.evaluate(look), saved: () => page.evaluate(() => { const s = JSON.parse(localStorage.getItem('adkatalog.v1') ?? 'null')?.settings; return s && [s.appearance, s.glas ?? null]; }),
    device: colorScheme => page.emulateMedia({ colorScheme }),
    // Mehr-Menü der Seitenleiste, darin ‚Darstellung ›‘
    openMenu: () => menu.click('#sideMore'), openSubmenu: () => menu.choose('Darstellung'), choose: name => menu.choose(name), escape: () => menu.escape(), menus: () => menu.count(),
    row: () => page.locator('.menu:not(.submenu) .mi').filter({ hasText: 'Darstellung' }).evaluate(e => { const v = e.querySelector('.val'), r = e.getBoundingClientRect(), p = document.body.appendChild(Object.assign(document.createElement('span'), { style: 'color: var(--muted)' })), grey = getComputedStyle(p).color; p.remove(); return { value: v.textContent.trim(), grey: getComputedStyle(v).color === grey, right: v.getBoundingClientRect().left > r.left + r.width / 2, popup: e.getAttribute('aria-haspopup'), icon: !!e.querySelector('svg.ic:not(.chev)') }; }),
    // Untermenü von oben nach unten: Text, Rolle, Häkchen bzw. Stand, — für die Lücke zwischen zwei Gruppen
    submenu: () => sub.evaluate(m => [...m.children].map(e => e.matches('.mi') ? `${e.textContent.trim()} ${e.getAttribute('role')} ${e.getAttribute('aria-checked')}` : '—')),
    glassSwitch: () => sub.locator('[role="switch"]'),
    // Glas oder deckend: die Kapsel Nach oben / Ans Ende, Menüs, Suchfeld und runde Schaltfläche einer unteren Leiste
    glass: () => page.evaluate(() => {
      const of = e => { const c = getComputedStyle(e), f = c.backdropFilter || c.webkitBackdropFilter || 'none', q = c.backgroundColor.match(/[\d.]+/g).map(Number), a = q.length > 3 ? q[3] : 1; return /blur\(20px\)/.test(f) && /saturate\((1\.8|180%)\)/.test(f) && Math.abs(a - .75) <= .011 && c.boxShadow !== 'none' ? 'Glas' : f === 'none' && a === 1 && c.boxShadow !== 'none' ? 'deckend' : `${f} ${c.backgroundColor} ${c.boxShadow}`; };
      return Object.fromEntries(Object.entries({ buttons: '.ad-scrollview-buttons', menu: '.menu:not(.submenu)', submenu: '.menu.submenu', search: '.bbar input[type=search]', round: '.bbar > button' }).map(([k, s]) => [k, document.querySelector(s)]).filter(([, e]) => e?.getClientRects().length).map(([k, e]) => [k, of(e)]));
    }),
    scroll: y => page.evaluate(y => AD.scrollview.element.scrollTo(0, y), y),
  };
};
