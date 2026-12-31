// Prüfungen der Bean autosave (Zentralkern-Architektur 7.2 und 15, APD-149). Aufruf: node tests/bean.mjs autosave. Die Fälle APD-199/T-1 bis T-5 stammen aus tests/katalog.mjs.
// Nicht hier: R-4.4 im Ganzen in sheet, hier nur, dass x nach einer Änderung fragt · R-1.8 im Ganzen in tests/hig.mjs, hier nur, dass ‚Automatisch gespeichert‘ nie angesagt wird · R-1.13 in tests/beans.mjs und tests/doku.mjs
import { autosaveHandle } from './handle.mjs';

const behaviour = { dark: false }, AT = time => `Automatisch gespeichert um ${time}`;   // Die Uhr steht auf 14:07:30 und geht nur mit t.elapse weiter

export default {
  invisible: 'Die Bean zeichnet nichts, sie schreibt nur die Zeile unter dem Titel, deren Aussehen gehört zu sheet.',
  steps: [
    ['Nur ansehen (APD-199/T-1)', async t => { const h = autosaveHandle(t.page); await h.open(); await t.settle(); await t.elapse(25000); t.is('APD-199/T-1 nach 25 s nichts gespeichert, keine Zeile', [await h.isOpen(), await h.saved(), await h.line(), await t.events()], [true, 'Hafen', '', []]); }],
    ['Geschrieben, noch nicht gespeichert', async t => { const h = autosaveHandle(t.page); await h.text.tap(); await h.text.type(' und Markt'); await t.elapse(4000); t.is('R-5.10 vor Ablauf nichts', [await h.saved(), await h.line(), await t.events()], ['Hafen', '', []]); }],
    ['Nach 10 s gespeichert (APD-199/T-2)', async t => {   // geschrieben bei 25 s, die nächste Runde ist bei 30 s: spätestens 10 s nach der Änderung
      const h = autosaveHandle(t.page); await t.elapse(6000); await t.settle(); t.is('APD-199/T-2 gespeichert, Zeile unter dem Titel', [await h.saved(), await h.line(), await t.events()], ['Hafen und Markt', AT('14:08'), ['save · Hafen und Markt']]); t.is('R-1.8 nie angesagt', (await h.announced()).filter(x => /gespeichert/.test(x)), []);
    }],
    ['Unverändert weiter', async t => { const h = autosaveHandle(t.page); await t.elapse(130000); t.is('R-5.10 ohne neue Änderung nicht noch einmal, die Zeile bleibt', [await h.line(), await t.events()], [AT('14:08'), []]); }],
    ['x fragt', async t => { const h = autosaveHandle(t.page); await h.cancel(); await t.settle(); t.is('R-4.4 auch nach dem Speichern: anders als beim Öffnen', [await h.asks(), await h.isOpen()], [true, true]); }],
    ['Weiter bearbeiten', async t => { const h = autosaveHandle(t.page); await h.keepEditing(); await t.settle(); await h.text.focus(); await h.text.type(', dann Oper'); await t.elapse(10000); t.is('R-5.10 die nächste Änderung', [await h.saved(), await h.line(), await t.events()], ['Hafen und Markt, dann Oper', AT('14:10'), ['save · Hafen und Markt, dann Oper']]); }],
    ['Verworfen (APD-199/T-4)', async t => { const h = autosaveHandle(t.page); await h.cancel(); await t.settle(); await h.discard(); await t.settle(); t.is('APD-199/T-4 Stand vom Öffnen', [await h.isOpen(), await h.saved(), await t.events()], [false, 'Hafen', ['revert']]); }],
    ['Nach dem Schließen (APD-199/T-5)', async t => { const h = autosaveHandle(t.page); await t.elapse(30000); await h.background(); await h.leavePage(); t.is('APD-199/T-5 speichert nichts mehr', [await h.saved(), await t.events()], ['Hafen', []]); }, behaviour],
    ['App im Hintergrund (APD-199/T-3)', async t => {
      const h = autosaveHandle(t.page); await h.open(); await t.settle(); await h.text.fill('Nur kurz'); await h.foreground(); t.is('App wieder vorn: nichts', await t.events(), []); await h.background(); t.is('APD-199/T-3 sofort gespeichert', [await h.saved(), await t.events()], ['Nur kurz', ['save · Nur kurz']]);
      await h.text.fill('Seite weg'); await h.leavePage(); t.is('R-5.10 auch beim Verlassen der Seite', [await h.saved(), await t.events()], ['Seite weg', ['save · Seite weg']]);
    }, behaviour],
    ['Häkchen (APD-199/T-5), danach ohne Änderung', async t => {
      const h = autosaveHandle(t.page); await h.text.fill('Fertig'); await t.settle(); await h.done(); await t.settle(); t.is('APD-199/T-5 gespeichert und zu', [await h.isOpen(), await h.saved(), await t.events()], [false, 'Fertig', ['save · Fertig']]);
      // im selben Schritt noch einmal auf: Ob das Häkchen im geschlossenen Fenster noch blau ist, hängt in WebKit vom Augenblick ab
      await h.open(); await t.settle(); await h.done(); await t.settle(); t.is('nichts gespeichert', [await h.isOpen(), await h.saved(), await t.events()], [false, 'Fertig', []]);
      await h.open(); await t.settle(); await h.text.fill('anders'); await h.text.fill('Fertig'); await t.elapse(10000); t.is('hin und zurück geändert: nichts', [await h.line(), await t.events()], ['', []]); await h.cancel(); await t.settle(); t.is('x schließt ohne Frage, verworfen wird, was sich nicht geändert hat', [await h.isOpen(), await t.events()], [false, ['revert']]);
    }, behaviour],
    ['Schnittstelle', async t => {
      // Griff eines Fensters nachgebildet: el, on('dismiss')
      t.is('edited, hasUnsavedChanges, save, false = nicht geklappt, on', await t.page.evaluate(() => {
        const end = [], el = document.createElement('div'); el.innerHTML = '<div class="dlg-head"><p class="sub"></p></div>'; let now = { b: 1 }, works = true; const saved = [], told = [], out = {}, sheet = { el, on: (n, f) => end.push([n, f]) };
        const a = AD.createAutosave(sheet, { value: () => now, save: v => { saved.push(v); return works; }, interval: 3000 }), off = a.on('save', e => told.push(e)), state = () => [a.edited, a.hasUnsavedChanges]; a.on('gibtesnicht', () => {})(); a.on('save')(); out.start = [a.interval, el.dataset.adBean, end[0][0], ...state(), a.save()];
        now = { b: 2 }; out.changed = state(); works = false; out.failed = [a.save(), ...state(), told.length, el.textContent]; works = undefined; out.retried = [a.save(), ...state(), told.length]; off(); now = null; out.empty = [a.save(), told.length, saved.length]; now = { b: 1 }; out.back = state();
        end[0][1]({ reason: 'button', returnValue: 'cancel' }); now = { b: 5 }; out.over = [...state(), a.save()]; out.told = told; return out;
      }), { start: [3000, 'autosave', 'dismiss', false, false, false], changed: [true, true], failed: [false, true, true, 0, ''], retried: [true, true, false, 1], empty: [true, 1, 3], back: [false, true], over: [false, false, false], told: [{ value: { b: 2 } }] });
      t.is('Ende: ok speichert, abgebrochen verwirft, ersetzt keins von beiden, zweimal nur einmal', await t.page.evaluate(() => [{ reason: 'button', returnValue: 'ok' }, { reason: 'button', returnValue: 'cancel' }, { reason: 'replaced', returnValue: 'ok' }, { reason: 'replaced', returnValue: '' }].map(e => { let end, now = 'a'; const log = []; const a = AD.createAutosave({ on: (n, f) => { end = f; } }, { value: () => now, save: v => { log.push(`save ${v}`); }, revert: () => log.push('revert') }); a.on('revert', () => log.push('gemeldet')); now = 'b'; end(e); end(e); return log; })), [['save b'], ['revert', 'gemeldet'], [], []]);
      t.is('interval zählt', await t.page.evaluate(() => { const saved = []; let end, now = 'a'; AD.createAutosave({ on: (n, f) => { end = f; } }, { value: () => now, save: v => { saved.push(v); }, interval: 3000 }); now = 'b'; window.__timers.elapse(2900); const early = saved.length; window.__timers.elapse(200); now = 'c'; end({ reason: 'button', returnValue: '' }); window.__timers.elapse(9000); return [early, saved]; }), [0, ['b']]);
      t.is('fehlt etwas: Meldung in der Konsole; ein Hörer mit Fehler hält die anderen nicht auf', await t.page.evaluate(() => { const real = console.error, said = [], seen = []; console.error = x => said.push(x.message ?? x); try { const s = { on() {} }, e = AD.createAutosave(null, { value: () => 1, save() {} }); AD.createAutosave(s, { save() {} }); AD.createAutosave(s, { value: () => 1 }); let end, now = 1; const a = AD.createAutosave({ on: (n, f) => { end = f; } }, { value: () => now, save() {} });
        a.on('save', () => { throw new Error('kaputt'); }); a.on('save', x => seen.push(x.value)); now = 2; a.save(); end({ returnValue: '' }); return [said, seen, e.edited, e.hasUnsavedChanges, e.save()]; } finally { console.error = real; } }), [[...Array(3).fill('autosave: sheet, value oder save fehlt'), 'kaputt'], [2], false, false, false]);
    }, behaviour],
  ],
  counterchecks: {
    rule: { red: ['test'], both: true, file: 'beans/autosave/bean.js', from: "const timer = setInterval(bean.save, interval)", to: "const timer = setInterval(bean.save, interval * 2)", steps: ['Nur ansehen', 'Geschrieben', 'Nach 10 s'] },
    behaviour: { red: ['test', 'compare', 'picture'], file: 'beans/autosave/bean.js', from: '{ revert?.(); emit(', to: '{ emit(', steps: ['Nur ansehen', 'Geschrieben', 'Nach 10 s', 'x fragt', 'Weiter bearbeiten', 'Verworfen'] },
    structure: { red: ['compare'], file: 'beans/autosave/bean.js', from: "if (sheet.el) sheet.el.dataset.adBean = 'autosave';", to: '', steps: ['Nur ansehen'] },
  },
};
