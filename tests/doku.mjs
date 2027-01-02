// AppDesign 4.14.1 · Prüfung der Doku einer App (Regel R-10.4, Zusammenarbeit allgemein 2.3) und des Regelkatalogs (checkCatalog).
// R-10.4: README.md zeigt ganz oben ‚Verwendete Versionen‘ – App, AppDesign, Designrichtlinie allgemein, Designrichtlinie <App>,
//       Zusammenarbeit allgemein – je mit Version (gleich wie in index.html bzw. den Richtlinien) und Link.
// Zusammenarbeit 2.3: Die Testfälle der neuesten Version im CHANGELOG beginnt mit /0 ‚Version prüfen‘ (App- und AppDesign-Version);
//       jeder Usertest hat nummerierte Schritte und mindestens ein ‚Erwartet‘.
// Einbinden im Prüfskript der App:  import { checkDocs } from '../../AppDesign/tests/doku.mjs';
//                                   const fehler = checkDocs(new URL('..', import.meta.url), 'Reiselogbuch');
import { readFileSync, readdirSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { execFileSync, spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { arbeitsOrdner, releaseName } from './version.mjs';
// Seit 4.14.1 (APD-5/D-6): Richtlinie und Zusammenarbeit so, wie sie in der Fassung der App stehen (fassung/X.Y.Z/) –
// spätere AppDesign-Versionen ändern die Prüfung einer App nicht. Fassung ohne Text (4.14.0): der Arbeitsstand. f ist der Name im Arbeitsstand.
export function adText(appDir, f, needed) {
  const ad = new URL('../AppDesign/', appDir);
  for (const p of [needed && `fassung/${needed}/${releaseName(f)}`, f].filter(Boolean)) try { return readFileSync(new URL(p, ad), 'utf8'); } catch {}
  return '';
}
export function checkDocs(appDir, app) {
  const errors = [], E = t => errors.push(t);
  const read = f => readFileSync(new URL(f, appDir), 'utf8');
  const version = text => text.match(/\*\*Version (\d+\.\d+\.\d+)\*\*/)?.[1];
  const html = read('index.html'), readme = read('README.md'), changelog = read('CHANGELOG.md');
  const own = readdirSync(appDir).find(f => /^README - Designrichtlinie (?!allgemein)/.test(f));
  const needed = html.match(/const AD_NEEDED = '([\d.]+)'/)?.[1];
  const want = {
    [app]: html.match(/const APP_VERSION = '([\d.]+)'/)?.[1],
    AppDesign: needed,
    'Designrichtlinie allgemein': version(adText(appDir, 'Designmodell.md', needed)),
    [`Designrichtlinie ${app}`]: own ? version(read(own)) : undefined,
    'Zusammenarbeit allgemein': version(adText(appDir, 'Zusammenarbeitsmodell.md', needed)),
  };
  // R-10.4
  const head = readme.split(/\n## /)[1] || '';
  if (!/^Verwendete Versionen/.test(head)) E('R-10.4 README.md: Abschnitt ‚## Verwendete Versionen‘ fehlt direkt nach der Einleitung');
  for (const [name, v] of Object.entries(want)) {
    const row = head.split('\n').find(l => l.startsWith(`| ${name} |`));
    if (!row) { E(`R-10.4 README.md: Zeile ‚${name}‘ fehlt in ‚Verwendete Versionen‘`); continue; }
    if (!v || !row.includes(`| ${v} |`)) E(`R-10.4 README.md: ‚${name}‘ nennt nicht die Version ${v || '(unbekannt)'}`);
    if (!/\]\(https:\/\/github\.com\//.test(row)) E(`R-10.4 README.md: ‚${name}‘ ohne Link`);
    // APD-5/D-6 (seit 4.14.1): Links nach AppDesign auf main; Richtlinie, Zusammenarbeit und Bausteine aus dem Ordner der Fassung
    for (const m of row.matchAll(/github\.com\/g811141a\/AppDesign\/blob\/([^/]+)\/([^)]*)/g)) {
      if (m[1] !== 'main') E(`R-10.4 README.md: ‚${name}‘ verlinkt AppDesign ‚${m[1]}‘ statt main`);
      if (/(?:^|\/)(?:ui\.js|design\.css|README%20-%20(?:Designrichtlinie|Zusammenarbeit)%20allgemein\.md)$/.test(m[2]) && !m[2].startsWith(`fassung/${needed}/`))
        E(`R-10.4 README.md: ‚${name}‘ verlinkt ${decodeURIComponent(m[2])} statt aus fassung/${needed}/`);
    }
  }
  // R-1.7 (seit 4.29.0, 3 APD-63/S-1): sichere Ränder nur über die Variablen --safe-… – env(safe-area-inset-…) steht nur bei ihrer
  // Festlegung in design.css (je einmal), nirgends sonst und nicht in der App; so setzen die Prüfungen echte Gerätewerte
  const css = adText(appDir, 'design.css', needed);
  if (/--safe-top:/.test(css)) {
    const env = [...css.matchAll(/env\(safe-area-inset-(top|bottom|left|right)[^)]*\)/g)];
    const def = ['top', 'bottom', 'left', 'right'].every(k => new RegExp(`--safe-${k}: env\\(safe-area-inset-${k}, 0px\\);`).test(css));
    if (env.length !== 4 || !def) E(`R-1.7 design.css: env(safe-area-inset-…) ${env.length}-mal statt nur viermal in der Festlegung von --safe-top/-bottom/-left/-right`);
    if (/env\(safe-area-inset/.test(html)) E('R-1.7 index.html: env(safe-area-inset-…) direkt in der App – sichere Ränder nur über var(--safe-…)');
  }
  // Zusammenarbeit 2.3: neueste Version im CHANGELOG
  const newest = changelog.split(/\n## /)[1] || '';
  // APD-78/S-8 (seit 4.36.0): die Liste heißt ‚Testfälle P-n‘
  const nl = (process.env.PRUEF_GEGENPROBE === 'schema:APD-78/S-8' ? newest.replace(/Testfälle P-(\d+)/g, 'Liste P-$1') : newest);
  if (!/Testfälle P-\d+/.test(nl)) E('APD-78/S-8 CHANGELOG: neueste Version ohne Zeile ‚Testfälle P-n‘ (Zusammenarbeit 2.3 und 2.4)');
  const items = [...newest.matchAll(/\*\*(P-\d+\/\d+) – ([^*]+)\*\*\n([\s\S]*?)(?=\n\*\*P-\d+\/|\n## |$)/g)];
  if (!items.length) E('Zusammenarbeit 2.3 CHANGELOG: neueste Version ohne Testfälle');
  else {
    if (!/\/0$/.test(items[0][1]) || !/Version/.test(items[0][2])) E(`Zusammenarbeit 2.3 CHANGELOG: Testfälle beginnen nicht mit /0 ‚Version prüfen‘ (sondern ${items[0][1]})`);
    else if (!items[0][3].includes(want[app]) || !items[0][3].includes(`AppDesign ${want.AppDesign}`)) E('Zusammenarbeit 2.3 CHANGELOG: /0 nennt nicht App- und AppDesign-Version');
    for (const [, nr, , body] of items) {
      if (!/^1\. /m.test(body)) E(`Zusammenarbeit 2.3 CHANGELOG: ${nr} ohne nummerierte Schritte`);
      if (!/Erwartet/.test(body)) E(`Zusammenarbeit 2.3 CHANGELOG: ${nr} ohne ‚Erwartet‘`);
    }
  }
  return errors;
}

// Seit 4.63.0 (APD-135/Z-8 bis Z-10, C-6): die Zeichenketten einer Prüfdatei – ohne Kommentare und reguläre Ausdrücke; Vorlagen (`…`) mit
// ihren Textteilen, Ausdrücke darin (${…}) wie Code. Eine Regelnummer zählt nur, wenn sie in einer Meldung steht, nicht im Kommentar.
export function zeichenketten(src) {
  const out = [], n = src.length;
  let i = 0;
  const scan = (bisKlammer) => {
    let prev = '', wort = '', tiefe = 0;
    while (i < n) {
      const c = src[i], d = src[i + 1];
      if (c === '/' && d === '/') { const e = src.indexOf('\n', i); i = e < 0 ? n : e; continue; }
      if (c === '/' && d === '*') { const e = src.indexOf('*/', i + 2); i = e < 0 ? n : e + 2; continue; }
      if (c === "'" || c === '"') {
        let j = i + 1, s = '';
        while (j < n && src[j] !== c && src[j] !== '\n') { if (src[j] === '\\') { s += src[j + 1]; j += 2; } else s += src[j++]; }
        out.push(s); i = j + 1; prev = c; wort = ''; continue;
      }
      if (c === '`') {
        let s = ''; i++;
        while (i < n && src[i] !== '`') {
          if (src[i] === '\\') { s += src[i + 1]; i += 2; continue; }
          if (src[i] === '$' && src[i + 1] === '{') { out.push(s); s = ''; i += 2; scan(true); continue; }
          s += src[i++];
        }
        out.push(s); i++; prev = '`'; wort = ''; continue;
      }
      // ein / beginnt einen regulären Ausdruck nach einem Operator, einer öffnenden Klammer oder einem Schlüsselwort (sonst: geteilt durch)
      if (c === '/' && (!prev || /[(,=:[!&|?{};+\-*%<>~^]/.test(prev) || /^(return|typeof|case|of|in|void|yield|await)$/.test(wort))) {
        let j = i + 1, klasse = false;
        while (j < n && src[j] !== '\n') { if (src[j] === '\\') { j += 2; continue; } if (src[j] === '[') klasse = true; else if (src[j] === ']') klasse = false; else if (src[j] === '/' && !klasse) break; j++; }
        i = j + 1; while (i < n && /[a-z]/.test(src[i])) i++;
        prev = '/'; wort = ''; continue;
      }
      if (bisKlammer) { if (c === '{') tiefe++; else if (c === '}') { if (!tiefe) { i++; return; } tiefe--; } }
      if (/[\w$]/.test(c)) { wort = /[\w$]/.test(prev) ? wort + c : c; prev = c; }
      else if (!/\s/.test(c)) { prev = c; wort = ''; }
      i++;
    }
  };
  scan(false);
  return out;
}
// Die Prüfdateien des Prüflaufs einer App: die Namen in tests/alle.mjs (Zeichenketten, zu denen es tests/<Name>.mjs gibt) und alle Dateien,
// die sie – auch mittelbar – einbinden (from '…', import('…')), genau so aufgelöst, wie Node sie lädt (also die feste Fassung). Ergebnis: Map URL → Text.
export function pruefdateien(appDir) {
  const lies = u => { try { return readFileSync(u, 'utf8'); } catch { return null; } };
  const alle = lies(new URL('tests/alle.mjs', appDir)) || '';
  const offen = [...new Set(zeichenketten(alle).filter(z => /^[\w-]+$/.test(z)))].map(z => new URL(`tests/${z}.mjs`, appDir)).filter(u => existsSync(u));
  const dateien = new Map();
  while (offen.length) {
    const u = offen.pop(); if (dateien.has(u.href)) continue;
    const text = lies(u); if (text === null) continue;
    dateien.set(u.href, text);
    for (const [, spec] of text.matchAll(/(?:\bfrom|\bimport\()\s*['"](\.{1,2}\/[^'"]+\.mjs)['"]/g)) { const v = new URL(spec, u); if (existsSync(v)) offen.push(v); }
  }
  return dateien;
}

// Seit 4.12.0 – Regelkatalog (Designmodell 17) vollständig und überall mit den neuen Nummern R-<Thema>.<Nr>:
// jede Regel hat eine Prüfung in tests/*.mjs (AppDesign oder App), jede alte (zweistellige) Nummer ist zugeordnet, alte Nummern
// stehen nur noch im Katalog (Spalte ‚ersetzt‘, Zuordnung) und in Versionsgeschichten, jede genannte Nummer gibt es im Katalog.
export function checkCatalog(appDir, app) {
  const errors = [], E = t => errors.push(`Katalog ${t}`);
  const ad = new URL('../AppDesign/', appDir);
  const read = (base, f) => { try { return readFileSync(new URL(f, base), 'utf8'); } catch { return ''; } };
  const guide = read(ad, 'Designmodell.md');
  const cat = guide.split('\n## 17. ')[1]?.split('\n## ')[0] || '';
  const [rules, map = ''] = cat.split('### Zuordnung alt → neu');
  const nrs = [...rules.matchAll(/^\| (R-\d+\.\d+) \|/gm)].map(m => m[1]);
  if (nrs.length < 30) E(`Abschnitt 17 enthält nur ${nrs.length} Regeln`);
  const has = (text, nr) => new RegExp(`${nr.replace('.', '\\.')}(?![\\d])`).test(text);
  const tests = [ad, appDir].flatMap(base => readdirSync(new URL('tests/', base)).filter(f => f.endsWith('.mjs')).map(f => read(base, 'tests/' + f))).join('\n');
  // Seit 4.63.0 (APD-135/Z-10, C-6): jede Regelnummer steht in einer Meldung (Zeichenkette, nicht nur im Kommentar) einer Prüfdatei, die im
  // Prüflauf läuft (tests/alle.mjs der App und was sie einbinden). Gegenproben: PRUEF_GEGENPROBE=schema:APD-135/Z-8 (R-5.6 nur noch im Kommentar),
  // schema:APD-135/Z-9 (R-5.6 nur in einer Prüfdatei außerhalb des Prüflaufs).
  const gp = (process.env.PRUEF_GEGENPROBE || '').match(/^schema:APD-135\/(Z-[89])$/)?.[1], GP_NR = /R-5\.6(?![\d])/g;
  const imLauf = [...pruefdateien(appDir).values()].map(t => gp ? t.replace(GP_NR, 'R-X.X') + (gp === 'Z-8' ? '\n// R-5.6' : '') : t);
  // Z-9: R-5.6 steht dann nur noch in Dateien außerhalb des Prüflaufs (die alte Prüfung über alle tests/*.mjs fand es dort weiter)
  const meldungen = imLauf.map(t => zeichenketten(t).join('\n')).join('\n');
  for (const nr of nrs) if (!has(meldungen, nr)) E(`${nr} hat keine Meldung in einer Prüfdatei des Prüflaufs (Zeichenkette in tests/alle.mjs der App oder einer eingebundenen Datei – nicht nur im Kommentar, APD-135/Z-10)`);
  const old = new Set([...map.matchAll(/\| (R-\d{2}) \| ([^|]+?) (?=\|)/g)].map(m => (m[2].trim().split(/, /).forEach(t => { if (!nrs.includes(t) && !/^Zusammenarbeit/.test(t)) E(`Zuordnung ${m[1]} → ${t}: gibt es nicht`); }), m[1])));
  for (let i = 1; i <= 52; i++) { const o = `R-${String(i).padStart(2, '0')}`; if (!old.has(o)) E(`alte Regel ${o} ist keiner neuen zugeordnet`); }
  const noHistory = t => t.split(/\n## Versionsgeschichte/)[0];
  // Seit 4.12.2: ‚Zusammenarbeit allgemein‘ stand bis dahin versehentlich im Kommentar und wurde nicht geprüft.
  const docs = { 'Designmodell': noHistory(guide).replace(cat, ''),   // der Katalog selbst nennt in ‚ersetzt‘ die alten Nummern
    'Zusammenarbeit allgemein': noHistory(read(ad, 'Zusammenarbeitsmodell.md')),
    'AppDesign README.md': read(ad, 'README.md'), 'AppDesign CLAUDE.md': read(ad, 'CLAUDE.md'), 'AppDesign tests/README.md': read(ad, 'tests/README.md'),
    [`${app} README.md`]: read(appDir, 'README.md'), [`${app} CLAUDE.md`]: read(appDir, 'CLAUDE.md'), [`${app} tests/README.md`]: read(appDir, 'tests/README.md'),
    [`Designrichtlinie ${app}`]: noHistory(read(appDir, readdirSync(appDir).find(f => /^README - Designrichtlinie (?!allgemein)/.test(f)) || 'x')),
    [`${app} PROMPT.md`]: noHistory(read(appDir, 'PROMPT.md')), 'Prüfskripte': tests,
    // Seit 4.12.1: auch die Kommentare im Code (Bausteine, Vorlage, App) – dort standen nach dem Umnummerieren dreistellige Nummern.
    [`Bausteine ${arbeitsOrdner(ad)}/`]: read(ad, `${arbeitsOrdner(ad)}/ui.js`) + read(ad, `${arbeitsOrdner(ad)}/design.css`) + read(ad, 'template/index.html'), [`${app} index.html, sw.js`]: read(appDir, 'index.html') + read(appDir, 'sw.js') };
  for (const [name, text] of Object.entries(docs)) {
    const o = [...new Set(text.match(/\bR-\d{2}(?![.\d])/g) || [])];
    if (o.length) E(`${name}: alte Nummern ${o.slice(0, 6).join(', ')}${o.length > 6 ? ' …' : ''}`);
    const u = [...new Set((text.match(/\bR-\d+\.\d+(?:\.\d+)?/g) || []).filter(n => !nrs.includes(n)))];
    if (u.length) E(`${name}: Nummern, die es im Katalog nicht gibt: ${u.join(', ')}`);
  }
  return errors;
}

// Seit 4.12.2 (APD-2 Schritte 3 und 4) – Zusammenarbeit, CLAUDE.md, Backlogs und App-Doku widersprechen Abschnitt 0 der
// Zusammenarbeit nicht, nennen keine veralteten Abläufe und dieselben Versionen und Feldnamen wie die App.
export function checkCollab(appDir, app) {
  const errors = [], E = t => errors.push(t);
  const ad = new URL('../AppDesign/', appDir);
  const read = (base, f) => { try { return readFileSync(new URL(f, base), 'utf8'); } catch { return ''; } };
  const noHistory = t => t.split(/\n## (?:Versionsgeschichte|Erledigt)/)[0];
  const version = text => text.match(/\*\*Version (\d+\.\d+\.\d+)\*\*/)?.[1];
  const own = readdirSync(appDir).find(f => /^README - Designrichtlinie (?!allgemein)/.test(f)) || 'x';
  const collab = read(ad, 'Zusammenarbeitsmodell.md'), html = read(appDir, 'index.html');
  const prompt = noHistory(read(appDir, 'PROMPT.md')), guideApp = noHistory(read(appDir, own));
  const files = { 'Zusammenarbeit allgemein': noHistory(collab), 'AppDesign CLAUDE.md': noHistory(read(ad, 'CLAUDE.md')),
    [`${app} CLAUDE.md`]: noHistory(read(appDir, 'CLAUDE.md')), 'AppDesign BACKLOG.md': noHistory(read(ad, 'BACKLOG.md')),
    [`${app} BACKLOG.md`]: noHistory(read(appDir, 'BACKLOG.md')), [`Designrichtlinie ${app}`]: guideApp, [`${app} PROMPT.md`]: prompt };
  // seit 4.50.0 (APD-110): Kasten ‚Jede Antwort‘ Punkt 4 nennt Link und ‚Erwartet‘ – seit 4.55.0 (APD-123) ohne **W**, mit der Datei (SendUserFile)
  const punkt4 = collab.match(/\n> 4\. ([\s\S]*?)\n> 5\. /)?.[1] || '';
  if (!/Link/.test(punkt4) || !/Erwartet/.test(punkt4) || !/SendUserFile/.test(punkt4)) E('Zusammenarbeit 0 Kasten ‚Jede Antwort‘ Punkt 4 ohne Link, ‚Erwartet‘ und Datei (`SendUserFile`, APD-123)');
  // seit 4.55.0 (APD-123/D-9, ersetzt APD-113/M-11): der Wortlaut ‚Kachel am Ende, alles zum Lesen davor‘
  errors.push(...checkKachel(collab));
  // Veraltete Stellen (Verlauf-Abgleich APD-2/W-1 bis W-3, W-5, W-7)
  const stale = [
    [/etwa 5 Punkte/, 'Zusammenarbeit 0 Nr. 8: ‚etwa 5 Punkte‘ – es gilt 2–3 Punkte, höchstens 2 Themen'],
    [/nur bei schweren Fehlern|Eigene Version außer der Reihe nur bei/, 'Zusammenarbeit 0 Nr. 8: Korrekturversion nur bei Datenverlust – es gilt ‚Korrekturen sofort‘'],
    [/direkt im Fragetext/, 'Zusammenarbeit 0 Nr. 7: Muster im Fragetext – Muster und Erklärungen kommen als Datei vor dem Fenster'],
    [/⏱ Gesamt/, 'Zusammenarbeit 2.2: Zeitzeile mit ‚Gesamt‘ – die Zeitzeile steht nicht in der Antwort'],
    [/werden ersetzt\.|ersetzt nach einer Sprechblase/, 'R-9.2: alter Text ‚Backup laden … ersetzt‘ – die Abfrage hat die Kacheln Abgleichen und Ersetzen (15.19)'],
    [/Läuft nur auf dem iPad|kein Teilen, kein Login/, 'Designmodell 1: ‚nur auf dem iPad‘ – Zielgeräte sind iPad und iPhone'],
  ];
  for (const [name, text] of Object.entries(files)) {
    for (const [re, msg] of stale) if (re.test(text)) E(`${msg} (${name})`);
    // APD-2/W-2: eine Antwortzeile gibt es nur noch bei mehr als 4 Fragen
    for (const m of text.matchAll(/Antwortzeile/g)) {
      const around = text.slice(Math.max(0, m.index - 250), m.index + 250);
      if (!/mehr als 4 Fragen/.test(around)) { E(`Zusammenarbeit 0 Nr. 7: Antwortzeile ohne ‚nur bei mehr als 4 Fragen‘ (${name})`); break; }
    }
    // Verweise auf die Zusammenarbeit zeigen auf vorhandene Stellen (Abschnitte und Nummern, die es gibt)
    const sections = [...collab.matchAll(/^## (\d+)\. /gm)].map(m => +m[1]);
    const items = (collab.split(/\n## 0\. /)[1]?.split(/\n## /)[0].match(/^\d+\. /gm) || []).length;
    // seit 4.39.0: eine Versionsnummer (‚Zusammenarbeit allgemein 3.0.0‘) ist kein Verweis auf Abschnitt 3
    for (const m of text.matchAll(/(?:Zusammenarbeit(?: allgemein)?,? (?:Abschnitt )?|§)(\d+)(?!\.\d+\.\d)(?: Nr\. (\d+))?/g)) {
      if (!sections.includes(+m[1])) E(`Zusammenarbeit: Verweis ‚${m[0]}‘ – Abschnitt ${m[1]} gibt es nicht (${name})`);
      else if (m[2] && (+m[1] !== 0 || +m[2] > items)) E(`Zusammenarbeit: Verweis ‚${m[0]}‘ zeigt ins Leere (${name})`);
    }
  }
  // CLAUDE.md beider Repos: zuerst UEBERGABE.md, Version und Versionsgeschichte, Prüfung mit alle.sh
  for (const [name, base] of [['AppDesign CLAUDE.md', ad], [`${app} CLAUDE.md`, appDir]]) {
    const t = read(base, 'CLAUDE.md');
    const first = t.split(/\n## Zuerst lesen/)[1]?.match(/^\d+\. (.*)$/m)?.[1] || '';
    if (!/UEBERGABE\.md/.test(first)) E(`Zusammenarbeit 0 Nr. 15: ${name} nennt unter ‚Zuerst lesen‘ nicht zuerst UEBERGABE.md`);
    if (!version(t) || !/\n## Versionsgeschichte/.test(t)) E(`Designmodell 11: ${name} ohne Version oder Versionsgeschichte`);
  }
  if (read(appDir, 'tests/alle.sh') && !/sh tests\/alle\.sh/.test(read(appDir, 'CLAUDE.md'))) E(`Zusammenarbeit 0 Nr. 2: ${app} CLAUDE.md nennt nicht ‚sh tests/alle.sh‘`);
  // PROMPT.md: Versionszeile nennt die aktuellen Fassungen (wie die README, R-10.4)
  const needed = html.match(/const AD_NEEDED = '([\d.]+)'/)?.[1];
  const want = { [app]: html.match(/const APP_VERSION = '([\d.]+)'/)?.[1], AppDesign: needed,
    'Designrichtlinie allgemein': version(adText(appDir, 'Designmodell.md', needed)), [`Designrichtlinie ${app}`]: version(read(appDir, own)),
    'Zusammenarbeit allgemein': version(adText(appDir, 'Zusammenarbeitsmodell.md', needed)) };
  const line = prompt.split('\n').find(l => l.startsWith(`${app} `) && /\d+\.\d+\.\d+/.test(l)) || '';
  if (!line) E(`Designmodell 11: ${app} PROMPT.md ohne Versionszeile`);
  for (const [n, v] of Object.entries(want)) if (line && !line.includes(`${n} ${v}`)) E(`Designmodell 11: Versionszeile in ${app} PROMPT.md nennt nicht ‚${n} ${v}‘`);
  if (/siehe Designrichtlinie allgemein \d/.test(prompt)) E(`Designmodell 11: ${app} PROMPT.md verweist auf eine alte Fassung des Designmodells`);
  // Seit 4.14.0 (APD-5/D-7, W-4): feste Fassung je App – ‚gilt sofort für alle Apps‘ steht nirgends mehr (außer Versionsgeschichte).
  for (const [name, text] of [['Designmodell', noHistory(read(ad, 'Designmodell.md'))], ['AppDesign README.md', noHistory(read(ad, 'README.md'))],
    ['AppDesign CLAUDE.md', noHistory(read(ad, 'CLAUDE.md'))], [`${app} CLAUDE.md`, noHistory(read(appDir, 'CLAUDE.md'))]])
    if (/(?:gilt|gelten) sofort für alle Apps|\?v=<(?:AppDesign-)?Version>/.test(text)) E(`R-10.3 APD-5/W-4: ${name} nennt noch ‚gilt sofort für alle Apps‘ bzw. ‚?v=‘ – jede App lädt ihre feste Fassung`);
  // R-10.1: Feldnamen des Abgleichberichts in der App-Richtlinie = labels in index.html
  const labels = html.match(/labels:\s*\{([^}]*)\}/)?.[1];
  const listed = guideApp.match(/Feldnamen im Abgleichbericht \(`labels`\): ([^.]*)/)?.[1];
  if (labels && listed) {
    const inCode = new Set([...labels.matchAll(/'([^']+)'/g)].map(m => m[1]));
    for (const w of listed.split(/,|;/).map(s => s.replace(/^\s*je Tag\s*/, '').trim()).filter(Boolean))
      if (!inCode.has(w)) E(`R-10.1: Designrichtlinie ${app} nennt im Abgleichbericht das Feld ‚${w}‘, die App heißt es anders`);
  }
  // Seit 4.36.0 (APD-78): das Nummernschema (Zusammenarbeit 2.4)
  errors.push(...checkSchema(appDir, app));
  // Seit 4.39.0 (APD-84): der Kasten ‚Jede Antwort‘
  errors.push(...checkKasten(appDir, app));
  // Seit 4.60.4 (APD-135 Pakete 1 und 3): ausgelagerte Versionsgeschichten, Kasten ‚Immer‘, ‚Verpflichtend‘ ohne Wiederholung
  errors.push(...checkVersionsgeschichte(appDir, app));
  // Seit 4.67.2 (P-118/F-2): ‚Schaltfläche‘, nie das Sperrwort (R-10.9)
  errors.push(...checkBegriffe(appDir, app));
  // Seit 5.1.0 (APD-158): die Backlog-Köpfe aus tools/backlog.mjs (Zusammenarbeit 0 Nr. 15, 2.4 ‚Lesen‘)
  errors.push(...checkBacklogHeads(appDir, app));
  return errors;
}

// Seit 5.1.0 (APD-158, Klärung notes/APD-158 0014 Klärung.md, Testfall-Liste APD-158/T-1 bis T-5; Zusammenarbeit 0 Nr. 15, 2.4 ‚Lesen‘): die Ausgabe von
// tools/backlog.mjs – aufgerufen wie aus der App (node ../AppDesign/tools/backlog.mjs, Unterprozess im Ordner der App; das Werkzeug gehört nicht zur
// festen Fassung) – gegen die Backlogs selbst gelesen (AppDesign, die App, ReiseLogBuch-Import, soweit vorhanden):
// APD-158/T-1 jede Nummer aus 0.–3. steht genau einmal in der Ausgabe (als Zeile ‚Nr · …‘, als ganze Zeile eines Usertests oder in ‚Später‘);
// APD-158/T-2 ‚Nächste Version: ‘ mit der Zeile ‚N Punkte bereit‘ wörtlich, jeder Usertest aus 1. mit seiner ganzen Zeile (sonst ‚keine‘);
// APD-158/T-3 jeder Titel höchstens 90 Zeichen, ohne Klammerzusatz mit Leerzeichen davor, nie leer;
// APD-158/T-4 Einzelabruf: die ganze Zeile; unbekannte Nummer: Abbruch mit Meldung und Rückgabewert ≠ 0.
// APD-158/T-5 Gegenprobe: PRUEF_GEGENPROBE=backlog:APD-158/T-5 nimmt einen Eintrag aus der Ausgabe – T-1 wird rot (lauf.mjs --gegenprobe backlog).
// Seit 5.16.0 (APD-175, notes/APD-175 0054 Entscheidungsvorlage.md): Einzelabruf eines Schritts (APD-n/X-m) – das Werkzeug läuft als Kopie neben einem
// Probe-Backlog im Notizordner (Schritte APD-135/B-3.31, APD-135/B-3.3.1 und APD-135/B-3.3 unter ‚0.‘, das Thema APD-135 unter ‚2.‘):
// APD-175/T-1 APD-135/B-3.3 gibt seine ganze Zeile aus, Rückgabewert 0; APD-175/T-2 die Zeilen von APD-135/B-3.31 und APD-135/B-3.3.1 trifft er nicht;
// APD-175/T-3 ein unbekannter Schritt bricht mit Meldung ab, Rückgabewert ≠ 0. Gegenprobe backlog:APD-175/T-1: die alte Zeile (nur APD-n) – T-1 wird rot.
export const GEGENPROBEN_BACKLOG = { 'APD-158/T-5': { was: 'ein Eintrag fehlt in der Ausgabe', zeichen: /APD-158\/T-1 .*0-mal/ },
  'APD-175/T-1': { was: 'Einzelabruf nur für Themen', zeichen: /APD-175\/T-1 / } };
export function checkBacklogHeads(appDir, app, gp = (process.env.PRUEF_GEGENPROBE || '').match(/^backlog:(APD-\d+\/T-\d+)$/)?.[1]) {
  const errors = [], E = (t, text) => errors.push(`${t} ${text} (Zusammenarbeit 2.4 ‚Lesen‘)`);
  const ad = new URL('../AppDesign/', appDir), werkzeug = fileURLToPath(new URL('tools/backlog.mjs', ad));
  if (!existsSync(werkzeug)) { E('APD-158/T-1', 'tools/backlog.mjs fehlt in AppDesign'); return errors; }
  const rufe = (...args) => { try { return { rc: 0, out: execFileSync(process.execPath, [werkzeug, ...args], { cwd: fileURLToPath(appDir), encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }), err: '' }; }
    catch (e) { return { rc: e.status ?? 1, out: String(e.stdout ?? ''), err: String(e.stderr ?? e.message) }; } };
  const r = rufe();
  if (r.rc) { E('APD-158/T-1', `node ../AppDesign/tools/backlog.mjs bricht ab (Rückgabewert ${r.rc}): ${r.err.trim().slice(0, 200)}`); return errors; }
  let ausgabe = r.out;
  if (gp === 'APD-158/T-5') ausgabe = ausgabe.replace(/^ {4}[A-Z]+-\d+ · .*\n/m, '');   // Gegenprobe: ein Eintrag fällt weg
  const bloecke = new Map(ausgabe.split(/\n\n+/).map(b => [b.split('\n')[0].split(' · ')[0], b]));
  const flucht = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const read = u => { try { return readFileSync(u, 'utf8'); } catch { return null; } };
  const repos = [['AppDesign', ad], [app, appDir], ['ReiseLogBuch-Import', new URL('../ReiseLogBuch-Import/', appDir)]]
    .filter(([, u], i, a) => existsSync(fileURLToPath(u)) && a.findIndex(x => x[1].href === u.href) === i);
  let einzel = null, hoechste = 0;
  for (const [name, u] of repos) {
    const text = read(new URL('BACKLOG.md', u)), block = bloecke.get(name);
    if (!block) { E('APD-158/T-1', `${name}: kein Block in der Ausgabe von tools/backlog.mjs`); continue; }
    if (text === null) { if (block.trimEnd() !== `${name} · noch kein Backlog`) E('APD-158/T-1', `${name} ohne BACKLOG.md: statt ‚${name} · noch kein Backlog‘ steht ‚${block.split('\n')[0]}‘`); continue; }
    for (const m of text.matchAll(/\bAPD-(\d+)\b/g)) hoechste = Math.max(hoechste, +m[1]);
    // die Backlog-Datei selbst gelesen – unabhängig vom Werkzeug
    const teile = {};
    for (const a of text.split(/\n## Erledigt/)[0].split(/\n## (?=[0-3]\. )/).slice(1)) teile[a[0]] = a.split('\n');
    const zeilen = block.split('\n');
    const nrZeilen = k => (teile[k] || []).filter(z => /^\| [A-Z]+-\d+/.test(z));
    const nr = z => z.match(/^\| ([^|]+?) \|/)[1];
    // APD-158/T-1
    const spaeter = (zeilen.find(z => /^ {2}Später \(\d+\): /.test(z)) || '').replace(/^ {2}Später \(\d+\): /, '').split(', ');
    for (const k of ['0', '1', '2', '3']) for (const z of nrZeilen(k)) {
      const n = nr(z), re = new RegExp(`^ {4}(?:\\| )?${flucht(n)}(?: ·| \\|)`);
      const anzahl = zeilen.filter(x => re.test(x)).length + spaeter.filter(x => x === n).length;
      if (anzahl !== 1) E('APD-158/T-1', `${name}: ${n} (Abschnitt ${k}.) steht ${anzahl}-mal in der Ausgabe von tools/backlog.mjs – genau einmal`);
      if (!einzel && k !== '1') einzel = [n, z];
    }
    // APD-158/T-2
    const bereit = (teile['0'] || []).find(z => /^\S.*\bPunkte? bereit\b/.test(z))?.trim();
    if (!bereit) E('APD-158/T-2', `${name}: BACKLOG.md ohne Zeile ‚N Punkte bereit‘ in ‚0. Nächste Version‘`);
    else if (!zeilen.includes(`  Nächste Version: ${bereit}`)) E('APD-158/T-2', `${name}: ‚Nächste Version: ${bereit}‘ fehlt wörtlich in der Ausgabe`);
    const tests = nrZeilen('1');
    if (!tests.length && !zeilen.includes('  Auf iPad und iPhone prüfen: keine')) E('APD-158/T-2', `${name}: ohne Usertest fehlt ‚Auf iPad und iPhone prüfen: keine‘`);
    for (const z of tests) if (!zeilen.includes(`    ${z.trim()}`)) E('APD-158/T-2', `${name}: Usertest ${nr(z)} steht nicht mit seiner ganzen Zeile in der Ausgabe`);
    // APD-158/T-3
    for (const z of zeilen.filter(x => /^ {4}[A-Z]+-\d+ · /.test(x))) {
      const t = z.trim().split(' · ').slice(2, -1).join(' · ');
      if (!t.trim()) E('APD-158/T-3', `${name}: ${z.trim().split(' · ')[0]} ohne Titel`);
      if ([...t].length > 90) E('APD-158/T-3', `${name}: Titel von ${z.trim().split(' · ')[0]} hat ${[...t].length} Zeichen – höchstens 90`);
      if (/ \(/.test(t)) E('APD-158/T-3', `${name}: Titel von ${z.trim().split(' · ')[0]} mit Klammerzusatz: ‚${t}‘`);
    }
  }
  // APD-158/T-4
  if (einzel) {
    const e = rufe(einzel[0]);
    if (e.rc || e.out.trim() !== einzel[1].trim()) E('APD-158/T-4', `node ../AppDesign/tools/backlog.mjs ${einzel[0]} gibt nicht die ganze Zeile aus (Rückgabewert ${e.rc}): ‚${e.out.trim().slice(0, 80)}‘`);
  }
  const fehlt = `APD-${hoechste + 1}`, f = rufe(fehlt);
  if (!f.rc || !f.err.includes(fehlt)) E('APD-158/T-4', `node ../AppDesign/tools/backlog.mjs ${fehlt} (unbekannt) bricht nicht mit Meldung ab (Rückgabewert ${f.rc})`);
  // APD-175/T-1 bis T-3
  const probe = mkdtempSync(join(tmpdir(), 'backlog-'));
  try {
    const kopie = join(probe, 'AppDesign/tools/backlog.mjs'), schritt = '| APD-135/B-3.3 | 1 | **Schritt** (Probe) | 21.12.2026 |';
    let code = readFileSync(werkzeug, 'utf8');
    if (gp === 'APD-175/T-1') code = code.replace(/^const NUMMER = .*$/m, 'const NUMMER = /^[A-Z]+-\\d+$/;');
    mkdirSync(dirname(kopie), { recursive: true }); writeFileSync(kopie, code);
    writeFileSync(join(probe, 'AppDesign/BACKLOG.md'), `# Backlog\n\n## 0. Nächste Version\n\n3 Punkte bereit.\n\n| Nr. | Prio | Thema | bereit seit |\n|---|---|---|---|\n` +
      `| APD-135/B-3.31 | 1 | **Anderer Schritt** | 21.12.2026 |\n| APD-135/B-3.3.1 | 1 | **Unterschritt** | 21.12.2026 |\n${schritt}\n\n` +
      `## 2. In Klärung\n\n| Nr. | Prio | Thema | Status |\n|---|---|---|---|\n| APD-135 | 1 | **Thema** | offen |\n`);
    const einzeln = nr => { const p = spawnSync(process.execPath, [kopie, nr], { encoding: 'utf8' }); return { rc: p.status, out: p.stdout.trim(), err: p.stderr }; };
    const s = einzeln('APD-135/B-3.3');
    if (/B-3\.31|B-3\.3\.1/.test(s.out)) E('APD-175/T-2', `der Einzelabruf APD-135/B-3.3 trifft einen anderen Schritt: ‚${s.out.slice(0, 80)}‘`);
    else if (s.rc || s.out !== schritt) E('APD-175/T-1', `der Einzelabruf APD-135/B-3.3 gibt nicht die ganze Zeile aus (Rückgabewert ${s.rc}): ‚${(s.out || s.err).trim().slice(0, 80)}‘`);
    const u = einzeln('APD-135/B-9.9');
    if (!u.rc || !u.err.includes('APD-135/B-9.9')) E('APD-175/T-3', `ein unbekannter Schritt bricht nicht mit Meldung ab (Rückgabewert ${u.rc})`);
  } finally { rmSync(probe, { recursive: true, force: true }); }
  return errors;
}

// Seit 4.60.4 (APD-135/W-18, W-31; Testfall-Liste `notes/APD-135 Pakete 1 und 3 Testfall-Liste.md` APD-135/M-1 bis M-4):
// M-1 Zusammenarbeit, Designmodell und beide CLAUDE.md haben unter ‚## Versionsgeschichte‘ nur den Verweis, keine Tabellenzeile;
// M-2 die Datei daneben (`… Versionsgeschichte.md`) gibt es, ihre erste Zeile ist die eigene Version der Datei;
// M-3 der Kasten ‚Immer‘ nennt Nr. 21, 22, 1, 8, 27, 29 und 19; M-4 ‚Verpflichtend‘ der AppDesign-CLAUDE.md wiederholt keine Regel (kein ‚Nr. n‘).
// Gegenprobe: PRUEF_GEGENPROBE=schema:APD-135/T-n (lauf.mjs --gegenprobe schema).
export const IMMER_PFLICHTEN = ['Nr. 21', 'Nr. 22', 'Nr. 1', 'Nr. 8', 'Nr. 27', 'Nr. 29', 'Nr. 19'];
export function checkVersionsgeschichte(appDir, app, gp = (process.env.PRUEF_GEGENPROBE || '').match(/^schema:APD-135\/(M-\d+)$/)?.[1]) {
  const errors = [], E = t => errors.push(t);
  const ad = new URL('../AppDesign/', appDir);
  const read = (base, f) => { try { return readFileSync(new URL(f, base), 'utf8'); } catch { return ''; } };
  const version = text => text.match(/\*\*Version (\d+\.\d+\.\d+)\*\*/)?.[1];
  const paare = [['Zusammenarbeit allgemein', ad, 'Zusammenarbeitsmodell.md', 'Zusammenarbeitsmodell Versionsgeschichte.md'],
    ['Designmodell', ad, 'Designmodell.md', 'Designmodell Versionsgeschichte.md'],
    ['AppDesign CLAUDE.md', ad, 'CLAUDE.md', 'CLAUDE Versionsgeschichte.md'], [`${app} CLAUDE.md`, appDir, 'CLAUDE.md', 'CLAUDE Versionsgeschichte.md']];
  for (const [name, base, f, vg] of paare) {
    let t = read(base, f), g = read(base, vg);
    if (gp === 'M-1' && name === 'Zusammenarbeit allgemein') t += '\n| 9.9.9 | 01.01.2026 | Neben | Gegenprobe |\n';
    if (gp === 'M-2' && name === 'AppDesign CLAUDE.md') g = g.replace(/^\| \d+\.\d+\.\d+ \|/m, '| 0.0.0 |');
    const teil = t.split(/\n## Versionsgeschichte\n/)[1];
    if (teil === undefined) { E(`APD-135/M-1 ${name}: ohne ‚## Versionsgeschichte‘`); continue; }
    if (/^\| \d+\.\d+\.\d+ \|/m.test(teil) || !teil.includes(`\`${vg}\``)) E(`APD-135/M-1 ${name}: Versionsgeschichte nicht ausgelagert – unter ‚## Versionsgeschichte‘ nur der Verweis auf \`${vg}\` (Designmodell 11)`);
    const erste = g.match(/^\| (\d+\.\d+\.\d+) \|/m)?.[1];
    if (!g) E(`APD-135/M-2 ${name}: \`${vg}\` fehlt`);
    else if (erste !== version(t)) E(`APD-135/M-2 ${name}: erste Zeile in \`${vg}\` ist ${erste || 'keine Version'}, die Datei hat Version ${version(t)} – jede neue Version bekommt dort eine Zeile`);
  }
  let collab = read(ad, 'Zusammenarbeitsmodell.md');
  if (gp === 'M-3') collab = collab.replace('Testfall-Liste vor jedem Bau (Nr. 1) ·', '(Gegenprobe) ·');
  const immer = collab.match(/\n> \*\*Immer:\*\*([\s\S]*?)\n>\n/)?.[1] || '';
  for (const x of IMMER_PFLICHTEN) if (!new RegExp(`(?<![\\d.])${x.replace('.', '\\.')}(?![\\d])`).test(immer)) E(`APD-135/M-3 Zusammenarbeit: der Kasten ‚Immer‘ nennt ${x} nicht`);
  let pflicht = read(ad, 'CLAUDE.md').split(/\n## Verpflichtend\n/)[1]?.split(/\n## /)[0] ?? '';
  if (gp === 'M-4') pflicht += ' (0 Nr. 21)';
  if (/Nr\. \d/.test(pflicht)) E(`APD-135/M-4 AppDesign CLAUDE.md: ‚Verpflichtend‘ wiederholt Regeln (‚${pflicht.match(/[^\n]{0,40}Nr\. \d+[^\n]{0,5}/)[0].trim()}‘) – dort nur der Verweis auf den Kasten der Zusammenarbeit`);
  return errors;
}

// Seit 4.55.0 (APD-123/D-9, Wortlaut notes/APD-123 Zusammenarbeit ohne Regelwächter Wortlaut.md APD-123/V-1, V-2, D-1 bis D-12; ersetzt
// checkNachFenster, APD-113/M-11; seit 4.57.0 APD-125/V-1 bis V-3 ‚Datei vor jeder Kachel‘, APD-125/B-1): Kasten Punkt 3 bis 5, 0 Nr. 11, 15, 26, 28, 29, 2.1, 2.2, 2.3 und 2.8 im neuen Wortlaut; keine Fenster
// ‚… anzeigen?‘, kein **W**, keine Uhrzeit- und Zeitzeile mehr außerhalb der Versionsgeschichte. Gegenprobe: PRUEF_GEGENPROBE=schema:APD-123/K-1.
// Seit 5.10.0 (APD-170/M-2, Zusammenarbeit 3.26.0): 0 Nr. 15 im neuen Wortlaut (mit Auftrag und ohne offenen Usertest beginnt die Arbeit sofort).
export function checkKachel(collab, gp = (process.env.PRUEF_GEGENPROBE || '') === 'schema:APD-123/K-1') {
  const errors = [], E = t => errors.push(`APD-123/K-1 Zusammenarbeit: ${t}`);
  let t = collab.split(/\n## Versionsgeschichte/)[0];
  if (gp) t = t.replace('im Chat und als Datei. Ohne Auftrag', 'als Fenster ‚Lagebild bereit – anzeigen?‘. Ohne Auftrag');   // seit 5.10.0 (APD-170/M-2) am neuen Wortlaut von 0 Nr. 15
  const flach = x => x.replace(/\n>?[ \t]*/g, ' ');
  const teil = (von, bis) => flach(t.split(von)[1]?.split(bis)[0] || '');
  const kasten = flach(t.split('> **Jede Antwort**')[1]?.split('\n\nZiel:')[0] || ''), null0 = teil(/\n## 0\. /, /\n## 1\. /);
  const nr = n => null0.match(new RegExp(`(?:^| )${n}\\. (.*?)(?= \\d+\\. |$)`))?.[1] || '';
  const p = n => kasten.match(new RegExp(` ${n}\\. (.*?) ${n + 1}\\. `))?.[1] || '';
  const soll = [['Kasten Punkt 3', p(3), ['**Kachel mit Push:**', 'nach einem Neustart des Arbeitsprozesses', 'Ich schreibe im Chat']],
    ['Kasten Punkt 4', p(4), ['**Datei vor jeder Kachel:**', 'SendUserFile', 'ohne Ausnahme', 'ohne Link']], ['Kasten Punkt 5', p(5), ['‚(Kontext N)‘', 'nie geschätzt']],
    ['0 Nr. 11', nr(11), ['danach das Fenster zur Rückmeldung']], ['0 Nr. 15', nr(15), ['im Chat und als Datei', 'eine **eigene Antwort** mit der Startfrage', 'das Fenster kommt mit der ersten Frage zur Arbeit']],   // seit 5.10.0 (APD-170/M-2)
    ['0 Nr. 26', nr(26), ['entfällt (APD-123)']], ['0 Nr. 28', nr(28), ['‚(Kontext N)‘', 'Prüfung: Selbstkontrolle']], ['0 Nr. 29', nr(29), ['im Chat, danach das Fenster']],
    ['2.1', teil('\n### 2.1 ', '\n### 2.2 '), ['**Die Datei davor, das Fenster danach:**', 'SendUserFile', 'vor jedem Fenster', 'ohne Link']],
    ['2.2', teil('\n### 2.2 ', '\n### 2.3 '), ['Kontextstand', '‚(Kontext N)‘', '⚠ Übergabe fällig']],
    ['2.3', teil('\n### 2.3 ', '\n### 2.4 '), ['in der Kachel']], ['2.8', teil('\n### 2.8 ', /\n---/), ['Abgeschaltet (APD-123']]];
  for (const [wo, text, woerter] of soll) for (const w of woerter) if (!text.includes(w)) E(`${wo} ohne ‚${w}‘`);
  for (const [re, was] of [[/bereit – anzeigen\?|Bericht und Testfälle anzeigen\?|Wortlaut … anzeigen\?/, 'Fenster ‚… anzeigen?‘'], [/\*\*W\*\*/, '**W** (Regelwächter)'],
    [/Uhrzeitzeile (?:\(0 Nr\. 26|liefert)|Erste Zeile jeder Ausgabe/, 'Uhrzeitzeile als Pflicht'], [/Zeitzeile von `messung\.mjs`|Zeit und Token \(Pflicht/, 'Zeitzeile als Pflicht']])
    if (re.test(flach(t))) E(`${was} steht noch im Text`);
  return errors;
}

// Seit 4.67.2 (P-118/F-2, R-10.9, Designmodell 6; Testfall-Liste notes/0150 Bau-Frage 4.67.2.md P-118/Z-1 bis Z-6): ein antippbares
// Bedienelement heißt in allen Texten ‚Schaltfläche‘ – nie ‚Knopf‘ bzw. ‚Knöpfe‘, auch nicht in Zusammensetzungen. Geprüft werden die lebenden
// Texte von AppDesign (Doku, Arbeitsstand vN/ – seit 5.0.0 v5/ –, Katalog, Prüfungen, Werkzeug, Vorlage) und der App (Doku, index.html, Prüfungen); ausgenommen sind
// Geschichte (CHANGELOG, Versionsgeschichten, VERLAUF, ‚Erledigt‘ im Backlog, ZUORDNUNG.md), die festen Fassungen, notes/ und Namen im Code
// (in Doku zwischen Backticks; im Code ein Name ohne Umlaut, der nicht mit dem großen Wort beginnt – `checkMehrKnopf`, `bk-knoepfe`), Dateinamen
// (Messungen) und das Sperrwort in Anführungszeichen (Regeltext). Gegenprobe: PRUEF_GEGENPROBE=begriffe:P-118/Z-3a bis Z-3c (lauf.mjs --gegenprobe begriffe).
const SPERR = 'Kn' + 'opf', SPERR_RE = /[\p{L}\w-]*[Kk]n(?:o|ö|oe)pf[\p{L}\w-]*/gu;
export const GEGENPROBEN_BEGRIFFE = Object.fromEntries([
  ['P-118/Z-3a', 'Kommentar in v5/ui.js', 'v5/ui.js'], ['P-118/Z-3b', 'Mehrzahl im Designmodell', 'Designmodell'],
  ['P-118/Z-3c', 'Zusammensetzung im Katalog', 'catalog/'],
].map(([f, was, wo]) => [f, { was, zeichen: new RegExp('R-10.9 .*' + wo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) }]));
export function begriffTreffer(text, doku) {
  const treffer = [];
  text.split('\n').forEach((zeile, i) => {
    let z = zeile.replace(/[‚'"„]Kn(?:opf|öpfe)[‘'"“]/g, '');   // das Sperrwort in Anführungszeichen (Regeltext) – kein Treffer
    if (doku) z = z.replace(/`[^`]*`/g, '');   // Namen im Code stehen in Doku zwischen Backticks
    z = z.replace(/\S*[Kk]n(?:o|ö)pf[^'"`\n]*?\.(?:txt|json|png|jpe?g)\b|\d{4}-\d\d-\d\d [^'"`\n]*?[Kk]n(?:o|ö)pf[^'"`\n]*/g, '');   // Dateinamen (z. B. Messungen) bleiben (Zusammenarbeit 1)
    for (const m of z.matchAll(SPERR_RE)) {
      const w = m[0];
      // im Code: Namen sind englisch oder ASCII – ein Treffer ohne Umlaut, der nicht mit dem großen Wort beginnt (auch nach Bindestrich), ist ein Name
      if (!doku && !/ö/.test(w) && !/(?:^|-)Kn(?:o|oe)pf/.test(w)) continue;
      treffer.push({ zeile: i + 1, wort: w });
    }
  });
  return treffer;
}
export function checkBegriffe(appDir, app, gp = (process.env.PRUEF_GEGENPROBE || '').match(/^begriffe:(P-118\/Z-3[abc])$/)?.[1]) {
  const errors = [];
  const ad = new URL('../AppDesign/', appDir);
  const read = u => { try { return readFileSync(u, 'utf8'); } catch { return ''; } };
  const ls = (base, dir, re) => { try { return readdirSync(new URL(dir, base)).filter(f => re.test(f)).map(f => dir + f); } catch { return []; } };
  const geschichte = /CHANGELOG|Versionsgeschichte|VERLAUF|ZUORDNUNG/;
  const dateien = [];
  for (const [base, name] of [[ad, 'AppDesign'], [appDir, app]]) {
    const liste = [...ls(base, '', /\.md$/), ...ls(base, '', /^index\.html$/), ...(name === 'AppDesign' ? ls(base, arbeitsOrdner(base) + '/', /\.(js|css)$/) : []), ...ls(base, 'catalog/', /\.(js|html|css|md)$/),
      ...ls(base, 'tests/', /\.(mjs|md|sh)$/), ...ls(base, 'tools/', /\.(mjs|md)$/), ...ls(base, 'template/', /\.(html|md|js)$/)];
    for (const f of liste) if (!geschichte.test(f) && !(name !== 'AppDesign' && /README - (Designrichtlinie|Zusammenarbeit) allgemein\.md$/.test(f))) dateien.push([base, name, f]);
  }
  const seen = new Set();
  for (const [base, name, f] of dateien) {
    const u = new URL(f, base).href; if (seen.has(u)) continue; seen.add(u);
    let text = read(new URL(f, base));
    if (/BACKLOG\.md$/.test(f)) text = text.split(/\n## Erledigt/)[0];
    if (name === 'AppDesign' && gp === 'P-118/Z-3a' && f === `${arbeitsOrdner(base)}/ui.js`) text += `\n// Gegenprobe: der ${SPERR} der Kopfzeile`;
    if (name === 'AppDesign' && gp === 'P-118/Z-3b' && f === 'Designmodell.md') text += `\nGegenprobe: alle Kn` + `öpfe heben sich.`;
    if (name === 'AppDesign' && gp === 'P-118/Z-3c' && f === 'catalog/sourcehighlight.js') text += `\n// Gegenprobe: der Mehr-${SPERR}`;
    for (const t of begriffTreffer(text, /\.md$/.test(f)))
      errors.push(`R-10.9 ${name} \`${f}\` Zeile ${t.zeile}: ‚${t.wort}‘ – ein antippbares Bedienelement heißt ‚Schaltfläche‘ (Designmodell 6)`);
  }
  return errors;
}

// Seit 4.39.0 (APD-84/M-7, Testfall-Liste notes/APD-84 APD-83 Testfall-Liste.md APD-84/C-1 bis C-5): Abschnitt 0 der Zusammenarbeit
// beginnt mit dem Kasten ‚Immer‘ und ‚Jede Antwort‘, der jede Pflicht jeder Antwort nennt; beide CLAUDE.md und 0 Nr. 15 lassen zu Beginn
// die ganze Zusammenarbeit lesen; jede Pflicht in 0 nennt ihre Prüfung. Gegenprobe: PRUEF_GEGENPROBE=schema:APD-84/C-n.
// seit 4.55.0 (APD-123): ohne Nr. 26 (Uhrzeitzeile entfällt) und 2.2 (Zeitzeile entfällt; ‚(Kontext N)‘ steht in Punkt 5 mit Nr. 21, 28)
export const KASTEN_PFLICHTEN = ['Nr. 21', 'Nr. 22', 'Nr. 8', 'Nr. 27', 'Nr. 28', 'Nr. 11', 'Nr. 13', '2.1', '2.3', '2.4', 'Abschnitt 1'];
export function checkKasten(appDir, app, gp = (process.env.PRUEF_GEGENPROBE || '').match(/^schema:APD-84\/(C-\d+)$/)?.[1]) {
  const errors = [], E = t => errors.push(t);
  const ad = new URL('../AppDesign/', appDir);
  const read = (base, f) => { try { return readFileSync(new URL(f, base), 'utf8'); } catch { return ''; } };
  let collab = read(ad, 'Zusammenarbeitsmodell.md');
  const claude = { 'AppDesign CLAUDE.md': read(ad, 'CLAUDE.md'), [`${app} CLAUDE.md`]: read(appDir, 'CLAUDE.md') };
  if (gp === 'C-1') collab = collab.replace('> **Jede Antwort**', '> **Gegenprobe**');
  if (gp === 'C-2') collab = collab.replace(/^> 6\. .*$/m, '> 6. Gegenprobe ohne Backlog-Erinnerung.');
  if (gp === 'C-3') claude['AppDesign CLAUDE.md'] = claude['AppDesign CLAUDE.md'].replace('– die ganze Datei', '– nur Abschnitte 0 und 1 (Gegenprobe)');
  if (gp === 'C-4') collab = collab.replace('**diese ganze Datei** (einmal je Sitzung', 'Abschnitte 0 und 1 (Gegenprobe, einmal je Sitzung');
  if (gp === 'C-5') collab = collab.replace(/(\n28\. [\s\S]*?) Prüfung: Selbstkontrolle\./, '$1 (Gegenprobe)');
  const null0 = collab.split(/\n## 0\. [^\n]*\n/)[1]?.split(/\n## /)[0] || '';
  const kasten = null0.trimStart().split('\n').filter((z, i, a) => a.slice(0, i + 1).every(x => x.startsWith('>'))).join('\n');
  // APD-84/C-1 und C-2
  if (!/^> \*\*Immer:\*\*/.test(kasten) || !/^> \*\*Jede Antwort\*\*/m.test(kasten)) E('APD-84/C-1 Zusammenarbeit: Abschnitt 0 beginnt nicht mit dem Kasten ‚Immer‘ und ‚Jede Antwort‘');
  else for (const x of KASTEN_PFLICHTEN) if (!new RegExp(`(?<![\\d.])${x.replace('.', '\\.')}(?![\\d])`).test(kasten)) E(`APD-84/C-2 Zusammenarbeit: der Kasten ‚Jede Antwort‘ nennt ${x} nicht`);
  // APD-84/C-3 und C-4
  for (const [name, t] of Object.entries(claude)) {
    const z = t.split(/\n## Zuerst lesen/)[1]?.split(/\n## /)[0].split(/\n(?=\d+\. )/).find(l => /Zusammenarbeit allgemein|Zusammenarbeitsmodell/.test(l)) || '';
    if (!/die ganze Datei/.test(z) || /nur Abschnitte/.test(z)) E(`APD-84/C-3 ${name}: liest zu Beginn nicht die ganze Zusammenarbeit (‚die ganze Datei‘)`);
  }
  const nr = n => null0.match(new RegExp(`\\n${n}\\. ([\\s\\S]*?)(?=\\n\\d+\\. |\\n\\n)`))?.[1] || '';
  if (!/diese ganze Datei/.test(nr(15))) E('APD-84/C-4 Zusammenarbeit 0 Nr. 15: zu Beginn nicht ‚diese ganze Datei‘');
  // APD-84/C-5 jede Pflicht nennt ihre Prüfung
  // seit 4.55.0: eine entfallene Nummer (‚26. entfällt (APD-123).‘) hat keine Prüfung
  for (const m of null0.matchAll(/\n(\d+)\. /g)) if (!/Prüfung|^entfällt/.test(nr(m[1]))) E(`APD-84/C-5 Zusammenarbeit 0 Nr. ${m[1]} ohne ‚Prüfung:‘`);
  return errors;
}

// Seit 4.36.0 (APD-78, Zusammenarbeit allgemein 2.4 ‚Nummern und Präfixe‘, Testfall-Liste `notes/APD-78 Testfall-Liste.md`
// APD-78/S-1 bis S-10): das Nummernschema in allen lebenden Dateien von AppDesign, der App und – wenn es daneben liegt –
// ReiseLogBuch-Import. Ausgenommen: feste Fassungen, Messdaten, Bilder, JSON, ZUORDNUNG.md (Tabelle alt → neu) und das
// Protokoll der Entscheidung (notes/APD-78 Recherche Präfixe.md, notes/APD-78 Testfall-Liste.md) samt Umbau-Skript.
// Gegenprobe: PRUEF_GEGENPROBE=schema:APD-78/S-n baut genau eine Verletzung ein (lauf.mjs --gegenprobe schema).
const ALT = ['Prüf' + 'punkt', 'Prüf' + 'liste', 'Fall' + '-Liste'];
export const GEGENPROBEN_SCHEMA = Object.fromEntries([
  ['S-1', 'unbekanntes Präfix', 'Präfix Q- unbekannt'], ['S-2', 'alte Nummer', 'alte Nummer ' + 'A' + '-12'],
  ['S-3', 'lokaler Buchstabe, der überall gilt', 'lokale Nummer K-1'], ['S-4', 'führende Null', 'führende Null in APD-' + '07'],
  ['S-5', 'ZUORDNUNG doppelt', 'doppelt'], ['S-6', 'Themennummer doppelt', 'APD-80 doppelt'], ['S-7', 'alter Begriff', ALT[1]],
  ['S-8', 'CHANGELOG ohne Testfälle P-n', 'Testfälle P-n'], ['S-9', 'toter Verweis in notes/', 'APD-99 fehlt'],
  ['S-10', 'Präfix fehlt in der Tabelle', 'Präfix RLB-'],
].map(([s, was, z]) => ['APD-78/' + s, { was, zeichen: new RegExp('APD-78/' + s + ' .*' + z.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) }]).concat([
  // seit 4.39.0 (APD-84/C-1 bis C-5): der Kasten ‚Jede Antwort‘ (checkKasten)
  ['C-1', 'Kasten fehlt', 'Kasten'], ['C-2', 'Pflicht fehlt im Kasten', 'nennt 2.4 nicht'], ['C-3', 'CLAUDE.md liest nur 0 und 1', 'ganze Zusammenarbeit'],
  ['C-4', '0 Nr. 15 ohne ganze Datei', 'ganze Datei'], ['C-5', 'Pflicht ohne Prüfung', 'Nr. 28 ohne'],
].map(([c, was, z]) => ['APD-84/' + c, { was, zeichen: new RegExp('APD-84/' + c + ' .*' + z) }])).concat([
  // seit 4.55.0 (APD-123/K-1, ersetzt APD-113/M-11): der Wortlaut ‚Kachel am Ende, alles zum Lesen davor‘ (checkKachel)
  ['APD-123/K-1', { was: 'alter Wortlaut ‚Lagebild bereit – anzeigen?‘', zeichen: /APD-123\/K-1 .*anzeigen\?/ }]]).concat([
  // seit 4.60.4 (APD-135/M-1 bis M-4): ausgelagerte Versionsgeschichten, Kasten ‚Immer‘, ‚Verpflichtend‘ (checkVersionsgeschichte)
  ['M-1', 'Tabellenzeile im Regeltext', 'Zusammenarbeit allgemein: Versionsgeschichte nicht ausgelagert'],
  ['M-2', 'erste Zeile ohne die eigene Version', 'AppDesign CLAUDE.md: erste Zeile .* ist 0\\.0\\.0'],
  ['M-3', 'Kasten ‚Immer‘ ohne Nr. 1', 'nennt Nr\\. 1 nicht'], ['M-4', '‚Verpflichtend‘ wiederholt eine Regel', 'wiederholt Regeln'],
].map(([t, was, z]) => ['APD-135/' + t, { was, zeichen: new RegExp('APD-135/' + t + ' .*' + z) }])).concat([
  // seit 4.63.0 (APD-135/Z-8, Z-9, C-6): eine Regelnummer zählt nur in einer Meldung einer Prüfdatei des Prüflaufs (checkCatalog)
  ['APD-135/Z-8', { was: 'R-5.6 nur noch im Kommentar', zeichen: /Katalog R-5\.6 hat keine Meldung in einer Prüfdatei des Prüflaufs/ }],
  ['APD-135/Z-9', { was: 'R-5.6 nur außerhalb des Prüflaufs', zeichen: /Katalog R-5\.6 hat keine Meldung in einer Prüfdatei des Prüflaufs/ }]]).concat([
  // seit 5.0.0 (APD-153/T-2): eine Stelle der Gegenprobe-Tabellen umbenannt (checkGegenproben)
  ['APD-153/T-2', { was: 'Stelle der Gegenprobe wischen:W-97 umbenannt', zeichen: /APD-153\/T-2 .*W-97/ }]]));
export function checkSchema(appDir, app, gp = (process.env.PRUEF_GEGENPROBE || '').match(/^schema:APD-78\/(S-\d+)$/)?.[1]) {
  const errors = [], E = t => errors.push(t);
  const ad = new URL('../AppDesign/', appDir);
  const repos = [['AppDesign', ad], [app, appDir], ['ReiseLogBuch-Import', new URL('../ReiseLogBuch-Import/', appDir)]]
    .filter(([n, u], i, a) => existsSync(fileURLToPath(new URL('.git', u))) && a.findIndex(x => x[1].href === u.href) === i);
  const historisch = f => f === 'ZUORDNUNG.md' || f === 'tools/umbenennen.mjs' || /^notes\/APD-78 (Recherche Präfixe|Testfall-Liste)\.md$/.test(f);
  const daten = f => /^fassung\/|node_modules\/|(^|\/)recordings\/|Messungen\/|(^|\/)out\/|\.(png|jpe?g|gif|heic|pdf|ico|webp|json)$/i.test(f);
  const text = {};
  for (const [r, u] of repos) {
    const fs = execFileSync('git', ['-C', fileURLToPath(u), 'ls-files', '-z', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' }).split('\0');
    for (const f of fs.filter(f => f && !daten(f) && !historisch(f))) try { text[`${r}/${f}`] = readFileSync(new URL(f, u), 'utf8'); } catch {}
  }
  let zu = ''; try { zu = readFileSync(new URL('ZUORDNUNG.md', ad), 'utf8'); } catch { E('APD-78/S-5 ZUORDNUNG.md fehlt in AppDesign'); }
  const collabKey = 'AppDesign/Zusammenarbeitsmodell.md';
  // Gegenproben
  const plus = (k, t) => { text[k] = (text[k] || '') + t; };
  if (gp === 'S-1') plus('AppDesign/BACKLOG.md', '\nGegenprobe Q-5 ohne Elternnummer\n');
  if (gp === 'S-2') plus('AppDesign/CHANGELOG.md', '\nGegenprobe ' + 'A' + '-12\n');
  if (gp === 'S-3') text['AppDesign/notes' + '/APD-99 Testfall-Liste.md'] = '| K-1 | Gegenprobe |\n';
  if (gp === 'S-4') plus('AppDesign/CHANGELOG.md', '\nGegenprobe APD-' + '07\n');
  if (gp === 'S-5') zu = zu.replace(/(\n## 2\. [^\n]*\n(?:[^\n]*\n)*?)(\| E-\d+ \|[^\n]*\n)/, '$1$2$2');
  if (gp === 'S-6') text['AppDesign/BACKLOG.md'] = (text['AppDesign/BACKLOG.md'] || '').replace('\n## Erledigt', '\n| APD-80 | 3 | Gegenprobe | offen |\n| APD-80 | 3 | Gegenprobe | offen |\n\n## Erledigt');
  if (gp === 'S-7') plus('AppDesign/CHANGELOG.md', '\nGegenprobe ' + ALT[1] + '\n');
  if (gp === 'S-9') plus('AppDesign/CHANGELOG.md', '\nGegenprobe `' + 'notes' + '/APD-99 fehlt.md`\n');
  if (gp === 'S-10') text[collabKey] = (text[collabKey] || '').replace(/\n\| \*\*RLB-n\*\* \|[^\n]*/, '');
  // Präfixe, die überall gelten: die Tabelle in Zusammenarbeit 2.4
  const tabelle = (text[collabKey] || '').split('**Nummern und Präfixe**')[1]?.split('\n### ')[0] || '';
  const global = new Set([...tabelle.matchAll(/^\| \*\*([A-Z]{1,3})-/gm)].map(m => m[1]));
  const doku = k => /(^|\/)(BACKLOG|CHANGELOG|CLAUDE|README|PROMPT|ERKENNTNISSE|UEBERGABE)\.md$|\/(?:README - [^/]*|(?:Designmodell|Zusammenarbeitsmodell|Zentralkern-Architektur)(?: Versionsgeschichte)?)\.md$/.test(k);
  const eltern = /(?:[A-Z]{3}-\d+[a-z]?|[A-Z]{3} \d+\.\d+\.\d+)\/$/, folge = /(?:[A-Z]{3}-\d+[a-z]?|[A-Z]{3} \d+\.\d+\.\d+)\/[A-Z]-?\d+/;
  const fest = t => new Set([...t.matchAll(/^(?:\| ?|- |\d+\. )?\**([A-Z])-(\d+)\b(?![./]\d)|<td[^>]*>\s*([A-Z])-(\d+)\b/gm)].map(m => `${m[1] || m[3]}-${+(m[2] || m[4])}`));
  const neu = { A: n => `APD-${+n}`, T: n => `RLB-${+n} bzw. APD-38/T-${+n} (ZUORDNUNG 4)`, E: () => 'Thema, Usertest oder Version (ZUORDNUNG 2 und 3)', N: n => `I-${+n}` };
  const zaehl = {}, zeigen = (s, k, z, t) => { zaehl[s + k] = (zaehl[s + k] || 0) + 1; if (zaehl[s + k] <= 3) E(`${s} ${k}:${z}: ${t}`); else if (zaehl[s + k] === 4) E(`${s} ${k}: weitere Stellen …`); };
  for (const [k, t] of Object.entries(text)) {
    const f = k.slice(k.indexOf('/') + 1), eigen = /^notes\//.test(f) ? fest(t) : new Set();
    t.split('\n').forEach((l, i) => {
      for (const m of l.matchAll(/(?<![\w.\\-])([A-Z]{1,3})-(\d+)([a-z]?)(?![\w])/g)) {
        const [g, L, n] = m, vor = l.slice(0, m.index), tok = `${L}-${+n}`;
        if (vor.endsWith('/')) continue;
        // APD-78/S-4 führende Null (alte zweistellige Regelnummern bleiben, D8)
        if (/^0\d/.test(n) && L !== 'R') zeigen('APD-78/S-4', k, i + 1, `führende Null in ${g} – ${L}-${+n}`);
        if (L.length > 1) continue;
        // seit 4.59.3 (APD-132, Zusammenarbeit 2.4): steht dieselbe Liste in der Zeile davor mit Elternnummer (APD-54/T-1 bis T-9), genügt die Nummer allein
        if ('ATEN'.includes(L)) { if (!eigen.has(tok) && !(/^notes\//.test(f) && f.includes(` ${tok}`)) && !new RegExp(`(?:[A-Z]{3}-\\d+[a-z]?|[A-Z]{3} \\d+\\.\\d+\\.\\d+)\\/${L}-\\d+`).test(vor)) zeigen('APD-78/S-2', k, i + 1, `alte Nummer ${g} – neu ${neu[L](n)}`); continue; }
        if (global.has(L) || eigen.has(tok) || !doku(k) || folge.test(vor)) continue;
        zeigen('APD-78/S-1', k, i + 1, `Präfix ${L}- unbekannt – mit Elternnummer zitieren (APD-n/${g})`);
      }
      // APD-78/S-7 alte Begriffe
      for (const w of ALT) if (new RegExp(w === ALT[2] ? '(?<!Test)' + w : w).test(l)) zeigen('APD-78/S-7', k, i + 1, `alter Begriff ‚${w}‘ – neu: Zusammenarbeit 2.4 ‚Begriffe‘`);
      // APD-78/S-9 Verweise in notes/ (bis zum Umbau arbeit/ und darin umbau/, ZUORDNUNG 9: CHANGELOG und Apps nennen noch den alten Namen)
      for (const m of l.matchAll(/(?:arbeit|notes)\/([^`'"\n)|\]*]+?\.(?:md|html|mjs|txt|png|jpe?g))/g))
        if (!/…|<|\b(?:APD|RLB|RLI)-n\b|X\.Y/.test(m[1]) && !existsSync(fileURLToPath(new URL('notes/' + m[1].replace(/^umbau\//, 'rebuild/'), ad)))) zeigen('APD-78/S-9', k, i + 1, `Verweis auf notes/${m[1]} – die Datei gibt es nicht`);
    });
    // APD-78/S-3 lokale Testfall-Nummer mit einem Buchstaben, der überall gilt
    if (/^notes\/.*Testfall-Liste/.test(f)) for (const x of eigen) if (global.has(x.split('-')[0]) && !x.startsWith('R-')) zeigen('APD-78/S-3', k, '', `lokale Nummer ${x} verwendet ein Präfix, das überall gilt (${[...global].join(', ')}) – freien Buchstaben wählen (ZUORDNUNG 5)`);
  }
  // APD-78/S-5 ZUORDNUNG.md
  const abschnitt = n => zu.split(new RegExp(`\\n## ${n}\\. `))[1]?.split(/\n## /)[0] || '';
  const zeilen = n => abschnitt(n).split('\n').filter(l => /^\| (?!-)/.test(l)).slice(1).map(l => l.slice(2, -2).split(' | ').map(x => x.trim()));
  const backlog = r => text[`${r}/BACKLOG.md`] || '';
  const alles = Object.values(text).join('\n') + '\n' + zu;
  const gibt = x => {
    if (/^(?:APD|RLB|RLI) \d+\.\d+\.\d+(?:\/[A-Z]-\d+)?$|^(?:Designrichtlinie allgemein|Designmodell|Zusammenarbeit(?: allgemein)?) \d+\.\d+\.\d+$/.test(x)) return true;
    const r = x.startsWith('APD') ? 'AppDesign' : x.startsWith('RLB') ? app : null;
    if (/^P-\d+$/.test(x)) return new RegExp(`${x}(?!\\d)`).test(backlog('AppDesign') + backlog(app));
    return !!r && new RegExp(`(?<![\\w/-])${x}(?!\\d)`).test(backlog(r));
  };
  for (const [n, name] of [[2, 'Erledigt AppDesign'], [3, `Erledigt ${app}`], [7, 'Frühe Nummern']]) {
    const z = zeilen(n); if (!z.length) { E(`APD-78/S-5 ZUORDNUNG.md: Abschnitt ${n} (${name}) fehlt oder ist leer`); continue; }
    const seen = new Set();
    for (const [alt, ziel] of z) {
      if (seen.has(alt)) E(`APD-78/S-5 ZUORDNUNG.md ${name}: ${alt} doppelt`); seen.add(alt);
      for (const x of ziel.split(/, | bis /)) if (!gibt(x)) E(`APD-78/S-5 ZUORDNUNG.md ${name}: ${alt} → ${x} – gibt es im Backlog nicht`);
    }
  }
  for (const [repo, , , , d] of zeilen(4)) if (!['RLB', 'APD-38', 'APD-36', 'Hand'].includes(d)) E(`APD-78/S-5 ZUORDNUNG.md Abschnitt 4: Entscheidung ‚${d}‘ unbekannt (${repo})`);
  // APD-78/S-6 Themennummern: keine doppelte im Backlog, keine Lücke, nie vergebene bleiben frei
  const frei = new Set(zeilen(8).map(([, x]) => x));
  for (const [r] of repos) {
    const b = backlog(r), code = [...b.matchAll(/^\| ([A-Z]{3})-\d+ \|/gm)].map(m => m[1])[0];
    if (!code) continue;
    const aktiv = b.split('\n## Erledigt')[0], nrs = [...aktiv.matchAll(new RegExp(`^\\| (${code}-\\d+) \\|`, 'gm'))].map(m => m[1]);
    for (const x of new Set(nrs.filter((x, i) => nrs.indexOf(x) !== i))) E(`APD-78/S-6 ${r} BACKLOG.md: ${x} doppelt (jede Nummer nur einmal, D1)`);
    const da = new Set();
    for (const m of alles.matchAll(new RegExp(`(?<![\\w/-])${code}-(\\d+)(?: bis (?:${code}-)?(\\d+))?`, 'g'))) for (let k = +m[1]; k <= +(m[2] || m[1]) && k - m[1] < 60; k++) da.add(k);
    const max = Math.max(...[...b.matchAll(new RegExp(`(?<![\\w/-])${code}-(\\d+)`, 'g'))].map(m => +m[1]));
    for (let k = 1; k < max; k++) if (!da.has(k) && !frei.has(`${code}-${k}`)) E(`APD-78/S-6 ${code}-${k} fehlt – Lücke in den Themennummern (neu immer höchste + 1; nie vergeben: ZUORDNUNG 8)`);
    for (const x of frei) if (x.startsWith(code + '-') && new RegExp(`(?<![\\w/-])${x}(?!\\d)`).test(repos.map(([r]) => backlog(r)).join('\n'))) E(`APD-78/S-6 ${x} ist als nie vergeben eingetragen (ZUORDNUNG 8) und steht in einem Backlog`);
  }
  // APD-78/S-10 Tabelle in 2.4 nennt jedes überall geltende Präfix
  const noetig = new Set(['P', 'R', 'G']);
  for (const [r] of repos) for (const m of backlog(r).matchAll(/^\| ([A-Z]{3})-\d+ \|/gm)) noetig.add(m[1]);
  if (repos.some(([r]) => r === 'ReiseLogBuch-Import')) ['I', 'K', 'RLI'].forEach(x => noetig.add(x));
  for (const x of noetig) if (!global.has(x)) E(`APD-78/S-10 Zusammenarbeit 2.4: Präfix ${x}- fehlt in der Tabelle ‚Nummern und Präfixe‘`);
  return errors;
}

// R-1.13 AD-Beans (seit 4.60.0, APD-136; Testfall-Liste notes/APD-30 Wischaktionen Testfall-Liste.md W-72, W-73, W-80): liest die Liste der AD-Beans
// (Designmodell 15) aus der Fassung der App und prüft sie gegen ui.js und design.css derselben Fassung sowie gegen den Code der App (index.html):
//   W-72: je Kennung genau eine Zeile; Anlegen heißt create<Kennung> und steht in ui.js; jedes create… in ui.js, das eine Bean ist (setzt
//         data-ad-bean), steht in der Liste; CSS der Bean nur unter .ad-<kennung>… (jede Regel, die die Bean nennt, zielt auf ihre Klassen)
//   W-73: die App nennt keine Klasse .ad-<kennung>… und keinen inneren Namen der Bean (Namen, die ui.js im Abschnitt der Bean außer Anlegen
//         anlegt) – nur Anlegen, Eigenschaften, Nur lesen, Methoden, Ereignisse
// Gegenprobe W-80: PRUEF_GEGENPROBE=beans:W-80 fügt dem gelesenen index.html eine Regel für .ad-swipeactions-button hinzu – W-73 wird rot.
//   APD-136/V-2 (seit 4.66.0): kein CSS über die id des Elements, auf dem ui.js die Bean anlegt; Gegenprobe PRUEF_GEGENPROBE=beans:V-2.
//   Namen englisch (seit 4.67.0, APD-136, Zusammenarbeit 1 ‚Code englisch, Texte deutsch‘): die Namen der Liste (Kennung, Anlegen, Eigenschaften,
//         Nur lesen, Methoden, Ereignisse) ohne Umlaut und ß und ohne ein Wort der Sperrliste deutscher Namen (auch als Teil eines Namens in
//         camelCase); Grenze: nur Wörter der Sperrliste, den Rest deckt die Selbstkontrolle ab. Gegenprobe PRUEF_GEGENPROBE=beans:englisch
//         (in der ersten Zeile wird ein Name zu ‚schliessen‘) – rot.
//   Seit 5.5.0 (APD-142/S-7, R-1.13): auch serviceworker.js derselben Fassung – ein Dienst im Service Worker (kein DOM): jedes create… dort ist eine Bean und
//         steht in der Liste, Anlegen der Liste steht in ui.js oder serviceworker.js, ohne data-ad-bean; W-73 prüft für eine Bean aus serviceworker.js die
//         sw.js der App (keine inneren Namen).
//   Seit 5.13.0 (APD-135 Schritt 4, AD-Beans appearance und segmentedcontrol; Wortlaut notes/APD-135 0045 Schritt 4 Wortlaut Beans.md): ‚CSS nur unter
//         .ad-<kennung>…‘ (W-72) gilt je Selektor – Listen an den Kommas der obersten Ebene getrennt, die Argumente von :is(), :not(), :where(), :has() je
//         für sich; erlaubt sind (a) eine Klasse der Bean als letzter Teil (wie bisher), (b) ein Zustand der Seite, den die Bean an <html> setzt –
//         der Selektor beginnt mit :root.ad-<kennung>-… (z. B. :root.ad-appearance-dark .menu) –, (c) Elemente, die die App in die Bean gibt: nach einer
//         Klasse der Bean nur noch ein Element mit Typ-Selektor (z. B. .ad-segmentedcontrol-scroll button[aria-pressed="true"]::before). W-73: im Stil der App
//         (<style>) darf nur der Zustand der Seite :root.ad-<kennung>-… stehen, sonst keine Klasse der Bean. Gegenprobe PRUEF_GEGENPROBE=beans:praefix –
//         eine Regel .ad-segmentedcontrol-scroll .reset in design.css (W-72) und .ad-appearance-dark #app im Stil der App (W-73) → beide rot.
// Sperrliste deutscher Namen (R-1.13, Zusammenarbeit 1): Wörter, die als Name oder Teil eines Namens der Liste der AD-Beans nicht vorkommen dürfen
export const SPERRLISTE = new Set(['offen', 'zu', 'zeigen', 'schliessen', 'oeffnen', 'entfernen', 'kachel', 'kacheln', 'aktion', 'aktionen', 'masse', 'breite',
  'breit', 'hinweis', 'gedrueckt', 'anker', 'quelle', 'kurz', 'rot', 'fenster', 'liste', 'eintrag', 'kapsel', 'wort', 'umbruch', 'traeger', 'fabrik',
  'anlegen', 'nach', 'dateiname', 'halten', 'frei', 'lesen', 'setzen', 'satz', 'knopf', 'knoepfe', 'kopf', 'titel', 'gehalten', 'quellen']);
// W-72 (seit 5.13.0): Selektoren einer Regel, die die Bean <kennung> nennen, aber nicht unter .ad-<kennung>… stehen – Liste an den Kommas der obersten Ebene
// getrennt, die Argumente von :is(), :not(), :where(), :has() je für sich. Erlaubt: (a) eine Klasse der Bean als letzter Teil, (b) Zustand der Seite
// :root.ad-<kennung>-… am Anfang, (c) nach einer Klasse der Bean nur noch ein Element mit Typ-Selektor (Schaltflächen, die die App in die Bean gibt), auch mit
// Klassen, Attributen und Pseudoklassen (button.highlighted, button[aria-pressed="true"]::before), ohne id.
export function cssUnterPraefix(liste, kennung) {
  const teile = s => { const out = []; let tiefe = 0, a = 0; for (let i = 0; i < s.length; i++) { const c = s[i];
    if (c === '(') tiefe++; else if (c === ')') tiefe--; else if (c === ',' && !tiefe) { out.push(s.slice(a, i)); a = i + 1; } } out.push(s.slice(a)); return out.map(x => x.trim()).filter(Boolean); };
  const falsch = [];
  for (const s of teile(liste)) {
    // Argumente der Klammern heraus: aussen ohne Inhalt, innen je für sich
    let aussen = '', tiefe = 0, a = 0; const innen = [];
    for (let i = 0; i < s.length; i++) { const c = s[i];
      if (c === '(') { if (!tiefe) { aussen += s.slice(a, i + 1); a = i + 1; } tiefe++; }
      else if (c === ')') { tiefe--; if (!tiefe) { innen.push(s.slice(a, i)); a = i; } } }
    aussen += s.slice(a);
    for (const x of innen) falsch.push(...cssUnterPraefix(x, kennung));
    if (!aussen.includes(`ad-${kennung}`)) continue;
    const klasse = `\\.ad-${kennung}(?:-[\\w-]+)?`;
    if (new RegExp(`${klasse}(?:[.:\\[][^\\s>+~]*)?$`).test(aussen)) continue;                       // (a)
    if (new RegExp(`^:root\\.ad-${kennung}-[\\w-]+(?![\\w-])`).test(aussen)) continue;                // (b)
    if (new RegExp(`${klasse}(?:[.:\\[][^\\s>+~]*)?\\s*[>+~\\s]\\s*[a-z][\\w-]*(?:[.:\\[][^\\s>+~#]*)?$`).test(aussen)) continue;   // (c)
    falsch.push(s);
  }
  return falsch;
}
// Anlegen eines Dienstes, den ui.js selbst einmal anlegt (seit 5.12.0, APD-135/B-3.3 Schritt 3: highlight, liveregion) – in der Liste mit Backticks, im Katalog ohne
const EINE_BEAN_DER_SEITE = /legt die eine Bean der Seite an \(`?AD\.([a-z]\w*)`?\)/;
// Text ohne Klammern, auch ineinander geschachtelte (seit 5.6.0, APD-142: ‚`sourceItem` (`''`, … nach `dismiss()` …)‘ – vorher blieb nach `()` der Rest
// der äußeren Klammer stehen und `dismiss` zählte als Eigenschaft)
const ohneKlammern = s => { let t = String(s ?? ''); for (let v = t.replace(/\([^()]*\)/g, ''); v !== t; v = t.replace(/\([^()]*\)/g, '')) t = v; return t; };
export function checkBeans(appDir, app) {
  const errors = [], E = t => errors.push(`R-1.13 ${t}`);
  const read = f => { try { return readFileSync(new URL(f, appDir), 'utf8'); } catch { return ''; } };
  let html = read('index.html');
  const needed = html.match(/AD_NEEDED = '([\d.]+)'/)?.[1];
  if (process.env.PRUEF_GEGENPROBE === 'beans:W-80') html = html.replace('</style>', '.ad-swipeactions-button { color: red; }\n</style>');
  if (process.env.PRUEF_GEGENPROBE === 'beans:praefix') html = html.replace('</style>', '.ad-appearance-dark #app { color: red; }\n</style>');   // seit 5.13.0 (W-73)
  const guide = adText(appDir, 'Designmodell.md', needed);
  const V = arbeitsOrdner(new URL('../AppDesign/', appDir));   // Arbeitsstand (seit 5.0.0 v5/), wenn die Fassung fehlt
  const ui = adText(appDir, needed ? 'ui.js' : `${V}/ui.js`, needed) || adText(appDir, `${V}/ui.js`);
  let css = adText(appDir, needed ? 'design.css' : `${V}/design.css`, needed) || adText(appDir, `${V}/design.css`);
  if (process.env.PRUEF_GEGENPROBE === 'beans:praefix') css += '\n.ad-segmentedcontrol-scroll .reset { color: red; }\n';   // seit 5.13.0 (W-72)
  // seit 5.5.0 (APD-142/S-7): der gemeinsame Teil des Service Workers (AD-Bean serviceworker) aus derselben Fassung
  const swBeans = adText(appDir, needed ? 'serviceworker.js' : `${V}/serviceworker.js`, needed) || adText(appDir, `${V}/serviceworker.js`), swApp = read('sw.js');
  const quelle = { 'ui.js': ui, 'serviceworker.js': swBeans };
  const abschnitt = guide.split('\n## 15. ')[1]?.split('\n### ')[0] || '';
  const tabelle = abschnitt.split('**Liste der AD-Beans**')[1] || '';
  if (!tabelle) { E('Designmodell 15: ‚Liste der AD-Beans‘ fehlt'); return errors; }
  const zeilen = [...tabelle.matchAll(/^\| `([a-z]+)` \|([^\n]+)$/gm)].map(m => ({ kennung: m[1], spalten: m[2].split(' | ').map(x => x.replace(/\|\s*$/, '').trim()) }));
  if (!zeilen.length) E('Designmodell 15: die Liste der AD-Beans hat keine Zeile');
  if (process.env.PRUEF_GEGENPROBE === 'beans:englisch' && zeilen[0]) zeilen[0].spalten[4] = zeilen[0].spalten[4].replace(/`close\(\)`|`\w+\(/, '`schliessen(');
  const namen = s => [...String(s).matchAll(/`([A-Za-z]\w*)/g)].map(m => m[1]);
  // Namen englisch (Zusammenarbeit 1): kein Umlaut, kein ß, kein Wort der Sperrliste – auch nicht als Teil (camelCase) eines Namens
  for (const { kennung, spalten } of zeilen) {
    const alle = [kennung, ...[1, 2, 3, 4, 5].flatMap(i => [...String(spalten[i] || '').matchAll(/`([^`]*)`/g)]
      .flatMap(m => m[1].replace(/'[^']*'/g, '').match(/[A-Za-zÄÖÜäöüß_$][\wÄÖÜäöüß$]*/g) || []))];
    for (const n of new Set(alle)) {
      const teile = n.replace(/([a-zäöüß])([A-ZÄÖÜ])/g, '$1 $2').toLowerCase().split(/[\s_]+/);
      const wort = [n.toLowerCase(), ...teile].find(w => SPERRLISTE.has(w));
      if (/[ÄÖÜäöüß]/.test(n) || wort) E(`${kennung}: Name ‚${n}‘ in der Liste der AD-Beans ist nicht englisch${wort ? ` (‚${wort}‘ steht in der Sperrliste deutscher Namen)` : ' (Umlaut bzw. ß)'} – Zusammenarbeit 1 ‚Code englisch, Texte deutsch‘`);
    }
  }
  const gross = k => k[0].toUpperCase() + k.slice(1);
  const kennungen = zeilen.map(z => z.kennung);
  for (const k of new Set(kennungen)) if (kennungen.filter(x => x === k).length > 1) E(`W-72 Kennung ‚${k}‘ steht ${kennungen.filter(x => x === k).length}-mal in der Liste der AD-Beans`);
  // create… in ui.js, die Beans sind (setzen data-ad-bean)
  const createList = Object.entries(quelle).flatMap(([datei, text]) => [...text.matchAll(/\nfunction (create[A-Z]\w*)\(/g)].map(m => { const i = m.index, ende = text.indexOf('\n}\n', i); return { name: m[1], text: text.slice(i, ende), datei }; }));
  // seit 5.5.0 (APD-142): Anlegen = create<Kennung> ohne Rücksicht auf Groß- und Kleinschreibung – createServiceWorker zur Kennung serviceworker (Liste 15)
  const gleich = (name, kennung) => name.toLowerCase() === `create${kennung}`;
  for (const f of createList) if (f.datei === 'ui.js' && /adBean\s*=|data-ad-bean/.test(f.text) && !zeilen.some(z => gleich(f.name, z.kennung))) E(`W-72 ${f.name} in ui.js ist eine Bean (setzt data-ad-bean), steht aber nicht in der Liste der AD-Beans`);
  // APD-142/S-7: in serviceworker.js ist jedes create… eine Bean (Dienst ohne DOM)
  for (const f of createList) if (f.datei === 'serviceworker.js' && !zeilen.some(z => gleich(f.name, z.kennung))) E(`APD-142/S-7 ${f.name} in serviceworker.js steht nicht in der Liste der AD-Beans`);
  for (const { kennung, spalten } of zeilen) {
    const f = createList.find(x => gleich(x.name, kennung)), create = f?.name || `create${gross(kennung)}`;
    // seit 5.12.0 (APD-135/B-3.3 Schritt 3, APD-135/T-11): ein Dienst, den ui.js selbst einmal anlegt, steht als ‚ui.js legt die eine Bean der Seite an
    // (`AD.<kennung>`)‘ in der Liste (highlight, liveregion) – dann steht in ui.js const <kennung> = create<Kennung>(…) und AD.<kennung> (get)
    const seite = EINE_BEAN_DER_SEITE.exec(spalten[1] || '')?.[1];
    if (seite) {
      if (seite !== kennung) E(`W-72 ${kennung}: Anlegen in der Liste nennt AD.${seite} statt AD.${kennung}`);
      else if (f && f.datei === 'ui.js' && !(new RegExp(`\\nconst ${kennung} = ${create}\\(`).test(ui) && new RegExp(`\\bget ${kennung}\\(\\) \\{ return ${kennung}; \\}`).test(ui)))
        E(`W-72 ${kennung}: ‚ui.js legt die eine Bean der Seite an‘ – in ui.js fehlt const ${kennung} = ${create}(…) bzw. AD.${kennung}`);
    } else if (!spalten[1]?.includes(create)) E(`W-72 ${kennung}: Anlegen in der Liste ‚${spalten[1]}‘ statt ${create}(…)`);
    if (!f) { E(`W-72 ${kennung}: ${create} fehlt in ui.js${swBeans ? ' und serviceworker.js' : ''}`); continue; }
    // W-95 (seit 4.60.2, P-108/M-12): die Eigenschaften der Liste (ohne Klammern) = die Parameter von Anlegen ({ … } im Kopf der Funktion)
    // seit 5.0.0 (APD-149): auch ohne ersten Parameter (createCommands({ presentation, context }))
    const param = (f.text.match(/function \w+\((?:[^,{)]*,\s*)?\{([^}]*)\}/)?.[1] || '').split(',').map(x => x.split('=')[0].trim()).filter(Boolean).sort();
    const inListe = namen(ohneKlammern(spalten[2])).sort();
    if (param.join() !== inListe.join()) E(`W-95 ${kennung}: Eigenschaften in der Liste ${inListe.join(', ') || '–'} – Parameter von ${create} ${param.join(', ') || '–'}`);
    if (f.datei === 'ui.js' && !new RegExp(`adBean\\s*=\\s*'${kennung}'`).test(f.text)) E(`W-72 ${kennung}: ${create} setzt data-ad-bean="${kennung}" nicht`);
    // CSS nur unter .ad-<kennung>…: jede Regel, die die Bean nennt, zielt mit jedem Selektor auf eine Klasse der Bean – seit 5.13.0 auch Zustand der Seite und
    // Elemente der App in der Bean (cssUnterPraefix, oben)
    for (const m of css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{[^{}]*\}/g)) {
      const sel = m[1].trim();
      if (!sel.includes(`ad-${kennung}`) || sel.startsWith('@')) continue;
      for (const s of cssUnterPraefix(sel, kennung)) E(`W-72 ${kennung}: CSS ‚${s}‘ zielt nicht auf eine Klasse .ad-${kennung}…`);
    }
    // APD-136/V-2 (seit 4.66.0): kein CSS über die id des Elements, auf dem ui.js die Bean anlegt (z. B. createAlert(msg) → #msg) –
    // das CSS der Bean steht nur unter .ad-<kennung>…; Gegenprobe PRUEF_GEGENPROBE=beans:V-2 (Regel ‚#msg .msg-text‘ in design.css)
    const cssV2 = process.env.PRUEF_GEGENPROBE === 'beans:V-2' ? css + '\n#msg .msg-text { color: red; }\n' : css;
    const ids = [...ui.matchAll(new RegExp(`\\b${create}\\((\\w+)`, 'g'))].map(m => ui.match(new RegExp(`const ${m[1]} = document\\.getElementById\\('([\\w-]+)'\\)`))?.[1]).filter(Boolean);
    for (const m of cssV2.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{[^{}]*\}/g)) for (const s of m[1].split(',').map(x => x.trim()))
      for (const id of ids) if (new RegExp(`#${id}(?![\\w-])`).test(s)) E(`APD-136/V-2 ${kennung}: CSS ‚${s}‘ zielt über #${id} auf die Bean – nur unter .ad-${kennung}…`);
    for (const m of css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{[^{}]*\}/g)) for (const s of m[1].split(',').map(x => x.trim()))
      if (/\.ad-[a-z]+/.test(s) && !s.includes(`ad-${kennung}`) && !kennungen.some(k => s.includes(`ad-${k}`))) E(`W-72 CSS ‚${s}‘ nennt eine Bean, die nicht in der Liste steht`);
    // W-73: der Code der App nennt keine Klasse und keinen inneren Namen der Bean
    // seit 5.13.0: im Stil der App darf der Zustand der Seite :root.ad-<kennung>-… stehen (z. B. :root.ad-appearance-dark #app .lockinfo)
    const ohneZustand = html.replace(/<style[^>]*>[\s\S]*?<\/style>/g, st => st.replace(new RegExp(`:root\\.ad-${kennung}-[\\w-]+`, 'g'), ':root'));
    const klassen = [...new Set(ohneZustand.match(new RegExp(`ad-${kennung}(?:-[\\w-]+)?`, 'g')) || [])];
    if (klassen.length) E(`W-73 ${app} index.html nennt CSS bzw. Klassen der Bean ${kennung}: ${klassen.join(', ')}`);
    const src = quelle[f.datei], start = src.indexOf(`/* ---------- AD-Bean ${kennung}`), teil = start >= 0 ? src.slice(start, src.indexOf('\n}\n', src.indexOf(`function ${create}(`)) + 3) : '';
    if (!teil) { E(`W-73 ${kennung}: Abschnitt ‚/* ---------- AD-Bean ${kennung}‘ fehlt in ${f.datei}`); continue; }
    const erlaubt = new Set([create, ...namen(spalten[2]), ...namen(spalten[3]), ...namen(spalten[4]), ...namen(spalten[5])]);
    const innen = [...teil.matchAll(/^(?:let|const|var|function)\s+(\w+)/gm)].map(m => m[1]).filter(n => !erlaubt.has(n));
    // Bean im Service Worker (APD-142/S-7): der Code der App ist sw.js
    const appDatei = f.datei === 'serviceworker.js' ? 'sw.js' : 'index.html';
    const code = (appDatei === 'sw.js' ? swApp : html).replace(/<!--[\s\S]*?-->/g, '').replace(/\/\/[^\n]*/g, '');
    const genannt = innen.filter(n => new RegExp(`\\b${n}\\b`).test(code));
    if (genannt.length) E(`W-73 ${app} ${appDatei} nennt innere Namen der Bean ${kennung}: ${genannt.join(', ')}`);
  }
  errors.push(...checkKatalog(appDir));
  return errors;
}

// R-1.13 Bean-Katalog (seit 4.65.0, APD-140; Testfall-Liste notes/APD-140 Testfall-Liste.md Z-1, Z-5): der Katalog zeigt immer den Arbeitsstand –
// darum die Liste der AD-Beans aus dem Designmodell im Arbeitsstand (nicht aus der Fassung der App) gegen AppDesign/catalog/:
//   Z-1: jede Bean der Liste hat catalog/<kennung>.js, die index.html lädt; jede Katalogdatei gehört zu einer Bean der Liste; Kennung, Bereich,
//        Anlegen (Name), Eigenschaften, Nur lesen, Methoden, Ereignisse (Namen) und Regeln (Nummern) wie in der Liste
// Gegenprobe Z-5: PRUEF_GEGENPROBE=beans:katalog – die Katalogdatei der ersten Bean fehlt, Anlegen der zweiten weicht ab → rot.
// Felder der Katalogdateien englisch seit 4.67.0 (APD-136): id, area, create, properties, readOnly, methods, events, rules …
// Beans im Entwurf (seit 5.0.0, APD-149/J-1, Designmodell 14 ‚Beans im Entwurf‘; notes/APD-149 0001 Wortlaut Entwurf im Katalog.md Abschnitt 4) – checkDrafts:
//   1 jede Datei catalog/drafts/*.js lässt sich lesen und meldet mindestens eine Bean an · 2 catalog/index.html lädt jede (<script src="drafts/<name>.js">) ·
//   3 die Kennung steht nicht in der Liste (15), ui.js des Arbeitsstands hat kein create<Kennung>, im Katalog nur einmal · 4 Namen der Schnittstelle englisch
//   (wie die Liste: kein Umlaut, kein ß, kein Wort der Sperrliste) · 5 keine App (index.html, sw.js), kein vN/ und keine Fassung (ihr Code: ui.js, design.css,
//   schnittstelle.json, template/) nennt catalog/drafts/ · 6 in catalog/drafts/ nur Beans mit draft: true, oben keine mit draft: true.
//   Gegenprobe 7: PRUEF_GEGENPROBE=beans:entwurf – die Kennung eines Entwurfs (gibt es keinen, eines eingeschleusten) steht zusätzlich in der Liste und
//   seine Datei fehlt in index.html → beide Meldungen (Punkt 2 und 3) rot.
export function checkKatalog(appDir) {
  const errors = [], E = t => errors.push(`R-1.13 Z-1 ${t}`);
  const ad = new URL('../AppDesign/', appDir), kat = new URL('catalog/', ad);
  const guide = adText(appDir, 'Designmodell.md');
  const tabelle = guide.split('\n## 15. ')[1]?.split('\n### ')[0]?.split('**Liste der AD-Beans**')[1] || '';
  const zeilen = [...tabelle.matchAll(/^\| `([a-z]+)` \|([^\n]+)$/gm)].map(m => ({ kennung: m[1], spalten: m[2].split(' | ').map(x => x.replace(/\|\s*$/, '').trim()) }));
  if (!zeilen.length) { E('Designmodell 15 (Arbeitsstand): keine Liste der AD-Beans'); return errors; }
  let index = '', dateien = [];
  try { index = readFileSync(new URL('index.html', kat), 'utf8'); dateien = readdirSync(kat).filter(f => /^[a-z]+\.js$/.test(f)); } catch { E('catalog/index.html fehlt'); return errors; }
  const gp = process.env.PRUEF_GEGENPROBE === 'beans:katalog';
  if (gp) dateien = dateien.filter(f => f !== `${zeilen[0].kennung}.js`);
  // seit 5.0.0 (APD-145, R-1.13): Anlegen heißt AD.create<Kennung>(…) – der Name nach AD. zählt
  const namen = s => [...String(s).matchAll(/`?(?:AD\.)?([A-Za-z]\w*)/g)].map(m => m[1]);
  // seit 5.12.0 (APD-135/B-3.3 Schritt 3): in der Liste zählen nur Namen in Backticks – ‚`clickLock()` → Sperre `{ begin(), … }`‘ (highlight) nennt ein Wort
  // außerhalb der Backticks und ein Objekt; im Katalog stehen die Namen ohne Backticks. Anlegen eines Dienstes der Seite: der Name nach AD. (EINE_BEAN_DER_SEITE)
  const namenListe = s => [...String(s).matchAll(/`(?:AD\.)?([A-Za-z]\w*)/g)].map(m => m[1]);
  const anlegen = (s, n) => EINE_BEAN_DER_SEITE.exec(String(s))?.[1] || n(s)[0];
  const liste = (a, i = 0) => (a || []).map(x => namen(Array.isArray(x) ? x[i] : x)[0]).filter(Boolean).sort().join(', ');
  const nummern = s => [...String(s).matchAll(/R-\d+\.\d+/g)].map(m => m[0]).sort().join(', ');
  const beans = new Map();
  for (const f of dateien) {
    const gemeldet = [];
    try { runInNewContext(readFileSync(new URL(f, kat), 'utf8'), { catalogBean: b => gemeldet.push(b) }, { filename: `catalog/${f}` }); }
    catch (e) { E(`catalog/${f} lässt sich nicht lesen: ${e.message}`); continue; }
    if (gemeldet.length !== 1) { E(`catalog/${f} meldet ${gemeldet.length} Beans an statt einer`); continue; }
    const b = gemeldet[0];
    if (b.id !== f.slice(0, -3)) E(`catalog/${f}: Kennung ‚${b.id}‘ statt ‚${f.slice(0, -3)}‘`);
    if (b.draft) errors.push(`R-1.13 APD-149/J-1 Punkt 6: catalog/${f} meldet ${b.id} mit draft: true an – ein Entwurf gehört nach catalog/drafts/`);
    beans.set(f.slice(0, -3), b);
  }
  if (gp && zeilen[1] && beans.has(zeilen[1].kennung)) beans.get(zeilen[1].kennung).create = 'createAnders()';
  for (const { kennung, spalten } of zeilen) {
    const b = beans.get(kennung);
    if (!b) { E(`${kennung}: catalog/${kennung}.js fehlt`); continue; }
    if (!index.includes(`<script src="${kennung}.js"></script>`)) E(`${kennung}: catalog/index.html lädt ${kennung}.js nicht`);
    const soll = { Bereich: [spalten[0], b.area], Anlegen: [anlegen(spalten[1], namenListe), anlegen(b.create, namen)],
      Eigenschaften: [namenListe(ohneKlammern(spalten[2])).sort().join(', '), liste(b.properties)],
      'Nur lesen': [namenListe(ohneKlammern(spalten[3])).sort().join(', '), liste(b.readOnly)],   // seit 5.5.0 mit Klammern wie Eigenschaften (serviceworker: `timeout` (3000 ms))
      Methoden: [namenListe(ohneKlammern(spalten[4])).sort().join(', '), liste(b.methods)],
      Ereignisse: [namenListe(ohneKlammern(spalten[5])).sort().join(', '), liste(b.events)],   // seit 5.11.0 mit Klammern wie Eigenschaften (backup: `load` (`{ choice }`))
      Regeln: [nummern(spalten[6]), nummern((b.rules || []).map(r => r[0]).join(' '))] };
    for (const [was, [l, k]] of Object.entries(soll)) if (l !== k) E(`${kennung}: ${was} im Katalog ‚${k || '–'}‘ – in der Liste ‚${l || '–'}‘`);
  }
  for (const k of beans.keys()) if (!zeilen.some(z => z.kennung === k)) E(`catalog/${k}.js gehört zu keiner Bean der Liste der AD-Beans`);
  errors.push(...checkDrafts(appDir, { ad, kat, index, listed: zeilen.map(z => z.kennung), built: [...beans.keys()] }));
  // seit 5.26.0 (APD-149/S-105): das Änderungslog im Katalog passt zu CHANGELOG und Fassungen, jede geänderte Bean ist im CHANGELOG genannt (tools/bean-aenderungen.mjs)
  // Gegenprobe BEAN_CHANGES_GEGENPROBE=1
  const log = spawnSync(process.execPath, [fileURLToPath(new URL('tools/bean-aenderungen.mjs', ad)), '--check'], { encoding: 'utf8' });
  if (log.status) errors.push(...(log.stdout || log.stderr || 'Werkzeug fehlt').trim().split('\n').map(x => `R-1.13 APD-149/S-105 ${x}`));
  // seit 5.27.0 (APD-149/S-107): die PDF im Katalog passen zum Text von Konzept und Umsetzungsplan (tools/architektur.mjs), Gegenprobe DOCUMENTS_GEGENPROBE=1;
  // die Bestandsliste für den Umbau auf AppDesign 6 ist vollständig (tools/bestand.mjs)
  for (const tool of ['architektur', 'bestand']) {
    const run = spawnSync(process.execPath, [fileURLToPath(new URL(`tools/${tool}.mjs`, ad)), '--check'], { encoding: 'utf8' });
    if (run.status) errors.push(...(run.stdout + run.stderr || 'Werkzeug fehlt').trim().split('\n').map(x => `R-1.13 APD-149/S-107 ${x}`));
  }
  // die Seiten ‚Regeln‘, ‚Quellen‘ und ‚Dokumente‘ und die Vergleichsbilder passen zu Steckbriefen, Regelkatalog und Dokumenten (tools/catalog-pages.mjs), Gegenproben in tests/catalog-pages.mjs
  const pages = spawnSync(process.execPath, [fileURLToPath(new URL('tools/catalog-pages.mjs', ad)), '--check'], { encoding: 'utf8' });
  if (pages.status) errors.push(...(pages.stdout + pages.stderr || 'Werkzeug fehlt').trim().split('\n').map(x => `R-1.13 APD-149/K-1 ${x}`));
  // Ordner und Dokumente mit ihren neuen Namen: kein alter Name in einer lebenden Datei, kein Verweis ins Leere (tools/rename-paths.mjs), Gegenproben in tests/rename-paths.mjs
  const names = spawnSync(process.execPath, [fileURLToPath(new URL('tools/rename-paths.mjs', ad)), '--check'], { encoding: 'utf8' });
  if (names.status) errors.push(...(names.stdout + names.stderr || 'Werkzeug fehlt').trim().split('\n').map(x => `R-1.13 APD-149/NA-4 ${x}`));
  return errors;
}

// Beans im Entwurf (APD-149/J-1) – Punkte 1 bis 7 oben bei checkKatalog. Ein Entwurf greift beim Laden auf DOM und ui.js zu: gelesen wird er mit einem
// Platzhalter, der jeden Zugriff schluckt; nur catalogBean zählt.
function checkDrafts(appDir, { ad, kat, index, listed, built }) {
  const errors = [], E = (nr, t) => errors.push(`R-1.13 APD-149/J-1 Punkt ${nr}: ${t}`);
  const read = u => { try { return readFileSync(u, 'utf8'); } catch { return ''; } };
  const draftDir = new URL('drafts/', kat);
  let files = [];
  try { files = readdirSync(draftDir).filter(f => f.endsWith('.js')).map(f => ({ name: f, text: read(new URL(f, draftDir)) })); } catch { /* kein Entwurf */ }
  const listedIds = new Set(listed);
  if (process.env.PRUEF_GEGENPROBE === 'beans:entwurf') {
    if (!files.length) files.push({ name: 'gegenprobe.js', text: "catalogBean({ id: 'probe', draft: true, area: 'Dienste', create: 'AD.createProbe()', properties: [], readOnly: [], methods: [], events: [], rules: [] });" });
    const probe = files[0], id = probe.text.match(/\bid:\s*'([a-z]+)'/)?.[1];
    if (id) listedIds.add(id);
    index = index.split(`<script src="drafts/${probe.name}"></script>`).join('');
  }
  const ui = read(new URL(`${arbeitsOrdner(ad)}/ui.js`, ad));
  const placeholder = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator ? function* () {} : placeholder,
    apply: () => placeholder, construct: () => placeholder, set: () => true, has: () => true });
  const seen = new Set(built);
  for (const { name, text } of files) {
    const announced = [];
    const ctx = new Proxy({ catalogBean: b => announced.push(b) }, { has: () => true,
      get: (t, k) => k in t ? t[k] : k in globalThis ? globalThis[k] : k === Symbol.unscopables ? undefined : placeholder });
    try { runInNewContext(text, ctx, { filename: `catalog/drafts/${name}` }); } catch (e) { E(1, `catalog/drafts/${name} lässt sich nicht lesen: ${e.message}`); continue; }
    if (!announced.length) E(1, `catalog/drafts/${name} meldet keine Bean an`);
    if (!index.includes(`<script src="drafts/${name}"></script>`)) E(2, `catalog/index.html lädt drafts/${name} nicht`);
    for (const b of announced) {
      if (b.draft !== true) E(6, `catalog/drafts/${name}: ${b.id} ohne draft: true`);
      if (listedIds.has(b.id)) E(3, `${b.id} (Entwurf) steht in der Liste der AD-Beans (15)`);
      const create = 'create' + String(b.id)[0].toUpperCase() + String(b.id).slice(1);
      if (new RegExp(`\\bfunction ${create}\\b|\\bconst ${create}\\b`).test(ui)) E(3, `${b.id} (Entwurf): ${create} steht in ui.js`);
      if (seen.has(b.id)) E(3, `${b.id} kommt im Katalog doppelt vor`);
      seen.add(b.id);
      const names = [b.id, b.create, ...[b.properties, b.readOnly, b.methods, b.events].flatMap(l => (l || []).map(x => x[0]))]
        .flatMap(x => String(x).replace(/'[^']*'/g, '').match(/[A-Za-zÄÖÜäöüß_$][\wÄÖÜäöüß$]*/g) || []);
      for (const n of new Set(names)) {
        const parts = n.replace(/([a-zäöüß])([A-ZÄÖÜ])/g, '$1 $2').toLowerCase().split(/[\s_]+/);
        const word = [n.toLowerCase(), ...parts].find(w => SPERRLISTE.has(w));
        if (/[ÄÖÜäöüß]/.test(n) || word) E(4, `${b.id} (Entwurf): Name ‚${n}‘ ist nicht englisch${word ? ` (‚${word}‘ steht in der Sperrliste deutscher Namen)` : ' (Umlaut bzw. ß)'}`);
      }
    }
  }
  // Punkt 5: keine App, kein Arbeitsstand vN/ und keine Fassung lädt oder nennt einen Entwurf
  const code = f => /\.(js|css|html|json)$/.test(f);
  const walk = (u, rel, skip = () => false) => { let out = []; let list = []; try { list = readdirSync(u, { withFileTypes: true }); } catch { return out; }
    for (const d of list) { if (skip(d.name)) continue; if (d.isDirectory()) out = out.concat(walk(new URL(d.name + '/', u), rel + d.name + '/', skip)); else if (code(d.name)) out.push([new URL(d.name, u), rel + d.name]); } return out; };
  const targets = [[new URL('index.html', appDir), 'index.html der App'], [new URL('sw.js', appDir), 'sw.js der App']];
  for (const d of readdirSync(ad).filter(d => /^v\d+$/.test(d))) targets.push(...walk(new URL(d + '/', ad), d + '/'));
  for (const d of (() => { try { return readdirSync(new URL('fassung/', ad)).filter(d => /^\d+\.\d+\.\d+$/.test(d)); } catch { return []; } })())
    targets.push(...walk(new URL(`fassung/${d}/`, ad), `fassung/${d}/`, n => n === 'tests'));
  // beide Adressen: Die alte leitet bis zum Ende des Umbaus weiter (Umsetzungsplan 1.6)
  for (const [u, name] of targets) if (/katalog\/entwurf\/|catalog\/drafts\//.test(read(u))) E(5, `${name} nennt catalog/drafts/ – keine App und keine Fassung lädt einen Entwurf`);
  return errors;
}

// Stellen der Gegenproben (seit 5.0.0, APD-153/T-2 und T-3, Zusammenarbeit 0 Nr. 2): jede Stelle einer Gegenprobe-Tabelle, die eine Stelle in ui.js bzw.
// design.css ersetzt, steht genau einmal im Arbeitsstand (arbeitsOrdner, z. B. v5/) – eine Umbenennung macht eine Gegenprobe sonst still unbrauchbar
// (sie bricht mit ‚Stelle nicht gefunden‘ ab, statt rot zu werden; Aufgefallen Punkt 2 in 0168: wischen:W-97). Tabellen: WISCH_GEGENPROBEN,
// ZULETZT_GEGENPROBEN, SUCHE_GEGENPROBEN (seit 5.6.0, APD-142/Q-13), FENSTER_GEGENPROBEN, GLEITEN_456 (ablauf.mjs), ROTATE_COUNTERCHECKS (hig.mjs), GEGENPROBEN_PRESENTATION (presentation.mjs),
// GEGENPROBEN_PRUEFSEITE (pruefseite.mjs), GEGENPROBEN_KATALOG (seit 5.12.0, APD-135/T-9, katalog.mjs) und die Zeile der Gegenprobe schnittstelle:fehlt (schnittstelle.mjs). Gegenproben, die ihren Fehler im Code
// der Prüfung bzw. der App einbauen (abgleich:23, beans:entwurf, schnittstelle:global …), haben keine Stelle im Arbeitsstand. Läuft im Vorlauf
// (doku-regeln der App). Gegenprobe: PRUEF_GEGENPROBE=schema:APD-153/T-2 benennt die Stelle von wischen:W-97 um (lauf.mjs --gegenprobe schema).
export async function checkGegenproben(appDir, gp = process.env.PRUEF_GEGENPROBE === 'schema:APD-153/T-2') {
  const errors = [], ad = new URL('../AppDesign/', appDir), V = arbeitsOrdner(ad);
  const [ablauf, hig, presentation, pruefseite, schnittstelle, version, katalog] = await Promise.all(['./ablauf.mjs', './hig.mjs', './presentation.mjs', './pruefseite.mjs', './schnittstelle.mjs', './version.mjs', './katalog.mjs'].map(m => import(m)));
  const stellen = [];   // [Tabelle, Fall, Datei, Stelle (Text oder RegExp)]
  for (const [fall, [datei, alt]] of Object.entries(ablauf.WISCH_GEGENPROBEN)) stellen.push(['WISCH_GEGENPROBEN', fall, datei, alt]);
  for (const [fall, [alt]] of Object.entries(ablauf.ZULETZT_GEGENPROBEN)) stellen.push(['ZULETZT_GEGENPROBEN', fall, 'ui.js', alt]);
  for (const [fall, [alt]] of Object.entries(ablauf.SUCHE_GEGENPROBEN)) stellen.push(['SUCHE_GEGENPROBEN', fall, 'ui.js', alt]);   // seit 5.6.0 (APD-142/Q-13)
  for (const [fall, [datei, alt]] of Object.entries(ablauf.FENSTER_GEGENPROBEN)) stellen.push(['FENSTER_GEGENPROBEN', fall, datei, alt]);
  for (const [datei, liste] of Object.entries(ablauf.GLEITEN_456)) liste.forEach(([alt], i) => { if (typeof alt === 'string') stellen.push(['GLEITEN_456', `B-10 (${i + 1})`, datei, alt]); });
  for (const [fall, [alt]] of Object.entries(hig.ROTATE_COUNTERCHECKS)) stellen.push(['ROTATE_COUNTERCHECKS', fall, 'ui.js', alt]);
  for (const [fall, g] of Object.entries(presentation.GEGENPROBEN_PRESENTATION)) for (const [alt] of g.ersetze) stellen.push(['GEGENPROBEN_PRESENTATION', fall, 'ui.js', alt]);
  for (const [teil, t] of Object.entries(pruefseite.GEGENPROBEN_PRUEFSEITE)) for (const [fall, g] of Object.entries(t)) for (const [alt] of g.ersetze || []) stellen.push(['GEGENPROBEN_PRUEFSEITE', `${teil}:${fall}`, 'ui.js', alt]);
  stellen.push(['GEGENPROBEN_SCHNITTSTELLE', 'fehlt', 'ui.js', schnittstelle.INTERFACE_MISSING_LINE]);
  for (const [fall, g] of Object.entries(version.GEGENPROBEN_VERSION)) for (const [alt] of g.ersetze || []) stellen.push(['GEGENPROBEN_VERSION', fall, 'ui.js', alt]);   // seit 5.4.0 (APD-142/G-1)
  for (const [fall, g] of Object.entries(katalog.GEGENPROBEN_KATALOG)) for (const [alt] of g.ersetze) stellen.push(['GEGENPROBEN_KATALOG', fall, 'ui.js', alt]);   // seit 5.12.0 (APD-135/T-9)
  const texte = {};
  const text = datei => texte[datei] ??= (() => { let t = readFileSync(new URL(`${V}/${datei}`, ad), 'utf8');
    if (gp && datei === 'ui.js') t = t.replace(ablauf.WISCH_GEGENPROBEN['W-97'][1], 'gap: 11, rand: 11,');   // Gegenprobe: die Stelle von W-97 umbenannt
    return t; })();
  if (!stellen.length) errors.push('APD-153/T-2 keine Stellen der Gegenproben gefunden – checkGegenproben prüft nichts');
  for (const [tabelle, fall, datei, alt] of stellen) {
    const t = text(datei), n = typeof alt === 'string' ? t.split(alt).length - 1 : (t.match(new RegExp(alt.source, alt.flags.includes('g') ? alt.flags : alt.flags + 'g')) || []).length;
    if (n !== 1) errors.push(`APD-153/T-2 Gegenprobe ${tabelle} ${fall}: die Stelle ‚${String(alt).replace(/\s+/g, ' ').trim().slice(0, 70)}‘ steht ${n}-mal in ${V}/${datei} – genau einmal (Zusammenarbeit 0 Nr. 2)`);
  }
  return errors;
}
