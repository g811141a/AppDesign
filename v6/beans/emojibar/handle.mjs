// Prüf-Griff der Bean emojibar (Zentralkern-Architektur 15.3): die Leiste mit der Kennung id und das Textfeld der Vorführung
import { longpressHandle } from '../longpress/handle.mjs';
import { segmentedcontrolHandle } from '../segmentedcontrol/handle.mjs';

export const emojibarHandle = (page, id) => {
  const bar = page.locator(`#${id}`), smiley = m => `#${id} [data-m="${m}"]`, pop = page.locator('.pop'), strip = segmentedcontrolHandle(page, `${id}Strip`);
  return {
    // Anfang, Mitte oder Ende der Leiste (0 bis 1), und was die Kapsel zeigt
    swipe: strip.swipe, look: strip.look, left: () => page.locator(`#${id}Strip`).evaluate(s => s.scrollLeft),
    show: () => bar.evaluate(e => e.scrollIntoView({ block: 'center' })), reveal: m => page.locator(smiley(m)).evaluate(e => e.scrollIntoView({ block: 'center', inline: 'center' })),
    tap: m => page.locator(smiley(m)).evaluate(b => b.click()), reset: () => bar.locator('.reset').evaluate(b => b.click()),
    hold: m => longpressHandle(page, smiley(m)),
    // so lange drücken und dann loslassen, ohne zu ziehen: kommt eine Frage? Beide Fristen laufen in der Seite, die kürzere endet auch unter Last zuerst
    press: (m, ms) => page.locator(smiley(m)).evaluate(async (b, ms) => {
      const r = b.getBoundingClientRect(), send = type => b.dispatchEvent(new PointerEvent(type, { pointerId: 45, pointerType: 'touch', isPrimary: true, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2, bubbles: true, cancelable: true }));
      send('pointerdown'); await new Promise(done => setTimeout(done, ms)); const asked = !!document.querySelector('.pop'); send('pointerup'); b.click(); return asked;
    }, ms),
    answer: name => pop.getByRole('button', { name, exact: true }).evaluate(b => b.click()),
    // die Frage: Text, Schaltflächen, Farbe der ersten, und an welcher Schaltfläche der Leiste sie hängt
    question: async () => await pop.count() ? pop.evaluate((p, id) => ({ text: p.querySelector('p').textContent, buttons: [...p.querySelectorAll('button')].map(b => b.textContent), red: p.querySelector('button').classList.contains('danger'), source: document.querySelector(`#${id} [aria-expanded="true"], #${id} .on`)?.textContent ?? null }), id) : null,
    smileys: () => bar.evaluate(e => [...e.querySelectorAll('[data-m]')].map(b => b.dataset.m)),
    // Platz: eine Zeile, ↺ rechts daneben außerhalb der Kapsel. smallest: Höhe der Kapsel (ihre Schaltflächen füllen sie innen aus), Breite der Smileys, Größe von ↺
    layout: () => bar.evaluate(e => { const box = x => x.getBoundingClientRect(), all = [...e.querySelectorAll('[data-m]')], c = box(e.querySelector('.ad-segmentedcontrol')), r = box(e.querySelector('.reset')), p = box(e);
      return { rows: new Set(all.map(b => Math.round(box(b).top))).size, resetInside: !!e.querySelector('.ad-segmentedcontrol .reset'), gap: Math.round(r.left - c.right), resetAtEnd: Math.abs(r.right - p.right) <= 1, centred: Math.abs(r.top + r.height / 2 - c.top - c.height / 2) <= 1, round: getComputedStyle(e.querySelector('.reset')).borderRadius, smallest: Math.min(c.height, r.width, r.height, ...all.map(b => box(b).width)) }; }),
    names: () => bar.evaluate(e => ({ role: e.getAttribute('role'), label: e.getAttribute('aria-label'), reset: e.querySelector('.reset').getAttribute('aria-label') })),
    // Textfeld: | steht am Cursor
    write: marked => page.locator(`#${id}Text`).evaluate((a, m) => { const at = m.indexOf('|'); a.value = m.replace('|', ''); a.focus(); a.setSelectionRange(at, at); }, marked),
    text: () => page.locator(`#${id}Text`).evaluate(a => `${a.value.slice(0, a.selectionStart)}|${a.value.slice(a.selectionEnd)}`),
    count: () => page.locator(`#${id}Count`).evaluate(b => b.click()), refresh: () => page.locator(`#${id}Refresh`).evaluate(b => b.click()),
    stand: () => page.locator(`#${id}Stand`).textContent(),
  };
};
