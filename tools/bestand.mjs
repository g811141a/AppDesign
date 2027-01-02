// AppDesign · tools/bestand.mjs – Bestandsliste für den Umbau auf AppDesign 6 (APD-149, notes/rebuild/Umsetzungsplan.md): nichts aus Dateien, Regeln, Prüfungen, Code und Erfahrungen geht verloren.
//   node tools/bestand.mjs           schreibt notes/rebuild/Bestand.md aus notes/rebuild/bestand.json
//   node tools/bestand.mjs --check   Rückgabewert 1, wenn etwas ohne Platz ist, verschwunden ist oder als umgezogen gilt, ohne im neuen Stand belegt zu sein
// Quelle ist die unveränderliche Fassung 5.26.0; was nicht darin liegt, hat tools/bestand-einfrieren.mjs einmal zu Beginn festgehalten (notes/rebuild/eingefroren.json).
import { readFileSync, writeFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { checkSentences } from './sentences.mjs';
import { newPath, renameLine } from './rename-paths.mjs';
import { releaseName } from '../tests/version.mjs';
const AD = fileURLToPath(new URL('../', import.meta.url)), F = `${AD}fassung/5.26.0/`, U = `${AD}notes/rebuild/`, argv = process.argv.slice(2);
const lies = p => readFileSync(p, 'utf8'), sha = t => createHash('sha256').update(t).digest('hex').slice(0, 16);
const nummern = t => [...new Set(t.match(/\b(?:APD|RLB|RLI)-\d+\/[A-Z]+-?\d+|\bP-\d+\/(?:[A-Z]+-)?\d+/g) || [])].sort();
const mjs = d => readdirSync(d).filter(f => f.endsWith('.mjs')).sort();

// ---------- alles, was es gibt: [Gruppe, Kennung, Titel, Absätze, Nummern] ----------
const D = lies(`${F}${releaseName('Designmodell.md')}`), fest = JSON.parse(lies(`${U}eingefroren.json`)), plan = JSON.parse(lies(`${U}bestand.json`));
// eingefroren.json nennt die Dateien von AppDesign unter ihrem Namen vom Beginn des Umbaus (Schritt 1.6): beim Lesen übersetzt, verschwinden darf keine. Dateien auf anderen Zweigen heißen dort weiter so
fest.dokumente = fest.dokumente.map(newPath); fest.dateien.AppDesign = fest.dateien.AppDesign.map(newPath); fest.bilder = Object.fromEntries(Object.entries(fest.bilder).map(([f, s]) => [newPath(f), s]));
const kurz = t => t.replace(/\*\*/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\s+/g, ' ').trim(), teil = (a, b) => D.slice(D.indexOf(a), D.indexOf(b));
const alles = [], absatz = (doku, ab) => fest.absaetze[doku].filter(a => a.ab === ab), dazu = (g, id, t = '', abs = [], nr = []) => alles.push([g, id, t, abs, nr]);
const DR = 'Designrichtlinie allgemein', ZA = 'Zusammenarbeit allgemein', FR = 'Funktionen Reiselogbuch';
for (const [, id, t] of teil('## 17. Regelkatalog', '### Zuordnung alt').matchAll(/^\| ((?:R-\d+\.\d+)|(?:G-\d+)) \| ([^|]+) \|/gm)) dazu('Regeln', id, kurz(t).split(/:|–| \(/)[0].slice(0, 70));
for (const [, id, t] of D.matchAll(/^### (15\.\d+) (.+)$/gm)) dazu('Bauteile', id, kurz(t), absatz(DR, `${id} ${t}`));
for (const [, id, t] of D.matchAll(/^## (\d+)\. (.+)$/gm)) if (!['15', '17'].includes(id)) dazu('Abschnitte', `Abschnitt ${id}`, kurz(t), absatz(DR, `${id}. ${t}`));
dazu('Abschnitte', 'Abschnitt 15', 'Komponenten: Einleitung und Liste der Beans', absatz(DR, '15. Komponenten')); dazu('Abschnitte', 'Abschnitt 17', 'Regelkatalog: Einleitung', absatz(DR, '17. Regelkatalog'));
[...teil('## 13. Safari', '## 14. ').matchAll(/^- (.+)$/gm)].forEach(([, t], i) => dazu('Safari-Erfahrungen', `Safari ${i + 1}`, kurz(t).slice(0, 80)));
[...D.slice(D.indexOf('**Bewusste Abweichungen**'), D.indexOf('## 17. Regelkatalog')).matchAll(/^\| (?!Was |---)([^|]+) \|/gm)].forEach(([, t], i) => dazu('Abweichungen von Apple', `Abweichung ${i + 1}`, kurz(t).slice(0, 80)));
fest.abweichungen.forEach((t, i) => dazu('Abweichungen des Reiselogbuchs', `Eigenheit ${i + 1}`, kurz(t).slice(0, 80)));
for (const [nr, t] of fest.zusammenarbeit) dazu('Zusammenarbeit', `Zusammenarbeit ${nr}`, t);
fest.absaetze[FR].forEach((a, i) => dazu('Funktionen des Reiselogbuchs', `Funktion ${i + 1}`, `${a.ab.split(/[ :]/)[0]} ${a.anfang}`.slice(0, 95)));
for (const [d, a] of Object.entries(fest.absaetze)) if (![DR, ZA, FR].includes(d)) for (const ab of new Set(a.map(x => x.ab))) dazu('Übrige Anleitungen', `${d} › ${ab}`, '', absatz(d, ab));
for (const n of fest.konvertierung) dazu('Regeln und Erkenntnisse der Konvertierung', `Import ${n}`);
for (const [, id] of teil('**Liste der AD-Beans**', '### 15.1 ').matchAll(/^\| `([a-z]+)` \|/gm)) { const c = fest.codeteile.find(c => c.titel.startsWith(`AD-Bean ${id}:`)); dazu('Beans', id, c ? `${c.zeilen} Zeilen` : 'eigene Datei', [], c?.nummern ?? nummern(lies(`${F}serviceworker.js`))); }
for (const c of fest.codeteile) if (!c.titel.startsWith('AD-Bean')) dazu('Teile ohne Bean', c.titel, `${c.zeilen} Zeilen`, [], c.nummern);
for (const n of fest.namen) dazu('Öffentliche Namen', `AD.${n}`);
for (const n of fest.werte) dazu('Farben und Maße', n);
for (const n of fest.icons) dazu('Icons', `Icon ${n}`);
for (const n of fest.klassen) dazu('CSS-Klassen', `.${n}`);
for (const [w, t] of Object.entries(fest.texte)) for (const x of t) dazu('Sichtbare Texte', `Text ${w}: ${x}`);
for (const n of fest.datenfelder) dazu('Datenfelder des Reiselogbuchs', `Feld ${n}`);
for (const f of mjs(`${F}tests/`)) dazu('Prüfungen von AppDesign', `AppDesign ${f}`, '', [], nummern(lies(`${F}tests/${f}`)));
for (const f of Object.keys(fest.pruefungen)) dazu('Prüfungen des Reiselogbuchs', `Reiselogbuch ${f}`, `${fest.pruefungen[f].nummern.length} Nummern`, [], fest.pruefungen[f].nummern);
for (const f of Object.keys(fest.messungen)) dazu('Messungen vom Gerät', f);
for (const [url, q] of Object.entries(fest.quellen)) dazu('Quellen', url, `${q.titel || url.split('/').pop()} (in ${q.in.length} ${q.in.length === 1 ? 'Datei' : 'Dateien'})`);
for (const f of Object.keys(fest.bilder)) dazu('Vergleichsbilder', f);
for (const o of fest.offen) dazu('Offene Themen', `Thema ${o.nr}`, o.titel);
for (const [r, a] of Object.entries(fest.dateien)) for (const f of a) dazu('Dateien', `${r}/${f}`);
for (const f of Object.keys(fest.zweige)) dazu('Nur auf anderen Zweigen', `Zweig ${f}`, fest.zweige[f].length > 2 ? `${fest.zweige[f].length} Zweige` : fest.zweige[f].join(', '));

// ---------- Platz und Stand: "Kennung" oder "Anfang*": "Platz" | ["Platz", Stand, "Beleg oder Ja des Nutzers"]; der längste passende Anfang gilt ----------
// offen = zieht noch um · umgezogen = im neuen Stand belegt · bleibt = gilt und bleibt, wo es ist · erledigt = schon ersetzt, mit Beleg · gestrichen = nur mit Ja des Nutzers
const fehler = [], orte = plan.orte, muster = Object.keys(plan.bestand).filter(k => k.endsWith('*')).sort((a, b) => b.length - a.length), benutzt = new Set();
const eintrag = id => { const k = Object.hasOwn(plan.bestand, id) ? id : muster.find(m => id.startsWith(m.slice(0, -1))); if (!k) return null; benutzt.add(k); const e = plan.bestand[k]; return Array.isArray(e) ? e : [e, 'offen', '']; };
// Die nur zerlegten Dateien (v6/order.json, Schritt 1.1) sind noch der alte Stand: Ihre Kommentare belegen keinen Umzug. Umgebaute (rebuilt) zählen als neuer Stand
const { files: pieces = {}, rebuilt = {} } = existsSync(`${AD}v6/order.json`) ? JSON.parse(lies(`${AD}v6/order.json`)) : {}, unchanged = new Set(['order.json', ...Object.values(pieces).flat().filter(f => !rebuilt[f])]);
const neu = existsSync(`${AD}v6`) ? readdirSync(`${AD}v6`, { recursive: true }).filter(f => /\.(mjs|js|json|css)$/.test(f) && !unchanged.has(f) && statSync(`${AD}v6/${f}`).isFile()).map(f => lies(`${AD}v6/${f}`)).join('\n') : '';
const enthaelt = n => new RegExp(`(?<![\\w-])${n.replace(/[./]/g, '\\$&')}(?!\\d)`).test(neu), alleNummern = new Set(), abgehakt = plan.abgehakt ?? {};
const konzept = lies(`${AD}Zentralkern-Architektur.md`), schritte = lies(`${U}Umsetzungsplan.md`), jetztZA = lies(`${AD}Zusammenarbeitsmodell.md`);
for (const [k, o] of Object.entries(orte)) {
  if (!new RegExp(`^#{2,3} ${o.konzept.replace('.', '\\.')}\\.? `, 'm').test(konzept)) fehler.push(`Platz ‚${k}‘: Kapitel ${o.konzept} gibt es in der Zentralkern-Architektur nicht`);
  if (!new RegExp(`^(?:\\| ${o.schritt.replace('.', '\\.')} |#{2,3} ${o.schritt}\\. )`, 'm').test(schritte)) fehler.push(`Platz ‚${k}‘: Schritt ${o.schritt} gibt es im Umsetzungsplan nicht`);
}
for (const [gruppe, id, , abs, eigene] of alles) {
  const e = eintrag(id); eigene.forEach(n => alleNummern.add(n));
  if (!e) { fehler.push(`${gruppe}: ‚${id}‘ hat keinen neuen Platz`); continue; }
  const [ort, stand, beleg] = e;
  for (const o of ort.split(' · ')) if (!orte[o.split(':')[0]]) fehler.push(`‚${id}‘: Platz ‚${o}‘ ist unbekannt`);
  if (!['offen', 'umgezogen', 'bleibt', 'erledigt', 'gestrichen'].includes(stand)) fehler.push(`‚${id}‘: Stand ‚${stand}‘ ist unbekannt`);
  if (stand === 'gestrichen' && !/^Nutzer \d\d\.\d\d\.\d{4}/.test(beleg || '')) fehler.push(`‚${id}‘ ist gestrichen, es fehlt das Ja des Nutzers mit Datum`);
  if (stand === 'erledigt' && !beleg) fehler.push(`‚${id}‘ gilt als erledigt, es fehlt der Beleg`);
  if (gruppe === 'Zusammenarbeit' && stand === 'bleibt') { const n = id.slice(15); if (!new RegExp(n.startsWith('0 Nr. ') ? `^${n.slice(6)}\\. \\*\\*` : `^#{2,3} ${n.replace('.', '\\.')}\\.? `, 'm').test(jetztZA)) fehler.push(`‚${id}‘ soll bleiben, steht aber nicht mehr in der Zusammenarbeit`); }
  if (gruppe === 'Dateien' && stand === 'bleibt' && id.startsWith('AppDesign/') && !existsSync(AD + id.slice(10))) fehler.push(`Datei ‚${id}‘ soll bleiben, fehlt aber`);
  if (stand === 'umgezogen') {
    if (gruppe === 'Quellen' && !neu.includes(id)) fehler.push(`Quelle ‚${id}‘ gilt als umgezogen, steht aber in keinem Steckbrief in v6/`);
    if (gruppe === 'Regeln' && !enthaelt(id)) fehler.push(`‚${id}‘ gilt als umgezogen, steht aber in keiner Prüfung in v6/`);
    const weg = eigene.filter(n => !enthaelt(n) && !plan.gestrichen?.[n]); if (weg.length) fehler.push(`‚${id}‘ gilt als umgezogen, in v6/ fehlen ${weg.length} Prüffälle: ${weg.slice(0, 5).join(', ')}${weg.length > 5 ? ' …' : ''}`);
    const lose = abs.filter(a => !abgehakt[a.sha]); if (lose.length) fehler.push(`‚${id}‘ gilt als umgezogen, ${lose.length} von ${abs.length} Absätzen sind nicht abgehakt: ${lose[0].anfang ?? lose[0].sha}`);
    const text = /^Text \w+: ([\s\S]+)/.exec(id)?.[1]; if (text && !beleg && !text.split('{}').every(x => neu.includes(x))) fehler.push(`Text ‚${text}‘ gilt als umgezogen, steht aber in keiner Textdatei in v6/`);
    if (!beleg && !['Regeln', 'Quellen', 'Sichtbare Texte', 'Prüfungen von AppDesign', 'Prüfungen des Reiselogbuchs'].includes(gruppe)) fehler.push(`‚${id}‘ gilt als umgezogen, es fehlt der Beleg (Datei)`);
  }
}
// Jeder einzelne Satz der Regeln und Anleitungen (tools/sentences.mjs): keiner verschwindet, und ein umgezogener Teil hat für jeden seiner Sätze einen Nachweis im neuen Stand
const saetze = checkSentences(); fehler.push(...saetze.errors); if (saetze.added.length) fehler.push(`${saetze.added.length} neue Sätze sind noch nicht gesichert, z. B. ‚${saetze.added[0].text.slice(0, 60)}‘ in ${saetze.added[0].doc} – node tools/sentences.mjs --add`);
for (const [gruppe, id, titel] of alles) if (['Regeln', 'Bauteile', 'Abschnitte'].includes(gruppe) && eintrag(id)?.[1] === 'umgezogen') {
  const mein = saetze.list.filter(s => s.doc === 'Designmodell.md' && (gruppe === 'Regeln' ? s.part === id : gruppe === 'Bauteile' ? s.part.startsWith(`${id} `) : s.part.startsWith(`${id.slice(10)}. `)));
  const lose = mein.filter(s => saetze.state.get(s.id) === 'unverändert' && !saetze.moved.has(s.id)); if (lose.length) fehler.push(`‚${id}‘ gilt als umgezogen, ${lose.length} von ${mein.length} Sätzen stehen nur am alten Ort: ‚${lose[0].text.slice(0, 80)}‘`);
}
for (const [f, s] of Object.entries(fest.messungen)) if (!existsSync(`${AD}tests/recordings/${f}`) || sha(lies(`${AD}tests/recordings/${f}`)) !== s) fehler.push(`Messung ‚${f}‘ fehlt oder ist geändert`);
for (const [f, s] of Object.entries(fest.bilder)) if (!existsSync(AD + f) || sha(readFileSync(AD + f)) !== s) fehler.push(`Vergleichsbild ‚${f}‘ fehlt oder ist geändert`);
for (const f of fest.dokumente) if (!existsSync(AD + f)) fehler.push(`Arbeitsdokument ‚${f}‘ fehlt`);
for (const v of fest.fassungen) if (!existsSync(`${AD}fassung/${v}`)) fehler.push(`Fassung ${v} fehlt`);
// Neue Dateien in AppDesign: keine darf unbemerkt neben dem Bestand entstehen, die niemand einordnet
for (const d of ['', 'tools/', 'template/', 'v5/']) for (const f of readdirSync(AD + d)) if (statSync(AD + d + f).isFile() && f !== '.git' && !eintrag(`AppDesign/${d}${f}`)) fehler.push(`Datei ‚${d}${f}‘ ist neu und hat keinen Platz`);
for (const k of Object.keys(plan.bestand)) if (!benutzt.has(k)) fehler.push(`‚${k}‘ steht in der Liste, aber nicht im Bestand`);   // erst hier: Auch eine Datei, die im Umbau dazukam, benutzt ihren Eintrag

const zaehl = (g, s) => alles.filter(a => (!g || a[0] === g) && (!s || eintrag(a[1])?.[1] === s)).length, absGesamt = Object.values(fest.absaetze).reduce((n, a) => n + a.length, 0);
const staende = ['offen', 'umgezogen', 'bleibt', 'erledigt', 'gestrichen'], zahl = `${alles.length} Einträge, ${alleNummern.size} nummerierte Prüffälle, ${absGesamt} Absätze, ${saetze.list.length} Sätze und ${fest.dokumente.length} Arbeitsdokumente: ${staende.map(s => `${zaehl('', s)} ${s}`).join(', ')}`;
if (!argv.includes('--check') && !fehler.length) {
  const g = [...new Set(alles.map(a => a[0]))], stellen = x => { const o = [...new Set(alles.filter(a => a[0] === x).flatMap(a => eintrag(a[1])[0].split(' · ').map(y => y.split(':')[0])))], u = k => [...new Set(o.map(y => orte[y][k]))].sort((a, b) => a - b || a.localeCompare(b, 'de', { numeric: true })).join(', '); return [u('konzept'), u('schritt')]; };
  writeFileSync(`${U}Bestand.md`, `# Bestandsliste für den Umbau auf AppDesign 6\n\nErzeugt von \`node tools/bestand.mjs\`, nicht von Hand ändern. Platz und Stand stehen in \`bestand.json\`.\n\n**${zahl}**\n\n## Querprüfung\n\nJede Gruppe mit den Kapiteln der Zentralkern-Architektur und den Schritten des Umsetzungsplans, in denen sie vorkommt. Fehlt ein Kapitel oder ein Schritt, wird das Werkzeug rot.\n\n| Gruppe | Einträge | ${staende.join(' | ')} | Zentralkern-Architektur | Umsetzungsplan |\n|---|---|${staende.map(() => '---').join('|')}|---|---|\n${g.map(x => `| ${x} | ${zaehl(x)} | ${staende.map(s => zaehl(x, s) || '–').join(' | ')} | ${stellen(x).join(' | ')} |`).join('\n')}\n\n**Plätze**\n\n| Platz | Bedeutung | Zentralkern-Architektur | Umsetzungsplan |\n|---|---|---|---|\n${Object.entries(orte).map(([k, o]) => `| \`${k}\` | ${o.titel} | ${o.konzept} | ${o.schritt} |`).join('\n')}\n${g.map(x => `\n## ${x}\n\n| | Titel | Neuer Platz | Stand | Wortlaut |\n|---|---|---|---|---|\n${alles.filter(a => a[0] === x).map(([, id, t, abs]) => { const [o, s, b] = eintrag(id), z = v => (v.startsWith('Zweig ') ? v.replace('arbeit/', 'arbeit › ') : v).replace(/\|/g, '\\|').replace(/</g, '&lt;'); return `| ${z(id)} | ${z(t)}${abs.length ? `${t ? ' · ' : ''}${abs.length} ${abs.length === 1 ? 'Absatz' : 'Absätze'}` : ''} | ${o} | ${s}${b ? ` (${b})` : ''} | ${plan.wortlaut[id] ? `ändert sich: ${plan.wortlaut[id]}` : ''} |`; }).join('\n')}\n`).join('')}`.split('\n').map(l => renameLine('notes/rebuild/Bestand.md', l).text).join('\n'));
}
console.log(fehler.length ? fehler.map(f => `✗ Bestand: ${f}`).join('\n') : `✓ Bestand: ${zahl}`); process.exitCode = fehler.length ? 1 : 0;
