// Prüf-Griff der Bean splitview (Zentralkern-Architektur 15.3): Liste (#side) und Inhalt (#app) nebeneinander bzw. übereinander, und ein Finger, der zieht.
// Nachgebildete Zeiger-Ereignisse, denn Playwright kann einen Finger in WebKit nicht liegen lassen. Alles in einem Zug in der Seite, damit unter Last keine Frist abläuft
export const splitviewHandle = page => {
  const inPage = (work, arg) => page.evaluate(`(async () => { ${finger}; return (${work})(${JSON.stringify(arg) ?? ''}); })()`);
  return {
    // Punkt in einem Element: x als Anteil der Breite oder in px vom Rand der Seite
    pointIn: (selector, { part = 0.2, x } = {}) => page.evaluate(([s, part, x]) => { const r = document.querySelector(s).getBoundingClientRect(); return [x ?? r.left + r.width * part, r.top + r.height / 2]; }, [selector, part, x]),
    // aufsetzen und in fünf Schritten um dx, dy ziehen; hold: vorher so lange stillhalten (ms). Ergebnis: Folgt die Seite dem Finger?
    drag: (from, dx, dy = 0, { hold = 0 } = {}) => inPage(`async ({ from, dx, dy, hold }) => { put(from); if (hold) await new Promise(r => setTimeout(r, hold)); for (let i = 1; i <= 5; i++) send('pointermove', dx * i / 5, dy * i / 5); return drags(); }`, { from, dx, dy, hold }),
    // liegen lassen, bis das Tempo der letzten 100 ms null ist, dann loslassen
    release: () => inPage(`async () => { await new Promise(r => setTimeout(r, 130)); send('pointerup'); }`),
    cancel: () => inPage(`() => { send('pointercancel'); }`),
    // kurz und schnell: dx in rund 40 ms
    flick: (from, dx) => inPage(`({ from, dx }) => { put(from); for (let i = 1; i <= 4; i++) { const t = performance.now(); while (performance.now() - t < 10); send('pointermove', dx * i / 4, 0); } send('pointerup'); }`, { from, dx }),
    // Tippt der Finger nach dem Ziehen an, worauf er lag? Ergebnis: Kam der Klick an?
    clickAfter: (selector, dx, back = 0) => inPage(`({ selector, dx, back }) => { const e = document.querySelector(selector), r = e.getBoundingClientRect(); let n = 0; const count = () => { n++; }; e.addEventListener('click', count); put([r.left + r.width / 2, r.top + r.height / 2], e); send('pointermove', dx, 0); if (back) send('pointermove', back, 0); send('pointerup'); e.click(); e.removeEventListener('click', count); return n > 0; }`, { selector, dx, back }),
    // Laufende Bewegung gleich nach work(): [Dauer, Verlauf, bewegte Eigenschaften], danach bis ans Ziel
    motion: work => inPage(`() => { (${work})(); const l = document.getAnimations().filter(a => a.id === 'nav'), t = l[0]?.effect.getTiming(); return l.length ? { duration: t.duration, spring: t.easing.startsWith('linear('), easing: t.easing.slice(0, 12), parts: l.length, moved: [...new Set(l.flatMap(a => a.effect.getKeyframes().flatMap(k => Object.keys(k).filter(x => !/^(offset|easing|composite|computedOffset)$/.test(x)))))].sort() } : null; }`),
    state: () => page.evaluate(() => { const s = AD.splitview, seen = e => !e.hidden && e.getClientRects().length > 0; return { collapsed: s.isCollapsed, top: s.topColumn, mode: s.displayMode, opened: s.opened, list: seen(side), content: Boolean(document.querySelector('#app > .rolle')) }; }),
    // Lage der Ebenen, auch mitten im Ziehen
    layout: () => page.evaluate(() => {
      const at = e => { const r = e.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width }; }, moved = e => { const c = getComputedStyle(e); return { x: c.transform === 'none' ? 0 : new DOMMatrixReadOnly(c.transform).e, opacity: Number(c.opacity) }; }, c = getComputedStyle(side), veil = document.querySelector('.nav-schleier'), title = document.querySelector('#bar .ad-navigationbar-title');
      return { side: at(side), sideMoved: moved(side), appMoved: moved(app), veil: getComputedStyle(veil).display === 'none' ? null : Number(getComputedStyle(veil).opacity), bar: title && at(title.closest('.ad-navigationbar')), content: at(app), radius: c.borderRadius, shadow: c.boxShadow !== 'none', back: c.backgroundColor, page: side.classList.contains('page'), width: AD.splitview.primaryColumnWidth };
    }),
    // oberster Eintrag unter der Kopfzeile; bis 2 px darüber hinaus zählen nicht (Rollstände sind ganze px)
    topRow: () => page.evaluate(() => { const top = document.querySelector('#bar').getBoundingClientRect().bottom; return [...document.querySelectorAll('#rolle [data-keep]')].find(e => e.getBoundingClientRect().bottom > top + 2)?.dataset.keep; }),
  };
};
// In der Seite: Finger aufsetzen (put), ziehen und loslassen (send), auch für die Bean swipeactions
export const finger = `const send = (type, dx = 0, dy = 0) => {
  const f = window.__finger, o = { pointerId: 47, pointerType: 'touch', isPrimary: true, clientX: f.x + dx, clientY: f.y + dy, button: type === 'pointermove' ? -1 : 0, buttons: type === 'pointerup' ? 0 : 1, bubbles: true, cancelable: true, composed: true };
  if (type === 'pointermove') { const t = new Event('touchmove', { bubbles: true, cancelable: true }); t.touches = [{ clientX: f.x + dx, clientY: f.y + dy }]; f.held = !f.on.dispatchEvent(t); }
  f.on.dispatchEvent(new PointerEvent(type, o));
}, put = ([x, y], on = document.elementFromPoint(x, y)) => { window.__finger = { x, y, on }; send('pointerdown'); }, drags = () => document.documentElement.classList.contains('nav-zieht')`;
