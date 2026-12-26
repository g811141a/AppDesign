// Prüf-Griff der Bean scrollanchor (Zentralkern-Architektur 15.3): eine rollende Liste, ihre Zeilen tragen data-id. tile: festes Element unten darüber
export const scrollanchorHandle = (page, list, tile = '') => ({
  show: () => page.locator(list).evaluate(l => l.scrollIntoView({ block: 'center' })),
  scroll: y => page.locator(list).evaluate((l, y) => { l.scrollTop = y; }, y),
  // so rollen, dass die Zeile id oben um offset px angeschnitten steht
  scrollTo: (id, offset = 0) => page.locator(list).evaluate((l, [id, offset]) => { l.scrollTop += l.querySelector(`[data-id="${id}"]`).getBoundingClientRect().top - l.getBoundingClientRect().top + offset; }, [id, offset]),
  // Lage: Rollstand, oberste Zeile mit Abstand, ganz sichtbare Zeilen (nicht unter tile), Rollweg
  look: () => page.locator(list).evaluate((l, tile) => {
    const b = l.getBoundingClientRect(), bottom = Math.min(b.bottom, document.querySelector(tile || null)?.getBoundingClientRect().top ?? b.bottom), rows = [...l.querySelectorAll('[data-id]')].map(r => [r.dataset.id, r.getBoundingClientRect()]), first = rows.find(([, r]) => r.bottom > b.top + 1);
    return { y: Math.round(l.scrollTop), top: first?.[0] ?? null, offset: first ? Math.round(first[1].top - b.top) : null, whole: rows.filter(([, r]) => r.top >= b.top - 1 && r.bottom <= bottom + 1).map(([id]) => id), way: l.scrollHeight - l.clientHeight };
  }, tile),
  // Abstand einer Zeile zum oberen Rand und zu dem, was unten beginnt
  gaps: id => page.locator(list).evaluate((l, [id, tile]) => { const b = l.getBoundingClientRect(), r = l.querySelector(`[data-id="${id}"]`).getBoundingClientRect(); return [Math.round(r.top - b.top), Math.round((document.querySelector(tile || null)?.getBoundingClientRect().top ?? b.bottom) - r.bottom)]; }, [id, tile]),
});
