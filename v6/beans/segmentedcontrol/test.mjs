// Prüfungen der Bean segmentedcontrol (Zentralkern-Architektur 7.2 und 15, APD-149). Aufruf: node tests/bean.mjs segmentedcontrol. Die Fälle APD-135/T-38 bis T-41 stammen aus tests/katalog.mjs.
import { checkKapsel } from '../../../tests/ablauf.mjs';
import { segmentedcontrolHandle } from './handle.mjs';

const DAYS = 'bkScKapsel', FITS = 'bkScPasst', ROW = 'bkScZeile';
const behaviour = { dark: false };
const START = { arrows: '›', faded: true, swipes: true }, MIDDLE = { arrows: '‹›', faded: true, swipes: true }, END = { arrows: '‹', faded: true, swipes: true }, ALL = { arrows: '', faded: false, swipes: false };
const swiped = (id, to, expected) => async t => { const h = segmentedcontrolHandle(t.page, id); await h.show(); await h.swipe(to); await t.settle(); t.is('R-5.4 Verlauf und Pfeil nur, wo es weitergeht', await h.look(), expected); };
// Auf die ruhende Seite warten, nicht auf eine Zeit: Unter Last meldet WebKit die neue Größe erst nach über 0,5 s
const waits = t => ({ settle: () => t.settle(), resize: s => t.resize(s.width, s.height) });

export default {
  objects: () => ({ segmentedcontrol: AD.segmentedcontrol }),
  changes: [{ text: 'div#bkProbe > div > div > div#bkScZeile: tabindex ‚0‘ statt nichts', why: 'Schritt 2.5: die Wischzeile aus reinem Text ist mit Tab erreichbar, solange sie rollt (Fund 2 in 1.3c axe)' }],
  steps: [
    ['Ansehen', async t => {
      const days = segmentedcontrolHandle(t.page, DAYS), fits = segmentedcontrolHandle(t.page, FITS), row = segmentedcontrolHandle(t.page, ROW);
      t.is('APD-135/T-38 am Anfang nur ›', await days.look(), START); t.is('APD-135/T-40 passt alles: weder Verlauf noch Pfeil', await fits.look(), ALL); t.is('gewählt', [await days.chosen(), await fits.chosen()], [['Montag'], ['Hell']]);
      t.ok('R-5.4 mindestens 44 px hoch', (await days.size())[1] >= 44); if (t.phone) t.is('APD-135/T-41 die Wischzeile am iPhone', await row.look(), START);
      t.is('APD-135/T-41 Wischzeile ohne Kapsel-Form', await t.page.locator(`#${ROW}`).evaluate(s => { const c = getComputedStyle(s.parentElement); return [c.borderRadius, c.boxShadow, c.borderTopWidth]; }), ['0px', 'none', '0px']);
      t.is('APD-135/T-39 Markierung als eigene Form innen, 3 px Luft', await t.page.locator(`#${DAYS} [aria-pressed="true"]`).evaluate(b => { const c = getComputedStyle(b, '::before'); return [c.position, c.top, c.right, c.bottom, c.left, getComputedStyle(b).backgroundColor]; }), ['absolute', '3px', '3px', '3px', '3px', 'rgba(0, 0, 0, 0)']);
    }],
    ['Zweiten Tag wählen', async t => {
      const h = segmentedcontrolHandle(t.page, DAYS), before = await h.size(); await t.events(); await h.tap('Dienstag'); await t.settle();
      t.is('beide gewählt, gemeldet, Breite gleich', [await h.chosen(), await t.events(), await h.size()], [['Montag', 'Dienstag'], ['gewählt · Dienstag'], before]);
    }],
    ['Ersten Tag abwählen', async t => { const h = segmentedcontrolHandle(t.page, DAYS); await h.tap('Montag'); t.is('nur noch Dienstag', [await h.chosen(), await t.events()], [['Dienstag'], ['abgewählt · Montag']]); }],
    ['Genau einer', async t => {
      const h = segmentedcontrolHandle(t.page, FITS); await h.show(); await t.settle(); await h.tap('Dunkel'); t.is('allowsMultipleSelection: false, nur Dunkel', [await h.chosen(), await t.events()], [['Dunkel'], ['gewählt · Dunkel']]);
      await h.tap('Dunkel'); t.is('noch einmal antippen ändert nichts', [await h.chosen(), await t.events()], [['Dunkel'], []]);
    }],
    ['Kapsel Mitte', swiped(DAYS, 0.5, MIDDLE)], ['Kapsel Ende', swiped(DAYS, 1, END)], ['Kapsel wieder Anfang', swiped(DAYS, 0, START)],
    ['Unter dem Pfeil antippen', async t => { const h = segmentedcontrolHandle(t.page, DAYS); await t.events(); const name = await h.tapUnderArrow(); t.ok('APD-135/T-38 unter dem Pfeil liegt eine Schaltfläche', name); t.ok(`der Pfeil fängt nichts ab, gewählt ist ‚${name}‘`, (await h.chosen()).includes(name)); }],
    ['Wischzeile Ende', async t => { const h = segmentedcontrolHandle(t.page, ROW); await h.show(); await h.swipe(1); await t.settle(); if (t.phone) t.is('APD-135/T-41 am Ende nur ‹', await h.look(), END); }],
    ['Schmaler', async t => {   // Drehen bzw. geteilter Bildschirm
      const size = t.page.viewportSize(); await (t.phone ? t.resize(size.height, size.width) : t.resize(700, size.height));
      const h = segmentedcontrolHandle(t.page, DAYS); await h.show(); await t.settle(); await h.swipe(1); await t.settle(); t.is('R-5.4 nach der neuen Größe', await h.look(), END);
    }],
    ['Größe zurück', async t => { await (t.phone ? t.resize(402, 812) : t.resize(1194, 802)); }],
    ['Kapsel wie im Katalog geprüft (APD-135/T-38 bis T-41)', async t => {
      const list = []; for (const [id, options] of [[DAYS, { drehen: t.phone, schmaler: t.phone ? null : 700 }], [FITS, {}], [ROW, { drehen: t.phone }]]) { await segmentedcontrolHandle(t.page, id).show(); await t.settle(); list.push(...await checkKapsel(t.page, { sel: `#${id}`, where: id, ...waits(t), ...options })); }
      t.is('APD-135/T-38 bis APD-135/T-41', list, []);
    }, behaviour],
    ['Bewegung reduzieren (APD-135/T-38)', async t => { await t.page.emulateMedia({ reducedMotion: 'reduce' }); await segmentedcontrolHandle(t.page, DAYS).show(); await t.settle(); t.is('APD-135/T-38 Pfeile ohne Überblenden', await checkKapsel(t.page, { sel: `#${DAYS}`, ...waits(t) }), []); }, behaviour],
    ['Bewegung wieder normal', async t => { await t.page.emulateMedia({ reducedMotion: null }); }, behaviour],
    ['Schrift ax5', async t => { await t.textSize('ax5'); const h = segmentedcontrolHandle(t.page, DAYS); await h.show(); await h.swipe(0); await t.settle(); t.is('R-1.10 große Schrift', await h.look(), START); }, behaviour],
    ['Schrift zurück', async t => { await t.textSize(null); }, behaviour],
    ['Schnittstelle', async t => {
      t.is('selection und change', await t.page.evaluate(() => {
        const s = AD.segmentedcontrol, box = document.createElement('div'), seen = []; box.innerHTML = s.html('<button data-value="a">A</button><button data-value="b">B</button>', { id: 'x' }); document.querySelector('#bkProbe').append(box);
        const c = s.control(box, { selection: ['b', 'neu'] }), pressed = () => [...box.querySelectorAll('button')].map(b => b.getAttribute('aria-pressed')).join(), off = c.on('change', e => seen.push(e)); c.on('gibtesnicht', () => {});
        const first = [c.selection, pressed()]; c.selection = 'a'; const second = [c.selection, pressed(), seen.length]; box.querySelector('[data-value=b]').click(); off(); box.querySelector('[data-value=a]').click();
        const r = { id: box.querySelector('.ad-segmentedcontrol > #x') !== null, first, second, seen, last: c.selection, row: /^<div class="ad-segmentedcontrol-row">/.test(s.html('', { row: true })) }; box.remove(); return r;
      }), { id: true, first: [['b', 'neu'], 'false,true'], second: [['a'], 'true,false', 0], seen: [{ value: 'b', selected: true }], last: ['b'], row: true });
    }, behaviour],
    ['Ende der Auswahl (7.4)', ({ side, is, page }) => side === 'neu' && (async () => is('disconnect(): Antippen ändert nichts mehr, die Auswahl bleibt', await page.evaluate(() => { const box = document.createElement('div'), seen = []; box.innerHTML = '<button data-value="a">A</button>'; document.querySelector('#bkProbe').append(box);
      const c = AD.segmentedcontrol.control(box); c.on('change', e => seen.push(e.value)); box.firstChild.click(); c.disconnect(); c.disconnect(); box.firstChild.click(); const r = [seen, c.selection, box.firstChild.getAttribute('aria-pressed')]; box.remove(); return r; }), [['a'], ['a'], 'true']))(), behaviour],
    // Nur neu: Eine Wischzeile aus reinem Text ließ sich bei 5.26.0 mit der Tastatur nicht rollen. Die Kapsel hat ihre Schaltflächen
    ['Wischzeile mit der Tastatur', ({ side, is, onDevice }) => side === 'neu' && onDevice({}, async page => {
      const tab = () => page.evaluate(ids => ids.map(id => document.getElementById(id).tabIndex), [DAYS, ROW]); is('mit Tab erreichbar, nur solange sie rollt', await tab(), [-1, (await segmentedcontrolHandle(page, ROW).look()).swipes ? 0 : -1]); await page.evaluate(id => { document.getElementById(id).parentElement.style.width = '9999px'; return window.__idle(); }, ROW); is('passt alles: nicht mehr', (await tab())[1], -1);
      await page.evaluate(id => { document.getElementById(id).parentElement.style.width = '200px'; return window.__idle(); }, ROW); const left = () => page.evaluate(id => document.getElementById(id).scrollLeft, ROW); await page.locator(`#${FITS} button`).last().focus(); await page.keyboard.press('Tab'); is('mit Tab dorthin', await page.evaluate(() => document.activeElement.id), ROW); for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight'); await page.waitForFunction(id => document.getElementById(id).scrollLeft > 20, ROW, { timeout: 3000 }).catch(() => {}); is('mit → rollt sie', await left() > 20, true);
      is('mit der Tastatur der eigene Ring (R-3.4)', await page.locator(`#${ROW}`).evaluate(s => { const c = getComputedStyle(s); return [c.outlineStyle, c.outlineWidth]; }), ['solid', '2px']);
    }), behaviour],
  ],
  counterchecks: {
    ending: { red: ['test'], file: 'beans/segmentedcontrol/bean.js', from: 'disconnect() { ended.abort();', to: 'disconnect() {', steps: ['Ende der Auswahl'] },
    keyboard: { red: ['test', 'compare'], file: 'beans/segmentedcontrol/bean.js', from: 'strip.tabIndex = 0; else', to: '; else', view: 'iPhone', steps: ['Wischzeile mit der Tastatur'] },
    resized: { red: ['test'], both: true, file: 'beans/segmentedcontrol/bean.js', from: 'new ResizeObserver(fade).observe(strip);', to: '', view: 'iPhone', steps: ['wie im Katalog'] },   // ohne neue Pfeile nach dem Drehen
    rule: { red: ['test'], both: true, file: 'beans/segmentedcontrol/bean.js', from: 'if (chosen.has(value)) return; chosen.clear();', to: 'chosen.clear();', steps: ['Genau einer'] },
    behaviour: { red: ['test', 'compare', 'picture'], file: 'beans/segmentedcontrol/bean.js', from: 'strip.scrollLeft + strip.clientWidth < strip.scrollWidth - 2', to: 'true', steps: ['Kapsel Ende'] },
    structure: { red: ['compare'], file: 'beans/segmentedcontrol/bean.css', from: 'opacity: 0; transition: opacity .2s;', to: 'opacity: 0; transition: opacity .6s;', steps: ['geöffnet'] },
    appearance: { red: ['picture'], file: 'beans/segmentedcontrol/bean.css', from: 'background: var(--sel-bg); box-shadow: inset 0 0 0 .5px var(--accent); }', to: 'background: var(--sel-bg); }', steps: ['geöffnet'] },
  },
};
