// Prüfungen der Bean textview (Zentralkern-Architektur 7.2 und 15, APD-149). Aufruf: node tests/bean.mjs textview. Die Fälle S-83 und S-84 stammen aus tests/katalog.mjs.
// Nicht hier: ⓧ, Mitwachsen, Großbuchstaben und Leerzeichen gehören zu field · R-4.5 mit offener Tastatur zu keyboardlayoutguide, hier nur, dass die neue Zeile ins Bild rollt · R-1.13 in tests/beans.mjs und tests/doku.mjs
import { textviewHandle } from './handle.mjs';

const PAGE = 'bkTv', WINDOW = 'bkTw', V = 'Fahrt nach Sydney', FACE = '😋', behaviour = { dark: false }, changed = text => `change · ${JSON.stringify(text)}`;
// [Was, Text mit | am Cursor, Schaltfläche, Text danach]
const CASES = [
  ['APD-149/S-83 Vorschlag ins leere Feld', '|', 'suggest', `${V}|`], ['APD-149/S-83 nach Text ohne leere letzte Zeile', 'Hafen|', 'suggest', `Hafen\n${V}|`], ['APD-149/S-83 nach leerer letzter Zeile', 'Hafen\n|', 'suggest', `Hafen\n${V}|`],
  ['APD-149/S-83 Cursor ganz oben', '|Hafen\nOper', 'suggest', `Hafen\nOper\n${V}|`], ['APD-149/S-83 leere Zeile', 'Ha|fen', 'emptyLine', 'Hafen\n|'], ['APD-149/S-83 leere Zeile, die letzte ist schon leer', 'Ha|fen\n', 'emptyLine', 'Hafen\n|'], ['APD-149/S-83 leere Zeile ins leere Feld', '|', 'emptyLine', '|'],
  ['APD-149/S-84 Smiley ins leere Feld', '|', 'smiley', `${FACE} |`], ['APD-149/S-84 in leerer Zeile', 'Hafen\n|', 'smiley', `Hafen\n${FACE} |`], ['APD-149/S-84 hinter zusammengesetztem Smiley', 'Hafen\n🤷🏻‍♂️ |', 'smiley', `Hafen\n🤷🏻‍♂️${FACE} |`], ['APD-149/S-84 am Ende einer Zeile mit Text', 'Hafen|', 'smiley', `Hafen\n${FACE} |`],
  ['APD-149/S-84 mitten im Text, nur ein Leerzeichen', 'Hafen| am Morgen', 'smiley', `Hafen\n${FACE} |am Morgen`], ['APD-149/S-84 ganz am Anfang vor einer leeren Zeile', '|\nHafen', 'smiley', `${FACE} |\nHafen`], ['APD-149/S-84 am Zeilenanfang vor Text', 'Hafen\n|Oper', 'smiley', `Hafen\n${FACE} |Oper`],
  ['APD-149/S-84 leere Zeile mit Leerzeichen', 'Hafen\n  |', 'smiley', `Hafen\n${FACE} |`], ['APD-149/S-84 zwischen zwei Smileys', '🐨 |🦘', 'smiley', `🐨${FACE} |🦘`],
];
const put = async (h, marked) => { const at = marked.indexOf('|'); await h.put(marked.replace('|', ''), at); };

export default {
  invisible: 'Die Bean zeichnet nichts, das Feld und das ⓧ gehören zu field und base.',
  objects: () => ({ probe: { text: document.querySelector('#bkTvText')?.value } }),
  steps: [
    ['Ansehen', async t => { const h = textviewHandle(t.page, PAGE), l = await h.look(); t.is('Text aus text, eine Zeile hoch, keine Schaltfläche, nichts gemeldet', [await h.text(), l.one, await h.button(), await t.events()], ['Hafen am Morgen', true, null, []]); }],
    ['Vorschlag (S-83)', async t => { const h = textviewHandle(t.page, PAGE); await h.suggest(); await t.settle(); const l = await h.look(); t.is('APD-149/S-83 neue letzte Zeile, Cursor am Ende, Fokus, alles zu sehen, ⓧ, gemeldet', [await h.textWithCursor(), l.focus, l.all, await h.button(), await t.events()], [`Hafen am Morgen\n${V}|`, true, true, 'ⓧ', [changed(`Hafen am Morgen\n${V}`)]]); }],
    ['Leere Zeile (S-83)', async t => { const h = textviewHandle(t.page, PAGE); await h.emptyLine(); await h.emptyLine(); await t.settle(); t.is('APD-149/S-83 zweimal angetippt, nur eine leere Zeile', [await h.textWithCursor(), (await h.look()).all], [`Hafen am Morgen\n${V}\n|`, true]); }],
    ['Zwei Smileys (S-84)', async t => { const h = textviewHandle(t.page, PAGE); await h.smiley(); await h.smiley(); await t.settle(); t.is('APD-149/S-84 nebeneinander in der leeren Zeile', [await h.textWithCursor(), (await h.look()).all], [`Hafen am Morgen\n${V}\n${FACE}${FACE} |`, true]); await t.events(); }],
    ['Jede Stelle (S-83, S-84)', async t => {
      const h = textviewHandle(t.page, PAGE);
      for (const [what, before, act, after] of CASES) { await put(h, before); await t.idle(); await t.events(); await h[act](); const l = await h.look(); t.is(what, [await h.textWithCursor(), l.focus, l.all, await t.events()], [after, true, true, [changed(after.replace('|', ''))]]); }
    }, behaviour],
    ['ⓧ, dann Vorschlag (S-83)', async t => { const h = textviewHandle(t.page, PAGE); await put(h, 'Hafen|'); await t.settle(); await h.clear(); await t.settle(); await h.suggest(); await t.settle(); t.is('APD-124/E-3 das Rückgängig verfällt', [await h.text(), await h.button()], [V, 'ⓧ']); }, behaviour],
    ['Getippt', async t => { const h = textviewHandle(t.page, PAGE); await put(h, '|'); await t.events(); await h.type('Oh'); t.is('change bei jeder Eingabe', await t.events(), [changed('O'), changed('Oh')]); await h.leave(); }, behaviour],
    ['Fenster offen', async t => { await t.page.locator('#bkTvOpen').click(); await t.settle(); const h = textviewHandle(t.page, WINDOW); t.is('30 Zeilen, ganz gewachsen, das Ende liegt unter dem Rand', [(await h.look()).all, await h.endVisible(), await h.scrollTop()], [true, false, 0]); }],
    ['Vorschlag im Fenster (S-83)', async t => { const h = textviewHandle(t.page, WINDOW); await h.suggest(); await t.settle(); t.is('R-4.5 die neue Zeile rollt ins Bild', [(await h.text()).endsWith(`Zeile 30\n${V}`), await h.endVisible(), (await h.look()).focus], [true, true, true]); }],
    ['Noch ein Vorschlag, Fenster oben', async t => { const h = textviewHandle(t.page, WINDOW); await h.scrollTop(0); await t.settle(); await h.suggest(); await t.settle(); t.is('R-4.5 auch wenn das Feld den Fokus schon hat, rollt die neue Zeile ins Bild', [(await h.text()).endsWith(`${V}\n${V}`), await h.endVisible()], [true, true]); }],
    ['Weiterschreiben im Fenster', async t => { const h = textviewHandle(t.page, WINDOW); await h.type(' mit Bus'); t.is('R-5.2 nach einem Vorschlag klein weiter', (await h.text()).split('\n').pop(), `${V} mit Bus`); await h.press('Enter'); await h.smiley(); await h.type('morgen'); await t.settle(); t.is('R-5.2 nach dem Smiley groß', (await h.text()).split('\n').pop(), `${FACE} Morgen`); }],
    ['Smiley oben im Fenster', async t => {
      const h = textviewHandle(t.page, WINDOW); await h.select(7); await h.scrollTop(0); await t.settle(); await h.smiley(); await t.settle(); t.is('APD-149/S-84 hinter Zeile 1', (await h.textWithCursor()).split('\n').slice(0, 3), ['Zeile 1', `${FACE} |`, 'Zeile 2']);
    }],
    // Beim Schließen meldet Chromium unter Last manchmal auf nur einer Seite ein Rollen des Inhalts (APD-209): Dort steht danach der Schnellroll-Griff von scrollview im Aufbau, unsichtbar. Ein Roll-Ereignis auf beiden gleicht das an
    ['Fenster zu', async t => { await t.page.evaluate(() => document.querySelector('dialog[open]').close()); await t.settle(); await textviewHandle(t.page, PAGE).contentScrolled(); await t.settle(); t.is('zu', await t.page.locator('dialog[open]').count(), 0); await t.events(); }],
    ['Schnittstelle', async t => {
      t.is('text setzen: wächst mit, meldet nichts', await t.page.evaluate(() => {
        const box = document.createElement('div'); box.innerHTML = '<textarea>da</textarea><textarea>weg</textarea>'; document.querySelector('#bkProbe').append(box); const [f, g] = box.children, a = AD.createTextview(f), b = AD.createTextview(g, { text: 'neu' }), seen = [], off = a.on('change', e => seen.push(e)), h = () => f.getBoundingClientRect().height;
        const first = [a.text, b.text, f.dataset.adBean], low = h(); a.text = '1\n2\n3\n4'; const high = h() > low && f.scrollHeight <= f.clientHeight + 1; a.text = null; const out = { first, high, empty: a.text, seen: seen.length }; a.on('gibtesnicht', () => {})(); a.on('change')();
        a.appendLine('x'); a.insertSymbol(''); a.insertSymbol(); off(); a.appendLine('y'); out.told = seen; out.last = a.text; b.text = ''; f.setSelectionRange(0, 0); document.activeElement.blur(); box.remove(); return out;
      }), { first: ['da', 'neu', 'textview'], high: true, empty: '', seen: 0, told: [{ text: 'x' }], last: 'x\ny' });
      t.is('ohne Textfeld: eine Meldung in der Konsole, sonst nichts', await t.page.evaluate(() => { const real = console.error, said = []; console.error = x => said.push(String(x)); try { const e = AD.createTextview(null, { text: 'x' }); e.text = 'y'; e.appendLine('z'); e.insertSymbol('😋'); AD.createTextview(document.createElement('input')); return [e.text, said]; } finally { console.error = real; } }), ['', ['textview: textarea fehlt', 'textview: textarea fehlt']]);
      t.is('ein Hörer mit Fehler hält die anderen nicht auf', await t.page.evaluate(() => { const real = console.error, said = [], seen = []; console.error = x => said.push(x.message); try { const f = document.createElement('textarea'); document.querySelector('#bkProbe').append(f); const a = AD.createTextview(f); a.on('change', () => { throw new Error('kaputt'); }); a.on('change', e => seen.push(e.text)); a.appendLine('x'); f.blur(); f.remove(); return [said, seen]; } finally { console.error = real; } }), [['kaputt'], ['x']]);
    }, behaviour],
  ],
  counterchecks: {
    rule: { red: ['test'], both: true, file: 'beans/textview/bean.js', from: "(v && !v.endsWith('\\n') ? '\\n' : '')", to: "(v ? '\\n' : '')", steps: ['Jede Stelle'] },
    behaviour: { red: ['test', 'compare', 'picture'], file: 'beans/textview/bean.js', from: 'if (d > 0) c.scrollTop += d;', to: '', steps: ['Fenster offen', 'Vorschlag im Fenster', 'Noch ein Vorschlag'] },
    scroller: { red: ['compare', 'picture'], file: 'beans/scrollview/bean.js', from: 'SCHNELL_RUHE = 1500', to: 'SCHNELL_RUHE = 9000', steps: ['Fenster'] },   // APD-209: Bleibt der Griff wirklich stehen, wird es rot. Erst mit allen Schritten im Fenster ist die Seite lang genug für ihn
    structure: { red: ['compare'], file: 'beans/textview/bean.js', from: "f.dataset.adBean = 'textview';", to: '', steps: ['Ansehen'] },
  },
};
