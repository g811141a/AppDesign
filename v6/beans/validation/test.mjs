// Prüfungen der Bean validation (Zentralkern-Architektur 7.2 und 15, APD-149). Aufruf: node tests/bean.mjs validation. Die Fälle APD-200/T-1 bis T-4 stammen aus tests/katalog.mjs.
// Nicht hier: Meldung, roter Rand, aria-invalid und der Sprung zum ersten Fehler kommen aus field und sind dort einzeln geprüft · R-4.4 im Ganzen in sheet · ‚Datum geändert‘ meldet die App mit touch(), geprüft unter Schnittstelle ·
// R-1.8 im Ganzen in tests/hig.mjs · R-1.13 in tests/beans.mjs und tests/doku.mjs
import { validationHandle } from './handle.mjs';

const T = 'Bitte einen Titel eingeben.', K = 'Bitte mindestens eine Art wählen.', RED = { light: 'rgb(179, 38, 30)', dark: 'rgb(255, 138, 130)' }, behaviour = { dark: false };
// Ein eigenes kleines Fenster ohne den Katalog: body läuft in der Seite, dort sind d (dialog), v(options) legt die Bean an, warn(name) und press() zur Hand
const inPage = (t, body) => t.page.evaluate(async body => {
  const d = document.createElement('dialog'); d.innerHTML = '<form method="dialog"><button id="dlgOk">ok</button><div class="step"><input type="text" id="vaA"><p id="vaAw" hidden></p></div><div class="step"><textarea id="vaB"></textarea><p id="vaBw" hidden></p></div><div class="step"><button type="button" id="vaPick">x</button><p id="vaCw" hidden></p></div></form>';
  document.querySelector('#bkProbe').append(d); const real = console.error, said = []; console.error = x => said.push(String(x)); d.showModal();
  const $ = s => d.querySelector(s), warn = x => { const w = $(`#va${x}w`); return w.hidden ? '' : w.textContent; }, press = () => $('#dlgOk').click(), put = (s, v) => { $(s).value = v; $(s).dispatchEvent(new Event('input', { bubbles: true })); }, need = s => () => $(s).value.trim() ? '' : 'fehlt';
  try { return await new (Object.getPrototypeOf(async function () {}).constructor)('d', '$', 'warn', 'press', 'put', 'need', 'said', body)(d, $, warn, press, put, need, said); } finally { console.error = real; d.close(); d.remove(); await window.__idle(); }
}, body);

export default {
  invisible: 'Die Bean zeichnet nichts, Meldung und roter Rand gehören zu field und base.',
  steps: [
    ['Fenster offen (APD-200/T-1)', async t => {
      const h = validationHandle(t.page); await h.open(); await t.settle(); t.is('APD-200/T-1, R-5.3 beim Öffnen keine Meldung', [await h.isOpen(), await h.warnings(), (await h.title.error()).invalid], [true, ['', ''], null]);
      t.is('R-5.3 Pflichtfelder nicht gekennzeichnet', await h.labels(), ['Titel', 'Art']); t.is('R-4.4 Häkchen grau, solange nichts geändert ist', await h.doneBlue(), false);
    }],
    ['Titel geschrieben (APD-200/T-1)', async t => { const h = validationHandle(t.page); await h.title.tap(); await h.title.type('H'); await t.settle(); t.is('APD-200/T-1 keine Meldung, Häkchen blau', [await h.warnings(), await h.doneBlue()], [['', ''], true]); }],
    ['Titel geleert (APD-200/T-1)', async t => {
      const h = validationHandle(t.page); await h.title.press('Backspace'); await t.settle(); t.is('APD-200/T-1 Meldung beim Titel, noch keine bei der Art', await h.warnings(), [T, '']); t.is('R-5.3 rot direkt darunter', await h.warningLayout(), [{ below: true, colour: RED[t.theme] }]);
      t.is('R-1.8 ungültig, verknüpft, angesagt', [await h.title.error(), await h.announced()], [{ invalid: 'true', described: [T] }, T]);
    }],
    ['Häkchen mit Fehlern (APD-200/T-2)', async t => { const h = validationHandle(t.page); await h.done(); await t.settle(); t.is('APD-200/T-2 alle Meldungen, Fenster bleibt, Fokus im ersten Feld', [await h.warnings(), await h.isOpen(), await h.focused()], [[T, K], true, 'bkVaTitle']); t.is('R-5.3 beide rot direkt darunter', await h.warningLayout(), [1, 2].map(() => ({ below: true, colour: RED[t.theme] }))); }],
    ['Nur die Art fehlt (APD-200/T-2)', async t => { const h = validationHandle(t.page); await h.title.type('Hafen'); await h.done(); await t.settle(); t.is('APD-200/T-2 Fokus auf der ersten Schaltfläche der Auswahl', [await h.warnings(), await h.focused(), await h.isOpen()], [['', K], 'Wandern', true]); }],
    ['Art gewählt (APD-200/T-3)', async t => { const h = validationHandle(t.page); await t.events(); await h.pick('Strand'); await t.settle(); t.is('APD-200/T-3 Meldung weg', [await h.warnings(), await t.events()], [['', ''], ['gewählt · Strand']]); }],
    ['Letzte Art abgewählt (APD-200/T-3)', async t => { const h = validationHandle(t.page); await h.pick('Strand'); await t.settle(); t.is('APD-200/T-3, R-5.3 Meldung wieder da', [await h.warnings(), await t.events()], [['', K], ['abgewählt · Strand']]); }],
    ['Alles ausgefüllt (APD-200/T-4)', async t => { const h = validationHandle(t.page); await h.pick('Stadt'); await h.done(); await t.settle(); t.is('APD-200/T-4 das Häkchen schließt', [await h.isOpen(), await t.events()], [false, ['gewählt · Stadt', 'dismiss · Hafen · Stadt']]); }],
    // Nach dem Antippen erst ruhen: keyboardlayoutguide rollt am iPhone 5 px vor. Geht der Fokus weg, bevor das Rollen gemeldet ist, nimmt sie den Platz darunter wieder weg, sonst bleibt er
    ['Leer verlassen', async t => { const h = validationHandle(t.page); await h.open(); await t.settle(); await h.title.tap(); await t.settle(); await h.title.leave(); await t.settle(); t.is('R-5.3 Textfeld leer verlassen: Meldung', await h.warnings(), [T, '']); }],
    ['Sofort das Häkchen', async t => {
      const h = validationHandle(t.page); await h.cancel(); await t.settle(); await h.open(); await t.settle(); await h.done(); await t.settle(); t.is('R-5.3 alle Meldungen, Fokus im ersten Feld', [await h.warnings(), await h.focused()], [[T, K], 'bkVaTitle']);
      await h.title.type('x'); await h.cancel(); await t.settle(); await h.discard(); await t.settle(); t.is('verworfen', await h.isOpen(), false); await t.events();
    }, behaviour],
    ['Bewegung reduzieren', async t => {
      const h = validationHandle(t.page); await t.page.emulateMedia({ reducedMotion: 'reduce' }); await h.open(); await t.settle(); await h.title.tap(); await h.title.type('x'); await t.page.evaluate(() => { window.__how = []; const real = Element.prototype.scrollIntoView; window.__undo = () => { Element.prototype.scrollIntoView = real; }; Element.prototype.scrollIntoView = function (o) { window.__how.push(o?.behavior); return real.call(this, o); }; });
      await h.done(); await t.settle(); await t.page.emulateMedia({ reducedMotion: null }); await h.title.focus(); await h.done(); await t.settle(); t.is('R-1.9 springt, sonst rollt es', await t.page.evaluate(() => { window.__undo(); return window.__how; }), ['instant', 'smooth']); await h.cancel(); await t.settle(); await h.discard(); await t.settle(); await t.events();
    }, behaviour],
    ['Schnittstelle', async t => {
      t.is('isValid zeigt nichts, validate zeichnet erst nach einer Eingabe, touch, Kennzeichen', await inPage(t, `const v = AD.createValidation(d, { rules: { a: { fields: $('#vaA'), message: '#vaAw', text: need('#vaA') }, c: { message: $('#vaCw'), text: () => 'Wahl' } } });
        const out = [[v.isValid, v.validate(), warn('A'), warn('C'), d.dataset.adBean]]; out.push([v.touch('c'), warn('A'), warn('C')], [v.touch('gibtesnicht'), warn('A')]); put('#vaA', ' '); out.push([warn('A')]); put('#vaA', 'x'); out.push([warn('A')]); put('#vaA', '  '); out.push([warn('A'), v.isValid]); return out;`),
      [[false, false, '', '', 'validation'], [false, '', 'Wahl'], [false, ''], [''], [''], ['fehlt', false]]);
      t.is('vorbelegtes Feld geleert: Meldung', await inPage(t, `$('#vaB').value = 'da'; const v = AD.createValidation(d, { rules: { b: { fields: [$('#vaB')], message: '#vaBw', text: need('#vaB') } } }), first = [v.isValid, v.validate()]; put('#vaB', ''); return [first, warn('B')];`), [[true, true], 'fehlt']);
      t.is('after: die Eingabe einer anderen Regel genügt', await inPage(t, `AD.createValidation(d, { rules: { a: { fields: $('#vaA'), message: '#vaAw', text: () => '' }, c: { message: '#vaCw', text: () => 'Wahl', after: 'a' } } }); const first = warn('C'); put('#vaA', 'x'); return [first, warn('C')];`), ['', 'Wahl']);
      t.is('unchanged: das Häkchen schließt ohne Prüfung, sonst prüft es', await inPage(t, `let same = false; AD.createValidation(d, { rules: { a: { fields: $('#vaA'), message: '#vaAw', text: need('#vaA') } }, unchanged: () => same }); press(); const first = [d.open, warn('A')]; same = true; press(); return [first, d.open, d.returnValue];`), [[true, 'fehlt'], false, 'cancel']);
      t.is('alles in Ordnung: das Formular schließt selbst', await inPage(t, `AD.createValidation(d, { rules: { a: { fields: $('#vaA'), message: '#vaAw', text: () => '' } } }); press(); return d.open;`), false);
      t.is('fehlt etwas Nötiges: eine Meldung in der Konsole', await inPage(t, `const rule = { message: '#vaAw', text: () => '' }; AD.createValidation(null, { rules: { a: rule } }); AD.createValidation(d); AD.createValidation(d, { rules: { a: { ...rule, message: '#fehlt' } } }); AD.createValidation(d, { rules: { a: { message: '#vaAw' } } }); return [said, d.dataset.adBean ?? null];`), [Array(4).fill('validation: root, rules, message oder text fehlt'), null]);
    }, behaviour],
    // Nur neu: 5.26.0 kennt nur Eingabefelder und keine Zustände
    // Vor dem Häkchen ein Aufsetzen, wie beim Antippen: Sonst verschluckt splitview auf der frischen Seite den ersten Klick, er gehört noch zum Wählen der Bean in der Liste
    ['Beans als Felder und Ende (7.4, 7.9)', ({ side, is, onDevice }) => side === 'neu' && onDevice({}, async page => {
      const t = { page }, MAKE = `const make = { decimal: p => AD.createDecimal(p, { id: 'vaX' }), textview: p => AD.createTextview(p, { id: 'vaX' }), datepicker: p => AD.createDatepicker(p, { id: 'vaX', emptyValue: null }) }, VALUE = { decimal: 7, textview: 'x', datepicker: '2026-03-05' }, TYPED = { ...VALUE, decimal: '7' };
        const begin = (kind, rule = {}) => { const p = document.createElement('div'); d.querySelector('.step').append(p); const b = make[kind](p), v = AD.createValidation(d, { rules: { a: { fields: b, text: () => b.value === null ? 'fehlt' : '', ...rule } } }), shown = () => [...d.querySelectorAll('.warn')].filter(w => !w.hidden).map(w => w.textContent), type = x => { b.element.value = x; b.element.dispatchEvent(new Event('input', { bubbles: true })); }; return { b, v, shown, type }; };`;
      for (const kind of ['decimal', 'textview', 'datepicker']) is(`${kind}: erst still, geleert, gefüllt, leer verlassen, Häkchen; die Bean zeigt die Meldung`, await inPage(t, `${MAKE} const { b, v, shown, type } = begin('${kind}'), out = [[v.isValid, shown()]]; type(TYPED.${kind}); out.push([v.isValid, shown()]); type(''); out.push([b.error, shown(), b.element.getAttribute('aria-invalid')]); type(TYPED.${kind}); out.push([b.error, shown()]);
        b.value = null; b.element.focus(); b.element.blur(); out.push(shown()); $('#dlgOk').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, isPrimary: true })); press(); for (let i = 0; i < 60 && document.activeElement !== b.element; i++) await new Promise(r => setTimeout(r, 50)); out.push([d.open, document.activeElement === b.element]); return out;`), [[false, []], [true, []], ['fehlt', ['fehlt'], 'true'], ['', []], ['fehlt'], [true, true]]);
      is('eine Zeile für alle: mit der Bean verbunden', await inPage(t, `${MAKE} const { b, type } = begin('decimal', { message: '#vaAw' }); type('7'); type(''); return [warn('A'), b.error, b.element.getAttribute('aria-describedby') === $('#vaAw').id];`), ['fehlt', '', true]);
      is('disconnect(): Meldung weg, nichts wirkt mehr, zweimal schadet nicht', await inPage(t, `${MAKE} const { b, v, shown, type } = begin('textview'); type('x'); type(''); const before = shown(); v.disconnect(); v.disconnect(); const gone = shown(); type('y'); type(''); b.element.focus(); b.element.blur(); const still = shown(); press(); return [before, gone, still, d.open];`), [['fehlt'], [], [], false]);
      is('ein Eingabefeld ohne Zeile für die Meldung: Hinweis in der Konsole', await inPage(t, `const v = AD.createValidation(d, { rules: { a: { fields: $('#vaA'), text: () => '' } } }); v.disconnect(); return said;`), ['validation: root, rules, message oder text fehlt']);
    }), behaviour],
  ],
  counterchecks: {
    beans: { red: ['test'], file: 'beans/validation/bean.js', from: "offs.push(b.on('change'", to: "(() => {})(b.on.bind(null, 'change'", steps: ['Beans als Felder'] },
    ending: { red: ['test'], file: 'beans/validation/bean.js', from: 'offs.forEach(off => off());', to: '', steps: ['Beans als Felder'] },
    rule: { red: ['test'], both: true, file: 'beans/validation/bean.js', from: "state.forEach(r => { r.touched = true; }); bean.validate();", to: '', steps: ['Fenster offen', 'Häkchen mit Fehlern'] },
    behaviour: { red: ['test', 'compare', 'picture'], file: 'beans/validation/bean.js', from: 'else if (r.filled) r.touched = true;', to: '', steps: ['Fenster offen', 'Titel geschrieben', 'Titel geleert'] },
    structure: { red: ['compare'], file: 'beans/validation/bean.js', from: "root.dataset.adBean = 'validation';", to: '', steps: ['Fenster offen'] },
  },
};
