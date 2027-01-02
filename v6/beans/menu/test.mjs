// Prüfungen der Bean menu (Zentralkern-Architektur 7.2 und 15, APD-149). Aufruf: node tests/bean.mjs menu. Eigene Schaltflächen liegen über der Vorführung von presentation, damit jede Lage vorkommt.
// APD-62/M-1 bis M-11, APD-87/E-1 bis E-11, APD-187/T-1 bis T-3 und APD-118/X-2 bis X-6 stammen aus tests/ablauf.mjs, S-1, S-4, S-13 und S-24 (APD-149) aus tests/presentation.mjs.
// Anderswo geprüft: welche Punkte und Texte im Menü stehen in commands (R-4.1, R-4.10 bis R-4.14), Stapel, Durchlass (R-1.4) und Sprechblase in presentation, langes Drücken in longpress, Glas (R-3.9) in appearance, Messung in measure. Nur am Gerät: das Gefühl beim Wachsen, am oberen Rand kein Klick.
import { checkMehrKnopf, checkWachsen, finger } from '../../../tests/ablauf.mjs';
import { menuHandle } from './handle.mjs';

const behaviour = { dark: false };
const near = (a, b, d = 1) => Math.abs(a - b) <= d;
// Schaltflächen in jeder Ecke und eine Liste wie in der Seitenleiste
const extra = () => {
  const own = document.createElement('div'); own.id = 'own'; own.style.cssText = 'position: fixed; inset: 0; z-index: 28; background: var(--bg)';
  own.innerHTML = `${[['ownLeft', 'left: 12px; top: 80px'], ['ownMore', 'right: 12px; top: 80px'], ['ownLow', 'left: 12px; bottom: 260px'], ['ownBottom', 'right: 12px; bottom: 20px']].map(([id, at]) => `<button type="button" class="round" id="${id}" aria-label="${id === 'ownMore' ? 'Mehr' : id}" style="position: absolute; ${at}">${AD.ic(id === 'ownMore' ? 'ellipsis' : 'eye')}</button>`).join('')}
    <div class="side-list ad-sidebarlist" id="ownList" hidden style="position: absolute; left: 0; top: 130px; bottom: 0; width: min(100%, var(--own-width, 340px)); overflow-y: auto">${Array.from({ length: 14 }, (_, i) => `<button type="button" class="side-row" data-id="own${i}" id="ownRow${i}" style="display: flex; width: 100%"><span class="t"><b>Kachel ${i}</b><small>Nur Vorführung</small></span></button>`).join('')}</div>`;
  document.body.append(own); if (document.documentElement.classList.contains('phone')) own.style.setProperty('--own-width', '100%');
  const act = name => () => protokoll('gewählt', name), views = ['Liste', 'Kacheln', 'Karte'];
  window.ownItems = {
    all: () => [{ icon: 'pencil', label: 'Bearbeiten', act: act('Bearbeiten') }, { icon: 'info', label: 'Mit Infotext', sub: 'Zweite Zeile, grau und klein', act: act('Infotext') }, 'sep', { icon: 'eye', label: 'Ansicht', value: 'Liste', submenu: views.map((v, i) => ({ tick: !i, label: v, act: act(v) })) }, { icon: 'lock', label: 'Gesperrt', disabled: true, act: act('Gesperrt') }, 'sep', { label: 'Schalter', schalter: false, act: on => protokoll('Schalter', on ? 'ein' : 'aus') }, 'sep', { icon: 'trash', label: 'Eintrag löschen', red: true, act: act('löschen') }, 'line', { messPlatz: {} }, { note: 'Version 1.2.3', longPress: true }, { note: '12 Tage, 3 MB' }],
    few: () => [{ icon: 'pencil', label: 'Einstellungen', act: act('Einstellungen') }, 'sep', { icon: 'trash', label: 'Löschen', red: true, act: act('Löschen') }],
    ticks: () => [{ tick: true, icon: 'eye', label: 'Häkchen und Icon', act: act('a') }, { tick: false, icon: 'pencil', label: 'Ohne Häkchen', act: act('b') }, 'sep', { messPlatz: {} }],
    five: () => ['Eins', 'Zwei', 'Drei', 'Vier', 'Fünf'].map(l => ({ icon: 'eye', label: l, act: act(l) })),
    long: () => Array.from({ length: 24 }, (_, i) => ({ label: `Punkt ${i + 1}`, act: act(`Punkt ${i + 1}`) })),
  };
  window.ownOpen = (id, items, align = 'right') => AD.presentation.present('menu', ownItems[items](), { sourceItem: `#${id}`, align });
  for (const [id, items, align] of [['ownLeft', 'few', 'left'], ['ownMore', 'all', 'right'], ['ownLow', 'long', 'left'], ['ownBottom', 'few', 'right']]) document.querySelector(`#${id}`).onclick = () => ownOpen(id, items, align);
};
// Schiebt den unteren sicheren Rand Bildpunkt für Bildpunkt nach oben und stellt jedes Mal neu. Gemeldet wird, wo das Menü über einen Rand ragt
const shifted = (page, id, { items = 'few', align = 'left', at = '', submenu = '' } = {}) => page.evaluate(([id, items, align, at, submenu]) => {
  const anchor = document.querySelector(`#${id}`), before = anchor.style.cssText, root = document.documentElement.style, out = [];
  document.querySelector('#ownList').hidden = !id.startsWith('ownRow'); anchor.style.cssText = before + at; ownOpen(id, items, align);
  if (submenu) [...document.querySelectorAll('.menu .mi')].find(e => e.textContent.startsWith(submenu)).click();
  for (let bottom = 0; bottom <= innerHeight - 150; bottom++) {
    root.setProperty('--safe-bottom', `${bottom}px`); AD.presentation.refresh();
    for (const m of document.querySelectorAll('.menu')) {
      const top = parseFloat(m.style.top), height = parseFloat(getComputedStyle(m).height), over = top + height - innerHeight + Math.max(12, bottom);
      if (over > .05 || top < 11.95 || !(height > 40)) out.push(`Rand ${bottom}: ${Math.round(over * 100) / 100} px zu tief, oben ${top}, ${height} px hoch`);
    }
  }
  root.removeProperty('--safe-bottom'); while (AD.presentation.top) AD.presentation.dismiss(); anchor.style.cssText = before;
  return out.slice(0, 3);
}, [id, items, align, at, submenu]);
const start = async t => { await t.page.evaluate(extra); await t.settle(); await t.events(); return menuHandle(t.page); };
const open = async (t, target) => { const h = menuHandle(t.page); await h.click(target); await t.settle(); return h; };
const shut = async t => { const h = menuHandle(t.page); for (let i = 0; i < 3 && await h.count(); i++) { await h.escape(); await t.settle(); } return h; };
const chosen = seen => seen.filter(e => !e.startsWith('Stapel'));
const beside = async (t, row, items = 'few') => { const h = menuHandle(t.page); await t.page.evaluate(([row, items]) => { const l = document.querySelector('#ownList'), r = document.querySelector(row); if (!r.dataset.stay) l.scrollTop = r.offsetTop - (innerHeight < 500 ? 60 : 200); ownOpen(row.slice(1), items, 'beside'); }, [row, items]); await t.settle(); return { h, m: await h.box(), r: await h.anchorBox(row) }; };
const inside = async (t, m) => { const { width, height } = t.page.viewportSize(); t.ok(`R-1.7 ganz im Bild, 12 px Rand (${JSON.stringify(m)})`, m.left >= 11.5 && m.right <= width - 11.5 && m.top >= 11.5 && m.bottom <= height - 11.5); };

export default {
  catalog: 'presentation',
  steps: [
    ['Eigene Schaltflächen', async t => { await start(t); }],
    ['Alle Arten', async t => {
      const h = await open(t, '#ownMore'), m = await h.box(), b = await h.anchorBox('#ownMore'), l = await h.look();
      t.is('R-4.1 Reihenfolge, Trenner, Infotext, graue Zeilen', await h.items(), ['Bearbeiten', 'Mit Infotext', '· Zweite Zeile, grau und klein', '–', 'Ansicht Liste ›', 'Gesperrt gesperrt', '–', 'Schalter aus', '–', 'Eintrag löschen rot', '—', '(Version 1.2.3)', '(12 Tage, 3 MB)']);
      t.is('R-1.8 Rolle, gewählt, Untermenü, Beschreibung', await h.voice(), [['menuitem', null, null, null, null, false], ['menuitem', null, null, null, 'Zweite Zeile, grau und klein', false], ['menuitem', null, 'menu', 'false', null, false], ['menuitem', null, null, null, null, true], ['switch', 'false', null, null, null, false], ['menuitem', null, null, null, null, false]]);
      t.is('R-4.9 340 px breit, Punkte 46 px hoch, Radius 14 px, Name der Schaltfläche', [m.width, [...new Set(l.heights)], l.radius, l.role, l.name], [340, [46], '14px', 'menu', 'Mehr']); t.ok('R-3.9 aus Glas', l.blur);
      t.ok(`R-4.1 8 px unter der Schaltfläche, rechts bündig (${JSON.stringify([m, b])})`, near(m.top, b.bottom + 8) && near(m.right, b.right)); await inside(t, m);
      t.is('APD-87/E-1, E-11 getönt, drei senkrechte Punkte', await h.source('#ownMore'), { tinted: true, expanded: 'true', popup: 'menu', dots: 'senkrecht' }); t.is('S-1 Fokus auf dem ersten Punkt', await h.focused(), 'Bearbeiten');
    }],
    ['Untermenü', async t => {
      const h = menuHandle(t.page); await h.choose('Ansicht'); await t.settle(); const s = await h.subBox(), m = await h.box(), row = await h.rowBox('Ansicht');
      t.is('R-4.9 höchstens 5, gewähltes mit Häkchen', await h.items(), ['Liste ✓', 'Kacheln', 'Karte']); t.is('260 px breit', s.width, 260); t.ok(`oben bündig mit seinem Punkt (${JSON.stringify([s, row])})`, near(s.top, row.top)); if (!t.phone) t.ok('8 px neben dem Menü', near(s.right, m.left - 8) || near(s.left, m.right + 8)); await inside(t, s);
      t.is('S-4 der Punkt bleibt blau, aufgeklappt', await t.page.locator('.menu:not(.submenu) .mi[aria-haspopup]').evaluate(e => [e.classList.contains('on'), e.getAttribute('aria-expanded')]), [true, 'true']); t.is('R-1.8 Name und Rollen', [await t.page.locator('.submenu').getAttribute('aria-label'), (await h.voice()).map(v => v.slice(0, 2))], ['Ansicht', [['menuitemcheckbox', 'true'], ['menuitemcheckbox', 'false'], ['menuitemcheckbox', 'false']]]);
    }],
    ['Untermenü zu', async t => { const h = menuHandle(t.page); await h.click('.menu:not(.submenu) .mi[aria-haspopup]'); await t.settle(); t.is('S-4 zweiter Tipp schließt es, das Menü bleibt', [await h.count(), await h.focused()], [1, 'AnsichtListe']); }],
    ['Schalter', async t => { const h = menuHandle(t.page); await t.events(); await h.choose('Schalter'); await t.settle(); t.is('bleibt offen, eingeschaltet, gemeldet', [await h.count(), (await h.voice())[4].slice(0, 2), chosen(await t.events())], [1, ['switch', 'true'], ['Schalter · ein']]); }],
    ['Gesperrt', async t => { const h = menuHandle(t.page); await h.choose('Gesperrt'); await t.settle(); t.is('tut nichts', [await h.count(), chosen(await t.events())], [1, []]); }, behaviour],
    ['Gewählt', async t => { const h = menuHandle(t.page); await h.choose('Bearbeiten'); await t.settle(); t.is('läuft einmal, zu, Fokus zurück', [chosen(await t.events()), await h.count(), await h.ghosts(), await h.focused()], [['gewählt · Bearbeiten'], 0, 0, 'ownMore']); t.is('APD-87/E-5 wieder waagrecht, frei', await h.source('#ownMore'), { tinted: false, expanded: 'false', popup: 'menu', dots: 'waagrecht' }); }],
    ['Häkchen und Icon', async t => { await t.page.evaluate(() => ownOpen('ownLeft', 'ticks', 'left')); await t.settle(); const h = menuHandle(t.page), m = await h.box(), b = await h.anchorBox('#ownLeft'); t.is('Abstand ohne Punkt danach entfällt', await h.items(), ['Häkchen und Icon ✓', 'Ohne Häkchen']); t.ok('links bündig', near(m.left, Math.max(12, b.left)) && near(m.top, b.bottom + 8)); }],
    ['Langes Menü', async t => { await shut(t); const h = await open(t, '#ownLow'), m = await h.box(), b = await h.anchorBox('#ownLow'), l = await h.look(); t.ok(`reicht der Platz nicht, rollt es in sich, ab 200 px Platz darunter (${JSON.stringify([m, b])})`, l.scrolls && near(m.top, b.bottom + 8)); await inside(t, m); }],
    ['Langes Menü, Tasten', async t => {
      const h = menuHandle(t.page), shown = () => t.page.evaluate(() => { const a = document.activeElement, m = a.closest('.menu').getBoundingClientRect(), r = a.getBoundingClientRect(); return r.top >= m.top - 1 && r.bottom <= m.bottom + 1; }); await h.key('End'); await t.settle(); t.is('APD-149/S-24 rollt mit bis zum letzten', [await h.focused(), await shown()], ['Punkt 24', true]);
      await h.key('ArrowDown'); t.is('mit Umlauf zum ersten', [await h.focused(), await shown()], ['Punkt 1', true]); await h.key('ArrowUp'); t.is('und zurück', await h.focused(), 'Punkt 24'); await h.key('Home'); for (let i = 0; i < 12; i++) await h.key('ArrowDown'); await t.settle(); t.is('zwölf weiter, ganz zu sehen', [await h.focused(), await shown()], ['Punkt 13', true]);
    }],
    ['Nach oben', async t => { await shut(t); const h = await open(t, '#ownBottom'), m = await h.box(), b = await h.anchorBox('#ownBottom'); t.ok(`unter 200 px Platz darunter öffnet es nach oben, 8 px (${JSON.stringify([m, b])})`, near(m.bottom, b.top - 8) && near(m.right, b.right)); await inside(t, m); }],
    ['Gedreht', async t => { const s = t.page.viewportSize(), h = menuHandle(t.page); await t.resize(s.height, s.width); const m = await h.box(), b = await h.anchorBox('#ownBottom'); t.ok(`R-8.1, S-13 bleibt an der Schaltfläche (${JSON.stringify([m, b])})`, (near(m.bottom, b.top - 8) || near(m.top, b.bottom + 8)) && near(m.right, b.right)); await inside(t, m); t.is('getönt', (await h.source('#ownBottom')).tinted, true); }],
    ['Zurückgedreht', async t => { await (t.phone ? t.resize(402, 812) : t.resize(1194, 802)); const h = menuHandle(t.page), m = await h.box(), b = await h.anchorBox('#ownBottom'); t.ok('R-8.1', near(m.bottom, b.top - 8)); await shut(t); }],
    ['Untermenü gedreht', async t => { const s = t.page.viewportSize(), h = await open(t, '#ownMore'); await h.choose('Ansicht'); await t.settle(); await t.resize(s.height, s.width); const r = await h.subBox(), row = await h.rowBox('Ansicht'); t.ok(`R-8.1 neben seinem Punkt (${JSON.stringify([r, row])})`, near(r.top, row.top) || near(r.bottom, t.page.viewportSize().height - 12)); await inside(t, r); }],
    ['Untermenü zurückgedreht', async t => { await (t.phone ? t.resize(402, 812) : t.resize(1194, 802)); await shut(t); }],
    ['Sichere Ränder', async t => {   // wie iPhone quer mit Aussparung und Home-Leiste
      const root = v => t.page.evaluate(v => { for (const k of ['top', 'right', 'bottom', 'left']) if (v) document.documentElement.style.setProperty(`--safe-${k}`, `${v}px`); else document.documentElement.style.removeProperty(`--safe-${k}`); dispatchEvent(new Event('resize')); }, v); await root(40); await t.settle();
      const h = await open(t, '#ownLow'), m = await h.box(), { width, height } = t.page.viewportSize(); t.ok(`R-1.7 bleibt innerhalb (${JSON.stringify(m)})`, m.left >= 39.5 && m.right <= width - 39.5 && m.top >= 39.5 && m.bottom <= height - 39.5); await shut(t); await root(0); await t.settle();
    }, behaviour],
    ['Schaltfläche weg', async t => { const h = await open(t, '#ownLeft'), s = t.page.viewportSize(); await t.page.evaluate(() => { document.querySelector('#ownLeft').hidden = true; }); await t.resize(s.width, s.height - 60); t.is('R-8.1 das Menü schließt', await h.count(), 0); await t.page.evaluate(() => { document.querySelector('#ownLeft').hidden = false; }); await t.resize(s.width, s.height); }, behaviour],
    ['Daneben tippen', async t => {
      const { height } = t.page.viewportSize(); let h = await open(t, '#ownMore'); await h.press(30, height - 40, 0, 40 - 12 - 4); await t.settle(); t.is('APD-118/X-6 mehr als 20 px gewischt: bleibt offen', await h.count(), 1); await h.press(30, height - 60, 10, 10); await t.settle(); t.is('APD-118/X-2 mit 14 px Weg: zu', await h.count(), 0);
      const low = await h.anchorBox('#ownLow'); await open(t, '#ownMore'); await h.press(low.left + 20, low.top + 20); await t.settle(); t.is('APD-118/X-3, X-4 zu, was darunter liegt, reagiert nicht', [await h.count(), await h.focused()], [0, 'ownMore']); await t.page.waitForTimeout(0); await t.settle();
      await open(t, '#ownMore'); await t.page.evaluate(() => document.querySelector('.layer').click()); await t.settle(); t.is('Klick ohne Finger schließt auch', await h.count(), 0); await open(t, '#ownMore'); t.is('Wischen bewegt die Seite dahinter nicht', await t.page.evaluate(() => { const e = new Event('touchmove', { cancelable: true }); document.querySelector('.layer').dispatchEvent(e); return e.defaultPrevented; }), true); await shut(t);
    }, behaviour],
    ['Klick nach dem Loslassen (APD-118)', async t => {   // Die Ebene schließt schon beim Loslassen, der Klick dieser Berührung träfe dann, was darunter liegt
      await open(t, '#ownMore'); t.is('X-3 der erste wird verschluckt, der nächste zählt, 41 px daneben auch', await t.page.evaluate(() => {
        const e = document.querySelector('#ownLow'), r = e.getBoundingClientRect(), o = { pointerId: 6, pointerType: 'touch', isPrimary: true, clientX: r.x + 20, clientY: r.y + 20, bubbles: true, cancelable: true }, out = []; let n = 0; const count = x => { x.stopImmediatePropagation(); n++; }, click = (dx = 0) => { e.dispatchEvent(new MouseEvent('click', { ...o, clientX: o.clientX + dx })); out.push(n); };
        e.addEventListener('click', count, true); const layer = document.querySelector('.layer'); for (const type of ['pointerdown', 'pointerup']) layer.dispatchEvent(new PointerEvent(type, o)); click(41); click(); click(); e.removeEventListener('click', count, true); return out;
      }), [1, 1, 2]); await t.settle(); t.is('zu', await menuHandle(t.page).count(), 0); await t.events();
    }, behaviour],
    ['Später Klick nach dem Loslassen (APD-118)', async t => {   // Safari schickt ihn manchmal erst später. Gewartet wird in der Seite: Zeitgeber laufen dort auch unter Last in der Reihenfolge ihrer Frist, die Grenze liegt bei 700 ms
      const late = async ms => { await open(t, '#ownMore'); const n = await t.page.evaluate(async ms => {
        const e = document.querySelector('#ownLow'), r = e.getBoundingClientRect(), o = { pointerId: 6, pointerType: 'touch', isPrimary: true, clientX: r.x + 20, clientY: r.y + 20, bubbles: true, cancelable: true }, layer = document.querySelector('.layer'); let n = 0; const count = x => { x.stopImmediatePropagation(); n++; };
        e.addEventListener('click', count, true); for (const type of ['pointerdown', 'pointerup']) layer.dispatchEvent(new PointerEvent(type, o)); await new Promise(r => setTimeout(r, ms)); e.dispatchEvent(new MouseEvent('click', o)); e.removeEventListener('click', count, true); return n;
      }, ms); await t.settle(); return n; };
      t.is('nach 300 ms verschluckt, nach 900 ms nicht mehr', [await late(300), await late(900)], [0, 1]); t.is('zu', await menuHandle(t.page).count(), 0); await t.events();
    }, behaviour],
    ['Mehr-Schaltfläche (APD-87/E-1 bis E-11)', async t => { t.is('APD-87', await checkMehrKnopf(t.page, { sel: '#ownMore', untermenue: 'Ansicht' }), []); await t.settle(); }, behaviour],
    // wie checkMenuPosition in tests/ablauf.mjs, gemessen erst, wenn die Seite ganz ruht: Dort maß WebKit unter Last mitten im Wachsen
    ['Lage mit dem Finger (APD-187/T-2, T-3)', async t => {
      const h = menuHandle(t.page), at = []; for (const ms of [0, 120, 400]) { const b = await h.anchorBox('#ownMore'); await finger(t.page, '#ownMore', ms ? [['warte', ms]] : [], { fangen: false }); await t.settle(); const m = await h.box(); t.ok(`APD-187/T-3 Finger ${ms} ms: 8 px unter der Schaltfläche in Ruhegröße (${JSON.stringify([m, b])})`, near(m.top, b.bottom + 8, .6)); at.push(m); await shut(t); }
      t.ok(`APD-187/T-2 die Lage hängt nicht davon ab, wie lange der Finger liegt (${JSON.stringify(at)})`, at.every(m => near(m.top, at[0].top, .6) && near(m.left, at[0].left, .6)));
    }, behaviour],
    ['Wachsen (M-1 bis M-8)', async t => { const { width, height } = t.page.viewportSize(); t.is('APD-62', await checkWachsen(t.page, { menue: '#ownMore', untermenue: 'Ansicht', kontext: () => t.page.evaluate(() => { document.querySelector('#ownList').hidden = false; ownOpen('ownRow2', 'few', 'beside'); }), drehen: t.phone ? null : [height, width] }), []); await shut(t); await (t.phone ? t.resize(402, 812) : t.resize(1194, 802)); }, behaviour],
    ['Bewegung reduzieren (M-7)', async t => { await t.page.emulateMedia({ reducedMotion: 'reduce' }); await t.settle(); t.is('APD-62/M-7 nur Überblenden', await checkWachsen(t.page, { menue: '#ownMore', untermenue: 'Ansicht' }), []); await shut(t); await t.page.emulateMedia({ reducedMotion: null }); await t.settle(); }, behaviour],
    ['Kontextmenü', async t => {
      await t.page.evaluate(() => { document.querySelector('#ownList').hidden = false; }); const { h, m, r } = await beside(t, '#ownRow3');
      if (t.phone) t.ok(`R-4.2 iPhone: linksbündig darunter, 8 px (${JSON.stringify([m, r])})`, near(m.top, r.bottom + 8) && near(m.left, Math.max(12, r.left))); else t.ok(`R-4.2 iPad: daneben, 40 px darauf, oben bündig (${JSON.stringify([m, r])})`, near(m.left, r.right - 40) && near(m.top, r.top)); await inside(t, m);
      t.is('Kachel getönt, sagt ‚öffnet Menü‘', await h.source('#ownRow3'), { tinted: true, expanded: 'true', popup: 'menu', dots: null });
    }],
    ['Kontextmenü zu', async t => { const top = () => t.page.locator('#ownList').evaluate(l => l.scrollTop), before = await top(); await shut(t); t.is('R-4.2 die Liste bleibt stehen', await top(), before); }],
    ['Kontextmenü ganz unten', async t => {
      await t.page.evaluate(() => { const l = document.querySelector('#ownList'), r = document.querySelector('#ownRow13'); r.dataset.stay = '1'; l.scrollTop = l.scrollHeight; }); const { m, r } = await beside(t, '#ownRow13');
      if (t.phone) t.ok(`R-4.2 kein Platz darunter: darüber (${JSON.stringify([m, r])})`, near(m.bottom, r.top - 8)); else t.ok(`R-4.2 rückt hoch, bleibt daneben (${JSON.stringify([m, r])})`, near(m.left, r.right - 40) && near(m.bottom, t.page.viewportSize().height - 12)); await inside(t, m); await shut(t);
    }],
    ['Kontextmenü quer', async t => {
      if (!t.phone) return; await t.resize(812, 402); const { m, r } = await beside(t, '#ownRow5', 'five'); t.ok(`R-4.2, RLB-125 weder darunter noch darüber: rechtsbündig auf der Kachel (${JSON.stringify([m, r])})`, near(m.right, 800) && near(m.top, Math.min(r.top, 390 - m.height))); await inside(t, m);
    }],
    ['Kontextmenü quer, zu hoch', async t => { if (!t.phone) return; await shut(t); const { h, m } = await beside(t, '#ownRow6', 'all'); t.ok('passt nirgends ganz: die Liste rückt, das Menü rollt', (await h.look()).scrolls); await inside(t, m); }],
    ['Kontextmenü wieder hoch', async t => { await shut(t); t.is('der Platz unter der Liste ist wieder weg', await t.page.locator('#ownList').evaluate(l => [l.style.paddingBottom, l.dataset.padded ?? null]), ['', null]); await (t.phone ? t.resize(402, 812) : t.settle()); }],
    ['Kontextmenü über der Backup-Kachel', async t => {
      await t.page.evaluate(() => { document.querySelector('#own').hidden = true; document.querySelector('#own').style.display = 'none'; }); if (t.phone) { await t.page.evaluate(() => document.querySelector('#back').click()); await t.settle(); }
      await t.page.evaluate(() => { const foot = document.querySelector('#side .side-foot'), n = document.createElement('div'), l = document.querySelector('#side .side-list'); n.className = 'bhint'; n.id = 'ownHint'; n.style.cssText = 'height: 90px'; n.textContent = 'Backup'; foot.prepend(n); l.scrollTop = l.scrollHeight; }); await t.settle();
      const row = '#side .side-row[data-bean="validation"]'; await t.page.evaluate(row => { const r = document.querySelector(row); const l = r.closest('.side-list'); l.scrollTop += r.getBoundingClientRect().bottom - document.querySelector('#ownHint').getBoundingClientRect().top + 4; AD.presentation.present('menu', ownItems.few(), { sourceItem: r, align: 'beside' }); }, row); await t.settle(); const h = menuHandle(t.page), m = await h.box(), tile = await h.anchorBox('#ownHint'); t.ok(`R-4.2 endet 12 px über ihr (${JSON.stringify([m, tile])})`, m.bottom <= tile.top - 11.5); await inside(t, m);
    }],
    ['Kontextmenü der Liste gedreht', async t => {
      await shut(t); await t.page.evaluate(() => { document.querySelector('#ownHint').remove(); const l = document.querySelector('#side .side-list'), r = document.querySelector('#side .side-row[data-bean="alert"]'); l.scrollTop += r.getBoundingClientRect().bottom - innerHeight + 60; AD.presentation.present('menu', ownItems.few(), { sourceItem: r, align: 'beside' }); }); await t.settle(); await inside(t, await menuHandle(t.page).box());
      const { width, height } = t.page.viewportSize(); await t.resize(height, width); const h = menuHandle(t.page); if (await h.count()) await inside(t, await h.box()); else t.ok('nur zu, wenn die Kachel weg ist', false);
    }],
    ['In einer festen Leiste (APD-187/T-1)', async t => { await shut(t); await (t.phone ? t.resize(402, 812) : t.resize(1194, 802)); const h = await open(t, '#sideMore'), m = await h.box(), bar = await h.anchorBox('#side .side-head'); t.ok(`APD-187/T-1 beginnt genau an ihrem Ende (${JSON.stringify([m, bar])})`, near(m.top, bar.bottom, .6)); await inside(t, m); }],
    ['Im Fensterkopf', async t => {
      await shut(t); await t.page.evaluate(() => { AD.presentation.present('sheet', `<form method="dialog">${AD.dlgHead('Fenster', { right: `<button type="button" class="round" id="ownInside" aria-label="Mehr">${AD.ic('ellipsis')}</button>` })}<div class="dlg-body"><p>Inhalt</p></div></form>`, {}); }); await t.settle(); await t.page.evaluate(() => ownOpen('ownInside', 'few')); await t.settle();
      const h = menuHandle(t.page), m = await h.box(), bar = await h.anchorBox('#dlg .dlg-head'); t.ok(`APD-187/T-1 am Ende des Fensterkopfs (${JSON.stringify([m, bar])})`, near(m.top, bar.bottom, .6)); await inside(t, m); t.is('liegt im Fenster, sonst wäre es gesperrt', await t.page.locator('.menu').evaluate(e => e.parentElement.id), 'dlg');
    }],
    ['Fenster zu', async t => { await shut(t); await t.page.evaluate(() => AD.presentation.dismiss()); await t.settle(); }],
    ['Aufgeräumt', async t => { await shut(t); await (t.phone ? t.resize(402, 812) : t.resize(1194, 802)); await t.page.evaluate(() => { document.querySelector('#own').hidden = false; document.querySelector('#own').style.display = ''; document.querySelector('#ownList').hidden = true; }); await t.settle(); }],
    // APD-207 und der fehlende Rahmen in der Höhe: in 5.26.0 ragt das Menü 1 bis 2 px bzw. ganz hinaus
    ['Nie über einen Rand (APD-207)', ({ side, is, onDevice }) => side === 'neu' && onDevice({}, async page => {
      await page.evaluate(extra); const OUT = ';top:110vh;bottom:auto', ABOVE = ';top:-200px;bottom:auto', TALL = ';top:40px;bottom:auto;height:calc(100vh - 80px)';
      for (const [name, id, options] of [['unter der Schaltfläche', 'ownLeft'], ['langes Menü', 'ownLeft', { items: 'long' }], ['über der Schaltfläche', 'ownBottom', { align: 'right' }], ['Untermenü', 'ownMore', { items: 'all', align: 'right', submenu: 'Ansicht' }],
        ['Schaltfläche unter dem Bildschirm', 'ownLow', { at: OUT }], ['langes Menü, Schaltfläche unter dem Bildschirm', 'ownLow', { at: OUT, items: 'long' }], ['Schaltfläche über dem Bildschirm', 'ownLeft', { at: ABOVE, items: 'long' }], ['Schaltfläche fast so hoch wie der Bildschirm', 'ownLeft', { at: TALL, items: 'all' }],
        ['an der Kachel', 'ownRow3', { align: 'beside' }], ['an der Kachel, langes Menü', 'ownRow3', { align: 'beside', items: 'long' }], ['Kachel unter dem Bildschirm', 'ownRow13', { align: 'beside', items: 'all' }]]) is(name, await shifted(page, id, options), []);
    }), behaviour],
    ['Abstand unten: Tastatur und Backup-Kachel', ({ is, ok, phone, onDevice }) => onDevice({}, async page => {
      await page.evaluate(extra);
      is('R-1.7 langes Menü: am sicheren Rand, bei offener Tastatur 12 px', await page.evaluate(() => {
        const real = window.visualViewport, gap = () => { ownOpen('ownLeft', 'long', 'left'); const m = document.querySelector('.menu'), g = innerHeight - parseFloat(m.style.top) - parseFloat(getComputedStyle(m).height); AD.presentation.dismiss(); return Math.round(g); };
        document.documentElement.style.setProperty('--safe-bottom', '34px'); const closed = gap(); Object.defineProperty(window, 'visualViewport', { configurable: true, get: () => ({ height: innerHeight - 300, width: innerWidth, offsetTop: 0, offsetLeft: 0, scale: 1, addEventListener() {}, removeEventListener() {} }) });
        const open = gap(); Object.defineProperty(window, 'visualViewport', { configurable: true, get: () => real }); document.documentElement.style.removeProperty('--safe-bottom'); return [closed, open];
      }), [34, 12]);
      if (!phone) return;
      await page.evaluate(() => { document.querySelector('#own').style.display = 'none'; document.querySelector('#back').click(); }); await page.evaluate(() => window.__idle());
      const gaps = await page.evaluate(() => {   // die Kachel Stück für Stück höher, das Menü daneben nie näher als 12 px an der Backup-Kachel
        const foot = document.querySelector('#side .side-foot'), hint = document.createElement('div'), list = document.querySelector('#side .side-list'), row = list.querySelector('.side-row[data-bean="validation"]'), out = [];
        hint.className = 'bhint'; hint.style.cssText = 'height: 90px'; hint.textContent = 'Backup'; foot.prepend(hint); list.style.paddingBottom = '600px';
        for (let up = 60; up <= 260; up += 4) { list.scrollTop += row.getBoundingClientRect().bottom - (hint.getBoundingClientRect().top - up); AD.presentation.present('menu', ownItems.few(), { sourceItem: row, align: 'beside' }); const m = document.querySelector('.menu'), b = parseFloat(m.style.top) + parseFloat(getComputedStyle(m).height); out.push([Math.round(hint.getBoundingClientRect().top - b), parseFloat(m.style.top) > row.getBoundingClientRect().top]); AD.presentation.dismiss(); }
        return out;
      });
      ok(`R-4.2 nie näher als 12 px an der Backup-Kachel (${JSON.stringify(gaps.filter(g => g[0] < 12))})`, gaps.every(g => g[0] >= 12)); ok('darüber und darunter kam beides vor', new Set(gaps.map(g => g[1])).size === 2);
    }), behaviour],
    // Wer schnell tippt, öffnet das Untermenü, solange das Menü noch wächst: Es steht dort, wo es auch in Ruhe stünde, auch in einem gerollten Menü
    ['Untermenü, solange das Menü wächst', ({ side, is, ok, onDevice }) => onDevice({}, async page => {
      await page.evaluate(extra);
      for (const count of side === 'neu' ? [0, 24] : [0]) {   // in 5.26.0 springt ein gerolltes Menü an den Anfang
        const [growing, early, rest, kept, off] = await page.evaluate(async count => {
          ownItems.sub = () => [...ownItems.long().slice(0, count), ...ownItems.all().slice(0, 4), ...ownItems.long().slice(0, count / 2)]; ownOpen('ownMore', 'sub');
          const menu = document.querySelector('.menu'), item = [...menu.querySelectorAll('.mi')].find(e => e.textContent.startsWith('Ansicht')), place = () => { const s = document.querySelector('.submenu').style; return [s.left, s.top].map(n => Math.round(parseFloat(n))); };
          menu.scrollTop = count && item.offsetTop - 60; const at = menu.scrollTop, before = menu.getAnimations().length > 0; item.click(); const first = place();
          menu.getAnimations().forEach(a => a.finish()); item.click(); await __idle(); item.click(); const second = place(), kept = [menu.scrollTop, at], off = Math.round(second[1] - item.getBoundingClientRect().top); while (AD.presentation.top) AD.presentation.dismiss(); await __idle(); return [before, first, second, kept, off];
        }, count);
        ok('das Menü wächst noch', growing); is(`${count ? 'gerolltes' : 'kurzes'} Menü: gleiche Lage wie in Ruhe`, early.map((n, i) => near(n, rest[i])), [true, true]); is('R-4.5 bleibt gerollt, das Untermenü steht auf der Höhe seines Punkts', [near(...kept), near(off, 0), !count || kept[1] > 300], [true, true, true]);
      }
    }), behaviour],
    ['Große Schrift', async t => { await t.textSize('ax1'); const h = await open(t, '#ownMore'), m = await h.box(); await inside(t, m); t.ok('R-1.10 der Wert steht unter dem Text', await t.page.locator('.menu .mi .val').evaluate(v => { const i = v.closest('.mi').querySelector('svg').getBoundingClientRect(); return v.getBoundingClientRect().top >= i.bottom - 1; })); }],
    ['Große Schrift, Untermenü', async t => { const h = menuHandle(t.page); await h.choose('Ansicht'); await t.settle(); await inside(t, await h.subBox()); }, behaviour],
    ['Größte Schrift', async t => { await shut(t); await t.textSize('ax5'); const h = await open(t, '#ownMore'); t.ok('rollt in sich', (await h.look()).scrolls); await inside(t, await h.box()); await shut(t); await t.page.evaluate(() => { document.querySelector('#ownList').hidden = false; }); const { m } = await beside(t, '#ownRow4'); await inside(t, m); }, behaviour],
    ['Schrift zurück', async t => { await shut(t); await t.textSize(null); }],
  ],
  counterchecks: {
    border: { red: ['test'], file: 'beans/menu/bean.js', from: 'if (fullHeight(el) <= room) return;', to: 'if (el.scrollHeight <= room) return;', steps: ['Nie über'] },
    outside: { red: ['test'], file: 'beans/menu/bean.js', from: 'const end = Math.min(r.top - 8, bottom), below', to: 'const end = r.top - 8, below', steps: ['Nie über'] },
    clamp: { red: ['test'], file: 'beans/menu/bean.js', from: 'Math.max(T, Math.min(top, end - fullHeight(el)))', to: 'Math.max(T, top)', steps: ['Nie über'] },
    noRoom: { red: ['test'], file: 'beans/menu/bean.js', from: 'if (Math.max(below, above) < Math.min(MENU_LEAST, height))', to: 'if (false)', steps: ['Nie über'] },
    keyboard: { red: ['test'], file: 'beans/menu/bean.js', from: 'kbOffen() ? 0 : g.bottom', to: 'g.bottom', steps: ['Abstand unten'] },
    footGap: { red: ['test'], file: 'beans/menu/bean.js', from: 'Math.min(bottom, foot.top - 12)', to: 'Math.min(bottom, foot.top)', steps: ['Abstand unten'], view: 'iPhone' },
    growing: { red: ['test'], file: 'beans/menu/bean.js', from: 'growing = menu.getAnimations?.().length, x', to: 'growing = 0, x', steps: ['Untermenü, solange'] },
    jumps: { red: ['test'], file: 'beans/menu/bean.js', from: '  el.scrollTop = menuScroll.get(el) || 0;\n', to: '', steps: ['Untermenü, solange'] },
    scrolled: { red: ['test'], file: 'beans/menu/bean.js', from: 'item.offsetTop - menu.scrollTop', to: 'item.offsetTop', steps: ['Untermenü, solange'] },
    rule: { red: ['test'], both: true, file: 'beans/menu/bean.css', from: 'width: 100%; min-height: 46px;', to: 'width: 100%; min-height: 44px;', steps: ['Eigene Schaltflächen', 'Alle Arten'] },
    behaviour: { red: ['test', 'compare', 'picture'], file: 'beans/menu/bean.js', from: ' : r.bottom + 8);', to: ' : r.bottom + 6);', steps: ['Eigene Schaltflächen', 'Alle Arten'] },
    swallowed: { red: ['test'], both: true, file: 'base/gesture.js', from: 'function klickVerschlucken(x, y) {', to: 'function klickVerschlucken(x, y) { return;', steps: ['Eigene Schaltflächen', 'Klick nach dem Loslassen'] },
    early: { red: ['test'], both: true, file: 'base/gesture.js', from: 'SCHICHT_KLICK_MS = 700', to: 'SCHICHT_KLICK_MS = 0', steps: ['Eigene Schaltflächen', 'Später Klick'] },
    late: { red: ['test'], both: true, file: 'base/gesture.js', from: 'SCHICHT_KLICK_MS = 700', to: 'SCHICHT_KLICK_MS = 7000', steps: ['Eigene Schaltflächen', 'Später Klick'] },
    structure: { red: ['compare'], file: 'beans/menu/bean.js', from: '<div class="sep" role="separator"></div>', to: '<div class="sep"></div>', steps: ['Eigene Schaltflächen', 'Alle Arten'] },
    appearance: { red: ['picture'], file: 'beans/menu/bean.css', from: '.menu .mi.red { color: var(--danger); }', to: '.menu .mi.red { color: var(--ink); }', steps: ['Eigene Schaltflächen', 'Alle Arten'] },
  },
};
