// Prüfungen zu v6/flow/navigation.js, address.js, history.js und place.js an der ganzen Seite, mit dem echten Verlauf des Browsers (Zentralkern-Architektur 6.7, 16.1, 16.4, APD-149). Aufruf: node tests/flow.mjs navigation
// Ohne Browser prüft v6/flow/test.mjs die Adressen, den Verlauf und das Merken einzeln
import { app as help } from './data.mjs';

// Eine Probe-App mit Liste, Eintrag, ‚Zuletzt gelöscht‘ und Fenster eines Untereintrags. boot() startet sie, look() sagt alles auf einmal: [Adresse, was zu sehen ist, offenes Fenster, Länge des eigenen Verlaufs]
// dirty: das Fenster fragt, bevor es schließt. tall: so hoch ist jede Zeile. calls: was gezeichnet wurde
export const app = `${help}
window.dirty = false; window.tall = 120; window.calls = []; window.broken = localStorage.getItem('broken');
const row = (id, text, on) => '<button type="button" class="side-row' + (on ? ' current' : '') + '" data-id="' + id + '" style="height:' + tall + 'px;display:block;width:100%">' + AD.esc(text) + '</button>', note = n => n ? '<p id="notice">' + n.reason + '</p>' : '';
window.views = {
  list({ element, current, notice }) { calls.push('list'); if (broken === 'list') throw new Error('Liste kaputt'); AD.setHtml(element, note(notice) + '<div class="side-list" style="height:600px;overflow-y:auto">' + app0.app.data.entries.map(e => row(e.id, e.title, e.id === current)).join('') + '</div>'); element.querySelectorAll('.side-row').forEach(b => { b.onclick = () => app.navigation.open(b.dataset.id); }); },
  entry({ element, entry, notice }) { calls.push('entry'); if (broken && broken === entry?.id) throw new Error('Eintrag kaputt'); AD.setHtml(element, entry ? '<div class="rolle" id="rolle" style="height:600px;overflow-y:auto"><h1 tabindex="-1">' + AD.esc(entry.title) + '</h1><input id="note" value="' + AD.esc(entry.note ?? '') + '">' + note(notice) + entry.items.map(i => row(i.id, i.title)).join('') + '</div>' : '<p id="empty">leer</p>'); const f = element.querySelector('#note'); if (f) f.onchange = () => app.data.update(entry.id, e => { e.note = f.value; }); },
  deleted({ element, current }) { calls.push('deleted'); AD.setHtml(element, '<div class="side-list" id="bin">' + app0.app.data.recentlyDeleted.map(d => row(d.id, d.item.title, d.id === current)).join('') + '</div>'); },
  deletedEntry({ element, id }) { AD.setHtml(element, '<h1>Vorschau ' + AD.esc(id) + '</h1>'); },
  window({ entry, item }) { if (broken === 'window') throw new Error('Fenster kaputt'); window.was = ''; return window.handle = AD.presentation.present('sheet', '<form method="dialog">' + AD.dlgHead(AD.esc(item.title)) + '<div class="dlg-body"><input type="text" id="field"></div></form>', { dirty: () => dirty || (document.querySelector('#field')?.value ?? '') !== was }); },
};
__flow.flowTasks.splice(__flow.flowTasks.findIndex(t => t.id === 'navigation'), 0, { id: 'views', start: flow => { window.app0 = flow; flow.views = window.views; } });
const items = n => Object.fromEntries(Array.from({ length: n }, (_, i) => [['items/i' + i + '/', true], ['items/i' + i + '/#', i], ['items/i' + i + '/title', 'Punkt ' + i]]).flat());
window.filled = () => fill({ a: E({ '': true, title: 'A', '#': 1, ...items(30) }), b: E({ '': true, title: 'B', ...items(30) }), c: E({ '': true, title: 'C' }), ...Object.fromEntries(Array.from({ length: 25 }, (_, i) => ['x' + String(i).padStart(2, '0'), E({ '': true, title: 'X' + i })])) });
window.boot = async more => { window.app = make({ uses: ['splitview', 'recentlydeleted', 'presentation'], ...more }); await app.launch(); await calm(); };
window.calm = async () => { let old, n = 0; do { old = JSON.stringify([location.hash, history.state]); await new Promise(ok => setTimeout(ok, 60)); } while (old !== JSON.stringify([location.hash, history.state]) || document.documentElement.matches('.nav-faehrt, .sheet-gliding') || (app.navigation?.address ?? location.hash) !== location.hash && ++n < 25); };
window.seen = () => { const s = document.getElementById('side'), c = document.getElementById('app'); return [!s.hidden && s.querySelector('#bin') ? 'Papierkorb' : !s.hidden && s.innerHTML ? 'Liste' : '', c.querySelector('h1')?.textContent ?? ''].filter(Boolean).join('+'); };
window.look = () => [location.hash, seen(), document.getElementById('dlg').open ? document.querySelector('#dlg .dlg-head').textContent.trim() : '', history.state?.appdesign?.levels.length ?? 0];
window.hint = () => document.querySelector('#notice')?.textContent ?? null; window.blue = () => document.querySelector('#side .current')?.dataset.id ?? null;`;
// App mit Daten, an einer Adresse geöffnet
const go = async (page, hash = '', more) => { await page.evaluate(() => filled()); if (hash) await page.evaluate(h => { history.replaceState(null, '', h); }, hash); await page.evaluate(m => boot(m), more); };
const look = page => page.evaluate(async () => { await calm(); return look(); }), run = (page, code) => page.evaluate(async c => { const r = await (0, eval)(`(async () => (${c}))()`); await calm(); return r; }, code);
const back = async page => { await page.evaluate(() => history.back()); return look(page); }, popover = (page, name) => page.getByRole('button', { name, exact: true }).click();
const again = async (page, more) => { await page.reload(); await page.evaluate(m => boot(m), more); return look(page); };
// CRASH: Das WebKit der Prüfumgebung stürzt ab, wenn eine Seite nach history.pushState zweimal neu geladen wird, auch ganz ohne AppDesign. Darum je Fall höchstens einmal
const phone = { views: ['iPhone'], app }, wide = { views: ['iPad'], app }, both = { app };
const WIDE = { width: 1180, height: 820 }, NARROW = { width: 390, height: 844 }, turn = async (page, size) => { await page.setViewportSize(size); await page.waitForFunction(w => innerWidth === w && AD.isPhone() === document.documentElement.classList.contains('phone'), size.width); await page.waitForTimeout(150); return look(page); };

// Ohne presentation fehlt auch alles, was sie braucht
const WITHOUT = ['presentation', 'alert', 'application', 'backup', 'commands', 'emojibar', 'measure', 'notice', 'quicklook', 'recentlydeleted', 'sidebarlist', 'splitview', 'storage', 'swipeactions', 'navigationbar'];

export const cases = {
  'Start und jedes andere Laden': { ...both, run: async ({ page, t, phone }) => {
    await go(page); t.same('schmal die Liste, kein Eintrag blau, breit der aktuelle Eintrag', [await look(page), await page.evaluate(() => blue())], phone ? [['#/', 'Liste', '', 1], null] : [['#/trip/a', 'Liste+A', '', 1], 'a']);
    await run(page, 'app.navigation.open("b")'); t.same('ein Eintrag', await look(page), phone ? ['#/trip/b', 'B', '', 2] : ['#/trip/b', 'Liste+B', '', 1]);
    t.same('neu geladen mit stehengebliebener Adresse: wieder ein Start, breit mit dem zuletzt geöffneten', await again(page), phone ? ['#/', 'Liste', '', 1] : ['#/trip/b', 'Liste+B', '', 1]); t.same('kein Hinweis', await page.evaluate(() => hint()), null);
  } },
  'welcher Eintrag aktuell ist': { ...wide, run: async ({ page, t }) => {
    await page.evaluate(() => { views.start = (entries, last) => { window.asked = [entries.length, last]; return 'c'; }; }); await go(page); t.same('die App bestimmt ihn', [await look(page), await page.evaluate(() => asked)], [['#/trip/c', 'Liste+C', '', 1], [28, null]]);
  } },
  'ein Link führt direkt auf den Eintrag': { ...both, run: async ({ page, t, phone }) => {
    await go(page, '#/trip/b'); t.same('geöffnet, schmal mit der Liste darunter', await look(page), phone ? ['#/trip/b', 'B', '', 2] : ['#/trip/b', 'Liste+B', '', 1]);
    if (phone) { t.same('Zurück führt in die Liste', await back(page), ['#/', 'Liste', '', 1]); t.same('der Eintrag ist dort blau', await page.evaluate(() => blue()), 'b'); }
    await page.evaluate(() => { location.hash = '#/trip/c'; }); t.same('auch ein Link in der laufenden App', await look(page), phone ? ['#/trip/c', 'C', '', 2] : ['#/trip/c', 'Liste+C', '', 1]);
  } },
  'ein Link mit Fenster': { ...both, run: async ({ page, t, phone }) => {
    await go(page, '#/trip/b/item/i3'); t.same('Eintrag und Fenster', await look(page), ['#/trip/b/item/i3', phone ? 'B' : 'Liste+B', 'Punkt 3', phone ? 3 : 2]); t.same('Zurück schließt nur das Fenster', await back(page), ['#/trip/b', phone ? 'B' : 'Liste+B', '', phone ? 2 : 1]);
  } },
  'unbekannte und kaputte Adressen': { ...both, run: async ({ page, open, t, phone }) => {
    const home = phone ? ['#/', 'Liste', '', 1] : ['#/trip/a', 'Liste+A', '', 1]; let first = true;
    for (const bad of ['#/trip/gibtesnicht', '#/trip/%E0%A4%A', '#/trip/__proto__', '#/trip/constructor', '#/__proto__/a', '#/trip/a/item/gibtesnicht', '#/trip/a/item/__proto__', '#/trip/%23settings', `#/trip/${'x'.repeat(200000)}`, '#/trip/', '#/quatsch', '#a', '#/deleted/a']) {
      const p = first ? page : await open({ app }); if (first) { await go(p, bad); first = false; } else { await p.evaluate(h => { history.replaceState(null, '', h); }, bad); await p.evaluate(() => boot()); }
      t.same(`${bad.slice(0, 40)}: die Liste mit Hinweis`, [await look(p), await p.evaluate(() => hint())], [home, 'unknown']); if (p !== page) await p.close();
    }
    await page.evaluate(() => { location.hash = '#/trip/weg'; }); t.same('in der laufenden App', [await look(page), await page.evaluate(() => hint())], [home, 'unknown']); await run(page, 'app.navigation.open("b")'); t.same('der nächste Wechsel nimmt den Hinweis weg', await page.evaluate(() => [hint(), app.navigation.notice]), [null, null]);
    await page.evaluate(() => { location.hash = '#/trip/weg'; }); await look(page); t.same('schließen lässt er sich auch', await run(page, '[app.navigation.notice, app.navigation.closeNotice() ?? null, hint()]'), [{ reason: 'unknown' }, null, null]);
  } },
  'ein gelöschter Eintrag': { ...both, run: async ({ page, t, phone }) => {
    await page.evaluate(() => filled()); await page.evaluate(async () => { await boot(); app.data.remove('b'); await app.data.save(); history.replaceState(null, '', '#/trip/b'); }); t.same('die Liste, und der Hinweis weiß, wo er ist', [await again(page), await page.evaluate(() => hint())], [phone ? ['#/', 'Liste', '', 1] : ['#/trip/a', 'Liste+A', '', 1], 'deleted']);
  } },
  'Zuletzt gelöscht': { ...both, run: async ({ page, t, phone }) => {
    await go(page); await run(page, 'app.data.remove("b")'); await run(page, 'app.navigation.openDeleted()'); t.same('offen', await look(page), phone ? ['#/deleted', 'Papierkorb', '', 2] : ['#/deleted', 'Papierkorb+A', '', 2]);
    await run(page, 'app.navigation.openDeleted("b")'); t.same('die Vorschau hat keine eigene Adresse', await look(page), phone ? ['#/deleted', 'Vorschau b', '', 3] : ['#/deleted', 'Papierkorb+Vorschau b', '', 2]);
    if (phone) t.same('zurück in die Liste davon', await back(page), ['#/deleted', 'Papierkorb', '', 2]); t.same('zurück', await back(page), phone ? ['#/', 'Liste', '', 1] : ['#/trip/a', 'Liste+A', '', 1]);
    await page.evaluate(() => { location.hash = '#/deleted'; }); t.same('als Link', (await look(page))[1], phone ? 'Papierkorb' : 'Papierkorb+A'); await run(page, 'app.navigation.openDeleted("b")'); await run(page, 'app.data.restore("b")'); t.same('zurückgeholt: Die Vorschau geht zu', (await look(page)).slice(0, 2), ['#/deleted', phone ? 'Papierkorb' : 'Papierkorb+A']);
  } },
  'ohne ‚Zuletzt gelöscht‘ ist die Adresse unbekannt': { ...wide, run: async ({ page, t }) => { await go(page, '#/deleted', { uses: ['splitview'] }); t.same('die Liste mit Hinweis', [await look(page), await page.evaluate(() => hint())], [['#/trip/a', 'Liste+A', '', 1], 'unknown']); } },

  'Zurück auf jedem Weg': { ...phone, run: async ({ page, t }) => {
    await go(page); const LIST = ['#/', 'Liste', '', 1];
    await run(page, 'app.navigation.open("b")'); t.same('Browser', await back(page), LIST); await run(page, 'app.navigation.open("b")'); await page.keyboard.press('Escape'); t.same('Tastatur', await look(page), LIST);
    await run(page, 'app.navigation.open("b")'); t.same('von der App', [await run(page, 'app.navigation.back()'), await look(page), await run(page, 'app.navigation.back()')], [true, LIST, false]);
    await run(page, 'app.navigation.open("b")'); await swipe(page); t.same('Geste', await look(page), LIST); t.same('Vor öffnet ihn wieder', await page.evaluate(async () => { history.forward(); await calm(); return look(); }), ['#/trip/b', 'B', '', 2]);
    await page.evaluate(() => { const b = AD.createNavigationbar(document.createElement('div'), {}); const d = document.createElement('div'); d.innerHTML = '<div id="bar"><button id="back"></button></div>'; }); t.same('und wieder zurück', await back(page), LIST);
  } },
  'getippt und gleich zurück': { ...phone, run: async ({ page, t }) => {
    await go(page); for (const way of ['history.back()', 'app.navigation.back()', 'document.activeElement.dispatchEvent(new Event("x"))']) { await run(page, 'app.navigation.open("b")'); await page.fill('#note', ''); await page.focus('#note'); await page.keyboard.type(`mit ${way.slice(0, 9)}`); if (way.startsWith('document')) await swipe(page); else await run(page, way); t.same(`${way.slice(0, 20)}: gespeichert`, [(await look(page))[0], await page.evaluate(() => app.data.get('b').note)], ['#/', `mit ${way.slice(0, 9)}`]); }
  } },
  'ein Fenster stimmt nicht zu': { ...both, run: async ({ page, t, phone }) => {
    await go(page); await run(page, 'app.navigation.open("b", "i3")'); const here = ['#/trip/b/item/i3', phone ? 'B' : 'Liste+B', 'Punkt 3', phone ? 3 : 2]; t.same('offen', await look(page), here); await page.fill('#field', 'Getippt');
    t.same('während der Frage stimmt schon alles wieder überein', await back(page), here); t.same('noch zweimal Zurück ändert nichts', [await back(page), await back(page), await page.locator('.pop').count()], [here, here, 1]);
    t.same('auch ein anderer Wechsel zählt nicht', [await run(page, 'app.navigation.open("c")'), await look(page)], [false, here]); await popover(page, 'Weiter bearbeiten'); t.same('abgelehnt: alles, wie es war', [await look(page), await page.inputValue('#field')], [here, 'Getippt']);
    await page.evaluate(() => history.back()); await popover(page, 'Änderungen verwerfen'); t.same('zugestimmt: genau eine Ebene zurück', await look(page), ['#/trip/b', phone ? 'B' : 'Liste+B', '', phone ? 2 : 1]);
    await run(page, 'app.navigation.open("b", "i4")'); await page.fill('#field', 'x'); await page.evaluate(() => { window.result = app.navigation.open('c'); }); await popover(page, 'Änderungen verwerfen'); t.same('ein anderer Eintrag, erst nach der Zustimmung', [await page.evaluate(() => result), await look(page)], [true, phone ? ['#/trip/c', 'C', '', 2] : ['#/trip/c', 'Liste+C', '', 1]]);
  } },
  'die Frage kommt vom x': { ...wide, run: async ({ page, t }) => {
    await go(page); await run(page, 'app.navigation.open("b", "i3")'); await page.fill('#field', 'x'); await page.click('#dlgX'); await page.locator('.pop').waitFor(); await page.evaluate(() => { window.question = document.querySelector('.pop'); }); const here = ['#/trip/b/item/i3', 'Liste+B', 'Punkt 3', 2]; t.same('Zurück daneben: eine Frage, nichts bewegt sich', [await back(page), await page.evaluate(() => question.isConnected)], [here, true]);
    await popover(page, 'Änderungen verwerfen'); t.same('danach ist nur das Fenster zu', await look(page), ['#/trip/b', 'Liste+B', '', 1]);
  } },
  'die Frage scheitert': { ...wide, run: async ({ page, t }) => {
    await go(page); await run(page, 'app.navigation.open("b", "i3")'); const here = ['#/trip/b/item/i3', 'Liste+B', 'Punkt 3', 2]; for (const code of ['() => { throw new Error("Frage kaputt"); }', '() => Promise.reject(new Error("Frage kaputt"))', '() => false']) { await page.evaluate(c => { handle.shouldDismiss = (0, eval)(c); }, code); t.same(`${code}: das Fenster bleibt`, await back(page), here); }
    t.same('beide Fehler sind gemeldet', (await page.evaluate(() => app.journal.read().map(e => e.bean))).join(), 'navigation,navigation'); t.errors();
  } },
  'schnell hintereinander': { ...phone, run: async ({ page, t }) => {
    await go(page); await run(page, 'app.navigation.open("b", "i3")'); await page.evaluate(() => { history.back(); setTimeout(() => history.back(), 20); }); t.same('zweimal Zurück: zwei Ebenen, nicht weiter', await look(page), ['#/', 'Liste', '', 1]); t.same('noch einmal geöffnet', [await run(page, 'app.navigation.open("b", "i3")'), await look(page)], [true, ['#/trip/b/item/i3', 'B', 'Punkt 3', 3]]);
    await page.fill('#field', 'Getippt'); await page.evaluate(() => { history.back(); setTimeout(() => history.back(), 20); }); t.same('mit Eingabe: alles bleibt, eine Frage', [await look(page), await page.locator('.pop').count(), await page.inputValue('#field')], [['#/trip/b/item/i3', 'B', 'Punkt 3', 3], 1, 'Getippt']); await popover(page, 'Änderungen verwerfen'); t.same('danach eine Ebene', await look(page), ['#/trip/b', 'B', '', 2]);
    t.same('hin und her ohne zu warten', await page.evaluate(async () => { const n = app.navigation; n.back(); n.open('c'); n.back(); n.open('a', 'i1'); n.back(); n.back(); n.open('c'); await calm(); return look(); }), ['#/trip/c', 'C', '', 2]); t.same('und der Verlauf stimmt', await back(page), ['#/', 'Liste', '', 1]);
  } },
  'mit x geschlossen': { ...phone, run: async ({ page, t }) => {
    await go(page); await run(page, 'app.navigation.open("b", "i3")'); await page.click('#dlgX'); t.same('die Adresse folgt', await look(page), ['#/trip/b', 'B', '', 2]); await run(page, 'app.navigation.open("b", "i3")'); await run(page, 'app.navigation.open("b", "i4")'); t.same('vom einen Fenster ins nächste', await look(page), ['#/trip/b/item/i4', 'B', 'Punkt 4', 3]);
    t.same('neuer Inhalt im selben Fenster ist kein Schließen', await run(page, '(handle.replace("<form method=dialog>" + AD.dlgHead("Neu") + "</form>"), app.navigation.address)'), '#/trip/b/item/i4'); await page.click('#dlgX'); t.same('danach schon', await look(page), ['#/trip/b', 'B', '', 2]);
  } },

  'neu laden, das die App selbst auslöst': { ...both, run: async ({ page, t, phone, browser }) => {
    await go(page); await run(page, 'app.navigation.open("b")'); const top = () => page.evaluate(() => { const at = s => { const l = document.querySelector(s), t = l.getBoundingClientRect().top, r = [...l.querySelectorAll('.side-row')].find(x => x.getBoundingClientRect().bottom > t + 1); return [r.dataset.id, Math.round(r.getBoundingClientRect().top - t)]; }; return [at('#app .rolle'), document.querySelector('#side .side-list') && !document.getElementById('side').hidden ? at('#side .side-list') : null]; });
    await page.evaluate(() => { document.querySelector('#app .rolle').scrollTop = 1000; const l = document.querySelector('#side .side-list'); if (l) l.scrollTop = 1500; }); await page.waitForTimeout(100); const before = await top();
    const reload = async () => { const loaded = page.waitForEvent('load'); await page.evaluate(() => { app.navigation.reload(); }); await loaded; }; await reload(); await page.evaluate(() => { tall = 170; return boot(); }); t.same('dieselbe Ansicht, oben derselbe Eintrag, auch wenn jetzt alles höher ist', [await look(page), await top()], [phone ? ['#/trip/b', 'B', '', 2] : ['#/trip/b', 'Liste+B', '', 1], before]);
    t.same('das gilt genau einmal', await page.evaluate(() => sessionStorage.getItem('probe.place')), null); if (browser === 'webkit' && phone) return;   // siehe CRASH
    t.same('danach ist es wieder ein Start', [(await again(page))[1], await page.evaluate(() => document.querySelector('.rolle')?.scrollTop ?? 0)], [phone ? 'Liste' : 'Liste+B', 0]);
    if (!phone) { await run(page, 'AD.splitview.hide("primary")'); await reload(); await page.evaluate(() => boot()); t.same('auch ohne Seitenleiste', await page.evaluate(() => [seen(), AD.splitview.displayMode]), ['B', 'secondaryOnly']); }
  } },
  'was das Neuladen aufhält': { ...wide, run: async ({ page, t }) => {
    await go(page); await page.evaluate(() => { window.still = true; }); await run(page, 'app.navigation.open("b", "i3")'); await page.focus('#field'); t.same('ein offenes Fenster, auch dessen Feld bleibt', await run(page, '[await app.navigation.reload(), document.activeElement.id]'), [false, 'field']); await page.click('#dlgX');
    await page.evaluate(() => { full(true); const s = Storage.prototype; window.set0 = s.setItem; s.setItem = () => { throw new DOMException('voll', 'QuotaExceededError'); }; app.data.update('b', e => { e.note = 'nur hier'; }); }); t.same('eine Änderung, die nirgends steht', await run(page, 'app.navigation.reload()'), false); await page.click('#msg [data-x]'); await page.evaluate(() => { full(false); Storage.prototype.setItem = set0; });
    await page.focus('#note'); await page.keyboard.press('End'); await page.keyboard.type(' getippt'); const loaded = page.waitForEvent('load'); await page.evaluate(() => { app.navigation.reload(); }); await loaded; t.same('ein Feld mit Fokus wird vorher gespeichert', await page.evaluate(async () => { await boot(); return ['still' in window, app.data.get('b').note]; }), [false, 'nur hier getippt']);
  } },
  'die Karte ‚Neue Version‘ lädt auf demselben Weg': { ...phone, run: async ({ page, t }) => {
    const uses = { uses: ['splitview', 'application', 'presentation'] }; await go(page, '', uses); await run(page, 'app.navigation.open("b")'); const loaded = page.waitForEvent('load'); await page.evaluate(() => { app0.container.get('application').reload(); }); await loaded; await page.evaluate(m => boot(m), uses); t.same('dieselbe Ansicht', await look(page), ['#/trip/b', 'B', '', 2]);
  } },
  'zurück aus dem Hintergrund': { ...both, run: async ({ page, t }) => {
    await go(page); await run(page, 'app.navigation.open("b", "i3")'); await page.fill('#field', 'Getippt'); await page.evaluate(() => { calls.length = 0; }); const before = await look(page);
    await page.evaluate(() => { for (const hidden of [true, false]) { Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden }); document.dispatchEvent(new Event('visibilitychange')); } dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true })); dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })); dispatchEvent(new Event('focus')); }); await page.waitForTimeout(200);
    t.same('nichts hat sich bewegt', [await look(page), await page.inputValue('#field'), await page.evaluate(() => calls)], [before, 'Getippt', []]); await page.evaluate(() => { was = 'Getippt'; }); await page.click('#dlgX'); await look(page); await page.evaluate(() => { document.querySelector('#app .rolle').scrollTop = 500; calls.length = 0; dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })); }); await page.waitForTimeout(200); t.same('auch ohne Fenster', await page.evaluate(() => [calls, document.querySelector('#app .rolle').scrollTop]), [[], 500]);
  } },
  'auf einer anderen Seite gewesen': { ...phone, run: async ({ page, url, t }) => {
    await go(page); await run(page, 'app.navigation.open("b")'); await page.goto(`${url}/0/design.css`); await page.goBack(); if (!await page.evaluate(() => Boolean(window.app?.navigation))) { await page.evaluate(() => boot()); t.same('neu geladen: ein Start, der Verlauf ist in Ordnung', await look(page), ['#/', 'Liste', '', 1]); } else t.same('aus dem Zwischenspeicher: unverändert', await look(page), ['#/trip/b', 'B', '', 2]);
  } },

  'das andere Fenster löscht den offenen Eintrag': { ...both, run: async ({ page, open, t, phone }) => {
    await go(page); const other = await open({ app }); await other.evaluate(() => boot()); const del = id => other.evaluate(async i => { app.data.remove(i); await app.data.save(); }, id), wait = (p, id) => p.waitForFunction(i => !app.data.get(i), id);
    await run(page, 'app.navigation.open("b")'); await del('c'); await wait(page, 'c'); t.same('ein anderer: nichts geschieht', [await look(page), await page.evaluate(() => hint())], [phone ? ['#/trip/b', 'B', '', 2] : ['#/trip/b', 'Liste+B', '', 1], null]);
    await del('b'); await wait(page, 'b'); t.same('der offene: die Liste mit Hinweis', [await look(page), await page.evaluate(() => hint()), await page.evaluate(() => blue())], [phone ? ['#/', 'Liste', '', 1] : ['#/trip/a', 'Liste+A', '', 1], 'deleted', phone ? null : 'a']);
    await run(page, 'app.navigation.open("a", "i3")'); await page.fill('#field', 'Getippt'); await page.evaluate(() => document.activeElement.blur()); const here = await look(page); await del('a'); await page.waitForTimeout(200); t.same('solange hier ein Fenster offen ist, bleibt alles', [await look(page), await page.inputValue('#field')], [here, 'Getippt']);
    await page.evaluate(() => { app.data.update('a', e => { e.items[3].title = 'gerettet'; }); dirty = false; was = 'Getippt'; }); await page.click('#dlgX'); await page.waitForTimeout(200); t.same('gespeichert: Der Eintrag bleibt, in beiden', [(await look(page))[1], await page.evaluate(() => app.data.get('a').items[3].title), await other.waitForFunction(() => app.data.get('a')?.items[3].title === 'gerettet').then(() => true)], [phone ? 'A' : 'Liste+A', 'gerettet', true]);
    await page.focus('#note'); await page.keyboard.type('im Feld'); await del('a'); await page.waitForTimeout(200); await page.evaluate(() => document.activeElement.blur()); await page.waitForTimeout(200); t.same('dasselbe mit einem Feld', await page.evaluate(() => app.data.get('a')?.note), 'im Feld');
    await run(page, 'app.navigation.open("a", "i3")'); await del('a'); await page.waitForTimeout(200); await page.click('#dlgX'); await wait(page, 'a'); t.same('nichts geändert und geschlossen: Jetzt geht er', [(await look(page))[1], await page.evaluate(() => hint())], [phone ? 'Liste' : 'Liste+X0', 'deleted']);
  } },
  'das andere Fenster löscht den Untereintrag': { ...phone, run: async ({ page, open, t }) => {
    await go(page); const other = await open({ app }); await other.evaluate(() => boot()); await run(page, 'app.navigation.open("b", "i3")'); await other.evaluate(async () => { app.data.update('b', e => { e.items.splice(3, 1); }); await app.data.save(); }); await page.waitForTimeout(200); t.same('das Fenster bleibt', (await look(page))[2], 'Punkt 3');
    await page.click('#dlgX'); t.same('danach steht der Eintrag da, ohne ihn', [await look(page), await page.evaluate(() => [hint(), app.data.get('b').items.length])], [['#/trip/b', 'B', '', 2], [null, 29]]); await page.evaluate(() => history.forward()); t.same('Vor führt nicht mehr dorthin', [await look(page), await page.evaluate(() => hint())], [['#/', 'Liste', '', 1], 'unknown']);
  } },
  'hier gelöscht, während das Fenster offen ist': { ...both, run: async ({ page, t, phone }) => {
    await go(page); await run(page, 'app.navigation.open("b", "i3")'); const here = await look(page); await run(page, 'app.data.remove("b")'); t.same('das Fenster bleibt, bis es selbst schließt', await look(page), here);
    await page.click('#dlgX'); await page.waitForTimeout(200); t.same('dann geht auch die Ansicht', await look(page), phone ? ['#/', 'Liste', '', 1] : ['#/trip/a', 'Liste+A', '', 1]);
  } },
  'hier gelöscht': { ...both, run: async ({ page, t, phone }) => {
    await go(page); await run(page, 'app.navigation.open("b")'); await run(page, 'app.data.remove("b")'); t.same('die Liste, ohne Hinweis und nichts ist blau, breit der nächste', [await look(page), await page.evaluate(() => [hint(), blue()])], phone ? [['#/', 'Liste', '', 1], [null, null]] : [['#/trip/a', 'Liste+A', '', 1], [null, 'a']]);
    await page.evaluate(() => { const t = app.data.transaction(); t.entries.forEach(e => t.remove(e)); t.commit(); }); t.same('alles gelöscht', [(await look(page)).slice(0, 2), await page.evaluate(() => Boolean(document.querySelector('#empty')))], [['#/', 'Liste'], !phone]); await run(page, 'app.data.add({ id: "neu", title: "Neu" })'); await run(page, 'app.navigation.open("neu")'); t.same('und wieder einer', (await look(page))[1], phone ? 'Neu' : 'Liste+Neu');
  } },
  'die App ist anderswo schon neuer': { ...wide, run: async ({ page, open, t }) => {
    await go(page); await run(page, 'app.navigation.open("b")'); await page.evaluate(() => { window.told = 0; app.data.on('outdated', () => { told++; }); window.still = true; }); const newer = { model: { entry: 'trip', format: 2, migrations: { 2: null }, fields: { title: { type: 'toggle' } }, items: { entry: 'item', fields: { title: { type: 'toggle' } } } } };
    const start = p => p.evaluate(m => { m.model.migrations[2] = () => {}; return boot(m); }, newer), other = await open({ app }); await start(other); t.same('dieses Fenster erfährt es sofort, einmal, und lädt nicht von selbst neu', await page.waitForFunction(() => app.data.outdated).then(() => page.evaluate(async () => { dispatchEvent(new Event('focus')); await new Promise(ok => setTimeout(ok, 200)); return [told, still, app.data.unsaved, seen()]; })), [1, true, [], 'Liste+B']);
    await page.focus('#note'); await page.keyboard.type('noch getippt'); const loaded = page.waitForEvent('load'); await page.evaluate(() => { app.navigation.reload(); }); await loaded; await start(page); t.same('auf Tipp: Die Eingabe und die Ansicht sind noch da', [await look(page), await page.evaluate(() => [app.data.get('b').note, app.data.outdated, app.data.unsaved])], [['#/trip/b', 'Liste+B', '', 1], ['noch getippt', false, []]]);
  } },

  'drehen': { ...both, run: async ({ page, t, phone }) => {
    await go(page); await run(page, 'app.navigation.open("b")'); const P = ['#/trip/b', 'B', '', 2], W = ['#/trip/b', 'Liste+B', '', 1]; if (phone) await turn(page, WIDE); t.same('breit', await look(page), W); t.same('schmal', await turn(page, NARROW), P); t.same('breit', await turn(page, WIDE), W); await turn(page, NARROW); t.same('schmal führt Zurück in die Liste', await back(page), ['#/', 'Liste', '', 1]);
    t.same('breit steht der Eintrag daneben', await turn(page, WIDE), W); t.same('und schmal wieder die Liste', await turn(page, NARROW), ['#/', 'Liste', '', 1]); await turn(page, WIDE); await run(page, 'app.navigation.open("c")'); await run(page, 'app.navigation.openDeleted()'); t.same('‚Zuletzt gelöscht‘ breit und schmal', [await look(page), await turn(page, NARROW), await turn(page, WIDE)], [['#/deleted', 'Papierkorb+C', '', 2], ['#/deleted', 'Papierkorb', '', 2], ['#/deleted', 'Papierkorb+C', '', 2]]);
  } },
  'drehen mit offenem Fenster': { ...both, run: async ({ page, t, phone }) => {
    await go(page); await turn(page, NARROW); if (!phone) await back(page); await turn(page, WIDE); await run(page, 'app.navigation.open(app.navigation.current, "i3")'); await page.fill('#field', 'Getippt'); await page.focus('#field'); await page.evaluate(() => { window.f = document.activeElement; });
    for (const [size, n, what] of [[NARROW, 3, 'A'], [WIDE, 2, 'Liste+A'], [NARROW, 3, 'A']]) t.same(`${size.width}: Fenster, Text und Fokus bleiben`, [await turn(page, size), await page.evaluate(() => [f.value, document.activeElement === f])], [['#/trip/a/item/i3', what, 'Punkt 3', n], ['Getippt', true]]);
    await page.evaluate(() => history.back()); await popover(page, 'Änderungen verwerfen'); t.same('danach steht der Eintrag da', await look(page), ['#/trip/a', 'A', '', 2]);
  } },
  'drehen mit Feld und Stelle': { ...both, run: async ({ page, t }) => {
    await go(page, '', { uses: ['splitview', 'scrollanchor'] }); await run(page, 'app.navigation.open("b")'); await page.focus('#note'); await page.keyboard.type('Getippt'); await page.evaluate(() => { window.f = document.activeElement; }); for (const size of [NARROW, WIDE, NARROW]) { await turn(page, size); t.same(`${size.width}: dasselbe Feld mit Text und Fokus`, await page.evaluate(() => [f.isConnected, f.value, document.activeElement === f]), [true, 'Getippt', true]); }
    await page.evaluate(() => f.blur()); t.same('und gespeichert', await page.evaluate(() => app.data.get('b').note), 'Getippt'); await run(page, 'app.navigation.back()'); await turn(page, NARROW); await page.evaluate(() => new Promise(ok => { const l = document.querySelector('#side .side-list'); l.addEventListener('scroll', () => requestAnimationFrame(ok), { once: true }); l.scrollTop = 1200; })); await page.waitForTimeout(100); const first = () => page.evaluate(() => { const l = document.querySelector('#side .side-list'), t = l.getBoundingClientRect().top; return [...l.querySelectorAll('.side-row')].find(r => r.getBoundingClientRect().bottom > t + 1).dataset.id; }); const id = await first(); await run(page, `app.navigation.open("${id}")`); await back(page); t.same('die Liste steht nach dem Zurück, wo sie stand', await first(), id);
  } },
  'getippt, und daneben ändert sich etwas': { ...wide, run: async ({ page, t }) => {
    await go(page); await page.focus('#note'); await page.keyboard.type('Getippt'); await page.evaluate(() => { window.f = document.activeElement; }); await run(page, 'app.data.update("a", e => { e.title = "A2"; })'); t.same('der Text bleibt, das Feld auch', await page.evaluate(() => [seen(), f.isConnected, f.value, document.activeElement === f, app.data.get('a').note]), ['Liste+A2', true, 'Getippt', true, 'Getippt']);
    await page.keyboard.type(' weiter'); await page.evaluate(() => f.blur()); t.same('und danach geht es weiter', await page.evaluate(() => app.data.get('a').note), 'Getippt weiter');
  } },
  'wo der Inhalt beginnt': { ...wide, run: async ({ page, t }) => {
    await go(page); const y = () => page.evaluate(() => document.querySelector('#app .rolle').scrollTop), roll = () => page.evaluate(() => { document.querySelector('#app .rolle').scrollTop = 500; }); await roll(); await run(page, 'app.navigation.openDeleted()'); t.same('‚Zuletzt gelöscht‘ daneben bewegt ihn nicht', await y(), 500); await run(page, 'app.navigation.back()'); t.same('zurück auch nicht', await y(), 500); await run(page, 'app.navigation.open("b")'); t.same('ein anderer Eintrag beginnt oben', await y(), 0);
  } },
  'die Liste bleibt beim Drehen stehen': { ...phone, run: async ({ page, t }) => {
    await go(page, '', { uses: ['splitview', 'scrollanchor'] }); await page.evaluate(() => new Promise(ok => { const l = document.querySelector('#side .side-list'); l.addEventListener('scroll', () => requestAnimationFrame(ok), { once: true }); l.scrollTop = 1200; })); await page.waitForTimeout(100); const first = () => page.evaluate(() => { const l = document.querySelector('#side .side-list'), t = l.getBoundingClientRect().top; return [...l.querySelectorAll('.side-row')].find(r => r.getBoundingClientRect().bottom > t + 1).dataset.id; }); const id = await first(); await turn(page, WIDE); t.same('breit', await first(), id); await page.waitForTimeout(700); await turn(page, NARROW); t.same('schmal', await first(), id);
  } },

  'zwei Apps unter derselben Adresse': { ...phone, run: async ({ page, open, t }) => {
    await go(page); await run(page, 'app.navigation.open("b")'); const other = await open({ app }), name = { id: 'probe-test' }; await other.evaluate(async m => { await __flow.storagePort.openStore('probe-test').write({ z: E({ '': true, title: 'Z' }), b: E({ '': true, title: 'anderes B' }) }); await boot(m); }, name); await run(other, 'app.navigation.open("z")');
    t.same('jede merkt sich ihren eigenen Eintrag', await page.evaluate(() => [localStorage.getItem('probe.current'), localStorage.getItem('probe-test.current')]), ['b', 'z']);
    // Beide im selben Fenster: Die Stelle der einen gilt nicht für die andere, und ihr Platz im Verlauf ist für die andere eine fremde Adresse
    await page.evaluate(() => { Object.defineProperty(window, 'was', { configurable: true, writable: true, value: '' }); sessionStorage.setItem('probe-test.place', JSON.stringify({ view: { entry: 'z', item: null, deleted: false }, at: Date.now() })); }); t.same('die Stelle der anderen bleibt liegen', [await again(page), await page.evaluate(() => Boolean(sessionStorage.getItem('probe-test.place')))], [['#/', 'Liste', '', 1], true]);
    const both = await open({ app }); await both.evaluate(() => boot()); await run(both, 'app.navigation.open("b")'); await both.reload(); await both.evaluate(m => boot(m), name); t.same('der Platz im Verlauf gehört der anderen: Für diese App ist es ein Link', (await look(both)).slice(0, 2), ['#/trip/b', 'anderes B']);
  } },
  'am Home-Bildschirm': { ...phone, run: async ({ page, t }) => {
    await page.evaluate(() => Object.defineProperty(navigator, 'standalone', { value: true })); await go(page); const n = await page.evaluate(() => history.length); await run(page, 'app.navigation.open("b", "i3")'); await page.click('#dlgX'); await run(page, 'app.navigation.back()'); await run(page, 'app.navigation.open("c")');
    t.same('kein weiterer Platz im Verlauf, die Geste des Browsers hat nichts zu tun', [await look(page), await page.evaluate(() => history.length) - n], [['#/trip/c', 'C', '', 1], 0]);
  } },

  'das erste Zeichnen scheitert': { ...both, rescue: { app: 'probe', version: '1.0.0', wait: 300 }, run: async ({ page, t, phone }) => {
    await page.evaluate(() => filled()); const begin = () => page.evaluate(() => { window.app = make({ uses: ['splitview', 'presentation'] }); app.launch(); }), shown = () => page.getByText('Die App konnte nicht starten').waitFor({ timeout: 3000 }).then(() => true, () => false);
    await page.evaluate(() => { broken = 'list'; }); await begin(); t.same('die Notansicht erscheint', await shown(), true); t.same('im Protokoll steht, wo', await page.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('probe.journal.')).map(k => JSON.parse(localStorage[k]).bean)), ['navigation']); t.errors();
    await page.evaluate(() => { localStorage.setItem('probe.current', 'b'); localStorage.setItem('broken', 'b'); history.replaceState(null, '', '#/trip/b'); }); await page.reload(); await begin(); t.same('auch an einem einzelnen Eintrag', await shown(), true); t.errors(); await page.reload(); await page.evaluate(() => boot()); t.same('das nächste Laden kommt nicht wieder dorthin', (await look(page))[1], phone ? 'Liste' : 'Liste+A');
  } },
  'später scheitert eine Ansicht': { ...wide, run: async ({ page, t }) => {
    await go(page); await page.evaluate(() => { broken = 'b'; }); await run(page, 'app.navigation.open("b")'); await page.evaluate(() => { broken = ''; }); await run(page, 'app.navigation.open("c")'); t.same('die App läuft weiter', [(await look(page))[1], await page.evaluate(() => app.journal.read().map(e => e.bean))], ['Liste+C', ['navigation']]);
    await page.evaluate(() => { broken = 'window'; }); await run(page, 'app.navigation.open("c")'); await run(page, 'app.navigation.open("a", "i3")'); t.same('auch ohne Fenster', (await look(page)).slice(0, 3), ['#/trip/a/item/i3', 'Liste+A', '']); t.errors();
  } },
  'nur was sich geändert hat, zeichnet neu': { ...wide, run: async ({ page, t }) => {
    await go(page); await page.evaluate(() => { calls.length = 0; }); await run(page, 'app.data.update("a", e => { e.title = "A2"; })'); t.same('der offene Eintrag: Liste und Inhalt', [await page.evaluate(() => [...calls].sort()), (await look(page))[1]], [['entry', 'list'], 'Liste+A2']); await page.evaluate(() => { calls.length = 0; }); await run(page, 'app.data.update("b", e => { e.title = "B2"; })'); t.same('ein anderer: nur die Liste', await page.evaluate(() => calls), ['list']);
    await turn(page, NARROW); await turn(page, WIDE); await run(page, 'app.navigation.open("b")'); await page.evaluate(() => { calls.length = 0; }); await run(page, 'app.data.update("b", e => { e.title = "B3"; })'); t.same('auch nach dem Drehen und einem Wechsel', (await look(page))[1], 'Liste+B3');
  } },
  'ohne splitview': { ...both, run: async ({ page, t }) => {
    await go(page, '', { uses: ['presentation'] }); const at = () => page.evaluate(async () => { await calm(); return [location.hash, document.querySelector('#app h1')?.textContent ?? 'Liste', history.state.appdesign.levels.length]; }); t.same('Liste', await at(), ['#/', 'Liste', 1]); await run(page, 'app.navigation.open("b")'); t.same('Eintrag in derselben Spalte', await at(), ['#/trip/b', 'B', 2]); await run(page, 'app.data.update("b", e => { e.title = "B2"; })'); t.same('zeichnet von selbst neu', (await at())[1], 'B2'); await page.evaluate(() => history.back()); t.same('zurück', await at(), ['#/', 'Liste', 1]);
  } },
  'ein Paket ohne presentation': { views: ['iPad'], app, without: WITHOUT, run: async ({ page, t }) => {
    t.same('startet', await page.evaluate(async () => { await filled(); await boot({ uses: [] }); const n = app.navigation; await n.open('b'); await calm(); return [location.hash, document.querySelector('#app h1').textContent, await n.back()]; }), ['#/trip/b', 'B', true]);
  } },
  'ohne Angaben der App': { ...wide, run: async ({ page, t }) => {
    t.same('bleibt die Seite, wie sie ist', await page.evaluate(async () => { views = {}; document.getElementById('app').innerHTML = '<p>eigenes</p>'; await filled(); await boot({ uses: [] }); await app.navigation.open('b', 'i3'); return [document.getElementById('app').innerHTML, app.navigation.address, app.navigation.view]; }), ['<p>eigenes</p>', '#/trip/b/item/i3', { entry: 'b', item: 'i3', deleted: false }]);
  } },
  'beendet': { ...wide, run: async ({ page, t }) => {
    await go(page); await page.evaluate(() => { window.nav = app.navigation; calls.length = 0; app0.stop(); dispatchEvent(new PopStateEvent('popstate')); location.hash = '#/trip/c'; }); await page.waitForTimeout(100); t.same('hört es nichts mehr', await page.evaluate(async () => [calls, nav.view.entry, await nav.open('b')]), [[], 'a', false]);
  } },
};
async function swipe(page) {   // vom linken Teil nach rechts über mehr als die halbe Breite
  await page.evaluate(async () => { const e = document.querySelector('#app h1'), at = (type, x) => e.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true, pointerType: 'touch', button: type === 'pointermove' ? -1 : 0, clientX: x, clientY: 30 })); at('pointerdown', 60); for (const x of [80, 140, 220, 300, 340]) { at('pointermove', x); await new Promise(ok => requestAnimationFrame(ok)); } at('pointerup', 340); });
}
const N = 'flow/navigation.js', H = 'flow/history.js', P = 'flow/scrollplace.js', S = 'flow/place.js', ONE = 'ein Fenster stimmt nicht zu', START = 'Start und jedes andere Laden', OTHER = 'das andere Fenster löscht den offenen Eintrag', RELOAD = 'neu laden, das die App selbst auslöst', FIRST = 'das erste Zeichnen scheitert';
export const faults = {
  'stehengebliebene Adresse gilt als Link': { file: N, find: '!places.isOwn && ', replace: '', expect: 'neu geladen mit stehengebliebener Adresse', step: START, view: 'iPhone' },
  'breit beginnt es mit der Liste': { file: N, find: '!narrow() && current !== null ? viewOf', replace: 'false ? viewOf', expect: 'breit der aktuelle Eintrag', step: START },
  'zuletzt geöffnet vergessen': { file: N, find: 'current = chosen = to.entry; keepLast(current);', replace: 'current = chosen = to.entry;', expect: 'breit mit dem zuletzt geöffneten', step: START },
  'nach dem Start ist einer blau': { file: N, find: 'narrow() && chosen !== current ? null', replace: 'false ? null', expect: 'kein Eintrag blau', step: START, view: 'iPhone' },
  'die App fragt niemand': { file: N, find: 'views.start?.(data.entries, last), last,', replace: 'last,', expect: 'bricht ab', step: 'welcher Eintrag aktuell ist' },
  'Links gelten nur beim Start': { file: H, find: 'else onMove(levels ? levels.at(-1) : viewAt(page.location.hash, model));', replace: 'else if (levels) onMove(levels.at(-1));', expect: 'auch ein Link in der laufenden App', step: 'ein Link führt direkt auf den Eintrag' },
  'das Fenster eines Links geht nicht auf': { file: N, find: 'if (view.item !== null) openWindow();', replace: '', expect: 'Eintrag und Fenster', step: 'ein Link mit Fenster' },
  'kein Hinweis': { file: N, find: 'view = settled(want.to); notice = want.why;', replace: 'view = settled(want.to);', expect: 'die Liste mit Hinweis', step: 'unbekannte und kaputte Adressen' },
  'der Hinweis bleibt stehen': { file: N, find: 'view = to; notice = why;', replace: 'view = to; notice = why ?? notice;', expect: 'der nächste Wechsel nimmt den Hinweis weg', step: 'unbekannte und kaputte Adressen' },
  'der Hinweis lässt sich nicht schließen': { file: N, find: 'notice = null; redraw(); changed(); };', replace: 'notice = null; changed(); };', expect: 'schließen lässt er sich auch', step: 'unbekannte und kaputte Adressen' },
  'gelöscht oder unbekannt ist einerlei': { file: N, find: "!target.deleted && inBin(target.entry) ? 'deleted'", replace: "false ? 'deleted'", expect: 'weiß, wo er ist', step: 'ein gelöschter Eintrag' },
  'eine Vorschau, die es nicht mehr gibt, bleibt': { file: N, find: '(entry === null || inBin(entry))', replace: '(true || inBin(entry))', expect: 'Die Vorschau geht zu', step: 'Zuletzt gelöscht' },
  '‚Zuletzt gelöscht‘ ohne die Bean': { file: N, find: 'deleted ? useBin && (', replace: 'deleted ? (', expect: 'die Liste mit Hinweis', step: 'ohne ‚Zuletzt gelöscht‘ ist die Adresse unbekannt' },
  'die Geste meldet sich nicht': { file: N, find: "split?.on('willHide'", replace: "split?.on('willShow'", expect: 'bricht ab', step: 'Zurück auf jedem Weg' },
  'niemand wird gefragt': { file: N, find: 'ok = asksToLeave.get(windows)();', replace: 'ok = true;', expect: 'während der Frage stimmt schon alles', step: ONE },
  'während der Frage steht der Verlauf falsch': { file: N, find: 'asking = true; sync(); try', replace: 'asking = true; try', expect: 'während der Frage stimmt schon alles', step: ONE },
  'noch einmal Zurück während der Frage': { file: N, find: 'if (!ended) { sync(); look(); }', replace: 'if (!ended) look();', expect: 'bricht ab', step: ONE },
  'eine zweite Frage neben der vom x': { file: 'beans/presentation/bean.js', find: 'if (h.asking) return false; if (!h.open) return askToLeave(rest);', replace: 'if (!h.open) return askToLeave(rest);', expect: 'eine Frage, nichts bewegt sich', step: 'die Frage kommt vom x' },
  'eine gescheiterte Frage gilt als Zustimmung': { file: N, find: 'catch (e) { ok = false; report(e); } }   //', replace: 'catch (e) { ok = true; report(e); } }   //', expect: 'das Fenster bleibt', step: 'die Frage scheitert' },
  'ein abgelehntes Versprechen gilt als Zustimmung': { file: N, find: 'catch (e) { ok = false; report(e); } finally', replace: 'catch (e) { ok = true; report(e); } finally', expect: 'das Fenster bleibt', step: 'die Frage scheitert' },
  'eine laufende Bewegung endet in der neuen Ansicht': { file: N, find: 'if (split) navSofort();', replace: '', expect: 'hin und her ohne zu warten', step: 'schnell hintereinander' },
  'mit x geschlossen, Adresse bleibt': { file: N, find: "opened?.on('dismiss', closed);", replace: '', expect: 'die Adresse folgt', step: 'mit x geschlossen' },
  'neuer Inhalt gilt als geschlossen': { file: N, find: "if (opened.open) { opened.on('dismiss', closed); return; }", replace: '', expect: 'neuer Inhalt im selben Fenster', step: 'mit x geschlossen' },
  'nach neuem Inhalt hört es nicht mehr zu': { file: N, find: "if (opened.open) { opened.on('dismiss', closed); return; }", replace: 'if (opened.open) return;', expect: 'danach schon', step: 'mit x geschlossen' },
  'nur Pixel gemerkt': { file: P, find: 'if (row) e.scrollTop', replace: 'if (false) e.scrollTop', expect: 'auch wenn jetzt alles höher ist', step: RELOAD },
  'die Stelle gilt immer wieder': { file: S, find: 'storage.sessionRemoveNow(key);', replace: '', expect: 'das gilt genau einmal', step: RELOAD },
  'die Seitenleiste ist wieder da': { file: N, find: "place?.sidebar === 'secondaryOnly'", replace: 'false', expect: 'auch ohne Seitenleiste', step: RELOAD },
  'lädt mit offenem Fenster neu': { file: N, find: 'if (windows?.stack.length) return false; const f', replace: 'const f', expect: 'ein offenes Fenster', step: 'was das Neuladen aufhält' },
  'lädt neu und verliert': { file: N, find: ' || data.unsaved.length && data.error?.kept === false) return false;', replace: ') return false;', expect: 'bricht ab', step: 'was das Neuladen aufhält' },
  'lädt neu, bevor das Feld gespeichert ist': { file: N, find: "const f = document.activeElement; if (f?.matches?.(TYPING_FIELD)) f.blur();\n", replace: '\n', expect: 'bricht ab', step: 'was das Neuladen aufhält' },
  'die Karte lädt selbst neu': { file: N, find: "ownReloads.get(flow.container.get('application'))?.(reload);", replace: ';', expect: 'dieselbe Ansicht', step: 'die Karte ‚Neue Version‘ lädt auf demselben Weg' },
  'Rückkehr zeichnet neu': { file: 'flow/windows.js', find: 'if (!page.hidden) data.refresh();', replace: 'data.redraw();', expect: 'auch ohne Fenster', step: 'zurück aus dem Hintergrund' },
  'gelöscht im anderen Fenster, niemand sieht nach': { file: N, find: 'lost ||= other; look();', replace: 'lost ||= other;', expect: 'der offene: die Liste mit Hinweis', step: OTHER },
  'ohne Hinweis': { file: N, find: 'lost ||= other; look();', replace: 'look();', expect: 'der offene: die Liste mit Hinweis', step: OTHER },
  'selbst gelöscht nimmt das Fenster weg': { file: N, find: 'if (asking || ended || windows?.stack.length) return;', replace: 'if (asking || ended) return;', expect: 'bis es selbst schließt', step: 'hier gelöscht, während das Fenster offen ist' },
  'das offene Fenster wird weggenommen': { file: 'flow/persistence.js', find: 'waiting: () => Boolean(windows?.stack.length)', replace: 'waiting: () => false', expect: 'solange hier ein Fenster offen ist', step: OTHER },
  'der Untereintrag ist weg, die Ansicht nicht': { file: N, find: 'Boolean(data.get(entry).items?.some(i => i.id === item))', replace: 'true', expect: 'Vor führt nicht mehr dorthin', step: 'das andere Fenster löscht den Untereintrag' },
  'hier gelöscht, mit Hinweis': { file: N, find: 'why: elsewhere ?', replace: 'why: true ?', expect: 'ohne Hinweis', step: 'hier gelöscht' },
  'veraltet merkt es erst beim Speichern': { file: 'flow/windows.js', find: 'if (message.format > store.format) data.refresh();', replace: '', expect: 'bricht ab', step: 'die App ist anderswo schon neuer' },
  'das neue Fenster stellt sich nicht vor': { file: 'flow/windows.js', find: 'channel.postMessage({ format: store.format, hello: true });', replace: ';', expect: 'bricht ab', step: 'die App ist anderswo schon neuer' },
  'schmal bleibt der Verlauf breit': { file: N, find: "split?.on('collapse'", replace: "split?.on('fehlt'", expect: 'schmal', step: 'drehen' },
  '‚Zuletzt gelöscht‘ verschwindet beim Drehen': { file: N, find: "split.show('primary', () => {}, { animated: false }); else if", replace: '; else if', expect: '‚Zuletzt gelöscht‘ breit und schmal', step: 'drehen' },
  'unter dem Fenster steht die Liste': { file: N, find: "split.show('secondary', () => {}, { animated: false });", replace: ';', expect: 'Fenster, Text und Fokus bleiben', step: 'drehen mit offenem Fenster' },
  'Getipptes geht beim Drehen verloren': { file: N, find: 'drawContent: () => { saveField();', replace: 'drawContent: () => {', expect: 'dasselbe Feld mit Text und Fokus', step: 'drehen mit Feld und Stelle' },
  'Getipptes geht beim Zeichnen verloren': { file: N, find: 'if (typed()) queueMicrotask(() => { saveField(); render(); }); else render();', replace: 'render();', expect: 'der Text bleibt', step: 'getippt, und daneben ändert sich etwas' },
  'der Inhalt beginnt immer oben': { file: N, find: 'if (fresh && BRIEFS.scrollview)', replace: 'if (BRIEFS.scrollview)', expect: 'daneben bewegt ihn nicht', step: 'wo der Inhalt beginnt' },
  'der Inhalt beginnt irgendwo': { file: N, find: 'if (fresh && BRIEFS.scrollview)', replace: 'if (false)', expect: 'ein anderer Eintrag beginnt oben', step: 'wo der Inhalt beginnt' },
  'die Liste springt beim Drehen': { file: N, find: "flow.beans.includes('scrollanchor') ?", replace: 'false ?', expect: 'breit', step: 'die Liste bleibt beim Drehen stehen' },
  'der gemerkte Eintrag gilt für alle Apps': { file: N, find: 'const lastKey = `${app}.current`', replace: "const lastKey = 'current'", expect: 'jede merkt sich ihren eigenen', step: 'zwei Apps unter derselben Adresse' },
  'der Verlauf gilt für alle Apps': { file: H, find: 'return by === app && ', replace: 'return ', expect: 'Für diese App ist es ein Link', step: 'zwei Apps unter derselben Adresse' },
  'auch am Home-Bildschirm mehrere Plätze': { file: N, find: 'single: navigator.standalone === true,', replace: '', expect: 'kein weiterer Platz', step: 'am Home-Bildschirm' },
  'ein Fehler beim ersten Zeichnen wird verschluckt': { file: N, find: 'if (failure) throw failure;', replace: '', expect: 'die Notansicht erscheint', step: FIRST },
  'das nächste Laden scheitert wieder': { file: N, find: 'sync(); keepLast(null); ', replace: '', expect: 'bricht ab', step: FIRST },
  'ein Fehler ohne Herkunft': { file: N, find: "blame(e, 'navigation'); if (starting", replace: 'if (starting', expect: 'die App läuft weiter', step: 'später scheitert eine Ansicht' },
  'ein Fenster, das scheitert, reißt alles mit': { file: N, find: '?? null; } catch (e) { report(e); }\n      if (!opened', replace: '?? null; } catch (e) { throw e; }\n      if (!opened', expect: 'bricht ab', step: 'später scheitert eine Ansicht' },
  'ohne presentation scheitert der Start': { file: N, find: 'windows = BRIEFS.presentation ? presentation : null, useBin', replace: 'windows = presentation, useBin', expect: 'bricht ab', step: 'ein Paket ohne presentation' },
  'beendet hört es weiter': { file: N, find: 'nav.stop = () => { ended = true; off.forEach(end => end?.()); };', replace: 'nav.stop = () => {};', expect: 'hört es nichts mehr', step: 'beendet' },
};
