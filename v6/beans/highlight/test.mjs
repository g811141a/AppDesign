// Prüfungen der Bean highlight (Zentralkern-Architektur 7.2 und 15, APD-149). Aufruf: node tests/bean.mjs highlight. Die Fälle APD-135/T-2 bis T-4 und T-7 stammen aus tests/katalog.mjs, B-1 bis B-4 und S-1 bis S-13 aus tests/ablauf.mjs (checkBeruehren).
// Anderswo geprüft: Anheben beim langen Drücken longpress (R-3.5), blaue Tönung sourcehighlight, R-1.15 Safari-Modell in tests/ablauf.mjs. createHighlight ist nicht öffentlich, darum nur die eine Bean der Seite mit den Voreinstellungen. Rollen ohne Aufblitzen ist nur am Gerät zu sehen.
import { checkBeruehren, wischKlick } from '../../../tests/ablauf.mjs';
import { highlightHandle } from './handle.mjs';

const behaviour = { dark: false };
const BUTTON = '#bkHlKnopf', LOCKED = '#bkHlAus', ROW = '#bkHlListe [data-z="2"]', LIST = '#bkHlListe', SWIPE = '#bkHlWisch';
const near = (a, b, d = 0.002) => Math.abs(a - b) <= d;
const grow = l => Math.min(1.3, (l.width + 24) / l.width);
// [Name, Element, was zu sehen ist] als zwei Schritte: gehalten und losgelassen
const rest = new WeakMap();   // wie das Element ohne Finger aussah
const held = (name, target, seen, options) => [
  [`${name} gehalten`, async t => { const h = highlightHandle(t.page, target); await h.show(); await t.settle(); const before = await h.look(); rest.set(t.page, before); await h.down(); await t.settle(); await seen(t, h, await h.look(), before); }, options],
  [`${name} losgelassen`, async t => { const h = highlightHandle(t.page, target); await h.up(); await t.settle(); const { select, ...l } = await h.look(), { select: before, ...expected } = rest.get(t.page); t.is('R-3.6 wieder wie vorher', [l, await h.current()], [expected, null]); }, options],
];
const lifted = async (t, h, l) => { t.ok(`R-3.6 hebt sich: ${grow(l).toFixed(3)}-fach (${l.scale}), Schatten, kräftig`, l.on && near(l.scale, grow(l)) && l.shadow && l.opacity === 1); t.is('helle Fläche', l.colour, await h.colour('--heben')); };
// eigene Schaltflächen, die es in der Vorführung nicht gibt
const extra = () => { const box = document.createElement('div'); box.id = 'ownBox'; box.innerHTML = `<div class="bk-knoepfe"><button type="button" class="primary" id="ownPrimary">Sichern</button><button type="button" class="danger" id="ownDanger">Löschen</button><button type="button" id="ownSmall" aria-label="Info">${AD.ic('info')}</button><button type="button" id="ownAria" aria-disabled="true">Gesperrt</button></div>
  <div class="bk-sc">${AD.segmentedcontrol.html('<button type="button" data-value="a" id="ownSegment">Montag</button><button type="button" data-value="b">Dienstag</button>', { id: 'ownStrip' })}</div><table><tbody><tr id="ownRow"><td>Tabellenzeile</td><td>1</td></tr><tr id="ownPlain"><td>ohne Aktion</td><td>2</td></tr></tbody></table><label id="ownLabel">Beschriftung</label>`;
  document.querySelector('#bkProbe').append(box); box.querySelector('#ownRow').onclick = () => protokoll('Tabellenzeile'); box.querySelector('#ownPrimary').onclick = () => protokoll('Sichern'); };

export default {
  objects: () => ({ highlight: AD.highlight }),
  steps: [
    ...held('Schaltfläche', BUTTON, async (t, h, l) => { await lifted(t, h, l); t.is('APD-135/T-2 current', await h.current(), 'bkHlKnopf'); t.ok('höchstens 24 px breiter', l.width * (l.scale - 1) <= 24.2); }),
    ...held('Gesperrte Schaltfläche', LOCKED, async (t, h, l, before) => { t.is('APD-135/T-4 zeigt nichts', [l, await h.current()], [before, null]); }, behaviour),
    ...held('Zeile', ROW, async (t, h, l) => { t.is('APD-135/T-3 grau statt blass, wächst nicht, keine Textauswahl', [l.on, l.colour, l.scale, l.opacity, l.select], [true, await h.colour('--beruehrt'), 1, 1, 'none']); }),
    ['Eigene Schaltflächen', async t => { await t.page.evaluate(extra); }],
    ...held('Kleine Schaltfläche', '#ownSmall', async (t, h, l) => { await lifted(t, h, l); t.is('1,3-fach', l.scale, 1.3); }, behaviour),
    ...held('Gefüllte Schaltfläche', '#ownPrimary', async (t, h, l, before) => { t.is('R-3.6 behält ihre Farbe', [l.on, l.colour, l.shadow], [true, before.colour, true]); }),
    ...held('Löschen', '#ownDanger', async (t, h, l, before) => { t.is('R-3.6 behält ihre Farbe', [l.on, l.colour, l.shadow], [true, before.colour, true]); }),
    ...held('Auswahl-Kapsel', '#ownSegment', async (t, h, l) => { t.is('R-3.6 blass, 35 %, wächst nicht', [l.on, near(l.opacity, 0.35), l.scale], [true, true, 1]); }),
    ...held('Tabellenzeile', '#ownRow', async (t, h, l) => { t.is('grau', [l.on, l.colour], [true, await h.colour('--beruehrt')]); }),
    ['Ohne Rückmeldung', async t => { for (const [what, target] of [['Zeile ohne Aktion', '#ownPlain'], ['aria-disabled', '#ownAria'], ['Beschriftung', '#ownLabel']]) { const h = highlightHandle(t.page, target); await h.down(); await t.settle(); t.is(what, [(await h.look()).on, await h.current()], [false, null]); await h.up(); } }, behaviour],
    ...held('Schaltfläche einer Leiste', '#side:not([hidden]) #sideMore, #back', async (t, h, l) => { await lifted(t, h, l); t.ok('APD-107/S-10 zuoberst, die Kapsel schneidet nichts ab', await t.page.locator('#side:not([hidden]) #sideMore, #back').first().evaluate(e => { const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; return [[r.left + 2, y], [r.right - 2, y], [x, r.top + 2], [x, r.bottom - 2]].every(([x, y]) => x < 0 || y < 0 || e.contains(document.elementFromPoint(x, y))); })); }),
    ['Bewegung reduzieren, gehalten', async t => { await t.page.emulateMedia({ reducedMotion: 'reduce' }); const h = highlightHandle(t.page, BUTTON); await h.show(); await t.settle(); await h.down(); await t.settle(); const l = await h.look(); t.is('APD-107/S-12 nur Fläche und Schatten', [l.on, l.scale, l.shadow, l.colour], [true, 1, true, await h.colour('--heben')]); }, behaviour],
    ['Bewegung wieder normal', async t => { await highlightHandle(t.page, BUTTON).up(); await t.page.emulateMedia({ reducedMotion: null }); }, behaviour],
    ['Abbrechen', async t => {
      const h = highlightHandle(t.page, BUTTON), r = highlightHandle(t.page, ROW), on = async x => [(await x.look()).on, await x.current()]; await h.show(); await t.settle(); await t.events();
      await h.down(); await t.settle(); await h.move(6, 8); t.is('10 px sind still', (await h.look()).on, true); await h.move(20, 0); t.is('APD-105/B-4 gewandert', await on(h), [false, null]); await h.up(); await h.click(); t.is('der eine Klick danach löst nichts aus', await t.events(), []); await h.tap(); t.is('APD-107/S-5 das nächste Antippen schon', await t.events(), ['Schaltfläche angetippt']);
      await h.down(); await t.settle(); await h.cancel(); await t.page.keyboard.press('Shift'); await h.click(); t.is('APD-107/S-6 nach einer Taste sofort wieder frei', await t.events(), ['Schaltfläche angetippt']);
      await r.show(); await t.settle(); await r.down(); await t.settle(); await t.page.locator(LIST).evaluate(l => { l.scrollTop += 30; }); await t.settle(); t.is('APD-105/B-4 gerollt', await on(r), [false, null]); await r.up(); await r.click(); t.is('und löst nichts aus', await t.events(), []); await t.page.locator(LIST).evaluate(l => { l.scrollTop = 0; }); await t.settle();
    }, behaviour],
    // jede Prüfung mit echter Dauer: Verzug 80 ms, wegziehen und liegen lassen, Loslassen blendet aus
    ['Schaltfläche wie im Katalog geprüft (APD-135/T-2)', async t => { await highlightHandle(t.page, BUTTON).show(); await t.settle(); t.is('APD-135/T-2', await checkBeruehren(t.page, { knopf: BUTTON }), []); }, behaviour],
    ['Zeile wie im Katalog geprüft (APD-135/T-3)', async t => { await highlightHandle(t.page, ROW).show(); await t.settle(); t.is('APD-135/T-3', await checkBeruehren(t.page, { zeile: ROW, rollen: LIST }), []); }, behaviour],
    ['Wischen tippt nie an (APD-135/T-7)', async t => {
      for (const target of [SWIPE, '#bkHlListe [data-z="3"]']) { await highlightHandle(t.page, target).show(); await t.settle(); const w = await wischKlick(t.page, target, [[-10, 0], [-20, 0], [-30, 0]], { tipp: true }); t.is(`APD-135/T-7 ${target}: gewischt gesperrt, gleich danach getippt einmal`, [w.wisch, w.tipp], [0, 1]); }
      await t.events(); await t.page.locator('#bkHlEigen').evaluate(b => b.click()); t.is('APD-135/T-7 click(element) kommt trotz Sperre an', await t.events(), ['Wischfläche angetippt', 'click(element) · Sperre bleibt']);
    }, behaviour],
    ['Schnittstelle', async t => {
      t.is('cancel, clear, clickLock', await t.page.evaluate(async () => {
        const h = AD.highlight, b = document.querySelector('#bkHlKnopf'), send = type => b.dispatchEvent(new PointerEvent(type, { pointerId: 44, isPrimary: true, clientX: 5, clientY: 5, bubbles: true })), wait = ms => new Promise(r => setTimeout(r, ms)), r = {}; let n = 0; const count = () => n++; b.addEventListener('click', count);
        send('pointerdown'); await wait(120); h.clear(); r.clear = [b.classList.contains('highlighted'), b.classList.contains('highlight-fade'), h.current]; send('pointerup'); b.click(); r.afterClear = n;
        send('pointerdown'); await wait(120); h.cancel(); r.cancel = [b.classList.contains('highlighted'), h.current]; send('pointerup'); b.click(); r.afterCancel = n; await wait(450);
        send('pointerdown'); await wait(120); h.cancel(); send('pointerup'); await wait(450); b.click(); r.later = n; h.cancel(); h.clear();
        const l = h.clickLock(); r.lock = [[l.active, l.take()]]; l.end(); r.lock.push(l.active); l.begin(); r.lock.push([l.active, l.take(), l.active, l.take()]); l.begin(); l.end(); r.lock.push(l.active); await wait(450); r.lock.push([l.active, l.take()]); l.begin(); l.release(); r.lock.push(l.active); l.begin(); dispatchEvent(new KeyboardEvent('keydown', { key: 'a' })); r.lock.push(l.active);
        l.begin(); let took = null; const take = () => { took = l.take(); }; b.addEventListener('click', take); h.click(b); r.own = [took, l.active]; l.release(); b.removeEventListener('click', take); b.removeEventListener('click', count); return r;
      }), { clear: [false, false, null], afterClear: 1, cancel: [false, null], afterCancel: 1, later: 2, lock: [[false, false], false, [true, true, false, false], true, [false, false], false, false], own: [false, true] });
    }, behaviour],
  ],
  counterchecks: {
    rule: { red: ['test'], both: true, file: 'beans/highlight/bean.js', from: 'Math.min(1.3, (w + 24) / w)', to: 'Math.min(1.3, (w + 60) / w)', steps: ['Eigene Schaltflächen', 'Schaltfläche gehalten'] },
    behaviour: { red: ['test', 'compare', 'picture'], file: 'beans/highlight/bean.js', from: "return el.disabled || el.getAttribute('aria-disabled') === 'true' || el.closest('.menu .note') ? null : el;", to: 'return el;', steps: ['Gesperrte Schaltfläche gehalten'] },
    structure: { red: ['compare'], file: 'beans/highlight/bean.css', from: 'button.highlight-fade:not(:is(.side-row, .irow, .mi, .ad-segmentedcontrol > .ad-segmentedcontrol-scroll button)) { transition: transform .2s,', to: 'button.highlighted { cursor: help; } button.highlight-fade:not(:is(.side-row, .irow, .mi, .ad-segmentedcontrol > .ad-segmentedcontrol-scroll button)) { transition: transform .2s,', steps: ['Eigene Schaltflächen', 'Schaltfläche gehalten'] },
    appearance: { red: ['picture'], file: 'beans/highlight/bean.css', from: '.bbar .bnote:not(.ok) button)) { background: var(--heben); }', to: '.bbar .bnote:not(.ok) button)) { background: var(--heben); color: #a00; }', steps: ['Eigene Schaltflächen', 'Schaltfläche gehalten'] },
  },
};
