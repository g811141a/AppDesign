// Prüfungen der Bean splitview (Zentralkern-Architektur 7.2 und 15, APD-149). Aufruf: node tests/bean.mjs splitview. Die Fälle S-57 und S-58 stammen aus tests/katalog.mjs, F-1 bis F-21 (APD-61) aus checkNavigation in tests/ablauf.mjs.
// Der Katalog selbst ist das Beispiel: #side ist die Liste, #app der Inhalt. Anderswo geprüft: Kopf, Kacheln und Fuß der Liste sidebarlist (R-7.1), ihre Lage scrollanchor, oberster Eintrag nach dem Drehen scrollview (R-8.1), panel-left und Zurück navigationbar,
// Wischen auf einer Kachel swipeactions, offene Tastatur keyboardlayoutguide (--vv-top), Aufzeichnung der Gesten measure (F-22), blauer Eintrag nach ‚Zurück‘ ReiseLogBuch/tests/ablauf-navigation.mjs (der Katalog zeigt am iPhone keinen), R-1.1 tests/hig.mjs, R-1.13 tests/beans.mjs.
// Nur am Gerät: Wischgefühl, Rand mit dem Daumen, versehentliches Zurück, VoiceOver, Verlauf von Safari am linken Rand.
import { splitviewHandle } from './handle.mjs';

const behaviour = { dark: false };
const near = (a, b, d = 1) => Math.abs(a - b) <= d;
const iPad = action => async t => { if (!t.phone) await action(t, splitviewHandle(t.page)); }, iPhone = action => async t => { if (t.phone) await action(t, splitviewHandle(t.page)); };
const INTRO = '.bk-kopf p', ROW = '#side [data-bean="splitview"]', TOGGLE = '#bar [data-side-toggle]';
const OPEN = { collapsed: true, top: 'secondary', mode: 'twoBesideSecondary', opened: true, list: false, content: true }, LIST = { ...OPEN, top: 'primary', list: true, content: false };
const BESIDE = { collapsed: false, top: 'secondary', mode: 'twoBesideSecondary', opened: true, list: true, content: true }, ALONE = { ...BESIDE, mode: 'secondaryOnly', list: false };
// iPad ohne Seitenleiste
const alone = async (t, h) => { if ((await h.state()).list) { await t.page.evaluate(() => AD.splitview.hide('primary')); await t.settle(); } await t.events(); };
const focused = page => page.evaluate(() => { const e = document.activeElement; return e.closest('#side') ? `Liste: ${e.tagName}` : e.closest('.ad-navigationbar') ? 'Kopfzeile' : e.tagName; });
const SPRING = { duration: 500, spring: true, easing: 'linear(0 0%,', moved: ['opacity', 'transform'] }, OUT = { duration: 250, spring: false, easing: 'ease-in-out', moved: ['opacity', 'transform'] };
const timing = m => m && { duration: m.duration, spring: m.spring, moved: m.moved }, like = ({ duration, spring, moved }) => ({ duration, spring, moved });

// Eigene Stücke im Inhalt: seitlich rollende Fläche, Feld, Auswahl-Kapsel, wischfreie Fläche und lange Liste
const extra = () => {
  const box = document.createElement('div'); box.id = 'ownBox';
  box.innerHTML = `<div id="ownWide" style="overflow-x:auto;margin:0 -16px"><div style="width:2000px;height:44px">seitlich rollend</div></div><input id="ownField" aria-label="Feld" value="Text">${AD.segmentedcontrol.html(['Eins', 'Zwei'].map(x => `<button type="button" data-value="${x}">${x}</button>`).join(''), { id: 'ownStrip' })}<div id="ownGesture" data-eigene-geste style="height:44px">eigene Geste</div>`;
  document.querySelector('.bk-kopf').after(box);
};
// Wo der Finger beginnt und wohin er zieht; true: die Seite folgt. Danach steht alles wie vorher
// Nach dem Ziehen ein Bild abwarten: Die Liste erscheint, ihr scroll-Ereignis kommt erst im nächsten. Ist sie bis dahin wieder ausgeblendet, vergisst scrollanchor ihre Lage (alter Fehler, Stand Gruppe C)
const starts = async (t, h, cases) => { const out = {}; for (const [name, target, [dx, dy], options = {}] of cases) { await t.page.evaluate(s => document.querySelector(s).scrollIntoView({ block: 'center' }), target); await t.idle(); out[name] = await h.drag(await h.pointIn(target, options), dx, dy, options); await t.idle(); await h.cancel(); await t.page.evaluate(() => document.getAnimations().forEach(a => { if (a.id === 'nav') a.finish(); })); await t.settle(); } return out; };
const CASES = [
  ['nach rechts', INTRO, [60, 0]], ['leicht schräg', INTRO, [60, 40]], ['nach links', INTRO, [-60, 0]], ['senkrecht', INTRO, [4, 60]], ['zu schräg', INTRO, [60, 55]], ['unter 10 px', INTRO, [9, 0]], ['erst gehalten', INTRO, [60, 0], { hold: 560 }],
  ['Schaltfläche', '#bkSv', [60, 0]], ['Feld', '#ownField', [60, 0]], ['Auswahl-Kapsel', '#ownStrip', [60, 0]], ['eigene Geste', '#ownGesture', [60, 0]],
];
const FOLLOWS = { 'nach rechts': true, 'leicht schräg': true, 'nach links': false, senkrecht: false, 'zu schräg': false, 'unter 10 px': false, 'erst gehalten': false, Schaltfläche: false, Feld: false, 'Auswahl-Kapsel': false, 'eigene Geste': false };
// Vorrang (R-7.5), gleich im iPhone-Aufbau und am iPad ohne Seitenleiste
const priority = async (t, h) => {
  await t.page.evaluate(extra); await t.settle(); await t.events(); const before = await h.state();
  t.is('APD-61/F-7, F-9, F-17 was folgt', await starts(t, h, CASES), FOLLOWS);
  const edge = await t.page.locator('#ownWide').evaluate(e => e.getBoundingClientRect().left);   // am iPhone beginnt die Fläche am Rand der Seite
  t.is('APD-61/F-8, APD-155 seitlich rollend: nur in den 24 px am linken Rand', await starts(t, h, [['innen', '#ownWide', [60, 0], { x: Math.max(edge, 0) + 60 }], ['Rand', '#ownWide', [60, 0], { x: 20 }], ['daneben', '#ownWide', [60, 0], { x: 26 }]]), { innen: false, Rand: true, daneben: false });
  t.is('nichts gemeldet, alles wie vorher', [await t.events(), await h.state()], [[], before]);
  await t.page.evaluate(() => AD.presentation.present('menu', [{ label: 'Punkt', act() {} }], { sourceItem: document.querySelector('#bkSv') })); await t.settle(); t.is('APD-61/F-15 offenes Menü', await h.drag(await h.pointIn(INTRO), 60), false); await h.cancel(); await t.page.keyboard.press('Escape'); await t.settle();
  await t.page.evaluate(() => { AD.presentation.present('sheet', `<form method="dialog">${AD.dlgHead('Fenster')}<div class="dlg-body">Inhalt</div></form>`, {}); }); await t.settle(); t.is('offenes Fenster', await t.page.evaluate(() => { const e = document.querySelector('.bk-kopf p'); for (const [type, x] of [['pointerdown', 100], ['pointermove', 160]]) e.dispatchEvent(new PointerEvent(type, { pointerId: 48, isPrimary: true, clientX: x, clientY: 300, bubbles: true })); return document.documentElement.classList.contains('nav-zieht'); }), false);
  await t.page.locator('#dlgX').click(); await t.settle();
  t.is('Wischen tippt nie an, auch 38 px weg und zurück; stillhalten schon (APD-108/W-B)', [await h.clickAfter('#ownStrip button', 40), await h.clickAfter('#ownStrip button', 38, 6), await h.clickAfter('#ownStrip button', 6)], [false, false, true]);
  t.is('je Bild nur transform und opacity; senkrecht rollt der Browser', await t.page.evaluate(() => ['#app', '#app > .rolle'].map(s => getComputedStyle(document.querySelector(s)).touchAction)), ['pan-y pinch-zoom', 'pan-y pinch-zoom']);
  await t.page.evaluate(() => { document.querySelector('#ownBox').remove(); AD.scrollview.to(0); }); await t.settle();
};
// Langes Drücken auf einem eigenen Element, solange und nachdem die Seite dem Finger folgt (R-3.5, APD-61). allowableMovement ist groß, sonst bräche schon der Weg des Fingers es ab
const pressed = async (t, h, second = false) => {
  await t.page.evaluate(() => {
    const e = document.createElement('div'); e.id = 'ownPress'; e.textContent = 'lange drücken'; e.style.cssText = 'height:60px'; document.querySelector('.bk-kopf').after(e); window.ownPresses = 0; window.ownLifted = false;
    AD.createLongpress(e, { minimumPressDuration: 120, allowableMovement: 1000, liftDelay: 40 }).on('longpress', () => { ownPresses++; }); new MutationObserver(() => { if (e.classList.contains('lifted')) ownLifted = true; }).observe(e, { attributes: true });
  });
  await t.settle(); const seen = () => t.page.evaluate(() => { const r = [ownPresses, ownLifted]; ownPresses = 0; ownLifted = false; return r; }), { width, height } = t.page.viewportSize(), out = {};
  const ends = {
    'zweiter Finger': async () => { await t.page.evaluate(() => { for (const type of ['pointerdown', 'pointerup']) document.body.dispatchEvent(new PointerEvent(type, { pointerId: 48, isPrimary: false, bubbles: true, cancelable: true })); }); await t.settle(); await h.cancel(); },
    losgelassen: () => h.release(), abgebrochen: () => h.cancel(), gedreht: async () => { await t.resize(height, width); await h.cancel(); await t.resize(width, height); },
  };
  // Der zweite Finger auf einer eigenen Seite: Am alten Stand bleibt danach die halb gezogene Seite stehen, und das Aufräumen meldet dort mehr als am neuen
  for (const name of Object.keys(ends)) if ((name === 'zweiter Finger') !== second) delete ends[name];
  for (const [name, end] of Object.entries(ends)) {
    const follows = await h.drag(await h.pointIn('#ownPress'), 60); await t.settle(); const during = await seen(); await end(); await t.settle(); await seen();
    await h.drag(await h.pointIn('#ownPress'), 0); await t.settle(); out[name] = [follows, during, await seen()]; await h.release(); await t.settle();
    // Alter Fehler (Stand 2.2 Teil B), in v6 behoben: Nach dem zweiten Finger blieb die Seite halb gezogen stehen. Hier räumt am alten Stand die nächste Bewegung auf
    if (name === 'zweiter Finger') { if (t.phone) { await h.drag(await h.pointIn('#ownPress'), 60); await h.cancel(); } else await t.page.evaluate(() => AD.splitview.hide('primary')); await t.settle(); }
  }
  t.is('[folgt, dabei gedrückt und angehoben, danach]', out, Object.fromEntries(Object.keys(ends).map(n => [n, [true, [0, false], [1, true]]]))); await t.page.evaluate(() => document.querySelector('#ownPress').remove()); await t.settle(); await t.events();
  if (!second) await t.onDevice({}, async page => {
    const settle = async () => { await page.waitForFunction(() => !document.documentElement.classList.contains('nav-faehrt')); await page.evaluate(() => window.__idle()); }, events = async () => []; if (!t.phone) { await page.evaluate(() => AD.splitview.hide('primary')); await settle(); }
    await pressed({ ...t, page, settle, events }, splitviewHandle(page), true);
  });
};
// Ein zweiter Finger bricht das Ziehen ab wie pointercancel, ebenso ein neuer Finger, wenn das Ende des ersten nie ankam. Der alte Stand ließ die Seite stehen, deshalb nur am neuen und auf einer eigenen Seite
const secondFinger = async t => {
  if (t.side === 'neu') await t.onDevice({}, async page => {
    const h = splitviewHandle(page), idle = () => page.evaluate(() => window.__idle()), still = async () => { await page.waitForFunction(() => !/nav-(schiebt|seite|faehrt)/.test(document.documentElement.className)); await idle(); }, x = async () => Math.round((await h.layout()).appMoved.x), out = {};
    if (!t.phone) { await page.evaluate(() => AD.splitview.hide('primary')); await still(); } const before = await h.state(), from = await h.pointIn(INTRO); await page.evaluate(() => window.__events.splice(0));
    for (const [name, primary, where] of [['zweiter Finger im Inhalt', false, INTRO], ['zweiter Finger daneben', false, 'body'], ['das Ende des ersten kam nie an', true, INTRO]]) {
      const follows = await h.drag(from, 160), pulled = await x(); await page.evaluate(([where, isPrimary]) => { const e = document.querySelector(where), o = { pointerId: 49, pointerType: 'touch', isPrimary, clientX: 200, clientY: 300, bubbles: true, cancelable: true }; for (const type of ['pointerdown', 'pointerup']) e.dispatchEvent(new PointerEvent(type, o)); }, [where, primary]);
      const back = await page.evaluate(() => !document.documentElement.classList.contains('nav-zieht')); await still(); const after = await x(); await page.evaluate(() => { const f = window.__finger; f.on.dispatchEvent(new PointerEvent('pointermove', { pointerId: 47, isPrimary: true, clientX: f.x + 220, clientY: f.y, buttons: 1, bubbles: true, cancelable: true })); }); await idle();
      out[name] = [follows, pulled > 100, back, after, await x(), (await h.state()).mode === before.mode && (await h.state()).top === before.top]; await h.cancel(); await idle(); const again = await h.drag(from, 160); await h.cancel(); await still(); out[name].push(again);
    }
    t.is('[folgt, ist weit gezogen, sofort abgebrochen, Lage danach, der erste zieht nicht weiter, Zustand wie vorher, nächster Zug folgt]', out, Object.fromEntries(Object.keys(out).map(n => [n, [true, true, true, 0, 0, true, true]]))); t.is('nichts gemeldet', (await page.evaluate(() => window.__events.splice(0))).filter(e => /^will/.test(e)), []);
  });
};
// Wo gewischt werden kann (html.wischt, daran hängt touch-action), bestimmt jeder Aufbau der Seite neu, hier ausgelöst über fastScroll
const updated = t => t.page.evaluate(() => { const c = document.documentElement.classList, r = [c.contains('wischt')]; c.remove('wischt'); r.push(c.contains('wischt')); AD.scrollview.fastScroll = AD.scrollview.fastScroll; r.push(c.contains('wischt')); c.add('wischt'); return r; });
// Neu geladen (R-7.2)
const reloaded = t => t.onDevice({}, async page => { await page.reload(); await page.waitForFunction(() => window.__katalog); return page.evaluate(() => { const s = AD.splitview; return { top: s.topColumn, opened: s.opened, list: !side.hidden, page: side.classList.contains('page'), atTop: document.querySelector('#side .side-list').scrollTop === 0, blue: [...document.querySelectorAll('#side .current')].map(e => { const l = document.querySelector('#side .side-list').getBoundingClientRect(), r = e.getBoundingClientRect(); return [e.dataset.id, r.top >= l.top && r.bottom <= l.bottom]; }), content: Boolean(document.querySelector('#app > .rolle')) }; }); });
// Eigene lange Seite, damit zu sehen ist, welcher Eintrag oben steht (data-keep nennt ihn). Über allem: Das Protokoll wächst mit jedem Ereignis und schöbe die Zeilen sonst in WebKit weiter
const rows = () => { document.querySelector('#rolle').insertAdjacentHTML('afterbegin', `<div class="ilist" id="ownRows">${Array.from({ length: 40 }, (_, n) => `<div class="irow" data-keep="${n}"><span class="t">Zeile ${n}<br>zweite Zeile</span></div>`).join('')}</div>`); };

export default {
  objects: () => ({ splitview: AD.splitview }),
  steps: [
    ['iPhone: Eintrag offen', iPhone(async (t, h) => { await t.settle(); t.is('APD-149/S-57', await h.state(), OPEN); })],
    ['iPhone: halb gezogen', iPhone(async (t, h) => {
      const start = await h.pointIn(INTRO); t.is('folgt dem Finger', await h.drag(start, 160), true); await t.settle(); const l = await h.layout(), w = t.page.viewportSize().width;
      t.is('APD-61/F-4 der Inhalt so weit wie der Finger', l.appMoved, { x: 160, opacity: 1 }); t.ok(`die Liste ist darunter zu sehen, ein Drittel nach links, leicht dunkel (${l.sideMoved.x}, ${l.veil})`, l.page && near(l.sideMoved.x, -0.3 * (w - 160)) && near(l.veil, 0.1 * (1 - 160 / w), 0.005)); t.is('noch nichts gemeldet', await t.events(), []);
    })],
    ['iPhone: zurückgefedert', iPhone(async (t, h) => { await h.release(); await t.settle(); t.is('APD-61/F-4, APD-149/S-58 abgebrochen meldet nichts', [await h.state(), await t.events()], [OPEN, []]); t.is('Lage wie vorher', (await h.layout()).appMoved, { x: 0, opacity: 1 }); })],
    ['iPhone: zurückgewischt', iPhone(async (t, h) => { await h.drag(await h.pointIn(INTRO), 230); await h.release(); await t.settle(); t.is('APD-61/F-3, APD-149/S-58 über die halbe Breite, je einmal gemeldet', [await h.state(), await t.events()], [LIST, ['willHide secondary', 'willShow primary']]); t.is('R-1.8 Fokus im Kopf der Liste', await focused(t.page), 'Liste: H2'); })],
    ['iPhone: geöffnet', iPhone(async (t, h) => { const m = await h.motion(`() => document.querySelector('${ROW}').click()`); await t.settle(); t.is('APD-61/F-1 schiebt sich mit der Feder herein, nur transform und opacity', timing(m), like(SPRING)); t.is('APD-149/S-58 je einmal gemeldet', [await h.state(), await t.events()], [OPEN, ['willHide primary', 'willShow secondary']]); t.is('R-1.8 Fokus auf der Kopfzeile', await focused(t.page), 'Kopfzeile'); })],
    ['iPhone: Zurück', iPhone(async (t, h) => { const m = await h.motion(`() => document.querySelector('#back').click()`); await t.settle(); t.is('APD-61/F-2 schiebt sich in 0,25 s hinaus', timing(m), like(OUT)); t.is('APD-149/S-58 je einmal gemeldet', [await h.state(), await t.events()], [LIST, ['willHide secondary', 'willShow primary']]); }), behaviour],
    ['iPhone: Rollstand der Liste', iPhone(async (t, h) => {
      const list = t.page.locator('#side .side-list'); await list.evaluate(l => { l.scrollTop = 600; }); await t.settle(); await t.page.evaluate(s => document.querySelector(s).click(), ROW); await t.settle(); await h.flick(await h.pointIn(INTRO), 90); await t.settle(); t.is('APD-61/F-5 kurz und schnell reicht', await h.state(), LIST); t.is('APD-61/F-2 die Liste steht, wo sie stand', await list.evaluate(l => l.scrollTop), 600);
      await t.page.evaluate(s => document.querySelector(s).click(), ROW); await t.settle(); await t.page.keyboard.press('Escape'); await t.settle(); t.is('APD-61/F-20 Escape (VoiceOver ‚Zurück‘)', await h.state(), LIST); await t.page.evaluate(s => document.querySelector(s).click(), ROW); await t.settle(); await t.events();
    }), behaviour],
    ['iPhone: Vorrang', iPhone(priority), behaviour],
    ['iPhone: Wischen und langes Drücken', iPhone(pressed), behaviour],
    ['iPhone: Zweiter Finger bricht ab (Schritt 2.5)', iPhone(secondFinger), behaviour],
    ['iPhone: Wischbar nach jedem Aufbau', iPhone(async t => { t.is('sofort, nicht erst im nächsten Bild', await updated(t), [true, false, true]); }), behaviour],
    ['iPhone: gedreht beim Ziehen', iPhone(async (t, h) => { await t.events(); await h.drag(await h.pointIn(INTRO), 160); await t.settle(); await t.resize(812, 402); t.is('APD-61/F-14 Zustand wie vorher', [await h.state(), await t.events(), (await h.layout()).appMoved.x], [OPEN, [], 0]); await h.cancel(); await t.resize(402, 812); t.is('auch zurück', await h.state(), OPEN); }), behaviour],
    ['iPhone: Bewegung reduzieren', iPhone(async (t, h) => {
      await t.page.emulateMedia({ reducedMotion: 'reduce' }); await h.drag(await h.pointIn(INTRO), 160); await t.settle(); const l = await h.layout(); t.ok(`APD-61/F-19 überblendet statt geschoben (${l.appMoved.opacity})`, l.appMoved.x === 0 && l.sideMoved.x === 0 && near(l.appMoved.opacity, 1 - 160 / t.page.viewportSize().width, 0.01) && l.veil === 0);
    })],
    ['iPhone: Bewegung wieder normal', iPhone(async (t, h) => { await h.release(); await t.settle(); const m = await h.motion(`() => document.querySelector('#back').click()`); await t.settle(); t.is('0,2 s', [m.duration, await h.state()], [200, LIST]); await t.page.emulateMedia({ reducedMotion: null }); await t.page.evaluate(s => document.querySelector(s).click(), ROW); await t.settle(); t.is('wieder offen', await h.state(), OPEN); })],
    ['iPhone: neu geladen', iPhone(async t => { t.is('R-7.2 Startliste ganz oben, nichts blau', await reloaded(t), { top: 'primary', opened: false, list: true, page: true, atTop: true, blue: [], content: false }); }), behaviour],
    ['iPhone: quer', iPhone(async (t, h) => { await t.resize(812, 402); t.is('R-8.1 derselbe Eintrag', await h.state(), OPEN); await t.page.locator('#back').click(); await t.settle(); const l = await h.layout(); t.is('Startliste über die ganze Seite', [l.page, l.side.left, l.side.right, l.radius, l.shadow], [true, 0, 812, '0px', false]); })],
    ['iPhone: wieder hoch', iPhone(async (t, h) => { await t.resize(402, 812); t.is('R-8.1 weiter die Liste', await h.state(), LIST); })],
    ['iPhone: breites Fenster', iPhone(async (t, h) => { await t.events(); await t.resize(900, 812); t.is('iPad-Aufbau mit beiden Spalten', [await h.state(), (await t.events())[0]], [{ ...BESIDE, top: 'primary' }, 'collapse false']); }), behaviour],
    ['iPhone: wieder schmal', iPhone(async (t, h) => { await t.resize(402, 812); t.is('wieder eine Spalte', (await h.state()).collapsed, true); if ((await h.state()).list) { await t.page.evaluate(s => document.querySelector(s).click(), ROW); await t.settle(); } t.is('Eintrag offen', await h.state(), OPEN); }), behaviour],

    ['iPad: Seitenleiste daneben', iPad(async (t, h) => {
      const l = await h.layout(), v = t.page.viewportSize(); t.is('APD-149/S-57', await h.state(), BESIDE); t.is('schwebt: 10 px oben und links, 4 px unten, Radius 22 px, Schatten', [l.side.left, l.side.top, v.height - l.side.bottom, l.radius, l.shadow], [10, 10, 4, '22px', true]);
      t.ok(`340 bis 420 px breit (${l.side.width})`, l.side.width >= 340 && l.side.width <= 420); t.ok('APD-149/S-57 primaryColumnWidth ist ihre Breite', near(l.width, l.side.width, 0.5)); t.ok('fest daneben, nicht darüber', near(l.content.left, l.side.right + 4) && l.content.right === v.width);
    })],
    ['iPad: nach links gewischt', iPad(async (t, h) => { t.is('blendet nie aus, auch nach rechts folgt nichts', [await h.drag(await h.pointIn(INTRO), -200), (await h.cancel(), await h.drag(await h.pointIn(INTRO), 200))], [false, false]); await h.cancel(); await t.settle(); t.is('steht', [await h.state(), await t.events()], [BESIDE, []]); }), behaviour],
    ['iPad: ausgeblendet', iPad(async (t, h) => { const m = await h.motion(`() => document.querySelector('#bkSv').click()`); await t.settle(); t.is('gleitet in 0,25 s hinaus', timing(m), like(OUT)); const l = await h.layout(); t.is('APD-149/S-57', [await h.state(), await t.events(), l.content.left], [ALONE, ['willHide primary'], 0]); t.ok('primaryColumnWidth bleibt', l.width >= 340); })],
    ['iPad: halb hereingezogen', iPad(async (t, h) => { t.is('folgt dem Finger', await h.drag(await h.pointIn(INTRO), 160), true); await t.settle(); const l = await h.layout(), w = l.side.width + 20; t.ok(`APD-68 der Inhalt rückt mit (${l.sideMoved.x}, ${l.appMoved.x})`, near(l.sideMoved.x, 160 - w, 1) && near(l.content.width, 1194) && near(l.appMoved.x, 160 / w * (w - 6), 1)); t.is('keine Abdunkelung, nichts gemeldet', [l.veil, await t.events()], [null, []]); })],
    ['iPad: zurückgefedert', iPad(async (t, h) => { await h.release(); await t.settle(); t.is('nichts gemeldet', [await h.state(), await t.events()], [ALONE, []]); })],
    ['iPad: hereingewischt', iPad(async (t, h) => { await h.drag(await h.pointIn(INTRO), 300); await h.release(); await t.settle(); t.is('rastet ein, einmal gemeldet', [await h.state(), await t.events()], [BESIDE, ['willShow primary']]); const l = await h.layout(); t.ok('der Inhalt ist schmaler', near(l.content.left, l.side.right + 4) && l.content.right === 1194); })],
    ['iPad: schnell hereingewischt', iPad(async (t, h) => { await t.page.evaluate(() => AD.splitview.toggle()); await t.settle(); await h.flick(await h.pointIn(INTRO), 90); await t.settle(); t.is('kurz und schnell reicht', await h.state(), BESIDE); await t.events(); }), behaviour],
    ['iPad: oberster Eintrag', iPad(async (t, h) => {
      await t.page.evaluate(rows); await t.settle(); await t.page.evaluate(() => AD.scrollview.to(document.querySelector('[data-keep="12"]').getBoundingClientRect().top - document.querySelector('#bar').getBoundingClientRect().bottom + AD.scrollview.y)); await t.settle(); const top = await h.topRow(); t.is('R-8.1 vorher', top, '12');
      await t.page.evaluate(() => AD.splitview.hide('primary')); await t.page.evaluate(() => document.getAnimations().forEach(a => { if (a.id === 'nav') a.pause(); })); t.is('beim Ausblenden bleibt er', await h.topRow(), top); await t.page.evaluate(() => document.getAnimations().forEach(a => { if (a.id === 'nav') a.finish(); })); await t.settle(); await t.events(); await t.page.evaluate(() => document.querySelector('#ownRows')?.remove());
    }), behaviour],
    ['iPad: Vorrang', iPad(async (t, h) => { await t.page.evaluate(() => AD.scrollview.to(0)); await t.settle(); await priority(t, h); }), behaviour],
    ['iPad: Zweiter Finger bricht ab (Schritt 2.5)', iPad(secondFinger), behaviour],
    ['iPad: Wischen und langes Drücken', iPad(async (t, h) => { await alone(t, h); await pressed(t, h); }), behaviour],
    ['iPad: Wischbar nach jedem Aufbau', iPad(async t => { t.is('sofort, nicht erst im nächsten Bild', await updated(t), [true, false, true]); }), behaviour],
    ['iPad: gedreht beim Ziehen', iPad(async (t, h) => { const s = t.page.viewportSize(); await alone(t, h); await h.drag(await h.pointIn(INTRO), 160); await t.settle(); await t.resize(s.height, s.width); t.is('APD-61/F-14 Zustand wie vorher', [await h.state(), await t.events()], [ALONE, []]); await h.cancel(); await t.settle(); })],
    ['iPad hoch: eingeblendet', iPad(async (t, h) => { const m = await h.motion(`() => document.querySelector('${TOGGLE}').click()`); await t.settle(); t.is('mit der Feder herein', timing(m), like(SPRING)); const l = await h.layout(); t.is('auch hoch fest daneben', [await h.state(), near(l.content.left, l.side.right + 4), await t.events()], [BESIDE, true, ['willShow primary']]); })],
    ['iPad: gedreht mit Seitenleiste', iPad(async (t, h) => { await t.resize(1194, 802); t.is('R-8.1 sichtbar bleibt sichtbar', [await h.state(), await t.events()], [BESIDE, []]); })],
    ['iPad: iPhone-Aufbau', iPad(async (t, h) => { await t.page.evaluate(() => AD.splitview.toggle()); await t.settle(); await t.events(); await t.resize(402, 874); t.is('APD-149/S-57 mit dem Eintrag', [await h.state(), await t.events()], [{ ...ALONE, collapsed: true }, ['collapse true']]); }), behaviour],
    ['iPad: niedriges Fenster', iPad(async (t, h) => { await t.resize(1194, 490); t.is('unter 500 px hoch auch eine Spalte', (await h.state()).collapsed, true); await t.resize(690, 802); t.is('unter 700 px breit auch', (await h.state()).collapsed, true); }), behaviour],
    ['iPad: wieder breit', iPad(async (t, h) => { await t.events(); await t.resize(1194, 802); t.is('APD-149/S-57 weiter ausgeblendet', [await h.state(), await t.events()], [ALONE, ['collapse false']]); }), behaviour],
    ['iPad: Bewegung reduzieren', iPad(async (t, h) => { await alone(t, h); await t.page.emulateMedia({ reducedMotion: 'reduce' }); await h.drag(await h.pointIn(INTRO), 160); await t.settle(); const l = await h.layout(); t.ok(`überblendet statt geschoben (${l.sideMoved.opacity})`, l.sideMoved.x === 0 && l.appMoved.x === 0 && near(l.sideMoved.opacity, 160 / (l.side.width + 20), 0.01)); })],
    ['iPad: Bewegung wieder normal', iPad(async (t, h) => { await h.cancel(); await t.settle(); t.is('abgebrochen', await h.state(), ALONE); await t.page.emulateMedia({ reducedMotion: null }); await t.page.locator(TOGGLE).click(); await t.settle(); t.is('wieder da', await h.state(), BESIDE); await t.events(); })],
    ['iPad: große Schrift', iPad(async (t, h) => { const before = (await h.layout()).side.width; await t.textSize('ax3'); const l = await h.layout(); t.ok(`Seitenleiste wächst höchstens auf 40 % (${before} → ${l.side.width})`, l.side.width >= before && l.side.width <= Math.max(420, 1194 * 0.4) + 1 && near(l.content.left, l.side.right + 4)); await t.textSize(null); t.is('zurück', (await h.layout()).side.width, before); }), behaviour],
    ['iPad: Breite bei einer Unterliste', iPad(async (t, h) => {
      const widths = await t.page.evaluate(() => { const s = AD.splitview, w = () => Math.round(side.getBoundingClientRect().width), draw = AD.setHtml, r = [w()]; const short = (e, html) => draw(e, e === side ? '<div class="side-head"><h2>Kurz</h2><span class="bk-werkzeug"></span></div><div class="side-list"><button type="button" class="side-row"><span class="t"><b>x</b></span></button></div>' : html);
        AD.setHtml = short; try { s.render({ primary: true, keepWidth: true }); r.push(w()); s.render({ primary: true }); r.push(w()); s.render({ primary: true, keepWidth: false }); r.push(w()); } catch (e) { r.push(e.message.split('\n')[0]); } finally { AD.setHtml = draw; } s.render(); r.push(w()); return r; });
      t.ok(`R-7.1, APD-156 bleibt mit keepWidth, sonst neu gemessen (${widths})`, widths[1] === widths[0] && widths[2] === widths[0] && widths[3] === 340 && widths[4] === widths[0] && widths[0] > 340);
    }), behaviour],
    ['iPad: neu geladen', iPad(async t => { t.is('R-7.2 beide Spalten mit dem aktuellen Eintrag', await reloaded(t), { top: 'secondary', opened: true, list: true, page: false, atTop: false, blue: [['splitview', true]], content: true }); }), behaviour],

    ['Schnittstelle', async t => {
      const r = await t.page.evaluate(() => {
        const s = AD.splitview, seen = [], error = console.error, said = [], r = {}; console.error = x => said.push(String(x)); r.same = AD.createSplitview({}) === s; const offs = ['willShow', 'willHide', 'collapse'].map(n => s.on(n, e => seen.push([n, e.column]))); s.on('gibtesnicht', () => {})(); s.on('willShow', 'keine Funktion')();
        const bad = s.on('willHide', () => { throw new Error('App'); }); let drawn = 0; s.show('secondary', () => { drawn++; }, { animated: false }); r.drawn = drawn; s.hide('secondary'); if (s.isCollapsed) { s.toggle(); s.hide('primary'); s.show('primary', () => { drawn++; }); r.top = s.topColumn; s.show('secondary', null, { animated: false }); r.again = s.topColumn; }
        bad(); offs.forEach(f => f()); console.error = error; r.seen = seen; r.said = said; r.end = drawn; r.mark = document.querySelector('.nav-schleier').dataset.adBean; return r;
      });
      t.is('ein Exemplar je Seite, change statt neu bauen, animated: false, am iPhone kein Ausblenden', r, t.phone
        ? { same: true, drawn: 1, top: 'primary', again: 'secondary', seen: [['willHide', 'secondary'], ['willShow', 'primary'], ['willHide', 'primary'], ['willShow', 'secondary']], said: ['splitview: es gibt schon ein Exemplar (ein Exemplar je Seite, AD.splitview)', 'Error: App', 'Error: App'], end: 2, mark: 'splitview' }
        : { same: true, drawn: 1, seen: [], said: ['splitview: es gibt schon ein Exemplar (ein Exemplar je Seite, AD.splitview)'], end: 1, mark: 'splitview' });
    }, behaviour],
  ],
  counterchecks: {
    rule: { red: ['test'], both: true, file: 'base/gesture.js', from: 'NAV_WAAGRECHT = 1.2', to: 'NAV_WAAGRECHT = 0.1', steps: ['iPhone: Eintrag offen', 'iPhone: Vorrang'], view: 'iPhone' },
    behaviour: { red: ['test', 'compare', 'picture'], file: 'beans/splitview/bean.js', from: 'weg > 0.5 ||', to: 'weg > 0.2 ||', steps: ['iPhone: Eintrag offen', 'iPhone: halb gezogen', 'iPhone: zurückgefedert'], view: 'iPhone' },
    unreported: { red: ['test'], file: 'beans/splitview/bean.js', from: "gesture.add('column', { get active() { return navDrag?.active; } });", to: '', steps: ['iPhone: Eintrag offen', 'iPhone: Wischen und langes Drücken'], view: 'iPhone' },
    stuck: { red: ['test'], file: 'beans/splitview/bean.js', from: 'get active() { return navDrag?.active; }', to: 'get active() { return this.on ||= navDrag?.active; }', steps: ['iPhone: Eintrag offen', 'iPhone: Wischen und langes Drücken'], view: 'iPhone' },   // eine Geste bleibt hängen: langes Drücken löst nie wieder aus
    pressed: { red: ['test'], file: 'beans/longpress/bean.js', from: "if (gesture.active('column', 'row')) return;", to: '', steps: ['iPhone: Eintrag offen', 'iPhone: Wischen und langes Drücken'], view: 'iPhone' },
    lifted: { red: ['test'], file: 'beans/longpress/bean.js', from: "if (!gesture.active('column', 'row')) lift();", to: 'lift();', steps: ['iPhone: Eintrag offen', 'iPhone: Wischen und langes Drücken'], view: 'iPhone' },
    second: { red: ['test'], file: 'beans/splitview/bean.js', from: 'if (navDrag) navRelease({ pointerId: navDrag.id, timeStamp: e.timeStamp }, true);', to: '', steps: ['iPhone: Eintrag offen', 'iPhone: Zweiter Finger'], view: 'iPhone' },
    secondPad: { red: ['test'], file: 'beans/splitview/bean.js', from: 'if (navDrag) navRelease({ pointerId: navDrag.id, timeStamp: e.timeStamp }, true);', to: '', steps: ['iPad: Seitenleiste daneben', 'iPad: Zweiter Finger'], view: 'iPad' },
    updated: { red: ['test'], file: 'beans/scrollview/bean.js', from: 'updated.forEach(fn => fn());', to: '', steps: ['iPhone: Eintrag offen', 'iPhone: Wischbar'], view: 'iPhone' },
    later: { red: ['test'], file: 'beans/scrollview/bean.js', from: 'updated.forEach(fn => fn());', to: 'updated.forEach(fn => queueMicrotask(fn));', steps: ['iPhone: Eintrag offen', 'iPhone: Wischbar'], view: 'iPhone' },   // nicht sofort
    structure: { red: ['compare'], file: 'beans/splitview/bean.css', from: 'z-index: 6; background: #000;', to: 'z-index: 8; background: #000;', steps: ['geöffnet'] },
    appearance: { red: ['picture'], file: 'beans/splitview/bean.css', from: 'border-radius: 22px; box-shadow: var(--shadow-1);', to: 'border-radius: 20px; box-shadow: var(--shadow-1);', steps: ['geöffnet'], view: 'iPad' },
  },
};
