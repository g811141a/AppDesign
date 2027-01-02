// Prüfungen der Bean longpress (Zentralkern-Architektur 7.2 und 15, APD-149). Aufruf: node tests/bean.mjs longpress. Die Fälle APD-135/T-5 und T-6 und Y-8 stammen aus tests/katalog.mjs, L-1 bis L-4 (APD-76) und B-5 bis B-8 (APD-105) aus tests/ablauf.mjs.
// Anderswo geprüft: Kontextmenü menu, Rückmeldung beim Berühren highlight (R-3.6), Entfernen eines Smileys emojibar, R-1.15 Safari-Modell in tests/ablauf.mjs. Nur am Gerät: die Smiley-Leiste mit dem Finger ziehen.
import { checkAnheben, checkLangDruecken } from '../../../tests/ablauf.mjs';
import { longpressHandle } from './handle.mjs';

const behaviour = { dark: false };
const FIRST = '#bkLp1', SECOND = '#bkLp2', THIRD = '#bkLp3', SLOW = '#ownSlow', SMILEY = '#ownSmiley';
const near = (a, b, d) => Math.abs(a - b) <= d;
const show = async (t, target) => { const h = longpressHandle(t.page, target); await h.show(); await t.settle(); return h; };
const menus = page => page.locator('.menu').count();
const lifts = seen => seen.filter(e => !e.startsWith('Stapel'));
// Angehoben bleibt ein Element nur, bis die Frist abläuft. Für das Bild bekommt sie hier 5 s, die laufen nur mit elapse()
// Kachel wie in der Seitenleiste: In der Karte .ilist schneidet der Rand den Schatten ab
const extra = () => {
  const box = document.createElement('div'); box.id = 'ownBox'; box.innerHTML = `<div style="padding: 0 16px 16px"><button type="button" class="side-row" id="ownSlow" style="background: var(--card)"><span class="t"><b>Lange Frist</b><small>5 s</small></span></button></div><div class="bk-sc">${AD.segmentedcontrol.html(['😀', '🎉', '☕️'].map((s, i) => `<button type="button" ${i === 1 ? 'id="ownSmiley" ' : ''}data-value="${i}">${s}</button>`).join(''), { id: 'ownStrip' })}</div>`;
  document.querySelector('#bkProbe').append(box); for (const id of ['ownSlow', 'ownSmiley']) { const l = AD.createLongpress(box.querySelector(`#${id}`), { minimumPressDuration: 5000 }); l.on('longpress', ({ element }) => protokoll('longpress', element.id)); l.on('tap', ({ element }) => protokoll('tap', element.id)); }
};

export default {
  steps: [
    ['Eigene Elemente', async t => { await t.page.evaluate(extra); }],
    ['Angehoben', async t => { const h = await show(t, SLOW); await h.down(); await t.settle(); const l = await h.look(); t.is('R-3.5 wächst, wirft Schatten, bleibt kräftig', [l.lifted, l.scale, l.shadow, l.opacity, l.circle], [true, 1.03, true, '1', null]); }],
    ['Weggezogen', async t => { const h = longpressHandle(t.page, SLOW); await h.move(11, 0); await t.settle(); const l = await h.look(); t.is('senkt sich', [l.lifted, l.scale], [false, 1]); await t.events(); await t.elapse(6000); t.is('auch später keine Aktion', await t.events(), []); await h.up(); }],
    ['Smiley angehoben', async t => {
      const h = await show(t, SMILEY); await h.down(); await t.settle(); const { circle: c, ...l } = await h.look(); t.is('das Zeichen in der Kapsel bleibt stehen', [l.lifted, l.scale], [true, 1]);
      t.is('APD-106/H-4 heller Kreis mit Schatten über der Leiste, größer', [c.text, c.scale, c.shadow, c.colour, c.round], ['🎉', 1.3, true, 'rgb(255, 255, 255)', '50%']); t.ok(`mittig über dem Smiley, mindestens 44 px (${c.offset}, ${c.size})`, c.offset <= 1 && c.size >= 44); t.is('nur zu sehen, fängt nichts ab', [c.hidden, c.events, c.host], ['true', 'none', 'BODY']);
    }],
    ['Smiley: Leiste rollt', async t => { const h = longpressHandle(t.page, SMILEY); await t.page.locator('#ownStrip').evaluate(s => { s.dispatchEvent(new Event('scroll')); }); await t.settle(); const l = await h.look(); t.is('R-3.5 abgebrochen, der Kreis ist weg', [l.lifted, l.circle, await t.page.locator('.lift-layer').count()], [false, null, 0]); await t.events(); await t.elapse(6000); t.is('keine Aktion', await t.events(), []); await h.up(); }],
    ['Smiley im Fenster', async t => {
      await t.page.evaluate(() => { const html = AD.segmentedcontrol.html('<button type="button" id="ownInside" data-value="a">😀</button>'); AD.presentation.present('sheet', `<form method="dialog">${AD.dlgHead('Smileys')}<div class="dlg-body">${html}</div></form>`, {}); AD.createLongpress(document.querySelector('#ownInside'), { minimumPressDuration: 5000 }); }); await t.settle();
      const h = longpressHandle(t.page, '#ownInside'); await h.down(); await t.settle(); const c = (await h.look()).circle; t.is('APD-107/S-7 im offenen Fenster, nicht dahinter', c.host, 'DIALOG'); t.ok('mittig', c.offset <= 1); await h.cancel(); await t.settle(); t.is('pointercancel senkt', (await h.look()).lifted, false); await t.page.locator('#dlgX').click(); await t.settle();
    }, behaviour],
    ['Bewegung reduzieren (APD-135/T-6)', async t => {
      await t.page.emulateMedia({ reducedMotion: 'reduce' }); const h = await show(t, SLOW); await h.down(); await t.settle(); const l = await h.look(); t.is('APD-135/T-6 nur Schatten', [l.lifted, l.scale, l.shadow], [true, 1, true]); await h.up(); const s = await show(t, SMILEY); await s.down(); await t.settle(); t.is('APD-135/T-6 Kreis ohne Wachsen', (await s.look()).circle.scale, 1); await s.up(); await t.page.emulateMedia({ reducedMotion: null }); await t.settle();
    }, behaviour],
    ['Frist', async t => {
      const h = await show(t, SLOW); await t.events(); await h.down(); await t.settle(); await t.elapse(4900); t.is('kurz vorher nichts', [await t.events(), (await h.look()).lifted], [[], true]); await t.elapse(200); t.is('dann einmal, wieder gesenkt', [await t.events(), (await h.look()).lifted], [['longpress · ownSlow'], false]);
      await h.up(); await h.click(); t.is('APD-105/B-6 das Loslassen ist kein Antippen', await t.events(), []); await h.down(); await h.up(); await h.click(); t.is('kurz angetippt', await t.events(), ['tap · ownSlow']);
    }, behaviour],
    ['Kontextmenü', async t => { const h = await show(t, FIRST); await t.events(); await h.down(); await t.settle(); t.is('APD-135/T-5 nach 0,6 s', [await menus(t.page), (await h.look()).lifted, lifts(await t.events())], [1, false, ['longpress · Kachel 1']]); }],
    ['Kontextmenü nach dem Loslassen', async t => { const h = longpressHandle(t.page, FIRST); await h.up(); await h.click(); await t.settle(); t.is('bleibt offen, kein Antippen', [await menus(t.page), await t.events()], [1, []]); }],
    ['Punkt gewählt', async t => { await t.page.locator('.menu .mi').evaluate(b => b.click()); await t.settle(); t.is('APD-136/Y-8 Menü zu, Kachel frei', [await menus(t.page), lifts(await t.events()), await t.page.locator(FIRST).evaluate(e => e.classList.contains('on'))], [0, ['Menüpunkt gewählt'], false]); }],
    ['Angetippt', async t => { await t.page.locator(SECOND).click(); await t.settle(); t.is('tap', [await t.events(), await menus(t.page)], [['tap · Kachel 2'], 0]); }, behaviour],
    // mit echter Dauer, Finger und Maus: seitlich ziehen, erst still und dann ziehen, höchstens 10 px wackeln
    ['Ziehen ist kein langes Drücken (APD-135/T-5)', async t => { await show(t, FIRST); t.is('APD-76/L-1 bis APD-76/L-4', await checkLangDruecken(t.page, { sel: FIRST, frage: '.menu' }), []); await t.settle(); }, behaviour],
    ['Anheben wie im Katalog geprüft (APD-135/T-5)', async t => { await show(t, FIRST); t.is('APD-105/B-5 bis APD-105/B-8', await checkAnheben(t.page, { sel: FIRST, frage: '.menu' }), []); await t.settle(); }, behaviour],
    ['Abgemeldet', async t => { await t.page.locator('#bkLpAb').click(); await t.settle(); await t.events(); const h = await show(t, THIRD); await h.down(); await t.settle(); t.is('APD-135/T-5 nach disconnect() kein Anheben, kein Menü', [(await h.look()).lifted, await menus(t.page)], [false, 0]); await h.up(); await h.click(); t.is('kein Antippen', await t.events(), []); }, behaviour],
    ['Schnittstelle', async t => {
      t.is('Einstellungen, Ereignisse, abmelden', await t.page.evaluate(async () => {
        const box = document.querySelector('#ownBox'), b = document.createElement('button'), seen = [], wait = ms => new Promise(r => setTimeout(r, ms)), r = {}; b.type = 'button'; b.textContent = 'X'; box.append(b);
        const send = (type, x = 0) => b.dispatchEvent(new PointerEvent(type, { pointerId: 46, isPrimary: true, clientX: x, clientY: 0, bubbles: true, cancelable: true })), l = AD.createLongpress(b, { minimumPressDuration: 200, allowableMovement: 30, liftDelay: 40 });
        const off = l.on('longpress', e => seen.push(['longpress', e.element === b])); l.on('tap', e => seen.push(['tap', e.element === b])); l.on('gibtesnicht', () => {})(); l.on('tap', 'keine Funktion')();
        send('pointerdown'); await wait(120); send('pointermove', 25); r.lifted = b.classList.contains('lifted'); await wait(150); r.long = [...seen]; send('pointerup'); b.click(); r.released = seen.length;
        send('pointerdown'); send('pointermove', 31); await wait(300); send('pointerleave'); r.moved = seen.length; send('pointerdown'); send('pointerup'); b.click(); r.tap = seen.at(-1); off(); send('pointerdown'); await wait(300); r.off = seen.length;
        const m = new Event('contextmenu', { cancelable: true }); b.dispatchEvent(m); r.contextmenu = m.defaultPrevented; r.mark = b.dataset.adBean; send('pointerup'); b.click(); send('pointerdown'); await wait(80); l.disconnect(); r.disconnected = [b.classList.contains('lifted'), b.dataset.adBean ?? null]; await wait(200); b.click(); r.end = seen.length;
        const error = console.error, said = []; console.error = x => said.push(x); const none = AD.createLongpress(null); none.disconnect(); none.on('tap', () => {})(); console.error = error; r.said = said; box.remove(); return r;
      }), { lifted: true, long: [['longpress', true]], released: 1, moved: 1, tap: ['tap', true], off: 2, contextmenu: true, mark: 'longpress', disconnected: [false, null], end: 2, said: ['longpress: element fehlt'] });
    }, behaviour],
  ],
  counterchecks: {
    rule: { red: ['test'], both: true, file: 'beans/longpress/bean.js', from: 'if (fired) { fired = false; return; }', to: 'fired = false;', steps: ['Eigene Elemente', 'Frist'] },
    behaviour: { red: ['test', 'compare', 'picture'], file: 'beans/longpress/bean.js', from: 'if (timer && Math.hypot(e.clientX - x0, e.clientY - y0) > allowableMovement) stop();', to: '', steps: ['Eigene Elemente', 'Angehoben', 'Weggezogen'] },
    structure: { red: ['compare'], file: 'beans/longpress/bean.js', from: "ebene.className = 'lift-layer'; ebene.setAttribute('aria-hidden', 'true');", to: "ebene.className = 'lift-layer'; ebene.setAttribute('aria-hidden', 'true'); ebene.title = 'x';", steps: ['Eigene Elemente', 'Smiley angehoben'] },
    appearance: { red: ['picture'], file: 'beans/longpress/bean.css', from: 'transform: scale(1.03); box-shadow: var(--shadow-2) !important;', to: 'transform: scale(1.03); box-shadow: var(--shadow-1) !important;', steps: ['Eigene Elemente', 'Angehoben'] },
  },
};
