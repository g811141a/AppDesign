// Prüfungen der Bean keyboardlayoutguide (Zentralkern-Architektur 7.2 und 15, APD-149). Aufruf: node tests/bean.mjs keyboardlayoutguide
// Die Tastatur kommt aus dem Safari-Modell (tests/safari.mjs) mit den Messwerten vom Gerät. Nicht hier: Menü und Sprechblase ganz sichtbar in menu und presentation · Fenster in der Mitte, Kopf still beim Ziehen in sheet (R-4.6) ·
// Suchzeile bei offener Tastatur in searchfield und tests/ablauf.mjs · nachgespielte Messungen vom Gerät (tests/recordings/) weiter in ablauf-tastatur-still vom Reiselogbuch
import { checkFieldVisible, checkTastaturStill } from '../../../tests/ablauf.mjs';
import { keyboardHandle } from './handle.mjs';

const LINE = 'bkFiLine', TEXT = 'bkFiText', NOTE = 'bkFiNote', TITLE = 'bkFiTitle', FAB = { hoch: '.ad-scrollview-buttons button:first-child', ende: '.ad-scrollview-buttons button:last-child' }, behaviour = { dark: false };
const device = t => t.phone ? 'iPhone hoch' : 'iPad quer', KEYBOARD = { 'iPhone hoch': 403, 'iPad quer': 428 }, PAGE = { 'iPhone hoch': 812, 'iPad quer': 802 };
const openWindow = async page => { await page.getByRole('button', { name: 'Im Fenster öffnen', exact: true }).click(); await page.waitForFunction(() => document.querySelector('dialog[open] #bkFiNote')); };
const enter = async (page, n) => { for (let i = 0; i < n; i++) await page.keyboard.press('Enter'); };
const lineAndHalf = l => l.caretGap >= 16 + l.line / 2 - 2;   // unter der Zeile mit dem Cursor eine halbe Zeile, dann 16 px bis zur Tastatur
const freshPage = (t, name, size, work) => t.onDevice(size ? { viewport: size, screen: size } : {}, async page => { const h = keyboardHandle(page); await h.install(name); return work(page, h); });
// Jedes Bild von davor bis danach steht still (APD-36), und das Feld ist danach zu sehen. Der Film hängt an der echten Zeit: Kamen unter Last über 100 ms lang keine Bilder, sagt er nichts, dann auf neuer Seite noch einmal,
// höchstens viermal. options(page, h) → Angaben für checkTastaturStill
const still = async (t, name, size, where, options) => {
  let r; for (let i = 0; i < 4 && (!r || r.found.length && r.pause > 100); i++) r = await freshPage(t, name, size, async (page, h) => {
    await page.evaluate(() => { let last = performance.now(); window.__pause = 0; const next = now => { window.__pause = Math.max(window.__pause, now - last); last = now; window.__frame().then(next); }; window.__frame().then(next); });
    const found = await checkTastaturStill(page, { where, ...await options(page, h) }); return { found, pause: await page.evaluate(() => window.__pause) };
  });
  t.is(`R-4.5 ${where}: in jedem Bild still (längste Pause zwischen zwei Bildern ${Math.round(r.pause)} ms)`, r.found, []);
};
const windowField = async page => { await openWindow(page); await page.evaluate(() => window.__idle()); await page.locator(`#${NOTE}`).evaluate(f => f.scrollIntoView({ block: 'nearest' })); };
// Lagen: [Name, Ansicht der Prüfung, Größe]
const DEVICES = [['iPhone hoch', 'iPhone', null], ['iPhone quer', 'iPhone', { width: 874, height: 402 }], ['iPad quer', 'iPad', null], ['iPad hoch', 'iPad', { width: 834, height: 1162 }]];

export default {
  invisible: 'Die Bean zeichnet nichts, sie stellt nur Höhe, Lage und Rollstand ein.',
  catalog: 'field',   // Textfelder auf der Seite und im Fenster
  objects: () => ({ keyboard: { offen: !!window.__safari?.offen } }),
  steps: [
    ['Ohne Tastatur', async t => { const l = await keyboardHandle(t.page).look(LINE), h = PAGE[device(t)]; t.is('Rahmen und Fenster dürfen die ganze Höhe nutzen, oben und unten 10 px Rand', l.vars, { top: 0, height: h, bottom: 0, dialog: h - 20 }); }],
    ['Safari-Modell an', async t => { const h = keyboardHandle(t.page); await h.install(device(t)); await h.toBottom(LINE); }],
    ['Feld unter der Tastatur angetippt', async t => {
      const h = keyboardHandle(t.page), before = await h.look(LINE), visible = PAGE[device(t)] - KEYBOARD[device(t)]; t.ok(`Vorbereitung: das Feld läge unter der Tastatur (${before.gap})`, before.gap < KEYBOARD[device(t)]);
      await h.tap(LINE); await h.opened(); await t.settle(); const l = await h.look(LINE); t.ok(`R-4.5 nur so weit gerollt wie nötig: 16 bis 28 px über der Tastatur (${l.gap})`, l.gap >= 16 && l.gap <= 28); t.is('Fokus, Kopfzeile steht still, Rahmen endet an der Tastatur', [l.focus, l.header, l.vars], [true, 0, { top: 0, height: visible, bottom: KEYBOARD[device(t)], dialog: visible - 20 }]);
      t.is('gemerkt je Gerät, Lage und Art der Tastatur', await t.page.evaluate(() => JSON.parse(localStorage.getItem('appdesign.tastatur'))), { [`${device(t)} text`]: KEYBOARD[device(t)] });
    }],
    ['Feld gewechselt', async t => { const h = keyboardHandle(t.page); await h.toBottom(TEXT); await t.settle(); await h.tap(TEXT); await t.settle(); const l = await h.look(TEXT); t.is('R-4.5 im Inhalt 28 px über der Tastatur, sie bleibt offen, Kopfzeile still', [l.gap, l.open, l.focus, l.header], [28, true, true, 0]); }],
    ['Beim Tippen gewachsen', async t => { const h = keyboardHandle(t.page); await t.page.keyboard.type('a'); await enter(t.page, 14); await t.settle(); const l = await h.look(TEXT); t.ok(`R-4.5 höher als der Platz: die Zeile mit dem Cursor und eine halbe darunter bleiben zu sehen (${l.caretGap})`, l.gap < 28 && lineAndHalf(l) && !l.underTop); }],
    ['Tastatur zu', async t => { const h = keyboardHandle(t.page); await h.leave(); await h.closed(); await t.settle(); const l = await h.look(TEXT); t.is('Rahmen wieder ganz, Kopfzeile still', [l.vars.height, l.vars.bottom, l.header, l.focus], [PAGE[device(t)], 0, 0, false]); }],
    ['Nach oben gerollt', async t => { const h = keyboardHandle(t.page); await t.page.locator(`#${TEXT}`).fill(''); await h.leave(); await h.closed(); await h.scrollTo(TEXT, 0); await t.settle(); t.is('R-4.5 kein leerer Platz unter dem Inhalt', (await h.look(TEXT)).space, 0); }],
    ['Feld schon über der Tastatur', async t => {
      const h = keyboardHandle(t.page); await h.toTop(LINE); await t.settle(); const before = (await h.look(LINE)).scrollTop; await h.tap(LINE); await h.opened(); await t.settle(); const l = await h.look(LINE); t.is('R-4.5 rollt nichts', [l.scrollTop, l.focus], [before, true]);
      await t.page.evaluate(() => { visualViewport.dispatchEvent(new Event('resize')); visualViewport.dispatchEvent(new Event('scroll')); }); await t.settle(); t.is('APD-34/F-3 auch nicht bei der nächsten Meldung von Safari', (await h.look(LINE)).scrollTop, before);
    }],
    ['Zu hohes Feld', async t => {   // 20 Zeilen, höher als der Platz über der Tastatur
      const h = keyboardHandle(t.page); await t.page.evaluate(() => { const f = document.querySelector('#bkFiText'); f.value = Array.from({ length: 20 }, (_, i) => `Zeile ${i + 1}`).join('\n'); AD.field.sizeToFit(f); }); await h.leave(); await h.closed(); await h.toBottom(TEXT); await t.settle(); await h.tap(TEXT); await h.opened(); await t.settle();
      const l = await h.look(TEXT); t.ok(`R-4.5 die letzte Zeile und eine halbe darunter sind zu sehen (${l.caretGap})`, l.focus && lineAndHalf(l)); await h.scrollTo(TEXT, l.scrollTop - 300); await t.page.evaluate(() => { visualViewport.dispatchEvent(new Event('resize')); }); await t.settle(); const back = await h.look(TEXT); t.ok(`R-4.5 bei der nächsten Meldung von Safari wieder (${back.caretGap})`, lineAndHalf(back));
      await h.leave(); await h.closed(); await t.page.evaluate(() => { const f = document.querySelector('#bkFiText'); f.value = ''; AD.field.sizeToFit(f); }); await h.scrollTo(TEXT, 0); await t.settle(); await h.tap(LINE); await h.opened();
    }, behaviour],
    ['Zu hohes Feld, Cursor am Anfang', async t => {   // APD-161/T-10: Tastatur schon offen, die App setzt den Fokus: gleich zur letzten Zeile, nicht erst zum Anfang und dann noch einmal
      await freshPage(t, device(t), null, async (page, h) => {
        await h.toBottom(LINE); await h.tap(LINE); await h.opened(); await page.evaluate(() => window.__idle());
        const r = await page.evaluate(async () => {
          const f = document.querySelector('#bkFiText'), c = f.closest('#app > .rolle'); f.value = Array.from({ length: 20 }, (_, i) => `Zeile ${i + 1}`).join('\n'); AD.field.sizeToFit(f); f.setSelectionRange(0, 0); await window.__idle();
          c.dispatchEvent(new Event('touchstart', { bubbles: true })); c.scrollTop += f.getBoundingClientRect().top - c.getBoundingClientRect().top + 40; const before = c.scrollTop; f.focus({ preventScroll: true }); const first = c.scrollTop, cursor = f.selectionStart === f.value.length;
          await window.__idle(); visualViewport.dispatchEvent(new Event('resize')); await window.__idle(); return { cursor, down: first > before, more: c.scrollTop - first };
        }); const l = await h.look(TEXT); t.is('in einem Schub, der Cursor steht schon am Ende', [r, l.focus && lineAndHalf(l)], [{ cursor: true, down: true, more: 0 }, true]);
      });
    }, behaviour],
    ['Tastatur-Taste', async t => { const h = keyboardHandle(t.page); await h.keyboardKey(); await h.closed(); await t.settle(); t.is('APD-36/B-6 das Feld gibt den Fokus ab', (await h.look(LINE)).focus, false); await h.scrollTo(LINE, 0); }, behaviour],
    // ---------- im Fenster ----------
    ['Fenster, Notiz angetippt', async t => {
      const h = keyboardHandle(t.page); await h.leave(); await h.closed(); await openWindow(t.page); await t.settle(); const before = await h.look(NOTE); await h.tap(NOTE); await h.opened(); await t.settle(); const l = await h.look(NOTE);
      t.is('R-4.5, R-4.6 das Fenster steht über der Tastatur in der Mitte, so hoch wie vorher', [l.dialog.height, Math.abs(l.dialog.top - l.dialog.bottom) <= 1, l.dialog.bottom >= 10], [before.dialog.height, true, true]); t.ok(`R-4.5 Feld mindestens 16 px über der Tastatur (${l.gap})`, l.gap >= 16 && l.focus && l.underTop);
    }],
    ['Fenster, lange Notiz', async t => { const h = keyboardHandle(t.page); await t.page.keyboard.type('a'); await enter(t.page, 25); await t.settle(); const l = await h.look(NOTE); t.ok(`R-4.5 die Zeile mit dem Cursor bleibt zu sehen (${l.caretGap})`, lineAndHalf(l)); t.ok('das Fenster bleibt über der Tastatur', l.dialog.bottom >= 9 && l.dialog.top >= 9); }],
    ['Fenster, Tastatur zu', async t => {
      const h = keyboardHandle(t.page); await h.leave(); await h.closed(); await t.settle();
      // Ob das Fenster schon beim Schließen für den langen Text wächst oder erst beim nächsten Rollen, hängt in WebKit vom Augenblick ab: danach ein Stück rollen
      await h.scrollTo(NOTE, 0); await t.settle(); await h.scrollTo(NOTE, 20); await t.settle(); await h.scrollTo(NOTE, 0); await t.settle(); const l = await h.look(NOTE); t.ok('R-4.6 wieder in der Mitte', Math.abs(l.dialog.top - l.dialog.bottom) <= 1); t.is('kein Platz unter dem Inhalt', l.space, 0);
    }],
    ['Fenster, kurze Notiz, Tastatur zu', async t => {
      const h = keyboardHandle(t.page); await t.page.evaluate(() => document.querySelector('dialog[open]').close()); await t.settle(); await openWindow(t.page); await t.settle(); const before = (await h.look(NOTE)).dialog; await h.tap(NOTE); await h.opened(); await t.settle(); await h.leave(); await h.closed(); await t.settle(); const l = await h.look(NOTE);
      t.is('APD-151/M-19 so hoch wie vorher, ohne Platz unter dem Inhalt', [l.dialog, l.space, l.scrollTop], [before, 0, 0]);
    }],
    ['Drücken im Fenster', async t => {   // Fund 0069/F-1: Beim Drücken gibt das Feld den Fokus ab, das gewachsene Fenster darf erst nach dem Klick in die Mitte rücken
      const h = keyboardHandle(t.page); await h.tap(TITLE); await h.opened(); await t.settle();
      const seen = await t.page.evaluate(async () => {
        const d = document.querySelector('dialog[open]'), head = d.querySelector('h3'), o = { bubbles: true, cancelable: true, pointerId: 9, pointerType: 'mouse', isPrimary: true, clientX: 5, clientY: 5 }, top = () => d.style.top; document.activeElement.blur(); window.__safari.tastatur(false); await window.__idle(); await window.__idle(); const start = top();
        head.dispatchEvent(new PointerEvent('pointerdown', o)); d.querySelector('.dlg-body').insertAdjacentHTML('beforeend', '<div id="klTall" style="height:200px"></div>'); await window.__idle(); await window.__idle(); const held = top(); head.dispatchEvent(new PointerEvent('pointerup', o)); head.dispatchEvent(new MouseEvent('click', o)); await window.__idle(); const after = top(); document.querySelector('#klTall').remove(); return [held === start, parseFloat(after) < parseFloat(start)];
      }); t.is('R-4.4 beim Drücken steht das Fenster, danach rückt es in die Mitte', seen, [true, true]);
    }, behaviour],
    ['Bewegung reduzieren', async t => {
      const style = () => t.page.evaluate(() => { const d = document.querySelector('dialog[open]'), had = d.className; d.classList.add('gleitet'); const up = [getComputedStyle(d).transitionProperty, getComputedStyle(d).transitionDuration]; d.classList.add('runter'); const down = getComputedStyle(d).transitionDuration; d.className = had; return [...up, down]; });
      t.is('R-1.12 gleitet hoch in 0,5 s, runter in 0,25 s', await style(), ['top', '0.5s', '0.25s']); await t.page.emulateMedia({ reducedMotion: 'reduce' }); const [name, , down] = await style(); t.ok(`R-1.9 ohne Gleiten (${name})`, name === 'none' || down === '0s'); await t.page.emulateMedia({ reducedMotion: null });
    }, behaviour],
    ['Fenster zu', async t => { const h = keyboardHandle(t.page); await h.leave(); await h.closed(); await t.page.evaluate(() => document.querySelector('dialog[open]').close()); await t.settle(); }],
    ['Fenster gleitet mit der Tastatur', async t => {   // APD-151/M-8 und M-9. Nachgesehen wird im selben Ereignis, gleich nach der Bean: Das Ziel steht schon, zu sehen ist noch die alte Lage
      await freshPage(t, device(t), null, async (page, h) => {
        await windowField(page); await page.evaluate(() => { const d = document.querySelector('#dlg'), onScreen = y => Math.round(y - visualViewport.offsetTop); window.__glide = []; visualViewport.addEventListener('resize', () => window.__glide.push({ glides: d.classList.contains('gleitet'), down: d.classList.contains('runter'), shown: onScreen(d.getBoundingClientRect().top), target: onScreen(parseFloat(d.style.top)) })); });
        const rest = () => page.waitForFunction(() => { const d = document.querySelector('#dlg'); return !d.classList.contains('gleitet') && Math.abs(d.getBoundingClientRect().top - parseFloat(d.style.top)) < 1; }), first = () => page.evaluate(() => window.__glide.splice(0)[0]); await page.waitForFunction(() => !document.getAnimations().some(a => a.playState === 'running' || a.pending)); await page.evaluate(() => window.__idle()); const start = (await h.look(NOTE)).dialog;
        await h.tap(NOTE); await h.opened(); const up = await first(); await rest(); const above = await h.look(NOTE); await first(); await h.leave(); await h.closed(); const down = await first(); await rest(); const end = (await h.look(NOTE)).dialog;
        t.is('R-1.12 hoch und runter gleitet es, ohne Sprung', [up, down].map(g => [g.glides, g.down, Math.abs(g.target - g.shown) > 20]), [[true, false, true], [true, true, true]]); t.ok(`beim Öffnen beginnt es, wo es stand (${up.shown}, ${start.top})`, Math.abs(up.shown - start.top) <= 1); t.ok(`beim Schließen ebenso (${down.shown}, ${above.dialog.top})`, Math.abs(down.shown - above.dialog.top) <= 1);
        t.is('R-4.6 über der Tastatur in der Mitte, mindestens 10 px, danach wieder wie vorher', [Math.abs(above.dialog.top - above.dialog.bottom) <= 1, above.dialog.bottom >= 10, end], [true, true, start]); t.ok(`R-4.5 Feld mindestens 16 px über ihr (${above.gap})`, above.focus && above.gap >= 16);
      });
    }, behaviour],
    // ---------- jede Lage des Geräts, jedes Bild ----------
    // ↑ nur, wo der Katalog dafür weit genug rollt
    ...DEVICES.flatMap(([name, view, size]) => [
      [`${name}: Feld auf der Seite`, async t => { if (t.view !== view) return; const wide = name === 'iPhone quer';
        await still(t, name, size, `${name}, Seite`, (page, h) => ({ field: `#${LINE}`, wechsel: wide ? null : `#${TEXT}`, taste: view === 'iPad', wischen: true, vorher: () => h.toBottom(LINE) }));
        await freshPage(t, name, size, async (page, h) => t.is(`APD-34 ${name}: zu sehen, Kopfzeile fest`, await checkFieldVisible(page, { field: `#${LINE}`, vorher: () => h.toBottom(LINE), where: name }), []));
        // Alter Fehler: Beim Wechsel ins mehrzeilige Feld mit einer Zeile rutscht am iPhone quer der obere Rand 10 px unter die Kopfzeile, die Zeile selbst ist zu sehen
        if (wide) await freshPage(t, name, size, async (page, h) => { await page.evaluate(() => AD.field.sizeToFit(document.querySelector('#bkFiText'))); await h.toBottom(LINE); await h.tap(LINE); await h.opened(); await page.evaluate(() => window.__idle()); await h.toBottom(TEXT); await h.tap(TEXT); await page.evaluate(() => window.__idle()); const l = await h.look(TEXT);
          t.ok(`R-4.5 die Zeile mit dem Cursor ist zu sehen (${l.caretGap})`, l.focus && l.caretGap >= 16 && l.caretGap + l.line < l.visible - 34); });
      }, behaviour],
      [`${name}: ↑ bei offener Tastatur`, async t => { if (t.view === view && /^(iPhone hoch|iPad quer)$/.test(name)) await still(t, name, size, `${name}, ↑ und ↓`, (page, h) => ({ field: `#${TEXT}`, kapsel: FAB, vorher: () => h.toBottom(TEXT) })); }, behaviour],
      [`${name}: Feld im Fenster`, async t => { if (t.view === view) await still(t, name, size, `${name}, Fenster`, page => ({ field: `#${NOTE}`, wechsel: `#${TITLE}`, taste: view === 'iPad', vorher: () => windowField(page) })); }, behaviour],
    ]),
    ['Andere Tastatur', async t => {   // Ziffern sind am iPhone niedriger, am iPad gleich, ein gemerkter Wert gilt vor der Schätzung
      await freshPage(t, device(t), null, async (page, h) => {
        const need = async set => { await page.evaluate(set); await h.leave(); await page.evaluate(() => window.__idle()); await h.scrollTo(LINE, 0); await h.toBottom(LINE); await page.evaluate(() => window.__idle()); const before = (await h.look(LINE)).scrollTop; const jump = await page.evaluate(id => new Promise(done => { const c = document.querySelector('#app > .rolle'), f = document.getElementById(id); dispatchEvent(new Event('touchstart')); f.addEventListener('focusin', () => done(c.scrollTop), { once: true }); f.focus({ preventScroll: true }); }), LINE); await h.leave(); await h.closed(); return jump - before; };
        const text = await need(() => {}), digits = await need(() => { document.querySelector('#bkFiLine').inputMode = 'decimal'; }); t.is('R-4.5 so viel weniger rollt die Zifferntastatur', text - digits, t.phone ? 27 : 0);
      });
    }, behaviour],
    ['Gemerkte Höhe nach dem Neustart', async t => {   // Gelesen wird beim Laden der Datei. Der erste Fokus rollt nach dem gemerkten Wert, erst danach meldet das Modell die echte Höhe
      const key = `${device(t)} text`, first = stored => t.onDevice({}, async page => {
        if (stored === 'gesperrt') await page.addInitScript(() => { if (localStorage) Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('gesperrt', 'SecurityError'); } }); }); else await page.evaluate(v => { if (v) localStorage.setItem('appdesign.tastatur', v); else localStorage.removeItem('appdesign.tastatur'); }, stored);
        await page.reload(); await page.waitForFunction(() => window.__katalog); await page.click('#side [data-bean="field"]'); await page.evaluate(() => window.__idle()); const h = keyboardHandle(page); await h.install(device(t)); await h.toBottom(LINE); await page.evaluate(() => window.__idle()); const before = (await h.look(LINE)).scrollTop;
        const top = await page.evaluate(id => new Promise(done => { const c = document.querySelector('#app > .rolle'), f = document.getElementById(id); dispatchEvent(new Event('touchstart')); f.addEventListener('focusin', () => done(c.scrollTop), { once: true }); f.focus({ preventScroll: true }); }), LINE); await h.leave(); await h.closed(); return top - before;
      });
      const guessed = await first(null), out = {}; for (const [name, stored] of [['50 px höher gemerkt', JSON.stringify({ [key]: KEYBOARD[device(t)] + 50 })], ['andere Lage gemerkt', '{"iPad hoch text":900}'], ['unlesbar', '{"iP'], ['null', 'null'], ['Speicher gesperrt', 'gesperrt']]) out[name] = await first(stored) - guessed;
      t.is('gilt vor der Schätzung, ohne lesbaren Wert die Schätzung', out, { '50 px höher gemerkt': 50, 'andere Lage gemerkt': 0, unlesbar: 0, null: 0, 'Speicher gesperrt': 0 });
    }, behaviour],
    ['Kein Platz zum Merken', async t => {
      const { stored, errors } = await freshPage(t, device(t), null, async (page, h) => { await page.evaluate(() => { window.__lost = []; addEventListener('unhandledrejection', e => { __lost.push(String(e.reason)); }); Storage.prototype.setItem = () => { throw new DOMException('voll', 'QuotaExceededError'); }; }); await h.toBottom(LINE); await h.tap(LINE); await h.opened(); await page.evaluate(() => window.__idle()); return page.evaluate(() => ({ stored: localStorage.getItem('appdesign.tastatur'), errors: __lost })); });
      t.is('nichts gemerkt, kein Fehler der Seite', [stored, errors], [null, []]);
    }, behaviour],
    ['Verschoben nach dem Drehen', async t => {   // APD-129: Safari lässt die Seite nach dem Drehen verschoben stehen, ohne Tastatur stellt die Bean sie zurück
      t.is('zurück auf 0, aber nicht, solange ein Textfeld den Fokus hat', await t.page.evaluate(async () => { const calls = [], real = window.scrollTo, y = Object.getOwnPropertyDescriptor(window, 'scrollY'), field = document.querySelector('#bkFiLine'), seen = async () => { calls.length = 0; dispatchEvent(new Event('resize')); await window.__idle(); return [...new Set(calls)]; };
        window.scrollTo = (...a) => { calls.push(a.join()); }; Object.defineProperty(window, 'scrollY', { configurable: true, get: () => 62 }); try { const free = await seen(); field.focus({ preventScroll: true }); await window.__idle(); return [free, await seen()]; } finally { field.blur(); window.scrollTo = real; Object.defineProperty(window, 'scrollY', y); await window.__idle(); dispatchEvent(new Event('resize')); } }), [['0,0'], []]);
    }, behaviour],
    // Vom Home-Bildschirm quer → hoch: Rand oben 0, die Seite 62 px verschoben. Beides ist gerichtet, bevor ein anderer Hörer misst (‚--unten-h‘ stellt die Kopfzeile, sie misst). Je Wert zählt das erste Mal
    ['Drehen: zuerst Rand und Verschiebung', async t => {
      await t.onDevice({}, async page => t.is('APD-129 Reihenfolge im resize', await page.evaluate(() => {
        const seen = [], set = CSSStyleDeclaration.prototype.setProperty; Object.defineProperty(navigator, 'standalone', { configurable: true, value: true }); Object.defineProperty(screen, 'height', { configurable: true, get: () => innerHeight + 62 }); Object.defineProperty(window, 'scrollY', { configurable: true, get: () => 62 });
        CSSStyleDeclaration.prototype.setProperty = function (name, ...rest) { seen.push(name); return set.call(this, name, ...rest); }; window.scrollTo = () => { seen.push('scrollTo'); }; dispatchEvent(new Event('resize')); return [...new Set(seen)].filter(n => ['--safe-top', 'scrollTo', '--dlg-max', '--unten-h'].includes(n));
      }), t.phone ? ['--safe-top', 'scrollTo', '--dlg-max', '--unten-h'] : ['scrollTo', '--unten-h', '--dlg-max']));
    }, behaviour],
    ['Drehen, während das Fenster gleitet', async t => {   // APD-168: Beim Drehen steht es sofort, bei einer kleinen Änderung der Höhe gleitet es weiter
      await t.onDevice({}, async page => {
        await openWindow(page); await page.evaluate(() => window.__idle()); await page.evaluate(() => { document.querySelector('#dlg').classList.add('gleitet'); addEventListener('resize', () => { window.__glides = [innerWidth, innerHeight, document.querySelector('#dlg').classList.contains('gleitet')]; }); });
        const { width, height } = page.viewportSize(), sized = async (width, height) => { await page.setViewportSize({ width, height }); await page.waitForFunction(([w, h]) => window.__glides?.[0] === w && window.__glides[1] === h, [width, height]); return page.evaluate(() => window.__glides[2]); };
        t.is('gleitet weiter, gleitet nicht mehr', [await sized(width, height - 60), await sized(height, width)], [true, false]);
      });
    }, behaviour],
    ['Höhe der Seite', async t => {   // APD-36/S-3: Verschiebt Safari den sichtbaren Bereich, wird innerHeight um so viel kleiner. Ohne Rollbereich rollt das Fenster, dann zählt scrollY nicht
      await t.onDevice({}, async page => t.is('unter 500 px gilt der iPhone-Aufbau [450 + 62, 437 + 62, 438 + 62, 500 − 62 beim Federn], ohne Rollbereich [450 + 62, 500 + 62]', await page.evaluate(() => {
        let height, y; for (const [name, get] of [['innerWidth', () => 900], ['innerHeight', () => height], ['scrollY', () => y]]) Object.defineProperty(window, name, { configurable: true, get }); const phone = (h, s) => { height = h; y = s; return AD.isPhone(); };
        const inside = [phone(450, 62), phone(437, 62), phone(438, 62), phone(500, -62)]; document.querySelector('#rolle').classList.remove('rolle'); return [inside, [phone(450, 62), phone(500, 62)]];
      }), [[false, true, false, false], [true, false]]));
    }, behaviour],
  ],
  counterchecks: {
    forgotten: { red: ['test'], file: 'beans/keyboardlayoutguide/bean.js', from: "storagePort.readNow(KB_SPEICHER) || '{}'", to: "'{}'", steps: ['Gemerkte Höhe'] },
    blocked: { red: ['test'], file: 'beans/keyboardlayoutguide/bean.js', from: "let kbGemerkt = {}; try { kbGemerkt = JSON.parse(storagePort.readNow(KB_SPEICHER) || '{}') || {}; } catch {}", to: "let kbGemerkt = JSON.parse(storagePort.readNow(KB_SPEICHER) || '{}') || {};", steps: ['Gemerkte Höhe'], view: 'iPhone' },
    unsaved: { red: ['test'], file: 'beans/keyboardlayoutguide/bean.js', from: '.catch(() => {});   // kein Platz', to: ';   // kein Platz', steps: ['Kein Platz zum Merken'] },
    rule: { red: ['test'], both: true, file: 'beans/keyboardlayoutguide/bean.js', from: 'const abstand = d ? 16 : 28;', to: 'const abstand = d ? 16 : 40;', steps: ['Safari-Modell an', 'Feld unter der Tastatur', 'Feld gewechselt'] },
    behaviour: { red: ['test', 'compare', 'picture'], file: 'beans/keyboardlayoutguide/bean.js', from: "root.setProperty('--vv-h', Math.round(h) + 'px');", to: "root.setProperty('--vv-h', Math.round(h) + 60 + 'px');", steps: ['Safari-Modell an', 'Feld unter der Tastatur'] },
    cursor: { red: ['test'], file: 'beans/keyboardlayoutguide/bean.js', from: 'textInput.moveToEnd(f); ', to: '', steps: ['Zu hohes Feld, Cursor am Anfang'] },
    glide: { red: ['test'], both: true, file: 'beans/keyboardlayoutguide/bean.js', from: "dlg.classList.add('gleitet'); dlg.classList.toggle('runter', !offen);", to: "dlg.classList.toggle('runter', !offen);", steps: ['Fenster gleitet mit'] },
    swapped: { red: ['test'], both: true, file: 'beans/keyboardlayoutguide/bean.js', from: "addEventListener('resize', () => { if (randOben()) placeDialogs(); drehRestWeg(); });", to: "addEventListener('load', () => addEventListener('resize', () => { if (randOben()) placeDialogs(); drehRestWeg(); }));", steps: ['Drehen: zuerst'] },   // der erste Hörer läuft zuletzt
    unplaced: { red: ['test'], both: true, file: 'beans/keyboardlayoutguide/bean.js', from: 'if (randOben()) placeDialogs(); drehRestWeg();', to: 'randOben(); drehRestWeg();', steps: ['Drehen: zuerst'], view: 'iPhone' },
    turning: { red: ['test'], file: 'beans/keyboardlayoutguide/bean.js', from: 'turning: viewport.turning }', to: 'turning: false }', steps: ['Drehen, während'] },
    unturned: { red: ['test'], file: 'beans/scrollview/bean.js', from: 'get turning() { return keepTurning(); }', to: 'get turning() { return true; }', steps: ['Drehen, während'] },
    shifted: { red: ['test'], file: 'base/viewport.js', from: '(viewport.element ? Math.max(0, scrollY) : 0)', to: '0', steps: ['Höhe der Seite'] },
    rolled: { red: ['test'], file: 'base/viewport.js', from: '(viewport.element ? Math.max(0, scrollY) : 0)', to: 'Math.max(0, scrollY)', steps: ['Höhe der Seite'] },
    bounced: { red: ['test'], file: 'base/viewport.js', from: '(viewport.element ? Math.max(0, scrollY) : 0)', to: '(viewport.element ? scrollY : 0)', steps: ['Höhe der Seite'] },
    structure: { red: ['compare'], file: 'beans/keyboardlayoutguide/bean.js', from: "const KB_SPEICHER = 'appdesign.tastatur';", to: "const KB_SPEICHER = 'appdesign.tastatur', KB_NEU = localStorage.setItem('appdesign.neu', '1');", steps: ['Ohne Tastatur'] },
  },
};
