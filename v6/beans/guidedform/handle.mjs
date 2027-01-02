// Prüf-Griff der Bean guidedform (Zentralkern-Architektur 15.3): das Formular im offenen Fenster, geführt oder als Maske
export const guidedformHandle = page => {
  const box = page.locator('#dlg'), press = target => box.locator(target).evaluate(b => b.click());
  return {
    toggle: () => press('.ad-guidedform-toggle'), next: () => press('.ad-guidedform-foot button'), back: () => press('.ad-guidedform-back'), step: () => press('.ad-guidedform-step'),
    row: title => box.locator('.ad-guidedform-list .irow').filter({ hasText: title }).evaluate(b => b.click()), press,
    x: () => press('#dlgX'), check: () => press('#dlgOk'), key: k => page.keyboard.press(k), type: text => page.keyboard.type(text),
    fill: (id, text) => box.locator(`#${id}`).fill(text), focus: id => box.locator(`#${id}`).focus(), value: id => box.locator(`#${id}`).inputValue(),
    // weiter und im selben Augenblick lesen: der Cursor (iPhone öffnet die Tastatur nur in der Berührung) und woher der Inhalt gleitet
    glide: target => box.locator(target).evaluate(b => { b.click(); const a = document.querySelector('#dlg .dlg-body').getAnimations({ subtree: true }).map(x => x.effect).find(e => e.getTiming().duration === 250); return { focus: document.activeElement.id || document.activeElement.tagName, from: a && [a.getKeyframes()[0].transform ?? 'keine', a.getKeyframes()[0].opacity] }; }),
    // was zu sehen ist: Kopfzeile von links nach rechts, Seite, Kapsel, Schaltfläche unten, Felder, Balken, Cursor
    look: () => box.evaluate(d => {
      const on = e => !!e && e.getClientRects().length > 0 && !e.classList.contains('ad-guidedform-label'), q = s => d.querySelector(s), text = s => on(q(s)) ? q(s).textContent : null;
      return { head: [...d.querySelectorAll('.dlg-head button')].filter(on).map(b => b.getAttribute('aria-label')), title: text('.ad-guidedform-title h4'), hint: text('.ad-guidedform-title p'), step: text('.ad-guidedform-step'), button: text('.ad-guidedform-foot button'),
        fields: [...d.querySelectorAll('.dlg-body input, .dlg-body textarea')].filter(on).map(f => f.id), bars: [...d.querySelectorAll('.ad-guidedform-bar i')].map(i => i.classList.contains('on') ? '●' : '○').join('') };
    }),
    focused: () => page.evaluate(() => document.activeElement.id || document.activeElement.getAttribute('aria-label') || document.activeElement.className || document.activeElement.tagName),
    // Zeilen der Übersicht: Titel, Wert, Häkchen
    rows: () => box.locator('.ad-guidedform-list').evaluate(l => [...l.querySelectorAll('.irow')].map(r => [r.querySelector('b').textContent, r.querySelector('small').textContent, r.querySelector('.ad-guidedform-state.on svg') !== null])),
    // Text der Maske und alles, was nur zur geführten Ansicht gehört
    mask: () => box.evaluate(d => d.querySelector('.dlg-body').innerText), leftovers: () => box.evaluate(d => d.querySelectorAll('[class*="ad-guidedform-"]:not(.ad-guidedform-toggle, .ad-guidedform-back), [data-guidedform-hint]').length),
    voice: () => box.evaluate(d => ({ toggle: d.querySelector('.ad-guidedform-toggle').getAttribute('aria-pressed'), step: d.querySelector('.ad-guidedform-step').getAttribute('aria-label'), open: d.querySelector('.ad-guidedform-step').getAttribute('aria-expanded'), bars: d.querySelector('.ad-guidedform-bar').getAttribute('aria-hidden'), said: [...document.querySelectorAll('[aria-live]')].map(e => e.textContent).filter(Boolean) })),
    // Beschriftung eines Felds: Text, und ob sie nur für VoiceOver da ist
    label: id => box.locator(`#${id}`).evaluate(f => { const l = f.labels[0], r = l.getBoundingClientRect(); return [l.textContent, getComputedStyle(l).display !== 'none' && r.width <= 1]; }),
    enterKey: id => box.locator(`#${id}`).getAttribute('enterkeyhint'), blue: () => box.evaluate(d => [...d.querySelectorAll('button.primary')].filter(e => e.getClientRects().length).map(b => b.getAttribute('aria-label') ?? b.textContent)),
    warning: id => box.locator(`#${id}`).evaluate(e => e.getClientRects().length ? e.textContent : null),
    // Platz: Fenster, Inhalt, ‚Weiter‘ über der Tastatur, Kapsel, Fortschritt neben ‚Weiter‘
    layout: () => box.evaluate(d => { const r = s => d.querySelector(s)?.getBoundingClientRect(), form = d.querySelector('form'), b = r('.ad-guidedform-foot button'), s = r('.ad-guidedform-step'), p = r('.ad-guidedform-progress'), c = r('.dlg-body'), h = visualViewport.height, l = r('.ad-guidedform-list');
      return { height: Math.round(form.getBoundingClientRect().height), button: { top: Math.round(b.top), bottom: Math.round(b.bottom), width: b.width, height: Math.round(b.height) }, above: b.top >= 0 && b.bottom <= h, room: c.height, step: s.height, fits: form.scrollWidth <= form.clientWidth + 1, beside: Math.abs(p.top + p.height / 2 - b.top - b.height / 2) <= 2, list: l?.width, scrollTop: d.querySelector('.dlg-body').scrollTop }; }),
    // die Tastatur nimmt so viele px weg, 0: zu
    keyboard: px => page.evaluate(px => { if (px) { const h = innerHeight - px; Object.defineProperty(visualViewport, 'height', { get: () => h, configurable: true }); } else delete visualViewport.height; visualViewport.dispatchEvent(new Event('resize')); }, px),
    question: () => page.locator('.pop button').allTextContents(), answer: name => page.locator('.pop').getByRole('button', { name, exact: true }).evaluate(b => b.click()), questionAt: () => page.evaluate(() => document.querySelector('#dlg [aria-expanded="true"]:not(.ad-guidedform-step)')?.getAttribute('aria-label') ?? null),
  };
};
