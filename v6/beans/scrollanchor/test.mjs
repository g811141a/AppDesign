// Prüfungen der Bean scrollanchor (Zentralkern-Architektur 7.2 und 15, APD-149). Aufruf: node tests/bean.mjs scrollanchor. T-1 (APD-142) stammt aus tests/katalog.mjs, die Fälle RLB-101 bis RLB-132 sind der App nachgebaut (ReiseLogBuch/tests/ablauf-seitenleiste-position.mjs, ablauf-seitenleiste-drehen.mjs).
// Anderswo geprüft: Aufbau der Liste sidebarlist (R-7.1), Seitenleiste und Liste nach dem Drehen splitview, oberster Eintrag des Inhalts scrollview (R-8.1), Suche ein und aus searchfield, ‚Zuletzt gelöscht‘ recentlydeleted, R-1.13 tests/beans.mjs. Safari mit später Höhe fester Elemente (RLB-130) in der App.
import { scrollanchorHandle } from './handle.mjs';

const behaviour = { dark: false };
const DEMO = '#bkSaListe', LIST = '#ownList', TILE = '#ownTile';
const near = (a, b, d = 1) => Math.abs(a - b) <= d;
const demo = t => scrollanchorHandle(t.page, DEMO), own = t => scrollanchorHandle(t.page, LIST, TILE);
const press = async (t, name) => { await t.page.locator('#bkProbe').getByRole('button', { name, exact: true }).click(); await t.settle(); };
// Eigene Liste über der ganzen Seite, damit sie sich beim Drehen ändert; unten liegt eine Kachel darüber. rebuild: wie die App beim Drehen in hold() neu aufbauen
const ownList = () => {
  const box = document.createElement('div'); box.id = 'own'; box.setAttribute('role', 'region'); box.setAttribute('aria-label', 'Eigene Liste'); box.style.cssText = 'position:fixed;inset:0;z-index:40;background:var(--bg)'; box.innerHTML = '<div id="ownPlace" style="position:absolute;inset:60px 0 0"></div><div id="ownTile" style="position:absolute;left:0;right:0;bottom:0;height:90px;background:var(--card)">Kachel unten</div>'; document.body.append(box);
  const o = window.__own = { count: 40, current: 'o3', rebuild: false, long: null, anchor: AD.createScrollanchor('#ownList', { insetBottom: '#ownTile' }) };
  o.draw = () => {
    box.firstChild.innerHTML = `<div id="ownList" style="position:absolute;inset:0;overflow-y:auto;overflow-anchor:none;padding:4px 16px 110px">${Array.from({ length: o.count }, (_, i) => `<button type="button" class="bk-kachel${`o${i}` === o.current ? ' current' : ''}" data-id="o${i}"${`o${i}` === o.long ? ' style="height:1500px"' : ''}><span class="t"><b>Eintrag ${i}</b><small>${i % 3 ? 'kurz' : 'Diese zweite Zeile ist so lang, dass sie im schmalen Fenster umbricht und im breiten nicht. '.repeat(2)}</small></span></button>`).join('')}</div>`;
    o.anchor.restore();
  };
  addEventListener('resize', () => { if (o.rebuild) o.anchor.hold(o.draw); }); o.draw();
};
const set = async (t, values, how = 'draw') => { await t.page.evaluate(([v, how]) => { const o = window.__own; Object.assign(o, v); if (how === 'hold') o.anchor.hold(o.draw); else if (how === 'draw') o.draw(); }, [values, how]); await t.settle(); };
// drehen und zurück; danach warten, bis ein Rollen wieder als deines gilt (0,6 s)
const quiet = t => t.page.waitForFunction(() => !window.__own.anchor.turning);
const turn = async (t, other = true) => { const wide = t.phone ? [812, 402] : [1194, 802], tall = t.phone ? [402, 812] : [802, 1194]; await t.resize(...(other === t.phone ? wide : tall)); await quiet(t); };
const place = l => [l.top, l.offset], same = (a, b) => a[0] === b[0] && near(a[1], b[1]);   // Rollstände sind ganze px, Zeilen nicht
const both = [[false, 'ohne Neuaufbau'], [true, 'mit Neuaufbau in hold']];

export default {
  invisible: 'Die Bean hat keine Stile, sie stellt nur den Rollstand der Liste. Eine falsche Stelle zeigt die Gegenprobe behaviour auch im Bild.',
  steps: [
    ['Ansehen', async t => { const l = await demo(t).look(); t.is('APD-142/T-1 oben der erste Eintrag, er ist gewählt', [l.y, l.top, l.whole.includes('k01')], [0, 'k01', true]); t.is('30 Einträge', await t.page.locator(`${DEMO} [data-id]`).count(), 30); }],
    ['Gerollt und top', async t => { const h = demo(t); await h.show(); await h.scroll(400); await t.settle(); const l = await h.look(); t.ok('der gewählte ist weggerollt', !l.whole.includes('k01')); await t.events(); await press(t, 'top'); t.is('APD-142/T-1 top nennt den obersten Eintrag und seinen Abstand', await t.events(), [`top – ${l.top} · ${l.offset} px`]); }],
    ['hold', async t => { const h = demo(t), before = await h.look(); await press(t, 'hold – neu aufbauen'); t.is('APD-142/T-1 die Liste bleibt genau stehen, auch ohne den gewählten', await h.look(), before); }],
    ['restore', async t => { const h = demo(t); await press(t, 'Neu aufbauen (restore)'); const l = await h.look(); t.is('APD-142/T-1 der gewählte Eintrag rückt ganz ins Bild', [l.whole.includes('k01'), (await h.gaps('k01'))[0]], [true, 4]); }],
    ['reset', async t => { const h = demo(t); await t.page.locator(`${DEMO} [data-id="k03"]`).click(); await t.settle(); await h.scroll(400); await t.settle(); await press(t, 'reset'); const l = await h.look(); t.is('APD-142/T-1 ganz oben', [l.y, l.whole.includes('k03')], [0, true]); }],
    ['reveal', async t => { const h = demo(t); await press(t, 'reveal – Eintrag 25'); const l = await h.look(); t.is('APD-142/T-1 Eintrag 25 ganz sichtbar, 6 px vom Rand', [l.whole.includes('k25'), (await h.gaps('k25'))[1]], [true, 6]); }],

    ['Eigene Liste', async t => { await t.page.evaluate(ownList); await t.settle(); t.is('oben', place(await own(t).look()), ['o0', 4]); }],
    ['Gewählter unter der Kachel', async t => { const h = own(t); await h.scrollTo('o30', -600); await t.settle(); await h.scroll((await h.look()).y); const target = await t.page.evaluate(() => { const at = document.querySelector('#ownTile').getBoundingClientRect().top; return [...document.querySelectorAll('#ownList [data-id]')].find(r => r.getBoundingClientRect().bottom > at + 10).dataset.id; }); await set(t, { current: target }); t.is('R-7.1 rückt über die Backup-Kachel, 6 px', (await h.gaps(target))[1], 6); }],
    ['Gewählter oberhalb', async t => { const h = own(t); await set(t, { current: 'o3' }); t.is('rückt unter den Kopf, 6 px', (await h.gaps('o3'))[0], 6); }, behaviour],
    ['Gewählter im Bild', async t => { const h = own(t); await h.scrollTo('o8', 20); await t.settle(); const before = await h.look(); await set(t, { current: before.whole[1] }); t.is('schon ganz zu sehen: nichts rollt', await h.look(), before); }, behaviour],
    ['hold mit dem Gewählten außerhalb', async t => { const h = own(t); await set(t, { current: 'o1' }); await h.scrollTo('o20', 15); await t.settle(); const before = await h.look(); await set(t, {}, 'hold'); t.is('P-120/F-2 bleibt genau stehen', await h.look(), before); }, behaviour],
    ['Sehr hoher Eintrag', async t => { const h = own(t); await set(t, { long: 'o5', current: 'o5' }); t.is('RLB-101 höher als der Platz: sein Anfang genügt, 6 px', (await h.gaps('o5'))[0], 6); await h.scrollTo('o4', 0); await t.settle(); const before = await h.look(); await set(t, {}); t.is('steht der Anfang im Bild, bleibt die Liste', await h.look(), before); await set(t, { long: null, current: 'o1' }); }, behaviour],

    ...both.map(([rebuild, name]) => [`Gedreht, ${name}`, async t => {
      const h = own(t); await set(t, { rebuild, current: 'o1' }); await h.scrollTo('o17', 25); await t.settle(); const before = await h.look(); await turn(t); const l = await h.look(); t.ok(`R-8.1 oben derselbe Eintrag im selben Abstand (${place(l)}, vorher ${place(before)})`, same(place(l), place(before))); t.is('top gilt weiter', await t.page.evaluate(() => { const x = window.__own.anchor.top; return [x.id, Math.round(x.offset)]; }), place(before));
      await turn(t, false); t.is('R-8.1 zurück wieder derselbe', await h.look(), before);
    }, behaviour]),
    ['Gedreht am Ende', async t => {   // im anderen Format reicht der Rollweg nicht
      const h = own(t); await set(t, { rebuild: false, count: 14 }); await turn(t, t.phone); await h.scroll(1e5); await t.settle(); const before = await h.look(); await turn(t, !t.phone); const l = await h.look(); t.ok(`RLB-129 der Rollweg ist kürzer, der Eintrag bleibt ganz zu sehen (${before.top}, ${l.way} statt ${before.way})`, l.way < before.way && l.whole.includes(before.top)); await turn(t, t.phone); t.is('RLB-129 zurück in der alten Lage', place(await h.look()), place(before));
    }],
    ['Gedreht, dann gewählt', async t => {
      const h = own(t); await turn(t, false); await set(t, { count: 40, current: 'o1' }); await h.scrollTo('o17', 25); await t.settle(); await turn(t); const target = (await h.look()).whole.at(-1); await set(t, { current: target }); await turn(t, false); t.ok('RLB-129/T-6 nach dem Drehen gewählt, ohne zu rollen: bleibt im Bild', (await h.look()).whole.includes(target));
    }, behaviour],
    ['Gedreht, dann selbst gerollt', async t => { const h = own(t); await turn(t); await h.scrollTo('o24', 10); await t.settle(); await turn(t, false); t.is('RLB-129/T-6 jetzt gilt die neue Stelle', place(await h.look()), ['o24', -10]); }, behaviour],
    ['Gedreht mit offenem Menü', async t => {
      const h = own(t); await turn(t, !t.phone); await set(t, { rebuild: true }); await h.scrollTo('o17', 25); await t.settle(); await turn(t, t.phone); const row = (await h.look()).whole.at(-1);
      await t.page.evaluate(id => { const e = document.querySelector(`#ownList [data-id="${id}"]`), m = document.createElement('div'); m.className = 'menu'; m.id = 'ownMenu'; m.textContent = 'Menü'; m.style.display = 'none'; document.body.append(m); window.__own.release = AD.sourcehighlight.hold(e); }, row); await turn(t, !t.phone); t.ok(`RLB-132 die Zeile des Menüs bleibt im Bild (${row})`, (await h.look()).whole.includes(row));
      await t.page.evaluate(() => { document.querySelector('#ownMenu').remove(); window.__own.release?.(); }); await turn(t, false);
    }, behaviour],
    ['Ausgeblendet gedreht', async t => { const h = own(t); await set(t, { rebuild: false }); await h.scrollTo('o12', 12); await t.settle(); await t.page.evaluate(() => { document.querySelector('#own').style.display = 'none'; }); await turn(t); t.is('es gilt der letzte Stand', await t.page.evaluate(() => { const x = window.__own.anchor.top; return [x.id, Math.round(x.offset)]; }), ['o12', -12]); await turn(t, false); await t.page.evaluate(() => { document.querySelector('#own').style.display = ''; window.__own.anchor.hold(window.__own.draw); }); await t.settle(); t.is('wieder da, wo sie stand', place(await h.look()), ['o12', -12]); }, behaviour],
    ['Schnittstelle', async t => {
      t.is('andere Selektoren, leere und fehlende Liste, reveal mit fremder Zeile', await t.page.evaluate(async () => {
        document.querySelector('#own').remove(); const box = document.createElement('div'), r = {}; box.id = 'x'; box.style.cssText = 'height:100px;overflow:auto;position:fixed;top:0;left:0;width:200px'; const fill = n => { box.innerHTML = Array.from({ length: n }, (_, i) => `<p class="r" data-id="${i}" style="height:40px;margin:0">${i}</p>`).join(''); }; fill(20); document.body.append(box); box.children[9].classList.add('mine');
        const a = AD.createScrollanchor('#x', { rows: '.r', current: '.mine' }), none = AD.createScrollanchor('#fehlt'), empty = AD.createScrollanchor(null); r.before = a.top; a.restore(); r.current = [box.scrollTop, a.top, box.dataset.adBean]; a.top.id = 'geändert'; r.copy = a.top.id; r.result = a.hold(() => 'Ergebnis'); r.thrown = (() => { try { a.hold(() => { throw new Error('App'); }); } catch (e) { return e.message; } })();
        a.reveal(document.body); a.reveal('.fehlt'); r.foreign = box.scrollTop; a.reveal(box.children[0]); r.revealed = box.scrollTop; a.reset(); box.innerHTML = ''; a.restore(); r.empty = a.top; none.restore(); none.reset(); none.reveal('.r'); empty.restore(); r.none = [none.top, none.turning]; box.remove(); return r;
      }), { before: null, current: [306, { id: '7', offset: -26 }, 'scrollanchor'], copy: '7', result: 'Ergebnis', thrown: 'App', foreign: 306, revealed: 0, empty: null, none: [null, false] });
    }, behaviour],
  ],
  counterchecks: {
    rule: { red: ['test'], both: true, file: 'beans/scrollanchor/bean.js', from: 'l.scrollTop += b.bottom - bottom + 6;', to: 'l.scrollTop += b.bottom - bottom - 30;', steps: ['reveal'] },
    behaviour: { red: ['test', 'compare', 'picture'], file: 'beans/scrollanchor/bean.js', from: 'if (cur) reveal(l, cur);', to: '', steps: ['Gerollt und top', 'restore'] },
    structure: { red: ['compare'], file: 'beans/scrollanchor/bean.js', from: "l.dataset.adBean = 'scrollanchor'", to: "l.dataset.adBean = 'anchor'", steps: ['geöffnet'] },
  },
};
