// Prüf-Griff der Bean highlight (Zentralkern-Architektur 15.3): ein Finger auf target und was dabei zu sehen ist.
// Nachgebildete Zeiger-Ereignisse, denn Playwright kann einen Finger in WebKit nicht liegen lassen; der Finger bleibt wie in Safari am Element unter dem Aufsetzen
export const highlightHandle = (page, target) => {
  const at = page.locator(target).first(), send = (type, dx = 0, dy = 0) => at.evaluate((e, [type, dx, dy]) => { const r = e.getBoundingClientRect(); window.__finger = type === 'pointerdown' ? [r.x + r.width / 2, r.y + r.height / 2] : window.__finger; const [x, y] = window.__finger;
    e.dispatchEvent(new PointerEvent(type, { pointerId: 43, pointerType: 'touch', isPrimary: true, clientX: x + dx, clientY: y + dy, button: 0, buttons: type === 'pointerup' ? 0 : 1, bubbles: true, cancelable: true, composed: true })); }, [type, dx, dy]);
  return {
    show: () => at.evaluate(e => e.scrollIntoView({ block: 'center' })),
    down: () => send('pointerdown'), move: (dx, dy) => send('pointermove', dx, dy), up: () => send('pointerup'), cancel: () => send('pointercancel'),
    click: () => at.evaluate(e => e.click()),
    tap: async () => { await send('pointerdown'); await send('pointerup'); await at.evaluate(e => e.click()); },
    current: () => page.evaluate(() => { const e = AD.highlight.current; return e && (e.id || e.dataset.z || e.textContent.trim()); }),
    // [hervorgehoben, Wachsen, Deckkraft, Schatten, Hintergrund]; colour: dieselbe Farbe als Wert zum Vergleichen
    look: () => at.evaluate(e => { const c = getComputedStyle(e), on = e.classList.contains('highlighted'), m = c.transform === 'none' ? 1 : new DOMMatrixReadOnly(c.transform).a; return { on, scale: Math.round(m * 1000) / 1000, opacity: Number(c.opacity), shadow: c.boxShadow !== 'none', colour: (e.matches('tr') ? getComputedStyle(e.cells[0]) : c).backgroundColor, width: e.offsetWidth, tap: c.webkitTapHighlightColor, select: c.userSelect || c.webkitUserSelect }; }),
    colour: name => page.evaluate(n => { const d = document.createElement('i'); d.style.backgroundColor = `var(${n})`; document.body.append(d); const c = getComputedStyle(d).backgroundColor; d.remove(); return c; }, name),
  };
};
