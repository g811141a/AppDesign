// Prüfungen der Bean swipeactions (Zentralkern-Architektur 7.2 und 15, APD-149). Aufruf: node tests/bean.mjs swipeactions. Y-8 (APD-136) stammt aus tests/katalog.mjs, die Fälle W-1 bis W-102 (APD-30) aus checkWischen in tests/ablauf.mjs.
// Anderswo geprüft: Lage und Wachsen von Menü und Sprechblase menu und presentation (R-4.13, R-1.4), langes Drücken longpress (R-3.5), Löschen ohne Abfrage recentlydeleted (R-4.12, R-7.10), Seitenleiste ausblenden splitview, Messmodus measure (W-67), R-1.13 tests/beans.mjs.
// Safari nimmt dem Finger die Geste (W-65): hier nur, dass touchmove verhindert wird. Nur am Gerät: Wischgefühl.
import { swipeactionsHandle } from './handle.mjs';

const behaviour = { dark: false };
const LIST = '#bkListe', K1 = '[data-k="k1"]', K2 = '[data-k="k2"]', K3 = '[data-k="k3"]';
const near = (a, b, d = 1) => Math.abs(a - b) <= d;
const h = t => swipeactionsHandle(t.page, LIST);
const WIDE = 165;   // zwei Kapseln: 11 + 66 + 11 + 66 + 11
const spring = ms => (x => 1 - (1 + x) * Math.exp(-x))(12.6 * ms / 1000) / (1 - (1 + 12.6 * 0.75) * Math.exp(-12.6 * 0.75));   // Notizen: Antwortzeit 0,5 s
const NAME = 'Erster Eintrag: Rom, Florenz, Siena und Lucca', SECOND = 'Zweiter Eintrag mit einem langen Titel, der umbricht';
const open = async (t, row = K1, dx = -120) => { await h(t).drag(row, [dx, 0]); await h(t).release(); await t.settle(); };
const isOpen = async (t, row = K1) => (await h(t).look(row)).moved > 0;
const popText = page => page.locator('.pop p').allTextContents();
const seen = l => l.buttons.map(b => [b.scale, b.opacity]);
// Eigene Liste mit einer Kachel, die auch auf langes Drücken hört
const ownRows = () => {
  const list = document.createElement('div'); list.id = 'ownList'; list.innerHTML = '<div id="ownRow" style="height:60px">Kachel</div>'; document.querySelector('#bkProbe').prepend(list); window.ownSwipe = AD.createSwipeactions(list, { rows: '#ownRow', actions: () => [{ label: 'Weg', shortTitle: 'Weg', act() {} }] });
  const e = list.firstElementChild; window.ownPresses = 0; window.ownLifted = false; AD.createLongpress(e, { minimumPressDuration: 120, allowableMovement: 1000, liftDelay: 40 }).on('longpress', () => { ownPresses++; });
  new MutationObserver(() => { if (e.classList.contains('lifted')) ownLifted = true; }).observe(e, { attributes: true });
};

export default {
  steps: [
    ['Ansehen', async t => { await h(t).show(); await t.settle(); t.is('W-59, R-1.8 geschlossen: keine Kapsel im Dokument, die Kachel ist eine Schaltfläche', [await h(t).count(), await t.page.locator(`${LIST} ${K1}`).evaluate(e => e.tagName)], [0, 'BUTTON']); t.is('W-65 senkrecht rollt der Browser', await t.page.locator(LIST).evaluate(e => getComputedStyle(e).touchAction), 'pan-y pinch-zoom'); }],
    ['100 px gezogen', async t => { t.is('W-28 touchmove verhindert', await h(t).drag(K1, [-100, 0]), true); await t.settle(); const l = await h(t).look(K1); t.is('folgt dem Finger', l.moved, 100); t.is('R-7.8 frei ist erst die äußere Kapsel', seen(l), [[0.001, 0], [1, 1]]); t.is('erst offen erreichbar', l.inert, true); t.is('noch nichts gemeldet', await t.events(), []); }],
    ['Ganz aufgezogen', async t => { await h(t).move(-WIDE); await t.settle(); t.is('beide da', seen(await h(t).look(K1)), [[1, 1], [1, 1]]); }],
    ['Weit gezogen', async t => {   // kein Durchwischen
      await h(t).move(-WIDE - 300); await t.settle(); const l = await h(t).look(K1), over = l.moved - WIDE; t.ok(`W-93 höchstens 60 px weiter (${over})`, over > 30 && over < 60); t.is('W-93 höchstens 6 % größer', l.buttons.map(b => b.scale), [1.06, 1.06]); t.ok(`die Kapseln rücken anteilig mit (${l.buttons.map(b => b.shift)})`, l.buttons[0].shift < l.buttons[1].shift && l.buttons[1].shift < 0 && l.buttons[0].shift >= -over);
    }],
    ['Losgelassen, offen', async t => {
      await h(t).release(); await t.settle(); const l = await h(t).look(K1), [a, b] = l.buttons;
      t.is('W-94 federt auf offen, löst nichts aus; W-9 tippt nicht an', [l.moved, await t.events(), await popText(t.page)], [WIDE, [`toggle · open · ${NAME}`], []]); t.is('W-3 Reihenfolge wie im Kontextmenü, Löschen ganz außen', l.buttons.map(x => [x.name, x.word]), [['Einstellungen', 'Einstellen'], [`‚${NAME}‘ löschen`, 'Löschen']]);
      t.is('66 × 44, rund, Symbol und Wort ohne eigenen Namen', l.buttons.map(x => [x.size, x.round, x.icon, x.wordHidden, x.wordFont]), Array(2).fill([[66, 44], '999px', 'true', 'true', 11])); t.is('W-92 überall 11 px Abstand', [a.gapLeft, b.gapLeft, b.gapRight], [11, 11, 11]); t.ok('Wort darunter, ganz zu sehen; die Kapseln liegen neben der Kachel, nicht darin', l.buttons.every(x => x.wordBelow && x.wordWhole && x.wordIn && !x.inRow));
      t.ok(`W-55 Löschen rot mit weißem Symbol (${b.back})`, b.colour === 'rgb(255, 255, 255)' && b.back !== a.back); t.is('jetzt erreichbar', l.inert, false);
    }],
    ['Offene Kachel angetippt', async t => { await t.page.locator(`${LIST} ${K1}`).click({ position: { x: 200, y: 20 } }); await t.settle(); t.is('W-4 schließt und öffnet nichts', [await h(t).count(), await t.events()], [0, [`toggle · closed · ${NAME}`]]); }],
    ['Halbe Breite', async t => {
      const out = []; for (const dx of [-82, -84]) { await h(t).drag(K1, [dx, 0]); await h(t).release(); await t.settle(); out.push([await isOpen(t), await t.events()]); }
      t.is('W-2 bis zur Hälfte (82,5 px) federt sie zurück, darüber bleibt sie offen', out, [[false, []], [true, [`toggle · open · ${NAME}`]]]);
    }, behaviour],
    ['Andere Kachel gewischt', async t => { if (!await isOpen(t)) await open(t); await t.events(); await h(t).drag(K2, [-120, 0]); await h(t).release(); await t.settle(); t.is('W-6 nie zwei offen', [await isOpen(t), await isOpen(t, K2), await h(t).count(), await t.events()], [false, true, 1, [`toggle · closed · ${NAME}`, `toggle · open · ${SECOND}`]]); }],
    ['Zurückgewischt', async t => { await h(t).drag(K2, [100, 0]); await t.settle(); const l = await h(t).look(K2); t.is('W-7 folgt nach rechts, erst vergeht die innere, dann die äußere', [l.moved, seen(l)], [WIDE - 100, [[0.001, 0], [0.001, 0]]]); await h(t).move(60); await t.settle(); t.is('bei 105 px ist die äußere wieder da', seen(await h(t).look(K2)), [[0.001, 0], [1, 1]]); }],
    ['Zurückgewischt, zu', async t => { await h(t).move(100); await h(t).release(); await t.settle(); t.is('zu, einmal gemeldet', [await h(t).count(), await t.events()], [0, [`toggle · closed · ${SECOND}`]]); }],
    ['Daneben angetippt', async t => {
      await open(t); await t.events(); await t.page.locator(`${LIST} ${K2}`).click(); await t.settle(); t.is('W-5 andere Kachel: schließt nur, löst nichts aus', [await h(t).count(), await t.events()], [0, [`toggle · closed · ${NAME}`]]);
      await open(t); await t.events(); await t.page.evaluate(() => { const b = document.createElement('button'); b.id = 'ownOutside'; b.textContent = 'Außerhalb'; b.onclick = () => protokoll('außerhalb'); document.querySelector('#bkListe').before(b); }); await t.page.locator('#ownOutside').click(); await t.settle(); t.is('W-43 außerhalb der Liste: schließt und wirkt sofort', [await h(t).count(), await t.events()], [0, [`toggle · closed · ${NAME}`, 'außerhalb']]); await t.page.evaluate(() => document.querySelector('#ownOutside').remove());
    }, behaviour],
    ['Tastatur', async t => {
      await open(t); await t.events(); await t.page.locator(`${LIST} ${K1}`).focus(); const reached = []; for (let i = 0; i < 2; i++) { await t.page.keyboard.press(t.browser === 'webkit' ? 'Alt+Tab' : 'Tab'); reached.push((await h(t).look(K1)).focus); } t.is('W-60 Tab erreicht die Kapseln in ihrer Reihenfolge', reached, ['Einstellungen', `‚${NAME}‘ löschen`]);
      await t.page.keyboard.press('Escape'); await t.settle(); t.is('W-11 Escape schließt, der Fokus geht auf die Kachel', [await h(t).count(), (await h(t).look(K1)).focus, await t.events()], [0, 'Kachel', [`toggle · closed · ${NAME}`]]);
    }, behaviour],
    ['Kein Wischen', async t => {
      const out = {}; for (const [name, row, ...path] of [['nach rechts', K1, [60, 0]], ['senkrecht', K1, [-4, 60]], ['zu schräg', K1, [-60, 55]], ['unter 10 px', K1, [-9, 0]], ['ohne Aktionen', K3, [-100, 0]]]) { const held = await h(t).drag(row, ...path); out[name] = [(await h(t).look(row)).moved, held, await h(t).count()]; await h(t).cancel(); await t.settle(); }
      t.is('W-8, W-26, W-27, W-37', out, Object.fromEntries(['nach rechts', 'senkrecht', 'zu schräg', 'unter 10 px', 'ohne Aktionen'].map(n => [n, [0, false, 0]]))); t.is('W-28 leicht schräg wischt', [await h(t).drag(K1, [-60, 45]), (await h(t).look(K1)).moved], [true, 60]); await h(t).cancel(); await t.settle(); await t.events();
    }, behaviour],
    ['Abgebrochen', async t => {
      await h(t).drag(K1, [-120, 0]); await h(t).cancel(); await t.settle(); const first = await isOpen(t); await h(t).drag(K1, [-120, 0]); await h(t).secondFinger(); await t.settle(); const second = await isOpen(t); await h(t).cancel(); await open(t); await h(t).drag(K1, [120, 0]); await h(t).cancel(); await t.settle();
      t.is('W-39 Abbruch und zweiter Finger: Zustand wie vorher, zu bzw. offen', [first, second, await isOpen(t), await t.events()], [false, false, true, [`toggle · open · ${NAME}`]]);
    }, behaviour],
    ['Liste rollt, neu gebaut', async t => {
      await t.page.evaluate(() => document.querySelector('#rolle').dispatchEvent(new Event('scroll'))); await t.settle(); const rolled = await h(t).count(); await open(t); await t.page.locator(LIST).evaluate(l => l.append(document.createElement('p'))); await t.settle(); const rebuilt = await h(t).count(); await t.page.locator(LIST).evaluate(l => l.lastElementChild.remove()); await open(t); await t.page.locator('.bk-kopf').evaluate(e => e.dispatchEvent(new Event('scroll'))); await t.settle(); const other = await isOpen(t);
      t.is('W-29 Rollen und Neuaufbau schließen, Rollen anderswo nicht', [rolled, rebuilt, other], [0, 0, true]); await t.events();
    }, behaviour],
    ['Gedreht', async t => {
      await (t.phone ? t.resize(812, 402) : t.resize(802, 1194)); t.is('W-41 Drehen schließt', [await h(t).count(), (await t.events()).at(-1)], [0, `toggle · closed · ${NAME}`]); await h(t).show(); await t.settle(); await h(t).drag(K1, [-100, 0]); await (t.phone ? t.resize(402, 812) : t.resize(1194, 802)); t.is('W-40 Drehen beim Ziehen bricht ab', [await h(t).count(), await t.events()], [0, []]); await h(t).cancel(); await h(t).show(); await t.settle();
    }, behaviour],
    ['Einstellen', async t => { await open(t); await t.events(); await h(t).choose('Einstellungen'); await t.settle(); t.is('W-12 Aktion läuft, die Kachel schließt', [await t.events(), await h(t).count()], [['Aktion ‚Einstellen‘', `toggle · closed · ${NAME}`], 0]); }, behaviour],
    ['Löschen fragt', async t => {
      await open(t); await t.events(); await h(t).choose(`‚${NAME}‘ löschen`); await t.settle(); t.is('W-13, R-4.12 Sprechblase, nichts geschehen, die Kachel bleibt offen', [await popText(t.page), await t.events(), await isOpen(t)], [[`‚${NAME}‘ löschen? (nur Vorführung – nichts wird gelöscht)`], [], true]);
      t.is('W-22 das Grau lässt Kachel und Kapseln frei', await t.page.evaluate(() => { const l = document.querySelector('.layer.mit-loch .schleier-loch')?.getBoundingClientRect(), a = document.querySelector('#bkListe').getBoundingClientRect(), k = document.querySelector('#bkListe [data-k="k1"]').getBoundingClientRect(); return l && [Math.abs(l.top - k.top) <= 1, Math.abs(l.height - k.height) <= 1, l.left >= a.left - 1, l.right > k.right + 100]; }), [true, true, true, true]);
      t.ok('R-4.13 sie gehört zur roten Kapsel', await t.page.locator(`${LIST} .ad-swipeactions-button.destructive`).evaluate(e => e.classList.contains('on') || e.getAttribute('aria-expanded') === 'true'));
    }],
    ['Bei offener Abfrage', async t => { await h(t).drag(K2, [-100, 0]); t.is('W-23, W-24 daneben wischt nichts', [(await h(t).look(K2)).moved, await isOpen(t), (await popText(t.page)).length], [0, true, 1]); await h(t).cancel(); await t.page.evaluate(() => document.querySelector('#rolle').dispatchEvent(new Event('scroll'))); await t.settle(); t.is('Rollen schließt jetzt nicht', await isOpen(t), true); }, behaviour],
    ['Abgelehnt', async t => { await t.page.locator('.pop').getByRole('button', { name: 'Abbrechen' }).click(); await t.settle(); t.is('W-14 zu, Fokus auf der Kachel', [await t.events(), await h(t).count(), (await h(t).look(K1)).focus], [['‚Löschen‘ abgebrochen', `toggle · closed · ${NAME}`], 0, 'Kachel']); }],
    ['Bestätigt', async t => { await open(t); await h(t).choose(`‚${NAME}‘ löschen`); await t.settle(); await t.events(); await t.page.locator('.pop').getByRole('button', { name: 'Löschen' }).click(); await t.settle(); t.is('Aktion einmal, danach zu', [await t.events(), await h(t).count()], [['Aktion ‚Löschen‘ bestätigt', `toggle · closed · ${NAME}`], 0]); }, behaviour],
    ['Kontextmenü', async t => {
      await h(t).drag(K1); await t.settle(); await h(t).release(); await t.settle(); t.is('APD-136/Y-8, W-20, W-30 dieselben Aktionen, dieselbe Reihenfolge, die Kachel steht', [await t.page.locator('.menu .mi').allTextContents(), (await h(t).look(K1)).moved, await t.events()], [['Einstellungen', `‚${NAME}‘ löschen`], 0, []]);
      t.is('W-32 bei offenem Menü wischt nichts', [await h(t).drag(K2, [-100, 0]), await h(t).count()], [false, 0]); await h(t).cancel();
    }],
    // wirklich angetippt: Nach dem Wischen sperrt highlight 0,4 s lang einen Klick, erst das nächste Aufsetzen gibt ihn frei
    ['Löschen aus dem Kontextmenü', async t => { await t.page.locator('.menu .mi').nth(1).click(); await t.settle(); t.is('APD-136/Y-8 fragt an der getönten Kachel', [(await popText(t.page)).length, await t.page.locator(`${LIST} ${K1}`).evaluate(e => e.classList.contains('on')), await t.page.locator('.pop button').allTextContents()], [1, true, ['Löschen', 'Abbrechen']]); }],
    ['Abfrage zu', async t => { await t.page.locator('.pop').getByRole('button', { name: 'Abbrechen' }).click(); await t.settle(); t.is('APD-136/Y-8 nichts bleibt', [await t.events(), await t.page.locator(`${LIST} ${K1}`).evaluate(e => e.classList.contains('on')), await t.page.locator('.pop, .menu').count()], [['‚Löschen‘ abgebrochen'], false, 0]); }],
    ['Wischen und langes Drücken', async t => {   // R-3.5, R-7.8: Bliebe eine Geste hängen, löste langes Drücken nie wieder aus. allowableMovement ist groß, sonst bräche schon der Weg des Fingers es ab
      const f = swipeactionsHandle(t.page, '#ownList'), ROW = '#ownRow', { width, height } = t.page.viewportSize(), out = {}; await t.page.evaluate(ownRows); await t.settle();
      const seen = () => t.page.evaluate(() => { const r = [ownPresses, ownLifted]; ownPresses = 0; ownLifted = false; return r; }), call = work => t.page.evaluate(work);
      const ends = {
        losgelassen: () => f.release(), abgebrochen: () => f.cancel(), gedreht: async () => { await t.resize(height, width); await f.cancel(); await t.resize(width, height); }, 'close()': async () => { await call(() => ownSwipe.close()); await f.cancel(); },
        'zweiter Finger': async () => { await call(() => { for (const type of ['pointerdown', 'pointerup']) document.body.dispatchEvent(new PointerEvent(type, { pointerId: 48, isPrimary: false, bubbles: true, cancelable: true })); }); await t.settle(); await f.cancel(); },
        'neu gebaut': async () => { await call(() => { document.querySelector('#ownList').append(document.createElement('p')); }); await t.settle(); await f.cancel(); }, 'disconnect()': async () => { await call(() => ownSwipe.disconnect()); await f.cancel(); },
      };
      // Kommt das Ende der ersten Berührung nie an, blieb langes Drücken bis 5.26.0 gesperrt. Vor ‚disconnect()‘, das die Liste abmeldet
      const lost = async () => { await call(() => { for (const type of ['pointerdown', 'pointerup']) document.body.dispatchEvent(new PointerEvent(type, { pointerId: 49, isPrimary: true, bubbles: true, cancelable: true })); }); }, { 'disconnect()': last, ...first } = ends, all = { ...first, ...t.side === 'neu' && { 'das Ende kam nie an': lost }, 'disconnect()': last };
      for (const [name, end] of Object.entries(all)) {
        await f.show(); await t.settle(); await f.drag(ROW, [-30, 0]); await t.settle(); const moved = await call(() => new DOMMatrixReadOnly(getComputedStyle(document.querySelector('#ownRow')).transform).e), during = await seen(); await end(); await t.settle(); await seen();
        await f.show(); await t.settle(); await f.drag(ROW, [0, 0]); await t.settle(); out[name] = [moved, during, await seen()]; await f.cancel(); await t.settle();
      }
      t.is('[Weg der Kachel, dabei gedrückt und angehoben, danach]', out, Object.fromEntries(Object.keys(all).map(n => [n, [-30, [0, false], [1, true]]]))); await call(() => document.querySelector('#ownList').remove()); await t.settle(); await t.events();
    }, behaviour],
    ['Erst gehalten, dann gezogen', async t => {   // R-7.8: wer 500 ms hält, wischt nicht mehr. Eigene Kachel, denn an den anderen öffnete sich nach 0,6 s das Kontextmenü und hielte das Wischen schon auf
      const f = swipeactionsHandle(t.page, '#ownList'), moved = () => t.page.evaluate(() => [new DOMMatrixReadOnly(getComputedStyle(document.querySelector('#ownRow')).transform).e, document.querySelectorAll('.ad-swipeactions-actions').length]); await t.page.evaluate(ownRows); await f.show(); await t.settle();
      await f.drag('#ownRow', [0, 0]); await t.page.evaluate(() => new Promise(r => setTimeout(r, 700))); await f.move(-60); const held = await moved(); await f.cancel(); await t.settle(); await f.drag('#ownRow', [-60, 0]); t.is('nach 700 ms folgt die Kachel nicht, sofort gezogen schon', [held, await moved()], [[0, 0], [-60, 1]]);
      await f.cancel(); await t.settle(); await t.page.evaluate(() => document.querySelector('#ownList').remove()); await t.settle(); await h(t).show(); await t.settle(); await t.events();
    }, behaviour],
    // W-22: Die Liste baut neu auf, während die Abfrage offen ist. Ohne Kachel gibt es nichts freizulassen, das Grau muss wieder ganz zu sein, sobald die Blase neu gestellt wird
    ['Kachel weg bei offener Abfrage', async t => {
      const f = swipeactionsHandle(t.page, '#ownList'), hole = () => t.page.evaluate(() => [document.querySelectorAll('.layer').length, document.querySelectorAll('.layer.mit-loch').length, document.querySelectorAll('.schleier-loch').length]);
      await t.page.evaluate(ownRows); await t.page.evaluate(() => { ownSwipe.disconnect(); window.ownSwipe = AD.createSwipeactions(document.querySelector('#ownList'), { rows: '#ownRow', actions: () => [{ label: 'Weg', shortTitle: 'Weg', act: ({ sourceView }) => AD.presentation.present('popover', { message: 'Weg?', buttons: [{ label: 'Abbrechen', value: false }] }, { sourceItem: sourceView }).result }] }); });
      await f.show(); await t.settle(); await f.drag('#ownRow', [-90, 0]); await f.release(); await t.settle(); await t.page.evaluate(() => document.querySelector('#ownList .ad-swipeactions-button').click()); await t.settle(); const before = await hole();
      await t.page.evaluate(() => { document.querySelector('#ownRow').remove(); }); await t.settle(); await t.page.evaluate(() => { dispatchEvent(new Event('resize')); }); await t.settle();
      t.is('[Ebenen, mit Loch, Löcher] vorher und danach, die Abfrage bleibt', [before, await hole(), await popText(t.page)], [[1, 1, 1], [1, 0, 0], ['Weg?']]);
      await t.page.locator('.pop button').evaluate(b => b.click()); await t.settle(); await t.page.evaluate(() => { ownSwipe.disconnect(); document.querySelector('#ownList').remove(); }); await t.settle(); await h(t).show(); await t.settle(); await t.events();
    }, behaviour],
    ['Wem das Wischen gehört', async t => {   // R-7.8: auf einer wischbaren Kachel nie der Seite, auch nicht nach rechts, wo die Kachel steht
      const list = t.phone ? null : await t.page.evaluate(() => { const shown = AD.splitview.displayMode === 'twoBesideSecondary'; if (shown) AD.splitview.hide('primary'); return shown; }); await t.settle();
      const f = swipeactionsHandle(t.page, '#ownList'), follows = async () => { await f.show(); await t.settle(); await f.drag('#ownRow', [60, 0]); const r = await t.page.evaluate(() => document.documentElement.classList.contains('nav-zieht')); await f.cancel(); await t.settle(); return r; };
      await t.page.evaluate(ownRows); await t.settle(); const claimed = await follows(); await t.page.evaluate(() => ownSwipe.disconnect()); t.is('angemeldet nicht, nach disconnect() folgt die Seite', [claimed, await follows()], [false, true]);
      await t.page.evaluate(list => { document.querySelector('#ownList').remove(); if (list) AD.splitview.show('primary'); }, list); await t.settle(); await h(t).show(); await t.settle(); await t.events();
    }, behaviour],
    ['Gewischt und gehalten', async t => { await h(t).drag(K1, [-30, 0]); await t.settle(); t.is('W-31 kein Kontextmenü, nicht angehoben', [await t.page.locator('.menu').count(), await t.page.locator(`${LIST} ${K1}`).evaluate(e => e.classList.contains('lifted')), (await h(t).look(K1)).moved], [0, false, 30]); await h(t).cancel(); await t.settle(); }, behaviour],

    // die Uhr der Seite steht, jede Lage ist genau bekannt
    ['Bewegung auf', async t => {
      await h(t).drag(K1, [-100, 0]); await t.settle(); const times = [100, 250, 300, 400, 500, 900], film = await h(t).film('release', times, K1); t.is('W-100 Feder mit 0,5 s Antwortzeit, ohne Nachschwingen', film.map(l => l.moved), times.map(ms => Math.round(100 + (WIDE - 100) * Math.min(1, spring(ms)))));
      t.is('W-101 die innere Kapsel beginnt erst, wenn sie bei rund 300 ms frei ist, voll zu sehen nach 0,1 s, ganz groß nach 0,25 s', film.map(l => seen(l)[0]), [[0.001, 0], [0.001, 0], [0.001, 0], [0.64, 1], [0.96, 1], [1, 1]]); await t.settle();
    }, behaviour],
    ['Bewegung zu', async t => {
      const times = [115, 230, 500, 900], film = await h(t).film('() => { const e = document.querySelector("#bkListe [data-k=k2]"), r = e.getBoundingClientRect(); e.dispatchEvent(new PointerEvent("pointerdown", { pointerId: 50, isPrimary: true, clientX: r.x + 9, clientY: r.y + 9, bubbles: true })); e.dispatchEvent(new PointerEvent("pointerup", { pointerId: 50, isPrimary: true, clientX: r.x + 9, clientY: r.y + 9, bubbles: true })); }', times, K1);
      t.is('W-102 die Kachel mit der Feder', film.map(l => l.moved), times.map(ms => Math.round(WIDE * Math.max(0, 1 - spring(ms))))); t.is('W-102 daneben getippt: alle Kapseln zugleich in 0,23 s', [seen(film[0]), seen(film[1])], [[[0.5, 0.5], [0.5, 0.5]], [[0.001, 0], [0.001, 0]]]); await t.settle(); await t.events();
    }, behaviour],
    ['Bewegung reduzieren', async t => {
      await t.page.emulateMedia({ reducedMotion: 'reduce' }); await h(t).drag(K1, [-WIDE - 300, 0]); await t.settle(); const l = await h(t).look(K1); t.is('R-7.8 die Kapseln stehen an ihrem Platz, rücken und wachsen nicht', l.buttons.map(b => [b.scale, b.shift, b.opacity]), [[1, 0, 1], [1, 0, 1]]);
    }],
    ['Bewegung reduzieren, zu', async t => { await h(t).release(); await t.settle(); const film = await h(t).film('() => { for (const type of ["pointerdown", "pointerup"]) document.querySelector("#bkListe [data-k=k2]").dispatchEvent(new PointerEvent(type, { pointerId: 50, isPrimary: true, bubbles: true })); }', [115], K1); t.is('nur Ausblenden, in voller Größe; die Kachel steht sofort', [film[0].moved, seen(film[0])], [0, [[1, 0.5], [1, 0.5]]]); await t.page.emulateMedia({ reducedMotion: null }); await t.settle(); await t.events(); }],

    ['Schrift ax5', async t => {
      await t.textSize('ax5'); await h(t).show(); await t.settle(); await open(t, K1, -400); const l = await h(t).look(K1), [a, b] = l.buttons; t.ok(`W-86 Kapsel, Abstand und Wort wachsen (${b.size}, ${b.gapRight}, ${b.wordFont})`, b.size[0] > 66 && b.size[1] > 44 && near(b.size[0] / b.size[1], 1.5, 0.05) && b.gapRight > 11 && a.gapLeft > 11 && b.gapLeft > 11 && b.wordFont > 11); t.ok('kein Wort abgeschnitten, nichts ragt hinaus, von der Kachel bleibt etwas zu sehen', [a, b].every(x => x.wordWhole && x.wordIn) && l.moved < await t.page.locator(`${LIST} ${K1}`).evaluate(e => e.offsetWidth) - 40);
    }],
    ['Schrift zurück', async t => { await t.textSize(null); await t.settle(); if (await isOpen(t)) { await t.page.keyboard.press('Escape'); await t.settle(); } await h(t).show(); await t.settle(); t.is('zu', await h(t).count(), 0); await t.events(); }],
    ['Schnittstelle', async t => {
      t.is('Pflichtangaben, metrics, openRow, close, abmelden, Promise', await t.page.evaluate(async () => {
        const box = document.createElement('div'), r = {}, seen = [], said = [], error = console.error, idle = () => new Promise(done => { const go = () => box.querySelector('.ad-swipeactions-actions') && document.getAnimations().some(a => a.id === 'swipeactions') ? window.__frame().then(go) : done(); window.__frame().then(window.__frame).then(go); });
        box.style.cssText = 'width:320px'; box.innerHTML = ['a', 'b', 'c'].map(x => `<button type="button" class="row" id="own-${x}" style="display:block;width:320px;height:60px">${x}</button>`).join(''); document.querySelector('#bkProbe').prepend(box); console.error = x => said.push(String(x));
        const swipe = (id, dx = -140) => { const e = box.querySelector(`#own-${id}`), send = (type, x) => e.dispatchEvent(new PointerEvent(type, { pointerId: 60, isPrimary: true, clientX: 200 + x, clientY: 10, bubbles: true, cancelable: true })); send('pointerdown', 0); send('pointermove', dx / 2); send('pointermove', dx); send('pointerup', dx); };
        let finish; const actions = row => row.id === 'own-b' ? [{ label: 'Ohne Wort', act() {} }] : row.id === 'own-c' ? (() => { throw new Error('App'); })() : ['sep', { label: 'Lang', shortTitle: 'Kurz', act: ({ sourceView }) => { seen.push(['act', sourceView.className]); return new Promise(done => { finish = done; }); } }, { label: 'Menü', submenu: [] }, null];
        for (const args of [[null, {}], [box, {}], [box, { rows: '.row' }]]) AD.createSwipeactions(...args).close(); r.unmarked = box.dataset.adBean ?? null;
        const w = AD.createSwipeactions(box, { rows: '.row', actions }), off = w.on('toggle', e => seen.push([e.newState, e.row.id])); w.on('gibtesnicht', () => {})(); w.on('toggle', 'keine Funktion')(); r.mark = [box.dataset.adBean, w.openRow, Object.isFrozen(w.metrics)]; r.metrics = { ...w.metrics };
        swipe('b'); await idle(); swipe('c'); await idle(); r.none = w.openRow; swipe('a'); await idle(); r.open = [w.openRow?.id, box.querySelectorAll('.ad-swipeactions-action').length]; box.querySelector('.ad-swipeactions-button').click(); await idle(); r.waiting = w.openRow?.id; finish(); await Promise.resolve(); await idle(); r.after = w.openRow;
        swipe('a'); await idle(); w.close(); await idle(); r.closed = w.openRow; w.close(); off(); swipe('a'); await idle(); w.disconnect(); r.end = [w.openRow, box.dataset.adBean ?? null, box.className, box.querySelectorAll('.ad-swipeactions-actions').length]; swipe('a'); await idle(); r.off = w.openRow; w.disconnect(); w.close(); console.error = error; box.remove(); return { ...r, seen, said };
      }), { unmarked: null, mark: ['swipeactions', null, true], metrics: { buttonWidth: 66, buttonHeight: 44, gap: 11, margin: 11, openAt: 0.5, overshootMax: 60, overshootGrow: 0.06, decideAfter: 10, horizontal: 1.2 }, none: null, open: ['own-a', 1], waiting: 'own-a', after: null, closed: null, end: [null, null, '', 0], off: null,
        seen: [['open', 'own-a'], ['act', 'ad-swipeactions-button'], ['closed', 'own-a'], ['open', 'own-a'], ['closed', 'own-a']], said: ['swipeactions: list fehlt', 'swipeactions: rows fehlt', 'swipeactions: actions fehlt', 'swipeactions: shortTitle für ‚Ohne Wort‘ fehlt', 'Error: App'] });
    }, behaviour],
  ],
  counterchecks: {
    rule: { red: ['test'], both: true, file: 'beans/swipeactions/bean.js', from: 'overshootMax: 60,', to: 'overshootMax: 200,', steps: ['100 px gezogen', 'Ganz aufgezogen', 'Weit gezogen'] },
    behaviour: { red: ['test', 'compare', 'picture'], file: 'beans/swipeactions/bean.js', from: 'if (r > u.breite * masse.openAt)', to: 'if (r > u.breite * 3)', steps: ['100 px gezogen', 'Ganz aufgezogen', 'Weit gezogen', 'Losgelassen, offen'] },
    unreported: { red: ['test'], file: 'beans/swipeactions/bean.js', from: "gesture.add('row', { get active() { return swipeDragging; } });", to: '', steps: ['Wischen und langes Drücken'] },
    // je Weg, auf dem das Wischen endet: Bleibt es angemeldet, löst langes Drücken nie wieder aus
    releasedStuck: { red: ['test'], both: true, file: 'beans/swipeactions/bean.js', from: 'const a = z;\n    ziehenAus();', to: 'const a = z;\n    z = null;', steps: ['Wischen und langes Drücken'] },   // losgelassen, abgebrochen, zweiter Finger
    turnedStuck: { red: ['test'], both: true, file: 'beans/swipeactions/bean.js', from: 'ziehenAus(); zumachen(true); return; }', to: 'z = null; zumachen(true); return; }', steps: ['Wischen und langes Drücken'] },
    rebuiltStuck: { red: ['test'], both: true, file: 'beans/swipeactions/bean.js', from: 'if (!ui.k.isConnected || fremd) { ziehenAus(); zumachen(true); }', to: 'if (!ui.k.isConnected || fremd) { z = null; zumachen(true); }', steps: ['Wischen und langes Drücken'] },
    closedStuck: { red: ['test'], both: true, file: 'beans/swipeactions/bean.js', from: 'bean.close = () => { ziehenAus(); zumachen(); };', to: 'bean.close = () => { z = null; zumachen(); };', steps: ['Wischen und langes Drücken'] },
    disconnectedStuck: { red: ['test'], both: true, file: 'beans/swipeactions/bean.js', from: 'bean.disconnect = () => {\n    ziehenAus(); zumachen(true);', to: 'bean.disconnect = () => {\n    z = null; zumachen(true);', steps: ['Wischen und langes Drücken'] },
    held: { red: ['test'], both: true, file: 'base/gesture.js', from: 'NAV_HALTEN = 500', to: 'NAV_HALTEN = 5000', steps: ['Erst gehalten'] },
    claimed: { red: ['test'], file: 'beans/swipeactions/bean.js', from: 'const freigeben = gesture.claim(t => !!kachelVon(t));', to: 'const freigeben = () => {};', steps: ['Wem das Wischen gehört'] },
    claimStuck: { red: ['test'], file: 'beans/swipeactions/bean.js', from: 'mo.disconnect(); freigeben();', to: 'mo.disconnect();', steps: ['Wem das Wischen gehört'] },
    lost: { red: ['test'], file: 'beans/swipeactions/bean.js', from: 'if (z) los(e, true, true);', to: 'z = null;', steps: ['Wischen und langes Drücken'] },
    hole: { red: ['test', 'compare', 'picture'], file: 'beans/presentation/popover.js', from: 'const hole = (anchor && popoverHoles.get(anchor)) || null;', to: 'const hole = null;', steps: ['Ansehen', 'Löschen fragt'] },
    gone: { red: ['test'], file: 'beans/menu/bean.js', from: "if (!r) { layer.classList.remove('mit-loch'); gap.remove(); return; }", to: 'if (!r) return;', steps: ['Kachel weg bei offener Abfrage'] },
    structure: { red: ['compare'], file: 'beans/swipeactions/bean.js', from: 'box.inert = true;   // erst offen erreichbar (D-7)', to: "box.inert = true; box.title = 'x';", steps: ['100 px gezogen'] },
    appearance: { red: ['picture'], file: 'beans/swipeactions/bean.css', from: 'background: var(--danger-fill); color: #fff;', to: 'background: #a00; color: #fff;', steps: ['100 px gezogen'] },
  },
};
