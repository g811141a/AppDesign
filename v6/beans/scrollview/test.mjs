// Prüfungen der Bean scrollview (Zentralkern-Architektur 7.2 und 15, APD-149). Aufruf: node tests/bean.mjs scrollview. Y-34 bis Y-36 (APD-136) stammen aus tests/katalog.mjs, H-1 bis H-10 (APD-62), F-1 bis F-5 (APD-37) und P-51, P-52 aus tests/ablauf.mjs.
// Anderswo geprüft: Kopfzeile navigationbar (R-2.4), Feld über der Tastatur keyboardlayoutguide (R-4.5), Treffer anspringen searchfield, Lage der Seitenleiste scrollanchor (R-7.1), Seitenleiste ein und aus splitview, Glas appearance (R-3.9), Ausgabe quicklook (R-6.4), alle Textstile tests/hig.mjs (R-1.10), blaue Zeile nach dem Fenster
// sourcehighlight (R-7.3), Drehen in Safari tests/hig.mjs und ReiseLogBuch, R-1.13 tests/beans.mjs. Nur am Gerät: Federn, echte Tastatur, Daumen am Griff.
import { scrollviewHandle } from './handle.mjs';

const behaviour = { dark: false };
const UP = 'Nach oben', DOWN = 'Ans Ende', TITLE = '#bar .ad-navigationbar-title';
const near = (a, b, d = 1) => Math.abs(a - b) <= d;
const h = t => scrollviewHandle(t.page);
const press = (t, name) => t.page.locator('#bkProbe').getByRole('button', { name, exact: true }).evaluate(b => b.click());
// Kurz antippen: Ab 0,6 s gilt es als langes Drücken, deshalb steht die Uhr der Seite dabei
const tap = async (t, target) => { await t.page.evaluate(() => window.__turn.begin()); await t.page.locator(target).click(); await t.page.evaluate(() => window.__turn.end()); };
const rows = async (t, n) => { if (await t.page.locator('#bkSvList [data-keep]').count() !== n) { await h(t).scroll(0); await t.settle(); await press(t, `${n} Zeilen`); } await t.settle(); };
const size = t => t.page.evaluate(() => { const s = AD.scrollview; return { max: s.max, height: s.element.clientHeight }; });
const to = async (t, y) => { await h(t).scroll(y); await t.settle(); };
const open = async (t, key) => { await t.page.evaluate(k => AD.scrollview.open(k && document.querySelector(`[data-keep="${k}"]`)), key); await t.settle(); };
// Gleiche Zeile, gleicher Teil von ihr: Rollstände sind ganze px
const same = (a, b, d = 2) => a.top === b.top && near(a.offset, b.offset, d);
// Tastatur nachgebildet: Der sichtbare Bereich wird niedriger, das Fenster nicht
const keyboard = async (t, height) => { await t.page.evaluate(height => { const real = window.__vv ??= window.visualViewport; if (height) { const fake = { height, width: innerWidth, offsetTop: 0, offsetLeft: 0, pageTop: 0, pageLeft: 0, scale: 1, addEventListener() {}, removeEventListener() {} }; Object.defineProperty(window, 'visualViewport', { configurable: true, get: () => fake }); } else Object.defineProperty(window, 'visualViewport', { configurable: true, get: () => real }); real.dispatchEvent(new Event('resize')); }, height); await t.settle(); };
const sheet = t => t.page.evaluate(() => { AD.presentation.present('sheet', `<form method="dialog">${AD.dlgHead('Zeile')}<div class="dlg-body"><button type="button">Oben</button>${'<p>Langer Text im Fenster.</p>'.repeat(60)}</div></form>`, {}); });
// Finger auf den Titel, ziehen, antippen, abbrechen: [folgt etwas dem Finger, Rollstand]
const dragTap = (t, title, [dx, dy], area) => t.page.evaluate(async ([title, dx, dy, area]) => {
  const e = document.querySelector(title), b = document.querySelector(area), r = e.getBoundingClientRect(), send = (type, x = 0, y = 0) => e.dispatchEvent(new PointerEvent(type, { pointerId: 52, pointerType: 'touch', isPrimary: true, button: 0, clientX: r.x + r.width / 2 + x, clientY: r.y + r.height / 2 + y, bubbles: true, cancelable: true }));
  send('pointerdown'); send('pointermove', dx / 2, dy / 2); send('pointermove', dx, dy); const follows = /nav-zieht|sheet-dragging/.test(document.documentElement.className); AD.highlight.click(e); await __idle(); const y = b.scrollTop; send('pointercancel', dx, dy); return [follows, y];
}, [title, dx, dy, area]);

export default {
  objects: () => ({ scrollview: AD.scrollview }),
  steps: [
    ['Ansehen', async t => {
      await t.page.addStyleTag({ content: '* { overflow-anchor: none !important; }' });   // Safari hält die Stelle nicht, Chromium soll nicht aushelfen
      const l = await h(t).look(), v = t.page.viewportSize(); t.is('R-2.1 der Inhalt füllt den Rahmen unter der Kopfzeile', [near(l.content.top, l.bar.bottom), l.content.bottom, l.content.right], [true, v.height, v.width]); t.is('ganz oben nur ‚Ans Ende‘, kein Griff', [l.arrows, l.handle], [[DOWN], null]);
      t.is('R-3.2 unten rechts, 16 px, Schaltfläche 44 px', [v.width - l.capsule.right, v.height - l.capsule.bottom, l.button], [16, 16, [[44, 44]]]);
    }],
    ['60 Zeilen, Mitte', async t => {
      await rows(t, 60); const top = await h(t).look(); await to(t, (await size(t)).max / 2); const l = await h(t).look(); t.is('R-3.2 beide Pfeile, der Griff ist nach 1,5 s Ruhe weg', [l.arrows, l.handle], [[UP, DOWN], null]); t.is('die Kapsel steht unten fest und wird nur höher', [l.capsule.bottom, l.capsule.right, l.capsule.height > top.capsule.height + 40], [top.capsule.bottom, top.capsule.right, true]);
      t.is('R-2.1 die Seite rollt nie, die Leiste steht', [await t.page.evaluate(() => [scrollX, scrollY]), l.bar], [[0, 0], top.bar]);
    }],
    ['Am Ende', async t => { await to(t, 1e6); const l = await h(t).look(), p = await h(t).place(); t.is('nur ‚Nach oben‘', [l.arrows, p.rest], [[UP], 0]); const last = await t.page.evaluate(() => { const e = document.querySelector('#rolle').lastElementChild.getBoundingClientRect(); return e.bottom; }); t.ok(`R-1.10 das letzte Stück endet über der Kapsel (${last}, ${l.capsule.bottom - 89})`, last <= l.capsule.bottom - 80); }],
    ['Halbe Höhe vor dem Rand', async t => {
      const { max, height } = await size(t), out = []; for (const y of [height / 2 - 4, height / 2 + 4, max - height / 2 - 4, max - height / 2 + 4]) { await to(t, y); out.push((await h(t).look()).arrows); } t.is('R-3.2 näher als eine halbe Höhe fehlt der Pfeil', out, [[DOWN], [UP, DOWN], [UP, DOWN], [UP]]);
    }, behaviour],

    ['Griff gehalten', async t => {
      const { max } = await size(t), v = t.page.viewportSize(); await h(t).grab(max / 4); await t.settle(); const l = await h(t).look(), p = await h(t).place(); t.ok('R-3.2 Griff rechts, 34 × 48, antippbar 44 × 48', l.handle && near(l.handle.width, 34) && near(l.handle.height, 48) && near(v.width - l.handle.right, 4) && near(l.reach.width, 44) && near(l.reach.height, 48));
      t.ok('Bahn von 8 px unter der Kopfzeile bis über die volle Kapsel', near(l.track.top, l.bar.bottom + 8) && near(l.track.bottom, l.capsule.bottom - 104)); t.ok(`Blase links daneben mit der Marke, ganz im Bild (${l.label}, ${p.top})`, l.label && near(Number(l.label.split(' ')[1]), Number(p.top?.slice(4) ?? 1), 1) && l.labelBox.right <= l.handle.left && l.labelBox.left >= 0 && near((l.labelBox.top + l.labelBox.bottom) / 2, (l.handle.top + l.handle.bottom) / 2));
      t.is('VoiceOver: Regler mit der Marke als Wert', l.slider, ['slider', 'Schnell rollen', '25', l.label]);
    }],
    ['Griff gezogen', async t => { const { max } = await size(t); const part = await h(t).moveBy(0.5); await t.settle(); const p = await h(t).place(); t.ok(`R-3.2 springt verhältnisgleich (${p.y} von ${max}, gezogen ${part})`, near(p.y, max * (0.25 + part), 1)); t.is('Wert 75', (await h(t).look()).slider[2], '75'); }],
    ['Griff über den Rand', async t => { const { max } = await size(t); await h(t).move(3000); await t.settle(); const end = (await h(t).place()).y; await h(t).move(-3000); await t.settle(); t.is('darüber hinaus: Ende und Anfang', [near(end, max), (await h(t).place()).y], [true, 0]); }, behaviour],
    ['Griff losgelassen', async t => { await h(t).drop(); await t.settle(); const l = await h(t).look(); t.is('blendet aus, mit der Deckkraft', [l.handle, l.label, await t.page.locator('.ad-scrollview-handle').evaluate(e => getComputedStyle(e).transitionProperty)], [null, null, 'opacity']); }],
    ['Griff mit Tasten', async t => {
      await open(t, 'bkSv10'); const s = await size(t), out = []; await t.page.locator('.ad-scrollview-handle').focus(); for (const key of ['ArrowDown', 'ArrowUp', 'ArrowUp']) { await h(t).key(key); await t.settle(); out.push((await h(t).place()).top); } t.is('R-3.2 einen Abschnitt weiter und zurück', out, ['bkSv11', 'bkSv10', 'bkSv9']); await h(t).scroll((await h(t).place()).y + 20); await t.settle(); await h(t).key('ArrowUp'); await t.settle(); t.is('mitten im Abschnitt zuerst an seinen Anfang', [(await h(t).place()).top, near((await h(t).place()).offset, 0)], ['bkSv9', true]);
      await h(t).key('End'); await t.settle(); const end = (await h(t).place()).y; await h(t).key('Home'); await t.settle(); t.is('Ende und Anfang', [near(end, s.max), (await h(t).place()).y], [true, 0]); await t.page.evaluate(() => document.activeElement.blur());
    }, behaviour],
    ['Anderes Rollen', async t => {   // nur das Rollen der Seite zählt, nicht das der Seitenleiste oder einer Fläche im Inhalt
      await t.onDevice({}, async page => t.is('R-3.2 der Griff erscheint nur beim Rollen der Seite', await page.evaluate(async () => {
        const list = document.querySelector('#bkSvList'), box = document.createElement('div'), idle = () => document.querySelector('.ad-scrollview-fastscroll').classList.contains('idle'); [...document.querySelectorAll('#bkProbe button')].find(b => b.textContent.trim() === '60 Zeilen').click(); box.style.cssText = 'height:80px;overflow-y:auto'; box.innerHTML = '<div style="height:900px"></div>'; list.before(box); await window.__idle();
        const scrolled = async (e, y) => { const heard = new Promise(done => e.addEventListener('scroll', done, { once: true })); e.scrollTop = y; await heard; return idle(); }; const drag = await scrolled(box, 60), page = await scrolled(document.querySelector('#rolle'), 300);
        await window.__idle(); await window.__idle(); const seen = []; AD.scrollview.on('scroll', () => seen.push(1)); const heard = async e => { seen.length = 0; e.dispatchEvent(new Event('scroll')); await window.__idle(); return seen.length; };   // ohne Rollbereich rollt das Fenster, das meldet document
        return [drag, page, await heard(box), await heard(document)];
      }), [true, false, 0, 1]));
    }, behaviour],
    ['Kapsel nach jedem Aufbau', async t => { t.is('R-3.2 sofort neu bestimmt, nicht erst im nächsten Bild', await t.page.evaluate(() => { const c = document.querySelector('.ad-scrollview-buttons'), before = c.hidden; c.hidden = true; bar.refresh(); return [before, c.hidden]; }), [false, false]); await t.settle(); }, behaviour],
    ['Ohne Marken', async t => { const marks = await t.page.evaluate(() => { const l = [...document.querySelectorAll('[data-marke]')]; l.forEach(e => { e.dataset.away = e.dataset.marke; delete e.dataset.marke; }); return l.length; }); await h(t).grab(900); await t.settle(); const l = await h(t).look(); t.is('keine Blase, Griff bleibt', [marks > 0, l.label, Boolean(l.handle), l.slider[3]], [true, null, true, null]); await h(t).drop(); await t.page.evaluate(() => document.querySelectorAll('[data-away]').forEach(e => { e.dataset.marke = e.dataset.away; delete e.dataset.away; })); await t.settle(); }, behaviour],
    ['5 Zeilen', async t => { await rows(t, 5); const s = await size(t), long = await t.page.evaluate(() => { const e = AD.scrollview.element; return e.scrollHeight >= 3 * e.clientHeight; }); await h(t).scroll(200); await t.idle(); t.is('APD-37/F-1 den Griff gibt es erst ab drei Höhen Inhalt', await t.page.locator('.ad-scrollview-fastscroll').evaluate(f => !f.hidden), long); t.ok('zu rollen gibt es etwas', s.max > 0); await t.settle(); await rows(t, 60); }, behaviour],

    ['Pfeile angetippt', async t => { await to(t, 1500); await h(t).tap(DOWN); await t.settle(); const end = (await h(t).place()).rest; await h(t).tap(UP); await t.settle(); t.is('ans Ende und nach oben', [end, (await h(t).place()).y], [0, 0]); }, behaviour],
    ['Pfeil, Bewegung reduzieren', async t => {
      await t.page.emulateMedia({ reducedMotion: 'reduce' }); await to(t, 1500); const r = await t.page.evaluate(() => { document.querySelector('#toEnd').click(); const s = AD.scrollview, a = s.element.getAnimations()[0]; return [Math.round(s.remaining), a?.effect.getTiming().duration, a?.effect.getKeyframes().map(k => k.opacity)]; }); t.is('R-1.9 springt sofort, blendet 0,15 s über', r, [0, 150, ['0.4', '1']]); await t.settle();
      await tap(t, TITLE); t.is('R-2.7 auch der Titel sofort', (await h(t).place()).y, 0); await t.page.emulateMedia({ reducedMotion: null }); await t.settle();
    }, behaviour],

    ['Titel angetippt', async t => {
      await to(t, 1200); await tap(t, TITLE); await t.settle(); t.is('APD-62/H-1 der Inhalt ist oben', (await h(t).place()).y, 0); await tap(t, TITLE); await t.settle(); t.is('H-4 schon oben: nichts', (await h(t).place()).y, 0);
      await to(t, 1200); await t.page.locator(TITLE).hover(); await t.page.mouse.down(); await t.settle(); await t.page.evaluate(async () => { const end = performance.now() + 620; while (performance.now() < end) await window.__frame(); }); await t.page.mouse.up(); await t.settle(); t.is('H-5 lange gedrückt rollt nicht', (await h(t).place()).y, 1200); await t.page.keyboard.press('Escape'); await t.settle();
    }, behaviour],
    ['Rollen angehalten', async t => {
      if ((await t.page.locator('#rolle').count()) === 0) { await t.page.locator('#side [data-bean="scrollview"]').click(); await t.settle(); } await rows(t, 60); await to(t, 2000);
      const r = await t.page.evaluate(async () => { const s = AD.scrollview, title = document.querySelector('#bar .ad-navigationbar-title'), row = document.querySelector('.bk-kopf p'), send = (e, type) => e.dispatchEvent(new PointerEvent(type, { pointerId: 51, isPrimary: true, button: 0, bubbles: true, cancelable: true }));
        window.__turn.begin(); const real = window.requestAnimationFrame; let time = performance.now(); window.requestAnimationFrame = fn => real(() => fn(time += 16));   // 16 ms je Bild, sonst ist das Rollen unter Last in einem Bild vorbei
        send(title, 'pointerdown'); send(title, 'pointerup'); title.click(); while (s.y > 1900) await window.__frame();
        let clicks = 0; row.onclick = () => { clicks++; }; send(row, 'pointerdown'); const y = s.y; send(row, 'pointerup'); row.click(); for (let i = 0; i < 5; i++) await window.__frame(); const still = s.y === y; row.click(); row.onclick = null; window.requestAnimationFrame = real; await window.__turn.end(); return { moving: y > 0 && y < 1950, still, clicks }; }); t.is('APD-62/H-6 Tippen hält an und löst sonst nichts aus, das nächste wirkt', r, { moving: true, still: true, clicks: 1 }); await to(t, 2000);   // wo es anhält, hängt am Bildtakt
    }, behaviour],
    // Der Klick kommt mit AD.highlight.click, an den Klicksperren vorbei: Sonst hielten schon sie ihn auf
    ['Titel, während die Seite dem Finger folgt', async t => {
      const list = t.phone ? null : await t.page.evaluate(() => { const shown = AD.splitview.displayMode === 'twoBesideSecondary'; if (shown) AD.splitview.hide('primary'); return shown; }); await t.settle(); await rows(t, 60); await to(t, 1200);   // die Bean zeichnet den Inhalt dabei neu, die Vorführung beginnt wieder mit wenigen Zeilen
      t.is('R-2.7 rollt nicht', await dragTap(t, TITLE, [20, 0], '#rolle'), [true, 1200]); await t.settle(); await tap(t, TITLE); await t.settle(); t.is('danach wieder', (await h(t).place()).y, 0); if (list) { await t.page.evaluate(() => AD.splitview.show('primary')); await t.settle(); } await rows(t, 60); await to(t, 2000);
    }, behaviour],
    ['Titel, während das Fenster dem Finger folgt', async t => {
      await sheet(t); await t.settle(); const body = t.page.locator('dialog[open] .dlg-body'), title = 'dialog[open] .dlg-head h3'; await body.evaluate(b => { b.scrollTop = 400; }); await t.settle(); t.is('R-2.7 rollt nicht', await dragTap(t, title, [0, 20], 'dialog[open] .dlg-body'), [true, 400]); await t.settle();
      await tap(t, title); await t.settle(); t.is('danach wieder', await body.evaluate(b => b.scrollTop), 0); await t.page.locator('#dlgX').click(); await t.settle(); await t.page.evaluate(() => { dispatchEvent(new Event('wheel')); });   // beendet das Festhalten der Seite, sonst rollt sie 1,5 s nach dem Schließen auch bei open() zurück
    }, behaviour],
    ['Titel der Seitenleiste', async t => { if (t.phone) return; const list = t.page.locator('#side .side-list'); await list.evaluate(l => { l.scrollTop = 500; }); await t.settle(); await tap(t, '#side .side-head h2'); await t.settle(); t.is('APD-62/H-2 nur ihre Liste', [await list.evaluate(l => l.scrollTop), (await h(t).place()).y > 0], [0, true]); }, behaviour],

    ['Fenster offen', async t => {
      await open(t, 'bkSv12'); await h(t).scroll((await h(t).place()).y + 15); await t.settle(); await sheet(t); await t.settle(); const l = await h(t).look(); t.is('R-3.2 Kapsel und Griff sind nicht zu sehen', [l.arrows, l.handle], [[], null]); t.is('R-7.3 der Inhalt dahinter steht still', await t.page.locator('#rolle').evaluate(e => getComputedStyle(e).overflowY), 'hidden');
      const body = t.page.locator('dialog[open] .dlg-body'); await body.evaluate(b => { b.scrollTop = 400; }); await t.settle(); await tap(t, 'dialog[open] .dlg-head h3'); await t.settle(); t.is('APD-62/H-3 Titel des Fensters rollt das Fenster nach oben', await body.evaluate(b => b.scrollTop), 0);
    }],
    ['Fenster zu', async t => {   // Safari rollt beim Zugehen der Tastatur noch einmal
      const r = await t.page.evaluate(async () => { const s = AD.scrollview, row = document.querySelector('[data-keep="bkSv12"]'), at = () => Math.round(row.getBoundingClientRect().top), before = at(); s.element.scrollTop += 250; window.__turn.begin(); document.querySelector('#dlgX').click(); while (document.querySelector('dialog[open]')) await window.__frame(); await window.__frame(); const closed = at(); s.element.scrollTop += 120; await window.__frame(); await window.__frame(); const held = at(); dispatchEvent(new Event('wheel')); s.element.scrollTop += 100; await window.__frame(); await window.__frame(); const own = at(); await window.__turn.end(); return [closed - before, held - before, own - before]; });   // die Uhr steht dabei: unter Last sind 1,5 s vorbei, bevor die Seite nachkommt
      t.is('R-7.3, P-51, P-52 dieselbe Zeile an derselben Stelle, 1,5 s festgehalten, bis du selbst rollst', r, [0, 0, -100]); await t.settle();
    }],

    ['Gedreht', async t => {
      const v = t.page.viewportSize(), turn = async on => { await (on ? (t.phone ? t.resize(812, 402) : t.resize(802, 1194)) : t.resize(v.width, v.height)); }; await open(t, 'bkSv20'); await h(t).scroll((await h(t).place()).y + 12); await t.settle(); const before = await h(t).place(); await turn(true); const there = await h(t).place(); await turn(false); t.ok(`R-8.1 oben bleibt derselbe Eintrag (${before.top}, ${there.top})`, before.top === 'bkSv20' && same(there, before) && same(await h(t).place(), before));
      await to(t, 0); await turn(true); const top = (await h(t).place()).y; await turn(false); await to(t, 1e6); await turn(true); const end = (await h(t).place()).rest; await turn(false); t.is('ganz oben und ganz unten bleiben', [top, end <= 1, (await h(t).place()).rest <= 1], [0, true, true]);
    }, behaviour],
    ['Schrift gewechselt', async t => {
      await open(t, 'bkSv20'); await t.events(); const out = [], values = async () => [await t.events(), await t.page.evaluate(() => [AD.scrollview.contentSizeCategory, document.documentElement.dataset.ts]), (await h(t).place()).top]; for (const s of ['ax2', 'ax3', null, 'xxxl', null]) { await t.textSize(s); out.push(await values()); }
      t.is('APD-136/Y-36 Ereignis nur an den Grenzen, oben bleibt derselbe Eintrag', out, [[['contentSizeCategoryChange · ax'], ['ax', 'ax2'], 'bkSv20'], [[], ['ax', 'ax3'], 'bkSv20'], [['contentSizeCategoryChange · normal'], ['normal', 'l'], 'bkSv20'], [['contentSizeCategoryChange · xxl'], ['xxl', 'xxxl'], 'bkSv20'], [['contentSizeCategoryChange · normal'], ['normal', 'l'], 'bkSv20']]);
    }, behaviour],
    ['Schrift ax5', async t => { await t.textSize('ax5'); await to(t, 1500); const l = await h(t).look(), under = await t.page.evaluate(() => document.documentElement.classList.contains('ts-um')); t.is('R-1.10 die Kapsel wächst mit, unten rechts; untereinander', [l.arrows.length, l.capsule.width > 50, t.page.viewportSize().width - l.capsule.right, under], [2, true, 16, true]); }],
    ['Schrift zurück', async t => { await t.textSize(null); await to(t, 0); }],
    ['keepPlace', async t => {
      const change = (key, height) => t.page.evaluate(([key, height]) => AD.scrollview.keepPlace(() => { const e = document.querySelector('#bkSvState'); e.style.minHeight = height ? `${height}px` : ''; document.querySelectorAll('#bkSvList [data-keep]').forEach(x => { x.style.minHeight = height ? '90px' : ''; }); }), [key, height]);
      await open(t, 'bkSv15'); const before = await h(t).place(); await change('bkSv15', 700); await t.settle(); const after = await h(t).place(); await change('bkSv15', 0); await t.settle(); t.ok('R-8.1 die App ändert die Anordnung: derselbe Eintrag', same(before, after) && same(await h(t).place(), before));
      await open(t, 'bkSv1'); await h(t).scroll((await h(t).place()).y - 60); await t.settle(); const first = await h(t).place(); await change('bkSv1', 700); await t.settle(); t.ok(`erster Eintrag unter der Leiste: Abstand in px bleibt (${first.offset})`, near(first.offset, 60, 2) && same(first, await h(t).place())); await change('bkSv1', 0); await to(t, 0); await change('bkSv1', 700); await t.settle(); t.is('ganz oben bleibt ganz oben', (await h(t).place()).y, 0); await change('bkSv1', 0); await t.settle();
    }, behaviour],
    ['Tabelle und Hinweisleiste', async t => {
      await t.page.evaluate(() => { const n = document.createElement('div'); n.id = 'ownNotice'; document.querySelector('#rolle').prepend(n); AD.createNotice(n, { style: 'bar', icon: 'info', message: 'Bleibt oben stehen' }); n.style.cssText = 'position:sticky;top:0;z-index:3'; document.querySelector('#bkSvList').insertAdjacentHTML('beforebegin', `<table id="ownTable" style="width:100%"><thead><tr><th style="position:sticky;top:0;height:40px">Kopf</th></tr></thead><tbody>${Array.from({ length: 30 }, (_, i) => `<tr data-day="d${i}"><td style="height:50px">Tag ${i}</td></tr>`).join('')}</tbody></table>`); }); await t.settle();
      const bars = await t.page.evaluate(() => document.querySelector('#ownNotice').offsetHeight + document.querySelector('#ownTable th').offsetHeight); await t.page.evaluate(() => AD.scrollview.open(document.querySelector('[data-day="d12"]'))); await t.settle(); const p = await h(t).place(bars); t.ok(`R-7.4 direkt unter Leiste, Hinweis und Tabellenkopf (${p.top}, ${p.offset})`, p.top === 'd12' && near(p.offset, 0));
      await t.page.evaluate(() => { document.querySelector('#ownNotice').remove(); document.querySelector('#ownTable').remove(); }); await t.settle();
    }, behaviour],

    ['Tastatur offen', async t => { await to(t, 1500); const height = t.phone ? 476 : 500; await keyboard(t, height); const l = await h(t).look(); t.is('R-2.1 der Rahmen endet über der Tastatur, die Leiste steht', [l.content.bottom, l.bar.top], [height, 0]); t.ok(`R-3.2 die Kapsel steht über ihr (${l.capsule.bottom})`, l.arrows.length === 2 && near(l.capsule.bottom, height - 16)); await h(t).scroll(1700); await t.idle(); t.is('der Griff nicht', await t.page.locator('.ad-scrollview-fastscroll').evaluate(f => f.hidden), true); }],
    ['Tastatur, kaum Platz', async t => { await keyboard(t, 180); t.is('APD-33 die Kapsel überdeckt nie die Leiste: ausgeblendet', (await h(t).look()).arrows, []); }],
    ['Tastatur zu', async t => { await keyboard(t, 0); const l = await h(t).look(); t.is('wieder da', [l.arrows, l.content.bottom], [[UP, DOWN], t.page.viewportSize().height]); }],

    ['Kapsel aus', async t => { await press(t, 'Kapsel'); await t.settle(); const off = (await h(t).look()).arrows; await h(t).grab(1500); await t.settle(); const l = await h(t).look(); t.is('APD-136/Y-35 nur die Kapsel fehlt', [off, l.arrows, Boolean(l.handle)], [[], [], true]); await h(t).drop(); await press(t, 'Kapsel'); await t.settle(); }, behaviour],
    ['Griff aus', async t => { await press(t, 'Schnellroll-Griff'); await h(t).scroll(1600); await t.idle(); const l = await h(t).look(); t.is('APD-136/Y-35 nur der Griff fehlt', [l.arrows, await t.page.locator('.ad-scrollview-fastscroll').evaluate(f => f.hidden)], [[UP, DOWN], true]); await press(t, 'Schnellroll-Griff'); await t.settle(); }, behaviour],
    ['Titel aus', async t => { await press(t, 'Titel antippen'); await to(t, 1500); await tap(t, TITLE); await t.settle(); t.is('APD-136/Y-35 rollt nicht', (await h(t).place()).y, 1500); await press(t, 'Titel antippen'); await t.settle(); }, behaviour],
    ['Leerer Zustand', async t => { const html = await t.page.evaluate(() => { const e = document.querySelector('#rolle'), old = [...e.childNodes]; window.__old = old; e.replaceChildren(); e.innerHTML = AD.contentUnavailableHtml({ icon: 'book-open', title: 'Nichts da' }); bar.refresh(); return e.children.length; }); await t.settle(); t.is('R-7.7 ohne Inhalt keine Kapsel, kein Griff', [html, (await h(t).look()).arrows, (await h(t).look()).handle], [1, [], null]); await t.page.evaluate(() => { document.querySelector('#rolle').replaceChildren(...window.__old); bar.refresh(); }); await t.settle(); }, behaviour],
    ['Im Druck', async t => { await t.page.emulateMedia({ media: 'print' }); await t.settle();   // im Druck fehlt die Kopfzeile, WebKit nimmt ihr den Fokus erst im nächsten Bild
      t.is('nichts auf Bildschirmhöhe begrenzt', await t.page.evaluate(() => [getComputedStyle(document.documentElement).overflowY, getComputedStyle(document.body).overflowY]), ['visible', 'visible']); await t.page.emulateMedia({ media: 'screen' }); await t.settle(); }, behaviour],

    ['Rollen in Zahlen (Y-34)', async t => {
      for (const n of [5, 60]) { await rows(t, n); t.is(`APD-136/Y-34 ${n} Zeilen: Lage, größte Lage und Rest`, await t.page.evaluate(() => {
        const s = AD.scrollview, e = s.element, out = [], check = (what, y) => { const max = e.scrollHeight - e.clientHeight, ok = (a, b) => Math.abs(a - b) <= 1; if (!ok(e.scrollTop, y) || !ok(s.y, y) || !ok(s.max, max) || !ok(s.remaining, max - y)) out.push(`${what}: ${s.y}, ${s.max}, ${s.remaining}`); }, max = s.max;
        s.to(0); check('to(0)', 0); s.to(60); check('to(60)', 60); s.by(40); check('by(40)', 100); s.by(-30); check('by(-30)', 70); s.by(0.3); check('by(0.3)', 70); s.to(-50); check('to(-50)', 0); s.to(1e6); check('to(1e6)', max); s.to(0); e.style.setProperty('--platz', '90px'); s.end(); check('end() ohne den Platz der Tastatur', max); e.style.removeProperty('--platz');
        const row = document.querySelector('[data-keep="bkSv4"]'), edge = document.querySelector('.ad-navigationbar').getBoundingClientRect().bottom; s.open(row); const at = row.getBoundingClientRect().top; if (Math.abs(at - edge) > 1 && !(at > edge && s.remaining <= 1)) out.push(`open: ${at} statt ${edge}`); s.open(null); check('open(null)', 0); return out; }), []); await t.settle(); }
    }, behaviour],
    ['Ereignis scroll und stop (Y-34)', async t => {
      t.is('APD-136/Y-34 höchstens einmal je Bild, mit der Lage, danach abgemeldet; stop hält an; Fehler der App', await t.page.evaluate(async () => {
        const s = AD.scrollview, two = async () => { await window.__frame(); await window.__frame(); }, seen = [], error = console.error, said = []; s.to(0); await two(); let frame = 0, on = true; const count = () => { frame++; if (on) window.__frame().then(count); }; count(); const off = s.on('scroll', e => seen.push([e.y, frame])); s.on('gibtesnicht', () => {})(); s.on('scroll', 'keine Funktion')();
        for (let i = 1; i <= 5; i++) { s.to(i * 30); s.to(i * 30 + 5); await two(); } await two(); off(); const n = seen.length; s.to(0); await two(); on = false; const r = { last: seen.at(-1)[0], twice: seen.length - new Set(seen.map(x => x[1])).size, after: seen.length - n };
        console.error = x => said.push(x.message); const bad = s.on('scroll', () => { throw new Error('App'); }); s.to(10); await two(); bad(); console.error = error; r.said = [...new Set(said)];
        const frames = async () => { for (let i = 0; i < 20; i++) await window.__frame(); };   // das weiche Rollen läuft nach echter Zeit und kann unter Last in einem Bild am Ende sein
        s.to(0); await two(); s.to(s.max, true); s.stop(); await frames(); r.atOnce = s.y; s.to(s.max, true); for (let i = 0; i < 200 && s.y < 40; i++) await window.__frame(); s.stop(); const y = s.y; await frames(); r.stopped = [y >= 40, Math.abs(s.y - y) <= 1]; s.to(0); return r;
      }), { last: 155, twice: 0, after: 0, said: ['App'], atOnce: 0, stopped: [true, true] }); await t.settle();
    }, behaviour],
    ['Startliste', async t => { if (!t.phone) return; await t.page.locator('#back').click(); await t.settle(); t.is('ohne Rollbereich gilt das Fenster, keine Kapsel', [await t.page.evaluate(() => [AD.scrollview.element, AD.scrollview.y]), (await h(t).look()).arrows], [[null, 0], []]); }, behaviour],
    // Bis 5.26.0 rollte die Seite in den ersten 1,5 s nach dem Schließen eines Fensters sofort zurück, wenn die App selbst rollte. Deshalb nur am neuen
    ['App rollt gleich nach einem Fenster (Schritt 2.5)', async t => {
      if (t.side === 'neu') await t.onDevice({}, async page => {
        t.is('to, by, end und open bleiben stehen, ohne eigenes Rollen steht die Liste still', await page.evaluate(async () => {
          const s = AD.scrollview, box = document.createElement('div'), out = {}; box.innerHTML = Array.from({ length: 80 }, (_, n) => `<p data-keep="own${n}" style="height:50px;margin:0">${n}</p>`).join(''); s.element.prepend(box);
          const acts = { to: () => s.to(1500), by: () => s.by(300), end: () => s.end(), open: () => s.open(box.children[30]), nichts: () => {} };
          for (const [name, act] of Object.entries(acts)) {
            s.to(2000); await __idle(); AD.presentation.present('sheet', `<form method="dialog">${AD.dlgHead('Fenster')}<div class="dlg-body"><p>Inhalt</p></div></form>`).dismiss(); await __idle(); act(); const wanted = s.y; await __idle(); dispatchEvent(new Event('resize')); s.element.dispatchEvent(new Event('scroll')); await __idle(); out[name] = [Math.abs(s.y - wanted) <= 1, wanted !== 2000];
          }
          box.remove(); return out;
        }), { to: [true, true], by: [true, true], end: [true, true], open: [true, true], nichts: [true, false] });
      });
    }, behaviour],
  ],
  counterchecks: {
    stopped: { red: ['test'], both: true, file: 'beans/scrollview/bean.js', from: 'stop() { const e = bean.element; if (!e) return;', to: 'stop() { const e = null; if (!e) return;', steps: ['60 Zeilen, Mitte', 'Ereignis scroll'] },   // weiches Rollen läuft weiter
    halted: { red: ['test'], both: true, file: 'beans/scrollview/bean.js', from: 'titelHaltKlick = !!titelRollt; titelRollHalt();', to: 'titelHaltKlick = !!titelRollt;', steps: ['60 Zeilen, Mitte', 'Rollen angehalten'] },
    rule: { red: ['test'], both: true, file: 'beans/scrollview/bean.js', from: '(e ? e.clientHeight : innerHeight) / 2, ende', to: '(e ? e.clientHeight : innerHeight) / 4, ende', steps: ['60 Zeilen, Mitte', 'Halbe Höhe vor dem Rand'] },
    behaviour: { red: ['test', 'compare', 'picture'], file: 'beans/scrollview/bean.js', from: 'unten.hidden = !(ende - bean.y > nah);', to: 'unten.hidden = false;', steps: ['60 Zeilen, Mitte', 'Am Ende'] },
    dragged: { red: ['test'], file: 'beans/scrollview/bean.js', from: "if (gesture.active('column', 'window') || /(^|\\s)(nav-|sheet-gliding|sheet-dragging)/.test(document.documentElement.className)) return;", to: '', steps: ['60 Zeilen, Mitte', 'dem Finger folgt'] },   // Gesten und Klassen zusammen, denn wer zieht, trägt immer beides
    foreign: { red: ['test', 'compare'], file: 'base/viewport.js', from: 'if (e.target === document || e.target === viewport.element) fn(e);', to: 'fn(e);', steps: ['Anderes Rollen'] },
    page: { red: ['test'], file: 'base/viewport.js', from: 'if (e.target === document || e.target === viewport.element) fn(e);', to: 'if (e.target === viewport.element) fn(e);', steps: ['Anderes Rollen'] },
    rebuilt: { red: ['test', 'compare', 'picture'], file: 'base/layout.js', from: "viewport.emit('bar');", to: '', steps: ['60 Zeilen, Mitte', 'Kapsel nach jedem'] },
    later: { red: ['test'], file: 'base/layout.js', from: "viewport.emit('bar');", to: "queueMicrotask(() => viewport.emit('bar'));", steps: ['60 Zeilen, Mitte', 'Kapsel nach jedem'] },   // nicht sofort
    held: { red: ['test'], file: 'beans/scrollview/bean.js', from: 'to(y, smooth = false) { holdTop = null; rollTo(y, smooth); }', to: 'to(y, smooth = false) { rollTo(y, smooth); }', steps: ['App rollt gleich'] },
    structure: { red: ['compare'], file: 'beans/scrollview/bean.js', from: "capsule.dataset.adBean = 'scrollview';", to: "capsule.dataset.adBean = 'scroll';", steps: ['geöffnet'] },
    appearance: { red: ['picture'], file: 'beans/scrollview/bean.css', from: 'background: var(--btn); border: .5px solid var(--btn-rim); box-shadow: var(--shadow-1); color: var(--accent); }', to: 'background: var(--btn); border: .5px solid var(--btn-rim); box-shadow: var(--shadow-1); color: var(--danger); }', steps: ['60 Zeilen, Mitte', 'Griff gehalten'] },
  },
};
