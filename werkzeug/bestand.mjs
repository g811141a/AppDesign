// AppDesign · werkzeug/bestand.mjs – Bestandsliste für den Umbau auf AppDesign 6 (APD-149, arbeit/umbau/Umsetzungsplan.md): nichts aus Regeln, Prüfungen und Erfahrungen geht verloren.
//   node werkzeug/bestand.mjs           schreibt arbeit/umbau/Bestand.md aus arbeit/umbau/bestand.json
//   node werkzeug/bestand.mjs --check   Rückgabewert 1, wenn etwas ohne Platz ist, verschwunden ist oder als umgezogen gilt, ohne im neuen Stand belegt zu sein
//   node werkzeug/bestand.mjs --einfrieren <Ordner ReiseLogBuch>   einmal zu Beginn: Prüfungen der App mit ihren Nummern, Messungen, Quellen (Apple und Fachliches), Vergleichsbilder
//                                                                 und die Liste der Arbeitsdokumente festhalten
// Quelle ist die unveränderliche Fassung 5.26.0; was nicht darin liegt (Messungen, Prüfungen des Reiselogbuchs), steht mit Prüfsumme in arbeit/umbau/eingefroren.json.
import { readFileSync, writeFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const AD = fileURLToPath(new URL('../', import.meta.url)), F = `${AD}fassung/5.26.0/`, U = `${AD}arbeit/umbau/`, argv = process.argv.slice(2);
const lies = p => readFileSync(p, 'utf8'), sha = t => createHash('sha256').update(t).digest('hex').slice(0, 16);
const nummern = t => [...new Set(t.match(/\b(?:APD|RLB|RLI)-\d+\/[A-Z]+-?\d+|\bP-\d+\/(?:[A-Z]+-)?\d+/g) || [])].sort();
const mjs = d => readdirSync(d).filter(f => f.endsWith('.mjs')).sort();
const unter = d => readdirSync(AD + d, { recursive: true }).map(f => `${d}/${f}`).filter(f => statSync(AD + f).isFile()).sort();

if (argv[0] === '--einfrieren') {
  const app = resolve(argv[1]) + '/', out = { app: 'Reiselogbuch 3.83.0', pruefungen: {}, messungen: {} };
  for (const f of mjs(`${app}tests/`)) { const t = lies(`${app}tests/${f}`); out.pruefungen[f] = { sha: sha(t), nummern: nummern(t) }; }
  for (const f of readdirSync(`${AD}tests/messungen`).sort()) out.messungen[f] = sha(lies(`${AD}tests/messungen/${f}`));
  // Quellen: jede Adresse von Apple, WebKit und anderen Fachseiten, mit Titel und allen Fundstellen; die meisten stehen nur in arbeit/
  const texte = ['README - Designrichtlinie allgemein.md', 'README - Zusammenarbeit allgemein.md', 'v5/ui.js', 'v5/design.css', 'v5/serviceworker.js', ...unter('arbeit').filter(f => /\.(md|html|txt)$/.test(f) && !f.startsWith('arbeit/umbau/'))];
  out.quellen = {};
  // Adressen von Apple enthalten Klammern und Doppelpunkte (…/swipeactions(edge:content:)); nur eine überzählige Klammer am Ende gehört zum Text darum
  const adresse = roh => { let u = roh.replace(/&(?:quot|gt|lt|#39);.*$/, ''); for (;;) { const v = u.replace(/[.,;:!?*_]+$/, ''), w = v.endsWith(')') && v.split(')').length > v.split('(').length ? v.slice(0, -1) : v; if (w === u) break; u = w; }
    return u.replace('/tutorials/data/', '/').replace(/(developer\.apple\.com\/.*)\.(?:json|md)$/, '$1').replace(/\/$/, ''); };
  for (const f of texte) for (const m of lies(AD + f).matchAll(/(?:\[([^\]\n]{3,120})\]\()?(https?:\/\/[^\s>"'`|<\]]+)/g)) {
    const url = adresse(m[2]); if (!/(?:apple\.com|webkit\.org|w3\.org|mozilla\.org|swift\.org|whatwg\.org|web\.dev|caniuse\.com|shdon\.com)\//.test(url) || /w3\.org\/(?:2000|1999)\/|apple\.com\/de$/.test(url)) continue;
    const q = out.quellen[url] ??= { titel: '', in: [] }; if (m[1] && !q.titel) q.titel = m[1].replace(/[*`]/g, ''); if (!q.in.includes(f)) q.in.push(f);
  }
  out.bilder = Object.fromEntries(unter('apple-referenz').filter(f => f.endsWith('.png')).map(f => [f, sha(readFileSync(AD + f))]));
  out.dokumente = unter('arbeit').filter(f => !f.startsWith('arbeit/umbau/'));
  out.abweichungen = [...lies(`${app}README - Designrichtlinie Reiselogbuch.md`).matchAll(/^\| (\d) \| ([^|]+) \|/gm)].map(m => m[2].trim());
  writeFileSync(`${U}eingefroren.json`, JSON.stringify(out, null, 1) + '\n'); console.log(`✓ ${Object.keys(out.pruefungen).length} Prüfungen, ${Object.keys(out.messungen).length} Messungen, ${Object.keys(out.quellen).length} Quellen, ${Object.keys(out.bilder).length} Vergleichsbilder und ${out.dokumente.length} Arbeitsdokumente festgehalten`); process.exit(0);
}

// ---------- alles, was es gibt: [Gruppe, Kennung, Titel] ----------
const D = lies(`${F}README - Designrichtlinie allgemein.md`), fest = JSON.parse(lies(`${U}eingefroren.json`)), plan = JSON.parse(lies(`${U}bestand.json`));
const kurz = t => t.replace(/\*\*/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\s+/g, ' ').trim(), teil = (a, b) => D.slice(D.indexOf(a), D.indexOf(b));
const alles = [];
for (const [, id, t] of teil('## 17. Regelkatalog', '### Zuordnung alt').matchAll(/^\| ((?:R-\d+\.\d+)|(?:G-\d+)) \| ([^|]+) \|/gm)) alles.push(['Regeln', id, kurz(t).split(/:|–| \(/)[0].slice(0, 70)]);
for (const [, id, t] of D.matchAll(/^### (15\.\d+) (.+)$/gm)) alles.push(['Bauteile', id, kurz(t)]);
for (const [, id, t] of D.matchAll(/^## (\d+)\. (.+)$/gm)) if (id !== '15') alles.push(['Abschnitte', `Abschnitt ${id}`, kurz(t)]);
[...teil('## 13. Safari', '## 14. ').matchAll(/^- (.+)$/gm)].forEach(([, t], i) => alles.push(['Safari-Erfahrungen', `Safari ${i + 1}`, kurz(t).slice(0, 80)]));
[...D.slice(D.indexOf('**Bewusste Abweichungen**'), D.indexOf('## 17. Regelkatalog')).matchAll(/^\| (?!Was |---)([^|]+) \|/gm)].forEach(([, t], i) => alles.push(['Abweichungen von Apple', `Abweichung ${i + 1}`, kurz(t).slice(0, 80)]));
fest.abweichungen.forEach((t, i) => alles.push(['Abweichungen des Reiselogbuchs', `Eigenheit ${i + 1}`, kurz(t).slice(0, 80)]));
for (const [, id] of teil('**Liste der AD-Beans**', '### 15.1 ').matchAll(/^\| `([a-z]+)` \|/gm)) alles.push(['Beans', id, '']);
for (const [id, t] of Object.entries(plan.kernteile)) alles.push(['Teile ohne Bean', id, t]);
for (const f of mjs(`${F}tests/`)) alles.push(['Prüfungen von AppDesign', `AppDesign ${f}`, '']);
for (const f of Object.keys(fest.pruefungen)) alles.push(['Prüfungen des Reiselogbuchs', `Reiselogbuch ${f}`, `${fest.pruefungen[f].nummern.length} Nummern`]);
for (const f of Object.keys(fest.messungen)) alles.push(['Messungen vom Gerät', f, '']);
for (const [url, q] of Object.entries(fest.quellen)) alles.push(['Quellen', url, `${q.titel || url.replace(/\/$/, '').split('/').pop()} (in ${q.in.length} ${q.in.length === 1 ? 'Datei' : 'Dateien'})`]);
for (const f of Object.keys(fest.bilder)) alles.push(['Vergleichsbilder', f, '']);

// ---------- Platz und Stand: "Kennung": "Platz" | ["Platz", "umgezogen" | "gestrichen", "Beleg oder Ja des Nutzers"] ----------
const fehler = [], orte = plan.orte, eintrag = id => { const e = plan.bestand[id] ?? plan.bestand[id.startsWith('http') ? 'http *' : id.startsWith('apple-referenz/') ? 'apple-referenz *' : id.replace(/ .*/, ' *')]; return e && (Array.isArray(e) ? e : [e, 'offen', '']); };
const neu = existsSync(`${AD}v6`) ? readdirSync(`${AD}v6`, { recursive: true }).filter(f => /\.(mjs|js|json|css)$/.test(f) && statSync(`${AD}v6/${f}`).isFile()).map(f => lies(`${AD}v6/${f}`)).join('\n') : '';
const enthaelt = n => new RegExp(`(?<![\\w-])${n.replace(/[./]/g, '\\$&')}(?!\\d)`).test(neu);
const alleNummern = new Set();
for (const [gruppe, id] of alles) {
  const e = eintrag(id);
  const eigene = gruppe === 'Prüfungen des Reiselogbuchs' ? fest.pruefungen[id.slice(13)].nummern : gruppe === 'Prüfungen von AppDesign' ? nummern(lies(`${F}tests/${id.slice(10)}`)) : [];
  eigene.forEach(n => alleNummern.add(n));
  if (!e) { fehler.push(`${gruppe}: ‚${id}‘ hat keinen neuen Platz`); continue; }
  const [ort, stand, beleg] = e;
  for (const o of ort.split(' · ')) if (!orte[o.split(':')[0]]) fehler.push(`‚${id}‘: Platz ‚${o}‘ ist unbekannt`);
  if (!['offen', 'umgezogen', 'gestrichen'].includes(stand)) fehler.push(`‚${id}‘: Stand ‚${stand}‘ ist unbekannt`);
  if (stand === 'gestrichen' && !/^Nutzer \d\d\.\d\d\.\d{4}/.test(beleg || '')) fehler.push(`‚${id}‘ ist gestrichen, es fehlt das Ja des Nutzers mit Datum`);
  if (stand === 'umgezogen') {
    if (gruppe === 'Quellen' && !neu.includes(id)) fehler.push(`Quelle ‚${id}‘ gilt als umgezogen, steht aber in keinem Steckbrief in v6/`);
    if (gruppe === 'Regeln' && !enthaelt(id)) fehler.push(`‚${id}‘ gilt als umgezogen, steht aber in keiner Prüfung in v6/`);
    const weg = eigene.filter(n => !enthaelt(n) && !plan.gestrichen?.[n]); if (weg.length) fehler.push(`‚${id}‘ gilt als umgezogen, in v6/ fehlen ${weg.length} Prüffälle: ${weg.slice(0, 5).join(', ')}${weg.length > 5 ? ' …' : ''}`);
    if (['Safari-Erfahrungen', 'Abweichungen von Apple', 'Bauteile', 'Abschnitte', 'Teile ohne Bean', 'Beans'].includes(gruppe) && !beleg) fehler.push(`‚${id}‘ gilt als umgezogen, es fehlt der Beleg (Datei)`);
  }
}
const ids = new Set(alles.map(a => a[1])); for (const id of Object.keys(plan.bestand)) if (!ids.has(id) && !id.endsWith(' *')) fehler.push(`‚${id}‘ steht in der Liste, aber nicht im Bestand`);
for (const [f, s] of Object.entries(fest.messungen)) if (!existsSync(`${AD}tests/messungen/${f}`) || sha(lies(`${AD}tests/messungen/${f}`)) !== s) fehler.push(`Messung ‚${f}‘ fehlt oder ist geändert`);

for (const [f, s] of Object.entries(fest.bilder)) if (!existsSync(AD + f) || sha(readFileSync(AD + f)) !== s) fehler.push(`Vergleichsbild ‚${f}‘ fehlt oder ist geändert`);
for (const f of fest.dokumente) if (!existsSync(AD + f)) fehler.push(`Arbeitsdokument ‚${f}‘ fehlt`);

const stand = s => alles.filter(a => eintrag(a[1])?.[1] === s).length;
const zahl = `${alles.length} Einträge und ${alleNummern.size} nummerierte Prüffälle, dazu ${fest.dokumente.length} Arbeitsdokumente: ${stand('umgezogen')} umgezogen, ${stand('gestrichen')} gestrichen, ${stand('offen')} offen`;
if (!argv.includes('--check') && !fehler.length) {
  const g = [...new Set(alles.map(a => a[0]))];
  writeFileSync(`${U}Bestand.md`, `# Bestandsliste für den Umbau auf AppDesign 6\n\nErzeugt von \`node werkzeug/bestand.mjs\`, nicht von Hand ändern. Platz und Stand stehen in \`bestand.json\`.\n\n**${zahl}**\n\n| Gruppe | Einträge | umgezogen | gestrichen | offen |\n|---|---|---|---|---|\n${g.map(x => { const a = alles.filter(y => y[0] === x), n = s => a.filter(y => eintrag(y[1])[1] === s).length; return `| ${x} | ${a.length} | ${n('umgezogen')} | ${n('gestrichen')} | ${n('offen')} |`; }).join('\n')}\n\n**Plätze:** ${Object.entries(orte).map(([k, v]) => `\`${k}\` ${v}`).join(' · ')}\n${g.map(x => `\n## ${x}\n\n| | Titel | Neuer Platz | Stand | Wortlaut |\n|---|---|---|---|---|\n${alles.filter(a => a[0] === x).map(([, id, t]) => { const [o, s, b] = eintrag(id); return `| ${id} | ${t.replace(/\|/g, '\\|')} | ${o} | ${s}${b ? ` (${b})` : ''} | ${plan.wortlaut[id] ? `ändert sich: ${plan.wortlaut[id]}` : ''} |`; }).join('\n')}\n`).join('')}`);
}
console.log(fehler.length ? fehler.map(f => `✗ Bestand: ${f}`).join('\n') : `✓ Bestand: ${zahl}`); process.exitCode = fehler.length ? 1 : 0;
