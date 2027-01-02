// Prüf-Griff der Bean application (Zentralkern-Architektur 15.3): Fenster ‚Neue Version wird geladen‘ und Karte ‚Neue Version‘. Der Service Worker ist nachgebildet, im Katalog läuft keiner
const CARD = '.ad-notice.floating';
export const applicationHandle = page => ({
  other: () => page.locator('#bkAnders').evaluate(b => b.click()),
  rows: () => page.evaluate(() => Object.fromEntries([...document.querySelectorAll('#bkProbe .bk-zeile')].map(r => [r.querySelector('b').textContent, r.querySelector('small').textContent]))),
  message: () => page.evaluate(() => { const m = document.querySelector('#msg[open]'); return m && [m.querySelector('h3').textContent, m.querySelector('.ad-alert-message').innerText.replace(/\s+/g, ' ').trim()]; }),
  close: () => page.locator('#msg [data-x]').click(),
  // eigene App mit nachgebildetem Service Worker, window.asked schreibt mit, was die Bean fragt
  start: options => page.evaluate(options => { const sw = navigator.serviceWorker, asked = window.asked = []; Object.defineProperty(sw, 'controller', { configurable: true, get: () => ({ postMessage: m => { if ('version' in m) asked.push('Version?'); } }) }); sw.getRegistration = async () => ({ update: async () => { asked.push('update'); } });
    window.probe = AD.createApplication({ name: 'Probe', version: '1.2.3', requires: AD.AD_VERSION, ...options }); probe.on('update', e => protokoll('update', JSON.stringify(e))); probe.launch(); return asked.splice(0); }, options),
  // Antwort des Service Workers
  say: data => page.evaluate(data => { navigator.serviceWorker.dispatchEvent(new MessageEvent('message', { data })); }, data),
  asked: () => page.evaluate(() => window.asked.splice(0)),
  card: () => page.evaluate(CARD => { const l = [...document.querySelectorAll(CARD)], c = l[0]; if (l.length !== 1) return l.length; const r = c.getBoundingClientRect(), shown = !c.hidden && r.height > 0; const w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT), text = []; while (w.nextNode()) text.push(w.currentNode.data.trim()); return { text: text.filter(Boolean).join(' '), shown }; }, CARD),
  place: () => page.locator(CARD).evaluate(c => { const r = c.getBoundingClientRect(), side = document.querySelector('#side'), free = document.documentElement.classList.contains('phone') || side.hidden ? 0 : side.getBoundingClientRect().right; return { offset: Math.abs(r.left + r.width / 2 - (free + innerWidth) / 2), left: r.left - free, right: innerWidth - r.right, top: r.top, bottom: innerHeight - r.bottom }; }),
  dismiss: () => page.locator(CARD).getByRole('button', { name: 'Hinweis ausblenden' }).click(),
  said: () => page.evaluate(() => document.querySelector('body > .live-region')?.textContent ?? null),
});
