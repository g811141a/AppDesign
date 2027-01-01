// Prüfungen zu ‚Über diese App‘, technischer Auskunft und dem Hinweis nach drei gleichen Fehlern: v6/flow/aboutpage.js, about.js, feedback.js (Zentralkern-Architektur 16.2, APD-149). Aufruf: node tests/flow.mjs about
// Was in den Angaben steht und dass nichts davon ein Inhalt ist, prüft journal.mjs. Hier geht es darum, was zu sehen ist und was geteilt wird
// share: 'shared', 'aborted', 'error' oder 'none' (kein Teilen-Menü, dann wird geladen) · files: was geteilt wurde, active: ob es direkt aus dem Tipp heraus geschah · alerts: alle Hinweisfenster
const help = `<script>
Object.defineProperty(navigator, 'storage', { value: { estimate: async () => ({ usage: 3210000, quota: 1e9 }), persisted: async () => false, persist: async () => false }, configurable: true });   // ohne https fehlt es in WebKit
window.files = []; window.active = []; window.how = 'shared'; for (const [k, value] of Object.entries({ canShare: () => how !== 'none', share: async d => { active.push(inTap); files.push([d.files[0].name, JSON.parse(await d.files[0].text())]); if (how === 'aborted') throw new DOMException('', 'AbortError'); if (how === 'error') throw new Error('x'); } })) Object.defineProperty(navigator, k, { value, configurable: true });
window.inTap = false; addEventListener('click', () => { inTap = true; setTimeout(() => { inTap = false; }); }, true);
window.alerts = []; addEventListener('DOMContentLoaded', () => { new MutationObserver(() => { const m = document.querySelector('#msg[open]'), text = m ? m.querySelector('h3').textContent + ': ' + m.querySelector('#msgText').innerText.replace(/\\s+/g, ' ').trim() : null; if (text && window.lastAlert !== text) alerts.push(text); window.lastAlert = text; }).observe(document.getElementById('msg'), { attributes: true, childList: true, subtree: true }); });
window.sleep = ms => new Promise(ok => setTimeout(ok, ms)); window.fail = async (n, Kind = TypeError) => { for (let i = 0; i < n; i++) setTimeout(Kind === TypeError ? () => { throw new TypeError('GEHEIM'); } : () => { throw new RangeError('GEHEIM'); }); await sleep(150); };
window.rows = () => [...document.querySelectorAll('#dlg .ad-about')].map(l => [...l.querySelectorAll('.irow')].map(r => [...r.children].map(x => x.textContent).filter(Boolean).join(' | '))); window.head = () => document.querySelector('#dlg[open] h3')?.textContent ?? null;
</script>`;
const V = { folder: 'template/v6', head: help }, iPad = { ...V, views: ['iPad'] }, TEXT = 'Etwas klappt gerade nicht: Derselbe Fehler ist heute dreimal aufgetreten. Mit dem Protokoll lässt er sich finden. Deine Eingaben stehen nicht darin. Protokoll teilen Später';
const ready = async page => { await page.waitForFunction(() => document.querySelector('#side .side-head')); }, still = page => page.evaluate(async () => { await new Promise(requestAnimationFrame); await Promise.all(document.getAnimations().filter(a => a.effect?.getTiming().iterations !== Infinity).map(a => a.finished.catch(() => {}))); await sleep(40); });
const open = async page => { await still(page); await page.tap('#sideMore'); await still(page); await page.tap('.menu button:has-text("Über diese App")'); await page.waitForSelector('#aboutVersion'); await still(page); };
const hold = async page => { const { x, y } = await page.locator('#aboutVersion').boundingBox(); await page.mouse.move(x + 40, y + 20); await page.mouse.down(); await page.waitForSelector('#aboutBack'); await page.mouse.up(); await still(page); };
const TIME = /\d\d:\d\d/g;

export const cases = {
  'Über diese App': { ...V, run: async ({ page, t, phone }) => {
    await ready(page); await page.evaluate(async () => { app.data.add({ id: 'a', title: 'GEHEIM', items: [] }); await app.data.save(); }); await open(page); const [first, storage, errors] = await page.evaluate(() => rows());
    t.same('Name, Versionen und Zustand', [await page.evaluate(() => head()), first, storage, errors], ['Über diese App', ['Neue App', 'Version | 0.1.0', `AppDesign | ${await page.evaluate(() => AD.AD_VERSION)}`, 'Offline | nicht bereit', 'Letztes Backup | –'], ['Belegter Speicher | 3,2 MB'], ['Fehler | 0']]);
    t.same('die Hinweise', await page.evaluate(() => [...document.querySelectorAll('#dlg .hint')].map(h => h.textContent)), ['Alle Apps unter dieser Adresse zusammen.', 'Das Protokoll nennt nur Zeitpunkt, Version und Stelle im Programm, nie deine Eingaben. Es verlässt dieses Gerät nur, wenn du es teilst.']);
    t.same('nichts ragt hinaus', await page.evaluate(() => { const b = document.querySelector('#dlg .dlg-body'); return b.scrollWidth > b.clientWidth; }), false);
    await page.tap('#aboutShare'); await page.waitForFunction(() => files.length); t.same('geteilt wird direkt aus dem Tipp, ohne Inhalt', await page.evaluate(() => [files[0][0], files[0][1].entries, JSON.stringify(files).includes('GEHEIM'), active, alerts]), ['Protokoll neueapp.json', 1, false, [true], []]);
    await page.click('#dlgX'); await still(page); t.same('zu, der Fokus geht zurück', await page.evaluate(() => [head(), document.activeElement.id]), [null, 'sideMore']);
    if (phone) return; await page.evaluate(() => app.backup.create(null).catch(() => {}) && null); await page.waitForSelector('#msg[open]'); await page.click('#msg [data-x]'); await open(page); t.same('nach einem Backup', (await page.evaluate(() => rows()[0][4])).replace(TIME, 'ZEIT'), 'Letztes Backup | heute, ZEIT');
  } },
  'technische Auskunft': { ...V, run: async ({ page, t }) => {
    await ready(page); await page.evaluate(() => fail(1)); t.errors(); await page.evaluate(() => fail(1, RangeError)); t.errors(); await open(page); t.same('zwei Fehler', await page.evaluate(() => rows()[2]), ['Fehler | 2']); await page.tap('#aboutVersion'); t.same('kurzes Tippen tut nichts', await page.evaluate(() => head()), 'Über diese App'); await hold(page);
    const all = await page.evaluate(() => rows()); t.same('Zahlen', [await page.evaluate(() => head()), all[0].slice(0, 5), /^Dauer des Starts \| \d+(,\d)? s$/.test(all[0][5])], ['Technische Auskunft', ['Datenformat | 1', 'Letzte Umstellung | –', 'Einträge | 0', 'Zuletzt gelöscht | 0', 'Noch nicht gespeichert | 0'], true]);
    t.same('Einstellungen mit Herkunft, nie ein freier Text', ['recentlydeleted.days | 30 · AppDesign', 'application.serviceWorker | (Text) · App', 'application.built | – · AppDesign'].map(row => all[1].includes(row)), [true, true, true]);
    t.same('der neueste Fehler zuerst, mit Stelle und Schritten', [all[2][0].replace(TIME, 'ZEIT'), all[2][1], / \| 1-mal$/.test(all[2][2]), all[3].some(s => /^\d+(,\d)? s \| ready$/.test(s)), all[4][0].split(' | ')[0], await page.evaluate(() => [...document.querySelectorAll('#dlg h4')].map(h => h.textContent))], ['RangeError | heute, ZEIT', 'Version 0.1.0 | –', true, true, 'TypeError', ['Einstellungen und woher sie kommen', 'Fehler', 'Schritte davor', 'Schritte davor']]);
    t.same('nichts ragt hinaus', await page.evaluate(() => { const b = document.querySelector('#dlg .dlg-body'); return [b.scrollWidth > b.clientWidth, [...document.querySelectorAll('#dlg dd')].some(e => e.scrollWidth > e.clientWidth + 1)]; }), [false, false]);
    await page.tap('#aboutShare'); await page.waitForFunction(() => files.length); t.same('Teilen', await page.evaluate(() => [files[0][1].journal.length, active]), [2, [true]]);
    await page.tap('#aboutBack'); await still(page); t.same('zurück', await page.evaluate(() => head()), 'Über diese App'); await hold(page); t.same('und noch einmal', await page.evaluate(() => head()), 'Technische Auskunft'); await page.keyboard.press('Escape'); await still(page); t.same('Escape schließt alles', await page.evaluate(() => [head(), AD.presentation.stack.length]), [null, 0]);
  } },
  // Die Seite wurde vor 12 s geöffnet, ein Fenster mit Format 1 war vorher da
  'was die technische Auskunft sonst nennt': { ...iPad, run: async ({ page, open: more, t }) => {
    await ready(page); await page.evaluate(async () => { app.data.add({ id: 'a', title: 'A', items: [] }); await app.data.save(); }); await page.close();
    const next = await more({ ...V, head: `${help}<script>{ const now = performance.now.bind(performance); performance.now = () => now() + 12000; }</script>`, change: { file: 'app.js', find: "entry: 'entry', format: 1,", replace: "entry: 'entry', format: 2, migrations: { 2: () => {} }," } });
    await ready(next); await next.evaluate(() => fail(4)); t.errors(); await next.click('#msg [data-x]'); await open(next); await hold(next); const all = await next.evaluate(() => rows()), today = await next.evaluate(() => new Date().toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }));
    t.same('Umstellung: wann, und von welchem Format', all[0].slice(0, 2), ['Datenformat | 2', `Letzte Umstellung | ${today}, von 1`]); t.same('Dauer des Starts in Sekunden', /^Dauer des Starts \| 1[2-9](,\d)? s$/.test(all[0][5]), true); t.same('wie oft derselbe Fehler kam', all.flat().filter(r => r.endsWith('-mal')).map(r => r.split(' | ')[1]), ['2-mal', '1-mal', '1-mal']);
  } },
  'App ohne Backup': { ...iPad, change: { file: 'app.js', find: "'backup', 'quicklook'", replace: "'quicklook'" }, run: async ({ page, t }) => { await ready(page); await open(page); t.same('nennt auch kein ‚Letztes Backup‘', await page.evaluate(() => rows()[0].map(r => r.split(' | ')[0])), ['Neue App', 'Version', 'AppDesign', 'Offline']); } },
  'wenn das Teilen nicht klappt': { ...iPad, run: async ({ page, t }) => {
    await ready(page); await open(page); const share = async how => { await page.evaluate(how => { window.how = how; alerts.length = 0; }, how); await page.tap('#aboutShare'); await page.waitForTimeout(150); const r = await page.evaluate(() => alerts.map(a => a.slice(0, 48))); if (r.length) { await page.click('#msg [data-x]'); await still(page); } return r; };
    await page.evaluate(() => { HTMLAnchorElement.prototype.click = () => {}; }); t.same('Fehler und Laden werden gesagt, Abbrechen nicht', [await share('error'), await share('none'), await share('aborted')], [['Protokoll teilen: ⚠️ Konnte nicht übergeben werden'.slice(0, 48)], ['Protokoll teilen: ✅ Wird geladen: Protokoll neueapp'.slice(0, 48)], []]); t.same('das Fenster ist noch offen', await page.evaluate(() => head()), 'Über diese App');
  } },
  'drei gleiche Fehler': { ...V, run: async ({ page, open: more, t, phone }) => {
    await ready(page); await page.evaluate(() => fail(2)); t.same('zwei: nichts', await page.evaluate(() => alerts), []); t.errors(); await page.evaluate(() => fail(1)); t.errors(); t.same('der dritte: einmal ein Hinweis', await page.evaluate(() => alerts), [TEXT]);
    t.same('beide Schaltflächen sind ganz zu sehen', await page.evaluate(() => [...document.querySelectorAll('#msg .ad-notice-buttons button')].map(b => { const r = b.getBoundingClientRect(), m = document.querySelector('#msg').getBoundingClientRect(); return [b.textContent, b.classList.contains('primary'), r.left >= m.left && r.right <= m.right && r.bottom <= m.bottom]; })), [['Protokoll teilen', true, true], ['Später', false, true]]);
    await page.tap('#repeatShare'); await page.waitForFunction(() => files.length); await still(page); t.same('Teilen direkt aus dem Tipp, das Fenster ist zu', await page.evaluate(() => [files[0][1].errors, active, document.querySelector('#msg').open]), [3, [true], false]); if (phone) return;
    await page.evaluate(() => { alerts.length = 0; return fail(2); }); await page.evaluate(() => fail(3, RangeError)); t.errors(); t.same('am selben Tag kein zweiter, auch nicht für einen anderen Fehler', await page.evaluate(() => alerts), []);
    const next = await more(V); await ready(next); await next.evaluate(() => fail(3)); t.errors(); t.same('auch nach einem Neustart nicht', await next.evaluate(() => alerts), []);
  } },
  'Fehler von gestern': { ...iPad, run: async ({ page, t }) => {
    await ready(page); await page.evaluate(() => { for (let n = 1; n <= 3; n++) localStorage.setItem('neueapp.journal.g' + n, JSON.stringify({ n, at: new Date(Date.now() - 864e5).toISOString(), version: '0.1.0', type: 'RangeError', bean: '', where: [], count: 1, steps: [] })); return fail(3); }); t.errors(); t.same('zählen heute nicht mit: Der Hinweis kommt', await page.evaluate(() => [app.journal.count, alerts]), [6, [TEXT]]);
  } },
  'Fehler beim Speichern': { ...iPad, run: async ({ page, t }) => {
    await ready(page); await page.evaluate(async () => { window.put = IDBObjectStore.prototype.put; IDBObjectStore.prototype.put = () => { throw new DOMException('voll', 'QuotaExceededError'); }; for (let i = 0; i < 4; i++) { app.data.add({ title: 'x', items: [] }); await app.data.save(); } await sleep(100); });
    t.same('sagt schon die Leiste, dazu kommt kein Fenster', await page.evaluate(() => [alerts, document.querySelectorAll('#app .ad-notice, #side .ad-notice').length, app.journal.count >= 4]), [[], 1, true]); await page.evaluate(() => fail(3)); t.errors(); t.same('ein anderer Fehler danach schon', await page.evaluate(() => alerts.length), 1);
  } },
  'später': { ...iPad, run: async ({ page, t }) => {
    await ready(page); await page.evaluate(() => fail(3)); t.errors(); await still(page); await page.tap('#repeatLater'); await still(page); t.same('zu, nichts geteilt', await page.evaluate(() => [document.querySelector('#msg').open, files.length, AD.presentation.stack.length]), [false, 0, 0]);
  } },
};

const A = 'flow/aboutpage.js', F = 'flow/feedback.js', ABOUT = 'Über diese App', TECH = 'technische Auskunft', THREE = 'drei gleiche Fehler', MORE = 'was die technische Auskunft sonst nennt';
export const faults = {
  'kein Eintrag im Menü': { file: 'flow/views.js', find: "{ icon: 'info', label: 'Über diese App', act: () => { app.about.open('#sideMore'); } }, ", replace: '', expect: 'bricht ab', step: ABOUT },
  'Offline immer bereit': { file: A, find: "info.offlineReady ? 'bereit' : 'nicht bereit'", replace: "'bereit'", expect: 'Name, Versionen', step: ABOUT },
  'Teilen wartet vorher': { file: A, find: 'shareFiles([file]).then(', replace: 'new Promise(ok => setTimeout(ok, 50)).then(() => shareFiles([file])).then(', expect: 'direkt aus dem Tipp', step: ABOUT },
  'Backup ohne Zeitpunkt': { file: A, find: 'isToday(at) ? `heute, ', replace: 'false ? `heute, ', expect: 'nach einem Backup', step: ABOUT },
  'technische Auskunft nicht zu öffnen': { file: A, find: ".on('longpress', showTechnical)", replace: '', expect: 'bricht ab', step: TECH },
  'kurzes Tippen öffnet sie': { file: A, find: ".on('longpress', showTechnical)", replace: ".on('tap', showTechnical)", expect: 'kurzes Tippen', step: TECH },
  'Herkunft fehlt': { file: A, find: ' · ${ORIGIN_WORDS[from]}', replace: '', expect: 'mit Herkunft', step: TECH },
  'ältester Fehler zuerst': { file: A, find: '[...info.journal].reverse()', replace: '[...info.journal]', expect: 'der neueste', step: TECH },
  'neues statt altes Format': { file: A, find: 'von ${info.raised.from}', replace: 'von ${info.format}', expect: 'von welchem Format', step: MORE },
  'Dauer des Starts zehnfach': { file: A, find: 'info.launch / 1000', replace: 'info.launch / 100', expect: 'Dauer des Starts', step: MORE },
  'jeder Fehler nur einmal': { file: A, find: '${number(e.count)}-mal', replace: '1-mal', expect: 'wie oft derselbe', step: MORE },
  '‚Letztes Backup‘ ohne Backup': { file: A, find: "...info.beans.includes('backup') ?", replace: '...true ?', expect: 'kein ‚Letztes Backup‘', step: 'App ohne Backup' },
  'Fehler von gestern zählen mit': { file: F, find: 'new Date(e.at).toDateString() === today', replace: 'true', expect: 'zählen heute nicht mit', step: 'Fehler von gestern' },
  'zurück schließt': { file: A, find: 'back.onclick = () => { handle.replace(about(), options); connect(); };', replace: 'back.onclick = () => handle.dismiss();', expect: 'zurück', step: TECH },
  'nach dem Zurück geht langes Drücken nicht': { file: A, find: 'handle.replace(about(), options); connect(); };', replace: 'handle.replace(about(), options); };', expect: 'bricht ab', step: TECH },
  'Scheitern bleibt still': { file: A, find: "result === 'error' || ", replace: '', expect: 'Fehler und Laden', step: 'wenn das Teilen nicht klappt' },
  'Abbrechen meldet sich': { file: A, find: "if (result === 'error' || result === 'downloaded')", replace: '', expect: 'Abbrechen nicht', step: 'wenn das Teilen nicht klappt' },
  'kein Hinweis': { file: F, find: "!BRIEFS.alert || often() > 1) return;", replace: 'true) return;', expect: 'der dritte', step: THREE },
  'für jeden Fehler einer': { file: F, find: "!BRIEFS.alert || often() > 1) return;", replace: 'false) return;', expect: 'kein zweiter', step: THREE },
  'auch beim Speichern': { file: F, find: "if (journal.read().at(-1)?.bean === 'data' || ", replace: 'if (', expect: 'sagt schon die Leiste', step: 'Fehler beim Speichern' },
  'das Speichern zählt als Hinweis': { file: F, find: "e.bean !== 'data' && ", replace: '', expect: 'ein anderer Fehler danach', step: 'Fehler beim Speichern' },
  'Hinweis bleibt nach dem Teilen offen': { file: F, find: 'shareJournal(flow, info); handle.dismiss();', replace: 'shareJournal(flow, info); else handle.dismiss();', expect: 'das Fenster ist zu', step: THREE },
  '‚Später‘ tut nichts': { file: F, find: 'shareJournal(flow, info); handle.dismiss();', replace: 'shareJournal(flow, info), handle.dismiss();', expect: 'nichts geteilt', step: 'später' },
};
