// Prüf-Griff der Bean storage (Zentralkern-Architektur 15.3): die drei Schaltflächen der Vorführung, der Speicher des Browsers und die Hinweisfenster, die die Bean zeigt
export const storageHandle = (page, key = 'adkatalog.probe.v1') => ({
  tap: name => page.locator({ 'Drei Einträge': '#bkStDrei', 'Eintrag dazu': '#bkStDazu', 'Neu anlegen': '#bkStNeu' }[name]).click(),
  shown: () => page.evaluate(() => [...document.querySelectorAll('#bkStDaten small, #bkStPersisted small, #bkStNote small')].map(e => e.textContent)),
  // wörtlich, was unter dem Schlüssel und seinen Kopien steht
  stored: () => page.evaluate(key => Object.fromEntries(Object.keys(localStorage).filter(k => k.startsWith(key)).sort().map(k => [k, localStorage[k]])), key),
  message: () => page.evaluate(() => { const m = document.querySelector('#msg[open]'); return m && [m.querySelector('h3').textContent, m.querySelector('.ad-alert-message').textContent.trim()]; }),
  close: () => page.locator('#msg [data-x]').click(),
});
// In der Seite, für Falltabellen: Zugriffe auf den Speicher mitschreiben, voller Speicher, Name der Fensterzeile, aufräumen. Alles in einem page.evaluate, jede Anfrage an die Seite kostet
export const inStorage = (page, work, arg) => page.evaluate(`(async () => {
  const K = 'probe.v9', real = Storage.prototype.setItem, writes = [], stored = (k = K) => localStorage.getItem(k), keys = () => Object.keys(localStorage).filter(k => k.startsWith(K)).sort();
  const watch = () => { Storage.prototype.setItem = function (k, v) { writes.push([k, v]); return real.call(this, k, v); }; }, full = () => { Storage.prototype.setItem = function () { throw new DOMException('voll', 'QuotaExceededError'); }; }, normal = () => { Storage.prototype.setItem = real; };
  const clean = () => { normal(); writes.length = 0; Object.keys(localStorage).filter(k => k.startsWith(K) || k.startsWith('frueher')).forEach(k => localStorage.removeItem(k)); };
  const message = async () => { await __idle(); const m = document.querySelector('#msg[open]'); return m ? m.querySelector('h3').textContent : null; }, messages = async () => { const all = []; for (let m; (m = await message()) && all.length < 9; await close()) all.push(m + ': ' + document.querySelector('#msg[open] .ad-alert-message').textContent.trim()); return all; }, close = async () => { await __idle(); document.querySelector('#msg[open] [data-x]')?.click(); await __idle(); await __idle(); };
  // Der letzte Text steht noch im geschlossenen Fenster. Zum Schluss auf beiden Seiten dieselbe Meldung, sonst unterscheiden sich alt und neu noch viele Schritte später
  const end = async () => { AD.presentation.present('alert', { title: 'Fertig', message: 'Probe' }); await close(); };
  clean(); try { return await (${work})(${JSON.stringify(arg) ?? ''}); } finally { clean(); await end(); }
})()`);
