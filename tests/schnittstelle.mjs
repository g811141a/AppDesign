// AppDesign · tests/schnittstelle.mjs – R-1.14 Schnittstelle von ui.js (APD-135/B-4.1, seit 4.64.0; Namensraum AD seit 5.0.0, APD-145).
// checkSchnittstelle(appDir, { browser, … }) liefert Fehlertexte (Testfall-Liste APD-145/T-1 bis APD-145/T-7, notes/APD-149 0008 Testfall-Listen v5.md 2.3):
//   APD-145/T-1 ui.js stellt global nur AD bereit – die globalen Namen vor und nach dem Laden von ui.js (Eigenschaften von window und globale
//       Bindungen const/let/class), im Browser (ohne browser: nur der Teil ohne Browser)
//   APD-145/T-2 AD hat genau die Namen aus schnittstelle.json (Teile app und pruefungen), nicht mehr und nicht weniger; jeder Name steht in ui.js
//   APD-145/T-3 die App (index.html mit Skripten und on…-Attributen, sw.js) nutzt nur AD.<Name aus app>: kein Name von ui.js ohne AD., kein Name aus
//       pruefungen, keine Deklaration AD; seit 5.5.0 (APD-142/S-7) nutzt sw.js nur AD.createServiceWorker (serviceworker.js derselben Fassung, SW_NAMEN)
//   APD-145/T-4 ebenso die Vorlage derselben Fassung (template/index.html, Prüfseite) und der Bean-Katalog (catalog/index.html und catalog/*.js)
//   APD-145/T-5 die Prüfdateien (App und AppDesign) nutzen nur AD.<Name> aus app und pruefungen
//   APD-145/T-6 alle Namen der Liste englisch: kein Umlaut, kein ß, kein Wort der Sperrliste deutscher Namen (checkBeans, doku.mjs) – auch als Teil
//       (camelCase, _) eines Namens
//   APD-145/T-7 kein alter Name (ALTE_NAMEN) in ui.js, App, Vorlage, Katalog, Prüfungen und Richtlinien – im Code als Name (AD.<alt> oder ohne
//       eigene Deklaration), unverwechselbare alte Namen (camelCase, _ oder ae/oe/ue) auch in Kommentaren; in den Richtlinien als Name im Code
//       (zwischen Backticks). Ausgenommen: Versionsgeschichten, CHANGELOG.md, die festen Fassungen, v4/, der Ordner ‚notes‘ und ZUORDNUNG
//   APD-142/Q-11 (seit 5.6.0, R-1.13, AD-Bean searchfield) App und Vorlage bauen keine eigene Suchzeile: kein input type="search", keine Klassen der Suchzeile bis
//       5.5.0 (.searchbox, .nb2, .navgrp, .smeta, .scount, .sclear, .sclose, .side-search, mark.cur), kein eigenes CSS für mark (steht in design.css); wer
//       markWords bzw. searchWords nutzt, nutzt AD.createSearchfield
//   APD-142/T-9 (seit 5.10.0, R-1.13, AD-Bean scrollanchor) App und Vorlage halten die Lage der Liste nur über die Bean: kein Name des alten Blocks des
//       Reiselogbuchs bis 3.66.0 (keepSideScroll, sideHold, sideTop, sideKept, sideFollow, sideTurning, sideRestore … – SCROLLANCHOR_ALT) im Code, kein
//       ResizeObserver auf #side, wer eine Liste .side-list baut, nutzt AD.createScrollanchor
//   APD-142/T-11 (seit 5.10.0, Designmodell 13, W-3) eine Erkennung des Drehens: die Grenze 150 px (Math.abs(innerHeight - …) > 150) steht genau einmal
//       in ui.js (keepTurnedFrom) und nie in App und Vorlage; der Abschnitt der AD-Bean scrollanchor nutzt keepTurning() und hat keine eigene Grenze bzw. Zeit
//   APD-142/T-36 (seit 5.11.0, R-1.13, AD-Beans storage und backup) App und Vorlage speichern und sichern nur über die Beans: kein localStorage, readBackup,
//       importFile, SYNC_STAMPS im Code (backupNurBean); ui.js liest kein globales db und ruft kein globales save() mehr (keinGlobalesDb, APD-142/W-21)
//   APD-135/T-14 (seit 5.12.1, Nachtrag des Nutzers 17.12.2026, notes/0043 Vorschlag 2 Prüfung alte CSS-Klassen.md) keine alte CSS-Klasse der AD-Beans highlight,
//       longpress und liveregion bis 5.11.0 (ALTE_KLASSEN: .beruehrt, .beruehrt-aus, .tippziel, .hebt, .schwebt, .ansage) in ui.js, design.css, App, Vorlage,
//       Katalog und Prüfdateien – in Selektoren (CSS, Zeichenketten im Code), class-Attributen und classList; Kommentare ausgenommen (alteKlassen)
//   APD-135/T-44 (seit 5.13.0, APD-135 Schritt 4, Wortlaut notes/APD-135 0045 Schritt 4 Wortlaut Beans.md) in schnittstelle.json stehen AD.appearance und
//       AD.segmentedcontrol, die abgelösten Namen (appearanceMenuItem, applyTheme, capHtml, scrollRowHtml, mountCap – BEAN_UMBAU) sind weg; wer einen davon nutzt,
//       bekommt den Hinweis auf die AD-Bean
//   APD-135/T-45 (seit 5.13.0) ALTE_KLASSEN mit den alten Klassen der AD-Beans appearance und segmentedcontrol (ohne-glas, .cap, .weiter, .pf) und kein
//       data-theme mehr in ui.js, design.css, App, Vorlage, Katalog und Prüfdateien – Selektoren, setAttribute, getAttribute, dataset.theme; Kommentare
//       ausgenommen (keinDataTheme)
//   APD-149/S-51 (seit 5.18.0, AD-Bean navigationbar) keine eigenen Kopfzeilen mehr: die Klassen nb, nb1, nb-title, pnav und pnav-title (ALTE_KLASSEN), die Höhen
//       --bar-h und --pnav-h (keineLeistenhoehe) und der Name updateBar (BEAN_UMBAU) sind weg
//   APD-149/S-66 (seit 5.18.0, AD-Bean splitview) App, Vorlage, Katalog und ui.js ohne eigene Merker der Spalten (columnsOnlyBean), ohne navRegister, navPush, navPop
//       und navSidebar (BEAN_UMBAU) und ohne .side-shade (ALTE_KLASSEN)
//   APD-136/Y-45 (seit 5.20.0, APD-136 Paket 4) die abgelösten Namen backupTileHtml, isOffline, largeContent, netState, setNet und showNetToast sind weg – in
//       schnittstelle.json und am Ende von ui.js (ohnePaket4Namen)
//   APD-136/Y-1, Y-2 (Testfall-Liste notes/APD-136 0060 Testfall-Liste.md, R-1.13, AD-Beans commands und presentation) Vorlage und Bean-Katalog zeigen Menüs, Fenster,
//       Sprechblasen und Meldungen nur über die Beans: keine alten Wege (OLD_WAYS: openMenu, openDialog, confirmPop, choosePop, inform, dlgDirty) und kein
//       sourceItem der Bean sourcehighlight im Code, die Vorlage auch kein sourcehighlight und kein dlg; Ausnahmen je Datei in OLD_WAYS_SHOWN. Der Katalog baut
//       seine Liste mit AD.createScrollanchor (APD-142/T-9)
//   APD-136/Y-16 (seit 5.18.0) die alten Wege gibt es auch in ui.js und schnittstelle.json nicht mehr (noOldWays, BEAN_UMBAU); Gegenprobe oldWayBack
//   APD-136/Y-29 (seit 5.18.0, APD-136 Paket 2, AD-Bean field) die abgelösten Namen FX_SVG, autoGrow, focusFirstInvalid und setFieldError stehen in keiner Schnittstelle, App,
//       Vorlage, Prüfdatei und Katalogdatei mehr (BEAN_UMBAU), ebenso die Klassen .fclear, .rueck und .mitx (ALTE_KLASSEN); Gegenprobe oldField
//   APD-136/Y-39 (seit 5.20.0, APD-136 Paket 3, AD-Bean scrollview) scrollView, openAt, keepPlace, fabTop und fabEnd stehen in keiner Schnittstelle, App, Vorlage, Prüfdatei
//       und Katalogdatei mehr (BEAN_UMBAU); App, Vorlage und Katalog haben kein eigenes Markup der Kapsel (capsuleOnlyBean); die Klassen .fab, .schnell, .griff
//       und .blase heißen .ad-scrollview-… (ALTE_KLASSEN); Gegenprobe oldCapsule
//   APD-186/T-1 (seit 5.21.0, R-3.2) Schattenwerte stehen nur in design.css bei --shadow-…: überall sonst (design.css, App, Vorlage, Katalog) nur var(--shadow-…), none, ein
//       Rahmen nach innen (inset) oder das Loch im Grau (200vmax); --float, --table-shadow, --glow-accent und --glow-danger gibt es nicht mehr (shadowValues); Gegenprobe ownShadow
//   APD-200/T-5 (seit 5.26.0, R-1.8) jedes Symbol, das App, Vorlage oder Katalog mit icon: '…' nennt, steht in ICONS von ui.js (knownIcons); Gegenprobe unknownIcon
// Gegenproben (PRUEF_GEGENPROBE=schnittstelle:<fall>, lauf.mjs --gegenprobe schnittstelle): global (window.setHtml bleibt global, APD-145/T-1),
// fehlt (setHtml fehlt in AD, APD-145/T-2), ohneAD (ein Aufruf setHtml( ohne AD. in der App, APD-145/T-3), englisch (ein deutscher Name in der Liste,
// APD-145/T-6), markCss (seit 5.6.0: mark { … } im Stil der App, APD-142/Q-11), scrollanchor (seit 5.10.0: eine Zeile des alten Blocks – sideTurning – in der
// App, APD-142/T-9), drehen (seit 5.10.0: eine zweite 150-px-Grenze im Abschnitt der Bean scrollanchor, APD-142/T-11), backup (seit 5.11.0: eine Zeile
// des alten Blocks – SYNC_STAMPS – in der App, APD-142/T-36), globaldb (seit 5.11.0: ui.js liest db.settings, APD-142/T-36), alteKlasse (seit 5.12.1: eine Regel
// .tippziel im Stil der App, APD-135/T-14), dataTheme (seit 5.13.0: eine Regel :root[data-theme="dark"] im Stil der App, APD-135/T-45),
// oldWayTemplate und oldWayCatalog (APD-136/Y-9: ein alter Weg in der Vorlage bzw. in einer Katalogdatei).
// Dazu wie bisher (APD-135/E-1): eine Kopie der Vorlage mit einem inneren Namen von ui.js muss rot werden – sonst meldet die Prüfung sich selbst (bis 5.12.1
// setAppearance, seit 5.13.0 pageStorage – setAppearance gibt es in der AD-Bean appearance nicht mehr).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { woerter, deklarationen } from './schnittstelle-zerleger.mjs';
import { SPERRLISTE } from './doku.mjs';
import { arbeitsOrdner, releaseName } from './version.mjs';

const hier = path.dirname(fileURLToPath(import.meta.url));
// in der festen Fassung liegt ui.js neben tests/, im Arbeitsstand AppDesign/tests unter vN/ (seit 5.0.0 v5/)
const inFassung = fs.existsSync(path.join(hier, '..', 'ui.js'));
const basis = inFassung ? path.join(hier, '..') : path.join(hier, '..', arbeitsOrdner(pathToFileURL(path.join(hier, '..') + '/')));
const VORLAGE = path.join(hier, '..', inFassung ? releaseName('template/index.html') : 'template/index.html');

// Namen alt → neu (APD-145/J-4, notes/APD-145 0011 Namen.md): die deutschen Namen der Schnittstelle bis 4.71.1, dazu die Bean-Exemplare ohne ad
// (R-1.14 ‚Bean-Exemplare wie AD.alert‘) und rand12 (seit 5.0.0 im Teil pruefungen)
// seit 5.15.0 (APD-178, APD-149/T-16): die Ziele von darstellungMenuItem und wischHtml sind die AD-Beans appearance (menuItem) bzw. segmentedcontrol (html mit
// row) – bis 5.14.0 standen hier die Namen bis 5.12.x (appearanceMenuItem, scrollRowHtml)
export const ALTE_NAMEN = {
  ansagen: 'announce', aufzaehlung: 'listHtml', darstellungMenuItem: 'appearance.menuItem', ersterFehler: 'field.focusFirstInvalid', feldFehler: 'field.setError',
  fokus: 'focus', glasAusBackup: 'glassFromBackup', halten: 'longPress', inhaltSchmal: 'compactWidth (bis 5.23.0, seit 5.24.0 entfallen)', leerHtml: 'contentUnavailableHtml',
  leerSuche: 'searchUnavailableHtml', messungMenuItems: 'measureMenuItems', navAnmelden: 'navRegister', navSeite: 'navSidebar', navVor: 'navPush',
  navZurueck: 'navPop', onNeuerTag: 'onDayChange', rolle: 'scrollview', rollen: 'scrollBy', sucheAnmelden: 'searchRegister',
  sucheBeendenHtml: 'searchCancelHtml', suchenMenuItems: 'searchMenuItems', wischHtml: 'segmentedcontrol.html mit row',
  MESS_MAX_MS: 'MEASURE_MAX_MS', beruehrt: 'touchedAt', gemeldet: 'viewportResized', gerollt: 'scrolled', gross: 'largecontentviewer.current', leer: 'blank',
  mess: 'measurement', messAus: 'measureOff', messFrei: 'measureAllowed', messStart: 'measureStart', messZeile: 'measureLine', navKandidat: 'navCandidate',
  platz: 'reserveSpace', schnell: 'fastScroll', tipp: 'tap', adAlert: 'alert', adSourcehighlight: 'sourcehighlight', rand12: 'popoverMargins',
};
// unverwechselbar: kommt so in deutschem Text nicht vor (camelCase, _, ae/oe/ue für Umlaute) – wird auch in Kommentaren gesucht
// (ohne beruehrt: so heißt auch die Farbe --beruehrt in design.css)
const UNVERWECHSELBAR = Object.keys(ALTE_NAMEN).filter(n => /[A-Z_\d]|ae|oe|ue/.test(n) && n !== 'beruehrt');
// Sperrliste deutscher Namen: die von checkBeans (R-1.13) und die Wörter der alten Namen
const SPERR = new Set([...SPERRLISTE, 'ansagen', 'aufzaehlung', 'darstellung', 'erster', 'fehler', 'feld', 'fokus', 'glas', 'inhalt', 'schmal', 'leer',
  'suche', 'messung', 'anmelden', 'seite', 'zurueck', 'neuer', 'rolle', 'rollen', 'beenden', 'suchen', 'wisch', 'beruehrt', 'gemeldet', 'gerollt',
  'gross', 'kandidat', 'platz', 'schnell', 'tipp', 'zeile']);

// Gegenproben (APD-145/T-1 bis APD-145/T-3, APD-145/T-6): Fall → Meldung, die rot werden muss
export const GEGENPROBEN_SCHNITTSTELLE = {
  global: { zeichen: /R-1\.14 APD-145\/T-1 .*setHtml/, was: 'window.setHtml bleibt global (APD-145/T-1)' },
  fehlt: { zeichen: /R-1\.14 APD-145\/T-2 .*fehlt in AD: setHtml/, was: 'setHtml fehlt in AD (APD-145/T-2)' },
  ohneAD: { zeichen: /R-1\.14 APD-145\/T-3 index\.html .*‚setHtml‘ ohne AD\./, was: 'ein Aufruf setHtml( ohne AD. in der App (APD-145/T-3)' },
  englisch: { zeichen: /R-1\.14 APD-145\/T-6 .*textSchnell/, was: 'ein deutscher Name in schnittstelle.json (APD-145/T-6)' },
  markCss: { zeichen: /R-1\.13 APD-142\/Q-11 index\.html: eigenes CSS für mark/, was: 'eigenes mark-CSS in der App (APD-142/Q-11)' },   // seit 5.6.0
  scrollanchor: { zeichen: /R-1\.13 APD-142\/T-9 index\.html: .*sideTurning/, was: 'eine Zeile des alten Blocks (sideTurning) in der App (APD-142/T-9)' },   // seit 5.10.0
  drehen: { zeichen: /R-1\.13 APD-142\/T-11 ui\.js: .*150/, was: 'eine zweite 150-px-Grenze in der AD-Bean scrollanchor (APD-142/T-11)' },   // seit 5.10.0
  backup: { zeichen: /R-1\.13 APD-142\/T-36 index\.html: .*SYNC_STAMPS/, was: 'eine Zeile des alten Blocks (SYNC_STAMPS) in der App (APD-142/T-36)' },   // seit 5.11.0
  globaldb: { zeichen: /R-1\.13 APD-142\/T-36 ui\.js: .*db/, was: 'ui.js liest das globale db der App (APD-142/T-36)' },   // seit 5.11.0
  alteKlasse: { zeichen: /R-1\.14 APD-135\/T-14 index\.html Z\. \d+: alte Klasse \.tippziel/, was: 'eine Regel .tippziel im Stil der App (APD-135/T-14)' },   // seit 5.12.1
  oldField: { zeichen: /R-1\.14 APD-136\/Y-29 index\.html Z\. \d+: AD\.setFieldError gibt es seit 5\.18\.0 nicht mehr/, was: 'ein Aufruf AD.setFieldError in der App (APD-136/Y-29)' },   // seit 5.18.0
  oldCapsule: { zeichen: /R-1\.13 APD-136\/Y-39 index\.html: id="toTop"/, was: 'das Markup der Kapsel in der App (APD-136/Y-39)' },   // seit 5.20.0
  dataTheme: { zeichen: /R-1\.14 APD-135\/T-45 index\.html Z\. \d+: data-theme/, was: 'eine Regel :root[data-theme="dark"] im Stil der App (APD-135/T-45)' },   // seit 5.13.0
  ownShadow: { zeichen: /R-3\.2 APD-186\/T-1 index\.html Z\. \d+: eigener Schatten/, was: 'ein eigener Schattenwert im Stil der App (APD-186/T-1)' },   // seit 5.21.0
  unknownIcon: { zeichen: /R-1\.8 APD-200\/T-5 catalog\/longpress\.js Z\. \d+: Symbol ‚gibt-es-nicht‘/, was: 'ein unbekanntes Symbol in einer Katalogdatei (APD-200/T-5)' },   // seit 5.26.0
  // APD-136/Y-9: ein alter Weg kommt in die Vorlage bzw. in eine Katalogdatei zurück
  oldWayTemplate: { zeichen: /R-1\.13 APD-136\/Y-1 template\/index\.html Z\. \d+: .*openMenu/, was: 'ein Aufruf AD.openMenu in der Vorlage (APD-136/Y-1)' },
  oldWayBack: { zeichen: /R-1\.13 APD-136\/Y-16 ui\.js: ‚openMenu‘/, was: 'openMenu kommt in ui.js zurück (APD-136/Y-16)' },   // seit 5.18.0
  oldWayCatalog: { zeichen: /R-1\.13 APD-136\/Y-2 catalog\/longpress\.js Z\. \d+: .*confirmPop/, was: 'ein Aufruf AD.confirmPop in einer Katalogdatei (APD-136/Y-2)' },
};
const gpFall = () => (process.env.PRUEF_GEGENPROBE || '').match(/^schnittstelle:(\w+)$/)?.[1] || '';
// Namen, die sw.js der App von AD nutzen darf (seit 5.5.0, APD-142/S-7): nur Anlegen der AD-Bean serviceworker
export const SW_NAMEN = new Set(['createServiceWorker']);
// Stelle der Gegenprobe ‚fehlt‘ in ui.js (genau einmal im Arbeitsstand, doku.mjs – checkGegenproben)
export const INTERFACE_MISSING_LINE = '  get setHtml() { return setHtml; }, set setHtml(v) { setHtml = v; },\n';

// Namen, die eine Datei selbst vergibt (Deklarationen, Parameter, Importe) – ein solcher Name ist kein Name von ui.js
export function lokaleNamen(s) {
  const lokal = new Set([...s.matchAll(/\b(?:const|let|var|function|class)\s+([A-Za-z_$][\w$]*)/g)].map(m => m[1]));
  for (const m of s.matchAll(/\b(?:const|let|var)\s*[{[]([^}\]]*)[}\]]/g)) for (const t of m[1].split(',')) { const k = t.split(':').pop().split('=')[0].trim(); if (k) lokal.add(k); }
  for (const m of s.matchAll(/\(([^()]*)\)\s*=>|function\s*[\w$]*\s*\(([^()]*)\)|([A-Za-z_$][\w$]*)\s*=>/g))
    for (const t of (m[1] || m[2] || m[3] || '').split(',')) { const k = t.replace(/[{}[\]]/g, '').split(/[=:]/).pop().trim(); const k0 = t.replace(/[{}[\]]/g, '').split('=')[0].trim();
      for (const x of [k, k0]) if (/^[A-Za-z_$][\w$]*$/.test(x)) lokal.add(x); }
  // seit 5.0.0: Importe (import { a, b as c } from …, import x from …) und catch (e)
  for (const m of s.matchAll(/\bimport\s*(?:([A-Za-z_$][\w$]*)\s*,?\s*)?(?:\{([^}]*)\})?\s*from\b/g)) {
    if (m[1]) lokal.add(m[1]);
    for (const t of (m[2] || '').split(',')) { const k = t.split(/\s+as\s+/).pop().trim(); if (k) lokal.add(k); }
  }
  for (const m of s.matchAll(/\bcatch\s*\(\s*([A-Za-z_$][\w$]*)/g)) lokal.add(m[1]);
  // weitere Namen einer Deklaration: const a = 1, b = 2 (b)
  for (const m of s.matchAll(/,\s*([A-Za-z_$][\w$]*)\s*=(?![=>])/g)) lokal.add(m[1]);
  return lokal;
}

const lies = f => { try { return fs.readFileSync(f, 'utf8'); } catch { return ''; } };
// Skripte einer Seite mit ihrer Startzeile, dazu der Code in on…="…"-Attributen
function seitenCode(htmlSrc) {
  const teile = [];
  for (const m of htmlSrc.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g))
    teile.push({ code: m[1], start: htmlSrc.slice(0, m.index + m[0].indexOf('>') + 1).split('\n').length - 1 });
  const ohneSkripte = htmlSrc.replace(/<script[\s\S]*?<\/script>/g, s => s.replace(/[^\n]/g, ' '));
  for (const m of ohneSkripte.matchAll(/\son[a-z]+="([^"]*)"/g)) teile.push({ code: m[1], start: ohneSkripte.slice(0, m.index).split('\n').length - 1 });
  return teile;
}

// APD-142/Q-11 (seit 5.6.0): die Suchzeile nur über die AD-Bean searchfield – Meldungen ‚R-1.13 APD-142/Q-11 <name>: …‘
const ALTE_SUCHKLASSEN = ['searchbox', 'nb2', 'navgrp', 'smeta', 'scount', 'sclear', 'sclose', 'side-search'];
export function sucheNurBean(name, src) {
  const fehler = [], E = t => fehler.push(`R-1.13 APD-142/Q-11 ${name}: ${t}`);
  const code = src.replace(/<!--[\s\S]*?-->/g, '');
  const stil = [...code.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1].replace(/\/\*[\s\S]*?\*\//g, '')).join('\n');
  if (/<input\b[^>]*type=["']?search/i.test(code.replace(/<style[\s\S]*?<\/style>/g, ''))) E('eigenes Suchfeld (input type="search") – die Suchzeile kommt von AD.createSearchfield');
  for (const m of stil.matchAll(/([^{}]+)\{[^{}]*\}/g)) if (m[1].split(',').some(x => /(^|[\s>+~(])mark\b/.test(x.trim()))) E(`eigenes CSS für mark (‚${m[1].trim().slice(0, 40)}‘) – steht seit 5.6.0 in design.css`);
  const alt = ALTE_SUCHKLASSEN.filter(k => new RegExp(`\\.${k}\\b|class="[^"]*\\b${k}\\b`).test(code));
  if (/mark\.cur\b|classList\.(?:toggle|add|contains)\(['"]cur['"]/.test(code)) alt.push('mark.cur');
  if (alt.length) E(`Klassen der Suchzeile bis 5.5.0: ${alt.join(', ')} – heißen seit 5.6.0 .ad-searchfield… und gehören der Bean`);
  if (/\bAD\.(markWords|searchWords)\b/.test(code) && !/\bAD\.createSearchfield\(/.test(code)) E('markiert Treffer (AD.markWords bzw. AD.searchWords) ohne AD.createSearchfield');
  return fehler;
}

// APD-142/T-9 (seit 5.10.0): die Lage der Liste nur über die AD-Bean scrollanchor – Meldungen ‚R-1.13 APD-142/T-9 <name>: …‘; T-11: keine eigene Erkennung
// des Drehens (150-px-Grenze) in App bzw. Vorlage
export const SCROLLANCHOR_ALT = ['keepSideScroll', 'sideScroll', 'sideHold', 'sideTurn', 'sideTop', 'sideKept', 'sideFollow', 'sideTurning', 'sideTurnEnd',
  'sideMeldW', 'sideMeldH', 'SIDE_TURN_MS', 'sideRestore', 'sideMenuRow', 'sideRowInView', 'sideTopHold', 'sideTopNote', 'sideFollowInView'];
const DREH_GRENZE = /Math\.abs\(innerHeight\s*-\s*[\w.]+\)\s*>\s*150/g;
const ohneKommentare = src => src.replace(/<!--[\s\S]*?-->/g, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
export function scrollanchorNurBean(name, src) {
  const fehler = [], E = t => fehler.push(`R-1.13 ${t}`), code = ohneKommentare(src);
  const alt = SCROLLANCHOR_ALT.filter(n => new RegExp(`\\b${n}\\b`).test(code));
  if (alt.length) E(`APD-142/T-9 ${name}: Namen des alten Blocks der Liste: ${alt.join(', ')} – die Lage der Liste hält seit 5.10.0 die AD-Bean scrollanchor`);
  if (/\.observe\(\s*(?:side\b|[^)]*['"][^'"]*#side\b)/.test(code)) E(`APD-142/T-9 ${name}: ResizeObserver auf #side – das Zurückstellen nach dem Drehen macht die AD-Bean scrollanchor`);
  if (/class=["'][^"']*\bside-list\b/.test(code) && !/\bAD\.createScrollanchor\(/.test(code)) E(`APD-142/T-9 ${name}: baut eine Liste .side-list ohne AD.createScrollanchor`);
  const n = (code.match(DREH_GRENZE) || []).length;
  if (n) E(`APD-142/T-11 ${name}: eigene Erkennung des Drehens (${n}× Math.abs(innerHeight - …) > 150) – es gilt die eine Erkennung in ui.js (AD-Bean scrollanchor, turning)`);
  return fehler;
}
// APD-142/T-11 (seit 5.10.0): in ui.js genau eine 150-px-Grenze; der Abschnitt der AD-Bean scrollanchor nutzt keepTurning() ohne eigene Grenze bzw. Zeit
export function eineDrehErkennung(uiSrc) {
  const fehler = [], E = t => fehler.push(`R-1.13 APD-142/T-11 ui.js: ${t}`), code = ohneKommentare(uiSrc);
  const n = (code.match(DREH_GRENZE) || []).length;
  if (n !== 1) E(`die Grenze fürs Drehen (Math.abs(innerHeight - …) > 150) steht ${n}-mal statt einmal (keepTurnedFrom)`);
  if ((code.match(/\bKEEP_TURN_MS\s*=/g) || []).length !== 1) E('KEEP_TURN_MS ist nicht genau einmal festgelegt');
  const start = code.indexOf('function createScrollanchor('), teil = start >= 0 ? code.slice(start, code.indexOf('\n}\n', start) + 3) : '';
  if (!teil) E('createScrollanchor fehlt');
  else {
    if (!/\bkeepTurning\(\)/.test(teil)) E('die AD-Bean scrollanchor nutzt keepTurning() nicht');
    const eigen = [/\b150\b/, /\b600\b/, /\binnerHeight\b/, /\binnerWidth\b/, /performance\.now\(\)/].filter(re => re.test(teil)).map(re => re.source.replace(/\\b|\\/g, ''));
    if (eigen.length) E(`die AD-Bean scrollanchor hat eine eigene Erkennung des Drehens (${eigen.join(', ')}) – sie nutzt keepTurning() (Grenze 150 px)`);
  }
  return fehler;
}

// APD-136/Y-1, APD-136/Y-2 (notes/APD-136 0060 Testfall-Liste.md): Menüs, Fenster, Sprechblasen, Meldungen und Quellen nur über die AD-Beans commands und
// presentation – die Vorlage (Vorbild jeder neuen App) und der Bean-Katalog nutzen die alten Wege nicht mehr. Gesucht wird im Code (Kommentare und Zeichenketten
// wie der Verlauf einer Bean zählen nicht). Die Vorlage nennt auch sourcehighlight und dlg nicht: Quellen kennt der Stapel, das Fenster nennt sein Griff (el).
// Der Bean-Katalog führt sourcehighlight selbst vor – nur dort steht sourceItem; eine Ausnahme, die nichts mehr deckt, ist ein Fehler.
export const OLD_WAYS = ['openMenu', 'openDialog', 'confirmPop', 'choosePop', 'inform', 'dlgDirty'];
export const OLD_WAYS_TEMPLATE = [...OLD_WAYS, 'sourcehighlight', 'dlg'];
export const OLD_WAYS_SHOWN = { 'catalog/sourcehighlight.js': ['sourceItem'] };
// APD-136/Y-16 (seit 5.18.0): die alten Wege gibt es in ui.js nicht mehr – keiner der sechs Namen und keine Sonderfälle des Stapels dafür (ALTER_WEG, legacy).
// Kommentare zählen nicht (der Verlauf nennt die Namen)
export function noOldWays(uiSrc) {
  const code = ohneKommentare(uiSrc);
  return [...OLD_WAYS, 'ALTER_WEG', 'CHOSEN_FROM', 'legacy'].filter(n => new RegExp(`(?<![\\w$])${n}(?![\\w$])`).test(code))
    .map(n => `R-1.13 APD-136/Y-16 ui.js: ‚${n}‘ – die alten Wege sind seit 5.18.0 weg, Menüs, Fenster, Sprechblasen und Meldungen zeigt nur die AD-Bean presentation`);
}
export function onlyPresentation(name, parts, { names = OLD_WAYS, tc }) {
  const shown = OLD_WAYS_SHOWN[name] || [], used = new Set(), errors = [];
  for (const { code, start } of parts) {
    const found = woerter(code, { ad: true, schluessel: false }).filter(w => names.includes(w.name)).map(w => [w.name, w.zeile]);
    ohneKommentare(code.replace(/<!--|-->/g, '')).split('\n').forEach((line, i) => { if (/\.sourceItem\s*=(?!=)/.test(line)) found.push(['sourceItem', i + 1]); });
    for (const [n, line] of found) {
      if (shown.includes(n)) used.add(n);
      else errors.push(`R-1.13 ${tc} ${name} Z. ${start + line}: alter Weg ‚${n}‘ – Menüs, Fenster, Sprechblasen, Meldungen und ihre Quelle kommen von den AD-Beans commands und presentation`);
    }
  }
  for (const n of shown) if (!used.has(n)) errors.push(`R-1.13 ${tc} ${name}: Ausnahme ‚${n}‘ (OLD_WAYS_SHOWN) wird nicht mehr gebraucht`);
  return errors;
}

// APD-142/T-36 (seit 5.11.0): Speichern und Backup nur über die AD-Beans storage und backup – Meldungen ‚R-1.13 APD-142/T-36 <name>: …‘
export const SPEICHER_ALT = ['localStorage', 'readBackup', 'importFile', 'SYNC_STAMPS'];
export function backupNurBean(name, src) {
  const code = ohneKommentare(src), alt = SPEICHER_ALT.filter(n => new RegExp(`\\b${n}\\b`).test(code));
  return alt.length ? [`R-1.13 APD-142/T-36 ${name}: ${alt.join(', ')} – Speichern und Backup macht seit 5.11.0 die AD-Bean storage bzw. backup`] : [];
}
// APD-136/Y-45 (seit 5.20.0, APD-136 Paket 4): diese Namen gibt es nicht mehr – die Beans pathmonitor, largecontentviewer und backup ersetzen sie. Meldungen
// ‚R-1.14 APD-136/Y-45 <wo>: …‘ für schnittstelle.json und die Namen von AD in ui.js
export const PAKET4_ENTFALLEN = ['backupTileHtml', 'isOffline', 'largeContent', 'netState', 'setNet', 'showNetToast'];
export function ohnePaket4Namen(uiSrc, names) {
  const ends = new Set([...uiSrc.matchAll(/^  get (\w+)\(\) \{/gm)].map(m => m[1])), listed = new Set([...names.app, ...names.pruefungen]);
  return PAKET4_ENTFALLEN.flatMap(n => [listed.has(n) && `schnittstelle.json nennt ‚${n}‘`, ends.has(n) && `ui.js: AD.${n}`].filter(Boolean).map(w => `R-1.14 APD-136/Y-45 ${w} – entfallen seit 5.20.0`));
}
// APD-136/Y-39 (seit 5.20.0, APD-136 Paket 3): die Kapsel ‚Nach oben / Ans Ende‘ legt die AD-Bean scrollview an – kein eigenes Markup, kein eigener Code dafür
export function capsuleOnlyBean(name, src) {
  const old = [[/\bid=["']to(?:Top|End)["']/, 'id="toTop" bzw. id="toEnd"'], [/class=["'](?:fab|ad-scrollview-buttons)["']/, 'class der Kapsel'], [/getElementById\(["'](?:fab|toTop|toEnd)["']\)/, 'getElementById der Kapsel']];
  return old.filter(([re]) => re.test(src)).map(([, what]) => `R-1.13 APD-136/Y-39 ${name}: ${what} – die Kapsel ‚Nach oben / Ans Ende‘ legt seit 5.20.0 die AD-Bean scrollview an`);
}
// ui.js liest Darstellung und Glas aus AD.storage (APD-142/W-21): kein globales db (db.…) und kein Aufruf save() ohne Objekt davor
export function keinGlobalesDb(uiSrc) {
  const code = ohneKommentare(uiSrc).replace(/(['"`])(?:\\.|(?!\1)[^\\\n])*\1/g, "''"), f = [];
  if (/(?<![\w$.])db\s*\./.test(code)) f.push('liest das globale db der App (db.…) – Darstellung und Glas stehen seit 5.11.0 in AD.storage');
  if (/(?<![\w$.])save\(\s*\)(?!\s*\{)/.test(code)) f.push('ruft das globale save() der App – seit 5.11.0 AD.storage.save()');
  return f.map(t => `R-1.13 APD-142/T-36 ui.js: ${t}`);
}

// APD-149/S-82 (seit 5.19.0): Datumstexte nur aus der AD-Bean dateformatter, Zahlen- und Datumsfelder nur aus decimal und datepicker – kein zweistelliges Auffüllen
// (padStart(2 …) außerhalb der Bean und der Messung (ihr Dateiname folgt R-1.6) und keine der alten Funktionen des Reiselogbuchs
export const FORMAT_ALT = ['bindMoney', 'fitMoney', 'fitDate', 'dateBox', 'fullDate', 'shortDate', 'dayLabel', 'longDayLabel', 'nowStamp'];
export function formatNurBean(name, src) {
  const code = ohneKommentare(src).replace(/function createDateformatter\([\s\S]*?\n\}\n/, '').replace(/const messName = [\s\S]*?\.txt`;/, '').split('\n').filter(z => !/\bmeasurement\.an\b/.test(z)).join('\n');
  const alt = FORMAT_ALT.filter(n => new RegExp(`\\b${n}\\b`).test(code)), n = (code.match(/\.padStart\(\s*2\b/g) || []).length;
  return [...alt.length ? [`R-1.13 APD-149/S-82 ${name}: ${alt.join(', ')} – seit 5.19.0 die AD-Beans decimal, datepicker und dateformatter`] : [],
    ...n ? [`R-1.13 APD-149/S-82 ${name}: ${n}× padStart(2 …) – Datum und Uhrzeit schreibt seit 5.19.0 die AD-Bean dateformatter`] : []];
}

// APD-135/T-14 (seit 5.12.1): die deutschen CSS-Klassen der AD-Beans highlight, longpress und liveregion bis 5.11.0, alt → neu (APD-135/B-3.3 Schritt 3,
// notes/APD-135 0041 B-3.3 Schritt 3 Wortlaut Beans.md); .hoch und .weg (an .schwebt) sind zu allgemein und fehlen hier
export const ALTE_KLASSEN = { fab: 'ad-scrollview-buttons', schnell: 'ad-scrollview-fastscroll', griff: 'ad-scrollview-handle', blase: 'ad-scrollview-label',   // seit 5.20.0 (APD-136/Y-39)
  beruehrt: 'highlighted', 'beruehrt-aus': 'highlight-fade', tippziel: 'tap-target', hebt: 'lifted', schwebt: 'lift-layer', ansage: 'live-region',
  // seit 5.13.0 (APD-135/T-45, AD-Beans appearance und segmentedcontrol, APD-135 Schritt 4): nur die eindeutigen alten Namen – .scroll, .an, .l, .r, .fl, .fr stehen
  // auch anderswo
  'ohne-glas': 'ad-appearance-reduced-transparency', cap: 'ad-segmentedcontrol', weiter: 'ad-segmentedcontrol-row', pf: 'ad-segmentedcontrol-arrow',
  // seit 5.18.0 (APD-149/S-51, AD-Bean navigationbar): die eigenen Kopfzeilen für iPad (.nb) und iPhone (.pnav)
  nb: 'ad-navigationbar', nb1: 'ad-navigationbar', 'nb-title': 'ad-navigationbar-title', pnav: 'ad-navigationbar', 'pnav-title': 'ad-navigationbar-title',
  // seit 5.18.0 (APD-149/S-66, AD-Bean splitview): die Abdunkelung unter der darübergelegten Seitenleiste gibt es nicht mehr
  'side-shade': 'keine – die Seitenleiste steht am iPad neben dem Inhalt (AD-Bean splitview)',
  // seit 5.18.0 (APD-136/Y-29, AD-Bean field)
  fclear: 'ad-field-clear', mitx: 'ad-field-clearable', rueck: 'undo',
  // seit 5.19.0 (APD-149/S-82, AD-Beans decimal und datepicker)
  'zahl-schmal': 'ad-decimal-field', 'zahl-einheit': 'ad-decimal', datebox: 'ad-datepicker',
  // seit 5.21.0 (APD-136/Y-47): die inneren Klassen des Fensters am iPhone
  blatt: 'sheet-open', 'blatt-geist': 'sheet-ghost', 'blatt-schleier': 'sheet-scrim', 'blatt-zieht': 'sheet-dragging', 'blatt-faehrt': 'sheet-gliding' };   // .invalid (jetzt .ad-field-invalid) fehlt hier: das Wort steht auch in Adressen (example.invalid)
// seit wann die neue Klasse gilt und welcher Testfall sie verlangt (fehlt: 5.12.0, APD-135/T-14)
const ALTE_KLASSEN_SEIT = { fab: ['5.20.0', 'APD-136/Y-39'], schnell: ['5.20.0', 'APD-136/Y-39'], griff: ['5.20.0', 'APD-136/Y-39'], blase: ['5.20.0', 'APD-136/Y-39'],
  'ohne-glas': ['5.13.0', 'APD-135/T-45'], cap: ['5.13.0', 'APD-135/T-45'], weiter: ['5.13.0', 'APD-135/T-45'], pf: ['5.13.0', 'APD-135/T-45'],
  'zahl-schmal': ['5.19.0', 'APD-149/S-82'], 'zahl-einheit': ['5.19.0', 'APD-149/S-82'], datebox: ['5.19.0', 'APD-149/S-82'],
  ...Object.fromEntries(['nb', 'nb1', 'nb-title', 'pnav', 'pnav-title'].map(k => [k, ['5.18.0', 'APD-149/S-51']])),
  fclear: ['5.18.0', 'APD-136/Y-29'], mitx: ['5.18.0', 'APD-136/Y-29'], rueck: ['5.18.0', 'APD-136/Y-29'],
  ...Object.fromEntries(['blatt', 'blatt-geist', 'blatt-schleier', 'blatt-zieht', 'blatt-faehrt'].map(k => [k, ['5.21.0', 'APD-136/Y-47']])) };
// Meldungen ‚R-1.14 APD-135/T-14 <name> Z. <n>: alte Klasse .<alt> (Selektor, class, classList) – heißt seit 5.12.0 .<neu>‘. Gesucht wird ohne Kommentare (dort
// beschreiben die alten Namen den Wechsel): Selektor – .<alt> in CSS (Datei .css bzw. <style>), in einer Zeichenkette des Codes oder nicht hinter einem Namen
// (kein Zugriff obj.<alt>); class – class="…", className = '…'; classList – classList.add('<alt>') usw. Die Farbe --beruehrt ist keine Klasse.
export function alteKlassen(name, src, { css = /\.css$/.test(name) } = {}) {
  const fehler = [], leer = m => m.replace(/[^\n]/g, ' ');
  let code = src.replace(/<!--[\s\S]*?-->/g, leer).replace(/\/\*[\s\S]*?\*\//g, leer);
  if (!css) code = code.replace(/(^|[^:'"`\\])\/\/[^\n]*/g, (m, a) => a + leer(m.slice(a.length)));
  const stil = css ? [[0, code.length]] : [...code.matchAll(/<style[^>]*>[\s\S]*?<\/style>/g)].map(m => [m.index, m.index + m[0].length]);
  const drin = (bereiche, i) => bereiche.some(([a, b]) => i >= a && i < b);
  // seit 5.13.0: im Ausdruck ${…} einer Vorlage ist a.weiter eine Eigenschaft, kein Selektor (lauf-selbsttest.mjs)
  const inAusdruck = (z, i) => /[\w$)\]]/.test(z[i - 1] || '') && z.lastIndexOf('${', i) > z.lastIndexOf('}', i);
  let pos = 0;
  code.split('\n').forEach((z, i) => {
    const zeichenketten = [...z.matchAll(/(['"`])(?:\\.|(?!\1)[^\\\n])*\1/g)].map(m => [m.index, m.index + m[0].length]);
    for (const [alt, neu] of Object.entries(ALTE_KLASSEN)) {
      const k = alt.replace(/-/g, '\\-'), wie = new Set();
      for (const m of z.matchAll(new RegExp(`\\.${k}(?![\\w-])`, 'g')))
        if (!/[\w$)\]]/.test(z[m.index - 1] || '') || drin(zeichenketten, m.index) && !inAusdruck(z, m.index) || drin(stil, pos + m.index)) wie.add('Selektor');
      if (new RegExp(`\\bclass(?:Name)?\\s*[=:]\\s*\\\\?["'\`][^"'\`]*(?<![\\w-])${k}(?![\\w-])`).test(z)) wie.add('class');
      if (new RegExp(`\\bclassList\\.\\w+\\([^)]*["'\`]${k}["'\`]`).test(z)) wie.add('classList');
      const [seit, tc] = ALTE_KLASSEN_SEIT[alt] || ['5.12.0', 'APD-135/T-14'];
      if (wie.size) fehler.push(`R-1.14 ${tc} ${name} Z. ${i + 1}: alte Klasse .${alt} (${[...wie].join(', ')}) – heißt seit ${seit} .${neu}`);
    }
    pos += z.length + 1;
  });
  return fehler;
}

// APD-135/T-45 (seit 5.13.0): kein data-theme mehr – die Darstellung steht als Klasse ad-appearance-light bzw. ad-appearance-dark an <html> (AD-Bean appearance).
// Gesucht wird ohne Kommentare (dort beschreiben die alten Namen den Wechsel): data-theme als Selektor, in setAttribute/getAttribute/hasAttribute, dataset.theme.
// Meldungen ‚R-1.14 APD-135/T-45 <name> Z. <n>: data-theme …‘
export function keinDataTheme(name, src) {
  const leer = m => m.replace(/[^\n]/g, ' ');
  const code = src.replace(/<!--[\s\S]*?-->/g, leer).replace(/\/\*[\s\S]*?\*\//g, leer).replace(/(^|[^:'"`\\])\/\/[^\n]*/g, (m, a) => a + leer(m.slice(a.length)));
  const fehler = [];
  code.split('\n').forEach((z, i) => { if (/data-theme\b|\bdataset\.theme\b/.test(z))
    fehler.push(`R-1.14 APD-135/T-45 ${name} Z. ${i + 1}: data-theme (Selektor, setAttribute, getAttribute) – seit 5.13.0 Klasse ad-appearance-light bzw. ad-appearance-dark an <html> (AD-Bean appearance)`); });
  return fehler;
}
// APD-149/S-51 (seit 5.18.0): die Höhe der Kopfzeile steht nirgends mehr als Variable – --bar-h (iPad) und --pnav-h (iPhone) gibt es nicht mehr, die Kopfzeile ist
// die erste Zeile des Rahmens #app. Meldungen ‚R-1.14 APD-149/S-51 <name> Z. <n>: --bar-h …‘, gesucht ohne Kommentare
// APD-149/S-66 (seit 5.18.0): der Zustand der Spalten steht nur in der AD-Bean splitview – keine eigenen Merker und keine Anmeldung in App, Vorlage und Katalog
export const COLUMN_STATE_OLD = ['navRegister', 'phoneList', 'startList', 'sideOpen'];
export function columnsOnlyBean(name, src) {
  const code = ohneKommentare(src), alt = COLUMN_STATE_OLD.filter(n => new RegExp(`\\b${n}\\b`).test(code));
  return alt.length ? [`R-1.13 APD-149/S-66 ${name}: ${alt.join(', ')} – was zu sehen ist, weiß seit 5.18.0 die AD-Bean splitview (topColumn, displayMode, opened)`] : [];
}
export function keineLeistenhoehe(name, src) {
  const leer = m => m.replace(/[^\n]/g, ' ');
  const code = src.replace(/<!--[\s\S]*?-->/g, leer).replace(/\/\*[\s\S]*?\*\//g, leer).replace(/(^|[^:'"`\\])\/\/[^\n]*/g, (m, a) => a + leer(m.slice(a.length)));
  return code.split('\n').flatMap((z, i) => (z.match(/--(?:bar|pnav)-h\b/g) || []).map(v => `R-1.14 APD-149/S-51 ${name} Z. ${i + 1}: ${v} – seit 5.18.0 überflüssig (AD-Bean navigationbar)`));
}
// APD-186/T-1 (seit 5.21.0, R-3.2): ein Schatten für alles – Werte nur bei --shadow-… in design.css
export const SHADOW_NAMES_OLD = ['--float', '--table-shadow', '--glow-accent', '--glow-danger'];
// APD-200/T-5 (seit 5.26.0): Symbole aus icon: '…' stehen in ICONS (ui.js); Emojis (Verkehrsmittel der App) sind Inhalt, kein Symbolname; files = [[Name, Quelltext], …]
function knownIcons(uiSrc, files) {
  const block = (/^const ICONS = \{\n([\s\S]*?)^\};/m.exec(uiSrc) || [])[1] || '';
  const known = new Set([...block.matchAll(/^\s*'?([a-z][a-z0-9-]*)'?\s*:/gm)].map(m => m[1]));
  if (known.size < 20) return [`R-1.8 APD-200/T-5 ui.js: ICONS nicht gelesen (${known.size} Symbole)`];
  return files.flatMap(([name, src]) => [...src.matchAll(/\bicon:\s*'([a-z][a-z0-9-]*)'/g)].filter(m => !known.has(m[1]))
    .map(m => `R-1.8 APD-200/T-5 ${name} Z. ${src.slice(0, m.index).split('\n').length}: Symbol ‚${m[1]}‘ steht nicht in ICONS`));
}
export function shadowValues(name, src) {
  const leer = m => m.replace(/[^\n]/g, ' '), out = [], tokens = name === 'design.css';
  const code = src.replace(/<!--[\s\S]*?-->/g, leer).replace(/\/\*[\s\S]*?\*\//g, leer).replace(/(^|[^:'"`\\])\/\/[^\n]*/g, (m, a) => a + leer(m.slice(a.length)));
  const zeile = i => code.slice(0, i).split('\n').length;
  for (const alt of SHADOW_NAMES_OLD) for (const m of code.matchAll(new RegExp(`${alt}(?![\\w-])`, 'g'))) out.push(`R-3.2 APD-186/T-1 ${name} Z. ${zeile(m.index)}: ${alt} gibt es seit 5.21.0 nicht mehr – var(--shadow-…)`);
  if (!tokens) for (const m of code.matchAll(/--shadow-[\w-]+\s*:/g)) out.push(`R-3.2 APD-186/T-1 ${name} Z. ${zeile(m.index)}: ${m[0]} steht nur in design.css`);
  const erlaubt = /^(var\(--(shadow-[\w-]+(, *var\(--shadow-[\w-]+\))?|glas-licht)\)|none|inset .*|0 0 0 200vmax .*)$/;
  for (const m of code.matchAll(/box-shadow\s*:\s*([^;}"'`]+)/g)) for (const t of m[1].replace(/\s*!important\s*$/, '').split(/,(?![^(]*(?:\([^()]*\)[^()]*)*\))/).map(x => x.trim()))
    if (!erlaubt.test(t)) out.push(`R-3.2 APD-186/T-1 ${name} Z. ${zeile(m.index)}: eigener Schatten ‚${t.slice(0, 60)}‘ – nur var(--shadow-…) aus design.css`);
  for (const m of code.matchAll(/drop-shadow\(|text-shadow\s*:|\.boxShadow\s*=(?!=)/g)) out.push(`R-3.2 APD-186/T-1 ${name} Z. ${zeile(m.index)}: eigener Schatten ‚${m[0]}‘ – nur var(--shadow-…) aus design.css`);
  return out;
}
// APD-135/T-44 (seit 5.13.0): von AD-Beans abgelöste Namen der Schnittstelle – Bean → alte Namen
export const BEAN_UMBAU = { appearance: ['appearanceMenuItem', 'applyTheme'], segmentedcontrol: ['capHtml', 'scrollRowHtml', 'mountCap'], navigationbar: ['updateBar'],
  field: ['FX_SVG', 'autoGrow', 'focusFirstInvalid', 'setFieldError'],   // seit 5.18.0 (APD-136/Y-29)
  scrollview: ['scrollView', 'openAt', 'keepPlace', 'fabTop', 'fabEnd'],   // seit 5.20.0 (APD-136/Y-39)
  searchfield: ['searchMenuItems', 'searchRegister'],   // seit 5.22.0 (APD-189)
  splitview: ['navRegister', 'navPush', 'navPop', 'navSidebar'],
  presentation: ['openMenu', 'openDialog', 'confirmPop', 'choosePop', 'inform', 'dlgDirty'] };
// seit wann, welcher Testfall und der Name in AD (fehlt: 5.13.0, APD-135/T-44, der Name der Bean)
const BEAN_UMBAU_SEIT = { navigationbar: ['5.18.0', 'APD-149/S-51', 'createNavigationbar'], presentation: ['5.18.0', 'APD-136/Y-16', 'presentation'],
  scrollview: ['5.20.0', 'APD-136/Y-39', 'scrollview'], splitview: ['5.18.0', 'APD-149/S-66', 'createSplitview'], field: ['5.18.0', 'APD-136/Y-29', 'field'], searchfield: ['5.22.0', 'APD-189/T-6', 'createSearchfield'] };
const umbau = bean => { const [seit, tc, name] = BEAN_UMBAU_SEIT[bean] || ['5.13.0', 'APD-135/T-44', bean]; return { seit, tc, name }; };
const UMBAU_ALT = Object.fromEntries(Object.entries(BEAN_UMBAU).flatMap(([bean, alt]) => alt.map(n => [n, bean])));

// Nutzer von ui.js prüfen (APD-145/T-3, APD-145/T-4, APD-145/T-5, Code von APD-145/T-7). erlaubt: Namen nach AD.; uiN: Namen von ui.js (Deklarationen und alte Namen);
// teile: [{ code, start }]; eigene: Namen, die die Datei bzw. Seite selbst vergibt.
function nutzer(name, teile, { erlaubt, uiN, eigene, nurPruef = new Set(), tc, app = false, wo = '' }) {
  const out = [];
  for (const { code, start } of teile) {
    const lokal = new Set([...eigene, ...lokaleNamen(code)]);
    if (app) for (const d of deklarationen(code)) if (d.name === 'AD') out.push(`R-1.14 ${tc} ${name} Z. ${start + d.zeile}: eine Deklaration heißt AD – AD gehört ui.js`);
    for (const w of woerter(code, { ad: true, schluessel: false })) {
      const z = `${name} Z. ${start + w.zeile}`;
      if (w.ad) {
        if (w.name in ALTE_NAMEN) out.push(`R-1.14 APD-145/T-7 ${z}: alter Name AD.${w.name} – heißt seit 5.0.0 AD.${ALTE_NAMEN[w.name]}`);
        else if (w.name in UMBAU_ALT && !erlaubt.has(w.name)) { const u = umbau(UMBAU_ALT[w.name]); out.push(`R-1.14 ${u.tc} ${z}: AD.${w.name} gibt es seit ${u.seit} nicht mehr – AD-Bean ${UMBAU_ALT[w.name]} (AD.${u.name})`); }
        else if (nurPruef.has(w.name)) out.push(`R-1.14 ${tc} ${z}: AD.${w.name} steht nur im Teil pruefungen von schnittstelle.json (nur für Prüfungen)`);
        else if (!erlaubt.has(w.name)) out.push(`R-1.14 ${tc} ${z}: AD.${w.name} ${wo || `steht nicht in schnittstelle.json${app ? ' (Teil app)' : ''}`}`);
      } else if (uiN.has(w.name) && !lokal.has(w.name) && w.name !== 'AD')
        out.push(w.name in ALTE_NAMEN ? `R-1.14 APD-145/T-7 ${z}: alter Name ‚${w.name}‘ ohne AD. – heißt seit 5.0.0 AD.${ALTE_NAMEN[w.name]}`
          : `R-1.14 ${tc} ${z}: ‚${w.name}‘ ohne AD. – ein Name von ui.js steht nur im Namensraum AD`);
    }
  }
  return out;
}
// unverwechselbare alte Namen im ganzen Text (auch Kommentare und Zeichenketten) – APD-145/T-7
function alteImText(name, text) {
  const out = [];
  text.split('\n').forEach((z, i) => { for (const n of UNVERWECHSELBAR) if (new RegExp(`(?<![\\w$])${n}(?![\\w$])`).test(z)) out.push(`R-1.14 APD-145/T-7 ${name} Z. ${i + 1}: alter Name ‚${n}‘ – heißt seit 5.0.0 ${ALTE_NAMEN[n]}`); });
  return out;
}
// Richtlinien: alte Namen als Name im Code zwischen Backticks – der Name, mit dem der Code beginnt (`rolle.ende()`, `ansagen`), und jeder Name
// nach AD. (nicht CSS-Klassen .rolle, #id, --eigenschaft, Schlüssel und Hilfen der Prüfungen wie rolle(p, y)) – APD-145/T-7
function alteInDoku(name, text) {
  const out = [];
  text.split(/\n## Versionsgeschichte/)[0].split('\n').forEach((z, i) => {
    for (const m of z.matchAll(/`([^`\n]+)`/g)) {
      const namen = [...m[1].matchAll(/\bAD\.([A-Za-z_$][\w$]*)/g)].map(t => t[1]);
      const k = m[1].match(/^\s*([A-Za-z_$][\w$]*)(?![\w$-])(?!\s*:)(?!\((?:p|page)\b)/);
      if (k) namen.push(k[1]);
      for (const n of namen) if (Object.hasOwn(ALTE_NAMEN, n))
        out.push(`R-1.14 APD-145/T-7 ${name} Z. ${i + 1}: alter Name ‚${n}‘ in \`${m[1]}\` – heißt seit 5.0.0 ${ALTE_NAMEN[n]}`);
    }
  });
  return out;
}

// APD-145/T-1, APD-145/T-2 im Browser: eine Seite mit #dlg und #msg lädt ui.js; vorher und nachher die globalen Namen
async function imBrowser(browser, uiSrc, kandidaten) {
  const URSPRUNG = 'https://schnittstelle.test/';
  const schnapp = `(k => ({ props: Object.getOwnPropertyNames(window), lex: k.filter(n => { try { return (0, eval)('typeof ' + n) !== 'undefined'; } catch (e) { return e instanceof ReferenceError; } }) }))`;
  const html = `<!doctype html><html lang="de"><head><meta charset="utf-8"><title>Schnittstelle</title></head><body>
<main id="app"></main><aside id="side" hidden></aside><dialog id="dlg"></dialog><dialog id="msg"></dialog>
<script>window.__vor = ${schnapp}(${JSON.stringify(kandidaten)});</script>
<script src="ui.js"></script>
<script>window.__nach = ${schnapp}(${JSON.stringify(kandidaten)}); window.__ad = typeof AD === 'object' && AD ? Object.keys(AD) : null;</script>
</body></html>`;
  const p = await browser.newPage(), fehler = [];
  p.on('pageerror', e => fehler.push(e.message));
  await p.route(u => u.href.startsWith(URSPRUNG), r => r.fulfill(new URL(r.request().url()).pathname === '/ui.js'
    ? { contentType: 'text/javascript', body: uiSrc } : { contentType: 'text/html; charset=utf-8', body: html }));
  await p.goto(URSPRUNG + 'index.html');
  const r = await p.evaluate(() => ({ vor: window.__vor, nach: window.__nach, ad: window.__ad }));
  await p.close();
  const neu = [...new Set([...r.nach.props.filter(n => !r.vor.props.includes(n)), ...r.nach.lex.filter(n => !r.vor.lex.includes(n))])].filter(n => !/^__(vor|nach|ad)$/.test(n)).sort();
  return { neu, ad: r.ad, fehler };
}

export async function checkSchnittstelle(appDir, {
  ui = path.join(basis, 'ui.js'),
  liste = path.join(basis, 'schnittstelle.json'),
  html = path.join(appDir, 'index.html'),
  sw = path.join(appDir, 'sw.js'),
  vorlage = fs.existsSync(VORLAGE) ? VORLAGE : null,
  katalog = path.join(appDir, '..', 'AppDesign', 'catalog'),
  pruefdateien = fs.readdirSync(path.join(appDir, 'tests')).filter(f => f.endsWith('.mjs')).map(f => path.join(appDir, 'tests', f)),
  adPruefdateien = fs.readdirSync(hier).filter(f => f.endsWith('.mjs')).map(f => path.join(hier, f)),
  richtlinien = null,
  browser = null,
} = {}) {
  const fehler = [], gp = gpFall();
  let uiSrc = fs.readFileSync(ui, 'utf8');
  const L = JSON.parse(fs.readFileSync(liste, 'utf8'));
  if (gp === 'englisch') L.app = L.app.map(n => n === 'setHtml' ? 'textSchnell' : n);
  if (gp === 'global') uiSrc += '\nwindow.setHtml = AD.setHtml;\n';
  if (gp === 'oldWayBack') uiSrc += '\nfunction openMenu(anchor, items) { return presentation.present(\'menu\', items, { sourceItem: anchor }); }\n';
  if (gp === 'globaldb') uiSrc += '\nconst probeAppearance = () => db.settings.appearance;\n';
  if (gp === 'drehen') uiSrc = uiSrc.replace('    get turning() { return keepTurning(); },', '    get turning() { return keepTurning() || Math.abs(innerHeight - scroll) > 150; },');
  if (gp === 'fehlt') {
    const z = INTERFACE_MISSING_LINE;
    if (uiSrc.split(z).length !== 2) fehler.push('R-1.14 Gegenprobe fehlt: die Zeile von setHtml im Block AD steht nicht genau einmal in ui.js');
    uiSrc = uiSrc.replace(z, '');
  }
  const app = new Set(L.app), alle = new Set([...L.app, ...L.pruefungen]), nurPruef = new Set(L.pruefungen.filter(n => !app.has(n)));
  const uiDekl = deklarationen(uiSrc).map(d => d.name);
  const uiN = new Set([...uiDekl, ...Object.keys(ALTE_NAMEN)]);
  // APD-145/T-2 (ohne Browser): jeder Name der Liste steht in ui.js; APD-145/T-7: kein alter Name in der Liste bzw. als Bindung in ui.js
  for (const n of alle) if (!uiDekl.includes(n)) fehler.push(`R-1.14 APD-145/T-2 schnittstelle.json: ‚${n}‘ gibt es in ui.js nicht`);
  for (const n of alle) if (n in ALTE_NAMEN) fehler.push(`R-1.14 APD-145/T-7 schnittstelle.json: alter Name ‚${n}‘ – heißt seit 5.0.0 ${ALTE_NAMEN[n]}`);
  // APD-135/T-44 (seit 5.13.0): die Beans stehen in der Liste, die abgelösten Namen nicht mehr
  for (const [bean, alt] of Object.entries(BEAN_UMBAU)) {
    const u = umbau(bean);
    if (!app.has(u.name)) fehler.push(`R-1.14 ${u.tc} schnittstelle.json: AD.${u.name} fehlt im Teil app (AD-Bean ${bean}, seit ${u.seit})`);
    for (const n of alt) if (alle.has(n)) fehler.push(`R-1.14 ${u.tc} schnittstelle.json: ‚${n}‘ steht noch in der Liste – seit ${u.seit} AD-Bean ${bean}`);
  }
  for (const n of new Set(uiDekl)) if (n in ALTE_NAMEN) fehler.push(`R-1.14 APD-145/T-7 ui.js: Bindung mit dem alten Namen ‚${n}‘ – heißt seit 5.0.0 ${ALTE_NAMEN[n]}`);
  fehler.push(...alteImText('ui.js', uiSrc));
  fehler.push(...eineDrehErkennung(uiSrc));   // APD-142/T-11 (seit 5.10.0)
  fehler.push(...columnsOnlyBean('ui.js', uiSrc));   // APD-149/S-66 (seit 5.18.0)
  fehler.push(...noOldWays(uiSrc));            // APD-136/Y-16 (seit 5.18.0)
  fehler.push(...keinGlobalesDb(uiSrc));       // APD-142/T-36 (seit 5.11.0)
  fehler.push(...ohnePaket4Namen(uiSrc, L));   // APD-136/Y-45 (seit 5.20.0)
  fehler.push(...formatNurBean('ui.js', uiSrc));   // APD-149/S-82 (seit 5.19.0)
  fehler.push(...alteKlassen('ui.js', uiSrc), ...alteKlassen('design.css', lies(path.join(path.dirname(ui), 'design.css'))));   // APD-135/T-14 (seit 5.12.1)
  fehler.push(...keinDataTheme('ui.js', uiSrc), ...keinDataTheme('design.css', lies(path.join(path.dirname(ui), 'design.css'))));   // APD-135/T-45 (seit 5.13.0)
  fehler.push(...keineLeistenhoehe('ui.js', uiSrc), ...keineLeistenhoehe('design.css', lies(path.join(path.dirname(ui), 'design.css'))));   // APD-149/S-51 (seit 5.18.0)
  fehler.push(...shadowValues('ui.js', uiSrc), ...shadowValues('design.css', lies(path.join(path.dirname(ui), 'design.css'))));   // APD-186/T-1 (seit 5.21.0)
  // APD-145/T-6: Namen englisch
  for (const n of alle) {
    const teile = n.replace(/([a-zäöüß])([A-ZÄÖÜ])/g, '$1 $2').toLowerCase().split(/[\s_]+/);
    const wort = [n.toLowerCase(), ...teile].find(w => SPERR.has(w));
    if (/[ÄÖÜäöüß]/.test(n) || wort) fehler.push(`R-1.14 APD-145/T-6 schnittstelle.json: Name ‚${n}‘ ist nicht englisch${wort ? ` (‚${wort}‘ steht in der Sperrliste deutscher Namen)` : ' (Umlaut bzw. ß)'} – Zusammenarbeit 1 ‚Code englisch, Texte deutsch‘`);
  }
  // APD-145/T-1, APD-145/T-2 im Browser
  if (browser) {
    const kandidaten = [...new Set([...woerter(uiSrc).map(w => w.name), ...uiN, 'AD'])].filter(n => /^[A-Za-z_$][\w$]*$/.test(n));
    const r = await imBrowser(browser, uiSrc, kandidaten);
    for (const f of r.fehler) fehler.push(`R-1.14 APD-145/T-1 Skriptfehler beim Laden von ui.js: ${f}`);
    if (r.neu.join() !== 'AD') fehler.push(`R-1.14 APD-145/T-1 ui.js macht global ${r.neu.length ? r.neu.join(', ') : 'nichts'} statt nur AD`);
    if (!r.ad) fehler.push('R-1.14 APD-145/T-2 AD fehlt nach dem Laden von ui.js');
    else {
      const fehlt = [...alle].filter(n => !r.ad.includes(n)).sort(), mehr = r.ad.filter(n => !alle.has(n)).sort();
      if (fehlt.length) fehler.push(`R-1.14 APD-145/T-2 fehlt in AD: ${fehlt.join(', ')} (steht in schnittstelle.json)`);
      if (mehr.length) fehler.push(`R-1.14 APD-145/T-2 in AD, aber nicht in schnittstelle.json: ${mehr.join(', ')}`);
    }
  }
  // APD-145/T-3: die App
  let htmlSrc = fs.readFileSync(html, 'utf8');
  // seit 5.15.0 (APD-149/J-13): der Aufruf kommt dazu (bis 5.14.0 wurde ein Aufruf der App ersetzt), seit 5.18.0 mit setHtml
  if (gp === 'ohneAD') htmlSrc = htmlSrc.replace(/<\/script>(?![\s\S]*<\/script>)/, "setHtml(document.body, '');\n</script>");
  if (gp === 'oldField') htmlSrc = htmlSrc.replace(/<\/script>(?![\s\S]*<\/script>)/, "AD.setFieldError([], document.body, '');\n</script>");   // seit 5.18.0 (APD-136/Y-29)
  if (gp === 'oldCapsule') htmlSrc = htmlSrc.replace('</main>', '</main>\n<div class="fab" id="fab" hidden><button id="toTop"></button><button id="toEnd"></button></div>');   // seit 5.20.0 (APD-136/Y-39)
  if (gp === 'markCss') htmlSrc = htmlSrc.replace('</style>', '  mark { color: red; }\n</style>');
  if (gp === 'scrollanchor') htmlSrc = htmlSrc.replace(/<\/script>(?![\s\S]*<\/script>)/, 'const sideTurning = () => false;\n</script>');
  if (gp === 'backup') htmlSrc = htmlSrc.replace(/<\/script>(?![\s\S]*<\/script>)/, "const SYNC_STAMPS = ['dayAt'];\n</script>");
  if (gp === 'alteKlasse') htmlSrc = htmlSrc.replace('</style>', '  .tippziel { -webkit-user-select: none; }\n</style>');   // seit 5.12.1 (APD-135/T-14)
  if (gp === 'dataTheme') htmlSrc = htmlSrc.replace('</style>', '  :root[data-theme="dark"] #app { color: #fff; }\n</style>');   // seit 5.13.0 (APD-135/T-45)
  if (gp === 'ownShadow') htmlSrc = htmlSrc.replace('</style>', '  .meta { box-shadow: 0 3px 28px rgba(0,0,0,.16); }\n</style>');   // seit 5.21.0 (APD-186/T-1)
  const seite = (src, name, tc, erlaubt = app) => {
    const teile = seitenCode(src), eigene = new Set(teile.flatMap(t => deklarationen(t.code).map(d => d.name)));
    return [...nutzer(name, teile, { erlaubt, uiN, eigene, nurPruef, tc, app: true }), ...alteImText(name, src)];
  };
  fehler.push(...seite(htmlSrc, path.basename(html), 'APD-145/T-3'), ...sucheNurBean(path.basename(html), htmlSrc), ...formatNurBean(path.basename(html), htmlSrc), ...scrollanchorNurBean(path.basename(html), htmlSrc),
    ...backupNurBean(path.basename(html), htmlSrc), ...alteKlassen(path.basename(html), htmlSrc), ...keinDataTheme(path.basename(html), htmlSrc), ...keineLeistenhoehe(path.basename(html), htmlSrc), ...columnsOnlyBean(path.basename(html), htmlSrc), ...capsuleOnlyBean(path.basename(html), htmlSrc), ...shadowValues(path.basename(html), htmlSrc));
  // seit 5.5.0 (APD-142/S-7): sw.js nutzt nur AD.createServiceWorker – die AD-Bean serviceworker aus serviceworker.js derselben Fassung (im Service Worker gibt es ui.js nicht)
  const swSrc = lies(sw), swBean = lies(path.join(basis, 'serviceworker.js'));
  if (swSrc) fehler.push(...nutzer('sw.js', [{ code: swSrc, start: 0 }], { erlaubt: SW_NAMEN, uiN, eigene: new Set(deklarationen(swSrc).map(d => d.name)), tc: 'APD-142/S-7', app: true,
    wo: 'gibt es im Service Worker nicht – sw.js nutzt nur AD.createServiceWorker (AD-Bean serviceworker, serviceworker.js derselben Fassung)' }), ...alteImText('sw.js', swSrc));
  if (swSrc && swBean) for (const n of SW_NAMEN) if (!new RegExp(`\\bget ${n}\\(\\)`).test(swBean)) fehler.push(`R-1.14 APD-142/S-7 serviceworker.js der Fassung stellt AD.${n} nicht bereit`);
  fehler.push(...knownIcons(uiSrc, [[path.basename(html), htmlSrc], ...(vorlage ? [['template/index.html', fs.readFileSync(vorlage, 'utf8')]] : [])]));   // APD-200/T-5 (seit 5.26.0)
  // APD-145/T-4: Vorlage (Prüfseite) und Bean-Katalog
  if (vorlage) {
    let v = fs.readFileSync(vorlage, 'utf8');
    if (gp === 'oldWayTemplate') v = v.replace(/<\/script>(?![\s\S]*<\/script>)/, 'AD.openMenu(document.body, []);\n</script>');   // APD-136/Y-9
    fehler.push(...onlyPresentation('template/index.html', seitenCode(v), { names: OLD_WAYS_TEMPLATE, tc: 'APD-136/Y-1' }));
    fehler.push(...seite(v, 'template/index.html', 'APD-145/T-4'), ...sucheNurBean('template/index.html', v), ...formatNurBean('template/index.html', v), ...scrollanchorNurBean('template/index.html', v),
      ...backupNurBean('template/index.html', v), ...alteKlassen('template/index.html', v), ...keinDataTheme('template/index.html', v), ...keineLeistenhoehe('template/index.html', v), ...columnsOnlyBean('template/index.html', v), ...capsuleOnlyBean('template/index.html', v), ...shadowValues('template/index.html', v));
    // Gegenprobe (APD-135/E-1): dieselbe Prüfung muss einen inneren Namen in der Vorlage finden
    const kopie = v.replace(/(<script(?![^>]*\bsrc=)[^>]*>)/, '$1pageStorage();');
    if (!seite(kopie, 'Kopie', 'APD-145/T-4').some(f => /^R-1\.14 APD-145\/T-4 Kopie Z\. \d+: ‚pageStorage‘ ohne AD\./.test(f)))
      fehler.push('R-1.14 Gegenprobe: eine Kopie der Vorlage mit pageStorage (innerer Name von ui.js) wird nicht gemeldet');
  }
  if (fs.existsSync(path.join(katalog, 'index.html'))) {
    const idx = fs.readFileSync(path.join(katalog, 'index.html'), 'utf8');
    const js = fs.readdirSync(katalog).filter(f => f.endsWith('.js')).map(f => ({ f, code: fs.readFileSync(path.join(katalog, f), 'utf8') }));
    if (gp === 'oldWayCatalog') js.find(x => x.f === 'longpress.js').code += "\nAD.confirmPop(document.body, 'Gegenprobe', { label: 'Ok' });\n";   // APD-136/Y-9
    if (gp === 'unknownIcon') js.find(x => x.f === 'longpress.js').code += "\n({ icon: 'gibt-es-nicht' });\n";   // APD-200/T-5
    fehler.push(...knownIcons(uiSrc, js.map(({ f, code }) => [`catalog/${f}`, code])));
    fehler.push(...columnsOnlyBean('catalog/index.html', idx), ...capsuleOnlyBean('catalog/index.html', idx), ...onlyPresentation('catalog/index.html', seitenCode(idx), { tc: 'APD-136/Y-2' }), ...scrollanchorNurBean('catalog/index.html', idx), ...js.flatMap(({ f, code }) => onlyPresentation(`catalog/${f}`, [{ code, start: 0 }], { tc: 'APD-136/Y-2' })));
    const eigene = new Set([...seitenCode(idx), ...js].flatMap(t => deklarationen(t.code).map(d => d.name)));
    // der Katalog führt die Beans vor – auch ihre Exemplare aus dem Teil pruefungen (AD.alert)
    fehler.push(...nutzer('catalog/index.html', seitenCode(idx), { erlaubt: alle, uiN, eigene, tc: 'APD-145/T-4', app: true }), ...alteImText('catalog/index.html', idx), ...alteKlassen('catalog/index.html', idx), ...keinDataTheme('catalog/index.html', idx), ...keineLeistenhoehe('catalog/index.html', idx), ...shadowValues('catalog/index.html', idx));
    for (const { f, code } of js) fehler.push(...nutzer(`catalog/${f}`, [{ code, start: 0 }], { erlaubt: alle, uiN, eigene, tc: 'APD-145/T-4', app: true }), ...alteImText(`catalog/${f}`, code), ...alteKlassen(`catalog/${f}`, code), ...keinDataTheme(`catalog/${f}`, code), ...keineLeistenhoehe(`catalog/${f}`, code), ...shadowValues(`catalog/${f}`, code));
    // Entwurf (Designmodell 14, APD-149/J-1): Code, der nach ui.js wandert – nur ohne alte Namen
    const ent = path.join(katalog, 'drafts');
    if (fs.existsSync(ent)) for (const f of fs.readdirSync(ent).filter(f => f.endsWith('.js'))) fehler.push(...alteImText(`catalog/drafts/${f}`, fs.readFileSync(path.join(ent, f), 'utf8')));
  }
  // APD-145/T-5: Prüfdateien der App und von AppDesign (aus derselben Fassung)
  for (const f of [...pruefdateien, ...adPruefdateien]) {
    const s = fs.readFileSync(f, 'utf8'), name = `${path.basename(path.dirname(path.dirname(f))) === 'AppDesign' || f.startsWith(hier) ? 'AppDesign ' : ''}tests/${path.basename(f)}`;
    if (path.basename(f) === 'schnittstelle.mjs') continue;   // diese Datei nennt die alten Namen
    fehler.push(...nutzer(name, [{ code: s, start: 0 }], { erlaubt: alle, uiN, eigene: new Set(), tc: 'APD-145/T-5' }), ...alteImText(name, s), ...alteKlassen(name, s), ...keinDataTheme(name, s));
  }
  // APD-145/T-7: Richtlinien und Doku (ohne Versionsgeschichte); Designmodell und Zusammenarbeit aus derselben Fassung
  const ad = path.join(appDir, '..', 'AppDesign');
  const fassungText = f => inFassung && fs.existsSync(path.join(hier, '..', releaseName(f))) ? path.join(hier, '..', releaseName(f)) : path.join(ad, f);
  const docs = richtlinien || [
    ['Designmodell.md', fassungText('Designmodell.md')], ['Zusammenarbeitsmodell.md', fassungText('Zusammenarbeitsmodell.md')],
    ['AppDesign README.md', path.join(ad, 'README.md')], ['AppDesign CLAUDE.md', path.join(ad, 'CLAUDE.md')], ['AppDesign tests/README.md', path.join(ad, 'tests', 'README.md')],
    ...fs.readdirSync(appDir).filter(f => /^README - Designrichtlinie (?!allgemein)|^(README|CLAUDE|PROMPT)\.md$/.test(f)).map(f => [f, path.join(appDir, f)]),
    ['tests/README.md', path.join(appDir, 'tests', 'README.md')]];
  for (const [name, f] of docs) { const t = lies(f); if (t) fehler.push(...alteInDoku(name, t)); }
  return fehler;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const f = await checkSchnittstelle(path.resolve(process.argv[2] || '.'));
  console.log(f.length ? f.join('\n') : 'schnittstelle: alles in Ordnung (ohne Browser)');
  process.exitCode = f.length ? 1 : 0;
}
