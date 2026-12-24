// Bean-Katalog, Teil ‚tippen‘ (seit 5.24.0, Sitzung AppDesign 0070): jede Stelle, die unter ‚Ausprobieren‘ auf eine Berührung reagiert, dreimal mit dem Finger (tests/tippen.mjs) –
//   APD-124/B-25 kurz (60 ms), APD-124/B-26 lang (400 ms), APD-124/B-27 das Loslassen kommt nicht an (Modell der Messung P-154/5: Ende und Klick erst mit der nächsten Berührung), danach APD-124/B-28 eine
//   Berührung daneben: nichts bleibt gehoben. Maßstab ist dieselbe Stelle ohne Finger ausgelöst (el.click(), wie VoiceOver): Protokoll, Felder, Schalter und was offen ist, müssen gleich sein – also wirkt
//   jedes Tippen genau einmal und nur dort. Dazu bei APD-124/B-26 (R-3.6): die Schaltfläche hebt sich, bleibt unter dem Finger und wandert nicht (P-148/9); danach bleibt nichts gehoben (P-154/5).
// Stellen: alle antippbaren Elemente der Vorführung (navigationbar: auch die Kopfzeile), je Bean eines von gleich gebauten (PRUEF_JE_ART=2: zwei); dazu FAELLE, was erst nach einem Schritt da ist (Menü, Sprechblase, Fenster …).
// Langes Drücken (Kacheln mit AD-Bean longpress, ab AX1 Schaltflächen einer Leiste: Großanzeige): bei APD-124/B-27 geht nach 0,6 s das Kontextmenü bzw. die Großanzeige auf, der Finger liegt ja noch – dann zählt nur, dass danach nichts hängen bleibt.
import { pruefung } from './pruefe.mjs';
import { arbeitsOrdner } from './version.mjs';
import { safariWischen } from './safari.mjs';
import { fingerTipp, endeNach } from './tippen.mjs';
import { readFileSync, readdirSync } from 'node:fs';

const ORDNER = new URL(import.meta.url.includes('/fassung/') ? '../../../' : '../', import.meta.url), V = arbeitsOrdner(ORDNER), JE_ART = +process.env.PRUEF_JE_ART || 1;   // PRUEF_ZEIT=1: Dauer je Bean

// Gegenproben (lauf.mjs --gegenprobe katalog, Fälle tippen…): je ein eingeschleuster Fehler in vN/ui.js bzw. vN/design.css
export const GEGENPROBEN_TIPPEN = {
  tippenRutscht: { was: 'APD-124/B-26: die Schaltfläche rutscht beim Berühren weg', beans: ['highlight'], ersetze: [["el.classList.remove('highlight-fade'); el.classList.add('highlighted');", "el.classList.remove('highlight-fade'); el.classList.add('highlighted'); el.style.translate = '0 60px';"]],
    zeichen: /APD-124\/B-26 highlight [^\n]*(rutscht|liegt nicht mehr)/ },
  tippenBleibt: { was: 'APD-124/B-25, APD-124/B-26: die Schaltfläche bleibt nach dem Loslassen gehoben', beans: ['highlight'], ersetze: [["    el.classList.remove('highlighted');\n  };", '  };']], zeichen: /APD-124\/B-26 highlight [^\n]*bleibt gehoben/ },
  tippenSperrt: { was: 'APD-124/B-26: ein Tippen über 200 ms löst nichts aus', beans: ['highlight'], ersetze: [["addEventListener('pointerup', () => beruehrAus(), true);", "addEventListener('pointerup', e => { if (beruehr && e.timeStamp - beruehr.t0 > 200) beruehrAbbruch(); beruehrAus(); }, true);"], ['beruehr = { el, x0: e.clientX', 'beruehr = { el, t0: e.timeStamp, x0: e.clientX']],
    zeichen: /APD-124\/B-26 highlight [^\n]*wirkt anders/ },
  tippenDoppelt: { was: 'APD-124/B-27: der verspätete Klick wirkt noch einmal', beans: ['field'], ersetze: [['fire(Infinity)', 'fire(performance.now())']], zeichen: /APD-124\/B-27 field [^\n]*Eingabe löschen/ },
  tippenGross: { was: 'APD-124/B-25: Skriptfehler beim Aufsetzen auf das ⓧ ab AX1 (5.20.0 vor der Korrektur)', beans: ['field'], text: '53', ersetze: [['button.matches(BAR_ITEMS)', 'button.matches(GROSS_SEL)']], zeichen: /APD-124\/B-25 field [^\n]*wirkt anders/ },
};

// Seiten gleichzeitig: ein Tippen besteht fast nur aus Warten (Dauer des Fingers, bis nichts mehr läuft)
const SEITEN = 3;
const BEANS = readdirSync(new URL('katalog/', ORDNER)).filter(f => /^[a-z]+\.js$/.test(f)).map(f => f.slice(0, -3)).filter(k => k !== 'serviceworker');
// Teil ‚tippen Text 53‘ (iPhone hoch, PRUEF_TEXT=53): ab AX1 gehört langes Drücken in einer Leiste der Großanzeige (R-2.6), und ⓧ und Pfeil gehen einen eigenen Weg – beim Zusammenführen
// von 5.19.2 in 5.20.0 warf er einen Skriptfehler, das ⓧ leerte mit dem Finger nicht mehr (kein p.click() zeigte es: Maus)
const GROSS = ['field', 'searchfield', 'textview', 'decimal', 'navigationbar', 'presentation', 'segmentedcontrol', 'notice', 'guidedform', 'largecontentviewer'];
// Stellen, die erst nach Schritten da sind: [Bean, Schritte (ohne Finger angeklickt; ‹Feld=Text› füllt; Funktion), Stellen, was der Finger absichtlich anders macht als der Klick: Stelle → oberste Zeile im Protokoll]
const kachelAuf = sel => Object.assign(async p => { const r = await p.locator(sel).boundingBox(); await safariWischen(p, r.x + r.width - 40, r.y + r.height / 2, [1, 2, 3, 4, 5, 6, 7, 8].map(i => [-25 * i, 0, 16])); }, { text: `${sel} gewischt` });
const FAELLE = [
  ['presentation', ['#adLeiste [data-command="more"]'], ['.menu .mi:first-of-type', '.menu .mi[aria-haspopup]', '.menu .mi.red', '.layer']],
  ['presentation', ['#adLeiste [data-command="more"]', '.menu .mi.red'], ['.pop .btns button:first-child', '.pop .btns button:last-child', '.layer']],
  ['presentation', ['#adLeiste [data-command="more"]', '.menu .mi:first-of-type'], ['#dlgX', '#adAnderes', '#adBlaettern']],
  ['presentation', ['#adLeiste [data-command="more"]', '.menu .mi:first-of-type', '#adTitel=Florenz'], ['#dlgOk', '#dlgX']],
  ['alert', ['#bkProbe button:nth-of-type(1)'], ['#msg [data-x]']],
  ['searchfield', ['#bkSfOpen', '#bksearch=Sydney'], ['#bksclear', '#bksnext', '#bksclose']],
  ['searchfield', ['#bkSlOpen', '#bklsearch=Sydney'], ['#bklsclear', '#bklsclose', '#bkSl .bk-kachel']],
  ['expansiontooltip', ['#bkExLang'], ['#dlgX', '#dlg .dlg-head h3']],
  ['guidedform', ['#bkGfOpen'], ['#dlg .dlg-head button:not(#dlgX)', '#dlgX']],
  ['recentlydeleted', ['#bkProbe [data-del]'], ['#bkRd > button', '#bkRd [data-del]']],
  ['pathmonitor', ['#bkPmAus'], ['.ad-pathmonitor-toast', '#bkPmAn']],
  ['swipeactions', [kachelAuf('[data-k="k1"]')], ['.ad-swipeactions-button', '.ad-swipeactions-button.destructive', '[data-k="k1"]', '[data-k="k2"]'], { '[data-k="k1"]': /^toggle · closed · Erster/, '[data-k="k2"]': /^toggle · closed · Erster/ }],   // R-7.8 W-4, W-42: schließt nur
  ['scrollview', ['#bkSvRows'], ['.ad-scrollview-buttons button:last-child', '#bkSvRows', '.ad-navigationbar-title']],
  ['splitview', [], ['#side .side-row:not(.current)', '#sideHide', '#sideMore', '#back']],
  ['field', ['#bkFiLine=Eins zwei'], ['.ad-field-clear', '#bkFiText']],
  ['textview', ['#bkTvText=Eins zwei'], ['.ad-field-clear', '#bkTvLine']],
  ['decimal', ['#bkDcMoney=12'], ['.ad-field-clear', '#bkDcKm']],
];

// Zustand der Seite ohne Uhrzeiten: Protokoll, Felder, Schalter, was offen ist, Auswahl der Seite (‚current gesetzt‘ meldet die Vorführung von highlight, solange der Finger liegt)
function zustandHier() { const da = e => !!e?.getClientRects().length, alle = s => [...document.querySelectorAll(s)], ohneZeit = s => s.replace(/\d{4}\.\d\d\.\d\d \d\d\.\d\d/g, 'Zeit').replace(/\d+:\d\d(:\d\d)?/g, 'Zeit').trim();
  return JSON.stringify({ protokoll: alle('#bkProt li').map(l => { const k = l.cloneNode(true); k.querySelector('small')?.remove(); return ohneZeit(k.textContent).replace(/ · current gesetzt$/, ''); }),
    felder: alle('#app input, #app textarea, dialog[open] input, dialog[open] textarea').map(f => `${f.id}=${/checkbox|radio/.test(f.type) ? f.checked : f.value}`),
    an: alle('[aria-pressed], [aria-checked], [aria-expanded]').filter(da).map(e => ['pressed', 'checked', 'expanded'].map(k => e.getAttribute('aria-' + k)).join()).join(' '),
    offen: AD.presentation.stack.map(h => h.kind).join(' › '), menue: alle('.menu .mi').map(m => m.textContent.trim()), pop: document.querySelector('.pop')?.textContent.trim() || '',
    fenster: AD.dlg.open ? AD.dlg.querySelector('h3')?.textContent || 'ja' : '', meldung: AD.msg.open ? ohneZeit(AD.msg.textContent) : '', seite: location.hash, liste: da(document.querySelector('#side')),
    kacheln: ohneZeit(alle('#bkProbe button, #bkProbe .irow').map(e => e.textContent.trim()).join('|')), hell: document.documentElement.classList.contains('ad-appearance-light'), dunkel: document.documentElement.classList.contains('ad-appearance-dark') }); }
const unterschied = (a, b) => { const x = JSON.parse(a), y = JSON.parse(b); return Object.keys(x).filter(k => JSON.stringify(x[k]) !== JSON.stringify(y[k])).slice(0, 3).map(k => `${k}: ${JSON.stringify(y[k]).slice(0, 90)} statt ${JSON.stringify(x[k]).slice(0, 90)}`).join(' · '); };
// warten, bis sich 120 ms lang nichts ändert und nichts mehr läuft (höchstens 3 s)
const steht = (p, min = 200) => p.evaluate(`(async min => { ${zustandHier}
  const w = ms => new Promise(r => setTimeout(r, ms)), laeuft = () => document.getAnimations().some(a => a.playState === 'running' && a.effect?.getComputedTiming().iterations !== Infinity) || /(^|\\s)(nav-|sheet-(gliding|dragging))/.test(document.documentElement.className);
  await w(min); let z = '', gleich = 0; const bis = performance.now() + 3000;
  while (gleich < 3 && performance.now() < bis) { const n = laeuft() ? '' : zustandHier(); gleich = n && n === z ? gleich + 1 : 0; z = n; if (gleich < 3) await w(40); }
  return zustandHier(); })(${min})`);
// ohne Finger ausgelöst (Klick wie von VoiceOver, Feld: Fokus) – erst, wenn ui.js einen Klick nach dem Rollen zum Feld nicht mehr verwirft (1 s nach dem letzten Fokus, APD-36/B-3)
const ausloesen = e => e.ownerDocument.defaultView.eval('window.__fokusFrei()').then(() => e.matches('input:not([type=checkbox]), textarea') ? e.focus() : e.click());
const haengt = p => p.evaluate(() => [...document.querySelectorAll('.highlighted, .lifted, .lift-layer:not(.gone), .ad-largecontentviewer')].map(e => `${e.id ? '#' + e.id : e.tagName.toLowerCase() + '.' + [...e.classList].join('.')} ‚${e.textContent.trim().slice(0, 30)}‘`).join(', '));

export async function tippenKatalog(pw, { out, teil = '' } = {}) {
  const gpName = (process.env.PRUEF_GEGENPROBE || '').match(/^katalog:(tippen\w+)$/)?.[1] || '', gp = gpName ? GEGENPROBEN_TIPPEN[gpName] : null;
  if (gp?.text) process.env.PRUEF_TEXT = gp.text;
  const t = pruefung('bean-katalog-tippen', pw, { out }), nur = gp?.beans || (process.env.PRUEF_BEANS || '').split(',').filter(Boolean);
  if (gpName && !gp) t.fehler('R-3.6', `unbekannte Gegenprobe ‚${gpName}‘`);
  let ui = readFileSync(new URL(`${V}/ui.js`, ORDNER), 'utf8');
  for (const [alt, neu] of gp?.ersetze || []) { if (ui.split(alt).length !== 2) t.fehler('R-3.6', `Gegenprobe ${gpName}: Stelle nicht genau einmal in ${V}/ui.js`); ui = ui.replace(alt, () => neu); }
  const b = await t.browser(); let n = 0;
  const gross = /Text/.test(teil), geraet = teil.replace(/^tippen ?/, '').replace(/ ?Text \d+$/, '');
  // eine Seite (eigener Speicher): arbeitet Aufträge ab, bis keiner mehr da ist
  const arbeite = async (ansicht, auftraege) => {
    const p = await t.seite(b, ansicht);
    // jedes Laden beginnt ohne gespeicherte Daten; Drucken und Teilen enden sofort (sonst hängt das Protokoll vom Druckdienst ab)
    await p.addInitScript(() => { try { localStorage.clear(); } catch { } window.print = () => {}; navigator.canShare = () => true; navigator.share = async () => {};
      let fokus = -1e9; addEventListener('focusin', e => { if (e.target.matches?.('input, textarea')) fokus = performance.now(); }, true);
      window.__fokusFrei = async () => { while (performance.now() - fokus < 1020) await new Promise(r => setTimeout(r, 20)); }; });
    if (gp) await p.route(new RegExp(`/${V}/ui\\.js(\\?.*)?$`), r => r.fulfill({ body: ui, contentType: 'text/javascript' }));
    const lade = async bean => { await p.goto('about:blank'); await p.goto(new URL(`katalog/index.html#${bean}`, ORDNER).href); await p.waitForFunction(() => window.__katalog);
      await p.evaluate(b => { if (AD.isPhone() && b !== 'splitview') AD.splitview.show('secondary', () => __katalog.showBean(b)); else if (AD.isPhone()) AD.splitview.show('secondary'); }, bean); return steht(p, 150); };
    // Ausgangslage: zuerst nur schließen und neu zeichnen; steht die Bean dann nicht wie frisch geladen da, neu laden
    const start = async (bean, frisch, schritte) => {
      await p.evaluate(b => { [...AD.presentation.stack].reverse().forEach(h => AD.presentation.dismiss(h)); if (AD.msg.open) AD.msg.close(); document.activeElement?.blur?.(); __katalog.showBean('serviceworker'); __katalog.showBean(b); }, bean);
      if (await steht(p, 100) !== frisch.z) { frisch.z = await lade(bean); frisch.n = (frisch.n || 0) + 1; }
      for (const s of schritte) { if (typeof s === 'function') { await s(p); await steht(p, 150); continue; }
        const [, sel, text] = s.match(/^(#\w+)=(.*)$/) || [];
        if (sel) { await p.locator(sel).focus(); await p.locator(sel).fill(text); } else { const e = await p.$(s); if (!e) throw new Error(`Schritt ${s} fehlt`); await e.evaluate(e => { const r = e.getBoundingClientRect(); if (r.top < 100 || r.bottom > innerHeight - 100) e.scrollIntoView({ block: 'center' }); }); await e.evaluate(ausloesen); }
        await steht(p, 150); }
    };
    for (let a; (a = auftraege.shift());) { const [bean, fall] = a;
      const frisch = { z: await lade(bean) }, t0 = Date.now(); let k = 0;
      const ziele = fall ? [] : await p.evaluate(([je, kopf]) => { const arten = {}, liste = [];
        for (const e of document.querySelectorAll('#bkProbe button, #bkProbe a[href], #bkProbe label.check, #bkProbe input, #bkProbe textarea, #bkProbe .irow, #bkProbe [onclick]' + (kopf ? ', #app > .ad-navigationbar button' : ''))) {
          if (e.disabled || !e.getClientRects().length || (e.matches('.irow') && !e.matches('button') && !e.onclick) || e.closest('label.check') && !e.matches('label')) continue;
          const art = e.tagName + [...e.classList].filter(c => !/^(on|current|visible)$/.test(c)).join('.') + '<' + e.parentElement.className + '|' + (e.dataset.adBean || ''); if ((arten[art] = (arten[art] || 0) + 1) > je) continue;
          const alle = [...document.querySelectorAll('#app *')]; liste.push(e.id ? '#' + CSS.escape(e.id) : `nr:${alle.indexOf(e)}`);
        } return liste; }, [JE_ART, bean === 'navigationbar']);
      const [, schritte, stellen, anders = {}] = fall || [bean, [], ziele];
      for (const stelle of stellen) {
        const wo = () => p.evaluateHandle(s => s.startsWith('nr:') ? document.querySelectorAll('#app *')[+s.slice(3)] : [...document.querySelectorAll(s)].find(e => e.getClientRects().length && !e.disabled), stelle).then(h => h.asElement());
        const los = async () => { await start(bean, frisch, schritte); return wo(); };
        try {
          let el = await los();
          if (!el) { if (schritte.length && !(bean === 'splitview')) t.fehler('R-3.6', `APD-124/B-25 ${bean} ${stelle} fehlt nach ${schritte.map(s => s.text || s).join(' › ')}`); continue; }
          const art = await el.evaluate(e => ({ name: e.id ? '#' + e.id : (e.getAttribute('aria-label') || e.textContent.trim().slice(0, 30) || e.className), lang: e.dataset.adBean === 'longpress' || (document.documentElement.classList.contains('ts-ax') && e.matches(':is(.ad-navigationbar, .bbar, .dlg-head, .side-head, #side .ad-searchfield, .ad-scrollview-buttons) button')), knopf: e.matches('button'), feld: e.matches('input, textarea'), schicht: e.matches('.layer') }));
          const name = `${bean} ${schritte.length ? (schritte.at(-1).text || schritte.at(-1)) + ' › ' : ''}${art.name}`; n++; k++;
          const setze = async (e, o) => art.schicht ? fingerTipp(p, await e.evaluate(e => { for (const [x, y] of [[12, innerHeight - 12], [innerWidth - 12, innerHeight - 12], [12, innerHeight / 2]]) if (document.elementFromPoint(x, y) === e) return { x, y }; return { x: 12, y: 12 }; }), o) : fingerTipp(p, e, o);
          // Maßstab: ohne Finger (Feld: Fokus)
          await el.evaluate(ausloesen); let soll = await steht(p, 200);
          for (const [nr, ms] of [['APD-124/B-25', 60], ['APD-124/B-26', 400]]) {
            el = await los(); const h = await setze(el, { ms }), ist = await steht(p, 200), rest = await haengt(p);
            if (anders[stelle] && nr === 'APD-124/B-25') { if (anders[stelle].test(JSON.parse(ist).protokoll[0])) soll = ist; else t.fehler('R-3.6', `APD-124/B-25 ${name}: im Protokoll steht oben ‚${JSON.parse(ist).protokoll[0]}‘, erwartet ${anders[stelle]}`); }
            else if (ist !== soll) t.fehler('R-3.6', `${nr} ${name}: Finger ${ms} ms wirkt anders als der Klick – ${unterschied(soll, ist)}`);
            if (rest) t.fehler('R-3.6', `${nr} ${name}: nach dem Loslassen (${ms} ms) bleibt gehoben: ${rest}`);
            if (nr === 'APD-124/B-26' && h && art.knopf) {
              if (h.weg > 1 || !h.unter) t.fehler('R-3.6', `APD-124/B-26 ${name}: ${h.weg > 1 ? `rutscht beim Drücken ${h.weg} px weg` : 'liegt nicht mehr unter dem Finger'}`);
              if (!h.gehoben && !art.lang && !/ad-field-clear|clear$/.test(stelle)) t.fehler('R-3.6', `APD-124/B-26 ${name}: hebt sich beim Berühren nicht`);
            }
          }
          el = await los(); await setze(el, { ms: 900, ende: false }); await endeNach(p); const ist = await steht(p, 200);
          if (!art.lang && ist !== soll) t.fehler('R-3.6', `APD-124/B-27 ${name}: Loslassen nicht gemeldet, nach dem späten Ende anders als der Klick – ${unterschied(soll, ist)}`);
          // APD-124/B-28: die nächste Berührung (daneben) nimmt alles weg, was noch gehoben ist; ob gewöhnliches Tippen danach wirkt, zeigt APD-124/B-25 der nächsten Stelle
          await p.evaluate(() => { for (const typ of ['pointerdown', 'pointerup']) document.body.dispatchEvent(new PointerEvent(typ, { bubbles: true, pointerId: 990, pointerType: 'touch', isPrimary: true, clientX: 1, clientY: 1 })); }); await p.waitForTimeout(250);
          const rest = await haengt(p); if (rest) t.fehler('R-3.6', `APD-124/B-28 ${name}: nach einem nicht gemeldeten Loslassen bleibt auch bei der nächsten Berührung gehoben: ${rest}`);
        } catch (e) { t.fehler('R-3.6', `${bean} ${stelle}: bricht ab – ${e.message.split('\n')[0]}`); frisch.z = await lade(bean); }
      }
      if (process.env.PRUEF_ZEIT) console.log(`ℹ ${ansicht} ${bean}${fall ? ' › ' + schritte.map(s => s.text || s).join(' › ') : ''}: ${k} Stellen, ${((Date.now() - t0) / 1000).toFixed(1)} s, ${frisch.n || 0}-mal neu geladen`);
    }
    await p.close();
  };
  for (const ansicht of gp ? [gp.text ? 'iPhone hoch' : 'iPad quer'] : gross ? ['iPhone hoch'] : ['iPad quer', 'iPhone hoch'].filter(a => a.startsWith(geraet))) {
    const auf = [...FAELLE.map(f => [f[0], f]), ...BEANS.map(k => [k, null])].filter(([k]) => nur.length ? nur.includes(k) : !gross || GROSS.includes(k));
    await Promise.all(Array.from({ length: SEITEN }, () => arbeite(ansicht, auf)));
  }
  console.log(`ℹ ${n} Stellen getippt (je kurz, lang und ohne gemeldetes Loslassen)`);
  await t.ende(b);
}
