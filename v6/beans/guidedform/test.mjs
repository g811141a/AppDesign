// Prüfungen der Bean guidedform (Zentralkern-Architektur 7.2 und 15, APD-149). Aufruf: node tests/bean.mjs guidedform. Die Fälle APD-139/T-1 bis T-6 und T-9 stammen aus tests/katalog.mjs.
// Anderswo geprüft: ein ganzer Tag geführt erfasst, gespeichert und verworfen (APD-139/T-7 bis T-9, R-5.10) in ReiseLogBuch/tests/ablauf-gefuehrt.mjs, ⓧ und Fehlermeldung field, Fenster sheet, automatisches Speichern autosave,
// Lage über einer echten Tastatur keyboardlayoutguide, Ansage liveregion, R-1.13 in tests/beans.mjs und tests/doku.mjs. Nur am Gerät: Tastatur bleibt ruhig (APD-139/T-10)
import { guidedformHandle } from './handle.mjs';

const behaviour = { dark: false }, NOTE = 'Baden\nEis essen', ALL = ['bkGfName', 'bkGfPlace', 'bkGfNote', 'bkGfCode'], X = ['Abbrechen', 'Geführt erfassen', 'Fertig'], BACK = ['Zurück', 'Geführt erfassen', 'Fertig'];
const FIRST = { head: X, title: 'Ziel', hint: 'Wohin geht es?', step: 'Schritt 1 von 3', button: 'Überspringen', fields: ['bkGfName', 'bkGfPlace'], bars: '●○○' };
const SECOND = { head: BACK, title: 'Notiz', hint: 'Was ist geplant?', step: 'Schritt 2 von 3', button: 'Überspringen', fields: ['bkGfNote'], bars: '●●○' };
const THIRD = { head: BACK, title: 'Kennwort', hint: 'Nur Buchstaben.', step: 'Schritt 3 von 3', button: 'Überspringen', fields: ['bkGfCode'], bars: '●●●' };
const OVERVIEW = { head: BACK, title: null, hint: null, step: 'Übersicht', button: 'Fertig', fields: [], bars: '○○○' }, MASK = { head: X, title: null, hint: null, step: null, button: null, fields: ALL, bars: '' };
const handle = t => guidedformHandle(t.page), open = async t => { await t.page.locator('#bkGfOpen').evaluate(b => b.click()); await t.settle(); return handle(t); };
const lines = seen => seen.filter(e => !e.startsWith('Stapel'));
const close = async t => { await t.page.evaluate(() => [...AD.presentation.stack].reverse().forEach(h => h.dismiss({ force: true }))); await t.settle(); await t.events(); };
// Eigene Maske wie die Tageserfassung einer App: Kapsel, Optionen im Kopf des Kastens, Seite nur auf Wunsch, eigener Text für die Übersicht, Pfeile in der Kopfzeile
const own = () => {
  const step = (label, id, html, more = '') => `<div class="step"><div class="step-head"><label${id ? ` for="${id}"` : ''}>${label}</label>${more}</div>${html}</div>`, option = (id, text, on = '') => `<label class="check chip head-check"><input type="checkbox" id="${id}"${on}> ${text}</label>`;
  const right = `<span class="grp"><button type="button" aria-label="Voriger Tag">${AD.ic('chevron-left')}</button><button type="button" aria-label="Nächster Tag">${AD.ic('chevron-right')}</button></span>`;
  const h = AD.presentation.present('sheet', `<form method="dialog">${AD.dlgHead('Tag', { right })}<div class="dlg-body"><p id="ownNote">Hinweis der App</p>${step('Wetter', '', `<div id="ownWeather">${AD.segmentedcontrol.html(['Sonne', 'Wolken', 'Regen'].map(w => `<button type="button" data-value="${w}">${w}</button>`).join(''))}</div>`)}
    ${step('Essen', 'ownFood', '<textarea id="ownFood"></textarea>', `<span class="head-checks" id="ownChecks">${option('ownLink', 'kein Link')}</span>`)}${step('Preis', 'ownPrice', `<input type="text" id="ownPrice">${option('ownNoPrice', 'ohne Preis')}`)}${step('Schluss', 'ownEnd', '<input type="text" id="ownEnd">')}</div></form>`, { sourceItem: '#bkGfOpen', dirty: () => !!window.__dirty });
  const $ = s => h.el.querySelector(s), weather = AD.segmentedcontrol.control($('#ownWeather .ad-segmentedcontrol').parentElement); weather.on('change', () => {});
  const g = window.ownGuided = AD.createGuidedform(h.el.querySelector('form'), { active: true, pages: [{ title: 'Wetter', elements: [$('#ownWeather')] }, { title: 'Essen & Trinken', hint: 'Eine Zeile <je> Lokal', elements: ['#ownFood', $('#ownChecks'), '#fehlt', null] },
    { title: 'Preis', elements: ['#ownPrice', '#ownNoPrice'], when: () => !$('#ownNoPrice').checked, value: () => $('#ownPrice').value && `${$('#ownPrice').value} €` }, { title: 'Nie', elements: ['#gibtesnicht'] }, { title: 'Schluss', elements: ['#ownEnd'] }] });
  g.on('change', ({ index }) => protokoll('eigene Seite', String(index))); g.on('complete', () => protokoll('eigene fertig'));
};

export default {
  objects: () => ({ guided: window.ownGuided ?? {} }),
  steps: [
    ['Maske', async t => { const h = await open(t); t.is('APD-139/T-1 vorher: alle Felder, das Icon in der Kopfzeile, nicht gedrückt', [await h.look(), await t.page.locator('.ad-guidedform-toggle').getAttribute('aria-pressed')], [MASK, 'false']); await t.events(); }],
    ['Erste Seite (APD-139/T-1)', async t => {
      const h = handle(t); await h.toggle(); await t.settle(); t.is('APD-139/T-1 nur die Felder der ersten Seite, leer heißt es ‚Überspringen‘', [await h.look(), await t.events()], [FIRST, ['change · 0']]);
      t.is('R-1.8 die Beschriftung sieht man nicht, VoiceOver liest sie', await h.label('bkGfName'), ['1Ziel', true]); t.is('APD-139/T-9 Ansage, Zustände', await h.voice(), { toggle: 'true', step: 'Schritt 1 von 3, Übersicht zeigen', open: 'false', bars: 'true', said: ['Schritt 1 von 3, Ziel'] });
      t.is('R-3.3 blau ist nur ‚Überspringen‘', await h.blue(), ['Überspringen']); const l = await h.layout(); t.ok(`Kapsel und Schaltfläche groß genug (${l.step}, ${l.button.height})`, l.step >= 44 && l.button.height >= 50); t.is('nichts ragt hinaus', l.fits, true);
    }],
    ['Tab bleibt auf der Seite (APD-139/T-1)', async t => { const h = handle(t); await h.focus('bkGfName'); const seen = []; for (let i = 0; i < 12; i++) { await h.key('Tab'); seen.push(await h.focused()); } t.is('APD-139/T-1 mit Tab keine Felder anderer Seiten', seen.filter(x => ['bkGfNote', 'bkGfCode'].includes(x)), []); await t.page.evaluate(() => document.activeElement.blur()); }, behaviour],
    ['Zweite Seite (APD-139/T-2)', async t => {
      const h = handle(t), before = (await h.layout()).button; await h.next(); await t.settle(); t.is('APD-139/T-2 ab der zweiten Seite ‚Zurück‘ statt x', [await h.look(), await t.events()], [SECOND, ['change · 1']]); t.is('‚Weiter‘ steht an derselben Stelle', (await h.layout()).button, before); t.is('APD-139/T-9 Ansage', (await h.voice()).said, ['Schritt 2 von 3, Notiz']);
    }],
    ['Ausgefüllt (APD-139/T-2)', async t => { const h = handle(t); await h.fill('bkGfNote', NOTE); await t.settle(); t.is('APD-139/T-2 ausgefüllt heißt es ‚Weiter‘', (await h.look()).button, 'Weiter'); }],
    ['Zurück (APD-139/T-2)', async t => { const h = handle(t); await h.back(); await t.settle(); t.is('APD-139/T-2 auf der ersten Seite wieder x, nie Abbrechen, Zurück und Fertig zusammen', [await h.look(), await t.events()], [FIRST, ['change · 0']]); }],
    ['Übersicht (APD-139/T-2)', async t => {
      const h = handle(t); await h.step(); await t.settle(); t.is('APD-139/T-2 ‚Schritt 1 von 3‘ öffnet die Übersicht', [await h.look(), await h.rows(), await t.events()], [{ ...OVERVIEW, bars: '○●○' }, [['Ziel', 'noch leer', false], ['Notiz', 'Baden · Eis essen', true], ['Kennwort', 'noch leer', false]], ['change · -1']]);
      t.is('für VoiceOver aufgeklappt', await h.voice(), { toggle: 'true', step: 'Übersicht schließen', open: 'true', bars: 'true', said: ['Übersicht'] }); const l = await h.layout(); t.ok('so breit wie die Schaltfläche darunter', Math.abs(l.list - l.button.width) <= 1);
    }],
    ['Übersicht zu', async t => { const h = handle(t); await h.step(); await t.settle(); t.is('noch einmal angetippt: zur letzten gezeigten Seite', [(await h.look()).title, await t.events()], ['Ziel', ['change · 0']]); await h.step(); await t.settle(); await h.back(); await t.settle(); t.is('‚Zurück‘ in der Übersicht ebenso', (await h.look()).title, 'Ziel'); await h.step(); await t.settle(); await t.events(); }, behaviour],
    ['Sprung (APD-139/T-2)', async t => { const h = handle(t); if ((await h.look()).step !== 'Übersicht') { await h.step(); await t.settle(); } await t.events(); await h.row('Kennwort'); await t.settle(); t.is('APD-139/T-2 eine Zeile führt zu ihrer Seite', [await h.look(), await t.events()], [THIRD, ['change · 2']]); }],
    ['Fehler hält auf (APD-139/T-5)', async t => { const h = handle(t); await h.fill('bkGfCode', 'abc1'); await h.next(); await t.settle(); t.is('APD-139/T-5 die Seite bleibt, Meldung zu sehen, Cursor im Feld', [(await h.look()).title, await h.warning('bkGfWarn'), await h.focused(), await t.events()], ['Kennwort', 'Bitte nur Buchstaben eingeben.', 'bkGfCode', []]); }],
    ['Fehler behoben (APD-139/T-5)', async t => { const h = handle(t); await h.fill('bkGfCode', 'abc'); await h.next(); await t.settle(); t.is('APD-139/T-5 nach der letzten Seite die Übersicht', [await h.look(), await h.focused() === 'bkGfCode', await t.events()], [{ ...OVERVIEW, bars: '○●●' }, false, ['change · -1']]); }],
    ['Fertig (APD-139/T-2)', async t => {
      const h = handle(t); await h.next(); await t.settle(); t.is('APD-139/T-2 die Maske steht wieder da, das Fenster bleibt offen, complete einmal', [await h.look(), await h.leftovers(), await t.events()], [MASK, 0, ['complete']]); t.is('Werte bleiben, Eingabetaste wie vorher', [await h.value('bkGfNote'), await h.value('bkGfCode'), await h.enterKey('bkGfName')], [NOTE, 'Abc', 'done']);
    }],
    ['Eingabetaste (APD-139/T-4)', async t => {
      const h = handle(t); await h.toggle(); await t.settle(); t.is('R-5.5 heißt ‚Weiter‘, in der Notiz nicht', [await h.enterKey('bkGfName'), await h.enterKey('bkGfCode'), await h.enterKey('bkGfNote')], ['next', 'next', null]);
      await h.focus('bkGfName'); await h.key('Enter'); await t.settle(); t.is('APD-139/T-4 zum nächsten Feld der Seite', [(await h.look()).title, await h.focused()], ['Ziel', 'bkGfPlace']); await h.key('Enter'); await t.settle(); t.is('APD-139/T-4 im letzten zur nächsten Seite, der Cursor geht mit', [(await h.look()).title, await h.focused()], ['Notiz', 'bkGfNote']);
      await h.key('Enter'); await t.settle(); t.is('APD-139/T-4 mehrzeilig: neue Zeile, dieselbe Seite', [(await h.look()).title, await h.value('bkGfNote')], ['Notiz', `${NOTE}\n`]);
    }],
    ['Cursor in derselben Berührung', async t => {
      const h = handle(t); await h.focus('bkGfNote'); const forward = await h.glide('.ad-guidedform-foot button'); await t.settle(); const back = await h.glide('.ad-guidedform-back'); await t.settle(); t.is('R-4.5 die Tastatur bliebe offen; R-1.12 der Inhalt gleitet von der Seite, nie ganz durchsichtig', [forward, back], [{ focus: 'bkGfCode', from: ['translateX(48px)', '0.4'] }, { focus: 'bkGfNote', from: ['translateX(-48px)', '0.4'] }]);
      await t.page.emulateMedia({ reducedMotion: 'reduce' }); const still = await h.glide('.ad-guidedform-step'); await t.settle(); t.is('Übersicht ohne Textfeld: die Tastatur schließt; R-1.12 ‚Bewegung reduzieren‘ blendet nur über', [still.focus !== 'bkGfNote', still.from], [true, ['keine', '0.4']]); await t.page.emulateMedia({ reducedMotion: null }); await h.row('Notiz'); await t.settle();
    }, behaviour],
    ['Tastatur offen (APD-139/T-6)', async t => { const h = handle(t); if ((await h.look()).title !== 'Notiz') throw new Error('nicht auf der Seite Notiz'); await h.keyboard(Math.round(t.page.viewportSize().height / 2)); await t.settle(); const l = await h.layout(); t.is('APD-139/T-6 ‚Weiter‘ über der Tastatur, nichts ragt hinaus', [l.above, l.fits], [true, true]); t.ok(`Platz für ein Feld (${l.room})`, l.room >= 44); }],
    ['Tastatur offen, Schrift ax1 (APD-139/T-6)', async t => { const h = handle(t); await t.textSize('ax1'); const l = await h.layout(); t.is('APD-139/T-6 mit großer Schrift', [l.above, l.fits], [true, true]); t.ok(`Platz für ein Feld (${l.room})`, l.room >= 44); }],
    ['Tastatur und Schrift zurück', async t => { const h = handle(t); await t.textSize(null); await h.keyboard(0); await t.settle(); t.is('R-3.2 wieder untereinander', (await h.layout()).beside, false); }],
    ['iPhone quer mit Tastatur', async t => {
      if (!t.phone) return; const h = handle(t); await t.resize(812, 402); t.is('ohne Tastatur', (await h.layout()).above, true); await h.keyboard(200); await t.settle(); const l = await h.layout(); t.is('wenig Höhe: Fortschritt und ‚Weiter‘ in einer Zeile, damit das Feld Platz behält', [l.beside, l.above, l.fits, l.button.height], [true, true, true, 44]); t.ok(`Platz für ein Feld (${l.room})`, l.room >= 44);
    }],
    ['iPhone wieder hoch', async t => { if (!t.phone) return; const h = handle(t); await h.keyboard(0); await t.resize(402, 812); t.is('wieder untereinander', (await h.layout()).beside, false); }],
    ['Schrift ax5', async t => { await t.textSize('ax5'); const h = handle(t), l = await h.layout(); t.is('R-1.10', [l.above, l.fits], [true, true]); }, behaviour],
    ['Schrift zurück', async t => { await t.textSize(null); }, behaviour],
    ['Icon schaltet aus', async t => { const h = handle(t); await t.events(); await h.toggle(); await t.settle(); t.is('mitten drin wieder die Maske, kein complete', [await h.look(), await h.leftovers(), await t.events()], [MASK, 0, []]); await close(t); }],
    ['Dritte Seite fehlt (APD-139/T-3)', async t => {
      await t.page.locator('#bkGfThird').evaluate(b => b.click()); const h = await open(t); await t.events(); await h.toggle(); await t.settle(); await h.next(); await t.settle(); t.is('APD-139/T-3 mit when fehlt die Seite, die Zählung stimmt', await h.look(), { ...SECOND, step: 'Schritt 2 von 2', bars: '●●' });
      await h.next(); await t.settle(); t.is('APD-139/T-3 auch in der Übersicht', (await h.rows()).map(r => r[0]), ['Ziel', 'Notiz']); await close(t);
    }, behaviour],
    ['Eigene Maske', async t => { await t.page.evaluate(own); await t.settle(); const h = handle(t); t.is('active: true beginnt geführt, eigene Schaltflächen der Kopfzeile ausgeblendet, die Seite ohne Felder fehlt', await h.look(), { head: X, title: 'Wetter', hint: null, step: 'Schritt 1 von 4', button: 'Überspringen', fields: [], bars: '●○○○' }); t.is('was zu keiner Seite gehört, ist weg', await h.warning('ownNote'), null); }],
    ['Kapsel gewählt', async t => { const h = handle(t); await h.press('#ownWeather [data-value="Regen"]'); await t.settle(); t.is('Ausgewähltes zählt als ausgefüllt', (await h.look()).button, 'Weiter'); await h.step(); await t.settle(); t.is('und steht in der Übersicht', (await h.rows())[0], ['Wetter', 'Regen', true]); await h.step(); await t.settle(); }, behaviour],
    ['Optionen im Kopf', async t => { const h = handle(t); await h.next(); await t.settle(); const l = await h.look(); t.is('Optionen des Kastens stehen auf der Seite, Titel und Hinweis als reiner Text', [l.title, l.hint, l.fields], ['Essen & Trinken', 'Eine Zeile <je> Lokal', ['ownLink', 'ownFood']]); await h.focus('ownFood'); await t.settle(); t.is('eigene Textfelder wachsen weiter', await h.focused(), 'ownFood'); }],
    ['Seite verschwindet', async t => {
      const h = handle(t); await h.next(); await t.settle(); await h.fill('ownPrice', '12'); await h.step(); await t.settle(); t.is('value nennt den Text der Übersicht', (await h.rows())[2], ['Preis', '12 €', true]); await h.row('Preis'); await t.settle(); await h.press('#ownNoPrice'); await t.settle(); const l = await h.look(); t.is('gibt es die gezeigte Seite nicht mehr, kommt die nächste', [l.title, l.step], ['Schluss', 'Schritt 3 von 3']);
    }, behaviour],
    ['Geändert (R-3.3)', async t => { const h = handle(t); await t.page.evaluate(() => { window.__dirty = true; ownGuided.show(2); ownGuided.show(1); }); await h.fill('ownFood', 'Hafen'); await t.settle(); t.is('R-3.3 das Häkchen bleibt weiß, solange ‚Weiter‘ blau ist', await h.blue(), ['Weiter']); await t.events(); }],
    ['Verwerfen gefragt (R-4.6)', async t => { const h = handle(t); await h.key('Escape'); await t.settle(); t.is('Escape wirkt auch auf einer späteren Seite wie das x, die Frage zeigt auf ‚Zurück‘', [await h.question(), await h.questionAt()], [['Änderungen verwerfen', 'Weiter bearbeiten'], 'Zurück']); }],
    ['Weiter bearbeiten', async t => { const h = handle(t); await h.answer('Weiter bearbeiten'); await t.settle(); t.is('dieselbe Seite', (await h.look()).title, 'Essen & Trinken'); await h.toggle(); await t.settle(); t.is('R-3.3 in der Maske ist das Häkchen wieder blau', await h.blue(), ['Fertig']); }],
    ['Verworfen', async t => { const h = handle(t); await h.x(); await t.settle(); await h.answer('Änderungen verwerfen'); await t.settle(); t.is('zu', await t.page.locator('#dlg').evaluate(d => d.open), false); await t.page.evaluate(() => { delete window.__dirty; delete window.ownGuided; }); await t.events(); }],
    ['Schnittstelle', async t => {
      const h = await open(t); await h.x(); await t.settle(); await t.events();
      t.is('active, index, count, next, back, show, overview, Ereignisse', await t.page.evaluate(() => {
        const box = document.createElement('div'), seen = [], r = {}, real = console.error, said = []; console.error = x => said.push(x.message ?? x);
        box.innerHTML = '<form><div class="dlg-head"><div class="hl"></div><h3>T</h3><div class="hr"></div></div><div class="dlg-body"><input type="text" id="gfA"><input type="text" id="gfB" enterkeyhint="go"></div></form>'; document.querySelector('#bkProbe').append(box);
        const pages = [{ title: 'A', elements: ['#gfA'] }, { title: 'B', elements: ['#gfB'] }], g = AD.createGuidedform(box.firstChild, { pages }), off = g.on('change', e => seen.push(e)); g.on('change', () => { throw new Error('kaputt'); })(); const bad = g.on('complete', () => { throw new Error('kaputt'); }); g.on('complete', e => seen.push(e)); g.on('gibtesnicht', () => {})(); g.on('change')();
        g.next(); g.back(); g.show(1); g.overview(); r.off = [g.active, g.index, g.count, seen.length, g.pages.length, box.firstChild.dataset.adBean]; g.pages.pop(); r.copy = g.pages.length; g.active = true; g.active = true; r.on = [g.active, g.index]; g.back(); r.first = g.index; g.show(9); g.show(0); r.same = seen.length; g.next(); r.second = g.index; r.hint = box.querySelector('#gfB').getAttribute('enterkeyhint'); g.next(); r.over = g.index; g.next(); g.back(); r.back = g.index; g.overview(); g.overview();
        box.querySelector('.ad-guidedform-foot button').click(); bad(); r.done = [g.active, g.index, box.querySelector('#gfB').getAttribute('enterkeyhint'), box.querySelector('#gfA').getAttribute('enterkeyhint')]; off(); g.active = true; g.active = false; r.seen = seen; r.said = [...said]; said.length = 0;
        const none = AD.createGuidedform(box.firstChild, {}); none.active = true; none.next(); r.none = [none.active, none.index, none.count, [...said]]; AD.createGuidedform(null, { pages }); r.empty = said.length; console.error = real; box.remove(); return r;
      }), { off: [false, -1, 2, 0, 2, 'guidedform'], copy: 2, on: [true, 0], first: 0, same: 1, second: 1, hint: 'next', over: -1, back: 1, done: [false, -1, 'go', 'done'], seen: [{ index: 0 }, { index: 1 }, { index: -1 }, { index: 1 }, { index: -1 }, {}], said: ['kaputt'], none: [false, -1, 0, ['guidedform: form mit .dlg-head und .dlg-body oder pages fehlt']], empty: 2 });
    }, behaviour],
  ],
  counterchecks: {
    rule: { red: ['test'], both: true, file: 'beans/guidedform/bean.js', from: 'if (!running || !current || blocked()) return;', to: 'if (!running || !current) return;', steps: ['Maske', 'Erste Seite', 'Sprung (APD-139/T-2)', 'Fehler hält auf'] },   // weiterMitFehler aus tests/katalog.mjs
    behaviour: { red: ['test', 'compare', 'picture'], file: 'beans/guidedform/bean.js', from: 'backButton.hidden = !back;', to: '', steps: ['Maske', 'Erste Seite', 'Zweite Seite'] },
    structure: { red: ['compare'], file: 'beans/guidedform/bean.js', from: "bar.setAttribute('aria-hidden', 'true');", to: "bar.setAttribute('aria-hidden', 'true'); bar.title = 'x';", steps: ['Maske', 'Erste Seite'] },
    appearance: { red: ['picture'], file: 'beans/guidedform/bean.css', from: '.ad-guidedform-bar i.on { background: var(--accent-fill); }', to: '.ad-guidedform-bar i.on { background: var(--muted); }', steps: ['Maske', 'Erste Seite'] },
  },
};
