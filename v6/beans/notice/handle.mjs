// Prüf-Griff der Bean notice (Zentralkern-Architektur 15.3): ein Hinweis, target ist sein Element (Kasten, Leiste oder schwebende Karte)
export const noticeHandle = (page, target) => {
  const box = page.locator(target);
  return {
    there: () => box.count(),
    text: () => box.innerText(),
    tap: name => box.getByRole('button', { name, exact: true }).click(),
    close: () => box.getByRole('button', { name: 'Hinweis ausblenden' }).click(),
    // Kasten: alles mittig, die Schaltfläche in ihrer Breite
    centred: () => box.evaluate(n => { const r = e => e.getBoundingClientRect(), b = [...n.querySelectorAll('.ad-notice-buttons button')], m = r(n), row = b.map(r);
      return { align: getComputedStyle(n).textAlign, buttons: !b.length || Math.abs(Math.min(...row.map(x => x.left)) + Math.max(...row.map(x => x.right)) - m.left - m.right) <= 2, narrow: b.every(e => r(e).width < m.width * 0.9), strip: !!n.querySelector('.ad-notice-content') }; }),
    // Leiste und Karte: Farben, Maße, wer hinausragt, wo Schaltfläche und x stehen
    layout: () => box.evaluate(n => {
      const r = e => e.getBoundingClientRect(), k = n.querySelector('.ad-notice-content'), s = getComputedStyle(k), m = r(k), text = n.querySelector('.ad-notice-text'), b = n.querySelector('.ad-notice-buttons button'), icon = n.querySelector('.ad-notice-icon svg'), x = n.querySelector('.ad-notice-close'), middle = e => r(e).top + r(e).height / 2;
      return { colours: `${s.backgroundColor} ${s.borderTopColor}`, sizes: [s.borderTopLeftRadius, s.paddingTop, s.paddingLeft, s.columnGap, icon && r(icon).width].join(' '), align: getComputedStyle(text).textAlign, position: getComputedStyle(n).position, role: k.getAttribute('role'), close: x?.getAttribute('aria-label') ?? null,
        overhang: [text, b, icon, x].filter(Boolean).filter(e => r(e).left < m.left - 0.5 || r(e).right > m.right + 0.5 || r(e).top < m.top - 0.5 || r(e).bottom > m.bottom + 0.5 || e !== icon && e.scrollWidth > e.clientWidth + 1).map(e => e.className?.baseVal ?? e.className),
        below: !!b && r(b).top >= r(text).bottom - 0.5, flush: !!b && Math.abs(r(b).left - r(text).left) <= 1, level: !x || !b || Math.abs(middle(x) - middle(b)) <= 1 };
    }),
    // Lage im Fenster: Mitte, Abstand unten
    place: () => box.evaluate(n => { const r = n.getBoundingClientRect(), side = document.querySelector('#side'), free = document.documentElement.classList.contains('phone') || !side || side.hidden ? 0 : side.getBoundingClientRect().right; return { offset: Math.round(Math.abs(r.left + r.width / 2 - (free + innerWidth) / 2)), bottom: Math.round(innerHeight - r.bottom), left: r.left, right: innerWidth - r.right, width: r.width, top: r.top }; }),
  };
};
