// Prüf-Griff der Bean longpress (Zentralkern-Architektur 15.3): ein Finger auf dem Element target und wie es sich hebt.
// Nachgebildete Zeiger-Ereignisse, denn Playwright kann einen Finger in WebKit nicht liegen lassen; der Finger bleibt wie in Safari am Element unter dem Aufsetzen
export const longpressHandle = (page, target) => {
  const at = page.locator(target), send = (type, dx = 0, dy = 0) => at.evaluate((e, [type, dx, dy]) => { const r = e.getBoundingClientRect(); if (type === 'pointerdown') window.__finger = [r.x + r.width / 2, r.y + r.height / 2]; const [x, y] = window.__finger;
    e.dispatchEvent(new PointerEvent(type, { pointerId: 45, pointerType: 'touch', isPrimary: true, clientX: x + dx, clientY: y + dy, button: 0, buttons: type === 'pointerup' ? 0 : 1, bubbles: true, cancelable: true, composed: true })); }, [type, dx, dy]);
  return {
    show: () => at.evaluate(e => e.scrollIntoView({ block: 'center' })),
    down: () => send('pointerdown'), move: (dx, dy) => send('pointermove', dx, dy), up: () => send('pointerup'), cancel: () => send('pointercancel'), leave: () => send('pointerleave'),
    click: () => at.evaluate(e => e.click()),
    // angehoben, Wachsen, Schatten; circle: der helle Kreis über einer Auswahl-Kapsel
    look: () => at.evaluate(e => { const scale = c => c.transform === 'none' ? 1 : Math.round(new DOMMatrixReadOnly(c.transform).a * 1000) / 1000, c = getComputedStyle(e), l = document.querySelector('.lift-layer:not(.gone)'), d = l && getComputedStyle(l), r = e.getBoundingClientRect(), q = l?.getBoundingClientRect();
      return { lifted: e.classList.contains('lifted'), scale: scale(c), shadow: c.boxShadow !== 'none', opacity: c.opacity, circle: l && { text: l.textContent, scale: scale(d), shadow: d.boxShadow !== 'none', colour: d.backgroundColor, round: d.borderRadius, offset: Math.max(Math.abs(q.left + q.width / 2 - r.left - r.width / 2), Math.abs(q.top + q.height / 2 - r.top - r.height / 2)), size: l.offsetWidth, hidden: l.getAttribute('aria-hidden'), events: d.pointerEvents, host: l.parentElement.tagName } }; }),
  };
};
