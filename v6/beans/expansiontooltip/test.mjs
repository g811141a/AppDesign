// Prüfungen der Bean expansiontooltip (Zentralkern-Architektur 7.2 und 15, APD-149). Aufruf: node tests/bean.mjs expansiontooltip. Die Fälle L-1 bis L-11 stammen aus tests/ablauf.mjs (checkTitelBlase), Y-42 aus tests/katalog.mjs.
// Anderswo geprüft: R-1.13 tests/beans.mjs. createExpansiontooltip ist nicht öffentlich, darum nur die eine Bean der Seite mit der Voreinstellung von items.
import { expansiontooltipHandle } from './handle.mjs';

const behaviour = { dark: false };
const SHEET = '#dlg .dlg-head h3', BAR = '#bar .ad-navigationbar-title';
const LONG = 'Ein sehr langer Titel, der in keiner Kopfzeile ganz Platz hat, weder am iPhone noch am breiten iPad';
const inSheet = page => expansiontooltipHandle(page, SHEET), inBar = page => expansiontooltipHandle(page, BAR);
const open = async (t, id) => { await t.page.locator(id).click(); await t.settle(); };
const close = async t => { await t.page.locator('#dlgX').click(); await t.settle(); t.is('Fenster zu', await t.page.locator('dialog[open]').count(), 0); };
// lange drücken: settle() wartet auf den Zeitgeber von 0,6 s
const hold = async (t, h) => { await h.down(); await t.settle(); await h.up(); await t.settle(); };
const placed = (t, l, host) => {
  t.ok(`R-2.5 direkt unter der Kopfzeile, ganz im Bild (${JSON.stringify([l.gap, l.left, l.right, l.bottom])})`, l.gap >= 0 && l.gap <= 16 && l.left >= 11.5 && l.right >= 11.5 && l.bottom >= 0);
  t.ok(`APD-101/L-1 ganzer Text in der Schrift des Titels, Pfeil zu seiner Mitte (${l.arrow})`, l.whole && l.font && l.arrow <= 2); t.is('nur zu sehen, im offenen Fenster, fängt nichts ab, keine Textauswahl', [l.hidden, l.host, l.events, l.select], ['true', host, 'none', 'none']);
};

export default {
  objects: () => ({ expansiontooltip: AD.expansiontooltip }),
  steps: [
    ['Fenster mit langem Titel', async t => { await open(t, '#bkExLang'); t.is('gekürzt, noch keine Sprechblase', [await inSheet(t.page).cut(), await inSheet(t.page).current()], [true, null]); }],
    ['Gehalten', async t => { const h = inSheet(t.page); await h.down(); await t.settle(); t.is('APD-136/Y-42 der ganze Titel', [await h.text(), await h.current()], [LONG, LONG]); placed(t, await h.layout(), 'DIALOG'); }],
    ['Losgelassen', async t => { const h = inSheet(t.page); await t.events(); await h.up(); await t.settle(); t.is('bleibt stehen, das Fenster auch', [await h.isOpen(), await t.events(), await t.page.locator('dialog[open]').count()], [true, [`current · ${LONG}`], 1]); }],
    ['Nächster Tipp', async t => { const h = inSheet(t.page); await t.page.locator('#dlgX').click(); await t.settle(); t.is('APD-101/L-8 schließt nur die Sprechblase, auch auf x', [await h.isOpen(), await h.current(), await t.page.locator('dialog[open]').count()], [false, null, 1]); }],
    ['Noch ein Tipp wirkt wieder', close],
    ['Kurz antippen, wandern, rollen (L-6, L-7)', async t => {
      await open(t, '#bkExLang'); const h = inSheet(t.page), scroll = () => t.page.evaluate(() => { document.querySelector('.dlg-body').dispatchEvent(new Event('scroll')); });
      await h.tap(); await t.settle(); t.is('APD-101/L-6 kurz angetippt: nichts', await h.isOpen(), false); await h.down(); await h.move(0, 4); await t.settle(); t.is('4 px sind still', await h.isOpen(), true); await h.up(); await h.tap(); await t.settle();
      await h.down(); await scroll(); await t.settle(); t.is('APD-101/L-7 beim Drücken gerollt: nichts', await h.isOpen(), false); await h.up(); await t.settle();
    }, behaviour],
    ['Der Finger wandert (L-7)', async t => {   // nachgebildet: Mit der Maus zöge es das Fenster
      t.is('APD-101/L-7 über 10 px: nichts', await t.page.locator(SHEET).evaluate(async e => { const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, send = (type, dx) => e.dispatchEvent(new PointerEvent(type, { pointerId: 41, pointerType: 'touch', isPrimary: true, clientX: x + dx, clientY: y, bubbles: true, cancelable: true })); send('pointerdown', 0); send('pointermove', 12); await new Promise(r => setTimeout(r, 750)); const shown = !!AD.expansiontooltip.current; send('pointerup', 12); return shown; }), false);
    }, behaviour],
    ['Rollen, Esc und Drehen schließen (L-9 bis L-11)', async t => {
      const h = inSheet(t.page), size = t.page.viewportSize(); await hold(t, h); t.is('offen', await h.isOpen(), true); await t.page.evaluate(() => { document.querySelector('.dlg-body').dispatchEvent(new Event('scroll')); }); t.is('APD-101/L-9 Rollen', await h.isOpen(), false);
      await hold(t, h); await t.page.keyboard.press('Escape'); await t.settle(); t.is('APD-101/L-10 Esc schließt nur sie', [await h.isOpen(), await t.page.locator('dialog[open]').count()], [false, 1]);
      await hold(t, h); t.is('wieder offen', await h.isOpen(), true); await t.resize(size.height, size.width); t.is('APD-101/L-11 Drehen', await h.isOpen(), false);
    }, behaviour],
    ['Gedreht gehalten', async t => { const h = inSheet(t.page); await hold(t, h); placed(t, await h.layout(), 'DIALOG'); }, behaviour],
    ['Zurückgedreht', async t => { const s = t.page.viewportSize(); await t.resize(s.height, s.width); t.is('zu', await inSheet(t.page).isOpen(), false); await close(t); }, behaviour],
    ['Kurzer Titel', async t => { await open(t, '#bkExKurz'); const h = inSheet(t.page); await hold(t, h); t.is('APD-101/L-5 ganz zu sehen: langes Drücken zeigt nichts', [await h.cut(), await h.isOpen()], [false, false]); }, behaviour],
    ['Kurzer Titel zu', close, behaviour],

    ['Langer Titel in der Kopfzeile', async t => { await t.page.evaluate(title => { bar.title = title; bar.element.outerHTML = bar.html(); bar.refresh(); }, `${LONG}, und auch nicht in der Kopfzeile über die ganze Breite`); const h = inBar(t.page); await hold(t, h); t.is('steht darunter', (await h.text()).startsWith(LONG), true); placed(t, await h.layout(), 'BODY'); }],
    ['Tipp in den Inhalt', async t => { await t.events(); const h = inBar(t.page); await t.page.locator('#bkExKurz').click(); await t.settle(); t.is('APD-101/L-8 löst nichts aus', [await h.isOpen(), await t.page.locator('dialog[open]').count()], [false, 0]); }],
    ['Bei offenem Menü nicht', async t => { await t.page.evaluate(() => { AD.presentation.present('menu', [{ label: 'Punkt', icon: 'info', act() {} }], { sourceItem: document.querySelector('#bkExKurz') }); }); await t.settle(); const h = inBar(t.page); await t.page.locator(BAR).evaluate(async e => { e.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 42, isPrimary: true, bubbles: true })); await new Promise(r => setTimeout(r, 700)); e.dispatchEvent(new PointerEvent('pointerup', { pointerId: 42, isPrimary: true, bubbles: true })); }); t.is('nichts', await h.isOpen(), false); await t.page.keyboard.press('Escape'); await t.settle(); }, behaviour],
    ['Unsichtbarer Titel', async t => {   // iPhone mit großem Titel: Der kleine in der Leiste ist noch ausgeblendet
      if (!t.phone) return; await t.page.evaluate(() => { const h = document.createElement('h1'); h.className = 'ltitle'; h.textContent = 'Groß'; document.querySelector('#rolle').prepend(h); bar.refresh(); }); await t.settle(); const h = inBar(t.page); await hold(t, h); t.is('zeigt nichts', await h.isOpen(), false); await t.page.evaluate(() => { document.querySelector('.ltitle').remove(); bar.refresh(); }); await t.settle();
    }, behaviour],
    ...['ax2', 'ax5'].flatMap(size => [[`Schrift ${size}`, async t => { await t.textSize(size); const h = inBar(t.page); await hold(t, h); const l = await h.layout(); t.ok(`R-1.10 ganz im Bild, wächst mit (${l.width})`, l.left >= 11.5 && l.right >= 11.5 && l.whole && l.font && l.gap >= 0); }, behaviour], [`Schrift ${size} zu`, async t => { await t.page.keyboard.press('Escape'); await t.settle(); }, behaviour]]),
    ['Schrift zurück', async t => { await t.textSize(null); }, behaviour],
  ],
  counterchecks: {
    rule: { red: ['test'], both: true, file: 'beans/expansiontooltip/bean.js', from: 'const truncated = t => t.scrollWidth > t.clientWidth + 1 &&', to: 'const truncated = t =>', steps: ['Kurzer Titel'] },
    behaviour: { red: ['test', 'compare', 'picture'], file: 'beans/expansiontooltip/bean.js', from: "if (bubble.el.isConnected) { hide(); clickLockUntil = performance.now() + 1000; return; }", to: 'if (bubble.el.isConnected) { hide(); return; }', steps: ['Fenster mit langem Titel', 'Gehalten', 'Losgelassen', 'Nächster Tipp'] },
    structure: { red: ['compare'], file: 'beans/expansiontooltip/bean.js', from: "el.className = 'ad-expansiontooltip';", to: "el.className = 'ad-expansiontooltip x';", steps: ['Fenster mit langem Titel', 'Gehalten'] },
    appearance: { red: ['picture'], file: 'beans/expansiontooltip/bean.css', from: 'overflow-wrap: anywhere; color: var(--ink);', to: 'overflow-wrap: anywhere; color: var(--muted);', steps: ['Fenster mit langem Titel', 'Gehalten'] },
  },
};
