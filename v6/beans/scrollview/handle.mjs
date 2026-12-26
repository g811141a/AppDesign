// Prüf-Griff der Bean scrollview (Zentralkern-Architektur 15.3): der Inhalt der Seite, die Kapsel ‚Nach oben / Ans Ende‘ und der Schnellroll-Griff
export const scrollviewHandle = page => {
  const button = name => page.locator('.ad-scrollview-buttons').getByRole('button', { name, exact: true }), grip = page.locator('.ad-scrollview-handle');
  // Zeiger auf dem Griff, nachgebildet: Playwright kann einen Finger in WebKit nicht liegen lassen
  const send = (type, dy = 0) => grip.evaluate((e, [type, dy]) => { if (type === 'pointerdown') { const r = e.getBoundingClientRect(); window.__grip = [r.x + r.width / 2, r.y + r.height / 2]; } const [x, y] = window.__grip; e.dispatchEvent(new PointerEvent(type, { pointerId: 49, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y + dy, button: type === 'pointermove' ? -1 : 0, buttons: type === 'pointerup' ? 0 : 1, bubbles: true, cancelable: true })); }, [type, dy]);
  return {
    tap: name => button(name).click(),
    // rollen; der Griff ist danach 1,5 s zu sehen, grab() fasst ihn an, bevor er ausblendet
    scroll: y => page.evaluate(y => AD.scrollview.to(y), y), grab: y => page.evaluate(async y => { AD.scrollview.to(y); await window.__frame(); await window.__frame(); }, y).then(() => send('pointerdown')),
    // Griff um dy px bzw. um einen Teil seiner Bahn ziehen, in ganzen px (WebKit schneidet clientY ab); moveBy nennt den wirklich gezogenen Teil
    move: dy => send('pointermove', dy), moveBy: async part => { const way = await page.locator('.ad-scrollview-fastscroll').evaluate(f => f.getBoundingClientRect().height - 48), dy = Math.round(part * way); await send('pointermove', dy); return dy / way; }, drop: () => send('pointerup'),
    key: name => grip.press(name),
    // Lage: Rollstand und Eintrag oben unter der Kopfzeile (mit Abstand); above: was zusätzlich oben steht (haftender Tabellenkopf)
    place: (above = 0) => page.evaluate(above => { const s = AD.scrollview, edge = document.querySelector('.ad-navigationbar').getBoundingClientRect().bottom + above, e = [...document.querySelectorAll('#app [data-keep], #app [data-day]')].find(x => x.getClientRects().length && x.getBoundingClientRect().bottom > edge + 2); return { y: Math.round(s.y), rest: Math.round(s.remaining), top: e?.dataset.keep ?? e?.dataset.day ?? null, offset: e ? Math.round(e.getBoundingClientRect().top - edge) : null }; }, above),
    // zu sehen: Pfeile der Kapsel, Griff und Blase
    look: () => page.evaluate(() => {
      const seen = e => e.getClientRects().length > 0 && getComputedStyle(e).visibility === 'visible' && getComputedStyle(e).opacity > 0, box = e => { const r = e.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height }; };
      const c = document.querySelector('.ad-scrollview-buttons'), f = document.querySelector('.ad-scrollview-fastscroll'), g = f.querySelector('.ad-scrollview-handle'), l = f.querySelector('.ad-scrollview-label');
      return { arrows: [...c.children].filter(seen).map(b => b.getAttribute('aria-label')), capsule: box(c), button: [...c.children].filter(seen).map(b => [box(b).width, box(b).height]), handle: seen(g) ? box(g.firstElementChild) : null, reach: box(g), track: box(f), label: seen(l) ? l.textContent : null, labelBox: box(l), slider: [g.getAttribute('role'), g.getAttribute('aria-label'), g.getAttribute('aria-valuenow'), g.getAttribute('aria-valuetext')], content: box(document.querySelector('#rolle') ?? document.body), bar: box(document.querySelector('.ad-navigationbar') ?? document.body) };
    }),
  };
};
