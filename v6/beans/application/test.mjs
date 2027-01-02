// Prüfungen der Bean application (Zentralkern-Architektur 7.2 und 15, APD-149). Aufruf: node tests/bean.mjs application. APD-195/T-9 bis T-12 stammen aus tests/offline.mjs.
// Anderswo geprüft: Anmeldung des Service Workers (nur unter https, updateViaCache 'none', R-1.5) und das Neuladen mit einer wirklich neuen Version (R-10.10) in tests/offline.mjs, im Katalog läuft keiner; die Karte selbst in notice; ‚Du bist offline‘ über der Karte in pathmonitor; langes Drücken auf die Versionszeile in menu; Versionskopplung (R-10.3) App gegen AppDesign in tests/doku.mjs; R-1.13 in tests/beans.mjs. Nur am Gerät: Rückkehr in die App.
import { readFileSync } from 'node:fs';
import { wrappedTitle, WRAPPED } from '../alert/handle.mjs';
import { applicationHandle } from './handle.mjs';

const behaviour = { dark: false };
const VERSION = JSON.parse(readFileSync(new URL('../../order.json', import.meta.url), 'utf8')).source.split('/')[1];
const CLOSE = 'Bitte die App ganz schließen (vom unteren Rand nach oben wischen und wegschieben) und nach ein paar Minuten neu öffnen.';
const CARD = v => ({ text: `Neue Version Probe ${v} Neu laden`, shown: true }), HIDDEN = v => ({ ...CARD(v), shown: false });
const hides = (what, open, close) => async t => { const h = applicationHandle(t.page), before = await h.card(); await open(t); await t.settle(); t.is(`APD-195 R-10.10 ausgeblendet, solange ${what} offen ist`, [(await h.card()).shown, await t.page.evaluate(() => probe.reload())], [false, false]); await close(t); await t.settle(); t.is('danach wieder da', await h.card(), before); };
const place = async (t, big) => { const p = await applicationHandle(t.page).place(); t.ok(`APD-195/T-10 T-11 mittig im freien Bereich, ganz zu sehen (${JSON.stringify(p)})`, p.offset <= 1 && p.left >= 0 && p.right >= 0 && p.top >= 0 && p.bottom >= (big ? 0 : 20)); };

const WRONG = ['Andere Fassung'], AFTER = ['Andere Fassung, zu', 'Versionsprüfung', 'Start', 'Welche Version zählt', 'Neue Version', 'Dieselbe noch einmal', 'Größe gewechselt', 'Größe zurück', 'Schrift ax5', 'Schrift zurück', 'Startliste', 'Zurück auf die Seite', 'Fenster offen', 'Neuere Version bei offenem Fenster', 'Fenster zu', 'Menü offen'];

export default {
  invisible: 'die Bean hat kein eigenes CSS, das Fenster zeichnet alert, die Karte notice',
  objects: () => window.probe ? { probe: window.probe } : {},
  steps: [
    ['Ansehen', async t => { const h = applicationHandle(t.page); t.is('Versionszeile, geladene Fassung', [await h.rows(), await h.message(), await t.events()], [{ 'Versionszeile (versionItem)': `Bean-Katalog · Version ${VERSION} · AppDesign ${VERSION}`, 'Geladen (loaded)': `ui.js ${VERSION} · design.css ${VERSION}`, 'Andere Fassung? (outdated)': 'nein' }, null, []]); }],
    ['Andere Fassung', async t => { const h = applicationHandle(t.page); await h.other(); await t.settle(); t.is('R-10.3 Fenster und mismatch', [await h.message(), await t.events()], [['Neue Version wird geladen', `⚠️ Bean-Katalog 1.0.0 braucht AppDesign 0.0.0, geladen ist ${VERSION}. ${CLOSE}`], [`mismatch – braucht 0.0.0, geladen ${VERSION} / ${VERSION}`]]); }],
    ['Andere Fassung, zu', async t => { const h = applicationHandle(t.page); await h.close(); await t.settle(); t.is('zu', await h.message(), null); }],
    ['Versionsprüfung', async t => {
      t.is('R-10.3 ui.js und design.css einzeln, der Hinweis erst nach dem Skript der App', await t.page.evaluate(async () => {
        const root = document.documentElement, out = [], make = async (requires, style) => { if (style !== undefined) root.style.setProperty('--ad-version', style); const seen = [], a = AD.createApplication({ name: 'A <b>', version: '1 & 2', requires, serviceWorker: '' }); a.on('mismatch', e => seen.push(e)); const early = document.querySelectorAll('#msg[open]').length; await __idle(); await __idle();
          const m = document.querySelector('#msg[open] .ad-alert-message'); out.push([a.loaded.style, a.outdated, early, m && m.innerText.split('\n')[0], seen.length]); document.querySelector('#msg[open] [data-x]')?.click(); await __idle(); await __idle(); root.style.removeProperty('--ad-version'); };
        const V = AD.AD_VERSION; await make(V); await make(V, '"0.0.1"'); await make(V, ' '); await make('9.9.9'); return JSON.parse(JSON.stringify(out).replaceAll(V, 'V'));
      }), [['V', false, 0, null, 0], ['0.0.1', true, 0, '⚠️ A <b> 1 & 2 braucht AppDesign V, geladen ist V / 0.0.1.', 1], ['älter', true, 0, '⚠️ A <b> 1 & 2 braucht AppDesign V, geladen ist V / älter.', 1], ['V', true, 0, '⚠️ A <b> 1 & 2 braucht AppDesign 9.9.9, geladen ist V.', 1]]);
    }, behaviour],
    ['Start', async t => {
      const h = applicationHandle(t.page); await t.page.evaluate(() => { history.scrollRestoration = 'auto'; }); await t.events(); t.is('launch() fragt gleich nach der Version', await h.start({}), ['Version?']); t.is('R-1.5 Rollstand macht die App, noch keine Karte', [await t.page.evaluate(() => [history.scrollRestoration, probe.update]), await h.card(), await t.events()], [['manual', ''], 0, []]);
      t.is('ein zweites launch() fragt nicht doppelt', await t.page.evaluate(() => { probe.launch(); return window.asked.splice(0); }), []);
    }],
    ['Welche Version zählt', async t => { const h = applicationHandle(t.page); for (const data of [{ version: '1.2.3' }, { version: '1.2.2' }, { version: '0.9.9' }, { version: '1.2' }, { version: '' }, { version: 'x' }, { version: '1.2.4 beta' }, { version: 5 }, null, { netz: 'an' }]) { await h.say(data); t.is(`${JSON.stringify(data)}: keine Karte`, [await h.card(), await t.events()], [0, []]); } }, behaviour],
    ['Neue Version', async t => {
      const h = applicationHandle(t.page); await h.say({ version: '1.10.0' }); await t.settle(); t.is('APD-195 R-10.10 Karte, update, Ansage', [await h.card(), await t.page.evaluate(() => probe.update), await t.events(), await h.said()], [CARD('1.10.0'), '1.10.0', ['update · {"version":"1.10.0"}'], 'Neue Version. Probe 1.10.0 ist bereit.']); await place(t);
    }],
    ['Dieselbe noch einmal', async t => { const h = applicationHandle(t.page); await h.say({ version: '1.10.0' }); await h.say({ version: '1.9.0' }); await t.settle(); t.is('nichts Neues', [await h.card(), await t.events()], [CARD('1.10.0'), []]); }, behaviour],
    ['Größe gewechselt', async t => { await (t.phone ? t.resize(812, 402) : t.resize(834, 1162)); await place(t); }],
    ['Größe zurück', async t => { await (t.phone ? t.resize(402, 812) : t.resize(1194, 802)); await place(t); }],
    ['Schrift ax5', async t => { await t.textSize('ax5'); await place(t, true); }, behaviour],
    ['Schrift zurück', async t => { await t.textSize(null); }, behaviour],
    ['Startliste', async t => { if (!t.phone) return; await t.page.evaluate(() => AD.splitview.show('primary')); await t.settle(); await place(t); }],
    ['Zurück auf die Seite', async t => { if (!t.phone) return; await t.page.evaluate(() => AD.splitview.show('secondary', () => window.__katalog.showBean('application'))); await t.settle(); await place(t); }],
    ['Fenster offen', async t => { const h = applicationHandle(t.page); await t.page.evaluate(() => { AD.presentation.present('sheet', `<form method="dialog">${AD.dlgHead('Fenster')}<div class="dlg-body"><p>Inhalt</p></div></form>`, {}); }); await t.settle(); t.is('APD-195 R-10.10 ausgeblendet, neu geladen wird nicht', [await h.card(), await t.page.evaluate(() => probe.reload())], [HIDDEN('1.10.0'), false]); }],
    ['Neuere Version bei offenem Fenster', async t => { const h = applicationHandle(t.page), before = await h.said(); await h.say({ version: '2' }); await t.settle(); t.is('sie wartet ohne Ansage', [await h.card(), await h.said(), await t.events()], [HIDDEN('2'), before, ['update · {"version":"2"}']]); }, behaviour],
    ['Fenster zu', async t => { const h = applicationHandle(t.page); await t.page.locator('#dlgX').click(); await t.settle(); const version = await t.page.evaluate(() => probe.update); t.is('wieder da', await h.card(), CARD(version)); if (version === '2') t.is('jetzt angesagt', await h.said(), 'Neue Version. Probe 2 ist bereit.'); await place(t); }],
    ['Menü offen', hides('ein Menü', t => t.page.evaluate(() => { AD.presentation.present('menu', [{ label: 'Eins', act: () => {} }], { sourceItem: '#bkAnders' }); }), t => t.page.keyboard.press('Escape')), behaviour],
    ['Meldung offen', hides('eine Meldung', t => t.page.evaluate(() => { AD.alert.showModal('Titel', 'Text'); }), t => t.page.locator('#msg [data-x]').click()), behaviour],
    ['Teilen läuft', hides('das Teilen-Menü', t => t.page.evaluate(() => { AD.presentation.present('activity', () => new Promise(r => { window.__end = r; }), { sourceItem: '#bkAnders' }); }), t => t.page.evaluate(() => window.__end())), behaviour],
    ['Eingabefeld', hides('ein Eingabefeld', t => t.page.evaluate(() => { const i = document.createElement('input'); i.id = 'probeField'; i.setAttribute('aria-label', 'Feld'); document.querySelector('#bkProbe').append(i); i.focus({ preventScroll: true }); }), t => t.page.evaluate(() => { document.querySelector('#probeField').blur(); })), behaviour],
    ['Weggetippt', async t => {
      const h = applicationHandle(t.page); await t.page.evaluate(() => { document.querySelector('#probeField')?.remove(); }); const version = await t.page.evaluate(() => probe.update); await h.dismiss(); await t.settle(); await h.say({ version }); await t.settle(); t.is('R-10.10 nach dem x nicht wieder, update bleibt', [await h.card(), await t.page.evaluate(() => probe.update), await t.events()], [0, version, []]);
      await h.say({ version: '3.0.0' }); await t.settle(); t.is('eine noch neuere schon', [await h.card(), await t.events()], [CARD('3.0.0'), ['update · {"version":"3.0.0"}']]);
    }],
    ['Wann gefragt wird', async t => {
      const h = applicationHandle(t.page); await h.asked(); await t.elapse(600000); t.is('R-10.10 alle 10 min', await h.asked(), ['Version?', 'update']); await t.page.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); }); await t.idle(); t.is('bei der Rückkehr', await h.asked(), ['Version?', 'update']);
      await t.page.evaluate(() => { dispatchEvent(new PageTransitionEvent('pageshow', { persisted: false })); }); t.is('nicht beim gewöhnlichen Laden', await h.asked(), []); await t.page.evaluate(() => { dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })); }); await t.idle(); t.is('aus dem Zwischenspeicher', await h.asked(), ['Version?', 'update']);
      await t.page.evaluate(() => { navigator.serviceWorker.dispatchEvent(new Event('controllerchange')); }); t.is('ein neuer Service Worker übernimmt', await h.asked(), ['Version?']);
      await t.page.evaluate(() => { dispatchEvent(new Event('offline')); }); await t.elapse(600000); t.is('ohne Netz nie', await h.asked(), []); await t.page.evaluate(() => { navigator.serviceWorker.dispatchEvent(new MessageEvent('message', { data: { netz: 'an' } })); }); await t.idle(); t.is('sobald wieder Netz da ist', await h.asked(), ['Version?', 'update']);
      t.is('im Hintergrund nicht; scheitert die Frage, kommt keine Meldung', await t.page.evaluate(async () => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); delete document.visibilityState; const hidden = window.asked.splice(0); navigator.serviceWorker.getRegistration = async () => { throw new Error('kein Netz'); }; document.dispatchEvent(new Event('visibilitychange')); await __idle(); return [hidden, window.asked.splice(0), document.querySelectorAll('#msg[open]').length]; }), [[], ['Version?'], 0]);
      await t.elapse(4000); await t.events();
    }, behaviour],
    ['Neu laden', async t => { await t.onDevice({}, async p => { const h = applicationHandle(p); await h.start({}); await h.say({ version: '2.0.0' }); await p.evaluate(() => window.__idle()); const loaded = p.waitForEvent('load'); await p.locator('.ad-notice.floating').getByRole('button', { name: 'Neu laden' }).click(); await loaded; t.is('APD-195 R-10.10 erst der Tipp lädt neu', await p.evaluate(() => performance.getEntriesByType('navigation')[0].type), 'reload'); }); }, behaviour],
    ['Schnittstelle', async t => {
      t.is('Einstellungen, Versionszeile, ohne Service Worker, abmelden', await t.page.evaluate(async () => {
        const a = AD.createApplication({ name: 'N', version: '1', built: '1.2.2026', requires: AD.AD_VERSION }), b = AD.createApplication({ name: 'N', version: '1', requires: AD.AD_VERSION, serviceWorker: '' }), before = window.asked.length, V = AD.AD_VERSION, seen = [], error = console.error, said = [];
        b.launch(); const none = window.asked.length - before, bad = probe.on('update', () => { throw new Error('Fehler der App'); }), off = probe.on('update', e => seen.push(e.version)); probe.on('gibtesnicht', () => {})(); probe.on('update', 'keine Funktion')(); console.error = e => said.push(e.message); const say = version => navigator.serviceWorker.dispatchEvent(new MessageEvent('message', { data: { version } })); say('4.0.0'); off(); bad(); say('5.0.0'); console.error = error; await __idle();
        return JSON.parse(JSON.stringify({ a: [a.name, a.version, a.built, a.requires, a.serviceWorker, a.update, a.versionItem()], b: [b.built, b.serviceWorker, b.versionItem().note], none, seen, said, bean: document.body.dataset.adBean, cards: document.querySelectorAll('.ad-notice.floating').length }).replaceAll(V, 'V'));
      }), { a: ['N', '1', '1.2.2026', 'V', 'sw.js', '', { note: 'N · Version 1 · erstellt am 1.2.2026 · AppDesign V', longPress: true }], b: ['', '', 'N · Version 1 · AppDesign V'], none: 0, seen: ['4.0.0'], said: ['Fehler der App'], bean: 'application', cards: 1 });
    }, behaviour],
  ],
  // ‚Neue Version wird geladen‘ steht in zwei Zeilen
  changes: [...['iPhone', 'iPad'].flatMap(view => [['chromium', 278.48, 267, 262], ['webkit', 274, 269, 264]].flatMap(([browser, high, phone, pad]) => wrappedTitle({ view, browser, high, top: view === 'iPad' ? pad : phone, steps: WRONG, after: AFTER })))
    // dunkel fehlt ‚Meldung offen‘, dort steht es bis ‚Weggetippt‘ mit dieser Lage im Dokument
    .flatMap(c => c.steps.length > 1 ? [c, { ...c, theme: 'dark', steps: ['Weggetippt'] }] : [c]),
    { picture: 'body', why: `${WRAPPED}. Der Schatten ändert sich rundum mit`, steps: WRONG }],
  counterchecks: {
    rule: { red: ['test'], both: true, file: 'beans/application/bean.js', from: 'const UPDATE_EVERY = 600000;', to: 'const UPDATE_EVERY = 900000;', steps: ['Start', 'Wann gefragt'] },
    behaviour: { red: ['test', 'compare', 'picture'], file: 'beans/application/bean.js', from: 'const off = busy();', to: 'const off = false;', steps: ['Start', 'Neue Version', 'Fenster offen'] },
    structure: { red: ['compare'], file: 'beans/application/bean.js', from: "card.dataset.announced = '1';", to: "card.dataset.announced = '2';", steps: ['Start', 'Neue Version'] },
  },
};
