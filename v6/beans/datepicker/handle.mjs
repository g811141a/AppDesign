// Prüf-Griff der Bean datepicker (Zentralkern-Architektur 15.3): was ein Nutzer mit dem Datumsfeld id tut und sieht
export const datepickerHandle = (page, id) => {
  const input = page.locator(`#${id}`);
  return {
    choose: date => input.fill(date),   // wie im Kalender gewählt, '' = geleert
    focus: () => input.focus(),
    leave: () => input.blur(),
    show: () => input.evaluate(f => f.scrollIntoView({ block: 'center' })),
    date: () => input.inputValue(),
    name: () => input.getAttribute('aria-label'),
    // Luft zwischen dem Datum (breiteste Schreibweise, mit der Schrift des Felds gemessen) und dem Icon, Lage des Icons, was ein Finger auf dem Icon trifft
    layout: () => input.evaluate(f => {
      const c = getComputedStyle(f), icon = f.parentElement.querySelector('.ic'), i = icon.getBoundingClientRect(), r = f.getBoundingClientRect(), g = document.createElement('canvas').getContext('2d'); g.font = `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`;
      const d = new Date(`${f.value || '2000-12-28'}T12:00`), text = Math.max(...[d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }), d.toLocaleDateString()].map(t => g.measureText(t).width));
      return { gap: i.left - r.left - parseFloat(c.paddingLeft) - text, iconInside: i.right < r.right && i.left > r.left, iconMiddle: Math.abs(i.top + i.height / 2 - r.top - r.height / 2) <= 1, icon: i.width, width: r.width, height: r.height, font: parseFloat(c.fontSize), inPage: r.right <= innerWidth - 16,
        opens: document.elementFromPoint(i.left + i.width / 2, i.top + i.height / 2) === f, outline: c.outlineStyle === 'none' || c.outlineWidth === '0px' ? 'kein Rahmen' : c.outline };
    }),
  };
};
