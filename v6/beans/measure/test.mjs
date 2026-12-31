// Prüfungen des Messmodus (Zentralkern-Architektur 7.2 und 15, APD-149). Aufruf: node tests/bean.mjs measure. Zu sehen auf der Seite von presentation, dort steht er im Mehr-Menü der zweiten Kopfzeile.
// F1 bis F12 (APD-27), F-1 bis F-9 (APD-77), APD-149/T-7 aus tests/ablauf.mjs (checkMessung), F-22 und F-23 (APD-67) aus checkNavigation, Q-10 (APD-68), W-67 aus checkWischen, B-16 (APD-36).
// Anderswo geprüft: Platz im Mehr-Menü nach der Darstellung ReiseLogBuch/tests/ablauf-markierung-menues.mjs, Nachspielen der Messungen vom Gerät tests/abspielen.mjs mit ablauf-abspielen. Nur am Gerät: Messung und Teilen.
// Solange gemessen wird, fordert die Bean jedes Bild an. Schritte, die mit laufender Messung enden, halten das an (freeze), sonst ruht die Seite nie
import { splitviewHandle } from '../splitview/handle.mjs';
import { swipeactionsHandle } from '../swipeactions/handle.mjs';
import { textGroesseSetzen } from '../../../tests/ablauf.mjs';
import { measureHandle } from './handle.mjs';

const behaviour = { dark: false }, handle = t => measureHandle(t.page), REST = ['—', '(Text)', '(Text)'], START = ['Messung starten · Für Claude: Bewegungen aufzeichnen', ...REST];
const menu = async t => { const h = handle(t); if (!await h.menus()) await h.openMenu(); await t.settle(); return h; };
const tail = items => items.slice(items.findIndex(i => /Messung/.test(i))), SECRET = 'Geheim';
// Auf einem eigenen Gerät messen, dort stört nichts die nächsten Schritte
const measured = (t, work) => t.onDevice({}, async page => { const h = measureHandle(page), idle = () => page.evaluate(() => window.__idle()), start = async () => { await page.evaluate(() => AD.measureStart({ app: 'Probe', elements: { kopf: '#adLeiste', fehlt: '.gibtesnicht' }, scrollers: { eigen: '#ownScroll' } })); await h.freeze(); }; return work({ page, h, idle, start }); });
const steps = list => `() => { ${list.join('; ')}; }`;

export default {
  invisible: 'Der Messmodus zeichnet nichts, zu sehen ist nur sein Punkt im Menü, und der gehört zu menu.',
  catalog: 'presentation',
  names: ['allowed', 'running', 'head'],
  objects: () => ({ measure: { allowed: AD.measureAllowed, running: AD.measurement && AD.measurement.an, head: AD.measurement?.zeilen.slice(0, 2) } }),
  steps: [
    ['Versteckt (F-1)', async t => {
      const h = handle(t); t.is('APD-27/F1 aus, solange nicht gestartet', [await h.running(), await t.page.evaluate(() => { AD.measureLine('nichts'); AD.measureOff(); return AD.measurement; })], [null, null]); await t.page.locator('#adSeiteMehr').evaluate(b => b.scrollIntoView({ block: 'center' })); await t.settle(); await menu(t);
      t.is('APD-77/F-1 kein Punkt ‚Messung‘, keine doppelte Lücke, Text der Versionszeile nicht auswählbar (F-9)', [await h.item(), (await h.items()).slice(-4), await h.selectable()], [0, ['Schalter (Vorführung)', ...REST], ['none', '']]);
    }],
    ['Kurz gedrückt und weggezogen (F-2, F-4)', async t => {
      const h = await menu(t), row = h.versionRow(); await row.down(); await row.up(); await row.click(); await t.settle(); t.is('APD-77/F-2 kurz: nichts, das Menü bleibt offen', [await h.item(), await h.menus()], [0, 1]); await row.down(); await row.move(20, 0); await t.settle(); await row.up(); t.is('APD-77/F-4 20 px weggezogen: nichts', [await h.item(), await h.menus()], [0, 1]);
    }, behaviour],
    ['Freigeschaltet (F-3)', async t => {
      const h = await menu(t), before = await t.page.evaluate(() => JSON.stringify(localStorage)); await h.versionRow().down(); await t.settle(); t.is('APD-77/F-3 langes Drücken: ‚Messung starten‘ mit Icon und grauer Zeile an seinem Platz, das Menü bleibt offen', [tail(await h.items()), await h.icon(), await h.menus()], [START, 1, 1]);
      const b = await h.box(), size = t.page.viewportSize(); t.ok('R-8.1 ganz auf dem Bildschirm', b.left >= 0 && b.top >= 0 && b.right <= size.width && b.bottom <= size.height); t.is('nichts gespeichert, kein Text ausgewählt (F-9)', [await t.page.evaluate(() => JSON.stringify(localStorage)) === before, (await h.selectable())[1]], [true, '']);
    }],
    ['Menü zu und wieder auf (F-5)', async t => { const h = handle(t); await h.escape(); await t.settle(); await menu(t); t.is('APD-77/F-5 bleibt bis zum Neustart frei', tail(await h.items()), START); }, behaviour],
    ['Gestartet (F2, F12)', async t => {
      const h = handle(t); await h.escape(); await t.settle(); const before = await h.boxes(); await menu(t); await h.choose(); await h.freeze(); await t.settle(); t.is('APD-27/F2 läuft, Menü zu, Schaltfläche frei', [await h.running(), await h.menus(), await h.stack(), (await h.source()).tinted], [true, 0, '', false]); t.ok('APD-27/F12 kein Zeichen auf dem Bildschirm, nichts verschoben', await h.boxes() === before);
      const [head, columns, first] = await h.lines(); t.ok(`Kopf: App, AppDesign, Gerät, Bildschirm, Ränder, Darstellung, Zeit, Bedienungshilfen, Textgröße (${head})`, new RegExp(`^# Messung · Bean-Katalog · AppDesign \\d+\\.\\d+\\.\\d+ · Mozilla.+ · Safari · \\d+×\\d+ @2 · Ränder \\d+/\\d+/\\d+/\\d+ · ${t.theme === 'dark' ? 'dunkel' : 'hell'} · 2026-11-19T13:07:30\\.000Z · Kontrast normal · Bewegung normal · Text \\S+ \\d+$`).test(head));
      t.is('Spalten', columns.split(/\s+/), ['t', 'sy', 'inh', 'sh', 'ih', 'vh', 'vt', 'vvtop', 'kopf', 'fokus', 'lage']); t.ok(`erste Zeile (${first})`, first.endsWith('! start'));
    }],
    ['Läuft', async t => { const h = handle(t); await h.openMenuAfter(42, 1318); await h.freeze(); await t.settle(); t.is('Zeit und Zeilen im Menü', tail(await h.items()), ['Messung beenden und teilen · läuft · 0:42 · 1.318 Zeilen', ...REST]); t.is('mit Icon', await h.icon(), 1); }],
    ['Beendet nach 5 Minuten (F7)', async t => {
      const h = handle(t); await h.escape(); await t.settle(); await h.timeUp(); const last = (await h.lines()).slice(-2); t.is('APD-27/F7 endet von selbst', [await h.running(), last[0].endsWith('! grenze'), last[1]], [false, true, '# Ende nach 301 s · Grenze erreicht']); await t.page.evaluate(() => { AD.measureAllowed = false; });
      await h.openMenuAfter(301, 1400); await t.settle(); t.is('APD-77/F-8 der Punkt bleibt, auch ohne Freischaltung', tail(await h.items()), ['Messung beenden und teilen · beendet · 5:01 · 1.400 Zeilen', ...REST]); await t.page.evaluate(() => { AD.measureAllowed = true; });
    }],
    ['Teilen-Menü offen (APD-149/T-7)', async t => {
      const h = await menu(t); await h.share(); await h.choose(); await t.settle(); t.is('APD-149/T-7 eine laufende Aktion auf dem Stapel, die Schaltfläche bleibt blau, Menü zu', [await h.stack(), (await h.source()).tinted, await h.menus()], ['activity', true, 0]); const [name, type, text] = (await h.files())[0]; t.is('APD-27/F8 Datei', [name, type, text.split('\n').length, text.endsWith('\n')], ['messung-2026-11-19-1407.txt', 'text/plain', 1403, true]);
    }],
    ['Teilen abgebrochen', async t => { const h = handle(t); await h.finish('AbortError'); await t.settle(); t.is('die Messung bleibt, die Schaltfläche ist frei', [await h.running(), await h.stack(), (await h.source()).tinted], [false, '', false]); await h.openMenuAfter(301, 1400); await t.settle(); t.is('und lässt sich noch einmal teilen', tail(await h.items()), ['Messung beenden und teilen · beendet · 5:01 · 1.400 Zeilen', ...REST]); }],
    ['Geteilt', async t => { const h = handle(t); await h.choose(); await t.settle(); await h.finish('shared'); await t.settle(); t.is('abgeschlossen', [await h.running(), await h.stack(), (await h.source()).tinted, (await h.files()).length], [null, '', false, 2]); await h.noShare(); await menu(t); t.is('jetzt beginnt eine neue', tail(await h.items()), START); await h.escape(); await t.settle(); await t.events(); }],
    ['Läuft beim Teilen, ohne Teilen-Menü geladen', async t => {
      await measured(t, async ({ page, h, start, idle }) => { await h.noShare(); await start(); await h.openMenu(); await idle(); const [file] = await Promise.all([page.waitForEvent('download'), h.choose()]); const text = await (await file.createReadStream()).toArray().then(l => Buffer.concat(l).toString()), last = text.trimEnd().split('\n').slice(-2);
        t.is('Datei geladen, Messung beendet und abgeschlossen', [file.suggestedFilename(), last[0].endsWith('! messung beendet'), /^# Ende nach \d+ s$/.test(last[1]), await h.running()], ['messung-2026-11-19-1407.txt', true, true, null]); });
    }, behaviour],
    ['Zeilen (F3 bis F6)', async t => {
      await measured(t, async ({ page, h, start }) => {
        const r = await page.evaluate(async () => {
          const rolle = document.querySelector('#rolle'), box = document.createElement('div'), frames = async n => { for (let i = 0; i < n; i++) await window.__frame(); }; box.innerHTML = '<div id="ownScroll" style="height: 60px; overflow: auto"><div style="height: 400px"></div></div>'; document.querySelector('#bkProbe').prepend(box); document.activeElement?.blur(); await frames(3);
          AD.measureStart({ app: 'Probe', elements: { kopf: '#adLeiste', fehlt: '.gibtesnicht' }, scrollers: { eigen: '#ownScroll' } }); const m = AD.measurement; await frames(10); const quiet = m.zeilen.length; m.zeilen.push('---'); ownScroll.scrollTop = 25; rolle.scrollTop = 40; await frames(6); const added = m.zeilen.slice(quiet + 1), after = m.zeilen.length; await frames(10); AD.measureLine(''); const still = m.zeilen.length === after; AD.measureLine('probe');
          const keys = m.zeilen[1].split(/\s+/), last = Object.fromEntries(m.zeilen.at(-1).split('!')[0].trim().split(/\s+/).map((v, i) => [keys[i], v])), body = m.zeilen.slice(2).filter(z => z !== '---'); delete last.t;
          const real = { sy: scrollY, inh: rolle.scrollTop, sh: document.documentElement.scrollHeight, ih: innerHeight, vh: visualViewport.height, vt: visualViewport.offsetTop, vvtop: 0, kopf: document.querySelector('#adLeiste').getBoundingClientRect().top, fehlt: '-', eigen: 25, fokus: '-', lage: innerWidth > innerHeight ? 'quer' : 'hoch' };
          return { quiet, still, plain: added.some(z => !z.includes('!')), scrolls: added.filter(z => z.includes('!')).map(z => z.slice(z.indexOf('! ') + 2)).sort(), last, real: Object.fromEntries(Object.entries(real).map(([k, v]) => [k, String(typeof v === 'number' ? Math.round(v) : v)])), whole: body.every(z => z.split('!')[0].trim().split(/\s+/).length === keys.length) };
        });
        t.is('APD-27/F6 in Ruhe keine neue Zeile', [r.quiet, r.still], [3, true]); t.is('APD-27/F3 beim Rollen je Bild eine, dazu das Ereignis sofort', [r.plain || r.scrolls.length > 0, r.scrolls], [true, ['scroll ownScroll', 'scroll rolle']]); t.is('APD-27/F4, APD-28/F-17 die Werte sind die der Seite', r.last, r.real); t.ok('so viele Werte wie Spalten', r.whole);
        await page.evaluate(() => { const m = AD.measurement; m.zeilen.length = 0; m.zeilen.push(...Array(19998).fill('x')); AD.measureLine('eins'); }); const almost = await h.running(); await page.evaluate(() => AD.measureLine('zwei')); t.is('endet bei 20 000 Zeilen', [almost, await h.running(), (await h.lines()).length], [true, false, 20001]);
        await start(); const size = page.viewportSize(); await page.setViewportSize({ width: size.height, height: size.width }); await page.waitForFunction(() => AD.measurement.zeilen.at(-1).includes('! ') && AD.measurement.zeilen.some(z => z.endsWith('! resize'))); t.ok('APD-27/F5 gedreht: resize und die neue Lage', (await h.lines()).some(z => z.includes(`${t.phone ? 'quer' : 'hoch'}   ! resize`)));
      });
    }, behaviour],
    ['Ereignisse', async t => {
      await measured(t, async ({ page, h, start }) => {
        await page.evaluate(secret => { const b = document.createElement('div'); b.id = 'own'; b.innerHTML = `<label>${secret} <input id="ownInput"></label><input type="checkbox" id="ownCheck" aria-label="Haken"><div class="eins zwei drei vier" role="button" tabindex="0"><span class="innen">${secret}</span></div><p>${secret}</p>`; document.querySelector('#bkProbe').prepend(b); document.activeElement?.blur(); }, SECRET); await start();
        t.is('Fokus, Eingabe (nur die Länge), Tippen (nur die id)', await h.recorded(steps(["const i = document.querySelector('#ownInput'), k = document.querySelector('#ownCheck'), type = v => { i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); }", 'k.focus()', 'k.blur()', `type('${SECRET}')`, "type('')", "document.querySelector('#own p').click()", "document.querySelector('#own [role=button]').click()", 'k.click()'])), ['focus ownCheck', 'blur ownCheck', 'eingabe 6', 'eingabe 0', 'tippen -', 'tippen -', 'tippen ownCheck', 'eingabe 2']);
        t.is('Fenster', await h.recorded(steps(["window.dispatchEvent(new Event('orientationchange'))", "window.dispatchEvent(new Event('resize'))", "visualViewport.dispatchEvent(new Event('resize'))", "visualViewport.dispatchEvent(new Event('scroll'))", "document.dispatchEvent(new Event('scroll'))"])), ['drehen', 'resize', 'vv resize', 'vv scroll', 'scroll']);
        t.is('Neuaufbau', await h.recorded(steps(["const b = document.createElement('div'); b.id = 'ownNew'; document.body.append(b); AD.setHtml(b, '<i></i>'); b.removeAttribute('id'); b.className = 'neu'; AD.setHtml(b, '<b></b>'); b.remove()"])), ['neuaufbau ownNew', 'neuaufbau neu']);
        t.is('APD-67/F-22 Zeiger mit Lage, Art und Ziel ohne Text; ohne Taste keine Bewegung', (await h.recorded(steps(["const s = document.querySelector('#own .innen'), p = document.querySelector('#own p'), send = (on, type, o) => on.dispatchEvent(new PointerEvent(type, { pointerId: 9, pointerType: 'touch', isPrimary: true, buttons: 1, bubbles: true, cancelable: true, ...o }))",
          "send(s, 'pointerdown', { clientX: 5.6, clientY: 7.2 })", "send(s, 'pointermove', { clientX: 6, clientY: 7 })", "send(s, 'pointermove', { clientX: 6, clientY: 8, buttons: 0 })", "send(p, 'pointerdown', { pointerId: 10, isPrimary: false, clientX: 50, clientY: 60 })", "send(s, 'pointerup', { clientX: 6, clientY: 7, buttons: 0 })", "send(p, 'pointerdown', { pointerType: '', clientX: 1, clientY: 2 })", "send(document.querySelector('#ownInput'), 'pointercancel', { pointerType: 'mouse', clientX: 3, clientY: 4 })"]))).filter(x => x.startsWith('zeiger')),
        ['zeiger down 6 7 touch span.innen in div.eins.zwei.drei[button] @own', 'zeiger move 6 7 touch span.innen in div.eins.zwei.drei[button] @own', 'zeiger down 50 60 touch neben p @own', 'zeiger up 6 7 touch span.innen in div.eins.zwei.drei[button] @own', 'zeiger down 1 2 - p @own', 'zeiger cancel 3 4 mouse ownInput']);
        t.is('APD-67/F-23 touchmove nur beim Wechsel, jede Berührung beginnt neu; touchcancel mit der Zahl der Finger', (await h.recorded(steps(["const p = document.querySelector('#own p'), hold = e => e.preventDefault(), move = (cancelable, held) => { if (held) addEventListener('touchmove', hold, { capture: true, passive: false }); const e = new Event('touchmove', { bubbles: true, cancelable }); e.touches = [{ clientX: 0, clientY: 0 }]; e.changedTouches = e.touches; p.dispatchEvent(e); removeEventListener('touchmove', hold, true); }, down = () => p.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: 0, clientY: 0 }))",
          'down()', 'move(true)', 'move(true)', 'move(true, true)', 'move(false)', 'move(false)', 'down()', 'move(false)', "const c = new Event('touchcancel', { bubbles: true }); c.changedTouches = [1, 2]; p.dispatchEvent(c)"]))).filter(x => x.startsWith('touch')), ['touchmove frei', 'touchmove verhindert', 'touchmove fest', 'touchmove fest', 'touchcancel 2 p @own']);
        const bar = (await h.recorded(steps(["document.querySelector('#adSeiteMehr').click()"]))); t.is('Tippen auf eine Schaltfläche', bar[0], 'tippen adSeiteMehr'); t.ok(`APD-188/T-2 Lage von Menü, Schaltfläche und Leiste (${bar[1]})`, /^menü (-?[\d.]+\/){3}-?[\d.]+ an adSeiteMehr (-?[\d.]+\/){3}-?[\d.]+ leiste (-|(-?[\d.]+\/){3}-?[\d.]+)$/.test(bar[1])); t.ok('nirgends ein Text der Seite', !(await h.lines()).join('\n').includes(SECRET));
      });
    }, behaviour],
    ['Tastatur (B-16)', async t => {
      await measured(t, async ({ page, h, start }) => {
        await page.evaluate(() => { const b = document.createElement('div'); b.innerHTML = '<div style="height: 900px"></div><p id="ownText">Text</p><textarea id="ownArea" aria-label="Notiz"></textarea>'; document.querySelector('#rolle').append(b); const r = document.querySelector('#rolle'); r.scrollTop = r.scrollHeight; }); await h.still(); await start();
        const seen = await h.recorded(`async () => { const f = ownArea, r = document.querySelector('#rolle'), frames = async () => { for (let i = 0; i < 4; i++) await window.__frame(); }; const e = new Event('touchstart', { bubbles: true }); e.touches = [{ clientX: 0, clientY: 0 }]; f.dispatchEvent(e); f.focus({ preventScroll: true }); ownText.click(); await frames(); r.scrollTop -= 100; await frames(); f.blur(); r.scrollTop = 0; await frames(); }`);
        t.is('APD-36/B-16 was AppDesign bei der Tastatur tut, je einmal', seen.filter(x => !/^(scroll|V-3|focus|blur)/.test(x)).map(x => x.replace(/ (\d+) → (\d+)$/, (_, a, b) => b - a === 100 ? ' um 100 px' : ` ${a} → ${b}`)), ['neu fokussiert ownArea', 'klick unterdrückt ownText (Feld ownArea)', 'zurückgestellt ownArea um 100 px', 'platz weg rolle']);
        t.ok(`R-4.5 dazu, wie weit gerollt wird (${seen.filter(x => x.startsWith('V-3'))})`, seen.some(x => /^V-3 ownArea rollt [1-9]\d*$/.test(x)));
      });
    }, behaviour],
    ['Menü neu gestellt, Textgröße gewechselt', async t => {
      await measured(t, async ({ page, h, start }) => {
        await start(); await h.openMenu(); await h.still(); const again = await h.during('menü', async () => { await page.evaluate(() => { dispatchEvent(new Event('resize')); }); await page.waitForTimeout(400); await h.still(); });
        t.ok(`APD-188/T-2 neue Größe bei offenem Menü: wieder seine Lage, unverändert (${again.length}: ${again[0]})`, again.length > 0 && again.every(x => x === again[0] && / an adSeiteMehr /.test(x))); await h.escape(); await h.still();
        await start(); await textGroesseSetzen(page, 'ax5'); t.is('APD-43/W4 Textgröße alt → neu, einmal', (await h.lines()).filter(z => z.includes('! text ')).map(z => z.slice(z.indexOf('! ') + 2)), ['text l → ax5']);
      });
    }, behaviour],
    ['Ohne Messung (F1), Aufzeichnung ersetzt', async t => {
      await measured(t, async ({ page }) => {
        t.is('APD-27/F1 läuft keine Messung, wird auch kein Text dafür gebildet; AD.measureLine und AD.measurement lassen sich setzen', await page.evaluate(() => {
          const box = document.createElement('div'); let asked = 0; Object.defineProperty(box, 'id', { configurable: true, get: () => { asked++; return 'ownProbe'; } }); document.body.append(box);
          AD.setHtml(box, '<i></i>'); const idle = asked, real = AD.measureLine, seen = []; AD.measureLine = text => seen.push(text); AD.setHtml(box, '<b></b>'); const off = seen.length;
          AD.measurement = { an: true }; AD.setHtml(box, '<i></i>'); AD.measurement = { an: false }; AD.setHtml(box, '<b></b>'); AD.measurement = null; AD.measureLine = real; box.remove(); return [idle, off, seen];
        }), [0, 0, ['neuaufbau ownProbe']]);
      });
    }, behaviour],
    ['Gesten (F-22, Q-10, W-67)', async t => {
      await measured(t, async ({ page, h, start }) => {
        const split = splitviewHandle(page), swipe = swipeactionsHandle(page, '#adListe'), kind = t.phone ? 'phone' : 'fest', word = l => l.map(x => x.replace(/ tempo -?\d+\.\d\d$/, ' tempo')), ROW = '[data-id="z1"]'; await swipe.show(); await start();
        const swiped = await h.during('wisch', async () => { await swipe.drag(ROW, [0, 40]); await swipe.release(); await h.still(); await swipe.drag(ROW, [-40, 0]); await swipe.release(); await h.still(); await swipe.drag(ROW, [-60, 0]); await swipe.cancel(); await h.still(); await swipe.drag(ROW, [-120, 0]); await swipe.release(); await h.still(); });
        t.is('W-67 Wischaktionen', swiped, ['wisch kandidat', 'wisch verworfen 0 16', 'wisch kandidat', 'wisch zurück gefedert weg 40', 'wisch kandidat', 'wisch abgebrochen weg 60', 'wisch kandidat', 'wisch offen weg 120']);
        if (!t.phone) { await page.evaluate(() => AD.splitview.hide('primary')); await h.still(); } const at = '#rolle p', own = '#adListe [data-id="z2"]', aim = async target => { await page.locator(target).first().evaluate(e => e.scrollIntoView({ block: 'center' })); return split.pointIn(target); }, go = async (target, dx, dy, end, options) => { await split.drag(await aim(target), dx, dy, options); await split[end](); await h.still(); };
        const moved = word(await h.during('nav', async () => { await go(at, 60, 0, 'release'); await go(at, 160, 0, 'cancel'); await go(at, 0, 40, 'cancel'); await go(at, 5, 0, 'cancel'); await go(at, 60, 0, 'cancel', { hold: 700 }); await go(own, -60, 0, 'cancel'); }));
        await aim(at); const opened = word(await h.during('nav', async () => { await page.evaluate(() => addEventListener('pointerdown', () => AD.presentation.present('menu', [{ label: 'Punkt', act() {} }], { sourceItem: document.querySelector('#adSeiteMehr') }), { once: true })); await split.drag(await split.pointIn(at), 60); await split.cancel(); await h.still(); })); await h.escape(); await h.still();
        const size = page.viewportSize(), turned = word(await h.during('nav', async () => { await split.drag(await aim(at), 160); await page.setViewportSize({ width: size.height, height: size.width }); await page.waitForFunction(() => AD.measurement.zeilen.some(z => z.endsWith('! nav abgebrochen drehen'))); await split.cancel(); })); await page.setViewportSize(size); await page.waitForFunction(([w, h]) => innerWidth === w && innerHeight === h, [size.width, size.height]); await h.still();
        t.is('ein Menü geht dazwischen auf, das Gerät wird gedreht', [opened, turned], [[`nav kandidat ${kind}`, 'nav verworfen offen 12 0'], [`nav kandidat ${kind}`, `nav aktiv ${kind} 32 0`, 'nav abgebrochen drehen']]);
        const over = word(await h.during('nav', async () => { await go(at, t.phone ? 230 : 300, 0, 'release'); }));
        const width = t.phone ? page.viewportSize().width : (await split.layout()).side.width + 20, share = dx => (dx / width).toFixed(2);   // so breit gleitet die Seite bzw. die Seitenleiste mit ihrem Rand
        t.is('APD-67/F-22, APD-68/Q-10 Wischen zwischen Liste und Inhalt', [moved, over], [[`nav kandidat ${kind}`, `nav aktiv ${kind} 12 0`, `nav zurück gefedert weg ${share(60)} tempo`, `nav kandidat ${kind}`, `nav aktiv ${kind} 32 0`, `nav abgebrochen weg ${share(160)} tempo`, `nav kandidat ${kind}`, 'nav verworfen richtung 0 16', `nav kandidat ${kind}`, 'nav abgebrochen vor der entscheidung', `nav kandidat ${kind}`, 'nav verworfen gehalten 12 0', 'nav kein kandidat eigen'], [`nav kandidat ${kind}`, `nav aktiv ${kind} ${t.phone ? 46 : 60} 0`, `nav fertig weg ${share(t.phone ? 230 : 300)} tempo`]]);
      });
    }, behaviour],
    ['Neu geladen (F11, F-6)', async t => {
      await measured(t, async ({ page, h, start, idle }) => { await page.evaluate(() => { AD.measureAllowed = true; }); await start(); await page.reload(); await page.waitForFunction(() => window.__katalog); if (t.phone) await page.locator('#side [data-bean="presentation"]').evaluate(b => b.click()); await page.waitForFunction(() => document.querySelector('#adSeiteMehr')); await h.still(); await h.openMenu(); await idle(); t.is('APD-27/F11 die Messung ist verworfen, APD-77/F-6 der Punkt wieder versteckt', [await h.running(), await h.item()], [null, 0]); });
    }, behaviour],
  ],
  counterchecks: {
    rule: { red: ['test'], both: true, file: 'beans/measure/bean.js', from: "'eingabe ' + (e.target.value?.length ?? 0)", to: "'eingabe ' + e.target.value", steps: ['Ereignisse'] },
    behaviour: { red: ['test', 'compare', 'picture'], file: 'beans/measure/bean.js', from: 'if (!measurement && !measureAllowed) return', to: 'if (false) return', steps: ['Versteckt'] },
    // Schritt 2.2: Anmeldung bei eventLog und bei presentation
    connected: { red: ['test'], file: 'beans/measure/bean.js', from: 'eventLog.connect({ get active() { return measurement?.an; }, write: text => measureLine(text) });', to: '', steps: ['Ereignisse', 'Gesten', 'Menü neu gestellt', 'Tastatur (B-16)', 'Ohne Messung'] },
    silent: { red: ['test'], file: 'base/log.js', from: 'get active() { return !!logRecorder?.active; }', to: 'get active() { return true; }', steps: ['Ohne Messung'] },
    placed: { red: ['test'], file: 'beans/measure/bean.js', from: '  placed: measureMenu,', to: '  placed() {},', steps: ['Ereignisse', 'Menü neu gestellt'] },
    again: { red: ['test'], file: 'beans/presentation/bean.js', from: 'placeAt(h.el, h.source, h.align); menuExtension?.placed(h.el, h.source);', to: 'placeAt(h.el, h.source, h.align);', steps: ['Menü neu gestellt'] },
    reveal: { red: ['test', 'compare', 'picture'], file: 'beans/measure/bean.js', from: 'return items.flatMap(it => it?.messPlatz ? measureMenuItems(it.messPlatz) : [it]); }', to: 'return items; }', steps: ['Versteckt', 'Freigeschaltet'] },
    hidden: { red: ['test', 'compare', 'picture'], file: 'beans/measure/bean.js', from: 'get hidden() { return !measureAllowed; }', to: 'hidden: false', steps: ['Versteckt', 'Freigeschaltet'] },
    structure: { red: ['compare'], file: 'beans/measure/bean.js', from: '${navigator.userAgent} · ${st', to: '${navigator.userAgent} x · ${st', steps: ['Versteckt', 'Freigeschaltet', 'Gestartet'] },
  },
};
