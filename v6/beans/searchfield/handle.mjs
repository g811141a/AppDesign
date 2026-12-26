// Prüf-Griff der Bean searchfield (Zentralkern-Architektur 15.3): eine Suchzeile, prefix wie in createSearchfield
export const searchfieldHandle = (page, prefix = '') => {
  const at = name => page.locator(`#${prefix}${name}`), input = at('search');
  return {
    input,
    isOpen: async () => await input.count() === 1,
    type: text => page.keyboard.type(text),
    press: key => page.keyboard.press(key),
    // ersetzt den Begriff in einem Zug
    fill: text => input.fill(text),
    text: () => input.inputValue(),
    clear: () => at('sclear').click(),
    next: () => at('snext').click(),
    previous: () => at('sprev').click(),
    close: () => at('sclose').click(),
    focused: () => input.evaluate(f => f === document.activeElement),
    // das Feld merken und später prüfen, ob es noch dasselbe Element mit Fokus ist
    remember: () => input.evaluate(f => { window.__field = f; }),
    isSame: () => input.evaluate(f => f === window.__field && f === document.activeElement),
    // zu sehen: Platzhalter, Begriff, Anzeige, ⓧ und Pfeile (true: antippbar, false: gesperrt, null: fehlt)
    look: () => input.evaluate((f, p) => { const e = n => document.getElementById(p + n), on = n => e(n) ? !e(n).disabled : null;
      return { placeholder: f.placeholder, text: f.value, count: e('scount')?.textContent ?? null, clear: on('sclear'), previous: on('sprev'), next: on('snext') }; }, prefix),
    names: () => input.evaluate(f => [...f.closest('.ad-searchfield').querySelectorAll('button')].map(b => b.getAttribute('aria-label'))),
    // Maße und Lage der Zeile und ihrer Teile
    layout: () => input.evaluate((f, p) => {
      const box = e => { const r = e?.getBoundingClientRect(); return r && { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height }; }, row = f.closest('.ad-searchfield'), c = getComputedStyle(f), g = id => box(document.getElementById(p + id));
      return { row: box(row), input: box(f), icon: box(row.querySelector('.ad-searchfield-icon')), count: g('scount'), clear: g('sclear'), cross: box(document.getElementById(`${p}sclear`)?.querySelector('svg')), previous: g('sprev'), next: g('snext'), close: g('sclose'), navigator: box(row.querySelector('.ad-searchfield-navigator')),
        gap: parseFloat(getComputedStyle(row).columnGap), radius: parseFloat(c.borderTopLeftRadius), outline: c.outlineStyle, textEnd: box(f).right - parseFloat(c.paddingRight), background: c.backgroundColor, shadow: c.boxShadow };
    }, prefix),
  };
};
// Markierungen im Bereich: Text, Zahl, welche die aktuelle ist und ihre Farbe
export const marksIn = (page, area) => page.locator(area).evaluate(a => { const m = [...a.querySelectorAll('mark')], color = e => e ? getComputedStyle(e).backgroundColor : null;
  return { texts: m.map(x => x.textContent), current: m.flatMap((x, i) => x.classList.contains('ad-searchfield-current') ? [i] : []), distinct: m.length < 2 || color(m.find(x => x.matches('.ad-searchfield-current'))) !== color(m.find(x => !x.matches('.ad-searchfield-current'))) }; });
