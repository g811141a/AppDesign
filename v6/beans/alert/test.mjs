// Prüfungen der Bean alert (Zentralkern-Architektur 7.2 und 15, APD-149). Aufruf: node tests/bean.mjs alert
import { alertHandle } from './handle.mjs';

const behaviour = { dark: false };
// Gewollt anders als alt: ‚Etwas klappt gerade nicht‘ steht in zwei Zeilen. Der Kopf ist dadurch 12 px höher, das Fenster beginnt 6 px weiter oben, das x rückt mit in die Mitte
const TITLE = 'Schritt 2.4, Frage 8 (Nutzer 01.01.2027): Ein langer Titel im Hinweisfenster bricht um, statt mit … zu enden', TWO = ['Langer Titel bricht um'];
const longTitle = [['chromium', 155.28, 87.28, 53.59, 290.39, 328, 323], ['webkit', 154, 86, 53.61, 290.41, 329, 324]].flatMap(([browser, high, text, x, right, phone, pad]) => {
  const size = (path, now, was) => ({ text: `${path}: Lage und Größe [${now}] statt [${was}]`, steps: TWO }), FORM = 'body > dialog#msg > form', HEAD = 'dialog#msg > form > div > div', more = n => Math.round((n + 12) * 100) / 100, mid = Math.round((x + 28) * 100) / 100;
  const style = (top, rest) => `‚--msg-max: ${rest[0]}px; inset: ${top}px auto auto ${rest[1]}px; margin: 0px${rest[2]}‘`, lies = (view, top, left, rest) => [{ ...size('html > body > dialog#msg', [left, top - 6, 360, more(high)], [left, top, 360, high]), view },
    { text: `html > body > dialog#msg: style ${style(top - 6, rest)} statt ${style(top, rest)}`, steps: [...TWO, 'Langer Titel zu'], view }];
  return [size(`html > ${FORM}`, [0, 0, 360, more(high)], [0, 0, 360, high]), size(`${FORM} > div`, [0, 0, 360, 80], [0, 0, 360, 68]), size(`${FORM} > div`, [0, 80, 360, text], [0, 68, 360, text]),
    size(HEAD, [16, 18, x, 44], [16, 12, x, 44]), size(HEAD, [mid, 12, 196.8, 56], [mid, 20, 196.8, 28]), size(HEAD, [right, 40, 53.61, 0], [right, 34, 53.61, 0]), size('form > div > div > h3#msgTitel', [0, 0, 196.8, 56], [0, 0, 196.8, 28]),
    ...lies('iPhone', phone, 21, [780, 21, '']), ...lies('iPad', pad, 417, [770, 417, '; max-width: none; width: 360px'])].map(c => ({ ...c, why: TITLE, browser }));
});
const open = async (t, name) => { await t.events(); await t.page.getByRole('button', { name, exact: true }).click(); await t.settle(); return alertHandle(t.page); };
const closed = async (t, h) => { await t.settle(); t.is('zu, close einmal gemeldet', [await h.isOpen(), await t.events()], [false, ['close']]); };
// ‚Breites Fenster‘ am iPhone steht heute 4 px zu weit rechts (8 px Rand statt 12), Fund in notes/APD-149 0079 Stand 1.3b.md: dort nur alt gleich neu
// Öffnen und Schließen mit x als zwei Schritte, dazwischen Vergleich und Bild
const shown = (name, title, text, more, options) => [
  [name, async t => { const h = await open(t, name), l = await h.layout(); t.is('Titel und Text', [await h.title(), (await h.text()).trim().replace(/\s+/g, ' ')], [title, text]); t.ok('Text mittig (R-3.10)', l.textCentred); if (!t.phone || name !== 'Breites Fenster') t.ok('mittig, 16 px Rand', l.centred && l.margin >= 16); more?.(t, l); }, options],
  [`${name} geschlossen`, async t => { const h = alertHandle(t.page); await h.close(); await closed(t, h); }, options],
];
const NAME = 'Ω Backup Reiselogbuch 2026.11.19 20.41.json';

export default {
  objects: () => ({ alert: AD.alert }),
  steps: [
    ...shown('Kurze Meldung', 'Backup', 'Das Backup wurde gesichert.', (t, l) => t.is('Grundbreite', l.width, 360)),
    ...shown('Langer Dateiname', 'Backup', `Das Backup wurde in Dateien gesichert: ${NAME}`, (t, l) => { if (!t.phone) t.ok(`R-10.8 iPad: Dateiname in einer Zeile, Fenster breiter (${l.lines} Zeilen, ${l.width} px)`, l.lines === 1 && l.width > 360); else t.is('R-10.8 iPhone: Breite bleibt', l.width, 360); }),
    ...shown('Breites Fenster', 'Abgleich', 'Ein breites Fenster für längere Texte, z. B. den Abgleichbericht mit mehreren Absätzen.', (t, l) => t.is('breit', l.width, t.phone ? 378 : 600)),
    ['Mit Schaltfläche', async t => { const h = await open(t, 'Mit Schaltfläche'); t.is('R-4.3 höchstens eine Schaltfläche', await t.page.getByRole('dialog').locator('.ad-alert-button').allTextContents(), ['Abgleichbericht anzeigen']); t.ok('mittig', (await h.layout()).centred); }],
    ['Schaltfläche angetippt', async t => { const h = alertHandle(t.page); await h.action(); await t.settle(); t.is('erst zu, dann die Aktion', [await h.isOpen(), await t.events()], [false, ['close', 'Aktion ‚Abgleichbericht anzeigen‘']]); }],
    ['Esc schließt', async t => { const h = await open(t, 'Kurze Meldung'); await h.escape(); await closed(t, h); }, behaviour],
    ['Ohne Breite nach Dateiname', async t => { await t.page.locator('#bkBreite').click(); const h = await open(t, 'Langer Dateiname'), l = await h.layout(); t.is('fitFileName aus: Grundbreite', l.width, 360); t.ok(`R-10.8 der Dateiname bricht um (${l.lines} Zeilen)`, l.lines > 1); }, behaviour],
    ['Eingeschaltet, während es offen ist', async t => { await t.page.evaluate(() => { AD.alert.fitFileName = true; }); await t.settle(); const l = await alertHandle(t.page).layout(); if (!t.phone) t.is('R-10.8 sofort eine Zeile', l.lines, 1); t.ok('mittig', l.centred); }, behaviour],
    ['Drehen, während es offen ist', async t => { const s = t.page.viewportSize(); await t.resize(s.height, s.width); const l = await alertHandle(t.page).layout(); t.ok('nach dem Drehen mittig im Rand', l.centred && l.margin >= 16); }, behaviour],
    ['Zurückgedreht und zu', async t => { const s = t.page.viewportSize(), h = alertHandle(t.page); await t.resize(s.height, s.width); await h.close(); await closed(t, h); }, behaviour],
    ['Langer Text rollt', async t => { await t.page.evaluate(() => { AD.alert.showModal('Lang', '<p>Absatz</p>'.repeat(60)); }); await t.settle(); const l = await alertHandle(t.page).layout(); t.ok('höchstens so hoch wie der sichtbare Bereich, der Text rollt', l.margin >= 16 && l.scrolls); }, behaviour],
    ['Langer Text zu', async t => { const h = alertHandle(t.page); await t.events(); await h.close(); await closed(t, h); }, behaviour],
    ['Langer Titel bricht um', async t => {
      await t.page.evaluate(() => { AD.alert.showModal('Etwas klappt gerade nicht', 'Derselbe Fehler ist heute dreimal aufgetreten.'); }); await t.settle(); const l = await alertHandle(t.page).layout(); t.is('zwei Zeilen und nichts abgeschnitten, alt eine mit …', [l.titleLines, l.titleCut], t.side === 'alt' ? [1, true] : [2, false]); t.ok('mittig', l.centred);
      // Der Titel wird nur kurz ersetzt, im Vergleich alt gegen neu steht wieder der erste
      if (t.side !== 'alt') { const title = await alertHandle(t.page).titleShape('Donaudampfschifffahrtsgesellschaftskapitän'); t.ok('beide Zeilen etwa gleich lang', title.even); t.is('auch ein sehr langes Wort bricht um', title.cut, false); }
    }, behaviour],
    ['Langer Titel zu', async t => { const h = alertHandle(t.page); await t.events(); await h.close(); await closed(t, h); }, behaviour],
    ['Element statt Text, mit Quelle', async t => {
      await t.page.evaluate(() => { const e = document.createElement('i'), source = document.querySelector('[data-fall="0"]'); e.textContent = '<b>kein HTML</b>'; window.__done = false; AD.alert.showModal('A & <B>', e, { sourceItem: source }).then(() => { window.__done = true; }); }); await t.settle();
      const h = alertHandle(t.page); t.is('Titel als Text, das Element selbst, Quelle getönt, Versprechen offen', [await h.title(), await h.text(), await t.page.locator('[data-fall="0"]').evaluate(e => e.classList.contains('on')), await t.page.evaluate(() => window.__done)], ['A & <B>', '<b>kein HTML</b>', true, false]);
    }],
    ['Zweites wartet', async t => { await t.page.evaluate(() => { AD.alert.showModal('Zweites', 'wartet'); }); await t.settle(); t.is('das offene bleibt', await alertHandle(t.page).title(), 'A & <B>'); }, behaviour],
    ['Zweites kommt nach dem ersten', async t => { const h = alertHandle(t.page); await h.close(); await t.settle(); t.is('jetzt das zweite, Quelle frei, Versprechen erfüllt', [await h.title(), await t.page.locator('[data-fall="0"]').evaluate(e => e.classList.contains('on')), await t.page.evaluate(() => window.__done)], ['Zweites', false, true]); }, behaviour],
    ['Tastatur auf und zu, während sie offen ist', async t => {   // Der sichtbare Bereich wird niedriger, das Fenster der Seite nicht. Nachgesehen wird sofort nach dem Ereignis; zwei weitere Meldungen zeigen die Reihenfolge
      await t.onDevice({}, async page => t.is('R-4.5 im selben Augenblick in der Mitte des sichtbaren Bereichs, eine nach der anderen', await page.evaluate(async () => {
        const real = window.visualViewport, all = [document.querySelector('#msg')], order = []; for (const id of ['ownFirst', 'ownSecond']) { const d = document.createElement('dialog'); d.id = id; document.body.append(d); AD.createAlert(d); d.show(); all.push(d); } AD.alert.showModal('Kurz', 'Text'); await window.__idle();
        for (const d of all) { const box = d.getBoundingClientRect.bind(d); d.getBoundingClientRect = () => { if (order.at(-1) !== d.id) order.push(d.id); return box(); }; } const middle = () => { const r = all[0].getBoundingClientRect(); return Math.round((r.top + r.bottom) / 2); };
        const seen = height => { Object.defineProperty(window, 'visualViewport', { configurable: true, get: () => height ? { height, width: innerWidth, offsetTop: 0, offsetLeft: 0, scale: 1, addEventListener() {}, removeEventListener() {} } : real }); order.length = 0; real.dispatchEvent(new Event('resize')); const placed = [...order]; return [Math.abs(middle() - (height || innerHeight) / 2) <= 1, placed]; };
        return [seen(420), seen(0)];
      }), [[true, ['msg', 'ownFirst', 'ownSecond']], [true, ['msg', 'ownFirst', 'ownSecond']]]));
    }, behaviour],
    ['Alles zu', async t => { const h = alertHandle(t.page); await t.page.evaluate(() => AD.alert.close()); await t.settle(); if (await h.isOpen()) await h.close(); await t.settle(); t.is('kein Fenster mehr offen', [await h.isOpen(), await t.page.evaluate(() => AD.alert.open)], [false, false]); }],
    ...['ax2', 'ax5'].map(size => [`Schrift ${size}`, async t => { await t.textSize(size); await t.page.evaluate(() => { AD.alert.showModal('Backup', 'Das Backup wurde gesichert.', { action: { label: 'Abgleichbericht anzeigen', icon: 'file-text', run() {} } }); }); await t.settle(); const h = alertHandle(t.page), l = await h.layout(); t.ok(`R-1.10 im Rand (${l.width} × ${l.height})`, l.centred && l.margin >= 16); }, behaviour]).flatMap((s, i) => [s, [`${s[0]} zu`, async t => { await alertHandle(t.page).close(); await t.textSize(null); }, behaviour]]),
  ],
  changes: [...longTitle, { picture: 'body', why: `${TITLE}. Der Schatten ändert sich rundum mit`, steps: TWO }],
  counterchecks: {
    unevenTitle: { red: ['test'], file: 'beans/alert/bean.css', from: ' text-wrap: balance;', to: '', steps: ['Langer Titel bricht um'] },
    longWord: { red: ['test'], file: 'beans/alert/bean.css', from: ' overflow-wrap: break-word; text-wrap', to: ' text-wrap', steps: ['Langer Titel bricht um'] },
    cutTitle: { red: ['test', 'compare', 'picture'], file: 'beans/alert/bean.css', from: '.ad-alert .ad-alert-head h3 {', to: '.ad-alert .ad-alert-head h3.none {', steps: ['Langer Titel bricht um'] },
    rule: { red: ['test'], both: true, file: 'beans/alert/bean.js', from: 'if (action) dialog.querySelector(\'[data-act]\').onclick = () => { done(); action.run(); };', to: 'if (action) dialog.querySelector(\'[data-act]\').onclick = () => { action.run(); done(); };', steps: ['Mit Schaltfläche', 'Schaltfläche angetippt'] },
    behaviour: { red: ['test', 'compare', 'picture'], file: 'beans/alert/bean.js', from: 'const n = fitFileName && dialog', to: 'const n = !fitFileName && dialog', steps: ['Langer Dateiname'], view: 'iPad' },
    placed: { red: ['test'], file: 'beans/keyboardlayoutguide/bean.js', from: "viewport.emit('dialogs');", to: '', steps: ['während sie offen'] },
    later: { red: ['test'], file: 'beans/keyboardlayoutguide/bean.js', from: "viewport.emit('dialogs');", to: "queueMicrotask(() => viewport.emit('dialogs'));", steps: ['während sie offen'] },   // nicht sofort
    reversed: { red: ['test'], file: 'beans/alert/bean.js', from: 'alertLayouts.forEach(layout => layout())', to: '[...alertLayouts.values()].reverse().forEach(layout => layout())', steps: ['während sie offen'] },
    wide: { red: ['test', 'compare', 'picture'], file: 'beans/alert/bean.js', from: 'wide: !!content.wide, action: content.action || null }),', to: 'wide: false, action: content.action || null }),', steps: ['Breites Fenster'], view: 'iPad' },   // geht bei der Anmeldung verloren
    action: { red: ['test', 'compare', 'picture'], file: 'beans/alert/bean.js', from: 'wide: !!content.wide, action: content.action || null }),', to: 'wide: !!content.wide, action: null }),', steps: ['Mit Schaltfläche'] },
    structure: { red: ['compare'], file: 'beans/alert/bean.js', from: "dialog.setAttribute('aria-describedby', 'msgText');", to: '', steps: ['Kurze Meldung'] },
    appearance: { red: ['picture'], file: 'beans/alert/bean.css', from: '.ad-alert .ad-alert-message { text-align: center;', to: '.ad-alert .ad-alert-message { color: #060; text-align: center;', steps: ['Kurze Meldung'] },
    name: { red: ['accessibility'], both: true, file: 'beans/alert/bean.js', from: 'data-x aria-label="Schließen"', to: 'data-x', steps: ['Mit Schaltfläche'] },   // Schaltfläche ohne Namen
  },
};
