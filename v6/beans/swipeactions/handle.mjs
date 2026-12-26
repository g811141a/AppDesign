// Prüf-Griff der Bean swipeactions (Zentralkern-Architektur 15.3): ein Finger auf einer Kachel der Liste list und die Kapseln daneben
import { finger } from '../splitview/handle.mjs';

export const swipeactionsHandle = (page, list) => {
  const inPage = (work, arg) => page.evaluate(`(async () => { ${finger}; ${clock}; return (${work})(${JSON.stringify(arg) ?? ''}); })()`);
  return {
    show: () => page.locator(list).evaluate(l => l.scrollIntoView({ block: 'center' })),
    // aufsetzen auf row, in Schritten um jeden Weg [dx, dy] ziehen und liegen lassen. Ergebnis: Hält die Bean Safari vom Rollen ab?
    drag: (row, ...path) => inPage(`({ row, path }) => { const e = document.querySelector(row), r = e.getBoundingClientRect(); put([r.left + r.width * 0.7, r.top + r.height / 2], e); let at = [0, 0]; for (const p of path) { for (let i = 1; i <= 5; i++) send('pointermove', at[0] + (p[0] - at[0]) * i / 5, at[1] + (p[1] - at[1]) * i / 5); at = p; } window.__finger.at = at; return window.__finger.held; }`, { row: `${list} ${row}`, path }),
    // weiter ziehen, bis [dx, dy] seit dem Aufsetzen
    move: (dx, dy = 0) => inPage(`([dx, dy]) => { send('pointermove', dx, dy); window.__finger.at = [dx, dy]; }`, [dx, dy]),
    // loslassen; Safari schickt danach einen Klick an das Element unter dem Aufsetzen
    release: () => inPage(`async () => { send('pointerup', ...window.__finger.at); await new Promise(r => setTimeout(r)); if (window.__finger.on.isConnected) window.__finger.on.click(); }`),
    cancel: () => inPage(`() => { send('pointercancel', ...window.__finger.at); }`),
    // tippt kurz dazu
    secondFinger: () => inPage(`() => { for (const type of ['pointerdown', 'pointerup']) window.__finger.on.dispatchEvent(new PointerEvent(type, { pointerId: 48, isPrimary: false, bubbles: true, cancelable: true })); }`),
    // Bewegung mit angehaltener Uhr: nach act() die Lage zu jeder Zeit in times (ms), dann bis zum Ende. act: 'release' oder Code
    film: (act, times, row) => inPage(`async ({ act, times, list, row }) => { const c = stopClock(), out = []; try { if (act === 'release') send('pointerup', ...window.__finger.at); else (0, eval)(act)(); for (const t of times) { c.to(t); await frames(); out.push(look(list, row)); } } finally { c.to(5000); await frames(); c.go(); } return out; }`, { act, times, list, row }),
    // Lage der Kachel row und der Kapseln: moved = Weg nach links, buttons von links nach rechts
    look: row => inPage(`({ list, row }) => look(list, row)`, { list, row }),
    // Kapsel antippen, ohne Finger: sonst misst die Sprechblase ihren Platz, während die Kapsel noch zurückfedert
    choose: name => page.locator(`${list} .ad-swipeactions-button`).and(page.getByRole('button', { name, exact: true })).evaluate(b => b.click()),
    count: () => page.locator('.ad-swipeactions-actions').count(),
  };
};
// Uhr der Seite anhalten (die Bean rechnet mit performance.now) und eine Kachel vermessen
const clock = `const frames = async () => { for (let i = 0; i < 2; i++) await window.__frame(); }, stopClock = () => { const start = performance.now(); let at = start; performance.now = () => at; return { to: t => { at = start + t; }, go: () => { delete performance.now; } }; };
const look = (list, row) => {
  const l = document.querySelector(list).getBoundingClientRect(), k = document.querySelector(list + ' ' + row), matrix = e => new DOMMatrixReadOnly(getComputedStyle(e).transform === 'none' ? '' : getComputedStyle(e).transform), r = k.getBoundingClientRect(), box = document.querySelector(list + ' .ad-swipeactions-actions'), n = x => Math.round(x * 1000) / 1000, b = k.offsetParent.getBoundingClientRect();
  return { moved: Math.round(-matrix(k).e) + 0, inert: box?.inert ?? null, focus: document.activeElement === k ? 'Kachel' : document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.tagName, buttons: [...document.querySelectorAll(list + ' .ad-swipeactions-action')].map(e => {
    const c = e.firstElementChild, w = e.lastElementChild, m = matrix(e), s = getComputedStyle(c), q = c.getBoundingClientRect(), t = w.getBoundingClientRect();
    return { name: c.getAttribute('aria-label'), word: w.textContent, wordHidden: w.getAttribute('aria-hidden'), wordFont: parseFloat(getComputedStyle(w).fontSize), wordWhole: w.scrollWidth <= w.clientWidth + 1, wordBelow: t.top >= q.bottom - 1, wordIn: t.right <= l.right + 1, icon: c.querySelector('svg')?.getAttribute('aria-hidden'), scale: n(m.a), opacity: n(Number(getComputedStyle(e).opacity)), shift: Math.round(m.e) + 0, size: [c.offsetWidth, c.offsetHeight], gapLeft: Math.round(q.left - (e.previousElementSibling ? e.previousElementSibling.firstElementChild.getBoundingClientRect().right : r.right)), gapRight: Math.round(k.offsetLeft + k.offsetWidth + b.left - q.right), back: s.backgroundColor, colour: s.color, round: s.borderRadius, inRow: k.contains(c) };
  }) };
}`;
