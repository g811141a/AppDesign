// Prüfungen der Bean navigationbar (Zentralkern-Architektur 7.2 und 15, APD-149). Aufruf: node tests/bean.mjs navigationbar. Die Fälle S-44 bis S-47 stammen aus tests/katalog.mjs.
// Regeln anderswo geprüft: R-2.1 Rollen und R-2.7 Titel antippen v6/beans/scrollview, R-2.5 gekürzter Titel expansiontooltip, R-2.6 Großanzeige largecontentviewer, Fensterkopf quer sheet, Suchfeld quer searchfield, R-1.13 tests/beans.mjs.
// Umbruch nach dem Doppelpunkt und die graue Zeile .lcount zeichnet die App (R-2.2, tests/pruefseite.mjs).
import { navigationbarHandle } from './handle.mjs';

const behaviour = { dark: false };
const near = (a, b, d = 1) => Math.abs(a - b) <= d;
const toggle = (page, name) => page.locator('#bkProbe').getByRole('button', { name, exact: true }).click();
const scroll = async (t, y) => { await t.page.evaluate(y => AD.scrollview.to(y), y); await t.settle(); };
const redraw = 'bar.element.outerHTML = bar.html(); bar.refresh();';
const apart = l => (!l.leading || l.leading.right <= l.title.left) && (!l.trailing || l.title.right <= l.trailing.left);
// nur iPad bzw. nur iPhone
const iPad = action => async t => { if (!t.phone) await action(t); }, iPhone = action => async t => { if (t.phone) await action(t); };

export default {
  objects: () => ({ navigationbar: bar }),
  steps: [
    ['Ansehen', async t => {
      const h = navigationbarHandle(t.page), l = await h.layout();
      t.is('APD-149/S-45 links Zurück mit dem Namen der Ansicht darunter (iPhone), am iPad neben der Seitenleiste nichts', [await h.title(), await h.buttons()], ['Kopfzeile', [t.phone ? ['AD-Beans'] : [], []]]);
      t.is('R-2.2 Titel in der Leiste, 17 px halbfett', [l.font, l.shown], [['17px', '600'], true]); if (!t.phone) t.ok('Titel in der Mitte', near((l.text.left + l.text.right) / 2, (l.bar.left + l.bar.right) / 2));
      t.ok(`R-2.4 44 px hoch (${l.bar.height})`, near(l.bar.height, 44 + 2 * (t.phone ? 8 : 10), 1)); if (t.phone) t.ok('Zurück rund, 44 px', near(l.round.width, 44) && near(l.round.height, 44));
      t.ok('oben, der Inhalt beginnt darunter, ohne Haarlinie, deckend statt Glas', l.bar.top === 0 && l.content.top >= l.bar.bottom - 1 && !l.line && l.solid && l.filter === 'none');
    }],
    ['Gerollt', async t => { const h = navigationbarHandle(t.page), before = await h.layout(); await scroll(t, 300); const l = await h.layout(); t.is('steht fest, Haarlinie unten', [l.bar, l.line], [before.bar, true]); }],
    ['Haarlinie ab 5 px', async t => { const lines = []; for (const y of [4, 5]) { await scroll(t, y); lines.push((await navigationbarHandle(t.page).layout()).line); } t.is('bei 4 px noch keine', lines, [false, true]); }, behaviour],
    ['Wieder oben', async t => { await scroll(t, 0); t.is('ohne Haarlinie', (await navigationbarHandle(t.page).layout()).line, false); }, behaviour],
    ['Schaltflächen', async t => {
      await toggle(t.page, 'Schaltflächen'); await t.settle(); const h = navigationbarHandle(t.page), l = await h.layout();
      t.is('rechts eine Kapsel, zuletzt Mehr', (await h.buttons())[1], ['Teilen', 'Mehr']); t.ok('am rechten Rand, 16 px', near(l.bar.right - l.trailing.right, 16) && near(l.trailing.height, 44)); t.is('Kapsel statt einzelner Schaltflächen', await t.page.locator('#bar .ad-navigationbar-trailing > .grp').count(), 1);
    }],
    ['Teilen angetippt', async t => { await t.events(); await navigationbarHandle(t.page).tap('Teilen'); await t.settle(); t.is('Befehl läuft einmal', await t.events(), ['nb.share']); }, behaviour],
    ['Mehr-Menü', async t => { await navigationbarHandle(t.page).click('Mehr'); await t.settle(); t.is('APD-149/S-47 ein Menü', await t.page.locator('.menu').allTextContents(), ['Mehr-Menü der Kopfzeile']); }],
    ['Mehr-Menü zu', async t => { await t.page.keyboard.press('Escape'); await t.settle(); t.is('zu', await t.page.locator('.menu').count(), 0); }],
    ['Langer Titel', async t => { await toggle(t.page, 'Langer Titel'); await t.settle(); const l = await navigationbarHandle(t.page).layout(); t.ok('gekürzt, eine Zeile, läuft nicht in die Schaltflächen', l.cut && l.title.height < 30 && apart(l) && l.title.right < l.bar.right); }],
    ['Schloss', async t => { await toggle(t.page, 'Schloss'); await t.settle(); const s = await navigationbarHandle(t.page).symbol(); t.is('APD-149/S-46 vor dem Titel, mit Namen', [s.role, s.name, s.first], ['img', 'Gesperrt', true]); t.ok('so hoch wie die Großbuchstaben', near(s.height, 0.76, 0.03)); }],
    ['Kurzer Titel mit Schloss', async t => { await toggle(t.page, 'Langer Titel'); await t.settle(); const l = await navigationbarHandle(t.page).layout(); t.ok('ganz zu sehen', !l.cut && apart(l)); }],
    ['Suchzeile', async t => { await toggle(t.page, 'Suchzeile'); await t.settle(); const l = await navigationbarHandle(t.page).layout(); t.ok('APD-149/S-47 zweite Zeile über die volle Breite, der Inhalt rückt nach', l.search.top >= l.title.bottom && near(l.search.width, l.bar.width - 32) && l.search.bottom <= l.bar.bottom && l.content.top >= l.bar.bottom - 1); }],
    // R-2.4: alles zusammen im niedrigen Fenster
    ['iPhone quer (R-2.4)', iPhone(async t => {
      await t.resize(812, 402); const l = await navigationbarHandle(t.page).layout();
      t.is('Zurück 32 × 32, antippbar auf 44 × 44, Kapsel 32, ihre Schaltflächen 31', [l.round.width, l.round.height, l.reach, l.trailing.height, l.capsule], [32, 32, ['44px', '44px'], 32, t.browser === 'webkit' ? [31, 31] : [30, 30]]);   // Chromium zeichnet den Rand von 0,5 px hier 1 px breit
      t.ok(`niedrig (${l.bar.height}), Titel fest 17 px`, l.search.top - l.bar.top <= 34 && l.font[0] === '17px');
    })],
    ['iPhone quer, Markierung in der Kapsel', iPhone(async t => { await navigationbarHandle(t.page).click('Mehr'); await t.settle(); t.is('25 × 25', await t.page.locator('#bkNbMore').evaluate(b => { const c = getComputedStyle(b, '::before'); return [b.classList.contains('on'), c.width, c.height]; }), [true, '25px', '25px']); })],
    ['iPhone quer, Menü zu', iPhone(async t => { await t.page.keyboard.press('Escape'); await t.settle(); t.is('zu', await t.page.locator('.menu').count(), 0); })],
    ['iPhone quer, große Schrift', iPhone(async t => { await t.textSize('ax3'); const l = await navigationbarHandle(t.page).layout(); t.is('die Leiste wächst quer nicht', [l.round.height, l.trailing.height, l.font[0]], [32, 32, '17px']); await t.textSize(null); }), behaviour],
    ['Wieder hoch', iPhone(async t => { await t.resize(402, 812); t.ok('44 px', near((await navigationbarHandle(t.page).layout()).round.height, 44)); })],
    ...['ax2', 'ax5'].map(size => [`Schrift ${size}`, async t => { await t.textSize(size); const l = await navigationbarHandle(t.page).layout(); t.ok(`R-1.10 wächst mit, nichts übereinander (${l.font[0]})`, parseFloat(l.font[0]) > 17 && l.trailing.height > 44 && apart(l) && l.trailing.right <= l.bar.right - 15 && (!l.leading || l.leading.left >= 15)); }, behaviour]),
    ['Schrift zurück', async t => { await t.textSize(null); }, behaviour],
    ['Suche beendet', async t => { await t.events(); await navigationbarHandle(t.page).tap('Suche beenden'); await t.settle(); t.is('APD-149/S-47 Suchzeile weg', [(await navigationbarHandle(t.page).layout()).search ?? null, await t.events()], [null, ['Suchzeile aus']]); }],

    ['Ohne Seitenleiste', iPad(async t => { await t.page.locator('#sideHide').click(); await t.settle(); t.is('APD-149/S-45 panel-left', (await navigationbarHandle(t.page).buttons())[0], ['Seitenleiste einblenden']); const l = await navigationbarHandle(t.page).layout(); t.ok('links am Rand, rund, 44 px, Titel weiter in der Mitte', near(l.leading.left, 16) && near(l.round.height, 44) && near((l.text.left + l.text.right) / 2, (l.bar.left + l.bar.right) / 2, 10)); })],
    ['iPad hoch', iPad(async t => { const s = t.page.viewportSize(); await t.resize(s.height, s.width); t.is('APD-149/S-45 nach dem Drehen panel-left', (await navigationbarHandle(t.page).buttons())[0], ['Seitenleiste einblenden']); })],
    ['Schmales Fenster', iPad(async t => { await t.resize(402, 874); t.is('APD-149/S-45 im iPhone-Aufbau Zurück', (await navigationbarHandle(t.page).buttons())[0], ['AD-Beans']); }), behaviour],
    ['Wieder breit', iPad(async t => { await t.resize(1194, 802); t.is('panel-left', (await navigationbarHandle(t.page).buttons())[0], ['Seitenleiste einblenden']); })],
    ['Seitenleiste wieder da', iPad(async t => { await navigationbarHandle(t.page).tap('Seitenleiste einblenden'); await t.settle(); t.is('APD-149/S-45 links nichts, die Seitenleiste steht', [(await navigationbarHandle(t.page).buttons())[0], await t.page.locator('#side').isVisible()], [[], true]); })],
    ['Zurück zur Liste', iPhone(async t => { await navigationbarHandle(t.page).tap('AD-Beans'); await t.settle(); t.is('die Ansicht darunter', await t.page.locator('#side').evaluate(s => s.classList.contains('page') && !s.hidden), true); })],
    ['Wieder zur Kopfzeile', iPhone(async t => { await t.page.locator('#side [data-bean="navigationbar"]').click(); await t.settle(); t.is('Titel und Zurück', [await navigationbarHandle(t.page).title(), (await navigationbarHandle(t.page).buttons())[0]], ['Kopfzeile', ['AD-Beans']]); })],

    // Großer Titel im Inhalt: am iPhone steht er erst klein in der Leiste, wenn er unter ihr verschwindet
    ['Großer Titel', async t => { await t.page.evaluate(() => { const h = document.createElement('h1'); h.className = 'ltitle'; h.textContent = 'Kopfzeile'; document.querySelector('#rolle').prepend(h); bar.refresh(); }); await t.settle(); t.is('klein in der Leiste nur am iPad', (await navigationbarHandle(t.page).layout()).shown, !t.phone); t.ok('34 px fett', await t.page.locator('.ltitle').evaluate(e => getComputedStyle(e).fontSize === '34px' && Number(getComputedStyle(e).fontWeight) >= 700)); }],
    ['Großer Titel hochgeschoben', async t => { await scroll(t, 200); const l = await navigationbarHandle(t.page).layout(); t.is('klein in der Leiste, 17 px halbfett', [l.shown, l.font], [true, ['17px', '600']]); }],
    ['Großer Titel wieder da', async t => { await scroll(t, 0); t.is('klein nur am iPad', (await navigationbarHandle(t.page).layout()).shown, !t.phone); await t.page.evaluate(() => { document.querySelector('.ltitle').remove(); bar.refresh(); }); }, behaviour],

    ['Titel ist Text (S-44)', async t => { await t.page.evaluate(`bar.title = '<b>Fett</b> & Co'; ${redraw}`); t.is('APD-149/S-44 erscheint wörtlich', await t.page.locator('#bar .ad-navigationbar-title').evaluate(e => [e.textContent, e.querySelector('b')]), ['<b>Fett</b> & Co', null]); }, behaviour],
    ['Leerer Titel', async t => { const h = navigationbarHandle(t.page), before = (await h.layout()).bar.height; await t.page.evaluate(`Object.assign(bar, { title: '', titleSymbol: null, trailingItems: [] }); ${redraw}`); await t.settle(); t.is('leere Mitte, Höhe bleibt', [await h.title(), (await h.layout()).bar.height], ['', before]); }],
    ['Zehnmal neu aufgebaut (S-47)', async t => {
      t.is('APD-149/S-47 [angemeldet, Schaltflächen]', await t.page.evaluate(() => { const again = () => { bar.element.outerHTML = bar.html(); bar.refresh(); }, c = AD.createCommands().add({ id: 'x.a', label: 'A', icon: 'share', execute: () => protokoll('x.a') }).add({ id: 'x.b', label: 'B', icon: 'lock', validate: () => ({ enabled: false }) }).add({ id: 'x.c', label: 'C', icon: 'x' }), toolbar = c.toolbar; let n = 0;
        c.toolbar = (...a) => { n++; const off = toolbar.apply(c, a); return () => { n--; off(); }; }; Object.assign(bar, { title: 'Neu', commands: c, trailingItems: [['x.a', 'x.c']] }); for (let i = 0; i < 10; i++) again(); return [n, document.querySelectorAll('#bar [data-command]').length]; }), [1, 2]);
      await t.events(); await navigationbarHandle(t.page).tap('A'); await t.settle(); t.is('wirkt einmal', await t.events(), ['x.a']);
    }, behaviour],
    ['Schnittstelle', async t => {
      t.is('Voreinstellungen, ohne Kopfzeile, trailingItems ohne commands', await t.page.evaluate(() => { const box = document.createElement('main'), b = AD.createNavigationbar(box), error = console.error, said = []; b.refresh(); const first = [b.element, b.title, b.titleSymbol, b.trailingItems, b.backTitle, b.searchfield, b.commands];
        box.innerHTML = b.html(); const same = b.element === box.firstElementChild, name = box.querySelector('#back')?.getAttribute('aria-label') ?? null; console.error = x => said.push(x); b.trailingItems = ['x']; b.refresh(); console.error = error; return { first, same, name, said }; }),
      { first: [null, '', null, [], 'Zurück', null, null], same: true, name: t.phone ? 'Zurück' : null, said: ['navigationbar: trailingItems ohne commands'] });
    }, behaviour],
  ],
  counterchecks: {
    rule: { red: ['test'], both: true, file: 'beans/navigationbar/bean.js', from: "symbol(bean.titleSymbol)}${esc(bean.title ?? '')}", to: "symbol(bean.titleSymbol)}${bean.title ?? ''}", steps: ['Titel ist Text (S-44)'] },
    behaviour: { red: ['test', 'compare', 'picture'], file: 'beans/navigationbar/bean.js', from: 'navApp && !navApp.sidebar.shown()', to: 'navApp && navApp.sidebar.shown()', steps: ['Ansehen', 'Ohne Seitenleiste'], view: 'iPad' },
    early: { red: ['test'], file: 'base/layout.js', from: 'viewport.y > 4', to: 'viewport.y > 3', steps: ['geöffnet', 'Haarlinie ab'] },
    late: { red: ['test', 'compare', 'picture'], file: 'base/layout.js', from: 'viewport.y > 4', to: 'viewport.y > 5', steps: ['geöffnet', 'Haarlinie ab'] },
    unheard: { red: ['test', 'compare', 'picture'], file: 'base/layout.js', from: 'onRoll(updateBar);', to: '', steps: ['geöffnet', 'Gerollt'] },
    structure: { red: ['compare'], file: 'beans/navigationbar/bean.js', from: '<span class="ad-navigationbar-leading">', to: '<span class="ad-navigationbar-leading" title="links">', steps: ['geöffnet'] },
    appearance: { red: ['picture'], file: 'beans/navigationbar/bean.css', from: '.ad-navigationbar-title { font-weight: 600;', to: '.ad-navigationbar-title { color: #060; font-weight: 600;', steps: ['geöffnet'] },
  },
};
