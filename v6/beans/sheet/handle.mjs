// Prüf-Griff der Bean sheet (Zentralkern-Architektur 15.3): das eine Fenster der Seite (dlg)
export const sheetHandle = page => {
  const box = page.locator('#dlg'), title = box.locator('.dlg-head h3');
  const middle = async target => { const r = await box.locator(target).first().boundingBox(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };
  return {
    isOpen: () => box.evaluate(d => d.open),
    title: () => title.textContent(),
    // ohne Finger, sonst misst die Sprechblase ihren Platz, während sich das x zurückbewegt
    x: () => box.locator('#dlgX').evaluate(b => b.click()), check: () => box.locator('#dlgOk').evaluate(b => b.click()),
    escape: () => page.keyboard.press('Escape'),
    fill: (target, text) => box.locator(target).fill(text),
    // eigenes Fenster: Kopf aus AD.dlgHead(title, head), pager: Kapsel mit ‹ ›, options für present; schließt es, steht der Grund im Protokoll
    present: (title, body, { head = {}, pager, ...options } = {}) => page.evaluate(([title, body, head, pager, options]) => { if (pager) head.right = `<span class="grp"><button type="button" aria-label="Voriger Tag">${AD.ic('chevron-left')}</button><button type="button" aria-label="Nächster Tag">${AD.ic('chevron-right')}</button></span>`; const h = window.ownSheet = AD.presentation.present('sheet', `<form method="dialog">${AD.dlgHead(title, head)}<div class="dlg-body">${body}</div></form>`, options); h.on('dismiss', e => protokoll('zu', `${title} · ${e.reason} · ${e.returnValue}`)); }, [title, body, head, pager, options]),
    // Kopfzeile von links nach rechts, Häkchen blau
    head: () => box.locator('.dlg-head').evaluate(h => ({ parts: [...h.querySelectorAll('button, h3, .sub:not(:empty)')].filter(e => e.getClientRects().length).map(e => e.getAttribute('aria-label') ?? e.textContent), blue: !!h.querySelector('#dlgOk.primary'), height: h.getBoundingClientRect().height, buttons: [...h.querySelectorAll('.round')].map(b => { const r = b.getBoundingClientRect(); return [r.width, r.height]; }) })),
    // Lage und Form; empty: leerer Platz unter dem Inhalt
    layout: () => box.evaluate(d => {
      if (!d.open) return null; const r = d.getBoundingClientRect(), c = getComputedStyle(d), body = d.querySelector('.dlg-body'), head = d.querySelector('.dlg-head').getBoundingClientRect(), last = body.lastElementChild?.getBoundingClientRect().bottom ?? 0, shift = parseFloat((c.translate === 'none' ? '' : c.translate).split(' ')[1] ?? 0) || 0;
      return { left: r.left, right: innerWidth - r.right, top: r.top, bottom: innerHeight - r.bottom, width: r.width, height: r.height, share: r.width / innerWidth, shift, radius: c.borderRadius, dim: Number(getComputedStyle(document.querySelector('.sheet-scrim')).opacity), backdrop: getComputedStyle(d, '::backdrop').backgroundColor, scrolls: body.scrollHeight > body.clientHeight + 1, scrolled: body.scrollTop, headAt: head.top - r.top, empty: body.getBoundingClientRect().bottom - last };
    }),
    page: () => page.evaluate(() => [...document.querySelectorAll('#app, #side')].map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].join(' '); }).join(' | ')),
    // was VoiceOver weiß: Name, Beschreibung, wo der Fokus liegt
    voice: () => page.evaluate(() => { const d = document.querySelector('#dlg'), of = k => document.getElementById(d.getAttribute(k) ?? '')?.textContent ?? null, a = document.activeElement; return { name: of('aria-labelledby'), described: of('aria-describedby'), focus: a === d ? 'Fenster' : a?.getAttribute('aria-label') || a?.id || a?.tagName }; }),
    question: () => page.locator('.pop button').allTextContents(), answer: text => page.locator('.pop button', { hasText: text }).evaluate(b => b.click()),
    // Finger: aufsetzen auf target, dx und dy weit ziehen, liegen lassen; release lässt los. Dazwischen steht er, ohne Tempo
    drag: async (dx, dy, target = '.dlg-head h3') => { const { x, y } = await middle(target); await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + dx * .1, y + dy * .1, { steps: 3 }); await page.mouse.move(x + dx, y + dy, { steps: 6 }); },
    release: () => page.mouse.up(),
    // kurzer Zug am Kopf in 40 ms, mit festen Zeitstempeln: Unter Last kämen echte Bewegungen so spät an, dass kein Tempo bliebe
    flick: (dy, { cancel = false } = {}) => title.evaluate((e, [dy, cancel]) => { const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, slow = Math.abs(dy) < 30 ? 20 : 1, now = performance.now(), send = (type, i) => { const p = new PointerEvent(type, { pointerId: 77, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y + dy * i / 5, bubbles: true, cancelable: true, composed: true }); Object.defineProperty(p, 'timeStamp', { value: now + 8 * i * slow }); e.dispatchEvent(p); }; send('pointerdown', 0); for (let i = 1; i <= 5; i++) send('pointermove', i); send(cancel ? 'pointercancel' : 'pointerup', 5); }, [dy, cancel]),
    // Fenster öffnen, im Gleiten anfassen und 20 px ziehen: from beim Anfassen, at danach; dann loslassen
    grab: opener => page.evaluate(async opener => { const d = document.querySelector('#dlg'), shift = () => parseFloat(getComputedStyle(d).translate.split(' ')[1]) || 0; document.querySelector(opener).click(); while (!d.getAnimations().length) await __frame(); const move = d.getAnimations()[0]; move.pause(); move.currentTime = 100;
      const h = d.querySelector('h3'), r = h.getBoundingClientRect(), send = (type, dy) => h.dispatchEvent(new PointerEvent(type, { pointerId: 78, pointerType: 'touch', isPrimary: true, clientX: r.x + 5, clientY: r.y + 5 + dy, bubbles: true, cancelable: true })), from = shift(); send('pointerdown', 0); send('pointermove', 20); const at = shift(); send('pointercancel', 20); return { from, at }; }, opener),
    scroll: y => box.locator('.dlg-body').evaluate((b, y) => { b.scrollTop = y; }, y),
    leftovers: () => page.evaluate(() => [document.querySelectorAll('.sheet-ghost').length, [...document.documentElement.classList].filter(c => c.startsWith('sheet-'))]),
  };
};
