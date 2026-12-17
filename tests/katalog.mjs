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
//   APD-142/T-21 (seit 5.11.0): AD-Bean storage unter ‚Ausprobieren‘ (eigener Schlüssel adkatalog.probe.v1) – replace setzt 3 Einträge und speichert, save hängt
//        einen an, ‚Neu anlegen‘ liest den Schlüssel wie beim Start (4 Einträge), der Satz zum Speicher (noteItem) steht da; AD.storage bleibt die des Katalogs
//   APD-142/T-22 (seit 5.11.0): AD-Bean backup unter ‚Ausprobieren‘ (3 Einträge) – Kachel und Mehr-Menü (menuItems), ‚Backup erstellen‘ in der Kachel → Fenster
//        ‚Backup‘ mit ✅, Kachel weg, Fokus auf ‚Mehr‘, change; ‚Backup laden‘ → Abfrage → Abgleichen → load – merge; ‚Kachel zurück‘; Erinnerung mit ‚Backup erstellen‘
//   APD-135/T-2 bis APD-135/T-8, APD-135/T-16 (seit 5.12.0, APD-135/B-3.3 Schritt 3; Testfall-Liste arbeit/APD-135 0041 B-3.3 Schritt 3 Möglichkeiten.md und … Zuschnitt Beans.md):
//        AD-Beans highlight, longpress und liveregion unter ‚Ausprobieren‘, iPad quer und iPhone hoch, nach jedem Schritt die Grundregeln (Z-3) –
//        APD-135/T-2 Schaltfläche hebt sich sofort, Loslassen blendet aus (checkBeruehren knopf) · APD-135/T-3 Zeile im Rollbereich erst nach dem Verzug grau, Rollen bzw.
//        20 px Wegziehen heben es auf (zeile, rollen) · APD-135/T-4 gesperrte Schaltfläche zeigt nichts · APD-135/T-5 langes Drücken auf eine Kachel: ab 0,15 s angehoben,
//        nach 0,6 s Kontextmenü, Wegziehen senkt sie (checkLangDruecken, checkAnheben), nach disconnect() kein Kontextmenü · APD-135/T-6 ‚Bewegung reduzieren‘: nur
//        Schatten (checkAnheben) · APD-135/T-7 Klicksperre: 30 px über die Wischfläche (clickLock) bzw. eine Zeile (cancel) gewischt – der Klick wie in Safari danach
//        löst nichts aus, Antippen gleich danach genau einmal; click(element) kommt trotz Sperre an · APD-135/T-8 Ansage wörtlich im Ansage-Bereich .live-region
//        (aria-live polite), derselbe Text wird geleert und neu gesetzt, delay wartet, eine neue Ansage ersetzt eine wartende, im Hinweisfenster dort.
//        Gegenproben APD-135/T-9 (GEGENPROBEN_KATALOG, lauf.mjs --gegenprobe katalog): je ein eingeschleuster Fehler in ui.js für Berühren, Langes
//        Drücken, Klicksperre und Ansage – genau sein Testfall wird rot; mit Gegenprobe prüft der Katalog nur diese 3 Beans in iPad quer.
//        Seit 5.12.1 (APD-135/B-3.3 Möglichkeit b, Nachweis-Tabelle arbeit/APD-135 0043 Baustein-Anteil Nachweis-Tabelle.md): die App prüft Berühren hell nicht mehr
//        selbst – Gegenprobe gesperrt (APD-135/T-24: die gesperrte Schaltfläche zeigt eine Rückmeldung → APD-135/T-4 rot); beruehren muss APD-135/T-2 und
//        APD-135/T-3 (Zeile im Rollbereich) rot machen (APD-135/T-23).
//   Z-4: lädt vN/ui.js und vN/design.css des Arbeitsstands; AD.AD_VERSION = --ad-version = AD_VERSION in vN/ui.js; Versionszeile im Mehr-Menü nennt AD_VERSION
// Die Liste ↔ katalog/ (Z-1, Gegenprobe Z-5) prüft checkBeans (doku.mjs, checkKatalog).
// Seit 5.0.0 (APD-149) mit Teilen: teil 'presentation' prüft die AD-Beans presentation und commands an ihrer Vorführung im Katalog (tests/presentation.mjs,
// APD-149/S-1 bis S-18, L-1 bis L-4); ohne Teil der Katalog wie bisher.
// Einbinden in der App (tests/bean-katalog.mjs):  import { katalog } from '../../AppDesign/fassung/X.Y.Z/tests/katalog.mjs';
//                                                 await katalog(pw, { out: new URL('out/', import.meta.url), teil: process.env.PRUEF_TEIL });
import { readFileSync } from 'node:fs';
import { pruefung, warteBis } from './pruefe.mjs';
import { createCheck } from './hig.mjs';
import { safariHalten } from './safari.mjs';
import { checkBeruehren, checkLangDruecken, checkAnheben, wischKlick, ansage, finger } from './ablauf.mjs';
import { arbeitsOrdner } from './version.mjs';
import { presentation } from './presentation.mjs';

const ORDNER = new URL(import.meta.url.includes('/fassung/') ? '../../../' : '../', import.meta.url), V = arbeitsOrdner(ORDNER);

// Gegenproben APD-135/T-9 (seit 5.12.0): je ein eingeschleuster Fehler in vN/ui.js – genau die Meldung seines Testfalls muss rot werden (lauf.mjs --gegenprobe katalog);
// jede Stelle steht genau einmal im Arbeitsstand (doku.mjs, checkGegenproben)
export const GEGENPROBEN_KATALOG = {
  // seit 5.12.1 (APD-135/T-23): rot mit APD-135/T-2 (Schaltfläche) und APD-135/T-3 (Zeile im Rollbereich) – beide Meldungen müssen in der Ausgabe stehen
  beruehren: { was: 'APD-135/T-2, APD-135/T-3: Berühren setzt .highlighted nicht', ersetze: [["el.classList.remove('highlight-fade'); el.classList.add('highlighted');", "el.classList.remove('highlight-fade');"]],
    zeichen: /^(?=[\s\S]*APD-135\/T-2 highlight: R-3\.6 B-1)(?=[\s\S]*APD-135\/T-3 highlight: R-3\.6 B-3)/ },
  // seit 5.12.1 (APD-135/T-24): die gesperrte Schaltfläche gilt als Ziel des Berührens – sie zeigt eine Rückmeldung
  gesperrt: { was: 'APD-135/T-4: eine gesperrte Schaltfläche zeigt beim Berühren eine Rückmeldung',
    ersetze: [["if (el.matches('button')) return el.disabled || el.getAttribute('aria-disabled') === 'true' || el.closest('.menu .note') ? null : el;", "if (el.matches('button')) return el.closest('.menu .note') ? null : el;"]],
    zeichen: /APD-135\/T-4 highlight: R-3\.6 gesperrte Schaltfläche #bkHlAus zeigt beim Berühren eine Rückmeldung/ },
  langdruecken: { was: 'APD-135/T-5: langes Drücken bricht beim Wandern nicht ab', ersetze: [['  hoere(\'pointermove\', e => { if (timer && Math.hypot(e.clientX - x0, e.clientY - y0) > allowableMovement) stop(); });\n', '']],
    zeichen: /APD-135\/T-5 longpress: R-3\.5 L1/ },
  klicksperre: { was: 'APD-135/T-7: die Sperre (clickLock) verbraucht keinen Klick', ersetze: [['take() { if (klickEigen || performance.now() >= bis) return false;', 'take() { if (klickEigen || true) return false;']],
    zeichen: /APD-135\/T-7 highlight: clickLock/ },
  ansage: { was: 'APD-135/T-8: announce setzt den Text nicht', ersetze: [['ansageUhr = setTimeout(() => { ansageBereich().textContent = text; }, 50);', 'ansageUhr = setTimeout(() => {}, 50);']],
    zeichen: /APD-135\/T-8 liveregion: ‚Jetzt ansagen‘/ },
};
const gpKatalog = () => (process.env.PRUEF_GEGENPROBE || '').match(/^katalog:(\w+)$/)?.[1] || '';

// Seit 5.12.1 (APD-147/M-3, APD-147/T-33): nach dem Öffnen einer Bean bzw. dem Zurück zur Startliste statt fest 900 ms warten, bis der Zustand da ist – keine
// Navigation mehr (nav-…, blatt-… an html; wie navFertig) und die Bean-Seite (Adresse #<kennung>, Name im Kopf, ‚Ausprobieren‘ bzw. ‚Einbinden‘ gefüllt) bzw.
// die Startliste; höchstens 5 s (danach melden die folgenden Prüfungen, was fehlt).
const NAV_FERTIG = `!/(^|\\s)(nav-|blatt-faehrt|blatt-zieht)/.test(document.documentElement.className)`;
const beanDa = (p, kennung) => warteBis(p, `${NAV_FERTIG} && location.hash === ${JSON.stringify('#' + kennung)} && !!document.querySelector('.bk-kopf h1')?.textContent
  && (!!document.querySelector('#bkProbe')?.children.length || !!document.querySelector('#bkCode')?.textContent.trim())`, { max: 5000 });
const startlisteDa = p => warteBis(p, `${NAV_FERTIG} && side.classList.contains('page') && !side.hidden`, { max: 5000 });

// APD-135/T-2 bis T-4, T-7 (seit 5.12.0): ‚Ausprobieren‘ der AD-Bean highlight (katalog/highlight.js: #bkHlKnopf, #bkHlAus, #bkHlListe [data-z], #bkHlWisch, #bkHlEigen)
async function highlightAusprobieren(t, p) {
  const E = (was, ist, soll, regel = 'R-3.6') => t.ist(was, ist, soll, regel);
  const mitte = async sel => { await p.evaluate(s => document.querySelector(s)?.scrollIntoView({ block: 'center' }), sel); await p.waitForTimeout(300); };
  await t.schritt(p, 'highlight: Schaltfläche berühren (APD-135/T-2)', async () => { await mitte('#bkHlKnopf'); t.liste(await checkBeruehren(p, { knopf: '#bkHlKnopf', where: 'APD-135/T-2 highlight' })); });
  await t.schritt(p, 'highlight: Zeile im Rollbereich berühren (APD-135/T-3)', async () => { await mitte('#bkHlListe');
    t.liste(await checkBeruehren(p, { zeile: '#bkHlListe [data-z="2"]', rollen: '#bkHlListe', where: 'APD-135/T-3 highlight' })); });
  await t.schritt(p, 'highlight: gesperrte Schaltfläche (APD-135/T-4)', async () => { await mitte('#bkHlAus'); t.liste(await checkBeruehren(p, { gesperrt: '#bkHlAus', where: 'APD-135/T-4 highlight' })); });
  // APD-135/T-7: wischen wie Safari (der Klick kommt KLICK_NACH ms nach dem Loslassen), danach kurz antippen – nach links (nach rechts ist am iPhone Zurückwischen)
  let w;
  await t.schritt(p, 'highlight: über die Wischfläche wischen (APD-135/T-7)', async () => { await mitte('#bkHlWisch'); w = await wischKlick(p, '#bkHlWisch', [[-10, 0], [-20, 0], [-30, 0]], { tipp: true }); });
  E('APD-135/T-7 highlight: clickLock – 30 px gewischt, Klick danach gesperrt; Antippen gleich danach genau einmal', [w.wisch, w.tipp], [0, 1]);
  await t.schritt(p, 'highlight: über eine Zeile wischen (APD-135/T-7)', async () => { await mitte('#bkHlListe'); w = await wischKlick(p, '#bkHlListe [data-z="3"]', [[-10, 0], [-20, 0], [-30, 0]], { tipp: true }); });
  E('APD-135/T-7 highlight: cancel – 30 px über eine Zeile gewischt, Klick danach gesperrt; Antippen gleich danach genau einmal', [w.wisch, w.tipp], [0, 1]);
  const eigen = await p.evaluate(() => { const z = document.querySelector('#bkHlWisch'); let n = 0; const h = () => n++; z.addEventListener('click', h);
    document.querySelector('#bkHlEigen').click(); z.removeEventListener('click', h); return n; });
  E('APD-135/T-7 highlight: clickLock – click(element) kommt trotz Sperre an', eigen, 1);
  E('APD-135/T-2 highlight: current ohne Finger', await p.evaluate(() => AD.highlight.current), null);
}

// APD-135/T-5, APD-135/T-6 (seit 5.12.0): ‚Ausprobieren‘ der AD-Bean longpress (katalog/longpress.js: Kacheln #bkLp1 bis #bkLp3, #bkLpAb)
async function longpressAusprobieren(t, p) {
  const mitte = async sel => { await p.evaluate(s => document.querySelector(s)?.scrollIntoView({ block: 'center' }), sel); await p.waitForTimeout(300); };
  const where = 'APD-135/T-5 longpress';
  await t.schritt(p, 'longpress: langes Drücken und Wegziehen (APD-135/T-5)', async () => { await mitte('#bkLp1');
    t.liste(await checkLangDruecken(p, { sel: '#bkLp1', frage: '.menu', where }));
    for (let i = 0; i < 3 && await p.locator('.menu').count(); i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(300); }
    t.liste(await checkAnheben(p, { sel: '#bkLp1', frage: '.menu', where })); });
  await t.schritt(p, 'longpress: ‚Bewegung reduzieren‘ (APD-135/T-6)', async () => { await p.emulateMedia({ reducedMotion: 'reduce' });
    try { t.liste(await checkAnheben(p, { sel: '#bkLp2', frage: '.menu', where: 'APD-135/T-6 longpress' })); } finally { await p.emulateMedia({ reducedMotion: null }); } });
  for (let i = 0; i < 3 && await p.locator('.menu').count(); i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(300); }
  await t.schritt(p, 'longpress: Kachel 3 abmelden (disconnect)', async () => { await mitte('#bkLpAb'); await p.click('#bkLpAb'); await p.waitForTimeout(200); });
  const r = await finger(p, '#bkLp3', [['warte', 750], ['merke', 'lang']]);
  t.wahr('APD-135/T-5 longpress: nach disconnect() kein Anheben und kein Kontextmenü', !r.gemerkt?.lang.frage && !r.gemerkt?.lang.lifted, 'R-3.5');
  for (let i = 0; i < 2 && await p.locator('.menu').count(); i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(300); }
}

// APD-135/T-8 (seit 5.12.0): ‚Ausprobieren‘ der AD-Bean liveregion (katalog/liveregion.js: #bkLrJetzt, #bkLrPause, #bkLrFenster)
async function liveregionAusprobieren(t, p) {
  const E = (was, ist, soll) => t.ist(`APD-135/T-8 liveregion: ${was}`, ist, soll, 'R-1.8');
  const tippe = (sel, was) => t.schritt(p, `liveregion: ${was}`, async () => { await p.evaluate(s => document.querySelector(s).scrollIntoView({ block: 'center' }), sel); await p.click(sel); });
  // Verlauf des Ansage-Bereichs der Seite (MutationObserver): jeder neue Text
  const mitschreiben = () => p.evaluate(() => { window.__lr = []; window.__lrObs?.disconnect();
    const a = document.body.querySelector(':scope > .live-region'); if (!a) return;
    const o = window.__lrObs = new MutationObserver(() => window.__lr.push(a.textContent));
    o.observe(a, { subtree: true, childList: true, characterData: true }); });
  const verlauf = () => p.evaluate(() => window.__lr || []);
  await mitschreiben();
  await tippe('#bkLrJetzt', '‚Jetzt ansagen‘');
  E('‚Jetzt ansagen‘ – Text im Ansage-Bereich', await ansage(p, 300), 'Drei Treffer');
  E('Ansage-Bereich höflich (aria-live polite, .live-region)', await p.evaluate(() => document.body.querySelector(':scope > .live-region')?.getAttribute('aria-live') ?? null), 'polite');
  await mitschreiben();
  await tippe('#bkLrJetzt', '‚Jetzt ansagen‘ noch einmal');
  await p.waitForTimeout(300);
  E('derselbe Text noch einmal – erst geleert, dann neu gesetzt', (await verlauf()).filter((x, i, a) => x !== a[i - 1]), ['', 'Drei Treffer']);
  await tippe('#bkLrPause', '‚Nach 0,7 s ansagen‘');
  E('delay 700 – nach 0,3 s noch der alte Text', await ansage(p, 300), 'Drei Treffer');
  E('delay 700 – nach 1,5 s der neue Text', await ansage(p, 1200), 'Zwei Treffer');
  await tippe('#bkLrPause', '‚Nach 0,7 s ansagen‘, gleich danach ‚Jetzt ansagen‘');
  await p.click('#bkLrJetzt');
  E('eine neue Ansage ersetzt eine wartende', await ansage(p, 1500), 'Drei Treffer');
  await tippe('#bkLrFenster', '‚Im Hinweisfenster ansagen‘');
  E('im offenen Hinweisfenster – Ansage-Bereich im Fenster', await ansage(p, 400), 'Im Hinweisfenster angesagt');
  for (let i = 0; i < 3 && await p.locator('#msg[open]').count(); i++) { await p.click('#msg [data-x]').catch(() => p.keyboard.press('Escape')); await p.waitForTimeout(300); }
  await p.evaluate(() => window.__lrObs?.disconnect());
}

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

// APD-142/T-21 (seit 5.11.0): ‚Ausprobieren‘ der AD-Bean storage (katalog/storage.js: Schaltflächen #bkSt…, Zeilen #bkStDaten, #bkStNote)
async function storageAusprobieren(t, p) {
  const E = (was, ist, soll) => t.ist(`APD-142/T-21 storage: ${was}`, ist, soll, 'R-1.13');
  const lage = () => p.evaluate(() => ({ daten: document.querySelector('#bkStDaten small')?.textContent || '', note: document.querySelector('#bkStNote small')?.textContent || '',
    gespeichert: JSON.parse(localStorage.getItem('adkatalog.probe.v1') || '{}').items?.length ?? 0, seite: AD.storage?.key || null,
    prot: [...document.querySelectorAll('#bkProt li')].map(li => li.firstChild?.textContent.trim() || '') }));
  const tippe = (sel, was) => t.schritt(p, `storage: ${was}`, async () => { await p.evaluate(s => document.querySelector(s).scrollIntoView({ block: 'center' }), sel); await p.click(sel); await p.waitForTimeout(200); });
  await tippe('#bkStDrei', 'Drei Einträge (replace)');
  let l = await lage();
  E('replace – drei Einträge, gespeichert', [l.daten, l.gespeichert, l.prot.some(x => x.startsWith('replace – 3 Einträge'))], ['Sydney · Uluru · Cairns', 3, true]);
  await tippe('#bkStDazu', 'Eintrag dazu (save)');
  l = await lage();
  E('save – vier Einträge gespeichert', [l.gespeichert, l.prot.some(x => x.startsWith('save – gespeichert'))], [4, true]);
  await tippe('#bkStNeu', 'Neu anlegen');
  l = await lage();
  E('neu angelegt – liest den Schlüssel wie beim Start', l.prot.some(x => x.startsWith('neu angelegt – 4 Einträge')), true);
  E('Satz zum Speicher (noteItem)', l.note, /^(Die Daten bleiben in Safari gespeichert, solange der Bean-Katalog auf dem Home-Bildschirm nicht entfernt wird\.|Safari kann die Daten bei Speichermangel löschen – bitte regelmäßig ein Backup erstellen\.)$/);
  E('AD.storage bleibt die des Katalogs (das erste Exemplar der Seite)', l.seite, 'adkatalog.v1');
}

// APD-142/T-22 (seit 5.11.0): ‚Ausprobieren‘ der AD-Bean backup (katalog/backup.js: #bkBuMehr, #bkBuErinnerung, #bkBuZurueck, Fuß #bkBuFuss; Schlüssel adkatalog.backup.v1)
async function backupAusprobieren(t, p) {
  const E = (was, ist, soll, regel = 'R-9.1') => t.ist(`APD-142/T-22 backup: ${was}`, ist, soll, regel);
  const lage = () => p.evaluate(() => ({ kachel: document.querySelectorAll('#bkBuFuss .bhint #hintBackup').length, offl: document.querySelectorAll('#bkBuFuss .offl').length,
    msg: document.querySelector('#msg[open]') ? { title: document.querySelector('#msg h3')?.textContent || '', text: document.querySelector('#msg .ad-alert-message')?.textContent.trim() || '' } : null,
    fokus: document.activeElement?.id || '', prot: [...document.querySelectorAll('#bkProt li')].map(li => li.firstChild?.textContent.trim() || '') }));
  const zu = async () => { for (let i = 0; i < 3 && await p.locator('#msg[open]').count(); i++) { await p.click('#msg [data-x]').catch(() => {}); await p.waitForTimeout(300); } };
  const mitte = sel => p.evaluate(s => document.querySelector(s)?.scrollIntoView({ block: 'center' }), sel);
  let l = await lage();
  E('Kachel und Offline-Zeile im Fuß (tileHtml)', [l.kachel, l.offl], [1, 1]);
  await mitte('#bkBuMehr');
  await t.schritt(p, 'backup: Mehr', async () => { await p.click('#bkBuMehr'); await p.waitForTimeout(250); });
  const menue = await p.evaluate(() => [...document.querySelectorAll('.menu .mi')].map(e => e.textContent.trim() + (e.nextElementSibling?.classList.contains('sub') ? ' | ' + e.nextElementSibling.textContent.trim() : '')));
  E('Mehr-Menü (menuItems)', menue, ['Backup erstellen | Noch kein Backup erstellt.', 'Backup laden']);
  await p.keyboard.press('Escape'); await p.waitForTimeout(250);
  await mitte('#bkBuFuss');
  await t.schritt(p, 'backup: ‚Backup erstellen‘ in der Kachel', async () => { await p.click('#bkBuFuss #hintBackup'); await p.waitForSelector('#msg[open]', { timeout: 4000 }); await p.waitForTimeout(300); });
  l = await lage();
  E('create – Fenster ‚Backup‘ mit ✅', l.msg && [l.msg.title, l.msg.text.startsWith('✅')], ['Backup', true]);
  await zu();
  l = await lage();
  E('create – Kachel weg, Fokus auf ‚Mehr‘, change', [l.kachel, l.fokus, l.prot.some(x => x.startsWith('change'))], [0, 'bkBuMehr', true]);
  const datei = await p.evaluate(() => JSON.stringify({ ...JSON.parse(localStorage.getItem('adkatalog.backup.v1')), savedAt: Date.now() - 3600e3, savedOn: 'iPhone' }));
  await mitte('#bkBuMehr');
  await t.schritt(p, 'backup: ‚Backup laden‘ → Abfrage', async () => {
    await p.click('#bkBuMehr'); await p.waitForTimeout(250);
    const [ch] = await Promise.all([p.waitForEvent('filechooser'), p.locator('.menu .mi', { hasText: 'Backup laden' }).click()]);
    await ch.setFiles({ name: 'Ω Backup Bean-Katalog.json', mimeType: 'application/json', buffer: Buffer.from(datei) }); await p.waitForTimeout(400);
  });
  E('open – Abfrage mit Abgleichen und Ersetzen', await p.locator('.pop .tile button').allTextContents(), ['Abgleichen', 'Ersetzen'], 'R-9.2');
  await t.schritt(p, 'backup: Abgleichen', async () => { await p.locator('.pop .tile button', { hasText: 'Abgleichen' }).click(); await p.waitForTimeout(600); });
  l = await lage();
  E('open – Ergebnis und load – merge', [l.msg?.title || '', l.prot.some(x => x.startsWith('load – merge'))], ['Abgleichen', true], 'R-9.2');
  await zu();
  await mitte('#bkBuZurueck');
  await t.schritt(p, 'backup: Kachel zurück', async () => { await p.click('#bkBuZurueck'); await p.waitForTimeout(250); });
  E('Kachel zurück – die Kachel steht wieder', (await lage()).kachel, 1);
  await mitte('#bkBuErinnerung');
  await t.schritt(p, 'backup: Erinnerung (remind)', async () => { await p.click('#bkBuErinnerung'); await p.waitForSelector('#msg[open]', { timeout: 4000 }); await p.waitForTimeout(300); });
  E('remind – Erinnerung mit ‚Backup erstellen‘', await p.evaluate(() => ({ text: document.querySelector('#msg #reminder')?.textContent.trim().slice(0, 44) || '', knopf: !!document.querySelector('#msg #reminder #backupNow') })),
    { text: '💾 Denk daran, auch ein Backup zu erstellen.', knopf: true });
  await zu();
}

export async function katalog(pw, { out, teil = '' } = {}) {
  if (teil === 'presentation') return presentation(pw, { out });
  if (teil) { console.log(`✗ R-1.13 bean-katalog: unbekannter Teil ‚${teil}‘ (presentation oder ohne)`); process.exit(1); }
  const t = pruefung('bean-katalog', pw, { hig: createCheck(), out });
  const url = new URL('katalog/index.html', ORDNER).href;
  // Gegenprobe APD-135/T-9 (seit 5.12.0): vN/ui.js mit eingeschleustem Fehler; eine Stelle, die nicht genau einmal vorkommt, ist ein Fehler
  const gpName = gpKatalog(), gp = gpName ? GEGENPROBEN_KATALOG[gpName] : null;
  if (gpName && !gp) t.fehler('R-1.13', `unbekannte Gegenprobe ‚${gpName}‘`);
  const ersetzt = gp && (() => { let text = readFileSync(new URL(`${V}/ui.js`, ORDNER), 'utf8');
    for (const [alt, neu] of gp.ersetze) { if (text.split(alt).length !== 2) t.fehler('R-1.13', `Gegenprobe ${gpName}: Stelle nicht genau einmal in ${V}/ui.js`); text = text.replace(alt, neu); }
    return text; })();
  const ver = readFileSync(new URL(`${V}/ui.js`, ORDNER), 'utf8').match(/const AD_VERSION = '([\d.]+)'/)?.[1];
  const b = await t.browser();
  for (const ansicht of gp ? ['iPad quer'] : ['iPad quer', 'iPad hoch', 'iPhone hoch', 'iPhone quer']) {
    const phone = ansicht.startsWith('iPhone');
    const p = await t.seite(b, ansicht);
    if (ersetzt) await p.route(new RegExp(`/${V}/ui\\.js(\\?.*)?$`), r => r.fulfill({ body: ersetzt, contentType: 'text/javascript' }));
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
    for (const kennung of gp ? v.beans.filter(k => ['highlight', 'longpress', 'liveregion'].includes(k)) : v.beans) {
      await t.schritt(p, `Bean ${kennung} öffnen`, async () => {
        if (phone && !(await p.evaluate(() => side.classList.contains('page') && !side.hidden))) { await p.evaluate(() => AD.navPop()); await startlisteDa(p); }
        await p.click(`#side [data-bean="${kennung}"]`); await beanDa(p, kennung);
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
      // seit 5.12.0 (APD-135/T-2 bis T-8): iPad quer und iPhone hoch; bricht ein Schritt ab, bleibt es eine Meldung und die übrigen Beans werden noch geprüft
      const bedienung = { highlight: highlightAusprobieren, longpress: longpressAusprobieren, liveregion: liveregionAusprobieren }[kennung];
      if (bedienung && ['iPad quer', 'iPhone hoch'].includes(ansicht)) {
        await bedienung(t, p).catch(e => t.fehler('R-1.13', `APD-135 ${kennung}: Ablauf bricht ab – ${e.message.split('\n')[0]}`));
        for (let i = 0; i < 3 && await p.locator('.menu, .pop, #msg[open]').count(); i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(300); }
      }
      if (kennung === 'searchfield') await searchfieldAusprobieren(t, p);
      if (kennung === 'scrollanchor') await scrollanchorAusprobieren(t, p);   // seit 5.10.0 (APD-142/T-1)
      // seit 5.11.0 (APD-142/T-21, T-22); bricht ein Schritt ab, bleibt es eine Meldung und die übrigen Beans werden noch geprüft
      if (kennung === 'storage' && ansicht === 'iPad quer') await storageAusprobieren(t, p).catch(e => t.fehler('R-1.13', `APD-142/T-21 storage: Ablauf bricht ab – ${e.message.split('\n')[0]}`));
      if (kennung === 'backup' && ansicht === 'iPad quer') {
        await backupAusprobieren(t, p).catch(e => t.fehler('R-9.1', `APD-142/T-22 backup: Ablauf bricht ab – ${e.message.split('\n')[0]}`));
        for (let i = 0; i < 3 && await p.locator('#msg[open], .menu, .pop').count(); i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(300); }
      }
    }
    if (phone) {
      await t.schritt(p, 'Zurück zur Startliste', async () => { await p.click('#back'); await startlisteDa(p); });
      t.wahr('Z-2 iPhone: Zurück führt zur Startliste', await p.evaluate(() => side.classList.contains('page') && !side.hidden), 'R-7.2');
    }
    await p.close();
  }
  await t.ende(b);
}
