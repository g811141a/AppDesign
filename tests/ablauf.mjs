// AppDesign 4.12.0 · Ablauf-Prüfungen für Regeln, die eine Handlung brauchen (Designmodell, Abschnitt 17):
// R-1.6 Messmodus (seit 4.26.0) · R-4.5 Feld über der Tastatur (seit 4.28.0), Tastatur ohne Springen (seit 4.28.1) · R-2.3 Suche (seit 4.23.0 auch in der zentralen Liste, seit 4.25.0 mehrere Wörter und „…“, seit 4.25.1 Suchfeld bleibt beim Tippen) · APD-91 Suche im Mehr-Menü, x ‚Suche beenden‘, ⌘F (seit 4.43.0; ersetzt APD-22 Lupe am Ende der Kapsel) · R-4.4 Fenster-Kopfzeile · R-4.6 Blatt auf dem iPhone (seit 4.32.0) · R-5.2 Texteingabe · R-5.3 Fehlermeldungen · R-5.5 Eingabetaste (seit 4.19.0) · R-5.6 ⓧ in Feldern (seit 4.29.0) · R-6.4 Ausgabe und Vorschau · R-7.3 Liste steht still (seit 4.18.0) · R-7.4 Position beim Öffnen und R-8.1 Seitenleiste ein/aus (seit 4.21.0) · R-3.2 Kapsel nur mit wirksamen Pfeilen und Schnellroll-Griff, R-7.5 Navigation und Gesten (seit 4.30.0).
// Jede Funktion bekommt eine Playwright-Seite und gibt eine Liste von Fehlern zurück (leer = in Ordnung), je mit Regelnummer.
// Einbinden im Prüfskript der App:  import { checkSearch, checkDialogHead } from '../../AppDesign/tests/ablauf.mjs';
//                                   fehler.push(...await checkSearch(page, { term: 'Sydney' }));
import { ROLL, RING, rolle, rollstand, navFertig, rollRuht, ruhe, warteBis } from './pruefe.mjs';
import { safariWischen, safariModell, mausWieFinger, safariHalten, KLICK_NACH, mausKlickSpaet, obenOhneKlick, KEIN_KLICK_OBEN } from './safari.mjs';
import { fingerTipp } from './tippen.mjs';
const wait = (p, ms = 250) => p.waitForTimeout(ms);
// R-2.3 (seit 4.25.1, APD-24): beim Tippen bleibt das Suchfeld dasselbe Element und behält den Fokus – sonst schließt Safari am
// iPhone die Tastatur kurz und Kopf- und Suchzeile zittern bei jedem Buchstaben. Tippt Buchstabe für Buchstabe (und löscht
// wieder, wenn back), meldet den ersten Buchstaben, bei dem das Feld ersetzt wurde oder den Fokus verlor.
async function typeKeeps(p, input, text, E, back = false) {
  await p.evaluate(sel => { window.__feld = document.querySelector(sel); }, input);
  const keeps = () => p.evaluate(sel => document.querySelector(sel) === window.__feld && document.activeElement === window.__feld, input);
  await p.locator(input).focus();
  const keys = [...text].concat(back ? [...text].map(() => 'Backspace') : []);
  for (const [i, k] of keys.entries()) {
    if (k === 'Backspace') await p.keyboard.press(k); else await p.keyboard.type(k);
    await wait(p, 20);
    if (!await keeps()) { E(`beim Tippen (${k === 'Backspace' ? 'Löschen' : `‚${text.slice(0, i + 1)}‘`}) wird das Suchfeld ersetzt oder verliert den Fokus – am iPhone zittern Kopf- und Suchzeile (APD-24)`); return; }
  }
}
const rgbOf = c => (c.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number);

// Seit 4.43.0 (APD-91, R-2.3): die Suche öffnet ‚Suchen‘ als erster Punkt im Mehr-Menü – mehr: die Mehr-Schaltfläche (eine Funktion öffnet
// selbst); beendet wird sie mit dem runden x rechts in der Suchzeile.
export async function sucheAuf(p, mehr = '#mainMore') {
  if (typeof mehr === 'function') return mehr();
  await p.click(mehr); await wait(p, 250);
  await p.locator('.menu:not(.submenu) .mi', { hasText: /^Suchen$/ }).first().click(); await wait(p, 150);
}

// Platz der Suche – seit 4.43.0 (APD-91 S-1 bis S-3, S-12; ersetzt APD-22 ‚Lupe am Ende der Kapsel‘, R-2.3): ‚Suchen‘ mit Lupe als erster
// Punkt im Mehr-Menü, darunter ein Strich; keine eigene Lupe in einer Kapsel. ohne: es gibt keine Einträge – dann kein ‚Suchen‘.
// kapsel: Selektor der Kapseln, in denen keine Lupe stehen darf (Voreinstellung alle).
export async function checkSearchPlace(p, { mehr = '#mainMore', kapsel = null, ohne = false, where = '' } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-2.3 ${t}`);
  const lupe = await p.evaluate(k => [...document.querySelectorAll(k || '.grp')].flatMap(g => [...g.querySelectorAll('button')])
    .filter(b => b.getClientRects().length && /^Suche/.test(b.getAttribute('aria-label') || '')).length, kapsel);
  if (lupe) E(`APD-91/S-3: eigene Lupe in der Kapsel (${lupe}) – die Suche steht im Mehr-Menü`);
  await p.click(mehr); await wait(p, 250);
  const m = await p.evaluate(() => {
    const menu = document.querySelector('.menu:not(.submenu)'), first = menu?.firstElementChild;
    return menu && { items: [...menu.querySelectorAll('.mi')].map(b => b.textContent.trim()), first: first?.textContent.trim() ?? null,
      icon: !!first?.querySelector('svg'), danach: first?.nextElementSibling?.className || '', suchen: [...menu.querySelectorAll('.mi')].filter(b => b.textContent.trim() === 'Suchen').length };
  });
  if (!m) { E('Mehr-Menü öffnet sich nicht'); return errors; }
  if (ohne) { if (m.suchen) E('APD-91/S-12: ohne Einträge steht ‚Suchen‘ im Menü'); }
  else {
    if (m.first !== 'Suchen' || !m.icon) E(`APD-91/S-1: erster Punkt ist nicht ‚Suchen‘ mit Lupe (${m.first ?? 'nichts'})`);
    if (m.danach !== 'line') E(`APD-91/S-1: unter ‚Suchen‘ kein Strich (${m.danach || 'nichts'})`);
    if (m.suchen !== 1) E(`APD-91: ‚Suchen‘ ${m.suchen}-mal im Menü`);
  }
  await p.keyboard.press('Escape'); await wait(p, 150);
  return errors;
}

// APD-91 S-4 bis S-6, S-15, S-18 (R-2.3): ‚Suchen‘ im Menü schließt das Menü und öffnet die Suchzeile mit dem Cursor im Feld; bei offener
// Suche bleibt die Mehr-Schaltfläche normal (waagrecht, nicht hervorgehoben); das runde x ‚Suche beenden‘ rechts in der Suchzeile schließt sie –
// Filter und Markierung weg, der Inhalt (scroll: Rollbereich bzw. Liste) steht ganz oben. term: ein Begriff mit Treffern.
export async function checkSucheBeenden(p, { mehr = '#mainMore', input = '#search', close = '#sclose', row = '#app .ad-searchfield', item = '#app [data-day]',
  scroll = null, term, where = '' } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-2.3 ${t}`);
  const lage = () => p.evaluate(({ mehr, input, close, row, item, scroll, R }) => {
    const b = document.querySelector(mehr), c = b ? [...b.querySelectorAll(':scope > svg circle')] : [], ys = new Set(c.map(k => k.getAttribute('cy')));
    const x = document.querySelector(close), xr = x?.getBoundingClientRect(), rr = document.querySelector(row)?.getBoundingClientRect();
    const sc = scroll ? document.querySelector(scroll)?.scrollTop ?? 0 : eval(R).y;
    return { menue: !!document.querySelector('.menu'), feld: !!document.querySelector(input), fokus: document.activeElement === document.querySelector(input),
      wert: document.querySelector(input)?.value ?? null, mehrOn: !!b?.classList.contains('on'), waagrecht: c.length === 3 && ys.size === 1,
      x: !!x, xName: x?.getAttribute('aria-label') || '', xRechts: xr && rr ? rr.right - xr.right < 2 && xr.left > rr.left + rr.width / 2 : false,
      marks: document.querySelectorAll(`${item} mark`).length, items: [...document.querySelectorAll(item)].filter(e => e.getClientRects().length).length, y: Math.round(sc) };
  }, { mehr, input, close, row, item, scroll, R: ROLL });
  const alle = (await lage()).items;
  await sucheAuf(p, mehr);
  let l = await lage();
  if (l.menue) E('APD-91/S-4: ‚Suchen‘ schließt das Menü nicht');
  if (!l.feld) { E('APD-91/S-4: ‚Suchen‘ im Menü öffnet keine Suchzeile'); return errors; }
  if (!l.fokus) E('APD-91/S-4: nach ‚Suchen‘ steht der Cursor nicht im Suchfeld');
  if (l.mehrOn || !l.waagrecht) E(`APD-91/S-18: bei offener Suche ist die Mehr-Schaltfläche ${l.mehrOn ? 'hervorgehoben' : 'nicht waagrecht'} – nur bei offenem Menü`);
  if (!l.x || l.xName !== 'Suche beenden') E(`APD-91/S-15: x ‚Suche beenden‘ fehlt (${l.x ? `heißt ‚${l.xName}‘` : 'keine Schaltfläche'})`);
  else if (!l.xRechts) E('APD-91/S-6: x ‚Suche beenden‘ steht nicht rechts in der Suchzeile');
  await p.locator(input).fill(term); await p.locator(input).dispatchEvent('input'); await wait(p, 900);
  l = await lage();
  if (!l.marks && item.startsWith('#app')) E(`Vorbereitung: ‚${term}‘ markiert nichts`);
  await p.click(close); await wait(p, 350);
  l = await lage();
  if (l.feld) E('APD-91/S-6: x ‚Suche beenden‘ schließt die Suchzeile nicht');
  if (l.marks) E(`APD-91/S-6: nach ‚Suche beenden‘ noch ${l.marks} Markierungen`);
  if (l.items !== alle) E(`APD-91/S-6: nach ‚Suche beenden‘ ${l.items} statt ${alle} Einträge – Filter nicht weg`);
  if (l.y !== 0) E(`APD-91/S-6: nach ‚Suche beenden‘ steht der Inhalt nicht ganz oben (${l.y} px)`);
  return errors;
}

// APD-91 S-8 bis S-11 (R-4.7): ⌘F öffnet die Suche (input: das Feld, das kommen soll) mit dem Cursor im Feld; bei offener Suche setzt ⌘F nur
// den Cursor ins Feld, der Begriff bleibt; bei offenem Menü (mehr) wirkt ⌘F nicht. close: beendet die Suche.
export async function checkCmdF(p, { input = '#search', close = '#sclose', mehr = '#mainMore', where = '' } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-4.7 ${t}`);
  const lage = () => p.evaluate(input => ({ feld: !!document.querySelector(input)?.getClientRects().length, fokus: document.activeElement === document.querySelector(input),
    wert: document.querySelector(input)?.value ?? null, menue: !!document.querySelector('.menu') }), input);
  if ((await lage()).feld) { await p.click(close); await wait(p, 250); }
  await p.keyboard.press('Meta+f'); await wait(p, 300);
  let l = await lage();
  if (!l.feld) { E(`APD-91/S-8: ⌘F öffnet die Suche nicht (${input})`); return errors; }
  if (!l.fokus) E('APD-91/S-8: nach ⌘F steht der Cursor nicht im Suchfeld');
  await p.locator(input).pressSequentially('ab', { delay: 20 }); await wait(p, 200);
  await p.evaluate(() => document.activeElement?.blur()); await wait(p, 100);
  await p.keyboard.press('Meta+f'); await wait(p, 250);
  l = await lage();
  if (!l.feld || l.wert !== 'ab') E(`APD-91/S-10: ⌘F bei offener Suche ändert den Begriff (‚${l.wert}‘ statt ‚ab‘)`);
  if (!l.fokus) E('APD-91/S-10: ⌘F bei offener Suche setzt den Cursor nicht ins Feld');
  await p.click(close); await wait(p, 300);
  await p.click(mehr); await wait(p, 250);
  await p.keyboard.press('Meta+f'); await wait(p, 250);
  l = await lage();
  if (!l.menue) E('APD-91/S-11: ⌘F schließt das offene Menü');
  if (l.feld) E('APD-91/S-11: ⌘F öffnet bei offenem Menü die Suche');
  await p.keyboard.press('Escape'); await wait(p, 200);
  if ((await lage()).feld) { await p.click(close); await wait(p, 250); }
  return errors;
}

// R-2.3 Suche: Suchzeile unter der Leiste über die volle Breite; Treffer ‚3 von 57‘ bzw. ‚0‘; nach kurzer Pause steht der
// Treffer direkt unter der Suchzeile; Pfeile ohne Umlauf; nur Einträge mit Treffern. term: ein Begriff, der weit unten steht.
export async function checkSearch(p, { term, open = '#mainMore', close = '#sclose', input = '#search', count = '#scount', prev = '#sprev', next = '#snext',
  bar = '#bar', row = '.ad-searchfield', item = '#app [data-day]', where = '' } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-2.3 ${t}`);
  await rolle(p, 0);
  await sucheAuf(p, open); await wait(p);
  await typeKeeps(p, input, term, E); await wait(p, 900);
  const state = () => p.evaluate(({ count, bar, row, item }) => {
    const c = document.querySelector(count)?.textContent.trim() || '';
    const edge = Math.max(...[bar, row].map(s => document.querySelector(s)?.getBoundingClientRect().bottom || 0));
    const hit = document.querySelector('mark.ad-searchfield-current');
    const items = [...document.querySelectorAll(item)].filter(e => e.getClientRects().length);
    const r = document.querySelector(row)?.getBoundingClientRect(), b = document.querySelector(bar)?.getBoundingClientRect();
    return { c, edge, top: hit ? hit.getBoundingClientRect().top : null, empty: items.filter(e => !e.querySelector('mark')).length,
      rowW: r ? Math.round(r.width) : 0, barW: b ? Math.round(document.querySelector(bar).clientWidth - parseFloat(getComputedStyle(document.querySelector(bar)).paddingLeft) - parseFloat(getComputedStyle(document.querySelector(bar)).paddingRight)) : 0, rowBelow: r && b ? r.top >= b.top - 1 : false };
  }, { count, bar, row, item });
  const s = await state();
  const m = s.c.match(/^(\d+) von (\d+)$/);
  if (!m) E(`Trefferanzeige ‚${s.c}‘ statt ‚1 von n‘`);
  if (!s.rowBelow || s.rowW < s.barW - 2) E(`Suchzeile nicht unter der Leiste über die volle Breite (${s.rowW} von ${s.barW} px)`);
  if (s.top === null) E('kein aktueller Treffer markiert');
  else if (s.top < s.edge - 1 || s.top > s.edge + 120) E(`Treffer steht nach der Pause nicht direkt unter der Suchzeile (${Math.round(s.top)} px, Suchzeile endet bei ${Math.round(s.edge)} px)`);
  if (s.empty) E(`${s.empty} Einträge ohne Treffer werden gezeigt – die Liste ist nicht gefiltert`);
  const press = sel => p.locator(sel).evaluate(b => b.click());
  if (m && +m[2] >= 2) {
    const n = +m[2];
    await press(prev); await wait(p, 150);
    if ((await state()).c !== `1 von ${n}`) E('Pfeil nach oben beim ersten Treffer springt um (Umlauf)');
    for (let i = 1; i < n; i++) { await press(next); await wait(p, 60); }
    await press(next); await wait(p, 150);
    if ((await state()).c !== `${n} von ${n}`) E(`Pfeil nach unten beim letzten Treffer springt um (Umlauf) – ‚${(await state()).c}‘`);
  }
  await p.locator(input).fill(''); await typeKeeps(p, input, 'zqxzqx', E, true); await typeKeeps(p, input, 'zqxzqx', E); await wait(p, 700);
  const z = await state();
  if (z.c !== '0') E(`ohne Treffer ‚${z.c}‘ statt ‚0‘`);
  await p.click(close); await wait(p);
  return errors;
}

// R-2.3 Suche in der zentralen Liste (seit 4.23.0, APD-19; seit 4.43.0 ‚Suchen‘ im Mehr-Menü der Liste, APD-91): öffnet die Suchzeile; beim Tippen
// bleiben nur Einträge mit Treffer, jede Kachel zeigt ‚N Treffer‘ (je Fundstelle); Antippen öffnet den Eintrag mit gefüllter
// Suche ‚1 von N‘ (gleiches N); sind beide Suchfelder offen, laufen sie 1:1 mit; zurück bleibt die Liste gefiltert; x zeigt
// wieder alle; ohne Treffer ‚Keine Treffer‘; x ‚Suche beenden‘ schließt sie. term: kommt in einigen, nicht allen Einträgen vor. back(): zurück zur Liste
// (iPhone-Aufbau), sonst ist die Liste neben dem Eintrag sichtbar.
export async function checkListSearch(p, { term, open = '#sideMore', close = '#lsclose', input = '#lsearch', clear = '#lsclear', row = '#side .side-row',
  hits = 'small.hits', inner = '#search', innerCount = '#scount', back = null, where = '' } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-2.3 Liste: ${t}`);
  const list = () => p.evaluate(({ row, hits, input }) => ({ value: document.querySelector(input)?.value ?? null,
    focus: document.activeElement?.id || '', rows: [...document.querySelectorAll(row)].filter(e => e.getClientRects().length)
      .map(e => ({ hits: e.querySelector(hits)?.textContent.trim() || '' })),
    empty: /Keine Treffer/.test(document.querySelector('#side')?.textContent || '') }), { row, hits, input });
  const all = (await list()).rows.length;
  await sucheAuf(p, open); await wait(p);
  let l = await list();
  if (l.value === null) E('‚Suchen‘ öffnet keine Suchzeile');
  else if (l.focus !== input.replace('#', '')) E('Suchzeile hat nach ‚Suchen‘ keinen Fokus');
  await typeKeeps(p, input, term, E); await wait(p, 400);
  l = await list();
  if (!l.rows.length) E(`‚${term}‘ findet keinen Eintrag`);
  else if (l.rows.length >= all) E(`nicht gefiltert – ${l.rows.length} von ${all} Einträgen sichtbar`);
  const bad = l.rows.filter(r => !/^\d+ Treffer$/.test(r.hits));
  if (bad.length) E(`${bad.length} Kacheln ohne ‚N Treffer‘ (${bad.map(r => r.hits || 'leer').join(', ')})`);
  const n = +(l.rows[0]?.hits.match(/^\d+/)?.[0] || 0);
  await p.locator(row).first().click(); await wait(p, 800);
  const inside = await p.evaluate(({ inner, innerCount }) => ({ v: document.querySelector(inner)?.value ?? null,
    c: document.querySelector(innerCount)?.textContent.trim() || '' }), { inner, innerCount });
  if (inside.v !== term) E(`Eintrag öffnet ohne den Begriff (Suchfeld ‚${inside.v ?? 'zu'}‘)`);
  else if (inside.c !== `1 von ${n}`) E(`Zählung weicht ab: Kachel ‚${n} Treffer‘, im Eintrag ‚${inside.c}‘`);
  if (!back) {
    // Beide Suchfelder offen: Eingaben laufen 1:1 in das andere Feld (beide Richtungen, auch x).
    await p.locator(input).focus(); await p.keyboard.press('End'); await p.keyboard.type('x', { delay: 20 }); await wait(p, 300);
    if (await p.inputValue(inner) !== term + 'x') E('Eingabe in der Liste kommt nicht 1:1 im Suchfeld des Eintrags an');
    if (await p.evaluate(() => document.activeElement?.id) !== input.replace('#', '')) E('Fokus springt beim Tippen aus dem Suchfeld der Liste');
    await p.locator(inner).focus(); await p.keyboard.press('End'); await p.keyboard.press('Backspace'); await wait(p, 300);
    if (await p.inputValue(input) !== term) E('Eingabe im Eintrag kommt nicht 1:1 im Suchfeld der Liste an');
  } else {
    await back(); await wait(p, 400);
    l = await list();
    if (l.value !== term || !l.rows.length || l.rows.length >= all) E('zurück in der Liste ist der Filter weg');
  }
  await p.click(clear); await wait(p, 300);
  l = await list();
  if (l.rows.length !== all || l.rows.some(r => r.hits)) E('x zeigt nicht wieder alle Einträge ohne Trefferzahl');
  if (!back && await p.inputValue(inner) !== '') E('x in der Liste leert das offene Suchfeld des Eintrags nicht');
  await p.locator(input).pressSequentially('zqxzqx', { delay: 10 }); await wait(p, 300);
  l = await list();
  if (l.rows.length || !l.empty) E('ohne Treffer nicht ‚Keine Treffer‘');
  await p.click(close); await wait(p);
  l = await list();
  if (l.value !== null || l.rows.length !== all) E('x ‚Suche beenden‘ schließt die Suchzeile nicht bzw. zeigt nicht wieder alle Einträge');
  return errors;
}

// R-4.4 Fenster-Kopfzeile: x links, Häkchen rechts – grau, nach einer Änderung blau; x ohne Änderung schließt sofort,
// x mit Änderungen fragt ‚Änderungen verwerfen‘ / ‚Weiter bearbeiten‘. open(): öffnet das Fenster, change(): ändert ein Feld.
export async function checkDialogHead(p, { open, change, where = '' } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-4.4 ${t}`);
  const head = () => p.evaluate(() => { const d = document.getElementById('dlg'), x = d.querySelector('#dlgX'), ok = d.querySelector('#dlgOk');
    const h = d.querySelector('.dlg-head').getBoundingClientRect(), xr = x?.getBoundingClientRect(), or = ok?.getBoundingClientRect();
    return { open: d.open, x: !!x, ok: !!ok, blue: !!ok?.classList.contains('primary'),
      xLeft: xr ? xr.left - h.left < h.width / 3 : false, okRight: or ? h.right - or.right < h.width / 3 : false }; });
  await open(); await wait(p, 350); await navFertig(p);   // seit 4.32.0: bis das Blatt ruht (R-4.6)
  let h = await head();
  if (!h.x || !h.xLeft) E('x steht nicht links in der Kopfzeile');
  if (!h.ok || !h.okRight) E('Häkchen steht nicht rechts in der Kopfzeile');
  if (h.blue) E('Häkchen ist vor einer Änderung schon blau');
  await p.click('#dlgX'); await wait(p);
  if (await p.locator('.pop').count()) { E('x ohne Änderung fragt nach'); await p.locator('.pop button').last().click(); await wait(p); }
  if ((await head()).open) { E('x ohne Änderung schließt das Fenster nicht'); await p.evaluate(() => document.getElementById('dlg').close()); }
  await open(); await wait(p, 350); await navFertig(p);
  await change(); await wait(p);
  if (!(await head()).blue) E('Häkchen wird nach einer Änderung nicht blau');
  await p.click('#dlgX'); await wait(p);
  const pop = await p.locator('.pop button').allTextContents();
  if (!pop.some(t => /Änderungen verwerfen/.test(t)) || !pop.some(t => /Weiter bearbeiten/.test(t))) E(`x mit Änderungen fragt nicht ‚Änderungen verwerfen‘ / ‚Weiter bearbeiten‘ (${pop.join(' · ') || 'keine Abfrage'})`);
  if (pop.length) {
    await p.locator('.pop button', { hasText: 'Weiter bearbeiten' }).click(); await wait(p);
    if (!(await head()).open) E('‚Weiter bearbeiten‘ schließt das Fenster');
    else { await p.click('#dlgX'); await wait(p); await p.locator('.pop button', { hasText: 'Änderungen verwerfen' }).click(); await wait(p);
      if ((await head()).open) E('‚Änderungen verwerfen‘ schließt das Fenster nicht'); }
  }
  if ((await head()).open) await p.evaluate(() => document.getElementById('dlg').close());
  return errors;
}

// R-5.3 Fehlermeldungen: beim Öffnen keine Meldung, Pflichtfelder nicht gekennzeichnet; nach einer Eingabe (Feld geleert)
// steht die Meldung rot direkt unter dem Feld und das Feld ist rot umrandet. field: ein Pflichtfeld des Fensters.
export async function checkFieldErrors(p, { open, field, where = '' } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-5.3 ${t}`);
  await open(); await wait(p, 350);
  const first = await p.evaluate(() => { const d = document.getElementById('dlg');
    return { shown: [...d.querySelectorAll('.warn')].filter(w => !w.hidden && w.getClientRects().length && w.textContent.trim()).length,
      marked: [...d.querySelectorAll('label, .lbl, .dl, h4, .k')].map(l => l.textContent).filter(t => /\*|\(Pflicht|Pflichtfeld/.test(t)) }; });
  if (first.shown) E(`${first.shown} Fehlermeldung(en) schon beim Öffnen, vor jeder Eingabe`);
  if (first.marked.length) E(`Pflichtfeld gekennzeichnet: ‚${first.marked[0].trim().slice(0, 30)}‘`);
  await p.locator(field).fill('x'); await p.locator(field).fill(''); await p.locator(field).blur(); await wait(p);
  const r = await p.evaluate(sel => { const f = document.querySelector(sel), d = document.getElementById('dlg');
    const danger = getComputedStyle(document.documentElement).getPropertyValue('--danger').trim();
    const w = [...d.querySelectorAll('.warn')].find(x => !x.hidden && x.getClientRects().length && x.textContent.trim());
    const tmp = document.createElement('i'); tmp.style.color = danger; document.body.append(tmp); const red = getComputedStyle(tmp).color; tmp.remove();
    if (!w) return { none: true };
    const fr = f.getBoundingClientRect(), wr = w.getBoundingClientRect();
    return { below: wr.top >= fr.bottom - 1 && wr.top - fr.bottom < 60, color: getComputedStyle(w).color, red, border: getComputedStyle(f).borderTopColor };
  }, field);
  if (r.none) E('nach dem Leeren des Feldes keine Fehlermeldung');
  else {
    if (!r.below) E('Fehlermeldung steht nicht direkt unter dem Feld');
    const same = (a, b) => rgbOf(a).every((v, i) => Math.abs(v - rgbOf(b)[i]) < 3);
    if (!same(r.color, r.red)) E(`Fehlermeldung nicht rot (${r.color})`);
    if (!same(r.border, r.red)) E(`Feld nicht rot umrandet (${r.border})`);
    // seit 4.35.0 (APD-43 V10, AD-Bean field, bis 5.17.0 setFieldError): auch hörbar – aria-invalid, Meldung verknüpft (aria-describedby), einmal angesagt;
    // beim Häkchen hat das erste fehlerhafte Feld den Fokus
    await wait(p, 300);
    const a = await p.evaluate(sel => { const f = document.querySelector(sel), d = document.getElementById('dlg');
      const w = [...d.querySelectorAll('.warn')].find(x => !x.hidden && x.textContent.trim());
      return { invalid: f.getAttribute('aria-invalid'), verknuepft: !!w?.id && (f.getAttribute('aria-describedby') || '').split(/\s+/).includes(w.id),
        text: w?.textContent.trim(), liveRegion: d.querySelector(':scope > .live-region')?.textContent.trim() || '' }; }, field);
    if (a.invalid !== 'true') E('fehlerhaftes Feld ohne aria-invalid="true" (VoiceOver: ‚ungültig‘)');
    if (!a.verknuepft) E('Fehlermeldung nicht mit dem Feld verknüpft (aria-describedby)');
    if (a.liveRegion !== a.text) E(`Fehlermeldung nicht angesagt (Ansage-Bereich: ‚${a.liveRegion}‘)`);
    if (await p.locator('#dlgOk').count()) {
      await p.locator(field).blur(); await p.click('#dlgOk'); await wait(p, 600);
      const fokus = await p.evaluate(sel => document.activeElement === document.querySelector(sel), field);
      if (!fokus) E('Häkchen mit Fehler: das fehlerhafte Feld hat nicht den Fokus');
    }
  }
  await p.evaluate(() => document.getElementById('dlg').close()); await wait(p);
  return errors;
}

// R-5.2 Texteingabe: Großbuchstabe am Zeilenanfang und nach . ! ?; keine eigene Schaltfläche zum Diktieren.
export async function checkCapital(p, { open, field, where = '' } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-5.2 ${t}`);
  await open(); await wait(p, 350);
  await p.locator(field).fill(''); await p.locator(field).focus();
  await p.keyboard.type('hallo welt. neu'); await p.keyboard.press('Enter'); await p.keyboard.type('zweite');
  const v = await p.locator(field).inputValue();
  if (v !== 'Hallo welt. Neu\nZweite') E(`Großbuchstaben fehlen: ‚${v.replace(/\n/g, '⏎')}‘ statt ‚Hallo welt. Neu⏎Zweite‘`);
  // seit 4.31.0 (APD-65): einen Großbuchstaben von Hand ersetzen (markieren und überschreiben) bzw. löschen und klein neu tippen –
  // er bleibt klein (wie iOS); danach schreibt die App am nächsten Zeilenanfang wieder groß
  const setze = (a, b = a) => p.locator(field).evaluate((f, [a, b]) => f.setSelectionRange(a, b), [a, b]);
  await setze(0, 1); await p.keyboard.type('h');
  await setze(13); await p.keyboard.press('Backspace'); await p.keyboard.type('n');
  await p.locator(field).evaluate(f => f.setSelectionRange(f.value.length, f.value.length)); await p.keyboard.press('Enter'); await p.keyboard.type('dritte');
  const v2 = await p.locator(field).inputValue();
  if (v2 !== 'hallo welt. neu\nZweite\nDritte') E(`Großbuchstabe von Hand ersetzt bzw. gelöscht und klein getippt: ‚${v2.replace(/\n/g, '⏎')}‘ statt ‚hallo welt. neu⏎Zweite⏎Dritte‘ (APD-65)`);
  if (await p.evaluate(() => [...document.querySelectorAll('#dlg button')].some(b => /diktier|mikrofon/i.test(b.getAttribute('aria-label') + b.textContent)))) E('eigene Schaltfläche zum Diktieren');
  await p.evaluate(() => document.getElementById('dlg').close()); await wait(p);
  return errors;
}

// R-5.2 doppelte Leerzeichen (seit 4.31.0, APD-64): in allen Textfeldern (ein- und mehrzeilig, auch im Suchfeld) wird ein Leerzeichen
// direkt neben einem Leerzeichen nicht eingefügt; beim Einfügen werden mehrere Leerzeichen oder Tabs zu einem, Zeilenumbrüche bleiben;
// ein einzelnes Leerzeichen am Zeilenanfang bleibt. open(): öffnet das Fenster mit field (mehrzeilig); search: ein Suchfeld (optional,
// wird mit openSearch() geöffnet).
export async function checkSpaces(p, { open, field, search = '', openSearch = null, where = '' } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-5.2 ${t}`);
  const einfuegen = (sel, text) => p.locator(sel).evaluate((f, t) => { const d = new DataTransfer(); d.setData('text/plain', t);
    f.dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })); }, text);
  await open(); await wait(p, 350);
  await p.locator(field).fill(''); await p.locator(field).focus();
  await p.keyboard.type('Eins  zwei'); await p.keyboard.press('Enter'); await p.keyboard.type(' drei   vier');
  await p.locator(field).evaluate(f => f.setSelectionRange(4, 4)); await p.keyboard.type(' ');
  await p.locator(field).evaluate(f => f.setSelectionRange(f.value.length, f.value.length));
  await einfuegen(field, ' fünf  \t sechs\nsieben');
  const v = await p.locator(field).inputValue(), soll = 'Eins zwei\n Drei vier fünf sechs\nsieben';
  if (v !== soll) E(`doppelte Leerzeichen: ‚${v.replace(/\n/g, '⏎').replace(/\t/g, '⇥')}‘ statt ‚${soll.replace(/\n/g, '⏎')}‘ (APD-64)`);
  await p.evaluate(() => document.getElementById('dlg').close()); await wait(p);
  if (search) {
    if (openSearch) { await openSearch(); await wait(p, 300); }
    await p.locator(search).fill(''); await p.locator(search).focus();
    await p.keyboard.type('a  b'); await einfuegen(search, '  c');
    const s = await p.locator(search).inputValue();
    if (s !== 'a b c') E(`Suchfeld: ‚${s}‘ statt ‚a b c‘ (APD-64)`);
    await p.locator(search).fill(''); await p.evaluate(() => document.activeElement?.blur?.()); await wait(p);
  }
  return errors;
}

// R-5.5 Eingabetaste (seit 4.19.0, APD-14): einzeilige Felder zeigen ‚Fertig‘ (enterkeyhint="done", Suchfeld ‚Suchen‘); die
// Eingabetaste schließt die Tastatur (Feld verliert den Fokus), ein offenes Fenster bleibt offen; mehrzeilige Felder machen
// einen Zeilenumbruch und behalten den Fokus. open(): öffnet Fenster bzw. Ansicht (optional); fields: [{ sel, text }];
// multi: ein mehrzeiliges Feld (optional). Geprüft werden außerdem alle sichtbaren einzeiligen Felder auf ‚Fertig‘.
export async function checkEnterDone(p, { open, fields = [], multi = '', where = '' } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-5.5 ${t}`);
  if (open) { await open(); await wait(p, 350); }
  const dlgOpen = () => p.evaluate(() => !!document.getElementById('dlg')?.open);
  const wasOpen = await dlgOpen();
  for (const f of await p.evaluate(() => [...document.querySelectorAll('input')].filter(f => f.getClientRects().length).flatMap(f => {
    const want = f.type === 'search' ? 'search' : ['text', 'number', 'email', 'tel', 'url', 'password'].includes(f.type) ? 'done' : '';
    const has = f.getAttribute('enterkeyhint') || '';
    return want && has !== want ? [`${f.id ? '#' + f.id : f.type}: Eingabetaste ‚${has || 'Return'}‘ statt ‚${want}‘`] : [];
  }))) E(f);
  for (const { sel, text } of fields) {
    await p.locator(sel).focus(); await p.keyboard.type(text); await p.keyboard.press('Enter'); await wait(p, 150);
    if (await p.locator(sel).evaluate(f => document.activeElement === f)) E(`${sel}: Eingabetaste schließt die Tastatur nicht (Feld behält den Fokus)`);
    if (wasOpen && !await dlgOpen()) { E(`${sel}: Eingabetaste schließt das Fenster (Formular abgeschickt)`); return errors; }
  }
  if (multi) {
    await p.locator(multi).fill(''); await p.locator(multi).focus();
    await p.keyboard.type('eins'); await p.keyboard.press('Enter'); await p.keyboard.type('zwei'); await wait(p, 100);
    const r = await p.locator(multi).evaluate(f => ({ v: f.value, fokus: document.activeElement === f }));
    if (!r.v.includes('\n') || !r.fokus) E(`${multi}: Eingabetaste macht keinen Zeilenumbruch (‚${r.v.replace(/\n/g, '⏎')}‘${r.fokus ? '' : ', Fokus weg'})`);
  }
  if (wasOpen) { await p.evaluate(() => document.getElementById('dlg').close()); await wait(p); }
  return errors;
}

// R-5.6 ⓧ in Textfeldern (seit 4.29.0, APD-63 C3, Testfall-Liste notes/APD-63 Testfall-Liste.md APD-63/X-1 bis APD-63/X-8): open() öffnet Fenster
// bzw. Ansicht (optional); fields: [{ sel, text, warn }] – warn: Pflichtfeld, nach dem Leeren mit ⓧ steht die Fehlermeldung (APD-63/X-4).
// Geprüft: leer bzw. ohne Fokus kein ⓧ; mit Text rechts im Feld, 44 × 44, Text läuft nicht darunter; Antippen leert, Fokus bleibt,
// die App bekommt ein input-Ereignis; das ⓧ rollt mit (APD-63/X-7) und bleibt nach dem Drehen am Feld (APD-63/X-8).
// Seit 4.41.0 (APD-81, Testfall-Liste notes/APD-81 Testfall-Liste.md APD-81/C1 bis C16): auch mehrzeilige Felder (textarea) – ⓧ mittig
// auf der ersten Zeile (C1), auch wenn das Feld wächst (C9); Rückgängig (Bearbeiten-Befehl ‚undo‘ wie die Undo-Taste, M-2) holt den
// ganzen Text zurück, input ‚historyUndo‘ (C6, einzeilig C7); in WebKit nach dem Leeren getippt mit einem Schritt (C8, M-4). Grau wie
// im Suchfeld (C12), nicht fokussierbar mit Bezeichnung ‚Eingabe löschen‘ (C15). ohne: Felder ohne ⓧ (C14).
// Seit 4.57.0 (APD-124, Testfall-Liste notes/4.57.0 Testfall-Liste.md APD-124/B-1 bis B-10, Muster notes/APD-124 Muster prüfen.mjs): ⓧ leert
// sofort, auch mehrzeilig – keine Sprechblase ‚Text löschen?‘ mehr (B-2, die Fälle APD-81/C3–C5 entfallen); danach an Stelle des ⓧ das
// Rückgängig (Klasse undo, 44 × 44, im Feld, B-3), auch nach dem Drehen (B-10); die Zwischenablage bleibt, wie sie ist (seit 5.19.1, P-148/1; bis 5.19.0 lag der geleerte Text darin; Chromium, B-4);
// Rückgängig holt den ganzen Text zurück, ganz zu sehen, Cursor am Ende, wieder das ⓧ (B-5); erste Eingabe → ⓧ, per Taste gelöscht → kein
// Schaltfläche (B-6); Fokus weg und zurück → keine Schaltfläche (B-7); mehrzeilig geleert einzeilig (B-8, APD-126); Undo-Taste bleibt (B-9 = APD-81/C6–C8).
// Seit 5.19.0 (APD-124, Usertest P-147/6): ⓧ und Rückgängig wirken beim ersten Tippen mit dem Finger – ohne auf den Klick zu warten, den am Gerät zwei Dinge
// verschlucken: APD-124/B-12 iOS nimmt das Tippen als Text-Geste des aktiven Felds (Auswahl und Bearbeiten-Menü, kein Klick), wenn die Seite touchstart nicht
// verhindert – ein Modell, das den Fehler aus P-147/6 nicht erklärt hat (Ursache war APD-124/B-15). Seit 5.19.2 hält ui.js touchstart nicht mehr an (P-154/5), geprüft
// wird darum nur noch, dass das ⓧ trotz verschlucktem Klick leert, nicht mehr das angenommene Menü; APD-124/B-13 beim Drücken rollt etwas (Tastatur geht auf), dann verwirft
// die AD-Bean highlight den Klick (eigener Code, echt nachgestellt). APD-124/B-14 die Undo-Taste holt den Text danach zurück (R-5.6).
// Seit 5.19.1 (P-148): der Finger liegt 130 ms auf – tap() ist kürzer als die 80 ms, nach denen highlight die Schaltfläche hebt. APD-124/B-15 ⓧ → Pfeil → ⓧ: die
// Schaltfläche bleibt beim Drücken unter dem Finger und danach an ihrer Stelle im Feld; APD-124/B-16 gleich nach dem ⓧ setzt die App einen Text (Vorschlag, P-148/4).
// Seit 5.19.2 (P-154/5, Testfall-Liste notes/APD-124 0067 Testfall-Liste.md): APD-124/B-18 die Messung vom iPad nachgebildet – Safari meldet das Loslassen nicht. Das Ende einer
// Berührung (touchend, danach der Klick, sofern beide nicht verhindert sind) kommt erst kurz vor dem nächsten Aufsetzen, das als zweiter Finger zählt; pointerup kommt nie.
// Sechsmal abwechselnd ⓧ und Pfeil: jedes Tippen wirkt genau einmal, nichts bleibt hervorgehoben, der Fokus bleibt. next(): was vor jedem Tippen nötig ist (Suchfeld: neu füllen).
export async function checkMissingEnd(p, sel, E, { button = '.ad-field-clear', values, times = 6, next = null, nr = 'APD-124/B-18' }) {
  const out = [];
  await p.evaluate(sel => { window.__missing = null; window.__missingN = 0; window.__missingC?.abort(); const c = window.__missingC = new AbortController(); document.querySelector(sel).addEventListener('input', () => window.__missingN++, { signal: c.signal }); }, sel);
  for (let i = 0; i < times; i++) {
    if (next) await next();
    const s = await p.evaluate(async ([sel, button, i]) => {
      const f = document.querySelector(sel), k = document.querySelector(button); if (!k) return { none: true };
      // warten, bis die Schaltfläche ruht (Rollen nach dem Fokus)
      for (let y = NaN, same = 0, n = 0; n < 60 && same < 4; n++) { await new Promise(r => setTimeout(r, 33)); const t = k.getBoundingClientRect().top; same = t === y ? same + 1 : 0; y = t; }
      const q = k.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2, at = document.elementFromPoint(x, y); if (!k.contains(at)) return { covered: true };
      const touch = (type, target, x, y, n) => { const e = new Event(type, { bubbles: true, cancelable: true, composed: true }), l = { identifier: 1, target, clientX: x, clientY: y, pageX: x, pageY: y };
        Object.defineProperty(e, 'touches', { value: Array(n).fill(l) }); Object.defineProperty(e, 'changedTouches', { value: [l] }); return target.dispatchEvent(e); };
      const old = window.__missing, before = window.__missingN, kind = k.classList.contains('undo') ? 'Pfeil' : 'ⓧ';
      if (old) { const free = touch('touchend', old.at, old.x, old.y, 0) && old.free; if (free) (old.at.isConnected ? old.at : document.elementFromPoint(old.x, old.y))?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, composed: true, clientX: old.x, clientY: old.y })); await new Promise(r => setTimeout(r, 5)); }
      const late = window.__missingN - before;
      at.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, composed: true, pointerId: 20 + i, pointerType: 'touch', isPrimary: !old, clientX: x, clientY: y }));
      const free = touch('touchstart', at, x, y, old ? 2 : 1); window.__missing = { at, x, y, free };
      await new Promise(r => setTimeout(r, i < 2 ? 900 : 450));   // zuerst länger als die Sperre von 400 ms nach der Wirkung: der verspätete Klick darf auch dann nicht zählen
      return { kind, late, n: window.__missingN - before - late, value: document.querySelector(sel).value, focus: document.activeElement === f, big: [...document.querySelectorAll('.highlighted')].some(e => e.matches(button)) };
    }, [sel, button, i]);
    const was = `Tippen ${i + 1}${s.kind ? ` auf ${s.kind}` : ''} ohne gemeldetes Loslassen`, soll = values[i % values.length];
    if (s.none || s.covered) { out.push(`${was}: ${s.none ? 'keine Schaltfläche' : 'ein anderes Element liegt darüber'}`); break; }
    if (s.value !== soll) out.push(`${was}: danach ‚${s.value}‘ statt ‚${soll}‘`);
    else if (s.late || (!next && s.n !== 1)) out.push(`${was}: ${s.late ? 'der verspätete Klick der Berührung davor wirkt noch einmal' : `${s.n} Wirkungen statt einer`}`);
    if (s.big) out.push(`${was}: die Schaltfläche bleibt groß`);
    if (!s.focus) out.push(`${was}: das Feld hat keinen Fokus mehr`);
  }
  await p.evaluate(() => { window.__missingC.abort(); dispatchEvent(new PointerEvent('pointerup', { pointerId: 99, pointerType: 'touch' })); });
  out.forEach(t => E(sel, `${t} (${nr})`));
}
// Seit 5.19.2 (P-154/5): Tippdauer 15 bis 1000 ms wirkt genau einmal (APD-124/B-19), Finger über 10 px gewandert gar nicht (APD-124/B-20), Maus und Klick ohne
// Zeiger wie von VoiceOver genau einmal, auch gleich nach dem Finger (APD-124/B-21); der Fokus bleibt. Chromium mit echten Berührungen (CDP), WebKit mit nachgebildeten Ereignissen.
export async function checkTouchDuration(p, sel, E, { button = '.ad-field-clear', durations = [15, 60, 100, 200, 290, 310, 500, 1000] } = {}) {
  if (!await p.evaluate(() => navigator.maxTouchPoints > 0 || 'ontouchstart' in window)) return;
  const cdp = p.context().browser()?.browserType().name() === 'chromium' ? await p.context().newCDPSession(p) : null;
  const text = await p.inputValue(sel);
  await p.evaluate(sel => { window.__durN = 0; window.__durC?.abort(); const c = window.__durC = new AbortController(); document.querySelector(sel).addEventListener('input', () => window.__durN++, { signal: c.signal }); }, sel);
  const press = async (ms, dy = 0) => {
    await p.evaluate(() => { window.__durN = 0; });
    const b = await p.locator(button).boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2;
    if (cdp) { const send = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
      await send('touchStart', [{ x, y }]); if (dy) { await wait(p, 40); await send('touchMove', [{ x, y: y + dy / 2 }]); await send('touchMove', [{ x, y: y + dy }]); } await wait(p, ms); await send('touchEnd', []);
    } else await p.evaluate(async ([button, x, y, ms, dy]) => { const at = document.elementFromPoint(x, y), w = ms => new Promise(r => setTimeout(r, ms));
      const ev = (t, y) => at.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, composed: true, pointerId: 31, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y }));
      ev('pointerdown', y); if (dy) { await w(40); ev('pointermove', y + dy); } await w(ms); ev('pointerup', y + dy); await w(2);
      (at.isConnected ? at : document.elementFromPoint(x, y))?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, composed: true, clientX: x, clientY: y })); }, [button, x, y, ms, dy]);
  };
  const state = () => p.evaluate(([sel, button]) => ({ n: window.__durN, value: document.querySelector(sel).value, focus: document.activeElement === document.querySelector(sel), big: !!document.querySelector(`${button}.highlighted`) }), [sel, button]);
  const once = async (was, nr, n = 1) => { const s = await state();
    if (s.n !== n) E(sel, `${was}: ${s.n} Wirkungen statt ${n || 'keiner'} (${nr})`); if (s.big) E(sel, `${was}: die Schaltfläche bleibt groß (${nr})`); if (!s.focus) E(sel, `${was}: das Feld hat keinen Fokus mehr (${nr})`); return s; };
  const maus = async () => { const b = await p.locator(button).boundingBox(); await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2); };   // p.click() ist in Chromium ein Finger (tippen.mjs)
  let value = text;
  const expect = (s, was, nr) => { value = value === '' ? text : ''; if (s.value !== value) { E(sel, `${was}: danach ‚${s.value}‘ statt ‚${value}‘ (${nr})`); value = s.value; } };
  for (const ms of durations) { await press(ms); await wait(p, 450); const was = `Finger ${ms} ms`; expect(await once(was, 'APD-124/B-19'), was, 'APD-124/B-19'); }
  await press(400, 40); await wait(p, 450); await once('Finger 40 px gewandert', 'APD-124/B-20', 0);
  await p.evaluate(() => { window.__durN = 0; }); await maus(); await wait(p, 100); expect(await once('Maus', 'APD-124/B-21'), 'Maus', 'APD-124/B-21');
  await press(60); await wait(p, 100); expect(await once('Finger 60 ms', 'APD-124/B-21'), 'Finger 60 ms', 'APD-124/B-21');
  await p.evaluate(() => { window.__durN = 0; }); await maus(); await wait(p, 100); expect(await once('Maus gleich nach dem Finger', 'APD-124/B-21'), 'Maus gleich nach dem Finger', 'APD-124/B-21');
  await wait(p, 450); await p.evaluate(button => { window.__durN = 0; document.querySelector(button).click(); }, button); await wait(p, 100); expect(await once('Klick ohne Zeiger (VoiceOver)', 'APD-124/B-21'), 'Klick ohne Zeiger (VoiceOver)', 'APD-124/B-21');
  await p.evaluate(() => window.__durC.abort()); if (value === '') { await maus(); await wait(p, 100); }
  await cdp?.detach();
}
// Seit 5.19.2 (P-154/5): das ⓧ des Suchfelds läuft über dieselbe Stelle – APD-124/B-22 Loslassen nicht gemeldet, APD-124/B-23 echtes Tippen mit dem Finger: leer, Fokus bleibt
export async function checkSearchClearTouch(p, { input, clear, text, where = '' }) {
  const errors = [], E = (sel, t) => errors.push(`${where ? where + ': ' : ''}R-2.3 ${sel}: ${t}`);
  const next = async () => { await p.locator(input).fill(text); await p.locator(clear).waitFor(); };
  await checkMissingEnd(p, input, E, { button: clear, values: [''], times: 2, next, nr: 'APD-124/B-22' });
  if (await p.evaluate(() => navigator.maxTouchPoints > 0 || 'ontouchstart' in window)) {
    await next(); await wait(p, 600); const b = await p.locator(clear).boundingBox(); await fingerTipp(p, { x: b.x + b.width / 2, y: b.y + b.height / 2 }); await wait(p, 300);
    const s = await p.evaluate(i => ({ value: document.querySelector(i)?.value, focus: document.activeElement === document.querySelector(i) }), input);
    if (s.value !== '' || !s.focus) E(input, `Tippen auf das ⓧ: danach ‚${s.value}‘${s.focus ? '' : ', das Feld hat keinen Fokus mehr'} (APD-124/B-23)`);
  }
  await p.locator(input).fill(text); await wait(p, 300);
  return errors;
}
export async function checkClearTouch(p, sel, E, text = 'Eins zwei') {
  if (!await p.evaluate(() => navigator.maxTouchPoints > 0 || 'ontouchstart' in window)) return;   // Ansicht ohne Finger
  const fall = async (nr, art, name) => {
    await p.locator(sel).fill(''); await p.locator(sel).focus(); await p.keyboard.type(text); await wait(p, 150);
    await p.locator(sel).scrollIntoViewIfNeeded(); await wait(p, 150);
    await p.evaluate(({ sel, art }) => {
      const f = document.querySelector(sel), log = window.__clearTouch = { menu: false }, c = new AbortController(), o = { signal: c.signal };
      log.end = () => c.abort();
      if (art === 'text') {
        let start = false;
        addEventListener('touchstart', e => { start = e.defaultPrevented; }, { ...o, passive: true });
        addEventListener('touchend', e => {
          const t = e.changedTouches[0], r = f.getBoundingClientRect();
          if (start || document.activeElement !== f || t.clientX < r.left || t.clientX > r.right || t.clientY < r.top || t.clientY > r.bottom) return;
          log.menu = true; f.select();
          addEventListener('click', k => { k.preventDefault(); k.stopImmediatePropagation(); }, { ...o, capture: true, once: true });
        }, { ...o, passive: true });
      } else addEventListener('pointerdown', () => { let b = f.parentElement; while (b && !/auto|scroll/.test(getComputedStyle(b).overflowY)) b = b.parentElement; (b || document).dispatchEvent(new Event('scroll')); }, { ...o, once: true });
    }, { sel, art });
    const tippe = async () => { const z = await p.evaluate(() => { const r = document.querySelector('.ad-field-clear')?.getBoundingClientRect(); return r?.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; });
      if (!z) return false; await fingerTipp(p, z); await wait(p, 200); return true; };
    const stand = () => p.evaluate(sel => { const f = document.querySelector(sel); return { wert: f.value, fokus: document.activeElement === f, undo: !!document.querySelector('.ad-field-clear.undo'), menu: window.__clearTouch.menu }; }, sel);
    if (!await tippe()) { E(sel, `${name}: kein ⓧ zum Antippen (${nr})`); return; }
    const s = await stand();
    if (s.wert !== '') E(sel, `${name}: das erste Tippen auf das ⓧ leert nicht (‚${s.wert}‘) (${nr})`);
    else {
      if (!s.fokus) E(sel, `${name}: nach dem ⓧ hat das Feld keinen Fokus mehr (${nr})`);
      if (!s.undo) E(sel, `${name}: nach dem ⓧ steht kein Rückgängig (${nr})`);
      const u = await p.evaluate(sel => { document.execCommand('undo'); return document.querySelector(sel).value; }, sel);
      if (u !== text) E(sel, `${name}: die Undo-Taste holt den Text nach dem ⓧ nicht zurück (‚${u}‘) (APD-124/B-14)`);
    }
    await p.evaluate(() => window.__clearTouch.end());
  };
  // APD-124/B-15, B-16: Ereignisfolge des Fingers mit echter Dauer (WebKit kennt in Playwright kein längeres Tippen)
  // ‚weg‘ gegen das Feld gemessen: wächst beim Drücken der Fensterkopf (iPhone quer ‚Automatisch gespeichert um …‘), wandern Feld und Schaltfläche gemeinsam
  const halte = () => p.evaluate(async ([ms, sel]) => {
    const k = document.querySelector('.ad-field-clear'); if (!k) return null;
    const f = document.querySelector(sel), vor = f.getBoundingClientRect(), q = k.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2, ziel = document.elementFromPoint(x, y), frei = k.contains(ziel);
    if (!frei) return { frei };
    const zeiger = t => ziel.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, composed: true, pointerId: 7, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y }));
    const finger = t => { const e = new Event(t, { bubbles: true, cancelable: true, composed: true }), l = [{ identifier: 1, target: ziel, clientX: x, clientY: y, pageX: x, pageY: y }];
      Object.defineProperty(e, 'touches', { value: t === 'touchend' ? [] : l }); Object.defineProperty(e, 'changedTouches', { value: l }); return ziel.dispatchEvent(e); };
    zeiger('pointerdown'); const a = finger('touchstart'); await new Promise(r => setTimeout(r, ms));
    const r = k.getBoundingClientRect(), nach = f.getBoundingClientRect(), gehoben = k.classList.contains('highlighted'), unter = k.contains(document.elementFromPoint(x, y));
    zeiger('pointerup'); const e = finger('touchend');
    if (a && e) document.elementFromPoint(x, y)?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, composed: true, clientX: x, clientY: y }));
    return { frei, gehoben, unter, weg: Math.round(Math.hypot(r.left + r.width / 2 - x - (nach.left - vor.left), r.top + r.height / 2 - y - (nach.top - vor.top))) };
  }, [130, sel]);
  const lage = () => p.evaluate(sel => { const f = document.querySelector(sel), k = document.querySelector('.ad-field-clear'), a = f.getBoundingClientRect(), r = k?.getBoundingClientRect();
    return { wert: f.value, art: !k ? 'keine Schaltfläche' : k.classList.contains('undo') ? 'Pfeil' : 'ⓧ', rechts: r ? Math.round(a.right - r.right) : null, oben: r ? Math.round(r.top + r.height / 2 - a.top) : null }; }, sel);
  // warten, bis das Feld ruht (Rollen nach dem Fokus): sonst wandert die Schaltfläche mit der Seite unter dem Finger weg. Auch die Schaltfläche muss ruhen: Nach dem Loslassen
  // schrumpft sie in 0,2 s von 1,3-fach auf normal, unter Last beginnt das später, und sie stand 5 px über dem Rand (WebKit, 31.12.2026). Höchstens 2 s, danach wird gemessen, was dasteht
  const ruht = () => p.evaluate(async sel => { const f = document.querySelector(sel); let y = ''; for (let i = 0, gleich = 0; i < 60 && gleich < 6; i++) { await new Promise(r => setTimeout(r, 33)); const b = document.querySelector('.ad-field-clear'), k = b?.getBoundingClientRect(), n = [f.getBoundingClientRect().top, k?.right, k?.top].join(), lifted = b?.matches('.highlighted, .highlight-fade') || b?.getAnimations().length; gleich = n === y && !lifted ? gleich + 1 : 0; y = n; } }, sel);
  const gehalten = async () => {
    await p.locator(sel).fill(''); await p.locator(sel).focus(); await p.keyboard.type(text); await wait(p, 150);
    await p.locator(sel).scrollIntoViewIfNeeded(); await wait(p, 150); await ruht();
    const soll = await lage(), amPlatz = l => l.rechts !== null && Math.abs(l.rechts - soll.rechts) <= 1 && Math.abs(l.oben - soll.oben) <= 1;
    for (const [was, wert, art] of [['ⓧ', '', 'Pfeil'], ['Pfeil', text, 'ⓧ'], ['ⓧ zum zweiten Mal', '', 'Pfeil']]) {
      await ruht(); const h = await halte(); await wait(p, 300); await ruht(); const l = await lage(), n = `Finger 130 ms auf ${was}`;
      if (!h?.frei) { E(sel, `${n}: ${h ? 'ein anderes Element liegt darüber' : 'keine Schaltfläche'} (APD-124/B-15)`); return; }
      if (!h.gehoben) E(sel, `${n}: die Schaltfläche hebt sich nicht – die Prüfung prüft nichts (APD-124/B-15)`);
      if (h.weg > 1 || !h.unter) E(sel, `${n}: die Schaltfläche rutscht beim Drücken ${h.weg} px weg${h.unter ? '' : ', unter dem Finger liegt etwas anderes'} (APD-124/B-15)`);
      if (l.wert !== wert || l.art !== art) E(sel, `${n}: danach ‚${l.wert}‘ mit ${l.art} statt ‚${wert}‘ mit ${art} (APD-124/B-15)`);
      if (!amPlatz(l)) E(sel, `${n}: danach steht ${l.art} ${l.rechts} px vom rechten Rand, ${l.oben} px von oben statt ${soll.rechts} und ${soll.oben} (APD-124/B-15)`);
      if (l.wert !== wert || l.art !== art) return;
    }
    await p.locator(sel).fill(text); await p.locator(sel).focus(); await wait(p, 150);
    await halte(); await p.evaluate(([sel, text]) => { const f = document.querySelector(sel); f.value = text; f.dispatchEvent(new Event('input', { bubbles: true })); }, [sel, text]); await wait(p, 300); await ruht();
    const l = await lage();
    if (l.art !== 'ⓧ' || !amPlatz(l)) E(sel, `Text gleich nach dem ⓧ eingesetzt: ${l.art} ${l.rechts} px vom rechten Rand, ${l.oben} px von oben statt ⓧ bei ${soll.rechts} und ${soll.oben} (APD-124/B-16)`);
  };
  await fall('APD-124/B-12', 'text', 'Finger, Text-Geste von iOS');
  await fall('APD-124/B-13', 'rollen', 'Finger, beim Drücken rollt etwas');
  await gehalten();
  await p.locator(sel).fill(''); await p.locator(sel).focus(); await p.keyboard.type(text); await wait(p, 150); await p.locator(sel).scrollIntoViewIfNeeded(); await wait(p, 150);
  await checkMissingEnd(p, sel, E, { values: ['', await p.inputValue(sel)] });
}
// Seit 5.19.1 (P-148/1): kopieren, mit dem ⓧ leeren, einsetzen – mit echten Tasten für Kopieren und Einsetzen. APD-124/T-20 bzw. T-21 (nr): im Feld steht danach das Kopierte (soll),
// nicht der alte Text; APD-124/T-22: der Pfeil holt den alten Text weiter zurück. vorher: Text im Feld, wie er nach dem Verlassen dasteht.
export async function checkClearPaste(p, sel, E, { nr, vorher, kopie, soll = kopie }) {
  const setze = async () => { await p.locator(sel).fill(vorher); await p.locator(sel).blur(); await wait(p, 100); };
  const wert = () => p.evaluate(sel => document.querySelector(sel).value, sel), tippe = async () => { await p.click(`${sel} + .ad-field-clear`); await wait(p, 150); };
  // Chromium schreibt nur mit Freigabe in die Zwischenablage: ohne sie bliebe der Fehler von 5.19.0 hier verborgen (WebKit kennt die Freigabe nicht, dort wirkt der Klick)
  if (p.context().browser()?.browserType().name() === 'chromium') await p.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await setze();
  await p.evaluate(t => { const h = document.createElement('textarea'); h.id = 'pruefKopie'; h.dataset.noclear = ''; h.style.cssText = 'position:fixed;top:0;left:0;z-index:99999;width:200px;height:44px';
    (document.querySelector('dialog[open]') || document.body).append(h); h.value = t; h.focus(); h.select(); }, kopie);
  await p.keyboard.press('ControlOrMeta+c'); await p.evaluate(() => document.getElementById('pruefKopie').remove());
  await p.locator(sel).focus(); await wait(p, 150);
  if (await wert() !== vorher) E(sel, `vor dem ⓧ steht ‚${await wert()}‘ statt ‚${vorher}‘ – die Prüfung prüft nichts (${nr})`);
  await tippe(); if (await wert() !== '') E(sel, `das ⓧ leert nicht (${nr})`);
  await p.keyboard.press('ControlOrMeta+v'); await wait(p, 150); await p.locator(sel).blur(); await wait(p, 100);
  if (await wert() !== soll) E(sel, `‚${kopie}‘ kopiert, mit dem ⓧ geleert, eingesetzt: ‚${await wert()}‘ statt ‚${soll}‘ (${nr})`);
  await setze(); await p.locator(sel).focus(); await wait(p, 150); await tippe(); await tippe();
  if (await wert() !== vorher) E(sel, `ⓧ, dann Pfeil: ‚${await wert()}‘ statt ‚${vorher}‘ (APD-124/T-22)`);
}
// ---------- R-3.6 Berühren ändert die Lage nicht (seit 5.19.1, P-148, APD-124/B-17) ----------
// Jede sichtbare Schaltfläche bekommt kurz .highlighted bzw. .highlight-fade: position (außer static), Mitte und Nachbarn bleiben, wie sie sind.
export async function checkPressPosition(p, { where = '' } = {}) {
  const r = await p.evaluate(() => {
    const out = []; let n = 0;
    for (const el of document.querySelectorAll('button')) {
      const q = el.getBoundingClientRect(); if (!q.width || !q.height || el.disabled) continue; n++;
      const nachbarn = [el.previousElementSibling, el.nextElementSibling, el.parentElement].filter(Boolean);
      const lage = () => { const r = el.getBoundingClientRect(); return { pos: getComputedStyle(el).position, x: r.left + r.width / 2, y: r.top + r.height / 2,
        nb: nachbarn.map(x => { const r = x.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round).join(); }).join('|') }; };
      const alt = el.style.transition; el.style.transition = 'none';
      const a = lage();
      for (const k of ['highlighted', 'highlight-fade']) {
        if (el.classList.contains(k)) continue;
        el.classList.add(k); const e = lage(); el.classList.remove(k);
        const weg = Math.round(Math.hypot(e.x - a.x, e.y - a.y));
        if (weg > 1 || (a.pos !== 'static' && a.pos !== e.pos) || a.nb !== e.nb) out.push(`${el.id ? '#' + el.id : '.' + [...el.classList].join('.')} ‚${(el.getAttribute('aria-label') || el.textContent.trim()).slice(0, 30)}‘ mit .${k}: ${a.pos} → ${e.pos}, ${weg} px verschoben${a.nb !== e.nb ? ', Nachbarn rutschen' : ''}`);
      }
      el.style.transition = alt;
    }
    return { n, out };
  });
  const w = where ? where + ': ' : '';
  return [...(r.n ? [] : [`${w}R-3.6 keine Schaltfläche zu sehen – die Prüfung prüft nichts (APD-124/B-17)`]), ...r.out.map(x => `${w}R-3.6 ${x} (APD-124/B-17)`)];
}
export async function checkClear(p, { open, fields = [], ohne = [], where = '' } = {}) {
  const errors = [], E = (sel, t) => errors.push(`${where ? where + ': ' : ''}R-5.6 ${sel}: ${t}`);
  const webkit = p.context().browser()?.browserType().name() === 'webkit';
  // 1,6 s: so lange nach einer Berührung rollt ui.js beim Fokus für die Tastatur vor (touchedAt); hier geht keine auf, das Feld läge halb unter dem Fensterkopf (Finger seit 5.24.0)
  if (open) { await open(); await wait(p, 1600); }
  const lage = sel => p.evaluate(sel => {
    const f = document.querySelector(sel), x = [...document.querySelectorAll('.ad-field-clear')].find(b => b.getClientRects().length && getComputedStyle(b).visibility !== 'hidden');
    if (!x) return { x: false, fokus: document.activeElement === f, wert: f.value };
    const fr = f.getBoundingClientRect(), xr = x.getBoundingClientRect(), cs = getComputedStyle(f);
    // mehrzeilig: Mitte der ersten Zeile (Rand + Innenabstand oben + halbe Zeilenhöhe)
    const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.2;
    const soll = f.tagName === 'TEXTAREA' ? fr.top + parseFloat(cs.borderTopWidth) + parseFloat(cs.paddingTop) + lh / 2 : (fr.top + fr.bottom) / 2;
    // grau wie das ⓧ im Suchfeld (15.2, mit ‚Kontrast erhöhen‘ --muted, R-1.9)
    const m = document.createElement('div'); m.className = 'ad-searchfield-box'; m.style.cssText = 'position:absolute;visibility:hidden'; m.innerHTML = '<button class="ad-searchfield-clear"></button>';
    document.body.append(m); const grau = getComputedStyle(m.firstChild).color; m.remove();
    return { x: true, fokus: document.activeElement === f, wert: f.value, w: Math.round(xr.width), h: Math.round(xr.height), rechts: Math.round(fr.right - xr.right),
      mitte: Math.round((xr.top + xr.bottom) / 2 - soll), platz: parseFloat(cs.paddingRight), farbe: getComputedStyle(x).color, grau,
      tab: x.tabIndex, name: x.getAttribute('aria-label'), rueck: x.classList.contains('undo') };
  }, sel);
  // Feld selbst (APD-124/B-5, B-8): Höhe, ganz zu sehen, Cursor am Ende, Fokus
  const feld = sel => p.evaluate(sel => { const f = document.querySelector(sel);
    return { wert: f.value, hoch: Math.round(f.getBoundingClientRect().height), voll: f.scrollHeight <= f.clientHeight + 2,
      ende: f.selectionStart === f.value.length && f.selectionEnd === f.value.length, fokus: document.activeElement === f }; }, sel);
  // rueck: Rückgängig statt ⓧ erwartet (APD-124/B-3) – gleiche Lage, Größe und Farbe, Bezeichnung ‚Löschen widerrufen‘
  const amFeld = (sel, l, wann, mehr, rueck = false) => {
    const k = rueck ? 'Rückgängig' : 'ⓧ';
    if (!l.x) { E(sel, `kein ${k} ${wann}`); return; }
    if (l.rueck !== rueck) E(sel, `${wann}: ${l.rueck ? 'Rückgängig' : 'ⓧ'} statt ${k} (APD-124/${rueck ? 'B-3' : 'B-1'})`);
    if (l.w < 44 || l.h < 44) E(sel, `${k} ${wann}: Antippfläche ${l.w} × ${l.h} statt 44 × 44${rueck ? ' (APD-124/B-3)' : ''}`);
    if (Math.abs(l.rechts) > 2 || Math.abs(l.mitte) > 2) E(sel, `${k} ${wann} nicht rechts ${mehr ? 'auf Höhe der ersten Zeile (APD-81/C1)' : 'im Feld'} (Abstand rechts ${l.rechts} px, senkrecht ${l.mitte} px versetzt)${rueck ? ' (APD-124/B-3)' : ''}`);
    if (l.platz < 32) E(sel, `${k} ${wann}: Text läuft unter das ${k} (Abstand rechts ${l.platz} px)`);
    if (l.farbe !== l.grau) E(sel, `${k} ${wann}: Farbe ${l.farbe} statt ${l.grau} wie im Suchfeld (APD-81/C12)`);
    const name = rueck ? 'Löschen widerrufen' : 'Eingabe löschen';
    if (l.tab !== -1 || l.name !== name) E(sel, `${k} ${wann}: fokussierbar (tabIndex ${l.tab}) oder Bezeichnung ‚${l.name}‘ statt ‚${name}‘ (APD-81/C15)`);
  };
  const tippeX = async sel => {
    // seit 5.24.0 (0070): warten, bis das ⓧ steht – nach dem Drehen gleitet das Fenster noch, der Klick traf sonst daneben (Zusammenarbeit 0 Nr. 1)
    await p.evaluate(async () => { for (let y = NaN, gleich = 0, n = 0; n < 60 && gleich < 4; n++) { const t = document.querySelector('.ad-field-clear')?.getBoundingClientRect().top; gleich = t === y ? gleich + 1 : 0; y = t; await new Promise(r => setTimeout(r, 33)); } });
    const ziel = await p.evaluate(() => { const r = document.querySelector('.ad-field-clear')?.getBoundingClientRect(); return r && r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; });
    if (!ziel || ziel.y < 0 || ziel.y > p.viewportSize().height) { E(sel, `ⓧ nicht zu sehen (${JSON.stringify(ziel)}) (APD-63/X-2)`); return false; }
    await p.mouse.click(ziel.x, ziel.y); await wait(p, 150); return true;
  };
  const blase = () => p.evaluate(() => {
    const b = [...document.querySelectorAll('.pop')].find(x => x.getClientRects().length); if (!b) return null;
    const r = b.getBoundingClientRect(), vv = window.visualViewport;
    return { text: b.querySelector('p')?.textContent.trim(), knoepfe: [...b.querySelectorAll('button')].map(k => k.textContent.trim() + (k.classList.contains('danger') ? ' (rot)' : '')),
      ganz: r.left >= -1 && r.top >= -1 && r.right <= (vv?.width ?? innerWidth) + 1 && r.bottom <= (vv?.height ?? innerHeight) + 1 };
  });
  // APD-124/B-4: Zwischenablage lesen (nur Chromium – WebKit von Playwright erlaubt kein Lesen)
  if (!webkit) await p.context().grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
  const ablage = () => p.evaluate(() => navigator.clipboard.readText()).catch(e => `Fehler ${e.message}`), KOPIE = 'Kopie aus einer anderen App';
  // Rückgängig wie die Undo-Taste (am Gerät gemessen gleich, APD-81/M-2); meldet die Art der input-Ereignisse
  const undo = (sel, n = 1) => p.evaluate(({ sel, n }) => { const f = document.querySelector(sel), arten = [], h = e => arten.push(e.inputType);
    f.addEventListener('input', h); for (let i = 0; i < n; i++) document.execCommand('undo'); f.removeEventListener('input', h); return { wert: f.value, arten, fokus: document.activeElement === f }; }, { sel, n });
  const pruefeUndo = async (sel, vorher, nr) => {
    const u = await undo(sel);
    if (u.wert !== vorher) E(sel, `Rückgängig nach dem ⓧ holt den Text nicht zurück (‚${u.wert.slice(0, 30)}‘ statt ‚${vorher.slice(0, 30)}‘) – leert das ⓧ über den Wert? (APD-81/${nr})`);
    else if (!u.arten.includes('historyUndo')) E(sel, `Rückgängig: die App erfährt es nicht (input ${u.arten.join(', ') || 'keins'} statt historyUndo) (APD-81/${nr})`);
  };
  for (const { sel, text = 'Abc', warn = false } of fields) {
    const mehr = await p.locator(sel).evaluate(f => f.tagName === 'TEXTAREA');
    await p.locator(sel).scrollIntoViewIfNeeded(); await p.locator(sel).fill(''); await p.locator(sel).focus(); await wait(p, 100);
    if ((await lage(sel)).x) E(sel, 'ⓧ im leeren Feld (APD-63/X-3)');
    await p.keyboard.type(text); await wait(p, 150);
    amFeld(sel, await lage(sel), 'mit Text (APD-63/X-1)', mehr);
    // APD-63/X-7: im Rollbereich des Feldes rollen – das ⓧ bleibt am Feld
    const gerollt = await p.evaluate(sel => { for (let a = document.querySelector(sel).parentElement; a; a = a.parentElement) {
      if (/auto|scroll/.test(getComputedStyle(a).overflowY) && a.scrollHeight > a.clientHeight + 20) { const y = a.scrollTop; a.scrollTop = y > 10 ? y - 10 : y + 10; return true; } } return false; }, sel);
    if (gerollt) { await wait(p, 150); amFeld(sel, await lage(sel), 'nach dem Rollen (APD-63/X-7)', mehr); }
    // APD-63/X-8: drehen und zurück
    const vp = p.viewportSize();
    await p.setViewportSize({ width: vp.height, height: vp.width }); await wait(p, 400);
    if ((await lage(sel)).fokus) amFeld(sel, await lage(sel), 'nach dem Drehen (APD-63/X-8, APD-81/C10)', mehr);
    await p.setViewportSize(vp); await wait(p, 400);
    if (!(await lage(sel)).fokus) await p.locator(sel).focus();
    await p.locator(sel).scrollIntoViewIfNeeded(); await wait(p, 100);   // nach dem Drehen steht oben derselbe Eintrag (R-8.1) – Feld ins Bild
    // Leeren mit ⓧ und Rückgängig im Feld (APD-124/B-2 bis B-5, B-10) – einzeilig mit dem getippten Text, mehrzeilig zusätzlich mit fünf Zeilen
    const leerenUndZurueck = async (vorher, wie) => {
      await p.evaluate(sel => { window.__fxInput = 0; document.querySelector(sel).addEventListener('input', () => window.__fxInput++, { once: true }); }, sel);
      const hoch = (await feld(sel)).hoch;
      if (!webkit) await p.evaluate(t => navigator.clipboard.writeText(t), KOPIE).catch(() => {});
      if (!await tippeX(sel)) return false;
      // APD-63/X-2, APD-124/B-2: sofort leer, ohne Sprechblase, Fokus bleibt, die App erfährt es
      if (await blase()) { E(sel, `${wie}: Sprechblase statt sofort leeren (APD-124/B-2)`); await p.keyboard.press('Escape'); await wait(p, 200); }
      const l = await lage(sel), gemeldet = await p.evaluate(() => window.__fxInput);
      if (l.wert !== '') E(sel, `${wie}: ⓧ leert das Feld nicht (‚${l.wert.slice(0, 20)}‘) (APD-63/X-2, APD-124/B-2)`);
      if (!l.fokus) E(sel, `${wie}: nach dem ⓧ hat das Feld keinen Fokus mehr – die Tastatur schließt (APD-63/X-2, APD-124/B-2)`);
      if (!gemeldet) E(sel, `${wie}: die App erfährt das Leeren nicht (kein input-Ereignis) (APD-63/X-2)`);
      if (l.wert !== '') return false;
      // APD-124/B-3: Rückgängig an Stelle des ⓧ
      amFeld(sel, l, `${wie}, nach dem Leeren (APD-124/B-3)`, mehr, true);
      // APD-124/B-8 (APD-126): mehrzeilig geleert so hoch wie mit einer Zeile
      if (mehr) { const f = await feld(sel), eine = await p.evaluate(sel => { const f = document.querySelector(sel), s = getComputedStyle(f), lh = parseFloat(s.lineHeight) || parseFloat(s.fontSize) * 1.2;
        return Math.max(44, Math.round(lh + parseFloat(s.paddingTop) + parseFloat(s.paddingBottom) + parseFloat(s.borderTopWidth) + parseFloat(s.borderBottomWidth))); }, sel);
        if (Math.abs(f.hoch - eine) > 3) E(sel, `${wie}: geleert ${f.hoch} px hoch statt einzeilig ${eine} px (APD-124/B-8, APD-126)`); }
      // APD-124/B-4: die Zwischenablage bleibt, wie sie vor dem ⓧ war (Chromium)
      if (!webkit) { const c = await ablage(); if (c !== KOPIE) E(sel, `${wie}: Zwischenablage nach dem ⓧ ‚${String(c).slice(0, 30)}‘ statt ‚${KOPIE}‘ (APD-124/B-4)`); }
      // APD-124/B-10: drehen und zurück – das Rückgängig bleibt am Feld
      const vp = p.viewportSize();
      await p.setViewportSize({ width: vp.height, height: vp.width }); await wait(p, 400);
      if ((await lage(sel)).fokus) amFeld(sel, await lage(sel), `${wie}, nach dem Drehen (APD-124/B-10)`, mehr, true);
      await p.setViewportSize(vp); await wait(p, 400);
      if (!(await lage(sel)).fokus) await p.locator(sel).focus();
      await p.locator(sel).scrollIntoViewIfNeeded(); await wait(p, 100);
      // APD-124/B-5: Rückgängig holt den ganzen Text zurück, ganz zu sehen, Cursor am Ende, wieder das ⓧ
      if (!await tippeX(sel)) { E(sel, `${wie}: kein Rückgängig zum Antippen – der Text ist nicht zurückzuholen (APD-124/B-5)`); return false; }
      const z = await feld(sel), l2 = await lage(sel);
      if (z.wert !== vorher) E(sel, `${wie}: Rückgängig holt ‚${z.wert.slice(0, 20)}‘ statt ‚${vorher.slice(0, 20)}‘ (APD-124/B-5)`);
      if (!z.voll || !z.ende || !z.fokus) E(sel, `${wie}: nach Rückgängig ${z.voll ? '' : 'nicht ganz zu sehen, '}${z.ende ? '' : 'Cursor nicht am Ende, '}${z.fokus ? '' : 'ohne Fokus'} (APD-124/B-5)`);
      if (mehr && Math.abs(z.hoch - hoch) > 2) E(sel, `${wie}: nach Rückgängig ${z.hoch} px statt wieder ${hoch} px hoch (APD-124/B-5)`);
      if (!l2.x || l2.rueck) E(sel, `${wie}: nach Rückgängig nicht wieder das ⓧ (APD-124/B-5)`);
      return z.wert === vorher;
    };
    const vorher = await p.locator(sel).inputValue();
    if (!await leerenUndZurueck(vorher, 'eine Zeile')) { await p.locator(sel).fill(vorher); await p.locator(sel).focus(); await wait(p, 100); }   // weiter mit den übrigen Fällen
    // APD-124/B-9 (APD-81/C6, C7): Undo-Taste nach dem Leeren holt den Text zurück (drei Finger ebenso)
    await tippeX(sel);
    if ((await feld(sel)).wert === '') await pruefeUndo(sel, vorher, mehr ? 'C6' : 'C7');
    // APD-124/B-6: leeren, ein Zeichen tippen → ⓧ; per Taste gelöscht → keine Schaltfläche (Rückgängig verfallen)
    await p.locator(sel).fill(vorher); await p.locator(sel).focus(); await wait(p, 100);
    const zeichen = text.trim().charAt(0) || 'a';   // ein Zeichen, das das Feld annimmt (Betragsfeld: Ziffer); am Zeilenanfang groß (R-5.2)
    await tippeX(sel); await p.keyboard.type(zeichen.toLowerCase()); await wait(p, 150);
    { const l = await lage(sel); if (l.wert.toLowerCase() !== zeichen.toLowerCase() || !l.x || l.rueck) E(sel, `nach dem Leeren getippt: ${l.x ? (l.rueck ? 'Rückgängig' : 'ⓧ') : 'keine Schaltfläche'} (Wert ‚${l.wert.slice(0, 20)}‘) statt ⓧ (APD-124/B-6)`); }
    await p.keyboard.press('Backspace'); await wait(p, 150);
    { const l = await lage(sel); if (l.x) E(sel, `getippt und per Taste gelöscht: ${l.rueck ? 'Rückgängig' : 'ⓧ'} statt keine Schaltfläche (APD-124/B-6)`); }
    // APD-124/B-7: leeren, Fokus weg, zurück → keine Schaltfläche (APD-124/E-2)
    await p.locator(sel).fill(vorher); await p.locator(sel).focus(); await wait(p, 100);
    await tippeX(sel);
    await p.locator(sel).blur(); await wait(p, 150);
    if (warn && !await p.evaluate(() => [...document.querySelectorAll('.warn')].some(w => !w.hidden && w.getClientRects().length && w.textContent.trim()))) E(sel, 'nach dem Leeren mit ⓧ keine Fehlermeldung (APD-63/X-4, R-5.3)');
    await p.locator(sel).focus(); await wait(p, 150);
    { const l = await lage(sel); if (l.x) E(sel, `geleert, Fokus weg und zurück: ${l.rueck ? 'Rückgängig' : 'ⓧ'} statt keine Schaltfläche (APD-124/B-7)`); }
    await checkClearTouch(p, sel, E, text);   // seit 5.19.0 (APD-124)
    await p.locator(sel).fill(vorher); await p.locator(sel).focus(); await wait(p, 100);
    if (mehr) {
      // APD-81/C1, C9; APD-124/B-2, B-3, B-5, B-8: fünf Zeilen – sofort leer ohne Sprechblase, einzeilig, Rückgängig holt alle Zeilen zurück
      await p.locator(sel).fill(`${text} eins\nzwei\ndrei`); await p.locator(sel).focus(); await wait(p, 150);
      amFeld(sel, await lage(sel), 'mit drei Zeilen (APD-81/C1)', true);
      await p.keyboard.press('ControlOrMeta+End'); await p.keyboard.type('\nvier\nfünf'); await wait(p, 200);
      amFeld(sel, await lage(sel), 'nachdem das Feld gewachsen ist (APD-81/C9)', true);
      const voll = await p.locator(sel).inputValue();
      if (await leerenUndZurueck(voll, 'fünf Zeilen')) {
        // APD-124/B-9 (APD-81/C8, M-4): Safari fasst Leeren und Tippen zu einem Schritt zusammen – in WebKit genügt ein Rückgängig
        await tippeX(sel); await p.keyboard.type('Wort'); await wait(p, 100);
        // Chromium teilt das Tippen nach dem Wechsel Rückgängig → ⓧ in zwei Schritte (‚W‘, ‚ort‘) – dort bis zu dreimal, bis der Text zurück ist
        const u = webkit ? await undo(sel, 1) : await p.evaluate(({ sel, voll }) => { const f = document.querySelector(sel); for (let i = 0; i < 3 && f.value !== voll; i++) document.execCommand('undo'); return { wert: f.value }; }, { sel, voll });
        if (u.wert !== voll) E(sel, `nach dem Leeren getippt: ${webkit ? 'einmal' : 'bis zu dreimal'} Rückgängig ergibt ‚${u.wert.slice(0, 20)}‘ statt des ganzen Textes (APD-81/C8, APD-124/B-9)`);
      }
    }
    // APD-63/X-3: ohne Fokus kein ⓧ
    await p.locator(sel).fill(text); await p.locator(sel).blur(); await wait(p, 100);
    if ((await lage(sel)).x) E(sel, 'ⓧ ohne Fokus (APD-63/X-3)');
  }
  // APD-81/C14: Felder ohne ⓧ (readonly, data-noclear, Datum, Suche) – auch mit Inhalt
  for (const sel of ohne) {
    if (!await p.locator(sel).count()) { E(sel, 'Feld fehlt (APD-81/C14)'); continue; }
    await p.locator(sel).focus(); await wait(p, 150);
    const l = await lage(sel);
    if (l.x) E(sel, `ⓧ in einem Feld, das keins haben darf (APD-81/C14)`);
    await p.locator(sel).blur();
  }
  return errors;
}

// R-5.11 Cursor am Ende (seit 4.57.0, APD-126/W-2, Testfall-Liste notes/4.57.0 Testfall-Liste.md APD-126/B-1 bis B-3, Muster
// notes/APD-126 Muster prüfen.mjs): open() öffnet Fenster bzw. Ansicht (optional); felder: Felder mit Text (hat eins weniger als 8 Zeichen,
// setzt die Prüfung Text davor). B-1 vorn antippen → Cursor am Ende; B-2 im aktiven Feld nochmals vorn antippen → Cursor an der Stelle;
// tab: [von, nach] – B-3 mit Tab ins nächste Feld → Cursor am Ende, nichts ausgewählt.
export async function checkCursorEnde(p, { open = null, felder = [], tab = null, where = '' } = {}) {
  const errors = [], E = (nr, t) => errors.push(`${where ? where + ': ' : ''}R-5.11 APD-126/${nr} ${t}`);
  if (open) { await open(); await wait(p, 350); }
  const cur = sel => p.$eval(sel, f => ({ s: f.selectionStart, e: f.selectionEnd, n: f.value.length, fokus: document.activeElement === f }));
  const weg = async () => { await p.evaluate(() => document.activeElement?.blur?.()); await wait(p, 150); };
  const mitText = sel => p.$eval(sel, f => { if (f.value.length < 8) { f.value = 'Text zum Antippen ' + f.value; f.dispatchEvent(new Event('input', { bubbles: true })); } });
  for (const sel of felder) {
    if (!await p.locator(sel).isVisible()) { E('B-1', `${sel} nicht zu sehen`); continue; }
    await weg(); await mitText(sel); await p.locator(sel).scrollIntoViewIfNeeded();
    await p.click(sel, { position: { x: 30, y: 18 } }); await wait(p, 300);
    const c = await cur(sel);
    if (!c.fokus || c.s !== c.n || c.e !== c.n) E('B-1', `${sel} vorn angetippt: ${c.fokus ? `Cursor ${c.s}–${c.e} statt am Ende ${c.n}` : 'kein Fokus'}`);
    // nach dem Nachsetzen von ui.js (höchstens 0,7 s ab dem Fokus) – unter Last kam der Klick sonst noch hinein (WebKit, ein Wackler)
    await wait(p, 600); await p.click(sel, { position: { x: 30, y: 18 } }); await wait(p, 200);
    const d = await cur(sel);
    if (d.fokus && d.s === d.n) E('B-2', `${sel} im aktiven Feld nochmals vorn angetippt: Cursor wieder am Ende statt an der Stelle`);
  }
  if (tab) {
    const [von, nach] = tab;
    await weg(); await mitText(von); await mitText(nach);
    await p.click(von); await wait(p, 300); await p.keyboard.press('Tab'); await wait(p, 200);
    const c = await cur(nach);
    if (!c.fokus || c.s !== c.n || c.e !== c.n) E('B-3', `Tab von ${von} nach ${nach}: ${c.fokus ? `Cursor ${c.s}–${c.e} statt am Ende ${c.n}${c.s !== c.e ? ' (ausgewählt)' : ''}` : 'kein Fokus'}`);
  }
  await weg();
  return errors;
}

// Eingabefelder (seit 4.57.0, APD-126, Testfall-Liste notes/4.57.0 Testfall-Liste.md APD-126/B-1 bis B-12): R-5.11 Cursor am Ende (checkCursorEnde,
// B-1 bis B-3) und R-5.2 ‚Textfelder leer einzeilig, wachsen mit‘ (APD-126/W-1). open() optional; felder, tab wie checkCursorEnde;
// leer: ein leeres Textfeld – B-4 eine Zeile hoch (Höhe folgt der Textgröße, B-11), Platzhalter einzeilig; einzeilig: ein einzeiliges Feld zum
// Vergleich (nur bei Textgröße bis 20 px); B-12 kein ⓧ ohne Text (R-5.6), mit Text das ⓧ, nach dem Leeren wieder einzeilig und Fokus im Feld;
// B-5 Eingabetaste eine Zeile höher; B-6 automatischer Umbruch wächst, alles zu sehen; B-7 alles löschen wieder eine Zeile; im Safari-Modell mit
// offener Tastatur B-10 (R-4.5): die Zeile mit dem Cursor bleibt 16 px über der Tastatur, Kopfzeile bzw. Fensterkopf still.
// mehrzeilig: Felder mit mehrzeiligem Inhalt – B-8 ganz zu sehen, auch nach einem Vorschlag (vorschlag: { feld, knopf }); drehen: B-9 (R-8.1)
// Drehen mit Fokus und Cursor in der Mitte – Fokus und Cursor bleiben (den Rollstand prüfen die Grundregeln der App).
export async function checkFeldCursor(p, { open = null, felder = [], tab = null, leer = null, einzeilig = null, mehrzeilig = [], vorschlag = null, drehen = true, where = '' } = {}) {
  const errors = [], E = (regel, nr, t) => errors.push(`${where ? where + ': ' : ''}${regel} APD-126/${nr} ${t}`);
  if (open) { await open(); await wait(p, 350); }
  errors.push(...await checkCursorEnde(p, { felder, tab, where }));
  const hoehe = sel => p.$eval(sel, f => { const r = f.getBoundingClientRect(), s = getComputedStyle(f), lh = parseFloat(s.lineHeight) || parseFloat(s.fontSize) * 1.2;
    return { h: Math.round(r.height), sh: f.scrollHeight, ch: f.clientHeight, v: f.value, lh, ws: s.whiteSpace, platzhalter: !!f.placeholder, fokus: document.activeElement === f,
      eine: Math.max(44, Math.round(lh + parseFloat(s.paddingTop) + parseFloat(s.paddingBottom) + parseFloat(s.borderTopWidth) + parseFloat(s.borderBottomWidth))) }; });
  const weg = async () => { await p.evaluate(() => document.activeElement?.blur?.()); await wait(p, 150); };
  const knopf = () => p.evaluate(() => { const x = [...document.querySelectorAll('.ad-field-clear')].find(b => b.getClientRects().length); return x ? (x.classList.contains('undo') ? 'rueck' : 'x') : null; });
  // B-10: im Safari-Modell bei offener Tastatur – Zeile mit dem Cursor (Spiegel wie ui.js) 16 px über der Tastatur, Kopf still
  const lageTastatur = sel => p.evaluate(sel => {
    if (!window.__safari?.offen) return null;
    const f = document.querySelector(sel), s = getComputedStyle(f), lh = parseFloat(s.lineHeight) || parseFloat(s.fontSize) * 1.2, o = __safari.top(), r = f.getBoundingClientRect();
    const m = document.createElement('div');
    for (const k of ['boxSizing', 'width', 'fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
      'borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth', 'borderStyle', 'wordSpacing']) m.style[k] = s[k];
    Object.assign(m.style, { position: 'absolute', visibility: 'hidden', top: '0', left: '-9999px', whiteSpace: 'pre-wrap', overflowWrap: 'break-word', height: 'auto' });
    m.textContent = f.value.slice(0, f.selectionEnd ?? f.value.length); const k = document.createElement('span'); k.textContent = '​'; m.append(k); document.body.append(m);
    const top = r.top + parseFloat(s.borderTopWidth) + k.offsetTop - f.scrollTop - o; m.remove();
    const kopf = document.querySelector('dialog[open] .dlg-head') || document.querySelector('.ad-navigationbar');
    return { unten: Math.round(top + lh), kb: Math.round(__safari.hoehe()), kopf: kopf ? Math.round(kopf.getBoundingClientRect().top - o) : null };
  }, sel);
  const tastatur = async (sel, kopf0, wann) => {
    const z = await lageTastatur(sel);
    if (!z) return;
    if (z.unten > z.kb - 16 + 2) E('R-4.5', 'B-10', `${sel} ${wann}: die Zeile mit dem Cursor endet bei ${z.unten} px, Tastatur ab ${z.kb} px (soll 16 px darüber)`);
    if (kopf0 != null && z.kopf != null && Math.abs(z.kopf - kopf0) > 1) E('R-4.5', 'B-10', `${sel} ${wann}: Kopfzeile bewegt sich ${kopf0} → ${z.kopf} px`);
  };
  if (leer) {
    await weg(); await p.locator(leer).scrollIntoViewIfNeeded(); await wait(p, 150);
    // B-4, B-11: leer eine Zeile hoch (folgt der Textgröße), Platzhalter einzeilig
    const h0 = await hoehe(leer);
    if (h0.v !== '') E('R-5.2', 'B-4', `${leer} ist nicht leer (‚${h0.v.slice(0, 20)}‘)`);
    else {
      if (Math.abs(h0.h - h0.eine) > 3) E('R-5.2', 'B-4', `leeres ${leer} ${h0.h} px hoch statt einzeilig ${h0.eine} px (B-11: Höhe folgt der Textgröße)`);
      if (h0.platzhalter && h0.ws !== 'nowrap') E('R-5.2', 'B-4', `${leer}: Platzhalter bricht um (white-space ${h0.ws}) – leer bleibt er einzeilig und wird abgeschnitten`);
      if (einzeilig && h0.lh <= 30) { const e1 = await hoehe(einzeilig); if (Math.abs(h0.h - e1.h) > 3) E('R-5.2', 'B-4', `leeres ${leer} ${h0.h} px, einzeiliges ${einzeilig} ${e1.h} px`); }
    }
    // B-12: im leeren Feld mit Fokus kein ⓧ
    await p.click(leer); await wait(p, 400);
    if (await knopf()) E('R-5.6', 'B-12', `${leer} leer mit Fokus: ${await knopf() === 'rueck' ? 'Rückgängig' : 'ⓧ'} statt keine Schaltfläche`);
    const kopf0 = (await lageTastatur(leer))?.kopf ?? null;
    await p.keyboard.type('Schön'); await wait(p, 200);
    const h1 = await hoehe(leer);
    if (await knopf() !== 'x') E('R-5.6', 'B-12', `${leer} mit Text: kein ⓧ`);
    if (Math.abs(h1.h - h0.h) > 2) E('R-5.2', 'B-4', `${leer} mit einer Zeile ${h1.h} px, leer ${h0.h} px`);
    await tastatur(leer, kopf0, 'nach ‚Schön‘');
    // B-5: Eingabetaste – eine Zeile höher
    await p.keyboard.press('Enter'); await p.keyboard.type('Zweite'); await wait(p, 200);
    const h2 = await hoehe(leer);
    if (h2.h - h1.h < h1.lh * 0.8) E('R-5.2', 'B-5', `${leer} nach der Eingabetaste ${h1.h} → ${h2.h} px, nicht eine Zeile (${Math.round(h1.lh)} px) höher`);
    await tastatur(leer, kopf0, 'nach der Eingabetaste');
    // B-6: automatischer Umbruch – wächst, ganzer Inhalt zu sehen
    await p.keyboard.type(' sehr langer Text, der in dieser Zeile ganz sicher automatisch umbricht, weil er breiter ist als das Feld selbst'.repeat(2)); await wait(p, 250);
    const h3 = await hoehe(leer);
    if (h3.h - h2.h < h1.lh * 0.8 || h3.sh > h3.ch + 1) E('R-5.2', 'B-6', `${leer} automatischer Umbruch ${h2.h} → ${h3.h} px (Inhalt ${h3.sh}, sichtbar ${h3.ch} px)`);
    await tastatur(leer, kopf0, 'nach dem automatischen Umbruch');
    // B-7: alles löschen – wieder eine Zeile
    await p.keyboard.press('ControlOrMeta+A'); await p.keyboard.press('Backspace'); await wait(p, 200);
    { const z = await hoehe(leer); if (z.v !== '' || Math.abs(z.h - h0.h) > 2) E('R-5.2', 'B-7', `${leer} nach dem Löschen ${z.h} px statt ${h0.h} px (‚${z.v.slice(0, 20)}‘)`); }
    // B-12: mit ⓧ geleert – wieder einzeilig, Fokus bleibt
    await p.keyboard.type('Abc\nZweite Zeile'); await wait(p, 200);
    // das ⓧ steht auf Höhe der ersten Zeile – bei großer Schrift und offener Tastatur (iPhone quer) erst ins Bild rollen, wie der Nutzer
    await p.evaluate(() => document.querySelector('.ad-field-clear')?.scrollIntoView({ block: 'nearest' })); await wait(p, 200);
    const x = await p.evaluate(() => { const r = document.querySelector('.ad-field-clear')?.getBoundingClientRect(); return r?.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; });
    if (!x) E('R-5.6', 'B-12', `${leer} mit zwei Zeilen: kein ⓧ`);
    else {
      await p.mouse.click(x.x, x.y); await wait(p, 250);
      if (await p.evaluate(() => [...document.querySelectorAll('.pop')].some(b => b.getClientRects().length))) {   // bis 4.56.0: Sprechblase ‚Text löschen?‘
        E('R-5.6', 'B-12', `${leer} mit zwei Zeilen: Sprechblase statt sofort leeren (APD-124/B-2)`); await p.keyboard.press('Escape'); await wait(p, 300); }
      const z = await hoehe(leer);
      if (z.v !== '' || Math.abs(z.h - h0.h) > 2 || !z.fokus) E('R-5.6', 'B-12', `${leer} mit ⓧ geleert: ${z.v === '' ? 'leer' : `‚${z.v.slice(0, 20)}‘`}, ${z.h} px statt ${h0.h} px, Fokus ${z.fokus ? 'im Feld' : 'weg'}`);
      if (await p.$eval(leer, f => f.value) === '') { await p.locator(leer).fill(''); }
    }
    await weg();
  }
  // B-8: vorhandener mehrzeiliger Inhalt ganz zu sehen, auch nach einem Vorschlag
  for (const sel of mehrzeilig) {
    await weg();
    const z = await hoehe(sel);
    if (!z.v.includes('\n') && z.sh <= z.eine + 4) E('R-5.2', 'B-8', `${sel} hat keinen mehrzeiligen Inhalt (Prüfung falsch aufgerufen)`);
    if (z.sh > z.ch + 1) E('R-5.2', 'B-8', `${sel}: Inhalt ${z.sh} px, sichtbar nur ${z.ch} px`);
  }
  if (vorschlag) {
    await weg(); await p.locator(vorschlag.feld).scrollIntoViewIfNeeded();
    const geklickt = await p.click(vorschlag.feld, { position: { x: 30, y: 18 }, timeout: 3000 }).then(() => wait(p, 400)).then(() => p.click(vorschlag.knopf, { timeout: 3000 })).then(() => true, e => e);
    if (geklickt !== true) E('R-5.2', 'B-8', `Vorschlag nicht antippbar (${String(geklickt.message).split('\n')[0]})`);
    await wait(p, 300);
    const z = await hoehe(vorschlag.feld);
    if (z.sh > z.ch + 1) E('R-5.2', 'B-8', `${vorschlag.feld} nach dem Vorschlag: Inhalt ${z.sh} px, sichtbar nur ${z.ch} px`);
    await weg();
  }
  // B-9: drehen mit Fokus und Cursor in der Mitte – Fokus und Cursor bleiben
  const dsel = mehrzeilig[0] || felder[0];
  if (drehen && dsel) {
    await weg(); await p.locator(dsel).focus(); await wait(p, 200);
    const mitte = await p.$eval(dsel, f => { const m = Math.floor(f.value.length / 2); f.setSelectionRange(m, m); return m; });
    const vp = p.viewportSize();
    for (const [wann, g] of [['gedreht', { width: vp.height, height: vp.width }], ['zurückgedreht', vp]]) {
      await p.setViewportSize(g); await wait(p, 500);
      const c = await p.$eval(dsel, f => ({ s: f.selectionStart, e: f.selectionEnd, fokus: document.activeElement === f }));
      if (!c.fokus || c.s !== mitte || c.e !== mitte) E('R-8.1', 'B-9', `${dsel} ${wann}: ${c.fokus ? `Cursor ${c.s}–${c.e} statt ${mitte}` : 'Fokus weg'}`);
    }
    await weg();
  }
  return errors;
}

// Langes Drücken mit Warten auf die Endlage (seit 4.59.3, APD-85 Teil 6, APD-85/B-1 bis B-3, F-1 bis F-4): drückt bei (x, y) bzw. auf
// `ziel` (Selektor oder Locator; Punkt 40 px von links, 20 px von oben, mit `mitte` in der Mitte), hält `ms`, lässt los und wartet, bis die
// Endlage erreicht ist: kein angehobener Eintrag (.lifted), keine laufende Bewegung, mindestens 350 ms und zwei Bildwechsel nach dem
// Loslassen (ui.js richtet Menüs dann neu aus – replaceSoon) und – mit `offen` (Vorgabe '.menu.kontext', null = nichts erwartet) – das
// Erwartete sichtbar und zweimal hintereinander an derselben Stelle. Ersetzt die feste Pause nach dem Loslassen, die unter Last zu kurz
// war (Wackler in WebKit). Rückgabe: null oder die Meldung mit den Maßen (nach `max` ms, Vorgabe 10 s) – ein echter Fehler bleibt sichtbar.
export async function langDruecken(p, ziel, { ms = 750, offen = '.menu.kontext', mitte = false, max = 10000 } = {}) {
  let x, y;
  if (ziel && typeof ziel === 'object' && 'x' in ziel && !('boundingBox' in ziel)) ({ x, y } = ziel);
  else { const b = await (typeof ziel === 'string' ? p.locator(ziel).first() : ziel).boundingBox();
    if (!b) return 'langDruecken: Ziel nicht sichtbar';
    x = b.x + (mitte ? b.width / 2 : Math.min(40, b.width / 2)); y = b.y + (mitte ? b.height / 2 : Math.min(20, b.height / 2)); }
  await p.mouse.move(x, y); await p.mouse.down(); await p.waitForTimeout(ms); await p.mouse.up();
  await p.evaluate(() => { const w = window.__langEnde = { t: performance.now(), bilder: 0, lage: '', gleich: 0 };
    const f = () => { if (window.__langEnde !== w) return; w.bilder++; requestAnimationFrame(f); }; requestAnimationFrame(f); }).catch(() => {});
  const m = await warteBis(p, offen => { const w = window.__langEnde; if (!w || performance.now() - w.t < 350 || w.bilder < 2) return false;
    if (document.querySelector('.lifted') || document.getAnimations().some(a => a.playState === 'running')) { w.gleich = 0; return false; }
    if (!offen) return true;
    const e = [...document.querySelectorAll(offen)].find(e => e.getBoundingClientRect().height > 0); if (!e) { w.gleich = 0; return false; }
    const r = e.getBoundingClientRect(), lage = [r.left, r.top, r.width, r.height].map(v => v.toFixed(1)).join(' ');
    w.gleich = lage === w.lage ? w.gleich + 1 : 0; w.lage = lage; return w.gleich >= 2; },
  { was: `Endlage nach dem langen Drücken${offen ? ' (' + offen + ')' : ''}`, max, arg: offen });
  if (!m) return null;
  const stand = await p.evaluate(offen => { const e = offen && document.querySelector(offen), r = e?.getBoundingClientRect();
    return `${offen || 'nichts erwartet'}: ${r ? `${r.left.toFixed(1)}/${r.top.toFixed(1)} ${r.width.toFixed(1)}×${r.height.toFixed(1)}` : 'fehlt'}, .lifted ${document.querySelectorAll('.lifted').length}, Bewegungen ${
      document.getAnimations().filter(a => a.playState === 'running').length}`; }, offen).catch(() => 'Seite antwortet nicht');
  return `${m} – ${stand}`;
}
// Kontextmenü geschlossen (APD-85/F-3): weiter erst, wenn Menü und Abbild (.zu-geist) weg sind. Rückgabe null oder die Meldung.
export const menueZu = (p, { max = 5000 } = {}) => warteBis(p, () => !document.querySelector('.menu, .zu-geist'), { was: 'Menü und Abbild weg', max });

// R-7.4 Position beim Öffnen (seit 4.21.0, APD-16): open() öffnet einen Eintrag; want = data-day (bzw. data-keep) des
// ‚nächsten offenen‘ Eintrags oder null. Mit want: genau dieser ist hervorgehoben (mark) und steht direkt unter dem Kopf
// (Leiste und haftender Tabellenkopf, ± 2 px) – ist die Seite nicht so weit rollbar, ganz unten und ganz sichtbar.
// Ohne want: ganz oben, nichts hervorgehoben. Seit 4.32.0 (APD-69): markiert = was hervorgehoben sein muss (Vorgabe want);
// markiert: null = ein aktueller Eintrag (z. B. heute) steht oben, aber nichts ist hervorgehoben – nur Offenes wird hervorgehoben.
export async function checkOpenAt(p, { open, want = null, markiert = want, mark = '.gap', where = '' } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-7.4 ${t}`);
  // seit 4.57.0 (APD-127, R-1.12): hinein gleitet mit der Feder über 0,5 s – erst messen, wenn die Bewegung fertig ist
  await open(); await wait(p, 400); await navFertig(p);
  const r = await p.evaluate(({ want, mark, R }) => {
    const roll = eval(R);
    const bar = document.querySelector('.ad-navigationbar')?.getBoundingClientRect().bottom || 0;
    const marked = [...document.querySelectorAll(`#app ${mark}`)].filter(e => e.getClientRects().length).map(e => e.dataset.day || e.dataset.keep);
    const el = want ? document.querySelector(`#app [data-day="${want}"], #app [data-keep="${want}"]`) : null;
    const th = el?.closest('table')?.tHead?.querySelector('th');
    const edge = bar + (th && getComputedStyle(th).position === 'sticky' ? th.offsetHeight : 0);
    const er = el?.getBoundingClientRect();
    return { y: Math.round(roll.y), max: Math.round(roll.max), marked, edge: Math.round(edge),
      top: er ? Math.round(er.top) : null, bottom: er ? Math.round(er.bottom) : null, h: roll.el ? Math.round(roll.el.getBoundingClientRect().bottom) : innerHeight };
  }, { want, mark, R: ROLL });
  if (!want) {
    if (r.y > 1) E(`alles erfasst: nicht ganz oben (${r.y} px gerollt)`);
    if (r.marked.length) E(`alles erfasst: hervorgehoben ${r.marked.join(', ')}`);
  } else {
    if (!markiert && r.marked.length) E(`aktueller Eintrag ${want}: hervorgehoben ${r.marked.join(', ')} – ohne Offenes darf nichts hervorgehoben sein`);
    else if (markiert && r.marked.join() !== markiert) E(`hervorgehoben ‚${r.marked.join(', ')}‘ statt ‚${markiert}‘`);
    if (r.top === null) E(`Eintrag ${want} fehlt`);
    else if (Math.abs(r.top - r.edge) > 2 && !(r.y >= r.max - 1 && r.top >= r.edge - 2 && r.bottom <= r.h)) E(`${want} steht nicht direkt unter dem Kopf (oben ${r.top} px, Kopf endet bei ${r.edge} px, gerollt ${r.y} von ${r.max})`);
  }
  return errors;
}

// R-8.1 Seitenleiste ein/aus (seit 4.21.0, APD-17): der oberste sichtbare Eintrag bleibt derselbe; nach einer geraden Zahl von
// Umschaltungen steht er auf ± 2 px an derselben Stelle (kein Wandern); ganz oben bleibt ganz oben; ohne Eintrag oben (Ende der
// Seite) bleibt der Abstand zum Ende gleich – kein Sprung nach oben oder ans Ende. at: Anteil des Scrollwegs.
// Seit 4.48.1 (RLB-115, Testfall-Liste notes/APD-106 Testfall-Liste.md APD-106/H-10 bis APD-106/H-12): stand der oberste Eintrag vorher ganz zu sehen (unter der
// Leiste und einem haftenden Tabellenkopf), steht er es nach jedem Umschalten auch – vorher wurde nur geprüft, welcher Eintrag oben steht.
// at: null – nicht rollen (wie nach dem Öffnen, R-7.4).
export async function checkSideToggle(p, { toggle = '[data-side-toggle]', at = 0.5, times = 5, where = '' } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-8.1 ${t}`);
  const top = () => p.evaluate(R => {
    const roll = eval(R), edge = document.querySelector('.ad-navigationbar')?.getBoundingClientRect().bottom || 0;
    const kopf = x => { const th = x.closest('table')?.tHead?.querySelector('th'); return th && getComputedStyle(th).position === 'sticky' ? th.getBoundingClientRect().bottom : edge; };
    const e = [...document.querySelectorAll('#app [data-day], #app [data-keep]')].find(x => x.getClientRects().length && x.getBoundingClientRect().bottom > Math.max(edge, kopf(x)) + 1);
    const kante = e ? Math.max(edge, kopf(e)) : edge;
    return { id: e ? e.dataset.day || e.dataset.keep : null, top: e ? Math.round(e.getBoundingClientRect().top) : null, y: Math.round(roll.y),
      rest: Math.round(roll.rest), kante: Math.round(kante), ganz: !!e && e.getBoundingClientRect().top >= kante - 1 };
  }, ROLL);
  // seit 4.31.0 (APD-68): die Seitenleiste gleitet auch quer – nach dem Klick bis zum Ende der Bewegung warten
  const press = async () => { await p.locator(toggle).filter({ visible: true }).first().click(); await wait(p, 350); await navFertig(p); };
  if (at !== null) { await rolle(p, `${at * 100}%`); await wait(p, 300); }
  const vor = await top();
  for (let i = 1; i <= times * 2; i++) {
    await press();
    const n = await top();
    if (vor.ganz && n.id === vor.id && !n.ganz) { E(`nach ${i}. Umschalten ist ${n.id} nicht ganz zu sehen: Oberkante ${n.top} px, Leiste und Tabellenkopf bis ${n.kante} px`); break; }
    if (at === 0 && n.y > 1) { E(`ganz oben: nach ${i}. Umschalten ${n.y} px gerollt`); break; }
    if ((at === null || at > 0) && !vor.id && Math.abs(n.rest - vor.rest) > 2) { E(`ohne Eintrag oben: nach ${i}. Umschalten ${n.rest} px statt ${vor.rest} px vor dem Ende (gerollt ${n.y} px)`); break; }
    if ((at === null || at > 0) && vor.id && n.id !== vor.id) { E(`nach ${i}. Umschalten oben ${n.id} statt ${vor.id} (gerollt ${n.y} px)`); break; }
    if ((at === null || at > 0) && i % 2 === 0 && Math.abs(n.top - vor.top) > 2) { E(`nach ${i}. Umschalten ${vor.id} bei ${n.top} px statt ${vor.top} px`); break; }
  }
  return errors;
}

// R-8.1 Drehen am Ende der Seite (seit 4.21.1, Korrektur aus P-48/3): steht oben kein Eintrag (Fazit, Statistik …), bleibt der
// Abstand zum Ende gleich – ganz unten bleibt ganz unten. back: Abstand zum Ende vor dem Drehen (0 = ganz unten).
// Gedreht wird hin und zurück; Safari nachgebildet (kein Scroll-Anker).
export async function checkTurnEnd(p, { back = 0, where = '' } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-8.1 ${t}`);
  await p.addStyleTag({ content: '* { overflow-anchor: none !important; }' });
  const lage = () => p.evaluate(R => {
    const roll = eval(R), edge = document.querySelector('.ad-navigationbar')?.getBoundingClientRect().bottom || 0;
    const e = [...document.querySelectorAll('#app [data-day], #app [data-keep]')].find(x => x.getClientRects().length && x.getBoundingClientRect().bottom > edge + 1);
    return { tag: e ? e.dataset.day || e.dataset.keep : null, rest: Math.round(roll.rest), y: Math.round(roll.y) };
  }, ROLL);
  // zweimal: endet unter Last gerade noch eine Bewegung (Seitenleiste gleitet aus, keepPlace), stellt sie sonst den alten Rollstand
  // wieder her bzw. das Gedächtnis für das Drehen (keepTop) bleibt beim alten Stand – der zweite Rollschritt gilt (seit 4.37.0)
  await rolle(p, { vorEnde: back }); await wait(p, 400);
  await rolle(p, { vorEnde: back }); await wait(p, 200);
  const vor = await lage(), v = p.viewportSize();
  if (vor.tag) { E(`Vorbereitung: oben steht noch ${vor.tag} – kein Fall ‚Ende der Seite‘ (Abstand ${back} zu groß)`); return errors; }
  for (const [w, h, name] of [[v.height, v.width, 'gedreht'], [v.width, v.height, 'zurückgedreht']]) {
    await p.setViewportSize({ width: w, height: h }); await wait(p, 800);
    const n = await lage();
    if (!n.tag && Math.abs(n.rest - vor.rest) > 2) E(`${name}: ${n.rest} px vor dem Ende statt ${vor.rest} px (gerollt ${n.y} px)`);
    if (n.tag && back === 0) E(`${name}: nicht mehr am Ende – oben steht ${n.tag} (${n.rest} px vor dem Ende)`);
  }
  return errors;
}

// R-6.4 Ausgabe und Vorschau: immer hell, in voller Fensterbreite, seitlich wischbar, wenn breiter; Kapsel [PDF · Teilen].
// Seit 5.17.0 (APD-149/S-36, R-1.7) am iPhone: ganz nach rechts gewischt endet der Inhalt (table.grid) vor der Aussparung (--safe-right 59 px nachgebildet).
export async function checkPreview(p, { open, body = '#dlg .dlg-body.ad-quicklook', where = '' } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-6.4 ${t}`);
  await open(); await wait(p, 400);
  const r = await p.evaluate(sel => {
    const b = document.querySelector(sel), d = b?.closest('dialog');
    if (!b) return null;
    const lum = c => { const [r, g, bl] = (c.match(/[\d.]+/g) || [0, 0, 0]).map(Number); return (0.2126 * r + 0.7152 * g + 0.0722 * bl) / 255; };
    const s = getComputedStyle(b), grp = d.querySelector('.dlg-head .grp'), btns = grp ? [...grp.querySelectorAll('button')] : [];
    return { light: lum(s.backgroundColor) > 0.9 && lum(s.color) < 0.3, full: b.getBoundingClientRect().width >= d.clientWidth - 2,
      wide: b.scrollWidth > b.clientWidth + 1, swipe: /auto|scroll/.test(s.overflowX),
      cap: btns.length === 2 && /PDF/.test(btns[0].textContent) && /Teilen/.test(btns[1].getAttribute('aria-label') || '') && !btns[1].textContent.trim() };
  }, body);
  if (!r) E('Vorschau öffnet sich nicht');
  else {
    if (!r.light) E('Vorschau nicht hell');
    if (!r.full) E('Vorschau nicht in voller Fensterbreite');
    if (r.wide && !r.swipe) E('Vorschau breiter als das Fenster, aber nicht seitlich wischbar');
    if (!r.cap) E('Kopfzeile ohne Kapsel [PDF · Teilen] (Teilen nur als Icon)');
    const gap = await p.evaluate(sel => { const root = document.documentElement, b = document.querySelector(sel), g = b.querySelector('table.grid'); if (!root.classList.contains('phone') || !g) return null;
      const before = root.style.getPropertyValue('--safe-right'); root.style.setProperty('--safe-right', '59px'); b.scrollLeft = 1e6;
      const r = Math.round(document.getElementById('dlg').getBoundingClientRect().right - g.getBoundingClientRect().right);
      b.scrollLeft = 0; if (before) root.style.setProperty('--safe-right', before); else root.style.removeProperty('--safe-right'); return r; }, body);
    if (gap !== null && gap < 59) errors.push(`${where ? where + ': ' : ''}R-1.7 APD-149/S-36 Vorschau ganz rechts: der Inhalt endet ${gap} px vor dem Rand statt vor der Aussparung (59 px)`);
  }
  await p.evaluate(() => document.getElementById('dlg').close()); await wait(p);
  return errors;
}

// R-7.3 (seit 4.18.0, APD-13; seit 4.23.2 neu gefasst nach P-52) Liste steht still: solange ein Fenster aus einer Zeile offen
// ist, bewegt sich die Liste dahinter nicht; nach dem Schließen (Häkchen oder x) steht die oberste Zeile unter der Leiste
// genau wie beim Öffnen – auch nach ‹ › im Fenster; die Zeile aus dem Fenster wird hervorgehoben (wenn sichtbar; seit 4.24.0, APD-23:
// 2 s voll, 1 s ausblenden, ‚Bewegung reduzieren‘ 2 s ohne Ausblenden; endet, sobald das nächste Fenster aufgeht).
// Safari-Tastatur nachgebildet, je Fall eine Art (einzeln und zusammen – zusammen heben sich Fehler teils auf): sie rollt die
// Seite beim Öffnen und macht den sichtbaren Bereich (visualViewport) niedriger ('vv'), dazu das Fenster ('resize') bzw. rollt
// die Seite beim Zugehen 250 ms nach dem Schließen noch einmal ('late'); 'alle' = alles zugleich.
// start: bringt die Liste in den Ausgangszustand (z. B. Eintrag öffnen → erster fehlender Tag oben); ohne: Scrollstand 1200.
// item: Zeilen bzw. Kästen; field: Eingabefeld im Fenster; next: Schaltfläche ‚Folgetag‘ im Fenster (ohne: kein Blättern).
export async function checkListStill(p, { item, field, next = '', where = '', start = null } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-7.3 ${t}`);
  const vp = p.viewportSize();
  const edgeJs = `Math.max(...[...document.querySelectorAll('.ad-navigationbar, #bar, table.days:not(.static) th')].map(e => e.getBoundingClientRect().bottom), 0)`;
  // oberste Zeile unter der Leiste samt Lage; dazu die Zeilen im Bild (Kopf sichtbar und antippbar)
  const look = () => p.evaluate(({ item, edgeJs, R }) => {
    const roll = eval(R), edge = eval(edgeJs), all = [...document.querySelectorAll(item)].filter(e => e.getClientRects().length);
    const k = e => e.dataset.day || e.dataset.keep, top = all.find(e => e.getBoundingClientRect().bottom > edge + 1);
    return { y: Math.round(roll.y), key: top && k(top), top: top ? Math.round(top.getBoundingClientRect().top) : null,
      tap: all.filter(e => e.getBoundingClientRect().top >= edge - 1 && e.getBoundingClientRect().top <= innerHeight - 80).map(e => ({ key: k(e), at: e.getBoundingClientRect().top / innerHeight })) };
  }, { item, edgeJs, R: ROLL });
  const flash = key => p.evaluate(({ item, key }) => [...document.querySelectorAll(item)].some(x => (x.dataset.day || x.dataset.keep) === key && x.getAnimations().length > 0), { item, key });
  // APD-23 (seit 4.24.0): Verlauf der Hervorhebung – Farbe kurz vor Ende des Haltens (voll --sel-bg?) und Gesamtdauer; danach beenden
  const glow = (key, at) => p.evaluate(({ item, key, at }) => {
    const el = [...document.querySelectorAll(item)].find(x => (x.dataset.day || x.dataset.keep) === key && x.getAnimations().length > 0);
    const a = el?.getAnimations()[0]; if (!a) return null;
    const probe = document.body.appendChild(document.createElement('i')); probe.style.backgroundColor = 'var(--sel-bg)';
    const sel = getComputedStyle(probe).backgroundColor; probe.remove();
    const now = a.currentTime; a.currentTime = at; const bg = getComputedStyle(el).backgroundColor; a.currentTime = now;
    return { full: bg === sel, bg, sel, end: Math.round(a.effect.getComputedTiming().endTime) };
  }, { item, key, at });
  const stop = () => p.evaluate(item => document.querySelectorAll(item).forEach(x => x.getAnimations().forEach(a => a.finish())), item);
  const tap = key => p.evaluate(({ item, key }) => [...document.querySelectorAll(item)].find(x => (x.dataset.day || x.dataset.keep) === key && x.getClientRects().length).click(), { item, key });
  const keyboard = async (on, kb) => {
    const resize = kb === 'resize' || kb === 'alle', late = kb === 'late' || kb === 'alle';
    if (on) {
      // iPad bleibt iPad: unter 500 px Höhe schaltet ui.js auf die iPhone-Ansicht (isPhone) – das tut die echte Tastatur nicht
      if (resize) await p.setViewportSize({ width: vp.width, height: vp.height >= 500 ? Math.max(500, Math.round(vp.height * 0.6)) : Math.round(vp.height * 0.6) });
      // Safari rollt beim Öffnen der Tastatur; seit 4.27.0 (APD-28) als ungünstigster Fall auch den Rollbereich (Sicherung R-7.3)
      await p.evaluate(([resize, R]) => { window.__realVV ||= window.visualViewport;
        const fake = { height: resize ? innerHeight : Math.round(innerHeight * 0.6), width: innerWidth, offsetTop: 0, offsetLeft: 0, scale: 1, addEventListener() {}, removeEventListener() {} };
        Object.defineProperty(window, 'visualViewport', { configurable: true, get: () => fake }); window.scrollBy(0, 250); eval(R).by(250); }, [resize, ROLL]);
    } else {
      await wait(p, 250);
      if (resize) await p.setViewportSize(vp);
      await p.evaluate(([late, R]) => { Object.defineProperty(window, 'visualViewport', { configurable: true, get: () => window.__realVV }); if (late) { window.scrollBy(0, -250); eval(R).by(-250); } }, [late, ROLL]);
    }
  };
  const reset = async () => {
    if (start) await start();
    else { await p.evaluate(R => { const r = eval(R); r.to(Math.min(1200, r.max - 400)); }, ROLL); await wait(p, 300); }
  };
  // Fälle wie in P-51/5 und P-52/2–4: Zeile oben, 3 Zeilen tiefer, untere Hälfte, Zeile 2 px unter dem Kopf, 5 Tage vorblättern
  const cases = [['Häkchen, oberste Zeile', '#dlgOk', 'oben', 'alle'], ['x, oberste Zeile', '#dlgX', 'oben', 'late'],
    ['Häkchen, 3 Zeilen tiefer', '#dlgOk', 'tiefer', 'vv'], ['Häkchen, 3 Zeilen tiefer', '#dlgOk', 'tiefer', 'resize'], ['Häkchen, 3 Zeilen tiefer', '#dlgOk', 'tiefer', 'late'],
    ['Häkchen, untere Hälfte', '#dlgOk', 'unten', 'vv'], ['x, untere Hälfte', '#dlgX', 'unten', 'alle'], ['Häkchen, Zeile 2 px unter dem Kopf', '#dlgOk', 'nah', 'alle']];
  if (next) cases.push(['Häkchen nach 5× ‹ ›', '#dlgOk', 'blättern', 'vv'], ['Häkchen nach 5× ‹ ›', '#dlgOk', 'blättern', 'resize'], ['x nach 5× ‹ ›', '#dlgX', 'blättern', 'late']);
  for (const [n, [fall, close, wo, kb]] of cases.entries()) {
    const art = `${fall} (Tastatur ${kb})`;
    // APD-23: der zweite Fall läuft mit ‚Bewegung reduzieren‘ (2 s voll, dann ohne Ausblenden weg)
    const still = n === 1; await p.emulateMedia({ reducedMotion: still ? 'reduce' : 'no-preference' });
    await reset();
    let vor = await look();
    if (vor.tap.length < 4) { E(`${art}: zu wenige sichtbare Zeilen zum Prüfen (${vor.tap.length}, Scrollstand ${vor.y})`); continue; }
    const key = { oben: vor.tap[0], tiefer: vor.tap[3], nah: vor.tap[1], blättern: vor.tap.at(-2) }[wo]?.key ?? vor.tap.find(t => t.at > 0.55)?.key;
    if (!key) { E(`${art}: keine Zeile in der unteren Hälfte`); continue; }
    if (wo === 'nah') {
      await p.evaluate(({ item, key, edgeJs, R }) => { const e = [...document.querySelectorAll(item)].find(x => (x.dataset.day || x.dataset.keep) === key && x.getClientRects().length);
        eval(R).by(e.getBoundingClientRect().top - eval(edgeJs) - 2); }, { item, key, edgeJs, R: ROLL });
      await wait(p, 300); vor = await look();
    }
    await tap(key); await wait(p, 300);
    await p.locator(field).first().click(); await keyboard(true, kb);
    if (wo === 'blättern') for (let i = 0; i < 5; i++) { await p.click(next); await wait(p, 150); }
    if (close === '#dlgOk') await p.locator(field).first().pressSequentially(' neu', { delay: 10 });
    await p.click(close);
    const zu = keyboard(false, kb);
    // die Hervorhebung beginnt im nächsten Bildaufbau – unter Last (voller Lauf, WebKit) bis zu 800 ms warten
    let lit = wo === 'blättern'; for (let i = 0; i < 16 && !lit; i++) { await wait(p, 50); lit = await flash(key); }
    if (!lit) E(`${art}: Zeile ${key} wird nach dem Schließen nicht kurz hervorgehoben`);
    else if (wo !== 'blättern') {
      const g = await glow(key, 1950), soll = still ? 2000 : 3000;
      if (!g) E(`${art}: Hervorhebung der Zeile ${key} endet vor 2 s`);
      else {
        if (!g.full) E(`${art}: Zeile ${key} ist nach 1,95 s nicht mehr voll blau (${g.bg} statt ${g.sel})`);
        if (Math.abs(g.end - soll) > 50) E(`${art}: Hervorhebung dauert ${g.end} ms statt ${soll} ms (APD-23${still ? ', Bewegung reduzieren' : ''})`);
      }
    }
    await zu; await wait(p, 1500);
    const nach = await look();
    if (nach.key !== vor.key || Math.abs(nach.top - vor.top) > 1)
      E(`${art} (Zeile ${key}): Liste steht nach dem Schließen nicht wie beim Öffnen – oben ${vor.key} bei ${vor.top} px → ${nach.key} bei ${nach.top} px (Scrollstand ${vor.y} → ${nach.y})`);
    await stop();
  }
  await p.emulateMedia({ reducedMotion: 'no-preference' });
  // APD-23: geht während der Hervorhebung das nächste Fenster auf, endet sie sofort
  await reset();
  const z = (await look()).tap;
  if (z.length >= 4) {
    await tap(z[1].key); await wait(p, 300); await p.click('#dlgX');
    let lit = false; for (let i = 0; i < 16 && !lit; i++) { await wait(p, 50); lit = await flash(z[1].key); }
    await tap(z[3].key); await wait(p, 100);
    if (lit && await flash(z[1].key)) E(`Hervorhebung der Zeile ${z[1].key} läuft weiter, obwohl das nächste Fenster offen ist`);
    await p.click('#dlgX'); await wait(p, 300); await stop();
  }
  return errors;
}

// R-2.3 (seit 4.25.0, APD-21; Testfall-Liste notes/APD-21 APD-22 Testfall-Liste.md) Suche mit mehreren Begriffen – die Bausteine aus ui.js
// (searchWords, findsAll, findsAny, markWords) in der Seite der App: Wörter zerlegen (Leerzeichen, „…“, doppelte, Ränder),
// alle müssen vorkommen (Reihenfolge egal), Markierung aller Wörter (längere zuerst, Überlappung = eine Markierung),
// Sonderzeichen, Umlaute und unsichtbare Umbruchstellen (R-6.3). Wie ein Eintrag zusammengesetzt ist, prüft die App selbst.
export async function checkSearchWords(p, { where = '' } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-2.3 Wörter: ${t}`);
  const r = await p.evaluate(() => {
    if (typeof AD.searchWords !== 'function' || typeof AD.markWords !== 'function') return null;
    const W = t => AD.searchWords(t), M = (h, t) => AD.markWords(h, W(t));
    return {
      S2: AD.findsAll('Freetour Sydney\nBesichtigung Opera House', W('sydney opera')), S3: AD.findsAll('Freetour Sydney\nBesichtigung Opera House', W('opera sydney')),
      S5: AD.findsAll('Freetour Sydney', W('sydney opera')), any: AD.findsAny('Freetour Sydney', W('sydney opera')),
      S7: W('  sydney   '), S8: W('sydney '), S9: W('rom Rom rom'), S14: W('„Opera  House“ sydney'), S14b: W('"opera house" "x"'),
      S14c: AD.findsAll('Opera und House', W('„opera house“')), S15: W('„opera'), S15b: W('„“ ""'),
      S10: M('Opera di Roma', 'oper opera'), S10b: M('Sydney', 'syd ney'), S2m: M('Freetour Sydney, Opera House', 'opera sydney'),
      S14m: M('Opera House und Opera', '„opera house“'), S16: M('Würzburg (Main) 3.5 * x', '( würzburg 3.5 *'),
      S17: M('Sehr​lange​Wörter', 'langewörter'), empty: M('Sydney', '   '),
      // APD-63 C2 (seit 4.29.0): ohne Akzente wie Apple
      A1: [AD.findsAll('Ankunft in Zürich', W('zurich')), M('Ankunft in Zürich', 'Zurich')], A2: [AD.findsAll('Zurich', W('Zürich')), AD.findsAll('ZÜRICH', W('zürich')), M('ZURICH', 'Zürich')],
      A3: [AD.findsAll('São Paulo', W('Sao Paulo')), M('Café Crème', 'cafe creme')], A4: [AD.findsAll('São Paulo', W('„Sao Paulo“')), AD.findsAll('Paulo in São', W('„Sao Paulo“')), M('in São Paulo', '„sao paulo“')],
      A6: M('Sehr​lange​Grüße', 'langegruße'), A7: [M('Sonne ☀️ und A &amp; B', '☀️ & b'), AD.findsAll('Sonne ☀️', W('☀️'))], A7b: M('Zu\u0308rich', 'zurich'),
      A8: [AD.findsAll('Straße', W('strasse')), AD.findsAll('Øresund', W('oresund')), AD.findsAll('Straße', W('straße'))],
      // APD-122/S-7 (seit 4.55.0): Smileys wie Wörter – markiert wird das ganze Zeichen (mit Hautton bzw. als Folge mit Verbinder)
      E1: [AD.findsAll('👍🏽 gut', W('👍')), M('👍🏽 gut', '👍'), M('Daumen👍🏿', '👍'), M('Familie 👨‍👩‍👧 da', '👨')],
      E2: [AD.findsAll('👍 gut', W('👍🏽')), AD.findsAll('👍🏽 gut', W('👍🏽')), M('👍🏽 und 👍', '👍🏽')],
      E3: [AD.findsAll('☕️ früh', W('☕')), AD.findsAll('☕ früh', W('☕️')), M('☕️ früh', '☕'), M('☕ früh', '☕️')],
      E4: [M('😀😡 Text', '😡'), M('😀 gut 😀', '😀')],
    };
  });
  if (!r) { E('Bausteine searchWords/markWords fehlen in ui.js'); return errors; }
  const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  if (!r.S2 || !r.S3) E('zwei Wörter am selben Ort werden nicht gefunden (Reihenfolge egal)');
  if (r.S5) E('fehlt ein Wort, darf nichts gefunden werden');
  if (!r.any) E('findsAny findet ein einzelnes Wort nicht');
  if (!eq(r.S7, ['sydney']) || !eq(r.S8, ['sydney'])) E(`Leerzeichen am Rand bzw. doppelt: ${JSON.stringify(r.S7)} / ${JSON.stringify(r.S8)}`);
  if (!eq(r.S9, ['rom'])) E(`doppelte Wörter: ${JSON.stringify(r.S9)} statt ["rom"]`);
  if (!eq(r.S14, ['opera house', 'sydney']) || !eq(r.S14b, ['opera house', 'x'])) E(`„…“ als genaue Wortfolge: ${JSON.stringify(r.S14)} / ${JSON.stringify(r.S14b)}`);
  if (r.S14c) E('„opera house“ findet auch getrennte Wörter (keine genaue Folge)');
  if (!eq(r.S15, ['opera']) || !eq(r.S15b, [])) E(`einzelnes bzw. leeres Anführungszeichen: ${JSON.stringify(r.S15)} / ${JSON.stringify(r.S15b)}`);
  if (r.S10 !== '<mark>Opera</mark> di Roma') E(`Überlappung ‚oper opera‘: ${r.S10}`);
  if (r.S10b !== '<mark>Sydney</mark>') E(`aneinanderstoßende Wörter ‚syd ney‘: ${r.S10b}`);
  if (r.S2m !== 'Freetour <mark>Sydney</mark>, <mark>Opera</mark> House') E(`Markierung aller Wörter: ${r.S2m}`);
  if (r.S14m !== '<mark>Opera House</mark> und Opera') E(`Markierung der genauen Folge: ${r.S14m}`);
  if (r.S16 !== '<mark>Würzburg</mark> <mark>(</mark>Main) <mark>3.5</mark> <mark>*</mark> x') E(`Sonderzeichen und Umlaute: ${r.S16}`);
  if (!/^Sehr​<mark>lange​Wörter<\/mark>$/.test(r.S17)) E(`unsichtbare Umbruchstellen (R-6.3): ${JSON.stringify(r.S17)}`);
  if (r.empty !== 'Sydney') E(`leere Suche markiert etwas: ${r.empty}`);
  // APD-63 C2 (seit 4.29.0): Suche ohne Akzente – ‚Zurich‘ findet ‚Zürich‘ und umgekehrt, markiert wird das Wort, wie es dasteht
  const A = (nr, t) => E(`ohne Akzente ${nr}: ${t}`);
  if (!r.A1[0] || r.A1[1] !== 'Ankunft in <mark>Zürich</mark>') A('APD-63/A-1', `‚zurich‘ findet ‚Zürich‘ nicht ganz (${r.A1})`);
  if (!r.A2[0] || !r.A2[1] || r.A2[2] !== '<mark>ZURICH</mark>') A('APD-63/A-2', `‚Zürich‘ findet ‚Zurich‘/‚ZÜRICH‘ nicht (${r.A2})`);
  if (!r.A3[0] || r.A3[1] !== '<mark>Café</mark> <mark>Crème</mark>') A('APD-63/A-3', `‚Sao Paulo‘ bzw. ‚cafe creme‘ (${r.A3})`);
  if (!r.A4[0] || r.A4[1] || r.A4[2] !== 'in <mark>São Paulo</mark>') A('APD-63/A-4', `„Sao Paulo“ als genaue Folge (${r.A4})`);
  if (!/^Sehr​<mark>lange​Grüße<\/mark>$/.test(r.A6)) A('APD-63/A-6', `Umbruchstellen und Akzent: ${JSON.stringify(r.A6)}`);
  if (r.A7[0] !== 'Sonne <mark>☀️</mark> und A <mark>&amp;</mark> <mark>B</mark>' || !r.A7[1]) A('APD-63/A-7', `Emoji und Sonderzeichen: ${r.A7}`);
  if (r.A7b !== '<mark>Zu\u0308rich</mark>') A('APD-63/A-7', `Akzent als eigenes Zeichen: ${JSON.stringify(r.A7b)}`);
  if (r.A8[0] || r.A8[1] || !r.A8[2]) A('APD-63/A-8', `ß und ø sind eigene Buchstaben (${r.A8})`);
  // APD-122/S-7 (seit 4.55.0, Designmodell 15.2 ‚Smileys (Emoji)‘): ‚👍‘ findet ‚👍🏽‘ und markiert das ganze Zeichen, ‚👍🏽‘ nur ‚👍🏽‘, ‚☕‘ = ‚☕️‘
  const S = (t) => E(`Smileys APD-122/S-7: ${t}`);
  if (!r.E1[0] || r.E1[1] !== '<mark>👍🏽</mark> gut' || r.E1[2] !== 'Daumen<mark>👍🏿</mark>') S(`‚👍‘ markiert den Hautton nicht mit (${r.E1.slice(1, 3)})`);
  if (r.E1[3] !== 'Familie <mark>👨‍👩‍👧</mark> da') S(`Folge mit Verbinder nicht ganz markiert (${r.E1[3]})`);
  if (r.E2[0] || !r.E2[1] || r.E2[2] !== '<mark>👍🏽</mark> und 👍') S(`‚👍🏽‘ findet bzw. markiert ‚👍‘ (${r.E2})`);
  if (!r.E3[0] || !r.E3[1] || r.E3[2] !== '<mark>☕️</mark> früh' || r.E3[3] !== '<mark>☕</mark> früh') S(`‚☕‘ und ‚☕️‘ nicht gleich (${r.E3})`);
  if (r.E4[0] !== '😀<mark>😡</mark> Text' || r.E4[1] !== '<mark>😀</mark> gut <mark>😀</mark>') S(`mehrere Smileys (${r.E4})`);
  return errors;
}

// R-1.6 Messmodus (seit 4.26.0, APD-27, Testfall-Liste notes/APD-27 Testfall-Liste.md F1–F12): Start und Ende im Mehr-Menü der Seitenleiste
// (seit 4.40.0, APD-77: ‚Messung starten‘ erst nach langem Drücken auf die graue Versionszeile, bis zum Neuladen),
// eine Zeile je Bild nur bei Änderung, Ereignisse, keine Texte, Grenze, Datei, neu laden verwirft. menu: öffnet das Mehr-Menü;
// search: öffnet die Suche und gibt den Selektor des Suchfelds zurück; secret: Texte, die nie in der Datei stehen dürfen.
export async function checkMessung(p, { menu, search, secret = [], where = '' } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-1.6 ${t}`);
  const item = () => p.locator('.menu .mi', { hasText: 'Messung' }).first();
  const label = async () => { await menu(); await wait(p, 200); const t = await item().evaluate(e => e.textContent.trim() + ' | ' + (e.nextElementSibling?.classList.contains('sub') ? e.nextElementSibling.textContent.trim() : '')).catch(() => ''); return t; };
  const close = async () => { await p.evaluate(() => document.querySelector('.layer')?.click()); await wait(p, 200); if (await p.locator('.menu').count()) await p.keyboard.press('Escape'); await wait(p, 150); };
  const rows = () => p.evaluate(() => AD.measurement?.zeilen.length ?? 0);
  // F1: aus – nichts läuft
  if (await p.evaluate(() => AD.measurement !== null)) E('Messung läuft, ohne gestartet zu sein');
  const bar = () => p.evaluate(() => [...document.querySelectorAll('#bar, .side-head, .ad-searchfield')].filter(e => e.getClientRects().length).map(e => Math.round(e.getBoundingClientRect().top)).join(','));
  const vorher = await bar();
  // APD-77 (seit 4.40.0, Testfall-Liste notes/APD-77 Testfall-Liste.md F-1 bis F-6, F-8, F-9): ‚Messung starten‘ ist versteckt, bis langes
  // Drücken auf die graue Versionszeile ihn freischaltet – das Menü bleibt offen; kurz tippen bzw. dabei wegziehen schaltet nicht frei.
  if (await p.evaluate(() => AD.measureAllowed)) E('F-1: Messmodus ist schon freigeschaltet, ohne dass jemand lange gedrückt hat');
  await menu(); await wait(p, 200);
  const menue = () => p.evaluate(() => { const m = document.querySelector('.menu'); if (!m) return null; const r = m.getBoundingClientRect();
    return { mess: [...m.querySelectorAll('.mi')].some(e => /Messung/.test(e.textContent)), doppelt: [...m.querySelectorAll('.sep, .line')].some(e => /\b(sep|line)\b/.test(e.nextElementSibling?.className || '') || !e.nextElementSibling),
      ganz: r.top >= -1 && r.left >= -1 && r.bottom <= innerHeight + 1 && r.right <= innerWidth + 1 }; });
  const druecke = async (ms, weg = 0) => { const b = await p.locator('.menu .note.halten').first().boundingBox(); const x = b.x + b.width / 2, y = b.y + b.height / 2;
    await p.mouse.move(x, y); await p.mouse.down(); await wait(p, 150); if (weg) await p.mouse.move(x + weg, y, { steps: 4 }); await wait(p, Math.max(0, ms - 150)); await p.mouse.up(); await wait(p, 300); };
  const m0 = await menue();
  if (!m0) { E('F-1: Mehr-Menü öffnet sich nicht'); return errors; }
  if (m0.mess) E('F-1: Mehr-Menü zeigt ‚Messung …‘, ohne dass die Versionszeile lange gedrückt wurde');
  if (m0.doppelt) E('F-1: Mehr-Menü mit doppeltem Abstand bzw. Strich (oder Strich am Ende) an der Stelle der Messung');
  if (!await p.locator('.menu .note.halten').count()) { E('F-1: graue Versionszeile reagiert nicht auf langes Drücken ({ note, halten })'); await close(); return errors; }
  // F-9: langes Drücken wählt keinen Text aus und zeigt kein Safari-Menü
  const css = await p.evaluate(() => { const s = getComputedStyle(document.querySelector('.menu .note.halten')); return { sel: s.userSelect || s.webkitUserSelect, callout: s.webkitTouchCallout ?? 'none' }; });
  if (css.sel !== 'none' || css.callout !== 'none') E(`F-9: Versionszeile lässt Textauswahl bzw. Safari-Menü zu (user-select ${css.sel}, touch-callout ${css.callout})`);
  await druecke(100);
  let m = await menue();
  if (!m) { E('F-2: kurzes Tippen auf die Versionszeile schließt das Menü'); await menu(); await wait(p, 200); }
  else if (m.mess) E('F-2: kurzes Tippen auf die Versionszeile schaltet den Messmodus frei');
  await druecke(900, 20);
  if ((await menue())?.mess) E('F-4: Drücken und dabei 20 px wegziehen schaltet den Messmodus frei (Bewegen bricht langes Drücken ab, R-3.5)');
  await druecke(900);
  m = await menue();
  if (!m) { E('F-3: langes Drücken auf die Versionszeile schließt das Menü'); return errors; }
  if (!m.mess) { E('F-3: nach langem Drücken auf die Versionszeile kein ‚Messung starten‘'); await close(); return errors; }
  if (!m.ganz) E('F-3: Menü nach dem Freischalten nicht ganz sichtbar (R-8.1)');
  if (await p.evaluate(() => getSelection().toString())) E(`F-9: langes Drücken hat Text ausgewählt (‚${await p.evaluate(() => getSelection().toString())}‘)`);
  await close();
  // F2: starten (F-5: nach Schließen und neu Öffnen weiter da)
  const l0 = await label();
  if (!/^Messung starten \| Für Claude: Bewegungen aufzeichnen$/.test(l0)) { E(`Mehr-Menü ohne ‚Messung starten‘ mit grauer Zeile (‚${l0}‘)`); await close(); return errors; }
  if (!await item().locator('svg').count()) E('‚Messung starten‘ ohne Icon (R-4.1)');
  await item().click(); await wait(p, 300);
  if (!await p.evaluate(() => AD.measurement?.an)) { E('‚Messung starten‘ startet keine Messung'); return errors; }
  // F12: die Messung verschiebt nichts
  if (await bar() !== vorher) E(`Leisten stehen nach dem Start anders (${vorher} → ${await bar()})`);
  const l1 = await label();
  if (!/^Messung beenden und teilen \| läuft · \d+:\d\d · [\d.]+ Zeilen$/.test(l1)) E(`Mehr-Menü während der Messung nicht ‚Messung beenden und teilen · läuft · m:ss · N Zeilen‘ (‚${l1}‘)`);
  await close();
  // F6: Ruhe – keine neuen Zeilen
  const r0 = await rows(); await wait(p, 600);
  if (await rows() !== r0) E(`in Ruhe entstehen neue Zeilen (${r0} → ${await rows()})`);
  // F3/F9: Suche öffnen, ‚Rom‘ tippen, rollen
  const input = await search();
  for (const k of 'Rom') { await p.keyboard.type(k); await wait(p, 40); }
  await wait(p, 300);
  await rolle(p, { um: 40 }); await wait(p, 300);
  // F5: drehen
  const vp = p.viewportSize(); await p.setViewportSize({ width: vp.height, height: vp.width }); await wait(p, 400);
  await p.setViewportSize(vp); await wait(p, 400);
  const z = await p.evaluate(() => AD.measurement.zeilen);
  for (const [re, was] of [[/! start$/, 'Start'], [new RegExp(`! focus ${input.replace('#', '')}$`), 'Fokus auf das Suchfeld'], [/! eingabe 1$/, 'Eingabe (Länge 1)'], [/! eingabe 3$/, 'Eingabe (Länge 3)'],
    [/! tippen /, 'Tippen'], [/! resize$/, 'Größenänderung'], [/ quer( |$)/, 'Lage quer'], [/! neuaufbau /, 'Neuaufbau'],
    // APD-188/T-2 (seit 5.21.0): beim Öffnen die Lage von Menü, Schaltfläche und Leiste (links/oben/rechts/unten)
    [/! menü (-?[\d.]+\/){3}-?[\d.]+ an \S+ (-?[\d.]+\/){3}-?[\d.]+ leiste (-?[\d.]+\/){3}-?[\d.]+$/, 'die Lage des Menüs (APD-188/T-2)']])
    if (!z.some(x => re.test(x))) E(`Datei ohne Zeile für ${was}`);
  const kopf = z[1].split(/\s+/);
  for (const k of ['t', 'sy', 'inh', 'sh', 'ih', 'vh', 'vt', 'vvtop', 'fokus', 'lage']) if (!kopf.includes(k)) E(`Spalte ‚${k}‘ fehlt (${z[1]})`);
  const daten = z.slice(2).filter(x => !x.startsWith('#'));
  if (daten.some(x => x.split('!')[0].trim().split(/\s+/).length !== kopf.length)) E('Zeilen haben nicht so viele Werte wie Spalten');
  // F4: Werte stimmen mit der Seite überein (letzte Zeile ohne Ereignis ↔ jetzt)
  await p.evaluate(() => AD.measureLine('probe'));
  const probe = await p.evaluate(() => ({ z: AD.measurement.zeilen.at(-1).split(/\s+/), sy: Math.round(scrollY), ih: innerHeight, vh: Math.round(visualViewport?.height ?? innerHeight),
    inh: document.querySelector('#app > .rolle') ? String(Math.round(document.querySelector('#app > .rolle').scrollTop)) : '-' }));
  if (+probe.z[kopf.indexOf('sy')] !== probe.sy || +probe.z[kopf.indexOf('ih')] !== probe.ih || +probe.z[kopf.indexOf('vh')] !== probe.vh || probe.z[kopf.indexOf('inh')] !== probe.inh)
    E(`Werte der Zeile passen nicht zur Seite (${probe.z.join(' ')} – scrollY ${probe.sy}, Rollbereich ${probe.inh}, innerHeight ${probe.ih}, vv ${probe.vh})`);
  // APD-28/F-17 (seit 4.27.0, APD-28): Spalte inh zeigt den Rollstand des Inhalts – nach dem Rollen um 40 px nicht 0
  if (probe.inh !== '-' && +probe.inh <= 0) E(`Spalte inh zeigt den Rollstand des Inhalts nicht (${probe.inh} nach dem Rollen)`);
  // F7: Grenze 5 Minuten – endet von selbst, Menü zeigt ‚beendet‘
  await p.evaluate(() => { AD.measurement.start -= AD.MEASURE_MAX_MS + 1000; AD.measureLine('grenze'); });
  if (await p.evaluate(() => AD.measurement.an)) E('Messung endet nach 5 Minuten nicht von selbst');
  if (!/Grenze erreicht/.test(await p.evaluate(() => AD.measurement.zeilen.at(-1)))) E('Ende der Messung ohne Zeile ‚Grenze erreicht‘');
  const l2 = await label();
  if (!/^Messung beenden und teilen \| beendet · /.test(l2)) E(`Mehr-Menü nach der Grenze nicht ‚beendet‘ (‚${l2}‘)`);
  await close();
  // F-8 (APD-77): eine Messung, die noch nicht geteilt ist, steht auch ohne Freischaltung da
  await p.evaluate(() => { AD.measureAllowed = false; });
  const l3 = await label();
  if (!/^Messung beenden und teilen \| beendet · /.test(l3)) E(`F-8: ohne Freischaltung fehlt ‚Messung beenden und teilen‘ einer noch nicht geteilten Messung (‚${l3}‘)`);
  await p.evaluate(() => { AD.measureAllowed = true; });
  // F8/F9: beenden und teilen – Datei messung-JJJJ-MM-TT-hhmm.txt (geladen, wo es kein Teilen-Menü gibt)
  await p.evaluate(() => { window.__mess = []; const orig = AD.shareFiles; AD.shareFiles = files => { window.__mess.push(...files); return orig(files); }; });
  const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 5000 }).catch(() => null), item().click()]);
  await wait(p, 300);
  const f = (await p.evaluate(() => window.__mess.map(x => ({ name: x.name, content: x.content }))))[0];
  if (!dl || !f) E('‚Messung beenden und teilen‘ liefert keine Datei');
  else {
    if (!/^messung-\d{4}-\d\d-\d\d-\d{4}\.txt$/.test(f.name)) E(`Dateiname ‚${f.name}‘ nicht ‚messung-JJJJ-MM-TT-hhmm.txt‘`);
    if (!/^# Messung · .+ \d+\.\d+\.\d+ · AppDesign \d+\.\d+\.\d+ · .+ · (Home-Bildschirm|Safari) · \d+×\d+ @[\d.]+ · Ränder [\d.]+\/[\d.]+\/[\d.]+\/[\d.]+ · (hell|dunkel) · \d{4}-/.test(f.content)) E(`Kopf der Datei unvollständig (seit 4.29.0 mit ‚Ränder o/u/l/r‘, 3 APD-63/S-8): ${f.content.split('\n')[0]}`);
    for (const s of ['Rom', ...secret]) if (f.content.includes(s)) E(`Datei enthält den Text ‚${s}‘ (Datenschutz: nur Längen und ids)`);
  }
  if (await p.evaluate(() => AD.measurement !== null)) E('nach dem Teilen ist die Messung nicht abgeschlossen');
  // APD-149/T-7 (seit 5.15.0, APD-149/J-13): ‚Messung beenden und teilen‘ mit offenem Teilen-Menü (nachgebildet: offen, bis die Prüfung es beendet) – eine
  // laufende Aktion auf dem Stapel; die Schaltfläche, die das Menü geöffnet hat, bleibt getönt bis zum Ende, danach ist sie frei. Rot gegen 5.14.0.
  await menu(); await wait(p, 200); await item().click(); await wait(p, 200);   // neue Messung
  await p.evaluate(() => { window.__t7 = null; window.__t7alt = [navigator.canShare, navigator.share]; navigator.canShare = () => true; navigator.share = () => new Promise(res => { window.__t7 = res; }); });
  await menu(); await wait(p, 200);
  const quelle = await p.evaluate(() => { const a = document.querySelector('[aria-haspopup="menu"][aria-expanded="true"]'); return a?.id ? '#' + a.id : null; });
  await item().click(); await wait(p, 300);
  const t7 = () => p.evaluate(q => ({ teilen: !!window.__t7, on: !!document.querySelector(q)?.classList.contains('on'), stack: AD.presentation.stack.map(h => h.kind).join(' › '),
    menu: !!document.querySelector('.menu:not(.zu-geist)') }), quelle || 'nichts');
  const w7 = await t7();
  if (!quelle) E('APD-149/T-7 die Schaltfläche des Mehr-Menüs hat keine id');
  else if (!w7.teilen || !w7.on || w7.stack !== 'activity' || w7.menu) E(`APD-149/T-7 ‚Messung beenden und teilen‘: während des Teilen-Menüs ist ${quelle} nicht getönt bzw. keine laufende Aktion auf dem Stapel (${JSON.stringify(w7)})`);
  await p.evaluate(() => window.__t7?.()); await wait(p, 300);
  const n7 = await t7();
  if (n7.on || n7.stack) E(`APD-149/T-7 nach dem Teilen ist ${quelle} nicht frei (${JSON.stringify(n7)})`);
  await p.evaluate(() => { [navigator.canShare, navigator.share] = window.__t7alt; });
  // F11: neu laden verwirft eine laufende Messung
  await menu(); await wait(p, 200); await item().click(); await wait(p, 200);
  await p.reload(); await wait(p, 400);
  if (await p.evaluate(() => AD.measurement !== null)) E('nach dem Neuladen läuft noch eine Messung');
  // F-6 (APD-77): neu laden versteckt ‚Messung starten‘ wieder
  await menu(); await wait(p, 200);
  if ((await menue())?.mess) E('F-6: nach dem Neuladen steht ‚Messung starten‘ noch im Mehr-Menü');
  await close();
  await rolle(p, 0);
  return errors;
}

// R-2.3 Suche nach oben (seit 4.27.0, APD-29, APD-28/F-3/F-4): Suche öffnen (seit 4.43.0 ‚Suchen‘ im Mehr-Menü) rollt den Inhalt ganz nach oben; ⓧ leert die
// Suche, rollt ganz nach oben und lässt den Fokus im Feld. Kopf- und Suchzeile bewegen sich dabei nicht, das Fenster rollt nie.
// term: ein Begriff, der weit unten steht (der Treffer rollt den Inhalt nach unten).
export async function checkSearchTop(p, { term, open = '#mainMore', close = '#sclose', input = '#search', clear = '#sclear', bar = '#bar', where = '' } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-2.3 ${t}`);
  const lage = () => p.evaluate(([bar, input, R]) => { const r = eval(R), b = document.querySelector(bar)?.getBoundingClientRect();
    return { y: Math.round(r.y), fenster: Math.round(scrollY), bar: b ? Math.round(b.top) : null, fokus: document.activeElement === document.querySelector(input),
      wert: document.querySelector(input)?.value ?? null }; }, [bar, input, ROLL]);
  if (await p.locator(input).count()) { await p.click(close); await wait(p); }   // Suche zu
  await rolle(p, '50%'); await wait(p, 300);
  const vor = await lage();
  if (vor.y < 50) { E(`Vorbereitung: Inhalt lässt sich nicht in die Mitte rollen (${vor.y} px)`); return errors; }
  await sucheAuf(p, open); await wait(p, 400);
  const auf = await lage();
  if (auf.y !== 0) E(`Suche öffnen rollt den Inhalt nicht ganz nach oben (${auf.y} px statt 0, APD-29)`);
  if (!auf.fokus) E('nach dem Öffnen der Suche liegt der Fokus nicht im Suchfeld');
  if (auf.bar !== vor.bar) E(`Kopfzeile bewegt sich beim Öffnen der Suche (${vor.bar} → ${auf.bar} px)`);
  for (const k of term) { await p.keyboard.type(k); await wait(p, 30); }
  await wait(p, 900);
  const treffer = await lage();
  if (treffer.y < 1) E(`Vorbereitung: der Treffer ‚${term}‘ rollt den Inhalt nicht (er muss weit unten stehen)`);
  // ⓧ wie am Gerät antippen (Mitte der Schaltfläche); Playwright meldete im Rahmen quer mit Tastatur ‚outside of the viewport‘
  const x = await p.locator(clear).boundingBox();
  if (!x) { E('ⓧ fehlt bei gefüllter Suche'); return errors; }
  await p.mouse.click(x.x + x.width / 2, x.y + x.height / 2); await wait(p, 400);
  const zu = await lage();
  if (zu.wert !== '') E(`ⓧ leert die Suche nicht (‚${zu.wert}‘)`);
  if (zu.y !== 0) E(`ⓧ rollt den Inhalt nicht ganz nach oben (${zu.y} px statt 0, APD-29)`);
  if (!zu.fokus) E('nach ⓧ liegt der Fokus nicht mehr im Suchfeld');
  if (zu.bar !== vor.bar) E(`Kopfzeile bewegt sich bei ⓧ (${vor.bar} → ${zu.bar} px)`);
  if ([vor, auf, treffer, zu].some(l => l.fenster)) E(`die Seite rollt (scrollY ${[vor, auf, treffer, zu].map(l => l.fenster).join(' → ')}) – nur der Inhalt darf rollen (R-2.1)`);
  await p.click(close); await wait(p);
  return errors;
}

// R-3.2 Nach oben / Ans Ende (seit 4.27.0, APD-28, APD-28/F-12): die Kapsel (.ad-scrollview-buttons) ist nur da, wenn es im Inhalt etwas zu rollen gibt;
// ‚Ans Ende‘ rollt den Inhalt ganz nach unten, ‚Nach oben‘ ganz nach oben – das Fenster rollt nie. Bei offener Tastatur (sichtbarer
// Bereich niedriger, Safari nachgebildet) stehen Rahmen und Kapsel über ihr (B1). kurz(): macht den Inhalt so kurz, dass er auf
// den Bildschirm passt (z. B. Suche ohne Treffer), danach muss die Kapsel weg sein.
// Seit 4.27.1 (APD-33, Testfall-Liste APD-33/H-1 bis APD-33/H-5): die Kapsel überdeckt nie Kopf- oder Suchzeile – sie steht ganz im Rollbereich mit
// 16 px Abstand oben und unten, sonst ist sie ausgeblendet; die Schaltflächen der Leisten bleiben frei antippbar; nach dem Schließen
// der Tastatur ist sie wieder da. sichtbar: Höhe des sichtbaren Bereichs bei offener Tastatur (gemessen APD-27: iPhone hoch 409,
// quer 126 px; ohne Angabe innerHeight − 300); suche: Mehr-Schaltfläche mit ‚Suchen‘ (seit 4.43.0, sucheAuf) – dann auch mit offener Suche gemessen; sucheZu beendet sie.
// Seit 4.30.0 (APD-37 B+C, Testfall-Liste notes/APD-37 Testfall-Liste.md): die Kapsel zeigt nur die Pfeile, die etwas bewirken – ganz oben nur
// ‚Ans Ende‘, am Ende nur ‚Nach oben‘, dazwischen beide, näher als eine halbe Höhe des Rollbereichs an einem Ende fehlt dessen Pfeil;
// ihr unterer Rand bleibt (APD-37/F-3). Dazu der Schnellroll-Griff (checkGriff, ab drei Höhen des Rollbereichs), bei offener Tastatur und
// offenem Fenster weder Kapsel noch Griff (APD-37/F-6, APD-37/F-9), beim Drucken ausgeblendet (APD-37/F-13). fenster: öffnet ein Fenster (danach wird es
// mit Escape geschlossen); griff: false prüft nur die Kapsel.
export async function checkFab(p, { top = '.ad-scrollview-buttons button:first-child', end = '.ad-scrollview-buttons button:last-child', kurz = null, sichtbar = null, suche = null, sucheZu = '#sclose', fenster = null, griff = true, where = '' } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-3.2 ${t}`);
  const sicht = () => p.evaluate(() => { const f = document.querySelector('.ad-scrollview-buttons'); return !!f && getComputedStyle(f).display !== 'none' && !f.hidden && f.getClientRects().length > 0; });
  const st = await rollstand(p);
  if (st.max <= 1) { E('Vorbereitung: der Inhalt ist zu kurz zum Rollen'); return errors; }
  if (!await sicht()) { E(`Kapsel fehlt, obwohl es ${st.max} px zu rollen gibt`); return errors; }
  // APD-37/F-3: Pfeile je Rollstand; nah = halbe Höhe des Rollbereichs, ende = Rollweg ohne den Platz unter dem Inhalt
  const pfeile = () => p.evaluate(([R, top, end]) => { const r = eval(R), f = document.querySelector('.ad-scrollview-buttons'), z = s => { const b = document.querySelector(s); return !!b && !b.hidden && b.getClientRects().length > 0; };
    const platz = parseFloat(r.el?.style.getPropertyValue('--platz')) || 0;
    return { oben: z(top), unten: z(end), y: Math.round(r.y), nah: Math.round(r.h / 2), ende: Math.round(r.max - platz), boden: Math.round(f.getBoundingClientRect().bottom), kapsel: getComputedStyle(f).display !== 'none' && f.getClientRects().length > 0 }; }, [ROLL, top, end]);
  const soll = s => ({ oben: s.y > s.nah, unten: s.ende - s.y > s.nah });
  let boden = null;
  for (const [wo, y] of [['ganz oben', 0], ['knapp unter dem Anfang', 'nahOben'], ['Mitte', 'mitte'], ['knapp vor dem Ende', 'nahEnde'], ['ganz am Ende', 'ende']]) {
    const a = await pfeile();
    await p.evaluate(([R, y, a]) => { const r = eval(R);
      r.to(y === 'nahOben' ? a.nah / 2 : y === 'mitte' ? a.ende / 2 : y === 'nahEnde' ? a.ende - a.nah / 2 : y === 'ende' ? a.ende : y); }, [ROLL, y, a]);
    await wait(p, 120);
    const s = await pfeile(), w = soll(s);
    if (s.oben !== w.oben || s.unten !== w.unten) E(`${wo} (${s.y} von ${s.ende} px, halbe Höhe ${s.nah}): Pfeile ${[s.oben && '‚Nach oben‘', s.unten && '‚Ans Ende‘'].filter(Boolean).join(' und ') || 'keine'}, soll ${[w.oben && '‚Nach oben‘', w.unten && '‚Ans Ende‘'].filter(Boolean).join(' und ') || 'keine'} (APD-37 B)`);
    if (s.kapsel && boden !== null && Math.abs(s.boden - boden) > 1) E(`${wo}: unterer Rand der Kapsel ${s.boden} px statt ${boden} px – sie steht unten fest (APD-37 B)`);
    if (s.kapsel) boden ??= s.boden;
  }
  const fabH = await p.evaluate(() => { const b = [...document.querySelectorAll('.ad-scrollview-buttons button')].find(x => x.offsetHeight); return b ? 2 * b.offsetHeight + 1 : 97; });
  await rolle(p, 0); await wait(p, 200);
  if (!await p.locator(end).isVisible()) { E('Vorbereitung: ganz oben fehlt ‚Ans Ende‘ (Inhalt zu kurz für die Prüfung)'); return errors; }
  await p.click(end); await wait(p, 300); await rollRuht(p);
  let s = await rollstand(p);
  if (s.rest > 1) E(`‚Ans Ende‘ rollt den Inhalt nicht ganz nach unten (${s.rest} px vor dem Ende)`);
  if (s.fenster) E(`‚Ans Ende‘ rollt die Seite (scrollY ${s.fenster}) statt des Inhalts`);
  await p.click(top); await wait(p, 300); await rollRuht(p);
  s = await rollstand(p);
  if (s.y > 1) E(`‚Nach oben‘ rollt den Inhalt nicht ganz nach oben (${s.y} px)`);
  if (s.fenster) E(`‚Nach oben‘ rollt die Seite (scrollY ${s.fenster}) statt des Inhalts`);
  // B1: Tastatur offen – der sichtbare Bereich wird niedriger; Rahmen und Kapsel enden darüber (APD-33/H-2, APD-33/H-4). APD-33 (APD-33/H-1): die Kapsel
  // schneidet keine Leiste (Kopfzeile mit Suchzeile, feste Zeilen des Rahmens) und passt ganz in den Rollbereich, sonst ist sie weg;
  // jede Schaltfläche der Leisten ist in ihrer Mitte antippbar (nichts liegt darüber).
  const mitTastatur = wann => p.evaluate(async sichtbar => {
    const vv = window.visualViewport; if (!vv) return null;
    const h = Math.round(sichtbar ?? innerHeight - 300), frame = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    Object.defineProperty(vv, 'height', { configurable: true, get: () => h }); vv.dispatchEvent(new Event('resize')); await frame(); await frame();
    const fe = document.querySelector('.ad-scrollview-buttons'), fv = !!fe && !fe.hidden && getComputedStyle(fe).display !== 'none' && fe.getClientRects().length > 0;
    const f = fe?.getBoundingClientRect(), re = document.querySelector('#app > .rolle'), r = re?.getBoundingClientRect();
    const zeig = e => e.getClientRects().length > 0 && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden';
    const leisten = [...new Set([...document.querySelectorAll('.ad-navigationbar, #app > :not(.rolle):not(.ad-scrollview-buttons)')])].filter(zeig);
    const schneidet = fv ? leisten.filter(l => { const b = l.getBoundingClientRect(); return f.top < b.bottom - .5 && f.bottom > b.top + .5 && f.left < b.right - .5 && f.right > b.left + .5; })
      .map(l => `${l.tagName.toLowerCase()}${l.id ? '#' + l.id : l.classList[0] ? '.' + l.classList[0] : ''} ${Math.round(l.getBoundingClientRect().top)}–${Math.round(l.getBoundingClientRect().bottom)}`) : [];
    const verdeckt = leisten.flatMap(l => [...l.querySelectorAll('button')]).filter(b => zeig(b) && b.getBoundingClientRect().width > 0).filter(b => {
      const q = b.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2;
      if (y < 0 || y > h) return false;
      const t = document.elementFromPoint(x, y); return !t || (t !== b && !b.contains(t));
    }).map(b => b.getAttribute('aria-label') || b.id || b.textContent.trim().slice(0, 12));
    const g = document.querySelector('.ad-scrollview-fastscroll'), gv = !!g && !g.hidden && getComputedStyle(g).display !== 'none';
    const out = { h, fv, gv, fab: fv ? { top: Math.round(f.top), bottom: Math.round(f.bottom) } : null, rolle: r ? { top: Math.round(r.top), bottom: Math.round(r.bottom) } : null,
      raum: r ? Math.round(Math.min(r.bottom, h) - r.top) : null, max: re ? Math.round(re.scrollHeight - re.clientHeight) : null, schneidet, verdeckt };
    delete vv.height; vv.dispatchEvent(new Event('resize')); await frame(); await frame();
    return out;
  }, sichtbar).then(kb => {
    if (!kb) return;
    const w = `bei offener Tastatur${wann} (sichtbar ${kb.h} px)`;
    if (kb.rolle && kb.rolle.bottom > kb.h + 1) E(`${w} endet der Inhalt unter ihr (unten ${kb.rolle.bottom} px, B1)`);
    if (kb.fab && kb.fab.bottom > kb.h + 1) E(`${w} liegt die Kapsel unter ihr (unten ${kb.fab.bottom} px, B1)`);
    if (kb.schneidet.length) E(`${w} überdeckt die Kapsel (${kb.fab.top}–${kb.fab.bottom} px) die Leiste ${kb.schneidet.join(', ')} (APD-33)`);
    if (kb.fab && kb.rolle && (kb.fab.top < kb.rolle.top + 16 - 1 || kb.fab.bottom > Math.min(kb.rolle.bottom, kb.h) - 16 + 1))
      E(`${w} passt die Kapsel (${kb.fab.top}–${kb.fab.bottom} px) nicht mit 16 px Abstand in den Inhalt (${kb.rolle.top}–${Math.min(kb.rolle.bottom, kb.h)} px, APD-33)`);
    if (kb.verdeckt.length) E(`${w} sind Schaltflächen der Leisten verdeckt: ${kb.verdeckt.join(', ')} (APD-33)`);
    if (kb.gv) E(`${w} ist der Schnellroll-Griff da – bei offener Tastatur ausgeblendet (7 APD-37/F-6)`);
    if (!kb.fv && kb.max > 1 && kb.raum >= fabH + 32) E(`${w} fehlt die Kapsel, obwohl sie in den Inhalt passt (${kb.raum} px Platz, Kapsel ${fabH} px + 2 × 16)`);
  });
  await mitTastatur('');
  if (!await sicht()) E('nach dem Schließen der Tastatur ist die Kapsel nicht wieder da (APD-33/H-5)');
  if (suche) {
    await sucheAuf(p, suche); await wait(p, 400);
    await mitTastatur(', Suche offen');
    if (!await sicht()) E('nach dem Schließen der Tastatur (Suche offen) ist die Kapsel nicht wieder da (APD-33/H-5)');
    await p.click(sucheZu); await wait(p, 400);
  }
  // APD-37/F-9: offenes Fenster – Kapsel und Griff nicht zu sehen und nicht bedienbar
  if (fenster) {
    await rolle(p, '50%'); await wait(p, 150);
    await fenster(); await wait(p, 500);
    const zu = await p.evaluate(() => ['.ad-scrollview-buttons', '.ad-scrollview-fastscroll'].map(s => document.querySelector(s)).filter(Boolean)
      .filter(e => !e.hidden && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden' && e.getClientRects().length).map(e => e.className.split(' ')[0]));
    if (zu.length) E(`bei offenem Fenster zu sehen: ${zu.join(', ')} (7 APD-37/F-9)`);
    await p.keyboard.press('Escape'); await wait(p, 400);
    if (await p.evaluate(() => !!document.querySelector('dialog[open]'))) { await p.keyboard.press('Escape'); await wait(p, 400); }
  }
  // APD-37/F-13: Drucken
  await p.emulateMedia({ media: 'print' });
  const druck = await p.evaluate(() => ['.ad-scrollview-buttons', '.ad-scrollview-fastscroll'].map(s => document.querySelector(s)).filter(e => e && getComputedStyle(e).display !== 'none').map(e => e.className.split(' ')[0]));
  await p.emulateMedia({ media: 'screen' });
  if (druck.length) E(`beim Drucken zu sehen: ${druck.join(', ')} (7 APD-37/F-13)`);
  if (griff) errors.push(...await checkGriff(p, { where }));
  if (kurz) {
    await kurz(); await wait(p, 400);
    const k = await rollstand(p);
    if (k.max <= 1 && await sicht()) E('Kapsel ist da, obwohl es nichts zu rollen gibt');
    if (k.max > 1) E(`Vorbereitung: kurz() macht den Inhalt nicht kurz genug (${k.max} px zu rollen)`);
    if (await p.evaluate(() => !document.querySelector('.ad-scrollview-fastscroll')?.hidden)) E('Schnellroll-Griff ist da, obwohl es nichts zu rollen gibt (7 APD-37/F-2)');
  }
  return errors;
}

// R-3.2 Schnellroll-Griff (seit 4.30.0, APD-37 C, Testfall-Liste notes/APD-37 Testfall-Liste.md APD-37/F-4, APD-37/F-5, APD-37/F-11, APD-37/F-14 bis APD-37/F-21): erscheint beim
// Rollen, blendet nach 1,5 s Ruhe aus (nur Deckkraft), erst ab drei Höhen des Rollbereichs; Bahn unter Kopf- bzw. Suchzeile bis über
// die Kapsel in voller Höhe, im sicheren Bereich; Ziehen rollt verhältnisgleich, darüber hinaus = Anfang bzw. Ende, der Inhalt rollt
// nicht zusätzlich und nichts darunter wird angetippt; die Blase links daneben zeigt die Marke des Abschnitts oben im Bild (data-marke),
// ganz im Bild; ziehen während ‚Ans Ende‘ weich rollt; Regler für VoiceOver (Pfeiltaste = ein Abschnitt); keine Meldung überdeckt ihn.
// Ruft checkFab auf; zeit: höchstens so viele ms bis ‚Ans Ende‘ ankommt (APD-37/F-11, sehr langer Inhalt).
export async function checkGriff(p, { zeit = 2000, where = '' } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-3.2 Schnellroll-Griff: ${t}`);
  const g = () => p.evaluate(R => {
    const r = eval(R), s = document.querySelector('.ad-scrollview-fastscroll'), gr = s?.querySelector('.ad-scrollview-handle'), bl = s?.querySelector('.ad-scrollview-label'), f = document.querySelector('.ad-scrollview-buttons');
    const box = e => { const b = e.getBoundingClientRect(); return { top: Math.round(b.top), bottom: Math.round(b.bottom), left: Math.round(b.left), right: Math.round(b.right) }; };
    // Kante: Oberkante des Inhalts, bei einer Tabelle mit haftendem Kopf darunter (der Kopf verdeckt die Zeilen dahinter)
    const marken = [...r.el.querySelectorAll('[data-marke]')], tab = marken.find(m => m.closest('table'))?.closest('table'), th = tab?.tHead?.querySelector('th');
    let kante = r.el.getBoundingClientRect().top + 4;
    if (th && getComputedStyle(th).position === 'sticky' && tab.getBoundingClientRect().bottom > kante + th.getBoundingClientRect().height) kante += th.getBoundingClientRect().height;
    const marke = marken.length ? (marken.filter(m => m.getBoundingClientRect().top <= kante).at(-1) || marken[0]).dataset.marke : '';
    const safeR = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--safe-right')) || 0;
    return { da: !!s && !s.hidden && getComputedStyle(s).display !== 'none', sicht: !!gr && !s.hidden && +getComputedStyle(gr).opacity > 0.5 && getComputedStyle(gr).pointerEvents !== 'none',
      lang: r.el.scrollHeight / r.el.clientHeight, y: Math.round(r.y), ende: Math.round(r.max - (parseFloat(r.el.style.getPropertyValue('--platz')) || 0)),
      bahn: s && !s.hidden ? box(s) : null, griff: gr && !s.hidden ? box(gr) : null, blase: bl && getComputedStyle(bl).display !== 'none' ? { ...box(bl), text: bl.textContent, sicht: +getComputedStyle(bl).opacity > 0.5 } : null,
      rolle: box(r.el), kapsel: f && f.getClientRects().length ? box(f) : null, marke, w: innerWidth, ih: innerHeight, safeR,
      rolle_oben: Math.round(r.el.getBoundingClientRect().top), uebergaenge: gr ? [getComputedStyle(gr).transitionProperty, bl ? getComputedStyle(bl).transitionProperty : 'opacity'] : [],
      aria: gr ? { role: gr.getAttribute('role'), label: gr.getAttribute('aria-label'), wert: gr.getAttribute('aria-valuetext') } : null, dialog: !!document.querySelector('dialog[open]'),
      nav: /nav-/.test(document.documentElement.className) };
  }, ROLL);
  // seit 4.59.3: unter Last fehlte der Rollbereich einmal beim ersten Messen (Abbruch mit TypeError) – darauf warten, sonst melden
  { const m = await warteBis(p, R => !!eval(R).el, { was: 'Rollbereich da', max: 5000, arg: ROLL }); if (m) { E(m); return errors; } }
  await rolle(p, 0); await wait(p, 1800);
  let s = await g();
  if (s.sicht) E('ohne Rollen sichtbar (APD-37/F-4)');
  // seit 4.31.0: bis zu 1 s auf das Einblenden warten (Übergang der Deckkraft) – unter voller Last in WebKit war der Griff nach festen
  // 150 ms noch nicht über 0,5 Deckkraft (voller Prüflauf 4.31.0, iPad schmal und quer), einzeln immer
  await rolle(p, 40); await wait(p, 150);
  s = await g();
  for (let i = 0; i < 9 && !s.sicht && s.lang >= 3; i++) { await wait(p, 100); s = await g(); }
  if (s.lang < 3) { if (s.sicht || s.da) E(`bei ${s.lang.toFixed(1)} Höhen Inhalt da – erst ab drei (APD-37/F-18)`); return errors; }
  if (!s.sicht) { E(`erscheint beim Rollen nicht (${s.lang.toFixed(1)} Höhen Inhalt, APD-37/F-4)`); return errors; }
  // APD-37/F-17: Bahn unter Kopf- bzw. Suchzeile, endet über der Kapsel in voller Höhe (zwei Pfeile + 8 px), im sicheren Bereich
  if (s.bahn.top < s.rolle_oben) E(`Bahn beginnt bei ${s.bahn.top} px über dem Inhalt (${s.rolle_oben} px) – unter Kopf- bzw. Suchzeile (APD-37/F-17)`);
  if (s.kapsel && s.bahn.bottom > s.kapsel.bottom - 104 + 1) E(`Bahn endet bei ${s.bahn.bottom} px, soll über der Kapsel in voller Höhe (${s.kapsel.bottom - 104} px, APD-37/F-17)`);
  if (s.griff.right > s.w - s.safeR + 0.5) E(`Griff rechts ${s.griff.right} px über dem sicheren Rand (${s.w - s.safeR} px, APD-37/F-17)`);
  if (s.uebergaenge.some(t => t.split(',').some(x => !['opacity', 'all'].includes(x.trim()) && x.trim() !== 'none'))) E(`Ein- und Ausblenden nicht nur über die Deckkraft (${s.uebergaenge.join(' / ')}, APD-37/F-21)`);
  if (s.aria?.role !== 'slider' || s.aria?.label !== 'Schnell rollen') E(`VoiceOver: Rolle ${s.aria?.role}, Name ${s.aria?.label} – soll Regler ‚Schnell rollen‘ (APD-37/F-15)`);
  await wait(p, 1800);
  s = await g();
  if (s.sicht) E('blendet nach 1,5 s Ruhe nicht aus (APD-37/F-4)');
  // Ziehen: Mitte, darüber hinaus (Ende, Anfang); Blase; kein Antippen, keine Geste
  // seit 4.31.0: Griff und Blase blenden über die Deckkraft ein – bis zu 1 s darauf warten (unter voller Last in WebKit nach festen
  // 150 bzw. 200 ms noch nicht über 0,5; voller Prüflauf 4.31.0, iPad schmal)
  const bis = async ok => { let z = await g(); for (let i = 0; i < 9 && !ok(z); i++) { await wait(p, 100); z = await g(); } return z; };
  await rolle(p, 80); await wait(p, 150);
  s = await bis(z => z.sicht);
  const x = (s.griff.left + s.griff.right) / 2, h = s.bahn.bottom - s.bahn.top;
  await p.mouse.move(x, (s.griff.top + s.griff.bottom) / 2); await p.mouse.down();
  await p.mouse.move(x, s.bahn.top + h / 2, { steps: 6 }); await wait(p, 200);
  let z = await bis(z => !z.marke || (z.blase?.sicht && z.blase.text === z.marke));   // seit 4.37.0: unter Last kommt der Text der Blase etwas später
  if (Math.abs(z.y - z.ende / 2) > z.ende * 0.08) E(`in die Mitte gezogen: ${z.y} px statt etwa ${Math.round(z.ende / 2)} px`);
  if (z.marke && (!z.blase?.sicht || z.blase.text !== z.marke)) E(`Blase beim Ziehen ${z.blase?.sicht ? `‚${z.blase.text}‘` : 'nicht zu sehen'}, soll ‚${z.marke}‘ (APD-37/F-19)`);
  if (!z.marke && z.blase?.sicht) E('Blase ohne Marken (APD-37/F-19)');
  if (z.blase?.sicht && (z.blase.right > z.griff.left + 1 || z.blase.left < 0 || z.blase.top < 0 || z.blase.bottom > z.ih)) E(`Blase nicht links neben dem Griff bzw. abgeschnitten (${JSON.stringify(z.blase)}, APD-37/F-19)`);
  if (!z.sicht) E('beim Ziehen ausgeblendet (APD-37/F-4)');
  await p.mouse.move(x, s.bahn.bottom + 200, { steps: 6 }); await wait(p, 150);
  z = await g();
  if (Math.abs(z.y - z.ende) > 2) E(`über das Ende der Bahn gezogen: ${z.y} px statt Ende ${z.ende} px (APD-37/F-16)`);
  await p.mouse.move(x, s.bahn.top - 200, { steps: 6 }); await wait(p, 150);
  z = await g();
  if (z.y > 1) E(`über den Anfang der Bahn gezogen: ${z.y} px statt 0 (APD-37/F-16)`);
  if (z.nav) E('Ziehen am Griff löst eine Wischgeste aus (APD-37/F-20)');
  await p.mouse.up(); await wait(p, 400);
  z = await g();
  if (z.dialog) E('nach dem Ziehen ist ein Fenster offen – darunter wurde angetippt (APD-37/F-20)');
  if (z.y > 1) E(`nach dem Loslassen weitergerollt (${z.y} px, APD-37/F-20)`);
  // APD-37/F-5: greifen, während ‚Ans Ende‘ weich rollt – das Rollen endet, der Griff folgt dem Finger. Der Griff wandert dabei schnell
  // (WebKit: über 2000 px in 60 ms); mit Playwright (bewegen, dann drücken) trifft der Druck ihn nicht sicher – deshalb greifen und
  // ziehen die Zeigerereignisse in der Seite, im selben Augenblick, in dem seine Lage gemessen wird.
  await rolle(p, 0); await wait(p, 200);
  const f5 = await p.evaluate(async R => {
    const r = eval(R), gr = document.querySelector('.ad-scrollview-fastscroll .ad-scrollview-handle'), w = ms => new Promise(x => setTimeout(x, ms));
    document.querySelector('.ad-scrollview-buttons button:last-of-type').click(); await w(60);
    const b = gr.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2, bahn = document.querySelector('.ad-scrollview-fastscroll').getBoundingClientRect();
    const ev = (t, cy) => gr.dispatchEvent(new PointerEvent(t, { pointerId: 7, isPrimary: true, pointerType: 'touch', clientX: x, clientY: cy, bubbles: true, cancelable: true }));
    ev('pointerdown', y);
    const zieht = document.querySelector('.ad-scrollview-fastscroll').classList.contains('dragging');
    const ziel = bahn.top + (bahn.height - b.height) / 4 + b.height / 2;
    for (let i = 1; i <= 4; i++) { ev('pointermove', y + (ziel - y) * i / 4); await w(16); }
    await w(500);
    const yy = r.y; ev('pointerup', ziel); await w(100);
    return { zieht, y: Math.round(yy), ende: Math.round(r.max - (parseFloat(r.el.style.getPropertyValue('--platz')) || 0)) };
  }, ROLL);
  if (!f5.zieht) E('während ‚Ans Ende‘ lässt sich der Griff nicht greifen (APD-37/F-5)');
  else if (Math.abs(f5.y - f5.ende / 4) > f5.ende * 0.1) E(`während ‚Ans Ende‘ gezogen: ${f5.y} px statt etwa ${Math.round(f5.ende / 4)} px – das weiche Rollen läuft weiter (APD-37/F-5)`);
  await p.evaluate(() => AD.scrollview.stop()); await wait(p, 300);
  // APD-37/F-11: ‚Ans Ende‘ kommt schnell an
  await rolle(p, 0); await wait(p, 200);
  // gezählt ab dem Klick, nicht ab dem Aufsetzen des Fingers (seit 5.24.0 liegt er in Chromium 130 ms auf)
  await p.evaluate(() => { window.__ansEnde = 0; addEventListener('click', () => { window.__ansEnde = Date.now(); }, { capture: true, once: true }); });
  await p.click('.ad-scrollview-buttons button:last-of-type');
  const t1 = await p.evaluate(() => window.__ansEnde) || Date.now();
  let an = false;
  for (let i = 0; i < 40 && !an; i++) { await wait(p, 100); const a = await g(); an = Math.abs(a.ende - a.y) <= 2; }
  if (!an || Date.now() - t1 > zeit + 300) E(`‚Ans Ende‘ braucht ${Date.now() - t1} ms (höchstens ${zeit}, APD-37/F-11)`);
  // APD-37/F-15: Pfeiltaste springt einen Abschnitt (VoiceOver: Wischen nach oben/unten)
  await rolle(p, 0); await wait(p, 150);
  const sprung = await p.evaluate(R => { const r = eval(R), gr = document.querySelector('.ad-scrollview-fastscroll .ad-scrollview-handle'), m = [...r.el.querySelectorAll('[data-marke]')];
    if (m.length < 3) return null;
    gr.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
    gr.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
    const tab = m[2].closest('table'), th = tab?.tHead?.querySelector('th');
    const top = r.el.getBoundingClientRect().top + (th && getComputedStyle(th).position === 'sticky' ? th.getBoundingClientRect().height : 0);
    return { soll: m[2].dataset.marke, ab: Math.round(m[2].getBoundingClientRect().top - top) }; }, ROLL);
  if (sprung && Math.abs(sprung.ab) > 2) E(`zweimal Pfeil nach unten: ‚${sprung.soll}‘ steht ${sprung.ab} px unter dem Rand statt oben (APD-37/F-15)`);
  // APD-37/F-14: eine Meldung überdeckt Griff und Kapsel nicht
  await rolle(p, '50%'); await wait(p, 150);
  const meldung = await p.evaluate(async () => {
    // seit 5.20.0 (APD-136 Paket 4): offline und wieder online wie von Safari gemeldet – es steht ‚Wieder online‘
    dispatchEvent(new Event('offline')); dispatchEvent(new Event('online')); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    const t = document.querySelector('.ad-pathmonitor-toast')?.getBoundingClientRect(), teile = ['.ad-scrollview-buttons', '.ad-scrollview-fastscroll .ad-scrollview-handle'].map(s => document.querySelector(s)).filter(e => e && e.getClientRects().length);
    const ueber = t ? teile.filter(e => { const b = e.getBoundingClientRect(); return t.left < b.right && t.right > b.left && t.top < b.bottom && t.bottom > b.top; }).map(e => e.className.split(' ')[0]) : [];
    document.querySelector('.ad-pathmonitor-toast')?.click();
    return ueber;
  });
  if (meldung?.length) E(`die Meldung überdeckt ${meldung.join(', ')} (APD-37/F-14)`);
  await rolle(p, 0); await wait(p, 200);
  return errors;
}

// R-4.5 (seit 4.28.0, APD-35, Testfall-Liste notes/APD-26 APD-31 APD-34 Testfall-Liste.md Abschnitt 10): ein Feld mit Fokus im Inhalt (Rollbereich)
// steht bei offener Tastatur ganz sichtbar, die Unterkante mindestens 16 px über der Tastatur (APD-34/F-1, APD-34/F-2, APD-34/F-6) – reicht der Platz
// dafür nicht, direkt unter Kopf- bzw. Suchzeile (APD-34/F-1a); Kopfzeile fest
// (R-2.1); ist es schon sichtbar, rollt nichts (APD-34/F-3); nach dem Schließen der Tastatur bleibt es sichtbar und die Seite rollt nie
// (APD-34/F-4). Braucht das Safari-Modell (tests/safari.mjs, safariModell vorher): Safari verschiebt beim Antippen eines Felds unter der
// Tastatur den sichtbaren Bereich, das Feld bleibt im Rahmen stehen – bis 4.27.1 unter der Tastatur (Messung iPhone quer).
// vorher: bringt das Feld an seinen Platz (z. B. Inhalt ans Ende rollen), wie am Gerät vor dem Antippen.
// Seit 5.0.0 (APD-151/M-20): ein Feld in einem Fenster misst gegen den Inhalt des Fensters (.dlg-body) statt gegen den Inhalt der Seite.
export async function checkFieldVisible(p, { field, vorher = null, where = '' } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-4.5 ${t}`);
  if (!await p.evaluate(() => !!window.__safari)) { E('Vorbereitung: Safari-Modell fehlt (safariModell)'); return errors; }
  if (vorher) { await vorher(); await wait(p, 400); }
  // Bildschirm = Lage im Fenster minus offsetTop (Safari misst gegen den sichtbaren Bereich, Chromium gegen das Fenster)
  const lage = () => p.evaluate(({ field, R, RI }) => {
    const vv = visualViewport, o = vv.offsetTop, fe = document.querySelector(field), f = fe?.getBoundingClientRect(), db = fe?.closest('dialog .dlg-body');
    const re = (db || document.querySelector('#app > .rolle'))?.getBoundingClientRect(), k = document.querySelector('.ad-navigationbar')?.getBoundingClientRect();
    const m = x => x == null ? null : Math.round(x - o);
    return { oben: m(f?.top), unten: m(f?.bottom), rolle: m(re?.top), kopf: m(k?.top), kb: Math.round(vv.height), y: Math.round(db ? db.scrollTop : eval(R).y), fenster: Math.round(scrollY),
      fokus: document.activeElement === fe, ring: fe ? eval(RI)(fe) : 0 };
  }, { field, R: ROLL, RI: RING });
  const vorTastatur = await lage();
  if (vorTastatur.unten == null) { E(`Vorbereitung: ${field} fehlt`); return errors; }
  if (vorTastatur.unten > vorTastatur.kb || vorTastatur.oben < (vorTastatur.rolle ?? 0)) { E(`Vorbereitung: ${field} ist vor dem Antippen nicht sichtbar (${vorTastatur.oben}–${vorTastatur.unten} px)`); return errors; }
  await p.evaluate(sel => document.querySelector(sel).focus({ preventScroll: true }), field);
  await p.evaluate(() => __safari.tastatur(true)); await wait(p, 500);
  let l = await lage();
  const w = `mit Tastatur (sichtbar ${l.kb} px)`;
  // reicht der Platz nicht für 16 px Abstand (iPhone quer mit Suchzeile), steht das Feld unter Kopf- bzw. Suchzeile – seit 4.32.2 (APD-73,
  // P-69/3) mit so viel Abstand, wie Fokus-Umrandung und Schatten brauchen (RING), bis 4.32.1 direkt am Rand (oben abgeschnitten)
  const eng = l.unten - l.oben > l.kb - 16 - (l.rolle ?? 0) - l.ring;
  if (eng && Math.abs(l.oben - (l.rolle ?? 0) - l.ring) > 1)
    E(`APD-34/F-1a ${field} ${w} steht ${l.oben - (l.rolle ?? 0)} px unter Kopf- bzw. Suchzeile statt ${l.ring} px – Fokus-Umrandung und Schatten oben abgeschnitten bzw. Platz verschenkt (Inhalt ab ${l.rolle} px)`);
  else if (!eng && l.unten > l.kb - 16 + 1)
    E(`APD-34/F-1 ${field} ${w} nicht ganz über der Tastatur: ${l.oben}–${l.unten} px, Inhalt ab ${l.rolle} px, Tastatur ab ${l.kb} px (mindestens 16 px Abstand)`);
  if (l.oben < (l.rolle ?? 0) - 1) E(`APD-34/F-1 ${field} ${w} oben unter der Kopf- bzw. Suchzeile (${l.oben} px, Inhalt ab ${l.rolle} px)`);
  if (Math.abs(l.kopf ?? 0) > 1) E(`APD-34/F-1 ${w}: Kopfzeile verschoben (${l.kopf} px statt 0, R-2.1)`);
  if (!l.fokus) E(`APD-34/F-1 ${field} ${w} hat den Fokus verloren`);
  // APD-34/F-3: schon sichtbar – eine weitere Meldung von Safari rollt nichts
  const y = l.y;
  await p.evaluate(() => { visualViewport.dispatchEvent(new Event('resize')); visualViewport.dispatchEvent(new Event('scroll')); }); await wait(p, 400);
  l = await lage();
  if (Math.abs(l.y - y) > 1) E(`APD-34/F-3 ${field} ${w} schon sichtbar, trotzdem rollt der Inhalt (${y} → ${l.y} px)`);
  // APD-34/F-4: Tastatur zu – das Feld bleibt sichtbar, die Seite rollt nie
  await p.evaluate(sel => document.querySelector(sel).blur(), field);
  await p.evaluate(() => __safari.tastatur(false)); await wait(p, 500);
  l = await lage();
  if (l.unten > l.kb || l.oben < (l.rolle ?? 0) - 1) E(`APD-34/F-4 ${field} nach dem Schließen der Tastatur nicht mehr sichtbar (${l.oben}–${l.unten} px, sichtbar ${l.kb} px)`);
  if (Math.abs(l.kopf ?? 0) > 1) E(`APD-34/F-4 nach dem Schließen der Tastatur: Kopfzeile verschoben (${l.kopf} px)`);
  if (l.fenster) E(`APD-34/F-4 die Seite rollt (scrollY ${l.fenster}) – nur der Inhalt darf rollen (R-2.1)`);
  return errors;
}

// R-4.5 Tastatur ohne Springen (seit 4.28.1, APD-36, Testfall-Liste notes/APD-36 Testfall-Liste.md APD-36/T-1 bis APD-36/T-7 und APD-36/B-1 bis APD-36/B-18): Feld antippen,
// Tastatur auf, Feld wechseln, Tastatur zu – in jedem Bild (Aufnahme des Safari-Modells) stehen Kopfzeile, Suchzeile, Seitenleiste und
// der linke Rand eines Fensters still (± 1 px); der Fensterkopf darf sich nur auf seinen neuen Platz zu bewegen (iPad: gleitet in die
// Mitte über der Tastatur), nie darüber hinaus; das Feld mit Fokus springt nie (> 60 px zwischen zwei Bildern, APD-36/B-4: Safari stellt den
// Inhalt zurück, APD-36/S-9). Danach steht das Feld ganz über der Tastatur und die Kapsel (wenn sichtbar) 10 px darüber. Dazu:
// - APD-36/B-3: nach dem Antippen öffnet sich nichts (Safaris Klick nach dem Rollen trifft dort etwas anderes);
// - APD-36/B-18: das Feld sieht die Ereignisse des neuen Fokus nicht (kein blur – sonst z. B. ‚Pflichtfeld‘ beim ersten Antippen);
// - APD-36/B-16: der Messmodus schreibt ‚neu fokussiert‘ (wenn die App ihn hat);
// - taste (iPad, APD-36/B-6): Tastatur-Taste schließt nur die Tastatur – das Feld gibt den Fokus ab, erneutes Antippen ist still;
// - kapsel (Feld im Inhalt, APD-36/B-7, APD-36/B-8): ↑ bei offener Tastatur rollt mit einem Antippen ganz nach oben; danach ↓ endet am Ende des
//   Inhalts, kein Platz bleibt darunter stehen;
// - wischen (nur Chromium, APD-36/B-14): Wischen über das Feld fokussiert nicht und rollt nichts vorab.
// Gegen 4.28.0 rot: Safari verschiebt bei einem Feld unter der künftigen Tastatur den sichtbaren Bereich, ui.js gleicht erst 2 Bilder
// später aus (P-60). Braucht safariModell(p, ansicht, { auto: true, leisten: STILL_LEISTEN, links: STILL_LINKS }).
export const STILL_LEISTEN = { bar: '.ad-navigationbar', box: '.ad-searchfield-box', side: '#side', kopf: 'dialog[open] .dlg-head' };
export const STILL_LINKS = { links: 'dialog[open]' };
const STILL_NAME = { bar: 'Kopfzeile', box: 'Suchzeile', side: 'Seitenleiste', kopf: 'Fensterkopf', links: 'Fenster (linker Rand)' };
export async function checkTastaturStill(p, { field, vorher = null, wechsel = null, fab = '.ad-scrollview-buttons', taste = false, kapsel = null, wischen = false, where = '' } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-4.5 ${t}`);
  if (!await p.evaluate(() => !!window.__safari?.lage().hasOwnProperty('kopf'))) { E('Vorbereitung: Safari-Modell mit auto und STILL_LEISTEN fehlt'); return errors; }
  if (vorher) { await vorher(); await wait(p, 400); }
  if (!await p.locator(field).isVisible()) { E(`Vorbereitung: ${field} ist nicht sichtbar`); return errors; }
  // eine Handlung filmen: jedes Bild von davor bis 700 ms danach; der Fensterkopf darf nur zwischen vorher und nachher liegen
  const film = async (name, handlung) => {
    const a = await p.evaluate(() => __safari.lage());
    await p.evaluate(() => __safari.bilder(true));
    await handlung(); await wait(p, 700);
    const bilder = await p.evaluate(() => __safari.bilder(false)), e = await p.evaluate(() => __safari.lage());
    for (const k of Object.keys(STILL_NAME)) {
      if (a[k] == null || e[k] == null) continue;
      const still = k !== 'kopf', lo = Math.min(a[k], still ? a[k] : e[k]) - 1, hi = Math.max(a[k], still ? a[k] : e[k]) + 1;
      const aus = bilder.filter(b => b[k] != null && (b[k] < lo || b[k] > hi));
      if (aus.length) {
        const w = aus.reduce((m, b) => Math.abs(b[k] - a[k]) > Math.abs(m - a[k]) ? b[k] : m, aus[0][k]);
        E(`${name}: ${STILL_NAME[k]} springt in ${aus.length} von ${bilder.length} Bildern bis ${w} px (vorher ${a[k]}, danach ${e[k]} px)`);
      } else if (still && Math.abs(e[k] - a[k]) > 1) E(`${name}: ${STILL_NAME[k]} danach bei ${e[k]} statt ${a[k]} px`);
    }
    // APD-36/B-4: das Feld mit Fokus springt nicht (dasselbe Feld in zwei aufeinanderfolgenden Bildern). Seit 4.38.0 (RLB-103: die Prüfung
    // läuft im vollen Lauf mit) nur Bilder höchstens 40 ms auseinander – unter Volllast zeichnete WebKit beim Gleiten des iPad-Fensters
    // mit der Tastatur (0,25 s) so wenige Bilder, dass zwischen zweien 62–74 px lagen (iPad hoch, Fenster Ort; allein grün)
    for (let i = 1; i < bilder.length; i++) {
      const x = bilder[i - 1], y = bilder[i];
      if (x.feld != null && y.feld != null && x.feldId === y.feldId && y.t - x.t <= 40 && Math.abs(y.feld - x.feld) > 60) {
        E(`${name}: Feld ${y.feldId} springt von ${x.feld} auf ${y.feld} px (APD-36/B-4)`); break;
      }
    }
  };
  // Feld mit Fokus ganz über der Tastatur, Kapsel 10 px darüber (Bildschirm = Lage minus offsetTop, alle Rahmen sind fest)
  const ueber = async (name, sel) => {
    const l = await p.evaluate(({ sel, fab, RI }) => {
      const o = __safari.top(), f = document.querySelector(sel), r = f.getBoundingClientRect(), k = document.querySelector(fab);
      const ks = k && getComputedStyle(k).display !== 'none' && !k.hidden && k.getClientRects().length ? Math.round(k.getBoundingClientRect().bottom - o) : null;
      const c = f.closest('.dlg-body, #app > .rolle'), ct = c ? Math.round(c.getBoundingClientRect().top - o) : 0;
      return { oben: Math.round(r.top - o), unten: Math.round(r.bottom - o), ct, kb: __safari.hoehe(), offen: __safari.offen, fokus: document.activeElement === f, kapsel: ks,
        ring: eval(RI)(f) };
    }, { sel, fab, RI: RING });
    if (!l.fokus) E(`${name}: ${sel} hat nach dem Antippen keinen Fokus`);
    if (!l.offen) E(`${name}: die Tastatur ist nicht offen`);
    // reicht der Platz nicht (iPhone quer: 117 px sichtbar), steht das Feld oben im Rollbereich, so weit unter dem Rand wie Fokus-Umrandung
    // und Schatten reichen (wie checkFieldVisible APD-34/F-1a)
    if (l.unten - l.oben > l.kb - 16 - Math.max(0, l.ct) - l.ring ? Math.abs(l.oben - l.ct - l.ring) > 1 : l.unten > l.kb + 1 || l.oben < l.ct - 1)
      E(`${name}: ${sel} nicht ganz über der Tastatur (${l.oben}–${l.unten} px, Rollbereich ab ${l.ct}, Tastatur ab ${l.kb} px)`);
    if (l.kapsel != null && l.kapsel > l.kb - 10 + 1) E(`${name}: Kapsel unten bei ${l.kapsel} px – unter oder an der Tastatur (ab ${l.kb} px), APD-36/T-7`);
  };
  // APD-36/B-3, APD-36/B-18, APD-36/B-16: was die App beim Antippen sieht – geöffnete Fenster und Menüs, blur am Feld selbst, Zeilen des Messmodus
  const vorAntippen = sel => p.evaluate(sel => {
    const f = document.querySelector(sel); window.__b18 = 0; f.addEventListener('blur', () => window.__b18++, { once: true });
    if (typeof AD.measureStart === 'function' && !(typeof AD.measurement !== 'undefined' && AD.measurement?.an)) AD.measureStart({ app: 'Prüfung' });
    return { offen: document.querySelectorAll('dialog[open], .menu, .pop').length, y: f.closest('.dlg-body, #app > .rolle')?.scrollTop ?? 0, kb: __safari.offen };
  }, sel);
  const nachAntippen = async (name, sel, v) => {
    const n = await p.evaluate(sel => {
      const f = document.querySelector(sel), z = typeof AD.measurement !== 'undefined' && AD.measurement?.zeilen ? AD.measurement.zeilen.join('\n') : null;
      return { offen: document.querySelectorAll('dialog[open], .menu, .pop').length, blur: window.__b18, y: f.closest('.dlg-body, #app > .rolle')?.scrollTop ?? 0,
        neu: z == null ? null : new RegExp(`! neu fokussiert ${f.id || f.tagName.toLowerCase()}$`, 'm').test(z) };
    }, sel);
    if (n.offen !== v.offen) E(`${name}: nach dem Antippen von ${sel} hat sich etwas geöffnet (${v.offen} → ${n.offen} Fenster/Menüs) – Klick nach dem Rollen, APD-36/B-3`);
    if (n.blur && await p.evaluate(sel => document.activeElement === document.querySelector(sel), sel)) E(`${name}: ${sel} bekam beim Antippen ein blur, obwohl es den Fokus behält (neuer Fokus sichtbar für die App, APD-36/B-18)`);
    if (!v.kb && n.y !== v.y && n.neu === false) E(`${name}: ${sel} gerollt, aber im Messmodus keine Zeile ‚neu fokussiert‘ (APD-36/B-16)`);
  };
  let v = await vorAntippen(field);
  await film('APD-36/T-1/T-2 Feld antippen', () => fingerTipp(p, field));
  await ueber('APD-36/T-1/T-2 Feld antippen', field);
  await nachAntippen('APD-36/T-1/T-2 Feld antippen', field, v);
  if (taste) {
    // APD-36/B-6 (iPad): Tastatur-Taste – nur die Tastatur geht zu, das Feld gibt den Fokus ab; erneutes Antippen ist ein gewöhnliches
    await film('APD-36/B-6 Tastatur-Taste', () => p.evaluate(() => __safari.tastatur(false)));
    if (await p.evaluate(sel => document.activeElement === document.querySelector(sel), field)) E(`APD-36/B-6 nach der Tastatur-Taste hat ${field} noch den Fokus`);
    v = await vorAntippen(field);
    await film('APD-36/B-6 erneut antippen', () => fingerTipp(p, field));
    await ueber('APD-36/B-6 erneut antippen', field);
    await nachAntippen('APD-36/B-6 erneut antippen', field, v);
  }
  if (wechsel) {
    // wie am Gerät: das andere Feld erst mit dem Finger in den sichtbaren Teil wischen (Playwright rollte es sonst beim Antippen selbst)
    // (ein Wischen beginnt mit einer Berührung – sie beendet die Rückstellung, APD-36/B-4)
    await p.evaluate(sel => document.querySelector(sel).closest('.dlg-body, #app > .rolle')?.dispatchEvent(new Event('touchstart', { bubbles: true })), wechsel);
    await p.locator(wechsel).scrollIntoViewIfNeeded(); await wait(p, 300);
    await film('APD-36/T-5 Feld wechseln', () => fingerTipp(p, wechsel));
    await ueber('APD-36/T-5 Feld wechseln', wechsel);
  }
  if (kapsel) {
    // APD-36/B-8: ↑ bei offener Tastatur – ein Antippen genügt (das Antippen schließt die Tastatur, gerollt wird danach)
    await film('APD-36/B-8 ↑ bei offener Tastatur', () => fingerTipp(p, kapsel.hoch));
    // seit 4.49.1: wartet, bis der Inhalt oben steht und die Tastatur zu ist (höchstens 3 s), statt fest 500 ms – die feste Pause war unter Last
    // zu kurz (scrollTop 3 bei noch laufendem Rollen); ein zweites Antippen gibt es hier nicht, also bleibt ‚ein Antippen genügt‘ geprüft
    await warteBis(p, () => document.querySelector('#app > .rolle').scrollTop <= 1 && !__safari.offen, { was: 'oben und Tastatur zu', max: 3000 });
    const r = await p.evaluate(() => ({ y: Math.round(document.querySelector('#app > .rolle').scrollTop), offen: __safari.offen }));
    if (r.offen) E('APD-36/B-8 nach ↑ ist die Tastatur noch offen');
    if (r.y > 1) E(`APD-36/B-8 ↑ bei offener Tastatur rollt nicht ganz nach oben (scrollTop ${r.y}) – zweites Antippen nötig`);
    // APD-36/B-7: danach ↓ – der Inhalt endet am Ende, kein Platz bleibt darunter
    await fingerTipp(p, kapsel.ende); await wait(p, 300); await rollRuht(p);
    const e = await p.evaluate(() => { const c = document.querySelector('#app > .rolle'), pl = parseFloat(c.style.getPropertyValue('--platz')) || 0;
      return { y: Math.round(c.scrollTop), max: Math.round(c.scrollHeight - c.clientHeight - pl), platz: pl }; });
    if (e.platz) E(`APD-36/B-7 nach ↑ und ↓ steht noch ${e.platz} px Platz unter dem Inhalt`);
    if (Math.abs(e.y - e.max) > 1) E(`APD-36/B-7 ↓ endet bei ${e.y} statt am Ende des Inhalts (${e.max})`);
  } else await film('APD-36/T-4 Tastatur schließen', () => p.evaluate(() => document.activeElement?.blur()));
  if (await p.evaluate(() => __safari.offen)) E('APD-36/T-4 die Tastatur ist nach dem Verlassen des Felds noch offen');
  if (wischen && p.context().browser()?.browserType().name() === 'chromium') {
    // APD-36/B-14: Wischen über das Feld (Berührung bewegt sich) – kein Fokus, nichts vorab gerollt
    const pt = await p.evaluate(sel => { const r = document.querySelector(sel).getBoundingClientRect(); return { x: Math.round(r.left + 20), y: Math.round(r.top + r.height / 2) }; }, field);
    const cdp = await p.context().newCDPSession(p);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pt] });
    for (let i = 1; i <= 6; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: pt.x, y: pt.y - i * 15 }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await wait(p, 600);
    const w = await p.evaluate(sel => ({ fokus: document.activeElement === document.querySelector(sel), platz: [...document.querySelectorAll('.dlg-body, #app > .rolle')].some(c => c.style.getPropertyValue('--platz')) }), field);
    if (w.fokus) E(`APD-36/B-14 Wischen über ${field} gibt ihm den Fokus`);
    if (w.platz) E(`APD-36/B-14 Wischen über ${field} rollt vorab (Platz unter dem Inhalt)`);
  }
  return errors;
}

// R-6.4 Drucken (seit 4.27.0, APD-28, APD-28/F-16): mit Rahmen und Rollbereich druckt die Seite trotzdem ganz, nicht nur einen Bildschirm –
// im Druck ist nichts auf Bildschirmhöhe begrenzt. print(): startet das Drucken der App (window.print wird abgefangen);
// mehr: Mindestzahl der Seiten (Chromium druckt ein PDF und zählt die Seiten; WebKit misst die Höhe in der Druckansicht).
// Seit 5.17.0 (APD-149/T-21, Designmodell 10): orientation 'portrait' | 'landscape' – jede Seite des PDFs hat A4 in dieser Lage (Chromium: /MediaBox; WebKit: @page im Druckbereich).
export async function checkPrint(p, { print, mehr = 2, orientation = '', where = '' } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-6.4 Drucken: ${t}`);
  await p.evaluate(() => { window.__druck = 0; window.print = () => { window.__druck++; }; });
  await print(); await wait(p, 400);
  if (!await p.evaluate(() => window.__druck)) { E('die App startet das Drucken nicht'); return errors; }
  await p.emulateMedia({ media: 'print' });
  const r = await p.evaluate(() => { const cs = e => getComputedStyle(e), sichtbar = e => e && cs(e).display !== 'none' && e.getClientRects().length > 0;
    const inhalt = Math.max(...[...document.body.children].filter(sichtbar).map(e => e.getBoundingClientRect().bottom), 0);
    return { inhalt: Math.round(inhalt), h: innerHeight, html: cs(document.documentElement).overflowY + '/' + cs(document.documentElement).height,
      body: cs(document.body).overflowY, leisten: ['.ad-navigationbar', '.ad-scrollview-buttons', '.ad-searchfield-box'].filter(s => [...document.querySelectorAll(s)].some(sichtbar)) }; });
  if (/hidden/.test(r.html) || /hidden/.test(r.body)) E(`im Druck ist die Seite auf eine Bildschirmhöhe begrenzt (html ${r.html}, body ${r.body}) – es druckt nur ein Bildschirm`);
  if (r.leisten.length) E(`im Druck sind Leisten sichtbar: ${r.leisten.join(', ')}`);
  if (mehr > 1 && r.inhalt <= r.h) E(`Vorbereitung: der Druckinhalt ist nicht länger als ein Bildschirm (${r.inhalt} px)`);
  if (p.context().browser()?.browserType().name() === 'chromium') {
    const pdf = (await p.pdf({ format: 'A4', landscape: true, preferCSSPageSize: !!orientation })).toString('latin1');
    if (orientation) { const boxes = [...new Set([...pdf.matchAll(/\/MediaBox\s*\[\s*0\s+0\s+([\d.]+)\s+([\d.]+)/g)].map(m => `${Math.round(m[1])}×${Math.round(m[2])}`))].join(', '), soll = orientation === 'landscape' ? '842×595' : '595×842';
      if (boxes !== soll) E(`APD-149/T-21 Seitenmaß ${boxes || '–'} pt statt ${soll} pt (${orientation})`); }
    const seiten = (pdf.match(/\/Type\s*\/Page[^s]/g) || []).length;
    if (seiten < mehr) E(`das PDF hat ${seiten} Seite(n) statt mindestens ${mehr} – es druckt nur einen Bildschirm`);
  }
  if (orientation) { const size = await p.evaluate(() => [...document.querySelectorAll('#printout style')].map(s => s.textContent.match(/@page\s*\{\s*size: ([^;]+)/)?.[1]).filter(Boolean).join(' | ')), soll = orientation === 'landscape' ? '297mm 210mm' : '210mm 297mm';
    if (size !== soll) E(`APD-149/T-21 @page size ‚${size || '–'}‘ statt ‚${soll}‘ (${orientation})`); }
  await p.emulateMedia({ media: 'screen' });
  return errors;
}

// Gegenprobe zu ruhig in checkNavigation (seit 5.12.1, APD-147/T-31): PRUEF_GEGENPROBE=navigation:ruhig – ruhig wartet nicht auf das Ende der Navigation;
// checkNavigation (Reiselogbuch tests/ablauf-navigation.mjs) muss mit dem Zeichen rot werden. Keine Stelle in ui.js (nur die Prüfung ändert sich).
// Seit 5.16.0 (APD-176) drei weitere zum Warten vor dem Antippen der Startliste (oeffne), die Zeile wird dabei nur per Stil in der Prüfseite verändert:
// navigation:startlisteSpaet – APD-176/T-1: nach jedem Zurück ist die Startliste erst 0,6 s verborgen, gleitet dann 0,4 s herein; muss grün bleiben (gruen);
// navigation:startlisteWeg – APD-176/T-2: sie bleibt verborgen; rot mit dem Zeichen, nach höchstens 5 s statt Abbruch nach 30 s;
// navigation:startlisteOhneWarten – Gegenprobe zu APD-176/T-1: spät wie dort, oeffne wartet aber nicht; rot mit dem Zeichen.
export const NAVIGATION_GEGENPROBEN = { ruhig: { was: 'ruhig wartet nicht auf das Ende der Navigation (APD-147/T-31)', zeichen: /R-7\.5 APD-6[17]\/F-\d+ [^\n]*(nicht offen|nicht zurück)/ },
  startlisteSpaet: { was: 'die Startliste kommt nach dem Zurück 1 s später (APD-176/T-1)', gruen: true },
  startlisteWeg: { was: 'die Startliste bleibt nach dem Zurück verborgen (APD-176/T-2)', zeichen: /R-7\.5 APD-61 Startliste nach APD-[^\n]* nicht sichtbar/ },
  startlisteOhneWarten: { was: 'die Startliste kommt 1 s später, oeffne wartet nicht (Gegenprobe zu APD-176/T-1)', zeichen: /R-7\.5 APD-176\/T-1 [^\n]*vor dem Antippen/ } };
const navigationGegenprobe = () => { const m = /^navigation:(\w+)$/.exec(process.env.PRUEF_GEGENPROBE || '');
  if (m && !NAVIGATION_GEGENPROBEN[m[1]]) throw new Error(`unbekannte Gegenprobe navigation:${m[1]}`); return m?.[1] || ''; };

// R-7.5 Navigation und Gesten (seit 4.30.0, APD-61 Teil 1, Variante ‚Überall‘, Testfall-Liste notes/APD-61 Teil 1 Testfall-Liste.md APD-61/F-1 bis APD-61/F-21).
// iPhone-Aufbau (Start in der Startliste): Öffnen schiebt den Inhalt herein (APD-61/F-1), Zurück-Schaltfläche hinaus, zuletzt geöffneter Eintrag blau,
// Rollstand der Liste bleibt (APD-61/F-2); Zurückwischen vom Rand langsam über die halbe Breite (APD-61/F-3), halb ziehen folgt dem Finger und federt
// zurück (APD-61/F-4), kurz und schnell (APD-61/F-5), aus der Mitte (APD-61/F-6); senkrecht und schräg (APD-61/F-7), im waagrecht rollenden Bereich (APD-61/F-8), nach
// links, auf Schaltflächen und der Kapsel (APD-61/F-9) kein Zurück; Wischen während ‚Ans Ende‘ weich rollt (APD-61/F-10); Drehen beim Ziehen (APD-61/F-14);
// offenes Menü (APD-61/F-15); Tastatur offen (APD-61/F-16); langes Drücken, dann ziehen (APD-61/F-17); Escape bzw. VoiceOver-‚Zurück‘ (APD-61/F-20); je Bild nur
// transform und opacity, keine langen Bildlücken (APD-61/F-21); die Messung zeichnet Berührungen und Gesten-Entscheidungen auf (APD-61/F-22, seit 4.30.1);
// mit Berührung nach Safari (APD-67/S-10): Zurückwischen mit 10–14 px senkrechter Abweichung über einem antippbaren Kasten (kasten) und
// daneben geht zurück, senkrecht rollt weiter (APD-67/F-23, seit 4.30.2, APD-67 – die gemessenen Züge aus P-65). iPad hoch (Start mit offenem Eintrag, Seitenleiste weg): vom Rand und aus der
// Mitte herein, folgt dem Finger mit wachsender Abdunkelung (APD-67/F-11), nach links auf Seitenleiste bzw. Abdunkelung, panel-left, Abdunkelung
// antippen (APD-61/F-12), Drehen (APD-61/F-14), Menü (APD-61/F-15), Escape. iPad quer: Wischen ändert nichts (APD-61/F-13). ‚Bewegung reduzieren‘ (Seite mit
// reducedMotion: 'reduce'): Überblenden statt Schieben (APD-61/F-19). Mit der Maus nachgebildet (Playwright kennt kein Wischen mit dem Finger).
// eintrag: Zeile der Startliste bzw. Seitenleiste, die geöffnet wird; titel: ihr Titel (steht danach in der Leiste); zurueck: Zurück-Schaltfläche;
// waagrecht: Bereich mit eigenem waagrechtem Rollen; knopf: Schaltfläche in der Leiste; menue: öffnet ein Menü; suche: Mehr-Schaltfläche mit ‚Suchen‘ (sucheAuf)
// (Feld bekommt den Fokus); seitenKnopf: panel-left.
export async function checkNavigation(p, { eintrag, titel, zurueck = '#back', waagrecht = null, knopf = null, menue = null, suche = null,
  seitenKnopf = '[data-side-toggle]', kasten = null, where = '' } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-7.5 ${t}`);
  // seit 4.50.0 (APD-108): Abdunkelung des Menüs antippen wie mit dem Finger – erst aufsetzen (gibt die Sperre ‚Wischen tippt nie an‘ frei), dann der Klick
  const tippeLayer = () => p.evaluate(() => { const l = document.querySelector('.layer'); if (!l) return;
    l.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 4110, pointerType: 'touch', isPrimary: true, bubbles: true, cancelable: true, composed: true })); l.click(); });
  const lage = () => p.evaluate(() => {
    const H = document.documentElement, side = document.getElementById('side'), app = document.getElementById('app');
    const sicht = e => !!e && !e.hidden && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden' && e.getClientRects().length > 0;
    return { phone: H.classList.contains('phone'), liste: sicht(side) && side.classList.contains('page'), seite: sicht(side) && !side.classList.contains('page') && side.getBoundingClientRect().right > 0,
      inhalt: !!app?.querySelector(':scope > .rolle') && sicht(app), appX: Math.round(app.getBoundingClientRect().left), sideX: Math.round(side.getBoundingClientRect().left),
      sideW: Math.round(side.getBoundingClientRect().width), appO: +getComputedStyle(app).opacity, sideO: +getComputedStyle(side).opacity, appT: getComputedStyle(app).transform,
      nav: (H.className.match(/nav-\w+/g) || []).join(' '), w: innerWidth, h: innerHeight,
      titel: document.querySelector('#app .ad-navigationbar-title')?.textContent || '', fokus: document.activeElement?.matches?.('input, textarea') || false,
      ruhig: matchMedia('(prefers-reduced-motion: reduce)').matches, menue: !!document.querySelector('.menu'),
      ta: (e => e ? getComputedStyle(e).touchAction : null)(document.querySelector('#app > .rolle')) };
  });
  // zeichnet je Bild Lage und Deckkraft von Inhalt und Liste auf (Einzelproben hängen unter Last vom Zeitpunkt ab) – seit 4.30.1 (APD-66) bis
  // zum Ende der Bewegung (nav-Klasse erst gesehen, dann weg), mindestens 0,6 s, höchstens 3 s: unter Volllast begann die Überblendung
  // in WebKit erst nach über 1 s; dazu Anfang und Ziel der Web-Animation (‚nav‘) von Inhalt und Liste – unter Volllast zeigt WebKit
  // manchmal kein Bild mitten in der Bewegung, dann belegen die Keyframes das Schieben bzw. Überblenden
  const aufzeichnen = () => p.evaluate(() => { window.__bilder = []; window.__bilderFertig = false; let gesehen = false;
    const t0 = performance.now(), H = document.documentElement, app = document.getElementById('app'), side = document.getElementById('side');
    const anim = e => { const a = e.getAnimations?.().find(x => x.id === 'nav'), k = a?.effect?.getKeyframes?.();
      return k?.length ? { t: [k[0].transform, k.at(-1).transform].map(String), o: [k[0].opacity, k.at(-1).opacity].map(Number) } : null; };
    const bild = () => { const s = getComputedStyle(side), nav = /\bnav-/.test(H.className), dt = performance.now() - t0; gesehen ||= nav;
      window.__bilder.push({ appX: app.getBoundingClientRect().left, sideX: side.getBoundingClientRect().left, appO: +getComputedStyle(app).opacity,
        appT: getComputedStyle(app).transform, liste: !side.hidden && s.display !== 'none' && side.classList.contains('page'), appA: anim(app), sideA: anim(side) });
      if (dt < 3000 && (dt < 600 || !gesehen || nav)) requestAnimationFrame(bild); else window.__bilderFertig = true; };
    requestAnimationFrame(bild); });
  const bilder = async () => { await p.waitForFunction(() => window.__bilderFertig, null, { timeout: 5000 }).catch(() => {}); return p.evaluate(() => window.__bilder); };
  const schiebt = a => !!a && a.t[0] !== a.t[1] && /translate/.test(a.t.join(' '));
  const geschoben = (b, w) => b.some(x => x.appX > 1 && x.appX < w - 1 && x.liste) || b.some(x => x.liste && schiebt(x.appA));
  const listeWeicht = b => b.some(x => x.sideX < -1) || b.some(x => schiebt(x.sideA));
  const ueberblendet = b => (b.some(x => x.appT === 'none' && x.appO > 0.02 && x.appO < 0.98) || b.some(x => x.appA && x.appA.o[0] !== x.appA.o[1] && x.appA.t.every(t => t === 'none')))
    && b.every(x => x.appT === 'none');
  // ruhig: wartet auf das Ende der Navigation (nav-Klasse an html weg). Seit 5.12.1 (APD-147/M-3, APD-147/T-31) in jedem Bild geprüft (warteBis) statt alle 100 ms
  // nach erst 100 ms: fertig, sobald eine gesehene Navigation zu Ende ist; ohne Navigation erst nach 100 ms (so lange darf sie wie bisher auf sich warten
  // lassen, z. B. nach dem Schließen der Tastatur), höchstens 3 s. Gegenprobe PRUEF_GEGENPROBE=navigation:ruhig (NAVIGATION_GEGENPROBEN): ruhig wartet
  // nach dem Wischen (ziehe) nicht – gemessen wird mitten in der Navigation, R-7.5 muss rot werden (‚nicht zurück in der Startliste‘ bzw. ‚Inhalt nicht offen‘);
  // die übrigen Aufrufe warten weiter, sonst bräche der Ablauf beim nächsten Antippen ab, statt zu melden.
  const ruhig = async ({ gegenprobe = false } = {}) => {
    if (gegenprobe && navigationGegenprobe() === 'ruhig') return;
    await p.evaluate(() => { window.__navRuhig = { seit: performance.now(), gesehen: false }; });
    await warteBis(p, () => { const r = window.__navRuhig, nav = /nav-\w+/.test(document.documentElement.className); r.gesehen ||= nav;
      return !nav && (r.gesehen || performance.now() - r.seit >= 100); }, { was: 'Navigation zu Ende', max: 3000 });
  };
  // seit 4.45.0 (APD-68/Q-8): kein Ziehen-und-Ablegen, wenn ein Zug auf einem Link beginnt (safari.mjs mausWieFinger)
  // seit 4.31.0: vorher keine Textmarkierung – ein senkrechter Mauszug markiert in WebKit Text, der nächste Zug darauf würde ein
  // Ziehen-und-Ablegen beginnen und WebKit verschluckt die Mausereignisse (am Gerät mit dem Finger gibt es das nicht)
  // Tempo, das die App beim letzten schnellen Zug sah – wie navEnde in ui.js: die Spur der letzten 100 ms vor dem Loslassen (kommt das
  // Loslassen unter Last spät an, war es kein schnelles Wischen)
  let tempo = 0;
  const spurStart = () => p.evaluate(() => { window.__spur = []; window.__los = undefined; if (!window.__spurAn) { window.__spurAn = true;
    for (const typ of ['pointerdown', 'pointermove']) addEventListener(typ, e => window.__spur?.push([e.timeStamp, e.clientX]), true);
    addEventListener('pointerup', e => { window.__los = e.timeStamp; }, true); } });
  const spurTempo = () => p.evaluate(() => { const s = (window.__spur || []).filter(x => x[0] >= (window.__los ?? Infinity) - 100), z = s.at(-1);
    return s.length > 1 && z[0] > s[0][0] ? Math.abs(z[1] - s[0][1]) / (z[0] - s[0][0]) : 0; });
  const ziehe = async (x0, y0, x1, y1, { schnell = false, los = true, halten = 0 } = {}) => {
    await p.evaluate(() => getSelection()?.removeAllRanges()); await mausWieFinger(p);
    await mausKlickSpaet(p);   // seit 4.50.0 (APD-108/W-11, W-12): der Klick nach dem Loslassen kommt wie in Safari 4 ms später (bis keinTippen)
    if (schnell) await spurStart();
    await p.mouse.move(x0, y0); await p.mouse.down();
    if (halten) await wait(p, halten);
    const n = schnell ? 4 : Math.max(6, Math.round(Math.hypot(x1 - x0, y1 - y0) / 12));
    for (let i = 1; i <= n; i++) { await p.mouse.move(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n); await wait(p, schnell ? 8 : 16); }
    if (!los) return;
    if (!schnell) await wait(p, 150);
    await p.mouse.up();
    if (schnell) tempo = await spurTempo();
    await ruhig({ gegenprobe: true }); await wait(p, 100);
    await keinTippen(`Wischen von ${Math.round(x0)}/${Math.round(y0)} nach ${Math.round(x1)}/${Math.round(y1)}`);
  };
  // Schnelles Wischen (seit 4.37.0, APD-82): unter Last kommen die Bewegungen langsamer bei der Seite an, als sie geschickt werden – dann
  // sah die App kein schnelles Wischen (dreimal im vollen Lauf). Es zählt nur ein Zug, den die App wirklich schnell sah (ab 0,3 px/ms);
  // sonst bis zu dreimal neu. Geprüft wird danach wie bisher.
  const schnellerZug = async (zug, geschafft) => { const t = []; for (let k = 0; k < 3; k++) { await zug(); t.push(tempo.toFixed(2)); if (tempo >= 0.3 || await geschafft()) break; } return ` (Tempo ${t.join('/')} px/ms)`; };
  // Wischen tippt nie an, worauf es begann (kein Fenster geht auf)
  const keinTippen = async wo => {
    await wait(p, 30); await mausKlickSpaet(p, false);
    if (!await p.evaluate(() => !!document.querySelector('dialog[open]'))) return;
    E(`${wo}: danach ist ein Fenster offen – das Wischen hat angetippt`);
    await p.keyboard.press('Escape'); await wait(p, 400);
  };
  const box = sel => p.evaluate(s => { const e = [...document.querySelectorAll(s)].find(x => x.getClientRects().length && getComputedStyle(x).visibility !== 'hidden');
    if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2, l: b.left, r: b.right, t: b.top, b: b.bottom }; }, sel);
  let l = await lage();
  const { w, h } = l;
  if (l.phone) {
    if (!l.liste) { E('Vorbereitung: Start nicht in der Startliste'); return errors; }
    let schritt = 'dem Start';   // zuletzt geprüfter Schritt (APD-176), steht in der Meldung von oeffne
    const offen = async wo => { schritt = wo; l = await lage(); if (!l.inhalt || l.liste || Math.abs(l.appX) > 1) { E(`${wo}: Inhalt nicht offen (Liste ${l.liste}, Inhalt bei ${l.appX} px)`); return false; } return true; };
    const zu = async wo => { schritt = wo; l = await lage(); if (!l.liste || l.inhalt) { E(`${wo}: nicht zurück in der Startliste (Liste ${l.liste}, Inhalt ${l.inhalt})`); return false; } return true; };
    // oeffne: tippt die Zeile der Startliste an. Seit 5.16.0 (APD-176) wartet es vorher auf den Zustand ‚Zeile sichtbar und ruhig‘ – sichtbare Fläche, keine
    // laufende Animation an ihr oder darüber, Maß über zwei Bilder gleich, höchstens STARTLISTE_MAX_MS. Bleibt sie verborgen, meldet es den vorigen Schritt und
    // gibt false zurück, checkNavigation endet dann mit allen bisherigen Meldungen – bis 5.15.0 brach locator.click nach 30 s ab, und sie gingen verloren.
    const STARTLISTE_MAX_MS = 5000, gpListe = /^startliste/.test(navigationGegenprobe()) ? navigationGegenprobe() : '';
    const zeile = () => p.evaluate(s => { const e = document.querySelector(s), b = e?.getBoundingClientRect(), c = e && getComputedStyle(e);
      return { sicht: !!b && b.width > 0 && b.height > 0 && c.visibility === 'visible', b: b ? Math.round(b.width) : 0, h: b ? Math.round(b.height) : 0, x: b ? Math.round(b.left) : null,
        visibility: c?.visibility ?? 'Zeile fehlt', bewegt: document.getAnimations().some(a => a.playState === 'running' && a.effect?.target?.contains?.(e)) }; }, eintrag);
    const zeileText = z => `Zeile ${z.b} × ${z.h} px bei ${z.x} px, visibility ${z.visibility}${z.bewegt ? ', in Bewegung' : ''}`;
    const oeffne = async () => {
      if (gpListe) {
        await p.evaluate(weg => { const s = document.createElement('style'); s.id = 'gp-startliste';
          s.textContent = weg ? '#side .side-list { visibility: hidden !important }' : `@keyframes gp-startliste { 0%, 59.9% { visibility: hidden; transform: translateX(-60px) }
            60% { visibility: visible; transform: translateX(-60px) } 100% { visibility: visible; transform: none } } #side .side-list { animation: gp-startliste 1s linear !important }`;
          document.head.append(s); }, gpListe === 'startlisteWeg');
        const z = await zeile(); if (z.sicht) E(`APD-176 Vorbereitung: die Startliste ist nach ${schritt} trotz Stil sichtbar (${zeileText(z)})`);
      }
      const t0 = Date.now();
      const m = gpListe === 'startlisteOhneWarten' ? null : await warteBis(p, s => {
        const e = document.querySelector(s), b = e?.getBoundingClientRect(), w = window.__zeileRuhig ||= {};
        const ok = b && b.width > 0 && b.height > 0 && getComputedStyle(e).visibility === 'visible' && !document.getAnimations().some(a => a.playState === 'running' && a.effect?.target?.contains?.(e));
        const lage = ok ? [b.left, b.top, b.width, b.height].map(x => Math.round(x * 10)).join() : null, gleich = ok && w.lage === lage;
        w.lage = gleich ? null : lage; return gleich; }, { was: 'Zeile der Startliste sichtbar und ruhig', max: STARTLISTE_MAX_MS, arg: eintrag });
      const ms = Date.now() - t0;
      if (gpListe && !m) { const z = await zeile(); console.log(`ℹ ${where} ${gpListe} nach ${schritt}: ${ms} ms gewartet, ${zeileText(z)}`);
        if (!z.sicht || z.bewegt) E(`APD-176/T-1 Startliste nach ${schritt} vor dem Antippen nicht sichtbar und ruhig (${zeileText(z)})`); }
      if (m) {
        const z = await zeile(); l = await lage();
        E(`APD-61 Startliste nach ${schritt} nicht ${z.sicht ? 'ruhig' : 'sichtbar'} (${ms} ms gewartet; ${zeileText(z)}; Liste ${l.liste}, Inhalt ${l.inhalt}${l.nav ? `, ${l.nav}` : ''})`);
      } else { await p.locator(eintrag).first().click(); await ruhig(); await wait(p, 100); }
      if (gpListe) await p.evaluate(() => document.getElementById('gp-startliste')?.remove());
      return !m;
    };
    // APD-67/F-1: Öffnen – der Inhalt schiebt sich herein, die Liste weicht nach links (‚Bewegung reduzieren‘: überblenden)
    // Rollstand so, dass der Eintrag im oberen Drittel steht (der gewählte Eintrag bleibt sichtbar, R-7.1)
    let listeRoll = await p.evaluate(s => { const e = document.querySelector('#side .side-list'), r = document.querySelector(s); if (!e || !r || e.scrollHeight <= e.clientHeight + 40) return null;
      e.scrollTop = e.scrollTop + r.getBoundingClientRect().top - e.getBoundingClientRect().top - Math.max(6, Math.min(e.clientHeight / 3, e.clientHeight - r.getBoundingClientRect().height - 12)); return e.scrollTop; }, eintrag);   // ganz sichtbar, auch wenn die Kachel bei großer Schrift hoch ist
    await wait(p, 150);
    if (listeRoll !== null) listeRoll = await p.evaluate(() => document.querySelector('#side .side-list').scrollTop);
    await aufzeichnen(); await p.locator(eintrag).first().click();
    let bf = await bilder();
    if (l.ruhig) { if (!ueberblendet(bf)) E(`APD-61/F-19 Öffnen mit ‚Bewegung reduzieren‘ überblendet nicht (${bf.length} Bilder, Deckkraft ${[...new Set(bf.map(x => x.appO.toFixed(2)))].join(' ')})`); }
    else if (!geschoben(bf, w) || !listeWeicht(bf)) E(`APD-67/F-1 Öffnen: kein Schieben (${bf.length} Bilder, Inhalt bei ${[...new Set(bf.map(x => Math.round(x.appX)))].join(' ')} px)`);
    await ruhig(); await wait(p, 100);
    if (!await offen('APD-67/F-1 Öffnen')) return errors;
    if (!/pan-y/.test(l.ta) || /pan-x|manipulation|auto/.test(l.ta)) E(`APD-67/F-6 touch-action des Inhalts ‚${l.ta}‘ – waagrecht muss das Wischen bei der App ankommen (pan-y, 13)`);
    if (titel && !l.titel.includes(titel)) E(`APD-67/F-1 Titel ‚${l.titel}‘ statt ‚${titel}‘`);
    // APD-61/F-2: Zurück-Schaltfläche
    await aufzeichnen(); await p.click(zurueck);
    bf = await bilder();
    if (l.ruhig) { if (!ueberblendet(bf)) E(`APD-61/F-19 Zurück mit ‚Bewegung reduzieren‘ überblendet nicht (${bf.length} Bilder, Deckkraft ${[...new Set(bf.map(x => x.appO.toFixed(2)))].join(' ')})`); }
    else if (!geschoben(bf, w)) E(`APD-61/F-2 Zurück-Schaltfläche: kein Schieben (${bf.length} Bilder, Inhalt bei ${[...new Set(bf.map(x => Math.round(x.appX)))].join(' ')} px)`);
    await ruhig(); await wait(p, 100);
    if (await zu('APD-61/F-2 Zurück-Schaltfläche')) {
      const blau = await p.evaluate(() => [...document.querySelectorAll('#side .side-row.current')].map(r => r.textContent));
      if (titel && (blau.length !== 1 || !blau[0].includes(titel))) E(`APD-61/F-2 zuletzt geöffneter Eintrag nicht blau (blau: ${JSON.stringify(blau)}, R-7.2)`);
      const roll = await p.evaluate(() => document.querySelector('#side .side-list')?.scrollTop);
      if (listeRoll !== null && Math.abs(roll - listeRoll) > 1) E(`APD-61/F-2 Rollstand der Startliste ${roll} px statt ${listeRoll} px (APD-38/T-7)`);
    }
    // APD-61/F-3: vom Rand langsam über die halbe Breite
    if (!await oeffne()) return errors;
    await ziehe(4, h * 0.6, w * 0.7, h * 0.6 + 6); await zu('APD-61/F-3 vom Rand über die halbe Breite');
    // APD-61/F-4: halb ziehen, innehalten – folgt dem Finger, beide Seiten sichtbar; loslassen federt zurück
    if (!await oeffne()) return errors;
    await ziehe(4, h * 0.6, w * 0.35, h * 0.6, { los: false }); await wait(p, 60);
    l = await lage();
    if (!l.ruhig && Math.abs(l.appX - (w * 0.35 - 4)) > w * 0.06) E(`APD-61/F-4 die Seite folgt dem Finger nicht (Inhalt bei ${l.appX} px, Finger ${Math.round(w * 0.35 - 4)} px)`);
    if (!l.liste) E('APD-61/F-4 beim Ziehen ist die Startliste darunter nicht zu sehen');
    if (l.ruhig && !(l.appO > 0.3 && l.appO < 0.9)) E(`APD-61/F-19 Ziehen mit ‚Bewegung reduzieren‘: Deckkraft ${l.appO} – soll dem Finger folgen`);
    await wait(p, 150); await p.mouse.up(); await ruhig(); await wait(p, 100);
    await offen('APD-61/F-4 unter der Hälfte losgelassen');
    // APD-61/F-5: kurz und schnell vom Rand
    const t5 = await schnellerZug(() => ziehe(4, h * 0.6, 110, h * 0.6, { schnell: true }), async () => { const x = await lage(); return x.liste && !x.inhalt; });
    await zu('APD-61/F-5 schnelles Wischen vom Rand' + t5);
    // APD-67/F-6: aus der Mitte (Überall)
    if (!await oeffne()) return errors;
    await ziehe(w * 0.3, h * 0.7, w * 0.95, h * 0.7); await zu('APD-67/F-6 aus der Mitte nach rechts');
    // APD-67/F-7: senkrecht, schräg (mehr senkrecht)
    if (!await oeffne()) return errors;
    await ziehe(w * 0.3, h * 0.75, w * 0.3 + 4, h * 0.35); await offen('APD-67/F-7 senkrecht gewischt');
    await ziehe(w * 0.5, h * 0.6, w * 0.5 + 30, h * 0.6 - 60); await offen('APD-67/F-7 schräg (mehr senkrecht) gewischt');
    // APD-67/F-8: Bereich mit eigenem waagrechtem Rollen
    if (waagrecht) {
      const b = await box(waagrecht);
      const eigen = b && await p.evaluate(s => { const e = document.querySelector(s); return e.scrollWidth > e.clientWidth + 1; }, waagrecht);
      if (!b || !eigen || b.b > h - 10 || b.t < 0) E(`APD-67/F-8 Vorbereitung: ${waagrecht} nicht sichtbar oder ohne waagrechtes Rollen`);
      else { await ziehe(b.l + 10, b.y, Math.min(w - 4, b.l + 10 + w * 0.6), b.y); await offen('APD-67/F-8 im waagrecht rollenden Bereich gewischt'); }
    }
    // APD-61/F-9: nach links; auf Schaltfläche und Kapsel
    await ziehe(w * 0.8, h * 0.6, w * 0.1, h * 0.6); await offen('APD-61/F-9 nach links gewischt');
    for (const sel of [knopf, '.ad-scrollview-buttons button:not([hidden])'].filter(Boolean)) {
      const b = await box(sel);
      if (b && b.r < w * 0.7) { await ziehe(b.x, b.y, b.x + w * 0.6, b.y); await offen(`APD-61/F-9 auf ${sel} gewischt`); }
      if (await p.evaluate(() => !!document.querySelector('dialog[open], .menu'))) { await p.keyboard.press('Escape'); await wait(p, 300); await tippeLayer(); await wait(p, 200); }
    }
    // APD-61/F-10: Wischen, während ‚Ans Ende‘ weich rollt
    if (await box('.ad-scrollview-buttons button:last-of-type:not([hidden])')) {
      await p.click('.ad-scrollview-buttons button:last-of-type'); await wait(p, 40);
      await ziehe(w * 0.3, h * 0.6, w * 0.95, h * 0.6); await zu('APD-61/F-10 Wischen während des weichen Rollens');
      if (!await oeffne()) return errors;
    }
    // APD-61/F-15: offenes Menü – kein Zurück
    if (menue) {
      await p.click(menue); await wait(p, 300);
      if (!(await lage()).menue) E(`APD-61/F-15 Vorbereitung: ${menue} öffnet kein Menü`);
      await ziehe(w * 0.2, h * 0.7, w * 0.9, h * 0.7); await offen('APD-61/F-15 Wischen bei offenem Menü');
      if ((await lage()).menue) { await tippeLayer(); await wait(p, 200); }
    }
    // APD-67/F-17: erst halten, dann ziehen – kein Zurück
    await ziehe(w * 0.3, h * 0.7, w * 0.9, h * 0.7, { halten: 700 }); await offen('APD-67/F-17 nach langem Drücken gezogen');
    if ((await lage()).menue) { await tippeLayer(); await wait(p, 200); }
    // APD-61/F-21: je Bild nur transform und opacity; keine langen Bildlücken beim Ziehen
    await p.evaluate(() => {
      const els = [document.getElementById('app'), document.getElementById('side'), document.querySelector('.ad-scrollview-buttons'), document.querySelector('.nav-schleier')].filter(Boolean);
      const props = e => new Set([...e.style].map(String));
      window.__nav = { vor: els.map(props), els, mehr: new Set(), bilder: [], an: true };
      window.__nav.mo = new MutationObserver(ms => ms.forEach(m => { const i = els.indexOf(m.target); if (i >= 0) props(m.target).forEach(x => { if (!window.__nav.vor[i].has(x)) window.__nav.mehr.add(x); }); }));
      els.forEach(e => window.__nav.mo.observe(e, { attributes: true, attributeFilter: ['style'] }));
      const bild = t => { if (!window.__nav.an) return; window.__nav.bilder.push(t); requestAnimationFrame(bild); }; requestAnimationFrame(bild);
    });
    await ziehe(w * 0.2, h * 0.6, w * 0.45, h * 0.6);
    const f21 = await p.evaluate(() => { const n = window.__nav; n.an = false; n.mo.disconnect(); const b = n.bilder; let luecke = 0; for (let i = 1; i < b.length; i++) luecke = Math.max(luecke, b[i] - b[i - 1]);
      return { mehr: [...n.mehr].filter(x => !['transform', 'opacity'].includes(x)), luecke: Math.round(luecke), bilder: b.length }; });
    if (f21.mehr.length) E(`APD-61/F-21 beim Ziehen ändern sich ${f21.mehr.join(', ')} – nur transform und opacity (APD-59)`);
    if (f21.luecke > 250) E(`APD-61/F-21 beim Ziehen ${f21.luecke} ms ohne Bild (APD-59)`);
    await offen('APD-61/F-21 unter der Hälfte losgelassen');
    // APD-67/F-14: Drehen während des Ziehens – Zustand wie vorher
    await ziehe(w * 0.2, h * 0.6, w * 0.5, h * 0.6, { los: false });
    await p.setViewportSize({ width: h, height: w }); await wait(p, 400);
    await p.mouse.up(); await ruhig(); await wait(p, 300);
    await keinTippen('APD-67/F-14 Loslassen nach dem Drehen');
    l = await lage();
    if (!l.inhalt || l.liste || Math.abs(l.appX) > 1 || l.nav) E(`APD-67/F-14 nach dem Drehen beim Ziehen: Liste ${l.liste}, Inhalt bei ${l.appX} px, ${l.nav || 'keine Bewegung'} – soll wie vor dem Ziehen`);
    await p.setViewportSize({ width: w, height: h }); await wait(p, 400);
    // APD-61/F-16: Tastatur offen (Suche) – Wischen schließt sie und geht zurück
    if (suche) {
      await sucheAuf(p, suche); await wait(p, 300);
      await p.evaluate(() => document.querySelector('#app input[type=search], #app .ad-searchfield-input')?.focus());
      await ziehe(w * 0.3, h * 0.7, w * 0.95, h * 0.7);
      l = await lage();
      if (l.fokus) E('APD-61/F-16 nach dem Zurückwischen hat das Suchfeld noch den Fokus (Tastatur offen)');
      await zu('APD-61/F-16 Zurückwischen bei offener Tastatur');
      if (!await oeffne()) return errors;
    }
    // APD-67/F-22 (seit 4.30.1, APD-67 Schritt 1): die Messung zeichnet Berührungen (Zeiger mit Lage, Art und Ziel, touchcancel) und die
    // Entscheidungen der Gestenstelle auf – fertig, zurück gefedert und abgebrochen (pointercancel und touchcancel nachgebildet, wie
    // Safari sie vermutlich über einem antippbaren Kasten schickt); keine Texte
    await p.evaluate(() => { AD.measureStart({ app: 'Prüfung' }); addEventListener('pointerdown', e => { window.__zid = e.pointerId; }, true); });
    await ziehe(w * 0.3, h * 0.7, w * 0.95, h * 0.7); await zu('APD-67/F-22 Zurückwischen während der Messung');
    if (!await oeffne()) return errors;
    await ziehe(w * 0.2, h * 0.6, w * 0.4, h * 0.6); await offen('APD-67/F-22 unter der Hälfte losgelassen während der Messung');
    await ziehe(w * 0.2, h * 0.6, w * 0.4, h * 0.6, { los: false });
    await p.evaluate(([x, y]) => { const t = document.elementFromPoint(x, y) || document.body;
      t.dispatchEvent(new PointerEvent('pointercancel', { pointerId: window.__zid, isPrimary: true, pointerType: 'touch', clientX: x, clientY: y, bubbles: true }));
      t.dispatchEvent(new Event('touchcancel', { bubbles: true })); }, [w * 0.4, h * 0.6]);
    await p.mouse.up(); await ruhig(); await wait(p, 100);
    schritt = 'APD-67/F-22 Loslassen nach dem Abbruch'; await keinTippen(schritt);
    const mz = await p.evaluate(() => { AD.measureOff(); const z = AD.measurement.zeilen; AD.measurement = null; return z; });
    for (const [re, was] of [[/! zeiger down \d+ \d+ mouse \S/, '‚zeiger down‘ mit Lage, Art und Ziel'], [/! zeiger move \d+ \d+ mouse /, '‚zeiger move‘'], [/! zeiger up \d+ \d+ mouse /, '‚zeiger up‘'],
      [/! zeiger cancel \d+ \d+ touch /, '‚zeiger cancel‘'], [/! touchcancel \d+ \S/, '‚touchcancel‘'], [/! nav kandidat phone$/, '‚nav kandidat‘'], [/! nav aktiv phone -?\d+ -?\d+$/, '‚nav aktiv‘ mit Weg'],
      [/! nav fertig weg [\d.]+ tempo -?[\d.]+$/, '‚nav fertig‘'], [/! nav zurück gefedert weg [\d.]+ tempo -?[\d.]+$/, '‚nav zurück gefedert‘'], [/! nav abgebrochen weg [\d.]+ tempo -?[\d.]+$/, '‚nav abgebrochen‘']])
      if (!mz.some(x => re.test(x))) E(`APD-67/F-22 Messung ohne Zeile ${was} (APD-67)`);
    if (titel && mz.some(x => x.includes(titel))) E(`APD-67/F-22 Messung enthält den Text ‚${titel}‘ (nur Längen und ids)`);
    l = await lage();
    if (l.nav || l.liste === l.inhalt) E(`APD-67/F-22 nach dem Abbruch halb (Liste ${l.liste}, Inhalt ${l.inhalt}, ${l.nav || 'keine Bewegung'})`);
    if (l.liste && !await oeffne()) return errors;
    // APD-67/F-23 (seit 4.30.2, APD-67, Messung P-65): Berührung nach Safari (safari.mjs APD-22/S-10) – ab 10 px senkrechter Abweichung rollt Safari
    // und bricht die Berührung ab, wenn die Geste touchmove nicht verhindert. Die gemessenen Züge: waagrecht 136/217/289 px bei 14/14/13 px
    // senkrecht in 180/130/250 ms, über einem Kasten und daneben (oben im Inhalt) – alle gehen zurück; senkrecht rollt Safari weiter.
    const zug = (dx, dy, n, ms) => Array.from({ length: n }, (_, i) => [Math.round(dx * (i + 1) / n), Math.round(dy * (i + 1) / n), Math.round(ms / n)]);
    const zuege = [['136/14 in 180 ms', zug(136, 14, 12, 180)], ['217/14 in 130 ms', zug(217, 14, 10, 130)], ['289/-13 in 250 ms', zug(289, -13, 11, 250)]];
    // daneben: eine Stelle im oberen Teil des Inhalts außerhalb der Kästen, an der die Gestenstelle zuständig ist (gemessen: dt im Kopf)
    const orte = [['neben den Kästen', async () => {
      await p.evaluate(() => document.querySelector('#app > .rolle')?.scrollTo(0, 0)); await wait(p, 150);
      const xy = await p.evaluate(([w, h, k]) => { for (let y = h * 0.15; y < h * 0.6; y += 12) for (let x = w * 0.08; x < w * 0.4; x += 12) {
        const t = document.elementFromPoint(x, y); if (!t || (k && t.closest(k))) continue;
        if (AD.navCandidate({ button: 0, isPrimary: true, target: t })) return [x, y]; } return null; }, [w, h, kasten]);
      if (!xy) E('APD-67/F-23 Vorbereitung: keine Stelle neben den Kästen, an der zurückgewischt werden kann');
      return xy;
    }]];
    if (kasten) orte.unshift([`über ${kasten}`, async () => {
      await p.evaluate(s => document.querySelector(s)?.scrollIntoView({ block: 'center' }), kasten); await wait(p, 150);
      const b = await box(kasten);
      // seit 4.37.0: bei großer Schrift kann ein Kasten höher als der Bildschirm sein – dann zählt sein sichtbarer Teil
      if (!b || b.t > h - 20 || b.b < 20) { E(`APD-67/F-23 Vorbereitung: ${kasten} nicht sichtbar`); return null; }
      return [Math.min(b.x, w * 0.4), Math.min(Math.max(b.y, b.t + 10, 20), b.b - 10, h - 20)];
    }]);
    for (const [wo, ort] of orte) for (const [wie, schritte] of zuege) {
      const xy = await ort(); if (!xy) break;
      // APD-82: sah die App den Zug unter Last nicht schnell (Loslassen zu spät), bis zu dreimal neu
      let r, t = [];
      for (let k = 0; k < 3; k++) {
        await spurStart(); r = await safariWischen(p, xy[0], xy[1], schritte); tempo = await spurTempo(); await ruhig(); await wait(p, 100);
        schritt = `APD-67/F-23 ${wo} ${wie}`; await keinTippen(schritt);
        l = await lage(); t.push(tempo.toFixed(2));
        if ((l.liste && !l.inhalt) || tempo >= 0.3 || r.abgebrochen) break;
      }
      if (!l.liste || l.inhalt) E(`APD-67/F-23 Zurückwischen mit Berührung ${wo} (${wie}): ${r.abgebrochen ? 'Safari rollt und bricht ab (pointercancel)' : 'nicht zurück'} – die Seite federt zurück (Ziel ${r.ziel}, Tempo ${t.join('/')} px/ms, APD-67)`);
      if (l.liste && !await oeffne()) return errors;
    }
    // APD-67/H-5: die Messung zeigt, ob Safari das Rollen noch erlaubt (‚touchmove verhindert‘ nach der Entscheidung)
    { const xy = await orte.at(-1)[1](); if (xy) {
      await p.evaluate(() => AD.measureStart({ app: 'Prüfung' })); await safariWischen(p, xy[0], xy[1], zuege[0][1]); await ruhig(); await wait(p, 100);
      const mz = await p.evaluate(() => { AD.measureOff(); const z = AD.measurement.zeilen; AD.measurement = null; return z; });
      if (!mz.some(x => x.endsWith('! touchmove verhindert'))) E('APD-67/F-23 Messung ohne Zeile ‚touchmove verhindert‘ (APD-67)');
      if ((await lage()).liste && !await oeffne()) return errors; } }
    const senk = await safariWischen(p, w * 0.3, h * 0.7, zug(4, -120, 10, 160)); await ruhig(); await wait(p, 100);
    if (!senk.abgebrochen || !senk.gerollt) E(`APD-67/F-23 senkrecht mit Berührung rollt nicht (gerollt ${senk.gerollt} px) – vor der Entscheidung darf nichts das Rollen verhindern`);
    await offen('APD-67/F-23 senkrecht gewischt');
    // APD-61/F-20: Escape (VoiceOver ‚Zurück‘) geht zurück
    await p.evaluate(() => document.activeElement?.blur?.());
    await p.keyboard.press('Escape'); await ruhig(); await wait(p, 100);
    await zu('APD-61/F-20 Escape bzw. VoiceOver-‚Zurück‘');
    return errors;
  }
  // iPad – seit 4.45.0 (APD-97, R-7.5) hoch wie quer: die Seitenleiste steht fest neben dem Inhalt, keine Abdunkelung mehr
  {
    // APD-68/Q-1 bis APD-68/Q-12 (seit 4.31.0, APD-68 Variante B ‚Mitschieben‘, Testfall-Liste notes/APD-68 Testfall-Liste.md): quer steht die Seitenleiste fest
    // links; ausgeblendet holt Wischen nach rechts von überall im Inhalt sie herein – der Inhalt rückt mit dem Finger nach rechts, fertig
    // nach halber Breite oder schnellem Wischen, dann rastet sie ein und der Inhalt wird schmaler (oberster Kasten bleibt); sonst federt
    // sie zurück. Ausblenden quer nur mit panel-left (gleitet); nach links wischen blendet sie nie aus – auf einer Kachel zeigt es die Wischaktionen
    // (seit 4.60.0, APD-30/V-1, R-7.8).
    const fest = l => l.seite && l.sideX >= 0 && Math.abs(l.appX - (l.sideX + l.sideW + 4)) <= 2;
    const da = async (soll, wo) => { l = await lage();
      if (soll ? !fest(l) : (l.seite || Math.abs(l.appX) > 1)) E(`${wo}: Seitenleiste ${l.seite ? `da (bei ${l.sideX} px, Inhalt bei ${l.appX} px)` : `weg (Inhalt bei ${l.appX} px)`}, soll ${soll ? 'fest da' : 'weg, Inhalt ganz breit'}`); };
    // oberster sichtbarer Kasten im Rollbereich (Nummer und Abstand zum oberen Rand) – bleibt beim Ein- und Ausblenden (R-8.1)
    const oben = () => p.evaluate(k => { const r = document.querySelector('#app > .rolle'); if (!r) return null; const top = r.getBoundingClientRect().top;
      const alle = [...r.querySelectorAll(k || '.box')]; const i = alle.findIndex(b => b.getBoundingClientRect().bottom > top + 1);
      return i < 0 ? null : { i, ab: Math.round(alle[i].getBoundingClientRect().top - top) }; }, kasten);
    const gleich = (a, b) => !a || !b || (a.i === b.i && Math.abs(a.ab - b.ab) <= 3);
    const zu = async wo => { const z = await box('#sideHide'); if (!z) { E(`${wo}: panel-left in der Seitenleiste fehlt`); return; } await p.mouse.click(z.x, z.y); await ruhig(); await wait(p, 100); };
    await da(true, 'APD-68/Q-1 Start (quer und hoch)');
    if (!/pan-y/.test(l.ta) || /pan-x|manipulation|auto/.test(l.ta)) E(`APD-68/Q-1 touch-action des Inhalts ‚${l.ta}‘ – waagrecht muss das Wischen bei der App ankommen (pan-y, 13)`);
    // APD-68/Q-2: nach links auf der festen Seitenleiste – sie bleibt
    // schnell, damit es kein langes Drücken auf einer Kachel wird (Kontextmenü)
    await ziehe(l.sideX + l.sideW * 0.8, h * 0.7, 10, h * 0.7, { schnell: true });
    if ((await lage()).menue) { await tippeLayer(); await wait(p, 200); }
    // seit 4.60.0 (APD-30/V-1, R-7.8): auf einer Kachel ist das ein Durchwischen – die Sprechblase fragt; ‚Abbrechen‘, dann die Kachel mit Esc schließen
    const abbrechen = p.locator('.pop:not(.zu-geist) button', { hasText: /^Abbrechen$/ });
    if (await abbrechen.count()) { await abbrechen.first().click(); await ruhig(); await wait(p, 100); }
    if (await p.locator('.ad-swipeactions-actions').count()) { await p.keyboard.press('Escape'); await ruhig(); await wait(p, 100); }
    await da(true, 'APD-68/Q-2 nach links auf der Seitenleiste');
    // APD-68/Q-3: panel-left blendet aus – sie gleitet hinaus, der Inhalt wird ganz breit, der oberste Kasten bleibt
    await p.evaluate(() => { const r = document.querySelector('#app > .rolle'); r?.scrollTo(0, Math.min(900, r.scrollHeight / 3)); }); await wait(p, 150);
    let vorher = await oben();
    { const z = await box('#sideHide');
      if (z) { await aufzeichnen(); await p.mouse.click(z.x, z.y); const bf = await bilder();
        if (!l.ruhig && !bf.some(x => (x.sideX < -1 && x.sideX > -400) || schiebt(x.sideA))) E(`APD-68/Q-3 panel-left: die Seitenleiste gleitet nicht hinaus (bei ${[...new Set(bf.map(x => Math.round(x.sideX)))].join(' ')} px)`);
        await ruhig(); await wait(p, 100); } }
    await da(false, 'APD-68/Q-3 panel-left in der Seitenleiste');
    let nachher = await oben();
    if (!gleich(vorher, nachher)) E(`APD-68/Q-3 beim Ausblenden springt der Inhalt (oberster Kasten ${vorher?.i}/${vorher?.ab} px → ${nachher?.i}/${nachher?.ab} px)`);
    // APD-68/Q-4: halb ziehen – Seitenleiste folgt dem Finger, der Inhalt rückt mit; unter der Hälfte langsam losgelassen → federt zurück
    await ziehe(w * 0.45, h * 0.75, w * 0.45 + 140, h * 0.75, { los: false }); await wait(p, 60);
    l = await lage();
    if (!l.seite) E('APD-68/Q-4 beim Ziehen kommt die Seitenleiste nicht');
    else if (!l.ruhig && !(l.sideX < 0 && l.sideX > -l.sideW)) E(`APD-68/Q-4 die Seitenleiste folgt dem Finger nicht (bei ${l.sideX} px, Breite ${l.sideW})`);
    if (!l.ruhig && Math.abs(l.appX - 140) > 30) E(`APD-68/Q-4 der Inhalt rückt nicht mit dem Finger (bei ${l.appX} px statt etwa 140)`);
    await wait(p, 150); await p.mouse.up(); await ruhig(); await wait(p, 100);
    await da(false, 'APD-68/Q-4 unter der Hälfte losgelassen');
    // APD-68/Q-5: über die halbe Breite – rastet ein, Inhalt schmaler, oberster Kasten bleibt
    vorher = await oben();
    await ziehe(w * 0.4, h * 0.75, w * 0.4 + 330, h * 0.78);
    await da(true, 'APD-68/Q-5 aus der Mitte über die halbe Breite');
    l = await lage();
    if (l.seite && Math.abs((w - l.appX) - (await p.evaluate(() => document.getElementById('app').getBoundingClientRect().width))) > 2) E('APD-68/Q-5 der Inhalt wird nicht schmaler (reicht über den rechten Rand)');
    nachher = await oben();
    if (!gleich(vorher, nachher)) E(`APD-68/Q-5 beim Einrasten springt der Inhalt (oberster Kasten ${vorher?.i}/${vorher?.ab} px → ${nachher?.i}/${nachher?.ab} px)`);
    if (await box(seitenKnopf)) E(`APD-68/Q-5 nach dem Einrasten steht noch ${seitenKnopf} im Kopf`);
    // APD-68/Q-6: kurz und schnell
    await zu('APD-68/Q-6 Vorbereitung');
    const t6 = await schnellerZug(() => ziehe(w * 0.5, h * 0.75, w * 0.5 + 110, h * 0.75, { schnell: true }), async () => (await lage()).seite);
    await da(true, 'APD-68/Q-6 kurz und schnell nach rechts' + t6);
    // APD-68/Q-7: Vorrang – senkrecht, schräg (mehr senkrecht), nach links: nichts
    await zu('APD-68/Q-7 Vorbereitung');
    await ziehe(w * 0.6, h * 0.75, w * 0.6 + 4, h * 0.35); await da(false, 'APD-68/Q-7 senkrecht');
    await ziehe(w * 0.5, h * 0.6, w * 0.5 + 40, h * 0.6 - 90); await da(false, 'APD-68/Q-7 schräg (mehr senkrecht)');
    await ziehe(w * 0.8, h * 0.6, w * 0.3, h * 0.6); await da(false, 'APD-68/Q-7 nach links');
    // APD-68/Q-8: offenes Menü – keine Geste
    if (menue) {
      await p.click(menue); await wait(p, 300);
      await ziehe(w * 0.4, h * 0.85, w * 0.95, h * 0.85); await da(false, 'APD-68/Q-8 Wischen bei offenem Menü');
      if ((await lage()).menue) { await tippeLayer(); await wait(p, 200); }
    }
    // APD-68/Q-9: Berührung nach Safari (APD-67/S-10), 14 px senkrecht – Safari bricht nicht ab, die Seitenleiste kommt; senkrecht rollt Safari
    const zug = (dx, dy, n, ms) => Array.from({ length: n }, (_, i) => [Math.round(dx * (i + 1) / n), Math.round(dy * (i + 1) / n), Math.round(ms / n)]);
    { const r = await safariWischen(p, w * 0.45, h * 0.6, zug(320, 14, 14, 250)); await ruhig(); await wait(p, 100);
      await keinTippen('APD-68/Q-9 Berührung');
      if (r.abgebrochen) E('APD-68/Q-9 Hereinwischen mit Berührung: Safari rollt und bricht ab (pointercancel, APD-67)');
      await da(true, 'APD-68/Q-9 Berührung leicht schräg'); }
    await zu('APD-68/Q-9 Vorbereitung senkrecht');
    { const r = await safariWischen(p, w * 0.6, h * 0.7, zug(4, -120, 10, 160)); await ruhig(); await wait(p, 100);
      if (!r.abgebrochen || !r.gerollt) E(`APD-68/Q-9 senkrecht mit Berührung rollt nicht (gerollt ${r.gerollt} px)`);
      await da(false, 'APD-68/Q-9 senkrecht mit Berührung'); }
    // APD-68/Q-10: Messung – ‚nav kandidat fest‘ … ‚nav fertig‘
    await p.evaluate(() => AD.measureStart({ app: 'Prüfung' }));
    await ziehe(w * 0.4, h * 0.75, w * 0.4 + 330, h * 0.75);
    { const mz = await p.evaluate(() => { AD.measureOff(); const z = AD.measurement.zeilen; AD.measurement = null; return z; });
      if (!mz.some(x => x.endsWith('! nav kandidat fest')) || !mz.some(x => /! nav fertig/.test(x))) E('APD-68/Q-10 Messung ohne ‚nav kandidat fest‘ bzw. ‚nav fertig‘'); }
    await da(true, 'APD-68/Q-10 Wischen mit Messung');
    // APD-68/Q-11: Drehen während des Ziehens – bricht ab, Zustand bleibt (weg), auch nach dem Zurückdrehen
    await zu('APD-68/Q-11 Vorbereitung');
    await ziehe(w * 0.45, h * 0.75, w * 0.45 + 160, h * 0.75, { los: false });
    await p.setViewportSize({ width: h, height: w }); await wait(p, 400);
    await p.mouse.up(); await ruhig(); await wait(p, 300);
    await keinTippen('APD-68/Q-11 Loslassen nach dem Drehen');
    l = await lage();
    if (l.nav) E(`APD-68/Q-11 nach dem Drehen beim Ziehen läuft noch ${l.nav}`);
    if (l.seite) E('APD-68/Q-11 nach dem Drehen beim Ziehen ist die Seitenleiste da');
    await p.setViewportSize({ width: w, height: h }); await wait(p, 500);
    await da(false, 'APD-68/Q-11 Drehen beim Ziehen und zurück');
    // APD-68/Q-12: panel-left im Kopf blendet ein – sie gleitet herein (Ende: fest da, wie beim Start)
    const k = await box(seitenKnopf);
    if (k) {
      await aufzeichnen(); await p.mouse.click(k.x, k.y); const bf = await bilder();
      if (!l.ruhig && !bf.some(x => (x.sideX < -1 && x.sideX > -400) || schiebt(x.sideA))) E(`APD-68/Q-12 panel-left: die Seitenleiste gleitet nicht herein (bei ${[...new Set(bf.map(x => Math.round(x.sideX)))].join(' ')} px)`);
      await ruhig(); await wait(p, 100);
    } else E(`APD-68/Q-12 Vorbereitung: ${seitenKnopf} fehlt`);
    await da(true, 'APD-68/Q-12 panel-left im Kopf');
    return errors;
  }
  return errors;
}

// R-4.6 Fenster in der Mitte, nach unten ziehen – auf iPad und iPhone gleich (seit 5.0.0, APD-151; Testfall-Liste notes/APD-151 Testfall-Liste.md
// APD-151/M-1 bis M-18, dazu notes/APD-149 0008 Testfall-Listen v5.md Abschnitt 5: M-17 bis M-20; davor iPad seit 4.38.0, Testfall-Liste
// notes/APD-72 Testfall-Liste.md APD-72/D-1 bis APD-72/D-21). Eine Prüfung für iPad und iPhone, hoch und quer: open() öffnet ein Fenster,
// change() ändert darin etwas (fehlt es, ist das Fenster ohne Eingaben, z. B. die Vorschau), field = ein Feld darin (Tastatur mit dem Safari-Modell,
// tests/safari.mjs, für diese Fälle eingesetzt und wieder herausgenommen), ok = Häkchen, das ohne Änderung schließt (APD-72/D-11; nur wo die App es
// angibt), rebuild() baut die Seite bei offenem Fenster neu auf (APD-151/M-16, z. B. render() der App), replace() ersetzt das offene Fenster durch ein
// anderes (APD-151/M-13, H-3 der AD-Bean presentation).
// Das Fenster steht im sichtbaren Bereich in der Mitte, so hoch wie sein Inhalt (oben und unten mindestens 10 px bzw. die sicheren Ränder, zu hoher
// Inhalt rollt, der Kopf steht still), Breite nach R-4.8, Ecken rundum, Abdunkelung 0,35, die Seite bleibt groß; es gleitet von unten herein
// (‚Bewegung reduzieren‘: überblendet) und hinaus; Ziehen am Kopf folgt dem Finger, die Abdunkelung wird heller, es federt zurück, weit oder schnell
// schließt, im gerollten Inhalt bleibt es, waagerecht bleibt es; mit Änderungen federt es zurück und fragt am x; Antippen der Abdunkelung schließt
// nicht, Escape wie x; Drehen lässt es offen in der Mitte (mit Fokus im Feld ganz sichtbar); eine Eingabe ändert weder Breite noch Lage; Tastatur:
// das Fenster gleitet über sie, das Feld steht 16 px darüber, nach dem Schließen ist es wieder so hoch wie vorher (R-4.5, APD-151/M-19).
// Bis 4.71.1 prüfte sie im iPhone-Aufbau das Blatt (APD-61 Teil 2, B1–B24). Meldungen: APD-72/D-n, dazu APD-151/M-n, wo der Fall neu ist.
export async function checkSheet(p, { open, change = null, field = null, ok = null, rebuild = null, replace = null, where = '' } = {}) {
  const errors = [], ER = (r, t) => errors.push(`${where ? where + ': ' : ''}${r} ${t}`), E = t => ER('R-4.6', t), E45 = t => ER('R-4.5', t);
  const nr = (d, m = '') => [d && `APD-72/${d}`, m && `APD-151/${m}`].filter(Boolean).join(' · ');
  const ruhig = async () => { await wait(p, 120); await navFertig(p); await wait(p, 120); };
  // Lage auf dem Bildschirm (top, bottom gegen den sichtbaren Bereich – im Safari-Modell meldet visualViewport seine Verschiebung)
  const lage = () => p.evaluate(() => {
    const d = document.getElementById('dlg'), r = d.getBoundingClientRect(), cs = getComputedStyle(d), H = document.documentElement, vv = visualViewport;
    const o = vv?.offsetTop || 0, body = d.querySelector('.dlg-body'), kopf = d.querySelector('.dlg-head')?.getBoundingClientRect();
    const seite = [document.getElementById('app'), document.getElementById('side')].filter(e => e && e.getClientRects().length && getComputedStyle(e).position === 'fixed');
    const t = cs.translate && cs.translate !== 'none' ? parseFloat(cs.translate.split(' ')[1]) || 0 : 0;
    const probe = document.body.appendChild(document.createElement('i'));
    probe.style.cssText = 'position:fixed;visibility:hidden;padding:var(--safe-top) var(--safe-right) var(--safe-bottom) var(--safe-left);background-color:var(--dlg-bg)';
    const pc = getComputedStyle(probe), soll = pc.backgroundColor, safeTop = parseFloat(pc.paddingTop) || 0, safeBottom = parseFloat(pc.paddingBottom) || 0;
    const seitlich = Math.max(12, parseFloat(pc.paddingLeft) || 0, parseFloat(pc.paddingRight) || 0); probe.remove();
    // leerer Platz unter dem Inhalt: Unterkante des letzten Elements (mit Rand) bis zur Unterkante des Inhalts (ohne Innenabstand)
    let leer = 0;
    if (body && d.open) {
      const b = body.getBoundingClientRect(), bs = getComputedStyle(body), kinder = [...body.children].filter(e => e.getClientRects().length);
      const ende = kinder.length ? Math.max(...kinder.map(e => e.getBoundingClientRect().bottom + (parseFloat(getComputedStyle(e).marginBottom) || 0))) : b.top;
      if (body.scrollTop + body.clientHeight >= body.scrollHeight - 1) leer = Math.round(b.bottom - parseFloat(bs.paddingBottom) - parseFloat(bs.borderBottomWidth) - ende);
    }
    const kb = !!window.__safari?.offen, sichtbar = Math.round(window.__safari ? __safari.hoehe() : vv?.height || innerHeight);
    const schleier = document.querySelector('.sheet-scrim'), a = document.activeElement;
    return { open: d.open, top: Math.round(r.top - o), bottom: Math.round(r.bottom - o), left: Math.round(r.left), right: Math.round(r.right), width: +r.width.toFixed(1), height: Math.round(r.height), t: Math.round(t),
      radien: ['TopLeft', 'TopRight', 'BottomLeft', 'BottomRight'].map(k => parseFloat(cs[`border${k}Radius`]) || 0), wide: d.classList.contains('wide'),
      phone: H.classList.contains('phone'), blatt: H.classList.contains('sheet-open'), faehrt: H.classList.contains('sheet-gliding'),
      zurueck: H.classList.contains('blatt-zurueck') || seite.some(e => { const s = getComputedStyle(e).scale; return s && s !== 'none' && parseFloat(s) < 0.99; }),
      sichtbar, h: innerHeight, w: innerWidth, frei: innerWidth - 2 * seitlich, oben: Math.max(10, safeTop), unten: Math.max(10, kb ? 0 : safeBottom), kb, leer,
      rollt: body ? body.scrollHeight > body.clientHeight + 1 : false, kopfTop: kopf ? Math.round(kopf.top - o) : null,
      pop: [...document.querySelectorAll('.pop button')].map(b => b.textContent.trim()), geist: !!document.querySelector('.sheet-ghost'),
      bg: cs.backgroundColor, soll, quer: matchMedia('(orientation: landscape) and (max-height: 500px)').matches,
      fBody: parseFloat(getComputedStyle(H).getPropertyValue('--f-body')) || 1,
      // APD-72: Abdunkelung (Schleier) und ob die Seite dahinter sich bewegt (verschoben bzw. verkleinert)
      schleier: +(+getComputedStyle(schleier || document.body).opacity || 0).toFixed(3), schleierVerborgen: schleier?.getAttribute('aria-hidden') === 'true',
      backdrop: getComputedStyle(d, '::backdrop').backgroundColor,
      seiteBewegt: seite.some(e => { const c = getComputedStyle(e); return (c.translate && c.translate !== 'none' && !/^0px( 0px)?$/.test(c.translate)) || (c.scale && c.scale !== 'none' && c.scale !== '1'); }),
      fokus: !!a?.matches?.('#dlg input, #dlg textarea'), fokusImFenster: d.contains(a), name: d.getAttribute('aria-labelledby') ? document.getElementById(d.getAttribute('aria-labelledby'))?.textContent.trim() || '' : d.getAttribute('aria-label') || '' };
  });
  const text = l => `${l.left}–${l.right} × ${l.top}–${l.bottom} px von ${l.w} × ${l.sichtbar}${l.rollt ? ', Inhalt rollt' : ''}`;
  // in der Mitte, ganz sichtbar: waagerecht mittig, oben und unten mindestens 10 px bzw. die sicheren Ränder; passt der Inhalt, gleich viel Rand oben und unten
  const mitte = l => {
    const ro = l.top - l.oben, ru = l.sichtbar - l.bottom - l.unten;
    return Math.abs(l.left - (l.w - l.right)) <= 2 && l.left >= 1 && ro >= -1 && ru >= -1 && (l.rollt || Math.abs(ro - ru) <= 2);
  };
  const ganz = l => l.top >= l.oben - 1 && l.bottom <= l.sichtbar - l.unten + 1 && Math.abs(l.left - (l.w - l.right)) <= 2;
  const kopf = async () => { const b = await p.locator('#dlg .dlg-head h3').boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
  // Ziehen mit dem Zeiger: langsam (danach still, Tempo 0) oder schnell (kurz und ohne Pause)
  const zieh = async ({ x, y }, dx, dy, schnell = false) => {
    await p.mouse.move(x, y); await p.mouse.down();
    if (schnell) {
      // in einem Zug in der Seite mit festen Zeitstempeln (je 8 ms): unter Last kamen Mausbewegungen bzw. Ereignisse so verzögert an,
      // dass beim Loslassen kein Tempo mehr blieb
      await p.mouse.up();
      const mitten = await p.evaluate(({ x, y, dx, dy }) => {
        const d = document.getElementById('dlg'), el = document.elementFromPoint(x, y), opt = (cx, cy) => ({ bubbles: true, cancelable: true, composed: true, isPrimary: true, pointerId: 77, pointerType: 'touch', button: 0, clientX: cx, clientY: cy });
        const t0 = performance.now(), sende = (art, cx, cy, i) => { const e = new PointerEvent(art, opt(cx, cy)); Object.defineProperty(e, 'timeStamp', { value: t0 + 8 * i }); el.dispatchEvent(e); };
        sende('pointerdown', x, y, 0);
        for (let i = 1; i <= 4; i++) sende('pointermove', x + dx * i / 4, y + dy * i / 4, i);
        const t = getComputedStyle(d).translate, m = t && t !== 'none' ? Math.round(parseFloat(t.split(' ')[1]) || 0) : 0;
        const zieht = document.documentElement.classList.contains('sheet-dragging');
        sende('pointerup', x + dx, y + dy, 5);
        window.__b4 = `getroffen ${el.id || el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : ''}, ${zieht ? 'gezogen' : 'nicht gezogen'} ${m} px`;
        return m;
      }, { x, y, dx, dy });
      await ruhig();
      return { ...(await lage()), t: mitten };
    }
    else { await p.mouse.move(x + dx * 0.1, y + dy * 0.1, { steps: 3 }); await p.mouse.move(x + dx, y + dy, { steps: 10 }); await wait(p, 160); }
    const mitten = await lage();
    await p.mouse.up();
    await ruhig();
    return mitten;
  };
  const zu = async () => { const l = await lage(); if (!l.open) return; await p.evaluate(() => document.getElementById('dlg').close()); await ruhig(); };
  const auf = async () => { await zu(); await open(); await ruhig(); return lage(); };
  const weg = async (was) => {
    // unter Last (voller Lauf, WebKit) endet das Hinausgleiten verspätet – bis zu 3 s auf das Schließen warten
    await p.waitForFunction(() => !document.getElementById('dlg').open, null, { timeout: 3000 }).catch(() => {});
    const l = await lage();
    if (l.open) { E(`${was}: das Fenster bleibt offen (${l.t} px versetzt, ${await p.evaluate(() => document.documentElement.className)}${l.pop.length ? ', Rückfrage offen' : ''})`); await zu(); return false; }
    // seit 4.49.0 (APD-85 Teil 3, APD-85/Z-4): statt fester 600 ms warten, bis Fenster und Abbild weg sind und keine Bewegung mehr läuft (höchstens 5 s)
    await warteBis(p, () => !document.documentElement.classList.contains('sheet-open') && !document.querySelector('.sheet-ghost') && !document.getAnimations().some(a => a.playState === 'running'), { max: 5000 });
    const n = await lage();
    if (n.blatt || n.zurueck || n.schleier) E(`${was}: nach dem Schließen bleibt die Seite abgedunkelt bzw. zurückgewichen`);
    if (n.geist) E(`${was}: das Abbild des Fensters bleibt nach dem Schließen stehen`);
    return true; };
  // Form und Lage (APD-72/D-1, APD-151/M-1, M-2, M-10): in der Mitte, Höhe nach Inhalt, Breite nach R-4.8, Ecken rundum, Abdunkelung, die Seite bleibt
  const form = (l, was) => {
    const M = l.phone && l.quer ? 'M-10' : 'M-1';   // APD-151/M-10: iPhone quer
    if (!mitte(l)) E(`${nr('D-1', M)} ${was}: das Fenster steht nicht in der Mitte des sichtbaren Bereichs bzw. nicht ganz darin (${text(l)}, Rand oben ${l.oben}, unten ${l.unten} px)`);
    if (!l.rollt && l.leer > 4) E(`${nr('', M)} ${was}: das Fenster ist höher als sein Inhalt (${l.leer} px leer unter dem Inhalt, ${text(l)})`);
    // R-4.8; schmaler, wenn der Bildschirm es verlangt – auch außerhalb der sicheren Ränder (R-1.7, iPhone quer), mindestens 12 px Rand
    const min = Math.min(Math.max(480, 480 * l.fBody), 0.9 * l.w, l.frei), max = l.wide ? Math.min(1100, l.frei) : Math.min(0.9 * l.w, l.frei);
    if (l.width > max + 1 || (!l.wide && l.width < min - 1)) E(`${nr('', M)} ${was}: das Fenster ist ${l.width} px breit – R-4.8: ${l.wide ? `höchstens ${Math.round(max)}` : `${Math.round(min)} bis ${Math.round(max)}`} px bei ${l.w} px (frei ${l.frei} px)`);
    if (!l.radien.every(x => x >= 12)) E(`${nr('', M)} ${was}: das Fenster hat nicht rundum runde Ecken (${l.radien.join(' ')} px)`);
    if (Math.abs(l.schleier - 0.35) > 0.02) E(`${nr('D-1', M)} ${was}: Abdunkelung ${l.schleier} statt 0,35`);
    if (!/rgba\(0, 0, 0, 0\)|transparent/.test(l.backdrop)) E(`${nr('D-1')} ${was}: ::backdrop dunkelt zusätzlich ab (${l.backdrop})`);
    if (l.zurueck || l.seiteBewegt) E(`${nr('D-2', M)} ${was}: die Seite dahinter weicht zurück bzw. bewegt sich`);
  };

  // APD-72/D-1, APD-151/M-1, M-2, M-10 Form und Öffnen
  await zu();
  await open();
  const frueh = await lage();
  await ruhig();
  let l = await lage();
  if (!l.open) { E('das Fenster öffnet nicht'); return errors; }
  const reduziert = await p.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const ansicht = `${l.phone ? 'iPhone' : 'iPad'} ${l.w > l.h ? 'quer' : 'hoch'}`;
  if (!l.blatt) E(`${nr('D-1')} html.sheet-open fehlt`);
  form(l, 'nach dem Öffnen');
  if (l.t) E(`${nr('D-1', 'M-1')} das Fenster ruht nicht an seinem Platz (${l.t} px versetzt)`);
  if (l.bg !== l.soll) E(`${nr('D-20')} Hintergrund des Fensters ${l.bg} statt --dlg-bg (${l.soll})`);
  if (reduziert && frueh.t) E(`${nr('D-13', 'M-14')} ‚Bewegung reduzieren‘: das Fenster gleitet (${frueh.t} px) statt überzublenden`);
  if (!reduziert && frueh.t < 20 && !frueh.faehrt) E(`${nr('D-1', 'M-1')} das Fenster gleitet nicht von unten herein (kurz nach dem Öffnen ${frueh.t} px versetzt, keine Bewegung)`);
  // APD-151/M-15 (R-1.8): der Fokus steht im Fenster, es heißt wie sein Titel, die Abdunkelung ist nicht im VoiceOver-Baum
  if (!l.fokusImFenster) ER('R-1.8', `${nr('', 'M-15')} nach dem Öffnen steht der Fokus nicht im Fenster`);
  if (!l.name) ER('R-1.8', `${nr('', 'M-15')} das Fenster hat keinen Namen (aria-labelledby)`);
  if (!l.schleierVerborgen) ER('R-1.8', `${nr('', 'M-15')} die Abdunkelung steht im VoiceOver-Baum (aria-hidden fehlt)`);
  // APD-151/M-3: zu hoher Inhalt rollt, Fensterkopf und Fenster stehen still
  if (l.rollt) {
    const y = await p.evaluate(() => { const b = document.querySelector('#dlg .dlg-body'); b.scrollTop = Math.min(400, b.scrollHeight - b.clientHeight); return b.scrollTop; });
    await wait(p, 300);
    const n = await lage();
    if (y < 1 || Math.abs(n.kopfTop - l.kopfTop) > 1 || Math.abs(n.top - l.top) > 1) E(`${nr('', 'M-3')} beim Rollen des Inhalts (${y} px) steht der Fensterkopf nicht still (${l.kopfTop} → ${n.kopfTop} px, Fenster ${l.top} → ${n.top} px)`);
    await p.evaluate(() => { document.querySelector('#dlg .dlg-body').scrollTop = 0; }); await wait(p, 100);
  }
  // APD-72/D-14 (APD-72): Anfassen mitten im Gleiten – hält dort an und folgt dem Finger (die Bewegung wird dazu angehalten, damit der Fall
  // nicht von der Last abhängt)
  if (!reduziert) {
    await zu(); await open();
    // ein Viertel der Zeit: das Fenster ist schon zu sehen, aber noch nicht oben
    const mitten = await p.evaluate(() => { const a = document.getAnimations().filter(x => x.effect?.target?.id === 'dlg');
      a.forEach(x => { x.pause(); x.currentTime = x.effect.getTiming().duration / 4; });
      const t = getComputedStyle(document.getElementById('dlg')).translate; return { n: a.length, t: Math.round(parseFloat((t || '').split(' ')[1]) || 0) }; });
    if (!mitten.n || mitten.t < 20) E(`${nr('D-14')} Vorbereitung: kein Gleiten nach dem Öffnen (${mitten.n} Bewegungen, ${mitten.t} px)`);
    else {
      const b = await p.locator('#dlg .dlg-head').boundingBox(), x = b.x + b.width / 2, y = Math.min(b.y + b.height / 2, (p.viewportSize()?.height || 9999) - 40);
      await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x, y + 30, { steps: 6 }); await wait(p, 200);
      const h = await lage();
      if (h.faehrt || Math.abs(h.t - (mitten.t + 30)) > 12) E(`${nr('D-14')} Anfassen mitten im Gleiten: das Fenster hält nicht an bzw. folgt dem Finger nicht (${h.t} px statt ${mitten.t + 30} px${h.faehrt ? ', gleitet weiter' : ''})`);
      await p.mouse.up(); await ruhig();
      const n = await lage();
      if (!n.open) E(`${nr('D-14')} Anfassen mitten im Gleiten schließt das Fenster`);
      else if (n.t) E(`${nr('D-14')} nach dem Anfassen mitten im Gleiten federt es nicht zurück (${n.t} px)`);
    }
    l = await auf();
  }

  // APD-72/D-2, APD-151/M-4 ein Stück ziehen, langsam loslassen: nur das Fenster folgt dem Finger, die Abdunkelung wird heller, federt zurück
  let m = await zieh(await kopf(), 0, 120);
  if (Math.abs(m.t - 120) > 12) E(`${nr('D-2', 'M-4')} das Fenster folgt dem Finger nicht (${m.t} px statt 120 px)`);
  if (reduziert && Math.abs(m.t - 120) > 12) E(`${nr('D-13', 'M-14')} ‚Bewegung reduzieren‘: das Ziehen folgt dem Finger nicht`);
  if (!(m.schleier < l.schleier - 0.01)) E(`${nr('D-2', 'M-4')} die Abdunkelung wird beim Ziehen nicht heller (${m.schleier} bei ${l.schleier})`);
  if (m.zurueck || m.seiteBewegt) E(`${nr('D-2', 'M-4')} beim Ziehen bewegt sich die Seite dahinter`);
  l = await lage();
  if (!l.open) { E(`${nr('D-2', 'M-4')} ein Stück ziehen schließt das Fenster`); l = await auf(); }
  else if (l.t || !mitte(l)) E(`${nr('D-2', 'M-4')} das Fenster federt nicht zurück in die Mitte (${l.t} px, ${text(l)})`);
  // APD-108/W-9 (seit 4.50.0; seit 5.0.0 auch am iPad): das Fenster über einem Kästchen bzw. Schalter (label) 60 px ziehen und loslassen – es federt
  // zurück; der Klick, den Safari KLICK_NACH ms nach dem Loslassen an das Element unter dem Aufsetzen schickt, schaltet nichts um (Wischen tippt nie an)
  if (l.open) {
    const w9 = await p.evaluate(async KLICK_NACH => {
      const warte = ms => new Promise(r => setTimeout(r, ms));
      const lab = [...document.querySelectorAll('#dlg .dlg-body label')].find(x => x.control?.type === 'checkbox' && x.getClientRects().length && x.getBoundingClientRect().bottom < innerHeight - 70);
      if (!lab) return null;
      const box = lab.control, vor = box.checked, r = lab.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + Math.min(r.height / 2, 20);
      const ev = (typ, dy) => lab.dispatchEvent(new PointerEvent(typ, { pointerId: 4109, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y + dy,
        button: 0, buttons: typ === 'pointerup' ? 0 : 1, bubbles: true, cancelable: true, composed: true }));
      ev('pointerdown', 0); for (let i = 1; i <= 6; i++) { await warte(20); ev('pointermove', 10 * i); }
      await warte(160); ev('pointerup', 60); await warte(KLICK_NACH); if (lab.isConnected) lab.click(); await warte(30);
      return { name: lab.textContent.trim().slice(0, 40), umgeschaltet: box.checked !== vor };
    }, KLICK_NACH);
    await ruhig();
    if (w9?.umgeschaltet) E(`APD-108/W-9 Fenster über ‚${w9.name}‘ 60 px gezogen und losgelassen: der Klick danach schaltet um (Wischen tippt nie an)`);
    l = await lage();
    if (!l.open) E('APD-108/W-9 60 px ziehen schließt das Fenster');
    if (!l.open || w9?.umgeschaltet) l = await auf();
  }
  // APD-72/D-7 waagerecht ziehen: bleibt
  m = await zieh(await kopf(), 140, 10);
  if (m.t) E(`${nr('D-7')} waagerecht ziehen bewegt das Fenster (${m.t} px)`);
  if (!(await lage()).open) { E(`${nr('D-7')} waagerecht ziehen schließt das Fenster`); await auf(); }
  // APD-72/D-8 (APD-72): im Zug nach oben über den Platz hinaus – Gummiband, federt zurück (erst nach unten: nur so beginnt der Zug)
  // der waagerechte Mauszug davor (D-7) hat den Titel markiert – ein Mauszug auf einer Markierung zieht sie (der Finger am Gerät nicht)
  await p.evaluate(() => getSelection().removeAllRanges());
  { const k = await kopf(), hoch = Math.round(Math.min(60, k.y - 4));
    await p.mouse.move(k.x, k.y); await p.mouse.down(); await p.mouse.move(k.x, k.y + 20, { steps: 4 }); await p.mouse.move(k.x, k.y - hoch, { steps: 10 }); await wait(p, 160);
    m = await lage(); await p.mouse.up(); await ruhig();
    if (!(m.t < 0 && m.t > -hoch)) E(`${nr('D-8')} nach oben ziehen: kein Gummiband (${m.t} px bei −${hoch} px)`); }
  l = await lage();
  if (!l.open || l.t) E(`${nr('D-8')} nach oben ziehen: das Fenster ${l.open ? `federt nicht zurück (${l.t} px)` : 'schließt'}`);
  if (!l.open) l = await auf();
  // APD-72/D-5 Inhalt gerollt: im Inhalt nach unten ziehen bewegt das Fenster nicht
  const gerollt = await p.evaluate(() => { const b = document.querySelector('#dlg .dlg-body'); b.scrollTop = 80; return b.scrollTop; });
  if (gerollt > 0) {
    const b = await p.locator('#dlg .dlg-body').boundingBox();
    m = await zieh({ x: b.x + b.width / 2, y: b.y + Math.min(60, b.height / 3) }, 0, Math.min(250, Math.round(l.h - b.y - 70)));
    if (m.t) E(`${nr('D-5', 'M-5')} im gerollten Inhalt folgt das Fenster dem Finger (${m.t} px)`);
    if (!(await lage()).open) { E(`${nr('D-5', 'M-5')} im gerollten Inhalt schließt Ziehen das Fenster`); await auf(); }
    await p.evaluate(() => { document.querySelector('#dlg .dlg-body').scrollTop = 0; });
  }
  // APD-72/D-3, APD-151/M-5 weit nach unten ziehen: schließt (der Weg reicht bis knapp über den unteren Rand)
  { const k = await kopf(), dy = Math.round(Math.min(l.h * 0.6, l.h - k.y - 4));
    m = await zieh(k, 0, dy);
    if (m.t < dy * 0.8) E(`${nr('D-3', 'M-5')} das Fenster folgt dem Finger nicht nach unten (${m.t} px bei ${dy} px)`); }
  await weg(`${nr('D-3', 'M-5')} weit nach unten ziehen`);
  // APD-72/D-4 kurz und schnell wischen: schließt
  await auf();
  await zieh(await kopf(), 0, 70, true);
  await weg(`${nr('D-4', 'M-5')} schnell nach unten wischen (${await p.evaluate(() => window.__b4)})`);
  // APD-72/D-6 im Inhalt ganz oben nach unten: schließt
  await auf();
  { const b6 = await p.locator('#dlg .dlg-body').boundingBox(), y = b6.y + 24, dy = Math.round(Math.min(l.h * 0.6, l.h - y - 4));
    await zieh({ x: b6.x + b6.width - 8, y }, 0, dy); }
  await weg(`${nr('D-6', 'M-5')} im Inhalt ganz oben nach unten ziehen`);
  l = await auf();
  // APD-72/D-12, APD-151/M-7 (wie iPadOS): Antippen der Abdunkelung schließt nicht, auf iPad und iPhone; darunter wird nichts angetippt
  await p.evaluate(() => { window.__d12 = []; window.__d12f = e => { if (!document.getElementById('dlg').contains(e.target)) window.__d12.push(e.target.id || e.target.tagName.toLowerCase()); };
    addEventListener('click', window.__d12f, true); });
  await p.mouse.click(Math.max(3, Math.round(l.left / 2)), Math.max(3, Math.round(l.top / 2))); await ruhig();
  { const n = await lage(), d12 = await p.evaluate(() => { removeEventListener('click', window.__d12f, true); return window.__d12; });
    if (!n.open) { E(`${nr('D-12', 'M-7')} Antippen der Abdunkelung schließt das Fenster`); l = await auf(); }
    else if (n.t || n.pop.length) E(`${nr('D-12', 'M-7')} nach dem Antippen der Abdunkelung ist das Fenster versetzt bzw. fragt (${n.t} px${n.pop.length ? ', ' + n.pop.join(' · ') : ''})`);
    if (d12.length) E(`${nr('D-12', 'M-7')} Antippen der Abdunkelung tippt darunter an (${d12.join(', ')})`); }
  // APD-151/M-13: eine Meldung über dem Fenster steht klein in der Mitte darüber, das Fenster bleibt darunter in der Mitte
  if ((await lage()).open && await p.evaluate(() => !!window.AD?.presentation)) {
    const vor = await lage();
    await p.evaluate(() => { AD.presentation.present('alert', { title: 'Hinweis', message: 'Prüfung' }); }); await p.waitForSelector('#msg[open]', { timeout: 3000 }).catch(() => {}); await ruhig();
    const a = await p.evaluate(() => { const m = document.getElementById('msg'), r = m?.getBoundingClientRect(); return m?.open ? { left: Math.round(r.left), right: Math.round(r.right), width: Math.round(r.width) } : null; });
    const n = await lage();
    if (!a) E(`${nr('', 'M-13')} Meldung über dem Fenster öffnet nicht`);
    else if (Math.abs(a.left - (n.w - a.right)) > 2 || a.width > Math.min(Math.max(360, 360 * n.fBody), n.w - 32) + 1) E(`${nr('', 'M-13')} die Meldung über dem Fenster steht nicht klein in der Mitte (${a.left}–${a.right} von ${n.w} px)`);
    if (!n.open || Math.abs(n.top - vor.top) > 1 || Math.abs(n.left - vor.left) > 1) E(`${nr('', 'M-13')} unter der Meldung bleibt das Fenster nicht, wo es war (${text(n)} statt ${text(vor)})`);
    await p.locator('#msg [data-x]').click().catch(() => p.keyboard.press('Escape')); await ruhig();
    if (!(await lage()).open) { E(`${nr('', 'M-13')} mit der Meldung schließt das Fenster`); await auf(); }
  }
  // APD-151/M-13 (H-3): ein Fenster ersetzen – das alte gleitet als Abbild hinaus, das neue gleitet wie beim Öffnen herein
  if (replace) {
    l = await auf();
    await replace();
    const g = await p.evaluate(() => { const y = v => parseFloat(String(v ?? '0 0').split(' ')[1]) || 0, geist = document.querySelector('.sheet-ghost'), d = document.getElementById('dlg');
      const k = geist?.getAnimations()[0]?.effect.getKeyframes() || [];
      return { geist: !!geist, hinaus: k.length > 1 && (y(k.at(-1).translate) > y(k[0].translate) + 50 || +k.at(-1).opacity === 0),
        herein: d.getAnimations().some(a => { const f = a.effect.getKeyframes(); return f.length > 1 && (y(f[0].translate) > 50 && Math.abs(y(f.at(-1).translate)) < 1 || +f[0].opacity === 0); }) }; });
    if (!g.geist || !g.hinaus) E(`${nr('', 'M-13')} Fenster ersetzen: das alte gleitet nicht als Abbild hinaus (${JSON.stringify(g)})`);
    if (!g.herein) E(`${nr('', 'M-13')} Fenster ersetzen: das neue gleitet nicht herein`);
    await ruhig(); await warteBis(p, () => !document.querySelector('.sheet-ghost') && !document.getAnimations().some(a => a.playState === 'running'), { max: 4000 });
    const n = await lage();
    if (!n.open || !mitte(n) || n.t) E(`${nr('', 'M-13')} nach dem Ersetzen steht das neue Fenster nicht ruhig in der Mitte (${text(n)}, ${n.t} px)`);
  }
  // APD-151/M-16: die Seite wird bei offenem Fenster neu aufgebaut – das Fenster bleibt offen und steht still
  if (rebuild) {
    l = await auf();
    await rebuild(); await wait(p, 300); await ruhig();
    const n = await lage();
    if (!n.open || Math.abs(n.top - l.top) > 1 || Math.abs(n.left - l.left) > 1 || n.t) E(`${nr('', 'M-16')} nach dem Neuaufbau der Seite ist das Fenster ${n.open ? `nicht still (${text(n)} statt ${text(l)})` : 'zu'}`);
  }
  // APD-72/D-11, APD-151/M-7 x, Häkchen und Escape: das Fenster gleitet nach unten hinaus (‚Bewegung reduzieren‘: das Abbild blendet aus)
  for (const [was, tu] of [['x', () => p.click('#dlg #dlgX')], ...(ok ? [['Häkchen', () => p.click(ok)]] : []), ['Escape', () => p.keyboard.press('Escape')]]) {
    if (!(await lage()).open) await auf();
    if (was === 'x' && !await p.locator('#dlg #dlgX').count()) continue;
    await tu();
    // unter Last kommt die Taste in WebKit verzögert an – bis zu 3 s auf das Schließen warten (wie weg)
    await p.waitForFunction(() => !document.getElementById('dlg').open, null, { timeout: 3000 }).catch(() => {});
    // die Bewegung des Abbilds selbst (Anfang und Ziel) – unter Last begann sie in WebKit erst nach über 120 ms (iPad hoch)
    const g = await p.evaluate(() => {
      const g = document.querySelector('.sheet-ghost'), y = v => Math.round(parseFloat(String(v ?? '0 0').split(' ')[1]) || 0);
      const k = g?.getAnimations()[0]?.effect.getKeyframes() || [];
      return { da: !!g, offen: document.getElementById('dlg').open, von: y(k[0]?.translate), nach: y(k.at(-1)?.translate), aus: k.length > 1 && +k.at(-1).opacity === 0,
        unten: g ? Math.round(innerHeight - g.getBoundingClientRect().top) : 0 };
    });
    if (g.offen) E(`${nr('D-11', was === 'Escape' ? 'M-7' : '')} ${was}: das Fenster bleibt offen`);
    else if (!g.da) E(`${nr('D-11')} ${was}: das Fenster verschwindet sofort (kein Abbild, das hinausgleitet)`);
    else if (!reduziert && !(g.nach > g.von && g.nach - g.von >= g.unten - 2)) E(`${nr('D-11')} ${was}: das Abbild gleitet nicht nach unten hinaus (${g.von} → ${g.nach} px, bis unten ${g.unten} px)`);
    else if (reduziert && (!g.aus || g.nach !== g.von)) E(`${nr('D-13', 'M-14')} ‚Bewegung reduzieren‘ ${was}: das Abbild ${g.aus ? 'gleitet' : 'blendet nicht aus'}`);
    await ruhig();
    await weg(`${nr('D-11')} ${was}`);
  }
  // APD-72/D-15, APD-151/M-11 Drehen mit offenem Fenster, hin und zurück: bleibt offen, steht nach jedem Drehen in der Mitte (R-8.1); mit Fokus in
  // einem Feld bleibt es, wo es ganz sichtbar ist, Fokus und Eingabe bleiben
  const vp = p.viewportSize();
  for (const mitFokus of field ? [false, true] : [false]) {
    l = await auf();
    let wert = null;
    if (mitFokus) wert = await p.evaluate(sel => { const f = document.querySelector(`#dlg ${sel}`) || document.querySelector(sel); f?.focus({ preventScroll: true }); return document.activeElement === f ? f.value : null; }, field);
    for (const [n, groesse] of [['quer', { width: vp.height, height: vp.width }], ['zurück', vp]]) {
      await p.setViewportSize(groesse); await wait(p, 400); await ruhig();
      const d = await lage(), w = `${mitFokus ? 'mit Fokus im Feld ' : ''}nach dem Drehen (${n})`;
      if (!d.open) { E(`${nr('D-15', 'M-11')} Drehen ${w} schließt das Fenster`); break; }
      if (!d.blatt) E(`${nr('D-15')} ${w} fehlt html.sheet-open`);
      if (d.t) E(`${nr('D-15', 'M-11')} ${w} ruht das Fenster nicht an seinem Platz (${d.t} px)`);
      if (mitFokus ? !ganz(d) : !mitte(d)) E(`${nr('D-15', 'M-11')} ${w} steht das Fenster nicht ${mitFokus ? 'ganz sichtbar' : 'in der Mitte'} (${text(d)})`);
      if (d.zurueck || d.seiteBewegt) E(`${nr('D-15', 'M-11')} ${w} weicht die Seite zurück`);
      if (mitFokus && wert !== null) {
        const f = await p.evaluate(sel => { const f = document.querySelector(`#dlg ${sel}`) || document.querySelector(sel); return { fokus: document.activeElement === f, wert: f?.value }; }, field);
        if (!f.fokus || f.wert !== wert) E(`${nr('', 'M-11')} ${w}: ${f.fokus ? '' : 'der Fokus ist nicht mehr im Feld '}${f.wert !== wert ? `Eingabe ‚${f.wert}‘ statt ‚${wert}‘` : ''}`.trim());
      }
    }
    await p.setViewportSize(vp); await wait(p, 400); await ruhig();
    await p.evaluate(() => document.activeElement?.blur?.());
  }
  await zu();
  if (!change) return errors;
  // APD-72/D-9, APD-151/M-6 mit Änderung weit ziehen: zäh, federt zurück, Sprechblase am x; ‚Weiter bearbeiten‘ lässt es offen
  const vorher = await auf();
  await change(); await wait(p);
  // APD-72/D-21 (seit 4.39.0, APD-83; seit 5.0.0 auch am iPhone, APD-151/M-12): eine Eingabe ändert Breite und Lage des Fensters nicht (P-76/4: die
  // Meldung zum Zeitraum machte ‚Neues Reiselogbuch‘ breiter)
  { const n = await lage(); if (Math.abs(n.left - vorher.left) > 1 || Math.abs(n.right - vorher.right) > 1) E(`${nr('D-21', 'M-12')} nach der Eingabe steht das Fenster bei ${n.left}–${n.right} px statt ${vorher.left}–${vorher.right} px (Breite und Lage bleiben)`); }
  { const k = await kopf(), dy = Math.round(Math.min(l.h * 0.6, l.h - k.y - 4));
    m = await zieh(k, 0, dy);
    if (m.t > dy * 0.5) E(`${nr('D-9', 'M-6')} mit Änderungen ist das Ziehen nicht zäh (${m.t} px bei ${dy} px)`); }
  await wait(p, 300);
  l = await lage();
  if (!l.open) E(`${nr('D-9', 'M-6')} mit Änderungen schließt Ziehen das Fenster ohne Rückfrage`);
  else {
    if (l.t) E(`${nr('D-9', 'M-6')} mit Änderungen federt das Fenster nicht zurück (${l.t} px)`);
    if (!l.pop.some(t => /Änderungen verwerfen/.test(t)) || !l.pop.some(t => /Weiter bearbeiten/.test(t))) E(`${nr('D-9', 'M-6')} mit Änderungen fragt Ziehen nicht ‚Änderungen verwerfen‘ / ‚Weiter bearbeiten‘ (${l.pop.join(' · ') || 'keine Abfrage'})`);
    else {
      await p.locator('.pop button', { hasText: 'Weiter bearbeiten' }).click(); await ruhig();
      if (!(await lage()).open) E(`${nr('D-9', 'M-6')} ‚Weiter bearbeiten‘ schließt das Fenster`);
    }
  }
  // Tastatur (Safari-Modell): APD-151/M-8, M-9, M-19 (R-4.5), APD-72/D-10
  if (field && (await lage()).open) {
    const eigen = !await p.evaluate(() => !!window.__safari);
    if (eigen) await safariModell(p, ansicht, { auto: true });
    const tippen = async () => {
      // ein Mauszug wählt Text aus, Chromium fokussiert beim Antippen einer Auswahl nicht (der Finger am Gerät wählt nichts aus)
      await p.evaluate(() => getSelection().removeAllRanges());
      await fingerTipp(p, field); await wait(p, 600);
      return p.evaluate(({ sel, RI }) => {
        const f = document.querySelector(`#dlg ${sel}`) || document.querySelector(sel), b = f.closest('.dlg-body'), r = f.getBoundingClientRect(), br = b.getBoundingClientRect();
        const x = Math.round(br.left + 4), y = Math.round((r.top + r.bottom) / 2), t = document.elementFromPoint(x, y), o = visualViewport?.offsetTop || 0;
        // seit 4.56.0 (APD-115/V-3, R-4.5): ein mehrzeiliges Feld, das nicht ganz über die Tastatur passt (16 px darüber, oben Platz für Umrandung und
        // Schatten – wie noetig in ui.js; seit 5.0.0 mit den 16 px, APD-151), zeigt die Cursorzeile – sein oberer Rand darf dann über dem Inhalt liegen
        // (hoch); gezogen wird im sichtbaren Teil des Felds
        const ring = eval(RI)(f), unten = Math.min(br.bottom, window.__safari ? __safari.top() + __safari.hoehe() : innerHeight), oben = Math.max(r.top, br.top);
        const hoch = f.tagName === 'TEXTAREA' && r.height > unten - 16 - br.top - ring;
        return { gerollt: Math.round(b.scrollTop), tastatur: !!window.__safari?.offen, fokus: document.activeElement === f, abstand: Math.round(r.top - br.top), ring, hoch,
          feldUnten: Math.round(r.bottom - (window.__safari ? __safari.top() : o)), feldOben: Math.round(r.top - (window.__safari ? __safari.top() : o)),
          inhaltOben: Math.round(br.top - (window.__safari ? __safari.top() : o)), feldH: Math.round(r.height),
          feld: { x: Math.round(r.left + Math.min(40, r.width / 2)), y: Math.round(oben + Math.min(14, (Math.min(r.bottom, unten) - oben) / 2)) },
          daneben: t && !t.closest('input, textarea, select, button') && b.contains(t) ? { x, y } : null };
      }, { sel: field, RI: RING });
    };
    const tastaturZu = async () => { await wait(p, 300); await p.evaluate(() => { if (window.__safari?.offen) __safari.tastatur(false); }); await wait(p, 300); };
    // APD-151/M-8: Feld antippen – das Fenster gleitet über die Tastatur und wird höchstens niedriger, das Feld steht 16 px über ihr
    let g;
    { const vor = await lage();
      g = await tippen();
      const k = await lage();
      if (!g.fokus || !g.tastatur) E45(`${nr('D-10', 'M-8')} Vorbereitung: nach dem Antippen von ${field} ${g.fokus ? '' : 'kein Fokus '}${g.tastatur ? '' : 'keine Tastatur'}`);
      else {
        if (k.bottom > k.sichtbar + 1) E45(`${nr('', 'M-8')} bei offener Tastatur endet das Fenster unter ihr (unten ${k.bottom} px, Tastatur ab ${k.sichtbar} px)`);
        // reicht der Platz über der Tastatur nicht für 16 px Abstand (iPhone quer), steht das Feld oben im Inhalt, so weit unter dem Rand wie Umrandung
        // und Schatten reichen (R-4.5, wie checkFieldVisible APD-34/F-1a und checkTastaturStill)
        const eng = g.feldH > k.sichtbar - 16 - g.inhaltOben - g.ring;
        if (!g.hoch && !eng && g.feldUnten > k.sichtbar - 16 + 1) E45(`${nr('', 'M-8')} ${field} endet ${k.sichtbar - g.feldUnten} px über der Tastatur statt mindestens 16 px`);
        if (!g.hoch && eng && Math.abs(g.feldOben - g.inhaltOben - g.ring) > 1) E45(`${nr('', 'M-8')} ${field} steht bei offener Tastatur ${g.feldOben - g.inhaltOben} px unter dem oberen Rand des Inhalts statt ${g.ring} px – es passt nicht ganz darüber (${g.feldOben}–${g.feldUnten} px, Tastatur ab ${k.sichtbar} px)`);
        if (k.height > vor.height + 1 || Math.abs(k.width - vor.width) > 1 || Math.abs(k.left - (k.w - k.right)) > 2 || k.top < k.oben - 1) E45(`${nr('', 'M-8')} bei offener Tastatur wird das Fenster nicht nur niedriger bzw. steht nicht mittig darüber (${vor.height} → ${k.height} px hoch, ${text(k)})`);
        // APD-151/M-9, M-19: Tastatur schließen – das Fenster gleitet zurück in die Mitte, kein Sprung (je Bild höchstens 60 px), so hoch wie vorher
        // (±2 px), kein leerer Platz unter dem Inhalt (bis 4.71.1 im Safari-Modell iPad hoch 454 → 1160 px)
        // APD-167 (seit 5.12.0, Möglichkeit 1 in notes/APD-167 0041 Ursachen Wackler.md; Testfall-Liste APD-167/T-1 bis T-6): je Bild auch der laufende
        // Übergang top am Fenster (Dauer, Verzögerung). WebKit zeichnet ihn unter Last mehrere Bilder lang nicht weiter (die Lage bleibt am Start, die Bilder
        // kommen pünktlich alle 16 ms) und holt dann mit einem großen Schritt auf. Ein Bild ist gestockt, wenn die Lage gleich bleibt, während der Übergang
        // läuft; der Schritt nach k gestockten Bildern zählt geteilt durch k + 1 (px je Bild), wenn der Übergang in diesem oder dem Bild davor läuft – eine
        // Lageänderung ohne laufenden Übergang zählt voll. Läuft ein Übergang, dauert er mindestens 150 ms (GLEIT_MIN_MS in ui.js) und beginnt sofort (delay 0).
        // Gegenproben PRUEF_GEGENPROBE=fenster:APD-167/T-2 (kein Übergang), T-3 (200 ms Verzögerung, 10 ms Dauer), T-4 (Endlage falsch) – FENSTER_GEGENPROBEN.
        await p.evaluate(() => { window.__m9 = []; const o = () => window.__safari ? __safari.top() : visualViewport.offsetTop, d = document.getElementById('dlg');
          const bild = () => { const a = d.getAnimations().find(x => x.transitionProperty === 'top' && x.playState === 'running'), tm = a?.effect?.getTiming?.();
            window.__m9.push({ y: d.getBoundingClientRect().top - o(), an: a ? { dauer: Number(tm?.duration) || 0, delay: Number(tm?.delay) || 0 } : null }); };
          // die Lage vor dem Schließen gleich mitschreiben – sonst fehlt ein Sprung, der vor dem ersten Bild geschieht (Gegenprobe APD-167/T-2: ohne Übergang
          // stand das Fenster im ersten Bild schon am Ziel, der Sprung von etwa 200 px blieb unbemerkt; bis 5.11.0 ebenso)
          const lauf = () => { if (!window.__m9) return; bild(); requestAnimationFrame(lauf); }; bild(); requestAnimationFrame(lauf); });
        await p.evaluate(() => { document.activeElement?.blur(); __safari.tastatur(false); }); await wait(p, 900); await ruhig();
        const bilder = await p.evaluate(() => { const b = window.__m9; window.__m9 = null; return b; }), z = await lage();
        let sprung = 0, gestockt = 0, gestocktMax = 0;
        for (let i = 1; i < bilder.length; i++) {
          const d = Math.abs(bilder[i].y - bilder[i - 1].y);
          if (d < 0.5 && bilder[i].an) { gestockt++; continue; }
          gestocktMax = Math.max(gestocktMax, gestockt);
          sprung = Math.max(sprung, bilder[i].an || bilder[i - 1].an ? d / (gestockt + 1) : d);
          gestockt = 0;
        }
        const falsch = bilder.map(b => b.an).find(a => a && (a.dauer < 150 || a.delay !== 0));
        if (!z.open) E45(`${nr('', 'M-9')} Tastatur schließen schließt das Fenster`);
        else {
          if (falsch) E45(`${nr('', 'M-9')} APD-167 das Fenster gleitet nach dem Schließen der Tastatur mit einem Übergang von ${Math.round(falsch.dauer)} ms und ${Math.round(falsch.delay)} ms Verzögerung – mindestens 150 ms, ohne Verzögerung`);
          if (!mitte(z) || Math.abs(z.top - vor.top) > 2 || sprung > 60) E45(`${nr('', 'M-9')} nach dem Schließen der Tastatur steht das Fenster nicht wie vorher in der Mitte bzw. springt (größter Schritt ${Math.round(sprung)} px${gestocktMax ? `, bis ${gestocktMax} Bilder gestockt` : ''}, ${text(z)} statt ${text(vor)})`);
          if (Math.abs(z.height - vor.height) > 2 || (!z.rollt || !vor.rollt) && z.leer > 4) E45(`${nr('', 'M-19')} nach dem Schließen der Tastatur ist das Fenster ${z.height} px hoch statt ${vor.height} px${z.leer > 4 ? `, ${z.leer} px leer unter dem Inhalt` : ''}`);
        }
      }
    }
    // APD-72/D-10 im gerollten Inhalt neben dem Feld nach unten ziehen: nur die Tastatur schließt, das Fenster bleibt, keine Rückfrage. Seit 4.32.2
    // (APD-73, P-69/3) auch, wenn der Finger zuerst nach oben geht (gemessen am Rand: 244 → 231 → 76 → 302, entschieden war nach 8 px)
    for (const [art, wege] of [['nach unten ziehen', [[0, 200]]], ['erst nach oben, dann nach unten ziehen', [[0, -20], [0, 200]]]]) {
      g = await tippen();
      if (!g.fokus || !g.tastatur) { E(`${nr('D-10')} Vorbereitung: nach dem Antippen von ${field} ${g.fokus ? '' : 'kein Fokus '}${g.tastatur ? '' : 'keine Tastatur'}`); break; }
      // R-4.5 (seit 4.32.2, APD-73, P-69/3 quer): über dem Feld bleibt Platz für Fokus-Umrandung und Schatten
      if (art === 'nach unten ziehen' && !g.hoch && g.abstand < g.ring - 1) E(`${nr('D-10')} ${field} mit Fokus steht ${g.abstand} px unter dem oberen Rand des Inhalts – Fokus-Umrandung und Schatten (${g.ring} px) oben abgeschnitten`);
      if (g.gerollt > 0 && g.daneben) {
        // als Berührung (Zeigerereignisse in der Seite, je 16 ms wie gemessen): ein Mausklick auf den Inhalt nimmt dem Feld in Chromium
        // schon beim Drücken den Fokus – am Gerät nicht, sonst wäre der Fall nie rot
        await p.evaluate(({ x, y, wege }) => {
          const el = document.elementFromPoint(x, y), t0 = performance.now();
          const sende = (art, cx, cy, i) => { const e = new PointerEvent(art, { bubbles: true, cancelable: true, composed: true, isPrimary: true, pointerId: 78,
            pointerType: 'touch', button: 0, clientX: cx, clientY: cy }); Object.defineProperty(e, 'timeStamp', { value: t0 + 16 * i }); el.dispatchEvent(e); };
          let i = 0, cy = y;
          sende('pointerdown', x, y, i);
          for (const [, dy] of wege) { const von = cy; for (let s = 1; s <= 10; s++) sende('pointermove', x, (cy = von + (y + dy - von) * s / 10), ++i); }
          window.__b19 = sende;
        }, { ...g.daneben, wege });
        await wait(p, 160); m = await lage();
        await p.evaluate(({ x, y, wege }) => { window.__b19('pointerup', x, y + wege.at(-1)[1], 99); delete window.__b19; }, { ...g.daneben, wege }); await ruhig();
        l = await lage();
        if (l.fokus) E(`${nr('D-10')} im gerollten Inhalt ${art} schließt die Tastatur nicht`);
        if (m.t) E(`${nr('D-10')} im gerollten Inhalt bei offener Tastatur (${art}) folgt das Fenster dem Finger (${m.t} px)`);
        if (!l.open) { E(`${nr('D-10')} im gerollten Inhalt bei offener Tastatur (${art}) schließt Ziehen das Fenster`); await auf(); await change(); await wait(p); }
        else if (l.pop.length) { E(`${nr('D-10')} im gerollten Inhalt bei offener Tastatur (${art}) fragt Ziehen (${l.pop.join(' · ')})`); await p.locator('.pop button', { hasText: 'Weiter bearbeiten' }).click(); await ruhig(); }
      }
      await tastaturZu();
    }
    // APD-72/D-10 mit Änderung auf einem Feld nach unten ziehen: ein Zug – Tastatur zu, das Fenster folgt zäh, federt zurück und fragt
    g = await tippen();
    const w = `bei offener Tastatur${g.gerollt ? ` (Inhalt um ${g.gerollt} px gerollt)` : ''}`;
    m = await zieh(g.feld, 0, Math.round(Math.min(l.h * 0.5, l.h - g.feld.y - 4)));
    await tastaturZu();
    l = await lage();
    if (l.fokus) E(`${nr('D-10')} nach unten ziehen auf einem Feld ${w} schließt die Tastatur nicht (Feld behält den Fokus)`);
    if (m.t < 20) E(`${nr('D-10')} ein Zug auf einem Feld ${w} zieht das Fenster nicht (${m.t} px) – wie am Kopf erwartet`);
    if (!l.open) E(`${nr('D-10')} mit Änderungen schließt Ziehen auf einem Feld ${w} das Fenster ohne Rückfrage`);
    else if (!l.pop.some(t => /Änderungen verwerfen/.test(t))) E(`${nr('D-10')} mit Änderungen fragt ein Zug auf einem Feld ${w} nicht ‚Änderungen verwerfen‘${l.pop.length ? ` (${l.pop.join(' · ')})` : ''}`);
    else {   // APD-72/D-9: ‚Änderungen verwerfen‘ schließt
      await p.locator('.pop button', { hasText: 'Änderungen verwerfen' }).click(); await ruhig();
      await weg(`${nr('D-9')} ‚Änderungen verwerfen‘`);
    }
    if (eigen) { await p.evaluate(() => window.__safari?.aus()); await wait(p, 300); }
  }
  await zu();
  return errors;
}
// Gegenprobe APD-151/M-18 (PRUEF_GEGENPROBE=fenster:M-18, vor dem Laden der Seite fensterGegenprobe(p)): die Stelle ‚Mitte‘ in placeDialogs setzt
// das Fenster am iPhone wieder unten an – APD-151/M-1 (und im iPhone quer M-10) muss rot werden. Die Stelle steht genau einmal im Arbeitsstand.
// Seit 5.12.0 ebenso PRUEF_GEGENPROBE=fenster:APD-167/T-2, T-3, T-4 (APD-151/M-9 rot, z. B. Reiselogbuch tests/ablauf-blatt.mjs, Fazit iPhone hoch) und
// fenster:APD-169/T-3, T-4 (APD-151/M-8 rot, Reiselogbuch PRUEF_BLATT=iPhone tests/ablauf-blatt.mjs, iPhone quer).
export const FENSTER_GEGENPROBEN = {
  'M-18': ['ui.js', "    d.style.top = Math.round(top + oben + Math.max(0, (h - oben - unten - d.offsetHeight) / 2)) + 'px';",
    "    d.style.top = Math.round(isPhone() ? top + h - d.offsetHeight : top + oben + Math.max(0, (h - oben - unten - d.offsetHeight) / 2)) + 'px';"],
  // APD-167/T-2 bis T-4 (seit 5.12.0): M-9 muss rot werden – ohne Übergang springt das Fenster etwa 200 px in einem Bild; ein Übergang mit 200 ms
  // Verzögerung und 10 ms Dauer ist kein Gleiten; bleibt das Fenster nach dem Schließen der Tastatur oben stehen, ist es nicht in der Mitte
  'APD-167/T-2': ['design.css', 'dialog.gleitet.runter { transition: top .25s ease-in-out; }', 'dialog.gleitet.runter { transition: none; }'],
  'APD-167/T-3': ['design.css', 'dialog.gleitet.runter { transition: top .25s ease-in-out; }', 'dialog.gleitet.runter { transition: top 10ms ease-in-out 200ms; }'],
  'APD-167/T-4': ['ui.js', '    if (ganz && (dlgPressed || kbOffen() || d.contains(document.activeElement) && document.activeElement.matches(FELD))) return;', '    if (ganz) return;'],
  // APD-169/T-3, T-4 (seit 5.12.0, Safari-Modell iPhone quer mit aufVerzug 100 und Tastatur 292 px): M-8 muss rot werden – ohne Umrandung und Schatten
  // (fokusRand 0) steht das Feld nur 4 px unter dem oberen Rand des Inhalts; rollt der Inhalt nach dem Öffnen der Tastatur 30 px weiter, liegt das Feld darüber
  // APD-168/T-2 (seit 5.12.0): wie bis 5.11.0 gleitet das Fenster bei jeder Meldung von Safari, auch beim Drehen – Reiselogbuch tests/ablauf-drehen-iphone.mjs,
  // APD-168/T-2 (Blatt, Zwischenphase 100 ms) muss rot werden
  'APD-168/T-2': ['ui.js', '  if (dlg.open && (offen || kbWar !== offen)) { dlg.classList.add(\'gleitet\');', '  if (dlg.open) { dlg.classList.add(\'gleitet\');'],
  'APD-169/T-3': ['ui.js', '  return Math.ceil(n);\n}', '  return 0;\n}'],
  'APD-169/T-4': ['ui.js', '  if (offen && feld) { kbMerken(feld); feldZeigen(feld); }', '  if (offen && feld) { kbMerken(feld); feldZeigen(feld); const c = behaelter(feld); if (c) setTimeout(() => { c.scrollTop += 30; }, 150); }'],
};
export async function fensterGegenprobe(p) {
  const m = /^fenster:((?:APD-\d+\/T-|M-)\d+)$/.exec(process.env.PRUEF_GEGENPROBE || ''), g = m && FENSTER_GEGENPROBEN[m[1]];
  if (!g) return false;
  const [datei, alt, neu] = g, { readFileSync } = await import('node:fs');
  await p.route(new RegExp(`/(fassung/\\d+\\.\\d+\\.\\d+|v\\d+)/${datei.replace('.', '\\.')}(\\?.*)?$`), r => {
    const text = readFileSync(decodeURIComponent(new URL(r.request().url()).pathname), 'utf8');
    if (text.split(alt).length !== 2) throw new Error(`Gegenprobe ${m[1]}: Stelle in ${datei} nicht gefunden`);
    return r.fulfill({ body: text.replace(alt, neu), contentType: datei.endsWith('.css') ? 'text/css' : 'text/javascript' });
  });
  return true;
}

// R-3.5 (seit 4.33.0, APD-76; Testfall-Liste notes/APD-76 Testfall-Liste.md L1–L4, L8): langes Drücken gilt nur, solange der Finger still steht –
// wandert er mehr als 10 px oder rollt die Fläche um ihn herum, ist es abgebrochen (wie Apple: Tapback, Home-Bildschirm). Nachgebaut
// ist der Ablauf vom Gerät (24.10.2026): auf einem Smiley aufsetzen und die Leiste seitlich ziehen – Safari meldet dabei kein
// pointercancel (sonst wäre der Fehler nicht aufgetreten), die Leiste rollt mit dem Finger. Je Fall frisch aufgesetzt; die Ereignisse
// werden in der Seite nachgebildet (Playwright kennt in WebKit keine Berührung mit Bewegung). sel: Schaltfläche mit langem Drücken;
// frage: was langes Drücken öffnet (Abfrage bzw. Kontextmenü). Gibt Fehler zurück; Grundregeln danach ruft die App (t.schritt).
// dauer (seit 4.48.1, APD-106): Zeit bis zum Auslösen – 1000 bei Einträgen, deren langes Drücken etwas entfernt (Smiley, { entfernen: true })
export async function checkLangDruecken(p, { sel, frage = '.pop, .menu', dauer = 600, where = '' } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-3.5 ${t}`);
  // schritte: [[dx, dy, ms, rollt]] – Lage seit dem Aufsetzen, Zeit seit dem vorigen Schritt; rollt: die Fläche rollt um dx mit
  // (ohne pointermove, wenn zeiger false – Safari kann den Finger zum Rollen übernehmen, ohne der Seite Bewegungen zu melden).
  const geste = (art, schritte, { zeiger = true, ende = dauer + 300 } = {}) => p.evaluate(async ({ sel, frage, art, schritte, zeiger, ende }) => {
    const warte = ms => new Promise(r => setTimeout(r, ms));
    const b = document.querySelector(sel), roll = b.closest('.ad-segmentedcontrol-scroll') || b.parentElement;   // seit 5.13.0 Klasse der AD-Bean segmentedcontrol (bis 5.12.1 .scroll)
    roll.scrollLeft = 0; await warte(50);
    const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, s0 = roll.scrollLeft;
    const ev = (typ, dx, dy) => b.dispatchEvent(new PointerEvent(typ, { pointerId: 4076, pointerType: art, isPrimary: true, clientX: x + dx, clientY: y + dy,
      button: 0, buttons: typ === 'pointerup' ? 0 : 1, bubbles: true, cancelable: true, composed: true }));
    const t0 = performance.now();
    ev('pointerdown', 0, 0);
    for (const [dx, dy, ms, rollt] of schritte) {
      await warte(ms);
      if (zeiger) ev('pointermove', dx, dy);
      if (rollt) roll.scrollLeft = s0 - dx;
    }
    await warte(Math.max(0, ende - (performance.now() - t0)));
    const offen = !!document.querySelector(frage), gerollt = Math.round(roll.scrollLeft - s0);
    ev('pointerup', schritte.at(-1)?.[0] || 0, schritte.at(-1)?.[1] || 0);
    return { offen, gerollt, kann: roll.scrollWidth > roll.clientWidth + 2 };
  }, { sel, frage, art, schritte, zeiger, ende });
  const zu = async () => { await wait(p, 100);
    await p.evaluate(frage => { const f = document.querySelector(frage); if (!f) return;
      const k = [...f.querySelectorAll('.btns button, button')].at(-1); if (f.matches('.pop') && k) k.click(); else document.querySelector('.layer')?.click(); }, frage);
    await wait(p, 250); };
  const zug = (von, bis, n, ms, rollt) => Array.from({ length: n }, (_, i) => [Math.round(von + (bis - von) * (i + 1) / n), 0, ms, rollt]);
  for (const art of ['touch', 'mouse']) {
    const wer = art === 'touch' ? 'Finger' : 'Maus', rollt = art === 'touch';   // mit der Maus rollt die Leiste beim Ziehen nicht
    // L1 (L2): aufsetzen, gleich seitlich ziehen – die Leiste rollt mit –, danach stehen lassen; zusammen länger als 0,6 s
    let r = await geste(art, zug(0, -90, 12, 30, rollt));
    if (r.offen) E(`L1 ${wer}: seitlich gezogen (${-r.gerollt} px gerollt), trotzdem fragt langes Drücken – Ziehen ist kein langes Drücken`);
    await zu();
    if (art === 'touch' && r.kann) {   // Safari übernimmt den Finger zum Rollen und meldet der Seite keine Bewegung mehr
      r = await geste(art, zug(0, -90, 12, 30, true), { zeiger: false });
      if (r.offen) E(`L1 ${wer}: Leiste rollt unter dem Finger (${-r.gerollt} px), trotzdem fragt langes Drücken`);
      await zu();
    }
    // L3: erst 0,4 s still, dann ziehen (vor 0,6 s)
    r = await geste(art, [[0, 0, 400, false], ...zug(0, -60, 6, 30, rollt)]);
    if (r.offen) E(`L3 ${wer}: nach 0,4 s gezogen, trotzdem fragt langes Drücken`);
    await zu();
    // L4: still halten, der Finger wackelt höchstens 10 px – fragt wie bisher
    r = await geste(art, [[3, 2, 150, false], [-4, 6, 150, false], [6, -3, 150, false], [8, 4, 150, false]]);
    if (!r.offen) E(`L4 ${wer}: still gehalten (höchstens 10 px gewackelt), langes Drücken fragt nicht`);
    await zu();
  }
  return errors;
}

// R-5.4 (seit 4.33.0, APD-75; Testfall-Liste notes/APD-75 Testfall-Liste.md K1–K3, K6, K7, K9, K10, K12): Auswahl-Kapsel mit Pfeilen am Rand,
// seit 4.40.0 (APD-86) ebenso die Wischzeile (sel: ihre Rollfläche) – seit 5.13.0 AD-Bean segmentedcontrol (Pfeile .ad-segmentedcontrol-arrow mit .leading/.trailing,
// sichtbar .visible; bis 5.12.1 .pf mit .l/.r und .an) –
// am Anfang nur ›, in der Mitte beide, am Ende nur ‹ (und zurück am Anfang wieder nur ›); ein Pfeil blendet in 0,2 s aus (‚Bewegung
// reduzieren‘: sofort); Antippen unter dem Pfeil wählt den Eintrag darunter (der Pfeil fängt nichts ab), Wählen ändert weder Breite
// noch Pfeile; Drehen bzw. ein schmaleres Fenster stellt Verlauf und Pfeile neu, der Rollstand bleibt. sel: die Rollfläche (.ad-segmentedcontrol-scroll);
// drehen: true dreht die Ansicht hin und zurück; schmaler: Breite in px für K7 (Fenster schmaler, iPad geteilt). Gibt Fehler zurück.
export async function checkKapsel(p, { sel, drehen = false, schmaler = null, where = '', settle = ms => wait(p, ms), resize = async g => { await p.setViewportSize(g); await wait(p, 500); } } = {}) {
  // settle, resize (Etappe 1, APD-149): warten, bis die Seite ruht, statt eine feste Zeit – unter Last meldet WebKit Rollen und neue Größe erst später (tests/bean.mjs gibt beide mit)
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-5.4 ${t}`);
  const lage = () => p.evaluate(sel => { const s = document.querySelector(sel), cap = s.parentElement, pf = x => cap.querySelector(`:scope > .ad-segmentedcontrol-arrow.${x === 'l' ? 'leading' : 'trailing'}`);
    // seit 5.13.0: fehlen die Pfeile (andere Klassen), meldet soll ‚Pfeile – –‘ und pfeile false statt abzubrechen
    const deck = e => e ? +getComputedStyle(e).opacity : NaN;
    return { sl: Math.round(s.scrollLeft), max: Math.round(s.scrollWidth - s.clientWidth), l: !!pf('l')?.classList.contains('visible'), r: !!pf('r')?.classList.contains('visible'),
      ol: deck(pf('l')), or: deck(pf('r')), dauer: pf('r') ? getComputedStyle(pf('r')).transitionDuration : '', pfeile: !!pf('l') && !!pf('r'), breite: Math.round(cap.getBoundingClientRect().width) }; }, sel);
  const rolle = async x => { await p.evaluate(([sel, x]) => { const s = document.querySelector(sel); s.scrollLeft = x === 'ende' ? s.scrollWidth : x === 'mitte' ? (s.scrollWidth - s.clientWidth) / 2 : x; }, [sel, x]); await settle(300);
    // seit 4.37.0: unter Last läuft das Überblenden (0,2 s, geprüft über ‚dauer‘) später zu Ende – auf sein Ende warten, dann messen
    await p.evaluate(sel => Promise.all([...document.querySelector(sel).parentElement.querySelectorAll(':scope > .ad-segmentedcontrol-arrow')].flatMap(e => e.getAnimations()).map(a => a.finished.catch(() => {}))), sel);
    return lage(); };
  const soll = (k, x, l, r) => { if (x.l !== l || x.r !== r) E(`${k}: Pfeile ${x.l ? '‹' : '–'} ${x.r ? '›' : '–'} statt ${l ? '‹' : '–'} ${r ? '›' : '–'} (Rollstand ${x.sl} von ${x.max} px)`);
    if (Math.round(x.ol) !== +l || Math.round(x.or) !== +r) E(`${k}: Pfeil nach 0,3 s nicht ein- bzw. ausgeblendet (Deckkraft ‹ ${x.ol} › ${x.or})`); };
  let x = await rolle(0);
  if (!x.pfeile) E('K1: an der Rollfläche fehlen die Pfeile ‹ › (.ad-segmentedcontrol-arrow mit .leading und .trailing)');
  const ruhig = await p.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (x.dauer !== (ruhig ? '0s' : '0.2s')) E(`K12: Pfeil blendet in ${x.dauer} aus, soll ${ruhig ? 'ohne Überblenden (Bewegung reduzieren)' : '0,2 s'}`);
  if (x.max <= 2) { soll('K5 alles passt', x, false, false); }
  else {
    soll('K1 Anfang', x, false, true);
    soll('K2 Mitte', await rolle('mitte'), true, true);
    soll('K3 Ende', await rolle('ende'), true, false);
    soll('K3 zurück am Anfang', await rolle(0), false, true);
    // K9 + K10: Antippen unter dem Pfeil › wählt den Eintrag darunter; Breite und Pfeile bleiben
    const ziel = await p.evaluate(sel => { const s = document.querySelector(sel), f = s.parentElement.querySelector(':scope > .ad-segmentedcontrol-arrow.trailing')?.getBoundingClientRect();
      if (!f) return { im: true, druck: null };   // ohne Pfeil meldet K1 (seit 5.13.0)
      // seit 4.40.0 (APD-86): in der Wischzeile (Text ohne Schaltflächen) genügt, dass die Rollfläche selbst unter dem Pfeil liegt
      const x = (f.left + f.right) / 2, y = (f.top + f.bottom) / 2, u = document.elementFromPoint(x, y), e = u?.closest('button');
      return { x, y, im: !!u && s.contains(u) && (!e || s.contains(e)), druck: e?.getAttribute('aria-pressed') ?? null }; }, sel);
    if (!ziel.im) E('K9: unter dem Pfeil › liegt nicht die Kapsel bzw. Wischzeile – der Pfeil fängt das Antippen ab');
    else if (ziel.druck !== null) {
      await p.mouse.click(ziel.x, ziel.y); await settle(300);
      const y = await lage(), jetzt = await p.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest('button')?.getAttribute('aria-pressed'), [ziel.x, ziel.y]);
      if (jetzt === ziel.druck) E('K9: Antippen unter dem Pfeil › wählt den Eintrag darunter nicht');
      if (y.breite !== x.breite) E(`K10: Wählen ändert die Breite der Kapsel (${x.breite} → ${y.breite} px)`);
      soll('K10 nach dem Wählen', y, y.sl > 2, y.sl < y.max - 2);
      await p.mouse.click(ziel.x, ziel.y); await settle(300);
    }
  }
  // K6 / K7: Drehen bzw. schmaler – Verlauf und Pfeile neu, Rollstand bleibt (soweit möglich)
  const vp = p.viewportSize();
  for (const [k, gr] of [drehen && ['K6 gedreht', { width: vp.height, height: vp.width }], schmaler && ['K7 schmaler', { width: schmaler, height: vp.height }]].filter(Boolean)) {
    const vor = await rolle(x.max > 2 ? 'mitte' : 0);
    await resize(gr);
    let n = await lage();
    soll(k, n, n.sl > 2, n.sl < n.max - 2);
    if (Math.abs(n.sl - Math.min(vor.sl, n.max)) > 2) E(`${k}: Rollstand der Kapsel ${vor.sl} → ${n.sl} px (Ende ${n.max}) – soll bleiben`);
    await resize(vp);
    n = await lage();
    soll(`${k} und zurück`, n, n.sl > 2, n.sl < n.max - 2);
  }
  await rolle(0);
  return errors;
}

/* ---------- Bedienungshilfen (seit 4.35.0, APD-43 Teil 1: R-1.8, R-4.7, R-1.9, R-3.4; Testfall-Liste notes/APD-43 Teil 1 Testfall-Liste.md) ---------- */

// Text im Ansage-Bereich (oberstes offenes Fenster, sonst Seite) – nach warten ms
export async function ansage(p, warten = 0) {
  if (warten) await wait(p, warten);
  return p.evaluate(() => { const h = document.querySelector('#msg[open]') || document.querySelector('#dlg[open]') || document.body;
    return h.querySelector(':scope > .live-region')?.textContent.trim() ?? null; });
}
const aktiv = p => p.evaluate(() => { const a = document.activeElement; if (!a || a === document.body) return { id: '', tag: 'body' };
  const c = getComputedStyle(a);
  return { id: a.id, tag: a.tagName.toLowerCase(), cls: a.className?.baseVal ?? a.className, rolle: a.getAttribute('role') || '', text: (a.getAttribute('aria-label') || a.textContent || '').trim().slice(0, 30),
    inMenu: !!a.closest('.menu'), inSub: !!a.closest('.submenu'), inPop: !!a.closest('.pop'), istPop: a.matches('.pop'), inDlg: a.closest('dialog[open]')?.id || '', ring: c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) > 0 }; });
const taste = async (p, k, n = 1) => { for (let i = 0; i < n; i++) { await p.keyboard.press(k); await wait(p, 60); } await wait(p, 120); };

// R-4.7, R-1.8 (V5, V6, K1–K6, K9): Fokus und Hardware-Tastatur.
//   menue: Schaltfläche eines Menüs (Selektor) · untermenue: Beschriftung eines Eintrags mit Untermenü in diesem Menü
//   fenster: { open, change, feld } – Fenster öffnen, etwas ändern, ein Textfeld darin · felder: Textfelder der Seite (antippen)
//   tab: Tab-Reihenfolge der Seite prüfen (Leiste → Suche → Inhalt → Kapsel ‚Nach oben / Ans Ende‘)
export async function checkFokus(p, { menue = null, untermenue = null, fenster = null, felder = [], tab = true, where = '' } = {}) {
  const errors = [], E = (r, t) => errors.push(`${where ? where + ': ' : ''}${r} ${t}`);
  const offen = () => p.evaluate(() => ({ menu: !!document.querySelector('.menu:not(.submenu)'), sub: !!document.querySelector('.menu.submenu'), pop: !!document.querySelector('.pop'), dlg: document.getElementById('dlg')?.open, msg: document.getElementById('msg')?.open }));
  const istKnopf = async sel => p.evaluate(sel => document.activeElement === document.querySelector(sel), sel);
  if (menue) {
    // V5, K1, K2: antippen öffnet mit Fokus auf dem ersten wählbaren Eintrag; Pfeile mit Umlauf; Esc schließt, Fokus zurück, ohne Ring
    await p.click(menue); await wait(p, 200);
    let a = await aktiv(p);
    if (!a.inMenu) E('R-4.7', `Menü offen, Fokus nicht auf dem ersten Eintrag (auf ${a.tag}${a.id ? '#' + a.id : ''})`);
    const eintraege = await p.evaluate(() => [...document.querySelector('.menu').querySelectorAll('.mi:not(:disabled)')].map(m => m.textContent.trim()));
    const ist = async () => (await aktiv(p)).text;
    if (eintraege.length > 1) {
      await taste(p, 'ArrowDown'); if (await ist() !== eintraege[1].slice(0, 30)) E('R-4.7', `↓ wandert nicht zum nächsten Eintrag (${await ist()})`);
      await taste(p, 'End'); if (await ist() !== eintraege.at(-1).slice(0, 30)) E('R-4.7', 'Ende springt nicht zum letzten Eintrag');
      await taste(p, 'ArrowDown'); if (await ist() !== eintraege[0].slice(0, 30)) E('R-4.7', '↓ am letzten Eintrag läuft nicht zum ersten um');
      await taste(p, 'ArrowUp'); if (await ist() !== eintraege.at(-1).slice(0, 30)) E('R-4.7', '↑ am ersten Eintrag läuft nicht zum letzten um');
      await taste(p, 'Home'); await taste(p, 'Tab'); if (await ist() !== eintraege[1].slice(0, 30)) E('R-4.7', 'Tab wandert im Menü nicht wie ↓');
      const mark = await p.evaluate(() => { const a = document.activeElement, c = getComputedStyle(a); return { ring: c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) > 0, bg: c.backgroundColor }; });
      if (mark.ring || /rgba\(0, 0, 0, 0\)|transparent/.test(mark.bg)) E('R-4.7', `Markierung im Menü nicht hinterlegt ohne Rahmen (Ring ${mark.ring}, Hintergrund ${mark.bg})`);
    }
    await taste(p, 'Escape');
    let o = await offen();
    if (o.menu) { E('R-4.7', 'Esc schließt das Menü nicht'); await p.evaluate(() => document.querySelector('.layer')?.click()); await wait(p); }
    else if (o.dlg && !where.includes('Fenster')) E('R-4.7', 'Esc schließt mit dem Menü auch das Fenster (Taste nicht verbraucht)');
    if (!await istKnopf(menue)) E('R-4.7', `Esc: Fokus nicht zurück auf der Schaltfläche ${menue} (V5)`);
    if (!(await aktiv(p)).ring) E('R-3.4', 'Tastatur: kein Fokusring an der Schaltfläche (K6 – bei Bedienung mit der Tastatur sichtbar)');
    // ⌘. wie Esc
    await p.click(menue); await wait(p, 200); await taste(p, 'Meta+Period');
    if ((await offen()).menu) { E('R-4.7', '⌘. schließt das Menü nicht'); await p.evaluate(() => document.querySelector('.layer')?.click()); await wait(p); }
    // daneben tippen: Fokus zurück, ohne Ring (Antippen, R-3.4)
    await p.click(menue); await wait(p, 200);
    await p.evaluate(() => document.querySelector('.layer')?.click()); await wait(p, 200);
    if (!await istKnopf(menue)) E('R-4.7', `daneben tippen: Fokus nicht zurück auf der Schaltfläche ${menue} (V5)`);
    await p.mouse.click(2, 2); await wait(p, 100);   // Antippen beendet die Tastaturbedienung
    await p.click(menue); await wait(p, 200); await p.evaluate(() => document.querySelector('.layer')?.click()); await wait(p, 200);
    if ((await aktiv(p)).ring) E('R-3.4', 'Fokus-Rahmen an der Schaltfläche nach dem Antippen (K6: nie beim Antippen)');
    if (untermenue) {
      // K3: → öffnet, Fokus auf dem ersten Eintrag; ← schließt, Fokus zurück auf dem ›-Eintrag; Esc schließt zuerst das Untermenü
      await p.click(menue); await wait(p, 200);
      const n = eintraege.findIndex(x => x.includes(untermenue));
      if (n < 0) E('R-4.7', `Eintrag ‚${untermenue}‘ nicht im Menü`);
      else {
        await taste(p, 'ArrowDown', n);
        await taste(p, 'ArrowRight');
        a = await aktiv(p);
        const exp = () => p.evaluate(t => [...document.querySelectorAll('.menu:not(.submenu) .mi')].find(m => m.textContent.includes(t))?.getAttribute('aria-expanded'), untermenue);
        if (!(await offen()).sub || !a.inSub) E('R-4.7', '→ öffnet das Untermenü nicht mit Fokus auf seinem ersten Eintrag');
        if (await exp() !== 'true') E('R-1.8', 'Untermenü offen, aria-expanded nicht true');
        await taste(p, 'ArrowLeft');
        a = await aktiv(p);
        if ((await offen()).sub || !a.inMenu || !a.text.includes(untermenue.slice(0, 20))) E('R-4.7', '← schließt das Untermenü nicht bzw. Fokus nicht zurück auf dem ›-Eintrag');
        if (await exp() !== 'false') E('R-1.8', 'Untermenü zu, aria-expanded nicht false');
        await taste(p, 'Enter'); await taste(p, 'Escape');
        const o2 = await offen();
        if (o2.sub || !o2.menu) E('R-4.7', 'Esc im Untermenü schließt nicht nur das Untermenü');
        await taste(p, 'Escape');
      }
      if ((await offen()).menu) await p.evaluate(() => document.querySelector('.layer')?.click());
      await wait(p);
    }
  }
  if (fenster) {
    const { open, change, feld } = fenster;
    // K5: Fenster öffnet ohne vorausgewählte Schaltfläche; Esc und ⌘. (auch aus einem Feld) wie x; Tab bleibt im Fenster
    await open(); await wait(p, 400); await navFertig(p);
    let a = await aktiv(p);
    if (a.inDlg !== 'dlg' || a.tag !== 'dialog') E('R-3.4', `Fenster öffnet mit Fokus auf ${a.tag}${a.id ? '#' + a.id : ''} statt auf dem Fenster (vorausgewählte Schaltfläche)`);
    const n = await p.evaluate(() => [...document.getElementById('dlg').querySelectorAll('button:not(:disabled), input:not([type=hidden]), textarea, select, [tabindex]:not([tabindex="-1"])')].filter(x => x.getClientRects().length && x.tabIndex >= 0).length);
    for (const k of ['Tab', 'Shift+Tab']) {
      for (let i = 0; i < n + 2; i++) { await p.keyboard.press(k); await wait(p, 30); if ((await aktiv(p)).inDlg !== 'dlg') { E('R-4.7', `${k === 'Tab' ? 'Tab' : 'Umschalt+Tab'} verlässt das Fenster (nach ${i + 1}×)`); break; } }
    }
    await taste(p, 'Escape'); await navFertig(p);
    if ((await offen()).dlg) { E('R-4.7', 'Esc ohne Änderung schließt das Fenster nicht'); await p.evaluate(() => AD.dlg.close()); }
    await open(); await wait(p, 400); await navFertig(p);
    if (feld) { await p.locator(feld).focus(); await wait(p, 100); }
    await taste(p, 'Meta+Period'); await navFertig(p);
    if ((await offen()).dlg) { E('R-4.7', `⌘. ${feld ? 'aus einem Feld ' : ''}schließt das Fenster nicht`); await p.evaluate(() => AD.dlg.close()); }
    // APD-124/B-29 (seit 5.24.0): dasselbe, wenn kurz vorher der Finger die Seite berührt hat – ui.js rollt dann beim Fokus zum Feld und verwirft 1 s lang den Klick danach (R-4.5, APD-36/B-3);
    // Tasten dürfen darunter nicht leiden: Esc und ⌘. lösen das x selbst aus
    if (feld) for (const k of ['Escape', 'Meta+Period']) {
      await open(); await wait(p, 400); await navFertig(p);
      const gerollt = await p.evaluate(async sel => { const f = document.querySelector(sel), c = f.closest('.dlg-body'), kopf = document.querySelector('#dlg .dlg-head'); let n = 0; const h = () => n++; f.addEventListener('blur', h);
        for (const t of ['touchstart', 'touchend']) kopf.dispatchEvent(new Event(t, { bubbles: true })); f.focus({ preventScroll: true }); await new Promise(r => setTimeout(r, 100)); f.removeEventListener('blur', h); return n > 0 || c.style.getPropertyValue('--platz') !== ''; }, feld);
      await taste(p, k); await navFertig(p);
      if ((await offen()).dlg) { E('R-4.7', `${k === 'Escape' ? 'Esc' : '⌘.'} gleich nach einer Berührung und dem Fokus in ${feld}${gerollt ? ' (Inhalt rollt zum Feld)' : ''} schließt das Fenster nicht (APD-124/B-29)`); await p.evaluate(() => AD.dlg.close()); }
    }
    // K4, V6: x mit Änderung → Sprechblase mit Fokus (ohne Rahmen); Eingabe nie die rote Aktion; Esc = Abbrechen, Fenster bleibt
    if (change) {
      await open(); await wait(p, 400); await navFertig(p); await change(); await wait(p);
      await p.locator('#dlgX').click(); await wait(p, 250);
      a = await aktiv(p);
      if (!(await offen()).pop) E('R-4.4', 'x mit Änderung zeigt keine Sprechblase');
      else {
        if (!a.istPop) E('R-1.8', `Sprechblase offen, Fokus nicht auf der Blase (auf ${a.tag}${a.id ? '#' + a.id : ''})`);
        if (a.ring) E('R-3.4', 'Sprechblase mit Fokus-Rahmen');
        await taste(p, 'Enter');
        let o = await offen();
        if (!o.dlg) E('R-4.7', 'Eingabe in der Sprechblase hat die rote Aktion ausgelöst (Fenster zu) – Eingabe nie rot');
        else {
          if (o.pop) E('R-4.7', 'Eingabe schließt die Sprechblase nicht (Weg zurück)');
          if (!await istKnopf('#dlgX')) E('R-4.7', 'nach der Sprechblase Fokus nicht zurück auf dem x (V6)');
          await p.locator('#dlgX').click(); await wait(p, 250);
          await taste(p, 'Escape');
          o = await offen();
          if (o.pop) E('R-4.7', 'Esc schließt die Sprechblase nicht');
          if (!o.dlg) E('R-4.7', 'Esc in der Sprechblase schließt auch das Fenster (Taste nicht verbraucht)');
          // Tab markiert, Leertaste drückt den markierten – auch Rot
          await p.locator('#dlgX').click(); await wait(p, 250);
          await taste(p, 'Tab');
          a = await aktiv(p);
          if (!a.inPop) E('R-4.7', 'Tab markiert keine Schaltfläche der Sprechblase');
          else if (!(await aktiv(p)).ring) E('R-3.4', 'Tab in der Sprechblase: kein Fokusring an der markierten Schaltfläche');
          await taste(p, ' ');
          if ((await offen()).dlg) E('R-4.7', 'Leertaste auf ‚Änderungen verwerfen‘ schließt das Fenster nicht');
        }
      }
      await p.evaluate(() => { const z = [...document.querySelectorAll('.pop:not(.zu-geist) .btns button')].at(-1); if (z) z.click(); else document.querySelector('.layer')?.click(); if (AD.dlg.open) AD.dlg.close(); }); await wait(p);   // Sprechblase: Weg zurück (APD-30/V-7)
    }
  }
  // K9, R-3.4: Textfelder nie mit Fokus-Rahmen – antippen und mit Tab erreichen
  for (const f of felder) {
    if (!await p.locator(f).first().isVisible().catch(() => false)) continue;
    await fingerTipp(p, f); await wait(p, 150);
    const r = await p.evaluate(sel => { const e = document.querySelector(sel), c = getComputedStyle(e); return document.activeElement === e && c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) > 0 ? `${c.outlineStyle} ${c.outlineWidth}` : ''; }, f);
    if (r) E('R-3.4', `Textfeld ${f} mit Fokus-Rahmen nach dem Antippen (${r})`);
    await p.evaluate(() => document.activeElement?.blur());
  }
  if (tab) {
    // K6: Reihenfolge Leiste → Suche → Inhalt → Kapsel, nur Sichtbares; Textfelder ohne, Schaltflächen mit Ring
    await p.mouse.click(2, 2); await p.evaluate(() => document.activeElement?.blur()); await wait(p, 100);
    const folge = [];
    for (let i = 0; i < 40; i++) {
      await p.keyboard.press('Tab'); await wait(p, 40);
      const x = await p.evaluate(() => { const a = document.activeElement; if (!a || a === document.body) return null;
        const c = getComputedStyle(a), r = a.getBoundingClientRect();
        const teil = a.closest('.ad-scrollview-buttons') ? 3 : a.closest('.ad-searchfield') ? 1 : a.closest('.ad-navigationbar') ? 0 : a.closest('#app > .rolle') ? 2 : a.closest('#side') ? -1 : 9;
        return { teil, sichtbar: r.width > 0 && r.height > 0 && c.visibility !== 'hidden', feld: a.matches('input:not([type=checkbox]), textarea'), ring: c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) > 0,
          wer: a.id ? '#' + a.id : a.tagName.toLowerCase() + (a.classList[0] ? '.' + a.classList[0] : '') }; });
      if (!x || folge.some(y => y.wer === x.wer && y.teil === x.teil) && folge.length > 3) break;
      folge.push(x);
    }
    folge.filter(x => !x.sichtbar).forEach(x => E('R-4.7', `Tab erreicht Unsichtbares (${x.wer})`));
    folge.filter(x => x.feld && x.ring).forEach(x => E('R-3.4', `Textfeld ${x.wer} mit Fokus-Rahmen (Tab, K9)`));
    folge.filter(x => !x.feld && !x.ring && x.teil !== 9).slice(0, 1).forEach(x => E('R-3.4', `Tab: ${x.wer} ohne Fokusring (K6)`));
    const app = folge.filter(x => x.teil >= 0 && x.teil < 9);
    for (let i = 1; i < app.length; i++) if (app[i].teil < app[i - 1].teil) { E('R-4.7', `Tab-Reihenfolge nicht Leiste → Suche → Inhalt → Kapsel: ${app[i - 1].wer} vor ${app[i].wer}`); break; }
    await p.mouse.click(2, 2); await p.evaluate(() => document.activeElement?.blur());
  }
  return errors;
}

// R-1.8 (seit 4.50.1, APD-112 F-1 bis F-12; Testfall-Liste notes/APD-112 Testfall-Liste.md): nach dem Schließen eines Fensters, Blatts bzw.
// einer Meldung liegt der Fokus wieder auf der Schaltfläche bzw. der Zeile, die es öffnete – auch wenn die App sie neu aufgebaut hat (gleiche
// Kennung); gibt es sie nicht mehr: auf der Kopfzeile der Seite; ohne Rollen; mit der Tastatur mit Fokusring, nach dem Antippen ohne.
// checkFokus sah die Lücke nicht: es prüfte beim Fenster Öffnen, Tab, Esc, ⌘. und die Sprechblase, aber nicht, wo der Fokus danach liegt.
//   faelle: [{ name, auf, zu, knopf (Selektor; null = Kopfzeile), tastatur (true: mit Ring, false: angetippt, ohne Ring), rolle (Rollbereich) }]
export async function checkFokusZurueck(p, faelle, { where = '' } = {}) {
  const errors = [], E = (r, t) => errors.push(`${where ? where + ': ' : ''}${r} ${t}`);
  const zuAlles = () => p.evaluate(() => { const z = [...document.querySelectorAll('.pop:not(.zu-geist) .btns button')].at(-1); if (z) z.click(); else document.querySelector('.layer')?.click(); for (const d of ['msg', 'dlg']) if (document.getElementById(d)?.open) document.getElementById(d).close(); });
  for (const f of faelle) {
    const y = () => f.rolle ? p.evaluate(s => Math.round(document.querySelector(s)?.scrollTop ?? 0), f.rolle) : 0;
    try {
      await f.auf(); await wait(p, 400); await navFertig(p);
      if (!await p.evaluate(() => !!(document.getElementById('dlg')?.open || document.getElementById('msg')?.open))) { E('R-1.8', `${f.name}: Fenster öffnet nicht`); continue; }
      const y0 = await y();
      await f.zu(); await wait(p, 450); await navFertig(p); await wait(p, 100);
      const r = await p.evaluate(knopf => {
        const a = document.activeElement, c = a && getComputedStyle(a);
        const ziel = knopf ? document.querySelector(knopf) : document.querySelector('#app .ad-navigationbar, .ad-navigationbar');
        return { offen: !!(document.getElementById('dlg')?.open || document.getElementById('msg')?.open), ok: !!ziel && a === ziel,
          auf: !a || a === document.body ? 'body' : a.tagName.toLowerCase() + (a.id ? '#' + a.id : '') + (a.dataset?.day ? `[data-day=${a.dataset.day}]` : '') + (a.dataset?.id ? `[data-id=${a.dataset.id}]` : ''),
          ring: !!c && c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) > 0, zeile: !!ziel && ziel.tabIndex < 0 };
      }, f.knopf ?? null);
      if (r.offen) { E('R-1.8', `${f.name}: Fenster schließt nicht (${await p.evaluate(() => [...document.querySelectorAll('dialog[open] h3')].map(h => h.textContent).join(', '))})`); await zuAlles(); continue; }
      if (!r.ok) E('R-1.8', `${f.name}: nach dem Schließen Fokus auf ${r.auf} statt auf ${f.knopf || 'der Kopfzeile'} (zurück auf die Schaltfläche)`);
      // Zeilen und Kopfzeilen (tabindex -1) haben keinen Ring – die Zeile wird hervorgehoben (R-7.3)
      else if (f.knopf && !r.zeile && f.tastatur !== false && !r.ring) E('R-3.4', `${f.name}: mit der Tastatur kein Fokusring an der Schaltfläche (K6)`);
      else if (f.tastatur === false && r.ring) E('R-3.4', `${f.name}: nach dem Antippen Fokusring an der Schaltfläche (K6: nie beim Antippen)`);
      const y1 = await y();
      if (Math.abs(y1 - y0) > 2) E('R-7.3', `${f.name}: nach dem Schließen rollt der Inhalt (${y0} → ${y1} px, ohne Rollen)`);
    } catch (e) { E('R-1.8', `${f.name}: Ablauf bricht ab (${e.message.split('\n')[0]})`); await zuAlles(); }
    await p.mouse.click(2, 2); await p.evaluate(() => document.activeElement?.blur()); await wait(p, 100);
  }
  return errors;
}

// R-1.9 (APD-43 H1–H5): ‚Kontrast erhöhen‘ – zweite Farbtabelle hell und dunkel, sofort ohne Neuaufbau, Ausgabe unverändert hell.
//   vorschau: öffnet die Vorschau der Ausgabe (Fenster mit .rt) · fenster: { open, feld } – für das Umschalten bei offenem Fenster (H5)
export const KONTRAST = {
  hell: { '--accent': '#0040dd', '--danger-fill': '#d70015', '--danger': '#b3261e', '--sw-on': '#248a3d', '--warn': '#c93400', '--muted': '#3c3c43', '--ink': '#000000', '--line': '#8e8e93' },
  dunkel: { '--accent': '#5cb8ff', '--accent-fill': '#0060df', '--danger': '#ff8a82', '--danger-fill': '#d70015', '--sw-on': '#30db5b', '--warn': '#ffb340', '--muted': '#c7c7cc', '--line': '#7c7c80' },
};
export async function checkKontrast(p, { vorschau = null, fenster = null, where = '' } = {}) {
  const errors = [], E = (r, t) => errors.push(`${where ? where + ': ' : ''}${r} ${t}`);
  const anfang = await p.evaluate(() => ({ c: matchMedia('(prefers-contrast: more)').matches ? 'more' : 'no-preference', s: matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light' }));
  const vars = () => p.evaluate(ks => { const c = getComputedStyle(document.documentElement); return Object.fromEntries(ks.map(k => [k, c.getPropertyValue(k).trim().toLowerCase()])); }, [...new Set([...Object.keys(KONTRAST.hell), ...Object.keys(KONTRAST.dunkel)])]);
  // seit 5.13.0 die Klasse der AD-Bean appearance an <html> (bis 5.12.1 data-theme)
  const thema = () => p.evaluate(() => ['light', 'dark'].find(x => document.documentElement.classList.contains('ad-appearance-' + x)));
  const setze = async (contrast, colorScheme) => { await p.emulateMedia({ contrast, colorScheme }); await wait(p, 150); };
  for (const [name, scheme] of [['hell', 'light'], ['dunkel', 'dark']]) {
    await setze('more', scheme);
    const v = await vars(), soll = KONTRAST[name];
    if (await thema() !== (scheme === 'light' ? 'light' : 'dark')) continue;   // Darstellung der App übersteuert
    const falsch = Object.entries(soll).filter(([k, w]) => v[k] !== w);
    if (falsch.length) E('R-1.9', `Farbtabelle ‚Kontrast erhöhen‘ ${name} fehlt oder weicht ab: ${falsch.map(([k, w]) => `${k} ${v[k] || '–'} statt ${w}`).join(', ')}`);
  }
  // H4: Ausgabe und Vorschau-Inhalt mit und ohne Kontrast, hell und dunkel identisch
  if (vorschau) {
    const bild = () => p.evaluate(() => [...document.querySelectorAll('#dlg .rt, #dlg .rt *')].slice(0, 60).map(e => { const c = getComputedStyle(e); return `${c.color}|${c.backgroundColor}|${c.borderTopColor}`; }).join(';'));
    await setze('no-preference', 'light'); await vorschau(); await wait(p, 400); await navFertig(p);
    const basis = await bild();
    for (const [c, sch] of [['more', 'light'], ['more', 'dark'], ['no-preference', 'dark']]) {
      await setze(c, sch);
      if (await bild() !== basis) { E('R-6.2', `Ausgabe in der Vorschau mit ${c === 'more' ? '‚Kontrast erhöhen‘' : 'ohne Kontrast'} ${sch === 'dark' ? 'dunkel' : 'hell'} anders als hell – sie bleibt unverändert hell (H4, Kontrast)`); break; }
    }
    await p.evaluate(() => AD.dlg.open && AD.dlg.close()); await wait(p);
  }
  // H5: Umschalten bei offenem Fenster mit Eingabe und gerollter Liste – kein Neuaufbau, alles bleibt
  if (fenster) {
    await setze('no-preference', 'light');
    await rolle(p, '50%'); await wait(p, 150);
    const y0 = (await rollstand(p)).y;
    await fenster.open(); await wait(p, 400); await navFertig(p);
    await p.locator(fenster.feld).focus(); await p.keyboard.type('Kontrast'); await wait(p, 100);
    await p.evaluate(() => { window.__kontrastMarke = 1; });
    const vor = await vars();
    await setze('more', 'light');
    const r = await p.evaluate(sel => ({ marke: window.__kontrastMarke, offen: document.getElementById('dlg').open, fokus: document.activeElement === document.querySelector(sel), wert: document.querySelector(sel)?.value || '' }), fenster.feld);
    const nach = await vars();
    if (r.marke !== 1) E('R-1.9', '‚Kontrast erhöhen‘ umschalten lädt die Seite neu');
    if (!r.offen || !r.fokus || !/Kontrast/.test(r.wert)) E('R-1.9', `‚Kontrast erhöhen‘ umschalten: Fenster, Fokus bzw. Eingabe verloren (offen ${r.offen}, Fokus ${r.fokus})`);
    if (nach['--accent'] === vor['--accent']) E('R-1.9', 'Farbtabelle wechselt nicht sofort beim Umschalten');
    await p.evaluate(() => AD.dlg.close()); await wait(p, 300); await navFertig(p);
    const y1 = (await rollstand(p)).y;
    if (Math.abs(y1 - y0) > 2) E('R-1.9', `Liste nach dem Umschalten verrückt (${y0} → ${y1} px)`);
  }
  await setze(anfang.c, anfang.s);
  return errors;
}

// R-1.9 (APD-43 M1–M5): ‚Bewegung reduzieren‘ gezielt – die Seite muss mit dem Bewegungswächter geöffnet sein (pruefe.mjs t.seite).
//   fab: ‚Nach oben / Ans Ende‘ springen in einem Schritt · mic: Selektor einer Mikrofon-Schaltfläche bzw. true (pulsiert nicht)
//   fenster: öffnet ein Fenster (iPhone: Blatt ohne Verkleinerung der Seite, M5). Die Funde des Wächters meldet t.ruhig bzw. t.schritt.
export async function checkRuhig(p, { fab = true, mic = null, fenster = null, where = '' } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-1.9 ${t}`);
  const vorher = await p.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  await p.emulateMedia({ reducedMotion: 'reduce' }); await wait(p, 100);
  if (fab && await p.locator('.ad-scrollview-buttons:not(.unavailable) button:not([hidden])').count()) {
    await rolle(p, '50%'); await wait(p, 200);
    for (const [knopf, ziel] of [['.ad-scrollview-buttons button:first-of-type', 'oben'], ['.ad-scrollview-buttons button:last-of-type', 'ende']]) {
      if (!await p.locator(knopf).isVisible().catch(() => false)) { await rolle(p, ziel === 'oben' ? '60%' : '40%'); await wait(p, 150); }
      if (!await p.locator(knopf).isVisible().catch(() => false)) continue;
      await p.click(knopf); await wait(p, 60);
      const s = await rollstand(p);
      if (ziel === 'oben' ? s.y > 1 : s.rest > 130) E(`‚${ziel === 'oben' ? 'Nach oben' : 'Ans Ende'}‘ springt nicht direkt (nach 60 ms bei ${s.y} von ${s.max} px – rollt sanft, M2)`);
      await rollRuht(p); await rolle(p, '50%'); await wait(p, 150);
    }
  }
  if (mic) {
    // ohne Selektor: eine Mikrofon-Schaltfläche wird kurz eingesetzt (Regel aus design.css)
    const r = await p.evaluate(sel => { const neu = sel === true && Object.assign(document.createElement('button'), { className: 'mic', type: 'button' });
      if (neu) document.body.append(neu);
      const m = neu || document.querySelector(sel); if (!m) return null; const alt = m.getAttribute('aria-pressed'); m.setAttribute('aria-pressed', 'true');
      const n = m.getAnimations().length; if (alt === null) m.removeAttribute('aria-pressed'); else m.setAttribute('aria-pressed', alt); neu?.remove(); return n; }, mic);
    if (r) E(`Mikrofon pulsiert trotz ‚Bewegung reduzieren‘ (${r} Animation, M4)`);
  }
  if (fenster) {
    await fenster(); await wait(p, 300); await navFertig(p);
    const z = await p.evaluate(() => ({ zurueck: document.documentElement.classList.contains('blatt-zurueck'), scale: [...document.querySelectorAll('#app, #side')].map(e => getComputedStyle(e).scale).filter(s => s !== 'none' && s !== '1') }));
    if (z.zurueck || z.scale.length) E(`Blatt: die Seite dahinter weicht verkleinert zurück (Zoomen, M5) – ${z.scale.join(' ')}`);
    await p.evaluate(() => AD.dlg.open && AD.dlg.close()); await wait(p, 300); await navFertig(p);
  }
  await p.emulateMedia({ reducedMotion: vorher ? 'reduce' : 'no-preference' });
  return errors;
}

// Seit 4.42.0 (APD-87, R-4.1; Testfall-Liste notes/APD-87 Testfall-Liste.md APD-87/E-1 bis APD-87/E-11): die Mehr-Schaltfläche zeigt bei offenem Menü drei
// senkrechte Punkte und ist hervorgehoben, geschlossen wieder waagrecht – sofort, auch mit ‚Bewegung reduzieren‘; Untermenü öffnen und
// schließen ändert nichts; Esc schließt (R-4.7); Name bleibt ‚Mehr‘, aria-expanded true/false. sel: die Mehr-Schaltfläche; untermenue: Text eines
// Menüpunkts mit Untermenü (optional).
export async function checkMehrKnopf(p, { sel, untermenue = null, where = '' } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-4.1 ${t}`);
  const lage = () => p.evaluate(sel => {
    const b = document.querySelector(sel), c = b ? [...b.querySelectorAll(':scope > svg circle')] : [];
    const xs = new Set(c.map(k => k.getAttribute('cx'))), ys = new Set(c.map(k => k.getAttribute('cy')));
    return b && { punkte: c.length, art: c.length === 3 && xs.size === 1 ? 'senkrecht' : c.length === 3 && ys.size === 1 ? 'waagrecht' : 'anders',
      on: b.classList.contains('on'), exp: b.getAttribute('aria-expanded'), name: b.getAttribute('aria-label'), menue: !!document.querySelector('.menu:not(.submenu)') };
  }, sel);
  let x = await lage();
  if (!x) { E(`Mehr-Schaltfläche ${sel} fehlt`); return errors; }
  if (x.art !== 'waagrecht') E(`APD-87/E-1: Mehr-Schaltfläche geschlossen nicht mit drei waagrechten Punkten (${x.art})`);
  await p.click(sel); await p.waitForTimeout(50);   // sofort – ohne Warten auf eine Bewegung
  x = await lage();
  if (!x.menue) E('APD-87/E-1: Mehr-Menü öffnet sich nicht');
  if (x.art !== 'senkrecht') E(`APD-87/E-1: Mehr-Schaltfläche bei offenem Menü nicht mit drei senkrechten Punkten (${x.art})`);
  if (!x.on) E('APD-87/E-1: Mehr-Schaltfläche bei offenem Menü nicht hervorgehoben');
  if (x.name !== 'Mehr' || x.exp !== 'true') E(`APD-87/E-11: Bildschirmleser – Name ‚${x.name}‘, aria-expanded ${x.exp} (soll ‚Mehr‘, true)`);
  if (untermenue) {
    await p.locator('.menu:not(.submenu) .mi', { hasText: untermenue }).first().click(); await p.waitForTimeout(150);
    if ((await lage()).art !== 'senkrecht') E('APD-87/E-6: mit offenem Untermenü nicht mehr senkrecht');
    await p.keyboard.press('Escape'); await p.waitForTimeout(150);
    if ((await lage()).art !== 'senkrecht') E('APD-87/E-6: nach dem Schließen des Untermenüs nicht mehr senkrecht');
  }
  await p.keyboard.press('Escape'); await p.waitForTimeout(150);
  x = await lage();
  if (x.menue) E('APD-87/E-5: Esc schließt das Mehr-Menü nicht');
  if (x.art !== 'waagrecht') E(`APD-87/E-5: nach dem Schließen nicht wieder waagrecht (${x.art})`);
  if (x.on || x.exp !== 'false') E(`APD-87/E-11: nach dem Schließen noch hervorgehoben bzw. aria-expanded ${x.exp}`);
  return errors;
}

// APD-187/T-1 bis APD-187/T-3, APD-188/T-1 (seit 5.21.0, R-4.1): Lage des Menüs unter seiner Schaltfläche (sel). Getippt wird wie mit einem echten Finger – ohne Dauer,
// 120 ms und 400 ms aufgelegt; bis 5.20.0 wuchs die Schaltfläche dabei (R-3.6) und das Menü rutschte bis 7 px, ohne Dauer war es nicht zu sehen.
//   APD-187/T-1 in einer festen Leiste (bar) beginnt das Menü genau an ihrem Ende – kein Streifen, keine Überdeckung (±0,6 px) · APD-187/T-2 seine Lage hängt nicht davon ab, wie
//   lange der Finger liegt · APD-187/T-3 ohne Leiste (bar: null) 8 px unter der Schaltfläche in Ruhegröße · APD-188/T-1 barEnd: Ende der Leiste wie auf dem Foto des
//   Geräts (±1 px). Gemessen erst nach dem Ende der Bewegung. Gibt Fehler zurück.
export async function checkMenuPosition(p, { sel, bar = null, barEnd = null, where = '' } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-4.1 ${t}`), z = v => v.toFixed(1).replace('.', ',');
  const still = `!document.getAnimations().some(a => a.playState === 'running' || a.pending) && !document.querySelector('.zu-geist, .highlighted, .highlight-fade')`;
  const bis = async (bedingung, was) => { const m = await warteBis(p, bedingung, { was, max: 5000 }); if (m) E(`${sel}: ${m}`); return !m; };
  const lagen = [];
  for (const ms of [0, 120, 400]) {
    if (!await bis(`!document.querySelector('.menu, .layer') && ${still}`, 'Menü zu')) return errors;
    const vor = await p.evaluate(([sel, bar]) => { const b = document.querySelector(sel), l = b && bar ? b.closest(bar) : null, r = b?.getBoundingClientRect();
      return b && { unten: r.bottom, leiste: l ? l.getBoundingClientRect().bottom : null }; }, [sel, bar]);
    if (!vor || (bar && vor.leiste === null)) { E(`${sel} ${vor ? `steht nicht in ${bar}` : 'fehlt'}`); return errors; }
    await finger(p, sel, ms ? [['warte', ms]] : [], { fangen: false });
    if (!await bis(`!!document.querySelector('.menu:not(.submenu) .mi') && ${still}`, `Menü nach ${ms} ms offen`)) return errors;
    const m = await p.evaluate(() => { const r = document.querySelector('.menu:not(.submenu)').getBoundingClientRect(); return { oben: r.top, links: r.left }; });
    const soll = bar ? vor.leiste : vor.unten + 8, ab = m.oben - soll;
    if (Math.abs(ab) > 0.6) E(`APD-187/T-${bar ? 1 : 3} ${sel}, Finger ${ms} ms: Menü beginnt bei ${z(m.oben)} statt ${z(soll)} px (${bar ? `Ende der Leiste, ${ab > 0 ? 'dazwischen blitzt die Seite durch' : 'überdeckt sie'}` : '8 px unter der Schaltfläche'})`);
    if (barEnd !== null && ms === 0 && Math.abs(vor.leiste - barEnd) > 1) E(`APD-188/T-1 ${sel}: Leiste endet bei ${z(vor.leiste)} px, am Gerät bei ${z(barEnd)} px`);
    lagen.push(m);
    await p.keyboard.press('Escape');
  }
  await bis(`!document.querySelector('.menu, .layer') && ${still}`, 'Menü zu');
  for (const [i, m] of lagen.entries()) if (Math.abs(m.oben - lagen[0].oben) > 0.6 || Math.abs(m.links - lagen[0].links) > 0.6)
    E(`APD-187/T-2 ${sel}: mit dem Finger ${[0, 120, 400][i]} ms steht das Menü bei ${z(m.links)}/${z(m.oben)}, ohne Dauer bei ${z(lagen[0].links)}/${z(lagen[0].oben)} px`);
  return errors;
}

// Seit 4.54.0 (APD-118, Usertest P-97/6, Testfall-Liste im BACKLOG unter APD-118, APD-118/X-1 bis X-8; Designmodell 13 ‚Am
// oberen Rand kein Klick‘): die Sperrschicht hinter Menü, Untermenü, Kontextmenü und Sprechblase schließt beim Loslassen (bis 20 px Weg) und
// verschluckt den Klick danach. Im iPhone quer (Safari-Modell obenOhneKlick: am oberen Rand kein click) mit der Maus bzw. dem Finger der Prüfung:
// X-1 über der Mehr-Schaltfläche (mehr) ohne Klick → zu, waagrechte Punkte, Fokus auf Mehr · X-2 mit 14 px Weg → zu · X-3 Klick danach (unterhalb
// KEIN_KLICK_OBEN, der click kommt) → bleibt zu, darunter nichts · X-4 daneben mit Klick → einmal zu · X-5 öffnen: weitere Öffner (Untermenü,
// Kontextmenü, Sprechblase; je async p => …) · X-6 Wischen > 20 px → bleibt offen · X-8 messung: Zeilen einer Messdatei (lies) – die zeiger-Ereignisse
// auf div.layer werden nachgespielt, nach dem ersten Tipp ist das Menü zu. Seit 4.55.0 (APD-121, notes/APD-121 Wortlaut und Testfall-Liste.md
// Y-1 bis Y-4): Grenze y 21 wie gemessen – Mehr ohne Menü öffnet bei y 21, bei y 20 nichts; X-1 tippt bei y 20. Gibt Fehler zurück.
// oben: false (iPad, iPhone hoch) – nur X-4 bis X-6, der Tipp kommt mit Klick; ein freier Punkt der Schicht wird gesucht (frei).
// Seit 5.16.1 other: eine andere Schaltfläche derselben Kopfzeile, die ein Menü öffnet (Durchlass, R-1.4) – X-10 bei offenem Mehr-Menü ein Tipp bei y 15
// ohne Klick → Menü zu, Fokus auf Mehr · X-11 bei y 25 mit Klick → ihr Menü ist offen, nur eines.
export async function checkSchichtOben(p, { mehr = '#mainMore', other = null, oeffner = [], messung = null, oben: amRand = true, where = '' } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}13 ${t}`);
  const offen = () => p.evaluate(() => !!document.querySelector('.menu:not(.zu-geist), .pop:not(.zu-geist), .layer'));
  // öffnen wie mit dem Finger: erst aufsetzen (gibt die Sperre ‚Wischen tippt nie an‘ frei), dann der Klick – ohne Playwright-Klick, den das Modell
  // am oberen Rand wegnähme
  const auf = async () => { await p.evaluate(s => { const k = document.querySelector(s); if (!k) return;
    k.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 4118, pointerType: 'touch', isPrimary: true, bubbles: true, cancelable: true, composed: true })); k.click(); }, mehr);
    await wait(p, 450); return offen(); };
  const zuWarten = () => p.waitForFunction(() => !document.querySelector('.zu-geist'), null, { timeout: 3000 }).catch(() => {});
  const mitte = () => p.evaluate(s => { const r = document.querySelector(s)?.getBoundingClientRect(); return r && { x: r.x + r.width / 2, y: r.y + r.height / 2, oben: r.top, unten: r.bottom }; }, mehr);
  const zug = async (x, y, wege = []) => { await p.mouse.move(x, y); await p.mouse.down(); for (const [dx, dy] of wege) await p.mouse.move(x + dx, y + dy, { steps: 3 }); await p.mouse.up(); await wait(p, 120); };
  const lage = () => p.evaluate(s => { const b = document.querySelector(s), c = b ? [...b.querySelectorAll(':scope > svg circle')] : [];
    return { waagrecht: c.length === 3 && new Set(c.map(k => k.getAttribute('cy'))).size === 1, fokus: document.activeElement === b, exp: b?.getAttribute('aria-expanded') }; }, mehr);
  // freier Punkt der Schicht (nicht Menü, Sprechblase, Kontextmenü) mit y zwischen y0 und y1
  const frei = (y0, y1) => p.evaluate(([y0, y1]) => { for (let y = Math.round(y0); y <= y1; y += 6) for (let x = 12; x < innerWidth - 12; x += 24) {
    const e = document.elementFromPoint(x, y); if (e?.classList.contains('layer')) return { x, y }; } return null; }, [y0, y1]);
  const tippFrei = async (y0, y1, wege, was) => { const f = await frei(y0, y1); if (!f) { E(`APD-118 ${was}: kein freier Punkt der Schicht zwischen y ${Math.round(y0)} und ${Math.round(y1)}`); return false; } await zug(f.x, f.y, wege); return true; };
  const vp = p.viewportSize();
  if (!amRand) {
    if (!await auf()) { E(`APD-118 Menü ${mehr} öffnet sich nicht`); return errors; }
    if (await tippFrei(vp.height * 0.3, vp.height - 10, [], 'X-4')) {
      await wait(p, 200);
      if (await offen()) E('APD-118/X-4 Tipp daneben schließt das Menü nicht (bzw. öffnet etwas Neues)');
      if (await p.evaluate(() => !!document.querySelector('dialog[open]'))) E('APD-118/X-4 Tipp daneben öffnet zusätzlich ein Fenster darunter');
    }
    await p.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close())); await zuWarten(); if (await offen()) await p.keyboard.press('Escape');
    await auf();
    if (await tippFrei(vp.height * 0.3, vp.height - 50, [[0, -12], [0, -30]], 'X-6') && !await offen()) E('APD-118/X-6 Wischen über 30 px schließt das Menü (soll offen bleiben)');
    await p.keyboard.press('Escape'); await zuWarten(); if (await offen()) await p.keyboard.press('Escape');
    for (const [i, o] of oeffner.entries()) {
      await o(p); await wait(p, 450);
      if (!await offen()) { E(`APD-118/X-5 Öffner ${i + 1} öffnet nichts – die Prüfung prüft nichts`); continue; }
      // seit 4.60.0 (APD-30/V-7, V-8, R-1.4): bei der Sprechblase ändert der Tipp daneben nichts – sie bleibt offen
      const blase = await p.evaluate(() => !!document.querySelector('.pop:not(.zu-geist)'));
      if (await tippFrei(10, vp.height - 10, [], `X-5 Öffner ${i + 1}`)) { await wait(p, 200); const o = await offen();
        if (o && !blase) E(`APD-118/X-5 Öffner ${i + 1}: Tipp daneben schließt nicht`);
        if (blase && !await p.evaluate(() => !!document.querySelector('.pop:not(.zu-geist)'))) E(`R-1.4 APD-30/W-23 Öffner ${i + 1}: Tipp daneben schließt die Sprechblase (soll: ändert nichts)`); }
      await zuWarten(); for (let k = 0; k < 3 && await offen(); k++) await p.keyboard.press('Escape');
    }
    return errors;
  }
  await obenOhneKlick(p);
  try {
    const m = await mitte();
    if (!m) { E(`APD-118 Mehr-Schaltfläche ${mehr} fehlt`); return errors; }
    // seit 4.55.0 (APD-121/Y-4): der Tipp ohne Klick bei y 20 wie gemessen (Grenze 21)
    const yOben = Math.min(m.y, KEIN_KLICK_OBEN - 1);
    if (yOben >= KEIN_KLICK_OBEN || m.oben > yOben) E(`APD-118 Mehr-Schaltfläche ${mehr} steht nicht am oberen Rand (oben ${Math.round(m.oben)}) – die Prüfung prüft nichts`);
    // Modell an? Ein Klick am oberen Rand (Mitte, ohne Menü) kommt nicht an
    const weg0 = await p.evaluate(() => window.__safariKlick?.obenWeg ?? 0);
    await p.mouse.click(Math.round(vp.width / 2), yOben); await wait(p, 150);
    if (await p.evaluate(() => window.__safariKlick?.obenWeg ?? 0) <= weg0) E('APD-118 das Safari-Modell nimmt den Klick am oberen Rand nicht weg – die Prüfung prüft nichts');
    // APD-121/Y-1 bis Y-3 (seit 4.55.0, Messungen 07.11.2026): Mehr ohne offenes Menü – bei y 21 kommt der Klick an und das Menü öffnet,
    // bei y 20 öffnet nichts und es bleibt kein Rest (kein Fokusring, aria-expanded false) – fest die gemessenen Werte, nicht die Grenze des Modells
    // (sonst wanderte die Prüfung mit einer falschen Grenze mit; Gegenprobe Grenze 23: Y-1 und Y-2 rot)
    const MIT = 21, OHNE = 20;
    if (m.oben <= OHNE && m.unten > MIT) {
      const weg1 = await p.evaluate(() => window.__safariKlick?.obenWeg ?? 0);
      await zug(m.x, MIT); await wait(p, 450);
      if (await p.evaluate(() => window.__safariKlick?.obenWeg ?? 0) > weg1) E(`APD-121/Y-1 der Klick bei y ${MIT} kommt im Safari-Modell nicht an (gemessen: ab y 21 kommt er)`);
      if (!await offen()) E(`APD-121/Y-2 Tipp bei y ${MIT} auf ${mehr} öffnet das Menü nicht (gemessen: öffnet)`);
      for (let k = 0; k < 3 && await offen(); k++) { await p.keyboard.press('Escape'); await zuWarten(); }
      await p.evaluate(() => document.activeElement?.blur());
      await zug(m.x, OHNE); await wait(p, 450);
      const y3 = await p.evaluate(s => { const b = document.querySelector(s); return { ring: !!b?.matches(':focus-visible'), exp: b?.getAttribute('aria-expanded') }; }, mehr);
      if (await offen()) E(`APD-121/Y-3 Tipp bei y ${OHNE} auf ${mehr} öffnet etwas (gemessen: kein Klick)`);
      if (y3.ring || y3.exp === 'true') E(`APD-121/Y-3 nach dem Tipp bei y ${OHNE} bleibt ein Rest (Fokusring ${y3.ring}, aria-expanded ${y3.exp})`);
      for (let k = 0; k < 3 && await offen(); k++) { await p.keyboard.press('Escape'); await zuWarten(); }
    } else E(`APD-121 Mehr-Schaltfläche ${mehr} reicht nicht über y ${OHNE} bis ${MIT} (${Math.round(m.oben)}–${Math.round(m.unten)}) – Y-2 und Y-3 prüfen nichts`);
    // X-1: Tipp ohne Klick über Mehr
    if (!await auf()) { E('APD-118/X-1 Mehr-Menü öffnet sich nicht'); return errors; }
    await zug(m.x, yOben);
    if (await offen()) E(`APD-118/X-1 Tipp bei y ${Math.round(yOben)} ohne Klick über ${mehr} schließt das Menü nicht`);
    await zuWarten();
    const l = await lage();
    if (!l.waagrecht || l.exp !== 'false') E(`APD-118/X-1 nach dem Schließen Mehr-Schaltfläche nicht waagrecht bzw. aria-expanded ${l.exp}`);
    if (!l.fokus) E('APD-118/X-1 nach dem Schließen liegt der Fokus nicht auf Mehr');
    if (await offen()) await p.keyboard.press('Escape');
    // X-2: mit 14 px Weg
    await auf(); await zug(m.x - 10, yOben - 2, [[7, -1], [14, -4]]);
    if (await offen()) E('APD-118/X-2 Tipp mit 14 px Weg schließt das Menü nicht');
    await zuWarten(); if (await offen()) await p.keyboard.press('Escape');
    // X-3: Klick danach (unterhalb der Grenze kommt der click) – bleibt zu, Mehr öffnet nicht wieder
    const yKlick = Math.min(m.unten - 2, Math.max(KEIN_KLICK_OBEN + 2, m.y));
    if (!await auf()) E('APD-118/X-3 Mehr-Menü öffnet sich nicht');
    await zug(m.x, yKlick); await wait(p, 200);
    if (await offen()) E(`APD-118/X-3 nach Tipp mit Klick bei y ${Math.round(yKlick)} über ${mehr} ist wieder ein Menü offen (der Klick traf Mehr)`);
    await zuWarten(); if (await offen()) await p.keyboard.press('Escape');
    // X-10, X-11 (seit 5.16.1): die andere Schaltfläche der Kopfzeile
    if (other) {
      const o = await p.evaluate(s => { const r = document.querySelector(s)?.getBoundingClientRect(); return r && { x: r.x + r.width / 2, top: r.top, bottom: r.bottom }; }, other);
      const NO_CLICK = 15, CLICK = 25;
      if (!o || o.top > NO_CLICK || o.bottom <= CLICK) E(`APD-118/X-10 ${other} fehlt bzw. reicht nicht über y ${NO_CLICK} bis ${CLICK} – die Prüfung prüft nichts`);
      else {
        if (!await auf()) E('APD-118/X-10 Mehr-Menü öffnet sich nicht');
        await zug(o.x, NO_CLICK); await wait(p, 300);
        if (await offen()) E(`APD-118/X-10 Mehr offen, Tipp bei y ${NO_CLICK} ohne Klick auf ${other}: das Menü bleibt offen`);
        else { await zuWarten(); if (!(await lage()).fokus) E('APD-118/X-10 nach dem Schließen liegt der Fokus nicht auf Mehr'); }
        for (let k = 0; k < 3 && await offen(); k++) { await p.keyboard.press('Escape'); await zuWarten(); }
        if (!await auf()) E('APD-118/X-11 Mehr-Menü öffnet sich nicht');
        await zug(o.x, CLICK); await wait(p, 450);
        const m2 = await p.evaluate(s => ({ n: document.querySelectorAll('.menu:not(.zu-geist)').length, exp: document.querySelector(s)?.getAttribute('aria-expanded') }), other);
        if (m2.n !== 1 || m2.exp !== 'true') E(`APD-118/X-11 Mehr offen, Tipp bei y ${CLICK} mit Klick auf ${other}: ${m2.n} Menüs offen, aria-expanded ${m2.exp} (soll: nur ihr Menü)`);
        for (let k = 0; k < 3 && await offen(); k++) { await p.keyboard.press('Escape'); await zuWarten(); }
      }
    }
    // X-4: daneben mit Klick – einmal zu, darunter nichts (kein Fenster, kein neues Menü)
    await auf(); await tippFrei(vp.height * 0.4, vp.height - 10, [], 'X-4'); await wait(p, 200);
    const x4 = await p.evaluate(() => ({ offen: !!document.querySelector('.menu:not(.zu-geist), .pop:not(.zu-geist), .layer'), dlg: !!document.querySelector('dialog[open]') }));
    if (x4.offen) E('APD-118/X-4 Tipp daneben schließt das Menü nicht (bzw. öffnet etwas Neues)');
    if (x4.dlg) E('APD-118/X-4 Tipp daneben öffnet zusätzlich ein Fenster darunter');
    await p.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close()));
    await zuWarten();
    // X-6: Wischen über 20 px – bleibt offen
    await auf();
    if (await tippFrei(vp.height * 0.4, vp.height - 50, [[0, -12], [0, -30]], 'X-6') && !await offen()) E('APD-118/X-6 Wischen über 30 px schließt das Menü (soll offen bleiben)');
    await p.keyboard.press('Escape'); await zuWarten(); if (await offen()) await p.keyboard.press('Escape');
    // X-5: Untermenü, Kontextmenü, Sprechblase – Tipp oben ohne Klick schließt alles
    for (const [i, o] of oeffner.entries()) {
      await o(p); await wait(p, 450);
      if (!await offen()) { E(`APD-118/X-5 Öffner ${i + 1} öffnet nichts – die Prüfung prüft nichts`); continue; }
      const blase = await p.evaluate(() => !!document.querySelector('.pop:not(.zu-geist)'));   // seit 4.60.0: die Sprechblase bleibt (APD-30/V-7)
      if (await tippFrei(2, yOben, [], `X-5 Öffner ${i + 1}`)) {
        if (!blase && await offen()) E(`APD-118/X-5 Öffner ${i + 1}: Tipp am oberen Rand ohne Klick schließt nicht`);
        if (blase && !await p.evaluate(() => !!document.querySelector('.pop:not(.zu-geist)'))) E(`R-1.4 APD-30/W-23 Öffner ${i + 1}: Tipp am oberen Rand schließt die Sprechblase (soll: ändert nichts)`); }
      await zuWarten(); for (let k = 0; k < 3 && await offen(); k++) await p.keyboard.press('Escape');
    }
    // X-8: Messdatei nachspielen – die zeiger-Ereignisse auf div.layer, nach dem ersten Tipp zu
    if (messung) {
      const ev = messung.zeilen.map(z => z.ereignis || '').map(t => t.match(/^zeiger (down|move|up) (\d+) (\d+) touch div\.layer/)).filter(Boolean);
      if (!ev.length) E('APD-118/X-8 Messung ohne zeiger-Ereignisse auf div.layer – die Prüfung prüft nichts');
      await auf();
      let ersterZu = null, n = 0;
      for (const [, art, x, y] of ev) {
        if (art === 'down') { await p.mouse.move(+x, +y); await p.mouse.down(); }
        else if (art === 'move') await p.mouse.move(+x, +y);
        else { await p.mouse.move(+x, +y); await p.mouse.up(); await wait(p, 150); n++; if (ersterZu === null) ersterZu = !await offen(); if (!await offen()) break; }
      }
      if (ersterZu === false) E(`APD-118/X-8 Messung nachgespielt: nach dem ersten Tipp (${ev.find(e => e[1] === 'up')?.slice(2).join(', ')}) ist das Menü noch offen${await offen() ? ', auch nach allen' : ` (zu erst nach Tipp ${n})`}`);
      await zuWarten(); if (await offen()) await p.keyboard.press('Escape');
    }
  } finally { await obenOhneKlick(p, false); }
  return errors;
}

// Seit 4.42.0 (APD-90, R-10.5; Testfall-Liste notes/APD-90 Testfall-Liste.md U-1 bis U-7): in einer Reihe aus Einträgen mit Icon und Text
// (sel, z. B. die Reisemittel) stehen Icon und erstes Wort jedes Eintrags auf derselben Zeile, und ein Eintrag, der in die Zeile passt,
// bricht nicht in sich um (Umbruch nur zwischen den Einträgen). lang: zusätzlich ein zu langer Eintrag aus iconText in einer schmalen Spalte
// (U-5) – er bricht im Text um, nie direkt nach dem Icon, und ragt nicht hinaus.
export async function checkIconText(p, { sel, lang = false, where = '' } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-10.5 ${t}`);
  const funde = await p.evaluate(({ sel, lang }) => {
    const root = document.querySelector(sel); if (!root) return null;
    const ICON = /(\p{Extended_Pictographic}(?:️|‍\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}])*)[\s ]+(\S+)/gu;
    const zeilen = r => [...new Set([...r.getClientRects()].filter(q => q.width > 0).map(q => Math.round(q.top)))];
    const rng = (n, a, b) => { const r = document.createRange(); r.setStart(n, a); r.setEnd(n, b); return r; };
    const pruefe = (el, breite) => {
      const out = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n; (n = w.nextNode());) {
        for (const m of n.data.matchAll(ICON)) {
          const i = rng(n, m.index, m.index + m[1].length), wort = rng(n, m.index + m[0].length - m[2].length, m.index + m[0].length);
          const ti = zeilen(i).at(-1), tw = zeilen(wort)[0];
          if (Math.abs(ti - tw) > 4) out.push(`Icon und Text getrennt: ‚${m[1]}‘ am Zeilenende, ‚${m[2]}‘ in der nächsten Zeile`);
        }
        // Einträge (durch Komma getrennt), die in die Zeile passen, brechen nicht in sich um
        let pos = 0;
        for (const teil of n.data.split(/(,\s*)/)) {
          if (teil && !/^,\s*$/.test(teil) && teil.trim()) {
            const a = pos + teil.search(/\S/), r = rng(n, a, pos + teil.trimEnd().length);
            const z = zeilen(r), bw = r.getBoundingClientRect().width;
            const einzeln = document.createElement('span'); einzeln.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap'; einzeln.textContent = teil.trim();
            el.appendChild(einzeln); const voll = einzeln.getBoundingClientRect().width; einzeln.remove();
            if (z.length > 1 && voll <= breite - 2) out.push(`Eintrag ‚${teil.trim()}‘ passt in die Zeile (${Math.round(voll)} von ${Math.round(breite)} px), bricht aber in sich um`);
          }
          pos += teil.length;
        }
      }
      return out;
    };
    const res = pruefe(root, root.getBoundingClientRect().width);
    if (lang) {
      const box = document.createElement('div'); box.style.cssText = 'width:160px;position:absolute;left:0;top:0;visibility:hidden';
      box.innerHTML = typeof AD.iconText === 'function' ? AD.iconText('🚐', 'Sehr langes Reisemittel mit vielen Wörtern') : '🚐 Sehr langes Reisemittel mit vielen Wörtern';
      root.appendChild(box);
      if (typeof AD.iconText !== 'function') res.push('U-5: Baustein iconText fehlt in ui.js');
      const ict = box.firstElementChild || box, br = box.getBoundingClientRect(), ir = ict.getBoundingClientRect();
      if (ir.right > br.right + 1) res.push(`U-5: zu langer Eintrag ragt ${Math.round(ir.right - br.right)} px aus der Spalte`);
      const n = [...box.querySelectorAll('*'), box].flatMap(e => [...e.childNodes]).find(t => t.nodeType === 3 && t.data.trim());
      if (n && zeilen(rng(n, 0, n.data.length)).length < 2) res.push('U-5: zu langer Eintrag bricht nicht im Text um');
      res.push(...pruefe(box, 160).map(t => 'U-5: ' + t));
      box.remove();
    }
    return res;
  }, { sel, lang });
  if (!funde) E(`Reihe ${sel} fehlt`); else funde.forEach(f => E(f));
  return errors;
}

// Textgröße des Geräts in einer offenen Seite umstellen (seit 4.57.0): Grundschrift wie Safari ‚Textgröße‘, ui.js (textStufe) setzt data-ts und
// ts-um selbst und baut neu auf; px null = zurück zur Grundschrift der Seite. Wartet, bis die Stufe gilt und nichts mehr gleitet.
const TS_PX = { l: 17, xxl: 21, xxxl: 23, ax1: 28, ax2: 33, ax3: 40, ax5: 53 };
export async function textGroesseSetzen(p, stufe) {
  await p.evaluate(px => { let s = document.getElementById('pruef-ts');
    if (px == null) { s?.remove(); return; }
    if (!s) { s = document.createElement('style'); s.id = 'pruef-ts'; document.head.append(s); }
    s.textContent = `html { font-size: ${px}px !important; }`; }, stufe ? TS_PX[stufe] : null);
  if (stufe) await warteBis(p, `document.documentElement.dataset.ts === ${JSON.stringify(stufe)}`, { max: 3000 });
  await p.waitForTimeout(250);
}
const zeilenVon = el => {   // Zeilen eines Elements: Text je Zeile (nach der Lage jedes Zeichens; Leerzeichen am Zeilenende ohne Breite)
  const rg = document.createRange(), z = []; let y = null, cur = '';
  const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n; (n = tw.nextNode());) for (const s of new Intl.Segmenter().segment(n.data)) {
    rg.setStart(n, s.index); rg.setEnd(n, s.index + s.segment.length); const bb = [...rg.getClientRects()].filter(x => x.width > 0)[0];
    if (!bb) { cur += s.segment; continue; }
    const t = Math.round(bb.top); if (y !== null && t > y + 4) { z.push(cur); cur = ''; } cur += s.segment; y = t; }
  z.push(cur);
  return z;
};

// Seit 4.57.0 (RLB-122, R-10.5; Muster notes/RLB-122 Muster prüfen.mjs, Testfälle RLB-122/B-1 bis B-5): Aufzählung mit Trennpunkt (listHtml in
// ui.js, z. B. Wetter und Smileys der Statistik ‚8×☀️ · 6×🌧️‘) – sel: die Zellen mit der Aufzählung (dd, td). Je Textgröße (groessen; für Ausgabe
// und Vorschau, die nicht mitwachsen, ['l']) und Zelle: keine Zeile endet mit der Anzahl (B-1), keine Folgezeile beginnt mit ‚·‘ – bei Anzahlen
// beginnt sie mit der Anzahl (B-2), jede umgebrochene Zeile endet mit ‚·‘ (B-3); der Text ist unverändert (texte: erwartete Texte je Zelle, ‚ · ‘
// getrennt) und ragt nicht hinaus (B-5). umbruch: es muss mindestens einen Umbruch geben (sonst prüft es nichts). Danach wieder die Grundschrift.
// Seit 4.59.0 (RLB-121, R-10.5; Muster notes/RLB-121 Muster prüfen.mjs, Testfälle RLB-121/M-8 bis M-11): auch lange Einträge (‚Name (Preis)‘) –
// ein Eintrag, der allein in die Zeile passt, ist nicht getrennt (M-9); ein Eintrag, der allein nicht passt, darf im Text umbrechen (dort endet
// die Zeile ohne ‚·‘); Klammern nie über zwei Zeilen (M-8); nichts ragt aus der Zelle oder dem Fenster (M-10; fenster: false für die wischbare
// Vorschau, die breiter als das Fenster ist).
export async function checkAufzaehlung(p, { sel, groessen = ['l', 'xxxl', 'ax3'], texte = null, umbruch = false, fenster = true, where = '' } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-10.5 ${t}`);
  let umbrueche = 0, zellen = 0;
  for (const ts of groessen) {
    if (groessen.length > 1 || ts !== 'l') await textGroesseSetzen(p, ts);
    const erg = await p.evaluate(([sel, zf, fenster]) => { const zeilenVon = eval(zf);
      return [...document.querySelectorAll(sel)].filter(e => e.getClientRects().length).map(dd => {
        const cs = getComputedStyle(dd), innen = dd.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), box = dd.getBoundingClientRect();
        // je Eintrag (.ict): Zeilen und ob er allein in die Zeile passt (Breite am Stück gemessen)
        const eintraege = [...dd.querySelectorAll('.ict')].map(a => {
          const c = a.cloneNode(true); c.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;display:inline-block;max-width:none';
          dd.appendChild(c); const nat = c.getBoundingClientRect().width; c.remove();
          return { text: a.textContent, zeilen: zeilenVon(a).length, passt: nat <= innen - 1 };
        });
        return { zeilen: zeilenVon(dd), text: dd.textContent.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim(), eintraege,
          ict: eintraege.length, ragt: dd.scrollWidth > dd.clientWidth + 1 || (fenster && box.right > innerWidth + 1) };
      }); }, [sel, zeilenVon.toString(), fenster]);
    if (!erg.length) E(`Text ${ts}: keine Aufzählung in ${sel}`);
    for (const [j, e] of erg.entries()) {
      const w = `Text ${ts} ‚${e.text.slice(0, 24)}…‘`; zellen++;
      umbrueche += e.zeilen.length - 1;
      const anzahlen = e.eintraege.length > 0 && e.eintraege.every(x => /^\d+×/.test(x.text.trim()));
      const intern = e.eintraege.filter(x => x.zeilen > 1).reduce((n, x) => n + x.zeilen - 1, 0);   // Umbrüche in zu langen Einträgen
      let ohnePunkt = 0;
      for (const [i, z] of e.zeilen.entries()) {
        if (i < e.zeilen.length - 1 && /\d×\s*$/.test(z)) E(`${w}: Zeile ${i + 1} endet mit der Anzahl ‚…${z.trim().slice(-6)}‘ – das Zeichen steht in der nächsten Zeile (RLB-122/B-1)`);
        if (i > 0 && /^\s*·/.test(z)) E(`${w}: Zeile ${i + 1} beginnt mit ‚·‘ (RLB-122/B-2, RLB-121/M-9)`);
        else if (i > 0 && anzahlen && !/^\d/.test(z.trim())) E(`${w}: Zeile ${i + 1} beginnt nicht mit der Anzahl: ‚${z.trim().slice(0, 6)}…‘ (RLB-122/B-2)`);
        if (i < e.zeilen.length - 1 && !/·\s*$/.test(z)) ohnePunkt++;
        if ((z.match(/\(/g) || []).length !== (z.match(/\)/g) || []).length) E(`${w}: Zeile ${i + 1} trennt die Klammer: ‚${z.trim()}‘ (RLB-121/M-8)`);
      }
      if (ohnePunkt > intern) E(`${w}: ${ohnePunkt - intern} umgebrochene Zeile(n) enden nicht mit ‚·‘ (RLB-122/B-3)`);
      for (const x of e.eintraege) if (x.passt && x.zeilen > 1) E(`${w}: Eintrag passt in die Zeile, ist aber getrennt: ‚${x.text.trim()}‘ (RLB-121/M-9)`);
      if (e.zeilen.join('').replace(/\s/g, '') !== e.text.replace(/\s/g, '')) E(`${w}: Text verändert (RLB-122/B-5)`);
      if (texte && texte[j] != null && e.text !== texte[j]) E(`${w}: Text ‚${e.text}‘ statt ‚${texte[j]}‘ (RLB-122/B-5)`);
      if (e.ict && e.text !== '–' && e.ict !== e.text.split(' · ').length) E(`${w}: ${e.ict} Einträge am Stück (.ict) statt ${e.text.split(' · ').length} – Baustein listHtml`);
      if (e.ragt) E(`${w}: ragt hinaus (R-6.3, RLB-122/B-5, RLB-121/M-10)`);
    }
  }
  if (groessen.length > 1 || groessen[0] !== 'l') await textGroesseSetzen(p, null);
  if (umbruch && zellen && !umbrueche) E('kein einziger Umbruch – die Prüfung prüft nichts');
  return errors;
}

// Seit 4.57.0 (APD-116, R-10.8; Muster notes/APD-116 Muster prüfen.mjs, Testfälle APD-116/B-1 bis B-6): Dateiname im Hinweisfenster (#msg). ausloesen(fall)
// führt die Handlung aus, die das Fenster öffnet (Backup erstellen, Teilen der Ausgabe, PDF …); für die Fälle des Teilen-Menüs (shared, aborted,
// error) bildet die Prüfung das Teilen-Menü nach (navigator.canShare/share), downloaded nutzt den Weg ohne Teilen-Menü, print ruft nur ausloesen.
// Je Fall und Textgröße (l, xxxl, ax3): der Name (.fname) beginnt in einer neuen Zeile unter dem Satz (B-1), bricht nur nach einem Leerzeichen
// (B-2), ist unverändert und ohne Punkt danach (B-3; name: erwarteter Name als Text oder RegExp), nichts ragt aus dem Fenster (B-4), in einer
// Zeile zentriert, fett (B-5); Satz und grauer Hinweis wörtlich nach APD-116/W-4 (B-6). Danach Fenster zu, Teilen-Menü wieder wie vorher.
export const DATEINAME_TEXTE = {
  shared: ['✅ Teilen-Menü abgeschlossen für', 'Wenn du ‚In Dateien sichern‘ gewählt hast, liegt die Datei im gewählten Ordner.'],
  downloaded: ['✅ Wird geladen:', 'Du findest die Datei in der Dateien-App unter ‚Downloads‘.'],
  aborted: ['⚠️ Teilen-Menü abgebrochen – nicht gespeichert:', ''],
  error: ['⚠️ Konnte nicht übergeben werden:', ''],
  print: ['✅ Drucken-Menü geöffnet für', 'Dort über ‚Teilen‘ → ‚In Dateien sichern‘ als PDF ablegen.'],
};
export async function checkDateiname(p, { ausloesen, faelle = ['shared', 'aborted', 'error', 'downloaded'], name = null, groessen = ['l', 'xxxl', 'ax3'], text = '#msg[open] .ad-alert-message', schliessen = '#msg [data-x]', where = '', drehen = null } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-10.8 ${t}`);
  // seit 4.64.0 (APD-138, AD-Bean alert, bis 4.66.0 hinweis): am iPad so breit, dass der Name in einer Zeile steht – zwischen Grund- und Höchstbreite; am iPhone nichts Eigenes;
  // Höchstbreite seit 4.70.2 (P-124/F-1) Bildschirmbreite − 32 px (vorher 600 px des breiten Fensters)
  const breitePruefen = (e, w) => {
    const b = e.breite; if (!b) return;
    const px = x => Math.round(x);
    if (b.phone) { if (b.eigen) E(`${w}: iPhone – das Hinweisfenster hat eine eigene Breite (${px(b.ist)} px) statt der jedes Hinweisfensters (APD-138/D-7)`); return; }
    if (b.grund == null) return;   // breites Fenster: Breite aus design.css
    if (b.ist < b.grund - 0.5) E(`${w}: Fenster ${px(b.ist)} px schmaler als die Grundbreite ${px(b.grund)} px (APD-138/D-3)`);
    if (b.ist > b.hoechst + 0.5) E(`${w}: Fenster ${px(b.ist)} px breiter als die Höchstbreite ${px(b.hoechst)} px (APD-138/D-4, D-6)`);
    if (b.soll <= b.hoechst - 1 && e.zeilen.length > 1) E(`${w}: iPad – Name in ${e.zeilen.length} Zeilen, obwohl er in die Höchstbreite ${px(b.hoechst)} px passt (braucht ${px(b.soll)} px; APD-138/D-1, D-2)`);
    if (b.soll <= b.grund && Math.abs(b.ist - b.grund) > 1) E(`${w}: kurzer Name – Fenster ${px(b.ist)} px statt der Grundbreite ${px(b.grund)} px (APD-138/D-3)`);
    if (b.soll > b.hoechst + 1 && Math.abs(b.ist - b.hoechst) > 1) E(`${w}: langer Name – Fenster ${px(b.ist)} px statt der Höchstbreite ${px(b.hoechst)} px (APD-138/D-4)`);
  };
  for (const fall of faelle) {
    await p.evaluate(f => {
      const n = navigator; if (!window.__dnOrig) window.__dnOrig = { share: n.share, canShare: n.canShare };
      const setze = (k, v) => Object.defineProperty(n, k, { value: v, configurable: true, writable: true });
      if (f === 'shared' || f === 'aborted' || f === 'error') {
        setze('canShare', () => true);
        setze('share', () => f === 'shared' ? Promise.resolve() : Promise.reject(new DOMException('Prüfung', f === 'aborted' ? 'AbortError' : 'NotAllowedError')));
      } else { setze('canShare', undefined); setze('share', undefined); }
    }, fall);
    try {
      await ausloesen(fall);
      if (!await p.waitForSelector(text, { timeout: 4000 }).catch(() => null)) { E(`${fall}: kein Hinweisfenster (${text})`); continue; }
      await p.waitForTimeout(300);
      for (const ts of groessen) {
        if (groessen.length > 1 || ts !== 'l') await textGroesseSetzen(p, ts);
        const e = await p.evaluate(([zf, sel]) => { const zeilenVon = eval(zf);
          const t = document.querySelector(sel), n = t.querySelector('.fname') || t.querySelector('b'); if (!n) return null;
          const vor = document.createRange(); vor.setStart(t, 0); vor.setEndBefore(n);
          const vr = [...vor.getClientRects()].filter(x => x.width > 0), unterVor = vr.length ? Math.max(...vr.map(x => x.bottom)) : 0;
          const nach = document.createRange(); nach.setStartAfter(n); nach.setEnd(t, t.childNodes.length);
          const nb = n.getBoundingClientRect(), tb = t.getBoundingClientRect(), mb = (t.closest('dialog') || t).getBoundingClientRect();
          // Zeilen des Namens; ein Leerzeichen am Zeilenende hat keine Breite – es gehört zur Zeile davor
          const zeilen = zeilenVon(n);
          // Wörter, die allein länger sind als die Zeile – nur sie dürfen in sich brechen (R-6.3)
          const lange = n.textContent.split(' ').filter(wort => { const s = document.createElement('span'); s.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap';
            s.textContent = wort; n.append(s); const x = s.getBoundingClientRect().width; s.remove(); return x > nb.width - 0.5; });
          return { name: n.textContent, zeilen, lange, eigen: n.getClientRects()[0].top >= unterVor - 1, vorText: vor.toString().replace(/\s+/g, ' ').trim(),
            nachText: nach.toString().replace(/\s+/g, ' ').trim(), fett: +getComputedStyle(n).fontWeight >= 600,
            ragt: t.scrollWidth > t.clientWidth + 1 || mb.right > innerWidth + 1 || mb.left < -1 || nb.right > tb.right + 1,
            mitte: (() => { const r = document.createRange(); r.selectNodeContents(n); const q = [...r.getClientRects()].filter(x => x.width > 0); if (!q.length) return 0;
              const l = Math.min(...q.map(x => x.left)), rr = Math.max(...q.map(x => x.right)); return Math.abs((l + rr) / 2 - (tb.left + tb.right) / 2); })(), mittig: getComputedStyle(t).textAlign === 'center',
            links: vr.length ? Math.abs(n.getClientRects()[0].left - vr[0].left) : 0,
            // seit 4.64.0 (APD-138/D-1 bis D-7, R-10.8): Breite des Hinweisfensters – Grund- und Höchstbreite aus design.css (ohne die Breite der Bean),
            // Breite des Namens in einer Zeile; am iPhone und im breiten Fenster keine eigene Breite
            // seit 4.70.2 (P-124/F-1, R-10.8 neu): Höchstbreite = sichtbarer Bereich − sichere Ränder − 2 × 16 px (vorher die des breiten Fensters, 600 px)
            breite: (() => { const d = t.closest('dialog'); if (!d || d.id !== 'msg') return null;
              const hoechstBreite = () => { const sp = document.createElement('div'); sp.style.cssText = 'position:fixed;visibility:hidden;padding:0 var(--safe-right) 0 var(--safe-left)';
                document.body.append(sp); const cs = getComputedStyle(sp), sicher = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0); sp.remove();
                return (window.visualViewport ? visualViewport.width : innerWidth) - sicher - 32; };
              const phone = document.documentElement.classList.contains('phone'), ist = d.getBoundingClientRect().width;
              if (phone || d.classList.contains('ad-alert-wide')) return { phone, eigen: !!d.style.width, ist };
              const alt = d.style.width, altMax = d.style.maxWidth; d.style.width = ''; d.style.maxWidth = ''; const grund = d.getBoundingClientRect().width;
              d.style.width = alt; d.style.maxWidth = altMax; const hoechst = hoechstBreite();
              const pr = n.cloneNode(true); pr.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;display:inline-block;width:auto;left:0;top:0';
              n.parentNode.append(pr); const nw = pr.getBoundingClientRect().width; pr.remove();
              return { phone, ist, grund, hoechst, soll: nw + (ist - nb.width) }; })() };
        }, [zeilenVon.toString(), text]);
        const w = `${fall} Text ${ts}`;
        if (!e) { E(`${w}: kein Dateiname im Hinweisfenster`); continue; }
        if (!e.eigen) E(`${w}: Name ‚${e.name}‘ beginnt nicht in einer neuen Zeile unter dem Satz (APD-116/B-1)`);
        for (const z of e.zeilen.slice(0, -1)) if (!/ $/.test(z) && !e.lange.some(l => l.includes(z.split(' ').pop()))) E(`${w}: Umbruch nicht nach einem Leerzeichen: ‚${z.slice(-14)}|‘ (APD-116/B-2)`);
        if (e.zeilen.join('') !== e.name) E(`${w}: Name in den Zeilen verändert (APD-116/B-3)`);
        if (name && !(name instanceof RegExp ? name.test(e.name) : e.name === name)) E(`${w}: Name ‚${e.name}‘ statt ‚${name}‘ (APD-116/B-3)`);
        if (/^\./.test(e.nachText)) E(`${w}: Punkt nach dem Namen (APD-116/B-3)`);
        if (e.ragt) E(`${w}: ragt aus dem Fenster (R-6.3, APD-116/B-4)`);
        if (!e.fett) E(`${w}: Name nicht fett (APD-116/B-5)`);
        // immer zentriert (R-10.8 ‚fett und zentriert‘) – auch in einem Fenster mit linksbündigem Text (Ergebnis der Ausgabe)
        if (e.zeilen.length === 1 && e.mitte > 2) E(`${w}: Name nicht zentriert (${Math.round(e.mitte)} px daneben, APD-116/B-5)`);
        const [satz, hinweis] = DATEINAME_TEXTE[fall] || [];
        if (satz && e.vorText !== satz) E(`${w}: Satz ‚${e.vorText}‘ statt ‚${satz}‘ (APD-116/W-4, B-6)`);
        if (satz != null && !e.nachText.startsWith(hinweis)) E(`${w}: nach dem Namen ‚${e.nachText.slice(0, 60)}‘ statt ‚${hinweis}‘ (APD-116/W-4, B-6)`);
        breitePruefen(e, w);
      }
      // APD-138/D-9: drehen bei offenem Hinweis (quer → hoch → quer) – die Breite wird neu berechnet, der Name bleibt einzeilig
      if (drehen) for (const hoch of [true, false]) {
        await drehen(hoch); await p.waitForTimeout(400);
        const e = await p.evaluate(([zf, sel]) => { const zeilenVon = eval(zf); const t = document.querySelector(sel), n = t?.querySelector('.fname'); if (!n) return null;
          const hoechstBreite = () => { const sp = document.createElement('div'); sp.style.cssText = 'position:fixed;visibility:hidden;padding:0 var(--safe-right) 0 var(--safe-left)';
            document.body.append(sp); const cs = getComputedStyle(sp), sicher = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0); sp.remove();
            return (window.visualViewport ? visualViewport.width : innerWidth) - sicher - 32; };
          const d = t.closest('dialog'), ist = d.getBoundingClientRect().width, nb = n.getBoundingClientRect(), alt = d.style.width, altMax = d.style.maxWidth; d.style.width = ''; d.style.maxWidth = ''; const grund = d.getBoundingClientRect().width;
          d.style.width = alt; d.style.maxWidth = altMax; const hoechst = hoechstBreite();
          const pr = n.cloneNode(true); pr.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;display:inline-block;width:auto;left:0;top:0';
          n.parentNode.append(pr); const nw = pr.getBoundingClientRect().width; pr.remove();
          return { name: n.textContent, zeilen: zeilenVon(n), ragt: d.getBoundingClientRect().right > innerWidth + 1,
            breite: d.id !== 'msg' ? null : { phone: document.documentElement.classList.contains('phone'), ist, grund, hoechst, soll: nw + (ist - nb.width) } }; }, [zeilenVon.toString(), text]);
        const w = `${fall} nach dem Drehen ${hoch ? 'hoch' : 'quer'} (APD-138/D-9)`;
        if (!e) { E(`${w}: Hinweisfenster mit Dateinamen nicht mehr offen`); continue; }
        if (e.ragt) E(`${w}: ragt aus dem Fenster (R-6.3)`);
        breitePruefen(e, w);
      }
      if (groessen.length > 1 || groessen[0] !== 'l') await textGroesseSetzen(p, null);
    } finally {
      await p.evaluate(() => { const o = window.__dnOrig, n = navigator; if (!o) return;
        Object.defineProperty(n, 'canShare', { value: o.canShare, configurable: true, writable: true }); Object.defineProperty(n, 'share', { value: o.share, configurable: true, writable: true }); });
      if (schliessen && await p.locator(schliessen).count()) { await p.click(schliessen).catch(() => {}); await p.waitForTimeout(400); }
    }
  }
  return errors;
}

// APD-138 (seit 4.64.0, R-10.8, AD-Bean alert, bis 4.66.0 hinweis; Testfall-Liste notes/APD-138 Testfall-Liste.md D-3 bis D-6, D-9, D-10): Breite nach Dateiname am iPad mit
// eigenen Namen über presentation (Art alert) – kurzer Name (Grundbreite), sehr langer Name (Höchstbreite, Umbruch nur nach Leerzeichen), Text 53, schmales Fenster
// (geteilter Bildschirm), drehen bei offenem Hinweis; Gegenprobe (D-10, D-14): ohne fitFileName muss checkDateiname D-1 melden. Aufruf am iPad quer.
export const DATEINAME_BEISPIEL = 'Ω Backup Reiselogbuch 2026.11.19 08.15.json';
export const DATEINAME_SEHR_LANG = 'Ω Backup Reiselogbuch Australien Neuseeland Tasmanien Fidschi 2026.08.24-2026.11.11 Sicherung 2026.11.19 08.15.json';
export async function checkHinweisBreite(p, { where = '' } = {}) {
  const errors = [], vp = p.viewportSize();
  const dn = (name, wo, o = {}) => checkDateiname(p, { faelle: ['shared'], groessen: ['l'], name, where: `${where} ${wo}`.trim(),
    ausloesen: () => p.evaluate(n => { AD.presentation.present('alert', { title: 'Backup', message: AD.shareResultText('shared', n) }); }, name), ...o });
  errors.push(...await dn('Kurz.json', 'kurzer Name (APD-138/D-3)'));
  errors.push(...await dn(DATEINAME_SEHR_LANG, 'sehr langer Name (APD-138/D-4)'));
  errors.push(...await dn(DATEINAME_BEISPIEL, 'Text 53 (APD-138/D-5)', { groessen: ['ax5'] }));
  errors.push(...await dn(DATEINAME_BEISPIEL, 'drehen', { drehen: hoch => p.setViewportSize(hoch ? { width: vp.height, height: vp.width } : vp) }));
  await p.setViewportSize({ width: 760, height: vp.height }); await p.waitForTimeout(400);
  errors.push(...await dn(DATEINAME_BEISPIEL, 'schmales Fenster 760 px (APD-138/D-6)'));
  errors.push(...await dn(DATEINAME_SEHR_LANG, 'schmales Fenster 760 px, sehr langer Name (APD-138/D-6)'));
  await p.setViewportSize(vp); await p.waitForTimeout(400);
  await p.evaluate(() => { AD.alert.fitFileName = false; });
  const gp = await dn(DATEINAME_BEISPIEL, 'Gegenprobe');
  await p.evaluate(() => { AD.alert.fitFileName = true; });
  if (!gp.some(x => x.includes('APD-138/D-1'))) errors.push(`${where}: R-10.8 Gegenprobe (APD-138/D-10, D-14): ohne Breite nach Dateiname meldet checkDateiname nichts – ${gp.join(' · ') || 'keine Meldung'}`);
  return errors;
}

// R-2.5 (seit 4.47.0, APD-101; Testfall-Liste notes/APD-101 Testfall-Liste.md L-1 bis L-10): gekürzter Titel – ein mit ‚…‘ gekürzter Titel
// (sel: .dlg-head h3 oder .ad-navigationbar-title) zeigt beim langen Drücken den ganzen Titel in einer Sprechblase (.ad-expansiontooltip) direkt unter
// seiner Kopfzeile: genau der Text des Titels, nicht gekürzt, ganz auf dem Bildschirm (R-4.5), über keiner Schaltfläche der Leiste, Pfeil zur
// Titelmitte, Schrift wie der Titel; sie bleibt nach dem Loslassen stehen. Kurzes Antippen, Wandern des Fingers (mehr als 10 px) und
// Rollen während des Drückens zeigen nichts (R-3.5). daneben: Schaltflächen, deren Tipp nur die Blase schließen darf (Fenster bleibt offen,
// kein Menü); rollen: Rollbereich, dessen Rollen sie schließt; esc: Esc schließt sie, das Fenster bleibt. Ein ganz sichtbarer Titel zeigt
// nichts (L-5). Gibt { gekuerzt, errors } zurück; Grundregeln danach ruft die App (t.schritt), Drehen (L-11) prüft die App selbst.
export async function titelLang(p, sel, ms = 750) {
  const bx = await p.locator(sel).boundingBox();
  await p.mouse.move(bx.x + bx.width / 2, bx.y + bx.height / 2); await p.mouse.down(); await wait(p, ms); await p.mouse.up(); await wait(p, 200);
}
export const titelBlaseOffen = p => p.evaluate(() => !!document.querySelector('.ad-expansiontooltip'));
export async function checkTitelBlase(p, { sel, daneben = [], rollen = null, esc = true, where = '' } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-2.5 ${t}`);
  const info = await p.evaluate(sel => { const t = document.querySelector(sel); if (!t || !t.getClientRects().length) return null;
    return { gekuerzt: t.scrollWidth > t.clientWidth + 1, text: t.textContent.trim() }; }, sel);
  if (!info) { E(`Titel ${sel} fehlt`); return { gekuerzt: false, errors }; }
  const offen = () => titelBlaseOffen(p);
  const fenster = () => p.evaluate(() => document.querySelectorAll('dialog[open]').length);
  if (!info.gekuerzt) {   // L-5: ganz sichtbar – langes Drücken zeigt nichts
    await titelLang(p, sel);
    if (await offen()) E(`L-5 ‚${info.text}‘ ist ganz sichtbar, trotzdem zeigt langes Drücken eine Sprechblase`);
    return { gekuerzt: false, errors };
  }
  // L-6: kurz antippen
  const bx = await p.locator(sel).boundingBox();
  await p.mouse.click(bx.x + bx.width / 2, bx.y + bx.height / 2); await wait(p, 900);
  if (await offen()) E('L-6 kurzes Antippen des gekürzten Titels zeigt die Sprechblase');
  // L-7: der Finger wandert (mehr als 10 px) bzw. der Inhalt rollt während des Drückens (nachgebildete Berührung wie checkLangDruecken)
  for (const art of ['wandert', 'rollt']) {
    const r = await p.evaluate(async ({ sel, art }) => {
      const warte = ms => new Promise(r => setTimeout(r, ms)), t = document.querySelector(sel), b = t.getBoundingClientRect();
      const x = b.left + b.width / 2, y = b.top + b.height / 2;
      const ev = (typ, dx) => t.dispatchEvent(new PointerEvent(typ, { pointerId: 4101, pointerType: 'touch', isPrimary: true, clientX: x + dx, clientY: y,
        button: 0, buttons: typ === 'pointerup' ? 0 : 1, bubbles: true, cancelable: true, composed: true }));
      ev('pointerdown', 0);
      for (let i = 1; i <= 8; i++) { await warte(30); if (art === 'wandert') ev('pointermove', i * 4);
        else if (i === 3) { const f = t.closest('dialog')?.querySelector('.dlg-body') || document.querySelector('#app > .rolle') || document.scrollingElement;
          f.dispatchEvent(new Event('scroll')); } }
      await warte(700);
      const o = !!document.querySelector('.ad-expansiontooltip');
      ev('pointerup', art === 'wandert' ? 32 : 0);
      return o;
    }, { sel, art });
    if (r) E(`L-7 ${art === 'wandert' ? 'der Finger wandert 32 px' : 'der Inhalt rollt'} beim Drücken, trotzdem zeigt sich die Sprechblase (R-3.5)`);
    await p.evaluate(() => document.querySelector('.ad-expansiontooltip')?.remove());
  }
  // L-1 bis L-4: langes Drücken zeigt den ganzen Titel darunter
  const zeige = async () => { await titelLang(p, sel); return offen(); };
  if (!await zeige()) { E(`L-1 langes Drücken auf den gekürzten Titel ‚${info.text}‘ zeigt keine Sprechblase (oder sie bleibt nach dem Loslassen nicht stehen)`); return { gekuerzt: true, errors }; }
  const m = await p.evaluate(sel => {
    const t = document.querySelector(sel), b = document.querySelector('.ad-expansiontooltip'), r = b.getBoundingClientRect(), tr = t.getBoundingClientRect();
    const kopf = t.closest('.dlg-head') || t.closest('#bar, .ad-navigationbar');
    const knoepfe = [...kopf.querySelectorAll('button')].map(k => k.getBoundingClientRect()).filter(k => k.width && k.height);
    const ueber = knoepfe.some(k => k.left < r.right - 1 && k.right > r.left + 1 && k.top < r.bottom - 1 && k.bottom > r.top + 1);
    const zeile = Math.max(tr.bottom, ...knoepfe.filter(k => k.top < tr.bottom && k.bottom > tr.top).map(k => k.bottom));
    const pfeil = r.left + parseFloat(b.style.getPropertyValue('--pfeil'));
    return { text: b.textContent, ganz: b.scrollWidth <= b.clientWidth + 1 && b.scrollHeight <= b.clientHeight + 1,
      drin: r.left >= -0.5 && r.top >= -0.5 && r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5, ueber,
      abstand: Math.round(r.top - zeile), pfeil: Math.round(Math.abs(pfeil - (tr.left + tr.width / 2))), rand: pfeil - r.left < 17 || r.right - pfeil < 17,
      schrift: getComputedStyle(b).fontSize === getComputedStyle(t).fontSize && getComputedStyle(b).fontWeight === getComputedStyle(t).fontWeight,
      zeilen: Math.round(r.height / parseFloat(getComputedStyle(b).lineHeight || 20)) };
  }, sel);
  if (m.text !== info.text) E(`L-1 die Sprechblase zeigt ‚${m.text}‘ statt des ganzen Titels ‚${info.text}‘`);
  if (!m.ganz) E('L-1 der Text der Sprechblase ist gekürzt bzw. abgeschnitten');
  if (!m.drin) E('L-1 die Sprechblase steht nicht ganz auf dem Bildschirm (R-4.5)');
  if (m.ueber) E('L-4 die Sprechblase überlappt eine Schaltfläche der Leiste');
  if (m.abstand < 0 || m.abstand > 16) E(`L-1 die Sprechblase steht nicht direkt unter der Kopfzeile (Abstand ${m.abstand} px)`);
  if (m.pfeil > 2 && !m.rand) E(`L-1 der Pfeil zeigt nicht zur Mitte des Titels (${m.pfeil} px daneben)`);
  if (!m.schrift) E('L-1 die Sprechblase hat nicht die Schrift des Titels');
  // L-8: ein Tipp daneben schließt nur die Sprechblase
  for (const k of daneben) {
    if (!await offen() && !await zeige()) { E(`L-8 Sprechblase lässt sich nicht wieder öffnen (vor ${k})`); break; }
    const vorher = await fenster(), wert = await p.evaluate(() => (d => d ? !!d() : null)(AD.presentation.stack.find(h => h.kind === 'sheet')?.dirty));
    await p.locator(k).click(); await wait(p, 400);
    if (await offen()) E(`L-8 Tipp auf ${k}: die Sprechblase bleibt offen`);
    const nachher = await fenster(), menue = await p.evaluate(() => !!document.querySelector('.menu, .pop'));
    if (nachher !== vorher) E(`L-8 Tipp auf ${k} schließt nicht nur die Sprechblase – ${vorher} Fenster vorher, ${nachher} nachher`);
    if (menue) E(`L-8 Tipp auf ${k} öffnet ein Menü bzw. eine Abfrage – er darf nur die Sprechblase schließen`);
    if (wert !== null && wert !== await p.evaluate(() => (d => d ? !!d() : null)(AD.presentation.stack.find(h => h.kind === 'sheet')?.dirty))) E(`L-8 Tipp auf ${k} ändert den Inhalt des Fensters`);
    await p.evaluate(() => document.querySelector('.menu, .pop') && document.querySelector('.layer')?.click()); await wait(p, 250);
  }
  // L-9: Rollen schließt sie
  if (rollen) {
    if (!await offen()) await zeige();
    await p.evaluate(s => { const f = document.querySelector(s); f.scrollTop += 40; }, rollen); await wait(p, 300);
    if (await offen()) E(`L-9 Rollen (${rollen}) schließt die Sprechblase nicht`);
    await p.evaluate(s => { const f = document.querySelector(s); f.scrollTop = Math.max(0, f.scrollTop - 40); }, rollen); await wait(p, 300);
  }
  // L-10: Esc schließt sie, das Fenster bleibt
  if (esc) {
    if (!await offen()) await zeige();
    const vorher = await fenster();
    await p.keyboard.press('Escape'); await wait(p, 300);
    if (await offen()) E('L-10 Esc schließt die Sprechblase nicht (R-4.7)');
    if (await fenster() !== vorher) E('L-10 Esc schließt mit der Sprechblase auch das Fenster');
  }
  await p.evaluate(() => document.querySelector('.ad-expansiontooltip')?.remove());
  return { gekuerzt: true, errors };
}

// Nachgebildete Berührung (Finger) für R-2.6 und R-3.6: wie Safari bleibt das Ziel aller Zeiger-Ereignisse das Element unter dem Aufsetzen
// (implizite Zeigerbindung), der Klick nach dem Loslassen geht an dieses Element. schritte: [art, wert …] – ['warte', ms], ['zu', dx, dy]
// (Finger an die Stelle relativ zum Aufsetzpunkt), ['zuEl', sel] (Finger auf die Mitte eines anderen Elements), ['taste', key], ['rolle', sel, px],
// ['merke', name] (Zustand festhalten: Großanzeige, Klassen der Elemente), ['abbruch'] (pointercancel, danach kein Loslassen – seit 4.48.2,
// APD-107/S-6), ['klickNach', ms] (der Klick kommt erst ms nach dem Loslassen als eigene Aufgabe wie in Safari – Vermutung aus der Messung P-88/1:
// die Sperre ‚Wischen tippt nie an‘ endet mit setTimeout 0 und hielt den Klick am Gerät nicht auf, APD-107/S-1). Am Ende pointerup (ohne ['ab', false]
// nicht) und – wie der Browser – ein Klick auf das Element (ausser ['ohneKlick']). Zurück: festgehaltene Zustände und die Schaltflächen, deren Klick bis zum Dokument kam.
// Seit 4.50.0 (APD-108/W-A, belegt mit der Messung APD-106): der Klick kommt wie in Safari immer als eigene Aufgabe KLICK_NACH ms nach dem
// Loslassen (safari.mjs), nicht mehr synchron; ['klickNach', ms] setzt eine andere Zeit. fangen: false lässt den Klick weiter (z. B. Titel, R-2.7).
export function finger(p, sel, schritte = [], { pointerType = 'touch', fangen = true } = {}) {
  return p.evaluate(async ({ sel, schritte, pointerType, fangen, KLICK_NACH }) => {
    const warte = ms => new Promise(r => setTimeout(r, ms));
    const el = document.querySelector(sel); if (!el) return { fehlt: sel };
    const mitte = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    const [x0, y0] = mitte(el); let x = x0, y = y0;
    const ev = typ => el.dispatchEvent(new PointerEvent(typ, { pointerId: 4104, pointerType, isPrimary: true, clientX: x, clientY: y,
      button: 0, buttons: typ === 'pointerup' ? 0 : 1, bubbles: true, cancelable: true, composed: true }));
    const klicks = [], hoer = e => klicks.push(e.target.closest?.('button, [data-day], tr, .side-row')?.id || e.target.closest?.('[aria-label]')?.getAttribute('aria-label') || e.target.tagName);
    // Klicks, die bis zum Dokument kommen (nach den Hörern von ui.js am Fenster), festhalten – und nicht weitergeben (keine Menüs, Fenster)
    const fang = e => { hoer(e); if (fangen) { e.preventDefault(); e.stopImmediatePropagation(); } };
    document.addEventListener('click', fang, true);
    const stand = () => { const g = document.querySelector('.ad-largecontentviewer'), r = g?.getBoundingClientRect(), vv = window.visualViewport;
      return { gross: g ? { text: g.textContent.trim(), svg: !!g.querySelector('svg'), hidden: g.getAttribute('aria-hidden'),
        mitteX: Math.round(r.left + r.width / 2 - innerWidth / 2), mitteY: Math.round(r.top + r.height / 2 - (vv ? vv.offsetTop + vv.height / 2 : innerHeight / 2)),
        drin: r.left >= -0.5 && r.top >= -0.5 && r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5, schrift: parseFloat(getComputedStyle(g).fontSize),
        icon: Math.round(g.querySelector('svg')?.getBoundingClientRect().width || 0) } : null,
        current: AD.largecontentviewer.current?.id ?? null,   // seit 5.20.0 (APD-136/Y-43)
        highlighted: el.classList.contains('highlighted'), lifted: el.classList.contains('lifted'), opacity: +getComputedStyle(el).opacity,
        hg: getComputedStyle(el.matches('tr') ? el.firstElementChild : el).backgroundColor, transform: getComputedStyle(el).transform,
        frage: !!document.querySelector('.pop, .menu'), uebergang: getComputedStyle(el).transitionDuration, ms: Math.round(performance.now() - t0),
        // seit 4.48.1 (APD-106): Antipp-Markierung, Textauswahl, Callout des Elements und die schwebende Ebene beim Anheben in der Kapsel
        tap: getComputedStyle(el).webkitTapHighlightColor, auswahl: getComputedStyle(el).webkitUserSelect || getComputedStyle(el).userSelect,
        callout: getComputedStyle(el).webkitTouchCallout, gewaehlt: String(getSelection() || '').length, liftLayer: liftLayerStand(),
        // seit 4.48.2 (APD-107/S-10): Schatten und ob das Element zuoberst liegt – an den vier Rändern (2 px innen) trifft das Antippen es selbst,
        // also schneidet weder Kapsel noch Leiste es ab und kein Nachbar liegt darüber
        schatten: getComputedStyle(el).boxShadow, oben: (() => { const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
          return [[r.left + 2, cy], [r.right - 2, cy], [cx, r.top + 2], [cx, r.bottom - 2]].every(([px, py]) => el.contains(document.elementFromPoint(px, py))); })() }; };
    const liftLayerStand = () => { const s = document.querySelector('.lift-layer:not(.gone)'); if (!s) return null;
      const c = getComputedStyle(s), r = s.getBoundingClientRect(), [ex, ey] = mitte(el);
      return { schatten: c.boxShadow, transform: c.transform, hg: c.backgroundColor, zeiger: c.pointerEvents, hidden: s.getAttribute('aria-hidden'),
        dx: Math.round(r.left + r.width / 2 - ex), dy: Math.round(r.top + r.height / 2 - ey), text: s.textContent,
        drin: r.left >= -0.5 && r.top >= -0.5 && r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5,
        // seit 4.48.2 (APD-107/S-7): der Kreis hängt im offenen Fenster und ist an seiner Mitte das oberste Element (kurz antippbar gemacht)
        imFenster: s.closest('dialog') === el.closest('dialog'), oben: (() => { s.style.pointerEvents = 'auto';
          const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); s.style.pointerEvents = ''; return s.contains(t); })() }; };
    const gemerkt = {};
    let ab = true, klick = true, klickNach = KLICK_NACH;
    const t0 = performance.now();
    ev('pointerdown');
    for (const [art, a, b] of schritte) {
      if (art === 'warte') await warte(a);
      else if (art === 'zu') { x = x0 + a; y = y0 + (b || 0); ev('pointermove'); }
      else if (art === 'zuEl') { [x, y] = mitte(document.querySelector(a)); ev('pointermove'); }
      else if (art === 'taste') document.dispatchEvent(new KeyboardEvent('keydown', { key: a, bubbles: true, cancelable: true }));
      else if (art === 'rolle') { const f = document.querySelector(a) || document.scrollingElement; f.scrollTop += b; f.dispatchEvent(new Event('scroll')); await warte(30); }
      else if (art === 'merke') gemerkt[a] = stand();
      else if (art === 'ohneAb') ab = false;
      else if (art === 'abbruch') { ev('pointercancel'); ab = false; }
      else if (art === 'klickNach') klickNach = a;
      else if (art === 'ohneKlick') klick = false;
    }
    if (ab) { ev('pointerup'); if (klickNach) await warte(klickNach); if (klick && el.isConnected) el.click(); }
    await warte(20);
    gemerkt.ende = stand();
    await warte(450);
    gemerkt.danach = stand();
    document.removeEventListener('click', fang, true);
    return { gemerkt, klicks };
  }, { sel, schritte, pointerType, fangen, KLICK_NACH });
}

// R-2.6 (seit 4.48.0, APD-104, Testfall-Liste notes/APD-104 Testfall-Liste.md L-1 bis L-9): Großanzeige für Leisten-Schaltflächen. knoepfe: zwei
// benachbarte Schaltflächen derselben Leiste [a, b] (gleiten von a nach b); daneben: eine Stelle ohne Schaltfläche (Titel), zu der der Finger gleitet;
// ax: die Seite steht auf einer Textgröße ab AX1 (sonst prüft die Funktion nur L-1 und L-2: nichts davon). Gibt Fehler zurück.
export async function checkGrossanzeige(p, { knoepfe, daneben = null, ax = true, where = '' } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-2.6 ${t}`);
  const [a, b] = knoepfe;
  const name = s => p.evaluate(s => { const k = document.querySelector(s); return (k?.getAttribute('aria-label') || k?.textContent || '').trim(); }, s);
  const na = await name(a), nb = b ? await name(b) : '';
  const zu = async () => { await p.evaluate(() => { document.querySelector('.ad-largecontentviewer')?.remove(); }); await wait(p, 100); };
  if (!ax) {
    // L-1, L-2: unter AX1 – langes Drücken zeigt nichts und wirkt wie Antippen
    let r = await finger(p, a, [['warte', 750], ['merke', 'lang']]);
    if (r.gemerkt.lang.gross) E(`L-1 unter AX1 zeigt langes Drücken auf ${na} die Großanzeige`);
    if (!r.klicks.includes(await p.evaluate(s => document.querySelector(s).id || document.querySelector(s).getAttribute('aria-label'), a))) E(`L-1 unter AX1 löst langes Drücken auf ${na} die Schaltfläche nicht aus (wie Antippen)`);
    r = await finger(p, a, [['warte', 80]]);
    if (r.klicks.length !== 1) E(`L-2 Antippen von ${na} löst ${r.klicks.length}-mal aus`);
    await zu();
    return errors;
  }
  const id = s => p.evaluate(s => { const k = document.querySelector(s); return k.id || k.getAttribute('aria-label'); }, s);
  const ia = await id(a), ib = b ? await id(b) : null;
  // L-3: Antippen löst aus, keine Anzeige
  let r = await finger(p, a, [['warte', 80], ['merke', 'tipp']]);
  if (r.gemerkt.tipp.gross || r.gemerkt.ende.gross) E(`L-3 Antippen von ${na} zeigt die Großanzeige`);
  if (r.klicks.length !== 1 || r.klicks[0] !== ia) E(`L-3 Antippen von ${na} löst nicht genau einmal aus (${r.klicks.join(', ') || 'gar nicht'})`);
  // L-4, L-5: 0,3 s noch nichts, 0,6 s Anzeige mit Icon und Namen in der Mitte, ganz auf dem Bildschirm, mit der Textgröße; L-8 Loslassen löst aus
  r = await finger(p, a, [['warte', 300], ['merke', 'kurz'], ['warte', 400], ['merke', 'lang']]);
  if (r.gemerkt.kurz.gross) E(`L-4 nach 0,3 s zeigt ${na} schon die Großanzeige`);
  const g = r.gemerkt.lang.gross;
  if (!g) E(`L-5 0,6 s Halten auf ${na} zeigt keine Großanzeige`);
  else {
    if (g.text !== na) E(`L-5 die Großanzeige zeigt ‚${g.text}‘ statt ‚${na}‘`);
    if (!g.svg || g.icon < 50) E(`L-5 die Großanzeige zeigt kein großes Icon (${g.icon} px)`);
    if (Math.abs(g.mitteX) > 2 || Math.abs(g.mitteY) > 2) E(`L-5 die Großanzeige steht nicht in der Mitte (${g.mitteX}/${g.mitteY} px daneben)`);
    if (!g.drin) E('L-5 die Großanzeige steht nicht ganz auf dem Bildschirm');
    if (g.hidden !== 'true') E('L-5 die Großanzeige ist nicht nur zu sehen (aria-hidden fehlt) – VoiceOver nennt die Schaltfläche selbst (R-1.8)');
    if (g.schrift < 27.5) E(`L-5 die Schrift der Großanzeige ist kleiner als AX1 (${g.schrift} px)`);
  }
  if (r.gemerkt.ende.gross) E('L-8 nach dem Loslassen bleibt die Großanzeige offen');
  if (g && (r.klicks.length !== 1 || r.klicks[0] !== ia)) E(`L-8 Loslassen über ${na} löst nicht genau einmal aus (${r.klicks.join(', ') || 'gar nicht'})`);
  // L-6: vor 0,6 s mehr als 10 px bewegt – keine Anzeige, nichts ausgelöst
  r = await finger(p, a, [['warte', 200], ['zu', 14, 0], ['warte', 600], ['merke', 'weg']]);
  if (r.gemerkt.weg.gross) E(`L-6 der Finger wanderte vor 0,6 s 14 px, trotzdem zeigt ${na} die Großanzeige`);
  if (r.klicks.length) E(`L-6 der Finger wanderte 14 px, trotzdem löst ${na} aus`);
  // L-7: gleiten zum Nachbarknopf – die Anzeige wechselt; Loslassen dort löst ihn aus (L-8)
  if (b) {
    r = await finger(p, a, [['warte', 700], ['zuEl', b], ['warte', 50], ['merke', 'nachbar']]);
    if (r.gemerkt.nachbar.gross?.text !== nb) E(`L-7 gleiten von ${na} zu ${nb}: die Anzeige zeigt ‚${r.gemerkt.nachbar.gross?.text ?? 'nichts'}‘`);
    if (r.klicks.length !== 1 || r.klicks[0] !== ib) E(`L-8 Loslassen über ${nb} nach dem Gleiten löst nicht genau ${nb} aus (${r.klicks.join(', ') || 'nichts'})`);
  }
  // daneben loslassen: schließt nur
  if (daneben) {
    r = await finger(p, a, [['warte', 700], ['zuEl', daneben], ['warte', 50], ['merke', 'daneben']]);
    if (!r.gemerkt.daneben.gross) E(`L-7 nach dem Gleiten auf ${daneben} ist die Großanzeige weg (sie zeigt die letzte Schaltfläche weiter)`);
    if (r.gemerkt.ende.gross) E('L-9 Loslassen daneben schließt die Großanzeige nicht');
    if (r.klicks.length) E(`L-9 Loslassen neben den Schaltflächen löst ${r.klicks.join(', ')} aus`);
  }
  // Esc schließt ohne Auslösen
  r = await finger(p, a, [['warte', 700], ['taste', 'Escape'], ['merke', 'esc']]);
  if (r.gemerkt.esc.gross) E('Esc schließt die Großanzeige nicht');
  if (r.klicks.length) E(`nach Esc löst das Loslassen ${r.klicks.join(', ')} aus`);
  await zu();
  return errors;
}

// R-3.6 (seit 4.48.0, APD-105, Testfall-Liste notes/APD-105 Testfall-Liste.md B-1 bis B-4): Rückmeldung beim Berühren. knopf: Schaltfläche in einer
// festen Leiste (sofort blass); zeile: Listen- oder Tabellenzeile in einem Rollbereich (nach 80 ms grau); rollen: deren Rollbereich (sel);
// gesperrt: gesperrte Schaltfläche (zeigt nichts); kapsel: Schaltfläche einer Kapsel (Rollbereich, nach 80 ms blass). Gibt Fehler zurück.
const durchsichtig = c => !c || /rgba\(0, 0, 0, 0\)|transparent/.test(c);
//
// Seit 4.48.2 (APD-107, Testfall-Liste notes/APD-107 Testfall-Liste.md S-1 bis S-13): eine Schaltfläche einer Leiste (LEISTE_SEL wie items der AD-Bean largecontentviewer) hebt
// sich als helle Fläche (--heben) mit Schatten auf das 1,3-Fache über seine Kapsel, zuoberst, das Icon bleibt kräftig (‚Bewegung reduzieren‘: ohne
// Wachsen), und senkt sich beim Loslassen in 0,2 s; andere Schaltflächen werden blass wie bisher (S-11). Wegziehen und 1 s liegen lassen, dann
// loslassen – wie Safari ohne pointercancel, mit Klick – löst nichts aus (S-1, S-2, S-4); danach löst Antippen genau einmal aus (S-5), nach einem
// Abbruch die Tastatur sofort (S-6).
const LEISTE_SEL = ':is(.ad-navigationbar, .bbar, .dlg-head, .side-head, #side .ad-searchfield, .ad-scrollview-buttons) button';
const skalaVon = t => { const m = /matrix\(([-\d.e]+)/.exec(t || ''); return m ? +m[1] : 1; };
export async function checkBeruehren(p, { knopf = null, zeile = null, rollen = null, gesperrt = null, kapsel = null, where = '' } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-3.6 ${t}`), E15 = t => errors.push(`${where ? where + ': ' : ''}R-1.15 ${t}`);   // Textauswahl seit 4.68.1 R-1.15
  const farbe = v => p.evaluate(v => { const d = document.createElement('div'); d.style.backgroundColor = `var(${v})`; document.body.append(d);
    const c = getComputedStyle(d).backgroundColor; d.remove(); return c; }, v);
  const grau = await farbe('--beruehrt'), hell = await farbe('--heben');
  const ruhig = await p.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (knopf) {
    // Seit 4.67.2 (P-118/F-1, R-3.6 Variante B): jede Schaltfläche hebt sich – 1,3-fach, höchstens 24 px breiter (Faktor aus der Breite)
    const leiste = true, breite = await p.evaluate(s => document.querySelector(s)?.offsetWidth || 44, knopf), soll = Math.min(1.3, (breite + 24) / breite);
    // B-1 sofort Rückmeldung: Leisten-Schaltfläche hebt sich (S-10, S-12), sonst blass (35 %); B-2 Loslassen blendet aus (S-13: 0,2 s), löst genau einmal aus
    // im Rollbereich (Inhalt der Seite) erst nach 80 ms (R-3.6) – dann gilt der Stand nach 100 ms als ‚sofort‘
    const imRoll = await p.evaluate(s => { for (let e = document.querySelector(s)?.parentElement; e; e = e.parentElement) if (/auto|scroll/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight) return true; return false; }, knopf);
    const r = await finger(p, knopf, [['warte', 15], ['merke', 'sofort'], ['warte', 90], ['merke', 'frueh'], ['warte', 400], ['merke', 'gehoben']]);
    const s = imRoll && !r.gemerkt.sofort.highlighted ? r.gemerkt.frueh : r.gemerkt.sofort, g = r.gemerkt.gehoben;
    if (!s.highlighted) E(`B-1 ${knopf} zeigt beim Berühren nicht ${imRoll ? 'nach 80 ms' : 'sofort'} eine Rückmeldung`);
    else if (leiste) {
      if (s.opacity !== 1 || g.opacity !== 1) E(`P-118/F-1 ${knopf}: die Schaltfläche wird blass (Deckkraft ${Math.min(s.opacity, g.opacity)}) – sie hebt sich hell, Icon und Text bleiben kräftig`);
      if (s.hg !== hell) E(`APD-107/S-10 ${knopf}: keine helle Fläche beim Berühren (${s.hg} statt ${hell})`);
      if (!g.schatten || g.schatten === 'none') E(`APD-107/S-10 ${knopf}: die Fläche wirft keinen Schatten`);
      if (!ruhig && Math.abs(skalaVon(g.transform) - soll) > 0.02) E(`P-118/F-1 ${knopf}: die Schaltfläche wächst nicht auf das ${soll.toFixed(2).replace('.', ',')}-Fache (${breite} px breit, ${g.transform})`);
      if (ruhig && g.transform !== 'none') E(`APD-107/S-12 ${knopf}: ‚Bewegung reduzieren‘ – Fläche und Schatten ohne Wachsen, trotzdem ${g.transform}`);
      if (!g.oben) E(`APD-107/S-10 ${knopf}: die Fläche liegt nicht zuoberst (von Kapsel, Leiste oder Nachbar abgeschnitten)`);
    } else if (Math.abs(s.opacity - 0.35) > 0.02) E(`B-1 ${knopf} wird beim Berühren nicht sofort blass (Deckkraft ${s.opacity})`);
    if (r.gemerkt.ende.highlighted) E(`B-2 ${knopf} bleibt nach dem Loslassen ${leiste ? 'angehoben' : 'blass'}`);
    if (!(leiste ? /0\.2s/ : /0\.15s/).test(r.gemerkt.ende.uebergang)) E(`${leiste ? 'APD-107/S-13' : 'B-2'} ${knopf} blendet nicht in ${leiste ? '0,2' : '0,15'} s aus (Übergang ${r.gemerkt.ende.uebergang})`);
    if (r.gemerkt.danach.opacity !== 1) E(`B-2 ${knopf} ist 0,45 s nach dem Loslassen noch blass (${r.gemerkt.danach.opacity})`);
    if (leiste && (r.gemerkt.danach.transform !== 'none' || r.gemerkt.danach.highlighted)) E(`APD-107/S-13 ${knopf}: 0,45 s nach dem Loslassen noch angehoben (${r.gemerkt.danach.transform})`);
    if (r.klicks.length !== 1) E(`B-2 Loslassen auf ${knopf} löst ${r.klicks.length}-mal aus`);
    if (!durchsichtig(s.tap)) E(`APD-106/H-1 ${knopf}: Safaris Antipp-Markierung ist an (${s.tap}) – das Grau beim Berühren (APD-106)`);
    // B-4 nach dem Berühren 20 px wegziehen: Rückmeldung weg, nichts ausgelöst
    const w = await finger(p, knopf, [['warte', 40], ['zu', 20, 0], ['merke', 'weg']]);
    if (w.gemerkt.weg.highlighted) E(`B-4 ${knopf}: 20 px weggezogen, die Rückmeldung bleibt`);
    if (w.klicks.length) E(`B-4 ${knopf}: 20 px weggezogen, trotzdem ausgelöst`);
    // S-1 (S-2 Seitenleiste): wegziehen, 1 s liegen lassen, loslassen – Safari meldet kein pointercancel und schickt den Klick (Messung P-88/1)
    const l = await finger(p, knopf, [['warte', 40], ['zu', 20, 0], ['warte', 1000], ['merke', 'liegen'], ['klickNach', 30]]);
    if (l.gemerkt.liegen.highlighted) E(`APD-107/S-1 ${knopf}: 20 px weggezogen und 1 s liegen gelassen – die Rückmeldung bleibt`);
    if (l.klicks.length) E(`APD-107/S-1 ${knopf}: 20 px weggezogen, 1 s liegen gelassen, losgelassen – trotzdem ausgelöst (Safari ohne pointercancel)`);
    // S-5: danach kurz antippen – löst genau einmal aus (die Sperre gilt nur für das eine Loslassen)
    const t2 = await finger(p, knopf, [['warte', 60]]);
    if (t2.klicks.length !== 1) E(`APD-107/S-5 ${knopf}: nach dem abgebrochenen Berühren löst Antippen ${t2.klicks.length}-mal aus`);
    // S-6: nach einem Abbruch (pointercancel, kein Loslassen) löst die Tastatur (Leertaste) sofort aus
    await finger(p, knopf, [['warte', 40], ['zu', 20, 0], ['abbruch']]);
    const fokus = await p.evaluate(s => { const el = document.querySelector(s); window.__tk = 0;
      const h = e => { if (el.contains(e.target)) { window.__tk++; e.preventDefault(); e.stopImmediatePropagation(); } };
      document.addEventListener('click', h, true); window.__tkAus = () => document.removeEventListener('click', h, true);
      el.focus(); return document.activeElement === el; }, knopf);
    if (fokus) await p.keyboard.press('Space');
    await wait(p, 80);
    const tk = await p.evaluate(s => { window.__tkAus(); document.querySelector(s)?.blur(); return window.__tk; }, knopf);
    if (fokus && tk !== 1) E(`APD-107/S-6 ${knopf}: nach dem abgebrochenen Berühren löst die Leertaste ${tk}-mal aus`);
  }
  if (zeile) {
    // B-3 in einem Rollbereich: nach 30 ms noch nichts, nach 80 ms grau
    const r = await finger(p, zeile, [['warte', 30], ['merke', 'frueh'], ['warte', 90], ['merke', 'spaeter']]);
    if (r.gemerkt.frueh.highlighted && r.gemerkt.frueh.ms < 75) E(`B-3 ${zeile} wird schon nach ${r.gemerkt.frueh.ms} ms grau – im Rollbereich erst nach 80 ms`);
    if (!r.gemerkt.spaeter.highlighted || r.gemerkt.spaeter.hg !== grau) E(`B-3 ${zeile} wird nach 120 ms nicht grau (${r.gemerkt.spaeter.hg} statt ${grau})`);
    if (r.gemerkt.spaeter.opacity !== 1) E(`B-3 ${zeile} wird blass statt grau (Deckkraft ${r.gemerkt.spaeter.opacity})`);
    // APD-106/H-1, APD-106/H-2 (seit 4.48.1, APD-106): keine Antipp-Markierung; langes Halten markiert keinen Text und zeigt keine Lupe (Safari-Modell: safari.mjs)
    if (!durchsichtig(r.gemerkt.spaeter.tap)) E(`APD-106/H-1 ${zeile}: Safaris Antipp-Markierung ist an (${r.gemerkt.spaeter.tap})`);
    if (r.gemerkt.spaeter.auswahl !== 'none') E15(`APD-106/H-2 ${zeile}: Text ist beim Halten wählbar (user-select ${r.gemerkt.spaeter.auswahl}) – Safari markiert ihn und zeigt die Lupe`);
    if (r.gemerkt.spaeter.callout !== undefined && r.gemerkt.spaeter.callout !== 'none') E15(`APD-106/H-2 ${zeile}: -webkit-touch-callout ${r.gemerkt.spaeter.callout}`);
    const s = await safariHalten(p, zeile);   // Safari-Modell: Grau und Markierung, die nur das Gerät zeichnet
    if (s.grau) E(`APD-106/H-2 ${zeile}: Safari würde beim Halten grau markieren`);
    if (s.markiert) E15(`APD-106/H-2 ${zeile}: Safari würde beim Halten Text markieren und die Lupe zeigen`);
    if (r.gemerkt.ende.highlighted) E(`B-2 ${zeile} bleibt nach dem Loslassen grau`);
    if (r.klicks.length !== 1) E(`B-2 Loslassen auf ${zeile} löst ${r.klicks.length}-mal aus`);
    const w = await finger(p, zeile, [['warte', 120], ['zu', 0, 20], ['merke', 'weg']]);
    if (w.gemerkt.weg.highlighted) E(`B-4 ${zeile}: 20 px weggezogen, die Zeile bleibt grau`);
    if (w.klicks.length) E(`B-4 ${zeile}: 20 px weggezogen, trotzdem ausgelöst`);
    // S-4: wegziehen, 1 s liegen lassen, loslassen (Safari ohne pointercancel, mit Klick) – kein Fenster des Tages
    const l = await finger(p, zeile, [['warte', 120], ['zu', 0, 20], ['warte', 1000], ['merke', 'liegen'], ['klickNach', 30]]);
    if (l.klicks.length) E(`APD-107/S-4 ${zeile}: 20 px weggezogen, 1 s liegen gelassen, losgelassen – trotzdem ausgelöst`);
    if (rollen) {   // Rollen hebt es auf, ohne auszulösen
      const s = await finger(p, zeile, [['warte', 120], ['rolle', rollen, 30], ['merke', 'rollt']]);
      if (s.gemerkt.rollt.highlighted) E(`B-4 ${zeile}: der Bereich rollt, die Zeile bleibt grau`);
      if (s.klicks.length) E(`B-4 ${zeile}: der Bereich rollte, trotzdem ausgelöst`);
      await p.evaluate(sel => { const f = document.querySelector(sel); if (f) f.scrollTop = Math.max(0, f.scrollTop - 30); }, rollen); await wait(p, 100);
    }
  }
  if (kapsel) {
    const r = await finger(p, kapsel, [['warte', 30], ['merke', 'frueh'], ['warte', 90], ['merke', 'spaeter'], ['ohneKlick']]);
    if (r.gemerkt.frueh.highlighted && r.gemerkt.frueh.ms < 75) E(`B-3 ${kapsel} (Kapsel) wird schon nach ${r.gemerkt.frueh.ms} ms blass`);
    if (!r.gemerkt.spaeter.highlighted || Math.abs(r.gemerkt.spaeter.opacity - 0.35) > 0.02) E(`B-3 ${kapsel} (Kapsel) wird nach 120 ms nicht blass`);
    if (r.gemerkt.spaeter.transform !== 'none' || !durchsichtig(hell) && r.gemerkt.spaeter.hg === hell) E(`APD-107/S-11 ${kapsel} (Kapsel, keine Leiste) hebt sich an statt blass zu werden (${r.gemerkt.spaeter.transform})`);
  }
  if (gesperrt) {
    const r = await finger(p, gesperrt, [['warte', 120], ['merke', 'g'], ['ohneKlick']]);
    if (r.gemerkt.g.highlighted) E(`gesperrte Schaltfläche ${gesperrt} zeigt beim Berühren eine Rückmeldung`);
  }
  return errors;
}

// R-3.5 Anheben (seit 4.48.0, APD-105/B-5, B-6, B-8): ein Eintrag mit eigener Aktion für langes Drücken (AD-Bean longpress) hebt sich ab 0,15 s an,
// senkt sich bei Abbruch wieder; nach 0,6 s die Frage, das Loslassen löst kein Antippen aus. sel: der Eintrag; frage: was langes Drücken zeigt;
// feld: Feld, das Antippen ändern würde (bleibt nach dem langen Drücken gleich).
// Seit 4.48.1 (APD-106 Variante C, Testfall-Liste notes/APD-106 Testfall-Liste.md APD-106/H-4 bis APD-106/H-6): entfernen – die Frage kommt erst nach 1 s
// (nach 0,9 s noch nicht); in der Kapsel hebt sich das Zeichen auf einem hellen Kreis mit Schatten als eigene Ebene (.lift-layer) über die Leiste.
export async function checkAnheben(p, { sel, frage = '.pop, .menu', feld = null, entfernen = false, where = '' } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-3.5 ${t}`), E15 = t => errors.push(`${where ? where + ': ' : ''}R-1.15 ${t}`);   // Textauswahl seit 4.68.1 R-1.15
  const skala = t => { const m = /matrix\(([-\d.e]+)/.exec(t || ''); return m ? +m[1] : 1; };
  const ruhig = await p.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  // B-5: nach 0,06 s noch nicht (gemessen, unter 0,14 s), ab 0,15 s angehoben (größer, Schatten); B-8: nach 0,3 s weggezogen – senkt sich, keine Frage
  let r = await finger(p, sel, [['warte', 60], ['merke', 'frueh'], ['warte', 390], ['merke', 'lifted'], ['zu', 24, 0], ['warte', 50], ['merke', 'weg'], ['warte', 500], ['merke', 'spaeter']]);
  if (r.gemerkt.frueh.lifted && r.gemerkt.frueh.ms < 140) E(`B-5 ${sel} hebt sich schon nach ${r.gemerkt.frueh.ms} ms an – erst ab 0,15 s`);
  const inKapsel = await p.evaluate(sel => !!document.querySelector(sel)?.closest('.ad-segmentedcontrol'), sel);
  const h = r.gemerkt.lifted, form = inKapsel ? h.liftLayer?.transform : h.transform;
  if (!h.lifted) E(`B-5 ${sel} hebt sich nach 0,45 s Halten nicht an`);
  else if (inKapsel && !h.liftLayer) E(`APD-106/H-4 ${sel}: in der Kapsel hebt sich kein Kreis über die Leiste (.lift-layer fehlt) – ein Schatten am Emoji ist am Gerät nicht zu sehen`);
  else if (!ruhig && skala(form) < 1.02) E(`B-5 ${sel} wächst beim Anheben nicht (${form})`);
  else if (ruhig && form !== 'none') E(`B-5 ${sel}: ‚Bewegung reduzieren‘ – Anheben nur mit Schatten, trotzdem ${form}`);
  if (inKapsel && h.liftLayer) {
    const s = h.liftLayer;
    if (!s.schatten || s.schatten === 'none') E(`APD-106/H-4 ${sel}: der Kreis wirft keinen Schatten`);
    if (!/rgb\(255, 255, 255\)/.test(s.hg)) E(`APD-106/H-4 ${sel}: der Kreis ist nicht hell (${s.hg})`);
    if (Math.abs(s.dx) > 2 || Math.abs(s.dy) > 2) E(`APD-106/H-4 ${sel}: der Kreis steht nicht mittig über dem Smiley (${s.dx}/${s.dy} px)`);
    if (!s.drin) E(`APD-106/H-4 ${sel}: der Kreis ragt aus dem Fenster`);
    if (!s.imFenster) E(`APD-107/S-7 ${sel}: der Kreis hängt nicht im offenen Fenster – das modale Fenster liegt darüber`);
    if (!s.oben) E(`APD-107/S-7 ${sel}: der Kreis liegt nicht zuoberst (an seiner Mitte liegt etwas anderes darüber)`);
    if (s.zeiger !== 'none' || s.hidden !== 'true') E(`APD-106/H-4 ${sel}: der Kreis fängt Antippen ab oder ist für VoiceOver sichtbar`);
    if (!durchsichtig(h.tap)) E(`APD-106/H-6 ${sel}: Safaris Antipp-Markierung ist an (${h.tap})`);
    if (h.auswahl !== 'none') E15(`APD-106/H-6 ${sel}: Text der Smiley-Leiste ist beim Halten wählbar (user-select ${h.auswahl}) – Safari markiert das Fenster und zeigt die Lupe`);
  }
  if (r.gemerkt.weg.liftLayer) E(`B-8 ${sel}: nach dem Wegziehen bleibt der Kreis stehen`);
  if (r.gemerkt.weg.lifted) E(`B-8 ${sel}: nach dem Wegziehen bleibt der Eintrag angehoben`);
  if (r.gemerkt.spaeter.frage) E(`B-8 ${sel}: nach dem Wegziehen kommt trotzdem die Frage`);
  if (r.klicks.length) E(`B-8 ${sel}: nach dem Wegziehen ausgelöst (${r.klicks.join(', ')})`);
  // B-6: 0,6 s halten – die Frage kommt, der Eintrag senkt sich, Loslassen löst kein Antippen aus
  const wert = () => feld ? p.evaluate(f => document.querySelector(f)?.value, feld) : null, vorher = await wert();
  r = await finger(p, sel, entfernen ? [['warte', 900], ['merke', 'frueh'], ['warte', 250], ['merke', 'lang']] : [['warte', 750], ['merke', 'lang']], { fangen: false });
  if (entfernen && r.gemerkt.frueh.frage && r.gemerkt.frueh.ms < 980) E(`APD-106/H-5 ${sel}: die Frage kommt schon nach ${r.gemerkt.frueh.ms} ms – Entfernen erst nach 1 s`);
  if (!r.gemerkt.lang.frage) E(`B-6 ${sel}: ${entfernen ? '1,15' : '0,75'} s gehalten, keine Frage`);
  if (r.gemerkt.lang.lifted || r.gemerkt.lang.liftLayer) E(`B-6 ${sel}: mit der Frage bleibt der Eintrag angehoben`);
  if (r.gemerkt.lang.gewaehlt) E(`APD-106/H-6 ${sel}: mit der Frage ist Text markiert (${r.gemerkt.lang.gewaehlt} Zeichen)`);
  if (feld && await wert() !== vorher) E(`B-6 ${sel}: das Loslassen nach dem langen Drücken löst Antippen aus (${feld} geändert)`);
  await wait(p, 100);
  await p.evaluate(frage => { const f = document.querySelector(frage); if (!f) return;
    const k = [...f.querySelectorAll('.btns button, button')].at(-1); if (f.matches('.pop') && k) k.click(); else document.querySelector('.layer')?.click(); }, frage);
  await wait(p, 250);
  return errors;
}

// R-2.7 (seit 4.49.0, APD-62 / APD-38/T-43; Testfall-Liste notes/APD-62 Titel antippen Testfall-Liste und Wortlaut.md H-1 bis H-8): Titel antippen =
// nach oben. titel: der Titel (Kopfzeile, Seitenleiste oder Fenster-Kopfzeile); rolle: sein Rollbereich; still: Rollbereiche, die stehen bleiben
// (Seite hinter dem Fenster R-7.3, Inhalt neben der Seitenleiste); ruhig: ‚Bewegung reduzieren‘ gilt (H-7: sofort oben, kein Zwischenstand).
// H-1 bis H-3: gerollt, kurz antippen → sanft (mindestens ein Zwischenstand) ganz nach oben, Leisten stehen fest (R-2.1), still bleibt;
// H-4: schon oben → nichts rollt; H-5: langes Drücken → kein Rollen; H-6: ein Tipp in den Inhalt während des Rollens hält es an und löst nichts aus;
// H-8: während eines Seitenwechsels (Klasse nav-…) kein Rollen. Gibt die Fehler zurück (leer = in Ordnung).
// Seit 4.50.0 (APD-108, Testfall-Liste notes/APD-108 Testfall-Liste.md W-2 bis W-4, W-6, W-7): wischen – über den Titel 40 px waagrecht
// (nach links: keine Geste der Seite) bzw. 38 px weg und zurück auf 6 px, loslassen, der Klick kommt wie in Safari KLICK_NACH ms später: nichts
// rollt; gleich danach kurz antippen rollt nach oben (die Sperre gilt nur für den einen Klick).
export async function checkTitelOben(p, { titel, rolle: rsel, still = [], ruhig = false, wischen = true, where = '' } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-2.7 ${t}`);
  const lage = () => p.evaluate(({ rsel, still, titel }) => {
    const r = document.querySelector(rsel), kopf = document.querySelector(titel)?.closest('.ad-navigationbar, .side-head, .dlg-head, #bar');
    return { y: r ? Math.round(r.scrollTop) : null, max: r ? r.scrollHeight - r.clientHeight : 0, fenster: Math.round(scrollY),
      still: still.map(s => Math.round(document.querySelector(s)?.scrollTop ?? 0)), kopf: kopf ? Math.round(kopf.getBoundingClientRect().top) : null };
  }, { rsel, still, titel });
  // Rollstände in jedem Bild aufzeichnen (Zwischenstände = sanft), bis stop
  const mitschreiben = () => p.evaluate(rsel => { const r = document.querySelector(rsel); window.__titelOben = [];
    const f = () => { if (!window.__titelOben) return; window.__titelOben.push(Math.round(r.scrollTop)); requestAnimationFrame(f); }; f(); }, rsel);
  const stopp = () => p.evaluate(() => { const v = window.__titelOben || []; window.__titelOben = null; return v; });
  const setze = y => p.evaluate(([rsel, y]) => { const r = document.querySelector(rsel); r.scrollTo({ top: y === 'mitte' ? (r.scrollHeight - r.clientHeight) * 0.6 : y, behavior: 'instant' }); }, [rsel, y]);
  const tippe = async () => { const b = await p.locator(titel).first().boundingBox(); await p.mouse.click(b.x + Math.min(b.width / 2, 40), b.y + b.height / 2); };
  const v0 = await lage();
  if (v0.y === null) { E(`Rollbereich ${rsel} fehlt`); return errors; }
  if (v0.max < 200) { E(`Rollbereich ${rsel} ist zu kurz für die Prüfung (${v0.max} px Rollweg)`); return errors; }
  // H-1 bis H-3, H-7
  await setze('mitte'); await ruhe(p);
  const vor = await lage();
  await mitschreiben(); await tippe();
  const m = await warteBis(p, rsel => document.querySelector(rsel).scrollTop <= 0, { arg: rsel, was: 'Rollbereich ganz oben', max: 10000 });
  await wait(p, 150);
  const spur = await stopp(), nach = await lage();
  if (m || nach.y !== 0) E(`H-1 Titel antippen: der Bereich steht nicht ganz oben (${nach.y} px statt 0, vorher ${vor.y} px)`);
  const zwischen = spur.filter(y => y > 0 && y < vor.y).length;
  if (!ruhig && nach.y === 0 && !zwischen) E('H-1 der Bereich springt nach oben statt sanft zu rollen');
  if (ruhig && zwischen) E(`H-7 ‚Bewegung reduzieren‘: ${zwischen} Zwischenstände – soll sofort oben stehen`);
  if (nach.kopf !== vor.kopf) E(`H-1 die Leiste bewegt sich (${vor.kopf} → ${nach.kopf} px, R-2.1)`);
  if (nach.fenster !== 0) E(`H-1 das Fenster der Seite rollt (${nach.fenster} px, R-2.1)`);
  if (JSON.stringify(nach.still) !== JSON.stringify(vor.still)) E(`H-2/H-3 ein anderer Bereich rollt mit (${still.join(', ')}: ${vor.still} → ${nach.still})`);
  // APD-108/W-2 bis W-4, W-6 und W-7: Wischen über den Titel rollt nicht, Antippen gleich danach schon
  if (wischen) for (const [nr, wege] of [['W-2', [[-12, 0], [-26, 0], [-40, 0]]], ['W-6', [[-20, 0], [-38, 0], [-20, 0], [-6, 0]]]]) {
    await setze('mitte'); await ruhe(p);
    const y0 = (await lage()).y;
    const k = await wischKlick(p, titel, wege, { tipp: nr === 'W-6', rolle: rsel });
    if (k.fehlt) { E(`APD-108/${nr} Vorbereitung: ${k.fehlt} fehlt`); break; }
    if (k.yWisch !== y0) E(`APD-108/${nr} ${nr === 'W-2' ? '40 px über den Titel gewischt' : '38 px weg und zurück auf 6 px'}, losgelassen: der Bereich rollt (${y0} → ${k.yWisch} px) – Wischen tippt nie an`);
    if (nr === 'W-6') {
      const m7 = await warteBis(p, rsel => document.querySelector(rsel).scrollTop <= 0, { arg: rsel, was: 'Rollbereich ganz oben', max: 5000 });
      if (m7) E(`APD-108/W-7 gleich nach dem Wischen kurz angetippt: der Bereich rollt nicht nach oben (${(await lage()).y} px)`);
    }
  }
  // H-4: schon oben – nichts rollt
  await setze(0); await wait(p, 100);
  await mitschreiben(); await tippe(); await wait(p, 400);
  if ((await stopp()).some(y => y !== 0)) E('H-4 schon oben: Titel antippen bewegt den Bereich');
  // H-5: langes Drücken – kein Rollen
  await setze('mitte'); await wait(p, 100);
  const y5 = (await lage()).y;
  await titelLang(p, titel); await wait(p, 300);
  if ((await lage()).y !== y5) E(`H-5 langes Drücken auf den Titel rollt (${y5} → ${(await lage()).y} px)`);
  await p.evaluate(() => document.querySelector('.ad-expansiontooltip')?.remove());
  // H-6: ein Tipp (pointerdown) in den Inhalt während des Rollens hält es an
  if (!ruhig) {
    await setze(v0.max); await wait(p, 100);
    await tippe(); await wait(p, 120);
    const halt = await p.evaluate(rsel => { const r = document.querySelector(rsel), b = r.getBoundingClientRect();
      r.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 4207, pointerType: 'touch', isPrimary: true, clientX: b.left + 20, clientY: b.top + b.height / 2, bubbles: true, cancelable: true, composed: true }));
      r.dispatchEvent(new PointerEvent('pointerup', { pointerId: 4207, pointerType: 'touch', isPrimary: true, bubbles: true, composed: true }));
      let klick = 0; const z = () => klick++; r.addEventListener('click', z); r.firstElementChild?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, composed: true })); r.removeEventListener('click', z);
      return { y: Math.round(r.scrollTop), klick }; }, rsel);
    // ein schon angestoßenes Bild darf noch rollen (Chromium: gut 70 px), danach steht der Bereich
    await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    const y6a = (await lage()).y; await wait(p, 500); const y6 = (await lage()).y;
    if (halt.klick) E('H-6 der Tipp, der das Rollen anhält, löst zugleich einen Klick im Inhalt aus');
    if (halt.y <= 0 || halt.y >= v0.max - 1) E(`H-6 das Rollen ließ sich nicht mitten im Weg prüfen (Stand beim Tipp ${halt.y} px von ${v0.max})`);
    else if (y6 !== y6a || y6 === 0 || halt.y - y6 > 200) E(`H-6 ein Tipp während des Rollens hält es nicht an (beim Tipp ${halt.y} px, zwei Bilder später ${y6a} px, danach ${y6} px)`);
  }
  // H-8: während eines Seitenwechsels kein Rollen
  await setze('mitte'); await wait(p, 100);
  const y8 = (await lage()).y;
  await p.evaluate(() => document.documentElement.classList.add('nav-pruef'));
  await tippe(); await wait(p, 400);
  await p.evaluate(() => document.documentElement.classList.remove('nav-pruef'));
  if ((await lage()).y !== y8) E(`H-8 Titel antippen während eines Seitenwechsels rollt (${y8} → ${(await lage()).y} px)`);
  await setze(0); await wait(p, 100);
  return errors;
}

// APD-108 (seit 4.50.0): Wischen mit dem Finger über sel – wege: [[dx, dy], …] relativ zum Aufsetzen (je 16 ms), loslassen; der Klick kommt wie
// in Safari KLICK_NACH ms später an sel (safari.mjs). tipp: 40 ms danach noch einmal kurz antippen (Sperre nur für den einen Klick, W-7).
// Gezählt werden die Klicks, die sel selbst erreichen; halten: dort verhindern (ein Link öffnet nicht). rolle: Rollstand 60 ms nach dem
// Wischen (yWisch). Zurück { wisch, tipp, fenster (nach dem Wischen ist ein Fenster offen), yWisch }.
export function wischKlick(p, sel, wege, { tipp = false, halten = false, rolle = null } = {}) {
  return p.evaluate(async ({ sel, wege, tipp, halten, rolle, KLICK_NACH }) => {
    const warte = ms => new Promise(r => setTimeout(r, ms));
    const el = document.querySelector(sel); if (!el) return { fehlt: sel };
    const r = el.getBoundingClientRect(), x0 = r.left + Math.min(r.width / 2, 40), y0 = r.top + r.height / 2;
    let n = 0; const h = e => { n++; if (halten) e.preventDefault(); }; el.addEventListener('click', h);
    const ev = (typ, x, y) => el.dispatchEvent(new PointerEvent(typ, { pointerId: 4108, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y,
      button: 0, buttons: typ === 'pointerup' ? 0 : 1, bubbles: true, cancelable: true, composed: true }));
    const zug = async w => { ev('pointerdown', x0, y0); let x = x0, y = y0;
      for (const [dx, dy] of w) { await warte(16); x = x0 + dx; y = y0 + dy; ev('pointermove', x, y); }
      await warte(16); ev('pointerup', x, y); await warte(KLICK_NACH); if (el.isConnected) el.click(); };
    await zug(wege); await warte(60);
    const wisch = n, fenster = !!document.querySelector('dialog[open]'), yWisch = rolle ? Math.round(document.querySelector(rolle)?.scrollTop ?? -1) : null;
    if (tipp) { await warte(40); await zug([]); await warte(20); }
    el.removeEventListener('click', h);
    return { wisch, tipp: n - wisch, fenster, yWisch };
  }, { sel, wege, tipp, halten, rolle, KLICK_NACH });
}

// APD-108/W-1 (seit 4.50.0): Selbsttest des Safari-Modells ‚Klick nach dem Wischen‘ (safari.mjs, safariWischen) – 40 px waagrecht ohne Rollen,
// loslassen: der Klick kommt an das Element unter dem Aufsetzen, als eigene Aufgabe nach einem setTimeout 0 der Seite; senkrecht mit Rollen
// (pointercancel): kein Klick. Legt ein eigenes Element an und entfernt es wieder. Gibt die Fehler zurück (leer = in Ordnung).
export async function checkSafariWischKlick(p, { where = '' } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}APD-108/W-1 Safari-Modell ${t}`);
  for (const [name, schritte, soll] of [['ohne Rollen', [[14, 0, 16], [28, 0, 16], [40, 0, 16]], true], ['mit Rollen', [[0, 6, 16], [0, 14, 16], [0, 30, 16]], false]]) {
    await p.evaluate(() => {
      const t = document.createElement('span'); t.id = 'wisch-klick'; t.tabIndex = -1; t.textContent = 'Text';
      t.style.cssText = 'position:fixed;left:40px;top:200px;width:200px;height:60px;z-index:2147483647;background:#fff;display:block';
      document.body.append(t);
      const w = window.__wk = { klick: 0, nachTimeout: null, ziel: null, t: false };
      window.__wkUp = () => { w.t = false; setTimeout(() => { w.t = true; }); };
      window.__wkKlick = e => { if (e.target.id !== 'wisch-klick') return; w.klick++; w.nachTimeout = w.t; w.ziel = e.target.id; };
      addEventListener('pointerup', window.__wkUp, true); addEventListener('click', window.__wkKlick, true);
    });
    const r = await safariWischen(p, 140, 230, schritte);
    await wait(p, 40);
    const k = await p.evaluate(() => { removeEventListener('pointerup', window.__wkUp, true); removeEventListener('click', window.__wkKlick, true);
      document.getElementById('wisch-klick')?.remove(); return window.__wk; });
    if (soll && (!r.klick || k.klick !== 1)) E(`${name}: ${k.klick} Klicks am Element unter dem Aufsetzen – erwartet genau einer`);
    if (soll && k.klick && !k.nachTimeout) E(`${name}: der Klick kam vor dem setTimeout 0 der Seite – in Safari kommt er 1–4 ms nach pointerup, danach`);
    if (!soll && !r.abgebrochen) E(`${name}: Safari rollt nicht (kein pointercancel)`);
    if (!soll && k.klick) E(`${name}: nach dem Rollen (pointercancel) kam ein Klick`);
  }
  return errors;
}

// APD-109/C-1, C-2 (seit 4.49.1, Testfall-Liste notes/APD-109 Testfall-Liste.md): Selbsttest des Safari-Modells ‚Klick nur mit Hörer‘
// (safari.mjs, safariKlick). Ein echter Tipp auf einen Text ohne Hörer an ihm, darüber oder am document – nur am window – kommt nicht an
// (C-1); mit Hörer am document, an einem Element darüber, mit tabindex, mit cursor: pointer oder auf einer Schaltfläche kommt er an (C-2).
// Hört die App selbst am document (seit 4.49.1 R-2.7), ist dort jedes Element antippbar – wie am Gerät; der Selbsttest schaltet das document
// darum außer im Fall ‚document‘ ab (__safariKlick.docZaehlt). Legt eigene Elemente an und entfernt sie wieder. Gibt die Fehler zurück (leer = in Ordnung).
export async function checkSafariKlick(p, { where = '' } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}APD-109 Safari-Modell ${t}`);
  if (!await p.evaluate(() => !!window.__safariKlick)) { E('fehlt in der Seite (pruefe.mjs setzt safariKlick als Init-Skript)'); return errors; }
  const FAELLE = [['C-1 nur window', {}, false], ['C-2 document', { doc: true }, true], ['C-2 Element darüber', { oben: true }, true],
    ['C-2 tabindex', { tab: true }, true], ['C-2 cursor: pointer', { zeiger: true }, true], ['C-2 Schaltfläche', { knopf: true }, true]];
  for (const [name, f, soll] of FAELLE) {
    await p.evaluate(f => {
      const box = document.createElement('div'); box.id = 'safari-klick';
      box.style.cssText = 'position:fixed;left:40px;top:120px;width:200px;height:60px;z-index:2147483647;background:#fff';
      const t = document.createElement(f.knopf ? 'button' : 'span'); t.textContent = 'Text'; t.style.cssText = 'display:block;width:200px;height:60px';
      if (f.tab) t.tabIndex = -1; if (f.zeiger) t.style.cursor = 'pointer';
      box.append(t); document.body.append(box);
      window.__safariKlick.docZaehlt = !!f.doc;
      window.__klickKam = 0; window.__klickZaehler = () => { window.__klickKam++; };
      addEventListener('click', window.__klickZaehler, true);
      window.__klickDoc = () => {}; if (f.doc) document.addEventListener('click', window.__klickDoc);
      if (f.oben) box.addEventListener('mouseup', window.__klickDoc);
    }, f);
    await p.mouse.click(140, 150);
    const kam = await p.evaluate(() => { const k = window.__klickKam; window.__safariKlick.docZaehlt = true; removeEventListener('click', window.__klickZaehler, true);
      document.removeEventListener('click', window.__klickDoc); document.getElementById('safari-klick')?.remove(); return k; });
    if (!!kam !== soll) E(`${name}: Klick ${kam ? 'kam an' : 'kam nicht an'}, erwartet ${soll ? 'kommt an' : 'kommt nicht an'}`);
  }
  return errors;
}

// APD-40 Paket B und C (seit 4.52.0, Testfall-Liste notes/APD-40 Paket B.md B-5 und Paket C.md C-1 bis C-6): Abläufe, die bisher Sicht bzw. nur
// Abläufe der App waren (G-4, G-7, G-13). Allgemein für jede App – die App nennt ihre Menü-Schaltflächen, Erfassungsfenster und ihren Speicher.
const speicher = (p, key) => p.evaluate(k => localStorage.getItem(k), key);
const dlgOffen = p => p.evaluate(() => !!document.querySelector('dialog#dlg[open]'));
const dlgZu = p => p.evaluate(() => { const d = document.getElementById('dlg'); if (d?.open) d.close(); document.querySelectorAll('.pop, .menu').forEach(x => x.remove()); });

// R-4.11 Menüpunkt und Fenster heißen gleich (APD-40/B-5): jeden Menüpunkt (ohne Untermenü, nicht rot, nicht in ohne) antippen; öffnet er ein
// Fenster, ist der Fenstertitel der Text des Menüpunkts. menues: Selektoren der Menü-Schaltflächen; ohne: Texte von Punkten, die nichts öffnen sollen
// (Teilen, Herunterladen, Seitenwechsel).
export async function checkMenueFenster(p, { menues = ['#mainMore'], ohne = [], where = '' } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-4.11 ${t}`);
  try {
  const text = mi => mi.evaluate(e => { const c = e.cloneNode(true); c.querySelectorAll('.val, .tick').forEach(x => x.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); });
  for (const knopf of menues) {
    await p.click(knopf); await wait(p, 200);
    const n = await p.locator('.menu:not(.submenu) .mi').count();
    const namen = []; for (let i = 0; i < n; i++) namen.push(await text(p.locator('.menu:not(.submenu) .mi').nth(i)));
    await p.keyboard.press('Escape'); await wait(p, 200);
    for (let i = 0; i < n; i++) {
      if (ohne.some(o => namen[i].includes(o))) continue;
      await p.click(knopf); await wait(p, 200);
      const mi = p.locator('.menu:not(.submenu) .mi').nth(i);
      if (await mi.evaluate(e => e.classList.contains('red') || e.hasAttribute('aria-haspopup') || e.disabled)) { await p.keyboard.press('Escape'); await wait(p, 200); continue; }
      await mi.click(); await wait(p, 450); await navFertig(p);
      if (await dlgOffen(p)) {
        const titel = await p.evaluate(() => document.querySelector('dialog#dlg[open] .dlg-head h3')?.textContent.replace(/\s+/g, ' ').trim() || '');
        if (titel !== namen[i]) E(`Menüpunkt ‚${namen[i]}‘ (${knopf}) öffnet ein Fenster, das ‚${titel}‘ heißt`);
      }
      await dlgZu(p); if (await p.locator('.menu').count()) await p.keyboard.press('Escape'); await wait(p, 250);
    }
  }
  } catch (e) { E(`Ablauf bricht ab: ${e.message.split('\n')[0]}`); await dlgZu(p).catch(() => {}); }   // Meldungen davor bleiben
  return errors;
}

// R-5.10 Automatisch speichern (APD-40/C-1 bis C-4): open öffnet ein Erfassungsfenster, field ist ein Textfeld darin, key der Speicher der App
// (localStorage). Die Uhr der Seite wird vorgestellt (page.clock) – deshalb auf einer eigenen Seite aufrufen, vor dem Öffnen.
// ohne: Schlüssel, die beim Vergleich mit dem Stand beim Öffnen nicht zählen (Zeitstempel des Abgleichs, die kein Inhalt sind).
export async function checkAutoSpeichern(p, { open, field, key, ohne = [], where = '' } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-5.10 ${t}`);
  try {
  const marke = 'Zwischenspeicher' + Date.now().toString(36), schreibe = async () => { await p.locator(field).click(); await p.keyboard.type(' ' + marke); await wait(p, 150); };
  await p.clock.install();
  // C-1: nach 10 s gesichert, das Fenster bleibt offen
  const s0 = await speicher(p, key);
  await open(); await wait(p, 400); await navFertig(p); await schreibe();
  await p.clock.fastForward(10500); await wait(p, 100);
  if (!(await speicher(p, key) || '').includes(marke)) E('Eingabe nach 10 s nicht gesichert (Zwischenspeichern)');
  if (!await dlgOffen(p)) E('Fenster nach dem Zwischenspeichern zu');
  // C-2: x → ‚Änderungen verwerfen‘ stellt den Stand beim Öffnen wieder her
  await p.click('#dlgX'); await wait(p, 250);
  const verwerfen = p.locator('.pop button', { hasText: 'Änderungen verwerfen' });
  if (await verwerfen.count()) { await verwerfen.click(); await wait(p, 300); } else { E('x nach einer Änderung fragt nicht ‚Änderungen verwerfen‘'); await dlgZu(p); }
  const s1 = await speicher(p, key);
  if ((s1 || '').includes(marke)) E('nach ‚Änderungen verwerfen‘ ist der Speicher nicht wie beim Öffnen (Eingabe noch gesichert)');
  else { const ab = x => JSON.stringify(JSON.parse(x || 'null'), (k, v) => ohne.includes(k) || v === '' ? undefined : v);   // leerer Text = kein Text
    if (ab(s1) !== ab(s0)) E('nach ‚Änderungen verwerfen‘ ist der Speicher nicht wie beim Öffnen'); }
  // C-3: Zwischenspeichern, dann Häkchen – die Eingabe steht genau einmal im Speicher
  await open(); await wait(p, 400); await navFertig(p); await schreibe();
  await p.clock.fastForward(10500); await wait(p, 100);
  await p.click('#dlgOk'); await wait(p, 300);
  const s2 = await speicher(p, key) || '', mal = s2.split(marke).length - 1;
  if (mal !== 1) E(`nach Zwischenspeichern und Häkchen steht die Eingabe ${mal}-mal im Speicher statt einmal`);
  // C-4: ohne offenes Fenster speichert nichts mehr nach
  await p.clock.fastForward(60000); await wait(p, 100);
  if (await speicher(p, key) !== s2) E('der Zeitgeber speichert nach dem Schließen weiter');
  } catch (e) { E(`Ablauf bricht ab: ${e.message.split('\n')[0]}`); await dlgZu(p).catch(() => {}); }   // Meldungen davor bleiben
  return errors;
}

// R-4.12 Erst fragen, dann zerstören (APD-40/C-5, C-6): in jedem Zustand (zustaende: [{ name, open }]) jeden roten Menüpunkt der offenen
// Menüs (menues: Selektoren bzw. Funktionen, die ein Menü öffnen) und jede sichtbare Schaltfläche mit ‚löschen‘, ‚entfernen‘, ‚ersetzen‘,
// ‚zurücksetzen‘ oder ‚wiederherstellen‘ (Text bzw. aria-label, Entscheidung APD-40/C-F1) antippen: zuerst die Sprechblase mit roter Schaltfläche und
// ‚Abbrechen‘, der Speicher bleibt; ‚Abbrechen‘ lässt alles, wie es war (verglichen wird der ganze localStorage).
// Seit 4.71.0 (RLB-126, R-7.10, Wortlaut R-4.12 neu: ‚Ausgenommen ist das Löschen nach ‚Zuletzt gelöscht‘ (R-7.10): es lässt sich rückgängig machen und
// fragt nicht‘): trash – Name des Felds mit ‚Zuletzt gelöscht‘ in den Daten unter key (z. B. 'recentlyDeleted'). Kommt nach dem Antippen keine
// Sprechblase und liegt danach ein Eintrag mehr in diesem Feld, ist das kein Fehler (der Eintrag liegt jetzt dort); sonst die bisherigen Meldungen.
// Danach wird der ganze Speicher (alle Schlüssel) auf den Stand vorher gesetzt und die Seite neu geladen (bis sie ruht), damit die weiteren Aktionen auf
// denselben Daten laufen; geladen() bringt die App danach wieder in den Ausgangszustand (z. B. iPhone: ein Reiselogbuch öffnen; Standard: nichts). In
// zustaende wird der Zustand nach dem Neuladen neu geöffnet und die übrigen Schaltflächen werden neu markiert.
export async function checkErstFragen(p, { menues = [], zustaende = [], key, trash = null, geladen = null, where = '' } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-4.12 ${t}`);
  try {
  const alles = () => p.evaluate(() => JSON.stringify(Object.keys(localStorage).sort().map(k => [k, localStorage.getItem(k)])));
  const papierkorb = () => p.evaluate(([k, f]) => { try { const d = JSON.parse(localStorage.getItem(k)); return Array.isArray(d?.[f]) ? d[f].length : 0; } catch { return 0; } }, [key, trash]);
  // Speicher wie vorher, Seite neu laden und warten, bis sie ruht
  const zurueck = async s0 => {
    await p.evaluate(s => { localStorage.clear(); for (const [k, v] of JSON.parse(s)) localStorage.setItem(k, v); }, s0);
    await p.reload(); await wait(p, 300); await navFertig(p); await ruhe(p);
    if (geladen) { await geladen(); await navFertig(p); await ruhe(p); }
  };
  // Rückgabe true, wenn die Seite neu geladen wurde (Löschen nach ‚Zuletzt gelöscht‘)
  const frage = async (was, tippe) => {
    const s0 = await alles(), n0 = trash ? await papierkorb() : 0;
    await tippe(); await wait(p, 350);
    const pop = await p.evaluate(() => { const q = document.querySelector('.pop'); if (!q) return null;
      const b = [...q.querySelectorAll('button')]; return { rot: b.some(x => /danger/.test(x.className)), abbrechen: b.some(x => x.textContent.trim() === 'Abbrechen') }; });
    if (!pop) {
      if (trash && await papierkorb() > n0) { await dlgZu(p); await zurueck(s0); return true; }   // R-7.10: nach ‚Zuletzt gelöscht‘ – fragt nicht
      E(`‚${was}‘ ohne Sprechblase`); if (await alles() !== s0) E(`‚${was}‘ ändert den Speicher ohne Rückfrage`); await dlgZu(p); return false;
    }
    if (!pop.rot || !pop.abbrechen) E(`‚${was}‘: Sprechblase ohne rote Schaltfläche bzw. ohne ‚Abbrechen‘`);
    if (await alles() !== s0) E(`‚${was}‘ ändert den Speicher vor der Bestätigung`);
    await p.locator('.pop button', { hasText: 'Abbrechen' }).click(); await wait(p, 350);
    if (await alles() !== s0) E(`‚${was}‘: ‚Abbrechen‘ ändert den Speicher`);
    return false;
  };
  for (const m of menues) {
    const auf = typeof m === 'function' ? m : async () => { await p.click(m); await wait(p, 200); };
    await auf();
    const rote = await p.locator('.menu .mi.red').allTextContents();
    await p.keyboard.press('Escape'); await wait(p, 200); await dlgZu(p);
    for (let i = 0; i < rote.length; i++) await frage(rote[i].trim(), async () => { await auf(); await p.locator('.menu .mi.red').nth(i).click(); });
    await dlgZu(p); await wait(p, 200);
  }
  const zerst = /(löschen|entfernen|ersetzen|zurücksetzen|wiederherstellen)/i;
  for (const z of zustaende) {
    const markiere = async () => { await z.open(); await wait(p, 400); await navFertig(p);
      return p.evaluate(re => [...document.querySelectorAll('button')].filter(b => { const r = b.getBoundingClientRect(); return r.width && r.height && !b.closest('.pop, .menu')
        && new RegExp(re, 'i').test((b.getAttribute('aria-label') || '') + ' ' + b.textContent); }).map((b, i) => { b.dataset.erstFragen = i; return [i, (b.getAttribute('aria-label') || b.textContent).trim()]; }), zerst.source); };
    const ids = await markiere();
    for (const [i, name] of ids) if (await frage(`${name} (${z.name})`, () => p.click(`[data-erst-fragen="${i}"]`))) await markiere();   // nach dem Neuladen: Zustand neu, übrige neu markiert
    await dlgZu(p); await wait(p, 200);
  }
  } catch (e) { E(`Ablauf bricht ab: ${e.message.split('\n')[0]}`); await dlgZu(p).catch(() => {}); }   // Meldungen davor bleiben
  return errors;
}

// R-7.10 Zuletzt gelöscht (seit 4.71.0, RLB-126, Testfall-Liste AppDesign notes/0165 RLB-126 Muster.md, RLB-126/T-1 bis T-8 und T-15) – allgemein für jede App
// mit der AD-Bean recentlydeleted (Selektoren der Bean: .ad-recentlydeleted-entry, -back, -count, -note, -left, -notice; im Hinweis Text und Schaltfläche der AD-Bean notice). Die App nennt:
//   key: Speicher (localStorage) · list: Feld der zentralen Liste in den Daten (z. B. 'trips') · field: Feld ‚Zuletzt gelöscht‘ (Standard 'recentlyDeleted')
//   ids: [a, b] – zwei Einträge der Liste, die sich löschen lassen (nicht gesperrt); b wird zuletzt gelöscht
//   remove(id): löscht über die Bedienung der App (Standard: Kachel lange drücken → roter Menüpunkt) · rows: Kacheln der Liste (Standard '#side .side-row')
//   start(): bringt die App nach dem Laden zur Liste mit der Kachel ‚Zuletzt gelöscht‘ (Standard: nichts; z. B. iPhone: zurück zur Startliste)
//   days (Standard 30) · nouns: [Einzahl, Mehrzahl] wie in der Bean · messe(name): Grundregeln im aktuellen Zustand (pruefe.mjs – t.schritt)
// Geprüft: RLB-126/T-1 Löschen ohne Sprechblase, der Eintrag liegt mit ganzem Inhalt, Zeitpunkt (at) und Gerät (on) in field, Ansage für VoiceOver ·
// RLB-126/T-2 Kachel ‚Zuletzt gelöscht‘ nur wenn nicht leer, als letzte Kachel ihrer Liste, mit Papierkorb und Anzahl · RLB-126/T-3 Liste: Kopf ‹ und
// ‚Zuletzt gelöscht‘ mit Anzahl, Hinweis zur Frist, zuletzt gelöschte oben, ‚Gelöscht am TT.MM.JJJJ · noch N Tage‘ · RLB-126/T-7 Kontextmenü
// ‚Wiederherstellen‘ · ‚Endgültig löschen‘ (rot, zuletzt), dessen Sprechblase (rot und ‚Abbrechen‘); ‚Abbrechen‘ und Esc ändern nichts (R-4.12) ·
// RLB-126/T-4 Antippen: Hinweis mit Löschdatum, ‚in N Tagen‘ und ‚Wiederherstellen‘ · RLB-126/T-5 Wiederherstellen: wieder in der Liste, aus field und
// aus deleted entfernt · RLB-126/T-8 Frist: Löschdatum 29 Kalendertage zurück → ‚noch 1 Tag‘ und ‚in 1 Tag‘, 30 Tage → endgültig weg (nach dem Neuladen) ·
// RLB-126/T-7 Bestätigen entfernt und vermerkt purged in deleted (Abgleich) · Teil ‚Wiederherstellen und Abgleich‘ (seit 5.0.0, APD-152, R-7.10): nach
// ‚Wiederherstellen‘ ist jedes Feld wie beim Löschen, auch die Zeitpunkte des Abgleichs (metaAt, Unterdaten); nur changedAt/changedOn sind neu. Das Löschdatum wird im Speicher zurückgesetzt und die Seite neu geladen; am
// Ende steht der ganze Speicher wieder wie vorher (Seite neu geladen, start()). Meldungen beginnen mit ‚R-7.10 ‘.
// Gegenproben (RLB-126/T-15): PRUEF_GEGENPROBE=zuletzt:frage (Löschen fragt erst) bzw. zuletzt:frist (Frist 31 statt 30 Tage) – recentlyDeletedGegenprobe(p)
// vor dem Laden der Seite schleust den Fehler in die Prüfkopie von ui.js ein; RLB-126/T-1 bzw. RLB-126/T-3 und T-8 werden rot.
export const ZULETZT_GEGENPROBEN = {
  frage: ['    remove(item) {\n      const d = store(); if (!d || !item) return;',
    "    async remove(item) {\n      if (!await presentation.present('popover', { message: 'Gegenprobe: wirklich löschen?', buttons: [{ label: 'Löschen', cls: 'danger', value: true }, { label: 'Abbrechen', value: false }] }).result) return;\n      const d = store(); if (!d || !item) return;"],
  frist: ['\n  return days - Math.round(', '\n  return days + 1 - Math.round('],   // seit 5.0.0 in recentlyDeletedLeft (APD-152)
  edge: ['NAV_EDGE = 24;', 'NAV_EDGE = 100;'],   // seit 5.18.0 (APD-155): der Rand zum Zurückwischen ist 100 statt 24 px breit – APD-155/T-3 wird rot
};
export async function recentlyDeletedGegenprobe(p) {
  const m = /^zuletzt:(frage|frist|edge)$/.exec(process.env.PRUEF_GEGENPROBE || ''), g = m && ZULETZT_GEGENPROBEN[m[1]];
  if (!g) return false;
  const [alt, neu] = g, { readFileSync } = await import('node:fs');
  await p.route(/\/(fassung\/\d+\.\d+\.\d+|v\d+)\/ui\.js(\?.*)?$/, r => {
    const text = readFileSync(decodeURIComponent(new URL(r.request().url()).pathname), 'utf8');
    if (text.split(alt).length !== 2) throw new Error(`Gegenprobe zuletzt:${m[1]}: Stelle in ui.js nicht gefunden`);
    return r.fulfill({ body: text.replace(alt, neu), contentType: 'text/javascript' });
  });
  return true;
}
// APD-142/Q-13 Gegenprobe (seit 5.6.0, AD-Bean searchfield): PRUEF_GEGENPROBE=suche:sprung – die Bean springt ohne Tipp-Pause (0,5 s → 0) zum ersten
// Treffer; searchfieldGegenprobe(p) vor dem Laden der Seite schleust den Fehler in die Prüfkopie von ui.js ein – ‚Inhalt bleibt während des Tippens
// stehen‘ (R-2.3) in ablauf-suche-tabelle des Reiselogbuchs wird rot. checkGegenproben (doku.mjs) verlangt die Stelle genau einmal in v5/ui.js.
export const SUCHE_GEGENPROBEN = {
  sprung: ['const SEARCHFIELD_PAUSE = 500;', 'const SEARCHFIELD_PAUSE = 0;'],
};
export async function searchfieldGegenprobe(p) {
  const m = /^suche:(sprung)$/.exec(process.env.PRUEF_GEGENPROBE || ''), g = m && SUCHE_GEGENPROBEN[m[1]];
  if (!g) return false;
  const [alt, neu] = g, { readFileSync } = await import('node:fs');
  await p.route(/\/(fassung\/\d+\.\d+\.\d+|v\d+)\/ui\.js(\?.*)?$/, r => {
    const text = readFileSync(decodeURIComponent(new URL(r.request().url()).pathname), 'utf8');
    if (text.split(alt).length !== 2) throw new Error(`Gegenprobe suche:${m[1]}: Stelle in ui.js nicht gefunden`);
    return r.fulfill({ body: text.replace(alt, neu), contentType: 'text/javascript' });
  });
  return true;
}
export async function checkRecentlyDeleted(p, { key, list, field = 'recentlyDeleted', ids = [], remove = null, rows = '#side .side-row', start = null, days = 30,
  nouns = ['Eintrag', 'Einträge'], messe = async () => {}, where = '' } = {}) {
  const errors = [], E = t => errors.push(`R-7.10 ${where ? where + ': ' : ''}${t}`);
  const alles = () => p.evaluate(() => JSON.stringify(Object.keys(localStorage).sort().map(k => [k, localStorage.getItem(k)])));
  const daten = () => p.evaluate(k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, key);
  const ordne = v => JSON.stringify(v, (k, x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(y => [y, x[y]])) : x);
  const still = async () => { await navFertig(p); await ruhe(p); };
  const laden = async () => { await p.reload(); await wait(p, 300); await still(); if (start) { await start(); await still(); } };
  const popDa = () => p.evaluate(() => !!document.querySelector('.pop:not(.zu-geist)'));
  const zu = async () => { for (let n = 0; n < 4 && await p.evaluate(() => !!document.querySelector('.menu, .pop')); n++) { await p.keyboard.press('Escape'); await wait(p, 300); } await menueZu(p); await still(); };
  const entfernen = remove || (async id => { const m = await langDruecken(p, `${rows}[data-id="${id}"]`); if (m) throw new Error(m); await p.locator('.menu:not(.zu-geist) .mi.red').last().click(); });
  const eintrag = () => p.evaluate(() => { const e = document.querySelector('.ad-recentlydeleted-entry'); if (!e || !e.getClientRects().length) return null;
    const geschw = [...e.parentElement.children].filter(x => x.matches('button, [role=button]') && x.getClientRects().length);
    return { letzte: geschw.at(-1) === e, zahl: e.querySelector('.ad-recentlydeleted-count')?.textContent.trim() || '', titel: e.querySelector('b')?.textContent.trim() || '',
      symbol: !!e.querySelector('.ad-recentlydeleted-icon svg') }; });
  const datum = at => p.evaluate(at => { const d = new Date(at); return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`; }, at);
  const liste = () => p.evaluate(() => { const b = document.querySelector('.ad-recentlydeleted-back'); if (!b || !b.getClientRects().length) return null;
    const kopf = b.closest('.side-head') || b.parentElement, root = kopf.parentElement;
    return { titel: kopf.querySelector('h2')?.textContent.trim() || '', zahl: kopf.querySelector('.ttl small, small')?.textContent.trim() || '',
      hinweis: root.querySelector('.ad-recentlydeleted-note')?.textContent.replace(/\s+/g, ' ').trim() || '',
      reihen: [...root.querySelectorAll('[data-id]')].filter(r => r.getClientRects().length).map(r => ({ id: r.dataset.id, rest: r.querySelector('.ad-recentlydeleted-left')?.textContent.trim() || '' })) }; });
  const oeffneListe = async () => { await p.click('.ad-recentlydeleted-entry'); await wait(p, 300); await still(); };
  const hinweis = () => p.evaluate(() => { const n = document.querySelector('.ad-recentlydeleted-notice'); if (!n || !n.getClientRects().length) return null;
    return { text: n.querySelector('.ad-notice-text')?.innerText.replace(/\s+/g, ' ').trim() || '', knopf: n.querySelector('.ad-notice-buttons button')?.textContent.trim() || '' }; });
  const zurueckDatieren = (id, tage) => p.evaluate(([k, f, id, n]) => { const d = JSON.parse(localStorage.getItem(k)), x = d[f].find(y => y.id === id);
    const t = new Date(x.at); t.setDate(t.getDate() - n); x.at = t.getTime(); localStorage.setItem(k, JSON.stringify(d)); }, [key, field, id, tage]);
  const [a, b] = ids;
  if (!key || !list || !a || !b) { E('die App nennt key, list und zwei ids nicht – die Prüfung prüft nichts'); return errors; }
  const s0 = await alles();
  try {
    if (start) { await start(); await still(); }
    // RLB-126/T-2: vorher leer – keine Kachel ‚Zuletzt gelöscht‘
    const d0 = await daten();
    if ((d0?.[field] || []).length) E(`RLB-126/T-2 ${field} ist vor der Prüfung nicht leer (${d0[field].length}) – bitte mit leerem ‚Zuletzt gelöscht‘ aufrufen`);
    else if (await eintrag()) E('RLB-126/T-2 die Kachel ‚Zuletzt gelöscht‘ steht da, obwohl nichts gelöscht ist (nur wenn nicht leer)');
    // RLB-126/T-1: Löschen ohne Sprechblase – Eintrag mit ganzem Inhalt, Zeitpunkt und Gerät
    for (const id of [a, b]) {
      const vorher = (await daten())?.[list]?.find(x => x.id === id), t0 = await p.evaluate(() => Date.now());
      if (!vorher) { E(`RLB-126/T-1 ${list} enthält ‚${id}‘ nicht`); return errors; }
      await entfernen(id); await wait(p, 400);
      const frage = await popDa();
      await still();
      if (frage) { E(`RLB-126/T-1 Löschen von ‚${id}‘ fragt (Sprechblase) – soll ohne Abfrage nach ‚Zuletzt gelöscht‘ (R-4.12 Ausnahme)`); await zu(); }
      const d = await daten(), x = (d?.[field] || []).find(y => y.id === id);
      if (!x) { E(`RLB-126/T-1 ‚${id}‘ liegt nach dem Löschen nicht in ${field}`); await p.evaluate(s => { localStorage.clear(); for (const [k, v] of JSON.parse(s)) localStorage.setItem(k, v); }, s0); await laden(); return errors; }
      if (d[list].some(y => y.id === id)) E(`RLB-126/T-1 ‚${id}‘ steht nach dem Löschen noch in ${list}`);
      // ganzer Inhalt: jedes gespeicherte Feld wie vor dem Löschen (Felder, die die App beim Laden ergänzt, z. B. normalize, dürfen dazukommen)
      const anders = Object.keys(vorher).filter(f => ordne(x.item?.[f]) !== ordne(vorher[f]));
      if (anders.length) E(`RLB-126/T-1 ‚${id}‘ in ${field} ohne den ganzen Inhalt (anders als vor dem Löschen: ${anders.join(', ')})`);
      if (!Number.isFinite(x.at) || x.at < t0 - 1000 || x.at > t0 + 60000) E(`RLB-126/T-1 Zeitpunkt des Löschens (at) ${x.at} – soll der Zeitpunkt des Antippens sein`);
      if (typeof x.on !== 'string' || !x.on) E(`RLB-126/T-1 Gerät des Löschens (on) fehlt (${JSON.stringify(x.on)})`);
      const sag = await ansage(p, 200);
      if (!sag || !/Zuletzt gelöscht/.test(sag)) E(`RLB-126/T-1 keine Ansage für VoiceOver nach dem Löschen (Ansage ${JSON.stringify(sag)})`);
      await messe(`RLB-126/T-1 ‚${id}‘ gelöscht`);
    }
    // RLB-126/T-2: Kachel als letzte der Liste mit Papierkorb und Anzahl
    let k = await eintrag();
    if (!k) E('RLB-126/T-2 nach dem Löschen keine Kachel ‚Zuletzt gelöscht‘');
    else {
      if (!k.letzte) E('RLB-126/T-2 ‚Zuletzt gelöscht‘ ist nicht die letzte Kachel der Liste');
      if (k.titel !== 'Zuletzt gelöscht' || !k.symbol || k.zahl !== '2') E(`RLB-126/T-2 Kachel ‚${k.titel}‘, Papierkorb ${k.symbol}, Anzahl ‚${k.zahl}‘ – soll ‚Zuletzt gelöscht‘ mit Papierkorb und ‚2‘`);
    }
    // RLB-126/T-3: Liste – Kopf, Hinweis zur Frist, zuletzt gelöschte oben, Restzeit
    await oeffneListe();
    await messe('RLB-126/T-3 Liste ‚Zuletzt gelöscht‘');
    let l = await liste(), d = await daten();
    const heute = await datum(d[field].find(x => x.id === a).at);
    if (!l) E('RLB-126/T-3 ‚Zuletzt gelöscht‘ öffnet keine Liste mit ‹ im Kopf');
    else {
      if (l.titel !== 'Zuletzt gelöscht' || l.zahl !== `2 ${nouns[1]}`) E(`RLB-126/T-3 Kopf ‚${l.titel}‘ · ‚${l.zahl}‘ – soll ‚Zuletzt gelöscht‘ · ‚2 ${nouns[1]}‘`);
      const soll = `Gelöschte ${nouns[1]} bleiben hier ${days} Tage. Danach werden sie endgültig gelöscht.`;
      if (l.hinweis !== soll) E(`RLB-126/T-3 Hinweis zur Frist ‚${l.hinweis}‘ – soll ‚${soll}‘`);
      if (l.reihen.map(r => r.id).join() !== [b, a].join()) E(`RLB-126/T-3 Reihenfolge ${l.reihen.map(r => r.id).join(', ')} – soll zuletzt gelöschte oben (${b}, ${a})`);
      for (const r of l.reihen) if (r.rest !== `Gelöscht am ${heute} · noch ${days} Tage`) E(`RLB-126/T-3 Zeile ‚${r.id}‘ ‚${r.rest}‘ – soll ‚Gelöscht am ${heute} · noch ${days} Tage‘`);
    }
    // RLB-126/T-7: Kontextmenü, Abfrage ‚Endgültig löschen‘; ‚Abbrechen‘ und Esc ändern nichts
    const m1 = await langDruecken(p, `[data-id="${b}"]:has(.ad-recentlydeleted-left)`);
    if (m1) E(`RLB-126/T-7 langes Drücken auf ‚${b}‘ zeigt kein Kontextmenü – ${m1}`);
    else {
      const menue = await p.evaluate(() => [...document.querySelectorAll('.menu:not(.zu-geist):not(.submenu) .mi')].map(m => ({ text: m.textContent.trim(), rot: m.classList.contains('red') })));
      if (ordne(menue) !== ordne([{ text: 'Wiederherstellen', rot: false }, { text: 'Endgültig löschen', rot: true }])) E(`RLB-126/T-7 Kontextmenü ${JSON.stringify(menue)} – soll ‚Wiederherstellen‘ · ‚Endgültig löschen‘ (rot)`);
      await messe('RLB-126/T-7 Kontextmenü eines gelöschten');
      const v = await alles();
      for (const weg of ['Abbrechen', 'Escape']) {
        if (weg === 'Escape') { const m = await langDruecken(p, `[data-id="${b}"]:has(.ad-recentlydeleted-left)`); if (m) { E(`RLB-126/T-7 Kontextmenü – ${m}`); break; } }
        await p.locator('.menu:not(.zu-geist) .mi.red', { hasText: 'Endgültig löschen' }).click(); await wait(p, 400); await still();
        const pop = await p.evaluate(() => { const q = document.querySelector('.pop:not(.zu-geist)'); if (!q) return null;
          return { text: q.querySelector('p')?.textContent.trim() || '', knoepfe: [...q.querySelectorAll('button')].map(x => ({ text: x.textContent.trim(), rot: /danger/.test(x.className) })) }; });
        if (!pop) { E('RLB-126/T-7 ‚Endgültig löschen‘ fragt nicht (R-4.12)'); break; }
        if (weg === 'Abbrechen') {
          if (!/endgültig löschen\? Das kann nicht rückgängig gemacht werden\.$/.test(pop.text)) E(`RLB-126/T-7 Text der Abfrage ‚${pop.text}‘ – soll ‚… endgültig löschen? Das kann nicht rückgängig gemacht werden.‘`);
          if (ordne(pop.knoepfe) !== ordne([{ text: 'Endgültig löschen', rot: true }, { text: 'Abbrechen', rot: false }])) E(`RLB-126/T-7 Schaltflächen ${JSON.stringify(pop.knoepfe)} – soll ‚Endgültig löschen‘ (rot) · ‚Abbrechen‘`);
          if (await alles() !== v) E('RLB-126/T-7 ‚Endgültig löschen‘ ändert den Speicher vor der Bestätigung (R-4.12)');
          await messe('RLB-126/T-7 Abfrage ‚Endgültig löschen‘');
          await p.locator('.pop:not(.zu-geist) button', { hasText: /^Abbrechen$/ }).click();
        } else await p.keyboard.press('Escape');
        await wait(p, 300); await still();
        if (await popDa()) { E(`RLB-126/T-7 nach ${weg} ist die Sprechblase noch offen`); await zu(); }
        if (await alles() !== v) E(`RLB-126/T-7 ${weg} ändert den Speicher (R-4.12)`);
      }
      await zu();
    }
    // RLB-126/T-4: Antippen zeigt den Hinweis mit Löschdatum, Restzeit und ‚Wiederherstellen‘
    await p.click(`[data-id="${a}"]:has(.ad-recentlydeleted-left)`); await wait(p, 300); await still();
    let h = await hinweis();
    if (!h) E(`RLB-126/T-4 Antippen von ‚${a}‘ zeigt keinen Hinweis ‚… ist gelöscht.‘`);
    else {
      if (!h.text.endsWith(`ist gelöscht. Gelöscht am ${heute} – wird in ${days} Tagen endgültig gelöscht.`)) E(`RLB-126/T-4 Hinweis ‚${h.text}‘ – soll ‚… ist gelöscht. Gelöscht am ${heute} – wird in ${days} Tagen endgültig gelöscht.‘`);
      if (h.knopf !== 'Wiederherstellen') E(`RLB-126/T-4 Schaltfläche im Hinweis ‚${h.knopf}‘ – soll ‚Wiederherstellen‘`);
      await messe('RLB-126/T-4 Vorschau eines gelöschten');
      // RLB-126/T-5: Wiederherstellen aus dem Hinweis
      const geloescht = (d[field] || []).find(x => x.id === a)?.item, t5 = await p.evaluate(() => Date.now());
      await p.click('.ad-recentlydeleted-notice .ad-notice-buttons button'); await wait(p, 300); await still();
      d = await daten();
      // Teil ‚Wiederherstellen und Abgleich‘ (APD-152): Felder und ihre Zeitpunkte wie beim Löschen, nur changedAt/changedOn neu (leere Zeitpunkt-Felder dürfen dazukommen)
      const zurueck = d[list].find(x => x.id === a), NEU = ['changedAt', 'changedOn'], leer = v => v && typeof v === 'object' && !Object.keys(v).length;
      if (geloescht && zurueck) {
        const anders = [...new Set([...Object.keys(geloescht), ...Object.keys(zurueck)])].filter(f => !NEU.includes(f) && ordne(geloescht[f]) !== ordne(zurueck[f]) && !(geloescht[f] === undefined && leer(zurueck[f])));
        if (anders.length) E(`Wiederherstellen und Abgleich (APD-152): nach ‚Wiederherstellen‘ anders als beim Löschen: ${anders.join(', ')} – Felder und ihre Zeitpunkte bleiben, nur ‚geändert am‘ ist neu`);
        if (!(zurueck.changedAt >= t5)) E(`Wiederherstellen und Abgleich (APD-152): changedAt ${zurueck.changedAt} nach ‚Wiederherstellen‘ nicht neu (soll ≥ ${t5})`);
      }
      const st = [d[list].some(x => x.id === a), (d[field] || []).some(x => x.id === a), (d.deleted || []).some(x => x.id === a)];
      if (ordne(st) !== ordne([true, false, false])) E(`RLB-126/T-5 nach ‚Wiederherstellen‘: in ${list} ${st[0]}, in ${field} ${st[1]}, in deleted ${st[2]} – soll true, false, false`);
      if (await hinweis()) E('RLB-126/T-5 nach ‚Wiederherstellen‘ steht der Hinweis ‚gelöscht‘ noch da');
      await messe('RLB-126/T-5 wiederhergestellt');
    }
    // RLB-126/T-8: Frist – 29 Kalendertage zurück → ‚noch 1 Tag‘, ‚in 1 Tag‘
    await zurueckDatieren(b, days - 1); await laden();
    k = await eintrag();
    if (!k || k.zahl !== '1') E(`RLB-126/T-2 nach Wiederherstellen eines von zwei: Kachel ‚Zuletzt gelöscht‘ ${k ? `mit ‚${k.zahl}‘` : 'fehlt'} – soll ‚1‘`);
    if (k) {
      await oeffneListe(); l = await liste(); d = await daten();
      const am = await datum(d[field].find(x => x.id === b)?.at);
      if (l?.reihen.map(r => r.rest).join() !== `Gelöscht am ${am} · noch 1 Tag` || l?.zahl !== `1 ${nouns[0]}`) E(`RLB-126/T-8 ${days - 1} Tage nach dem Löschen: ${JSON.stringify(l?.reihen)}, Kopf ‚${l?.zahl}‘ – soll ‚Gelöscht am ${am} · noch 1 Tag‘ und ‚1 ${nouns[0]}‘`);
      await messe('RLB-126/T-8 noch 1 Tag');
      await p.click(`[data-id="${b}"]:has(.ad-recentlydeleted-left)`); await wait(p, 300); await still();
      h = await hinweis();
      if (!h?.text.endsWith('wird in 1 Tag endgültig gelöscht.')) E(`RLB-126/T-8 Hinweis ‚${h?.text}‘ – soll ‚… wird in 1 Tag endgültig gelöscht.‘`);
      // RLB-126/T-7: endgültig löschen bestätigen – weg, purged in deleted
      await laden(); await oeffneListe();
      const m = await langDruecken(p, `[data-id="${b}"]:has(.ad-recentlydeleted-left)`);
      if (m) E(`RLB-126/T-7 Kontextmenü – ${m}`);
      else {
        await p.locator('.menu:not(.zu-geist) .mi.red', { hasText: 'Endgültig löschen' }).click(); await wait(p, 400); await still();
        await p.locator('.pop:not(.zu-geist) button.danger, .pop:not(.zu-geist) button.danger-text').first().click(); await wait(p, 300); await still();
        d = await daten();
        const st = [(d[field] || []).some(x => x.id === b), (d.deleted || []).find(x => x.id === b)?.purged === true, d[list].some(x => x.id === b)];
        if (ordne(st) !== ordne([false, true, false])) E(`RLB-126/T-7 nach ‚Endgültig löschen‘: in ${field} ${st[0]}, purged in deleted ${st[1]}, in ${list} ${st[2]} – soll false, true, false`);
        if (await eintrag()) E('RLB-126/T-2 nach dem endgültigen Löschen des letzten steht die Kachel ‚Zuletzt gelöscht‘ noch da (nur wenn nicht leer)');
        await messe('RLB-126/T-7 endgültig gelöscht');
      }
    }
    // RLB-126/T-8: 30 Kalendertage nach dem Löschen endgültig weg (beim Start)
    await laden();
    await entfernen(a); await wait(p, 400); await still();
    if (await popDa()) await zu();
    if (!((await daten())?.[field] || []).some(x => x.id === a)) E(`RLB-126/T-8 ‚${a}‘ liegt nach dem zweiten Löschen nicht in ${field}`);
    else {
      await zurueckDatieren(a, days); await laden();
      d = await daten();
      if ((d?.[field] || []).some(x => x.id === a)) E(`RLB-126/T-8 ${days} Tage nach dem Löschen steht ‚${a}‘ noch in ${field} – soll endgültig weg`);
      if (await eintrag()) E(`RLB-126/T-8 ${days} Tage nach dem Löschen steht die Kachel ‚Zuletzt gelöscht‘ noch da`);
    }
  } catch (e) { E(`Ablauf bricht ab: ${e.message.split('\n')[0]}`); }
  // Speicher wie vorher, Seite neu geladen
  try { await zu(); await p.evaluate(s => { localStorage.clear(); for (const [k, v] of JSON.parse(s)) localStorage.setItem(k, v); }, s0); await laden(); } catch (e) { E(`Speicher nicht zurückgesetzt: ${e.message.split('\n')[0]}`); }
  return errors;
}

// R-1.12 Gleitbewegungen wie die Seitenleiste in Notizen (seit 4.57.0, APD-127; Testfall-Liste notes/4.57.0 Testfall-Liste.md APD-127/B-1 bis B-8,
// nach notes/APD-127 Muster R-1.12 prüfen.mjs, APD-127/M-9 bis M-14): jede Web-Animation wird mit Dauer, Kurve und Schlüsselbildern aufgezeichnet
// (beim iPad-Fenster mit der Tastatur der CSS-Übergang von top). Öffnen, hinein und nach oben: Feder ohne Nachschwingen, Antwortzeit 0,35 s
// (linear() über 0,5 s, jede Stützstelle ± 0,01); schließen und hinaus: ease-in-out in 0,25 s; nach einer Geste der Rest anteilig, mindestens
// 0,15 s; keine ganze Gleitbewegung kürzer als das Mehr-Menü (B-7); die Endlage nach jeder Bewegung ist dieselbe wie bei denselben Schritten ohne
// Bewegung (jede Animation sofort am Ende, ± 1 px; B-8) – die Endlagen sind damit unabhängig von Dauer und Kurve wie in 4.56.0. Fälle, je nur
// wenn angegeben:
//   blatt: Funktion, die ein Fenster ohne Eingaben öffnet (B-1: öffnen, x, nach dem Loslassen zurück bzw. zu; ‚Bewegung reduzieren‘: B-6, nichts
//          bewegt sich über 200 ms); x: Schließen-Schaltfläche im Fensterkopf
//   tastatur: { oeffnen, feld } – iPad-Fenster mit der Tastatur (B-2; das Safari-Modell mit auto muss in der Seite sein)
//   navigation: { eintrag, zurueck } – Navigation iPhone (B-3)
//   seitenleiste: { aus, ein } – Seitenleiste iPad (B-4)
//   titel: { sel, rolle } – ‚Titel antippen = nach oben‘ mit mindestens 1000 px Rollweg (B-5)
//   menue: Schaltfläche des Mehr-Menüs, auch mehrere (der sichtbare; B-7: wächst wie bisher in 0,35 s, schrumpft in 0,25 s, R-4.13)
// Gegenprobe (B-10): PRUEF_V=heute – gleitenGegenprobe(p) vor dem Laden der Seite setzt in ui.js und design.css die Bewegungen auf 4.56.0 zurück;
// B-1 bis B-5 werden rot.
export const GLEITEN = { auf: 500, zu: 250, min: 150, toleranz: 3 };
const gleitWertP = t => 1 - (1 + 2 * Math.PI / 0.35 * t) * Math.exp(-2 * Math.PI / 0.35 * t);
export const gleitFederSoll = x => x >= 1 ? 1 : gleitWertP(x * 0.5) / gleitWertP(0.5);   // Anteil des Wegs nach x · 0,5 s
// linear(): Werte mit Stellen (fehlende gleichmäßig verteilt, wie CSS) – stimmt jede Stützstelle mit der Feder überein?
export function istGleitFeder(e) {
  const m = /^linear\((.*)\)$/s.exec(String(e || '').trim());
  if (!m) return false;
  const q = m[1].split(',').map(s => s.trim().split(/\s+/)).map(([v, st]) => ({ v: parseFloat(v), x: st ? parseFloat(st) / 100 : null }));
  if (q.length < 10 || q.some(a => !Number.isFinite(a.v))) return false;
  if (q[0].x === null) q[0].x = 0;
  if (q.at(-1).x === null) q.at(-1).x = 1;
  for (let i = 1; i < q.length - 1; i++) if (q[i].x === null) {
    let j = i; while (q[j].x === null) j++;
    for (let k = i; k < j; k++) q[k].x = q[i - 1].x + (q[j].x - q[i - 1].x) * (k - i + 1) / (j - i + 1);
    i = j;
  }
  return q.every(a => Math.abs(a.v - gleitFederSoll(a.x)) < 0.01);
}
export const istGleitZu = e => { const s = String(e || '').trim(); return s === 'ease-in-out' || /^cubic-bezier\(\s*0?\.42\s*,\s*0\s*,\s*0?\.58\s*,\s*1\s*\)$/.test(s); };
const kurzKurve = e => String(e || '–').replace(/^linear\(.*\)$/s, 'linear(…)');
const kurveZahlen = e => (String(e || '').match(/[\d.]+/g) || []).map(Number).join(',');
// B-10: die Bewegungen wie in 4.56.0 – ui.js und design.css der geladenen Fassung, nur die Stellen von APD-127 zurückgesetzt (die ganze Fassung
// 4.56.0 passt nicht zur App 3.55.0). Fehlt eine Stelle, meldet checkGleiten das (die Gegenprobe wäre sonst wertlos).
const K456 = "'cubic-bezier(.32,.72,0,1)'";
export const GLEITEN_456 = { 'ui.js': [
  ['dauer = GLEIT_AUF_MS, lauf = titelRollt', 'dauer = Math.min(700, 300 + y0 / 20), lauf = titelRollt'],
  ['el.scrollTop = y0 * (1 - gleitFeder(k));', 'el.scrollTop = y0 * Math.pow(1 - k, 3);'],
  ['Math.max(GLEIT_MIN_MS, (auf ? GLEIT_AUF_MS : GLEIT_ZU_MS) * Math.abs(nach - von))', 'Math.max(150, 350 * Math.abs(nach - von))'],
  ["bewegungRuhig() ? 'cubic-bezier(.2,.8,.2,1)' : auf ? GLEIT_FEDER : GLEIT_ZU", "'cubic-bezier(.2,.8,.2,1)'"],
  ['Math.max(GLEIT_MIN_MS, (zu ? GLEIT_ZU_MS : GLEIT_AUF_MS) * Math.min(1, Math.abs(nach - von) / Math.max(1, sheetClosedOffset())))', 'Math.max(220, Math.min(480, Math.abs(nach - von) * 0.9))'],
  ['dauer, zu ? GLEIT_ZU : GLEIT_FEDER, () =>', `dauer, ${K456}, () =>`],
  ["{ duration: GLEIT_ZU_MS, easing: GLEIT_ZU, fill: 'forwards' }", `{ duration: Math.max(220, Math.min(420, (sheetClosedOffset() - sheetOffset) * 0.5)), easing: ${K456}, fill: 'forwards' }`],
  ["bewegungRuhig() ? 200 : GLEIT_ZU_MS, bewegungRuhig() ? 'ease-out' : GLEIT_ZU, hideSheet", `bewegungRuhig() ? 200 : 380, bewegungRuhig() ? 'ease-out' : ${K456}, hideSheet`],
  ['glideSheet(zu, () => { closeSheetLikeButton(); if (dlg.open) glideSheet(0); });', 'glideSheet(zu, () => { closeSheetLikeButton(); if (dlg.open) glideSheet(0); }, Math.max(180, Math.min(360, (zu - sheetOffset) * 0.5)));'],
  ["dlg.classList.toggle('runter', !offen); ", ''],
  ["dlg.classList.remove('gleitet', 'runter'), GLEIT_AUF_MS + 50)", "dlg.classList.remove('gleitet', 'runter'), 300)"]],
  'design.css': [[/$/, '\ndialog.gleitet, dialog.gleitet.runter { transition: top .25s ease; }\n@media (prefers-reduced-motion: reduce) { dialog.gleitet, dialog.gleitet.runter { transition: none; } }\n']] };
// Gegenproben mit altem Verhalten (seit 5.21.0, RLB-135): setzt in der ui.js, die die App lädt – egal welche Fassung –, nur die genannten Stellen auf den alten
// Stand zurück. Eine ganze alte ui.js passt nicht mehr zur App (Namen seit 5.0.0). Bis 5.20.0 nannten drei Prüfungen eine feste Fassung: Der Austausch griff nach
// dem nächsten Heben nicht mehr, und die Gegenprobe war still grün. Darum hier: Fehlt eine Stelle oder lädt die Seite eine andere Datei, endet das Skript sofort mit
// ‚Gegenprobe ungültig‘ und Rückgabewert 2 (1 = Gegenprobe rot, wie gewollt).
//   feld-rollen  Stand vor 4.56.0 (APD-115): das Feld rollt in die Mitte, Safari setzt den Fokus beim Feldwechsel selbst
//   feld-cursor  Stand vor 4.57.0 (APD-126): der Cursor bleibt an der angetippten Stelle, Textfelder werden beim Löschen nicht niedriger
//   leeren       Stand vor 4.57.0 (APD-124): nach dem ⓧ gibt es kein Rückgängig
export const OLD_PLACES = {
  'feld-rollen': [['  else n = Math.max(r.bottom + dy - unten, r.bottom - jetzt);\n  return n;', '  return (r.top + r.bottom) / 2 + dy - Math.max(oben + r.height / 2, sichtbar / 2 - 24);'],
    ['if (!kbOffen() || e.changedTouches?.length !== 1 || !tap || performance.now() - tap.t > 800) return;', 'return;']],
  'feld-cursor': [['const ceEnde = f => { try { const n = f.value.length; if (f.selectionStart !== n || f.selectionEnd !== n) f.setSelectionRange(n, n); } catch {} };', 'const ceEnde = () => {};'],
    ["ta.style.height = '0px';", "ta.style.height = 'auto';"]],
  leeren: [["if (f.value === '') fxRueck = { feld: f, text };", '']],
};
export async function restoreOldPlaces(p, name, places = OLD_PLACES[name]) {
  const { readFileSync } = await import('node:fs'), ungueltig = t => { console.log(`✗ Gegenprobe ungültig (${name}): ${t}`); process.exit(2); };
  if (!places) ungueltig(`unbekannt – es gibt ${Object.keys(OLD_PLACES).join(', ')}`);
  let ersetzt = false;
  await p.route(/\/fassung\/\d+\.\d+\.\d+\/ui\.js(\?.*)?$/, r => {
    const datei = decodeURIComponent(new URL(r.request().url()).pathname);
    let text = readFileSync(datei, 'utf8');
    for (const [neu, alt] of places) { if (text.split(neu).length !== 2) ungueltig(`Stelle fehlt in ${datei.split('/').slice(-2).join('/')}: ${neu.trim().slice(0, 80)}`); text = text.replace(neu, () => alt); }
    ersetzt = true;
    return r.fulfill({ body: text, contentType: 'text/javascript' });
  });
  p.on('load', () => { if (!ersetzt && /^(file|http)/.test(p.url())) ungueltig('die Seite hat keine ui.js aus fassung/X.Y.Z/ geladen, nichts ersetzt'); });
}
const gleitenGegenFehlt = [];
export async function gleitenGegenprobe(p) {
  if (process.env.PRUEF_V !== 'heute') return false;
  const { readFileSync } = await import('node:fs');
  await p.route(/\/fassung\/\d+\.\d+\.\d+\/(ui\.js|design\.css)(\?.*)?$/, r => {
    const u = new URL(r.request().url()), datei = u.pathname.endsWith('ui.js') ? 'ui.js' : 'design.css';
    let text = readFileSync(decodeURIComponent(u.pathname), 'utf8');
    for (const [neu, alt] of GLEITEN_456[datei]) {
      if (typeof neu === 'string' && text.split(neu).length !== 2) { gleitenGegenFehlt.push(`${datei}: ${neu.slice(0, 60)}`); continue; }
      text = text.replace(neu, () => alt);
    }
    return r.fulfill({ body: text, contentType: datei === 'ui.js' ? 'text/javascript' : 'text/css' });
  });
  return true;
}
export async function checkGleiten(p, { blatt = null, x = 'dialog[open] .dlg-head button', tastatur = null, navigation = null, seitenleiste = null, titel = null, menue = null, where = '' } = {}) {
  const errors = [], E = (nr, t) => errors.push(`${where ? where + ': ' : ''}R-1.12 APD-127/${nr} ${t}`);
  const ruhig = await p.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (gleitenGegenFehlt.length) E('B-10', `Gegenprobe: Stellen von APD-127 nicht gefunden (${[...new Set(gleitenGegenFehlt)].join(' · ')})`);
  await p.evaluate(() => {
    window.__gleitLog = []; window.__gleitSofort = false;
    if (window.__gleitAnimate) return;
    const orig = window.__gleitAnimate = Element.prototype.animate, LAGE = ['translate', 'transform', 'scale', 'left', 'top', 'right', 'bottom', 'width', 'height'];
    Element.prototype.animate = function (k, o) {
      const a = orig.call(this, k, o);
      try {
        const kf = (Array.isArray(k) ? k : [k]).filter(Boolean), props = [...new Set(kf.flatMap(f => Object.keys(f)))].filter(n => !['offset', 'easing', 'composite'].includes(n));
        const aendert = n => new Set(kf.map(f => String(f[n] ?? ''))).size > 1, cls = typeof this.className === 'string' ? this.className : '';
        window.__gleitLog.push({ el: this.classList?.contains('sheet-ghost') ? 'Abbild des Blatts' : this.id ? '#' + this.id : this.tagName.toLowerCase() + (cls ? '.' + cls.trim().split(/\s+/)[0] : ''),
          cls, d: Math.round(typeof o === 'number' ? o : o?.duration ?? 0), e: (o && typeof o === 'object' && o.easing) || 'linear',
          lage: props.some(n => LAGE.includes(n) && aendert(n)), deck: props.includes('opacity') && aendert('opacity'), von: kf[0]?.translate ?? null, nach: kf.at(-1)?.translate ?? null });
      } catch {}
      // B-8: dieselben Schritte ohne Bewegung – jede Animation sofort am Ende (nach dem Setzen der Hörer der App)
      if (window.__gleitSofort) queueMicrotask(() => { try { a.finish(); } catch {} });
      return a;
    };
  });
  const log = () => p.evaluate(() => window.__gleitLog.splice(0));
  const sofort = an => p.evaluate(v => { window.__gleitSofort = v; }, an);
  const ruht = async was => { const m = await warteBis(p, () => !document.getAnimations().some(a => a.playState === 'running') && !/(^|\s)(nav-|sheet-gliding|sheet-dragging)/.test(document.documentElement.className), { was, max: 5000 }); await ruhe(p); return m; };
  const zustand = () => p.evaluate(() => {
    const r = e => { if (!e || !e.getClientRects().length) return null; const b = e.getBoundingClientRect(); return [b.left, b.top, b.width, b.height].map(Math.round); };
    const d = document.getElementById('dlg'), s = document.querySelector('.sheet-scrim');
    return { Fenster: d?.open ? r(d) : null, Inhalt: r(document.getElementById('app')), Seitenleiste: r(document.getElementById('side')),
      Abdunkelung: s ? [Math.round(+getComputedStyle(s).opacity * 100)] : null, Abbild: document.querySelector('.sheet-ghost') ? [1] : null };
  });
  const vergleiche = (wo, ist, soll) => {
    const ab = Object.keys(soll).filter(k => { const a = ist[k], b = soll[k]; if (!a || !b) return !a !== !b; return a.some((v, i) => Math.abs(v - b[i]) > 1); });
    if (ab.length) E('B-8', `${wo}: Endlage nicht wie ohne Bewegung (${ab.map(k => `${k} ${JSON.stringify(ist[k])} statt ${JSON.stringify(soll[k])}`).join(', ')})`);
  };
  let menueAuf = WACHS.auf, menueZu = WACHS.zu;
  // jede Bewegung (Lage oder Deckkraft ändert sich, ab 100 ms) mit Dauer und Kurve; ganz: eine ganze Bewegung (B-7 gilt), sonst der Rest nach einer Geste
  const erwarte = (nr, wo, liste, art, ms, ganz = true) => {
    const m = liste.filter(a => a.d >= 100 && (a.lage || a.deck));
    if (!m.length) { E(nr, `${wo}: keine Bewegung`); return []; }
    const soll = art === 'auf' ? 'Feder (Antwortzeit 0,35 s, linear() über 0,5 s)' : 'ease-in-out';
    const falsch = m.find(a => Math.abs(a.d - ms) > GLEITEN.toleranz || !(art === 'auf' ? istGleitFeder(a.e) : istGleitZu(a.e)));
    if (falsch) E(nr, `${wo}: ${falsch.el} ${falsch.d} ms ${kurzKurve(falsch.e)} statt ${Math.round(ms)} ms ${soll}`);
    const schnell = ganz && m.find(a => a.d < (art === 'auf' ? menueAuf : menueZu));
    if (schnell) E('B-7', `${wo}: ${schnell.el} ${schnell.d} ms – schneller als das Mehr-Menü (${art === 'auf' ? menueAuf : menueZu} ms, R-4.13)`);
    return m;
  };
  const yAus = t => Math.abs(parseFloat(String(t ?? '').split(/\s+/)[1]) || 0);
  const sichtbar = s => p.locator(s).first().isVisible().catch(() => false);

  // B-7: das Mehr-Menü wächst und schrumpft wie bisher (R-4.13) – seine Dauern sind die Untergrenze für jede ganze Gleitbewegung
  await ruht('Ausgangslage ruht');
  if (menue && !ruhig) {
    await log(); await p.locator(`${menue} >> visible=true`).first().click();   // menue darf mehrere Schaltflächen nennen – der sichtbare zählt
    const w = await warteBis(p, () => !!document.querySelector('.menu:not(.submenu)'), { was: 'Mehr-Menü offen', max: 3000 });
    const a = (await log()).find(z => /(^|\s)menu(\s|$)/.test(z.cls) && !/submenu|zu-geist/.test(z.cls));
    if (w || !a) E('B-7', `Mehr-Menü ${menue}: ${w || 'wächst nicht'}`);
    else if (a.d !== WACHS.auf || kurveZahlen(a.e) !== kurveZahlen(WACHS.kurve)) E('B-7', `Mehr-Menü wächst in ${a.d} ms ${a.e} statt unverändert ${WACHS.auf} ms ${WACHS.kurve} (R-4.13)`);
    else menueAuf = a.d;
    await ruht('Mehr-Menü ruht'); await log(); await p.keyboard.press('Escape');
    await warteBis(p, () => !document.querySelector('.menu:not(.submenu)'), { was: 'Mehr-Menü zu', max: 3000 });
    const g = (await log()).find(z => /zu-geist/.test(z.cls));
    if (!g) E('B-7', 'Mehr-Menü: kein schrumpfendes Abbild nach Esc');
    else if (g.d !== WACHS.zu) E('B-7', `Mehr-Menü schrumpft in ${g.d} ms statt unverändert ${WACHS.zu} ms (R-4.13)`);
    else menueZu = g.d;
    await ruht('Mehr-Menü zu');
  }

  // B-1 Blatt bzw. Fenster: öffnen, nach dem Loslassen zurück, x, nach dem Loslassen zu; B-6 ‚Bewegung reduzieren‘
  if (blatt) {
    const offen = () => p.evaluate(() => !!document.getElementById('dlg')?.open);
    const zu = async () => { if (await offen()) await p.evaluate(() => document.getElementById('dlg').close()); await ruht('Fenster zu'); };
    const kopf = async () => { const b = await p.locator('#dlg .dlg-head h3').boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
    // langsam ziehen und still loslassen (Tempo 0) – aufgezeichnet wird nur, was nach dem Loslassen läuft
    const zieh = async dy => { const k = await kopf(); await p.mouse.move(k.x, k.y); await p.mouse.down(); await p.mouse.move(k.x, k.y + dy * 0.1, { steps: 3 });
      await p.mouse.move(k.x, k.y + dy, { steps: 10 }); await wait(p, 160); await log(); await p.mouse.up(); };
    await zu(); await log();
    const z0 = await zustand();
    if (ruhig) {
      await blatt(); await ruht('Fenster offen');
      const lang = l => l.filter(a => a.d > 200 && (a.lage || a.deck));   // Hervorheben (Hintergrundfarbe) zählt nicht
      let m = lang(await log());
      if (m.length) E('B-6', `‚Bewegung reduzieren‘: öffnen bewegt sich über 200 ms (${m.map(a => `${a.el} ${a.d} ms`).join(', ')})`);
      await p.locator(x).first().click(); await ruht('Fenster zu');
      m = lang(await log());
      if (m.length) E('B-6', `‚Bewegung reduzieren‘: schließen bewegt sich über 200 ms (${m.map(a => `${a.el} ${a.d} ms`).join(', ')})`);
      await zu();
    } else {
      // B-8 Bezug: öffnen und schließen ohne Bewegung
      await sofort(true); await blatt(); await ruht('Fenster offen (ohne Bewegung)');
      const zAufSoll = await zustand();
      await zu(); await sofort(false); await log();
      // öffnen
      await blatt(); await ruht('Fenster offen');
      const auf = erwarte('B-1', 'Fenster öffnen', await log(), 'auf', GLEITEN.auf);
      vergleiche('Fenster öffnen', await zustand(), zAufSoll);
      const Z = yAus(auf.find(a => a.el === '#dlg')?.von);
      if (!Z) E('B-1', 'Fenster öffnen: das Fenster gleitet nicht von unten herein');
      else {
        // nach dem Loslassen zurück: kurz gezogen
        await zieh(120); await ruht('Fenster zurück');
        let l = await log(), d = l.find(a => a.el === '#dlg' && a.lage), D = yAus(d?.von);
        if (!d) E('B-1', 'kurz gezogen und losgelassen: das Fenster gleitet nicht zurück');
        else erwarte('B-1', `nach dem Loslassen zurück (${D} von ${Z} px)`, l, 'auf', Math.max(GLEITEN.min, GLEITEN.auf * Math.min(1, D / Z)), false);
        vergleiche('nach dem Loslassen zurück', await zustand(), zAufSoll);
        // x: Abbild, Abdunkelung und Seite in 0,25 s
        await log(); await p.locator(x).first().click(); await ruht('Fenster mit x zu');
        erwarte('B-1', 'mit x schließen (Fenster, Abdunkelung, Seite)', await log(), 'zu', GLEITEN.zu);
        vergleiche('mit x geschlossen', await zustand(), z0);
        // nach dem Loslassen zu: weit gezogen
        await blatt(); await ruht('Fenster offen');
        const k = await kopf(), vh = await p.evaluate(() => innerHeight), dy = Math.round(Math.min(Z * 0.7, vh - k.y - 8));
        if (dy < Z / 2 + 10) E('B-1', `Vorbereitung: das Fenster lässt sich nicht weit genug ziehen (${dy} von ${Z} px)`);
        else {
          await zieh(dy); await warteBis(p, () => !document.getElementById('dlg').open, { was: 'Fenster zu', max: 3000 }); await ruht('Fenster zu');
          l = await log(); d = l.find(a => a.el === '#dlg' && a.lage); D = yAus(d?.von);
          if (!d) E('B-1', 'weit gezogen und losgelassen: das Fenster gleitet nicht hinaus');
          else erwarte('B-1', `nach dem Loslassen zu (${D} von ${Z} px)`, l, 'zu', Math.max(GLEITEN.min, GLEITEN.zu * Math.min(1, (Z - D) / Z)), false);
          vergleiche('nach dem Loslassen zu', await zustand(), z0);
        }
      }
      await zu();
    }
  }

  // B-2 iPad-Fenster mit der Tastatur: hoch mit der Feder, runter ease-in-out (CSS-Übergang von top)
  if (tastatur && !ruhig) {
    if (!await p.evaluate(() => !!window.__safari)) E('B-2', 'Vorbereitung: das Safari-Modell (auto) fehlt in der Seite');
    else {
      if (await p.evaluate(() => !!document.getElementById('dlg')?.open)) await p.evaluate(() => document.getElementById('dlg').close());
      await ruht('Fenster zu'); await tastatur.oeffnen(); await ruht('Fenster offen');
      const lage = () => p.evaluate(() => { const d = document.getElementById('dlg'); return { top: Math.round(d.getBoundingClientRect().top), soll: Math.round(parseFloat(d.style.top) || 0), laeufe: window.__gleitTop.splice(0) }; });
      // je Meldung (Klasse .gleitet gesetzt) der Übergang, der gilt, und ob top tatsächlich gleitet (transitionrun); nach dem Schließen der Tastatur
      // bleibt das Fenster oben, solange sein Inhalt Platz hat (APD-115/N-13) – dann zählt der Übergang, der gälte
      await p.evaluate(() => { const d = document.getElementById('dlg'); window.__gleitTop = [];
        const merke = lauf => { const cs = getComputedStyle(d); window.__gleitTop.push({ lauf, runter: d.classList.contains('runter'), dauer: cs.transitionDuration, kurve: cs.transitionTimingFunction }); };
        new MutationObserver(() => { if (d.classList.contains('gleitet')) merke(false); }).observe(d, { attributes: true, attributeFilter: ['class'] });
        d.addEventListener('transitionrun', e => { if (e.target === d && e.propertyName === 'top') merke(true); }); });
      const vor = await lage();
      const fertig = (auf, was) => warteBis(p, a => window.__safari.offen === a && !document.getElementById('dlg').classList.contains('gleitet')
        && !document.getElementById('dlg').getAnimations().some(x => x.playState === 'running'), { arg: auf, was, max: 4000 });
      await p.locator(tastatur.feld).first().click();
      await wait(p, 150);
      let m = await fertig(true, 'Tastatur offen, Fenster ruht'); if (m) E('B-2', m);
      const hoch = await lage(), h = hoch.laeufe.find(z => z.lauf && !z.runter);
      if (!h) E('B-2', `Tastatur auf: das Fenster gleitet nicht hoch (${vor.top} → ${hoch.top} px)`);
      else if (h.dauer !== '0.5s' || !istGleitFeder(h.kurve)) E('B-2', `Tastatur auf: das Fenster gleitet in ${h.dauer} ${kurzKurve(h.kurve)} statt 0.5s Feder (Antwortzeit 0,35 s)`);
      if (Math.abs(hoch.top - hoch.soll) > 1) E('B-8', `Tastatur auf: das Fenster endet bei ${hoch.top} statt ${hoch.soll} px`);
      // Tastatur-Taste (iPad): die Tastatur schließt, das Feld gibt den Fokus ab
      await p.evaluate(() => window.__safari.tastatur(false));
      await wait(p, 150);   // die App stellt das Fenster erst nach der Meldung (Bildwechsel) neu
      m = await fertig(false, 'Tastatur zu, Fenster ruht'); if (m) E('B-2', m);
      const runter = await lage(), r = runter.laeufe.at(-1);
      if (!r) E('B-2', 'Tastatur zu: das Fenster wird nicht neu gestellt (keine Meldung)');
      else if (!r.runter || r.dauer !== '0.25s' || !istGleitZu(r.kurve)) E('B-2', `Tastatur zu: das Fenster gleitet in ${r.dauer} ${kurzKurve(r.kurve)} statt 0.25s ease-in-out`);
      if (Math.abs(runter.top - runter.soll) > 1) E('B-8', `Tastatur zu: das Fenster endet bei ${runter.top} statt ${runter.soll} px`);
      await p.evaluate(() => document.getElementById('dlg').close());
      await ruht('Fenster zu');
    }
  }

  // B-3 Navigation iPhone, B-4 Seitenleiste iPad: hinein bzw. ein mit der Feder, zurück bzw. aus ease-in-out; Endlagen wie ohne Bewegung
  const hinUndZurueck = async (nr, name, [hin, hinArt, hinName], [her, herArt, herName]) => {
    const z0 = await zustand();
    await sofort(true); await p.locator(hin).first().click(); await ruht(`${name} ${hinName} (ohne Bewegung)`);
    const zHinSoll = await zustand();
    await p.locator(her).first().click(); await ruht(`${name} ${herName} (ohne Bewegung)`); await sofort(false);
    vergleiche(`${name} ohne Bewegung hin und zurück`, await zustand(), z0);
    await log(); await p.locator(hin).first().click(); await ruht(`${name} ${hinName}`);
    erwarte(nr, `${name} ${hinName}`, await log(), hinArt, hinArt === 'auf' ? GLEITEN.auf : GLEITEN.zu);
    vergleiche(`${name} ${hinName}`, await zustand(), zHinSoll);
    await p.locator(her).first().click(); await ruht(`${name} ${herName}`);
    erwarte(nr, `${name} ${herName}`, await log(), herArt, herArt === 'auf' ? GLEITEN.auf : GLEITEN.zu);
    vergleiche(`${name} ${herName}`, await zustand(), z0);
  };
  if (navigation && !ruhig) {
    const { eintrag, zurueck } = navigation;
    if (!await sichtbar(eintrag) && await sichtbar(zurueck)) { await p.locator(zurueck).first().click(); await ruht('Startliste'); }
    if (!await sichtbar(eintrag)) E('B-3', `Vorbereitung: ${eintrag} ist nicht zu sehen`);
    else await hinUndZurueck('B-3', 'Navigation', [eintrag, 'auf', 'hinein'], [zurueck, 'zu', 'zurück']);
  }
  if (seitenleiste && !ruhig) {
    const { aus, ein } = seitenleiste;
    if (await sichtbar(aus)) await hinUndZurueck('B-4', 'Seitenleiste', [aus, 'zu', 'aus'], [ein, 'auf', 'ein']);
    else if (await sichtbar(ein)) await hinUndZurueck('B-4', 'Seitenleiste', [ein, 'auf', 'ein'], [aus, 'zu', 'aus']);
    else E('B-4', `Vorbereitung: weder ${aus} noch ${ein} ist zu sehen`);
  }

  // B-5 ‚Titel antippen = nach oben‘: Rollstand Bild für Bild ab dem Klick – folgt der Feder (gleicher Verzug je Bild), nach 350 ms (Antwortzeit)
  // mindestens 0,95, ganz oben nach 440–650 ms (Feder über 0,5 s; bis 4.56.0 0,3 s + Weg/20, bei 1500 px 375 ms)
  if (titel && !ruhig) {
    const { sel, rolle: rs } = titel;
    const vor = await p.evaluate(rs => { const c = document.querySelector(rs); if (!c) return null; c.scrollTop = Math.min(1500, c.scrollHeight - c.clientHeight); return Math.round(c.scrollTop); }, rs);
    if (vor === null) E('B-5', `Rollbereich ${rs} fehlt`);
    else if (vor < 1000) E('B-5', `Vorbereitung: ${rs} lässt sich nur ${vor} px rollen (mindestens 1000 für die Prüfung)`);
    else {
      await ruhe(p);
      await p.evaluate(rs => { const c = document.querySelector(rs), g = window.__titelGleit = { spur: [], fertig: null };
        // ab dem Klick (dort beginnt das Rollen; WebKit bringt ihn bis 60 ms nach pointerdown)
        addEventListener('click', () => { g.t0 = performance.now(); g.y0 = c.scrollTop;
          const f = () => { const t = performance.now() - g.t0, y = c.scrollTop; g.spur.push([t, y]); if (y <= 0) { g.fertig = Math.round(t); return; } if (t < 3000) requestAnimationFrame(f); };
          requestAnimationFrame(f); }, { once: true, capture: true }); }, rs);
      const b = await p.locator(sel).first().boundingBox();
      await p.mouse.click(b.x + Math.min(b.width / 2, 40), b.y + b.height / 2);
      await warteBis(p, () => window.__titelGleit.fertig !== null, { was: 'Titel antippen: ganz oben', max: 4000 });
      const g = await p.evaluate(() => window.__titelGleit), y = await p.evaluate(rs => Math.round(document.querySelector(rs).scrollTop), rs);
      // Anteil des Wegs zur Zeit ms (zwischen zwei Bildern linear)
      const anteil = ms => { const i = g.spur.findIndex(([t]) => t >= ms); if (i < 0) return 1; if (i === 0) return 1 - g.spur[0][1] / g.y0;
        const [t1, y1] = g.spur[i - 1], [t2, y2] = g.spur[i]; return 1 - (y1 + (y2 - y1) * (ms - t1) / Math.max(1, t2 - t1)) / g.y0; };
      // Die Bilder kommen verspätet (WebKit: das erste bis 110 ms nach dem Klick, die Zeit des Bilds ist älter als die Uhr) – deshalb je Bild mit
      // 0,2–0,97 des Wegs die Zeit der Feder für diesen Anteil und daraus der Verzug: bei der Feder bleibt er gleich (Spanne ≤ 80 ms; gleichmäßig
      // über 0,5 s wären es über 200), die Dauer ist ‚ganz oben‘ minus Verzug (Feder 500 ms, bis 4.56.0 bei 1500 px 375 ms)
      const federZeit = a => { let lo = 0, hi = 1; for (let i = 0; i < 30; i++) { const mi = (lo + hi) / 2; if (gleitFederSoll(mi) < a) lo = mi; else hi = mi; } return lo * GLEITEN.auf; };
      const verzug = g.spur.map(([t, yy]) => [t, 1 - yy / g.y0]).filter(([, a]) => a >= 0.2 && a <= 0.97).map(([t, a]) => t - federZeit(a)).sort((a, b) => a - b);
      const bilder = g.spur.slice(0, 14).map(([t, yy]) => `${Math.round(t)}:${Math.round(yy)}`).join(' ');
      if (g.fertig === null || y !== 0) E('B-5', `Titel antippen: der Bereich steht nicht ganz oben (${y} px, vorher ${vor} px)`);
      else if (verzug.length < 2) E('B-5', `Titel antippen: zu wenige Bilder zwischen 0,2 und 0,97 des Wegs (Bilder ${bilder})`);
      else {
        const v = verzug[verzug.length >> 1], spanne = Math.round(verzug.at(-1) - verzug[0]), dauer = Math.round(g.fertig - v), a350 = +anteil(v + 350).toFixed(3);
        if (spanne > 80) E('B-5', `Titel antippen: das Rollen folgt nicht der Feder (Verzug je Bild ${verzug.map(Math.round).join(', ')} ms; Bilder ${bilder})`);
        if (dauer < 440 || dauer > 650) E('B-5', `Titel antippen: ganz oben nach ${dauer} ms statt nach 0,5 s (Feder, linear() über 0,5 s; Verzug ${Math.round(v)} ms, Bilder ${bilder})`);
        if (a350 < 0.95) E('B-5', `Titel antippen: nach 350 ms (Antwortzeit) erst ${a350} des Wegs statt mindestens 0,95`);
      }
      await ruht('Titel antippen fertig');
    }
  }
  await p.evaluate(() => { if (window.__gleitAnimate) { Element.prototype.animate = window.__gleitAnimate; delete window.__gleitAnimate; } window.__gleitSofort = false; });
  return errors;
}

// R-4.13 (seit 4.53.0, APD-38/T-16, Testfall-Liste notes/APD-62 Bewegung Testfall-Liste.md APD-62/M-1 bis M-11): Menü, Untermenü, Kontextmenü und
// Sprechblase wachsen in 0,35 s aus ihrer Schaltfläche (20 % → volle Größe, cubic-bezier(.32,.72,0,1)) und schrumpfen in 0,25 s dorthin zurück
// (Abbild .zu-geist, der Baustein selbst ist sofort weg); Schließen mitten im Öffnen ab der aktuellen Größe; ‚Bewegung reduzieren‘: nur Überblenden
// 0,2 s; Endlage wie ohne Bewegung. Geprüft wird die Animation selbst (Schlüsselbilder, Dauer, Kurve, Ursprung = Mitte der Schaltfläche) – unabhängig
// davon, wie schnell die Bildwechsel kommen –, dazu die Größe beim Einfügen und nach dem Ende (warteBis, keine festen Pausen, M-10).
// menue: Schaltfläche eines Menüs (M-1 bis M-3, M-7, M-8, M-11 je nach Seite); untermenue: Text eines Menüpunkts mit Untermenü (M-4); kontext: Funktion,
// die ein Kontextmenü öffnet (M-5); blase: Funktion, die eine Sprechblase öffnet (M-6); drehen: [breite, hoehe] der anderen Lage (M-8);
// gross: die Seite steht ab AX1 – langes Drücken auf die Menü-Schaltfläche zeigt die Großanzeige, beim Loslassen wächst das Menü (M-9).
export const WACHS = { kurve: 'cubic-bezier(0.32, 0.72, 0, 1)', auf: 350, zu: 250, ruhig: 200, von: 0.2, bis: 0.6 };
export async function checkWachsen(p, { menue = null, untermenue = null, kontext = null, blase = null, drehen = null, gross = false, where = '' } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-4.13 ${t}`);
  const ruhig = await p.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  // Beim Einfügen eines Menüs bzw. einer Sprechblase und eines Abbilds festhalten: Größe (Maßstab), Deckkraft, Animation, Ursprung, Mitte der Schaltfläche
  await p.evaluate(() => {
    window.__wachs?.disconnect();
    const skala = t => { if (!t || t === 'none') return 1; const m = t.match(/matrix\(([^,]+),/); return m ? +m[1] : 1; };
    const lage = el => { const x = parseFloat(el.style.left), y = parseFloat(el.style.top), b = el.getBoundingClientRect();
      return { left: Number.isFinite(x) ? x : b.left, top: Number.isFinite(y) ? y : b.top }; };
    window.__wachsInfo = el => {
      const a = el.getAnimations().find(x => x.effect?.getKeyframes) || null, k = a?.effect.getKeyframes() || [], t = a?.effect.getTiming() || {};
      // Schaltfläche: hervorgehoben (.on); beim Abbild (data-von) die beim Öffnen gemerkte – beim Einfügen des Abbilds ist .on schon weg
      const von = el.dataset.von || el.className, sub = /\bsubmenu\b/.test(von), merk = window.__wachsAnker ||= {};
      const cs = getComputedStyle(el), on = el.classList.contains('zu-geist') ? merk[sub ? 'sub' : 'haupt'] : sub ? document.querySelector('.menu:not(.submenu) .mi.on')
        : (() => { // die Schaltfläche des Menüs trägt aria-expanded, die der Sprechblase nur .on – bei mehreren die nächste
          const b = el.getBoundingClientRect(), nah = e => { const r = e.getBoundingClientRect(); return Math.hypot(Math.max(0, r.left - b.right, b.left - r.right), Math.max(0, r.top - b.bottom, b.top - r.bottom)); };
          const frei = q => [...document.querySelectorAll(q)].filter(e => !e.closest('.menu, .pop, .zu-geist') && e.getClientRects().length);
          const c = el.classList.contains('pop') ? frei('.on') : frei('[aria-expanded="true"]').length ? frei('[aria-expanded="true"]') : frei('.on');
          return c.sort((x, y) => nah(x) - nah(y))[0]; })();
      if (!el.classList.contains('zu-geist')) merk[sub ? 'sub' : 'haupt'] = on;
      const l = lage(el), ar = on?.isConnected && on.getClientRects().length ? on.getBoundingClientRect() : null, o = cs.transformOrigin.split(' ').map(parseFloat);
      return { art: el.classList.contains('zu-geist') ? 'geist' : el.classList.contains('pop') ? 'blase' : el.classList.contains('submenu') ? 'untermenue' : el.classList.contains('kontext') ? 'kontext' : 'menue', von,
        skala: skala(cs.transform), deck: +cs.opacity, dauer: t.duration ?? null, kurve: t.easing ?? null, fill: t.fill ?? null,
        k0: k[0] ? { transform: k[0].transform ?? null, opacity: k[0].opacity ?? null } : null, k1: k.at(-1) ? { transform: k.at(-1).transform ?? null, opacity: k.at(-1).opacity ?? null } : null,
        ursprung: o, anker: ar ? [ar.left + ar.width / 2 - l.left, ar.top + ar.height / 2 - l.top] : null,
        bedienbar: el.classList.contains('zu-geist') ? !(el.inert && el.getAttribute('aria-hidden') === 'true' && getComputedStyle(el).pointerEvents === 'none') : true };
    };
    window.__wachsLog = [];
    window.__wachs = new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1 && n.matches('.menu, .pop, .zu-geist')) window.__wachsLog.push(window.__wachsInfo(n)); });
    window.__wachs.observe(document.body, { childList: true, subtree: true });
    const d = document.querySelector('dialog[open]'); if (d) window.__wachs.observe(d, { childList: true, subtree: true });
  });
  const log = () => p.evaluate(() => window.__wachsLog.splice(0));
  // ruhig: kein Abbild mehr, und kein Menü bzw. keine Sprechblase hat eine Animation, die nicht beendet ist (WebKit meldet eine eben gestartete
  // Animation nicht immer als ‚running‘ – deshalb je Element und alles außer ‚finished‘)
  // WebKit setzt nach dem Ende einer Animation den Stil erst im nächsten Bild zurück – deshalb auch Größe 1 und Deckkraft 1 abwarten
  const ruht = (was, max = 3000) => warteBis(p, () => !document.querySelector('.zu-geist') && ![...document.querySelectorAll('.menu, .pop')].some(e => {
    const cs = getComputedStyle(e); return e.getAnimations().some(a => a.playState !== 'finished') || cs.transform !== 'none' || +cs.opacity !== 1; }), { was, max });
  const endlage = sel => p.evaluate(sel => { const el = document.querySelector(sel); if (!el) return null; const b = el.getBoundingClientRect(), cs = getComputedStyle(el);
    return { dx: Math.abs(b.left - parseFloat(el.style.left)), dy: Math.abs(b.top - parseFloat(el.style.top)), dw: Math.abs(b.width - el.offsetWidth), dh: Math.abs(b.height - el.offsetHeight),
      transform: cs.transform, deck: +cs.opacity, drin: b.left >= -0.5 && b.top >= -0.5 && b.right <= innerWidth + 0.5 && b.bottom <= innerHeight + 0.5 }; }, sel);
  const r2 = x => Math.round(x * 100) / 100;
  // Öffnen: wächst aus der Schaltfläche (bzw. blendet bei ‚Bewegung reduzieren‘ nur über)
  const pruefeAuf = (x, wo) => {
    if (!x) { E(`${wo}: öffnet sich nicht`); return; }
    if (ruhig) {
      if (x.dauer !== WACHS.ruhig || x.k0?.transform || x.k1?.transform || +x.k0?.opacity !== 0) E(`APD-62/M-7 ${wo}: mit ‚Bewegung reduzieren‘ nicht nur Überblenden in 0,2 s (Dauer ${x.dauer}, Größe ${x.k0?.transform ?? '–'} → ${x.k1?.transform ?? '–'})`);
      if (Math.abs(x.skala - 1) > 0.001) E(`APD-62/M-7 ${wo}: mit ‚Bewegung reduzieren‘ ändert sich die Größe (${r2(x.skala)})`);
      return;
    }
    if (x.dauer !== WACHS.auf || x.kurve !== WACHS.kurve) E(`APD-62/M-1 ${wo}: wächst in ${x.dauer} ms mit ${x.kurve} statt 350 ms mit ${WACHS.kurve}`);
    if (!/scale\(0?\.2\)/.test(x.k0?.transform || '') || +x.k0?.opacity !== 0 || !/^(none|)$/.test(x.k1?.transform || '') || +x.k1?.opacity !== 1) E(`APD-62/M-1 ${wo}: wächst nicht von 20 % auf volle Größe (${x.k0?.transform} → ${x.k1?.transform})`);
    if (Math.abs(x.skala - WACHS.von) > 0.05) E(`APD-62/M-1 ${wo}: beim Öffnen ${Math.round(x.skala * 100)} % groß statt 20 %`);
    if (x.fill && x.fill !== 'none' && x.fill !== 'auto') E(`APD-62/M-1 ${wo}: die Animation bleibt stehen (fill ${x.fill}) – die Endlage wäre nicht die ohne Bewegung`);
    if (!x.anker) E(`APD-62/M-1 ${wo}: keine hervorgehobene Schaltfläche gefunden`);
    else if (Math.abs(x.ursprung[0] - x.anker[0]) > 2 || Math.abs(x.ursprung[1] - x.anker[1]) > 2) E(`APD-62/M-1 ${wo}: wächst nicht aus der Mitte der Schaltfläche (Ursprung ${x.ursprung.map(Math.round).join('/')} statt ${x.anker.map(Math.round).join('/')})`);
  };
  const pruefeZu = (x, wo, vonSkala = 1) => {
    if (!x) { E(`APD-62/M-2 ${wo}: kein schrumpfendes Abbild`); return; }
    if (x.bedienbar) E(`APD-62/M-2 ${wo}: das Abbild ist bedienbar oder für VoiceOver sichtbar`);
    if (ruhig) { if (x.dauer !== WACHS.ruhig || x.k1?.transform) E(`APD-62/M-7 ${wo}: mit ‚Bewegung reduzieren‘ nicht nur Ausblenden in 0,2 s (Dauer ${x.dauer}, ${x.k1?.transform ?? '–'})`); return; }
    if (x.dauer !== WACHS.zu) E(`APD-62/M-2 ${wo}: schrumpft in ${x.dauer} ms statt 250 ms`);
    if (!/scale\(0?\.6\)/.test(x.k1?.transform || '') || +x.k1?.opacity !== 0) E(`APD-62/M-2 ${wo}: schrumpft nicht zur Schaltfläche (Ende ${x.k1?.transform}, Deckkraft ${x.k1?.opacity})`);
    if (Math.abs(x.skala - vonSkala) > 0.03) E(`APD-62/M-3 ${wo}: das Schrumpfen beginnt bei ${Math.round(x.skala * 100)} % statt bei ${Math.round(vonSkala * 100)} % (Sprung)`);
    if (x.anker && (Math.abs(x.ursprung[0] - x.anker[0]) > 2 || Math.abs(x.ursprung[1] - x.anker[1]) > 2)) E(`APD-62/M-2 ${wo}: schrumpft nicht zur Mitte der Schaltfläche (Ursprung ${x.ursprung.map(Math.round).join('/')} statt ${x.anker.map(Math.round).join('/')})`);
  };
  const pruefeEnde = async (sel, wo, fall = 'APD-62/M-1') => {
    const m = await ruht(`${wo}: Bewegung zu Ende`); if (m) E(`APD-62/M-10 ${m}`);
    const e = await endlage(sel);
    if (!e) { E(`${fall} ${wo}: nach der Bewegung nicht mehr offen`); return; }
    if (e.transform !== 'none' || e.deck !== 1 || e.dx > 0.6 || e.dy > 0.6 || e.dw > 0.6 || e.dh > 0.6) E(`${fall} ${wo}: Endlage nicht wie ohne Bewegung (Versatz ${r2(e.dx)}/${r2(e.dy)}, Größe ±${r2(e.dw)}/${r2(e.dh)}, ${e.transform}, Deckkraft ${e.deck})`);
    if (!e.drin) E(`${fall} ${wo}: nach der Bewegung nicht ganz auf dem Bildschirm`);
  };
  const zuMit = async (wie, wo) => {
    const vorher = await p.evaluate(() => [...document.querySelectorAll('.menu, .pop')].length);
    if (wie === 'esc') await p.keyboard.press('Escape');
    else if (wie === 'daneben') { const vp = p.viewportSize(); await p.mouse.click(vp.width - 6, vp.height - 6); }
    else await wie();
    const nach = await p.evaluate(() => [...document.querySelectorAll('.menu, .pop')].length);
    if (nach >= vorher) E(`APD-62/M-2 ${wo}: schließt nicht sofort (der Baustein bleibt bis zum Ende der Bewegung)`);
  };
  if (menue) {
    // M-1: Öffnen
    await log(); await p.click(menue);
    let l = await log();
    pruefeAuf(l.find(x => x.art === 'menue'), `Menü ${menue}`);
    await pruefeEnde('.menu:not(.submenu)', `Menü ${menue}`);
    // M-2: Esc schrumpft zurück, Fokus wie heute auf der Schaltfläche
    await zuMit('esc', `Menü ${menue} (Esc)`);
    l = await log();
    pruefeZu(l.find(x => x.art === 'geist'), `Menü ${menue} (Esc)`);
    if (!await p.evaluate(sel => document.activeElement === document.querySelector(sel), menue)) E(`APD-62/M-2 Menü ${menue}: nach Esc liegt der Fokus nicht auf der Schaltfläche (R-1.9)`);
    let m = await ruht(`Menü ${menue}: Abbild weg`); if (m) E(`APD-62/M-2 ${m}`);
    // M-2: daneben tippen
    await p.click(menue); await ruht(`Menü ${menue}: offen`); await log();
    await zuMit('daneben', `Menü ${menue} (daneben)`);
    pruefeZu((await log()).find(x => x.art === 'geist'), `Menü ${menue} (daneben)`);
    m = await ruht(`Menü ${menue}: Abbild weg`); if (m) E(`APD-62/M-2 ${m}`);
    // M-3: Schließen mitten im Öffnen – Größe direkt vor dem Schließen = Anfang des Schrumpfens (in einem Zug in der Seite)
    if (!ruhig) {
      // die Bewegung wird bei 150 ms angehalten (WebKit lässt Bildwechsel unter Last aus – eine natürliche Mitte wäre Zufall), dann Esc im selben Zug
      await p.click(menue);
      const w = await warteBis(p, () => !!document.querySelector('.menu:not(.submenu)')?.getAnimations()[0], { was: 'Menü wächst', max: 2000 });
      if (w) E(`APD-62/M-3 ${w}`);
      await log();
      const s = await p.evaluate(() => { const el = document.querySelector('.menu:not(.submenu)'), a = el.getAnimations()[0]; if (a) { a.pause(); a.currentTime = 150; }
        const t = getComputedStyle(el).transform, m = t.match(/matrix\(([^,]+),/), s0 = m ? +m[1] : 1;
        (document.activeElement || document.body).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true }));
        return { s0, offen: !!document.querySelector('.menu:not(.submenu)') }; });
      if (s.offen) E('APD-62/M-3 Esc mitten im Öffnen schließt das Menü nicht');
      if (s.s0 > 0.99) E('APD-62/M-3 das Menü war beim Schließen schon ganz offen – kein Fall mitten im Öffnen');
      pruefeZu((await log()).find(x => x.art === 'geist'), `Menü ${menue} (mitten im Öffnen)`, s.s0);
      m = await ruht(`Menü ${menue}: Abbild weg`); if (m) E(`APD-62/M-3 ${m}`);
    }
    // M-4: Untermenü wächst aus seinem Menüpunkt, Esc schrumpft es dorthin zurück
    if (untermenue) {
      await p.click(menue); await ruht('Menü offen'); await log();
      await p.locator('.menu:not(.submenu) .mi', { hasText: untermenue }).first().click();
      pruefeAuf((await log()).find(x => x.art === 'untermenue'), `Untermenü ‚${untermenue}‘`);
      await pruefeEnde('.menu.submenu', `Untermenü ‚${untermenue}‘`, 'APD-62/M-4');
      await zuMit('esc', `Untermenü ‚${untermenue}‘`);
      pruefeZu((await log()).find(x => x.art === 'geist'), `Untermenü ‚${untermenue}‘`);
      if (!await p.evaluate(() => !!document.querySelector('.menu:not(.submenu)'))) E(`APD-62/M-4 Esc im Untermenü ‚${untermenue}‘ schließt auch das Menü`);
      await p.keyboard.press('Escape'); await ruht('Menü zu');
    }
    // M-8: Drehen, während das Menü wächst – Endzustand wie ohne Bewegung
    if (drehen) {
      const vp = p.viewportSize();
      await p.click(menue); await p.setViewportSize({ width: drehen[0], height: drehen[1] });
      await pruefeEnde('.menu:not(.submenu)', `Menü ${menue} gedreht beim Wachsen`, 'APD-62/M-8');
      await p.setViewportSize(vp);
      await pruefeEnde('.menu:not(.submenu)', `Menü ${menue} zurückgedreht`, 'APD-62/M-8');
      await p.keyboard.press('Escape'); await ruht('Menü zu');
    }
    // M-9: Großanzeige – langes Drücken auf die Menü-Schaltfläche zeigt sie, beim Loslassen öffnet das Menü und wächst wie sonst
    if (gross) {
      await log();
      const r = await finger(p, menue, [['warte', 700], ['merke', 'lang']], { fangen: false });
      if (!r.gemerkt?.lang?.gross) E(`APD-62/M-9 langes Drücken auf ${menue} zeigt die Großanzeige nicht (R-2.6)`);
      const w = await warteBis(p, () => !!document.querySelector('.menu:not(.submenu)') && !document.querySelector('.ad-largecontentviewer'), { was: 'Menü nach der Großanzeige', max: 2000 });
      if (w) E(`APD-62/M-9 ${w}`);
      else { pruefeAuf((await log()).find(x => x.art === 'menue'), `Menü ${menue} nach der Großanzeige`); await pruefeEnde('.menu:not(.submenu)', `Menü ${menue} nach der Großanzeige`, 'APD-62/M-9'); }
      await p.keyboard.press('Escape'); await ruht('Menü zu');
    }
  }
  // M-5: Kontextmenü wächst aus der Kachel; Menüpunkt schließt es
  if (kontext) {
    await log(); await kontext();
    const w = await warteBis(p, () => !!document.querySelector('.menu.kontext'), { was: 'Kontextmenü offen', max: 2000 });
    if (w) E(`APD-62/M-5 ${w}`);
    else {
      pruefeAuf((await log()).find(x => x.art === 'kontext'), 'Kontextmenü');
      await pruefeEnde('.menu.kontext', 'Kontextmenü', 'APD-62/M-5');
      await zuMit('esc', 'Kontextmenü');
      pruefeZu((await log()).find(x => x.art === 'geist'), 'Kontextmenü');
      const m = await ruht('Kontextmenü: Abbild weg'); if (m) E(`APD-62/M-5 ${m}`);
    }
  }
  // M-6: Sprechblase wächst aus der Schaltfläche, ‚Abbrechen‘ schrumpft zurück
  if (blase) {
    await log(); await blase();
    const w = await warteBis(p, () => !!document.querySelector('.pop'), { was: 'Sprechblase offen', max: 2000 });
    if (w) E(`APD-62/M-6 ${w}`);
    else {
      pruefeAuf((await log()).find(x => x.art === 'blase'), 'Sprechblase');
      await pruefeEnde('.pop', 'Sprechblase', 'APD-62/M-6');
      await zuMit(() => p.locator('.pop button', { hasText: /^Abbrechen$/ }).first().click(), 'Sprechblase (Abbrechen)');
      pruefeZu((await log()).find(x => x.art === 'geist'), 'Sprechblase (Abbrechen)');
      const m = await ruht('Sprechblase: Abbild weg'); if (m) E(`APD-62/M-6 ${m}`);
    }
  }
  await p.evaluate(() => { window.__wachs?.disconnect(); window.__wachs = null; });
  return errors;
}

// R-7.8 Wischaktionen der Kacheln (seit 4.60.0, APD-30; Testfall-Liste notes/APD-30 Wischaktionen Testfall-Liste.md W-1 bis W-79, soweit automatisch und
// ohne Daten der App) – die AD-Bean swipeactions (APD-136, R-1.13) samt eingegrauter, sperrender Sprechblase (R-1.4, APD-30/V-7, V-8). Optionen:
//   bean: Ausdruck in der Seite, der die Bean der App liefert (z. B. 'swipe'); aktionen: Ausdruck der Aktionsfunktion (dieselbe wie für das Kontextmenü)
//   liste: die Liste (#side); kacheln: Selektor der wischbaren Kacheln wie in der App; kachel, kachel2: zwei sichtbare Kacheln (Selektoren)
//   titel: Titel in der Kachel (W-1: bleibt teilweise sichtbar); kopf: Schaltfläche im Kopf der Liste, der ein Menü öffnet (W-43: Tipp schließt die Kachel
//   und wirkt sofort, APD-30/V-12; W-23: bei offener Sprechblase ändert er nichts)
//   inhalt: { x, y } – eine Stelle im Inhalt neben der Liste (iPad) oder null (W-5: schließt); nicht: Selektoren in der Liste ohne Wischen (W-37;
//   der erste ist für W-5 eine Fläche ‚daneben in der Liste‘)
//   seitenleiste: { aus, ein } – panel-left in der Liste und die Schaltfläche, der sie wieder einblendet (iPad, W-42), oder null
//   neuaufbau: Ausdruck, der die Liste neu aufbaut (W-77); einstellen: Funktion, die das Fenster der ersten Aktion prüft (W-12, gibt Fehler zurück)
//   messe(name): Grundregeln im aktuellen Zustand (pruefe.mjs – t.schritt); ende: zum Schluss W-75, W-76 (über 60 % rastet offen ein), W-78, W-79 mit eigenen
//   Beans – danach wischt die Bean der App nicht mehr (die Seite schließen)
// Gibt die Fehler zurück, je mit Regelnummer.
const WISCH_HELFER = () => {
  if (window.__wisch) return;
  const warte = ms => new Promise(r => setTimeout(r, ms));
  const el = s => typeof s === 'string' ? document.querySelector(s) : s;
  // Zug mit dem Finger (Zeiger-Ereignisse wie Safari: Ziel bleibt das Element unter dem Aufsetzen, danach der Klick als eigene Aufgabe)
  window.__wisch = async (sel, wege, o = {}) => {
    const k = el(sel); if (!k) return { fehlt: String(sel) };
    const r = k.getBoundingClientRect(), x0 = o.x ?? r.left + Math.min(r.width * 0.7, r.width - 24), y0 = o.y ?? r.top + r.height / 2, id = 4400;
    const ev = (typ, x, y, prim = true, pid = id) => k.dispatchEvent(new PointerEvent(typ, { pointerId: pid, pointerType: o.maus ? 'mouse' : 'touch', isPrimary: prim,
      clientX: x, clientY: y, button: 0, buttons: /up|cancel/.test(typ) ? 0 : 1, bubbles: true, cancelable: typ !== 'pointercancel', composed: true }));
    let klicks = 0, verhindert = false, x = x0, y = y0; const h = () => klicks++; k.addEventListener('click', h);
    const merk = {};
    ev('pointerdown', x0, y0);
    for (const w of wege) {
      if (w === 'zweiter') { ev('pointerdown', x + 40, y, false, id + 1); continue; }
      if (!Array.isArray(w)) { if (w.warte) await warte(w.warte); if (w.merke) merk[w.merke] = window.__wischStand(o.kachel || k); continue; }
      await warte(16); x = x0 + w[0]; y = y0 + w[1]; ev('pointermove', x, y);
      const t = new Event('touchmove', { bubbles: true, cancelable: true }); k.dispatchEvent(t); verhindert ||= t.defaultPrevented;
    }
    if (o.offenLassen) { window.__wischZug = { ende: async abbruch => { ev(abbruch ? 'pointercancel' : 'pointerup', x, y); await warte(30); k.removeEventListener('click', h); return { klicks }; } }; return { verhindert, merk }; }
    if (o.halten) await warte(o.halten);
    if (o.abbruch) ev('pointercancel', x, y);
    else { await warte(16); ev('pointerup', x, y); await warte(4); if (k.isConnected) k.click(); }
    await warte(30); k.removeEventListener('click', h);
    return { klicks, verhindert, merk };
  };
  const matrix = e => { const t = getComputedStyle(e).transform; return t && t !== 'none' ? new DOMMatrix(t) : new DOMMatrix(); };
  window.__wischStand = sel => {
    const k = el(sel), b = (0, eval)(window.__wischBean), l = el(window.__wischListe).getBoundingClientRect(), m = matrix(k);
    return { offen: !!b.openRow, offenIst: b.openRow === k, tx: Math.round(m.e), boxen: document.querySelectorAll('.ad-swipeactions-actions').length,
      liste: { l: l.left, r: l.right, t: l.top, b: l.bottom }, highlighted: k.classList.contains('highlighted') || k.classList.contains('lifted'),
      kachel: (r => ({ l: r.left, r: r.right, t: r.top, b: r.bottom }))(k.getBoundingClientRect()),
      kapseln: [...document.querySelectorAll('.ad-swipeactions-button')].map(c => { const r = c.getBoundingClientRect(), e = c.parentElement, w = e.querySelector('.ad-swipeactions-title'), me = matrix(e);
        return { label: c.getAttribute('aria-label'), rot: c.classList.contains('destructive'), l: r.left, r: r.right, t: r.top, b: r.bottom, w: c.offsetWidth, h: c.offsetHeight,
          el: (q => ({ l: q.left, r: q.right }))(e.getBoundingClientRect()), op: +getComputedStyle(e).opacity, sc: +Math.hypot(me.a, me.b).toFixed(3), wort: w?.textContent, wortGanz: !!w && w.scrollWidth <= w.clientWidth + 1 && w.scrollHeight <= w.clientHeight + 1,
          wortR: w && (q => ({ l: q.left, r: q.right, t: q.top, b: q.bottom }))(w.getBoundingClientRect()),
          icon: c.querySelector('svg')?.getAttribute('aria-hidden'), bg: getComputedStyle(c).backgroundColor, inKachel: k.contains(c), knopfImKnopf: !!c.parentElement.closest('button'),
          oben: c.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)) }; }),
      pop: document.querySelector('.pop:not(.zu-geist) p')?.textContent || null, menu: !!document.querySelector('.menu:not(.zu-geist)'), dlg: !!document.querySelector('dialog[open]'),
      titel: document.querySelector('.ad-navigationbar-title')?.textContent || '', nav: /(^|\s)nav-/.test(document.documentElement.className) };
  };
  window.__wischStile = () => [...document.querySelectorAll('.ad-swipeactions-row, .ad-swipeactions-actions, .ad-swipeactions-actions *')]
    .map(e => Object.fromEntries([...e.style].map(n => [n, e.style.getPropertyValue(n)])));
};
const farbeVon = (p, v) => p.evaluate(v => { const d = document.createElement('div'); d.style.background = `var(${v})`; document.body.append(d); const c = getComputedStyle(d).backgroundColor; d.remove(); return c; }, v);
// Seit 4.71.0 (RLB-126, R-7.10, R-4.12 Ausnahme): frage – die rote Aktion fragt zuerst (Standard true). false: sie verschiebt ohne Abfrage nach ‚Zuletzt
// gelöscht‘ – die Teile mit der Sprechblase (W-13, W-14, W-20, W-22 bis W-25, W-78) entfallen hier; die App prüft sie mit checkWischen in der Liste
// ‚Zuletzt gelöscht‘ (‚Endgültig löschen‘ fragt). einstellen: false – die erste Aktion öffnet kein Fenster (z. B. ‚Wiederherstellen‘), W-12 entfällt.
export async function checkWischen(p, { bean, aktionen, liste = '#side', kacheln, kachel, kachel2, titel = 'b', kopf = null, inhalt = null, nicht = [], neuaufbau = null,
  seitenleiste = null, einstellen = null, frage = true, messe = async () => {}, ende = false, where = '' } = {}) {
  const errors = [], E = (t, r = 'R-7.8') => errors.push(`${where ? where + ': ' : ''}${r} ${t}`);
  const alles = () => p.evaluate(() => JSON.stringify(Object.keys(localStorage).sort().map(k => [k, localStorage.getItem(k)])));
  const ruhig = async () => { await warteBis(p, () => !document.getAnimations().some(a => a.playState === 'running'), { max: 3000 }); await wait(p, 30); };
  const stand = (sel = kachel) => p.evaluate(s => window.__wischStand(s), sel);
  const wisch = async (sel, wege, o = {}) => { const r = await p.evaluate(([s, w, o]) => window.__wisch(s, w, o), [sel, wege, o]); await ruhig(); return r; };
  const weg = (dx, dy = 0, n = 10) => Array.from({ length: n }, (_, i) => [Math.round(dx * (i + 1) / n), Math.round(dy * (i + 1) / n)]);
  const zu = async () => { await p.evaluate(() => { const b = (0, eval)(window.__wischBean); b.close(); }); await ruhig(); };
  const tippe = async (x, y) => { await p.mouse.click(x, y); await ruhig(); await wait(p, 120); };
  const mitte = s => p.evaluate(s => { const r = document.querySelector(s)?.getBoundingClientRect(); return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; }, s);
  try {
    await p.evaluate(WISCH_HELFER);
    await p.evaluate(([b, l]) => { window.__wischBean = b; window.__wischListe = l; }, [bean, liste]);
    const ruhigMotion = await p.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
    const eintr = await p.evaluate(([a, s]) => (0, eval)(a)(document.querySelector(s)).filter(x => x && typeof x === 'object').map(x => ({ label: x.label, kurz: x.shortTitle, red: !!x.red })), [aktionen, kachel]);
    if (eintr.length < 1) { E(`${kachel}: die App nennt keine Aktionen – die Prüfung prüft nichts`); return errors; }
    // seit 4.68.0 (RLB-125: drei Kapseln Einstellen, Sperren, Löschen): Wischwege wachsen mit der offenen Breite – die Werte gelten für zwei Kapseln (165 px)
    const B0 = eintr.length * 66 + (eintr.length + 1) * 11, W = v => Math.round(v * Math.max(1, B0 / 165));
    const masse = await p.evaluate(() => (0, eval)(window.__wischBean).metrics);
    // W-74 (R-1.13): die Liste trägt die Bean · W-59, W-64 (R-1.8): geschlossen keine Kapsel im Dokument, die Kachel bleibt eine Schaltfläche
    const a0 = await p.evaluate(([l, k]) => ({ bean: document.querySelector(l)?.dataset.adBean, kapseln: document.querySelectorAll('.ad-swipeactions-button').length,
      knopf: document.querySelector(k)?.matches('button, [role=button]'), name: (document.querySelector(k)?.getAttribute('aria-label') || document.querySelector(k)?.textContent || '').trim().length > 0 }), [liste, kachel]);
    if (a0.bean !== 'swipeactions') E(`W-74 ${liste} trägt nicht data-ad-bean="swipeactions" (ist ${a0.bean})`, 'R-1.13');
    if (a0.kapseln) E(`W-59 bei geschlossener Kachel stehen ${a0.kapseln} Kapseln im Dokument (VoiceOver und Tastatur erreichen sie)`, 'R-1.8');
    if (!a0.knopf || !a0.name) E(`W-64 die Kachel ${kachel} ist keine Schaltfläche mit Namen`, 'R-1.8');
    let s0 = await alles();
    const titel0 = (await stand()).titel;

    // W-1: 100 px nach links – rastet ein; zwei Kapseln (≥ 66 × 44) mit Wort, ganz in der Liste und im Bild; der Titel bleibt teilweise sichtbar
    const r1 = await wisch(kachel, [...weg(W(-50), 0, 5), { merke: 'w40' }, ...weg(W(-100), 0, 10).slice(5), { merke: 'w100' }]);
    let st = await stand();
    // seit 4.71.0 (RLB-126/J-8): ist ein Wort breiter als die Kapsel (‚Wiederherstellen‘), rückt die Bean die Kapseln weiter auseinander – die feste Breite gilt dann nicht
    const offenSoll = await p.evaluate(bw => { const ts = document.documentElement.dataset.ts; if (ts && ts !== 'l') return false;
      return ![...document.querySelectorAll('.ad-swipeactions-title')].some(w => { const r = document.createRange(); r.selectNodeContents(w); return r.getBoundingClientRect().width > bw + 0.5; }); }, masse.buttonWidth) ? B0 : null;   // n × 66 + (n + 1) × 11 – 165 bei zwei Kapseln (seit 4.60.2, P-108; seit 4.68.0 je Zahl der Kapseln)
    if (!st.offenIst) E(`W-1 100 px gewischt: Kachel nicht offen (tx ${st.tx})`);
    else {
      if (offenSoll && -st.tx !== offenSoll) E(`W-1 offen bei ${-st.tx} px statt ${offenSoll}`);
      if (st.kapseln.length !== eintr.length) E(`W-1 ${st.kapseln.length} Kapseln statt ${eintr.length}`);
      st.kapseln.forEach((c, i) => {
        if (c.w < masse.buttonWidth || c.h < masse.buttonHeight) E(`W-1/W-61 Kapsel ‚${c.label}‘ ${c.w} × ${c.h} statt mindestens ${masse.buttonWidth} × ${masse.buttonHeight}`);
        if (c.wort !== eintr[i].kurz || !c.wortGanz) E(`W-1 Wort unter der Kapsel ‚${c.wort}‘ ${c.wortGanz ? '' : 'abgeschnitten '}statt ‚${eintr[i].kurz}‘`);
        if (c.label !== eintr[i].label) E(`W-60 Kapsel ${i + 1} heißt für VoiceOver ‚${c.label}‘ statt ‚${eintr[i].label}‘ (gleiche Reihenfolge wie im Kontextmenü)`, 'R-1.8');
        if (c.icon !== 'true') E(`W-60 Symbol der Kapsel ‚${c.label}‘ nicht aria-hidden`, 'R-1.8');
        for (const q of [c, c.wortR]) if (q.l < st.liste.l - 0.5 || q.r > st.liste.r + 0.5 || q.l < -0.5 || q.r > p.viewportSize().width + 0.5) E(`W-1 Kapsel ‚${c.label}‘ ragt aus der Liste bzw. dem Bild (${Math.round(q.l)}–${Math.round(q.r)}, Liste ${Math.round(st.liste.l)}–${Math.round(st.liste.r)})`);
        if (c.inKachel || c.knopfImKnopf) E(`W-64 Kapsel ‚${c.label}‘ liegt in der Kachel bzw. in einer Schaltfläche`, 'R-1.8');
        if (!c.oben) E(`W-1 Kapsel ‚${c.label}‘ ist verdeckt (antippen trifft sie nicht)`);
        if (i && c.l - st.kapseln[i - 1].r < masse.gap - 0.5) E(`W-61 Abstand zwischen den Kapseln ${Math.round(c.l - st.kapseln[i - 1].r)} px statt mindestens ${masse.gap}`);
      });
      // W-3: Reihenfolge und Rot wie im Kontextmenü – die zerstörende ganz außen; W-55: Farben aus den Variablen (rote wie rote Schaltflächen, sonst wie runde)
      const rot = await farbeVon(p, '--danger-fill'), knopf = await farbeVon(p, '--btn');
      errors.push(...await checkPressPosition(p, { where: `${where ? where + ', ' : ''}Wischaktionen offen` }));   // seit 5.19.1 (APD-124/B-17)
      st.kapseln.forEach((c, i) => { if (c.rot !== eintr[i].red) E(`W-3 Kapsel ‚${c.label}‘ ${c.rot ? 'rot' : 'nicht rot'} – im Kontextmenü ${eintr[i].red ? 'rot' : 'nicht rot'}`);
        if (c.bg !== (c.rot ? rot : knopf)) E(`W-55 Kapsel ‚${c.label}‘ Farbe ${c.bg} statt ${c.rot ? '--danger-fill' : '--btn'} (${c.rot ? rot : knopf})`); });
      if (eintr.some(x => x.red) && !eintr.at(-1).red) E('W-3 die zerstörende Aktion steht nicht ganz außen (letzter Eintrag)');
      const tt = await p.evaluate(([k, t, l]) => { const e = document.querySelector(k)?.querySelector(t), r = e?.getBoundingClientRect(), L = document.querySelector(l).getBoundingClientRect(); return e ? r.right > L.left + 4 && r.width > 0 : null; }, [kachel, titel, liste]);
      if (tt === false) E('W-1 vom Titel der offenen Kachel ist nichts mehr zu sehen');
      // W-9: Wischen tippt nie an
      if (r1.klicks || st.dlg || st.menu || st.highlighted || st.titel !== titel0) E(`W-9 Wischen tippt an (Klicks ${r1.klicks}, Fenster ${st.dlg}, Menü ${st.menu}, gedrückt ${st.highlighted}, Titel ‚${st.titel}‘)`);
      // W-62: zwischen zwei Lagen ändern sich nur transform und opacity
      const z1 = r1.merk.w40, z2 = r1.merk.w100;
      if (!(z1?.tx < 0)) E(`W-1 die Kachel folgt dem Finger nicht (nach 50 px: tx ${z1?.tx})`);
      if (z1 && z2 && z1.kapseln.at(-1) && z2.kapseln.at(-1) && !ruhigMotion && !(z1.kapseln.at(-1).sc < z2.kapseln.at(-1).sc)) E(`W-7 die äußere Kapsel wächst beim Herauswischen nicht (Größe ${z1.kapseln.at(-1).sc} → ${z2.kapseln.at(-1).sc})`);
      await messe('W-1 Kachel offen');
      // W-60: Tab erreicht die Kapseln in ihrer Reihenfolge; W-11: Esc schließt, der Fokus geht zurück auf die Kachel
      await p.evaluate(k => document.querySelector(k).focus({ preventScroll: true }), kachel);
      const tabs = [];
      for (let i = 0; i < eintr.length; i++) { await p.keyboard.press('Tab'); tabs.push(await p.evaluate(() => document.activeElement?.getAttribute('aria-label'))); }
      if (JSON.stringify(tabs) !== JSON.stringify(eintr.map(x => x.label))) E(`W-60 Tab erreicht ${JSON.stringify(tabs)} statt ${JSON.stringify(eintr.map(x => x.label))}`, 'R-1.8');
      await p.keyboard.press('Escape'); await ruhig();
      st = await stand();
      if (st.offen || st.boxen || st.tx) E(`W-11 Esc schließt die offene Kachel nicht (offen ${st.offen}, tx ${st.tx})`, 'R-4.7');
      if (!await p.evaluate(k => document.activeElement === document.querySelector(k), kachel)) E('W-11 nach Esc liegt der Fokus nicht auf der Kachel', 'R-1.8');
      if (st.dlg || st.menu) E('W-11 Esc öffnet bzw. schließt sonst etwas');
    }
    // W-2: 60 px – federt zurück
    await wisch(kachel, weg(W(-60), 0, 6));
    st = await stand();
    if (st.offen || st.tx || st.boxen) E(`W-2 nach 60 px federt die Kachel nicht zurück (tx ${st.tx}, offen ${st.offen})`);
    // W-4: auf die offene Kachel tippen – gleitet zurück, nichts geöffnet
    await wisch(kachel, weg(W(-100)));
    st = await stand();
    if (st.offenIst) {
      await tippe(Math.max(st.liste.l + 6, st.kachel.r - 30), (st.kachel.t + st.kachel.b) / 2);
      const s4 = await stand();
      if (s4.offen || s4.tx) E('W-4 Tippen auf die offene Kachel schließt sie nicht');
      if (s4.titel !== titel0 || s4.dlg || s4.menu) E(`W-4 Tippen auf die offene Kachel öffnet etwas (Titel ‚${s4.titel}‘, Fenster ${s4.dlg}, Menü ${s4.menu})`);
    } else E('W-4 Kachel öffnet nicht');
    // W-5: daneben in der Liste tippen (andere Kachel, Fläche ohne Bedienelement) schließt nur; im Inhalt schließt es (APD-30/V-12)
    // W-43: eine Schaltfläche im Kopf der Liste schließt die Kachel und wirkt sofort (Menü offen)
    const flaeche = nicht[0] && await mitte(nicht[0]);
    for (const [name, ziel, nur, wirkt] of [['andere Kachel', await mitte(kachel2), true], ['Fläche in der Liste', flaeche, true], ['Inhalt', inhalt, false],
      ['Kopf', kopf && await mitte(kopf), false, true]]) {
      if (!ziel) continue;
      await wisch(kachel, weg(W(-100)));
      if (!(await stand()).offenIst) { E(`W-5 Kachel öffnet nicht (vor ‚${name}‘)`); continue; }
      await tippe(ziel.x, ziel.y);
      const s5 = await stand();
      if (s5.offen || s5.tx) E(`${wirkt ? 'W-43' : 'W-5'} Tipp daneben (${name}) schließt die Kachel nicht`);
      if (nur && (s5.titel !== titel0 || s5.dlg || s5.menu)) E(`W-5 Tipp daneben in der Liste (${name}) löst etwas aus (Titel ‚${s5.titel}‘, Fenster ${s5.dlg}, Menü ${s5.menu})`);
      if (wirkt && !s5.menu) E(`W-43 Tipp auf die Schaltfläche im Kopf (${kopf}) bei offener Kachel öffnet das Menü nicht (Schaltflächen außerhalb der Liste wirken sofort, APD-30/V-12)`);
      if (s5.menu) { await p.keyboard.press('Escape'); await menueZu(p); }
      if (s5.dlg) await dlgZu(p);
      await ruhig();
    }
    // W-42 (iPad): Kachel offen, dann panel-left – die Seitenleiste gleitet beim ersten Tipp hinaus; beim Einblenden sind alle Kacheln geschlossen
    if (seitenleiste?.aus && seitenleiste?.ein && await p.locator(seitenleiste.aus).isVisible().catch(() => false)) {
      await wisch(kachel, weg(W(-100)));
      if (!(await stand()).offenIst) E('W-42 Kachel öffnet nicht (vor panel-left)');
      else {
        const zuSehen = () => p.evaluate(l => { const e = document.querySelector(l); if (!e || e.hidden || !e.getClientRects().length) return false; const r = e.getBoundingClientRect(); return r.right > 1 && r.left < innerWidth - 1; }, liste);
        await p.click(seitenleiste.aus); await ruhig(); await navFertig(p).catch(() => {}); await ruhig();
        const b42 = await p.evaluate(() => (0, eval)(window.__wischBean).openRow);
        if (await zuSehen()) E('W-42 panel-left bei offener Kachel blendet die Seitenleiste nicht aus (der Tipp schließt nur die Kachel)');
        if (b42) E('W-42 nach panel-left ist die Kachel noch offen');
        const ein = await p.evaluate(s => !![...document.querySelectorAll(s)].find(b => b.getClientRects().length), seitenleiste.ein);
        if (!ein) E(`W-42 keine Schaltfläche ${seitenleiste.ein} zum Einblenden zu sehen`);
        else {
          await p.evaluate(s => [...document.querySelectorAll(s)].find(b => b.getClientRects().length).click(), seitenleiste.ein); await ruhig(); await navFertig(p).catch(() => {}); await ruhig();
          const s42 = await stand();
          if (!await zuSehen()) E('W-42 die Seitenleiste kommt beim Einblenden nicht wieder');
          if (s42.offen || s42.tx || s42.boxen) E(`W-42 beim Einblenden ist eine Kachel offen (offen ${s42.offen}, tx ${s42.tx}, Aktionsflächen ${s42.boxen})`);
        }
      }
    }
    // Tipps außerhalb der Liste (Inhalt, panel-left) wirken (APD-30/V-12) und dürfen den Speicher ändern – Ausgangslage für R-4.12 neu
    s0 = await alles();
    // W-6: Kachel 1 offen, Kachel 2 wischen – nie zwei offen
    await wisch(kachel, weg(W(-100)));
    await wisch(kachel2, weg(W(-100)));
    st = await stand(kachel2);
    const s6 = await stand(kachel);
    if (!st.offenIst || s6.tx || st.boxen !== 1) E(`W-6 Kachel 2 offen ${st.offenIst}, Kachel 1 tx ${s6.tx}, ${st.boxen} Aktionsflächen`);
    // W-7: die offene Kachel 100 px nach rechts – folgt dem Finger, die Kapseln vergehen (seit 4.60.1 nacheinander, W-82); danach zu
    const r7 = await wisch(kachel2, [...weg(W(81), 0, 9), { merke: 'halb' }, ...weg(W(100), 0, 10).slice(9)], { kachel: kachel2 });
    const h7 = r7.merk.halb;
    if (!h7?.kapseln?.length) E('W-7 beim Zurückwischen keine Kapseln');
    else if (!(h7.tx < 0) || !h7.kapseln.some(c => c.op < 0.98)) E(`W-7 auf halbem Weg folgt die Kachel nicht (tx ${h7.tx}) oder keine Kapsel vergeht`);
    st = await stand(kachel2);
    if (st.offen || st.tx || st.boxen) E('W-7 nach 100 px nach rechts ist die Kachel nicht zu');
    // W-81 bis W-86 (seit 4.60.1, P-107/F-1 bis F-4, wie Notizen): die Kapseln erscheinen nacheinander von außen und wachsen aus dem frei werdenden
    // Platz, zurück umgekehrt, beim Gleiten ebenso; keine rückt rechts über ihren Platz (Kachel, Seitenleiste); ‚Bewegung reduzieren‘: an ihrem Platz,
    // volle Größe, nur Einblenden; Kapseln wachsen mit der Textgröße (--fb). Gemessen wird die Lage samt transform (getBoundingClientRect).
    {
      // seit 4.60.3 (P-109, Kapseln mit eigener Zeit): geprüft wird die Reihenfolge – aufwischen: keine innere erscheint, bevor die äußere halb da ist;
      // zurück: keine äußere ist unter der Hälfte, solange eine innere noch mindestens so deutlich zu sehen ist (die innere vergeht zuerst)
      const nacheinander = (proben, name, regel = 'R-7.8', zurueck = false) => {
        for (const [wo, q] of proben) { const K = q?.kapseln || [];
          for (let i = 0; i < K.length - 1; i++) {
            const aussen = K.slice(i + 1), schlecht = zurueck ? aussen.find(c => c.op < 0.5 && K[i].op > 0.02 && K[i].op >= c.op - 0.02) : (K[i].op > 0.02 ? aussen.find(c => c.op < 0.5) : null);
            if (schlecht) { E(zurueck ? `${name} ${wo}: ‚${schlecht.label}‘ vergeht (${Math.round(schlecht.op * 100)} %), bevor ‚${K[i].label}‘ vergangen ist (${Math.round(K[i].op * 100)} %)`
              : `${name} ${wo}: ‚${K[i].label}‘ erscheint schon (${Math.round(K[i].op * 100)} %), bevor ‚${schlecht.label}‘ halb da ist (${Math.round(schlecht.op * 100)} %)`, regel); return; } } }
      };
      const st0 = await stand(kachel2);
      await wisch(kachel2, weg(W(-100)));
      const so = await stand(kachel2), B = -so.tx, fin = so.kapseln;
      await zu();
      if (!(B > 0) || !fin.length) E(`W-81 Ausgangslage: Kachel nicht offen (tx ${so.tx})`);
      else {
        const N = 24, schritte = dir => Array.from({ length: N }, (_, i) => [Math.round(dir * B * (i + 1) / N), 0]).flatMap((w, i) => [w, { merke: 'p' + i }]);
        const rA = await wisch(kachel2, schritte(-1), { kachel: kachel2 });
        const auf = Array.from({ length: N }, (_, i) => [`aufwischen ${Math.round(B * (i + 1) / N)} px`, rA.merk['p' + i]]);
        const sOffen = await stand(kachel2);
        const rZ = await wisch(kachel2, schritte(1), { kachel: kachel2 });
        const zur = Array.from({ length: N }, (_, i) => [`zurückwischen ${Math.round(B * (i + 1) / N)} px`, rZ.merk['p' + i]]);
        if (!sOffen.offenIst) E('W-81 nach dem Aufwischen bis zur vollen Breite ist die Kachel nicht offen');
        nacheinander(auf, 'W-81');
        nacheinander(zur, 'W-82', 'R-7.8', true);
        if (!ruhigMotion) {   // W-81: die äußere wächst aus klein, nie schrumpft sie beim Aufwischen
          const aussen = auf.map(([, q]) => q?.kapseln?.at(-1)).filter(c => c && c.op > 0.02);
          if (!aussen.length || aussen[0].sc > 0.5) E(`W-81 die äußere Kapsel wächst nicht aus klein (erste Größe ${aussen[0] ? Math.round(aussen[0].sc * 100) + ' %' : '–'})`);
          else if (aussen.some((c, i) => i && c.sc < aussen[i - 1].sc - 0.01)) E('W-81 die äußere Kapsel wird beim Aufwischen zwischendurch kleiner');
        }
        // W-84: keine Kapsel rechts über ihren Platz, die Kachel oder die Liste hinaus (P-107/F-2: ‚Löschen‘ ragte über die Seitenleiste)
        for (const [wo, q] of [...auf, ...zur]) { const c = (q?.kapseln || []).find((c, i) => c.op > 0.02 && fin[i] && (c.r > fin[i].r + 1 || c.r > st0.kachel.r + 1 || c.r > q.liste.r + 1));
          if (c) { E(`W-84 ${wo}: ‚${c.label}‘ ragt rechts hinaus (rechts ${Math.round(c.r)} px, Platz ${Math.round(fin.find(f => f.label === c.label)?.r)}, Kachel ${Math.round(st0.kachel.r)}, Liste ${Math.round(q.liste.r)})`); break; } }
        // W-85 (D-8): ‚Bewegung reduzieren‘ – an ihrem Platz in voller Größe, nur die Deckkraft ändert sich (P-107/F-3)
        if (ruhigMotion) for (const [wo, q] of [...auf, ...zur]) { const c = (q?.kapseln || []).find((c, i) => fin[i] && (Math.abs(c.sc - 1) > 0.01 || Math.abs(c.l - fin[i].l) > 1.5));
          if (c) { E(`W-85 ‚Bewegung reduzieren‘ ${wo}: ‚${c.label}‘ ${Math.round(c.sc * 100)} % groß, links ${Math.round(c.l)} px statt ${Math.round(fin.find(f => f.label === c.label)?.l)} px – rückt heraus oder wächst`); break; } }
        // W-83 entfällt seit 4.60.3 (P-109: beim Schließen vergehen alle Kapseln zugleich) – geprüft in W-102
        // W-91 bis W-94 (seit 4.60.2, P-108/F-1 bis P-108/F-4, wie Notizen gemessen – Testfall-Liste notes/0129 P-108 Wortlaut.md P-108/M-1 bis P-108/M-5, P-108/M-8, P-108/M-9):
        // W-91 (P-108/M-1, P-108/M-2, P-108/M-8): jede Kapsel unsichtbar, bis die Kachel die halbe Kapsel freigibt, voll, wenn auch der Abstand dahinter frei ist –
        // dazwischen gleichmäßig (Deckkraft und Größe), ihre Mitte bleibt stehen; zurück an denselben Stellen. Gemessen an der Lage der Einträge (Kapsel
        // samt Wort) in der offenen Kachel; der Weg ist der Weg der Kachel (tx).
        const fbW = await p.evaluate(() => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--fb')) || 1);
        const ABSTAND = 11 * Math.max(1, fbW), Rk = st0.kachel.r;
        // W-91 (Kapsel am Weg) entfällt seit 4.60.3 (P-109: Kapsel mit eigener Zeit) – geprüft in W-101
        // W-92 (P-108/M-3, P-108/M-9): offen ein Abstand für alles – Kachel–Kapsel, zwischen den Kapseln, rechts außen je 11 pt (wächst mit der Textgröße)
        const abst = [['Kachel–‚' + fin[0].label + '‘', fin[0].el.l - (Rk - B)], ...fin.slice(1).map((c, i) => [`‚${fin[i].label}‘–‚${c.label}‘`, c.el.l - fin[i].el.r]),
          ['‚' + fin.at(-1).label + '‘–rechts', Rk - fin.at(-1).el.r]];
        const a92 = abst.find(([, a]) => Math.abs(a - ABSTAND) > 1.5);
        if (a92) E(`W-92 Abstand ${a92[0]} ${Math.round(a92[1])} px statt ${Math.round(ABSTAND)} (${abst.map(([n, a]) => `${n} ${Math.round(a)}`).join(', ')})`);
        // W-93 (P-108/M-4, P-108/M-8): weit über die offene Breite hinaus (300 px mehr) – kein Durchwischen: die Kachel höchstens 60 px weiter, alle Kapseln sichtbar,
        // keine wird langgezogen (höchstens 6 % größer), sie rücken nur nach links mit; ‚Bewegung reduzieren‘: an ihrem Platz in voller Größe
        const s93 = await alles();
        const ueberWege = Array.from({ length: 20 }, (_, i) => [Math.round(-(B + 300) * (i + 1) / 20), 0]);
        const r93 = await p.evaluate(([s, w]) => window.__wisch(s, [...w, { warte: 300 }, { merke: 'u' }], { offenLassen: true, kachel: s }), [kachel2, ueberWege]);   // seit 4.68.0: 300 ms halten – bei drei Kapseln deckt der Finger die äußere erst spät auf, sie wächst noch (SW_EIN_MS 250)
        const u = r93.merk?.u;
        if (!u) E('W-93 Überwischen: kein Messpunkt');
        else {
          const weiter = -u.tx - B;
          if (!(weiter > 0) || weiter > 60.5) E(`W-93 über die offene Breite hinaus geht die Kachel ${Math.round(weiter)} px weiter statt mit Widerstand höchstens 60 px (Fingerweg 300 px mehr)`);
          if (u.pop) E('W-93 beim Überwischen erscheint eine Sprechblase', 'R-4.12');
          const c93 = u.kapseln.find((c, i) => { const f = fin[i]; if (!f) return false; const wf = (c.el.r - c.el.l) / (f.el.r - f.el.l), mitte = (c.el.l + c.el.r) / 2 - (f.el.l + f.el.r) / 2;
            return c.op < 0.98 || wf > 1.061 || wf < 0.99 || (ruhigMotion ? Math.abs(mitte) > 1.5 || Math.abs(c.sc - 1) > 0.01 : mitte > 1); });
          if (c93) { const f = fin[u.kapseln.indexOf(c93)];
            E(`W-93 beim Überwischen: ‚${c93.label}‘ Deckkraft ${Math.round(c93.op * 100)} %, Breite ${Math.round(c93.el.r - c93.el.l)} statt ${Math.round(f.el.r - f.el.l)} px, links ${Math.round(c93.el.l)} statt ${Math.round(f.el.l)} px${ruhigMotion ? ' (‚Bewegung reduzieren‘: an ihrem Platz)' : ' (langgezogen, ausgeblendet oder nach rechts)'}`); }
        }
        // W-94 (P-108/M-5): loslassen nach dem Überwischen – federt auf ‚offen‘, keine Sprechblase, nichts gelöscht
        await p.evaluate(() => window.__wischZug?.ende(false)); await ruhig(); await wait(p, 60);
        const s94 = await stand(kachel2);
        if (s94.pop || !s94.offenIst || -s94.tx !== B) E(`W-94 nach dem Loslassen über der offenen Breite: Sprechblase ${!!s94.pop}, offen ${s94.offenIst}, bei ${-s94.tx} px statt ${B}`, s94.pop ? 'R-4.12' : 'R-7.8');
        if (s94.pop) { await p.keyboard.press('Escape'); await ruhig(); }
        if (await alles() !== s93) E('W-94 Überwischen ändert den Speicher', 'R-4.12');
        await zu();
        // W-100 bis W-102 (seit 4.60.3, P-109/F-1, P-109/F-2, wie Notizen gemessen – Testfall-Liste notes/0130 P-109 Wortlaut.md P-109/M-1 bis P-109/M-6,
        // P-109/M-9): Feder ohne Nachschwingen mit 0,5 s Antwortzeit (halb nach ≈ 0,13 s, 82 % nach 0,25 s, 99 % nach 0,5 s), Kapsel mit eigener Zeit
        // (Deckkraft voll nach 0,1 s, Größe nach 0,25 s), beim Schließen alle zugleich in 0,23 s. Bild für Bild mit Zeitstempel.
        {
          const pct = v => v == null ? '–' : Math.round(v * 100) + ' %';
          const federOk = (bilder, t0, von, nach) => { const g = t => { const q = bilder.find(q => q.t >= t0 + t); return q ? (-q.tx - von) / (nach - von) : null; };
            const [a, b, c] = [g(130), g(250), g(520)]; return a != null && a > 0.3 && a < 0.75 && b != null && b < 0.93 && c != null && c > 0.96 ? null
              : `nach 130 ms ${pct(a)}, 250 ms ${pct(b)}, 520 ms ${pct(c)} des Wegs (Feder 0,5 s: ≈ 50 %, ≈ 82 %, ≥ 97 %)`; };
          // W-100/W-101 (P-109/M-1, M-2): zügig auf 60 % der offenen Breite, 0,4 s halten, loslassen
          const r100 = await p.evaluate(async ([s, B]) => { const out = []; let lauf = true; const t0 = performance.now();
            (async () => { while (lauf) { out.push({ t: performance.now() - t0, ...window.__wischStand(s) }); await new Promise(r => requestAnimationFrame(r)); } })();
            await window.__wisch(s, Array.from({ length: 4 }, (_, i) => [-Math.round(0.6 * B * (i + 1) / 4), 0]), { offenLassen: true, kachel: s });
            await new Promise(r => setTimeout(r, 400)); const tLos = performance.now() - t0, e = window.__wischZug.ende(false);
            await new Promise(r => setTimeout(r, 900)); await e; lauf = false; return { out, tLos }; }, [kachel2, B]);
          await ruhig();
          const vor = r100.out.filter(q => q.t <= r100.tLos).at(-1), nachLos = r100.out.filter(q => q.t > r100.tLos);
          if (!ruhigMotion && vor) { const f = federOk(nachLos, r100.tLos, -vor.tx, B); if (f) E(`W-100 Aufgleiten nach dem Loslassen nicht mit der Feder: ${f}`, 'R-7.8'); }
          const iA = fin.length - 1, aussen = r100.out.map(q => ({ t: q.t, c: q.kapseln?.[iA] })).filter(x => x.c);
          const tA = aussen.find(x => x.c.op > 0.02)?.t, tO = aussen.find(x => x.c.op >= 0.95)?.t, tG = aussen.find(x => x.c.sc >= 0.97)?.t;
          if (tA == null || tO == null) E(`W-101 die äußere Kapsel erscheint nicht (erste Deckkraft ${tA == null ? '–' : Math.round(tA) + ' ms'})`, 'R-7.8');
          else if (tO - tA < 50 || tO - tA > 180) E(`W-101 ‚${aussen[0].c.label}‘ ganz deckend ${Math.round(tO - tA)} ms nach dem Erscheinen statt ≈ 100 ms (eigene Zeit, P-109/M-2)`, 'R-7.8');
          else if (!ruhigMotion && (tG == null || tG - tA < 180 || tG - tA > 400)) E(`W-101 ‚${aussen[0].c.label}‘ voll groß ${tG == null ? 'nie' : Math.round(tG - tA) + ' ms'} nach dem Erscheinen statt ≈ 250 ms (eigene Zeit, P-109/M-2)`, 'R-7.8');
          const s101 = await stand(kachel2);
          if (!s101.offenIst || -s101.tx !== B) E(`W-100 nach dem Loslassen bei 60 % nicht offen (bei ${-s101.tx} px statt ${B})`);
          // W-102 (P-109/M-3, M-4): schliessen() wie Tippen daneben bzw. auf eine andere Kachel – alle Kapseln zugleich in 0,23 s, die Kachel mit der Feder
          const b102 = await p.evaluate(async s => { const out = [], t0 = performance.now(); (0, eval)(window.__wischBean).close();
            while (performance.now() - t0 < 900) { out.push({ t: performance.now() - t0, ...window.__wischStand(s) }); await new Promise(r => requestAnimationFrame(r)); } return out; }, kachel2);
          await ruhig();
          if (!ruhigMotion && !b102.some(q => (q.kapseln || []).length > 1 && q.kapseln.every(c => c.op > 0.05 && c.op < 0.95)))
            E('W-102 beim Schließen vergehen die Kapseln nicht zugleich (P-109/M-3)', 'R-7.8');
          const weg102 = b102.find(q => (q.kapseln || []).every(c => c.op <= 0.02));
          if (!weg102 || weg102.t < 150 || weg102.t > 330) E(`W-102 die Kapseln sind ${weg102 ? Math.round(weg102.t) + ' ms' : 'nie'} nach dem Schließen weg statt nach ≈ 230 ms`, 'R-7.8');
          if (!ruhigMotion) { const f = federOk(b102, 0, B, 0); if (f) E(`W-102 Zugleiten nicht mit der Feder: ${f}`, 'R-7.8'); }
        }
        // W-86 (P-107/F-4): Kapseln wachsen mit der Textgröße wie die Schaltflächen der Leisten (66 × 44 mal --fb)
        const fb = await p.evaluate(() => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--fb')) || 1);
        const c86 = fin.find(c => Math.abs(c.w - masse.buttonWidth * fb) > 1.5 || Math.abs(c.h - masse.buttonHeight * fb) > 1.5);
        if (c86) E(`W-86 Kapsel ‚${c86.label}‘ ${c86.w} × ${c86.h} statt ${Math.round(masse.buttonWidth * fb)} × ${Math.round(masse.buttonHeight * fb)} (Textgröße, --fb ${fb})`, 'R-7.8');
      }
      st = await stand(kachel2);
      if (st.offen) await zu();
    }
    // W-8: geschlossene Kachel nach rechts – bewegt sich nicht, nichts geschieht
    const r8 = await wisch(kachel, [...weg(W(60), 0, 6), { merke: 'm' }]);
    if (r8.merk.m?.tx || r8.merk.m?.boxen || r8.merk.m?.nav) E(`W-8 geschlossene Kachel nach rechts: tx ${r8.merk.m?.tx}, Aktionsflächen ${r8.merk.m?.boxen}, Navigation ${r8.merk.m?.nav}`);
    if (r8.klicks || (await stand()).titel !== titel0) E('W-8/W-9 Wischen nach rechts tippt an');
    // W-26 bis W-28: senkrecht und schräg = Rollen, deutlich waagrecht = Wischen (touchmove verhindert dann das Rollen)
    for (const [fall, dx, dy, soll] of [['W-26 senkrecht', 0, 80, false], ['W-27 schräg 30 × 40', -30, 40, false], ['W-28 schräg 40 × 20', -40, 20, true]]) {
      const r = await wisch(kachel, [...weg(dx, dy, 8), { merke: 'm' }]);
      const folgt = (r.merk.m?.tx || 0) < 0;
      if (folgt !== soll) E(`${fall}: die Kachel ${folgt ? 'folgt dem Finger' : 'folgt nicht'} (soll ${soll ? 'Wischen' : 'Rollen'})`);
      if (soll && !r.verhindert) E(`${fall}: touchmove verhindert das Rollen nicht – Safari nimmt dem Finger die Geste`);
      if (!soll && r.verhindert) E(`${fall}: touchmove verhindert das Rollen`);
      await zu();
    }
    // W-29: Rollen der Liste schließt die offene Kachel
    await wisch(kachel, weg(W(-100)));
    await p.evaluate(k => { const l = document.querySelector(k).parentElement; l.dispatchEvent(new Event('scroll')); }, kachel); await ruhig();
    if ((await stand()).offen) E('W-29 Rollen der Liste schließt die offene Kachel nicht');
    await zu();
    // W-30: 0,6 s drücken – Kontextmenü wie bisher, Kachel nicht verschoben; W-20: gleiche Aktionen in gleicher Reihenfolge
    const m30 = await langDruecken(p, kachel);
    st = await stand();
    if (m30 || !st.menu) E(`W-30 langes Drücken zeigt kein Kontextmenü${m30 ? ' – ' + m30 : ''}`, 'R-4.2');
    if (st.tx || st.boxen) E('W-30 langes Drücken verschiebt die Kachel');
    const menue = await p.locator('.menu:not(.zu-geist) .mi').allTextContents();
    if (JSON.stringify(menue.map(x => x.trim())) !== JSON.stringify(eintr.map(x => x.label))) E(`W-20 Kontextmenü ${JSON.stringify(menue)} – Wischaktionen ${JSON.stringify(eintr.map(x => x.label))}`);
    // W-32: bei offenem Menü wischt keine Kachel
    await p.evaluate(([k]) => window.__wisch(k, Array.from({ length: 10 }, (_, i) => [-(i + 1) * 10, 0])), [kachel2]); await ruhig();
    if ((await stand(kachel2)).boxen || (await stand(kachel2)).tx) E('W-32 bei offenem Kontextmenü bewegt sich eine Kachel');
    // W-22/W-23 für jede Sprechblase: ‚Löschen‘ aus dem Kontextmenü – eingegraut, daneben tippen ändert nichts
    let textMenue = null;
    if (frage && eintr.at(-1).red) {
      await p.locator('.menu:not(.zu-geist) .mi.red').last().click(); await ruhig();
      textMenue = (await stand()).pop;
      const g = await p.evaluate(() => { const l = document.querySelector('.layer.schleier'); return l ? getComputedStyle(l).backgroundColor : null; });
      if (!textMenue) E('W-20 ‚Löschen‘ im Kontextmenü zeigt keine Sprechblase', 'R-4.12');
      if (g !== 'rgba(0, 0, 0, 0.2)') E(`W-22 hinter der Sprechblase ist nichts eingegraut (Ebene ${g}, soll Schwarz 20 %)`, 'R-1.4');
      const vp = p.viewportSize(); await tippe(vp.width - 6, vp.height - 6);
      if (!(await stand()).pop) E('W-23 daneben tippen schließt die Sprechblase (soll: ändert nichts)', 'R-1.4');
      await p.locator('.pop:not(.zu-geist) button', { hasText: /^Abbrechen$/ }).first().click().catch(() => {}); await ruhig();
    } else { await p.keyboard.press('Escape'); await ruhig(); }
    await menueZu(p);
    // W-31: 30 px wischen, dann 1 s halten – kein Kontextmenü, nicht angehoben
    const r31 = await wisch(kachel, [...weg(W(-30), 0, 3), { warte: 1000 }, { merke: 'm' }]);
    if (r31.merk.m?.menu || r31.merk.m?.highlighted) E(`W-31 nach 30 px und 1 s Halten ${r31.merk.m?.menu ? 'Kontextmenü' : 'angehoben'}`, 'R-4.2');
    if ((await stand()).menu) { E('W-31 Kontextmenü nach dem Wischen', 'R-4.2'); await p.keyboard.press('Escape'); await ruhig(); }
    await zu();
    // W-39: Abbruch (pointercancel) bzw. zweiter Finger – Zustand wie vorher
    await wisch(kachel, weg(W(-100)), { abbruch: true });
    if ((await stand()).offen) E('W-39 Abbruch beim Ziehen öffnet die Kachel (soll: Zustand wie vorher)');
    await wisch(kachel, [...weg(W(-100), 0, 6), 'zweiter', [W(-110), 0]]);
    if ((await stand()).offen) E('W-39 zweiter Finger beim Ziehen öffnet die Kachel');
    await wisch(kachel, weg(W(-100)));
    await wisch(kachel, weg(W(60), 0, 6), { abbruch: true });
    st = await stand();
    if (!st.offenIst || (offenSoll && -st.tx !== offenSoll)) E(`W-39 Abbruch beim Zurückwischen: Kachel nicht wieder offen (tx ${st.tx})`);
    await zu();
    // W-16 bis W-19 entfallen seit 4.60.2 (P-108/Q-2: kein Durchwischen, Löschen nur über die Kapsel) – Überwischen prüfen W-93 und W-94
    const bw = (await stand()).kachel.r - (await stand()).kachel.l;
    if (frage && eintr.at(-1).red) {
      // W-13, W-21: ‚Löschen‘ antippen – Sprechblase aus der roten Kapsel, ganz im Bild, Speicher unverändert; W-22 bis W-25: eingegraut, gesperrt
      await wisch(kachel, weg(W(-100)));
      await p.locator('.ad-swipeactions-button.destructive').click(); await ruhig();
      st = await stand();
      const pop = await p.evaluate(() => { const q = document.querySelector('.pop:not(.zu-geist)'); if (!q) return null; const r = q.getBoundingClientRect(), l = document.querySelector('.layer.schleier'), h = l?.querySelector('.schleier-loch');
        const k = document.querySelector('.ad-swipeactions-button.destructive'), kr = k?.getBoundingClientRect();
        return { drin: r.left >= -0.5 && r.top >= -0.5 && r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5, an: k?.classList.contains('on'), schleier: !!l, loch: !!h,
          grau: h ? getComputedStyle(h).boxShadow : l ? getComputedStyle(l).backgroundColor : '', lochR: h && (x => ({ l: x.left, r: x.right, t: x.top, b: x.bottom }))(h.getBoundingClientRect()),
          kapsel: kr && { l: kr.left, r: kr.right, t: kr.top, b: kr.bottom }, nah: kr ? Math.min(Math.abs(r.top - kr.bottom), Math.abs(r.bottom - kr.top)) : 999 }; });
      if (!pop) E('W-13 ‚Löschen‘ zeigt keine Sprechblase', 'R-4.12');
      else {
        if (!pop.drin) E('W-13 die Sprechblase steht nicht ganz im Bild', 'R-4.5');
        if (!pop.an || pop.nah > 20) E(`W-13 die Sprechblase wächst nicht aus der roten Kapsel (Anker ${pop.an ? 'Kapsel' : 'nicht die Kapsel'}, Abstand ${Math.round(pop.nah)} px)`, 'R-4.13');
        if (textMenue && st.pop !== textMenue) E(`W-20 Text der Sprechblase beim Wischen ‚${st.pop}‘ – im Kontextmenü ‚${textMenue}‘`);
        if (!pop.schleier || !/rgba\(0, 0, 0, 0\.2\)/.test(pop.grau)) E(`W-22 hinter der Sprechblase nicht eingegraut (Schwarz 20 %) – ${pop.grau || 'keine Ebene'}`, 'R-1.4');
        if (!pop.loch) E('W-22 die offene Kachel ist mit eingegraut (soll: frei)', 'R-1.4');
        else if (pop.kapsel && (pop.lochR.l > pop.kapsel.l + 1 || pop.lochR.r < pop.kapsel.r - 1 || pop.lochR.t > st.kachel.t + 1 || pop.lochR.b < st.kachel.b - 1)) E('W-22 das Loch im Grau deckt Kachel und Kapseln nicht', 'R-1.4');
      }
      if (await alles() !== s0) E('W-13 ‚Löschen‘ ändert den Speicher vor der Bestätigung', 'R-4.12');
      await messe('W-13 Sprechblase aus der roten Kapsel');
      // W-23: daneben tippen (Kopf, andere Kachel, Inhalt, Rand) ändert nichts; W-24: Wischen bewegt nichts
      const vp = p.viewportSize();
      for (const [name, z] of [['Kopf', kopf && await mitte(kopf)], ['andere Kachel', await mitte(kachel2)], ['Inhalt', inhalt], ['Rand', { x: vp.width - 4, y: vp.height - 4 }]]) {
        if (!z || await p.evaluate(z => !!document.elementFromPoint(z.x, z.y)?.closest('.pop'), z)) continue;   // nicht auf die Sprechblase selbst
        await tippe(z.x, z.y);
        const s = await stand();
        if (!s.pop || s.dlg || s.menu || !s.offenIst || s.titel !== titel0) E(`W-23 daneben tippen (${name}) ändert etwas (Sprechblase ${!!s.pop}, Fenster ${s.dlg}, Menü ${s.menu}, Kachel offen ${s.offenIst})`, 'R-1.4');
      }
      const k2 = await mitte(kachel2);
      if (k2) {
        const y0 = await p.evaluate(k => document.querySelector(k).parentElement.scrollTop, kachel2);
        // Finger auf der Ebene über Kachel 2 (WebKit beginnt mit der Maus Ziehen-und-Ablegen und schickt kein pointerup, APD-68/Q-8)
        for (const [dx, dy] of [[0, -120], [-120, 0]]) await wisch('.layer.schleier', weg(dx, dy, 8), { x: k2.x, y: k2.y });
        const s = await stand(kachel2);
        if (s.tx || s.boxen !== 1 || !s.pop || await p.evaluate(k => document.querySelector(k).parentElement.scrollTop, kachel2) !== y0 || s.nav) E(`W-24 Wischen bei offener Sprechblase bewegt etwas (Kachel 2 tx ${s.tx}, Navigation ${s.nav})`, 'R-1.4');
      }
      if (await alles() !== s0) E('W-23 daneben tippen ändert den Speicher', 'R-4.12');
      // W-14, W-25: ‚Abbrechen‘ – Sprechblase zu, Kachel gleitet zurück, Speicher unverändert, Fokus auf der Kachel, nichts bleibt grau bzw. gesperrt
      await p.locator('.pop:not(.zu-geist) button', { hasText: /^Abbrechen$/ }).first().click().catch(e => E(`W-14 ‚Abbrechen‘ fehlt – ${e.message.split('\n')[0]}`)); await ruhig(); await wait(p, 100);
      st = await stand();
      if (st.pop || st.offen || st.tx) E(`W-14 nach ‚Abbrechen‘: Sprechblase ${!!st.pop}, Kachel offen ${st.offen}`);
      if (await alles() !== s0) E('W-14 ‚Abbrechen‘ ändert den Speicher', 'R-4.12');
      if (!await p.evaluate(k => document.activeElement === document.querySelector(k), kachel)) E('W-14 nach ‚Abbrechen‘ liegt der Fokus nicht auf der Kachel', 'R-1.8');
      const rest = await p.evaluate(() => ({ layer: document.querySelectorAll('.layer').length, inert: [...document.querySelectorAll('[inert]')].filter(e => !e.closest('.sheet-ghost, .zu-geist')).length }));
      if (rest.layer || rest.inert) E(`W-25 nach dem Schließen bleibt es grau bzw. gesperrt (Ebenen ${rest.layer}, inert ${rest.inert})`, 'R-1.4');
    }
    // W-12: erste Aktion (‚Einstellen‘) – derselbe Weg wie im Kontextmenü, die Kachel ist zu; nach x Fokus auf der Kachel
    if (!eintr[0].red && einstellen !== false) {
      await wisch(kachel, weg(W(-100)));
      await p.locator('.ad-swipeactions-button').first().click(); await ruhig(); await wait(p, 200);
      st = await stand();
      if (!st.dlg) E(`W-12 ‚${eintr[0].kurz}‘ öffnet kein Fenster`);
      if (st.offen) E(`W-12 nach ‚${eintr[0].kurz}‘ ist die Kachel noch offen`);
      if (einstellen) for (const x of await einstellen()) E(`W-12 ${x}`);
      if (await p.locator('#dlgX').isVisible().catch(() => false)) { await p.click('#dlgX'); await ruhig(); await wait(p, 250); } else await dlgZu(p);
      if (!await p.evaluate(k => document.activeElement === document.querySelector(k), kachel)) E('W-12 nach x liegt der Fokus nicht auf der Kachel', 'R-1.8');
    }
    // W-37: an allem ohne Kontextmenü bewegt sich nichts
    for (const sel of nicht) {
      if (!await p.evaluate(s => !!document.querySelector(s)?.getClientRects().length, sel)) continue;
      const r = await wisch(sel, [...weg(W(-100)), { merke: 'm' }], { kachel });
      if (r.merk.m?.boxen) E(`W-37 Wischen auf ${sel} zeigt Wischaktionen`);
      const tx = await p.evaluate(s => getComputedStyle(document.querySelector(s)).transform, sel);
      if (tx && tx !== 'none') E(`W-37 ${sel} bewegt sich seitlich (${tx})`);
      await zu();
    }
    // W-40: Drehen beim Ziehen bricht ab – Kachel geschlossen; W-41: Drehen bei offener Kachel – zu, Auswahl unverändert
    const vp0 = p.viewportSize(), dreh = { width: vp0.height, height: vp0.width };
    // seit 4.71.0: verglichen wird die gewählte Kachel (data-id bzw. Text), nicht ihr HTML – ist die gewischte Kachel selbst gewählt (‚Zuletzt gelöscht‘ am iPad), trägt sie Klassen der Bean
    const gewaehlt = l => { const e = document.querySelector(`${l} .current`); return e ? e.dataset.id || e.textContent.trim().slice(0, 80) : ''; };
    const cur0 = await p.evaluate(gewaehlt, liste);
    await p.evaluate(([k, w]) => window.__wisch(k, w, { offenLassen: true }), [kachel, weg(W(-80), 0, 8)]);
    await p.setViewportSize(dreh); await wait(p, 300);
    await p.evaluate(() => window.__wischZug?.ende(false)); await ruhig();
    if ((await stand()).offen || (await stand()).boxen) E('W-40 Drehen beim Ziehen: die Kachel ist danach offen (soll: Geste bricht ab, geschlossen)', 'R-8.1');
    await p.setViewportSize(vp0); await wait(p, 400); await ruhig();
    await wisch(kachel, weg(W(-100)));
    await p.setViewportSize(dreh); await wait(p, 300); await ruhig();
    if ((await stand()).offen || (await stand()).boxen) E('W-41 nach dem Drehen ist die Kachel noch offen', 'R-8.1');
    await p.setViewportSize(vp0); await wait(p, 400); await ruhig();
    if (await p.evaluate(gewaehlt, liste) !== cur0) E('W-41 nach dem Drehen ist eine andere Kachel gewählt', 'R-8.1');
    // W-65: Safari-Modell – Wischen mit Berührung, Safari nimmt dem Finger die entschiedene Geste nicht weg; senkrecht rollt Safari
    {
      const k = await p.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.left + r.width * 0.7, y: r.top + r.height / 2 }; }, kachel);
      const a = await safariWischen(p, k.x, k.y, [[-12, 0, 16], [-40, 4, 16], [W(-80), 12, 16], [W(-100), 16, 16]]); await ruhig();
      if (a.abgebrochen || !(await stand()).offenIst) E(`W-65 Safari-Modell: Wischen ${a.abgebrochen ? 'von Safari abgebrochen (pointercancel)' : 'öffnet die Kachel nicht'}`);
      await zu();
      const b = await safariWischen(p, k.x, k.y, [[0, 12, 16], [2, 40, 16]]); await ruhig();
      if (!b.abgebrochen || (await stand()).offen) E('W-65 Safari-Modell: senkrecht rollt Safari nicht bzw. die Kachel öffnet');
      await zu();
    }
    // W-66: Maus bzw. Trackpad – mit gedrückter Taste ziehen wie mit dem Finger
    {
      const k = await mitte(kachel);
      await p.mouse.move(k.x, k.y); await p.mouse.down(); await p.mouse.move(k.x - W(100), k.y, { steps: 10 }); await p.mouse.up(); await ruhig();
      st = await stand();
      if (!st.offenIst || st.titel !== titel0 || st.dlg) E(`W-66 mit der Maus gezogen: offen ${st.offenIst}, Titel ‚${st.titel}‘, Fenster ${st.dlg}`);
      await zu();
    }
    // W-67: Messmodus zeichnet die Entscheidungen auf
    await p.evaluate(() => AD.measureStart({ app: 'Prüfung checkWischen' }));
    await wisch(kachel, weg(W(-100))); await zu();
    await wisch(kachel, weg(W(-60), 0, 6));
    await wisch(kachel, weg(W(-100)), { abbruch: true });
    await wisch(kachel, weg(W(10), 40, 4));
    await wisch(kachel, weg(-bw * 0.72, 0, 12)); await zu();   // weit überwischt: ‚wisch offen‘, nie ‚wisch durch‘
    const zeilen = await p.evaluate(() => { const z = AD.measurement?.zeilen?.join('\n') || ''; AD.measureOff(); AD.measurement = null; return z; });
    for (const w of ['wisch kandidat', 'wisch verworfen ', 'wisch offen weg ', 'wisch zurück gefedert weg ', 'wisch abgebrochen weg '])
      if (!zeilen.includes(w)) E(`W-67 Messung ohne ‚${w.trim()}‘`, 'R-1.6');
    if (zeilen.includes('wisch durch')) E('W-67 Messung mit ‚wisch durch‘ – seit 4.60.2 gibt es kein Durchwischen (P-108)', 'R-1.6');
    await zu();
    // W-77: offen und Ereignisse – je genau einmal pro Vorgang, auch beim Neuaufbau ‚zu‘
    await p.evaluate(() => { const b = (0, eval)(window.__wischBean); window.__wischEv = []; window.__wischAb = [b.on('toggle', e => window.__wischEv.push(e?.row instanceof Element ? e.newState : 'ohne row'))]; });
    await wisch(kachel, weg(W(-100)));
    const o1 = await p.evaluate(k => (0, eval)(window.__wischBean).openRow === document.querySelector(k), kachel);
    st = await stand();
    await tippe(Math.max(st.liste.l + 6, st.kachel.r - 30), (st.kachel.t + st.kachel.b) / 2);
    const o2 = await p.evaluate(() => (0, eval)(window.__wischBean).openRow);
    await wisch(kachel, weg(W(-100)));
    if (neuaufbau) { await p.evaluate(a => (0, eval)(a), neuaufbau); await ruhig(); }
    const ev = await p.evaluate(() => { window.__wischAb.forEach(f => f()); const e = window.__wischEv; return { e, offen: (0, eval)(window.__wischBean).openRow, kapseln: document.querySelectorAll('.ad-swipeactions-button').length }; });
    const evSoll = neuaufbau ? ['open', 'closed', 'open', 'closed'] : ['open', 'closed', 'open'];
    if (!o1 || o2 !== null) E(`W-77 openRow nach dem Öffnen ${o1 ? 'die Kachel' : 'nicht die Kachel'}, nach dem Tippen ${o2 === null ? 'null' : 'nicht null'}`, 'R-1.13');
    if (JSON.stringify(ev.e) !== JSON.stringify(evSoll)) E(`W-77 Ereignis toggle (newState) ${JSON.stringify(ev.e)} statt ${JSON.stringify(evSoll)}`, 'R-1.13');
    if (neuaufbau && (ev.offen || ev.kapseln)) E('W-77 nach dem Neuaufbau der Liste ist eine Kachel offen (D-3)', 'R-1.13');
    await zu();
    if (ende) {
      // W-75: ohne Pflichtangaben bzw. Eintrag ohne shortTitle – Fehler in der Konsole, die Liste bleibt bedienbar
      const f = await p.evaluate(async ([a, l, ks, k]) => {
        const fehler = [], alt = console.error; console.error = (...x) => { fehler.push(x.join(' ')); };
        try {
          AD.createSwipeactions(document.querySelector(l), { actions: (0, eval)(a) });
          AD.createSwipeactions(document.querySelector(l), { rows: ks });
          (0, eval)(window.__wischBean).disconnect();
          const b = AD.createSwipeactions(document.querySelector(l), { rows: ks, actions: x => (0, eval)(a)(x).map(e => typeof e === 'object' ? { ...e, shortTitle: undefined } : e) });
          await window.__wisch(k, Array.from({ length: 10 }, (_, i) => [-(i + 1) * 10, 0]));
          await new Promise(r => setTimeout(r, 400));
          const tx = getComputedStyle(document.querySelector(k)).transform;
          b.disconnect();
          return { fehler, tx, bean: document.querySelector(l).dataset.adBean || null };
        } finally { console.error = alt; }
      }, [aktionen, liste, kacheln, kachel]);
      for (const w of ['rows', 'actions', 'shortTitle']) if (!f.fehler.some(x => new RegExp(`^swipeactions: ${w}.* fehlt`).test(x))) E(`W-75 ohne ${w}: kein Fehler ‚swipeactions: … fehlt‘ in der Konsole (${JSON.stringify(f.fehler)})`, 'R-1.13');
      if (f.tx !== 'none') E('W-75 Eintrag ohne shortTitle: die Kachel bewegt sich trotzdem', 'R-1.13');
      if (f.bean) E(`W-79 nach disconnect() trägt die Liste noch data-ad-bean (${f.bean})`, 'R-1.13');
      const m75 = await langDruecken(p, kachel);
      if (m75 || !(await stand()).menu) E(`W-75 ohne Bean zeigt langes Drücken kein Kontextmenü${m75 ? ' – ' + m75 : ''}`, 'R-1.13');
      await p.keyboard.press('Escape'); await ruhig(); await menueZu(p);
      // W-76, W-78, W-79: eigene Bean mit aufgezeichnetem act (seit 4.60.2 ohne Eigenschaft durchwischen – über 60 % rastet die Kachel immer offen ein)
      await p.evaluate(([a, l, ks]) => { window.__wischAct = []; window.__wischTest = AD.createSwipeactions(document.querySelector(l), { rows: ks,
        actions: x => (0, eval)(a)(x).map(e => typeof e === 'object' ? { ...e, act: w => { window.__wischAct.push({ sourceView: w?.sourceView?.className || '', keys: Object.keys(w || {}) }); return e.act(w); } } : e) });
        window.__wischBean = 'window.__wischTest'; }, [aktionen, liste, kacheln]);
      await wisch(kachel, weg(-bw * 0.72, 0, 12));
      st = await stand();
      if (st.pop || !st.offenIst) E(`W-76 über 60 % gewischt: Sprechblase ${!!st.pop}, offen ${st.offenIst} (soll: rastet offen ein)`, 'R-1.13');
      if (st.pop) { await p.keyboard.press('Escape'); await ruhig(); }
      if (frage && eintr.at(-1).red) {
        await zu(); await wisch(kachel, weg(W(-100)));
        await p.locator('.ad-swipeactions-button.destructive').click(); await ruhig();
        const act = await p.evaluate(() => window.__wischAct.at(-1));
        if (!act || !/ad-swipeactions-button/.test(act.sourceView) || !/destructive/.test(act.sourceView) || act.keys.join() !== 'sourceView') E(`W-78 act bekommt ${JSON.stringify(act)} statt { sourceView: rote Kapsel }`, 'R-1.13');
        if (!(await stand()).offenIst) E('W-78 die Kachel bleibt bis zur Entscheidung nicht offen', 'R-1.13');
        await p.locator('.pop:not(.zu-geist) button', { hasText: /^Abbrechen$/ }).first().click().catch(() => {}); await ruhig();
        if ((await stand()).offen) E('W-78 nach ‚Abbrechen‘ gleitet die Kachel nicht zurück', 'R-1.13');
      }
      await wisch(kachel, weg(W(-100)));
      const w79 = await p.evaluate(() => { const b = window.__wischTest, ev = []; b.on('toggle', e => ev.push(e.newState)); b.close(); return ev; });
      await ruhig();
      if (JSON.stringify(w79) !== '["closed"]' || (await stand()).offen || (await stand()).tx) E(`W-79 close(): Ereignisse ${JSON.stringify(w79)}, Kachel ${(await stand()).offen ? 'offen' : 'zu'}`, 'R-1.13');
      await p.evaluate(() => window.__wischTest.disconnect());
      const r79 = await wisch(kachel, [...weg(W(-100)), { merke: 'm' }], { klick: false });
      if (r79.merk.m?.tx || r79.merk.m?.boxen || await p.evaluate(l => !!document.querySelector(l).dataset.adBean, liste)) E('W-79 nach disconnect() wischt die Kachel bzw. die Liste trägt data-ad-bean', 'R-1.13');
      const m79 = await langDruecken(p, kachel);
      if (m79 || !(await stand()).menu) E('W-79 nach disconnect() zeigt langes Drücken kein Kontextmenü', 'R-1.13');
      await p.keyboard.press('Escape'); await ruhig(); await menueZu(p);
    }
  } catch (e) { E(`Ablauf bricht ab: ${e.message.split("\n")[0]}`); }
  return errors;
}
// Gegenproben (PRUEF_GEGENPROBE=wischen:W-n): die Prüfkopie von ui.js bzw. design.css bekommt den Fehler, die genannte Prüfung muss rot werden.
// Vor dem Laden der Seite aufrufen. W-87 alle Kapseln wachsen gleichzeitig → W-81, W-82 · W-88 ‚Bewegung reduzieren‘ rückt mit und wächst → W-85, W-93 ·
// W-89 Kapseln rücken nach rechts hinaus → W-84 · W-90 Kapseln fest 66 × 44 → W-86 · seit 4.60.2 (P-108): W-97 Abstand 8 px → W-92 · W-98 kein
// Widerstand über der offenen Breite → W-93 (W-68 ‚Durchwischen‘ entfällt) · seit 4.60.3 (P-109): W-87 alle Kapseln erscheinen zugleich → W-81 ·
// W-96 Kapsel ohne eigene Zeit (sofort da) → W-101 · W-103 schnelle Kurve (0,25 s) → W-100, W-102 · W-104 Schließen nicht zugleich → W-102
export const WISCH_GEGENPROBEN = {
  'W-87': ['ui.js', 'const ziel = !u.alleAus && u.r >= d.von + d.w - 0.5 ? 1 : 0;', 'const ziel = !u.alleAus && u.r >= u.breite - 0.5 ? 1 : 0;'],
  'W-88': ['ui.js', 'const dx = ruhig ? 0 : -ueber * (d.von + d.w) / u.breite, s = ruhig ? 1 : g *', 'const dx = -ueber * (d.von + d.w) / u.breite, s = (ruhig ? 0.7 : g) *'],
  'W-89': ['ui.js', 'const dx = ruhig ? 0 : -ueber * (d.von + d.w) / u.breite,', 'const dx = ruhig ? 0 : (1 - g) * (u.breite - d.von),'],
  'W-90': ['design.css', 'width: calc(66px * var(--fb)); min-width: calc(66px * var(--fb)); height: calc(44px * var(--fb));\n  min-height: calc(44px * var(--fb));', 'width: 66px; min-width: 66px; height: 44px;\n  min-height: 44px;'],
  'W-96': ['ui.js', 'SW_EIN_MS = 250, SW_DECK_MS = 100,', 'SW_EIN_MS = 1, SW_DECK_MS = 1,'],
  'W-97': ['ui.js', 'gap: 11, margin: 11,', 'gap: 8, margin: 11,'],   // seit 5.0.0 (APD-153/T-1): die Stelle heißt englisch
  'W-98': ['ui.js', 'z.r = roh > B ? B + (1 - 1 / ((roh - B) * 0.55 / M + 1)) * M : roh;', 'z.r = Math.min(roh, ui.bw - 20);'],
  'W-103': ['ui.js', 'const SW_OMEGA = 12.6, SW_FEDER_MS = 750,', 'const SW_OMEGA = 30, SW_FEDER_MS = 250,'],
  'W-104': ['ui.js', 'const ziel = !u.alleAus && u.r >= d.von + d.w - 0.5 ? 1 : 0;', 'const ziel = u.r >= d.von + d.w - 0.5 ? 1 : 0;'],
};
export async function wischenGegenprobe(p) {
  const m = /^wischen:(W-\d+)$/.exec(process.env.PRUEF_GEGENPROBE || ''), g = m && WISCH_GEGENPROBEN[m[1]];
  if (!g) return false;
  const [datei, alt, neu] = g, { readFileSync } = await import('node:fs');
  await p.route(new RegExp(`/(fassung/\\d+\\.\\d+\\.\\d+|v\\d+)/${datei.replace('.', '\\.')}(\\?.*)?$`), r => {
    const text = readFileSync(decodeURIComponent(new URL(r.request().url()).pathname), 'utf8');
    if (text.split(alt).length !== 2) throw new Error(`Gegenprobe ${m[1]}: Stelle in ${datei} nicht gefunden`);
    return r.fulfill({ body: text.replace(alt, neu), contentType: datei.endsWith('.css') ? 'text/css' : 'text/javascript' });
  });
  return true;
}

// R-7.9 (seit 4.63.0, APD-135/Z-15, W-48 – G-16 wird R-Regel): ein Filter der Liste (z. B. ‚Alle / Nur erfasste‘) steht beim Start und beim
// Öffnen eines Eintrags immer auf ‚Alle‘. Die App nennt die Handgriffe: setzen (Filter auf etwas anderes als ‚Alle‘), oeffnen (einen anderen
// Eintrag öffnen), neustart (App neu laden – der Filter bleibt gespeichert; ohne: nur das Öffnen) und alle (steht der Filter auf ‚Alle‘?).
// Lässt sich der Filter nicht setzen, ist das selbst ein Fehler (sonst prüfte die Prüfung nichts). Ergebnis: Meldungen mit ‚R-7.9‘.
export async function checkFilterAlle(p, { setzen, oeffnen, neustart = null, alle, where = '' } = {}) {
  const errors = [], E = t => errors.push(`R-7.9 ${where ? where + ': ' : ''}${t}`);
  const gesetzt = async () => { await setzen(); if (await alle()) { E('der Filter lässt sich nicht setzen – die Prüfung prüft nichts'); return false; } return true; };
  try {
    if (neustart && await gesetzt()) { await neustart(); if (!await alle()) E('nach dem Start steht der Filter nicht auf ‚Alle‘'); }
    if (await gesetzt()) { await oeffnen(); if (!await alle()) E('nach dem Öffnen eines Eintrags steht der Filter nicht auf ‚Alle‘'); }
  } catch (e) { E(`Ablauf bricht ab: ${e.message.split('\n')[0]}`); }
  return errors;
}
