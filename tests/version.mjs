// AppDesign 4.14.1 · Prüfung der Versionskopplung App ↔ AppDesign (Regel R-10.3, Designmodell 11, 14).
// Seit 4.14.0 (APD-5 Version B, feste Fassung): Jede AppDesign-Version liegt unveränderlich in fassung/X.Y.Z/ (design.css,
// ui.js, tests/); die App lädt genau ihre Fassung: ../AppDesign/fassung/X.Y.Z/ui.js und …/design.css in index.html und in der
// Dateiliste von sw.js (ohne ?v=, der Pfad enthält die Version), AD_NEEDED = X.Y.Z = AD_VERSION (ui.js) = --ad-version
// (design.css) der Fassung; Cache-Name in sw.js mit der App-Version. checkFassungen: Prüfsummen (fassung/PRUEFSUMMEN) –
// keine Datei geändert, keine fehlt, keine dazu; der Arbeitsstand vN/ und tests/ = neueste Fassung (APD-5/D-5). Seit 4.14.1 mit dem Richtlinien-Text.
// Mit einer Seite (page) zusätzlich: Hinweis beim Start bei einer älteren ui.js; kein Abruf aus dem Arbeitsstand vN/ (APD-5/D-3).
// Seit 5.4.0 (APD-142 Schritt 1, AD-Bean application; Testfall-Liste notes/APD-142 0023 Klärung application.md Abschnitt 5): die App legt die Bean
// direkt nach AD_NEEDED an (ganz oben im Skript, Designmodell 11); APD-142/A-1 passende Fassung: kein Hinweis, application.outdated falsch ·
// APD-142/A-2 ältere ui.js (0.0.0), iPad quer und iPhone hoch: Fenster ‚Neue Version wird geladen‘, Text wörtlich (App, Version, benötigt, geladen) ·
// APD-142/A-3 nur design.css anders: ‚geladen ist <Fassung> / 0.0.0‘ · APD-142/A-4 ältere ui.js und ein Fehler später im Skript der App: der Hinweis
// erscheint trotzdem. Gegenprobe APD-142/G-1 (lauf.mjs --gegenprobe version, PRUEF_GEGENPROBE=version:<fall>): die Bean prüft nicht → APD-142/A-2 rot.
// Seit 5.5.0 (APD-142/S-1, AD-Bean serviceworker; Testfall-Liste notes/APD-142 0025 Muster serviceworker.md Abschnitt 6): sw.js nennt die Fassung genau einmal in
// AD_FASSUNG = ../AppDesign/fassung/<AD_NEEDED>/, bindet AD_FASSUNG + 'serviceworker.js' ein (fassung: AD_FASSUNG) und nennt ui.js/design.css nicht mehr;
// serviceworker.js der Fassung hat AD_VERSION = AD_NEEDED. Gegenprobe APD-142/S-2 (lauf.mjs --gegenprobe version, PRUEF_GEGENPROBE=version:fassung).
// Einbinden im Prüfskript der App (Repo-Ordner der App, AppDesign daneben):
//   import { checkVersions } from '../../AppDesign/fassung/4.14.0/tests/version.mjs';
//   const fehler = await checkVersions(new URL('..', import.meta.url), browser);   // [] = alles richtig
import { pathToFileURL } from 'node:url';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { ANSICHTEN } from './pruefe.mjs';

// Gegenproben (seit 5.4.0, APD-142/G-1): Fehler per Textersetzung in der ui.js, die die Seite bekommt; checkGegenproben (doku.mjs) prüft, dass die Stelle
// genau einmal in vN/ui.js steht.
// Seit 5.5.0 (APD-142/S-2): fassung – AD_FASSUNG in der gelesenen sw.js zeigt auf eine andere Fassung (die vorige, sonst 0.0.0); ohne Stelle in vN/ (swFassung statt ersetze).
export const GEGENPROBEN_VERSION = {
  pruefung: { was: 'APD-142/G-1: die Bean application prüft die Fassung nicht', ersetze: [['    if (!anders(l)) return;\n', '    return;\n']], zeichen: /APD-142\/A-2 /u },
  fassung: { was: 'APD-142/S-2: AD_FASSUNG in sw.js zeigt auf eine andere Fassung', swFassung: true, zeichen: /APD-142\/S-1 sw\.js: AD_FASSUNG /u },
};

export const vergleiche = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]; };
const hash = buf => createHash('sha256').update(buf).digest('hex');
const dateien = (dir, pre = '') => readdirSync(dir).flatMap(f => statSync(new URL(f, dir)).isDirectory() ?
  dateien(new URL(f + '/', dir), pre + f + '/') : [pre + f]).sort();

// Die Dateien einer Fassung: Ziel in fassung/X.Y.Z/ → Quelle im Arbeitsstand von AppDesign. Seit 4.14.1 auch der Text von
// Designmodell und Zusammenarbeit dieser Version (statt einer Git-Markierung, die aus der Cloud nicht angelegt werden kann).
// Der Aufbau einer Fassung bleibt, wie er ist, auch seit im Arbeitsstand Ordner und Dokumente neue Namen haben (APD-149, Umsetzungsplan Schritt 1.6):
// Name in der Fassung → Name im Arbeitsstand. releaseName nennt zum Namen im Arbeitsstand den in der Fassung.
export const RELEASE_NAMES = { 'vorlage/index.html': 'template/index.html',
  'README - Designrichtlinie allgemein.md': 'Designmodell.md', 'README - Zusammenarbeit allgemein.md': 'Zusammenarbeitsmodell.md' };
export const releaseName = f => Object.keys(RELEASE_NAMES).find(name => RELEASE_NAMES[name] === f) ?? f;
export const TEXTE = Object.keys(RELEASE_NAMES).filter(f => f.endsWith('.md'));
// Seit 5.0.0 (APD-145/T-9, T-12, Designmodell 14): der Arbeitsstand ist der Ordner vN/ mit der höchsten Hauptversion (v5/);
// ältere Ordner (v4/) bleiben auf der letzten Fassung ihrer Hauptversion stehen.
// Ein Ordner ohne ui.js zählt nicht: v6/ entsteht im Umbau zerlegt (APD-149, Umsetzungsplan Schritt 1.1), Arbeitsstand bleibt solange v5/.
// ad ist eine URL oder ein Pfad (tests/lauf.mjs übergibt einen Pfad).
const versionsOrdner = ad => { const base = ad instanceof URL ? ad : /^file:/.test(ad) ? new URL(ad) : pathToFileURL(ad.replace(/\/?$/, '/'));
  return readdirSync(base).filter(d => /^v\d+$/.test(d) && existsSync(new URL(`${d}/ui.js`, base))); };
export const arbeitsOrdner = ad => `v${Math.max(...versionsOrdner(ad).map(d => +d.slice(1)))}`;
export const alteOrdner = ad => versionsOrdner(ad).filter(d => d !== arbeitsOrdner(ad)).sort();
export function fassungQuellen(ad) {
  const V = arbeitsOrdner(ad);
  const q = { 'design.css': `${V}/design.css`, 'ui.js': `${V}/ui.js`, ...Object.fromEntries(TEXTE.map(f => [f, RELEASE_NAMES[f]])) };
  // seit 4.64.0 (APD-135/B-4.1, R-1.14): die Schnittstellenliste gehört zur Fassung – tests/schnittstelle.mjs liest sie neben ui.js
  if (existsSync(new URL(`${V}/schnittstelle.json`, ad))) q['schnittstelle.json'] = `${V}/schnittstelle.json`;
  // seit 5.5.0 (APD-142, Designmodell 14): der gemeinsame Teil des Service Workers (AD-Bean serviceworker) – sw.js der App bindet ihn aus derselben Fassung ein
  if (existsSync(new URL(`${V}/serviceworker.js`, ad))) q['serviceworker.js'] = `${V}/serviceworker.js`;
  // seit 4.64.0 (APD-135/B-3.1, APD-135/U-32): die Vorlage ist die Prüfseite der Bausteine – tests/pruefseite.mjs öffnet sie aus derselben Fassung
  const template = releaseName('template/index.html'); if (existsSync(new URL(RELEASE_NAMES[template], ad))) q[template] = RELEASE_NAMES[template];
  for (const f of readdirSync(new URL('tests/', ad))) if (statSync(new URL('tests/' + f, ad)).isFile()) q['tests/' + f] = 'tests/' + f;
  return q;
}
export const fassungListe = ad => existsSync(new URL('fassung/', ad)) ?
  readdirSync(new URL('fassung/', ad)).filter(f => /^\d+\.\d+\.\d+$/.test(f)).sort(vergleiche) : [];
// PRUEFSUMMEN: je Zeile ‚<sha256>  X.Y.Z/<Datei>‘, sortiert.
export function pruefsummen(ad, nur = null) {
  return fassungListe(ad).filter(v => !nur || v === nur).flatMap(v => dateien(new URL(`fassung/${v}/`, ad)).map(f =>
    `${hash(readFileSync(new URL(`fassung/${v}/${f}`, ad)))}  ${v}/${f}`)).join('\n') + '\n';
}

export function checkFassungen(ad) {
  const errors = [], E = t => errors.push(`R-10.3 ${t}`);
  const liste = fassungListe(ad);
  if (!liste.length) { E('kein Ordner fassung/X.Y.Z in AppDesign'); return errors; }
  let soll = {};
  try { soll = Object.fromEntries(readFileSync(new URL('fassung/PRUEFSUMMEN', ad), 'utf8').trim().split('\n').map(l => l.split('  ').reverse())); }
  catch { E('fassung/PRUEFSUMMEN fehlt'); }
  const ist = Object.fromEntries(pruefsummen(ad).trim().split('\n').map(l => l.split('  ').reverse()));
  // APD-5/D-1: jede Datei unverändert, keine fehlt, keine dazu
  for (const [f, h] of Object.entries(soll)) {
    if (!(f in ist)) E(`fassung/${f} fehlt (steht in PRUEFSUMMEN)`);
    else if (ist[f] !== h) E(`fassung/${f} wurde geändert – eine Fassung ist unveränderlich (neue Version statt Änderung)`);
  }
  for (const f of Object.keys(ist)) if (!(f in soll)) E(`fassung/${f} steht nicht in PRUEFSUMMEN`);
  for (const v of liste) {
    const read = f => { try { return readFileSync(new URL(`fassung/${v}/${f}`, ad), 'utf8'); } catch { return ''; } };
    const js = read('ui.js').match(/const AD_VERSION = '([\d.]+)'/)?.[1], css = read('design.css').match(/--ad-version:\s*"([\d.]+)"/)?.[1];
    if (js !== v || css !== v) E(`fassung/${v}: AD_VERSION ${js || 'fehlt'} bzw. --ad-version ${css || 'fehlt'} statt ${v}`);
    // seit 5.5.0 (APD-142): serviceworker.js (ab dieser Fassung) nennt dieselbe Version
    const swv = read('serviceworker.js'); if (swv && swv.match(/const AD_VERSION = '([\d.]+)'/)?.[1] !== v) E(`fassung/${v}/serviceworker.js: AD_VERSION ${swv.match(/const AD_VERSION = '([\d.]+)'/)?.[1] || 'fehlt'} statt ${v}`);
  }
  // APD-5/D-5: der Arbeitsstand vN/ (und tests/) zeigt die neueste Fassung – oder ist schon weiter (neue Version in Arbeit, noch ohne Fassung).
  const V = arbeitsOrdner(ad);
  const neu = readFileSync(new URL(`${V}/ui.js`, ad), 'utf8').match(/const AD_VERSION = '([\d.]+)'/)?.[1] || '0.0.0', letzte = liste.at(-1);
  if (vergleiche(neu, letzte) < 0) E(`${V}/ hat AppDesign ${neu}, die neueste Fassung ist ${letzte} – ${V}/ muss die neueste Fassung zeigen`);
  // APD-145/T-9 (seit 5.0.0): ein älterer Ordner (v4/) zeigt unverändert die letzte Fassung seiner Hauptversion
  for (const A of alteOrdner(ad)) {
    const F = liste.filter(v => v.split('.')[0] === A.slice(1)).at(-1);
    if (!F) { E(`${A}/: keine Fassung ${A.slice(1)}.x`); continue; }
    const ab = ['ui.js', 'design.css', 'schnittstelle.json'].filter(f => existsSync(new URL(`${A}/${f}`, ad)) &&
      !readFileSync(new URL(`${A}/${f}`, ad)).equals(readFileSync(new URL(`fassung/${F}/${f}`, ad))));
    if (ab.length) E(`${A}/ weicht von fassung/${F} ab: ${ab.join(', ')} – ${A}/ bleibt auf der letzten Fassung ${A.slice(1)}.x stehen (Designmodell 14)`);
  }
  if (liste.includes(neu)) {
    const q = fassungQuellen(ad), inFassung = dateien(new URL(`fassung/${neu}/`, ad));
    // Die Texte ändern sich auch ohne neue AppDesign-Version (z. B. Zusammenarbeit) – verglichen werden nur der Arbeitsstand und tests/.
    const ab = Object.entries(q).filter(([z]) => !TEXTE.includes(z)).filter(([z, s]) => !existsSync(new URL(`fassung/${neu}/${z}`, ad)) ||
      !readFileSync(new URL(s, ad)).equals(readFileSync(new URL(`fassung/${neu}/${z}`, ad)))).map(([, s]) => s);
    ab.push(...inFassung.filter(z => !(z in q)).map(z => `fassung/${neu}/${z} (ohne Quelle)`));
    if (ab.length) E(`${V}/ bzw. tests/ weicht von fassung/${neu} ab: ${ab.join(', ')} – vor dem Veröffentlichen ‚node tools/veroeffentlichen.mjs fassung‘, danach nur mit neuer Version`);
  }
  return errors;
}

export async function checkVersions(appDir, browser = null) {
  const errors = [], E = t => errors.push(`R-10.3 ${t}`);
  const read = f => readFileSync(new URL(f, appDir), 'utf8');
  const html = read('index.html'), ad = new URL('../AppDesign/', appDir);
  let sw = read('sw.js');
  const needed = html.match(/const AD_NEEDED = '([\d.]+)'/)?.[1], app = html.match(/const APP_VERSION = '([\d.]+)'/)?.[1];
  if (!needed) E('AD_NEEDED fehlt in index.html');
  // Gegenproben (APD-142/G-1, APD-142/S-2): PRUEF_GEGENPROBE=version:<fall>
  const gpName = (process.env.PRUEF_GEGENPROBE || '').match(/^version:(\w+)$/)?.[1] || '', gp = gpName ? GEGENPROBEN_VERSION[gpName] : null;
  if (gpName && !gp) E(`unbekannte Gegenprobe ‚${gpName}‘`);
  if (gp?.swFassung && needed) { const andere = fassungListe(ad).filter(v => vergleiche(v, needed) < 0).at(-1) || '0.0.0';
    sw = sw.replace(/const AD_FASSUNG = '[^']*';/, `const AD_FASSUNG = '../AppDesign/fassung/${andere}/';`); }
  // APD-5/D-2, APD-5/D-8: genau die eigene Fassung, in index.html und sw.js, ohne ?v=; nichts mehr aus dem Arbeitsstand vN/
  const refs = (text, q) => [...text.matchAll(new RegExp(`\\.\\./AppDesign/([^"'\\s]+?)(\\?[^"'\\s]*)?${q}`, 'g'))].map(m => m[1] + (m[2] || ''));
  for (const f of ['ui.js', 'design.css']) {
    const soll = `fassung/${needed}/${f}`;
    const inHtml = refs(html, '"').filter(r => r.split('?')[0].endsWith('/' + f));
    if (!inHtml.length) E(`${f} nicht in index.html eingebunden`);
    if (inHtml.some(r => r !== soll)) E(`${f} in index.html nicht aus der eigenen Fassung ${soll} (${inHtml.join(', ')})`);
  }
  // APD-142/S-1 (seit 5.5.0, AD-Bean serviceworker, Designmodell 11): sw.js nennt die Fassung genau einmal in AD_FASSUNG, bindet serviceworker.js derselben
  // Fassung ein, übergibt sie der Bean und nennt ui.js und design.css nicht mehr (die nimmt serviceworker.js in den Speicher); serviceworker.js der Fassung hat
  // AD_VERSION = AD_NEEDED. Gegenprobe APD-142/S-2: PRUEF_GEGENPROBE=version:fassung.
  const swCode = sw.replace(/^\s*\/\/.*$/gm, ''), swFassungen = [...swCode.matchAll(/const AD_FASSUNG = '([^']*)';/g)].map(m => m[1]), sollF = `../AppDesign/fassung/${needed}/`;
  if (swFassungen.length !== 1 || swFassungen[0] !== sollF) E(`APD-142/S-1 sw.js: AD_FASSUNG ${swFassungen.length ? swFassungen.map(f => `‚${f}‘`).join(', ') : 'fehlt'} statt genau einmal ‚${sollF}‘ (Designmodell 11)`);
  if (!/^importScripts\(AD_FASSUNG \+ 'serviceworker\.js'\);$/m.test(swCode)) E("APD-142/S-1 sw.js bindet serviceworker.js nicht mit importScripts(AD_FASSUNG + 'serviceworker.js') ein (AD-Bean serviceworker, Designmodell 11)");
  if (!/\bAD\.createServiceWorker\(\{[^}]*\bfassung: AD_FASSUNG\b/.test(swCode)) E('APD-142/S-1 sw.js legt die AD-Bean serviceworker nicht mit fassung: AD_FASSUNG an (AD.createServiceWorker({ cache, fassung: AD_FASSUNG, files }))');
  if (/\b(?:ui\.js|design\.css)\b/.test(swCode)) E('APD-142/S-1 sw.js nennt ui.js bzw. design.css – beide nimmt serviceworker.js derselben Fassung in den Speicher (Designmodell 11)');
  if (needed) {
    const swAd = (() => { try { return readFileSync(new URL(`fassung/${needed}/serviceworker.js`, ad), 'utf8'); } catch { return null; } })();
    const swVer = swAd?.match(/const AD_VERSION = '([\d.]+)'/)?.[1];
    if (swAd === null) E(`APD-142/S-1 AppDesign/fassung/${needed}/serviceworker.js fehlt`);
    else if (swVer !== needed) E(`APD-142/S-1 fassung/${needed}/serviceworker.js nennt AD_VERSION ${swVer || '–'} statt ${needed}`);
  }
  if (/AppDesign\/v\d+\//.test(html.replace(/<!--[\s\S]*?-->/g, '').replace(/^\s*\/\/.*$/gm, '')) || /AppDesign\/v\d+\//.test(sw.replace(/^\s*\/\/.*$/gm, '')))
    E('index.html bzw. sw.js lädt noch aus einem Arbeitsstand vN/ – die App lädt nur ihre Fassung (APD-5/D-2)');
  const fdir = new URL(`fassung/${needed}/`, ad);
  if (needed && !existsSync(fdir)) E(`AppDesign/fassung/${needed}/ fehlt`);
  else if (needed) {
    const ui = readFileSync(new URL('ui.js', fdir), 'utf8'), css = readFileSync(new URL('design.css', fdir), 'utf8');
    const adJs = ui.match(/const AD_VERSION = '([\d.]+)'/)?.[1], adCss = css.match(/--ad-version:\s*"([\d.]+)"/)?.[1];
    if (adJs !== needed || adCss !== needed) E(`App braucht AppDesign ${needed}, die Fassung nennt ${adJs || '–'} (ui.js) bzw. ${adCss || '–'} (design.css)`);
  }
  if (app && !sw.includes(`-${app}'`)) E(`Cache-Name in sw.js passt nicht zur App-Version ${app}`);
  errors.push(...checkFassungen(ad));
  // APD-142 (seit 5.4.0): die AD-Bean application steht direkt nach AD_NEEDED – nur Kommentare dazwischen (ganz oben im Skript, Designmodell 11)
  const nach = html.split(/^const AD_NEEDED = '[\d.]+';[^\n]*\n/m)[1] ?? '';
  const anlegen = nach.match(/^(?:\s*\/\/[^\n]*\n|\s*\n)*\s*const (\w+) = AD\.createApplication\(\{\s*name:\s*(?:'([^']*)'|(\w+))/);
  if (!anlegen) E('APD-142 index.html legt die AD-Bean application nicht direkt nach AD_NEEDED an (const … = AD.createApplication({ name: … }), ganz oben im Skript – Designmodell 11)');
  const appName = anlegen?.[2] ?? html.match(new RegExp(`const ${anlegen?.[3] || 'APP_NAME'} = '([^']*)'`))?.[1], beanName = anlegen?.[1] || 'application';
  if (browser && needed && existsSync(fdir)) {
    let ui = readFileSync(new URL('ui.js', fdir), 'utf8');
    const css = readFileSync(new URL('design.css', fdir), 'utf8');
    // Gegenprobe APD-142/G-1: eine Stelle, die nicht genau einmal vorkommt, ist ein Fehler (die Gegenprobe wäre sonst wertlos)
    for (const [alt, neu] of gp?.ersetze || []) {
      const n = ui.split(alt).length - 1;
      if (n !== 1) E(`Gegenprobe ${gpName}: Stelle ‚${alt.trim().slice(0, 60)}‘ steht ${n}-mal in ui.js der Fassung`); else ui = ui.replace(alt, () => neu);
    }
    const uiAlt = ui.replace(/const AD_VERSION = '[\d.]+';/, "const AD_VERSION = '0.0.0';"), cssAlt = css.replace(/--ad-version:\s*"[\d.]+"/, '--ad-version: "0.0.0"');
    const SCHLIESSEN = 'Bitte die App ganz schließen (vom unteren Rand nach oben wischen und wegschieben) und nach ein paar Minuten neu öffnen.';
    const soll = geladen => `⚠️ ${appName} ${app} braucht AppDesign ${needed}, geladen ist ${geladen}.<br><br>${SCHLIESSEN}`;
    const hinweis = p => p.evaluate(() => { const m = document.querySelector('#msg[open]'); return m ? { titel: m.querySelector('#msgTitel')?.textContent || '', text: m.querySelector('#msgText')?.innerHTML || '' } : null; });
    // Seite mit untergeschobener ui.js bzw. design.css (und auf Wunsch einem Fehler im Skript der App gleich nach dem Anlegen der Bean)
    const seite = async (ansicht, { js = ui, style = css, fehler = false } = {}) => {
      const p = await browser.newPage({ ...ANSICHTEN[ansicht] });
      p.fehler = []; p.on('pageerror', e => p.fehler.push(e.message));
      await p.route(/AppDesign\/fassung\/[\d.]+\/ui\.js/, r => r.fulfill({ contentType: 'text/javascript', body: js }));
      await p.route(/AppDesign\/fassung\/[\d.]+\/design\.css/, r => r.fulfill({ contentType: 'text/css', body: style }));
      if (fehler) await p.route(u => /\/index\.html$/.test(u.pathname), r => r.fulfill({ contentType: 'text/html; charset=utf-8',
        body: html.replace(/(AD\.createApplication\([^\n]*\n)/, "$1throw new Error('Prüfung APD-142/A-4: Fehler später im Skript');\n") }));
      await p.goto(new URL('index.html', appDir).href);
      await p.waitForFunction(() => document.querySelector('#msg[open]'), null, { timeout: 2000 }).catch(() => {});
      await p.waitForTimeout(200);
      return p;
    };
    // Ältere ui.js simulieren: beim Start muss der Hinweis erscheinen. Seit 5.0.0 (APD-145) mit der Version 0.0.0 statt ohne AD_VERSION – im
    // Namensraum AD fiele ohne die Bindung AD.AD_VERSION selbst aus (Fehler beim Lesen statt ‚älter‘).
    // APD-142/A-2 (seit 5.4.0): iPad quer und iPhone hoch, Titel und Text wörtlich, application.outdated wahr, loaded { script: 0.0.0, style: Fassung }
    for (const ansicht of ['iPad quer', 'iPhone hoch']) {
      const p = await seite(ansicht, { js: uiAlt });
      const h = await hinweis(p);
      if (!h) E(`APD-142/A-2 ${ansicht}: kein Hinweis beim Start, obwohl eine ältere AppDesign-Fassung geladen ist`);
      else {
        if (h.titel !== 'Neue Version wird geladen') E(`APD-142/A-2 ${ansicht}: Titel des Hinweises ‚${h.titel}‘ statt ‚Neue Version wird geladen‘`);
        if (h.text !== soll(`0.0.0 / ${needed}`)) E(`APD-142/A-2 ${ansicht}: Text des Hinweises ‚${h.text}‘ statt ‚${soll(`0.0.0 / ${needed}`)}‘`);
      }
      const b = await p.evaluate(n => { try { const a = eval(n); return { outdated: a.outdated, loaded: a.loaded }; } catch (e) { return { fehler: e.message }; } }, beanName);
      if (b.outdated !== true || JSON.stringify(b.loaded) !== JSON.stringify({ script: '0.0.0', style: needed })) E(`APD-142/A-2 ${ansicht}: ${beanName}.outdated bzw. .loaded ${JSON.stringify(b)} statt true bzw. { script: '0.0.0', style: '${needed}' }`);
      await p.close();
    }
    // APD-142/A-3 (seit 5.4.0): nur design.css anders – der Hinweis nennt beide Fassungen
    { const p = await seite('iPad quer', { style: cssAlt }), h = await hinweis(p);
      if (h?.text !== soll(`${needed} / 0.0.0`)) E(`APD-142/A-3 nur design.css anders: Hinweis ‚${h?.text ?? 'keiner'}‘ statt ‚${soll(`${needed} / 0.0.0`)}‘`);
      await p.close(); }
    // APD-142/A-4 (seit 5.4.0): ältere ui.js und ein Fehler im Skript der App gleich nach dem Anlegen der Bean – der Hinweis erscheint trotzdem
    { const p = await seite('iPad quer', { js: uiAlt, fehler: true }), h = await hinweis(p);
      if (h?.text !== soll(`0.0.0 / ${needed}`)) E(`APD-142/A-4 Fehler später im Skript: Hinweis ‚${h?.text ?? 'keiner'}‘ statt ‚${soll(`0.0.0 / ${needed}`)}‘`);
      if (!p.fehler.some(f => f.includes('APD-142/A-4'))) E('APD-142/A-4 der eingeschleuste Fehler im Skript der App trat nicht auf – der Fall prüft nichts');
      await p.close(); }
    // Frische Seite (WebKit nähme sonst die untergeschobene alte ui.js aus dem Zwischenspeicher). APD-5/D-3: ein geänderter
    // Arbeitsstand vN/ (andere Schaltfläche, Skriptfehler) darf die App nicht erreichen – sie ruft vN/ gar nicht ab.
    const q = await browser.newPage(), v4 = [], fehler = [];
    q.on('pageerror', e => fehler.push(e.message));
    await q.route(/AppDesign\/v\d+\//, async r => { v4.push(r.request().url()); await r.fulfill({ contentType: r.request().url().endsWith('.css') ? 'text/css' : 'text/javascript',
      body: r.request().url().endsWith('.css') ? 'button{background:red!important}' : 'throw new Error("v4 geladen")' }); });
    await q.goto(new URL('index.html', appDir).href); await q.waitForTimeout(400);
    if (await q.evaluate(() => /AppDesign/.test(document.querySelector('#msg[open]')?.textContent || ''))) E('Hinweis erscheint, obwohl die passende Fassung geladen ist');
    const geladen = await q.evaluate(() => typeof AD.AD_VERSION === 'string' ? AD.AD_VERSION : '');
    if (geladen !== needed) E(`geladen ist AppDesign ${geladen || '–'} statt der Fassung ${needed}`);
    // APD-142/A-1 (seit 5.4.0): passende Fassung – application.outdated falsch, loaded = Fassung
    const a1 = await q.evaluate(n => { try { const a = eval(n); return { outdated: a.outdated, loaded: a.loaded }; } catch (e) { return { fehler: e.message }; } }, beanName);
    if (a1.outdated !== false || JSON.stringify(a1.loaded) !== JSON.stringify({ script: needed, style: needed })) E(`APD-142/A-1 passende Fassung: ${beanName}.outdated bzw. .loaded ${JSON.stringify(a1)} statt false bzw. { script: '${needed}', style: '${needed}' }`);
    if (v4.length) E(`die App ruft den Arbeitsstand vN/ ab (${v4.map(u => u.split('/AppDesign/')[1]).join(', ')}) – eine neue AppDesign-Version würde sie ändern (APD-5/D-3)`);
    if (fehler.length) E(`Skriptfehler beim Start: ${fehler.join('; ')}`);
    await q.close();
  }
  return errors;
}
