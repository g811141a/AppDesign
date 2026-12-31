// Prüfungen der Bean largecontentviewer (Zentralkern-Architektur 7.2 und 15, APD-149). Aufruf: node tests/bean.mjs largecontentviewer. Die Fälle L-1 bis L-9 (APD-104) stammen aus tests/ablauf.mjs (checkGrossanzeige), Y-43 aus tests/katalog.mjs.
// Anderswo geprüft: R-1.10 Größe der Leisten navigationbar, sheet; R-1.13 tests/beans.mjs. createLargecontentviewer ist nicht öffentlich, darum nur die eine Bean der Seite mit der Voreinstellung von items. ‚Keine Lupe‘ ist nur am Gerät zu sehen.
import { longpressHandle } from '../longpress/handle.mjs';
import { largecontentviewerHandle } from './handle.mjs';

const behaviour = { dark: false };
const X = '#dlgX', OK = '#dlgOk';
const sheetOpen = page => page.locator('dialog[open]').count();
const open = async t => { if (!await sheetOpen(t.page)) await t.page.locator('#bkLcFenster').evaluate(b => b.click()); await t.settle(); };
// Die Vorführung schreibt current alle 50 ms ins Protokoll, diese Uhr läuft nur mit elapse
const events = async t => { await t.elapse(60); return t.events(); };
const shown = (t, l, host) => {
  t.ok(`APD-104/L-5 in der Mitte, ganz im Bild (${JSON.stringify([l.x, l.y, l.margin])})`, l.x <= 2 && l.y <= 2 && l.margin >= 11 && l.whole); t.ok(`APD-104/L-5 großes Zeichen (${l.icon} px), Schrift ab AX1 (${l.font} px)`, l.icon >= 50 && l.font >= 27.5);
  t.is('nur zu sehen, im offenen Fenster', [l.hidden, l.host, l.events], ['true', host, 'none']);
};
const release = async (t, h) => { await h.away(); await h.up(); await t.settle(); };

export default {
  objects: () => ({ largecontentviewer: AD.largecontentviewer }),
  steps: [
    ['Unter AX1 (L-1, L-2)', async t => {
      const h = largecontentviewerHandle(t.page); await t.textSize('xxxl'); await open(t); await h.down(X); await t.settle(); t.is('APD-104/L-1, APD-136/Y-43 langes Drücken zeigt nichts', [await h.isOpen(), await h.current()], [false, null]); await h.up(); await t.settle(); t.is('APD-104/L-1 und wirkt wie Antippen', await sheetOpen(t.page), 0);
    }, behaviour],
    ['Fenster mit AX1', async t => { await t.textSize('ax1'); await open(t); await events(t); t.is('noch nichts', await largecontentviewerHandle(t.page).current(), null); }],
    ['Gehalten', async t => { const h = largecontentviewerHandle(t.page); await h.down(X); await t.settle(); t.is('APD-104/L-5, APD-136/Y-43 Zeichen und Name', [await h.text(), await h.current(), await h.marked(), await events(t)], ['Abbrechen', 'Abbrechen', ['Abbrechen'], ['current · Abbrechen']]); shown(t, await h.layout(), 'DIALOG'); }],
    ['Zu ‚Fertig‘ geglitten', async t => { const h = largecontentviewerHandle(t.page); await h.glide(OK); await t.settle(); t.is('APD-104/L-7 die Anzeige wechselt', [await h.text(), await h.current(), await h.marked()], ['Fertig', 'Fertig', ['Fertig']]); shown(t, await h.layout(), 'DIALOG'); }],
    ['Daneben geglitten', async t => { const h = largecontentviewerHandle(t.page); await h.away(); await t.settle(); t.is('APD-104/L-7 zeigt die letzte weiter', await h.text(), 'Fertig'); }],
    ['Daneben losgelassen', async t => { const h = largecontentviewerHandle(t.page); await h.up(); await t.settle(); t.is('APD-104/L-9 schließt nur', [await h.isOpen(), await h.current(), await h.marked(), await sheetOpen(t.page)], [false, null, [], 1]); }],
    ['Kurz angetippt (L-3, L-4)', async t => {
      const h = largecontentviewerHandle(t.page); t.is('APD-104/L-4 nach 0,3 s noch nichts', await t.page.locator(X).evaluate(async b => { const send = type => b.dispatchEvent(new PointerEvent(type, { pointerId: 41, pointerType: 'touch', isPrimary: true, clientX: b.getBoundingClientRect().x + 9, clientY: b.getBoundingClientRect().y + 9, bubbles: true, cancelable: true })); const began = performance.now(); let at = null; const o = new MutationObserver(() => { if (AD.largecontentviewer.current) at ??= performance.now() - began; }); o.observe(document, { subtree: true, childList: true, attributes: true });
        send('pointerdown'); await new Promise(r => setTimeout(r, 800)); send('pointercancel'); o.disconnect(); return at >= 590; }), true);
      await t.settle(); t.is('pointercancel schließt, ohne auszulösen', [await h.isOpen(), await sheetOpen(t.page)], [false, 1]);
      await t.events(); await t.page.locator(X).click(); await t.settle(); t.is('APD-104/L-3 löst einmal aus, ohne Anzeige', [await sheetOpen(t.page), (await events(t)).filter(e => e.startsWith('Fenster')).length], [0, 1]);
    }, behaviour],
    ['Vorher gewandert (L-6)', async t => {   // nachgebildet: Mit der Maus zöge es das Fenster
      await open(t); t.is('APD-104/L-6 über 10 px vor 0,6 s: nichts', await t.page.locator(X).evaluate(async b => { const r = b.getBoundingClientRect(), send = (type, dx) => b.dispatchEvent(new PointerEvent(type, { pointerId: 42, pointerType: 'touch', isPrimary: true, clientX: r.x + 9 + dx, clientY: r.y + 9, bubbles: true, cancelable: true })); send('pointerdown', 0); send('pointermove', 14); await new Promise(r => setTimeout(r, 750)); const c = AD.largecontentviewer.current; send('pointerup', 14); return c; }), null); await t.settle();
      const h = largecontentviewerHandle(t.page); await h.down(X); await t.page.evaluate(() => { document.querySelector('.dlg-body').dispatchEvent(new Event('scroll')); }); await t.settle(); t.is('vorher gerollt: nichts', await h.isOpen(), false); await release(t, h);
    }, behaviour],
    ['Das Fenster folgt dem Finger', async t => {   // 9 px: weit genug zum Ziehen (8 px), nah genug für langes Drücken (10 px)
      await open(t); const f = longpressHandle(t.page, X), current = () => largecontentviewerHandle(t.page).current(); await f.down(); await f.move(0, 9); await t.settle(); const during = [await t.page.locator('#dlg').evaluate(d => getComputedStyle(d).translate), await current()]; await f.cancel(); await t.settle();
      await f.down(); await t.settle(); t.is('APD-104 beim Ziehen nichts, danach wieder', [...during, await current()], ['0px 9px', null, 'Abbrechen']); await f.cancel(); await t.settle(); await events(t);
    }, behaviour],
    ['Esc (Y-43)', async t => {
      const h = largecontentviewerHandle(t.page); await open(t); await h.down(X); await t.settle(); t.is('offen', await h.isOpen(), true); await t.page.keyboard.press('Escape'); t.is('APD-136/Y-43 schließt nur die Anzeige', [await h.isOpen(), await h.current(), await sheetOpen(t.page)], [false, null, 1]); await h.up(); await t.settle(); t.is('auch das Loslassen danach löst nichts aus', await sheetOpen(t.page), 1);
    }, behaviour],
    ['Über ‚Fertig‘ losgelassen (L-8)', async t => { const h = largecontentviewerHandle(t.page); await t.settle(); await h.down(X); await t.settle(); await h.glide(OK); await t.events(); await h.up(); await t.settle(); t.is('APD-104/L-8 löst genau diese Schaltfläche einmal aus', [await h.isOpen(), await sheetOpen(t.page), (await events(t)).filter(e => e.startsWith('Fenster')).length], [false, 0, 1]); }, behaviour],
    ['Die Seite rollt nicht mit', async t => {
      await open(t); const h = largecontentviewerHandle(t.page), swipe = () => t.page.locator(X).evaluate(b => { const e = new Event('touchmove', { bubbles: true, cancelable: true }), m = new Event('contextmenu', { bubbles: true, cancelable: true }); b.dispatchEvent(e); b.dispatchEvent(m); return [e.defaultPrevented, m.defaultPrevented]; });
      const before = await swipe(); await h.down(X); await t.settle(); t.is('[Wischen, Menü des Browsers] vorher und bei offener Anzeige gesperrt', [before[1], await swipe()], [true, [true, true]]); await release(t, h);
    }, behaviour],
    ['Drehen schließt', async t => { const h = largecontentviewerHandle(t.page), s = t.page.viewportSize(); await h.down(X); await t.settle(); await t.resize(s.height, s.width); t.is('zu', [await h.isOpen(), await sheetOpen(t.page)], [false, 1]); await release(t, h); }, behaviour],
    ['Gedreht gehalten', async t => { const h = largecontentviewerHandle(t.page); await h.down(X); await t.settle(); shown(t, await h.layout(), 'DIALOG'); }, behaviour],
    ['Zurückgedreht', async t => { const h = largecontentviewerHandle(t.page), s = t.page.viewportSize(); await release(t, h); await t.resize(s.height, s.width); await t.page.locator(X).evaluate(b => b.click()); await t.settle(); t.is('Fenster zu', await sheetOpen(t.page), 0); }, behaviour],
    // alle Leisten; jede Schaltfläche daneben losgelassen, damit sie nichts auslöst
    ['Jede Leiste', async t => {
      const h = largecontentviewerHandle(t.page); const check = async (target, name) => { await h.down(target); await t.settle(); t.is(`‚${name}‘`, [await h.current(), await h.isOpen() && (await h.layout()).host], [name, 'BODY']); await release(t, h); };
      await t.page.evaluate(() => AD.scrollview.to(300)); await t.settle(); for (const [target, name] of [...t.phone ? [['#back', 'AD-Beans']] : [['#sideMore', 'Mehr'], ['#sideHide', 'Seitenleiste ausblenden']], ['.ad-scrollview-buttons button >> visible=true', 'Ans Ende']]) await check(target, name);
      await t.page.evaluate(() => { const n = document.createElement('div'); n.className = 'bbar'; n.id = 'ownBar'; n.innerHTML = '<button type="button">Unten</button>'; document.body.append(n); }); await t.settle(); await check('#ownBar button', 'Unten');
      await h.down('#bkLcFenster'); await t.settle(); t.is('eine Zeile im Inhalt nicht', await h.isOpen(), false); await release(t, h); await t.page.evaluate(() => { document.querySelector('#ownBar').remove(); AD.scrollview.to(0); });
    }, behaviour],
    // Nachgebildeter Finger auf einer eigenen Schaltfläche: So kommt nur der Klick der Großanzeige, und der Klick danach ist einzeln zu prüfen. Alles ab dem Loslassen läuft in einem Zug, 400 ms Sperre sind auch unter Last genug
    ['Klicksperre lässt nur den eigenen Klick durch', async t => {
      await t.page.evaluate(() => { for (const h of [...AD.presentation.stack].reverse()) AD.presentation.dismiss(h); }); await t.settle(); t.is('APD-108 [gezeigt, ausgelöst, Klick danach gesperrt, der nächste wieder frei]', await t.page.evaluate(async () => {
        const bar = document.createElement('div'); bar.className = 'bbar'; bar.id = 'ownBar'; bar.innerHTML = '<button type="button">Unten</button>'; document.body.append(bar); await __idle();
        const b = bar.firstChild, h = AD.highlight, r = b.getBoundingClientRect(), out = {}; let count = 0; b.addEventListener('click', () => { count++; });
        const send = type => b.dispatchEvent(new PointerEvent(type, { pointerId: 49, pointerType: 'touch', isPrimary: true, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2, bubbles: true, cancelable: true })), tap = () => { const e = new MouseEvent('click', { bubbles: true, cancelable: true }); b.dispatchEvent(e); return e.defaultPrevented; };
        const run = async (name, before) => { count = 0; send('pointerdown'); before?.(); await __idle(); const shown = AD.largecontentviewer.current === b; send('pointerup'); out[name] = [shown, count, tap(), tap()]; };
        await run('losgelassen'); await run('vorher abgebrochen', () => h.cancel());
        const lock = h.clickLock(), took = [], take = () => took.push(lock.take()); lock.begin(); b.addEventListener('click', take); await run('Wischen gesperrt'); b.removeEventListener('click', take); out.lock = took; lock.release();
        // der Klick selbst wirft einen Fehler: Danach gilt die Sperre wieder. WebKit nennt hier keinen Text, darum gezählt statt verglichen
        out.errors = 0; const quiet = e => { out.errors++; e.preventDefault(); }; addEventListener('error', quiet); b.click = () => { throw new Error('ownFault'); }; await run('Fehler im Klick'); delete b.click; removeEventListener('error', quiet);
        bar.remove(); await __idle(); return out;
      }), { losgelassen: [true, 1, true, false], 'vorher abgebrochen': [true, 1, true, false], 'Wischen gesperrt': [true, 1, true, false], lock: [false, true], errors: 1, 'Fehler im Klick': [true, 0, true, false] }); await events(t);
    }, behaviour],
    ['Ohne Zeichen, langer Name, gesperrt', async t => {
      const h = largecontentviewerHandle(t.page); await t.page.evaluate(() => { const b = document.createElement('button'); b.type = 'button'; b.id = 'ownText'; b.disabled = false; b.textContent = 'Donaudampfschifffahrtsgesellschaft <b>'; b.onclick = () => protokoll('ausgelöst'); document.querySelector('#bar .ad-navigationbar-trailing').append(b); }); await t.settle(); await h.down('#ownText'); await t.settle(); const l = await h.layout();
      t.is('nur der Name, als Text', [await h.text(), l.icon], ['Donaudampfschifffahrtsgesellschaft <b>', 0]); t.ok('bricht um, ganz im Bild', l.margin >= 11 && l.whole); await t.events(); await t.page.evaluate(() => { document.querySelector('#ownText').disabled = true; }); await h.up(); await t.settle(); t.is('gesperrt: löst nichts aus', (await t.events()).includes('ausgelöst'), false); await t.page.evaluate(() => document.querySelector('#ownText').remove());
    }, behaviour],
    ['AX5 gehalten', async t => { await t.textSize('ax5'); await open(t); const h = largecontentviewerHandle(t.page); await h.down(X); await t.settle(); const l = await h.layout(); shown(t, l, 'DIALOG'); t.ok(`wächst mit der Textgröße (${l.font} px)`, l.font >= 50); }],
    ['AX5 losgelassen', async t => { const h = largecontentviewerHandle(t.page); await h.up(); await t.settle(); t.is('APD-104/L-8 löst aus', [await h.isOpen(), await sheetOpen(t.page)], [false, 0]); }],
    ['Schrift zurück', async t => { await t.textSize(null); }, behaviour],
  ],
  counterchecks: {
    rule: { red: ['test'], both: true, file: 'beans/largecontentviewer/bean.js', from: "if (press.open) verbrauchen(e); hide(); clickLockUntil = performance.now() + 400;", to: 'if (press.open) verbrauchen(e); hide(); clickLockUntil = 0;', steps: ['Fenster mit AX1', 'Esc (Y-43)'] },
    behaviour: { red: ['test', 'compare', 'picture'], file: 'beans/largecontentviewer/bean.js', from: 'if (k && k !== press.button) show(k);', to: '', steps: ['Fenster mit AX1', 'Gehalten', 'geglitten'] },
    dragged: { red: ['test'], file: 'beans/largecontentviewer/bean.js', from: "gesture.active('column', 'window') || ", to: '', steps: ['Fenster mit AX1', 'Das Fenster folgt'] },
    passed: { red: ['test'], file: 'beans/highlight/bean.js', from: ' && !clickPass.active)', to: ')', steps: ['Fenster mit AX1', 'Klicksperre'] },
    passedOwn: { red: ['test'], file: 'beans/largecontentviewer/bean.js', from: 'if (clickPass.active || performance', to: 'if (performance', steps: ['Fenster mit AX1', 'Klicksperre'] },
    passStuck: { red: ['test'], file: 'beans/highlight/bean.js', from: 'finally { clickPassing = false; }', to: 'finally { }', steps: ['Fenster mit AX1', 'Klicksperre'] },
    passThrown: { red: ['test'], file: 'beans/highlight/bean.js', from: 'try { highlight.click(element); } finally { clickPassing = false; }', to: 'highlight.click(element); clickPassing = false;', steps: ['Fenster mit AX1', 'Klicksperre'] },   // nach einem Fehler im Klick
    passPlain: { red: ['test'], file: 'beans/highlight/bean.js', from: 'highlight.click(element);', to: 'element.click();', steps: ['Fenster mit AX1', 'Klicksperre'] },   // clickLock hielte ihn auf
    structure: { red: ['compare'], file: 'beans/largecontentviewer/bean.js', from: "view.className = 'ad-largecontentviewer';", to: "view.className = 'ad-largecontentviewer x';", steps: ['Fenster mit AX1', 'Gehalten'] },
    appearance: { red: ['picture'], file: 'beans/largecontentviewer/bean.css', from: 'text-align: center; color: var(--ink);', to: 'text-align: center; color: var(--danger);', steps: ['Fenster mit AX1', 'Gehalten'] },
  },
};
