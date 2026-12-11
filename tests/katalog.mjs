// Bean-Katalog prüfen (seit 4.65.0, APD-140, R-1.13; Testfall-Liste arbeit/APD-140 Testfall-Liste.md Z-2 bis Z-4). Der Katalog (AppDesign katalog/)
// zeigt immer den Arbeitsstand vN/ (seit 5.0.0 v5/, arbeitsOrdner in version.mjs) – darum öffnet diese Prüfung katalog/index.html im Arbeitsstand, auch wenn sie aus einer Fassung geladen wird.
//   Z-2: lädt in Chromium und WebKit, in allen 4 Ansichten, jede Bean geöffnet, ohne Konsolen- oder Skriptfehler; Titel = Name der Bean, Adresse
//        #kennung, ‚Ausprobieren‘ zeigt die Bean (seit 5.5.0, APD-142/S-9: eine Bean ohne Ausprobieren – serviceworker – zeigt unter ‚Einbinden‘
//        ihren Code mit AD.create…); iPhone: Startliste → Bean → Zurück
//   Z-3: nach jedem Schritt die Grundregeln (pruefe.mjs schritt, dieselben Prüfungen wie hig.mjs, ohne Drehen)
//   Z-6: langes Drücken auf Schaltflächen und Kacheln unter ‚Ausprobieren‘ markiert keinen Text (R-1.15, Safari-Modell; seit 4.67.1, P-117/F-2; bis 4.68.0 R-3.6)
//   APD-142/Q-10 (seit 5.6.0): AD-Bean searchfield unter ‚Ausprobieren‘ – ‚Suche öffnen‘, ‚Sydney‘ → ‚1 von 3‘, ⌄ → ‚2 von 3‘, am letzten Treffer ⌄ gesperrt,
//        ⓧ leert, x schließt; Protokoll present, input – Sydney, dismiss; die Listen-Form filtert die Kacheln (2 von 3), ⓧ zeigt alle, x schließt
//   APD-142/T-1 (seit 5.10.0): AD-Bean scrollanchor unter ‚Ausprobieren‘ (30 Kacheln, bei jedem Aufbau neu geschrieben) – gerollt merkt top den obersten
//        Eintrag, hold baut neu auf und die Liste bleibt stehen (der gewählte Eintrag bleibt weggerollt), Neuaufbau mit restore holt ihn ganz ins Bild,
//        reset stellt die Liste beim Aufbau ganz nach oben (gewählt Eintrag 3), reveal zeigt Eintrag 25 ganz; gemessen im Endzustand (Lage über zwei Bilder gleich)
//   Z-4: lädt vN/ui.js und vN/design.css des Arbeitsstands; AD.AD_VERSION = --ad-version = AD_VERSION in vN/ui.js; Versionszeile im Mehr-Menü nennt AD_VERSION
// Die Liste ↔ katalog/ (Z-1, Gegenprobe Z-5) prüft checkBeans (doku.mjs, checkKatalog).
// Seit 5.0.0 (APD-149) mit Teilen: teil 'presentation' prüft die AD-Beans presentation und commands an ihrer Vorführung im Katalog (tests/presentation.mjs,
// APD-149/S-1 bis S-18, L-1 bis L-4); ohne Teil der Katalog wie bisher.
// Einbinden in der App (tests/bean-katalog.mjs):  import { katalog } from '../../AppDesign/fassung/X.Y.Z/tests/katalog.mjs';
//                                                 await katalog(pw, { out: new URL('out/', import.meta.url), teil: process.env.PRUEF_TEIL });
import { readFileSync } from 'node:fs';
import { pruefung } from './pruefe.mjs';
import { createCheck } from './hig.mjs';
import { safariHalten } from './safari.mjs';
import { checkBeruehren } from './ablauf.mjs';
import { arbeitsOrdner } from './version.mjs';
import { presentation } from './presentation.mjs';

const ORDNER = new URL(import.meta.url.includes('/fassung/') ? '../../../' : '../', import.meta.url), V = arbeitsOrdner(ORDNER);

// APD-142/Q-10 (seit 5.6.0): ‚Ausprobieren‘ der AD-Bean searchfield (katalog/searchfield.js: ids mit prefix bk bzw. bkl)
async function searchfieldAusprobieren(t, p) {
  const E = (was, ist, soll) => t.ist(`APD-142/Q-10 searchfield: ${was}`, ist, soll, 'R-2.3');
  const lage = () => p.evaluate(() => ({ feld: !!document.querySelector('#bksearch'), wert: document.querySelector('#bksearch')?.value ?? null,
    n: document.querySelector('#bkscount')?.textContent.trim() || '', weiter: document.querySelector('#bksnext')?.disabled ?? null,
    prot: [...document.querySelectorAll('#bkProt li')].map(li => li.firstChild?.textContent.trim() || ''),
    kacheln: document.querySelectorAll('#bkSl .bk-kachel').length, liste: !!document.querySelector('#bklsearch') }));
  await t.schritt(p, 'searchfield: Suche öffnen, ‚Sydney‘', async () => { await p.click('#bkSfOpen'); await p.waitForTimeout(200); await p.locator('#bksearch').fill('Sydney'); await p.waitForTimeout(300); });
  let l = await lage();
  E('‚Sydney‘ – Anzeige', l.n, '1 von 3');
  await t.schritt(p, 'searchfield: ⌄', async () => { await p.click('#bksnext'); await p.waitForTimeout(200); });
  E('⌄ – Anzeige', (await lage()).n, '2 von 3');
  await p.click('#bksnext'); await p.waitForTimeout(200);
  l = await lage();
  E('am letzten Treffer – Anzeige und ⌄ gesperrt', [l.n, l.weiter], ['3 von 3', true]);
  await p.click('#bksclear'); await p.waitForTimeout(200);
  l = await lage();
  E('ⓧ leert das Feld', [l.feld, l.wert, l.n], [true, '', '']);
  await p.click('#bksclose'); await p.waitForTimeout(200);
  l = await lage();
  E('x schließt die Suchzeile', l.feld, false);
  E('Protokoll present, input – Sydney, dismiss', ['present', 'input – Sydney', 'dismiss'].every(x => l.prot.includes(x)), true);
  await t.schritt(p, 'searchfield: Listen-Form, ‚Sydney‘', async () => { await p.click('#bkSlOpen'); await p.waitForTimeout(200); await p.locator('#bklsearch').fill('Sydney'); await p.waitForTimeout(300); });
  E('Listen-Form filtert (Kacheln)', (await lage()).kacheln, 2);
  await p.click('#bklsclear'); await p.waitForTimeout(200);
  E('Listen-Form: ⓧ zeigt alle Kacheln', (await lage()).kacheln, 3);
  await p.click('#bklsclose'); await p.waitForTimeout(200);
  E('Listen-Form: x schließt die Suchzeile', (await lage()).liste, false);
}

// APD-142/T-1 (seit 5.10.0): ‚Ausprobieren‘ der AD-Bean scrollanchor (katalog/scrollanchor.js: Liste #bkSaListe, Schaltflächen #bkSa…)
async function scrollanchorAusprobieren(t, p) {
  const E = (was, ist, soll) => t.ist(`APD-142/T-1 scrollanchor: ${was}`, ist, soll, 'R-8.1');
  // Lage der Liste im Endzustand: scrollTop über zwei Bilder gleich (höchstens 2 s); oberster sichtbarer Eintrag, ganz sichtbare Einträge
  const lage = () => p.evaluate(async () => {
    const l = () => document.querySelector('#bkSaListe'), bild = () => new Promise(r => requestAnimationFrame(() => r()));
    for (let vor = l()?.scrollTop, ende = performance.now() + 2000; performance.now() < ende;) { await bild(); await bild(); if (l()?.scrollTop === vor) break; vor = l()?.scrollTop; }
    const el = l(); if (!el) return null;
    const lr = el.getBoundingClientRect(), rows = [...el.querySelectorAll('[data-id]')];
    const ganz = rows.filter(r => { const b = r.getBoundingClientRect(); return b.top >= lr.top - 1 && b.bottom <= lr.bottom + 1; }).map(r => r.dataset.id);
    return { top: Math.round(el.scrollTop), oben: rows.find(r => r.getBoundingClientRect().bottom > lr.top + 1)?.dataset.id || null, ganz, n: rows.length,
      prot: [...document.querySelectorAll('#bkProt li')].map(li => li.firstChild?.textContent.trim() || '') };
  });
  const rolle = y => p.evaluate(y => { const l = document.querySelector('#bkSaListe'); l.scrollIntoView({ block: 'center' }); l.scrollTop = y; l.dispatchEvent(new Event('scroll')); }, y);
  const tippe = async (sel, was) => t.schritt(p, `scrollanchor: ${was}`, async () => { await p.evaluate(s => document.querySelector(s).scrollIntoView({ block: 'center' }), sel); await p.click(sel); });
  let l = await lage();
  E('30 Kacheln', l?.n, 30);
  await rolle(400);
  const vor = await lage();
  E('gerollt – der gewählte Eintrag k01 ist weggerollt', [vor.top > 300, vor.ganz.includes('k01')], [true, false]);
  await tippe('#bkSaTop', 'top');
  l = await lage();
  E(`top nennt den obersten Eintrag (${vor.oben})`, l.prot.some(x => x.startsWith(`top – ${vor.oben} · `)), true);
  await tippe('#bkSaHold', 'hold – neu aufbauen');
  l = await lage();
  E(`hold – die Liste bleibt stehen (scrollTop ${vor.top}, oben ${vor.oben})`, [Math.abs(l.top - vor.top) <= 1, l.oben, l.ganz.includes('k01')], [true, vor.oben, false]);
  await tippe('#bkSaRestore', 'Neu aufbauen (restore)');
  l = await lage();
  E('Neuaufbau mit restore – der gewählte Eintrag k01 ganz im Bild', l.ganz.includes('k01'), true);
  // reset mit dem gewählten Eintrag k03 (oben ganz sichtbar): ohne reset holte restore ihn von scrollTop 400 nur bis an den oberen Rand
  await tippe('#bkSaListe [data-id="k03"]', 'Eintrag 3 wählen');
  await rolle(400); await lage();
  await tippe('#bkSaReset', 'reset');
  l = await lage();
  E('reset – die Liste steht ganz oben (gewählt k03)', [l.top, l.ganz.includes('k03')], [0, true]);
  await tippe('#bkSaReveal', 'reveal – Eintrag 25');
  l = await lage();
  E('reveal – Eintrag 25 ganz sichtbar', l.ganz.includes('k25'), true);
}

export async function katalog(pw, { out, teil = '' } = {}) {
  if (teil === 'presentation') return presentation(pw, { out });
  if (teil) { console.log(`✗ R-1.13 bean-katalog: unbekannter Teil ‚${teil}‘ (presentation oder ohne)`); process.exit(1); }
  const t = pruefung('bean-katalog', pw, { hig: createCheck(), out });
  const url = new URL('katalog/index.html', ORDNER).href;
  const ver = readFileSync(new URL(`${V}/ui.js`, ORDNER), 'utf8').match(/const AD_VERSION = '([\d.]+)'/)?.[1];
  const b = await t.browser();
  for (const ansicht of ['iPad quer', 'iPad hoch', 'iPhone hoch', 'iPhone quer']) {
    const phone = ansicht.startsWith('iPhone');
    const p = await t.seite(b, ansicht);
    p.on('console', m => { if (m.type() === 'error') t.fehler('R-1.13', `Z-2 Konsolenfehler: ${m.text().split('\n')[0]}`); });
    await t.schritt(p, 'Katalog öffnen', async () => { await p.goto(url); await p.waitForFunction(() => window.__katalog); await p.waitForTimeout(400); });
    // Z-4: Arbeitsstand vN
    const v = await p.evaluate(V => ({ ui: [...document.scripts].some(s => s.src.endsWith(`/${V}/ui.js`)), css: [...document.querySelectorAll('link[rel=stylesheet]')].some(l => l.href.endsWith(`/${V}/design.css`)),
      ad: typeof AD.AD_VERSION === 'string' ? AD.AD_VERSION : '', cssVer: getComputedStyle(document.documentElement).getPropertyValue('--ad-version').trim().replace(/['"]/g, ''),
      beans: window.__katalog.beans() }), V);
    t.wahr(`Z-4 lädt ${V}/ui.js und ${V}/design.css`, v.ui && v.css, 'R-1.13');
    t.ist('Z-4 AD_VERSION der Seite', v.ad, ver, 'R-1.13');
    t.ist('Z-4 --ad-version', v.cssVer, ver, 'R-1.13');
    if (phone) t.wahr('Z-2 iPhone: Startliste ohne blauen Eintrag', await p.evaluate(() => side.classList.contains('page') && !side.hidden && !side.querySelector('.current')), 'R-7.2');
    await t.schritt(p, 'Mehr-Menü der Seitenleiste', () => p.click('#sideMore'));
    t.ist('Z-4 Versionszeile', await p.evaluate(() => document.querySelector('.menu')?.textContent || ''), new RegExp(`AppDesign ${ver.replace(/\./g, '\\.')}`), 'R-1.13');
    await t.schritt(p, 'Mehr-Menü schließen', () => p.keyboard.press('Escape'));
    // Z-2: jede Bean öffnen
    for (const kennung of v.beans) {
      await t.schritt(p, `Bean ${kennung} öffnen`, async () => {
        if (phone && !(await p.evaluate(() => side.classList.contains('page') && !side.hidden))) { await p.evaluate(() => AD.navPop()); await p.waitForTimeout(900); }
        await p.click(`#side [data-bean="${kennung}"]`); await p.waitForTimeout(900);
      });
      const s = await p.evaluate(k => ({ titel: document.querySelector('#bar .nb-title, #bar .pnav-title')?.textContent || '', hash: location.hash,
        name: document.querySelector('.bk-kopf h1')?.textContent || '', probe: document.querySelector('#bkProbe')?.children.length || 0,
        code: document.querySelector('#bkCode')?.textContent.trim() || '',
        blau: document.querySelector('#side .current')?.dataset.bean || null }), kennung);
      t.ist(`Z-2 ${kennung}: Titel = Name`, s.titel, s.name || '‹Name fehlt›', 'R-2.2');
      t.ist(`Z-2 ${kennung}: Adresse`, s.hash, `#${kennung}`, 'R-1.13');
      // seit 5.5.0 (APD-142/S-9): eine Bean ohne Ausprobieren (serviceworker, läuft im Service Worker) zeigt unter ‚Einbinden‘ ihren Code in der App
      if (s.code) t.wahr(`Z-2 ${kennung}: ‚Einbinden‘ zeigt AD.create… (ohne ‚Ausprobieren‘)`, s.probe === 0 && s.code.toLowerCase().includes(`ad.create${kennung}(`), 'R-1.13');
      else t.wahr(`Z-2 ${kennung}: ‚Ausprobieren‘ zeigt die Bean`, s.probe > 0, 'R-1.13');
      if (!phone) t.ist(`Z-2 ${kennung}: Kachel blau`, s.blau, kennung, 'R-7.1');
      // Z-6 (P-117/1, P-117/4, P-117/F-2): langes Drücken auf eine Schaltfläche oder Kachel unter ‚Ausprobieren‘ markiert keinen Text und zeigt
      // keine Lupe (Safari-Modell safariHalten) – am iPad markierte Safari den Text von ‚Erste Schaltfläche‘ und beim Kontextmenü der Kachel die ganze Seite.
      const n = await p.evaluate(() => { const k = [...document.querySelectorAll('#bkProbe button')]; k.forEach((x, i) => x.dataset.pruefHalten = i); return k.length; });
      // Z-7 (P-118/1, P-118/F-1): jede Schaltfläche hebt sich beim Berühren und wird größer (R-3.6 Variante B) – auch außerhalb der Leisten
      if (kennung === 'sourcehighlight') for (const k of ['#bkMenu', '#bkQ1']) {
        if (!(await p.$(k))) { t.fehler('R-3.6', `Z-7 ${kennung}: ${k} fehlt`); continue; }
        // in die Mitte rollen wie der Finger, der nur eine sichtbare Schaltfläche drückt (iPhone quer: sonst halb unter dem Rand)
        await p.evaluate(k => document.querySelector(k).scrollIntoView({ block: 'center' }), k); await p.waitForTimeout(300);
        t.liste(await checkBeruehren(p, { knopf: k, where: `Z-7 ${kennung}` }));
        if (await p.$('.menu')) { await p.keyboard.press('Escape'); await p.waitForTimeout(400); }
      }
      for (let i = 0; i < n; i++) {
        const h = await safariHalten(p, `#bkProbe [data-pruef-halten="${i}"]`);
        const name = await p.evaluate(i => document.querySelector(`#bkProbe [data-pruef-halten="${i}"]`)?.textContent.trim().slice(0, 40) || 'Icon', i);
        if (h.markiert || h.callout) t.fehler('R-1.15', `Z-6 ${kennung}: langes Drücken auf ‚${name}‘ würde in Safari ${[h.markiert && 'Text markieren (Lupe)', h.callout && 'das Callout zeigen'].filter(Boolean).join(' und ')}`);
      }
      if (kennung === 'searchfield') await searchfieldAusprobieren(t, p);
      if (kennung === 'scrollanchor') await scrollanchorAusprobieren(t, p);   // seit 5.10.0 (APD-142/T-1)
    }
    if (phone) {
      await t.schritt(p, 'Zurück zur Startliste', async () => { await p.click('#back'); await p.waitForTimeout(900); });
      t.wahr('Z-2 iPhone: Zurück führt zur Startliste', await p.evaluate(() => side.classList.contains('page') && !side.hidden), 'R-7.2');
    }
    await p.close();
  }
  await t.ende(b);
}
