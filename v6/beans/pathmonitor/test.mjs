// Prüfungen der Bean pathmonitor (Zentralkern-Architektur 7.2 und 15, APD-149). Aufruf: node tests/bean.mjs pathmonitor. Der Fall Y-41 (APD-136) stammt aus tests/katalog.mjs.
// Anderswo geprüft: Start ohne Netz aus dem Speicher, andere Adresse, hängendes Netz (R-1.5) mit echtem Service Worker in tests/offline.mjs; R-1.13 Steckbrief gegen Code in tests/beans.mjs; die übrigen Namen und Rollen (R-1.8) in den Beans selbst. Nur am Gerät: Flugmodus.
import { pathmonitorHandle } from './handle.mjs';

const behaviour = { dark: false };
const LINE = 'Offline – alles bleibt auf diesem Gerät', OFF = 'Du bist offline Die App arbeitet weiter; alles bleibt auf diesem Gerät.', ON = 'Wieder online';
const SAID = { off: 'Du bist offline. Die App arbeitet weiter; alles bleibt auf diesem Gerät.', on: 'Wieder online' };
const offline = (toasts, where) => ({ status: 'unsatisfied', toasts, lines: where.map(w => `${w}: ${LINE}`) }), online = toasts => ({ status: 'satisfied', toasts, lines: [] });
const here = t => t.phone ? ['Seite'] : ['Liste', 'Seite'];
// Meldung: mittig im freien Bereich, ganz zu sehen, verdeckt nichts, obenauf
const place = async (t, h, size) => {
  const p = await h.toast(), text = JSON.stringify(p); t.ok(`R-1.5 mittig im freien Bereich, ganz zu sehen (${text})`, p.offset <= 1 && p.left >= 0 && p.right >= 0 && p.top >= 0 && p.bottom >= 27.5);
  // Alter Fehler: Bei größter Schrift und im schmalen geteilten Bildschirm liegt der Rand der Karte 1 bis 5 px auf ‚Ans Ende‘ (Stand-Datei Gruppe E), dort nur alt gegen neu
  if (!size) t.is(`verdeckt weder ‚Nach oben / Ans Ende‘ noch Kachel, Zeile oder Hinweis (${text})`, p.overlaps, 0);
  t.is(`nichts abgeschnitten, obenauf, ohne role (${text})`, [p.cut, p.front, p.role], [false, true, null]);
  if (!size) t.is('weiße Karte, Icon grau, 22 px', [p.background, p.iconGrey, p.icon], [t.theme === 'dark' ? 'rgb(36, 36, 38)' : 'rgb(255, 255, 255)', true, [22, 22]]); return p;
};
// Beim Verlassen der Vorführung stellt der Katalog selbst wieder ‚online‘, deshalb vorher auf eine andere Seite
const list = t => t.page.evaluate(() => AD.splitview.show('primary')), page = (t, id = 'pathmonitor') => t.page.evaluate(id => AD.splitview.show('secondary', () => window.__katalog.showBean(id)), id);
const clear = async t => { const h = pathmonitorHandle(t.page); if ((await h.state()).status !== 'satisfied') await h.net(true); if ((await h.state()).toasts.length) await h.close(); await t.settle(); await t.events(); };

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
    ['Über einem Hinweis', async t => { const h = pathmonitorHandle(t.page); await t.page.evaluate(() => { const e = document.createElement('div'); e.id = 'pmCard'; e.setAttribute('role', 'region'); e.setAttribute('aria-label', 'Neue Version'); document.body.append(e); window.pmCard = AD.createNotice(e, { style: 'floating', message: 'Neue Version', closable: true, buttons: [{ id: 'x', label: 'Neu laden', primary: true }] }); }); await h.net(false); await t.settle(); await place(t, h); }],
    ['Hinweis weg', async t => { await t.page.evaluate(() => { pmCard.remove(); }); await clear(t); }],
    ['Tastatur offen', async t => { const h = pathmonitorHandle(t.page); await h.net(false); await t.settle(); const before = await h.toast(); await t.page.evaluate(() => document.documentElement.style.setProperty('--vv-bottom', '300px')); await t.settle(); const p = await h.toast(); t.is(`R-1.5 über der Tastatur (${JSON.stringify(p)})`, p.bottom >= 328 && p.bottom > before.bottom, true); await t.page.evaluate(() => document.documentElement.style.removeProperty('--vv-bottom')); await clear(t); }, behaviour],
    ['Im Fenster', async t => {
      const h = pathmonitorHandle(t.page); await t.page.evaluate(() => { AD.presentation.present('sheet', `<form method="dialog">${AD.dlgHead('Fenster')}<div class="dlg-body"><input aria-label="Titel"><p>${'Inhalt<br>'.repeat(60)}</p></div></form>`, {}); }); await t.settle(); await h.net(false); await t.settle(); await place(t, h); t.ok('R-1.8 im Fenster angesagt', (await h.said()).includes(`dlg: ${SAID.off}`));
    }],
    // Alter Fehler: Antippen schließt die Meldung über einem Fenster nicht, der Finger trifft das Fenster darunter (Stand-Datei Gruppe E)
    ['Im Fenster nach 4 s weg', async t => { const h = pathmonitorHandle(t.page); await t.elapse(4000); t.is('R-1.5 nur die Meldung schließt', [(await h.state()).toasts, await t.page.locator('#dlg[open]').count()], [[], 1]); await t.page.locator('#dlgX').click(); await t.settle(); await clear(t); }],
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
  counterchecks: {
    rule: { red: ['test'], both: true, file: 'beans/pathmonitor/bean.js', from: 'toastTimer = setTimeout(close, 4000);', to: 'toastTimer = setTimeout(close, 3500);', steps: ['Netz aus', 'Nach 4 s weg'] },
    behaviour: { red: ['test', 'compare', 'picture'], file: 'beans/pathmonitor/bean.js', from: 'l.hidden = !offline();', to: 'l.hidden = true;', steps: ['Netz aus'] },
    structure: { red: ['compare'], file: 'beans/pathmonitor/bean.js', from: "t.className = 'ad-pathmonitor-toast';", to: "t.className = 'ad-pathmonitor-toast'; t.title = 'x';", steps: ['Startliste'] },
    appearance: { red: ['picture'], file: 'beans/pathmonitor/bean.css', from: 'box-shadow: var(--shadow-1); width: max-content;', to: 'width: max-content;', steps: ['Startliste'] },
  },
};
