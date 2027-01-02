// Prüfungen der Bean pathmonitor (Zentralkern-Architektur 7.2 und 15, APD-149). Aufruf: node tests/bean.mjs pathmonitor. Der Fall Y-41 (APD-136) stammt aus tests/katalog.mjs.
// Anderswo geprüft: Start ohne Netz aus dem Speicher, andere Adresse, hängendes Netz (R-1.5) mit echtem Service Worker in tests/offline.mjs; R-1.13 Steckbrief gegen Code in tests/beans.mjs; die übrigen Namen und Rollen (R-1.8) in den Beans selbst. Nur am Gerät: Flugmodus.
import { textGroesseSetzen } from '../../../tests/ablauf.mjs';
import { pathmonitorHandle } from './handle.mjs';

const behaviour = { dark: false };
const LINE = 'Offline – alles bleibt auf diesem Gerät', OFF = 'Du bist offline Die App arbeitet weiter; alles bleibt auf diesem Gerät.', ON = 'Wieder online';
const SAID = { off: 'Du bist offline. Die App arbeitet weiter; alles bleibt auf diesem Gerät.', on: 'Wieder online' };
const offline = (toasts, where) => ({ status: 'unsatisfied', toasts, lines: where.map(w => `${w}: ${LINE}`) }), online = toasts => ({ status: 'satisfied', toasts, lines: [] });
const here = t => t.phone ? ['Seite'] : ['Liste', 'Seite'];
// Meldung: mittig im freien Bereich, ganz zu sehen, verdeckt nichts, obenauf
const place = async (t, h, size) => {
  await h.area(); const p = await h.toast(), text = JSON.stringify(p); t.ok(`R-1.5 mittig im freien Bereich, ganz zu sehen (${text})`, p.offset <= 1 && p.left >= 0 && p.right >= 0 && p.top >= 0 && p.bottom >= 27.5);
  // Alt liegt der Rand der Karte bei größter Schrift 1 bis 6 px auf ‚Ans Ende‘
  if (!size || t.side === 'neu') t.is(`verdeckt weder ‚Nach oben / Ans Ende‘ noch Kachel, Zeile oder Hinweis (${text})`, p.overlaps, 0);
  t.is(`nichts abgeschnitten, obenauf, ohne role (${text})`, [p.cut, t.side === 'neu' ? p.hit : p.front, p.role], [false, true, null]);
  if (!size) t.is('weiße Karte, Icon grau, 22 px', [p.background, p.iconGrey, p.icon], [t.theme === 'dark' ? 'rgb(36, 36, 38)' : 'rgb(255, 255, 255)', true, [22, 22]]); return p;
};
// Beim Verlassen der Vorführung stellt der Katalog selbst wieder ‚online‘, deshalb vorher auf eine andere Seite
const list = t => t.page.evaluate(() => AD.splitview.show('primary')), page = (t, id = 'pathmonitor') => t.page.evaluate(id => AD.splitview.show('secondary', () => window.__katalog.showBean(id)), id);
const clear = async t => { const h = pathmonitorHandle(t.page); if ((await h.state()).status !== 'satisfied') await h.net(true); if ((await h.state()).toasts.length) await h.close(); await t.settle(); await t.events(); };

const open = page => page.evaluate(() => [...document.querySelectorAll('dialog[open]')].map(d => d.id));
const size = (width, height) => ({ width, height }), PHONES = [['hoch', size(402, 812), null], ['hoch, ax5', size(402, 812), 'ax5'], ['quer', size(812, 402), null], ['quer, ax5', size(812, 402), 'ax5'], ['320 px', size(320, 568), null], ['320 px, ax5', size(320, 568), 'ax5']];
const PADS = [['quer', size(1194, 802), null], ['quer, ax5', size(1194, 802), 'ax5'], ['hoch', size(834, 1162), null], ['hoch, ax5', size(834, 1162), 'ax5'], ['700 px mit Seitenleiste', size(700, 802), null], ['700 px mit Seitenleiste, ax5', size(700, 802), 'ax5']];

const NARROWER = 'Schritt 2.3: Die Meldung misst ‚Nach oben / Ans Ende‘ statt mit 144 px zu rechnen, in Chromium 4 px schmaler, in WebKit 2 px', LARGE = 'Schritt 2.3: Bei größter Schrift lag die Meldung auf ‚Ans Ende‘, jetzt bleiben 12 px frei (Gruppe E, Nr. 2)', INSIDE = 'Schritt 2.3: Die Meldung liegt im offenen Fenster, damit ein Tipp sie trifft (Gruppe E, Nr. 1). In der Liste steht sie vor dem Bereich für die Ansage';
const wanted = (why, where, texts) => texts.map(text => ({ text, why, ...where }));

export default {
  objects: () => ({ pathmonitor: AD.pathmonitor }),
  steps: [
    ['Online', async t => { const h = pathmonitorHandle(t.page); t.is('APD-136/Y-41 online: keine Zeile, keine Meldung', [await h.state(), await t.page.locator('#bkPmStatus').textContent(), await t.events()], [online([]), 'satisfied', []]); }],
    ['Netz aus', async t => {
      const h = pathmonitorHandle(t.page); await h.tap(false); await t.settle(); t.is('APD-136/Y-41 Zeile und Meldung', [await h.state(), await t.page.locator('#bkPmStatus').textContent(), await t.events()], [offline([OFF], here(t)), 'unsatisfied', ['change · unsatisfied']]);
      await place(t, h); t.is('APD-136/Y-41 R-1.8 angesagt', await h.said(), [`BODY: ${SAID.off}`]);
      if (!t.phone) { const l = await h.line(); t.is(`Zeile in der Liste: 13 px, Icon 15 px, mittig, der letzte Eintrag endet darüber (${JSON.stringify(l)})`, [l.font, l.icon, l.centred, l.lastAbove], ['13px', [15, 15], true, true]); }
    }],
    ['Noch einmal Netz aus', async t => { const h = pathmonitorHandle(t.page); await h.mark(); await h.tap(false); await t.settle(); t.is('APD-136/Y-41 kein change, dieselbe Meldung', [await h.state(), await h.marked(), await t.events()], [offline([OFF], here(t)), true, []]); }, behaviour],
    ['Nach 4 s weg', async t => { const h = pathmonitorHandle(t.page); await t.elapse(3900); t.is('nach 3,9 s noch da', (await h.state()).toasts, [OFF]); await t.elapse(100); t.is('R-1.5 nach 4 s weg, die Zeile bleibt', await h.state(), offline([], here(t))); }],
    ['Netz an', async t => { const h = pathmonitorHandle(t.page); await h.tap(true); await t.settle(); t.is('APD-136/Y-41 Zeile weg', [await h.state(), await t.events(), await h.said()], [online([ON]), ['change · satisfied'], [`BODY: ${SAID.on}`]]); await place(t, h); }],
    ['Meldung angetippt', async t => { const h = pathmonitorHandle(t.page); await h.close(); await t.settle(); t.is('R-1.5 Antippen schließt sie', await h.state(), online([])); await h.tap(true); t.is('APD-136/Y-41 zweimal online: nichts', [await h.state(), await t.events()], [online([]), []]); }],
    ['Schnell hin und her', async t => {
      const h = pathmonitorHandle(t.page); await h.net(false); await t.elapse(2000); await h.net(true); await h.net(false); t.is('höchstens eine Meldung', [await h.state(), await t.events()], [offline([OFF], here(t)), ['change · unsatisfied', 'change · satisfied', 'change · unsatisfied']]);
      await t.elapse(2100); t.is('die Uhr der ersten schließt die neue nicht', (await h.state()).toasts, [OFF]); await t.elapse(1900); t.is('nach ihren eigenen 4 s', (await h.state()).toasts, []); await clear(t);
    }, behaviour],
    ['Sperrt nichts', async t => { const h = pathmonitorHandle(t.page); await h.net(false); await t.settle(); await t.page.locator('#rolle').evaluate(s => { s.scrollTop = 300; }); await t.settle(); await place(t, h); t.is('die Seite rollt, nichts ist gesperrt', [await t.page.locator('#rolle').evaluate(s => s.scrollTop), await t.page.locator('[inert]').count()], [300, 0]); await t.page.locator('#rolle').evaluate(s => { s.scrollTop = 0; }); }],
    ['Andere Größe', async t => { const { width, height } = t.page.viewportSize(); await (t.phone ? t.resize(height, width) : t.resize(834, 1162)); await place(t, pathmonitorHandle(t.page)); }],
    ['Größe zurück', async t => { await (t.phone ? t.resize(402, 812) : t.resize(1194, 802)); await place(t, pathmonitorHandle(t.page)); }],
    ['Schrift ax5', async t => { await t.textSize('ax5'); const h = pathmonitorHandle(t.page); await place(t, h, 'ax5'); if (!t.phone) t.ok('R-1.10 der letzte Eintrag endet über der Zeile', (await h.line()).lastAbove); }, behaviour],
    ['Schrift zurück', async t => { await t.textSize(null); await clear(t); }, behaviour],
    // Startliste am iPhone, am iPad geht die Seitenleiste zu
    ['Startliste bzw. ohne Seitenleiste', async t => {
      const h = pathmonitorHandle(t.page); await (t.phone ? list(t) : t.page.evaluate(() => AD.splitview.hide('primary'))); await t.settle(); await h.net(false); await t.settle(); const p = await place(t, h); t.is('Zeile', (await h.state()).lines, [t.phone ? `Liste: ${LINE}` : `Seite: ${LINE}`]);
      if (t.phone) { t.is(`R-1.5 10 px über der Zeile (${JSON.stringify(p)})`, Math.round(p.above), 10); const l = await h.line(); t.is(`Zeile unten in der Startliste (${JSON.stringify(l)})`, [l.font, l.centred, l.lastAbove, l.bottom < 60], ['13px', true, true, true]); }
    }],
    ['Mit Backup-Kachel', async t => {
      const h = pathmonitorHandle(t.page); if (!t.phone) await t.page.evaluate(() => AD.splitview.show('primary')); await t.settle();
      await t.page.evaluate(() => { const old = document.querySelector('#side .side-foot'), box = document.createElement('div'); box.innerHTML = '<div class="side-foot"><div class="bhint"><div>Noch kein Backup erstellt.</div><button type="button" id="hintBackup">Backup erstellen</button></div></div>'; box.firstChild.insertAdjacentHTML('beforeend', AD.pathmonitor.lineHtml()); old.replaceWith(box.firstChild); });
      await h.net(true); await h.net(false); await t.settle(); const p = await place(t, h); if (t.phone) t.is(`über der Kachel (${JSON.stringify(p)})`, Math.round(p.above), 10);
      t.ok('R-1.5 die Zeile steht unter der Kachel', await t.page.evaluate(() => document.querySelector('#side .bhint').getBoundingClientRect().bottom + 7.5 <= document.querySelector('#side .ad-pathmonitor-line').getBoundingClientRect().top)); const l = await h.line(); t.is(`mittig, der letzte Eintrag endet darüber (${JSON.stringify(l)})`, [l.centred, l.lastAbove], [true, true]);
    }],
    ['Seite wechselt, solange sie steht', async t => {
      const h = pathmonitorHandle(t.page); await page(t, 'liveregion'); await t.settle(); if (t.phone) await list(t); await t.settle(); await clear(t); await h.net(false); await t.settle(); await h.mark();
      await page(t); await t.settle(); await place(t, h); t.is('R-1.5 dieselbe Meldung, neu ausgerichtet', [await h.state(), await h.marked()], [offline([OFF], here(t)), true]); await clear(t);
    }],
    ['Über einem Hinweis', async t => { const h = pathmonitorHandle(t.page); await h.card(); await h.net(false); await t.settle(); await place(t, h); }],
    ['Hinweis weg', async t => { await t.page.evaluate(() => { pmCard.remove(); }); await clear(t); }],
    ['Tastatur offen', async t => { const h = pathmonitorHandle(t.page); await h.net(false); await t.settle(); const before = await h.toast(); await t.page.evaluate(() => document.documentElement.style.setProperty('--vv-bottom', '300px')); await t.settle(); const p = await h.toast(); t.is(`R-1.5 über der Tastatur (${JSON.stringify(p)})`, p.bottom >= 328 && p.bottom > before.bottom, true); await t.page.evaluate(() => document.documentElement.style.removeProperty('--vv-bottom')); await clear(t); }, behaviour],
    ['Im Fenster', async t => { const h = pathmonitorHandle(t.page); await h.sheet(); await t.settle(); await h.net(false); await t.settle(); await place(t, h); t.ok('R-1.8 im Fenster angesagt', (await h.said()).includes(`dlg: ${SAID.off}`)); }],
    ['Im Fenster nach 4 s weg', async t => { const h = pathmonitorHandle(t.page); await t.elapse(4000); t.is('R-1.5 nur die Meldung schließt', [(await h.state()).toasts, await open(t.page)], [[], ['dlg']]); }],
    // alt trifft der Tipp das Fenster darunter, und die Meldung bleibt stehen (Gruppe E, Nr. 1)
    ['Im Fenster angetippt', async t => { const h = pathmonitorHandle(t.page); await h.net(true); await t.settle(); if (t.side === 'neu') { await h.close(); t.is('gleich weg', (await h.state()).toasts, []); } await t.elapse(4000); t.is('R-1.5 Antippen schließt nur die Meldung', [(await h.state()).toasts, await open(t.page)], [[], ['dlg']]); }],
    ['Fenster zu', async t => { await t.page.locator('#dlgX').click(); await t.settle(); await clear(t); }],
    // Nur neu: Alt sperrt jedes Fenster die Meldung
    ['Fenster schließt vor der Meldung', async t => {
      if (t.side === 'alt') return; await t.onDevice({}, async page => { const h = pathmonitorHandle(page), idle = () => page.evaluate(() => __idle());
        const ways = { x: () => page.locator('#dlgX').click(), Häkchen: () => page.locator('#dlgOk').click(), Escape: () => page.keyboard.press('Escape'), App: () => page.evaluate(() => { pmSheet.dismiss(); }) };
        for (const [way, close] of Object.entries(ways)) {
          await h.sheet(); await idle(); await h.net(false); await idle(); await h.mark();
          const during = page.evaluate(() => new Promise(r => { const seen = new Set(), look = () => { const ghost = document.querySelector('.sheet-ghost'); if (ghost) seen.add([...document.querySelectorAll('.ad-pathmonitor-toast')].filter(t => t.getClientRects().length).length); ghost || !seen.size ? setTimeout(look, 15) : r([...seen]); }; look(); }));
          await close(); t.is(`${way}: eine Meldung, auch während das Fenster hinausgleitet`, await during, [1]); await idle();
          const p = await h.toast(); t.is(`${way}: R-1.5 dieselbe Meldung bleibt stehen und ist zu treffen`, [await open(page), await h.shown(), await h.marked(), p.hit, p.overlaps, p.offset <= 1], [[], 1, true, true, 0, true]);
          await h.close(); t.is(`${way}: Antippen schließt sie`, (await h.state()).toasts, []); await h.net(true); await h.close(); await idle();
        }
        await h.sheet(); await idle(); await h.net(false); await idle(); await page.locator('#dlgX').click(); await page.evaluate(() => __timers.elapse(4000)); t.is('nach ihren 4 s ist sie auch dann weg', await h.shown(), 0);
      });
    }],
    ['Fenster kommt nach der Meldung', async t => {
      if (t.side === 'alt') return; await t.onDevice({}, async page => { const h = pathmonitorHandle(page), idle = () => page.evaluate(() => __idle()), still = async (what, windows) => { await idle(); t.is(`R-1.5 ${what}: dieselbe Meldung, zu treffen`, [await open(page), await h.shown(), await h.marked(), (await h.toast()).hit], [windows, 1, true, true]); };
        await h.net(false); await idle(); await h.mark(); await h.sheet(); await still('Fenster öffnet', ['dlg']); await page.evaluate(() => { pmSheet.replace(`<form method="dialog">${AD.dlgHead('Neuer Inhalt')}<div class="dlg-body"><p>${'Inhalt<br>'.repeat(60)}</p></div></form>`); }); await still('neuer Inhalt im Fenster', ['dlg']);
        await h.alert(); await still('Hinweisfenster darüber', ['dlg', 'msg']); await page.locator('#msg [data-x]').click(); await still('Hinweisfenster zu', ['dlg']);
        // Ziehen an der Meldung zieht das Fenster nicht mit
        const box = await page.locator('.ad-pathmonitor-toast').boundingBox(), x = box.x + box.width / 2, y = box.y + box.height / 2; await page.mouse.move(x, y); await page.mouse.down(); for (const d of [10, 30, 60, 90]) await page.mouse.move(x, y + Math.min(d, page.viewportSize().height - y - 2)); const pulled = await page.evaluate(() => document.documentElement.classList.contains('sheet-dragging')); await page.mouse.up(); await idle();
        t.is('Ziehen an der Meldung bewegt das Fenster nicht', [pulled, await open(page)], [false, ['dlg']]); if (await h.shown()) await h.close(); t.is('Antippen schließt sie', await h.shown(), 0);
      });
    }],
    // Größte Schrift, schmal geteilter Bildschirm, schmalstes iPhone, quer und hoch, ohne und mit der Karte ‚Neue Version‘
    ['Neben oder über den Schaltflächen', async t => {
      if (t.side === 'alt') return; for (const [name, viewport, size] of t.phone ? PHONES : PADS) await t.onDevice({ viewport }, async page => { const h = pathmonitorHandle(page), idle = () => page.evaluate(() => __idle()); await textGroesseSetzen(page, size); await idle();
        await h.net(false); await idle(); const a = await h.around(), text = JSON.stringify(a); t.ok(`${name}: ‚Ans Ende‘ ist zu sehen, sonst prüft der Fall nichts (${text})`, a.buttons); t.is(`R-1.5 ${name}: verdeckt nichts, ganz zu sehen, mindestens 200 px breit (${text})`, [a.overlaps, a.inside, a.width >= 200], [[false, false, false], true, true]);
        t.ok(`${name}: neben den Schaltflächen mindestens 10 px frei, sonst 10 px darüber (${text})`, a.beside >= 10 || a.aboveButtons === 10); const p = await h.toast(); t.is(`${name}: mittig, nichts abgeschnitten, zu treffen`, [p.offset <= 1, p.cut, p.hit], [true, false, true]);
        await h.close(); await h.card(); await h.net(true); await h.net(false); await idle(); const c = await h.around(), more = JSON.stringify(c); t.is(`R-10.10 ${name}: Karte ‚Neue Version‘ frei, die Meldung 10 px darüber (${more})`, [c.overlaps, c.aboveCard, c.cardBeside >= 10 || c.cardAbove === 10], [[false, false, false], 10, true]);
      });
    }],
    ['Service Worker', async t => {
      t.is('was die Bean ihn fragt und welche Antwort gilt', await t.page.evaluate(() => {
        const sw = navigator.serviceWorker, asked = [], out = []; if (!sw) return 'kein navigator.serviceWorker'; Object.defineProperty(sw, 'controller', { configurable: true, get: () => ({ postMessage: m => asked.push(m) }) });
        const say = data => { sw.dispatchEvent(new MessageEvent('message', { data })); return AD.pathmonitor.status; }, last = () => asked.at(-1);
        dispatchEvent(new Event('online')); const first = last().id; out.push([last().netz, AD.pathmonitor.status]);   // Safari meldet Netz: erst fragen
        out.push(['netz aus', say({ netz: 'aus', id: first })], ['netz an', say({ netz: 'an', id: first })], ['Fremdes', say(null), say({ anderes: 1 })]);
        dispatchEvent(new Event('offline')); out.push(['alte Antwort', say({ netz: 'an', id: first })]);              // Frage von vor der Meldung ‚offline‘
        dispatchEvent(new Event('online')); out.push(['noch keine Antwort', AD.pathmonitor.status, last().id - first], ['neue Antwort', say({ netz: 'an', id: last().id })], ['ohne Nummer', say({ netz: 'aus' }), say({ netz: 'an' })]);
        const n = asked.length; window.__timers.elapse(10000); out.push(['nach 10 s', asked.length - n, last().netz]); document.dispatchEvent(new Event('visibilitychange')); out.push(['Rückkehr in die App', asked.length - n]);
        Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); window.__timers.elapse(20000); out.push(['im Hintergrund', asked.length - n]); delete document.visibilityState; delete sw.controller;
        return out;
      }), [['pruefe', 'satisfied'], ['netz aus', 'unsatisfied'], ['netz an', 'satisfied'], ['Fremdes', 'satisfied', 'satisfied'], ['alte Antwort', 'unsatisfied'], ['noch keine Antwort', 'unsatisfied', 1], ['neue Antwort', 'satisfied'], ['ohne Nummer', 'unsatisfied', 'satisfied'], ['nach 10 s', 1, 'pruefe'], ['Rückkehr in die App', 2], ['im Hintergrund', 2]]);
      await clear(t);
    }, behaviour],
    // nicht mit offline: true, dann lädt WebKit auch keine Datei
    ['Start ohne Netz', async t => {
      await t.onDevice({}, async p => { await p.addInitScript(() => Object.defineProperty(navigator, 'onLine', { get: () => false })); await p.reload(); await p.waitForFunction(() => window.__katalog); await p.evaluate(() => window.__idle()); const h = pathmonitorHandle(p), { status, toasts, lines } = await h.state();
        t.is('R-1.5 gleich beim Start Meldung, Zeile in der Liste und Ansage', [status, toasts, lines.includes(`Liste: ${LINE}`), await h.said()], ['unsatisfied', [OFF], true, [`BODY: ${SAID.off}`]]); });
    }, behaviour],
    ['Schnittstelle', async t => {
      const html = await t.page.evaluate(() => { const seen = [], error = console.error, said = []; console.error = e => said.push(e.message); const m = AD.pathmonitor, bad = m.on('change', () => { throw new Error('Fehler der App'); }), off = m.on('change', e => seen.push(e)); m.on('gibtesnicht', () => {})(); m.on('change', 'keine Funktion')();
        const on = m.lineHtml(); dispatchEvent(new Event('offline')); const out = m.lineHtml(); off(); dispatchEvent(new Event('online')); bad(); console.error = error; return { on: on.replace(/<svg.*<\/svg>/, '‹svg›'), out: out.replace(/<svg.*<\/svg>/, '‹svg›'), seen, said, bean: document.body.dataset.adBean }; });
      t.is('lineHtml, on, abmelden, ein Fehler der App hält nichts auf', html, { on: `<div class="ad-pathmonitor-line" hidden>‹svg›${LINE}</div>`, out: `<div class="ad-pathmonitor-line">‹svg›${LINE}</div>`, seen: [{ status: 'unsatisfied' }], said: ['Fehler der App', 'Fehler der App'], bean: 'pathmonitor' }); await clear(t);
    }, behaviour],
  ],
  // Gewollte Unterschiede (Schritt 2.3): Die Meldung misst ‚Nach oben / Ans Ende‘ und liegt im Fenster
  changes: [
    ...wanted(INSIDE, { steps: ['Im Fenster'] }, ['html > body > dialog#dlg > div: Text ‚‘ statt ‚Du bist offline. Die App arbeitet weiter; alles bleibt auf diesem Gerät.‘', 'html > body > dialog#dlg > div: aria-atomic nichts statt ‚true‘', 'html > body > dialog#dlg > div: aria-live nichts statt ‚polite‘', 'html > body > dialog#dlg > div: class ‚ad-pathmonitor-toast‘ statt ‚live-region‘', 'html > body > dialog#dlg > div: data-ad-bean nichts statt ‚liveregion‘', 'html > body > dialog#dlg > div: data-eigene-geste ‚‘ statt nichts', 'html > body > dialog#dlg > div: popover ‚manual‘ statt nichts', 'html > body > dialog#dlg > div: overflow-x ‚visible‘ statt ‚hidden‘', 'html > body > dialog#dlg > div: overflow-y ‚visible‘ statt ‚hidden‘', 'html > body > dialog#dlg > div: position ‚fixed‘ statt ‚absolute‘', 'html > body > dialog#dlg > div: z-index ‚40‘ statt ‚auto‘', 'html > body > dialog#dlg > div: svg ist neu', 'html > body > dialog#dlg > div: div ist neu', 'html > body > dialog#dlg: div ist neu', 'html > body: div fehlt', 'VoiceOver: - text: Du bist offline. Die App arbeitet weiter; alles bleibt auf diesem Gerät. fehlt', 'VoiceOver: - text: Wieder online Du bist offline Die App arbeitet weiter; alles bleibt auf diesem Gerät. fehlt', 'VoiceOver: - text: Du bist offline Die App arbeitet weiter; alles bleibt auf diesem Gerät. Du bist offline. Die App arbeitet weiter; alles bleibt auf diesem Gerät. ist neu', 'VoiceOver: - text: Wieder online ist neu']),
    ...wanted(NARROWER, { browser: 'chromium', view: 'iPad', steps: ['Andere Größe'] }, ['html > body > div: Lage und Größe [461.5,1050.56,299,83.44] statt [459.5,1050.56,303,83.44]', 'html > body > div: style ‚--toast-lift: 0px; --toast-w: 299px; --toast-x: 611px‘ statt ‚--toast-lift: 0px; --toast-w: 303px; --toast-x: 611px‘', 'html > body > div > div: Lage und Größe [50,12,231,59.44] statt [50,12,235,59.44]', 'body > div > div > b: Lage und Größe [0,0,231,21.75] statt [0,0,235,21.75]', 'body > div > div > small: Lage und Größe [0,21.75,231,37.69] statt [0,21.75,235,37.69]']),
    ...wanted(NARROWER, { browser: 'chromium', view: 'iPad', steps: ['Größe zurück', 'Mit Backup-Kachel', 'Netz an', 'Netz aus', 'Noch einmal Netz aus', 'Sperrt nichts'] }, ['html > body > div: style ‚--toast-lift: 0px; --toast-w: 659px; --toast-x: 791px‘ statt ‚--toast-lift: 0px; --toast-w: 663px; --toast-x: 791px‘']),
    ...wanted(INSIDE, { browser: 'chromium', view: 'iPad', steps: ['Im Fenster'] }, ['html > body > dialog#dlg > div: Lage und Größe [236.59,699.41,394.83,64.59] statt [-1,781,1,1]', 'html > body > dialog#dlg > div: style ‚--toast-lift: 0px; --toast-w: 659px; --toast-x: 791px‘ statt nichts']),
    ...wanted(LARGE, { browser: 'chromium', view: 'iPad', steps: ['Schrift ax5'] }, ['html > body > div: Lage und Größe [578,672.7,526,101.3] statt [564.3,697.59,553.41,76.41]', 'html > body > div: style ‚--toast-lift: 0px; --toast-w: 526px; --toast-x: 841px‘ statt ‚--toast-lift: 0px; --toast-w: 562px; --toast-x: 841px‘', 'html > body > div > svg: Lage und Größe [18,35.77,29.75,29.75] statt [18,23.33,29.75,29.75]', 'html > body > div > div: Lage und Größe [57.75,12,450.25,77.3] statt [57.75,12,477.66,52.41]', 'body > div > div > b: Lage und Größe [0,0,450.25,27.52] statt [0,0,477.66,27.52]', 'body > div > div > small: Lage und Größe [0,27.52,450.25,49.78] statt [0,27.52,477.66,24.89]']),
    ...wanted(NARROWER, { browser: 'chromium', view: 'iPad', steps: ['Startliste bzw. ohne Seitenleiste'] }, ['html > body > div: style ‚--toast-lift: 0px; --toast-w: 1046px; --toast-x: 597px‘ statt ‚--toast-lift: 0px; --toast-w: 1050px; --toast-x: 597px‘']),
    ...wanted(NARROWER, { browser: 'chromium', view: 'iPad', steps: ['Über einem Hinweis'] }, ['html > body > div: style ‚--toast-lift: 74px; --toast-w: 659px; --toast-x: 791px‘ statt ‚--toast-lift: 74px; --toast-w: 663px; --toast-x: 791px‘']),
    ...wanted(NARROWER, { browser: 'chromium', view: 'iPhone', steps: ['Andere Größe'] }, ['html > body > div: style ‚--toast-lift: 0px; --toast-w: 664px; --toast-x: 406px‘ statt ‚--toast-lift: 0px; --toast-w: 668px; --toast-x: 406px‘']),
    ...wanted(NARROWER, { browser: 'chromium', view: 'iPhone', steps: ['Größe zurück', 'Netz an', 'Netz aus', 'Noch einmal Netz aus', 'Sperrt nichts'] }, ['html > body > div: style ‚--toast-lift: 0px; --toast-w: 254px; --toast-x: 201px‘ statt ‚--toast-lift: 0px; --toast-w: 258px; --toast-x: 201px‘']),
    ...wanted(NARROWER, { browser: 'chromium', view: 'iPhone', steps: ['Größe zurück', 'Netz aus', 'Noch einmal Netz aus', 'Sperrt nichts', 'Über einem Hinweis'] }, ['html > body > div > div: Lage und Größe [50,12,186,59.44] statt [50,12,190,59.44]', 'body > div > div > b: Lage und Größe [0,0,186,21.75] statt [0,0,190,21.75]', 'body > div > div > small: Lage und Größe [0,21.75,186,37.69] statt [0,21.75,190,37.69]']),
    ...wanted(NARROWER, { browser: 'chromium', view: 'iPhone', steps: ['Größe zurück', 'Netz aus', 'Noch einmal Netz aus', 'Sperrt nichts'] }, ['html > body > div: Lage und Größe [74,700.56,254,83.44] statt [72,700.56,258,83.44]']),
    ...wanted(INSIDE, { browser: 'chromium', view: 'iPhone', steps: ['Im Fenster'] }, ['html > body > dialog#dlg > div: Lage und Größe [53.91,690.56,254,83.44] statt [-1,791,1,1]', 'html > body > dialog#dlg > div: style ‚--toast-lift: 0px; --toast-w: 254px; --toast-x: 201px‘ statt nichts']),
    ...wanted(LARGE, { browser: 'chromium', view: 'iPhone', steps: ['Schrift ax5'] }, ['html > body > div: Lage und Größe [90,632.92,222,151.08] statt [72,657.81,258,126.19]', 'html > body > div: style ‚--toast-lift: 0px; --toast-w: 222px; --toast-x: 201px‘ statt ‚--toast-lift: 0px; --toast-w: 258px; --toast-x: 201px‘', 'html > body > div > svg: Lage und Größe [18,60.66,29.75,29.75] statt [18,48.22,29.75,29.75]', 'html > body > div > div: Lage und Größe [57.75,12,146.25,127.08] statt [57.75,12,182.25,102.19]', 'body > div > div > b: Lage und Größe [0,0,146.25,27.52] statt [0,0,182.25,27.52]', 'body > div > div > small: Lage und Größe [0,27.52,146.25,99.56] statt [0,27.52,182.25,74.67]']),
    ...wanted(NARROWER, { browser: 'chromium', view: 'iPhone', steps: ['Über einem Hinweis'] }, ['html > body > div: Lage und Größe [74,582.56,254,83.44] statt [72,582.56,258,83.44]', 'html > body > div: style ‚--toast-lift: 118px; --toast-w: 254px; --toast-x: 201px‘ statt ‚--toast-lift: 118px; --toast-w: 258px; --toast-x: 201px‘']),
    ...wanted(NARROWER, { browser: 'webkit', view: 'iPad', steps: ['Andere Größe'] }, ['html > body > div: Lage und Größe [459,1053,302,81] statt [458,1053,304,81]', 'html > body > div: style ‚--toast-lift: 0px; --toast-w: 302px; --toast-x: 610px‘ statt ‚--toast-lift: 0px; --toast-w: 304px; --toast-x: 610px‘', 'html > body > div > div: Lage und Größe [50,12,234,57] statt [50,12,236,57]', 'body > div > div > b: Lage und Größe [0,0,234,21] statt [0,0,236,21]', 'body > div > div > small: Lage und Größe [0,21,234,36] statt [0,21,236,36]']),
    ...wanted(NARROWER, { browser: 'webkit', view: 'iPad', steps: ['Größe zurück', 'Mit Backup-Kachel', 'Netz an', 'Netz aus', 'Noch einmal Netz aus', 'Sperrt nichts'] }, ['html > body > div: style ‚--toast-lift: 0px; --toast-w: 662px; --toast-x: 790px‘ statt ‚--toast-lift: 0px; --toast-w: 664px; --toast-x: 790px‘']),
    ...wanted(INSIDE, { browser: 'webkit', view: 'iPad', steps: ['Im Fenster'] }, ['html > body > dialog#dlg > div: Lage und Größe [235.5,701,394.83,63] statt [-1,781,1,1]', 'html > body > dialog#dlg > div: style ‚--toast-lift: 0px; --toast-w: 662px; --toast-x: 790px‘ statt nichts']),
    ...wanted(LARGE, { browser: 'webkit', view: 'iPad', steps: ['Schrift ax5'] }, ['html > body > div: Lage und Größe [577,675,528,99] statt [564.25,699,553.41,75]', 'html > body > div: style ‚--toast-lift: 0px; --toast-w: 528px; --toast-x: 841px‘ statt ‚--toast-lift: 0px; --toast-w: 562px; --toast-x: 841px‘', 'html > body > div > svg: Lage und Größe [18,34.63,29.75,29.75] statt [18,22.63,29.75,29.75]', 'html > body > div > div: Lage und Größe [57.75,12,452.25,75] statt [57.75,12,477.66,51]', 'body > div > div > b: Lage und Größe [0,0,452.25,27] statt [0,0,477.66,27]', 'body > div > div > small: Lage und Größe [0,27,452.25,48] statt [0,27,477.66,24]']),
    ...wanted(NARROWER, { browser: 'webkit', view: 'iPad', steps: ['Startliste bzw. ohne Seitenleiste'] }, ['html > body > div: style ‚--toast-lift: 0px; --toast-w: 1048px; --toast-x: 597px‘ statt ‚--toast-lift: 0px; --toast-w: 1050px; --toast-x: 597px‘']),
    ...wanted(NARROWER, { browser: 'webkit', view: 'iPad', steps: ['Über einem Hinweis'] }, ['html > body > div: style ‚--toast-lift: 74px; --toast-w: 662px; --toast-x: 790px‘ statt ‚--toast-lift: 74px; --toast-w: 664px; --toast-x: 790px‘']),
    ...wanted(NARROWER, { browser: 'webkit', view: 'iPhone', steps: ['Andere Größe'] }, ['html > body > div: style ‚--toast-lift: 0px; --toast-w: 666px; --toast-x: 406px‘ statt ‚--toast-lift: 0px; --toast-w: 668px; --toast-x: 406px‘']),
    ...wanted(NARROWER, { browser: 'webkit', view: 'iPhone', steps: ['Größe zurück', 'Netz an', 'Netz aus', 'Noch einmal Netz aus', 'Sperrt nichts'] }, ['html > body > div: style ‚--toast-lift: 0px; --toast-w: 256px; --toast-x: 201px‘ statt ‚--toast-lift: 0px; --toast-w: 258px; --toast-x: 201px‘']),
    ...wanted(NARROWER, { browser: 'webkit', view: 'iPhone', steps: ['Größe zurück', 'Netz aus', 'Noch einmal Netz aus', 'Sperrt nichts', 'Über einem Hinweis'] }, ['html > body > div > div: Lage und Größe [50,12,188,57] statt [50,12,190,57]', 'body > div > div > b: Lage und Größe [0,0,188,21] statt [0,0,190,21]', 'body > div > div > small: Lage und Größe [0,21,188,36] statt [0,21,190,36]']),
    ...wanted(NARROWER, { browser: 'webkit', view: 'iPhone', steps: ['Größe zurück', 'Netz aus', 'Noch einmal Netz aus', 'Sperrt nichts'] }, ['html > body > div: Lage und Größe [73,703,256,81] statt [72,703,258,81]']),
    ...wanted(INSIDE, { browser: 'webkit', view: 'iPhone', steps: ['Im Fenster'] }, ['html > body > dialog#dlg > div: Lage und Größe [52.91,693,256,81] statt [-1,791,1,1]', 'html > body > dialog#dlg > div: style ‚--toast-lift: 0px; --toast-w: 256px; --toast-x: 201px‘ statt nichts']),
    ...wanted(LARGE, { browser: 'webkit', view: 'iPhone', steps: ['Schrift ax5'] }, ['html > body > div: Lage und Größe [89,637,224,147] statt [72,661,258,123]', 'html > body > div: style ‚--toast-lift: 0px; --toast-w: 224px; --toast-x: 201px‘ statt ‚--toast-lift: 0px; --toast-w: 258px; --toast-x: 201px‘', 'html > body > div > svg: Lage und Größe [18,58.63,29.75,29.75] statt [18,46.63,29.75,29.75]', 'html > body > div > div: Lage und Größe [57.75,12,148.25,123] statt [57.75,12,182.25,99]', 'body > div > div > b: Lage und Größe [0,0,148.25,27] statt [0,0,182.25,27]', 'body > div > div > small: Lage und Größe [0,27,148.25,96] statt [0,27,182.25,72]']),
    ...wanted(NARROWER, { browser: 'webkit', view: 'iPhone', steps: ['Über einem Hinweis'] }, ['html > body > div: Lage und Größe [73,586,256,81] statt [72,586,258,81]', 'html > body > div: style ‚--toast-lift: 117px; --toast-w: 256px; --toast-x: 201px‘ statt ‚--toast-lift: 117px; --toast-w: 258px; --toast-x: 201px‘']),
    { picture: '#pmArea', why: NARROWER, view: 'iPad', steps: ['Andere Größe'] },
    { picture: '#pmArea', why: NARROWER, view: 'iPhone', steps: ['Größe zurück', 'Im Fenster', 'Netz aus', 'Noch einmal Netz aus', 'Sperrt nichts', 'Über einem Hinweis'] },
    { picture: '#pmArea', why: LARGE, steps: ['Schrift ax5'] },
  ],
  counterchecks: {
    // Meldung und Fenster (Schritt 2.3): liegt außerhalb · wechselt nicht mit · steht doppelt im Abbild · zieht das Fenster mit
    outside: { red: ['test', 'compare', 'picture'], file: 'beans/pathmonitor/bean.js', from: 'const host = msg.open ? msg : dlg.open ? dlg : root;', to: 'const host = root;', steps: ['Im Fenster', 'Im Fenster angetippt'] },
    staysInside: { red: ['test'], file: 'beans/pathmonitor/bean.js', from: "attributeFilter: ['open']", to: "attributeFilter: ['title']", steps: ['Fenster schließt vor der Meldung'] },
    behindLater: { red: ['test'], file: 'beans/pathmonitor/bean.js', from: 'windows.observe(root, {', to: 'if (dlg.open) windows.observe(root, {', steps: ['Fenster kommt nach der Meldung'] },
    lostContent: { red: ['test'], file: 'beans/pathmonitor/bean.js', from: 'windows.observe(root, { childList: true, ', to: 'windows.observe(root, { ', steps: ['Fenster kommt nach der Meldung'] },
    twiceInGhost: { red: ['test'], file: 'beans/pathmonitor/bean.css', from: '.ad-pathmonitor-toast[popover]:not(:popover-open) { display: none; }', to: '', steps: ['Fenster schließt vor der Meldung'] },
    pullsSheet: { red: ['test'], file: 'beans/pathmonitor/bean.js', from: "t.toggleAttribute('data-eigene-geste', host !== root);", to: '', steps: ['Fenster kommt nach der Meldung'] },
    // Schaltflächen: nicht gemessen · auch ohne Platz daneben · darüber, aber nicht hoch genug · die Karte ‚Neue Version‘ steht auf ihnen
    notMeasured: { red: ['test'], file: 'base/floatingnotice.js', from: '2 * Math.round((buttons?.width || 0) + 28)', to: '144', steps: ['Neben oder über den Schaltflächen'] },
    alwaysBeside: { red: ['test'], file: 'base/floatingnotice.js', from: ' && free - margin >= 200;', to: ';', steps: ['Neben oder über den Schaltflächen'] },
    onButtons: { red: ['test'], file: 'base/floatingnotice.js', from: 'above(beside ? null : buttons, 10), ', to: '', steps: ['Neben oder über den Schaltflächen'] },
    cardOnButtons: { red: ['test'], file: 'base/floatingnotice.js', from: 'const beside = stays ? !phone && free - margin >= 300 * (buttons?.width || 44) / 44 :', to: 'const beside = stays ? true :', steps: ['Neben oder über den Schaltflächen'] },
    rule: { red: ['test'], both: true, file: 'beans/pathmonitor/bean.js', from: 'toastTimer = setTimeout(close, 4000);', to: 'toastTimer = setTimeout(close, 3500);', steps: ['Netz aus', 'Nach 4 s weg'] },
    behaviour: { red: ['test', 'compare', 'picture'], file: 'beans/pathmonitor/bean.js', from: 'l.hidden = !offline();', to: 'l.hidden = true;', steps: ['Netz aus'] },
    structure: { red: ['compare'], file: 'beans/pathmonitor/bean.js', from: "t.className = 'ad-pathmonitor-toast';", to: "t.className = 'ad-pathmonitor-toast'; t.title = 'x';", steps: ['Startliste'] },
    appearance: { red: ['picture'], file: 'beans/pathmonitor/bean.css', from: 'box-shadow: var(--shadow-1); width: max-content;', to: 'width: max-content;', steps: ['Startliste'] },
  },
};
