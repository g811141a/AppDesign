// Prüfungen der Bean decimal (Zentralkern-Architektur 7.2 und 15, APD-149). Aufruf: node tests/bean.mjs decimal. Die Fälle S-70 bis S-77 und S-102 stammen aus tests/katalog.mjs.
import { textGroesseSetzen } from '../../../tests/ablauf.mjs';
import { decimalHandle } from './handle.mjs';

const M = 'bkDcMoney', K = 'bkDcKm', name = id => id === M ? 'Betrag' : 'Kilometer';
// [Feld, getippt, Text, value]
const TYPED = [
  [M, '12', '12', 12], [M, '1500,5', '1.500,5', 1500.5], [M, '0,8', '0,8', 0.8], [M, ',5', '0,5', 0.5], [M, '007', '7', 7], [M, '0', '0', 0], [M, '00', '0', 0], [M, '1,25', '1,25', 1.25],
  [M, '1,255', '1,25', 1.25], [M, '123456789', '123.456.789', 123456789], [M, '1234567890', '123.456.789', 123456789], [M, '1,2,3', '1,23', 1.23], [M, ',', '0,', 0], [M, 'a', '', null], [M, '-5', '5', 5], [M, '1 2', '12', 12],
  [K, '6', '6', 6], [K, '14', '14', 14], [K, '0,8', '0,8', 0.8], [K, ',5', '0,5', 0.5], [K, '007', '7', 7], [K, '07', '7', 7], [K, '0', '0', null], [K, '123', '12', 12], [K, '12,5', '12,5', 12.5], [K, '1,25', '1,2', 1.2],
  [M, '12.50', '12,50', 12.5], [M, '.5', '0,5', 0.5], [M, '1.234.5', '1,23', 1.23], [K, '12.5', '12,5', 12.5], [K, '1500,5', '15,5', 15.5], [K, '1,2,3', '1,2', 1.2], [K, 'a', '', null], [K, ',', '0,', null],
];
// [Name, Feld, Text vorher, Cursor, Tasten, Text mit | am Cursor, value]
const EDITED = [
  ['APD-142/T-41 ‚15‘ vor die 2', M, '234,00', 0, ['1', '5'], '15|.234,00', 15234], ['APD-142/T-42 die 2 löschen, dann 9', M, '1.234,00', 3, ['Backspace', '9'], '1.9|34,00', 1934],
  ['APD-142/T-45 die 1 vor Nullen löschen, dann 5', M, '1.000,00', 1, ['Backspace', '5'], '5|.000,00', 5000], ['APD-142/T-48 Ziffer zu viel vorn', K, '12,5', 0, ['3'], '|12,5', 12.5],
  ['APD-142/T-49 Ziffer zu viel in der Mitte', K, '12,5', 2, ['3'], '12|,5', 12.5], ['APD-142/T-50 die 6 löschen, dann 7', K, '6,5', 1, ['Backspace', '7'], '7|,5', 7.5],
  ['Nachkommastelle zu viel in der Mitte', M, '1.234,56', 7, ['9'], '1.234,5|6', 1234.56], ['zehnte Ziffer in der Mitte', M, '123.456.789,00', 5, ['0'], '123.4|56.789,00', 123456789],
  ['zweites Komma', M, '1.234,56', 1, [','], '1|.234,56', 1234.56], ['Komma mit zu vielen Stellen dahinter', M, '12.345', 1, [','], '1|2.345', 12345], ['Komma in der Mitte', M, '1.234', 3, [','], '12,|34', 12.34],
  ['Punkt in der Mitte', M, '1.234', 3, ['.'], '12,|34', 12.34], ['Punkt als zweites Komma', M, '1.234,56', 1, ['.'], '1|.234,56', 1234.56],
  ['Rücktaste hinter dem Tausenderpunkt', M, '1.234,00', 2, ['Backspace', 'Backspace'], '|234,00', 234], ['Entf vor dem Tausenderpunkt', M, '1.234,00', 1, ['Delete'], '1|34,00', 134],
  ['Komma löschen, zu viele Ziffern', K, '12,5', 3, ['Backspace', 'Backspace'], '1|,5', 1.5], ['Null vorn', M, '5,00', 0, ['0'], '|5,00', 5],
];
// [Feld, Text vorher, Auswahl von, bis, eingesetzt, Text, value] (APD-149/S-102)
const REPLACED = [
  [M, '12.000,00', 0, 9, '12.50', '12,50', 12.5], [M, '12.000,00', 0, 9, '12,50', '12,50', 12.5], [M, '1.250,00', 0, 8, '1.25', '1,25', 1.25], [M, '1.250,00', 0, 8, '1.250', '1.250', 1250],
  [M, '12,50', 0, 5, '12.50', '12,50', 12.5], [M, '12.000,00', 0, 6, '12.5', '12,5', 12.5], [M, '1.234', 0, 3, '12.', '1.234', 1234], [M, '125', 1, 3, '25', '125', 125], [M, '1.000', 1, 1, '0', '10.000', 10000],
  [M, '1.250,00', 8, 8, '12.50', '12,50', 12.5], [M, '80,00', 0, 0, '12.50', '12,50', 12.5], [M, '1.250,00', 8, 8, '50', '50', 50], [M, '1.250,00', 8, 8, 'abc', '1.250,00', 1250], [M, '1.250,00', 8, 8, '1234567890', '1.250,00', 1250],
  [M, '1.234', 3, 3, '56', '125.634', 125634], [K, '12,5', 4, 4, '6,5 km', '6,5', 6.5], [K, '12,5', 4, 4, '1.250', '12,5', 12.5], [K, '12,5', 0, 4, '12.3', '12,3', 12.3], [K, '12,5', 0, 4, '1.2', '1,2', 1.2],
];
// statt ‚77‘ eingefügt: [Feld, eingefügt, Text, value]
const PASTED = [
  [M, '1.234,50 €', '1.234,50', 1234.5], [M, '1,234.50', '1.234,50', 1234.5], [M, '12.50', '12,50', 12.5], [M, '1.250', '1.250', 1250], [M, '1.234.567', '1.234.567', 1234567], [M, '1.234.567,89', '1.234.567,89', 1234567.89],
  [M, 'abc', '77,00', 77], [M, '-12', '77,00', 77], [M, '1234567890', '77,00', 77], [M, '1,2,3.4.5', '77,00', 77], [M, '0.5', '0,5', 0.5],
  [M, '12.50.', '12,50', 12.5], [M, '12.50,', '12,50', 12.5], [M, '12.50 .', '12,50', 12.5], [M, '‚12.50‘', '12,50', 12.5], [M, '„12.50“', '12,50', 12.5], [M, '‚12.50‘.', '12,50', 12.5], [M, '1.250.', '1.250', 1250], [M, '1.234,50.', '1.234,50', 1234.5],
  [M, ',5', '0,5', 0.5], [M, '12.50.30', '77,00', 77], [M, '1.23,45', '77,00', 77], [K, '12.5 km', '12,5', 12.5], [K, '6,0 km', '6,0', 6], [K, '1.250', '77,0', 77], [K, 'abc', '77,0', 77],
];
const LEFT = [[M, '12', '12,00', 12], [M, '12,5', '12,50', 12.5], [M, '0', '0,00', 0], [M, '', '', null], [M, ',', '0,00', 0], [K, '12', '12,0', 12], [K, '12,5', '12,5', 12.5], [K, '0', '', null], [K, '', '', null]];

const start = async ({ page }, id, value = null) => { const h = decimalHandle(page, id); await h.start(value); return h; };
const behaviour = { dark: false }, state = async ({ page, settle }, name) => { await page.click(`#bkDc-${name}`); await settle(); };

export default {
  objects: () => document.querySelector('#bkProbe').__decimal,
  // Namen wie bei jedem Eingabefeld (Zentralkern-Architektur 7.9), 5.26.0 kennt sie nicht
  changes: [...['bkDcMoney', 'bkDcKm'].flatMap(id => ['required', 'disabled', 'readOnly', 'error', 'focus', 'disconnect'].map(name => ({ text: `${id}: Name ‚${name}‘ ist neu`, why: 'Schritt 2.1, 7.9 und 7.4' }))),
    { picture: '#bkDcMoneyBox .ad-decimal-unit', why: 'Gesperrt ist auch die Einheit blass (Nutzer 31.12.2026, Muster E)', steps: ['Gesperrt'] }],
  field: { value: 4850.5, typed: '4850,5', shown: '4.850,50' },
  steps: [
    ['Ansehen', async ({ page, is, ok }) => {
      for (const [id, text, unit] of [[M, '4.850,00', '€'], [K, '12,5', 'km']]) {
        const h = decimalHandle(page, id), l = await h.layout();
        is(`${name(id)}: Text und Einheit`, [await h.text(), await h.unit()], [text, unit]);
        ok(`R-5.1 ${name(id)}: rechtsbündig, Einheit rechts daneben, Zahl ganz zu sehen`, l.right && l.unitBeside && l.fits && l.inPage);
      }
    }],
    ['Antippen', async ({ page, is, idle }) => { const h = decimalHandle(page, M); await h.tap(); await idle(); is('Cursor am Ende, der Text bleibt', await h.textWithCursor(), '4.850,00|'); }],
    ['Weiter zum nächsten Feld', async ({ page, is, idle }) => { const h = decimalHandle(page, K); await h.tap(); await idle(); is('Cursor am Ende', await h.textWithCursor(), '12,5|'); is('Betrag nach dem Verlassen', await decimalHandle(page, M).text(), '4.850,00'); }],
    ['Tippen (S-70)', async t => {
      for (const [id, keys, text, value] of TYPED) { const h = await start(t, id); await h.type(keys); t.is(`APD-149/S-70 ${name(id)} ‚${keys}‘ getippt`, await h.read(), [`${text}|`, value]); }
    }, behaviour],
    ['In der Mitte ändern (S-71)', async t => {
      for (const [what, id, text, at, keys, after, value] of EDITED) {
        const h = await start(t, id); await h.paste(text); await h.select(at); t.is(`APD-149/S-71 ${what}, vorher`, await h.textWithCursor(), `${text.slice(0, at)}|${text.slice(at)}`);
        for (const k of keys) await h.press(k); t.is(`APD-149/S-71 ${what}`, await h.read(), [after, value]);
      }
    }, behaviour],
    ['Einfügen (S-72)', async t => {
      for (const [id, paste, text, value] of PASTED) { const h = await start(t, id, 77); await h.selectAll(); await h.paste(paste); t.is(`APD-149/S-72 ${name(id)} ‚${paste}‘ statt ‚77‘`, await h.readPlain(), [text, value]); }
      const h = await start(t, M); await h.paste('1.234'); await h.select(3); await h.paste('56'); t.is('APD-149/S-72 ‚56‘ in die Mitte von ‚1.234‘', await h.read(), ['125.6|34', 125634]);
    }, behaviour],
    ['Über eine Auswahl einsetzen (S-102)', async t => {
      for (const [id, text, from, to, insert, after, value] of REPLACED) {
        const h = await start(t, id); await h.paste(text); await h.select(from, to); t.is(`APD-149/S-102 ${name(id)}, vorher`, await h.text(), text);
        await h.paste(insert); t.is(`APD-149/S-102 ${name(id)} ‚${text.slice(0, from)}[${text.slice(from, to)}]${text.slice(to)}‘, eingesetzt ‚${insert}‘`, await h.readPlain(), [after, value]);
      }
      // die Seite setzt value und meldet input, ohne Auswahl und Text
      for (const [before, text, value] of [['15.234,00', '1.234,00', 1234], ['12.000,00', '12,50', 12.5], ['', '1.250,00', 1250]]) {
        const h = await start(t, M); if (before) await h.paste(before);
        await h.replace(text);
        t.is(`APD-149/S-102 value ‚${text}‘ statt ‚${before}‘ gesetzt und gemeldet`, await h.readPlain(), [text, value]);
      }
    }, behaviour],
    ['Jeder Wert, jede Auswahl, jeder Text (S-102)', async t => {
      await start(t, M);
      const r = await t.page.evaluate(id => {
        const f = document.getElementById(id), d = document.querySelector('#bkProbe').__decimal[id], plain = x => x.replace(/\./g, ''), number = x => { const [i, k] = x.split(','); return x === '' ? null : Number(`${i || 0}.${k || 0}`); };
        // [eingesetzt, gelesen], null: nicht anzunehmen. Eigene Rechnung, unabhängig vom Code der Bean
        const TEXTS = [['12.50', '12,50'], ['12,50', '12,50'], ['1.250', '1250'], ['1.250,00', '1250,00'], ['1.25', '1,25'], ['12.', '12'], ['12.50.', '12,50'], ['‚12.50‘', '12,50'], ['50', '50'], ['12.50 €', '12,50'], ['abc', null]], wrong = []; let n = 0;
        for (const w of [null, 5, 12.5, 125, 1250, 12000, 12500]) { d.value = w; const old = f.value;
          for (let a = 0; a <= old.length; a++) for (let b = a; b <= old.length; b++) for (const [text, read] of TEXTS) {
            d.value = w; f.setSelectionRange(a, b);
            f.dispatchEvent(new InputEvent('beforeinput', { bubbles: true, inputType: 'insertFromPaste', data: text })); f.setRangeText(text, a, b, 'end'); f.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertFromPaste' }));
            const rest = `${plain(old.slice(0, a))}|${plain(old.slice(b))}`, raw = read === null ? '' : rest.replace('|', read), [i, k = '', more] = raw.split(',');
            const fits = read !== null && more === undefined && k.length <= 2 && i.replace(/^0+/, '').length <= 9 && !(/[.,]/.test(text) && rest.includes(','));
            const expected = fits ? number(raw) : read === null ? w : number(read); n++;
            if (d.value !== expected) wrong.push(`${old.slice(0, a)}[${old.slice(a, b)}]${old.slice(b)} + ${text} → ${f.value} statt ${expected}`);
          } }
        d.value = null; return { n, wrong };
      }, M);
      t.ok(`APD-149/S-102 nur ${r.n} Fälle, die Prüfung prüft nichts`, r.n > 1000); t.is(`APD-149/S-102 ${r.n} Fälle`, r.wrong, []);
    }, behaviour],
    ['Betrag getippt', async t => { const h = await start(t, M); await h.type('1234567,8'); t.is('Text mit Cursor', await h.textWithCursor(), '1.234.567,8|'); }],
    ['Ereignisse', async t => {
      const h = await start(t, M); await t.events(); await h.type('12a'); await h.press('Backspace');
      t.is('change nur bei gültiger Eingabe', await t.events(), ['change · Betrag: 1', 'change · Betrag: 12', 'change · Betrag: 1']); await h.set(5); t.is('value setzen meldet nichts', await t.events(), []);
    }, behaviour],
    ['Geleert mit ⓧ (S-73)', async t => { const h = await start(t, M, 1234.5); await t.events(); await h.clear(); await t.idle(); t.is('APD-149/S-73 leer mit Muster', [await h.text(), await h.value(), await h.pattern(), await t.events()], ['', null, '0,00', ['change · Betrag: null']]); }],
    ['Rückgängig (S-73)', async t => { const h = decimalHandle(t.page, M); await h.undo(); await t.idle(); t.is('APD-149/S-73 wieder da', [await h.text(), await h.value(), await t.events()], ['1.234,50', 1234.5, ['change · Betrag: 1234.5']]); }],
    ['Kilometer geleert (S-73)', async t => { const h = await start(t, K, 12.5); await h.clear(); await t.idle(); t.is('APD-149/S-73 leer mit Muster', [await h.text(), await h.value(), await h.pattern()], ['', null, '0,0']); await h.undo(); await t.idle(); t.is('APD-149/S-73 wieder da', await h.text(), '12,5'); }, behaviour],
    // Der Finger liegt 130 ms auf: Die Schaltfläche hebt sich und bleibt unter ihm. Alles Weitere zum ⓧ (Text-Geste, fehlendes Loslassen, Undo-Taste) gehört zu field, bis dahin tests/katalog.mjs
    ['Finger auf ⓧ und Pfeil (B-15)', async t => {
      const press = async id => {
        const h = await start(t, id), seen = []; await h.type('12'); await t.settle(); const place = (await h.layout()).clearAt; let lifted = true;
        for (const what of ['ⓧ', 'Pfeil', 'ⓧ zum zweiten Mal']) { const f = await h.pressClear(); await t.settle(); lifted &&= f.gehoben; seen.push([what, f.unter, f.weg <= 1, String((await h.layout()).clearAt) === String(place), await h.text()]); }
        return { lifted, seen };
      };
      for (const id of [M, K]) {
        // highlight hebt nach 80 ms, gemessen wird nach 115 ms. Kommt das Bild unter Last später, sagt die Messung nichts: noch einmal, höchstens dreimal
        let r; for (let i = 0; i < 3 && !r?.lifted; i++) r = await press(id);
        t.ok(`APD-124/B-15 ${name(id)}: Die Schaltfläche hebt sich nicht, die Prüfung prüft nichts`, r.lifted);
        t.is(`APD-124/B-15 ${name(id)}: [Tipp, unter dem Finger, rutscht nicht, danach am Platz, Text]`, r.seen, [['ⓧ', true, true, true, ''], ['Pfeil', true, true, true, '12'], ['ⓧ zum zweiten Mal', true, true, true, '']]);
      }
      // Hat nur eine Seite wiederholt, stünden verschieden viele Ereignisse da: sechs neue füllen das Protokoll, dann von vorn zählen
      await (await start(t, M)).type('123456'); await t.settle(); await t.events();
    }, behaviour],
    ['Verlassen (S-74)', async t => {
      for (const [id, keys, text, value] of LEFT) { const h = await start(t, id); await h.type(keys); await h.leave(); t.is(`APD-149/S-74 ${name(id)} mit ‚${keys}‘ verlassen`, await h.readPlain(), [text, value]); }
    }, behaviour],
    ['Beide leer', async t => { for (const id of [M, K]) { const h = await start(t, id); await h.leave(); t.ok(`${name(id)} zeigt sein Muster`, await h.pattern()); } }],
    ...[[M, 123456789.99], [M, 100000], [K, 99.9]].map(([id, value]) => [`Breite ${name(id)} ${value} (S-74)`, async t => { const h = await start(t, id, value); await t.settle(); const l = await h.layout(); t.ok('APD-149/S-74 Zahl und ⓧ passen ins Feld', l.fits && l.clearInside && l.inPage); }]),
    ['Mindestbreite', async t => {
      const width = async (id, v) => { const h = decimalHandle(t.page, id); await h.set(v); await t.idle(); return (await h.layout()).width; }; await decimalHandle(t.page, K).leave();
      const [small, border, long] = [await width(M, 1), await width(M, 100000), await width(M, 123456789)];
      t.ok(`R-5.1 so breit wie ‚100.000,00‘, danach wächst das Feld (${small}, ${border}, ${long})`, small === border && long > border); t.is('R-5.1 Kilometer so breit wie ‚99,9‘', await width(K, 1), await width(K, 99.9));
    }, behaviour],
    ...['ax2', 'ax5'].flatMap(size => [[M, 100000], [K, 99.9]].map(([id, value]) => [`Schrift ${size} ${name(id)} (S-77)`, async t => {
      await t.textSize(size); const h = await start(t, id, value), wide = t.phone && size === 'ax5' && id === M;   // iPhone: dort ist 100.000,00 € breiter als die Seite, die Zahl rollt im Feld
      await t.settle(); const on = await h.layout(); t.ok('APD-149/S-77 mit Fokus in der Seite, ⓧ im Feld', on.inPage && on.clearInside && (wide || t.phone && size === 'ax5' || on.fits));
      await h.leave(); await t.settle(); const off = await h.layout(); t.ok('APD-149/S-77 ohne Fokus Zahl ganz zu sehen', off.inPage && (wide || off.fits));
    }, behaviour])),
    ['Schrift zurück', async t => { await t.textSize(null); }, behaviour],
    ['Schnittstelle', async ({ page, is }) => {
      is('APD-149/S-74 string wie nach dem Verlassen, auch ohne Feld', await page.evaluate(() => { const d = document.querySelector('#bkProbe').__decimal, f = AD.createDecimal(null, { maximumFractionDigits: 1 });
        return [d.bkDcMoney.string(4850), d.bkDcKm.string(0), d.bkDcMoney.string(null), d.bkDcMoney.string(0.005), d.bkDcMoney.string(-1234.5), f.string(1234.56), f.string(0), f.element]; }), ['4.850,00', '', '', '0,01', '-1.234,50', '1.234,6', '0,0', null]);
      is('jede Einstellung wirkt', await page.evaluate(() => {
        const box = document.createElement('div'), make = o => { const d = AD.createDecimal(box, o), f = d.element; return [f.id, f.getAttribute('aria-label'), f.placeholder, f.inputMode, f.value, box.textContent, d.element === f]; }; document.querySelector('#bkProbe').append(box);
        const first = make({ id: 'x', label: 'Preis', placeholder: 'frei', unit: '$', value: 1234.5 }), field = box.querySelector('input'), second = make({ usesGroupingSeparator: false, maximumFractionDigits: 0, value: 1234.5 }), kept = field === box.querySelector('input'), zero = make({ allowsZero: false, value: 0 })[4];
        box.remove(); return { first, second, kept, zero }; }), { first: ['x', 'Preis', 'frei', 'decimal', '1.234,50', '$', true], second: ['', null, '0', 'decimal', '1235', '', true], kept: true, zero: '' });
      is('abmelden wirkt, unbekanntes Ereignis stört nicht', await page.evaluate(() => { const d = document.querySelector('#bkProbe').__decimal.bkDcMoney, f = d.element, seen = [], off = d.on('change', e => seen.push(e.value)), type = x => { f.value = x; f.dispatchEvent(new Event('input')); };
        d.value = null; d.on('gibtesnicht', () => {})(); type('1'); off(); type('12'); d.value = 4850; return seen; }), [1]);
    }, behaviour],
    // Zustände (7.9): Pflichtfeld, gesperrt und Fehler sehen aus wie bisher, alt zeigt sie über Attribute und AD.field.setError. Was jedes Eingabefeld kann, prüft tests/fields.mjs
    ['Pflichtfeld', async t => { const h = decimalHandle(t.page, M); await h.set(4850); await state(t, 'required'); t.ok('VoiceOver erfährt es', await h.required()); }],
    ['Gesperrt', async t => { await state(t, 'required'); await state(t, 'disabled'); t.is('gesperrt, der Betrag bleibt', [await decimalHandle(t.page, M).blocked(), await decimalHandle(t.page, M).text()], [true, '4.850,00']);
      if (t.side === 'neu') { const l = await decimalHandle(t.page, M).look(); t.is('die Einheit ist so blass wie das Feld, der Rahmen bleibt', [l.unit, l.frame, l.area], [l.field, true, true]); t.ok('beide sind blass', Number(l.field) < 1); } }],
    ['Fehler', async t => { await state(t, 'disabled'); await state(t, 'error'); t.is('Meldung unter dem Feld, mit ihm verbunden', await decimalHandle(t.page, M).error(), ['Bitte den Betrag prüfen.', 'true']); }],
    ['Fehler mit Cursor', async t => { const h = decimalHandle(t.page, M); await h.tap(); await t.settle(); const l = await h.layout(); t.ok('Zahl und ⓧ passen weiter ins Feld', l.fits && l.clearInside && l.inPage); }],
    ['Fehler weg', async t => { await decimalHandle(t.page, M).leave(); await state(t, 'error'); t.is('keine Meldung mehr', await decimalHandle(t.page, M).error(), ['', null]); }],
    // Nur lesen (Nutzer 31.12.2026): Text und Einheit ohne Rahmen, Fläche und Schatten, linksbündig. Auf einer eigenen Seite, weil 5.26.0 weiter ein Feld zum Eingeben zeigt
    ['Nur lesen', t => t.onDevice({}, async page => {
      const h = decimalHandle(page, M), before = await h.look(), idle = () => page.evaluate(() => window.__idle()), press = async () => { await page.click('#bkDc-readOnly'); await idle(); };
      const look = async what => {
        const { fits, inPage, unitBeside } = await h.layout(); t.ok(`${what}: Zahl ganz zu sehen, Einheit daneben, in der Seite`, fits && inPage && unitBeside); if (t.side !== 'neu') return;
        const l = await h.look(); t.is(`${what}: [Rahmen, Fläche, Schatten, Deckkraft]`, [l.frame, l.area, l.shadow, l.field, l.unit], [false, false, false, '1', '1']);
        t.ok(`${what}: Zahl am linken Rand (${l.start}), Einheit gleich dahinter (${l.gap})`, l.start >= 0 && l.start < 2 && l.gap >= 9 && l.gap < 24); return l;
      };
      t.is('vorher ein Feld zum Eingeben', [before.frame, before.area], [true, true]); await press();
      const l = await look('nur lesen'); if (l) t.is('beim Umschalten springt nichts: gleich hoch', l.height, before.height);
      await h.tap(); await idle(); await h.selectAll(); t.is('der Text lässt sich auswählen', await h.selection(), '4.850,00'); await h.type('7'); t.is('aber nicht ändern', await h.readPlain(), ['4.850,00', 4850]); await h.leave();
      for (const value of [1, 123456789.99]) { await h.set(value); await idle(); await look(`nur lesen, ${value}`); }
      await h.set(null); await idle(); if (t.side === 'neu') t.is('leer: nur ein Strich, keine Einheit, kein Muster (Designmodell 8)', await page.evaluate(() => { const f = document.querySelector('#bkDcMoney'), c = getComputedStyle(f, '::placeholder'); return [f.value, f.matches(':placeholder-shown'), f.placeholder, c.color === getComputedStyle(f).color, f.parentElement.querySelector('.ad-decimal-unit').getClientRects().length]; }), ['', true, '–', true, 0]);
      await h.set(4850); for (const size of ['ax2', 'ax5']) { await textGroesseSetzen(page, size); await idle(); await look(`nur lesen, Schrift ${size}`); }
      await textGroesseSetzen(page, null); await press(); t.is('danach wieder wie vorher', await h.look(), before); await h.start(null); await h.type('5'); t.is('Eingaben wirken wieder', await h.readPlain(), ['5', 5]);
    })],
    // Nur neu, auf einer eigenen Seite: 5.26.0 kennt diese Namen nicht
    ['Zustände und Ende (7.4, 7.9)', ({ side, is, onDevice }) => side === 'neu' && onDevice({}, async page => {
      await page.evaluate(() => { const box = document.createElement('div'), place = document.createElement('div'); box.append(place); document.querySelector('#bkProbe').append(box); window.__own = { place, seen: [] }; const d = window.__own.d = AD.createDecimal(place, { id: 'ownField', label: 'Eigenes' }); d.on('change', e => window.__own.seen.push(e.value)); });
      const h = decimalHandle(page, 'ownField', 'window.__own.d'), own = fn => page.evaluate(`(${fn})(window.__own)`);
      for (const name of ['disabled', 'readOnly']) {
        await own('o => { o.d.value = null; o.d.focus(); }'); await h.type('1500,5'); await own(`o => { o.d.${name} = true; }`);
        is(`${name} beim Tippen: Die Zahl ist fertig, gemeldet ist jede Ziffer`, [await h.text(), await own('o => o.d.value'), (await own('o => o.seen.splice(0)')).length], ['1.500,50', 1500.5, 6]); await own(`o => { o.d.${name} = false; }`);
      }
      is('leer, null und undefined heißen kein Fehler', await own("o => ['', null, undefined].map(x => { o.d.error = 'Falsch.'; const n = o.place.parentNode.children.length; o.d.error = x; return [n, o.d.error, o.d.element.hasAttribute('aria-invalid')]; })"), Array(3).fill([2, '', false]));
      is('Nimmt eine neue Bean das Feld, endet die alte: value setzen und Eingaben wirken nur noch bei der neuen', await own(`o => { const f = o.d.element, e = AD.createDecimal(o.place, { id: 'ownField', value: 7, required: true }); o.d.value = 99; o.seen.length = 0;
        const now = []; e.on('change', x => now.push(x.value)); f.value = '8'; f.dispatchEvent(new Event('input')); const r = [e.element === f, f.value, o.d.element, o.seen.length, now, f.getAttribute('aria-required')]; o.d = e; return r; }`), [true, '8', null, 0, [8], 'true']);
      is('disconnect() lässt Feld und Text stehen, zweimal schadet nicht', await own("o => { o.d.error = 'Falsch.'; const f = o.d.element; o.d.disconnect(); o.d.disconnect(); f.focus(); f.blur(); return [f.isConnected, f.value, o.place.parentNode.children.length, o.d.element]; }"), [true, '8', 1, null]);
      is('ohne Feld: Zustände lassen sich lesen und setzen', await own("() => { const d = AD.createDecimal(null, { required: true, error: 'x' }); d.disabled = true; d.focus(); const r = [d.required, d.disabled, d.readOnly, d.error, d.element]; d.disconnect(); return r; }"), [true, true, false, 'x', null]);
    }), behaviour],
  ],
  // red: welche Prüfungen rot werden müssen. both: der Fehler steht auch in alt, dann sieht ihn nur die Prüfung
  counterchecks: {
    rule: { red: ['test'], both: true, file: 'beans/decimal/bean.js', from: "if (inserted === '.') inserted = ',';", to: "if (inserted === '.') inserted = '';", steps: ['Tippen (S-70)'] },
    behaviour: { red: ['test', 'compare', 'picture'], file: 'beans/decimal/bean.js', from: 'const leave = () => show(string(number));', to: 'const leave = () => {};', steps: ['Verlassen (S-74)'] },
    structure: { red: ['compare'], file: 'beans/decimal/bean.js', from: "inputmode: 'decimal', autocomplete", to: "inputmode: 'text', autocomplete", steps: ['geöffnet'] },
    appearance: { red: ['picture'], file: 'beans/decimal/bean.css', from: '.ad-decimal-unit { flex: none;', to: '.ad-decimal-unit { color: #a00; flex: none;', steps: ['geöffnet'] },
    // Bedienungshilfen: falsche Rolle, zu schwacher Kontrast, eine Ausnahme, die nicht mehr zutrifft
    role: { red: ['accessibility'], both: true, file: 'beans/decimal/bean.js', from: "inputmode: 'decimal', autocomplete", to: "role: 'zahlenfeld', inputmode: 'decimal', autocomplete", steps: ['geöffnet'] },
    contrast: { red: ['accessibility'], both: true, file: 'beans/decimal/bean.css', from: '.ad-decimal-unit { flex: none;', to: '.ad-decimal-unit { color: #999; flex: none;', steps: ['geöffnet'] },
    // Lebenslauf und Zustände: nur in neu
    finish: { red: ['test'], file: 'beans/field/state.js', from: 'if (input && document.activeElement === input) input.blur();', to: '', steps: ['Zustände und Ende'] },
    ending: { red: ['test'], file: 'beans/decimal/bean.js', from: 'decimalInputs.get(input)?.disconnect();', to: '', steps: ['Zustände und Ende'] },
    readOnlyPaste: { red: ['field'], file: 'beans/field/bean.js', from: "input:not([type])):not([readonly], [disabled])';", to: "input:not([type]))';" },
    // Aussehen der Zustände (Nutzer 31.12.2026)
    paleUnit: { red: ['test'], file: 'beans/decimal/bean.css', from: '.ad-decimal-unit { opacity: .6; }', to: '.ad-decimal-unit { opacity: .4; }', steps: ['Pflichtfeld', 'Gesperrt'] },
    paleGone: { red: ['test', 'picture'], file: 'beans/decimal/bean.css', from: '.ad-decimal-unit { opacity: .6; }', to: '.ad-decimal-unit { }', steps: ['Pflichtfeld', 'Gesperrt'] },
    readOnlyFrame: { red: ['test'], file: 'beans/field/bean.css', from: 'border-color: transparent; background: none; box-shadow: none;', to: '', steps: ['Nur lesen'] },
    readOnlyUnit: { red: ['test'], file: 'beans/decimal/bean.css', from: '~ .ad-decimal-unit { display: none; }', to: '~ .ad-decimal-unit { }', steps: ['Nur lesen'] },
    readOnlyRight: { red: ['test'], file: 'beans/decimal/bean.css', from: 'width: calc(var(--ad-decimal-digits, 4) * 1ch + 2px); text-align: left;', to: '', steps: ['Nur lesen'] },
    readOnlyWide: { red: ['test'], file: 'beans/decimal/bean.js', from: 'onReadOnly: fit }', to: '}', steps: ['Nur lesen'] },
    // gewollte Unterschiede: ein überholter Eintrag für Vergleich und Bild wird rot, einer, der zutrifft, nimmt nur seine Stelle aus
    staleText: { red: ['compare'], changes: [{ text: 'bkDcMoney: Name ‚gone‘ ist neu', why: 'Gegenprobe' }], steps: ['geöffnet'] },
    stalePicture: { red: ['picture'], changes: [{ picture: '#bkDcMoney', why: 'Gegenprobe' }], steps: ['geöffnet'] },
    agreed: { red: [], file: 'beans/decimal/bean.css', from: '.ad-decimal-unit { flex: none;', to: '.ad-decimal-unit { color: #a00; flex: none;', changes: [{ picture: '.ad-decimal-unit', why: 'Gegenprobe' }], steps: ['geöffnet'] },
    elsewhere: { red: ['picture'], file: 'beans/decimal/bean.css', from: '.ad-decimal-unit { flex: none;', to: '.ad-decimal-unit { color: #a00; flex: none;', changes: [{ picture: '#bkDcMoneyBox .ad-decimal-unit', why: 'Gegenprobe' }], steps: ['geöffnet'] },
    exception: { red: ['accessibility'], exceptions: [{ rule: 'button-name', selector: '.round', bean: 'decimal', kind: 'falseAlarm', why: 'Gegenprobe' }], steps: ['geöffnet'] },
  },
};
