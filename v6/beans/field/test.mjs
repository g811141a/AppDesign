// Prüfungen der Bean field (Zentralkern-Architektur 7.2 und 15, APD-149). Aufruf: node tests/bean.mjs field. Die Fälle Y-23 bis Y-26 und alles zum ⓧ stammen aus tests/katalog.mjs.
// Nicht hier: R-5.1 (Bezeichnung und Feld bleiben zusammen, .pair) ist Sache von base/shared.css, geprüft in tests/hig.mjs · R-5.2 ‚nach einem Vorschlag klein weiter‘ in textview · R-5.5 Suchfeld in
// searchfield, geführte Erfassung in guidedform · R-5.6 Safari-Tastatur in tests/ablauf.mjs · ‚Formatierung erst in Anzeige und Ausgabe‘ ist Sache der App · R-1.13 in tests/beans.mjs und tests/doku.mjs
import { checkClearPaste, checkClearTouch, checkTouchDuration, textGroesseSetzen } from '../../../tests/ablauf.mjs';
import { fieldHandle } from './handle.mjs';

const LINE = 'bkFiLine', TEXT = 'bkFiText', NEW = 'bkFiNew', TITLE = 'bkFiTitle', NOTE = 'bkFiNote', SYDNEY = 'Sydney und Umgebung', LINES = 'Eins\nzwei\ndrei\nvier\nfünf', LONG = 'Ein langer Satz, der in dieser Zeile sicher umbricht, weil er breiter ist als das Feld selbst. '.repeat(3).trim();
const RED = { light: 'rgb(179, 38, 30)', dark: 'rgb(255, 138, 130)' }, behaviour = { dark: false }, COPY = 'Kopie aus einer anderen App';
const warning = page => page.locator('#bkFiWarn'), button = (page, name) => page.getByRole('button', { name, exact: true }), dialog = page => page.getByRole('dialog', { name: 'Eintrag bearbeiten' });
const openWindow = async t => { await button(t.page, 'Im Fenster öffnen').click(); await t.settle(); }, closeWindow = async t => { await t.page.evaluate(() => document.querySelector('dialog[open]').close()); await t.settle(); };
// Feld setzen wie die App: Text, Cursor am Ende, Fokus
const start = async (t, id, text = '') => { const h = fieldHandle(t.page, id); await h.leave(); await h.fill(text); await h.leave(); await h.show(); await h.focus(); await t.idle(); return h; };
// Nach den Fingern: ohne Fokus an dieselbe Stelle, auch wenn die Seite beim Tippen verschieden weit gerollt ist
const calm = async (t, id) => { const h = fieldHandle(t.page, id); await h.leave(); await h.show(); };
const refit = t => t.page.evaluate(id => { AD.field.sizeToFit(document.getElementById(id)); return window.__idle(); }, TEXT);
// Schaltfläche am richtigen Platz (R-5.6)
const inPlace = async (t, h, what, name = 'Eingabe löschen') => { const l = await h.buttonLayout(); t.is(`R-5.6 ${what}: Lage, Platz im Text, Name`, { right: l.right, middle: l.middle, room: l.room, name: l.name, tab: l.tab }, { right: true, middle: true, room: true, name, tab: false }); t.ok(`R-5.6 ${what}: mindestens 44 × 44 (${l.size})`, l.size >= 44); };

// Nur alt gegen neu. Der Wert kommt zu den Ereignissen, die vergleicht tests/bean.mjs
const note = (t, what, value) => t.page.evaluate(x => { window.__events.push(x); }, `${what}: ${JSON.stringify(value)}`);

// Großbuchstaben (R-5.2): [Was, Text vorher, Auswahl von, bis, Tasten, Text danach]
const CAPITALS = [
  ['Zeilenanfang und nach Punkt', '', 0, 0, ['hallo welt. neu', 'Enter', 'zweite'], 'Hallo welt. Neu\nZweite'], ['nach ! und ?', '', 0, 0, ['oh! ja? nein'], 'Oh! Ja? Nein'], ['nach einem Smiley am Zeilenanfang', '😋 ', 3, 3, ['morgen'], '😋 Morgen'],
  ['nach einer Zahl am Zeilenanfang klein', '', 0, 0, ['12 uhr'], '12 uhr'], ['nach ‚1.‘', '', 0, 0, ['1. tag'], '1. Tag'], ['mitten im Satz klein', 'Hallo ', 6, 6, ['welt'], 'Hallo welt'], ['Punkt ohne Leerzeichen', 'z.', 2, 2, ['b'], 'z.b'], ['Umlaut', '', 0, 0, ['über'], 'Über'],
  ['groß getippt', '', 0, 0, ['Ayers'], 'Ayers'], ['von Hand klein überschrieben', 'Hallo', 0, 1, ['h'], 'hallo'], ['mit der Rücktaste gelöscht', 'Hallo', 1, 1, ['Backspace', 'h'], 'hallo'], ['mit Entf gelöscht', 'Hallo', 0, 0, ['Delete', 'h'], 'hallo'], ['ausgewählt und gelöscht', 'Hallo', 0, 1, ['Backspace', 'h'], 'hallo'],
  ['ganzes Wort ersetzt', 'Hallo', 0, 5, ['welt'], 'Welt'], ['ganzes Wort gelöscht', 'Hallo', 0, 5, ['Backspace', 'welt'], 'Welt'], ['Korrektur gilt nur an ihrer Stelle', 'Hallo', 0, 1, ['h', 'End', 'Enter', 'neu'], 'hallo\nNeu'], ['Kleinbuchstaben gelöscht', 'aB', 1, 1, ['Backspace', 'c'], 'CB'],
];
// Leerzeichen getippt (R-5.2): [Was, Text vorher, Auswahl von, bis, Tasten, Text danach]
const SPACES = [
  ['zwei hintereinander', '', 0, 0, 'Eins  zwei   drei', 'Eins zwei drei'], ['vor einem Leerzeichen', 'Eins zwei', 4, 4, ' ', 'Eins zwei'], ['hinter einem Leerzeichen', 'Eins zwei', 5, 5, ' ', 'Eins zwei'], ['am Anfang bleibt eins', '', 0, 0, '  eins', ' eins'],
  ['Auswahl ersetzt', 'Eins-zwei', 4, 5, ' ', 'Eins zwei'], ['hinter einem Tab', 'Eins\tzwei', 5, 5, ' ', 'Eins\tzwei'], ['am Ende', 'Eins', 4, 4, '  ', 'Eins '],
  ['neben einem geschützten (nur neu)', 'Eins\u00a0zwei', 5, 5, ' ', 'Eins\u00a0zwei'],
];
// Leerzeichen eingefügt (R-5.2): [Text vorher, Auswahl von, bis, eingefügt, einzeilig, mehrzeilig], null: die Bean lässt den Browser einfügen
const PASTED = [
  ['Vier', 4, 4, ' fünf  \t sechs\nsieben', 'Vier fünf sechs sieben', 'Vier fünf sechs\nsieben'], ['Eins ', 5, 5, '  zwei', 'Eins zwei', 'Eins zwei'], ['Eins zwei', 4, 4, ' und  ', 'Eins und zwei', 'Eins und zwei'], ['', 0, 0, '  zwei', ' zwei', ' zwei'], ['Eins zwei', 0, 9, 'a\t\tb', 'a b', 'a b'],
  ['Eins', 4, 4, ' \u00a0 zwei', 'Eins zwei', 'Eins zwei'], ['Eins', 4, 4, '\u00a0zwei', null, null],
  ['Eins', 4, 4, '\r\nzwei', 'Eins zwei', null], ['Eins', 4, 4, ' zwei', null, null], ['Eins ', 5, 5, ' ', 'Eins ', 'Eins '],
];
// [Feld, ⓧ mit Text, Eingabetaste, steht der Cursor am Ende, null: gleichgültig oder nicht lesbar]
const KINDS = [
  ['<input type="text">', true, 'done', true], ['<input type="email">', true, 'done', null], ['<input type="url">', true, 'done', true], ['<input type="tel">', true, 'done', true], ['<textarea></textarea>', true, null, true],
  ['<input>', false, 'done', true], ['<input type="number">', false, 'done', null], ['<input type="password">', false, 'done', null], ['<input type="search">', false, null, true], ['<input type="date">', false, null, null], ['<input type="search" enterkeyhint="search">', false, 'search', true],
  ['<input type="text" enterkeyhint="next">', true, 'next', true], ['<input type="text" data-noclear>', false, 'done', true], ['<textarea data-noclear></textarea>', false, null, true], ['<input type="text" readonly>', false, 'done', true], ['<textarea readonly></textarea>', false, null, true], ['<input type="text" disabled>', false, 'done', null],
];

export default {
  objects: () => ({ field: AD.field }),
  steps: [
    ['Ansehen', async t => {
      for (const id of [LINE, TEXT]) {
        const h = fieldHandle(t.page, id), l = await h.look(), label = await h.label();
        t.is(`${id}: Radius 10, Schatten, kein Fokus-Rahmen`, [l.radius, l.shadow, l.outline], ['10px', true, 'kein Rahmen']); t.ok(`R-1.3 ${id}: Schrift mindestens 16 px (${l.font}), mindestens 44 px hoch (${l.height})`, l.font >= 16 && l.height >= 44);
        t.is(`R-5.8 ${id}: Bezeichnung in normaler Schrift, so groß wie der Text der Seite`, [label.weight, label.size], ['400', 17]); t.is(`APD-63/X-3 ${id}: ohne Fokus keine Schaltfläche`, await h.button(), null);
      }
      for (const id of [LINE, TEXT]) t.ok(`R-5.2 ${id}: eine Zeile hoch`, (await fieldHandle(t.page, id).look()).one);   // bei alt passt es erst der Katalog ein, siehe ‚Mehrzeilig, ohne dass jemand tippt‘
    }],
    ['Vorn angetippt (B-1)', async t => { const h = fieldHandle(t.page, LINE); await h.show(); await h.tapFront(); await t.settle(); t.is('APD-126/B-1 Cursor am Ende, APD-63/X-1 ⓧ', [await h.textWithCursor(), await h.button(), (await h.look()).outline], [`${SYDNEY}|`, 'ⓧ', 'kein Rahmen']); await inPlace(t, h, 'APD-63/X-1 mit Text'); }],
    ['Noch einmal vorn angetippt (B-2)', async t => { const h = fieldHandle(t.page, LINE); await t.settle(); await h.tapFront(); await t.settle(); const at = (await h.textWithCursor()).indexOf('|'); t.ok(`APD-126/B-2 im aktiven Feld steht der Cursor an der Stelle (${at})`, at > 0 && at < 5); }],
    ['Geleert mit ⓧ (Y-24)', async t => {
      const h = fieldHandle(t.page, LINE); await t.events(); await h.clear(); await t.settle();
      t.is('APD-124/B-2, B-3 leer, Fokus bleibt, Rückgängig, gemeldet', [await h.text(), (await h.look()).focus, await h.button(), await t.events()], ['', true, 'Rückgängig', ['clear · Einzeilig']]); await inPlace(t, h, 'APD-124/B-3 Rückgängig', 'Löschen widerrufen'); t.is('APD-124/B-2 keine Sprechblase', await t.page.locator('.pop, dialog[open]').count(), 0);
    }],
    ['Rückgängig (Y-24)', async t => { const h = fieldHandle(t.page, LINE); await h.undo(); await t.settle(); t.is('APD-124/B-5 ganzer Text, Cursor am Ende, wieder ⓧ', [await h.textWithCursor(), await h.button(), await t.events()], [`${SYDNEY}|`, 'ⓧ', ['undo · Einzeilig']]); }],
    ['Rückgängig verfällt (B-6, B-7)', async t => {
      const h = await start(t, LINE, SYDNEY); await h.clear(); await h.type('a'); await t.idle(); t.is('APD-124/B-6 nach dem Leeren getippt: ⓧ', [await h.text(), await h.button()], ['a', 'ⓧ']);
      await h.press('Backspace'); await t.idle(); t.is('APD-124/B-6 per Taste gelöscht: keine Schaltfläche', [await h.text(), await h.button()], ['', null]);
      await start(t, LINE, SYDNEY); await h.clear(); await t.settle(); await h.leave(); await t.settle(); t.is('APD-124/B-7 ohne Fokus keine Schaltfläche', await h.button(), null); await h.focus(); await t.idle(); t.is('APD-124/B-7 zurück im Feld: verfallen', [await h.text(), await h.button()], ['', null]);
      await start(t, LINE, SYDNEY); await h.clear(); await t.settle(); await fieldHandle(t.page, TEXT).focus(); await t.settle(); t.is('APD-124/B-7 in ein anderes leeres Feld gewechselt', await fieldHandle(t.page, TEXT).button(), null);
      t.is('APD-124/B-16 gleich nach dem ⓧ setzt die App einen Text', await (async () => { await start(t, LINE, SYDNEY); await h.clear(); await t.page.evaluate(id => { const f = document.getElementById(id); f.value = 'Uluru'; f.dispatchEvent(new Event('input', { bubbles: true })); return window.__idle(); }, LINE); return h.button(); })(), 'ⓧ');
    }, behaviour],
    ['Undo-Taste (B-9)', async t => {
      for (const [id, text] of [[LINE, SYDNEY], [TEXT, LINES]]) { const h = await start(t, id, text); await h.clear(); await t.settle(); t.is(`APD-124/B-9 ${id}: holt den ganzen Text, die App erfährt es`, [await h.undoKey(), await h.text()], [['historyUndo'], text]); await t.idle(); t.is(`APD-124/B-9 ${id}: danach wieder ⓧ`, await h.button(), 'ⓧ'); }
      // APD-81/C8: Safari fasst Leeren und Tippen zu einem Schritt zusammen, Chromium braucht bis zu drei
      const h = await start(t, TEXT, LINES); await h.clear(); await h.type('Wort'); let n = 0; while (n < 3 && await h.text() !== LINES) { await h.undoKey(); n++; } t.ok(`APD-81/C8 nach dem Leeren getippt: Text nach ${n}-mal Undo zurück`, await h.text() === LINES && (t.browser !== 'webkit' || n === 1));
      // und nach dem Pfeil kennt sie den Schritt auch
      await start(t, LINE, SYDNEY); const l = fieldHandle(t.page, LINE); await l.clear(); await t.settle(); await l.undo(); await t.settle(); await l.undoKey(); t.is('R-5.6 nach dem Pfeil: Chromium nimmt das Zurückholen zurück, Safari Leeren und Zurückholen in einem Schritt', await l.text(), t.browser === 'webkit' ? SYDNEY : '');
    }, behaviour],
    ['Geht der Bearbeiten-Befehl nicht', async t => {   // dann über den Wert, die App erfährt es genauso
      const h = await start(t, LINE, SYDNEY); await t.events(); await t.page.evaluate(() => { document.execCommand = () => false; window.__inputs = 0; document.querySelector('#bkFiLine').addEventListener('input', () => window.__inputs++); });
      await h.clear(); await t.settle(); t.is('ⓧ leert', [await h.text(), await h.button(), await t.page.evaluate(() => window.__inputs)], ['', 'Rückgängig', 1]); await h.undo(); await t.settle(); t.is('Pfeil holt zurück', [await h.textWithCursor(), await h.button(), await t.page.evaluate(() => window.__inputs), await t.events()], [`${SYDNEY}|`, 'ⓧ', 2, ['clear · Einzeilig', 'undo · Einzeilig']]);
      await t.page.evaluate(() => { delete document.execCommand; });
    }, behaviour],
    ['Zwischenablage (APD-124/T-20, T-22)', async t => { await fieldHandle(t.page, LINE).show(); await checkClearPaste(t.page, `#${LINE}`, (sel, x) => t.ok(`R-5.6 ${sel}: ${x}`, false), { nr: 'APD-124/T-20', vorher: SYDNEY, kopie: COPY }); await calm(t, LINE); }, behaviour],
    ['Finger auf ⓧ, einzeilig (B-12 bis B-18)', async t => { await fieldHandle(t.page, LINE).show(); await checkClearTouch(t.page, `#${LINE}`, (sel, x) => t.ok(`APD-136/Y-23 ${sel}: ${x}`, false)); await calm(t, LINE); }, behaviour],
    ['Finger auf ⓧ, mehrzeilig (B-12 bis B-18)', async t => { await fieldHandle(t.page, TEXT).show(); await checkClearTouch(t.page, `#${TEXT}`, (sel, x) => t.ok(`APD-136/Y-23 ${sel}: ${x}`, false)); await fieldHandle(t.page, TEXT).fill(''); await calm(t, TEXT); }, behaviour],
    ['Tippdauer auf ⓧ (B-19 bis B-21)', async t => { const h = await start(t, LINE, 'Eins zwei'); await h.show(); await t.settle(); await checkTouchDuration(t.page, `#${LINE}`, (sel, x) => t.ok(`APD-136/Y-24 ${sel}: ${x}`, false)); await calm(t, LINE); }, behaviour],
    ['Was unter dem ⓧ nachrückt, wird nicht angetippt', async t => {   // Fund 0069/F-2: der Klick derselben Berührung zählt nirgends
      const h = await start(t, LINE, SYDNEY); await t.settle();
      t.is('Klick an derselben Stelle nach dem Loslassen', await t.page.evaluate(() => {
        const b = document.querySelector('.ad-field-clear'), r = b.getBoundingClientRect(), o = { bubbles: true, cancelable: true, clientX: r.x + 22, clientY: r.y + 22, pointerId: 5, pointerType: 'touch', isPrimary: true }, other = document.querySelector('#bkFiMode'), click = () => other.dispatchEvent(new MouseEvent('click', o));
        b.dispatchEvent(new PointerEvent('pointerdown', o)); b.dispatchEvent(new PointerEvent('pointerup', o)); click(); const first = AD.field.clearButtonMode; click(); const second = AD.field.clearButtonMode; click(); return [first, second, AD.field.clearButtonMode];
      }), ['whileEditing', 'never', 'whileEditing']); t.is('geleert', await h.text(), ''); await t.events();
    }, behaviour],
    ['ⓧ abgeschaltet (Y-25)', async t => { await fieldHandle(t.page, LINE).fill(SYDNEY); await button(t.page, 'ⓧ in Textfeldern').click(); const h = fieldHandle(t.page, LINE); await h.tap(); await t.settle(); t.is('APD-136/Y-25 never: kein ⓧ', [await h.button(), await t.events()], [null, ['clearButtonMode · never']]); }],
    ['ⓧ wieder eingeschaltet (Y-25)', async t => { await button(t.page, 'ⓧ in Textfeldern').click(); const h = fieldHandle(t.page, LINE); await h.tap(); await t.settle(); t.is('APD-136/Y-25 whileEditing: ⓧ', [await h.button(), await t.events()], ['ⓧ', ['clearButtonMode · whileEditing']]); }],
    ['Feld eingefügt (Y-24)', async t => {
      await button(t.page, 'Feld einfügen').click(); const h = fieldHandle(t.page, NEW); await h.tap(); await h.type('Uluru'); await t.settle(); t.is('APD-136/Y-24 ⓧ am neuen Feld, Eingabetaste ‚Fertig‘', [await h.button(), await t.page.locator(`#${NEW}`).getAttribute('enterkeyhint')], ['ⓧ', 'done']);
      await h.clear(); await t.settle(); await h.undo(); await t.settle(); t.is('APD-136/Y-24 clear und undo je einmal mit dem richtigen Feld', await t.events(), ['Feld eingefügt', 'clear · Später eingefügt', 'undo · Später eingefügt']);
    }],
    // ---------- mehrzeilig ----------
    // Nur neu (R-5.2): bei 5.26.0 ist ein Feld auf der Seite zwei Zeilen hoch, bis jemand tippt, und passt nach dem Drehen nicht mehr
    ['Mehrzeilig, ohne dass jemand tippt', ({ side, is, onDevice }) => side === 'neu' && onDevice({}, async page => {
      const run = fn => page.evaluate(`(${fn})(window.__grow ??= {})`), sized = id => fieldHandle(page, id).look().then(l => [l.one, l.all]);
      await run(`async o => { const box = o.box = document.createElement('div'); document.querySelector('#bkProbe').append(box); const html = '<textarea id="grE" placeholder="leer"></textarea><textarea id="grF">' + 'Ein langer Satz, der umbricht. '.repeat(12) + '</textarea>';
        AD.setHtml(box, html + '<div hidden><textarea id="grH">eins\\nzwei\\ndrei</textarea></div>'); await null; o.soon = ['grE', 'grF'].map(id => document.getElementById(id).style.height !== ''); await window.__idle(); }`);
      is('eingefügt: schon eingepasst, bevor es zu sehen ist', await run('o => o.soon'), [true, true]); is('leer eine Zeile, voll ganz zu sehen', [await sized('grE'), await sized('grF')], [[true, true], [false, true]]);
      await run("async o => { o.box.style.width = '60%'; await window.__idle(); await window.__idle(); }"); is('schmaler: wieder ganz zu sehen, leer eine Zeile', [await sized('grE'), await sized('grF')], [[true, true], [false, true]]);
      await run("async o => { o.box.style.width = ''; await window.__idle(); await window.__idle(); }"); is('wieder breit: so niedrig wie sein Inhalt', await run("o => { const f = document.getElementById('grF'), h = f.offsetHeight; AD.field.sizeToFit(f); return f.offsetHeight === h; }"), true);
      await run("async o => { o.box.querySelector('[hidden]').hidden = false; await window.__idle(); await window.__idle(); }"); is('erst jetzt eingeblendet: ganz zu sehen', await sized('grH'), [false, true]);
      await textGroesseSetzen(page, 'ax3'); await page.evaluate(async () => { for (let i = 0; i < 4; i++) await window.__idle(); }); is('größere Schrift: ganz zu sehen, leer eine Zeile', [await sized('grE'), await sized('grF'), await sized('grH')], [[true, true], [false, true], [false, true]]);
      await run('o => o.box.remove()');
    }), behaviour],
    ['Nur lesen, gesperrt: Eingefügtes bleibt draußen', ({ side, is, page }) => side === 'neu' && (async () => is('field räumt Leerzeichen nur in Feldern auf, in die man schreiben kann', await page.evaluate(() => ['readOnly', 'disabled'].map(name => { const f = document.createElement('input'); f.type = 'text'; f.value = 'alt'; f[name] = true; document.querySelector('#bkProbe').append(f);
      const d = new DataTransfer(); d.setData('text/plain', '  neu  '); f.dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })); f.remove(); return f.value; })), ['alt', 'alt']))(), behaviour],
    ['Mehrzeilig leer angetippt (B-12)', async t => { const h = fieldHandle(t.page, TEXT); await h.tap(); await t.settle(); const l = await h.look(); t.is('APD-126/B-12 leer mit Fokus: keine Schaltfläche', [l.focus, await h.button()], [true, null]); }],
    ['Eine Zeile (B-4)', async t => { const h = fieldHandle(t.page, TEXT); await h.type('Schön'); await t.settle(); t.is('APD-126/B-4 eine Zeile hoch, ⓧ', [(await h.look()).one, await h.button()], [true, 'ⓧ']); await inPlace(t, h, 'APD-81/C1 mehrzeilig, eine Zeile'); }],
    ['Fünf Zeilen (B-5)', async t => {
      const h = fieldHandle(t.page, TEXT); const first = (await h.look()).height; await h.press('Enter'); await h.type('zwei'); await t.idle(); const two = await h.look(); t.ok(`APD-126/B-5, R-5.5 Eingabetaste: neue Zeile, eine Zeile höher (${two.height})`, two.focus && two.all && two.height - first > two.line * 0.8 && two.height - first < two.line * 1.2);
      for (const x of ['drei', 'vier', 'fünf']) { await h.press('Enter'); await h.type(x); } await t.settle(); const l = await h.look(); await h.show(); await t.settle(); t.ok(`R-5.2 fünf Zeilen, alles zu sehen (${l.height})`, l.all && l.height > 44 + l.line * 3.5); await inPlace(t, h, 'APD-81/C9 gewachsen');
    }],
    ['Fünf Zeilen geleert (B-8)', async t => { const h = fieldHandle(t.page, TEXT); await h.clear(); await t.settle(); t.is('APD-124/B-8 sofort leer, wieder eine Zeile', [await h.text(), (await h.look()).one, await h.button()], ['', true, 'Rückgängig']); await inPlace(t, h, 'APD-124/B-3 Rückgängig mehrzeilig', 'Löschen widerrufen'); }],
    ['Fünf Zeilen zurück (B-5)', async t => { const h = fieldHandle(t.page, TEXT); await h.undo(); await t.settle(); const l = await h.look(); t.is('APD-124/B-5 alle Zeilen, ganz zu sehen, Cursor am Ende', [await h.textWithCursor(), l.all, l.height > 44 + l.line * 3.5, await h.button()], ['Schön\nzwei\ndrei\nvier\nfünf|', true, true, 'ⓧ']); }],
    ['Automatischer Umbruch (B-6)', async t => { const h = await start(t, TEXT); await h.type(LONG); await h.show(); await t.settle(); const l = await h.look(); t.ok(`APD-126/B-6 wächst beim Umbruch, alles zu sehen (${l.height})`, l.all && l.height > 44 + l.line * 0.8); await inPlace(t, h, 'APD-81/C1 nach dem Umbruch'); }],
    // Bei alt passt die Höhe nach dem Drehen nicht mehr, dort geschieht es von Hand. Neu von selbst: ‚Mehrzeilig, ohne dass jemand tippt‘
    ['Gedreht mit ⓧ (X-8)', async t => { await (t.phone ? t.resize(812, 402) : t.resize(802, 1194)); await refit(t); const h = fieldHandle(t.page, TEXT); await h.show(); await t.settle(); t.is('R-8.1 Fokus bleibt', [(await h.look()).focus, await h.button()], [true, 'ⓧ']); await inPlace(t, h, 'APD-63/X-8 gedreht'); }],
    ['Zurückgedreht', async t => { await (t.phone ? t.resize(402, 812) : t.resize(1194, 802)); await refit(t); const h = fieldHandle(t.page, TEXT); await h.show(); await t.settle(); await inPlace(t, h, 'APD-63/X-8 zurückgedreht'); }],
    ['Verlassen und gelöscht (B-7)', async t => {
      const h = fieldHandle(t.page, TEXT); await h.leave(); await t.settle(); const l = await h.look(); t.ok('R-5.2 ohne Fokus alles zu sehen, keine Schaltfläche', l.all && await h.button() === null); await h.focus(); await h.selectAll(); await h.press('Backspace'); await t.idle(); t.is('APD-126/B-7 gelöscht: wieder eine Zeile', [(await h.look()).one, await h.button()], [true, null]);
      await h.insert('Eins\nzwei'); await t.idle(); t.ok('R-5.2 eingefügt: so hoch wie der Inhalt', (await h.look()).all); await h.select(4, 9); await h.press('Backspace'); await t.idle(); t.ok('R-5.2 wieder niedriger', (await h.look()).one); await h.fill(''); await h.leave();
    }, behaviour],
    ['Schrift ax5 (B-11)', async t => {
      await t.textSize('ax5'); await refit(t); const h = await start(t, LINE, 'Uluru'); await h.show(); await t.settle(); await inPlace(t, h, 'R-1.10 große Schrift'); const l = await h.buttonLayout(); t.ok(`R-1.10 das ⓧ wächst mit (${l.size}, Zeichen ${l.icon})`, l.size > 60 && l.icon > 40);
    }],
    ['Schrift ax5, mehrzeilig', async t => { const h = await start(t, TEXT, 'Eins\nzwei'); await h.show(); await t.settle(); t.ok('R-5.2 alles zu sehen', (await h.look()).all); await inPlace(t, h, 'R-1.10 große Schrift, mehrzeilig'); await h.clear(); await t.settle(); t.ok('APD-126/B-11 leer eine Zeile hoch', (await h.look()).one); await inPlace(t, h, 'R-1.10 Rückgängig in großer Schrift', 'Löschen widerrufen'); }],
    ['Schrift zurück', async t => { await t.textSize(null); await refit(t); await fieldHandle(t.page, TEXT).leave(); }],
    ['Kontrast erhöhen', async t => { await t.page.emulateMedia({ contrast: 'more' }); const h = await start(t, LINE, SYDNEY); await t.settle(); t.is('R-1.9 ⓧ in der dunkleren Farbe', (await h.buttonLayout()).colour, t.theme === 'dark' ? 'rgb(199, 199, 204)' : 'rgb(60, 60, 67)'); }],
    ['Kontrast normal', async t => { await t.page.emulateMedia({ contrast: 'no-preference' }); await t.settle(); t.is('APD-81/C12 grau wie im Suchfeld', (await fieldHandle(t.page, LINE).buttonLayout()).colour, 'rgb(161, 161, 166)'); }],
    ['Rollt mit (X-7)', async t => {
      const h = await start(t, LINE, SYDNEY); await t.settle();
      const moved = await t.page.evaluate(async id => { const f = document.getElementById(id), b = document.querySelector('.ad-field-clear'); let r = f.parentElement; while (!/auto|scroll/.test(getComputedStyle(r).overflowY)) r = r.parentElement; const y = f.getBoundingClientRect().top, d = b.getBoundingClientRect().top - y; r.scrollTop += r.scrollTop > 30 ? -30 : 30; await window.__idle(); return [Math.abs(f.getBoundingClientRect().top - y) > 5, Math.abs(b.getBoundingClientRect().top - f.getBoundingClientRect().top - d) < 1]; }, LINE);
      t.is('APD-63/X-7 gerollt, das ⓧ bleibt am Feld', moved, [true, true]);
      await t.page.evaluate(id => { document.getElementById(id).style.width = '60%'; return window.__idle(); }, LINE); await t.settle(); await inPlace(t, h, 'Feld wird schmaler, ohne dass sich das Fenster ändert'); await t.page.evaluate(id => { document.getElementById(id).style.width = ''; }, LINE);
    }, behaviour],
    // ---------- Cursor, Feldarten, Neuaufbau ----------
    ['Cursor beim Aktivieren (B-3)', async t => {
      await fieldHandle(t.page, LINE).fill(SYDNEY); await fieldHandle(t.page, LINE).leave();   // Zuerst ohne Tab-Taste: Nach ihr setzt die Bean den Cursor 0,7 s lang nach
      const [end, ...own] = await t.page.evaluate(async id => { const f = document.getElementById(id), out = [], read = async () => { await window.__idle(); out.push([f.selectionStart, f.selectionEnd]); f.blur(); await window.__idle(); };
        f.setSelectionRange(2, 2); f.focus(); await read(); f.focus(); f.setSelectionRange(3, 3); await read(); f.focus(); f.select(); await read(); return out; }, LINE);
      t.is('R-5.11 Fokus durch die App: ihr eigener Cursor und ihre Auswahl bleiben', own, [[3, 3], [0, 19]]);
      if (t.browser !== 'webkit') t.is('R-5.11 Fokus durch die App: am Ende', end, [19, 19]); else await note(t, 'Alter Fehler in Safari: Der Cursor bleibt, wo er zuletzt stand', end);
      const a = await start(t, LINE, SYDNEY), b = fieldHandle(t.page, TEXT); await b.fill('Zwei\nZeilen'); await a.focus(); await t.settle(); await a.press('Tab'); await t.settle(); t.is('APD-126/B-3 Tab: am Ende, nichts ausgewählt', await b.textWithCursor(), 'Zwei\nZeilen|'); t.is('kein Fokus-Rahmen, auch nicht mit Tab (R-3.4)', (await b.look()).outline, 'kein Rahmen');
      await a.leave(); await a.select(0); await b.focus(); await a.press('Shift+Tab'); await t.settle(); t.is('APD-126/B-3 zurück mit Tab', await a.textWithCursor(), `${SYDNEY}|`);
      // Leeren wie die App, nicht mit fill: Das wählt alles aus, und die Bean setzt nach der Tab-Taste 0,7 s lang den Cursor ans Ende, dann löscht es nichts
      await t.page.evaluate(id => { const f = document.getElementById(id); f.value = ''; f.dispatchEvent(new Event('input', { bubbles: true })); }, TEXT);
    }, behaviour],
    ['Jede Feldart', async t => {
      const seen = await t.page.evaluate(async ([list, webkit]) => {
        const box = document.createElement('div'); document.querySelector('#bkProbe').append(box); box.innerHTML = list.map(x => `<div>${x}</div>`).join(''); box.querySelectorAll('textarea').forEach(f => AD.field.sizeToFit(f)); await window.__idle(); const out = [];
        for (const f of box.querySelectorAll('input, textarea')) { f.value = f.type === 'date' ? '2026-11-19' : f.type === 'number' ? '12' : 'abc'; if (!webkit) try { f.setSelectionRange(1, 1); } catch {} f.focus(); await window.__idle(); let end = null; try { if (f.selectionStart !== null) end = f.selectionStart === f.value.length; } catch {}
          out.push([!!document.querySelector('.ad-field-clear')?.getClientRects().length, f.getAttribute('enterkeyhint'), end, (AD.field.active === f)]); f.blur(); await window.__idle(); }
        box.remove(); return out;
      }, [KINDS.map(k => k[0]), t.browser === 'webkit']);
      KINDS.forEach(([html, clear, key, end], i) => t.is(`APD-81/C14, R-5.5, R-5.11 ${html}`, [...seen[i].slice(0, 2), end === null ? null : seen[i][2]], [clear, key, end]));
    }, behaviour],
    ['Seite neu aufgebaut', async t => {
      t.is('setHtml: dasselbe Feld behält Fokus und ⓧ, ohne das Feld ist es weg. Beim Umbau draußen, gleich danach wieder da', await t.page.evaluate(async () => {
        const box = document.createElement('div'), html = '<div><input type="text" id="fiKeep" value="Neu"></div>', count = () => document.querySelectorAll('.ad-field-clear').length; document.querySelector('#bkProbe').append(box); box.innerHTML = html;
        const f = box.querySelector('input'); f.focus(); await window.__idle(); const first = count(); AD.setHtml(box, `${html}<p>dazu</p>`); const during = count(); await null; const back = count(); await window.__idle(); const kept = [document.activeElement === f, count(), f.nextElementSibling?.className, getComputedStyle(f.parentElement).position];
        AD.setHtml(box, '<p>leer</p>'); await window.__idle(); const gone = count(); box.remove(); return { first, during, back, kept, gone };
      }), { first: 1, during: 0, back: 1, kept: [true, 1, 'ad-field-clear', 'relative'], gone: 0 });
      t.is('der Rahmen um das Feld ist danach wie vorher', await t.page.evaluate(async id => { const f = document.getElementById(id), p = f.parentElement, before = p.style.position; f.focus(); await window.__idle(); const on = p.style.position; f.blur(); await window.__idle(); return [before, on, p.style.position]; }, LINE), ['', 'relative', '']);
    }, behaviour],
    // ---------- im Fenster ----------
    ['Fenster offen', async t => { await openWindow(t); t.is('R-5.3 beim Öffnen keine Meldung, nichts gekennzeichnet', [await warning(t.page).isVisible(), await dialog(t.page).locator('label').allTextContents(), await fieldHandle(t.page, TITLE).error()], [false, ['Titel', 'Notiz'], { invalid: null, described: [] }]); t.is('R-5.2 keine Schaltfläche zum Diktieren', await dialog(t.page).getByRole('button', { name: /diktier|mikrofon/i }).count(), 0); }],
    ['Titel geleert, Fehler (Y-23)', async t => {
      const h = fieldHandle(t.page, TITLE); await h.tap(); await t.settle(); await h.clear(); await t.settle(); const l = await h.look(), w = await warning(t.page).evaluate(w => { const f = document.querySelector('#bkFiTitle').getBoundingClientRect(), r = w.getBoundingClientRect(); return { colour: getComputedStyle(w).color, below: r.top >= f.bottom - 1 && r.top - f.bottom < 60 }; });
      t.is('R-5.3 rote Meldung direkt darunter, 1 px roter Rand', [w, l.border], [{ colour: RED[t.theme], below: true }, `1px ${RED[t.theme]}`]); t.is('R-5.3 für VoiceOver ungültig, verknüpft, angesagt', [await h.error(), await dialog(t.page).locator('.live-region').textContent()], [{ invalid: 'true', described: ['Bitte einen Titel eingeben.'] }, 'Bitte einen Titel eingeben.']);
    }],
    ['Häkchen mit Fehler', async t => { const h = fieldHandle(t.page, TITLE); await fieldHandle(t.page, NOTE).tap(); await t.settle(); await button(dialog(t.page), 'Fertig').click(); await t.settle(); t.is('R-5.3 Fenster bleibt offen, das fehlerhafte Feld hat den Fokus', [await dialog(t.page).isVisible(), (await h.look()).focus], [true, true]); }],
    ['Fehler behoben', async t => { const h = fieldHandle(t.page, TITLE); await h.type('uluru'); await t.settle(); t.is('R-5.3 Meldung weg, R-5.2 Großbuchstabe', [await warning(t.page).isVisible(), await h.error(), await h.text()], [false, { invalid: null, described: [] }, 'Uluru']); }],
    ['Eingabetaste (Y-23)', async t => {
      const h = fieldHandle(t.page, TITLE), n = fieldHandle(t.page, NOTE); await h.focus(); await h.press('Enter'); await t.settle(); t.is('R-5.5 einzeilig: Fokus weg, Fenster offen', [(await h.look()).focus, await dialog(t.page).isVisible()], [false, true]);
      await n.focus(); await n.type('eins'); await n.press('Enter'); await n.type('zwei'); t.is('R-5.5 mehrzeilig: neue Zeile, Fokus bleibt', [await n.text(), (await n.look()).focus], ['Eins\nZwei', true]);
      t.is('R-5.5 mitten in einer Zusammensetzung oder schon verbraucht: nichts', await t.page.evaluate(id => { const f = document.getElementById(id), press = o => f.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true, ...o })), out = []; f.focus(); press({ isComposing: true }); out.push(document.activeElement === f);
        const eat = e => e.preventDefault(); f.addEventListener('keydown', eat); press({}); f.removeEventListener('keydown', eat); out.push(document.activeElement === f); press({ key: 'a' }); out.push(document.activeElement === f); press({}); out.push(document.activeElement === f); return out; }, TITLE), [true, true, true, false]);
    }, behaviour],
    ['Großbuchstaben (Y-23)', async t => {
      const h = fieldHandle(t.page, NOTE);
      for (const [what, text, from, to, keys, after] of CAPITALS) { await h.put(text, from, to); for (const k of keys) await (/^(Enter|End|Backspace|Delete)$/.test(k) ? h.press(k) : h.type(k)); t.is(`R-5.2 ${what}`, await h.text(), after); }
      await h.fill(''); await h.focus(); await h.insert('freetour'); t.is('R-5.2 ganzes Wort von der Tastatur', await h.textWithCursor(), 'Freetour|'); await h.type(' mit Bus'); t.is('R-5.2 danach klein weiter', await h.text(), 'Freetour mit Bus');
      // Kam die Eingabe schon an (beforeinput nicht abgefangen), wird der Buchstabe nachträglich groß
      t.is('R-5.2 Rückfall ohne beforeinput', await t.page.evaluate(id => { const f = document.getElementById(id), put = (v, at, o = {}) => { f.value = v; f.setSelectionRange(at, at); f.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: v[at - 1], ...o })); return `${f.value.slice(0, f.selectionStart)}|${f.value.slice(f.selectionStart)}`; };
        delete f.dataset.capFrei; const out = [put('h', 1), put('ab', 2), put('Oh. j', 5), put('h', 1, { inputType: 'insertFromPaste' }), put('7', 1)]; f.dataset.capFrei = '0'; out.push(put('h', 1), put('h', 1)); return out; }, NOTE), ['H|', 'ab|', 'Oh. J|', 'h|', '7|', 'h|', 'H|']);
      await h.fill('');
    }, behaviour],
    ['Fenster zu', async t => { await closeWindow(t); t.is('zu', await dialog(t.page).count(), 0); const h = await start(t, LINE); await h.type('sydney'); t.is('Großbuchstabe nur im Fenster', await h.text(), 'sydney'); await h.fill(SYDNEY); await h.leave(); }],
    ['Leerzeichen (Y-23)', async t => {
      for (const id of [LINE, TEXT]) {
        const h = fieldHandle(t.page, id);
        for (const [what, text, from, to, keys, after] of SPACES) { await h.put(text, from, to); await h.type(keys);
          // Bei alt wird in Safari das erste Leerzeichen im leeren mehrzeiligen Feld (white-space: nowrap) ein geschütztes (U+00A0), das zweite kommt durch
          if (t.side === 'neu' || !what.includes('nur neu') && (t.browser !== 'webkit' || id !== TEXT || text || keys[0] !== ' ')) t.is(`APD-64 ${id} ${what}`, await h.text(), after); }
        await h.put('Eins ', 4, 5); await h.insert('. '); t.is(`R-5.2 ${id} Kurzbefehl ‚.‘ von iOS`, await h.text(), 'Eins. ');
      }
      const pasted = await t.page.evaluate(([ids, list]) => ids.map(id => { const f = document.getElementById(id); return list.map(([text, from, to, paste]) => { const told = [], h = e => told.push(e.inputType, e.data); f.focus(); f.value = text; f.setSelectionRange(from, to); f.addEventListener('input', h); const d = new DataTransfer(); d.setData('text/plain', paste);
        const own = !f.dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })); f.removeEventListener('input', h); return own ? [f.value, told[0], f.selectionStart === f.selectionEnd] : null; }); }), [[LINE, TEXT], PASTED]);
      PASTED.forEach(([text, from, to, paste, ...after], i) => after.forEach((x, k) => (t.side === 'neu' || !(x && paste.includes('\u00a0'))) && t.is(`APD-64 ${[LINE, TEXT][k]} ‚${text}‘ ${from}–${to} eingefügt ‚${paste}‘`, pasted[k][i], x === null ? null : [x, 'insertFromPaste', true])));
      t.is('R-5.2 Suchfeld auch, E-Mail nicht', await t.page.evaluate(() => ['search', 'email'].map(type => { const f = document.createElement('input'); f.type = type; document.querySelector('#bkProbe').append(f); f.value = 'a '; f.focus(); if (type === 'search') f.setSelectionRange(2, 2); const e = new InputEvent('beforeinput', { bubbles: true, cancelable: true, inputType: 'insertText', data: ' ' }); f.dispatchEvent(e); f.remove(); return e.defaultPrevented; })), [true, false]);
      for (const [id, text] of [[LINE, SYDNEY], [TEXT, '']]) { await fieldHandle(t.page, id).fill(text); await fieldHandle(t.page, id).leave(); } await fieldHandle(t.page, LINE).show();
    }, behaviour],
    ['Taste gleich nach dem Finger', async t => {   // Der Klick einer Taste gehört nicht zur Berührung davor, er wirkt sofort
      await start(t, LINE, SYDNEY); await t.settle(); t.is('R-5.6 Finger leert, Taste holt zurück', await t.page.evaluate(() => { const b = document.querySelector('.ad-field-clear'), f = document.querySelector('#bkFiLine'), r = b.getBoundingClientRect(), o = { bubbles: true, cancelable: true, clientX: r.x + 22, clientY: r.y + 22, pointerId: 6, pointerType: 'touch', isPrimary: true };
        b.dispatchEvent(new PointerEvent('pointerdown', o)); b.dispatchEvent(new PointerEvent('pointerup', o)); const first = f.value; b.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true })); b.click(); return [first, f.value]; }), ['', SYDNEY]); await calm(t, LINE); await t.events();
    }, behaviour],
    // ---------- Schnittstelle ----------
    ['Eine Meldung für zwei Felder (Y-26)', async t => {
      const set = text => t.page.evaluate(async text => { const [a, b] = ['bkFiLine', 'bkFiText'].map(id => document.getElementById(id)); let w = document.querySelector('#bkProbe .warn'); if (!w) { w = document.createElement('div'); w.className = 'warn'; w.hidden = true; b.after(w); b.setAttribute('aria-describedby', 'andere'); }
        const live = () => document.querySelector('body > .live-region'); let said = 0; const o = new MutationObserver(() => { if (text && live()?.textContent === text) said++; }); o.observe(document.body, { subtree: true, childList: true, characterData: true });
        const result = [AD.field.setError([a, b, null], w, text), AD.field.setError([a, b], w, text)]; await window.__idle(); o.disconnect(); return { result, hidden: w.hidden, text: w.textContent, invalid: [a, b].map(f => f.getAttribute('aria-invalid')), described: [a, b].map(f => f.getAttribute('aria-describedby')), id: w.id, said }; }, text);
      t.is('APD-136/Y-26 beide ungültig und verknüpft, eine Ansage', await set('Von und Bis passen nicht zusammen.'), { result: [true, true], hidden: false, text: 'Von und Bis passen nicht zusammen.', invalid: ['true', 'true'], described: ['fieldError1', 'andere fieldError1'], id: 'fieldError1', said: 1 });
    }],
    ['Meldung weg (Y-26)', async t => {
      t.is('APD-136/Y-26 leerer Text nimmt alles weg, fremde Beschreibung bleibt', await t.page.evaluate(() => { const [a, b] = ['bkFiLine', 'bkFiText'].map(id => document.getElementById(id)), w = document.querySelector('#bkProbe .warn'), r = AD.field.setError([a, b], w); const out = [r, w.hidden, w.textContent, a.getAttribute('aria-invalid'), a.getAttribute('aria-describedby'), b.getAttribute('aria-describedby'), a.className.includes('invalid')]; w.remove(); b.removeAttribute('aria-describedby'); return out; }), [false, true, '', null, null, 'andere', false]);
    }],
    ['Zum ersten Fehler', async t => {
      const run = () => t.page.evaluate(async () => { const box = document.createElement('div'); box.style.cssText = 'height:1200px;padding-top:900px'; box.innerHTML = '<div class="step"><label for="fiA">A</label><input type="text" id="fiA"></div><div class="step"><label for="fiB">B</label><input type="text" id="fiB"></div><p></p>'; document.querySelector('#bkProbe').append(box);
        const none = AD.field.focusFirstInvalid(box); AD.field.setError([...box.querySelectorAll('input')], box.querySelector('p'), 'Fehlt.'); const found = AD.field.focusFirstInvalid(box); await new Promise(r => setTimeout(r)); const soon = document.activeElement?.id === 'fiA'; for (let i = 0, y = NaN, same = 0; i < 200 && same < 5; i++) { await window.__idle(); const n = box.getBoundingClientRect().top; same = n === y ? same + 1 : 0; y = n; }
        const r = document.querySelector('#fiA').closest('.step').getBoundingClientRect(), off = Math.abs(r.top + r.height / 2 - innerHeight / 2), id = document.activeElement?.id; document.activeElement.blur(); box.remove(); return { none, found, soon, middle: off < 80, id }; });
      t.is('R-5.3 in die Mitte gerollt, dann Fokus', await run(), { none: false, found: true, soon: false, middle: true, id: 'fiA' }); await t.page.emulateMedia({ reducedMotion: 'reduce' }); t.is('R-1.9 Bewegung reduzieren: springt', await run(), { none: false, found: true, soon: true, middle: true, id: 'fiA' }); await t.page.emulateMedia({ reducedMotion: null }); await fieldHandle(t.page, LINE).show();
    }, behaviour],
    ['Schnittstelle', async t => {
      t.is('clearButtonMode, active, sizeToFit, on', await t.page.evaluate(async () => {
        const f = AD.field, line = document.getElementById('bkFiLine'), text = document.getElementById('bkFiText'), out = {}; out.active = [f.active]; line.focus(); out.active.push(f.active?.id); document.querySelector('#bkFiMode').focus(); out.active.push(f.active);
        f.clearButtonMode = 'never'; out.mode = [f.clearButtonMode]; f.clearButtonMode = 'quatsch'; out.mode.push(f.clearButtonMode);
        f.sizeToFit(text); const h = () => Math.round(text.getBoundingClientRect().height), one = h(), low = () => Math.abs(h() - one) <= 1; text.value = 'a\nb\nc\nd'; out.grown = [low()]; f.sizeToFit(text); out.grown.push(h() >= text.scrollHeight && h() > 100); text.value = ''; f.sizeToFit(text); out.grown.push(low()); const style = line.style.height; f.sizeToFit(line); f.sizeToFit(null); out.grown.push(line.style.height === style);
        const seen = [], off = f.on('clear', e => seen.push(Object.keys(e).join(), e.field.id)); f.on('gibtesnicht', () => {})(); f.on('clear')(); line.focus(); await window.__idle(); document.querySelector('.ad-field-clear').click(); off(); await window.__idle(); document.querySelector('.ad-field-clear').click(); await window.__idle(); document.querySelector('.ad-field-clear').click(); await window.__idle(); document.querySelector('.ad-field-clear').click(); await window.__idle(); line.blur(); out.seen = seen; out.text = line.value;
        const real = console.error, said = []; console.error = x => said.push(x.message); const bad = f.on('clear', () => { throw new Error('kaputt'); }), good = f.on('clear', () => said.push('trotzdem')); line.focus(); await window.__idle(); document.querySelector('.ad-field-clear').click(); console.error = real; bad(); good(); await window.__idle(); document.querySelector('.ad-field-clear').click(); await window.__idle(); line.blur(); out.said = said; return out;
      }), { active: [null, LINE, null], mode: ['never', 'whileEditing'], grown: [true, true, true, true], seen: ['field', LINE], text: SYDNEY, said: ['kaputt', 'trotzdem'] });
    }, behaviour],
  ],
  counterchecks: {
    rule: { red: ['test'], both: true, file: 'beans/field/bean.js', from: "return !/[\\p{L}\\p{N}]/u.test(before) || /[.!?]\\s+$/.test(before);", to: "return !/[\\p{L}\\p{N}]/u.test(before);", steps: ['Fenster offen', 'Großbuchstaben (Y-23)'] },
    behaviour: { red: ['test', 'compare', 'picture'], file: 'beans/field/bean.js', from: "if (f.value === '') undone = { field: f, text };", to: '', steps: ['Vorn angetippt', 'Geleert mit ⓧ (Y-24)'] },
    rebuilt: { red: ['test'], file: 'base/html.js', from: 'textInput.detach(el);', to: '', steps: ['Seite neu aufgebaut'] },
    connected: { red: ['test'], file: 'beans/field/bean.js', from: 'textInput.connect(field[FIELD_INPUT]);', to: '', steps: ['Seite neu aufgebaut'] },   // nicht bei der Grundlage angemeldet
    grown: { red: ['test'], file: 'beans/field/bean.js', from: "inside(n, 'textarea').forEach(fitNew);", to: '', steps: ['ohne dass jemand tippt'] },   // der alte Fehler: zwei Zeilen hoch
    wider: { red: ['test'], file: 'beans/field/bean.js', from: 'sizes.observe(ta); };', to: '};', steps: ['ohne dass jemand tippt'] },
    larger: { red: ['test'], file: 'beans/field/bean.js', from: "attributeFilter: ['data-ts', 'class'] }", to: "attributeFilter: ['data-nie'] }", view: 'iPhone', steps: ['ohne dass jemand tippt'] },
    readOnlyPaste: { red: ['test'], file: 'beans/field/bean.js', from: "input:not([type])):not([readonly], [disabled])';", to: "input:not([type]))';", steps: ['Eingefügtes bleibt draußen'] },
    spaceKept: { red: ['test'], file: 'beans/field/bean.js', from: "|| c === NO_BREAK_SPACE;", to: ';', steps: ['Leerzeichen (Y-23)'] },   // ein geschütztes Leerzeichen zählt nicht mit
    swallowed: { red: ['test'], both: true, file: 'base/gesture.js', from: 'function klickVerschlucken(x, y) {', to: 'function klickVerschlucken(x, y) { return;', steps: ['nachrückt'] },
    structure: { red: ['compare'], file: 'beans/field/bean.js', from: "clearButton.dataset.adBean = 'field';", to: '', steps: ['Vorn angetippt'] },
    appearance: { red: ['picture'], file: 'beans/field/bean.css', from: 'background: none; color: #a1a1a6; border-radius: 50%;', to: 'background: none; color: #b1b1b6; border-radius: 50%;', steps: ['Vorn angetippt'] },
  },
};
