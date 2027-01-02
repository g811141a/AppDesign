// Prüfungen der Bean sheet (Zentralkern-Architektur 7.2 und 15, APD-149). Aufruf: node tests/bean.mjs sheet. Zu sehen auf der Seite von presentation, denn dort öffnen sich die Fenster.
// B-1 bis B-10 (APD-127) und Q-6 (APD-135) stammen aus tests/ablauf.mjs (checkGleiten, checkDialogHead).
// checkSheet (D-1 bis D-21 aus APD-72, M-1 bis M-20 aus APD-151) läuft in tests/presentation.mjs. Hier stehen dieselben Fälle einzeln: Die Prüfung dort wartet feste Zeiten und wurde in WebKit unter Last rot.
// Anderswo geprüft: Stapel, Rückfrage und Ersetzen in presentation, Meldungen (R-4.3) in alert, Lage über der Tastatur (R-4.5, M-8, M-9, M-19) in keyboardlayoutguide, ‚Neues …‘ ohne Einträge (15.23) in ReiseLogBuch/tests/ablauf-leer.mjs, gekürzter Titel (R-2.5) in expansiontooltip, Erfassung in autosave, Vorschau (R-6.4) in quicklook, Liste steht still (R-7.3) in scrollview. Nur am Gerät: Wischgefühl, Tastatur.
import { checkDialogHead, checkGleiten } from '../../../tests/ablauf.mjs';
import { longpressHandle } from '../longpress/handle.mjs';
import { sheetHandle } from './handle.mjs';

const behaviour = { dark: false };
const near = (a, b, d = 1) => Math.abs(a - b) <= d;
const FIELD = '#adTitel', ADD = '#adLeiste [data-command="entry.add"]';
const open = async t => { await t.page.locator(ADD).evaluate(b => b.click()); await t.settle(); return sheetHandle(t.page); };
const present = async (t, ...args) => { const h = sheetHandle(t.page); await h.present(...args); await t.settle(); return h; };
const closeAll = async t => { await t.page.evaluate(() => [...AD.presentation.stack].reverse().forEach(h => AD.presentation.dismiss(h))); await t.settle(); await t.events(); };
const lines = seen => seen.filter(e => !e.startsWith('Stapel'));
const turn = t => { const { width, height } = t.page.viewportSize(); return t.resize(height, width); }, turnBack = t => t.phone ? t.resize(402, 812) : t.resize(1194, 802);
// R-4.6, R-4.8: mittig, 10 px Rand, so hoch wie der Inhalt, höchstens 90 % und mindestens 480 px breit, Ecken rundum, Abdunkelung 35 %, die Seite dahinter bleibt
const checkForm = async (t, h, wide = false) => {
  const l = await h.layout(), { width } = t.page.viewportSize(), text = JSON.stringify(l);
  t.ok(`R-4.6 mittig, mindestens 10 px Rand (${text})`, near(l.left, l.right, 2) && l.top >= 10 && l.bottom >= 10 && (l.scrolls || near(l.top, l.bottom, 2))); if (!l.scrolls) t.ok(`R-4.6 so hoch wie der Inhalt (${text})`, l.empty <= 40);
  t.ok(`R-4.8 Breite (${text})`, wide ? near(l.width, Math.min(1100, width - 24), 1) : l.share <= .901 && l.width >= Math.min(480, width * .9) - 1);
  t.is('R-4.6 Ecken, Abdunkelung 35 %', [l.radius, l.dim, l.backdrop, l.headAt], ['18px', .35, 'rgba(0, 0, 0, 0)', 0]);
};
const LONG = Array.from({ length: 40 }, (_, i) => `<p>Absatz ${i + 1}: ein Satz, damit der Inhalt rollt.</p>`).join('');

export default {
  catalog: 'presentation',
  steps: [
    ['Fenster offen', async t => {
      await t.settle(); const before = await sheetHandle(t.page).page(), h = await open(t); t.is('R-4.6 die Seite dahinter bleibt groß', await h.page(), before); t.is('R-4.4 x links, Titel, Häkchen rechts, grau', [(await h.head()).parts, (await h.head()).blue], [['Abbrechen', 'Neuer Eintrag', 'Fertig'], false]); t.is('44 × 44', (await h.head()).buttons, [[44, 44], [44, 44]]); await checkForm(t, h);
      t.is('R-1.8 heißt wie sein Titel, der Fokus liegt auf dem Fenster', await h.voice(), { name: 'Neuer Eintrag', described: '', focus: 'Fenster' });
    }],
    ['Etwas geändert', async t => { const h = sheetHandle(t.page), before = await h.layout(); await h.fill(FIELD, 'Rom und Florenz, Siena, Lucca und noch viel weiter bis ans Meer'); await t.settle(); t.is('R-4.4 Häkchen blau', (await h.head()).blue, true); const after = await h.layout(); t.is('R-4.6 Breite und Lage bleiben', [after.left, after.width, after.top], [before.left, before.width, before.top]); }],
    ['x fragt', async t => { const h = sheetHandle(t.page); await h.x(); await t.settle(); t.is('R-4.4', [await h.question(), await h.isOpen()], [['Änderungen verwerfen', 'Weiter bearbeiten'], true]); }],
    ['Weiter bearbeiten', async t => { const h = sheetHandle(t.page); await h.answer('Weiter bearbeiten'); await t.settle(); t.is('die Eingabe bleibt', [await h.isOpen(), await t.page.locator(FIELD).inputValue()], [true, 'Rom und Florenz, Siena, Lucca und noch viel weiter bis ans Meer']); }],
    ['Zäh gezogen', async t => { const h = sheetHandle(t.page); await h.drag(0, 200); await t.settle(); const l = await h.layout(); t.ok(`R-4.6 mit Änderungen nur 30 % (${JSON.stringify(l)})`, near(l.shift, 60, 3)); }],
    ['Zäh losgelassen', async t => { const h = sheetHandle(t.page); await h.release(); await t.settle(); t.is('federt zurück, ohne Frage', [(await h.layout()).shift, await h.isOpen(), await h.question()], [0, true, []]); }],
    ['Mit Änderungen weit gezogen', async t => { const h = sheetHandle(t.page); await h.drag(0, t.phone ? 420 : 380); await h.release(); await t.settle(); t.is('R-4.6 bleibt und fragt am x', [(await h.layout()).shift, await h.isOpen(), await h.question()], [0, true, ['Änderungen verwerfen', 'Weiter bearbeiten']]); await h.answer('Weiter bearbeiten'); await t.settle(); }, behaviour],   // zu, sonst liegt die Frage zufällig 0,04 px daneben: Sie misst, kurz bevor das Fenster ganz zurück ist
    ['Verwerfen', async t => { const h = sheetHandle(t.page); if (!(await h.question()).length) { await h.x(); await t.settle(); } await t.events(); await h.answer('Änderungen verwerfen'); await t.settle(); t.is('zu, nichts bleibt übrig', [await h.isOpen(), await h.leftovers(), lines(await t.events())], [false, [0, []], ['Fenster ‚Neuer Eintrag‘ zu · user · returnValue ‚cancel‘']]); t.is('R-1.8 Fokus zurück', (await h.voice()).focus, 'Neuer Eintrag'); }],
    ['Häkchen', async t => { const h = await open(t); await t.events(); await h.check(); await t.settle(); t.is('R-4.4 ohne Änderung schließt es einfach', [await h.isOpen(), await h.leftovers(), lines(await t.events())], [false, [0, []], ['Fenster ‚Neuer Eintrag‘ zu · user · returnValue ‚ok‘']]); }, behaviour],
    ['Gezogen', async t => { const before = await sheetHandle(t.page).page(), h = await open(t), at = (await h.layout()).top; await h.drag(0, 150); await t.settle(); const l = await h.layout(); t.ok(`R-4.6 folgt dem Finger, die Abdunkelung wird heller (${JSON.stringify(l)})`, near(l.shift, 150, 2) && near(l.top, at + 150, 2) && l.dim < .34 && l.dim > .1); t.is('die Seite dahinter bleibt', await h.page(), before); }],
    ['Losgelassen', async t => { const h = sheetHandle(t.page); await h.release(); await t.settle(); t.is('R-4.6 federt zurück', [(await h.layout()).shift, (await h.layout()).dim, await h.isOpen()], [0, .35, true]); }],
    ['Hinauf und waagerecht', async t => { const h = sheetHandle(t.page); await h.drag(0, -120); await t.settle(); t.is('R-4.6 hinauf zieht nicht', (await h.layout()).shift, 0); await h.release(); await t.settle(); await h.drag(150, 40); await t.settle(); t.is('waagerecht auch nicht', (await h.layout()).shift, 0); await h.release(); await t.settle(); await h.drag(0, 7); t.is('erst ab 8 px', (await h.layout()).shift, 0); await h.release(); await t.settle(); t.is('offen', await h.isOpen(), true); }, behaviour],
    ['Abdunkelung angetippt', async t => { const h = sheetHandle(t.page); await t.page.mouse.click(5, t.page.viewportSize().height - 5); await t.settle(); t.is('R-4.6 schließt nicht', await h.isOpen(), true); }, behaviour],
    ['Weit gezogen', async t => { const h = sheetHandle(t.page); await t.events(); await h.drag(0, t.phone ? 420 : 380); await h.release(); await t.settle(); t.is('R-4.6 schließt wie x', [await h.isOpen(), await h.leftovers(), lines(await t.events())], [false, [0, []], ['Fenster ‚Neuer Eintrag‘ zu · user · returnValue ‚cancel‘']]); }, behaviour],
    ['Tasten', async t => {
      let h = await open(t); const order = []; for (let i = 0; i < 4; i++) { await t.page.keyboard.press('Tab'); order.push((await h.voice()).focus); } t.is('R-4.7 Tab bleibt im Fenster', order, ['Abbrechen', 'Fertig', 'adTitel', 'Abbrechen']); await t.page.keyboard.press('Shift+Tab'); t.is('rückwärts mit Umlauf', (await h.voice()).focus, 'adTitel');
      await t.page.locator('#dlgX').focus(); await h.escape(); await t.settle(); t.is('R-4.6 Escape wie x', await h.isOpen(), false); h = await open(t); await t.page.keyboard.press('Meta+.'); await t.settle(); t.is('R-4.7 ⌘. wie Escape', await h.isOpen(), false); await t.events();
    }, behaviour],
    ['Kopf mit allem', async t => {
      const h = await present(t, 'Di, 25.08.2026', '<p>Inhalt</p>', { pager: true, head: { sub: 'Automatisch gespeichert um 14:07' } }); t.is('Zusatzzeile, Kapsel vor dem Häkchen', (await h.head()).parts, ['Abbrechen', 'Di, 25.08.2026', 'Automatisch gespeichert um 14:07', 'Voriger Tag', 'Nächster Tag', 'Fertig']);
      t.is('R-1.8 die Zusatzzeile beschreibt es', [(await h.voice()).name, (await h.voice()).described], ['Di, 25.08.2026', 'Automatisch gespeichert um 14:07']);
    }],
    ['Ohne Häkchen, langer Titel', async t => { await closeAll(t); const h = await present(t, 'Ein Titel, der viel länger ist als der Platz in der Kopfzeile des Fensters am iPhone', '<p>Inhalt</p>', { head: { check: false } }); t.is('x heißt Schließen', (await h.head()).parts[0], 'Schließen'); t.is('kein Häkchen', await t.page.locator('#dlgOk').count(), 0); t.ok('der Titel bleibt einzeilig', (await h.head()).height <= 70); await checkForm(t, h); }],
    ['Langer Inhalt', async t => { await closeAll(t); const h = await present(t, 'Langes Fenster', LONG); t.is('rollt, beginnt oben', [(await h.layout()).scrolls, (await h.layout()).scrolled], [true, 0]); await checkForm(t, h); }],
    ['Langer Inhalt gerollt', async t => { const h = sheetHandle(t.page); await h.scroll(300); await t.settle(); t.is('R-4.6 der Kopf steht still', (await h.layout()).headAt, 0); const p = '.dlg-body p:nth-of-type(12)'; await h.drag(0, 150, p); await t.settle(); t.is('im gerollten Inhalt zieht es nicht', (await h.layout()).shift, 0); await h.release(); await t.settle(); }],
    ['Langer Inhalt, oben gezogen', async t => { const h = sheetHandle(t.page); await h.scroll(0); await h.drag(0, 120, '.dlg-body p:nth-of-type(3)'); await t.settle(); t.ok('R-4.6 ganz oben zieht auch der Inhalt', near((await h.layout()).shift, 120, 2)); await h.release(); await t.settle(); t.is('zurück', (await h.layout()).shift, 0); }, behaviour],
    ['Langes Fenster gedreht', async t => { const h = sheetHandle(t.page); await turn(t); t.is('R-4.6 bleibt offen', await h.isOpen(), true); if (t.phone) t.is('R-2.4 iPhone quer: Kopf 32 px', (await h.head()).buttons, [[32, 32], [32, 32]]); await checkForm(t, h); }],
    ['Langes Fenster zurückgedreht', async t => { await turnBack(t); await checkForm(t, sheetHandle(t.page)); }, behaviour],
    ['Sichere Ränder', async t => {   // wie iPhone mit Statusleiste und Home-Leiste
      const root = (top, side, bottom) => t.page.evaluate(v => { for (const [k, x] of Object.entries(v)) if (x) document.documentElement.style.setProperty(`--safe-${k}`, `${x}px`); else document.documentElement.style.removeProperty(`--safe-${k}`); dispatchEvent(new Event('resize')); }, { top, bottom, left: side, right: side }), h = sheetHandle(t.page);
      await root(59, 0, 34); await t.settle(); const l = await h.layout(); t.ok(`R-4.6 nie unter Statusleiste oder Home-Leiste (${JSON.stringify(l)})`, l.top >= 58.5 && l.bottom >= 33.5 && l.scrolls); if (t.phone) { await turn(t); await root(0, 62, 21); await t.settle(); const q = await h.layout(); t.ok(`R-1.7 quer neben der Aussparung (${JSON.stringify(q)})`, q.left >= 61.5 && q.right >= 61.5 && q.bottom >= 20.5); await turnBack(t); } await root(0, 0, 0); await t.settle(); await checkForm(t, h);
    }, behaviour],
    ['Breites Fenster', async t => { await closeAll(t); const h = await present(t, 'Breites Fenster', '<p>Erfassung und Vorschau.</p>', { wide: true }); await checkForm(t, h, true); }],
    ['Breites Fenster gedreht', async t => { const h = sheetHandle(t.page); await turn(t); const l = await h.layout(); t.ok(`R-4.8 (${JSON.stringify(l)})`, near(l.left, l.right, 2) && l.width <= 1101 && l.left >= 11); }],
    ['Breites Fenster zurückgedreht', async t => { await turnBack(t); await closeAll(t); }],
    ['Kasten und Fuß', async t => { const h = await present(t, 'Eingaben', `<div class="step"><label for="ownA">Name</label><input type="text" id="ownA" value="Rom"></div><div class="step"><label for="ownB">Notiz</label><textarea id="ownB" rows="1">Eine Zeile</textarea></div><p class="warn" id="ownWarn" hidden>Zeitraum überschneidet sich mit einem anderen Eintrag, der einen sehr langen Namen hat, viel länger als die Breite des Fensters.</p><div class="dlg-foot"><button type="button">Fuß</button></div>`); await checkForm(t, h); }],
    ['Meldung beim Tippen', async t => { const h = sheetHandle(t.page), before = (await h.layout()).width; await t.page.evaluate(() => { document.querySelector('#ownWarn').hidden = false; document.querySelector('#ownA').dispatchEvent(new Event('input', { bubbles: true })); }); await t.settle(); t.is('R-4.6 bricht in der vorhandenen Breite um', (await h.layout()).width, before); await checkForm(t, h); }],
    ['Text wächst', async t => { const h = sheetHandle(t.page), size = () => t.page.locator('#ownB').evaluate(e => e.offsetHeight), before = await size(), at = await h.layout(); await h.fill('#ownB', 'Eins\nZwei\nDrei\nVier\nFünf'); await t.settle(); t.ok('das Textfeld wächst mit', await size() > before + 40); const l = await h.layout(); t.is('R-4.6 Lage und Breite bleiben, es wächst nach unten', [l.top, l.left, l.width], [at.top, at.left, at.width]); t.ok('ganz zu sehen', l.bottom >= 10); await closeAll(t); }, behaviour],
    ['Schrift ax5', async t => { await t.textSize('ax5'); const h = await present(t, 'Große Schrift', '<div class="step"><label for="ownA">Name</label><input type="text" id="ownA" value="Rom"></div><p>Ein Absatz mit etwas Text.</p>', { head: { sub: 'Zusatzzeile' } }), l = await h.layout(); t.ok(`R-1.10 passt auf den Bildschirm (${JSON.stringify(l)})`, l.left >= 0 && near(l.left, l.right, 2) && l.top >= 10 && l.bottom >= 10); }, behaviour],
    ['Schrift zurück', async t => { await closeAll(t); await t.textSize(null); }, behaviour],
    ['Bewegung reduzieren', async t => {
      await t.page.emulateMedia({ reducedMotion: 'reduce' }); await t.settle(); await t.page.evaluate(() => { window.moves = []; const animate = Element.prototype.animate; window.ownAnimate = animate; Element.prototype.animate = function (k, o) { moves.push([this.id || this.className, Object.keys(k[0]).join(), o.duration]); return animate.call(this, k, o); }; });
      const h = await open(t); t.is('R-1.9 öffnet mit Überblenden', await t.page.evaluate(() => moves.splice(0).filter(m => /dlg|sheet/.test(m[0]))), [['dlg', 'opacity', 200], ['sheet-scrim', 'opacity', 200]]); await h.drag(0, 100); await t.settle(); t.ok('das Ziehen folgt dem Finger', near((await h.layout()).shift, 100, 2)); await h.release(); t.is('R-4.6 steht nach dem Loslassen sofort am Ziel', (await h.layout()).shift, 0);
      await t.settle(); await t.page.evaluate(() => moves.splice(0)); await h.x(); await t.settle(); t.is('schließt mit Überblenden', await t.page.evaluate(() => { Element.prototype.animate = ownAnimate; return moves.splice(0).filter(m => /dlg|sheet/.test(m[0])).map(m => m.slice(1)); }), [['opacity', 200], ['opacity', 200]]); await t.page.emulateMedia({ reducedMotion: null }); await t.settle(); await t.events();
    }, behaviour],
    ['Zeile danach hervorgehoben (R-7.3)', async t => {
      await t.page.evaluate(() => { const e = document.createElement('div'); e.dataset.keep = 'own'; e.id = 'ownRow'; e.textContent = 'Zeile'; document.querySelector('#bkProbe').prepend(e); }); const h = await present(t, 'Aus einer Zeile', '<p>Inhalt</p>', { sourceItem: '#ownRow' }); t.is('getönt, solange es offen ist', await t.page.locator('#ownRow').evaluate(e => e.classList.contains('on')), true); await h.x();
      t.is('APD-23 2 s voll, dann 1 s ausblenden', await t.page.evaluate(async () => { const e = document.querySelector('#ownRow'); for (let i = 0; i < 60 && !e.getAnimations().length; i++) await new Promise(requestAnimationFrame); const a = e.getAnimations()[0], k = a?.effect.getKeyframes(); return a && [a.effect.getTiming().duration, k.map(x => Math.round(x.computedOffset * 100) / 100), k[0].backgroundColor === k[1].backgroundColor]; }), [3000, [0, .67, 1], true]);
      await present(t, 'Nächstes', '<p>Inhalt</p>', { sourceItem: '#adListe [data-id="z1"]' }); t.is('das nächste Fenster beendet sie', await t.page.locator('#ownRow').evaluate(e => e.getAnimations().length), 0); await closeAll(t); await t.page.evaluate(() => { document.querySelector('#ownRow').remove(); });
    }, behaviour],
    // Ohne Fenster: Die App setzt die Quelle selbst. Alles in einem Aufruf, die Hervorhebung läuft in echter Zeit
    ['Hervorhebung endet mit der nächsten Quelle', async t => {
      await t.settle(); t.is('APD-23 [vorher, bei der Meldung change, sofort danach]', await t.page.evaluate(async () => {
        const s = AD.sourcehighlight, probe = document.querySelector('#bkProbe'), rows = ['ownRow', 'ownNext'].map(id => { const e = document.createElement('div'); e.dataset.keep = e.id = id; e.textContent = 'Zeile'; return e; }), [row] = rows; probe.prepend(...rows);
        const lit = () => row.getAnimations().length, out = {}, run = async (name, act, closed) => {
          AD.presentation.present('sheet', `<form method="dialog">${AD.dlgHead('Aus einer Zeile')}<div class="dlg-body"><p>Inhalt</p></div></form>`, { sourceItem: '#ownRow' }); await __idle(); if (closed) AD.dlg.addEventListener('close', closed, { once: true }); document.querySelector('#dlgX').click();
          for (let i = 0; i < 60 && !lit(); i++) await new Promise(requestAnimationFrame); const seen = [lit()], off = s.on('change', () => seen.push(lit())); act(); off(); seen.push(lit()); out[name] = seen; s.sourceItem = ''; s.release('#ownNext'); row.getAnimations().forEach(a => a.cancel()); await __idle();
        };
        await run('andere Quelle', () => { s.sourceItem = '#ownNext'; }); await run('dieselbe noch einmal', () => { s.sourceItem = '#ownNext'; }, () => { s.sourceItem = '#ownNext'; }); await run('keine Quelle', () => { s.sourceItem = ''; }); await run('nur gehalten', () => s.hold('#ownNext'));
        rows.forEach(e => e.remove()); return out;
      }), { 'andere Quelle': [1, 0, 0], 'dieselbe noch einmal': [1, 0], 'keine Quelle': [1, 1], 'nur gehalten': [1, 1, 1] }); await closeAll(t);
    }, behaviour],
    ['Kopfzeile wie im Ablauf geprüft', async t => { await t.settle(); t.is('APD-135/Q-6', await checkDialogHead(t.page, { open: () => t.page.click(ADD), change: () => t.page.fill(FIELD, 'Rom und Florenz') }), []); await t.settle(); await t.events(); }, behaviour],
    ['Gleiten (B-1 bis B-10)', async t => { await t.settle(); t.is('R-1.12, APD-127', await checkGleiten(t.page, { blatt: () => t.page.click(ADD) }), []); await closeAll(t); }, behaviour],
    ['Schnell gewischt', async t => {
      const h = await open(t); await h.flick(20); await t.settle(); t.is('APD-72/D-6 kurz und langsam: bleibt', await h.isOpen(), true); await h.flick(60); await t.settle(); t.is('R-4.6 kurz und schnell: zu', [await h.isOpen(), await h.leftovers()], [false, [0, []]]);
      await open(t); await h.flick(-60); await t.settle(); t.is('hinauf: bleibt', await h.isOpen(), true); await h.flick(60, { cancel: true }); await t.settle(); t.is('vom System abgebrochen: bleibt', [await h.isOpen(), (await h.layout()).shift], [true, 0]); await closeAll(t);
    }, behaviour],
    ['Im Gleiten angefasst', async t => { const h = sheetHandle(t.page), r = await h.grab(ADD); t.ok(`APD-72/D-8 hält dort an, wo es gerade ist (${JSON.stringify(r)})`, r.from > 20 && Math.abs(r.at - r.from - 20) <= 3); await t.settle(); t.is('danach offen in der Mitte', [(await h.layout()).shift, await h.isOpen()], [0, true]); await closeAll(t); }, behaviour],
    // nachgebildeter Finger: Eine Maus nähme dem Feld schon beim Aufsetzen den Fokus
    ['Tastatur schließt zuerst', async t => {
      const h = await present(t, 'Eingaben', `<div class="step"><label for="ownA">Name</label><input type="text" id="ownA" value="Rom"></div>${LONG}`), pull = async (target, ...way) => { const f = longpressHandle(t.page, `#dlg ${target}`), seen = []; await t.page.locator('#ownA').evaluate(e => e.focus({ preventScroll: true })); await f.down(); for (const dy of way) { await f.move(0, dy); await t.settle(); seen.push([(await h.voice()).focus === 'ownA', Math.round((await h.layout()).shift)]); } await f.up(); await t.settle(); return seen; };
      t.is('R-4.6 am Kopf: Tastatur zu, das Fenster folgt', await pull('.dlg-head h3', 5, 60, 100), [[true, 0], [false, 60], [false, 100]]); t.is('APD-71 auf dem Feld: ebenso', await pull('#ownA', 5, 100), [[true, 0], [false, 100]]); await h.scroll(400); await t.settle();
      t.is('im gerollten Inhalt daneben: Tastatur zu, das Fenster bleibt', await pull('.dlg-body p:nth-of-type(14)', 80), [[false, 0]]); t.is('APD-73 erst hinauf: sie bleibt, danach hinunter: sie geht zu', await pull('.dlg-body p:nth-of-type(14)', -60, -55, -20), [[true, 0], [true, 0], [false, 0]]); t.is('waagerecht: sie bleibt', await (async () => { await t.page.locator('#ownA').evaluate(e => e.focus({ preventScroll: true })); const f = longpressHandle(t.page, '#dlg .dlg-head h3'); await f.down(); await f.move(60, 10); await f.up(); return (await h.voice()).focus; })(), 'ownA'); await closeAll(t);
    }, behaviour],
    // Bis 5.26.0 blieb das Fenster dann tiefer stehen, auch wenn beide Finger weg waren. Deshalb nur am neuen, auf einer eigenen Seite
    ['Zweiter Finger bricht ab (Schritt 2.5)', async t => {
      if (t.side === 'neu') await t.onDevice({}, async page => {
        const h = sheetHandle(page), idle = () => page.evaluate(() => window.__idle()); await h.present('Zwei Finger', '<p>Inhalt</p>'); await idle(); await page.waitForFunction(() => !document.documentElement.classList.contains('sheet-gliding'));
        t.is('[gezogen, gleich danach abgebrochen, zurück, folgt dem ersten Finger nicht mehr, nächster Zug folgt]', await page.evaluate(async () => {
          const d = document.querySelector('#dlg'), title = d.querySelector('h3'), r = title.getBoundingClientRect(), H = document.documentElement.classList, out = {};
          const shift = () => Math.round(parseFloat((getComputedStyle(d).translate.split(' ')[1]) ?? 0) || 0), still = async () => { do await window.__frame(); while (H.contains('sheet-gliding')); return [shift(), H.contains('sheet-dragging')]; };
          const send = (on, type, dy, id = 71, isPrimary = id === 71) => on.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', isPrimary, clientX: r.x + 20, clientY: r.y + 10 + dy, buttons: type === 'pointerup' ? 0 : 1, bubbles: true, cancelable: true }));
          const ends = { 'im Fenster': () => send(d.querySelector('.dlg-body p'), 'pointerdown', 40, 72), 'auf der Abdunkelung': () => send(d, 'pointerdown', -900, 72), 'das Ende des ersten kam nie an': () => send(title, 'pointerdown', 0, 73, true), abgebrochen: () => send(title, 'pointercancel', 80) };
          for (const [name, end] of Object.entries(ends)) {
            send(title, 'pointerdown', 0); send(title, 'pointermove', 40); send(title, 'pointermove', 80); const pulled = shift(); end(); const gliding = H.contains('sheet-gliding') && !H.contains('sheet-dragging'); send(title, 'pointermove', 120); const back = await still();
            for (const id of [71, 72, 73]) send(title, 'pointerup', 120, id, id !== 72); const after = await still(); send(title, 'pointerdown', 0); send(title, 'pointermove', 60); out[name] = [pulled, gliding, ...back, ...after, shift(), d.open]; send(title, 'pointercancel', 60); await still();
          }
          return out;
        }), Object.fromEntries(['im Fenster', 'auf der Abdunkelung', 'das Ende des ersten kam nie an', 'abgebrochen'].map(n => [n, [80, true, 0, false, 0, false, 60, true]])));
      });
    }, behaviour],
    // Chromium lässt ein zweites cancel ohne Bedienung dazwischen nicht aufhalten: Bis 5.26.0 schloss das fünfte Escape das Fenster mit den Änderungen, ohne zu fragen
    ['Escape fragt jedes Mal (Schritt 2.5)', async t => {
      if (t.side === 'neu') await t.onDevice({}, async page => {
        const h = sheetHandle(page), idle = () => page.evaluate(() => window.__idle()), seen = []; await page.locator(ADD).evaluate(b => b.click()); await page.locator(FIELD).click(); await page.keyboard.type('Rom'); await page.evaluate(() => { window.native = 0; AD.dlg.addEventListener('cancel', e => { if (e.isTrusted) window.native++; }); });
        for (let i = 0; i < 8; i++) { await page.keyboard.press('Escape'); await idle(); seen.push([await h.isOpen(), (await h.question()).length]); } t.is('[offen, Schaltflächen der Frage]', seen, Array.from({ length: 8 }, (_, i) => [true, i % 2 ? 0 : 2])); t.is('der Browser schließt nie selbst', await page.evaluate(() => window.native), 0);
        // geprüft wird nur, ob die Bean die Taste durchlässt: WebKit öffnet die Frage auf ein nachgebildetes Escape von selbst
        t.is('mitten in einer Eingabe mit Vorschlägen gehört Escape der Tastatur, sonst der Bean', await page.locator(FIELD).evaluate(f => { f.focus(); return [true, false].map(isComposing => f.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', isComposing, bubbles: true, cancelable: true }))); }), [true, false]);
      });
    }, behaviour],
    ['Haken der App', async t => {
      await closeAll(t); t.is('onDialogOpen läuft vor jedem neuen Inhalt, auch beim Ersetzen im offenen Fenster', await t.page.evaluate(async () => {
        const seen = [], title = () => document.querySelector('#dlg h3')?.textContent, content = name => `<form method="dialog">${AD.dlgHead(name)}<div class="dlg-body"><p>Inhalt</p></div></form>`; window.onDialogOpen = () => seen.push([AD.dlg.open, title() === 'Eins']);
        const sheet = AD.presentation.present('sheet', content('Eins')); await __idle(); sheet.replace(content('Zwei')); await __idle(); delete window.onDialogOpen; sheet.dismiss(); await __idle(); return seen;
      }), [[false, false], [true, true]]); await closeAll(t);
    }, behaviour],
    // 9 px: weit genug, dass das Fenster folgt (8 px), und nah genug, dass langes Drücken noch gilt (10 px). Bliebe das Ziehen hängen, käme die Großanzeige nie wieder
    ['Ziehen und Großanzeige (R-2.6)', async t => {
      await closeAll(t); await t.textSize('ax1'); const { width, height } = t.page.viewportSize(), out = {}, body = '<p>Inhalt</p>', call = work => t.page.evaluate(work), shown = () => call(() => AD.largecontentviewer.current?.getAttribute('aria-label') ?? null), shut = () => call(() => AD.presentation.dismiss(AD.presentation.top));
      let h = await present(t, 'Ziehen', body); const f = longpressHandle(t.page, '#dlgX');
      const ends = {
        losgelassen: () => f.up(), abgebrochen: () => f.cancel(), gedreht: async () => { await t.resize(height, width); await f.cancel(); await t.resize(width, height); }, geschlossen: async () => { await shut(); return longpressHandle(t.page, t.phone ? '#back' : '#sideMore'); },   // dann auf einer Schaltfläche der Seite
        'zweiter Finger': async () => { await call(() => { for (const type of ['pointerdown', 'pointerup']) document.querySelector('#dlg').dispatchEvent(new PointerEvent(type, { pointerId: 48, isPrimary: false, bubbles: true, cancelable: true })); }); await t.settle(); await f.cancel(); },
      };
      for (const [name, end] of Object.entries(ends)) {
        await f.down(); await f.move(0, 9); await t.settle(); const during = [(await h.layout()).shift, await shown()]; const next = await end() ?? f; await t.settle(); if (next === f && !await h.isOpen()) h = await present(t, 'Ziehen', body);
        await next.down(); await t.settle(); out[name] = [...during, await shown()]; await next.cancel(); await t.settle(); if (next !== f) h = await present(t, 'Ziehen', body);
      }
      t.is('[so weit folgt das Fenster, dabei gezeigt, danach gezeigt]', out, { ...Object.fromEntries(Object.keys(ends).map(n => [n, [9, null, 'Abbrechen']])), geschlossen: [9, null, t.phone ? 'AD-Beans' : 'Mehr'] }); await closeAll(t); await t.textSize(null);
    }, behaviour],
  ],
  counterchecks: {
    rule: { red: ['test'], both: true, file: 'beans/sheet/bean.js', from: "aria-label=\"${check ? 'Abbrechen' : 'Schließen'}\"", to: "aria-label=\"${check ? 'Schließen' : 'Abbrechen'}\"", steps: ['Fenster offen'] },
    behaviour: { red: ['test', 'compare', 'picture'], file: 'beans/sheet/bean.js', from: 'if (o > 0 && sheetDirty?.()) o *= SHEET_RESISTANCE;', to: '', steps: ['Fenster offen', 'Etwas geändert', 'Zäh gezogen'] },
    unreported: { red: ['test'], file: 'beans/sheet/bean.js', from: "gesture.add('window', { get active() { return sheetDrag?.active; } });", to: '', steps: ['Ziehen und Großanzeige'] },
    stuck: { red: ['test'], file: 'beans/sheet/bean.js', from: 'get active() { return sheetDrag?.active; }', to: 'get active() { return this.on ||= sheetDrag?.active; }', steps: ['Ziehen und Großanzeige'] },   // das Ziehen bleibt hängen: die Großanzeige kommt nie wieder
    closedStuck: { red: ['test'], both: true, file: 'beans/sheet/bean.js', from: "if (!H.classList.contains('sheet-open')) return;\n  sheetDrag = null;", to: "if (!H.classList.contains('sheet-open')) return;", steps: ['Ziehen und Großanzeige'] },
    unheard: { red: ['test'], file: 'beans/sheet/bean.js', from: 'onNextSource(endReveal);', to: '', steps: ['Hervorhebung endet'] },
    later: { red: ['test'], file: 'beans/sourcehighlight/bean.js', from: 'if (v) nextSourceListeners.forEach(fn => fn());', to: 'if (v) queueMicrotask(() => nextSourceListeners.forEach(fn => fn()));', steps: ['Hervorhebung endet'] },   // nicht sofort
    same: { red: ['test'], file: 'beans/sourcehighlight/bean.js', from: 'if (v) nextSourceListeners', to: 'if (v && v !== quelle) nextSourceListeners', steps: ['Hervorhebung endet'] },   // dieselbe Quelle noch einmal zählt auch
    freed: { red: ['test'], file: 'beans/sourcehighlight/bean.js', from: 'if (v) nextSourceListeners', to: 'nextSourceListeners', steps: ['Hervorhebung endet'] },   // beim Freigeben läuft sie weiter
    second: { red: ['test'], file: 'beans/sheet/bean.js', from: 'if (sheetDrag) releaseSheet({ pointerId: sheetDrag.id, timeStamp: e.timeStamp }, true);', to: 'sheetDrag = null;', steps: ['Zweiter Finger bricht ab'] },
    escape: { red: ['test'], file: 'beans/sheet/bean.js', from: "if (d === dlg && e.key === 'Escape' && !e.isComposing) {", to: "if (d === dlg && e.key === 'Escape') {", steps: ['Escape fragt jedes Mal'] },
    escapeAsked: { red: ['test'], file: 'beans/sheet/bean.js', from: "verbrauchen(e); dlg.dispatchEvent(new Event('cancel', { cancelable: true })); return; }", to: '}', steps: ['Escape fragt jedes Mal'] },
    hook: { red: ['test'], file: 'base/namespace.js', from: "viewport.on('content', () => window.onDialogOpen?.());", to: '', steps: ['Haken der App'] },
    structure: { red: ['compare'], file: 'beans/sheet/bean.js', from: "if (s) { s.id ||= d.id + 'Zusatz'; d.setAttribute('aria-describedby', s.id); } else d.removeAttribute('aria-describedby');", to: "d.setAttribute('aria-describedby', 'x');", steps: ['Ohne Häkchen'] },
    appearance: { red: ['picture'], file: 'beans/sheet/bean.css', from: 'dialog::backdrop { background: rgba(0,0,0,.35); }', to: 'dialog::backdrop { background: rgba(0,0,0,.35); } .dlg-head h3 { color: #060; }', steps: ['Fenster offen'] },
    contrast: { red: ['accessibility'], both: true, file: 'beans/sheet/bean.css', from: 'dialog::backdrop { background: rgba(0,0,0,.35); }', to: 'dialog::backdrop { background: rgba(0,0,0,.35); } .dlg-head h3 { color: #aaa; }', steps: ['Fenster offen'], theme: 'light' },   // im Fenster misst axe-core nicht, die eigene Rechnung schon
  },
};
