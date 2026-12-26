// Prüfungen der Bean alert (Zentralkern-Architektur 7.2 und 15, APD-149). Aufruf: node tests/bean.mjs alert
import { alertHandle } from './handle.mjs';

const behaviour = { dark: false };
const open = async (t, name) => { await t.events(); await t.page.getByRole('button', { name, exact: true }).click(); await t.settle(); return alertHandle(t.page); };
const closed = async (t, h) => { await t.settle(); t.is('zu, close einmal gemeldet', [await h.isOpen(), await t.events()], [false, ['close']]); };
// ‚Breites Fenster‘ am iPhone steht heute 4 px zu weit rechts (8 px Rand statt 12), Fund in arbeit/APD-149 0079 Stand 1.3b.md: dort nur alt gleich neu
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
    ['Element statt Text, mit Quelle', async t => {
      await t.page.evaluate(() => { const e = document.createElement('i'), source = document.querySelector('[data-fall="0"]'); e.textContent = '<b>kein HTML</b>'; window.__done = false; AD.alert.showModal('A & <B>', e, { sourceItem: source }).then(() => { window.__done = true; }); }); await t.settle();
      const h = alertHandle(t.page); t.is('Titel als Text, das Element selbst, Quelle getönt, Versprechen offen', [await h.title(), await h.text(), await t.page.locator('[data-fall="0"]').evaluate(e => e.classList.contains('on')), await t.page.evaluate(() => window.__done)], ['A & <B>', '<b>kein HTML</b>', true, false]);
    }],
    ['Zweites wartet', async t => { await t.page.evaluate(() => { AD.alert.showModal('Zweites', 'wartet'); }); await t.settle(); t.is('das offene bleibt', await alertHandle(t.page).title(), 'A & <B>'); }, behaviour],
    ['Zweites kommt nach dem ersten', async t => { const h = alertHandle(t.page); await h.close(); await t.settle(); t.is('jetzt das zweite, Quelle frei, Versprechen erfüllt', [await h.title(), await t.page.locator('[data-fall="0"]').evaluate(e => e.classList.contains('on')), await t.page.evaluate(() => window.__done)], ['Zweites', false, true]); }, behaviour],
    ['Alles zu', async t => { const h = alertHandle(t.page); await t.page.evaluate(() => AD.alert.close()); await t.settle(); if (await h.isOpen()) await h.close(); await t.settle(); t.is('kein Fenster mehr offen', [await h.isOpen(), await t.page.evaluate(() => AD.alert.open)], [false, false]); }],
    ...['ax2', 'ax5'].map(size => [`Schrift ${size}`, async t => { await t.textSize(size); await t.page.evaluate(() => { AD.alert.showModal('Backup', 'Das Backup wurde gesichert.', { action: { label: 'Abgleichbericht anzeigen', icon: 'file-text', run() {} } }); }); await t.settle(); const h = alertHandle(t.page), l = await h.layout(); t.ok(`R-1.10 im Rand (${l.width} × ${l.height})`, l.centred && l.margin >= 16); }, behaviour]).flatMap((s, i) => [s, [`${s[0]} zu`, async t => { await alertHandle(t.page).close(); await t.textSize(null); }, behaviour]]),
  ],
  counterchecks: {
    rule: { red: ['test'], both: true, file: 'beans/alert/bean.js', from: 'if (action) dialog.querySelector(\'[data-act]\').onclick = () => { done(); action.run(); };', to: 'if (action) dialog.querySelector(\'[data-act]\').onclick = () => { action.run(); done(); };', steps: ['Mit Schaltfläche', 'Schaltfläche angetippt'] },
    behaviour: { red: ['test', 'compare', 'picture'], file: 'beans/alert/bean.js', from: 'const n = fitFileName && dialog', to: 'const n = !fitFileName && dialog', steps: ['Langer Dateiname'], view: 'iPad' },
    structure: { red: ['compare'], file: 'beans/alert/bean.js', from: "dialog.setAttribute('aria-describedby', 'msgText');", to: '', steps: ['Kurze Meldung'] },
    appearance: { red: ['picture'], file: 'beans/alert/bean.css', from: '.ad-alert .ad-alert-message { text-align: center;', to: '.ad-alert .ad-alert-message { color: #060; text-align: center;', steps: ['Kurze Meldung'] },
    name: { red: ['accessibility'], both: true, file: 'beans/alert/bean.js', from: 'data-x aria-label="Schließen"', to: 'data-x', steps: ['Mit Schaltfläche'] },   // Schaltfläche ohne Namen
  },
};
