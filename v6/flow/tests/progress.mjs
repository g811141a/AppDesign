// Prüfungen zu v6/flow/progress.js und zum Laden eines Backups mit Anzeige (Zentralkern-Architektur 6.8, APD-149). Aufruf: node tests/flow.mjs progress
// Die Zeit kommt von außen (head in clock.mjs), ohne Browser prüft v6/flow/test.mjs runTask und das Zerlegen in Schritte
import { head as clock } from './clock.mjs';

// job(n, Angaben) startet n Schritte, step(k) macht die nächsten k fertig. card(), ring(): was zu sehen ist. said: was VoiceOver hört
// slow(): Jeder Schritt wartet auf die Pause für die Seite, turn(k) gibt k Pausen frei. So bleibt auch ein Vorgang stehen, der nur rechnet
const help = `<script>
Object.defineProperty(window, '__flow', { set: v => { Object.defineProperty(window, '__flow', { value: v }); v.flowTasks.push({ id: 'mine', start: f => { window.flow = f; } }); }, configurable: true });   // flow.stop() ist nur innen zu erreichen
window.said = []; window.gates = []; window.turns = []; addEventListener('ad-ready', () => { const announce = AD.liveregion.announce; AD.liveregion.announce = (text, o) => { said.push(text); announce(text, o); }; });
window.job = (n, more) => { window.result = null; app.progress.run(Array.from({ length: n }, () => () => new Promise((ok, no) => gates.push({ ok, no }))), { title: 'Backup wird geladen', done: 'Backup geladen', unit: 'Einträgen', sourceItem: '#hintBackup', ...more }).then(r => { result = r; }, e => { result = e.message; }); return pause(); };
window.step = async n => { for (let i = 0; i < n; i++) { await until(() => gates.length); gates.shift().ok(); await pause(); await pause(); await pause(); } };   // nach einer langen Pause gibt der Vorgang erst die Seite frei
window.card = () => { const c = [...document.querySelectorAll('[data-ad-bean="notice"]')].filter(e => e.getClientRects().length && !e.closest('#side, #app')); return c.map(c => [c.querySelector('b').textContent, c.querySelector('.hint').textContent, [...c.querySelectorAll('button')].map(b => b.textContent + (b.disabled ? ' (blass)' : '')).join()]); };
window.arc = () => { const r = document.querySelector('.ad-progress-ring'); return [getComputedStyle(r).animationName !== 'none', r.style.getPropertyValue('--ad-progress-part')]; };
window.ring = sel => { const b = document.querySelector(sel), s = getComputedStyle(b, '::after'); return s.content === 'none' ? null : [b.textContent.trim(), b.querySelector('svg').getClientRects().length, s.width, s.animationName]; };
window.slow = () => { let n = 0; performance.now = () => n += 100; window.MessageChannel = class { constructor() { this.port1 = { close() {} }; this.port2 = { postMessage: () => turns.push(() => this.port1.onmessage()) }; } }; };
window.turn = async n => { for (let i = 0; i < n; i++) { turns.shift()(); await pause(); } };
window.choose = async text => { const input = document.querySelector('input[data-ad-bean="backup"]'), click = input.click; input.click = () => {}; app.backup.open('#sideMore'); input.click = click; const t = new DataTransfer(); t.items.add(new File([text], 'x.json')); input.files = t.files; input.dispatchEvent(new Event('change')); await until(() => turns.length || document.querySelector('.pop')); };
window.until = async test => { for (let i = 0; i < 500; i++) { const r = test(); if (r) return r; await pause(); } throw new Error('kommt nicht: ' + test); };
window.answer = async name => { const pop = await until(() => document.querySelector('.pop')); [...pop.querySelectorAll('button')].find(b => b.textContent === name).click(); };
window.file = (n, format = 1) => JSON.stringify({ app: 'neueapp', format, entries: Array.from({ length: n }, (_, i) => ({ id: 'n' + i, title: 'Neu ' + i, metaAt: { title: 5, '': 5 }, items: {}, itemsAt: {} })).map(e => ({ ...e, '/': true })), deleted: [{ id: 'weg', at: 7, purged: true }], recentlyDeleted: [] });
</script>`;
const V = { folder: 'template/v6', head: clock + help }, FORMAT = { ...V, change: { file: 'app.js', find: "entry: 'entry', format: 1,", replace: "entry: 'entry', format: 2, migrations: { 2: () => {} }," } }, iPad = { ...V, views: ['iPad'] };
const ready = async page => { await page.waitForFunction(() => document.querySelector('#side .side-head')); await page.evaluate(async () => { app.data.add({ id: 'rom', title: 'Rom', items: [] }); await app.data.save(); await pause(); }); };
const LOADING = 'Backup wird geladen', CANCEL = 'Abbrechen', GREY = 'Abbrechen (blass)';

export const cases = {
  'Kreis nach 1 s, Karte nach 10 s': { ...V, run: async ({ page, t, phone }) => {
    await ready(page); const width = await page.evaluate(() => `${document.querySelector('#hintBackup svg').getBoundingClientRect().width}px`), look = () => page.evaluate(() => [ring('#hintBackup'), card()]), RING = ['Backup erstellen', 0, width, 'ad-progress'];
    await page.evaluate(async () => { await job(40); await elapse(999); }); t.same('vorher nichts', await look(), [null, []]); await page.evaluate(() => elapse(1)); t.same('der Kreis ersetzt das Symbol, der Text bleibt', await look(), [RING, []]);
    t.same('auch neu gezeichnet', await page.evaluate(async () => { const old = document.querySelector('#hintBackup'); document.querySelector('.side-foot').innerHTML = document.querySelector('.side-foot').innerHTML.replace('ad-progress-busy', '').replace(/style="[^"]*"/, ''); await pause(); return [old.isConnected, ring('#hintBackup')]; }), [false, RING]);
    await page.evaluate(async () => { await step(12); await elapse(8999); }); t.same('bis 10 s keine Karte, gesagt ist nichts', [await look(), await page.evaluate(() => said)], [[RING, []], []]); await page.evaluate(() => elapse(1));
    t.same('Karte mit Zahl, das Symbol ist wieder da, VoiceOver sagt es', [await look(), await page.evaluate(() => [arc(), said])], [[null, [[LOADING, '12 von 40 Einträgen', CANCEL]]], [[false, '30'], [`${LOADING}. 12 von 40 Einträgen`]]]);
    const place = await page.evaluate(async () => { await elapse(100); const box = e => e.getBoundingClientRect(), c = box(document.querySelector('.ad-progress')), b = box(document.querySelector('#side .bhint')), s = box(document.querySelector('#side')); return { inside: c.left >= 0 && c.right <= innerWidth && c.bottom <= innerHeight && c.top > innerHeight / 2, free: c.left >= s.right || c.bottom <= b.top, size: [...document.querySelectorAll('.ad-progress button, .ad-progress-ring')].every(e => box(e).left >= c.left && box(e).right <= c.right) }; }); t.same('unten, über der Kachel', place, { inside: true, free: true, size: true });
    await page.evaluate(() => step(8)); t.same('sie zählt weiter, ohne neue Ansage', [await look(), await page.evaluate(() => [arc()[1], said.length])], [[null, [[LOADING, '20 von 40 Einträgen', CANCEL]]], ['50', 1]]); await page.evaluate(() => document.querySelector('#progressCancel').click());
    t.same('abgebrochen wird nach dem laufenden Schritt', await page.evaluate(() => [card(), result]), [[[LOADING, 'Wird abgebrochen …', GREY]], null]); await page.evaluate(() => step(1)); t.same('danach ist nichts mehr da', [await look(), await page.evaluate(() => [result, said.at(-1), gates.length, document.querySelectorAll('.ad-progress').length])], [[null, []], [false, 'Abgebrochen', 0, 0]]);
    if (!phone) { await page.evaluate(async () => { await job(1); await step(1); await elapse(20000); }); t.same('geht es schnell, ist nie etwas zu sehen oder zu hören', [await look(), await page.evaluate(() => [result, said.length])], [[null, []], [true, 2]]); }
  } },
  'der letzte Schritt geschieht ganz': { ...iPad, run: async ({ page, t }) => {
    await ready(page); await page.evaluate(async () => { window.write = null; await job(2, { last: () => new Promise(ok => { write = ok; }) }); await elapse(10000); await step(2); }); t.same('nicht mehr abzubrechen, der Kreis dreht sich', await page.evaluate(() => [card(), arc()]), [[[LOADING, '2 von 2 Einträgen', GREY]], [true, '25']]);
    t.same('am Ende sagt es VoiceOver', await page.evaluate(async () => { write(); await pause(); return [result, card(), said.at(-1)]; }), [true, [], 'Backup geladen']);
    await page.evaluate(async () => { window.write = null; await job(0, { last: () => new Promise(ok => { write = ok; }) }); await elapse(10000); }); t.same('ohne Schritte keine Zahl', await page.evaluate(() => [card(), said.at(-1)]), [[[LOADING, '', GREY]], LOADING]); await page.evaluate(() => write());
    await page.evaluate(async () => { window.write = null; await job(1, { last: () => { write = 1; } }); await elapse(10000); document.querySelector('#progressCancel').click(); await step(1); }); t.same('vorher abgebrochen: Er geschieht nicht', await page.evaluate(() => [result, write]), [false, null]);
    t.same('auch wenn es ganz schnell geht', await page.evaluate(async () => { const stop = new AbortController(); await job(1, { signal: stop.signal, last: () => { write = 1; } }); stop.abort(); await step(1); return [result, write]; }), [false, null]);
  } },
  'Fehler, Abbruch von außen, zwei zugleich': { ...iPad, run: async ({ page, t }) => {
    await ready(page); t.same('ein Fehler kommt beim Aufrufer an, und die Karte ist weg', await page.evaluate(async () => { await job(2, { retries: 0 }); await elapse(10000); gates.shift().no(new Error('kaputt')); await pause(); return [result, card(), said.length]; }), ['kaputt', [], 1]);
    t.same('von außen', await page.evaluate(async () => { const stop = new AbortController(); await job(2, { signal: stop.signal }); stop.abort(); await step(1); const first = result; await job(2, { signal: stop.signal }); return [first, result, gates.length]; }), [false, false, 0]);
    t.same('zwei dauern lange: eine Karte nach der anderen', await page.evaluate(async () => { await job(1); await job(1, { title: 'Zweiter' }); await elapse(10000); const first = card(); await step(1); const second = card(); await step(1); return [first, second, card()]; }), [[[LOADING, '0 von 1 Einträgen', CANCEL]], [['Zweiter', '0 von 1 Einträgen', CANCEL]], []]);
    t.same('‚Neue Version‘ wartet so lange', await page.evaluate(async () => { const other = document.createElement('div'); document.body.append(other); AD.createNotice(other, { style: 'floating', message: '<b>Neue Version</b>' }); const before = other.getClientRects().length; await job(1); await elapse(10000); const during = other.getClientRects().length; await step(1); return [before, during, other.getClientRects().length]; }), [1, 0, 1]);
  } },
  'was am Ende zurückbleibt': { ...iPad, run: async ({ page, t }) => {
    await ready(page); t.same('nach 2 s fertig: Der Kreis geht weg, ohne dass je eine Karte kam', await page.evaluate(async () => { await job(1); await elapse(2000); const was = Boolean(ring('#hintBackup')); await step(1); return [was, ring('#hintBackup'), result]; }), [true, null, true]);
    t.same('fertig, bevor seine Karte an der Reihe war: Er bekommt keine mehr', await page.evaluate(async () => { await job(1); await job(1, { title: 'Zweiter' }); await elapse(10000); gates.pop().ok(); for (let i = 0; i < 3; i++) await pause(); const first = card().map(c => c[0]); await step(1); return [first, card()]; }), [[LOADING], []]);
    t.same('hatte ‚Abbrechen‘ den Fokus, geht er in die Seite und nicht verloren', await page.evaluate(async () => { await job(1); await elapse(10000); document.querySelector('#progressCancel').focus(); const was = document.activeElement.id; await step(1); return [was, card(), document.activeElement.closest('#app') !== null]; }), ['progressCancel', [], true]);
  } },
  'die Seite bleibt bedienbar': { folder: 'template/v6', views: ['iPad'], run: async ({ page, t }) => {
    await page.waitForFunction(() => document.querySelector('#side .side-head')); const ticks = await page.evaluate(async () => { let n = 0; const id = setInterval(() => { n++; }, 5), end = performance.now() + 600; await app.progress.run(Array.from({ length: 60 }, () => () => { const at = performance.now(); while (performance.now() < at + 10); }), {}); clearInterval(id); return n; }); t.same('auch wenn die Schritte nur rechnen', ticks >= 5, true);
  } },
  'Backup laden: anheben': { ...FORMAT, run: async ({ page, t, phone }) => {
    await ready(page); await page.evaluate(async () => { slow(); await choose(file(40)); await elapse(1000); }); t.same('Kreis statt der drei Punkte', (await page.evaluate(() => ring('#sideMore')))?.slice(1, 2), [0]);
    await page.evaluate(async () => { await turn(12); await elapse(9000); }); t.same('12 sind fertig', await page.evaluate(() => card()), [[LOADING, '12 von 40 Einträgen', CANCEL]]);
    t.same('man kann weiterarbeiten: Die Liste zeigt es sofort', await page.evaluate(async () => { app.data.update('rom', e => { e.title = 'Paris'; }); await pause(); return [document.querySelector('#side .side-row b').textContent, app.backup.menuItems().map(i => i.disabled)]; }), ['Paris', [false, true]]);
    t.same('abgebrochen: keine Frage, nichts geladen', await page.evaluate(async () => { document.querySelector('#progressCancel').click(); await turn(1); await pause(); return [document.querySelector('.pop'), app.data.entries.length, card(), app.backup.menuItems()[1].disabled]; }), [null, 1, [], false]);
    await page.evaluate(async () => { await choose(file(40)); await turn(40); await until(() => document.querySelector('.pop')); await answer('Ersetzen'); await until(() => turns.length); await turn(1); await until(() => app.data.entries.length === 40); }); t.same('beim zweiten Mal geladen', await page.evaluate(() => [app.data.entries[0].title, app.data.get('rom')]), ['Neu 0', null]);
  } },
  'Backup laden: abgleichen': { ...iPad, run: async ({ page, t }) => {
    await ready(page); await page.evaluate(async () => { slow(); await choose(file(40)); await answer('Abgleichen'); await until(() => turns.length); await turn(12); await elapse(10000); }); t.same('gezählt werden die Einträge der Datei', await page.evaluate(() => card().map(c => c[1])), ['12 von 40 Einträgen']);
    await page.evaluate(async () => { document.querySelector('#newItem').click(); await until(() => document.querySelector('#dlg').open); document.querySelector('#f-title').value = 'Oslo'; await turn(29); await until(() => document.querySelector('#msg').open); });
    t.same('alles da, und das inzwischen geöffnete Fenster ist noch offen', await page.evaluate(() => [app.data.entries.length, document.querySelector('#dlg').open, document.querySelector('#f-title').value, document.querySelector('#msgText').innerText.split(' mit')[0], said]), [41, true, 'Oslo', '✅ Abgeglichen', [`${LOADING}. 12 von 40 Einträgen`, 'Backup geladen']]);
  } },
  'beim Beenden': { ...iPad, run: async ({ page, t }) => {
    await ready(page); t.same('verschwindet alles', await page.evaluate(async () => { await job(2); await elapse(10000); await job(2, { title: 'Zweiter' }); const was = card().length; flow.stop(); await step(2); await elapse(20000); return [was, card(), result, document.querySelector('.ad-progress-busy')]; }), [1, [], false, null]);
  } },
};

const P = 'flow/progress.js', FIRST = 'Kreis nach 1 s, Karte nach 10 s', LAST = 'der letzte Schritt geschieht ganz', MORE = 'Fehler, Abbruch von außen, zwei zugleich', REST = 'was am Ende zurückbleibt', RAISE = 'Backup laden: anheben', MERGE = 'Backup laden: abgleichen';
export const faults = {
  'Kreis zu früh': { file: P, find: 'RING_AFTER = 1000', replace: 'RING_AFTER = 900', expect: 'vorher nichts', step: FIRST },
  'Symbol bleibt neben dem Kreis': { file: P, find: "el.classList.add('ad-progress-busy'); marked", replace: 'marked', expect: 'der Kreis ersetzt', step: FIRST },
  'neu gezeichnet ohne Kreis': { file: P, find: 'watch.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: [\'class\'] });', replace: '', expect: 'auch neu gezeichnet', step: FIRST },
  'Karte zu früh': { file: P, find: 'CARD_AFTER = 10000', replace: 'CARD_AFTER = 9000', expect: 'bis 10 s keine Karte', step: FIRST },
  'Kreis bleibt neben der Karte': { file: P, find: 'hideRing?.(); hideRing = null; waiting.add(job);', replace: 'waiting.add(job);', expect: 'das Symbol ist wieder da', step: FIRST },
  'Karte zählt nicht weiter': { file: P, find: 'if (shown === job) draw(); } });', replace: '} });', expect: 'sie zählt weiter', step: FIRST },
  'jeder Schritt wird angesagt': { file: P, find: 'if (shown === job) draw(); } });', replace: 'if (shown === job) { draw(); say(countOf(job)); } } });', expect: 'ohne neue Ansage', step: FIRST },
  'Abbrechen ohne Rückmeldung': { file: P, find: "state === 'cancelling' ? 'Wird abgebrochen …' : countOf(shown)", replace: 'countOf(shown)', expect: 'nach dem laufenden Schritt', step: FIRST },
  'Karte bleibt stehen': { file: P, find: 'card.remove(); shown = card = null; if (end) say(end); next();', replace: 'shown = card = null; if (end) say(end); next();', expect: 'danach ist nichts mehr da', step: FIRST },
  'Zeitgeber laufen nach dem Ende weiter': { file: P, find: 'timers.forEach(clearTimeout); hideRing?.();', replace: 'hideRing?.();', expect: 'geht es schnell', step: FIRST },
  'Kreis bleibt an der Schaltfläche': { file: P, find: 'timers.forEach(clearTimeout); hideRing?.();', replace: 'timers.forEach(clearTimeout);', expect: 'nach 2 s fertig', step: REST },
  'Karte für etwas, das fertig ist': { file: P, find: 'running.delete(job); waiting.delete(job);', replace: 'running.delete(job);', expect: 'Er bekommt keine mehr', step: REST },
  'Fokus geht mit der Karte verloren': { file: P, find: 'notice.remove(); if (had) fokusZurueck(null); },', replace: 'notice.remove(); },', expect: 'hatte ‚Abbrechen‘ den Fokus', step: REST },
  'das Schreiben scheint abbrechbar': { file: P, find: "job.state = 'last'; if (shown === job) draw();", replace: '', expect: 'nicht mehr abzubrechen', step: LAST },
  'das Ende bleibt still': { file: P, find: 'if (end) say(end);', replace: '', expect: 'am Ende sagt es VoiceOver', step: LAST },
  'nach Abbrechen trotzdem geschrieben': { file: P, find: 'await turn(); stop.signal.throwIfAborted(); job.state', replace: 'await turn(); job.state', expect: 'auch wenn es ganz schnell geht', step: LAST },
  'von außen nicht abzubrechen': { file: P, find: "signal?.addEventListener('abort', outside);", replace: '', expect: 'von außen', step: MORE },
  'zwei Karten zugleich': { file: P, find: 'if (shown || !waiting.size) return;', replace: 'if (!waiting.size) return;', expect: 'eine Karte nach der anderen', step: MORE },
  'die zweite kommt nie': { file: P, find: 'if (end) say(end); next();', replace: 'if (end) say(end);', expect: 'eine Karte nach der anderen', step: MORE },
  '‚Neue Version‘ liegt darüber': { file: 'beans/notice/bean.css', find: '.ad-notice.floating:not([hidden]) ~ .ad-notice.floating { display: none; }', replace: '', expect: '‚Neue Version‘ wartet', step: MORE },
  'keine Pause für die Seite': { file: P, find: 'await nextTurn(); from', replace: 'from', expect: 'auch wenn die Schritte nur rechnen', step: 'die Seite bleibt bedienbar' },
  'der Vorgang hält das Zeichnen auf': { file: P, find: 'presentation.dismiss(h); }', replace: '; }', expect: 'man kann weiterarbeiten', step: RAISE },
  'Abbrechen beim Anheben fragt trotzdem': { file: 'flow/backup.js', find: "done: '' })) return null;", replace: "done: '' })) {}", expect: 'keine Frage', step: RAISE },
  'zweimal laden': { file: 'beans/backup/bean.js', find: 'loading = Boolean(s.prepare);', replace: '', expect: 'man kann weiterarbeiten', step: RAISE },
  'Anheben in einem Zug': { file: 'flow/backup.js', find: 'data().format, model, { steps });', replace: 'data().format, model);', expect: 'Kreis statt', step: RAISE },
  'Vermerke zählen mit': { file: 'flow/backupfile.js', find: "if (entries[id] && !id.startsWith('#') && !binOf(entries[id])) groups.push([]);", replace: 'groups.push([]);', expect: 'gezählt werden die Einträge der Datei', step: MERGE },
  'fremdes Fenster geht zu': { file: 'beans/backup/bean.js', find: 'if (fromSheet && dlg.open) dlg.close();', replace: 'if (dlg.open) dlg.close();', expect: 'ist noch offen', step: MERGE },
};
