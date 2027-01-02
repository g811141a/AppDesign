// Prüf-Griff der Bean field (Zentralkern-Architektur 15.3): was ein Nutzer mit einem Textfeld tut und sieht, ohne das Innere der Bean
import { fingerTipp } from '../../../tests/tippen.mjs';

export const fieldHandle = (page, id) => {
  const input = page.locator(`#${id}`), button = page.locator(`#${id} + .ad-field-clear`), at = { position: { x: 30, y: 18 } };
  return {
    // Erst ganz nach oben, dann das Feld mit seiner Bezeichnung oben in den Bereich: Dort läge es auch mit offener Tastatur frei, die Bean keyboardlayoutguide rollt also nie voraus.
    // Solange ohne Roll-Verankerung: Das Ziel liegt zwischen zwei Bildpunkten, und Chromium schob es im nächsten Bild manchmal 1 px weiter, ohne dass etwas rollte (APD-210, gemessen: 342, dann 343)
    show: () => input.evaluate(async f => { const frame = () => new Promise(requestAnimationFrame); let c = f.parentElement; while (c && !/auto|scroll/.test(getComputedStyle(c).overflowY)) c = c.parentElement; if (c) { c.style.overflowAnchor = 'none'; c.scrollTop = 0; } await frame(); await frame(); (f.labels[0] ?? f).scrollIntoView({ block: 'start' }); await frame(); if (c) c.style.overflowAnchor = ''; await frame(); }),
    tap: () => input.click(),
    tapFront: () => input.click(at),   // vorn im Text, nicht am Ende
    focus: () => input.focus(),
    leave: () => input.blur(),
    type: text => page.keyboard.type(text),
    press: key => page.keyboard.press(key),
    insert: text => page.keyboard.insertText(text),   // in einem Stück, wie ein Vorschlag der Tastatur
    select: (from, to = from) => input.evaluate((f, [a, b]) => f.setSelectionRange(a, b), [from, to]),
    selectAll: () => input.evaluate(f => f.select()),
    fill: text => input.fill(text),
    // wie die App: Text, Fokus, Cursor oder Auswahl
    put: (text, from = text.length, to = from) => input.evaluate((f, [v, a, b]) => { f.value = v; f.focus(); f.setSelectionRange(a, b); delete f.dataset.capFrei; }, [text, from, to]),
    clear: () => button.click(),
    undo: () => button.and(page.locator('.undo')).click(),
    pressClear: () => fingerTipp(page, button),   // Finger, 130 ms: was beim Halten zu sehen war (tests/tippen.mjs)
    // Undo-Taste oder drei Finger, Ergebnis: was die App davon erfährt (Art der Eingabe)
    undoKey: () => input.evaluate(f => { const kinds = [], h = e => kinds.push(e.inputType); f.addEventListener('input', h); document.execCommand('undo'); f.removeEventListener('input', h); return kinds; }),
    text: () => input.inputValue(),
    // Text mit Cursor |, eine Auswahl steht zwischen [ und ]
    textWithCursor: () => input.evaluate(f => { const { value: v, selectionStart: a, selectionEnd: b } = f; return a === b ? `${v.slice(0, a)}|${v.slice(a)}` : `${v.slice(0, a)}[${v.slice(a, b)}]${v.slice(b)}`; }),
    // Schaltfläche im Feld: null, 'ⓧ' oder 'Rückgängig'
    button: () => input.evaluate(f => { const b = document.querySelector('.ad-field-clear'); return !b?.getClientRects().length ? null : b.previousElementSibling !== f ? `an ${b.previousElementSibling?.id}` : b.classList.contains('undo') ? 'Rückgängig' : 'ⓧ'; }),
    // Lage der Schaltfläche: Abstand rechts, Abweichung von der Mitte (mehrzeilig: der ersten Zeile), Größe, Platz im Text, Name, ob die Tab-Taste sie erreicht, Farbe
    buttonLayout: () => button.evaluate(b => {
      const f = b.previousElementSibling, r = f.getBoundingClientRect(), x = b.getBoundingClientRect(), c = getComputedStyle(f), line = parseFloat(c.lineHeight) || parseFloat(c.fontSize) * 1.2, i = b.firstElementChild.getBoundingClientRect();
      const middle = f.tagName === 'TEXTAREA' ? r.top + parseFloat(c.borderTopWidth) + parseFloat(c.paddingTop) + line / 2 : r.top + r.height / 2;
      return { right: Math.abs(r.right - x.right) <= 1, middle: Math.abs(x.top + x.height / 2 - middle) <= 1, size: Math.min(x.width, x.height), icon: i.width, room: r.right - parseFloat(c.borderRightWidth) - parseFloat(c.paddingRight) <= i.left, name: b.getAttribute('aria-label'), tab: b.tabIndex >= 0, colour: getComputedStyle(b).color };
    }),
    // Feld: Höhe, Höhe mit einer Zeile, alles zu sehen, Aussehen
    look: () => input.evaluate(f => { const c = getComputedStyle(f), line = parseFloat(c.lineHeight) || parseFloat(c.fontSize) * 1.2, extra = ['paddingTop', 'paddingBottom', 'borderTopWidth', 'borderBottomWidth'].reduce((n, k) => n + parseFloat(c[k]), 0), height = f.getBoundingClientRect().height;
      return { height, one: Math.abs(height - Math.max(44, line + extra)) <= 3, line, all: f.scrollHeight <= f.clientHeight + 1, font: parseFloat(c.fontSize), radius: c.borderRadius, outline: c.outlineStyle === 'none' || c.outlineWidth === '0px' ? 'kein Rahmen' : c.outline, shadow: c.boxShadow !== 'none', border: `${c.borderTopWidth} ${c.borderTopColor}`, background: c.backgroundColor, focus: document.activeElement === f }; }),
    label: () => input.evaluate(f => { const l = f.labels[0], c = getComputedStyle(l); return { text: l.textContent, weight: c.fontWeight, size: parseFloat(c.fontSize) }; }),
    // Fehler am Feld, wie VoiceOver und Auge ihn bekommen
    error: () => input.evaluate(f => ({ invalid: f.getAttribute('aria-invalid'), described: (f.getAttribute('aria-describedby') || '').split(' ').filter(Boolean).map(id => document.getElementById(id)?.textContent ?? `fehlt: ${id}`) })),
  };
};
