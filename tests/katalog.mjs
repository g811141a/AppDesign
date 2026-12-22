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
//   APD-135/T-33 bis T-36, T-38 bis T-42 (seit 5.13.0, APD-135 Schritt 4; Testfall-Liste arbeit/APD-135 0045 Schritt 4 Zuschnitt Beans.md): AD-Beans appearance und
//        segmentedcontrol unter ‚Ausprobieren‘, iPad quer und iPhone hoch, Grundregeln nach jedem Schritt (APD-135/T-33) – APD-135/T-34 Automatisch folgt dem Gerät, Hell und
//        Dunkel übersteuern, genau eine Klasse an <html>, change im Protokoll · APD-135/T-35 Menüpunkt ‚Darstellung‘ (Wert grau rechts, Untermenü mit Häkchen, Schalter
//        ‚Glas‘ im Mehr-Menü der Seitenleiste, iPad quer; checkGlas) · APD-135/T-36 Seite ohne App und ohne storage (iPad quer) · APD-135/T-38 bis T-41 checkKapsel an Kapsel, Kapsel die passt und Zeile, mit
//        ‚Bewegung reduzieren‘, Markierung ::before innen · Gegenproben APD-135/T-42 glas und pfeil (beans: nur diese Bean, iPad quer).
//   APD-136/Y-7 (arbeit/APD-136 0060 Testfall-Liste.md): die Liste der AD-Beans steht still (AD-Bean scrollanchor, R-8.1) – die letzte Bean geöffnet: ihre Kachel ist ganz im Bild;
//        eine andere gewählt: die Liste bleibt stehen; iPad quer → hoch → quer (Safari-Modell festNachResize): oben dieselbe Kachel; iPhone: nach ‚Zurück‘ steht die
//        Startliste, wo sie stand
//   APD-136/Y-8: Vorführungen mit Menü, Sprechblase und Meldung (backup, longpress, recentlydeleted, sourcehighlight, swipeactions) und das Mehr-Menü der Seitenleiste
//        über commands bzw. presentation – gehen auf und zu, die Quelle ist getönt, solange sie offen sind, das Protokoll nennt die Wahl; iPad quer und iPhone hoch
//   Z-4: lädt vN/ui.js und vN/design.css des Arbeitsstands; AD.AD_VERSION = --ad-version = AD_VERSION in vN/ui.js; Versionszeile im Mehr-Menü nennt AD_VERSION
// Die Liste ↔ katalog/ (Z-1, Gegenprobe Z-5) prüft checkBeans (doku.mjs, checkKatalog).
// Seit 5.0.0 (APD-149) mit Teilen: teil 'presentation' prüft die AD-Beans presentation und commands an ihrer Vorführung im Katalog (tests/presentation.mjs,
// APD-149/S-1 bis S-18, L-1 bis L-4); ohne Teil der Katalog wie bisher.
// Einbinden in der App (tests/bean-katalog.mjs):  import { katalog } from '../../AppDesign/fassung/X.Y.Z/tests/katalog.mjs';
//                                                 await katalog(pw, { out: new URL('out/', import.meta.url), teil: process.env.PRUEF_TEIL });
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { pruefung, warteBis } from './pruefe.mjs';
import { createCheck, checkGlas } from './hig.mjs';
import { safariHalten, festNachResize } from './safari.mjs';
import { checkBeruehren, checkLangDruecken, checkAnheben, checkKapsel, wischKlick, ansage, finger } from './ablauf.mjs';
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
  // seit 5.13.0 (APD-135/T-42, APD-135 Schritt 4): je AD-Bean ein Fehler; beans: welche Beans der Katalog dann prüft (sonst highlight, longpress, liveregion)
  glas: { was: 'APD-135/T-42: Glas bleibt bei ‚aus‘ (appearance setzt ad-appearance-reduced-transparency nicht)', beans: ['appearance'],
    ersetze: [["root.classList.toggle('ad-appearance-reduced-transparency', bean.reducedTransparency);", "root.classList.toggle('ad-appearance-reduced-transparency', false);"]],
    zeichen: /APD-135\/T-35 appearance: R-3\.9 APD-120\/J-1 Schalter aus/ },
  pfeil: { was: 'APD-135/T-42: der Pfeil › bleibt am Ende (segmentedcontrol)', beans: ['segmentedcontrol'],
    ersetze: [["box.querySelector(':scope > .ad-segmentedcontrol-arrow.trailing')?.classList.toggle('visible', r);", "box.querySelector(':scope > .ad-segmentedcontrol-arrow.trailing')?.classList.toggle('visible', true);"]],
    zeichen: /APD-135\/T-38 bis APD-135\/T-40 segmentedcontrol: R-5\.4 K3 Ende/ },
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

// APD-135/T-34, APD-135/T-35 (seit 5.13.0, APD-135 Schritt 4): ‚Ausprobieren‘ der AD-Bean appearance (katalog/appearance.js: #bkApAuto, #bkApHell, #bkApDunkel,
// #bkApGlas, Werte #bkApWerte) – Automatisch folgt dem Gerät, Hell und Dunkel übersteuern, an <html> genau eine Klasse, change im Protokoll; am iPad (mit
// Seitenleiste) im Mehr-Menü der Seitenleiste #sideMore (dort steht er in einer App, R-1.2) der Menüpunkt ‚Darstellung‘ mit dem Wert grau rechts, Untermenü
// mit Häkchen und dem Schalter ‚Glas‘ (checkGlas: Menü bleibt offen, deckend, neu laden → Wahl bleibt).
const darstellung = p => p.evaluate(() => { const c = document.documentElement.classList;
  return { klassen: ['ad-appearance-light', 'ad-appearance-dark'].filter(k => c.contains(k)).join(' '), gilt: AD.appearance.colorScheme, wahl: AD.appearance.preferredColorScheme,
    hell: (m => m && (+m[1] + +m[2] + +m[3]) / 3 > 128)(getComputedStyle(document.body).backgroundColor.match(/(\d+), (\d+), (\d+)/)) }; });
async function appearanceAusprobieren(t, p, { menue = true } = {}) {
  const where = 'APD-135/T-34 appearance', geraet = await p.evaluate(() => matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const soll = async (was, schema, wahl) => { const d = await darstellung(p);
    t.ist(`${where}: ${was} – Klasse an <html> (genau eine)`, d.klassen, `ad-appearance-${schema}`, 'R-1.2');
    t.ist(`${where}: ${was} – colorScheme · preferredColorScheme · Seite hell`, [d.gilt, d.wahl, d.hell], [schema, wahl, schema === 'light'], 'R-1.2'); };
  const tippe = (sel, was) => t.schritt(p, `appearance: ${was}`, async () => { await p.evaluate(s => document.querySelector(s).scrollIntoView({ block: 'center' }), sel); await p.click(sel); await p.waitForTimeout(250); });
  const geraetWird = async schema => { await p.emulateMedia({ colorScheme: schema }); await p.waitForTimeout(250); };
  try {
    await tippe('#bkApAuto', '‚Automatisch‘');
    await geraetWird('dark'); await soll('Automatisch, Gerät dunkel', 'dark', 'auto');
    await geraetWird('light'); await soll('Automatisch, Gerät hell', 'light', 'auto');
    t.ist(`${where}: Gerät wechselt bei ‚Automatisch‘ – change im Protokoll`, await p.evaluate(() => document.querySelector('#bkProt')?.textContent || ''), /change · auto · gilt light/, 'R-1.13');
    await tippe('#bkApDunkel', '‚Dunkel‘ bei hellem Gerät'); await soll('Dunkel übersteuert das helle Gerät', 'dark', 'dark');
    t.ist(`${where}: Dunkel – change im Protokoll`, await p.evaluate(() => document.querySelector('#bkProt')?.textContent || ''), /change · dark · gilt dark/, 'R-1.13');
    await geraetWird('dark'); await tippe('#bkApHell', '‚Hell‘ bei dunklem Gerät'); await soll('Hell übersteuert das dunkle Gerät', 'light', 'light');
    await geraetWird('light'); await soll('Hell bleibt, wenn das Gerät wechselt', 'light', 'light');
    await tippe('#bkApAuto', 'zurück auf ‚Automatisch‘'); await soll('wieder Automatisch', 'light', 'auto');
    if (!menue) return;
    // APD-135/T-35: der Menüpunkt im Mehr-Menü der Seitenleiste, wie eine App ihn dorthin stellt
    const w35 = 'APD-135/T-35 appearance';
    await t.schritt(p, 'appearance: Mehr-Menü der Seitenleiste', async () => { await p.click('#sideMore'); await p.waitForTimeout(250); });
    const m = await p.evaluate(() => { const mi = [...document.querySelectorAll('.menu:not(.submenu) .mi')].find(b => /^Darstellung/.test(b.textContent.trim())), v = mi?.querySelector('.val');
      const probe = document.body.appendChild(Object.assign(document.createElement('span'), { style: 'color: var(--muted)' })), grau = getComputedStyle(probe).color; probe.remove();
      return mi && { wert: v?.textContent.trim() || '', farbe: v ? getComputedStyle(v).color : '', grau, rechts: !!v && v.getBoundingClientRect().left > mi.getBoundingClientRect().left + mi.getBoundingClientRect().width / 2,
        unter: mi.getAttribute('aria-haspopup') }; });
    if (!m) t.fehler('R-1.2', `${w35}: kein Menüpunkt ‚Darstellung‘ im Mehr-Menü der Seitenleiste`);
    else t.ist(`${w35}: Menüpunkt ‚Darstellung‘ – Wert, grau (--muted), rechts, Untermenü`, [m.wert, m.farbe, m.rechts, m.unter], ['Automatisch', m.grau, true, 'menu'], 'R-1.2');
    await t.schritt(p, 'appearance: Untermenü Darstellung', async () => { await p.locator('.menu:not(.submenu) .mi', { hasText: 'Darstellung' }).first().click(); await p.waitForTimeout(300); });
    const u = await p.evaluate(() => { const sub = document.querySelector('.menu.submenu'); if (!sub) return null;
      const mis = [...sub.querySelectorAll('.mi')], name = b => b.textContent.replace(/\s+/g, ' ').trim();
      return { punkte: mis.filter(b => b.hasAttribute('aria-checked') && b.getAttribute('role') !== 'switch').map(b => `${name(b)}${b.getAttribute('aria-checked') === 'true' ? ' ✓' : ''}`).join(' · '),
        glas: mis.filter(b => b.getAttribute('role') === 'switch').map(b => `${name(b)} ${b.getAttribute('aria-checked')}`).join(' · '),
        glasZuletzt: mis.at(-1)?.getAttribute('role') === 'switch' }; });
    if (!u) t.fehler('R-1.2', `${w35}: Untermenü ‚Darstellung‘ öffnet sich nicht`);
    else t.ist(`${w35}: Untermenü – Häkchen bei der Wahl, darunter der Schalter ‚Glas‘`, [u.punkte, u.glas, u.glasZuletzt], ['Automatisch ✓ · Hell · Dunkel', 'Glas true', true], 'R-3.9');
    if (u) { await t.schritt(p, 'appearance: im Untermenü ‚Dunkel‘ wählen', async () => { await p.locator('.menu.submenu .mi', { hasText: 'Dunkel' }).first().click(); await p.waitForTimeout(300); });
      await soll('im Untermenü ‚Dunkel‘ gewählt', 'dark', 'dark'); }
    for (let i = 0; i < 3 && await p.locator('.menu').count(); i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(200); }
    await tippe('#bkApAuto', 'zurück auf ‚Automatisch‘');
    // Schalter ‚Glas‘: Menü bleibt offen, aus → deckend, neu laden → Wahl bleibt (gespeichert in den Daten des Katalogs), wieder ein → Glas
    t.liste(await checkGlas(p, { menue: '#sideMore', schalter: 'Darstellung', where: w35 }));
  } finally { await p.emulateMedia({ colorScheme: geraet }); }
}

// APD-135/T-36 (seit 5.13.0): eine Seite ohne App (nur ui.js und design.css, ohne AD-Bean storage) – Automatisch und Glas ein; die Wahl gilt auf der Seite,
// gespeichert wird nichts, nach dem Neuladen wieder Automatisch und Glas ein. Die Seite liegt in out/ und lädt den Arbeitsstand bzw. die Gegenprobe (route).
async function appearanceOhneStorage(t, b, ansicht, out, route) {
  const where = 'APD-135/T-36 appearance ohne storage', datei = new URL('katalog-ohne-storage.html', out);
  mkdirSync(new URL('./', datei), { recursive: true });
  // Gerüst wie die Vorlage (ui.js braucht #side, #app, #fab mit #toTop/#toEnd, #dlg, #msg), ohne Skript der App
  writeFileSync(datei, `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Ohne storage</title>
<link rel="stylesheet" href="${new URL(`${V}/design.css`, ORDNER).href}"></head><body><aside id="side" hidden></aside>
<main id="app"><button type="button" id="mehr" aria-haspopup="menu" aria-expanded="false">Mehr</button></main>
<div class="fab" id="fab" hidden><button type="button" id="toTop" aria-label="Nach oben"></button><button type="button" id="toEnd" aria-label="Ans Ende"></button></div>
<dialog id="dlg"></dialog><dialog id="msg"></dialog>
<script src="${new URL(`${V}/ui.js`, ORDNER).href}"></script>
<script>document.getElementById('mehr').onclick = e => AD.openMenu(e.currentTarget, [AD.appearance.menuItem()]); AD.appearance.refresh();</script></body></html>`);
  const p = await t.seite(b, ansicht, { colorScheme: 'dark' });
  try {
    if (route) await route(p);
    p.on('pageerror', e => t.fehler('R-1.13', `${where}: Skriptfehler ${e.message.split('\n')[0]}`));
    const stand = () => p.evaluate(() => ({ klassen: ['ad-appearance-light', 'ad-appearance-dark', 'ad-appearance-reduced-transparency'].filter(k => document.documentElement.classList.contains(k)).join(' '),
      wahl: AD.appearance.preferredColorScheme, deckend: AD.appearance.reducedTransparency, speicher: JSON.stringify(Object.entries(localStorage)) }));
    await p.goto(datei.href); await p.waitForFunction(() => typeof AD !== 'undefined' && !!AD.appearance); await p.waitForTimeout(200);
    const vor = await stand();
    t.ist(`${where}: beim Start – Klassen, preferredColorScheme, reducedTransparency`, [vor.klassen, vor.wahl, vor.deckend], ['ad-appearance-dark', 'auto', false], 'R-3.9');
    await p.click('#mehr'); await p.waitForTimeout(250);
    await p.locator('.menu:not(.submenu) .mi', { hasText: 'Darstellung' }).first().click(); await p.waitForTimeout(250);
    await p.locator('.menu.submenu [role="switch"]').click(); await p.waitForTimeout(250);
    await p.locator('.menu.submenu .mi', { hasText: 'Hell' }).first().click(); await p.waitForTimeout(250);
    const da = await stand();
    t.ist(`${where}: Hell und Glas aus gelten auf der Seite`, [da.klassen, da.wahl, da.deckend], ['ad-appearance-light ad-appearance-reduced-transparency', 'light', true], 'R-3.9');
    t.ist(`${where}: nichts gespeichert (localStorage)`, da.speicher, vor.speicher, 'R-3.9');
    await p.reload(); await p.waitForFunction(() => typeof AD !== 'undefined' && !!AD.appearance); await p.waitForTimeout(200);
    const neu = await stand();
    t.ist(`${where}: nach dem Neuladen wieder Automatisch und Glas ein`, [neu.klassen, neu.wahl, neu.deckend], ['ad-appearance-dark', 'auto', false], 'R-3.9');
  } finally { await p.close(); }
}

// APD-135/T-38 bis T-41 (seit 5.13.0): ‚Ausprobieren‘ der AD-Bean segmentedcontrol (katalog/segmentedcontrol.js: Rollflächen #bkScKapsel, #bkScPasst, #bkScZeile) –
// checkKapsel (K1–K3 Pfeile, K12 Überblenden 0,2 s bzw. mit ‚Bewegung reduzieren‘ sofort, K9/K10 unter dem Pfeil wählen, K6 drehen bzw. K7 schmaler, K5 alles passt),
// die Markierung als eigene Form innen (::before, inset 3px), die Zeile ohne Kapsel-Form; passt alles, weder Verlauf noch Pfeil.
async function segmentedcontrolAusprobieren(t, p, ansicht) {
  const mitte = async sel => { await p.evaluate(s => document.querySelector(s)?.scrollIntoView({ block: 'center' }), sel); await p.waitForTimeout(300); };
  const iPad = ansicht.startsWith('iPad'), w38 = 'APD-135/T-38 bis APD-135/T-40 segmentedcontrol';
  await t.schritt(p, 'segmentedcontrol: Kapsel wischen (APD-135/T-38 bis T-40)', async () => { await mitte('#bkScKapsel');
    t.wahr(`${w38}: die Kapsel mit 14 Tagen wischt nicht – die Prüfung prüft nichts`, await p.evaluate(() => { const s = document.querySelector('#bkScKapsel'); return s.scrollWidth > s.clientWidth + 2; }), 'R-5.4');
    t.liste(await checkKapsel(p, { sel: '#bkScKapsel', drehen: !iPad, schmaler: iPad ? 700 : null, where: w38 })); });
  await t.schritt(p, 'segmentedcontrol: Kapsel mit ‚Bewegung reduzieren‘ (APD-135/T-38)', async () => { await p.emulateMedia({ reducedMotion: 'reduce' });
    try { t.liste(await checkKapsel(p, { sel: '#bkScKapsel', where: 'APD-135/T-38 segmentedcontrol, Bewegung reduzieren' })); } finally { await p.emulateMedia({ reducedMotion: null }); } });
  // APD-135/T-39: die Markierung ist eine eigene Form innen (::before, 3 px Abstand), keine Fläche der Schaltfläche
  const mark = await p.evaluate(() => { const k = document.querySelector('#bkScKapsel [aria-pressed="true"]'); if (!k) return null; const v = getComputedStyle(k, '::before');
    return [v.content !== 'none' && v.position === 'absolute', [v.top, v.right, v.bottom, v.left].join(' '), /rgba\(0, 0, 0, 0\)|transparent/.test(getComputedStyle(k).backgroundColor)]; });
  t.ist('APD-135/T-39 segmentedcontrol: Markierung der gewählten Schaltfläche – eigene Form (::before), innen 3 px, Schaltfläche ohne Fläche', mark, [true, '3px 3px 3px 3px', true], 'R-5.4');
  // APD-135/T-40: passt alles, gibt es weder Verlauf noch Pfeil
  await t.schritt(p, 'segmentedcontrol: Kapsel, die passt (APD-135/T-40)', async () => { await mitte('#bkScPasst');
    t.liste(await checkKapsel(p, { sel: '#bkScPasst', where: 'APD-135/T-40 segmentedcontrol, passt' }));
    const v = await p.evaluate(() => { const s = document.querySelector('#bkScPasst'), c = getComputedStyle(s);
      return { passt: s.scrollWidth <= s.clientWidth + 2, verlauf: s.classList.contains('fade-leading') || s.classList.contains('fade-trailing') || (c.maskImage || c.webkitMaskImage || 'none') !== 'none' }; });
    t.ist('APD-135/T-40 segmentedcontrol: Kapsel mit 3 Einträgen passt ganz – ohne Verlauf', [v.passt, v.verlauf], [true, false], 'R-5.4'); });
  // APD-135/T-41: die Zeile (row: true) – ohne Kapsel-Form, dieselben Verläufe und Pfeile
  await t.schritt(p, 'segmentedcontrol: Wischzeile (APD-135/T-41)', async () => { await mitte('#bkScZeile');
    const z = await p.evaluate(() => { const s = document.querySelector('#bkScZeile'), box = s.parentElement, c = getComputedStyle(box);
      return { row: box.matches('.ad-segmentedcontrol-row:not(.ad-segmentedcontrol)'), form: c.borderRadius !== '0px' || !/rgba\(0, 0, 0, 0\)|transparent/.test(c.backgroundColor), wischt: s.scrollWidth > s.clientWidth + 2 }; });
    t.ist('APD-135/T-41 segmentedcontrol: Zeile (row: true) ohne Kapsel-Form', [z.row, z.form], [true, false], 'R-5.4');
    if (!iPad) t.wahr('APD-135/T-41 segmentedcontrol: die Zeile wischt am iPhone nicht – die Prüfung prüft nichts', z.wischt, 'R-5.4');
    t.liste(await checkKapsel(p, { sel: '#bkScZeile', drehen: !iPad, where: 'APD-135/T-41 segmentedcontrol, Zeile' })); });
}

// APD-136/Y-8: eine Vorführung öffnet Menü, Sprechblase bzw. Meldung – offen: Quelle getönt; danach: alles zu, nichts mehr getönt, Protokoll nennt die Wahl
const OPEN = '.menu, .pop, #msg[open]';
const isTinted = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); return { on: !!e?.classList.contains('on'), held: AD.sourcehighlight.heldItems.length }; }, sel);
const logLines = p => p.evaluate(() => [...document.querySelectorAll('#bkProt li')].map(li => li.firstChild?.textContent.trim() || ''));
const allClosed = p => warteBis(p, `!document.querySelector('${OPEN}') && ${NAV_FERTIG}`, { max: 3000 });
async function menusAusprobieren(t, p, kennung) {
  const E = (was, ist, soll, regel = 'R-3.3') => t.ist(`APD-136/Y-8 ${kennung}: ${was}`, ist, soll, regel);
  const center = async sel => { await p.evaluate(s => document.querySelector(s)?.scrollIntoView({ block: 'center' }), sel); await p.waitForTimeout(300); };
  const open = async (sel, how, frage = '.menu') => {
    await center(sel);
    await t.schritt(p, `${kennung}: ${how === 'long' ? 'lange drücken auf' : 'antippen'} ${sel} (APD-136/Y-8)`, async () => {
      if (how === 'long') await finger(p, sel, [['warte', 750]]); else await p.click(sel);
      await warteBis(p, `!!document.querySelector('${frage}')`, { max: 3000 }); await p.waitForTimeout(300); });
    E(`${sel} – offen, Quelle getönt`, { offen: await p.locator(frage).count(), ...await isTinted(p, sel) }, { offen: 1, on: true, held: 1 });
  };
  const choose = async (text, frage = '.menu .mi') => { await p.locator(frage, { hasText: text }).first().click(); await p.waitForTimeout(350); };
  const closed = async (sel, log) => {
    await allClosed(p);
    E(`${sel} – zu, Quelle frei`, { offen: await p.locator(OPEN).count(), ...await isTinted(p, sel) }, { offen: 0, on: false, held: 0 });
    if (log) E(`Protokoll ‚${log}‘`, (await logLines(p)).some(x => x.startsWith(log)), true, 'R-1.13');
  };
  if (kennung === 'longpress') { await open('#bkLp1', 'long'); await choose('Nur Vorführung'); await closed('#bkLp1', 'Menüpunkt gewählt'); }
  if (kennung === 'sourcehighlight') {
    await open('#bkMenu', 'tap'); await choose('Nur Vorführung'); await closed('#bkMenu', 'Menüpunkt gewählt');
    await open('#bkMenu', 'tap'); await p.keyboard.press('Escape'); await closed('#bkMenu');
  }
  if (kennung === 'swipeactions') {
    const row = '#bkListe [data-k="k1"]';
    await open(row, 'long');
    E('Kontextmenü', await p.locator('.menu .mi').evaluateAll(l => l.map(e => e.textContent.trim())), ['Einstellungen', '‚Erster Eintrag: Rom, Florenz, Siena und Lucca‘ löschen'], 'R-4.2');
    await choose('löschen');
    E('Löschen fragt mit einer Sprechblase an der Kachel', { text: await p.evaluate(() => (document.querySelector('.pop')?.textContent || '').includes('löschen? (nur Vorführung')),
      buttons: await p.locator('.pop .tile button').allTextContents(), ...await isTinted(p, row) }, { text: true, buttons: ['Löschen', 'Abbrechen'], on: true, held: 1 }, 'R-4.12');
    await choose('Abbrechen', '.pop .tile button'); await closed(row, '‚Löschen‘ abgebrochen');
    await open(row, 'long'); await choose('löschen'); await p.locator('.pop .tile button').first().click(); await p.waitForTimeout(350);
    await closed(row, 'Aktion ‚Löschen‘ bestätigt');
  }
  if (kennung === 'recentlydeleted') {
    await center('#bkRd [data-del="k1"]');
    await t.schritt(p, 'recentlydeleted: Löschen und die Liste öffnen (APD-136/Y-8)', async () => { await p.click('#bkRd [data-del="k1"]'); await p.waitForTimeout(250);
      await p.locator('#bkRd button', { hasText: 'Zuletzt gelöscht' }).click(); await warteBis(p, `!!document.querySelector('#bkRd [data-id="k1"]')`); });
    await open('#bkRd [data-id="k1"]', 'long'); await choose('Wiederherstellen'); await allClosed(p);
    E('Wiederherstellen – nichts mehr offen, nichts getönt', { offen: await p.locator(OPEN).count(), held: (await isTinted(p, '#bkRd')).held }, { offen: 0, held: 0 });
    E('Protokoll ‚restore – k1‘', (await logLines(p)).some(x => x.startsWith('restore – k1')), true, 'R-7.10');
  }
  if (kennung === 'backup') {
    await open('#bkBuMehr', 'tap'); await p.keyboard.press('Escape'); await closed('#bkBuMehr');
    await center('#bkBuErinnerung');
    await t.schritt(p, 'backup: Erinnerung, Meldung ‚HTML‘ (APD-136/Y-8)', async () => { await p.click('#bkBuErinnerung'); await p.waitForSelector('#msg[open]', { timeout: 4000 }); await p.waitForTimeout(300); });
    E('Meldung mit Titel und Dateiname', await p.evaluate(() => [document.querySelector('#msg h3')?.textContent, (document.querySelector('#msg')?.textContent || '').includes('Bean-Katalog.html')]), ['HTML', true], 'R-10.8');
    await p.click('#msg [data-x]'); await closed('#bkBuErinnerung');
  }
}

// APD-136/Y-7: die Liste der AD-Beans (AD-Bean scrollanchor); gemessen im Endzustand: Lage der Liste über zwei Bilder gleich, keine laufende Animation (höchstens 3 s)
async function listeStehtStill(t, b, ansicht, url) {
  const p = await t.seite(b, ansicht), phone = ansicht.startsWith('iPhone');
  p.setDefaultTimeout(8000);
  const state = id => p.evaluate(async id => {
    const l = () => document.querySelector('#side .side-list'), frame = () => new Promise(r => requestAnimationFrame(() => r()));
    const at = () => `${l()?.scrollTop}|${l()?.clientHeight}`;
    for (let before = at(), end = performance.now() + 3000; performance.now() < end;) { await frame(); await frame(); const now = at(); if (now === before && !document.getAnimations().some(a => a.playState === 'running')) break; before = now; }
    const el = l(); if (!el?.clientHeight) return null;
    const lr = el.getBoundingClientRect(), rows = [...el.querySelectorAll('[data-bean]')], top = rows.find(r => r.getBoundingClientRect().bottom > lr.top + 1);
    const whole = r => { const x = r?.getBoundingClientRect(); return !!x && x.top >= lr.top - 1 && x.bottom <= Math.min(lr.bottom, innerHeight) + 1; };
    return { top: Math.round(el.scrollTop), max: el.scrollHeight - el.clientHeight, first: top?.dataset.bean || null, offset: top ? Math.round(top.getBoundingClientRect().top - lr.top) : 0,
      whole: whole(id ? el.querySelector(`[data-bean="${id}"]`) : null), seen: rows.filter(whole).map(r => r.dataset.bean) };
  }, id);
  const scroll = y => p.locator('#side .side-list').evaluate((l, y) => { l.scrollTop = y; l.dispatchEvent(new Event('scroll')); }, y);
  const E = (was, ist, soll) => t.ist(`APD-136/Y-7 ${ansicht}: ${was}`, ist, soll, 'R-8.1');
  try {
    await t.schritt(p, 'APD-136/Y-7 Katalog öffnen', async () => { await p.goto(url); await p.waitForFunction(() => window.__katalog); await p.waitForTimeout(400); });
    const last = await p.evaluate(() => [...document.querySelectorAll('#side [data-bean]')].at(-1)?.dataset.bean);
    if (phone) {
      await scroll(300);
      const before = await state();
      E('die Startliste ist gerollt', before?.top > 100, true);
      const id = before.seen[1];
      await t.schritt(p, `APD-136/Y-7 ${id} öffnen und zurück`, async () => { await p.click(`#side [data-bean="${id}"]`); await beanDa(p, id); await p.click('#back'); await startlisteDa(p); });
      const after = await state();
      E(`nach ‚Zurück‘ steht die Startliste, wo sie stand (${before.first}, ${before.top})`, [after?.first, Math.abs((after?.top ?? -99) - before.top) <= 2], [before.first, true]);
      return;
    }
    // iPad: neu laden mit der letzten Bean in der Adresse – ihre Kachel ist ganz im Bild (vorher stand die Liste oben)
    await p.goto('about:blank');
    await t.schritt(p, `APD-136/Y-7 Katalog mit ${last} öffnen`, async () => { await p.goto(`${url}#${last}`); await p.waitForFunction(() => window.__katalog); await p.waitForTimeout(400); });
    let s = await state(last);
    E('die Liste ist länger als der Platz', s?.max > 100, true);
    E(`letzte Bean ${last} geöffnet – ihre Kachel ganz im Bild`, s?.whole, true);
    await scroll(Math.round(s.max / 2));
    const before = await state(), id = before.seen[2];
    await t.schritt(p, `APD-136/Y-7 ${id} wählen`, async () => { await p.click(`#side [data-bean="${id}"]`); await beanDa(p, id); });
    s = await state(id);
    E(`${id} gewählt – die Liste bleibt stehen (${before.first}, ${before.top}), Kachel ganz im Bild`, [s?.first, Math.abs((s?.top ?? -99) - before.top) <= 2, s?.whole], [before.first, true, true]);
    const size = { 'iPad quer': [{ width: 834, height: 1162 }, { width: 1194, height: 802 }], 'iPad hoch': [{ width: 1194, height: 802 }, { width: 834, height: 1162 }] }[ansicht];
    await p.setViewportSize(size[1]); const start = await state(id);
    for (const [i, g] of size.entries()) await t.schritt(p, `APD-136/Y-7 ${i + 1}. Drehen`, async () => { await festNachResize(p, g); s = await state(id); if (!i) E('nach dem 1. Drehen ist die gewählte Bean ganz im Bild', s?.whole, true); });
    E(`zurückgedreht – oben dieselbe Kachel im selben Abstand (${start.first}, ${start.offset})`, [s?.first, Math.abs((s?.offset ?? -99) - start.offset) <= 2, s?.whole], [start.first, true, true]);
  } catch (e) { t.fehler('R-8.1', `APD-136/Y-7 ${ansicht}: Ablauf bricht ab – ${e.message.split('\n')[0]}`); }
  finally { await p.close(); }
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
    t.ist('APD-136/Y-8 Mehr-Menü der Seitenleiste – offen, Quelle getönt', { offen: await p.locator('.menu').count(), ...await isTinted(p, '#sideMore') }, { offen: 1, on: true, held: 1 }, 'R-3.3');
    await t.schritt(p, 'Mehr-Menü schließen', () => p.keyboard.press('Escape'));
    await allClosed(p);
    t.ist('APD-136/Y-8 Mehr-Menü der Seitenleiste – zu, Quelle frei', { offen: await p.locator('.menu').count(), ...await isTinted(p, '#sideMore') }, { offen: 0, on: false, held: 0 }, 'R-3.3');
    // Z-2: jede Bean öffnen
    for (const kennung of gp ? v.beans.filter(k => (gp.beans || ['highlight', 'longpress', 'liveregion']).includes(k)) : v.beans) {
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
      // seit 5.13.0 (APD-135/T-34 bis T-36, T-38 bis T-41): AD-Beans appearance und segmentedcontrol, iPad quer und iPhone hoch
      if (kennung === 'appearance' && ['iPad quer', 'iPhone hoch'].includes(ansicht)) {
        await appearanceAusprobieren(t, p, { menue: !phone }).catch(e => t.fehler('R-1.2', `APD-135/T-34 appearance: Ablauf bricht ab – ${e.message.split('\n')[0]}`));
        for (let i = 0; i < 3 && await p.locator('.menu, .pop, #msg[open]').count(); i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(300); }
        if (ansicht === 'iPad quer') await appearanceOhneStorage(t, b, ansicht, out, ersetzt && (q => q.route(new RegExp(`/${V}/ui\\.js(\\?.*)?$`), r => r.fulfill({ body: ersetzt, contentType: 'text/javascript' }))))
          .catch(e => t.fehler('R-3.9', `APD-135/T-36 appearance ohne storage: Ablauf bricht ab – ${e.message.split('\n')[0]}`));
      }
      if (kennung === 'segmentedcontrol' && ['iPad quer', 'iPhone hoch'].includes(ansicht))
        await segmentedcontrolAusprobieren(t, p, ansicht).catch(e => t.fehler('R-5.4', `APD-135/T-38 segmentedcontrol: Ablauf bricht ab – ${e.message.split('\n')[0]}`));
      // APD-136/Y-8: Menü, Sprechblase und Meldung der Vorführungen, iPad quer und iPhone hoch
      if (!gp && ['longpress', 'sourcehighlight', 'swipeactions', 'recentlydeleted', 'backup'].includes(kennung) && ['iPad quer', 'iPhone hoch'].includes(ansicht)) {
        await menusAusprobieren(t, p, kennung).catch(e => t.fehler('R-1.13', `APD-136/Y-8 ${kennung}: Ablauf bricht ab – ${e.message.split('\n')[0]}`));
        for (let i = 0; i < 3 && await p.locator(OPEN).count(); i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(300); }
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
  if (!gp) for (const ansicht of ['iPad quer', 'iPad hoch', 'iPhone hoch']) await listeStehtStill(t, b, ansicht, url);   // APD-136/Y-7
  await t.ende(b);
}
