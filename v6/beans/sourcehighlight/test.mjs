// Prüfungen der Bean sourcehighlight (Zentralkern-Architektur 7.2 und 15, APD-149). Aufruf: node tests/bean.mjs sourcehighlight. Der Fall Y-8 (APD-136) stammt aus tests/katalog.mjs.
// Anderswo geprüft: R-4.13 Wachsen aus der Schaltfläche in menu und presentation; R-3.3 höchstens eine blaue Hauptaktion in tests/hig.mjs; Fenster, Sprechblase und Folgeschritte in presentation; Listenzeilen in sidebarlist; Berühren derselben Schaltflächen (Z-7, P-118, R-3.6) in highlight.
import { sourcehighlightHandle } from './handle.mjs';

const behaviour = { dark: false };
const state = async h => ({ tinted: await h.tinted(), held: await h.held(), source: await h.source() });
const run = (key, expected, events) => async t => { const h = sourcehighlightHandle(t.page); await t.events(); await h.run(key); await t.settle(); t.is('getönt, gehalten, Quelle', await state(h), { tinted: [], held: [], source: '', ...expected }); t.is('gemeldet', await t.events(), events); };
const lines = seen => seen.filter(e => !e.startsWith('Stapel'));

export default {
  objects: () => ({ sourcehighlight: AD.sourcehighlight }),
  steps: [
    ['Fenster-Quelle: erste', run('src1', { tinted: ['bkQ1'], source: '#bkQ1' }, ['change · getönt · #bkQ1'])],
    ['Farbe', async t => { t.is('R-3.3 --sel-bg mit Haarlinie --accent', await sourcehighlightHandle(t.page).colours('#bkQ1'), { fill: true, accent: true }); }],
    ['Fenster-Quelle: noch einmal', run('src1', { tinted: ['bkQ1'], source: '#bkQ1' }, []), behaviour],
    ['Fenster-Quelle: zweite', run('src2', { tinted: ['bkQ2'], source: '#bkQ2' }, ['change · frei · #bkQ1', 'change · getönt · #bkQ2'])],
    ['Erste dazu halten', run('hold', { tinted: ['bkQ1', 'bkQ2'], held: ['#bkQ1'], source: '#bkQ2' }, ['change · getönt · #bkQ1'])],
    ['Neu aufgebaut', run('neu', { tinted: ['bkQ1', 'bkQ2'], held: ['#bkQ1'], source: '#bkQ2' }, ['Neu aufgebaut · gehalten: 1'])],
    ['Gedreht', async t => { const s = t.page.viewportSize(), h = sourcehighlightHandle(t.page); await (t.phone ? t.resize(s.height, s.width) : t.resize(802, 1194)); t.is('R-8.1 bleibt getönt', await h.tinted(), ['bkQ1', 'bkQ2']); }],
    ['Zurückgedreht', async t => { await (t.phone ? t.resize(402, 812) : t.resize(1194, 802)); t.is('R-8.1', await sourcehighlightHandle(t.page).tinted(), ['bkQ1', 'bkQ2']); }, behaviour],
    ['Fenster-Quelle frei', run('src0', { tinted: ['bkQ1'], held: ['#bkQ1'] }, ['change · frei · #bkQ2'])],
    ['Auch Quelle', run('src1', { tinted: ['bkQ1'], held: ['#bkQ1'], source: '#bkQ1' }, ['change · getönt · #bkQ1'])],
    ['Freigeben, aber noch Quelle', run('release', { tinted: ['bkQ1'], source: '#bkQ1' }, ['change · frei · #bkQ1'])],
    ['Alles frei', run('src0', {}, ['change · frei · #bkQ1'])],
    ['Freigeben ohne Halten', run('release', {}, []), behaviour],
    ['Menü offen', async t => { const h = sourcehighlightHandle(t.page); await h.openMenu(); await t.settle(); t.is('APD-136/Y-8 offen, Quelle getönt', [await h.menus(), await state(h), lines(await t.events())], [1, { tinted: ['bkMenu'], held: ['bkMenu'], source: '' }, ['change · getönt · Menü']]); t.is('R-3.3 blau', await h.colours('#bkMenu'), { fill: true, accent: true }); }],
    ['Menü offen, neu aufgebaut', async t => { const h = sourcehighlightHandle(t.page); await t.page.locator('[data-q="neu"]').evaluate(b => b.click()); await t.settle(); t.is('P-124/F-2 die neue Schaltfläche ist getönt und gehalten', [await h.tinted(), await h.held()], [['bkMenu'], ['bkMenu']]); await t.events(); }],
    ['Menü zu', async t => { const h = sourcehighlightHandle(t.page); await h.choose(); await t.settle(); t.is('APD-136/Y-8 und P-124/F-2 zu, auch die neu aufgebaute Quelle ist frei', [await h.menus(), await state(h), lines(await t.events()).sort()], [0, { tinted: [], held: [], source: '' }, ['Menüpunkt gewählt', 'change · frei · Menü']]); }],
    ['Menü mit Esc zu', async t => { const h = sourcehighlightHandle(t.page); await h.openMenu(); await t.settle(); await h.escape(); await t.settle(); t.is('APD-136/Y-8 Quelle frei', [await h.menus(), await state(h)], [0, { tinted: [], held: [], source: '' }]); }, behaviour],
    ['Schnittstelle', async t => {
      t.is('eigene Bean, Tausch nach dem Neuaufbau, Reihenfolge, falsche Werte', await t.page.evaluate(() => {
        const root = document.createElement('div'), r = {}, seen = [], fill = () => { root.innerHTML = '<button id="a">A</button><p class="row" data-id="7">B</p><table><tr data-day="3"><td>C</td></tr></table>'; }; document.querySelector('#bkProbe').append(root); fill();
        const s = AD.createSourcehighlight(root, { sourceItem: '#a' }), on = () => [...root.querySelectorAll('.on')].map(e => e.id || e.dataset.id || e.dataset.day), q = x => root.querySelector(x); r.start = [s.sourceItem, on(), root.dataset.adBean];
        const off = s.on('change', ({ item, highlighted }) => seen.push([typeof item === 'string' ? item : item.id || item.dataset.id || item.dataset.day, highlighted])); s.on('gibtesnicht', () => {})(); s.on('change', 'keine Funktion')();
        const old = [q('[data-id]'), q('[data-day]')]; s.hold(old[0]); s.hold(old[1]); s.hold(old[0]); r.held = [s.heldItems.length, on()]; fill(); r.empty = on(); s.refresh(root); r.again = on(); r.swapped = s.heldItems.map(e => e === q('[data-id]') ? 'id' : e === q('[data-day]') ? 'day' : 'alt');
        s.hold(old[0]); r.same = s.heldItems.length; s.release(old[0]); r.freed = on(); off(); s.release(old[1]); s.sourceItem = ''; r.end = [on(), s.heldItems.length]; r.seen = seen; s.heldItems.push('x'); r.copy = s.heldItems.length;
        s.hold(''); s.hold('#fehlt'); r.missing = s.heldItems; s.refresh(root); s.release('#fehlt'); s.release(''); root.remove();
        const error = console.error, said = []; console.error = x => said.push(x); const none = AD.createSourcehighlight(null); console.error = error; r.said = said; r.none = none.sourceItem; return r;
      }), { start: ['#a', ['a'], 'sourcehighlight'], held: [2, ['a', '7', '3']], empty: [], again: ['a', '7', '3'], swapped: ['id', 'day'], same: 2, freed: ['a', '3'], end: [[], 0], seen: [['7', true], ['3', true], ['7', false]], copy: 0, missing: ['#fehlt'], said: ['sourcehighlight: root fehlt'], none: '' });
    }, behaviour],
  ],
  counterchecks: {
    rule: { red: ['test'], both: true, file: 'beans/sourcehighlight/bean.js', from: 'if (el && !getoent(el))', to: 'if (el)', steps: ['Fenster-Quelle: erste', 'Erste dazu halten', 'Auch Quelle', 'Freigeben, aber'] },
    behaviour: { red: ['test', 'compare', 'picture'], file: 'beans/sourcehighlight/bean.js', from: 'freigeben(vorher); ', to: '', steps: ['Fenster-Quelle: erste', 'Fenster-Quelle: zweite'] },
    structure: { red: ['compare'], file: 'beans/sourcehighlight/bean.js', from: "finde(item)?.classList.add('on');", to: "finde(item)?.classList.add('on', 'x');", steps: ['Fenster-Quelle: erste'] },
    appearance: { red: ['picture'], file: 'base/elements.css', from: 'button.on { background: var(--sel-bg);', to: 'button.on { background: var(--card);', steps: ['Fenster-Quelle: erste'] },   // die Bean setzt nur die Klasse on, die Farbe steht in base/
  },
};
