// Prüfungen der Bean commands (Zentralkern-Architektur 7.2 und 15, APD-149). Aufruf: node tests/bean.mjs commands. Die Vorführung steht in katalog/presentation.js, die Fälle S-14 bis S-30 und L-1 bis L-6 stammen aus tests/presentation.mjs.
// Regeln anderswo geprüft: R-4.1 Aussehen der Menüs menu, Fenster, Sprechblase und Stapel presentation, Wischen mit dem Finger swipeactions (R-7.8), langes Drücken longpress, R-1.13 tests/beans.mjs.
// ‚Abbrechen‘ (R-3.8) steht in der Sprechblase der Bean presentation; R-4.11 und R-4.12 erfüllt die App in execute, hier an ihrer Vorführung.
import { commandsHandle } from './handle.mjs';

const behaviour = { dark: false };
const FIRST = '#adLeiste', SECOND = '#adLeiste2', OWN = '#ownBar';
const near = (a, b, d = 1) => Math.abs(a - b) <= d;
const select = async (t, on) => { await t.page.locator('#adAuswahl').setChecked(on); await t.settle(); };
const escape = async t => { await t.page.keyboard.press('Escape'); await t.settle(); };
const shut = async t => { for (let i = 0; i < 4 && await t.page.locator('.menu, .pop, dialog[open]').count(); i++) await escape(t); };
const focused = page => page.evaluate(() => document.activeElement.getAttribute('data-command'));
const MORE = ['Bearbeiten', 'Info', '–', 'Ansicht Kompakt ›', '–', 'Eintrag löschen rot'];

export default {
  objects: () => ({ commands: window.__catalogCommands }),
  steps: [
    ['Ansehen', async t => {
      const a = commandsHandle(t.page, FIRST), b = commandsHandle(t.page, SECOND);
      t.is('Leiste aus Befehlen und Menüs, Gruppe in einer Kapsel', await a.buttons(), [['Neuer Eintrag', false, false], [['Ausgabe', false, false], ['Mehr', false, false]]]); t.is('APD-149/S-28 Name als Text, blau gefüllt', await b.buttons(), [['Mehr', false, false], [['PDF', false, false], ['Teilen', true, false]]]);
      t.is('Rolle und Name für VoiceOver', await t.page.locator(FIRST).evaluate(e => [e.getAttribute('role'), e.getAttribute('aria-label'), ...[...e.querySelectorAll('button')].map(x => [x.getAttribute('aria-haspopup'), x.getAttribute('aria-expanded')])]), ['toolbar', 'Kopfzeile (Vorführung)', [null, null], ['menu', 'false'], ['menu', 'false']]);
      t.ok('44 px hoch, rechts', near((await a.box('Neuer Eintrag')).height, 44) && await t.page.locator(FIRST).evaluate(e => e.getBoundingClientRect().right - e.lastElementChild.getBoundingClientRect().right === 16));
    }],
    ['Ausgabe', async t => { const h = commandsHandle(t.page, FIRST); await t.events(); await h.click('Ausgabe'); await t.settle(); t.is('APD-149/S-26 Untertitel fest und aus validate, S-27 graue Zeile nach einem Strich', await h.items(), ['Teilen', '· Im Teilen-Menü ‚In Dateien sichern‘ wählen', 'Drucken', '· 1 Eintrag ausgewählt', '—', '(1 Einträge zur Ausgabe)']); t.is('R-4.10 je Gruppe alle mit Zeichen', await h.icons(), [true]); }],
    ['Mehr ersetzt Ausgabe', async t => { const h = commandsHandle(t.page, FIRST); await h.click('Mehr'); await t.settle(); t.is('H-1 ein Menü, Gruppen getrennt, Zerstörendes rot zuletzt', [await h.menus(), await h.items()], [1, MORE]); t.is('R-4.10 je Gruppe alle mit Zeichen', await h.icons(), [true, true, true]); }],
    ['Untermenü', async t => { const h = commandsHandle(t.page, FIRST); await h.choose('Ansicht'); await t.settle(); t.is('Häkchen am gewählten', [await h.menus(), await h.items()], [2, ['Kompakt ✓', 'Groß']]); }],
    ['Groß gewählt', async t => { const h = commandsHandle(t.page, FIRST); await t.events(); await h.choose('Groß'); await t.settle(); t.is('Befehl läuft, alles zu', [await h.menus(), (await t.events()).filter(e => !e.startsWith('Stapel'))], [0, ['execute · view.large', 'Ansicht groß']]); }],
    ['Wert im Menü', async t => { const h = commandsHandle(t.page, FIRST); await h.click('Mehr'); await t.settle(); t.is('Name des gewählten rechts', (await h.items())[3], 'Ansicht Groß ›'); }],
    ['Befehl wird unmöglich (S-14)', async t => {
      const h = commandsHandle(t.page, FIRST); await t.page.evaluate(() => { const c = window.__catalogCommands; c.context.selection = false; c.revalidate(); }); await t.settle();
      t.is('APD-149/S-14, R-4.14 bleibt an seiner Stelle, gesperrt', [await h.menus(), (await h.items()).at(-1)], [1, 'Eintrag löschen rot gesperrt']); t.is('R-3.8 40 % Deckkraft', await h.opacity('Eintrag löschen'), '0.4');
      await t.events(); await h.choose('Eintrag löschen'); await t.settle(); t.is('Antippen löst nichts aus', [await h.menus(), await t.events()], [1, []]);
    }],
    ['Zu', async t => { await escape(t); await t.page.evaluate(() => { const c = window.__catalogCommands; c.context.selection = true; c.revalidate(); }); t.is('Menü zu', await commandsHandle(t.page).menus(), 0); }],
    ['Zerstören fragt erst (R-4.12)', async t => {
      const h = commandsHandle(t.page, FIRST); await h.click('Mehr'); await t.settle(); await h.choose('Eintrag löschen'); await t.settle(); t.is('Sprechblase statt Löschen, ‚Abbrechen‘ ohne Zeichen und in normaler Schrift (R-3.8)', await t.page.locator('.pop button').evaluateAll(l => l.map(b => [b.textContent.trim(), !!b.querySelector('svg'), Number(getComputedStyle(b).fontWeight) < 500])), [['Löschen', false, true], ['Abbrechen', false, true]]);
    }],
    ['Abgebrochen', async t => { await t.events(); await t.page.locator('.pop button', { hasText: 'Abbrechen' }).click(); await t.settle(); t.ok('nichts gelöscht', (await t.events()).includes('‚Löschen‘ abgebrochen')); }],
    ['Fenster heißt wie der Punkt (R-4.11)', async t => { const h = commandsHandle(t.page, FIRST); await h.click('Mehr'); await t.settle(); await h.choose('Info'); await t.settle(); t.is('Titel', await t.page.locator('dialog[open] h3').textContent(), 'Info'); await shut(t); }, behaviour],
    ['Mehr links bündig', async t => {
      const h = commandsHandle(t.page, SECOND); await h.click('Mehr'); await t.settle(); const items = await h.items(), at = await h.box('Mehr'), m = await h.menuBox();
      t.is('APD-149/S-27 fertige Einträge anderer Beans', items.slice(0, 4), ['Zeilenhöhe Normal ›', '–', 'Schalter (Vorführung) aus', '—']); t.is('graue Zeilen unter dem Strich', items.slice(-2)[1], '(Graue Zeile aus einem Lieferanten.)'); t.ok('APD-149/S-30 links bündig unter der Schaltfläche', near(m.left, at.left, 2) && m.top > at.bottom);
    }],
    ['Schalter im Menü', async t => { const h = commandsHandle(t.page, SECOND); await t.events(); await h.choose('Schalter'); await t.settle(); t.is('eingeschaltet', [(await t.events()).includes('Schalter ein'), await t.page.evaluate(() => window.__catalogCommands.context.demoSwitch)], [true, true]); await shut(t); }],
    // langes Drücken und Wischen selbst: longpress, swipeactions. Hier zählt, was in ihnen steht
    ['Kontextmenü', async t => { const h = commandsHandle(t.page); await t.page.evaluate(() => { const c = window.__catalogCommands, k = document.querySelector('#adListe [data-id="z1"]'); k.scrollIntoView({ block: 'center' }); AD.presentation.present('menu', c.items('row', { place: 'context', ctx: { selection: true, row: {} } }), { sourceItem: k, align: 'beside' }); }); await t.settle(); t.is('APD-149/L-1 ohne Untertitel, Zerstörendes rot zuletzt', await h.items(), ['Wiederherstellen', '–', 'Endgültig löschen rot']); }],
    ['Kontextmenü zu', async t => { await shut(t); }],
    ['Derselbe Befehl je Ort (H-7)', async t => {
      const list = (place, ctx) => t.page.evaluate(([place, ctx]) => window.__catalogCommands.items('row', { place, ctx }).map(x => typeof x === 'string' ? x : [x.label, x.shortTitle ?? '', !!x.red, !!x.disabled, x.sub ?? '']), [place, ctx]), yes = { selection: true, row: {} }, locked = { selection: true, row: { locked: true } }, back = ['Wiederherstellen', '', false, false, ''];
      t.is('Menü: gesperrt, mit Untertitel', await list('menu', locked), [['Wiederherstellen', '', false, false, 'Zurück in die Liste'], 'sep', ['Endgültig löschen', '', true, true, '']]);
      t.is('APD-149/L-2 Kontextmenü: der gesperrte fehlt (R-4.10)', [await list('context', yes), await list('context', locked)], [[back, 'sep', ['Endgültig löschen', '', true, false, '']], [back]]);
      t.is('APD-149/L-3 Wischen: kurze Namen, der gesperrte fehlt', [await list('swipe', yes), await list('swipe', locked)], [[['Wiederherstellen', 'Zurück', false, false, ''], 'sep', ['Endgültig löschen', 'Löschen', true, false, '']], [['Wiederherstellen', 'Zurück', false, false, '']]]);
    }, behaviour],
    ['Bei offenem Menü wirkt der erste Tipp (J-3)', async t => {
      const h = commandsHandle(t.page, FIRST); await h.click('Mehr'); await t.settle(); await t.events(); await h.tap('Neuer Eintrag'); await t.settle(); t.is('APD-149/S-4 Menü zu, Befehl läuft einmal', [await h.menus(), (await t.events()).filter(e => e.startsWith('execute')), await t.page.locator('dialog[open]').count()], [0, ['execute · entry.add'], 1]); await shut(t);
      await h.tap('Mehr'); await t.settle(); await h.tap('Mehr'); await t.settle(); t.is('eigene Schaltfläche schließt', await h.menus(), 0);
    }, behaviour],
    ['Neuaufbau bei offenem Untermenü (S-16)', async t => {
      const h = commandsHandle(t.page, FIRST); await t.page.locator('#adNeu').setChecked(true); await h.click('Mehr'); await t.settle(); await h.choose('Ansicht'); await t.settle(); await t.elapse(6000);
      t.is('APD-149/S-16 bleibt offen', [await h.menus(), await h.items(), await t.page.locator(`${FIRST} [data-command="more"]`).evaluate(b => [b.classList.contains('on'), b.getAttribute('aria-expanded')])], [2, ['Kompakt', 'Groß ✓'], [true, 'true']]); await h.choose('Kompakt'); await t.settle(); t.is('danach alles zu', await h.menus(), 0); await t.page.locator('#adNeu').setChecked(false); await t.settle();
    }, behaviour],
    ['Der Fokus bleibt (S-28)', async t => { const h = commandsHandle(t.page, FIRST); await h.focus('Ausgabe'); await t.page.evaluate(() => window.__catalogCommands.revalidate()); t.is('APD-149/S-28 nach revalidate', await focused(t.page), 'output'); }, behaviour],

    ['Eigene Leiste', async t => {
      await t.page.evaluate(() => {
        const own = window.__own = AD.createCommands({ context: { on: false } }); const box = document.createElement('div'); box.id = 'ownBar'; document.querySelector('#bkProbe').prepend(box);
        own.add({ id: 'a', label: 'Aktion', icon: 'pencil', execute: x => protokoll('Aktion', String(x.on)) }).add({ id: 'b', label: 'Abgleichen', icon: 'rotate-ccw', validate: x => ({ enabled: x.on, subtitle: x.on ? '' : 'Gesperrt' }), execute: () => protokoll('Abgleichen') }).add({ id: 'c', label: 'Verborgen', icon: 'x', validate: x => ({ hidden: !x.on }) }).add({ id: 'd', label: 'Kurzname', shortTitle: 'Kurz', icon: 'share' })
          .menu('m', [['a', 'b', 'c']], { label: 'Menü' }); window.__off = own.toolbar(box, ['b', 'c', { command: 'd', title: true, id: 'ownShort' }, ['c'], ['a', 'm']]); });
      await t.settle(); const h = commandsHandle(t.page, OWN); t.is('gesperrt bleibt, verborgen fehlt, leere Gruppe fehlt, title: true zeigt den kurzen Namen', await h.buttons(), [['Abgleichen', false, true], ['Kurz', false, false], [['Aktion', false, false], ['Menü', false, false]]]);
      t.is('R-3.8 40 % Deckkraft', await t.page.locator(`${OWN} [data-command="b"]`).evaluate(b => getComputedStyle(b).opacity), '0.4');
    }],
    ['Gesperrt mit Grund (R-4.14)', async t => {
      const h = commandsHandle(t.page, OWN); await h.click('Menü'); await t.settle(); t.is('an seiner Stelle, blass, Grund als graue Unterzeile', await h.items(), ['Aktion', 'Abgleichen gesperrt', '· Gesperrt']); await t.events(); await h.choose('Abgleichen'); await t.page.keyboard.press('ArrowDown'); await t.page.keyboard.press('ArrowDown'); await t.settle(); t.is('Antippen löst nichts aus', await t.events(), []);
    }],
    ['Möglich geworden', async t => { await t.page.evaluate(() => { window.__own.context.on = true; window.__own.revalidate(); }); await t.settle(); const h = commandsHandle(t.page, OWN); t.is('Menü und Leiste neu gezeichnet', [await h.items(), (await h.buttons())[0], (await h.buttons()).length], [['Aktion', 'Abgleichen', 'Verborgen'], ['Abgleichen', false, false], 5]); }],
    ['Eigene Leiste zu', async t => { const h = commandsHandle(t.page, OWN); await t.events(); await h.choose('Aktion'); await t.settle(); t.is('mit context', (await t.events())[0], 'Aktion · true'); await t.page.evaluate(() => { window.__off(); window.__own.context.on = false; window.__own.revalidate(); }); t.is('abgemeldet: nicht mehr neu gezeichnet', (await h.buttons()).length, 5); await t.page.evaluate(() => document.querySelector('#ownBar').remove()); }],
    ...['ax2', 'ax5'].map(size => [`Schrift ${size}`, async t => { await t.textSize(size); const a = commandsHandle(t.page, FIRST), b = commandsHandle(t.page, SECOND); await a.click('Mehr'); await t.settle(); const m = await a.menuBox(), v = t.page.viewportSize(); t.ok('R-1.10 Menü ganz im Bild', m.left >= 11 && m.right <= v.width - 11 && m.top >= 11 && m.bottom <= v.height - 11); await escape(t); for (const [h, n] of [[a, 'Neuer Eintrag'], [b, 'Mehr'], [b, 'Teilen']]) { const r = await h.box(n); t.ok(`‚${n}‘ in der Seite`, r.left >= 0 && r.right <= v.width && r.height > 44); } }, behaviour]),
    ['Schrift zurück', async t => { await t.textSize(null); }, behaviour],
    ['Schnittstelle', async t => {
      t.is('fragen, ausführen, Ereignisse, abmelden, Fehler', await t.page.evaluate(() => {
        const said = [], error = console.error, seen = []; console.error = x => said.push(x); const ran = [], c = AD.createCommands({ context: { ok: true } }), off = [c.on('execute', e => seen.push(['execute', e.id])), c.on('change', e => seen.push(['change', e.id]))]; c.on('gibtesnicht', () => {})();
        const chain = c.add({ id: 'a', label: 'A', execute: x => ran.push(x.ok) }) === c && c.menu('m', ['a', { items: () => ['line'] }, { title: 'U', children: ['z'] }, 7]) === c; c.add({ id: 'z', label: 'Z', validate: x => ({ enabled: x.ok, hidden: x.gone, label: 'Neu', state: 'on' }), execute: () => ran.push('z') }).add({ id: 'a' }).add({}).add();
        const r = { chain, ids: c.ids, validate: [c.validate('a'), c.validate('z', { gone: true }), c.validate('fehlt')], execute: [c.execute('a'), c.execute('a', { ok: 'eigen' }), c.execute('z', { ok: false }), c.execute('z', { ok: true, gone: true }), c.execute('fehlt')], ran };
        c.revalidate('a'); c.revalidate(); off.forEach(f => f()); c.execute('a'); c.revalidate(); r.seen = seen; r.items = c.items('m').map(x => x.label ? [x.label, x.value ?? null, x.submenu?.map(s => [s.label, s.tick]) ?? null] : x); r.flat = c.items('m', { place: 'context' }).map(x => x.label ?? x); r.none = [c.items('fehlt'), c.items('m', { ctx: { gone: true } }).length]; c.menu('q', ['fehlt']).items('q');
        r.page = c.presentation === AD.presentation; console.error = error; r.said = said; return r;
      }), { chain: true, ids: ['a', 'z'], validate: [{ enabled: true, hidden: false, state: null, label: 'A', subtitle: '' }, { enabled: undefined, hidden: true, state: 'on', label: 'Neu', subtitle: '' }, { enabled: false, hidden: true, state: null, label: 'fehlt' }], execute: [true, true, false, false, false], ran: [true, 'eigen', true], seen: [['execute', 'a'], ['execute', 'a'], ['change', 'a'], ['change', null]],
        items: [['A', null, null], 'sep', 'line', ['U', '', [['Neu', true]]]], flat: ['A', 'sep', 'line', 'Neu'], none: [[], 3], page: true, said: ['commands: Kennung ‚a‘ fehlt oder kommt doppelt vor', 'commands: Kennung ‚undefined‘ fehlt oder kommt doppelt vor', 'commands: Kennung ‚undefined‘ fehlt oder kommt doppelt vor', 'commands: unbekanntes Menü ‚fehlt‘', 'commands: unbekannter Befehl ‚fehlt‘'] });
    }, behaviour],
  ],
  counterchecks: {
    rule: { red: ['test'], both: true, file: 'beans/commands/bean.js', from: "if (v.hidden || (!v.enabled && place !== 'menu')) return null;", to: 'if (v.hidden) return null;', steps: ['Derselbe Befehl je Ort (H-7)'] },
    behaviour: { red: ['test', 'compare', 'picture'], file: 'beans/commands/bean.js', from: "if (!v.enabled) it.disabled = true;", to: '', steps: ['Mehr ersetzt Ausgabe', 'Befehl wird unmöglich (S-14)'] },
    structure: { red: ['compare'], file: 'beans/commands/bean.js', from: "element.setAttribute('aria-label', label);", to: '', steps: ['geöffnet'] },
    appearance: { red: ['picture'], file: 'beans/commands/bean.css', from: 'gap: 12px; padding: 4px 16px 12px; }', to: 'gap: 12px; padding: 4px 16px 12px; background: #eef; }', steps: ['geöffnet'] },
  },
};
