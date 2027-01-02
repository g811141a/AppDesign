// Prüfungen der Bean emojibar (Zentralkern-Architektur 7.2 und 15, APD-149). Aufruf: node tests/bean.mjs emojibar. Die Fälle S-90 bis S-95 stammen aus tests/katalog.mjs, die Leiste selbst aus APD-142/F-15.
// Anderswo geprüft: Anheben und Ziehen mit echter Dauer (R-3.5) longpress, Verlauf und Pfeile beim Drehen (R-5.4) segmentedcontrol, wohin der Smiley im Text kommt (S-84) textview, Sprechblase presentation,
// R-9.2 Zähler im Backup der App tests/ablauf-smiley-leiste.mjs im Reiselogbuch, R-1.13 tests/beans.mjs und tests/doku.mjs. Nur am Gerät: die Leiste mit dem Finger ziehen
import { emojibarHandle } from './handle.mjs';

const behaviour = { dark: false }, ID = 'bkEmoji', bar = t => emojibarHandle(t.page, ID);
const START = ['🙂', '😊', '😉', '👍', '😋', '😌', '😏', '😳', '🤪', '🥶', '🤷🏻‍♂️', '☹️', '🤮', '🕗', '🍕', '🍔', '🥩', '🍷', '🍺', '☕️', '⭐️', '👎', '👌', '😕', '🚗', '🚆', '🚲', '🚢'];
const without = (...gone) => START.filter(m => !gone.includes(m)), EMPTY = 'Zähler: leer · entfernt: keine';
const askRemove = m => ({ text: `${m} aus der Schnellauswahl entfernen?`, buttons: ['Entfernen', 'Abbrechen'], red: true, source: m });
const ASK_RESET = { text: 'Standard-Smileys wiederherstellen und alle Zähler auf null setzen?', buttons: ['Zurücksetzen', 'Abbrechen'], red: true, source: '' };
const refit = t => t.page.evaluate(id => { AD.field.sizeToFit(document.getElementById(id)); return window.__idle(); }, `${ID}Text`);
// Finger liegen lassen, bis die Seite ruht: Nach 1 s steht die Frage da
const holdOn = async (t, m) => { const h = bar(t); await h.reveal(m); await t.settle(); await h.hold(m).down(); await t.settle(); await h.hold(m).up(); };

export default {
  steps: [
    ['Ansehen', async t => {
      const h = bar(t); await h.show(); await t.settle(); const l = await h.layout();
      t.is('G-9 Standardreihenfolge, nichts gezählt, nichts gemeldet', [await h.smileys(), await h.stand(), await t.events()], [START, EMPTY, []]);
      t.is('G-9 eine Zeile, ↺ rund und rechts daneben, nicht in der Kapsel', [l.rows, l.resetInside, l.gap, l.resetAtEnd, l.centred, l.round], [1, false, 12, true, true, '50%']); t.ok(`mindestens 44 px (${l.smallest})`, l.smallest >= 44);
      t.is('R-5.4 am Anfang Verlauf und Pfeil ›', await h.look(), { arrows: '›', faded: true, swipes: true }); t.is('R-1.8 Namen für VoiceOver', await h.names(), { role: 'group', label: 'Smileys Kommentar', reset: 'Standard-Smileys wiederherstellen' });
    }],
    ['Angetippt (S-90)', async t => { const h = bar(t); await h.tap('😊'); await t.settle(); t.is('APD-149/S-90 leeres Feld: Smiley im Text, select einmal, Reihenfolge bleibt', [await h.text(), await t.events(), await h.smileys(), await h.stand()], ['😊 |', ['select · 😊'], START, EMPTY]); }],
    ['Jede Stelle (S-90)', async t => {
      const h = bar(t); for (const [what, before, after] of [['hinter einem Smiley', '🙂 |', '🙂😊 |'], ['mitten im Text', 'gut |heute', 'gut \n😊 |heute']]) { await h.write(before); await t.idle(); await h.tap('😊'); await t.idle(); t.is(`APD-149/S-90 ${what}`, [await h.text(), await t.events()], [after, ['select · 😊']]); }
    }, behaviour],
    ['Kurz gedrückt (S-91)', async t => { const h = bar(t); await h.write('|'); await h.reveal('😉'); await t.settle(); t.is('APD-149/S-91 nach 0,8 s losgelassen: keine Frage, es zählt als Antippen', [await h.press('😉', 800), await h.question(), await t.events()], [false, null, ['select · 😉']]); await t.settle(); t.is('auch später nicht', await h.question(), null); }, behaviour],
    ['Leiste gezogen', async t => {
      const h = bar(t); await h.swipe(0); await t.settle(); const at = await h.left(); await h.hold('😉').down(); await h.swipe(0.5); await t.settle(); t.is('G-9 die Leiste rollt unter dem Finger: keine Frage', [await h.question(), await t.events()], [null, []]); t.ok('sie rollt', await h.left() > at + 20); await h.hold('😉').up();
      await h.hold('👍').down(); await h.hold('👍').move(11, 0); await t.settle(); t.is('11 px gewandert: keine Frage', [await h.question(), await t.events()], [null, []]); await h.hold('👍').up(); await h.swipe(0); await t.settle();
    }, behaviour],
    ['Lange gedrückt (S-91)', async t => { await holdOn(t, '😉'); t.is('APD-149/S-91 nach 1 s die Frage am Smiley, rot, noch nichts entfernt', [await bar(t).question(), await bar(t).smileys(), await t.events()], [askRemove('😉'), START, []]); }],
    ['Abbrechen (S-91)', async t => { const h = bar(t); await h.answer('Abbrechen'); await t.settle(); t.is('APD-149/S-91 😉 bleibt, nichts gemeldet', [await h.question(), await h.smileys(), await h.stand(), await t.events()], [null, START, EMPTY, []]); }],
    ['Entfernt (S-91)', async t => { const h = bar(t); await holdOn(t, '😉'); await h.answer('Entfernen'); await t.settle(); t.is('APD-149/S-91 😉 ist weg, change einmal, in der Liste der App', [await h.smileys(), await t.events(), await h.stand()], [without('😉'), ['change · remove'], 'Zähler: leer · entfernt: 😉']); }],
    ['Gezählt (S-93)', async t => { const h = bar(t); await h.write('😉 schön\n👍👍 🍕|'); await h.count(); await t.settle(); t.is('APD-149/S-93 gezählt, 😉 nicht mehr entfernt; APD-149/S-92 count() zeichnet nicht neu', [await h.stand(), await h.smileys(), await t.events()], ['Zähler: 😉 1, 👍 2, 🍕 1 · entfernt: keine', without('😉'), ['count']]); }],
    ['Neu gezeichnet (S-92)', async t => { const h = bar(t); await h.refresh(); await t.settle(); t.is('APD-149/S-92 😉 ist zurück, meistbenutzte vorn, bei Gleichstand und danach Standardreihenfolge', [await h.smileys(), await t.events()], [['👍', '😉', '🍕', ...without('👍', '😉', '🍕')], ['refresh · 👍 😉 🍕 🙂 😊']]); }],
    ['Weniger gezählt (S-93)', async t => { const h = bar(t); await h.write('👍|'); await h.count(); await h.refresh(); await t.settle(); t.is('APD-149/S-93 was auf 0 fällt, ist weg', [await h.stand(), (await h.smileys()).slice(0, 4)], ['Zähler: 👍 1 · entfernt: keine', ['👍', '🙂', '😊', '😉']]); await t.events(); }],
    ['Lage bleibt (S-94)', async t => {
      const h = bar(t); await h.swipe(0.5); await t.settle(); const at = await h.left(); t.ok(`R-5.4 die Leiste ist wischbar (${at})`, at > 20); t.is('Pfeile auf beiden Seiten', (await h.look()).arrows, '‹›'); await h.refresh(); await t.settle(); t.is('APD-149/S-94 Lage nach refresh()', await h.left(), at);
      await h.write('|'); await h.tap('🥩'); await t.settle(); t.is('APD-149/S-94 Lage nach dem Antippen', [await h.left(), await h.text()], [at, '🥩 |']); await t.events();
    }],
    ['Ende', async t => { const h = bar(t); await h.swipe(1); await t.settle(); t.is('R-5.4 am Ende nur ‹', (await h.look()).arrows, '‹'); }],
    ['Zurücksetzen gefragt (S-95)', async t => { const h = bar(t); await holdOn(t, '🙂'); await h.answer('Entfernen'); await t.settle(); t.is('🙂 entfernt', [await h.stand(), await t.events()], ['Zähler: 👍 1 · entfernt: 🙂', ['change · remove']]); await h.reset(); await t.settle(); t.is('APD-149/S-95 ↺ fragt, rot, noch nichts geändert', [await h.question(), await h.stand()], [ASK_RESET, 'Zähler: 👍 1 · entfernt: 🙂']); }],
    ['Zurücksetzen abgebrochen', async t => { const h = bar(t); await h.answer('Abbrechen'); await t.settle(); t.is('nichts geändert, nichts gemeldet', [await h.question(), await h.stand(), await t.events()], [null, 'Zähler: 👍 1 · entfernt: 🙂', []]); }],
    ['Zurückgesetzt (S-95)', async t => { const h = bar(t); await h.reset(); await t.settle(); await h.answer('Zurücksetzen'); await t.settle(); t.is('APD-149/S-95 Standardreihenfolge, Zähler leer, change einmal', [await h.smileys(), await h.stand(), await t.events()], [START, EMPTY, ['change · reset']]); }],
    ['Gedreht', async t => { const s = t.page.viewportSize(); await (t.phone ? t.resize(s.height, s.width) : t.resize(700, s.height)); const h = bar(t); await h.show(); await t.settle(); const l = await h.layout(); t.is('G-9 bleibt eine Zeile, ↺ am Rand', [l.rows, l.resetAtEnd, (await h.look()).swipes], [1, true, true]); }],
    ['Größe zurück', async t => { await (t.phone ? t.resize(402, 812) : t.resize(1194, 802)); }],
    // Bei alt passt sich das Textfeld einer neuen Schriftgröße nicht an, dort geschieht es von Hand
    ['Schrift ax5', async t => { await t.textSize('ax5'); await refit(t); const h = bar(t); await h.show(); await t.settle(); const l = await h.layout(); t.is('G-9 bleibt eine Zeile, ↺ am Rand', [l.rows, l.resetAtEnd, l.centred], [1, true, true]); t.ok(`R-1.10 Schaltflächen wachsen mit (${l.smallest})`, l.smallest > 60); }, behaviour],
    ['Schrift zurück', async t => { await t.textSize(null); await refit(t); }, behaviour],
    ['Schnittstelle', async t => {
      t.is('Einstellungen, items, count, Ereignisse', await t.page.evaluate(() => {
        const box = document.createElement('div'); document.querySelector('#bkProbe').append(box); const used = { '🦘': 2, '🐨': 0, '😋': 1 }, gone = ['😌'], seen = [], r = {};
        const b = AD.createEmojibar(box, { defaults: ['🙂', '😋', '😌'], usage: () => used, hidden: () => gone }); r.first = [b.items, b.defaults, b.usage() === used, b.hidden() === gone, b.textview, b.label, box.getAttribute('aria-label'), box.dataset.adBean];
        b.items.push('x'); b.defaults.push('x'); r.copies = [b.items.length, b.defaults.length]; const off = b.on('select', ({ symbol }) => seen.push(symbol)); b.on('gibtesnicht', () => {})(); b.on('select')(); const real = console.error, said = []; console.error = x => said.push(x.message ?? x);
        const bad = b.on('select', () => { throw new Error('kaputt'); }); box.querySelector('[data-m="🦘"]').click(); bad(); off(); box.querySelector('[data-m="🦘"]').click(); r.seen = seen; r.said = [...said];
        b.label = 'Laune'; r.label = [b.label, box.getAttribute('aria-label')]; b.label = ''; r.noLabel = b.label; const field = document.createElement('textarea'); box.after(field); b.textview = AD.createTextview(field); box.querySelector('[data-m="🙂"]').click(); r.text = field.value; b.textview = undefined; box.querySelector('[data-m="🙂"]').click(); r.same = [field.value, b.textview];
        b.count('🦘🦘🦘🦘', ''); b.count('🙂', '🙂 a 😌'); b.count('gleich', 'gleich'); r.counted = [{ ...used }, [...gone]]; r.stale = b.items; b.refresh(); r.fresh = b.items;
        said.length = 0; const none = AD.createEmojibar(box.cloneNode(), { defaults: [] }); r.none = [none.items, [...said]]; console.error = real; field.blur(); field.remove(); box.remove(); return r;
      }), { first: [['🦘', '😋', '🙂'], ['🙂', '😋', '😌'], true, true, null, 'Smileys', 'Smileys', 'emojibar'], copies: [3, 3], seen: ['🦘'], said: ['kaputt'], label: ['Laune', 'Laune'], noLabel: 'Smileys', text: '🙂 ', same: ['🙂 ', null],
        counted: [{ '🐨': 0, '😋': 1, '😌': 1 }, []], stale: ['🦘', '😋', '🙂'], fresh: ['😋', '😌', '🙂'], none: [[], ['emojibar: element, defaults, usage oder hidden fehlt']] });
    }, behaviour],
    ['Ende und leere Leiste (7.4)', ({ side, is, page }) => side === 'neu' && (async () => is('disconnect(): nichts wirkt mehr, die Leiste bleibt; ohne Smileys bleibt ↺', await page.evaluate(() => {
      const box = document.createElement('div'); document.querySelector('#bkProbe').append(box); const gone = [], seen = [], b = AD.createEmojibar(box, { defaults: ['🙂', '😋'], usage: () => ({}), hidden: () => gone }); b.on('select', e => seen.push(e.symbol)); const first = box.querySelector('[data-m]');
      b.refresh(); box.querySelector('[data-m]').click(); gone.push('🙂', '😋'); b.refresh(); const empty = [b.items.length, box.querySelectorAll('.reset').length]; gone.length = 0; b.refresh(); b.disconnect(); b.disconnect(); box.querySelector('[data-m]').click(); box.querySelector('.reset').click(); first.click();
      const r = [seen, empty, box.querySelectorAll('[data-m]').length, document.querySelectorAll('.pop').length]; box.remove(); return r; }), [['🙂'], [0, 1], 2, 0]))(), behaviour],
  ],
  counterchecks: {
    ending: { red: ['test', 'compare', 'picture'], file: 'beans/emojibar/bean.js', from: 'if (reset) reset.onclick = null;', to: '', steps: ['Ende und leere'] },
    rule: { red: ['test'], both: true, file: 'beans/emojibar/bean.js', from: 'press = createLongpress(b, { minimumPressDuration: 1000 })', to: 'press = createLongpress(b, { minimumPressDuration: 600 })', steps: ['Kurz gedrückt'] },   // smileyfrist aus tests/katalog.mjs
    behaviour: { red: ['test', 'compare', 'picture'], file: 'beans/emojibar/bean.js', from: 'if (items.length) strip().scrollLeft = left;', to: '', steps: ['Lage bleibt'] },
    structure: { red: ['compare'], file: 'beans/emojibar/bean.js', from: "element.dataset.adBean = 'emojibar';", to: "element.dataset.adBean = 'emojibar'; element.title = 'x';", steps: ['Ansehen'] },
    appearance: { red: ['picture'], file: 'beans/emojibar/bean.css', from: 'color: var(--muted); flex: none;', to: 'color: var(--text); flex: none;', steps: ['Ansehen'] },
  },
};
