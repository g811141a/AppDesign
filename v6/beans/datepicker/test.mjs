// Prüfungen der Bean datepicker (Zentralkern-Architektur 7.2 und 15, APD-149). Aufruf: node tests/bean.mjs datepicker. Der Fall S-78 stammt aus tests/katalog.mjs.
// Nicht hier: Der Kalender selbst kommt von Safari und ist in keinem Bild zu sehen, geprüft wird, dass ein Finger überall das Feld trifft, auch auf dem Icon · R-1.13 in tests/beans.mjs und tests/doku.mjs
import { textGroesseSetzen } from '../../../tests/ablauf.mjs';
import { datepickerHandle } from './handle.mjs';

const DATE = 'bkDpDate', behaviour = { dark: false };
// so breit wie das Datum, Icon mit kurzem Abstand daneben (R-5.1)
const fits = async (t, h, what, wide = false) => { const l = await h.layout(); t.ok(`R-5.1 ${what}: so breit wie das Datum, Icon darin (Luft ${Math.round(l.gap)} px)`, l.gap >= 0 && l.gap <= 40 && l.iconInside && l.iconMiddle && (wide || l.inPage)); return l; };

export default {
  objects: () => ({ datepicker: document.querySelector('#bkProbe').__datepicker }),
  changes: ['required', 'disabled', 'readOnly', 'error', 'focus', 'disconnect'].map(name => ({ text: `datepicker: Name ‚${name}‘ ist neu`, why: 'Schritt 2.5, 7.9 und 7.4' })),
  // Eingabe wie im Kalender gewählt. In ein gesperrtes Feld und eines nur zum Lesen kommt nichts. Am Schluss der Vorgabe steht '' wie bis 5.26.0, 7.9 verlangt null
  field: { options: { emptyValue: null }, value: '2026-03-05', shown: '2026-03-05', readOnlyShown: '05.03.2026', enter: async (page, selector) => { const f = page.locator(selector); if (await f.isEditable()) await f.fill('2026-03-05'); else await page.keyboard.insertText('05.03.2026'); } },
  steps: [
    ['Ansehen', async t => {
      const h = datepickerHandle(t.page, DATE), l = await fits(t, h, 'Datum da'); t.is('APD-149/S-78 Datum und Name für VoiceOver', [await h.date(), await h.name()], ['2026-03-05', 'Datum']); t.ok(`mindestens 44 px hoch, Schrift mindestens 16 px (${l.height}, ${l.font})`, l.height >= 44 && l.font >= 16);
      t.ok('R-5.1 ein Finger auf dem Icon trifft das Feld', l.opens);
    }],
    ['Mit Fokus', async t => { const h = datepickerHandle(t.page, DATE); await h.focus(); await t.settle(); t.is('R-3.4 kein Fokus-Rahmen, R-5.6 kein ⓧ', [(await h.layout()).outline, await t.page.locator('.ad-field-clear').count()], ['kein Rahmen', 0]); await h.leave(); }],
    ['Datum gewählt (S-78)', async t => { const h = datepickerHandle(t.page, DATE); await t.events(); await h.choose('2028-12-28'); await t.settle(); t.is('APD-149/S-78 change einmal', [await h.date(), await t.events()], ['2028-12-28', ['change · 2028-12-28']]); await fits(t, h, 'anderes Datum'); }],
    ['Geleert (S-78)', async t => { const h = datepickerHandle(t.page, DATE); await h.choose(''); await t.settle(); t.is('APD-149/S-78 leer, change einmal', [await h.date(), await t.events()], ['', ['change · leer']]); await fits(t, h, 'leer so breit wie ein langes Datum'); }],
    ['Setzen (S-78)', async t => {
      t.is('APD-149/S-78 setzen meldet nichts, Grenzen am Feld', await t.page.evaluate(() => { const d = document.querySelector('#bkProbe').__datepicker, f = d.element; d.value = '2026-03-05'; d.minimumDate = '2026-03-01'; d.maximumDate = '2026-03-31'; const set = [d.value, d.minimumDate, d.maximumDate, f.min, f.max];
        d.value = '2026-04-01'; const outside = f.validity.rangeOverflow; d.minimumDate = d.maximumDate = ''; const none = [d.minimumDate, d.maximumDate, f.hasAttribute('min'), f.hasAttribute('max')]; d.value = null; const empty = d.value; d.value = 'quatsch'; const wrong = d.value; d.value = '2026-03-05'; return { set, outside, none, empty, wrong, element: f.id }; }),
      { set: ['2026-03-05', '2026-03-01', '2026-03-31', '2026-03-01', '2026-03-31'], outside: true, none: ['', '', false, false], empty: '', wrong: '', element: DATE }); t.is('keine Meldung', await t.events(), []); await fits(t, datepickerHandle(t.page, DATE), 'gesetzt');
    }, behaviour],
    ['Von und Bis', async t => {   // zwei zusammengehörige Daten: Bezeichnung und Feld bleiben zusammen, die Zeile bricht nur vor der Bezeichnung um
      await t.page.evaluate(() => { const box = document.createElement('div'); box.className = 'dates'; box.id = 'dpPair'; box.innerHTML = ['Von', 'Bis'].map(x => `<span class="pair"><span class="dl">${x}</span><span></span></span>`).join(''); document.querySelector('#bkProbe').append(box);
        [...box.querySelectorAll('.dl + span')].forEach((e, i) => AD.createDatepicker(e, { value: ['2026-11-19', '2026-11-28'][i], id: `dp${i}`, label: ['Von', 'Bis'][i] })); }); await t.settle();
      const at = await t.page.evaluate(() => [...document.querySelectorAll('#dpPair .pair')].map(p => { const [l, f] = [p.querySelector('.dl'), p.querySelector('input')].map(e => e.getBoundingClientRect()); return { beside: f.left >= l.right && l.top < f.bottom && l.bottom > f.top, top: f.top, colour: getComputedStyle(p.querySelector('.dl')).color }; }));
      t.is('R-5.1 Bezeichnung neben ihrem Feld', at.map(a => a.beside), [true, true]); if (!t.phone) t.ok('R-5.1 beide in einer Zeile', at[0].top === at[1].top); for (const i of [0, 1]) await fits(t, datepickerHandle(t.page, `dp${i}`), ['Von', 'Bis'][i]);
    }],
    // Am iPhone bei ax5 ragt das Feld bei 5.26.0 rechts 28 px aus der Seite, alles steht dort anders: siehe ‚Größte Schrift am iPhone‘
    ...['ax2', 'ax5'].map(size => [`Schrift ${size} (S-78)`, async t => { if (t.phone && size === 'ax5') return; const h = datepickerHandle(t.page, DATE), before = await h.layout(); await t.textSize(size); await h.show(); await t.settle(); const l = await fits(t, h, `Schrift ${size}`); t.ok(`APD-149/S-78, R-1.10 Schrift, Breite und Icon wachsen (${l.font}, ${l.icon})`, l.font > before.font && l.width > before.width && l.icon > before.icon); }]),
    ['Größte Schrift am iPhone', ({ side, phone, is, ok, onDevice }) => side === 'neu' && phone && onDevice({}, async page => {
      const h = datepickerHandle(page, DATE), idle = async () => { for (let i = 0; i < 4; i++) await page.evaluate(() => window.__idle()); }, sideways = () => page.evaluate(() => { const c = document.querySelector('#rolle'); return c.scrollWidth - c.clientWidth; });
      await textGroesseSetzen(page, 'ax5'); await idle(); const l = await h.layout(); ok('R-5.1 das Feld bleibt in der Seite', l.inPage); is('die Seite lässt sich nicht quer rollen', await sideways(), 0);
      const room = () => page.evaluate(() => { const f = document.querySelector('#bkDpDate'), c = getComputedStyle(f), i = f.nextElementSibling; return [f.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight) >= parseFloat(c.getPropertyValue('--ad-datepicker-text')) * parseFloat(c.fontSize), getComputedStyle(i).visibility]; });
      is('das Datum ist ganz zu sehen, das Icon weicht', await room(), [true, 'hidden']); await textGroesseSetzen(page, null); await idle(); is('danach wieder mit Icon', await room(), [true, 'visible']);
    }), behaviour],
    ['Schrift zurück', async t => { await t.textSize(null); await t.page.evaluate(() => document.querySelector('#dpPair')?.remove()); await fits(t, datepickerHandle(t.page, DATE), 'wieder klein'); }],
    ['Gerät auf Englisch', async t => {   // Das Feld schreibt das Datum in der Sprache des Geräts, die Breite richtet sich nach der breitesten Schreibweise
      await t.onDevice({ locale: 'en-US' }, async page => { const h = datepickerHandle(page, DATE); await h.choose('2028-12-28'); await fits(t, h, 'Englisch'); });
    }, behaviour],
    ['Kontrast erhöhen', async t => { await t.page.emulateMedia({ contrast: 'more' }); await t.settle(); }],
    ['Kontrast normal', async t => { await t.page.emulateMedia({ contrast: 'no-preference' }); }, behaviour],
    ['Schnittstelle', async t => {
      t.is('jede Einstellung wirkt, der Platz wird ersetzt, change abmelden', await t.page.evaluate(() => {
        const box = document.createElement('span'); box.innerHTML = '<b>alt</b>'; document.querySelector('#bkProbe').append(box); const d = AD.createDatepicker(box, { value: '2026-02-03', minimumDate: '2026-01-01', maximumDate: '2026-12-31', id: 'dpX', label: 'Start' }), f = d.element, seen = [], put = v => { f.value = v; f.dispatchEvent(new Event('input', { bubbles: true })); };
        const first = [f.type, f.id, f.getAttribute('aria-label'), f.min, f.max, f.value, box.children.length, box.dataset.adBean]; const off = d.on('change', e => seen.push(e)); d.on('gibtesnicht', () => {})(); d.on('change')(); put('2026-05-06'); off(); put('2026-05-07');
        const plain = AD.createDatepicker(box), g = plain.element, second = [box.querySelectorAll('input').length, g.id, g.hasAttribute('aria-label'), g.hasAttribute('min'), g.value, plain === d]; box.remove(); return { first, seen, second };
      }), { first: ['date', 'dpX', 'Start', '2026-01-01', '2026-12-31', '2026-02-03', 2, 'datepicker'], seen: [{ value: '2026-05-06' }], second: [1, '', false, false, '', false] });
      t.is('ohne Platz: eine Meldung in der Konsole; ein Hörer mit Fehler hält die anderen nicht auf', await t.page.evaluate(() => { const real = console.error, said = [], seen = []; console.error = x => said.push(x.message ?? x); try { const e = AD.createDatepicker(null, { value: '2026-02-03' }); e.value = '2026-02-04';
        const box = document.createElement('span'), d = AD.createDatepicker(box); d.on('change', () => { throw new Error('kaputt'); }); d.on('change', e => seen.push(e.value)); d.element.value = '2026-01-02'; d.element.dispatchEvent(new Event('input')); return [said, seen, e.value]; } finally { console.error = real; } }), [['datepicker: element fehlt', 'kaputt'], ['2026-01-02'], '2026-02-04']);
    }, behaviour],
    // Nur neu, auf einer eigenen Seite: 5.26.0 kennt diese Namen nicht. Was jedes Eingabefeld kann, prüft tests/fields.mjs
    ['Nur lesen, gesperrt und Ende (7.4, 7.9)', ({ side, is, ok, onDevice }) => side === 'neu' && onDevice({}, async page => {
      const own = body => page.evaluate(async body => { const r = new Function('p', 'f', body)(document.querySelector('#bkProbe').__datepicker, document.querySelector('#bkDpDate')); await window.__idle(); return r; }, body), h = datepickerHandle(page, DATE), before = await h.layout();
      const look = () => page.evaluate(() => { const f = document.querySelector('#bkDpDate'), c = getComputedStyle(f), i = f.nextElementSibling, g = document.createElement('canvas').getContext('2d'); g.font = `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`; const r = f.getBoundingClientRect(); return { type: f.type, text: f.value || f.placeholder, icon: i.getClientRects().length > 0, pale: [c.opacity, getComputedStyle(i).opacity], height: r.height, spare: r.width - g.measureText(f.value || f.placeholder).width }; });
      await own('p.readOnly = true;'); const r = await look(); is('nur lesen: Datum als Text, ohne Icon, gleich hoch', [r.type, r.text, r.icon, Math.abs(r.height - before.height) <= 0.1], ['text', '05.03.2026', false, true]); ok(`so breit wie das Datum (${r.spare} px mehr)`, r.spare >= 0 && r.spare < 6);
      is('der Text lässt sich auswählen', await own("f.focus(); f.select(); const t = f.value.slice(f.selectionStart, f.selectionEnd); f.blur(); return t;"), '05.03.2026');
      is('value bleibt JJJJ-MM-TT, auch gesetzt; kein Datum ist leer', await own("const a = p.value; p.value = '2028-12-28'; const b = [p.value, f.value]; p.value = 'quatsch'; return [a, b, p.value, f.value, f.placeholder];"), ['2026-03-05', ['2028-12-28', '28.12.2028'], '', '', '–']);
      await own("p.value = '2026-03-05'; p.readOnly = false;"); is('danach wieder wie vorher', [await h.layout(), await h.date(), (await look()).icon], [before, '2026-03-05', true]);
      await own('p.disabled = true;'); is('gesperrt: das Icon ist so blass wie das Feld', (await look()).pale, ['0.6', '0.6']); await own('p.disabled = false;');
      is('leer: AD.createDatepicker liefert weiter einen leeren Text, im Container null (7.9)', await own("const e = document.createElement('span'), told = [], q = AD.createDatepicker(e), n = AD.createDatepicker(document.createElement('span'), { emptyValue: null }); q.on('change', x => told.push(x.value)); q.element.dispatchEvent(new Event('input')); return [q.value, told, n.value];"), ['', [''], null]);
      is('eine neue Bean am selben Platz beendet die alte', await own("const e = document.createElement('div'); document.querySelector('#bkProbe').append(e); const told = [], a = AD.createDatepicker(e, { error: 'Falsch.' }), old = a.element; a.on('change', () => told.push('alt')); const b = AD.createDatepicker(e); old.dispatchEvent(new Event('input')); const r = [told, e.parentNode.querySelectorAll('.warn').length, e.children.length]; b.disconnect(); b.disconnect(); e.remove(); return r;"), [[], 0, 2]);
    }), behaviour],
  ],
  counterchecks: {
    tooWide: { red: ['test'], file: 'beans/datepicker/bean.css', from: '+ 14px); max-width: 100%;', to: '+ 14px);', view: 'iPhone', steps: ['Größte Schrift'] },   // der alte Fehler: das Feld ragt aus der Seite
    roomLost: { red: ['test'], file: 'beans/datepicker/bean.js', from: 'room.observe(element);', to: '', view: 'iPhone', steps: ['Größte Schrift'] },
    readOnlyText: { red: ['test'], file: 'beans/datepicker/bean.js', from: "input.type = 'text'; input.value = dateformatter.string(date); }", to: '}', steps: ['Nur lesen'] },
    readOnlyIcon: { red: ['test'], file: 'beans/datepicker/bean.css', from: '~ .ad-datepicker-icon { display: none; }', to: '~ .ad-datepicker-icon { }', steps: ['Nur lesen'] },
    paleIcon: { red: ['test'], file: 'beans/datepicker/bean.css', from: '~ .ad-datepicker-icon { opacity: .6; }', to: '~ .ad-datepicker-icon { }', steps: ['Nur lesen'] },
    ending: { red: ['test'], file: 'beans/datepicker/bean.js', from: 'datepickers.get(element)?.disconnect();', to: '', steps: ['Nur lesen'] },
    rule: { red: ['test'], both: true, file: 'beans/datepicker/bean.js', from: "else input.removeAttribute(name); };", to: "};", steps: ['Setzen (S-78)'] },
    behaviour: { red: ['test', 'compare', 'picture'], file: 'beans/datepicker/bean.js', from: '.toFixed(3)}em`', to: '.toFixed(3) * 2}em`', steps: ['Ansehen'] },
    structure: { red: ['compare'], file: 'beans/datepicker/bean.js', from: "element.dataset.adBean = 'datepicker';", to: '', steps: ['Ansehen'] },
    appearance: { red: ['picture'], file: 'beans/datepicker/bean.css', from: 'position: absolute; right: 12px; pointer-events: none;', to: 'position: absolute; right: 12px; pointer-events: none; color: #a00;', steps: ['Ansehen'] },
  },
};
