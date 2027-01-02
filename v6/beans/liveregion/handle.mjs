// Prüf-Griff der Bean liveregion (Zentralkern-Architektur 15.3): die Ansage-Bereiche der Seite, zu sehen ist davon nichts
export const liveregionHandle = page => ({
  // im: wo der Bereich liegt (BODY, dlg oder msg), Text und was VoiceOver darüber weiß
  look: () => page.evaluate(() => [...document.querySelectorAll('.live-region')].map(a => ({ in: a.parentElement.id || a.parentElement.tagName, text: a.textContent, live: a.getAttribute('aria-live'), whole: a.getAttribute('aria-atomic') }))),
  text: (host = 'BODY') => page.evaluate(h => [...document.querySelectorAll('.live-region')].find(a => (a.parentElement.id || a.parentElement.tagName) === h)?.textContent ?? null, host),
  // unsichtbar, aber nicht mit display: none ausgeblendet, sonst liest VoiceOver nichts
  hidden: () => page.locator('body > .live-region').evaluate(a => { const c = getComputedStyle(a), r = a.getBoundingClientRect(); return { size: [r.width, r.height], clip: c.clipPath, display: c.display, visibility: c.visibility }; }),
  // jeder neue Text im Bereich der Seite ab jetzt, seen() liefert ihn
  watch: () => page.evaluate(() => { const a = document.querySelector('body > .live-region'); window.__said = []; new MutationObserver(() => { if (window.__said.at(-1) !== a.textContent) window.__said.push(a.textContent); }).observe(a, { subtree: true, childList: true, characterData: true }); }),
  seen: () => page.evaluate(() => window.__said),
  announce: (text, options) => page.evaluate(([text, options]) => AD.liveregion.announce(text, options), [text, options]),
});
