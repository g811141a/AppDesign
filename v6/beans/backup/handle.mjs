// Prüf-Griff der Bean backup (Zentralkern-Architektur 15.3): Kachel, Mehr-Menü, Fenster ‚Backup‘, Dateiauswahl und Abfrage. Geöffnet wird mit einem Klick statt mit dem Finger,
// sonst misst die Sprechblase ihre Schaltfläche, während sie noch zurückfedert, und steht zufällig 0,02 px anders
const KEY = 'adkatalog.backup.v1';
export const backupHandle = (page, settle) => {
  // Ohne Finger klicken, aber erst, wenn die Seite ruht (settle aus t). Nach dem Rollen und nach dem Bild des vorigen Schritts misst sie in WebKit verspätet noch einmal: Ist das Fenster dann schon offen, verschwindet der Schnellroll-Griff
  const click = async selector => { const b = page.locator(selector); await b.evaluate(b => b.scrollIntoView({ block: 'nearest' })); await settle(); await b.evaluate(b => b.click()); };
  return {
    tile: () => page.evaluate(() => { const f = document.querySelector('#bkBuFuss .side-foot'), b = f.querySelector('.bhint'); return b && [b.querySelector('div').textContent, b.querySelector('button').textContent]; }),
    createFromTile: () => click('#bkBuFuss #hintBackup'), menu: () => click('#bkBuMehr'), forget: () => click('#bkBuZurueck'), reminder: () => click('#bkBuErinnerung'),
    items: () => page.evaluate(() => [...document.querySelectorAll('.menu .mi')].map(e => ({ text: e.textContent.trim(), sub: e.nextElementSibling?.classList.contains('sub') ? e.nextElementSibling.textContent.trim() : '', icon: Boolean(e.querySelector('svg')), disabled: e.disabled || e.getAttribute('aria-disabled') === 'true' }))),
    item: name => page.locator('.menu .mi').filter({ hasText: name }).evaluate(b => b.click()),
    // Datei wählen: Der echte Weg über die Dateiauswahl des Browsers
    choose: async (text, name = 'Ω Backup Bean-Katalog.json') => { const chooser = page.waitForEvent('filechooser'); await page.locator('.menu .mi').filter({ hasText: 'Backup laden' }).evaluate(b => b.click()); await (await chooser).setFiles({ name, mimeType: 'application/json', buffer: Buffer.from(text) }); await page.waitForFunction(() => document.querySelector('.pop, #msg[open]')); },
    question: () => page.evaluate(() => { const p = document.querySelector('.pop'); if (!p) return null; const r = p.getBoundingClientRect(), size = e => getComputedStyle(e).fontSize, head = p.querySelector(':scope > p'), tiles = [...p.querySelectorAll('.tile')], place = e => e.getBoundingClientRect();
      return { head: head.innerText.replace(/\s+/g, ' ').trim(), tiles: tiles.map(t => [t.querySelector('p').textContent, t.querySelector('button').textContent, t.querySelector('button').className]), rest: [...p.querySelectorAll('.btns button')].map(b => b.textContent), sameFont: tiles.every(t => size(t.querySelector('p')) === size(head)),
        above: tiles.every(t => place(t.querySelector('p')).bottom <= place(t.querySelector('button')).top + 1), beside: Math.abs(place(tiles[0]).top - place(tiles[1]).top) < 1, width: Math.round(r.width), inside: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, radius: getComputedStyle(tiles[0]).borderRadius }; }),
    answer: name => page.locator('.pop button').filter({ hasText: name }).evaluate(b => b.click()),
    message: () => page.evaluate(() => { const m = document.querySelector('#msg[open]'); return m && { title: m.querySelector('h3').textContent, text: m.querySelector('.ad-alert-message').innerText.replace(/\s+/g, ' ').trim(), name: m.querySelector('.fname')?.textContent ?? null, action: m.querySelector('.ad-alert-button')?.textContent.trim() ?? null }; }),
    close: () => page.locator('#msg [data-x]').click(),
    stored: () => page.evaluate(k => localStorage.getItem(k), KEY),
    // Speicher voll (nichts passt mehr) und wieder frei
    full: on => page.evaluate(on => { const p = Storage.prototype; window.__setItem ??= p.setItem; p.setItem = on ? () => { throw new DOMException('voll', 'QuotaExceededError'); } : window.__setItem; }, on),
    // blau gehalten, Fokus, letztes Backup
    state: () => page.evaluate(() => ({ held: AD.sourcehighlight.heldItems.map(e => e.id), focus: document.activeElement?.id ?? '', last: katalogBackup.backup.last, today: katalogBackup.backup.today })),
    // Teilen-Menü nachgebildet: shared, abort, error, wait (offen, bis finish()), none (keins, dann wird geladen)
    // Der Text jeder Datei wird schon beim Anlegen gemerkt: f.text() käme unter Last erst nach der Meldung
    share: how => page.evaluate(how => { if (!File.kept) { const F = File; window.File = class extends F { constructor(parts, ...more) { super(parts, ...more); this.kept = parts.join(''); } }; File.kept = true; } const set = (k, value) => Object.defineProperty(navigator, k, { value, configurable: true }); window.__files = []; set('canShare', how === 'none' ? undefined : () => true);
      set('share', async d => { for (const f of d.files) window.__files.push([f.name, f.type, f.kept]); if (how === 'wait') await new Promise(r => { window.__finish = r; }); if (how === 'abort') throw new DOMException('', 'AbortError'); if (how === 'error') throw new Error('kaputt'); }); }, how),
    finish: () => page.evaluate(() => window.__finish()), files: () => page.evaluate(() => window.__files),
  };
};
// In der Seite, für Falltabellen: eigene Exemplare, die nichts hinterlassen. Datei wählen ohne Dateiauswahl, das spart viele Wege
export const inBackup = (page, work, arg) => page.evaluate(`(async () => {
  const K = 'probe.v9', before = new Set(document.querySelectorAll('input[data-ad-bean="backup"]')), stored = () => localStorage.getItem(K), wait = async () => { await __idle(); await __idle(); }, files = [], set = (k, value) => Object.defineProperty(navigator, k, { value, configurable: true });
  if (!File.kept) { const F = File; window.File = class extends F { constructor(parts, ...more) { super(parts, ...more); this.kept = parts.join(''); } }; File.kept = true; } set('canShare', () => true); set('share', async d => { for (const f of d.files) files.push([f.name, f.type, f.kept]); });
  const real = Storage.prototype.setItem, room = n => { Storage.prototype.setItem = function (k, v) { if (String(v).length > n) throw new DOMException('voll', 'QuotaExceededError'); return real.call(this, k, v); }; };
  const make = (text, { stamped = false, ...options } = {}, sync = {}) => { if (text === null) localStorage.removeItem(K); else localStorage.setItem(K, typeof text === 'string' ? text : JSON.stringify(text)); document.addEventListener = () => {};
    try { const y = AD.createSync({ list: 'items', sub: 'days', app: 'Probe', ...sync }), s = AD.createStorage({ key: K, sync: stamped ? y : null, normalize: d => ({ deleted: [], ...d, items: Array.isArray(d.items) ? d.items : [] }) }), b = AD.createBackup({ app: 'Probe', storage: s, sync: y, list: 'items', focus: '#bkBuMehr', ...options }), input = [...document.querySelectorAll('input[data-ad-bean="backup"]')].at(-1), seen = []; for (const k of ['change', 'load']) b.on(k, x => seen.push(x ? k + ' ' + JSON.stringify(x) : k));
      const choose = async (text, { name = 'x.json', at = 1000 } = {}) => { const click = input.click; input.click = () => {}; b.open('#bkBuMehr'); input.click = click; const t = new DataTransfer(); t.items.add(new File([text], name, { lastModified: at })); input.files = t.files; input.dispatchEvent(new Event('change')); for (let i = 0; i < 40 && !document.querySelector('.pop, #msg[open]'); i++) await wait(); await wait(); }; return { s, b, y, input, seen, choose }; }
    finally { delete document.addEventListener; } };
  const answer = async name => { [...document.querySelectorAll('.pop button')].find(b => b.textContent === name).click(); await wait(); await wait(); }, message = () => { const m = document.querySelector('#msg[open]'); return m && m.querySelector('h3').textContent + ': ' + m.querySelector('.ad-alert-message').innerText.replace(/\\s+/g, ' ').trim(); }, close = async () => { document.querySelector('#msg[open] [data-x]')?.click(); await wait(); await wait(); }, messages = async () => { const all = []; for (let m; (m = message()) && all.length < 5; await close()) all.push(m); return all; }, held = () => AD.sourcehighlight.heldItems.length;
  try { return await (${work})(${JSON.stringify(arg) ?? ''}); } finally { Storage.prototype.setItem = real; Object.keys(localStorage).filter(k => k.startsWith(K)).forEach(k => localStorage.removeItem(k)); document.querySelectorAll('input[data-ad-bean="backup"]').forEach(i => { if (!before.has(i)) i.remove(); }); }
})()`);
