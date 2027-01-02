// Prüfungen zu v6/flow/feedback.js: was der Benutzer erfährt, wenn etwas nicht geklappt hat (Zentralkern-Architektur 6.6 und 6.9, APD-149). Aufruf: node tests/flow.mjs feedback
import { app as help } from './navigation.mjs';

// go(Angaben) startet die Probe-App mit Liste und Eintrag. bar(): die Leisten, die zu sehen sind, je [Spalte, Text, Schaltflächen]. said: was VoiceOver hört, alerts: alle Hinweisfenster
const app = `${help}
window.said = []; { const announce = AD.liveregion.announce; AD.liveregion.announce = (text, o) => { said.push(text); announce(text, o); }; }
window.alerts = []; new MutationObserver(() => { const m = document.querySelector('#msg[open]'), text = m && m.querySelector('h3').textContent + ': ' + m.querySelector('#msgText').textContent; if (text && window.last !== text) alerts.push(text); window.last = text; }).observe(document.getElementById('msg'), { attributes: true, childList: true, subtree: true });
window.sleep = ms => new Promise(ok => setTimeout(ok, ms)); window.shut = async () => { document.querySelector('#msg [data-x]').click(); await sleep(60); };
window.locked = on => { const s = Storage.prototype; window.setItem0 ??= s.setItem; s.setItem = on ? function (k, v) { if (k.includes('.pending.')) throw new DOMException('voll', 'QuotaExceededError'); return setItem0.call(this, k, v); } : window.setItem0; };
window.bars = () => [...document.querySelectorAll('[data-ad-bean="notice"]')].filter(b => b.getClientRects().length); window.bar = () => bars().map(b => [b.closest('#side, #app').id, b.querySelector('strong').textContent + ': ' + b.querySelector('.hint').textContent, [...b.querySelectorAll('button')].map(x => x.textContent).join()]);
window.set = async (id, title) => { app.data.update(id, e => { e.title = title; }); const ok = await app.data.save(); await sleep(30); return ok; };
window.roller = () => document.getElementById('rolle'); window.list = () => document.querySelector('.side-list');`;
const go = (page, more) => page.evaluate(async more => { await filled(); await boot({ uses: ['splitview', 'recentlydeleted', 'presentation', 'backup'], ...more }); }, more);
const TITLE = 'Noch nicht gespeichert', FULL = `${TITLE}: Der Speicher ist voll. Deine Änderung ist da, aber noch nicht gespeichert.`, OTHER = `${TITLE}: Das Speichern hat nicht geklappt. Deine Änderung ist da, aber noch nicht gespeichert.`, LOST = `${TITLE}: Deine letzte Änderung gibt es nur in diesem Fenster. Lass es offen und erstelle ein Backup.`;
const NEWER = `${TITLE}: In einem anderen Fenster läuft schon eine neuere Fassung. ‚Erneut versuchen‘ lädt die App neu, deine Änderung bleibt.`, BOTH = 'Erneut versuchen,Backup erstellen', spoken = text => text.replace(': ', '. ');
const UNKNOWN = 'Dieser Eintrag ist nicht da: Der Link führt zu einem Eintrag, den es hier nicht gibt.', GONE_BAR = 'Dieser Eintrag ist nicht da: Er wurde in einem anderen Fenster gelöscht.', DELETED = 'Dieser Eintrag ist gelöscht: Er liegt noch in ‚Zuletzt gelöscht‘.', OLD = 'Diese App ist schon neuer: In einem anderen Fenster läuft eine neue Version. Hier wird erst nach dem Neuladen wieder gespeichert.';
const FAILED = 'Das hat nicht geklappt. Es wurde nichts geändert.', GONE = 'Diesen Eintrag gibt es nicht mehr. Er wurde in einem anderen Fenster gelöscht.', one = { views: ['iPad'], app }, phone = { views: ['iPhone'], app };
const commands = `window.cmds = { commands: [{ id: 'trip.bad', icon: 'x', execute: () => { throw new Error('kaputt'); } }, { id: 'trip.good', icon: 'x', execute: (e, { data }) => { data.update(e, x => { x.title = 'gut'; }); } }, { id: 'trip.no', icon: 'x', available: () => 'nein', execute() {} }] };`;

const F = 'flow/feedback.js', N1 = 'Adresse unbekannt', N2 = 'ein anderes Fenster löscht den offenen Eintrag', N3 = 'ein anderes Fenster ist schon neuer', N4 = 'mehrere Leisten zugleich';

export const cases = {
  'Leiste kommt und geht': { app, run: async ({ page, t, phone }) => {
    await go(page); const column = phone ? 'side' : 'app'; t.same('alles gespeichert: nichts zu sehen', await page.evaluate(async () => { await set('a', 'A1'); return [bar(), said, alerts]; }), [[], [], []]);
    t.same('voll: oben im Inhalt, und VoiceOver sagt es einmal', await page.evaluate(async () => { full(true); await set('a', 'A2'); await set('b', 'B2'); return [bar(), said, alerts, bars()[0].parentElement.firstElementChild === bars()[0], getComputedStyle(bars()[0]).position]; }), [[[column, FULL, BOTH]], [spoken(FULL)], [], true, 'static']);
    await page.evaluate(() => app.navigation.open('b')); await page.evaluate(async () => { await calm(); await app.unsaved.retry({ reload: false }); await sleep(30); }); t.same('im Eintrag ebenso, neu angesagt wird nichts, auch wenn die Uhr es noch einmal versucht hat', await page.evaluate(() => [bar(), said.length]), [[['app', FULL, BOTH]], 1]);
    await page.evaluate(() => app.navigation.back()); await page.evaluate(() => calm()); t.same('und zurück', await page.evaluate(() => bar().map(b => b[0])), [column]);
    t.same('wieder Platz: weg', await page.evaluate(async () => { full(false); await set('a', 'A3'); return [bar(), document.querySelectorAll('[data-ad-bean="notice"]').length]; }), [[], 0]);
  } },
  'Leiste beim Drehen und nach dem Neuladen': { ...one, run: async ({ page, t }) => {
    await go(page); await page.evaluate(async () => { full(true); await set('a', 'A2'); }); await page.setViewportSize({ width: 390, height: 844 }); await page.waitForFunction(() => AD.isPhone()); await page.evaluate(() => calm());
    t.same('schmal über dem Eintrag', await page.evaluate(() => bar()), [['app', FULL, BOTH]]); await page.evaluate(async () => { await app.navigation.back(); await calm(); }); t.same('und über der Liste', await page.evaluate(() => bar()), [['side', FULL, BOTH]]); await page.setViewportSize({ width: 1180, height: 820 }); await page.waitForFunction(() => bars()[0]?.closest('#app')); t.same('breit nur über dem Eintrag', await page.evaluate(() => bar()), [['app', FULL, BOTH]]);
    await page.reload(); t.same('neu geladen, immer noch voll: schon im ersten Bild', await page.evaluate(async () => { full(true); await boot(); return bar(); }), [['app', FULL, 'Erneut versuchen']]);
  } },
  'jede Lage hat ihren Text': { ...one, run: async ({ page, t }) => {
    await go(page); t.same('anderer Grund', await page.evaluate(async () => { window.put0 = IDBObjectStore.prototype.put; IDBObjectStore.prototype.put = () => { throw new DOMException('kaputt', 'UnknownError'); }; await set('a', 'A2'); return bar(); }), [['app', OTHER, BOTH]]);
    t.same('sie ginge verloren: dazu ein Hinweisfenster, genau einmal, VoiceOver sagt es nicht doppelt', await page.evaluate(async () => { locked(true); said.length = 0; await set('a', 'A3'); const now = [bar(), alerts.slice()]; await shut(); await set('a', 'A4'); await app.unsaved.retry(); await sleep(30); return [...now, alerts.length, document.querySelector('#msg').open, said]; }), [[['app', LOST, BOTH]], [LOST], 1, false, []]);
    t.same('sie steht wieder in einer Notiz, ohne zweites Fenster, auch wenn es hin und her geht', await page.evaluate(async () => { locked(false); await set('a', 'A5'); const now = bar()[0][1]; locked(true); await set('a', 'A6'); return [now, bar()[0][1], alerts.length]; }), [OTHER, LOST, 1]);
    t.same('gespeichert und später wieder in Gefahr: Das ist neu', await page.evaluate(async () => { locked(false); IDBObjectStore.prototype.put = put0; await app.unsaved.retry(); await sleep(30); const now = bar(); IDBObjectStore.prototype.put = () => { throw new DOMException('kaputt', 'UnknownError'); }; locked(true); await set('a', 'A7'); return [now, alerts.length]; }), [[], 2]);
  } },
  'eine alte Änderung ohne Notiz bleibt in Gefahr': { ...one, run: async ({ page, t }) => {
    await go(page); t.same('auch wenn die nächste in eine Notiz passt', await page.evaluate(async () => { full(true); const s = Storage.prototype, set0 = s.setItem; s.setItem = function (k, v) { if (v.includes('groß')) throw new DOMException('voll', 'QuotaExceededError'); return set0.call(this, k, v); }; await set('a', 'groß'); const first = app.data.kept; await set('b', 'klein'); return [first, app.data.kept, bar()[0][1]]; }), [false, false, LOST]);
  } },
  'die App ist anderswo schon neuer': { ...one, run: async ({ page, t }) => {
    await go(page); await page.evaluate(async () => { await __flow.storagePort.openStore('probe', { format: 2, raise: (id, e) => e }).upgrade(); await set('a', 'A2'); }); t.same('nur ‚Erneut versuchen‘', await page.evaluate(() => bar()), [['app', NEWER, 'Erneut versuchen']]);
    const loaded = page.waitForEvent('load'); await page.getByRole('button', { name: 'Erneut versuchen' }).click(); await loaded; t.same('es lädt neu, die Änderung ist noch da', await page.evaluate(() => notes().length > 0), true);
  } },
  'Schaltflächen': { ...one, run: async ({ page, t }) => {
    await go(page); await page.evaluate(async () => { for (const [k, value] of Object.entries({ canShare: () => true, share: async d => { window.file = await d.files[0].text(); } })) Object.defineProperty(navigator, k, { value, configurable: true }); full(true); await set('a', 'A2'); });
    await page.getByRole('button', { name: 'Erneut versuchen' }).click(); await page.waitForFunction(() => said.length > 1); t.same('es geht noch nicht: die Leiste bleibt, der Fokus auch, und VoiceOver erfährt es', await page.evaluate(() => [bar().length, said, document.activeElement === bars()[0].querySelector('button') || document.activeElement === document.body]), [1, [spoken(FULL), spoken(FULL)], true]);
    await page.getByRole('button', { name: 'Backup erstellen' }).last().click(); await page.waitForFunction(() => alerts.length); t.same('das Backup enthält die Änderung', await page.evaluate(async () => { const now = [JSON.parse(file).entries[0].title, alerts[0].startsWith('Backup: ')]; await shut(); return [...now, bar().length]; }), ['A2', true, 1]);
    await page.evaluate(() => { full(false); bars()[0].querySelector('button').focus(); }); await page.keyboard.press('Enter'); await page.waitForFunction(() => !bars().length); t.same('gespeichert', await page.evaluate(async () => (await raw('get', 'a')).values.title), 'A2');
  } },
  'neu gezeichnet bleibt es dieselbe Leiste': { ...one, run: async ({ page, t }) => {
    await go(page); t.same('mit Fokus, und sie steht weiter oben', await page.evaluate(async () => { full(true); await set('a', 'A2'); const b = bars()[0], k = b.querySelectorAll('button')[1]; k.focus(); await set('a', 'A3'); await app.navigation.draw(); return [document.querySelector('#app h1').textContent, bars()[0] === b, document.activeElement === k, b.parentElement.firstElementChild === b, bars().length]; }), ['A3', true, true, true, 1]);
  } },
  'gerollt bleibt stehen, was man liest': { ...one, run: async ({ page, t }) => {
    await go(page); const look = () => page.evaluate(() => Math.round(document.querySelector('#app [data-id="i9"]').getBoundingClientRect().top)), later = () => page.evaluate(() => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok))));
    await page.evaluate(() => { roller().scrollTop = 900; }); await later(); const before = await look(); await page.evaluate(async () => { full(true); app.data.update('c', e => { e.title = 'C2'; }); await app.data.save(); await sleep(30); }); await later();
    t.same('sie kommt', [await page.evaluate(() => bars().length), await look()], [1, before]); await page.evaluate(() => app.navigation.draw()); await later(); t.same('neu gezeichnet', await look(), before);
    await page.evaluate(() => { roller().scrollTop = 1e6; }); await later(); const end = await page.evaluate(() => roller().scrollTop); await page.evaluate(() => { const { entry } = views; views.entry = o => { entry(o); roller().style.overflowAnchor = 'none'; roller().offsetHeight; roller().scrollTop = roller().scrollTop; }; app.navigation.draw(); }); await later(); t.same('auch ganz unten', await page.evaluate(() => roller().scrollTop), end);
    await page.evaluate(() => { roller().scrollTop = 900; }); await later(); const again = await look(); await page.evaluate(async () => { full(false); await app.unsaved.retry(); await sleep(30); }); await later(); t.same('sie geht', [await page.evaluate(() => bars().length), await look()], [0, again]);
  } },
  'ein Feld mit Fokus': { app, run: async ({ page, t, phone }) => {
    await go(page); if (phone) await page.evaluate(async () => { await app.navigation.open('a'); await calm(); }); await page.locator('#note').focus(); await page.keyboard.type('abc'); const top = () => page.evaluate(() => Math.round(document.getElementById('note').getBoundingClientRect().top)), before = await top();
    t.same('beim Tippen bewegt sich nichts, VoiceOver erfährt es', [await page.evaluate(async () => { full(true); await set('c', 'C2'); return [bars().length, said.length, document.activeElement.id, document.activeElement.value]; }), await top()], [[0, 1, 'note', 'abc'], before]);
    await page.evaluate(() => document.activeElement.blur()); await page.waitForFunction(() => bars().length); t.same('danach steht sie da', await page.evaluate(() => bar()[0][1]), FULL);
    await page.locator('#note').focus(); await page.evaluate(() => { const r = roller(); r.scrollTop = 0; }); const now = await top(); await page.evaluate(async () => { full(false); await app.unsaved.retry(); await sleep(30); }); t.same('auch sie verschwindet erst nach dem Feld', [await page.evaluate(() => [bars().length, document.activeElement.id]), await top()], [[1, 'note'], now]);
    await page.evaluate(() => document.activeElement.blur()); await page.waitForFunction(() => !bars().length); t.same('getippt ist gespeichert', await page.evaluate(async () => { await app.data.save(); return app.data.get('a').note; }), 'abc');
  } },
  'hinter einem offenen Fenster bewegt sich nichts': { ...one, run: async ({ page, t }) => {
    await go(page); t.same('offen: noch keine Leiste', await page.evaluate(async () => { await app.navigation.open('a', 'i3'); await calm(); const before = document.getElementById('app').innerHTML; full(true); await set('c', 'C2'); return [document.getElementById('app').innerHTML === before, bars().length, said.length]; }), [true, 0, 1]);
    await page.evaluate(async () => { document.activeElement.blur(); await sleep(50); await app.navigation.back(); await calm(); }); await page.waitForFunction(() => bars().length); t.same('nach dem Schließen', await page.evaluate(() => bar()[0][1]), FULL);
  } },
  'leerer Zustand': { app, run: async ({ page, t, phone }) => {
    const middle = () => page.evaluate(id => { const b = document.querySelector(`#${id} .leer`).getBoundingClientRect(); return [Math.round(b.bottom), b.height > 200]; }, phone ? 'side' : 'app');
    await page.evaluate(async phone => { const empty = '<div class="leer"><p>Noch keine Einträge</p></div>'; views.entry = ({ element }) => AD.setHtml(element, '<div class="rolle" id="rolle" style="height:600px">' + empty + '</div>'); views.list = ({ element }) => AD.setHtml(element, '<div class="side-list" style="height:600px;overflow-y:auto">' + empty + '</div>'); await fill({ a: E({ '': true, title: 'A' }) }); await boot(); }, phone);
    const before = await middle(); await page.evaluate(async () => { full(true); await set('a', 'A2'); }); t.same('steht mit Leiste weiter in der Mitte des Rests', [before[1], await middle()], [true, before]);
  } },
  // Hinweise der Navigation. other(id): Ein anderes Fenster löscht den Eintrag, mit bin nach ‚Zuletzt gelöscht‘
  [N1]: { app, run: async ({ page, t, phone }) => {
    await page.evaluate(() => { history.replaceState(null, '', '#/trip/weg'); }); await go(page); const column = phone ? 'side' : 'app'; t.same('schon im ersten Bild, und VoiceOver sagt es', await page.evaluate(() => [bar(), said, bars()[0].parentElement.firstElementChild === bars()[0]]), [[[column, UNKNOWN, '']], [spoken(UNKNOWN)], true]);
    await page.evaluate(async () => { bars()[0].querySelector('.ad-notice-close').focus(); app.navigation.draw(); await sleep(30); }); t.same('neu gezeichnet bleibt er, mit Fokus, ohne neue Ansage', await page.evaluate(() => [bar().length, document.activeElement.classList.contains('ad-notice-close'), said.length]), [1, true, 1]);
    await page.keyboard.press('Enter'); await page.evaluate(() => sleep(50)); t.same('x blendet ihn aus', await page.evaluate(() => [bar(), app.navigation.notice]), [[], null]);
    await page.evaluate(async () => { location.hash = '#/trip/nie'; await calm(); }); t.same('später ebenso', await page.evaluate(() => [bar(), said.length]), [[[column, UNKNOWN, '']], 2]); await page.evaluate(async () => { await app.navigation.open('b'); await calm(); }); t.same('der nächste Wechsel nimmt ihn weg', await page.evaluate(() => document.querySelectorAll('[data-ad-bean="notice"]').length), 0);
  } },
  [N2]: { app, run: async ({ page, t, phone }) => {
    const other = (id, bin) => page.evaluate(async ([id, bin]) => { const at = Date.now() + 1000, store = __flow.storagePort.openStore('probe'); await store.write({ [id]: bin ? { values: { '#deleted': { at, on: 'iPad' } }, at: { '#deleted': at } } : { deleted: at } }); await app.data.refresh(); await calm(); await sleep(50); }, [id, bin]), column = phone ? 'side' : 'app';
    await go(page); await page.evaluate(async () => { await app.navigation.open('b'); await calm(); }); await other('b', true); t.same('er liegt in ‚Zuletzt gelöscht‘', await page.evaluate(() => [bar(), said]), [[[column, DELETED, 'Zuletzt gelöscht,']], [spoken(DELETED)]]);
    await page.getByRole('button', { name: 'Zuletzt gelöscht' }).click(); await page.evaluate(() => calm()); t.same('dorthin, breit gleich zu ihm', await page.evaluate(() => [look().slice(0, 2), bars().length]), [phone ? ['#/deleted', 'Papierkorb'] : ['#/deleted', 'Papierkorb+Vorschau b'], 0]);
    await page.evaluate(async () => { await app.navigation.open('c'); await calm(); }); await other('c', false); t.same('endgültig weg: kein Wort von einem Link', await page.evaluate(() => bar()), [[column, GONE_BAR, '']]);
  } },
  'Link auf einen gelöschten Eintrag': { app, run: async ({ page, t, phone }) => {
    await go(page); await page.evaluate(async () => { app.data.remove('c'); app.data.remove('b'); await app.data.save(); location.hash = '#/trip/c'; await calm(); }); t.same('Hinweis mit Schaltfläche', await page.evaluate(() => bar()), [[phone ? 'side' : 'app', DELETED, 'Zuletzt gelöscht,']]);
    await page.getByRole('button', { name: 'Zuletzt gelöscht' }).click(); await page.evaluate(() => calm()); t.same('breit gleich zu dem aus dem Link, schmal in die Liste', await page.evaluate(() => look()[1].split('+')), ['Papierkorb', ...phone ? [] : ['Vorschau c']]);
  } },
  'Hinweis und Drehen': { ...one, run: async ({ page, t }) => {
    await page.evaluate(() => { history.replaceState(null, '', '#/trip/weg'); }); await go(page); await page.setViewportSize({ width: 390, height: 844 }); await page.waitForFunction(() => AD.isPhone()); await page.evaluate(() => calm()); const where = await page.evaluate(() => bar().length); await page.keyboard.press('Escape'); await page.evaluate(() => calm()); t.same('schmal steht er noch da, und mit ‚Zurück‘ geht er überall weg', [where, await page.evaluate(() => document.querySelectorAll('[data-ad-bean="notice"]').length)], [1, 0]);
  } },
  [N3]: { app, run: async ({ page, t, phone }) => {
    const column = phone ? 'side' : 'app', newer = () => page.evaluate(async () => { await __flow.storagePort.openStore('probe', { format: 2, raise: (id, e) => e }).upgrade(); await app.data.refresh(); await sleep(50); });
    await go(page); await newer(); t.same('Leiste, und VoiceOver sagt es einmal', await page.evaluate(async () => { app.navigation.draw(); await app.data.refresh(); await sleep(30); return [bar(), said]; }), [[[column, OLD, 'Neu laden']], [spoken(OLD)]]);
    t.same('steht schon ‚Noch nicht gespeichert‘ da, kommt er nicht dazu', await page.evaluate(async () => { await set('a', 'A2'); return [bar(), said.length]; }), [[[column, NEWER, 'Erneut versuchen']], 2]);
    if (phone) return; await page.reload(); await page.evaluate(() => boot({ uses: ['splitview', 'presentation', 'backup'] })); await page.evaluate(() => __flow.storagePort.openStore('probe', { format: 3, raise: (id, e) => e }).upgrade()); await page.evaluate(async () => { await app.data.refresh(); await sleep(50); }); await Promise.all([page.waitForEvent('load'), page.getByRole('button', { name: 'Neu laden' }).click()]); t.same('‚Neu laden‘ lädt neu', await page.evaluate(() => typeof window.app.data), 'undefined');
  } },
  [`${N3}, und gleich wird geändert`]: { ...one, run: async ({ page, t }) => {
    await go(page); t.same('nur ‚Noch nicht gespeichert‘, auch für VoiceOver', await page.evaluate(async () => { await __flow.storagePort.openStore('probe', { format: 2, raise: (id, e) => e }).upgrade(); await set('a', 'A2'); return [bar().map(b => b[1]), said]; }), [[NEWER], [spoken(NEWER)]]);
  } },
  [N4]: { ...one, run: async ({ page, t }) => {
    await go(page); t.same('‚Noch nicht gespeichert‘ steht oben, x nimmt nur die eine weg', await page.evaluate(async () => { full(true); await set('a', 'A2'); location.hash = '#/trip/weg'; await calm(); const both = bar().map(b => b[1]), first = bars()[0]; bars()[1].querySelector('.ad-notice-close').click(); await sleep(50); return [both, bar().map(b => b[1]), bars()[0] === first]; }), [[FULL, UNKNOWN], [FULL], true]);
  } },
  'nach einem Befehl': { app: `${app}\n${commands}`, run: async ({ page, t }) => {
    await page.evaluate(async () => { await filled(); await boot(cmds); app0.text = key => ({ 'trip.bad': 'Alles <auspacken>' })[key] ?? key; });
    t.same('geklappt, nicht möglich: nichts', await page.evaluate(async () => { const all = []; for (const id of ['trip.good', 'trip.no']) all.push((await app.commands.run(id, 'a')).outcome); await sleep(60); return [all, alerts]; }), [['done', 'refused'], []]);
    t.same('gescheitert: der Name des Befehls als Titel', await page.evaluate(async () => { await app.commands.run('trip.bad', 'a'); await sleep(30); const now = alerts.slice(); await shut(); return now; }), [`Alles <auspacken>: ${FAILED}`]); t.same('im Protokoll steht, warum', t.errors().some(e => e.includes('kaputt')), true);
    t.same('den Eintrag gibt es nicht mehr', await page.evaluate(async () => { await app.commands.run('trip.good', 'weg'); await sleep(30); const now = alerts.at(-1); await shut(); return now; }), `trip.good: ${GONE}`);
    t.same('noch nicht gespeichert sagt nur die Leiste', await page.evaluate(async () => { full(true); const { outcome } = await app.commands.run('trip.good', 'b'); await sleep(60); return [outcome, alerts.length, bars().length]; }), ['unsaved', 2, 1]);
  } },
  'unlesbare Einträge': { app, run: async ({ page, t }) => {
    const ONE = 'Daten nicht lesbar: Ein Eintrag konnte nicht gelesen werden und fehlt in der Liste. Er bleibt unverändert auf diesem Gerät. Bitte lade dein letztes Backup.', start = () => page.evaluate(async () => { await boot(); await sleep(60); return alerts; });
    await page.evaluate(async () => { await filled(); await raw('put', 5, 'kaputt'); await raw('put', 5, '#neu'); }); t.same('beim Start', await start(), [ONE]); t.same('kein zweites Mal beim Zeichnen', await page.evaluate(async () => { await shut(); app.navigation.draw(); await set('a', 'A2'); await app.data.refresh(); await sleep(60); return [alerts.length, document.getElementById('msg').open]; }), [1, false]);
    await page.reload(); t.same('beim nächsten Start wieder', await start(), [ONE]); await page.evaluate(async () => { await shut(); await raw('put', 5, 'kaputt2'); }); await page.reload(); t.same('mehrere', await start(), ['Daten nicht lesbar: Zwei Einträge konnten nicht gelesen werden und fehlen in der Liste. Sie bleiben unverändert auf diesem Gerät. Bitte lade dein letztes Backup.']);
    await page.evaluate(async () => { for (let i = 0; i < 11; i++) await raw('put', 5, `k${i}`); }); await page.reload(); t.same('ab 13 als Zahl', (await start())[0].slice(20, 32), '13 Einträge ');
  } },
  'nur Angaben von AppDesign unlesbar': { ...one, run: async ({ page, t }) => {
    t.same('in der Liste fehlt nichts, also kein Hinweis', await page.evaluate(async () => { await filled(); await raw('put', 5, '#settings'); await boot(); await sleep(80); return [alerts, app.data.unreadable]; }), [[], ['#settings']]);
  } },
  'nur die Darstellung unlesbar': { ...one, run: async ({ page, t }) => {
    t.same('kein Hinweis, die Kopie bleibt', await page.evaluate(async () => { await filled(); localStorage.setItem('probe.device', '{kaputt'); await boot({ uses: ['splitview', 'storage', 'presentation'] }); await sleep(80); AD.storage.save(); return [alerts, localStorage.getItem('probe.device.unreadable')]; }), [[], '{kaputt']);
    t.same('auch wenn es erst später unlesbar wird', await page.evaluate(async () => { localStorage.setItem('probe.device', '{wieder'); AD.storage.save(); await sleep(80); return [alerts, Object.keys(localStorage).some(k => localStorage.getItem(k) === '{wieder')]; }), [[], true]);
  } },
  'zwei Hinweisfenster stehen nie übereinander': { ...one, app: `${app}\n${commands}`, run: async ({ page, t }) => {
    t.same('das zweite wartet', await page.evaluate(async () => { await filled(); await raw('put', 5, 'kaputt'); await boot(cmds); await sleep(60); full(true); locked(true); await set('a', 'A2'); const first = [alerts.length, document.querySelectorAll('dialog[open]').length]; await shut(); const second = alerts.length; await shut(); return [first, second, alerts[1], document.getElementById('msg').open, bars().length]; }), [[1, 1], 2, LOST, false, 1]);
  } },
  'Start scheitert, beendet, ohne Beans': { ...one, run: async ({ page, open, t }) => {
    t.same('nicht über der Notansicht', await page.evaluate(async () => { await filled(); await raw('put', 5, 'kaputt'); __flow.flowTasks.push({ id: 'last', start() { throw new Error('Start kaputt'); } }); await boot().catch(() => {}); await sleep(50); dispatchEvent(new Event('ad-ready')); await sleep(50); return alerts; }), []); t.errors();
    const other = await open({ app }); t.same('beendet: Leiste und Hörer sind weg', await other.evaluate(async () => { await boot(); await shut(); full(true); await set('a', 'A2'); const before = bars().length, { data } = app; app0.stop(); data.update('a', e => { e.title = 'A3'; }); await data.save(); await sleep(50); return [before, document.querySelectorAll('[data-ad-bean="notice"]').length, said.length]; }), [1, 0, 1]);
  } },
  'eine Spalte ohne Navigation der App': { ...one, run: async ({ page, t }) => {
    t.same('steht ganz oben', await page.evaluate(async () => { await fill(); app0 = null; for (const k of Object.keys(views)) delete views[k]; views.list = ({ element }) => AD.setHtml(element, '<p>Liste</p>'); await boot({ uses: ['presentation'] }); full(true); await set('a', 'A2'); const c = document.getElementById('app'); return [bar(), c.firstElementChild === bars()[0], c.textContent.endsWith('Liste')]; }), [[['app', FULL, 'Erneut versuchen']], true, true]);
  } },
};

export const faults = {
  'Leiste fehlt': { file: F, find: 'steady(column, () => place(column, show, focus));', replace: '{}', expect: 'bricht ab', step: 'Leiste kommt und geht' },
  'nach dem Zeichnen weg': { file: F, find: 'place(column, show, focus); if (show', replace: 'if (show', expect: 'im Eintrag ebenso', step: 'Leiste kommt und geht' },
  'Leiste in beiden Spalten': { file: F, find: 'shown.length > 0 && (column !== side || split?.isCollapsed);', replace: 'shown.length > 0;', expect: 'bricht ab', step: 'Leiste beim Drehen und nach dem Neuladen' },
  'Rest vom letzten Mal vergessen': { file: F, find: 'feedbackStop.set(flow, () => offs.forEach(off => off?.())); lookNewer();', replace: 'feedbackStop.set(flow, () => offs.forEach(off => off?.()));', expect: 'neu geladen', step: 'Leiste beim Drehen und nach dem Neuladen' },
  'steht fest statt mitzurollen': { file: F, find: 'sticky: false, ', replace: '', expect: 'oben im Inhalt', step: 'Leiste kommt und geht' },
  'immer wieder angesagt': { file: F, find: 'now && now !== said', replace: 'now', expect: 'neu angesagt wird nichts', step: 'Leiste kommt und geht' },
  'Gefahr bekommt keinen eigenen Text': { file: F, find: "!unsaved.kept ? 'lost' :", replace: '', expect: 'bricht ab', step: 'jede Lage hat ihren Text' },
  'Hinweisfenster jedes Mal': { file: F, find: "if (now === 'lost' && !warned)", replace: "if (now === 'lost')", expect: 'ohne zweites Fenster', step: 'jede Lage hat ihren Text' },
  'Hinweisfenster nur ein einziges Mal': { file: F, find: 'if (!now) warned = false;', replace: '', expect: 'Das ist neu', step: 'jede Lage hat ihren Text' },
  'die nächste Notiz verdeckt die Gefahr': { file: 'flow/data.js', find: 'for (const id of fresh) lost.add(id); else for (const id of ids) lost.delete(id);', replace: 'for (const id of fresh) lost.add(id); else lost.clear();', expect: 'auch wenn die nächste', step: 'eine alte Änderung ohne Notiz bleibt in Gefahr' },
  'Backup erstellen trotz neuerer Fassung': { file: F, find: "unsaved.backup && why !== 'VersionError'", replace: 'unsaved.backup', expect: 'nur ‚Erneut versuchen‘', step: 'die App ist anderswo schon neuer' },
  'gescheiterter Versuch bleibt stumm': { file: F, find: 'announce(UNSAVED_TEXTS[reason()]); };', replace: '; };', expect: 'bricht ab', step: 'Schaltflächen' },
  'Fokus geht beim Zeichnen verloren': { file: F, find: 'if (focus) { const target', replace: 'if (false) { const target', expect: 'mit Fokus', step: 'neu gezeichnet bleibt es dieselbe Leiste' },
  'der Inhalt springt': { file: F, find: 'if (row?.isConnected) roller.scrollTop += row.getBoundingClientRect().top - top;', replace: 'roller.style.overflowAnchor = "none"; roller.scrollTop = roller.scrollTop;', expect: 'sie ', step: 'gerollt bleibt stehen, was man liest' },
  'ganz unten springt es beim Zeichnen': { file: F, find: 'if (show && roller?.isConnected && roller.scrollTop < y) roller.scrollTop = y;', replace: '', expect: 'auch ganz unten', step: 'gerollt bleibt stehen, was man liest' },
  'schiebt das Feld weg': { file: F, find: ' && !document.activeElement?.matches?.(TYPING_FIELD)', replace: '', expect: 'beim Tippen bewegt sich nichts', step: 'ein Feld mit Fokus' },
  'nach dem Feld vergessen': { file: F, find: "document.addEventListener('focusout', left); offs", replace: 'offs', expect: 'bricht ab', step: 'ein Feld mit Fokus' },
  'hinter dem Fenster bewegt es sich': { file: F, find: '!windows?.stack.length && ', replace: '', expect: 'offen: noch keine Leiste', step: 'hinter einem offenen Fenster bewegt sich nichts' },
  'nach dem Fenster vergessen': { file: F, find: "windows?.on('change', update), ", replace: '', expect: 'bricht ab', step: 'hinter einem offenen Fenster bewegt sich nichts' },
  'leerer Zustand rutscht nach oben': { file: F, find: 'sticky: false, ', replace: '', expect: 'steht mit Leiste weiter', step: 'leerer Zustand' },
  'Hinweis fehlt': { file: F, find: 'take(next); const focus', replace: 'const focus', expect: 'bricht ab', step: N1 },
  'Hinweis bleibt still': { file: F, find: 'announce(text, title); }', replace: '}', expect: 'VoiceOver sagt es', step: N1 },
  'bei jedem Zeichnen angesagt': { file: F, find: 'if (next === note) return; note = next;', replace: 'note = next;', expect: 'ohne neue Ansage', step: N1 },
  'x ohne Kennung verliert den Fokus': { file: F, find: "if (closable) [...bar.querySelectorAll('button')].at(-1).id = idOf('close');", replace: '', expect: 'mit Fokus', step: N1 },
  'x blendet nicht aus': { file: F, find: "notice.on('close', () => app.navigation.closeNotice());", replace: '', expect: 'x blendet ihn aus', step: N1 },
  'bleibt nach dem Wechsel stehen': { file: F, find: 'next = show ? shown : []; for (const [kind, { why, bar }] of [...there]) if', replace: 'next = show ? shown : []; for (const [kind, { why, bar }] of [...there]) if (false) if', expect: 'wieder Platz', step: 'Leiste kommt und geht' },
  'Zuletzt gelöscht ohne den Eintrag': { file: F, find: 'split && !split.isCollapsed ? note?.id : null', replace: 'null', expect: 'breit gleich zu ihm', step: N2 },
  'spricht von einem Link': { file: 'flow/navigation.js', find: ", elsewhere: true }", replace: ' }', expect: 'kein Wort von einem Link', step: N2 },
  'welcher gelöscht ist, geht verloren': { file: 'flow/navigation.js', find: "{ reason: 'deleted', id: target.entry }", replace: "{ reason: 'deleted' }", expect: 'dem aus dem Link', step: 'Link auf einen gelöschten Eintrag' },
  'nach Zurück bleibt ein Rest': { file: 'flow/navigation.js', find: "viewOf({ deleted: true }) : LIST_VIEW; notice = null;", replace: 'viewOf({ deleted: true }) : LIST_VIEW;', expect: 'mit ‚Zurück‘ geht er überall weg', step: 'Hinweis und Drehen' },
  'neuer: verschwiegen': { file: F, find: "data.on('outdated', lookNewer), ", replace: '', expect: 'Leiste, und VoiceOver', step: N3 },
  'neuer: neben Noch nicht gespeichert': { file: F, find: 'data.outdated && !reason() && !data.unsaved.length', replace: 'data.outdated', expect: 'kommt er nicht dazu', step: N3 },
  'neuer: kurz dazwischen angesagt': { file: F, find: ' && !data.unsaved.length;', replace: ';', expect: 'auch für VoiceOver', step: `${N3}, und gleich wird geändert` },
  'neuer: bleibt still': { file: F, find: 'if (isOutdated()) announce(OUTDATED_BAR.text, OUTDATED_BAR.title);', replace: '', expect: 'VoiceOver sagt es einmal', step: N3 },
  'Neu laden tut nichts': { file: F, find: 'run: () => app.navigation.reload() }', replace: 'run: () => {} }', expect: 'bricht ab', step: N3 },
  'Reihenfolge vertauscht': { file: F, find: 'of [...next].reverse())', replace: 'of [...next])', expect: 'bricht ab', step: N4 },
  'auch nicht möglich wird gemeldet': { file: F, find: 'const COMMAND_TEXTS = {', replace: "const COMMAND_TEXTS = { refused: 'x',", expect: 'geklappt, nicht möglich', step: 'nach einem Befehl' },
  'Scheitern verschwiegen': { file: F, find: 'const COMMAND_TEXTS = { failed:', replace: 'const COMMAND_TEXTS = { xx:', expect: 'bricht ab', step: 'nach einem Befehl' },
  'gelöscht verschwiegen': { file: F, find: ', gone:', replace: ', xx:', expect: 'den Eintrag gibt es nicht mehr', step: 'nach einem Befehl' },
  'Unlesbares verschwiegen': { file: F, find: "addEventListener('ad-ready', ready, { once: true });", replace: '', expect: 'beim Start', step: 'unlesbare Einträge' },
  'immer Einzahl': { file: F, find: '${n === 1 ?', replace: '${n ?', expect: 'mehrere', step: 'unlesbare Einträge' },
  'Angaben von AppDesign zählen mit': { file: F, find: "data.unreadable.filter(id => !id.startsWith('#'))", replace: 'data.unreadable', expect: 'kein Hinweis', step: 'nur Angaben von AppDesign unlesbar' },
  'rät zum Backup, obwohl nur die Darstellung weg ist': { file: 'flow/persistence.js', find: 'if (BRIEFS.storage) deviceStores.add(key);', replace: '', expect: 'kein Hinweis, die Kopie bleibt', step: 'nur die Darstellung unlesbar' },
  'später doch ein Hinweis': { file: 'beans/storage/bean.js', find: 'late = !deviceOnly;', replace: 'late = true;', expect: 'erst später', step: 'nur die Darstellung unlesbar' },
  'über der Notansicht': { file: F, find: "offs.push(() => removeEventListener('ad-ready', ready));", replace: '', expect: 'nicht über der Notansicht', step: 'Start scheitert, beendet, ohne Beans' },
  'Leiste bleibt nach dem Beenden': { file: F, find: 'for (const there of bars.values()) for (const { bar } of there.values()) bar.remove();', replace: '', expect: 'beendet', step: 'Start scheitert, beendet, ohne Beans' },
};
