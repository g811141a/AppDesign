// Prüf-Griff der Bean presentation (Zentralkern-Architektur 15.3): der eine Stapel der Seite, dazu die Schaltflächen der Vorführung und die Sprechblase
export const presentationHandle = page => {
  const command = id => page.locator(`#adLeiste [data-command="${id}"]`), pop = page.locator('.pop');
  return {
    // ohne Finger, sonst misst das Menü seinen Platz, während sich die Schaltfläche zurückbewegt
    click: target => page.locator(target).evaluate(b => b.click()), command: id => command(id).evaluate(b => b.click()),
    choose: name => page.locator('.menu').last().locator('.mi').filter({ hasText: name }).first().evaluate(b => b.click()),
    answer: name => pop.getByRole('button', { name, exact: true }).evaluate(b => b.click()),
    key: k => page.keyboard.press(k), fill: (target, text) => page.locator(target).fill(text),
    closeAlert: () => page.locator('#msg [data-x]').evaluate(b => b.click()), closeSheet: () => page.locator('#dlgX').evaluate(b => b.click()),
    stack: () => page.evaluate(() => AD.presentation.stack.map(h => h.kind).join(' › ')),
    // was offen ist: Stapel, Titel von Fenster und Hinweis, Sprechblase, Fokus
    look: () => page.evaluate(() => { const a = document.activeElement, q = s => document.querySelector(s); return { stack: AD.presentation.stack.map(h => h.kind).join(' › '), sheet: AD.dlg.open ? q('#dlg .dlg-head h3').textContent : null, alert: AD.msg.open ? q('#msg h3').textContent : null, pop: q('.pop p')?.textContent ?? null, menus: document.querySelectorAll('.menu').length,
      focus: a.dataset.command || a.id || (a.closest('.menu') ? `Punkt ${a.textContent.trim()}` : a.classList.contains('pop') ? 'Sprechblase' : a.textContent.trim().slice(0, 30) || a.tagName) }; }),
    // Quelle: [getönt, aufgeklappt]
    source: target => page.locator(target).evaluate(e => [e.classList.contains('on'), e.getAttribute('aria-expanded')]),
    // nichts mehr gehalten, aufgeklappt, gesperrt oder als Abbild übrig
    leftovers: () => page.evaluate(() => ({ stack: AD.presentation.stack.length, held: AD.sourcehighlight.heldItems.length, source: AD.sourcehighlight.sourceItem, expanded: document.querySelectorAll('[aria-expanded="true"]').length, tinted: document.querySelectorAll('#bkProbe .on').length, inert: document.querySelectorAll('[inert]').length, ghosts: document.querySelectorAll('.zu-geist, .sheet-ghost, .layer').length })),
    locked: target => page.locator(target).evaluate(e => !!e.closest('[inert]')),
    bubble: () => pop.evaluate(p => { const r = p.getBoundingClientRect(), c = getComputedStyle(p), l = getComputedStyle(document.querySelector('.layer.schleier')); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, radius: c.borderRadius, align: c.textAlign, layer: l.backgroundColor, role: p.getAttribute('role'), modal: p.getAttribute('aria-modal'), name: document.getElementById(p.getAttribute('aria-labelledby'))?.textContent, buttons: [...p.querySelectorAll('button')].map(b => [b.textContent, b.className]) }; }),
    box: target => page.locator(target).evaluate(e => { const r = e.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom }; }),
    closeAll: () => page.evaluate(() => [...AD.presentation.stack].reverse().forEach(h => AD.presentation.dismiss(h))),
  };
};
