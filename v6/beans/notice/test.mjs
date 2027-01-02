// Prüfungen der Bean notice (Zentralkern-Architektur 7.2 und 15, APD-149). Aufruf: node tests/bean.mjs notice. Der Fall S-98 (APD-149) stammt aus tests/katalog.mjs.
// Anderswo geprüft: R-3.10 im Hinweisfenster in alert, in der Backup-Kachel in backup, leerer Zustand in tests/hig.mjs (masseStile); R-1.13 Steckbrief gegen Code in tests/beans.mjs; R-10.10 ‚Neue Version‘ in application und serviceworker.
import { noticeHandle } from './handle.mjs';

const BOX = '#bkNotice', CARD = '.ad-notice.floating', behaviour = { dark: false }, light = { dark: false };
const COLOURS = { light: 'rgb(255, 247, 234) rgb(243, 215, 166)', dark: 'rgb(43, 33, 18) rgb(94, 69, 25)' };
// In die Mitte rollen und die Leiste erst dann neu zeichnen lassen: Chromium behält sonst beim Rollen zufällig die alte Zeichnung einer stehenden Leiste, einen halben Bildpunkt daneben
const place = page => page.evaluate(async () => { const n = document.querySelector('#bkNotice'), s = document.querySelector('#rolle'); if (!n) return; n.scrollIntoView({ block: 'center' }); await __idle(); const at = s.scrollTop; n.style.display = 'none'; await __idle(); await __idle(); n.style.display = ''; s.scrollTop = at; await __idle(); });
const show = async (t, kind) => { await t.page.locator(`[data-n="${kind}"]`).click(); await place(t.page); await t.settle(); return noticeHandle(t.page, BOX); };
const box = (kind, text, narrow = () => true, size) => async t => { if (size) await t.textSize(size); const h = await show(t, kind); t.is('R-3.10 mittig, Schaltfläche in ihrer Breite', await h.centred(), { align: 'center', buttons: true, narrow: narrow(t), strip: false }); t.is('Text', (await h.text()).split(/\n+/).map(x => x.trim()).filter(Boolean), text); };
const checkBar = async (t, h, closable, size) => {
  const m = await h.layout(); t.is('APD-149/S-98 Farben', m.colours, COLOURS[t.theme]); t.is('APD-149/S-98 Radius, Innenabstand, Abstand, Symbol', m.sizes, '16px 12px 14px 12px 26');
  t.is('APD-149/S-98 R-3.10 Text links, steht unter der Kopfzeile fest (ab AX1 rollt sie mit), role', [m.align, m.position, m.role], ['left', /^ax/.test(size) ? 'static' : 'sticky', 'status']); t.is('APD-149/S-98 x', m.close, closable ? 'Hinweis ausblenden' : null); t.is('APD-149/S-98 R-6.3 nichts ragt hinaus', m.overhang, []);
  if (t.phone) t.is('APD-149/S-98 Schaltfläche unter dem Text, bündig', [m.below, m.flush], [true, true]); if (!size) t.ok('APD-149/S-98 x auf der Mitte der Schaltfläche', m.level);
};
const bar = (kind, size) => async t => { if (size) await t.textSize(size); await checkBar(t, await show(t, kind), kind === 'leisteX', size); };
// eigene Hinweise für das, was die Vorführung nicht zeigt; element: neu vor der Vorführung oder am Ende der Seite
const create = (page, options, where = 'probe') => page.evaluate(([options, where]) => { window.own?.remove(); const e = document.createElement('div'); e.id = 'ownNotice'; if (where === 'probe') document.querySelector('#bkProbe').prepend(e); else document.body.append(e); window.own = AD.createNotice(e, options); own.on('action', x => protokoll('own action', x.id)); own.on('close', () => protokoll('own close')); }, [options, where]);

export default {
  objects: () => window.own ? { own: window.own } : {},
  steps: [
    ['Nur Text', box('nur', ['✅ Teilen-Menü abgeschlossen.'])],
    ['Mit Detail', box('detail', ['💾 Denk daran, auch ein Backup zu erstellen.', 'Letztes Backup erstellt am 19.11.2026.'])],
    ['Mit Schaltfläche', box('knopf', ['💾 Denk daran, auch ein Backup zu erstellen.', 'Letztes Backup erstellt am 19.11.2026.', 'Backup erstellen'])],
    ['Schaltfläche angetippt', async t => { const h = noticeHandle(t.page, BOX); await t.events(); await h.tap('Backup erstellen'); t.is('action mit id, der Kasten bleibt', [await t.events(), await h.there()], [['action – bkNow'], 1]); }, behaviour],
    ['Leiste', bar('leiste')],
    ['Leiste mit x', bar('leisteX')],
    ['Leiste steht beim Rollen', async t => {
      const h = noticeHandle(t.page, BOX); await t.page.evaluate(() => { const n = document.querySelector('#bkNotice'), s = document.querySelector('#rolle'); s.scrollTop += n.getBoundingClientRect().top - s.getBoundingClientRect().top + 30; }); await t.settle();
      const r = await t.page.evaluate(() => ({ top: document.querySelector('#bkNotice').getBoundingClientRect().top, edge: document.querySelector('#rolle').getBoundingClientRect().top, probe: document.querySelector('#bkProbe').getBoundingClientRect().top })); t.ok(`R-3.10 steht fest, solange ihr Bereich zu sehen ist (${JSON.stringify(r)})`, r.probe < r.top && Math.abs(r.top - r.edge) <= 1); t.is('noch da', await h.there(), 1);
    }],
    ['Leiste: Schaltfläche', async t => { const h = await show(t, 'leisteX'); await t.events(); await h.tap('Entsperren'); t.is('APD-149/S-98 action mit id', await t.events(), ['action – bkUnlock']); }, behaviour],
    ['Leiste: x', async t => { const h = noticeHandle(t.page, BOX); await t.events(); await h.close(); await t.settle(); t.is('APD-149/S-98 close, Leiste weg', [await t.events(), await h.there()], [['close'], 0]); }],
    ['Leiste xxxl', bar('leisteX', 'xxxl'), light], ['Leiste ax1', bar('leisteX', 'ax1'), light], ['Leiste ax5', bar('leisteX', 'ax5'), light], ['Leiste ax5 ohne x', bar('leiste', 'ax5'), light], ['Kasten ax5', box('knopf', ['💾 Denk daran, auch ein Backup zu erstellen.', 'Letztes Backup erstellt am 19.11.2026.', 'Backup erstellen'], t => !t.phone, 'ax5'), light],
    ['Schrift zurück', async t => { await t.textSize(null); }, light],
    ['Zurück zum Kasten', async t => { await show(t, 'leiste'); const h = await show(t, 'knopf'); t.is('APD-149/S-98 mittig, ohne Leiste', [(await h.centred()).align, (await h.centred()).strip, await t.page.locator('#bkNotice.bar').count()], ['center', false, 0]); }, behaviour],
    ['Karte', async t => {
      await t.page.locator('[data-n="karte"]').click(); await t.settle(); const h = noticeHandle(t.page, CARD), p = await h.place(), m = await h.layout(); t.ok(`mittig im freien Bereich, unten, ganz zu sehen (${JSON.stringify(p)})`, p.offset <= 1 && p.bottom >= 20 && p.left >= 0 && p.right >= 0 && p.width <= 421);
      t.is('R-3.10 Text links, schwebt, ohne role (angesagt wird sie von dem, der sie zeigt)', [m.align, m.position, m.role, m.close, m.overhang], ['left', 'fixed', null, 'Hinweis ausblenden', []]);
    }],
    ['Karte bleibt beim Rollen', async t => { const h = noticeHandle(t.page, CARD), buttons = () => t.page.locator('.ad-scrollview-buttons').evaluate(b => b.getBoundingClientRect().top), top = (await h.place()).top; await t.page.locator('#rolle').evaluate(s => { s.scrollTop = s.scrollHeight; }); await t.settle(); const p = await h.place(); t.ok(`steht noch da, am iPhone 10 px über ‚Nach oben / Ans Ende‘ (${JSON.stringify([top, p, await buttons()])})`, t.phone ? Math.abs(t.page.viewportSize().height - p.bottom + 10 - await buttons()) <= 1 : p.top === top); await t.page.locator('[data-n="nur"]').click(); await t.settle(); t.is('sperrt nichts', await t.page.locator('#bkNotice').innerText(), '✅ Teilen-Menü abgeschlossen.'); }],
    ['Karte schmaler', async t => { const size = t.page.viewportSize(); await (t.phone ? t.resize(size.height, size.width) : t.resize(700, size.height)); const p = await noticeHandle(t.page, CARD).place(); t.ok(`nach der neuen Größe wieder mittig (${JSON.stringify(p)})`, p.offset <= 1 && p.left >= 0 && p.right >= 0); }],
    ['Größe zurück', async t => { await (t.phone ? t.resize(402, 812) : t.resize(1194, 802)); }],
    ['Karte ax5', async t => { await t.textSize('ax5'); const h = noticeHandle(t.page, CARD), p = await h.place(); t.is('R-6.3 nichts ragt hinaus', (await h.layout()).overhang, []); t.ok(`ganz zu sehen (${JSON.stringify(p)})`, p.top >= 0 && p.left >= 0 && p.right >= 0 && p.bottom >= 0); }, light],
    ['Schrift wieder normal', async t => { await t.textSize(null); }, light],
    ['Karte: Schaltfläche', async t => { const h = noticeHandle(t.page, CARD); await t.events(); await h.tap('Neu laden'); t.is('action, die Karte bleibt', [await t.events(), await h.there()], [['action – bkReload'], 1]); }, behaviour],
    ['Karte: x', async t => { const h = noticeHandle(t.page, CARD); await t.events(); await h.close(); await t.settle(); t.is('close, Karte weg', [await t.events(), await h.there()], [['close'], 0]); }],
    ['Zwei Schaltflächen', async t => { await create(t.page, { message: 'Was nun?', buttons: [{ id: 'one', label: 'Teilen', icon: 'share', primary: true }, { id: 'two', label: 'Später' }] }); await t.page.locator('#ownNotice').scrollIntoViewIfNeeded(); await t.settle(); const h = noticeHandle(t.page, '#ownNotice'); t.is('R-3.10 beide zusammen mittig', (await h.centred()).buttons, true); await t.events(); await h.tap('Später'); t.is('die richtige gemeldet', await t.events(), ['own action · two']); }],
    ['Leiste ohne Symbol und Schaltfläche', async t => { await create(t.page, { style: 'bar', message: 'Nur ein Satz.', detail: 'Und ein Detail.', closable: true }); await t.settle(); const m = await noticeHandle(t.page, '#ownNotice').layout(); t.is('kein Platz für das Symbol, nichts ragt hinaus', [await t.page.locator('#ownNotice .ad-notice-icon').count(), m.overhang], [0, []]); }],
    ['Im Hinweisfenster', async t => {
      await t.page.evaluate(() => { own.remove(); const e = document.createElement('div'); e.id = 'ownNotice'; window.own = AD.createNotice(e, { message: '✅ Geteilt.' }); AD.alert.showModal('Teilen', e); }); await t.settle();
      const there = await t.page.evaluate(() => { own.detail = 'Letztes Backup erstellt am 19.11.2026, denk daran, auch ein Backup zu erstellen.'; own.buttons = [{ id: 'now', label: 'Backup erstellen', icon: 'save', primary: true }]; return !!document.querySelector('#msg[open] #ownNotice'); }); await t.settle();
      t.ok('im Fenster', there); const r = await t.page.locator('#msg').evaluate(d => { const r = d.getBoundingClientRect(), b = d.querySelector('.ad-notice-buttons button').getBoundingClientRect(); return { centred: Math.abs(r.top + r.bottom - innerHeight) <= 2 && Math.abs(r.left + r.right - innerWidth) <= 2, inside: b.bottom <= r.bottom && b.right <= r.right }; });
      t.is('P-124/F-1 das Fenster rechnet seine Lage neu', r, { centred: true, inside: true });
    }],
    ['Hinweisfenster zu', async t => { await t.page.locator('#msg [data-x]').click(); await t.settle(); await t.page.evaluate(() => { own.remove(); window.own = null; }); }],
    ['Schnittstelle', async t => {
      t.is('Einstellungen, Ereignisse, abmelden, falsche Werte', await t.page.evaluate(() => {
        const e = document.createElement('div'), seen = [], r = {}; document.querySelector('#bkProbe').append(e); const n = AD.createNotice(e); r.start = [n.message, n.detail, n.buttons, n.style, n.icon, n.closable, e.className, e.dataset.adBean, e.innerHTML];
        const list = [{ label: 'A & <b>' }, { id: 'b', label: 'B' }]; n.buttons = list; n.buttons.push('weg'); r.copy = n.buttons.length; r.escaped = e.querySelector('button').textContent; const off = n.on('action', x => seen.push(x)); n.on('gibtesnicht', () => {})(); n.on('action', 'keine Funktion')();
        e.querySelectorAll('button')[0].click(); e.querySelectorAll('button')[1].click(); off(); e.querySelectorAll('button')[0].click(); r.seen = seen; n.buttons = 'x'; r.none = [n.buttons, e.querySelector('.ad-notice-buttons')];
        n.style = 'falsch'; r.style = n.style; n.style = 'bar'; r.bar = e.className; n.style = 'floating'; r.floating = e.className; n.message = null; n.closable = 1; r.types = [n.message, n.closable];
        n.on('close', () => { n.message = 'neu aufgebaut'; }); e.querySelector('.ad-notice-close').click(); r.rebuilt = e.isConnected; n.remove(); r.gone = e.isConnected;   // baut die App den Hinweis bei close neu auf, bleibt er
        const error = console.error, said = []; console.error = x => said.push(x); const bad = AD.createNotice(null, { message: 'a' }); bad.message = 'b'; bad.remove(); console.error = error; r.said = said; return r;
      }), { start: ['', '', [], 'box', '', false, 'ad-notice', 'notice', ''], copy: 2, escaped: 'A & <b>', seen: [{ id: '' }, { id: 'b' }], none: [[], null], style: 'box', bar: 'ad-notice bar', floating: 'ad-notice floating', types: ['', true], rebuilt: true, gone: false, said: ['notice: element fehlt'] });
    }, behaviour],
    // Nur neu: sticky gibt es seit Schritt 2.4
    ['Leiste rollt mit', async t => {
      if (t.side === 'alt') return; t.is('nur als Leiste, nur ohne sticky, auch nachträglich', await t.page.evaluate(() => {
        const e = document.createElement('div'); document.querySelector('#bkProbe').append(e); const n = AD.createNotice(e, { style: 'bar', message: 'Text', sticky: false }), look = () => [n.sticky, e.className, getComputedStyle(e).position], all = [look()];
        n.sticky = true; all.push(look()); n.sticky = 0; n.style = 'box'; all.push(look()); n.style = 'floating'; all.push(look()); n.remove(); return all;
      }), [[false, 'ad-notice bar rolling', 'static'], [true, 'ad-notice bar', 'sticky'], [false, 'ad-notice', 'static'], [false, 'ad-notice floating', 'fixed']]);
    }, behaviour],
  ],
  changes: [{ text: 'own: Name ‚sticky‘ ist neu', why: 'Schritt 2.4: Die Leiste ‚Noch nicht gespeichert‘ rollt mit dem Inhalt mit', steps: ['Zwei Schaltflächen', 'Leiste ohne Symbol und Schaltfläche', 'Im Hinweisfenster'] }],
  counterchecks: {
    rolling: { red: ['test'], file: 'beans/notice/bean.css', from: '.ad-notice.bar.rolling { position: static; }', to: '', steps: ['Leiste rollt mit'] },
    rule: { red: ['test'], both: true, file: 'beans/notice/bean.css', from: '.ad-notice { text-align: center; }', to: '.ad-notice { text-align: left; }', steps: ['Nur Text'] },
    behaviour: { red: ['test', 'compare', 'picture'], file: 'beans/notice/bean.js', from: "melde('close'); if (x.isConnected) bean.remove();", to: "melde('close');", steps: ['Leiste mit x', 'Leiste: x'] },
    structure: { red: ['compare'], file: 'beans/notice/bean.js', from: "karte ? '' : ' role=\"status\"'", to: "''", steps: ['Leiste ohne'] },
    appearance: { red: ['picture'], file: 'beans/notice/bean.css', from: '.ad-notice-icon { color: var(--warn);', to: '.ad-notice-icon { color: var(--ink);', steps: ['Leiste mit x'] },
  },
};
