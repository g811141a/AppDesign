// Prüfungen des Anschlusses share (Zentralkern-Architektur 10, Umsetzungsplan Schritt 2.3, APD-149). Aufruf: node tests/ports.mjs share
// Nur am Gerät: das echte Teilen-Menü von iOS und ob Safari es sperrt, wenn der Aufruf nicht im selben Zug wie der Tipp kommt. Hier zählt der Aufruf im selben Zug.
const file = 'ports/share/port.js';

// Seite mit einem Knopf je Weg zum Teilen-Menü. window.seen: je Aufruf von navigator.share bzw. des Ersatzes, ob er noch im Tipp lag, und die Dateinamen
function ways() {
  const seen = window.seen = [], note = (who, files) => { seen.push([who, window.tapping === true, files.map(f => f.name.replace(/\d+/g, '#'))]); };
  Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => true }); Object.defineProperty(navigator, 'share', { configurable: true, value: async d => { note('Gerät', d.files); } });
  window.note = note;
  const files = [{ name: 'a.txt', content: 'x', type: 'txt' }], commands = AD.createCommands(), quicklook = AD.createQuicklook({ item: () => ({ title: 'T', name: 'n', html: '<p>x</p>' }), commands });
  const storage = AD.createStorage({ key: 'probe.v1', title: 'die Probe', normalize: d => ({ deleted: [], items: [], ...d }) }), sync = AD.createSync({ list: 'items', sub: 'sub', nouns: ['Eintrag', 'Einträge', 'Einträgen'], app: 'Probe' });
  const backup = AD.createBackup({ app: 'Probe', storage, sync, list: 'items' });
  AD.measureStart({}); const measure = () => AD.measureMenuItems({}).find(i => /teilen/.test(i.label)).act();
  const runs = { 'sharePort.share': () => __ports.port.share(files), 'AD.shareFiles': () => AD.shareFiles(files), quicklook: () => quicklook.share({ sourceItem: '#way-quicklook' }), backup: () => backup.create('#way-backup'), measure };
  const bar = document.createElement('div'); bar.style.cssText = 'position: fixed; right: 0; bottom: 0; z-index: 99999'; document.body.append(bar);   // sonst liegt #side darüber
  for (const [name, run] of Object.entries(runs)) {
    const b = document.createElement('button'); b.id = `way-${name.replace('.', '-')}`; b.textContent = name; bar.append(b);
    b.onclick = () => { window.tapping = true; try { run(); } finally { window.tapping = false; } };
  }
}
const FILES = { 'sharePort.share': 'a.txt', 'AD.shareFiles': 'a.txt', quicklook: 'n.html', backup: 'Ω Backup Probe #.#.# #.#.json', measure: 'messung-#-#-#-#.txt' };
// Jeden Weg antippen, auf den Aufruf warten, danach Meldungen schließen
async function tapAll(page, names) {
  const out = {};
  for (const name of names) {
    await page.click(`#way-${name.replace('.', '-')}`); await page.waitForFunction(() => window.seen.length, null, { timeout: 3000 }).catch(() => {});
    out[name] = await page.evaluate(() => window.seen.splice(0)); await page.waitForTimeout(150); await page.evaluate(() => { document.querySelector('#msg[open] [data-x]')?.click(); }); await page.waitForTimeout(150);
  }
  return out;
}

export const port = 'sharePort';
export const contract = async (port, t, device) => {
  const text = { name: 'Grüße.txt', content: 'Grüße 👋', type: 'txt' }, page = { name: 'Seite.html', content: '<p>x</p>', type: 'html' }, data = { name: 'Daten.json', content: '{}', type: 'json' };
  const arrived = [['text/plain', text], ['text/html', page], ['application/json', data]].map(([type, f]) => [f.name, type, f.content]);
  await device('Teilen-Menü'); t.same('Teilen abgeschlossen', await port.share([text, page, data]), 'shared'); t.same('alle Dateien mit Name, Art und Inhalt', await device('Was ankam'), arrived.map(a => ['geteilt', ...a]));
  await device('Benutzer bricht ab'); await t.fails('abgebrochen', () => port.share([text]), 'AbortError');
  await device('nicht erlaubt'); await t.fails('nicht erlaubt', () => port.share([text]), 'NotAllowedError');
  await device('kaputt'); let seen = null; try { await port.share([text]); } catch (e) { seen = [e.name, e.message]; } t.same('ein unbekannter Fehler geht unverändert weiter', seen, ['Error', 'kaputt']);
  t.same('nach einem Fehler wird nichts geladen', await device('Was ankam'), []);
  await device('kein Teilen-Menü'); t.same('ohne Teilen-Menü', await port.share([text, page, data]), 'downloaded'); t.same('alle geladen, mit Name, Art und Inhalt', await device('Was ankam'), arrived.map(a => ['geladen', ...a]));
};
export const devices = {
  browser: {
    'Teilen-Menü': () => {
      const kept = window.kept = [], blobs = new Map(), make = URL.createObjectURL.bind(URL), set = (k, value) => Object.defineProperty(navigator, k, { configurable: true, value });
      set('canShare', d => d.files.every(f => f instanceof File)); set('share', async d => { for (const f of d.files) kept.push(['geteilt', f.name, f.type, f]); });
      URL.createObjectURL = b => { const url = make(b); blobs.set(url, b); return url; }; HTMLAnchorElement.prototype.click = function () { const b = blobs.get(this.href); kept.push(['geladen', this.isConnected ? this.download : 'nicht in der Seite', b?.type, b]); };
    },
    'Benutzer bricht ab': () => { Object.defineProperty(navigator, 'share', { configurable: true, value: async () => { throw new DOMException('abgebrochen', 'AbortError'); } }); },
    'nicht erlaubt': () => { Object.defineProperty(navigator, 'share', { configurable: true, value: async () => { throw new DOMException('nicht aus einem Tipp', 'NotAllowedError'); } }); },
    'kaputt': () => { Object.defineProperty(navigator, 'share', { configurable: true, value: async () => { throw new Error('kaputt'); } }); },
    'kein Teilen-Menü': () => { Object.defineProperty(navigator, 'canShare', { configurable: true, value: undefined }); },
    'Was ankam': async () => Promise.all(window.kept.splice(0).map(async ([way, name, type, blob]) => [way, name, type, await blob?.text()])),
  },
  memory: {
    'Teilen-Menü': port => { port.menu = async () => {}; },
    'Benutzer bricht ab': port => { port.menu = async () => { throw new DOMException('abgebrochen', 'AbortError'); }; },
    'nicht erlaubt': port => { port.menu = async () => { throw new DOMException('nicht aus einem Tipp', 'NotAllowedError'); }; },
    'kaputt': port => { port.menu = async () => { throw new Error('kaputt'); }; },
    'kein Teilen-Menü': port => { port.menu = null; },
    'Was ankam': port => port.arrived.splice(0),
  },
};
export const browser = {
  // Safari öffnet das Teilen-Menü nur, wenn navigator.share im selben Zug wie der Tipp läuft. Schon ein await davor, auch in einer Zwischenfunktion, macht daraus false
  'Direkt aus dem Tipp': async ({ page, t }) => {
    await page.evaluate(ways); const seen = await tapAll(page, Object.keys(FILES));
    for (const [name, f] of Object.entries(FILES)) t.same(name, seen[name], [['Gerät', true, [f]]]);
  },
  // Prüfungen ersetzen AD.shareFiles. Das muss auch bei den Beans ankommen, und das Gerät bekommt dann nichts
  'Ersetztes AD.shareFiles': async ({ page, t }) => {
    await page.evaluate(ways); await page.evaluate(() => { AD.shareFiles = async files => { note('Ersatz', files); return 'shared'; }; }); const names = Object.keys(FILES).slice(1), seen = await tapAll(page, names);
    for (const name of names) t.same(name, seen[name], [['Ersatz', true, [FILES[name]]]]);
  },
  'Ergebnisse von AD.shareFiles': async ({ page, t }) => {
    const run = () => page.evaluate(async () => { const real = HTMLAnchorElement.prototype.click, out = {}, set = (k, value) => Object.defineProperty(navigator, k, { configurable: true, value }), files = [{ name: 'a.txt', content: 'x', type: 'txt' }]; HTMLAnchorElement.prototype.click = () => {};
      const fail = e => async () => { throw e; }; set('canShare', () => true);
      for (const [name, share] of Object.entries({ fertig: async () => {}, abgebrochen: fail(new DOMException('', 'AbortError')), 'nicht erlaubt': fail(new DOMException('', 'NotAllowedError')), 'schon offen': fail(new DOMException('', 'InvalidStateError')), kaputt: fail(new Error('kaputt')) })) { set('share', share); out[name] = await AD.shareFiles(files); }
      set('canShare', () => false); out['nicht teilbar'] = await AD.shareFiles(files); set('canShare', undefined); out['kein Teilen-Menü'] = await AD.shareFiles(files); HTMLAnchorElement.prototype.click = real; return out; });
    t.same('wie bisher', await run(), { fertig: 'shared', abgebrochen: 'aborted', 'nicht erlaubt': 'error', 'schon offen': 'error', kaputt: 'error', 'nicht teilbar': 'downloaded', 'kein Teilen-Menü': 'downloaded' });
  },
  'Teilen-Menü schon offen': async ({ page, t }) => {
    t.same('heißt nicht erlaubt', await page.evaluate(async () => { Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => true }); Object.defineProperty(navigator, 'share', { configurable: true, value: async () => { throw new DOMException('läuft schon', 'InvalidStateError'); } }); return __ports.port.share([{ name: 'a.txt', content: 'x', type: 'txt' }]).then(() => 'kein Fehler', e => [e.name, e.message]); }), ['NotAllowedError', 'läuft schon']);
  },
  // Ohne Nachbau: der Browser lädt wirklich, danach ist die Seite aufgeräumt
  'Wirklich geladen': async ({ page, t }) => {
    await page.evaluate(() => { Object.defineProperty(navigator, 'canShare', { configurable: true, value: undefined }); window.revoked = []; const real = URL.revokeObjectURL.bind(URL), set = window.setTimeout; URL.revokeObjectURL = u => { revoked.push(u.slice(0, 5)); real(u); }; window.setTimeout = (fn, ms, ...a) => { if (ms === 5000) { window.later = fn; return 0; } return set(fn, ms, ...a); }; });
    const [download, result] = await Promise.all([page.waitForEvent('download'), page.evaluate(() => __ports.port.share([{ name: 'Probe 1.txt', content: 'Grüße 👋', type: 'txt' }]))]), { readFileSync } = await import('node:fs');
    t.same('Ergebnis, Name und Inhalt', [result, download.suggestedFilename(), readFileSync(await download.path(), 'utf8')], ['downloaded', 'Probe 1.txt', 'Grüße 👋']);
    t.same('Link weg, die Adresse gilt noch, nach 5 s nicht mehr', await page.evaluate(() => { const before = [document.querySelectorAll('a').length, revoked.length]; later(); return [...before, revoked]; }), [0, 0, ['blob:']]);
  },
};
export const faults = {
  'Warten vor navigator.share': { file, find: 'try { await navigator.share(', replace: 'try { await null; await navigator.share(', expect: 'Direkt aus dem Tipp, sharePort.share' },
  'Warten in shareFiles': { file, find: 'try { return await sharePort.share(files); }', replace: 'try { await null; return await sharePort.share(files); }', expect: 'Direkt aus dem Tipp, AD.shareFiles' },
  'Warten in quicklook': { file: 'beans/quicklook/bean.js', find: 'const sharing = shareFiles([file]);', replace: 'const sharing = Promise.resolve().then(() => shareFiles([file]));', expect: 'Direkt aus dem Tipp, quicklook' },
  'Warten in backup': { file: 'beans/backup/bean.js', find: 'const sharing = shareFiles([file]);', replace: 'await null; const sharing = shareFiles([file]);', expect: 'Direkt aus dem Tipp, backup' },
  'Warten in measure': { file: 'beans/measure/bean.js', find: 'const res = await shareFiles(', replace: 'await null; const res = await shareFiles(', expect: 'Direkt aus dem Tipp, measure' },
  'quicklook umgeht AD.shareFiles': { file: 'beans/quicklook/bean.js', find: 'const sharing = shareFiles([file]);', replace: 'const sharing = sharePort.share([file]);', expect: 'Ersetztes AD.shareFiles, quicklook' },
  'backup umgeht AD.shareFiles': { file: 'beans/backup/bean.js', find: 'const sharing = shareFiles([file]);', replace: 'const sharing = sharePort.share([file]);', expect: 'Ersetztes AD.shareFiles, backup' },
  'measure umgeht AD.shareFiles': { file: 'beans/measure/bean.js', find: 'const res = await shareFiles(', replace: 'const res = await sharePort.share(', expect: 'Ersetztes AD.shareFiles, measure' },
  'geteilt, aber anders gemeldet': { file, find: "return 'shared';", replace: "return 'downloaded';", expect: 'Teilen abgeschlossen' },
  'nur die erste Datei geteilt': { file, find: 'navigator.share({ files: list })', replace: 'navigator.share({ files: list.slice(0, 1) })', expect: 'alle Dateien mit Name, Art und Inhalt' },
  'Abbruch wird verschluckt': { file, find: "throw e.name === 'InvalidStateError'", replace: "if (e.name === 'AbortError') return 'shared'; throw e.name === 'InvalidStateError'", expect: 'abgebrochen: kein Fehler' },
  'jeder Fehler heißt nicht erlaubt': { file, find: "e.name === 'InvalidStateError'", replace: 'true', expect: 'abgebrochen: NotAllowedError' },
  'schon offen ohne eigenen Namen': { file, find: "throw e.name === 'InvalidStateError' ? portError('NotAllowedError', e.message) : e;", replace: 'throw e;', expect: 'Teilen-Menü schon offen' },
  'geladen, aber anders gemeldet': { file, find: "return 'downloaded';", replace: "return 'shared';", expect: 'ohne Teilen-Menü' },
  'nach einem Fehler doch geladen': { file, find: 'catch (e) { throw e.name', replace: 'catch (e) { files.forEach(downloadFile); throw e.name', expect: 'nach einem Fehler wird nichts geladen' },
  'falsche Art': { file, find: "txt: 'text/plain'", replace: "txt: 'text/html'", expect: 'alle geladen, mit Name, Art und Inhalt' },
  'canShare wird nicht gefragt': { file, find: 'navigator.canShare?.({ files: list })', replace: 'navigator.canShare', expect: 'Ergebnisse von AD.shareFiles' },
  'Abbruch heißt Fehler': { file, find: "e.name === 'AbortError' ? 'aborted' : 'error'", replace: "'error'", expect: 'Ergebnisse von AD.shareFiles' },
  'Adresse bleibt für immer': { file, find: 'URL.revokeObjectURL(a.href)', replace: 'undefined', expect: 'Wirklich geladen' },
  'Adresse zu früh ungültig': { file, find: 'a.click();', replace: 'a.click(); URL.revokeObjectURL(a.href);', expect: 'Wirklich geladen' },
  'Link bleibt stehen': { file, find: 'a.remove();', replace: '', expect: 'Wirklich geladen' },
};
