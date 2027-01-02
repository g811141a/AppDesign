// APD-80: weitere Ansichten (Auftrag 0063). Aufruf: node weitere.mjs <variante> [teil 0|1] → PRUEF_OUT/w-<nr>-<variante>.png und .json; PRUEF_HIG = Pfad zu hig.mjs
// (Standard: Fassung 5.24.0; streng = Kopie, in der nur die gefüllte blaue Fläche ausgenommen ist, nicht blauer Text)
import { writeFileSync } from 'node:fs'; import { pw, seite, szene, ruhe } from './szenen.mjs';
const { createCheck } = await import(process.env.PRUEF_HIG || '../../fassung/5.24.0/tests/hig.mjs');
const [id = 'heute', teil, nur] = process.argv.slice(2), out = process.env.PRUEF_OUT, B = process.env.PRUEF_BROWSER || 'chromium';
const js = f => async p => { await p.evaluate(f); await ruhe(p); }, ax = async p => { await p.evaluate(() => { const s = document.createElement('style'); s.textContent = 'html { font-size: 28px !important; }'; document.head.append(s); }); await p.waitForFunction(() => document.documentElement.dataset.ts === 'ax1'); await ruhe(p); };
const S = n => (p, g) => szene(p, n, g), auf = S('Reiselogbuch'), menue = S('Menü');
const wahl = text => async p => { await p.locator('.menu .mi', { hasText: text }).first().click(); await ruhe(p); };
const F = [
  ...['Liste', 'Reiselogbuch', 'Fenster des Tages', 'Menü'].flatMap(n => [['iPhone quer', n, S(n)], ['iPad hoch', n, S(n)]]),
  ...['Reiselogbuch', 'Fenster des Tages', 'Menü'].map(n => ['iPhone hoch', n + ' · AX1', async (p, g) => { await ax(p); await szene(p, n, g); }]),
  ...['iPhone hoch', 'iPad quer'].flatMap(g => [
    [g, 'Sprechblase', async p => { await szene(p, 'Fenster des Tages', g); await p.fill('#fProgram', 'Neu'); await p.locator('#dlg .dlg-head button').first().click(); await p.locator('.pop').waitFor({ timeout: 4000 }); await ruhe(p); }],
    [g, 'gesperrt', async p => { await p.evaluate(() => { getTrip('a').locked = true; }); await auf(p, g); }],
    [g, 'gelöscht', async p => { await p.evaluate(() => { deleteTrip(getTrip('a')); openDeletedView(); AD.splitview.show('secondary', () => { deletedOpen = 'a'; render(); }, { animated: false }); }); await ruhe(p); }],
    [g, 'markiert gelb und blau', async p => { await auf(p, g); await p.evaluate(() => { document.querySelector('[data-day="2026-05-05"]').classList.add('gap'); document.querySelector('[data-day="2026-05-06"]').classList.add('on'); }); await ruhe(p); }],
    [g, 'geführt', async p => { await szene(p, 'Fenster des Tages', g); await p.click('.ad-guidedform-toggle'); await ruhe(p); }],
    [g, 'Suche', async p => { await menue(p, g); await wahl(/^Suchen$/)(p); await p.locator('#search').pressSequentially('Hotel'); await p.waitForTimeout(900); await ruhe(p); }]]),
  ['iPhone hoch', 'Glas aus · Menü', async (p, g) => { await p.evaluate(() => { AD.appearance.reducedTransparency = true; }); await menue(p, g); }],
  ['iPhone hoch', 'Transparenz reduzieren · Menü', async (p, g) => { if (B === 'chromium') await (await p.context().newCDPSession(p)).send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }, { name: 'prefers-reduced-transparency', value: 'reduce' }] }); await menue(p, g); }],
];
const b = await pw[B].launch(), erg = []; const liste = F.map((f, i) => [i, ...f]).filter(x => (!nur || x[2].includes(nur)) && (teil == null || teil === '-' || x[0] % 2 === +teil));
const reihe = async k => { for (const [i, g, n, tu] of liste.filter((_, j) => j % 2 === k)) { let p; try { p = await seite(b, g, { variante: id, scale: 1 }); await tu(p, g);
    const hig = createCheck({ skipTargets: ['.box.day .ln:not(.q) a', '.ilist .ln.q a', '.irow .ln.q a'] }); await hig.measure(p, n, { schnell: true });
    const zeilen = [], alt = console.log; console.log = (...a) => zeilen.push(a.join(' ')); try { hig.report(); } finally { console.log = alt; }
    const flaeche = await p.evaluate(() => { const e = document.querySelector('.menu, .pop'); return e && [e.className, getComputedStyle(e).backgroundColor, getComputedStyle(e).backdropFilter]; });
    erg.push({ i, g, n, funde: zeilen.filter(z => z.startsWith('- ')), flaeche, fehler: p.fehler }); if (out) await p.screenshot({ path: `${out}/w-${i}-${id}.png` });
  } catch (e) { erg.push({ i, g, n, abbruch: e.message.split('\n')[0] }); } await p?.close(); } };
await Promise.all([reihe(0), reihe(1)]); await b.close(); erg.sort((a, b) => a.i - b.i);
if (out) writeFileSync(`${out}/w-${id}-${teil ?? 'alle'}.json`, JSON.stringify(erg));
console.log(`== ${id} ${B}: ${erg.length} Ansichten`); for (const e of erg) if (e.abbruch || e.funde.length || e.fehler.length) console.log(`${e.i} ${e.g} · ${e.n}:`, e.abbruch || [...e.funde.map(z => z.split('\n')[0]), ...e.fehler].join(' / ').slice(0, 700));
if (id !== 'heute') console.log(erg.filter(e => e.flaeche).map(e => e.i + ' ' + e.flaeche.join(' ')).join('\n'));
