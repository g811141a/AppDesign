// Prüfungen der Bean searchfield (Zentralkern-Architektur 7.2 und 15, APD-149). Aufruf: node tests/bean.mjs searchfield. Die Fälle Q-10, B-22 und B-23 stammen aus tests/katalog.mjs.
// Regeln anderswo geprüft: R-2.4 Kopfzeile v6/beans/navigationbar, R-1.8 Ansage-Bereich liveregion, R-4.7 übrige Tasten presentation, R-5.5 Eingabetaste in Formularen field, R-1.13 tests/beans.mjs.
import { checkPressPosition, checkSearchClearTouch, checkSearchWords } from '../../../tests/ablauf.mjs';
import { marksIn, searchfieldHandle } from './handle.mjs';

const behaviour = { dark: false };
const TOP = '#bkSf', LIST = '#bkSl', PAGE = '#rolle';
const spoken = page => page.evaluate(() => document.querySelector('.live-region')?.textContent ?? '');
const rows = (page, area, row) => page.locator(`${area} ${row}`).allTextContents();
const y = page => page.evaluate(() => Math.round(AD.scrollview.y));
const focusId = page => page.evaluate(() => document.activeElement.id);
const near = (a, b, d = 1) => Math.abs(a - b) <= d;

// Eigene Seite wie in einer App: Kopfzeile mit Mehr-Menü und Suchzeile, darunter drei Reisen mit je 14 Tagen unter einem haftenden Tabellenkopf; dazu die Suche der Liste in der Seitenleiste
const ownPage = () => {
  const places = ['Sydney', 'Melbourne', 'Zürich', 'Cairns', 'Perth', 'Hobart', 'Darwin'];
  const trips = ['Osten', 'Süden', 'Westen'].map((name, n) => ({ id: `t${n}`, name, days: Array.from({ length: 14 }, (_, i) => ({ id: `t${n}d${i}`, title: `Tag ${i + 1}: ${places[(i + n) % 7]}`, note: i === 11 ? 'Oper im Opera House ☕️' : i === 3 + n ? 'Freetour am Hafen' : 'frei' })) }));
  const own = window.__own = { trips, open: trips[0], seen: [] }, mark = (t, s) => AD.markWords(AD.esc(t), s.active ? s.words : []);
  const common = { entries: t => t.days, fields: (t, d) => [d.title, { text: d.note, html: term => AD.markWords(AD.esc(d.note), AD.searchWords(term)) }] };
  own.content = AD.createSearchfield(app, { ...common, prefix: 't', hits: () => app.querySelectorAll('#rolle mark'), row: '.irow', offset: () => app.querySelector('#head').offsetHeight, sourceItem: '#mainMore', available: () => own.available ?? true });
  own.list = AD.createSearchfield(side, { ...common, prefix: 'l', placeholder: 'In allen suchen', navigator: false, scrollView: null, linkedSearchfield: own.content, announcement: () => `${side.querySelectorAll('.side-row').length} Reisen` });
  own.commands = AD.createCommands().menu('own.more', [[own.content.command(), { items: () => [{ icon: 'share', label: 'Teilen', act() {} }] }]], { label: 'Mehr' });
  own.drawContent = () => {
    const s = own.content, days = s.visibleEntries(own.open);
    Object.assign(bar, { title: own.open.name, searchfield: s, commands: own.commands, trailingItems: [{ command: 'own.more', id: 'mainMore' }] });
    AD.setHtml(app, `${bar.html()}<div class="rolle" id="rolle"><div style="height: 300px"></div><div id="head" style="position: sticky; top: 0; height: 40px; background: var(--card)">Tage</div><div class="ilist">${days.map(d => `<div class="irow" data-day="${d.id}"><span class="t">${mark(d.title, s)}<br><small>${mark(d.note, s)}</small></span></div>`).join('') || AD.searchUnavailableHtml(s.text)}</div><div style="height: 900px"></div></div>`);
    bar.refresh();
  };
  own.drawList = () => {
    const l = own.list, some = l.active && l.text.trim() ? trips.filter(l.matches) : trips;
    AD.setHtml(side, `<div class="side-head"><h2>Reisen</h2></div>${l.html()}<div class="side-list">${some.map(t => `<button type="button" class="side-row" id="${t.id}"><span class="t"><b>${t.name}</b><small class="hits">${l.resultCountOf(t) ? `${l.resultCountOf(t)} Treffer` : ''}</small></span></button>`).join('') || '<p class="hint">Keine Treffer</p>'}</div>`);
    l.refresh();
  };
  for (const [name, s, draw] of [['Inhalt', own.content, own.drawContent], ['Liste', own.list, own.drawList]]) for (const e of ['input', 'present', 'dismiss']) s.on(e, x => { protokoll(`${name}: ${e}`, x ? `${x.text}, linked ${x.linked}` : ''); draw(); if (x?.linked && s === own.list) own.drawContent(); if (x?.linked && s === own.content) own.drawList(); });
  window.__searchfields = { content: own.content, list: own.list }; own.drawContent();
};
// Treffer direkt unter Suchzeile und Tabellenkopf (40 px), 12 px Abstand
const placeOfHit = page => page.evaluate(() => { const m = document.querySelector('mark.ad-searchfield-current').closest('.irow').getBoundingClientRect(), b = document.querySelector('#bar').getBoundingClientRect(); return { below: Math.round(m.top - b.bottom), bar: Math.round(b.top), window: scrollY }; });
const BELOW = { below: 52, bar: 0, window: 0 };

export default {
  objects: () => window.__searchfields ?? {},
  steps: [
    ['Zu', async t => {   // die Vorführung noch einmal aufbauen und dabei ihre zwei Beans merken
      await t.page.evaluate(() => { const create = AD.createSearchfield, made = []; AD.createSearchfield = (...a) => { const b = create(...a); made.push(b); return b; }; abmelden(); abmelden = getBean('searchfield').demo(app.querySelector('#bkProbe'), protokoll, bar); AD.createSearchfield = create; window.__searchfields = { content: made[0], list: made[1] }; }); await t.settle();
      t.is('beide zu, alles zu sehen', [await searchfieldHandle(t.page, 'bk').isOpen(), await searchfieldHandle(t.page, 'bkl').isOpen(), (await rows(t.page, TOP, '.irow')).length, (await rows(t.page, LIST, '.bk-kachel')).length], [false, false, 4, 3]);
    }],
    ['Offen und leer', async t => {
      const h = searchfieldHandle(t.page, 'bk'); await t.events(); await t.page.locator('#bkSfOpen').click(); await t.settle(); const l = await h.layout();
      t.is('R-2.3 leer: Platzhalter, Pfeile gesperrt', [await h.look(), await h.focused(), await t.events()], [{ placeholder: 'Suchen', text: '', count: null, clear: null, previous: false, next: false }, true, ['present']]);
      t.is('Namen für VoiceOver', await h.names(), ['Voriger Treffer', 'Nächster Treffer', 'Suche beenden']);
      t.ok(`Maße: 44 px hoch, Kapsel, 12 px Abstand (${JSON.stringify([l.input.height, l.gap, l.radius])})`, [l.input, l.navigator, l.close].every(b => near(b.height, 44)) && l.gap === 12 && l.radius >= 22);
      t.ok('Aufbau: Lupe im Feld links, rechts daneben Pfeile, dann x am rechten Rand', l.icon.left > l.input.left && l.icon.right < l.input.left + 44 && near(l.previous.left - l.input.right, 12, 2) && l.next.left >= l.previous.right - 1 && near(l.close.left - l.navigator.right, 12) && near(l.close.right, l.row.right));
      t.is('Fokus ohne blauen Rahmen', l.outline, 'none'); t.ok('schwebend', l.shadow !== 'none');
    }],
    ['Sydney', async t => {
      const h = searchfieldHandle(t.page, 'bk'); await h.remember(); let same = true; for (const k of 'Sydney') { await h.type(k); same &&= await h.isSame(); }
      t.ok('beim Tippen bleibt es dasselbe Feld mit Fokus', same); await t.settle(); const l = await h.layout(), m = await marksIn(t.page, TOP);
      t.is('APD-142/Q-10 ‚1 von 3‘, ⌃ gesperrt', await h.look(), { placeholder: 'Suchen', text: 'Sydney', count: '1 von 3', clear: true, previous: false, next: true });
      t.is('nur Einträge mit Treffern, alle markiert, der erste ist der aktuelle in eigener Farbe', [(await rows(t.page, TOP, '.irow')).length, m], [3, { texts: ['Sydney', 'Sydney', 'Sydney'], current: [0], distinct: true }]);
      t.is('Ereignisse und Ansage', [(await t.events()).at(-1), await spoken(t.page)], ['input – Sydney', '3 Treffer']);
      t.ok('Anzeige rechts im Feld, dahinter ⓧ, der Begriff läuft nicht darunter', l.clear.right <= l.input.right + 1 && l.count.right <= l.cross.left && l.textEnd <= l.count.left && l.count.left > l.input.left + l.input.width / 2);
      t.ok('ⓧ mindestens 44 px zum Antippen, das Zeichen 20 px', l.clear.width >= 44 && l.clear.height >= 44 && near(l.cross.width, 20));
    }],
    ['Drücken verschiebt nichts (B-17)', async t => { t.is('APD-124/B-17', await checkPressPosition(t.page), []); }, behaviour],
    // ‚beim Blättern mit ⌃ ⌄ geht die Tastatur zu‘ steht nicht im Code der Bean, und die Prüfseite lässt den Fokus wie Safari im Feld: nur am Gerät zu sehen, siehe Stand-Datei
    ['Zweiter Treffer', async t => { const h = searchfieldHandle(t.page, 'bk'); await h.next(); await t.settle(); t.is('APD-142/Q-10 ⌄', [(await h.look()).count, (await marksIn(t.page, TOP)).current, await spoken(t.page)], ['2 von 3', [1], 'Treffer 2 von 3']); }],
    ['Letzter Treffer', async t => { const h = searchfieldHandle(t.page, 'bk'); await h.next(); await t.settle(); t.is('APD-142/Q-10 ⌄ gesperrt', await h.look(), { placeholder: 'Suchen', text: 'Sydney', count: '3 von 3', clear: true, previous: true, next: false }); }],
    ['Kein Umlauf', async t => {
      const h = searchfieldHandle(t.page, 'bk'), at = () => t.page.evaluate(() => { const s = window.__searchfields.content; return [s.highlightedResultIndex, s.resultCount]; });
      await h.input.focus(); await h.press('Enter'); t.is('Eingabetaste am letzten', await at(), [2, 3]); await t.page.evaluate(() => window.__searchfields.content.findNext()); t.is('findNext am letzten', await at(), [2, 3]);
      await h.previous(); await h.previous(); t.is('⌃ zurück zum ersten', await at(), [0, 3]); await t.page.evaluate(() => window.__searchfields.content.findPrevious()); t.is('findPrevious am ersten', await at(), [0, 3]);
      await h.input.focus(); await h.press('Enter'); t.is('Eingabetaste springt weiter, der Fokus bleibt', [await at(), await h.focused()], [[1, 3], true]);
    }, behaviour],
    ['Ohne Treffer', async t => { const h = searchfieldHandle(t.page, 'bk'); await h.fill('zqx'); await t.settle(); t.is('‚0‘, beide Pfeile gesperrt', [await h.look(), await rows(t.page, TOP, '.irow'), await spoken(t.page)], [{ placeholder: 'Suchen', text: 'zqx', count: '0', clear: true, previous: false, next: false }, ['Keine Treffer'], 'Keine Treffer']); }],
    ['Geleert mit ⓧ', async t => { const h = searchfieldHandle(t.page, 'bk'); await t.events(); await h.clear(); await t.settle(); t.is('APD-142/Q-10 leer, der Cursor bleibt, alles wieder da', [await h.look(), await h.focused(), await t.events(), (await rows(t.page, TOP, '.irow')).length], [{ placeholder: 'Suchen', text: '', count: null, clear: null, previous: false, next: false }, true, ['input – '], 4]); }],
    ['Finger auf ⓧ (B-22, B-23)', async t => { t.is('APD-124/B-22, APD-124/B-23', await checkSearchClearTouch(t.page, { input: '#bksearch', clear: '#bksclear', text: 'Sydney' }), []); }, behaviour],
    ['Suche beendet', async t => { const h = searchfieldHandle(t.page, 'bk'); await t.events(); await h.close(); await t.settle(); t.is('APD-142/Q-10 zu, Fokus zurück, Begriff weg', [await h.isOpen(), await focusId(t.page), await t.events(), await t.page.evaluate(() => window.__searchfields.content.text), (await marksIn(t.page, TOP)).texts], [false, 'bkSfOpen', ['dismiss'], '', []]); }],

    ['Liste offen', async t => { const h = searchfieldHandle(t.page, 'bkl'); await t.page.locator('#bkSlOpen').click(); await t.settle(); t.is('ohne Pfeile und Anzeige', [await h.look(), await h.names(), await h.focused()], [{ placeholder: 'In allen suchen', text: '', count: null, clear: null, previous: null, next: null }, ['Suche beenden'], true]); }],
    ['Liste gefiltert', async t => { const h = searchfieldHandle(t.page, 'bkl'); await h.remember(); await h.type('Sydney'); await t.settle(); t.is('APD-142/Q-10 zwei Kacheln, markiert, eigene Ansage, dasselbe Feld', [(await rows(t.page, LIST, '.bk-kachel')).length, (await marksIn(t.page, LIST)).texts, await spoken(t.page), await h.isSame(), (await h.look()).clear], [2, ['Sydney', 'Sydney'], '2 von 3 Kacheln', true, true]); }],
    ['Liste: Eingabetaste schließt nur die Tastatur (R-5.5)', async t => { const h = searchfieldHandle(t.page, 'bkl'); await h.press('Enter'); t.is('Fokus weg, Begriff bleibt', [await h.focused(), await h.text()], [false, 'Sydney']); }, behaviour],
    ['Liste: Finger auf ⓧ (B-22, B-23)', async t => { t.is('APD-124/B-22, APD-124/B-23', await checkSearchClearTouch(t.page, { input: '#bklsearch', clear: '#bklsclear', text: 'Sydney' }), []); }, behaviour],
    ['Liste ohne Treffer', async t => { const h = searchfieldHandle(t.page, 'bkl'); await h.fill('zqx'); await t.settle(); t.is('Keine Treffer', [await t.page.locator(`${LIST} .hint`).textContent(), await spoken(t.page)], ['Keine Treffer', 'Keine Treffer']); }],
    ['Liste: nur ein Leerzeichen', async t => { const h = searchfieldHandle(t.page, 'bkl'); await h.fill(' '); await t.settle(); t.is('ⓧ steht schon da, gefiltert wird nichts', [(await h.look()).clear, (await rows(t.page, LIST, '.bk-kachel')).length], [true, 3]); await h.clear(); t.is('ⓧ zeigt alle, der Fokus bleibt', [await h.text(), (await rows(t.page, LIST, '.bk-kachel')).length, await h.focused()], ['', 3, true]); }, behaviour],
    ['Liste zu', async t => { const h = searchfieldHandle(t.page, 'bkl'); await h.close(); await t.settle(); t.is('zu, Fokus zurück', [await h.isOpen(), await focusId(t.page)], [false, 'bkSlOpen']); }],

    ['Eigene Seite', async t => { await t.page.evaluate(ownPage); await t.settle(); await t.page.evaluate(() => AD.scrollview.to(500)); await t.settle(); t.is('gerollt', await y(t.page), 500); }],
    // Klick ohne Finger: Sonst misst das Menü seinen Platz an der Schaltfläche, während sie sich vom Finger zurückbewegt, und steht einmal 0,02 px anders
    ['Mehr-Menü', async t => { await t.page.locator('#mainMore').evaluate(b => b.click()); await t.settle(); t.is('‚Suchen‘ mit Lupe zuerst, darunter ein Strich', await t.page.locator('.menu').evaluate(m => [...m.children].slice(0, 3).map(e => e.classList.contains('line') ? 'Strich' : `${e.textContent.trim()}${e.querySelector('svg') ? ' mit Zeichen' : ''}`)), ['Suchen mit Zeichen', 'Strich', 'Teilen mit Zeichen']); }],
    ['Suche im Inhalt', async t => {
      await t.events(); await t.page.getByText('Suchen', { exact: true }).click(); await t.settle(); const h = searchfieldHandle(t.page, 't'), l = await h.layout(), bar = await t.page.locator('#bar').evaluate(b => { const r = b.getBoundingClientRect(), c = getComputedStyle(b), t = b.querySelector('#mainMore').getBoundingClientRect(); return { width: r.width - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight), title: t.bottom, bottom: r.bottom }; });
      t.is('ganz nach oben, Fokus im Feld, Menü zu, Mehr-Schaltfläche normal', [await y(t.page), await h.focused(), await t.page.locator('.menu').count(), await t.page.locator('#mainMore').evaluate(b => b.classList.contains('on')), await t.events()], [0, true, 0, false, ['Inhalt: present']]);
      t.ok(`zweite Zeile der Kopfzeile über die volle Breite (${l.row.width} von ${bar.width} px)`, near(l.row.width, bar.width) && l.row.top >= bar.title && l.row.bottom <= bar.bottom);
    }],
    ['Treffer direkt unter der Suchzeile', async t => {
      const h = searchfieldHandle(t.page, 't');
      const r = await h.input.evaluate(async f => { const began = performance.now(), at = {}, take = n => { at[n] ??= performance.now() - began; }; AD.scrollview.element.addEventListener('scroll', () => take('jump'), { once: true });
        const o = new MutationObserver(() => { if (/^\d+ Treffer$/.test(document.querySelector('.live-region')?.textContent)) take('spoken'); }); o.observe(document.body, { subtree: true, childList: true, characterData: true });
        f.value = 'opera'; f.dispatchEvent(new Event('input', { bubbles: true })); const marks = document.querySelectorAll('#rolle mark').length; await new Promise(r => setTimeout(r, 1000)); o.disconnect(); return { marks, ...at }; });
      t.is('sofort markiert', r.marks, 1); t.ok(`erst nach der Tipp-Pause gesprungen (${r.jump} ms) und angesagt (${r.spoken} ms)`, r.jump >= 490 && r.spoken >= 690); await t.settle();
      t.is('gefiltert, darum schon oben genug', (await h.look()).count, '1 von 1');
    }, behaviour],
    ['Mehrere Treffer', async t => { const h = searchfieldHandle(t.page, 't'); await h.fill('frei'); await t.settle(); t.is('Treffer unter Suchzeile und Tabellenkopf', [(await h.look()).count, await placeOfHit(t.page)], ['1 von 12', BELOW]); }],
    ['Fünfter Treffer', async t => { const h = searchfieldHandle(t.page, 't'); await t.page.evaluate(() => { for (let i = 0; i < 3; i++) window.__searchfields.content.findNext(); }); await h.next(); await t.settle(); t.is('weiter unten, Kopf- und Suchzeile fest', [(await h.look()).count, await placeOfHit(t.page)], ['5 von 12', BELOW]); t.ok('gerollt', await y(t.page) > 100); }],
    ['Wischen schließt die Tastatur (R-2.1)', async t => {
      const h = searchfieldHandle(t.page, 't'), swipe = on => t.page.locator(on).first().evaluate(e => { const m = new Event('touchmove', { bubbles: true, cancelable: true }); e.dispatchEvent(m); return m.defaultPrevented; });
      await h.input.focus(); t.is('im Suchfeld selbst nicht', [await swipe('.ad-searchfield-box'), await h.focused()], [false, true]); t.is('im Inhalt: Tastatur zu, die Seite rollt dabei nicht', [await swipe('#rolle .irow'), await h.focused()], [true, false]); t.is('das nächste Wischen rollt wieder', await swipe('#rolle .irow'), false);
    }, behaviour],
    ['ⓧ im Inhalt', async t => { const h = searchfieldHandle(t.page, 't'); await t.page.evaluate(() => AD.scrollview.to(300)); await h.clear(); await t.settle(); t.is('ganz nach oben, Fokus bleibt', [await y(t.page), await h.focused(), await h.text()], [0, true, '']); }],
    ['Mehrere Wörter', async t => {
      const h = searchfieldHandle(t.page, 't'), of = async term => { await h.fill(term); return [(await h.look()).count, (await marksIn(t.page, PAGE)).texts]; };
      t.is('jedes Wort irgendwo in der Reise, alle markiert', await of('OPERA zurich'), ['1 von 3', ['Zürich', 'Zürich', 'Opera']]); t.is('Reihenfolge egal', (await of('zurich opera'))[0], '1 von 3');
      t.is('fehlt ein Wort, passt nichts', (await of('opera strasse'))[0], '0'); t.is('„…“ genaue Folge', await of('„Opera House“'), ['1 von 1', ['Opera House']]); t.is('„…“ verkehrt', (await of('„House Opera“'))[0], '0'); t.is('Smiley', await of('☕'), ['1 von 1', ['☕️']]);
    }, behaviour],
    ['Wörter und Markierung einzeln (R-2.3)', async t => { t.is('APD-63/A-1 bis APD-63/A-8, APD-122/S-7', await checkSearchWords(t.page), []); }, behaviour],
    ['Zürich', async t => { const h = searchfieldHandle(t.page, 't'); await h.fill('zurich'); await t.settle(); t.is('ohne Akzente', (await marksIn(t.page, PAGE)).texts, ['Zürich', 'Zürich']); }],
    ['iPhone quer (R-2.4)', async t => { if (!t.phone) return; await t.resize(812, 402); const l = await searchfieldHandle(t.page, 't').layout(); t.ok(`32 px hoch (${l.input.height}, ${l.navigator.height}, ${l.close.height})`, [l.input, l.navigator, l.close].every(b => near(b.height, 32))); await t.resize(402, 812); }, behaviour],
    ...['ax2', 'ax5'].map(size => [`Schrift ${size}`, async t => { await t.textSize(size); const l = await searchfieldHandle(t.page, 't').layout(); t.ok(`R-1.10 alles in der Zeile, nichts übereinander (${JSON.stringify(l.row)})`, l.row.right <= t.page.viewportSize().width && near(l.close.right, l.row.right) && l.input.right <= l.navigator.left && l.navigator.right <= l.close.left && l.count.left > l.input.left); }, behaviour]),
    ['Schrift zurück', async t => { await t.textSize(null); }, behaviour],
    ['Suche im Inhalt beendet', async t => { const h = searchfieldHandle(t.page, 't'); await t.page.evaluate(() => AD.scrollview.to(200)); await h.close(); await t.settle(); t.is('zu, ganz oben, alle Tage, Fokus auf Mehr', [await h.isOpen(), await y(t.page), (await rows(t.page, PAGE, '.irow')).length, await focusId(t.page), (await marksIn(t.page, PAGE)).texts], [false, 0, 14, 'mainMore', []]); }],
    ['⌘F (R-4.7)', async t => {
      const h = searchfieldHandle(t.page, 't'), key = async () => { await h.press('Meta+f'); await t.settle(); };
      await key(); t.is('APD-91/S-8 öffnet die Suche', [await h.isOpen(), await h.focused()], [true, true]); await h.type('ab'); await h.input.evaluate(f => f.blur()); await key(); t.is('APD-91/S-10 offen: nur der Cursor', [await h.text(), await h.focused()], ['ab', true]);
      await h.close(); await t.page.locator('#mainMore').click(); await t.settle(); await key(); t.is('APD-91/S-11 bei offenem Menü nichts', [await h.isOpen(), await t.page.locator('.menu').count()], [false, 1]); await h.press('Escape'); await t.settle();
      await t.page.evaluate(() => { AD.alert.showModal('Hinweis', 'Text'); }); await t.settle(); await key(); t.is('bei offenem Fenster nichts', await h.isOpen(), false); await h.press('Escape'); await t.settle();
      await t.page.evaluate(() => { window.__own.available = false; }); await key(); t.is('available nein: weder ⌘F noch Menüpunkt', [await h.isOpen(), await t.page.evaluate(() => window.__own.content.command().items())], [false, []]); await t.page.evaluate(() => { window.__own.available = true; });
    }, behaviour],

    ['Zentrale Liste', async t => {
      if (t.phone) { await t.page.locator('#back').click(); await t.settle(); } await t.page.evaluate(() => { window.__own.drawList(); window.__own.list.present(); }); await t.settle(); const h = searchfieldHandle(t.page, 'l'), l = await h.layout(); await t.events(); await h.type('hafen perth'); await t.settle();
      t.is('Kacheln mit ‚N Treffer‘', [await rows(t.page, '#side', '.side-row'), await spoken(t.page)], [['Osten3 Treffer', 'Süden3 Treffer', 'Westen3 Treffer'], '3 Reisen']);
      t.ok('Suchzeile unter dem Kopf über die Breite der Liste', l.row.top >= await t.page.locator('.side-head').evaluate(e => e.getBoundingClientRect().bottom) - 1 && l.close.right > l.row.right - 2);
    }],
    ['Zentrale Liste ohne Treffer', async t => { const h = searchfieldHandle(t.page, 'l'); await h.fill('strasse'); await t.settle(); t.is('Keine Treffer', await t.page.locator('#side .hint').textContent(), 'Keine Treffer'); }],
    ['Beide Suchfelder offen', async t => {
      const h = searchfieldHandle(t.page, 'l'), c = searchfieldHandle(t.page, 't');
      await t.page.evaluate(() => { const o = window.__own; o.content.active = true; o.content.text = o.list.text = 'hafen'; o.drawContent(); o.drawList(); }); await t.settle(); await t.events();
      t.is('1 von N wie in der Kachel', [(await rows(t.page, '#side', '.side-row'))[0], (await c.look()).count], ['Osten1 Treffer', '1 von 1']);
      await h.input.focus(); await h.press('End'); await h.type(' perth'); await t.settle(); const events = await t.events();
      t.is('am iPad 1:1, am iPhone bleibt der Inhalt', [await c.text(), events.at(-1), await h.focused()], [t.phone ? 'hafen' : 'hafen perth', `Liste: input · hafen perth, linked ${!t.phone}`, true]);
    }],
    ['Eingabe im Inhalt kommt in die Liste', async t => { if (t.phone) return; const c = searchfieldHandle(t.page, 't'); await c.fill('sydney'); await t.settle(); t.is('1:1', [await searchfieldHandle(t.page, 'l').text(), (await t.events()).at(-1)], ['sydney', 'Inhalt: input · sydney, linked true']); }, behaviour],

    ['Schnittstelle', async t => {
      t.is('zählen, filtern, Umfang, Werte setzen, abmelden', await t.page.evaluate(() => {
        const trip = { days: ['Sydney Oper', 'Sydney Hafen', 'Perth'] }, box = document.createElement('div'), base = { entries: t => t.days, fields: (t, d) => [d, null, { text: '' }] }, seen = []; document.body.append(box);
        const item = AD.createSearchfield(box, base), entry = AD.createSearchfield(box, { ...base, scope: 'entry', text: 'sydney oper', active: true }), plain = AD.createSearchfield(box), off = item.on('input', () => seen.push('input')); item.on('gibtesnicht', () => {})();
        const closed = [item.html(), item.matches(trip), item.visibleEntries(trip), item.resultCountOf(trip), item.text]; item.active = true; const empty = [item.matches(trip), item.visibleEntries(trip).length]; item.text = 'sydney oper';
        const r = { closed, empty, item: [item.matches(trip), item.visibleEntries(trip), item.resultCountOf(trip), item.words], entry: [entry.matches(trip), entry.visibleEntries(trip), entry.resultCountOf(trip), entry.active, entry.text] };
        entry.text = 'oper hafen'; r.entryApart = entry.matches(trip); item.text = 'oper hafen'; r.itemApart = item.matches(trip); item.text = '<b>"'; box.innerHTML = item.html(); r.escaped = [box.querySelector('input').value, box.querySelector('b')]; item.refresh();
        const f = box.querySelector('input'), type = x => { f.value = x; f.dispatchEvent(new Event('input')); }; const silent = [...seen]; type('a'); off(); type('b'); r.events = [silent, [...seen], item.text]; r.defaults = [plain.resultCount, plain.highlightedResultIndex, plain.visibleEntries('x'), plain.linkedSearchfield]; r.command = plain.command().items().map(x => x.label ?? x);
        r.field = ['type', 'autocomplete', 'autocapitalize', 'enterkeyhint'].map(k => f.getAttribute(k)); box.remove(); return r;
      }), { closed: ['', false, ['Sydney Oper', 'Sydney Hafen', 'Perth'], 0, ''], empty: [false, 3], item: [true, ['Sydney Oper', 'Sydney Hafen'], 3, ['sydney', 'oper']], entry: [true, ['Sydney Oper'], 2, true, 'sydney oper'], entryApart: false, itemApart: true, escaped: ['<b>"', null], events: [[], ['input'], 'b'], defaults: [0, 0, ['x'], null], command: ['Suchen', 'line'], field: ['search', 'off', 'off', 'search'] });
    }, behaviour],
  ],
  counterchecks: {
    rule: { red: ['test'], both: true, file: 'beans/searchfield/bean.js', from: 'if (next < 0 || next >= n) return;', to: 'if (next < 0) return; if (next >= n) { stand.index = 0; return zeigen(true); }', steps: ['Zu', 'Offen und leer', 'Sydney', 'Zweiter Treffer', 'Letzter Treffer', 'Kein Umlauf'] },
    behaviour: { red: ['test', 'compare', 'picture'], file: 'beans/searchfield/bean.js', from: '- (offset?.() || 0) - 12', to: '- 12', steps: ['Eigene Seite', 'Mehr-Menü', 'Suche im Inhalt', 'Mehrere Treffer', 'Fünfter Treffer'] },
    structure: { red: ['compare'], file: 'beans/searchfield/bean.js', from: 'enterkeyhint="search"', to: 'enterkeyhint="done"', steps: ['Offen und leer'] },
    appearance: { red: ['picture'], file: 'beans/searchfield/bean.css', from: 'left: 12px; color: var(--muted);', to: 'left: 12px; color: var(--ink);', steps: ['Offen und leer'] },
  },
};
