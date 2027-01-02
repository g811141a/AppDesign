// AppDesign · werkzeug/bestand-einfrieren.mjs – hält einmal zu Beginn des Umbaus auf AppDesign 6 den ganzen Bestand fest (arbeit/umbau/eingefroren.json); geprüft wird er mit werkzeug/bestand.mjs.
//   node werkzeug/bestand-einfrieren.mjs --app <ReiseLogBuch> --import <ReiseLogBuch-Import> --acorn <Ordner mit node_modules/acorn>
// Ausgangspunkt ist nicht eine Liste von Themen, sondern was wirklich da ist: jede Datei der drei Repos und ihrer Zweige, jeder Absatz der lebenden Dokumente, jeder Name im Code (APD-149, Nutzer 24.12.2026).
// Aus dem privaten Import-Repo stehen hier nur Dateinamen, Nummern und Prüfsummen, nie Text.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const AD = fileURLToPath(new URL('../', import.meta.url)), F = `${AD}fassung/5.26.0/`, argv = process.argv.slice(2), arg = n => { const i = argv.indexOf(n); if (i < 0) { console.log(`Aufruf: ${n} <Ordner> fehlt`); process.exit(2); } return resolve(argv[i + 1]) + '/'; };
const app = arg('--app'), imp = arg('--import'), acorn = createRequire(arg('--acorn'))('acorn');
const lies = p => readFileSync(p, 'utf8'), sha = t => createHash('sha256').update(t).digest('hex').slice(0, 16);
const nummern = t => [...new Set(t.match(/\b(?:APD|RLB|RLI)-\d+\/[A-Z]+-?\d+|\bP-\d+\/(?:[A-Z]+-)?\d+/g) || [])].sort();
const unter = d => readdirSync(AD + d, { recursive: true }).map(f => `${d}/${f}`).filter(f => statSync(AD + f).isFile()).sort();
const git = (d, ...a) => execFileSync('git', ['-C', d, '-c', 'core.quotepath=false', ...a], { encoding: 'utf8', maxBuffer: 1e8 }).split('\n').filter(Boolean);
const out = { app: 'Reiselogbuch 3.83.0', pruefungen: {}, messungen: {} };
for (const f of readdirSync(`${app}tests/`).filter(f => f.endsWith('.mjs')).sort()) { const t = lies(`${app}tests/${f}`); out.pruefungen[f] = { sha: sha(t), nummern: nummern(t) }; }
for (const f of readdirSync(`${AD}tests/messungen`).sort()) out.messungen[f] = sha(lies(`${AD}tests/messungen/${f}`));

// ---------- Quellen: jede Adresse von Apple, WebKit und anderen Fachseiten mit Titel und Fundstellen ----------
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

// ---------- jede Datei der drei Repos und jede Datei, die nur auf einem Zweig liegt ----------
out.dateien = { AppDesign: git(AD, 'ls-files').filter(f => !/^(?:fassung|arbeit)\//.test(f)), ReiseLogBuch: git(app, 'ls-files'), 'ReiseLogBuch-Import': git(imp, 'ls-files') };
out.fassungen = readdirSync(`${AD}fassung`).filter(v => /^\d/.test(v)).sort();
out.zweige = {};
for (const [repo, d] of [['AppDesign', AD], ['ReiseLogBuch', app], ['ReiseLogBuch-Import', imp]]) for (const b of git(d, 'for-each-ref', '--format=%(refname)', 'refs/remotes/alle'))
  for (const f of git(d, 'diff', '--name-only', '--diff-filter=A', repo === 'ReiseLogBuch-Import' ? 'HEAD' : 'HEAD', b, '--', '.', ':!fassung')) (out.zweige[`${repo}: ${f}`] ??= []).push(b.replace('refs/remotes/alle/', ''));

// ---------- jeder Absatz der lebenden Dokumente: Abschnitt, Anfang, Prüfsumme ----------
const absaetze = (t, privat) => { const o = []; let ab = 'Kopf', code = false, akt = null; const fertig = () => { if (akt?.t.trim() && !/^[-|: ]+$/.test(akt.t)) o.push({ ab: akt.ab, sha: sha(akt.t), ...(privat ? {} : { anfang: akt.t.replace(/\s+/g, ' ').replace(/[*`]/g, '').slice(0, 90) }) }); akt = null; };
  for (const z of t.split('\n')) {
    if (/^```/.test(z.trim())) { code = !code; if (code) { fertig(); akt = { ab, t: '' }; } else fertig(); continue; }
    if (code) { akt.t += z + '\n'; continue; }
    const h = /^#{2,4} (.+)/.exec(z); if (h) { fertig(); ab = h[1]; if (/^Versionsgeschichte|^Zuordnung alt/.test(ab)) break; continue; }
    if (!z.trim() || /^---+$/.test(z)) { fertig(); continue; }
    if (/^\s*(?:[-*]|\d+\.) |^\|/.test(z)) { fertig(); akt = { ab, t: z }; } else if (akt) akt.t += ' ' + z.trim(); else akt = { ab, t: z };
  } fertig(); return o; };
const doku = { 'Designrichtlinie allgemein': `${F}README - Designrichtlinie allgemein.md`, 'Zusammenarbeit allgemein': `${AD}README - Zusammenarbeit allgemein.md`, 'CLAUDE.md AppDesign': `${AD}CLAUDE.md`, 'README AppDesign': `${AD}README.md`, 'Prüfungen AppDesign': `${F}tests/README.md`, 'Apple-Bilder': `${AD}apple-referenz/README.md`,
  'Funktionen Reiselogbuch': `${app}PROMPT.md`, 'Designrichtlinie Reiselogbuch': `${app}README - Designrichtlinie Reiselogbuch.md`, 'CLAUDE.md Reiselogbuch': `${app}CLAUDE.md`, 'README Reiselogbuch': `${app}README.md`, 'Prüfungen Reiselogbuch': `${app}tests/README.md`, 'Import Anleitung': `${imp}PROMPT.md`, 'Import CLAUDE.md': `${imp}CLAUDE.md`, 'Import README': `${imp}README.md` };
const da = p => { try { return lies(p); } catch { return ''; } };
out.absaetze = Object.fromEntries(Object.entries(doku).map(([n, p]) => [n, absaetze(da(p), n.startsWith('Import'))]));
const p = lies(`${imp}PROMPT.md`), k = lies(`${imp}ERKENNTNISSE.md`), nr = (t, x) => [...new Set(t.match(new RegExp(`\\b${x}-\\d+\\b`, 'g')))].sort((a, b) => a.slice(2) - b.slice(2));
out.konvertierung = [...nr(p, 'I'), ...nr(k, 'K')];

// ---------- Code: öffentliche Namen, Farben und Maße, Icons, Klassen, Nummern je Abschnitt, sichtbare Texte, Datenfelder ----------
const ui = lies(`${F}ui.js`), css = lies(`${F}design.css`), html = lies(`${app}index.html`), s = JSON.parse(lies(`${F}schnittstelle.json`));
out.namen = [...new Set([...s.app, ...s.pruefungen])].sort();
out.werte = [...new Set([...css.matchAll(/(--[a-z][\w-]*)\s*:/g)].map(m => m[1]))].sort();
out.icons = [...ui.slice(ui.indexOf('const ICONS = {'), ui.indexOf('\n};', ui.indexOf('const ICONS = {'))).matchAll(/(?:^|[,{\s])'?([a-z][a-z0-9-]*)'?\s*:\s*['`"]</g)].map(m => m[1]).sort();
out.klassen = [...new Set([...css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\{[^{}]*\}/g, '{}').matchAll(/\.([a-zA-Z][\w-]*)/g)].map(m => m[1]))].sort();
const kopf = /^\s*\/\* -+ (.*?) -+ \*\/|^\s*\/\* -+ (.*)$/; out.codeteile = []; let teil = { titel: 'Kopf', t: '' };
for (const z of ui.split('\n')) { const m = kopf.exec(z); if (m) { out.codeteile.push(teil); teil = { titel: (m[1] ?? m[2]).trim(), t: '' }; } teil.t += z + '\n'; } out.codeteile.push(teil);
out.codeteile = out.codeteile.map(({ titel, t }) => ({ titel: titel.replace(/ \(seit.*| \(AD-Bean.*| \(R-.*/, ''), zeilen: t.split('\n').length - 1, nummern: nummern(t), funktionen: [...t.matchAll(/^\s{0,2}(?:async )?function (\w+)|^(?:const|let) (\w+) =/gm)].map(m => m[1] ?? m[2]), klassen: out.klassen.filter(c => new RegExp(`(?<![\\w-])${c}(?![\\w-])`).test(t)) }));
const sichtbar = (code, seite = '') => { const o = new Set(), nimm = roh => { const a = [...roh.matchAll(/(?:aria-label|placeholder|title|alt)="([^"]+)"/g)].map(m => m[1]); for (let x of [...a, ...roh.replace(/<!--[\s\S]*?-->/g, '').split(/<[^>]*>|[<>]/)]) { x = x.replace(/\s+/g, ' ').trim();
      if (/^(?:HTML|PDF)$/.test(x) || x.length > 2 && /[A-ZÄÖÜ][a-zäöüß]{2,}|[a-zäöüß]{3,} [a-zäöüß]{2,}/.test(x) && !/\\|[=#[\]]|;(?! [a-zäöüß]+ [a-zäöüß])|^\.|\) |px|=>|::|--|:not|\bvar\(|^[a-z]+[A-Z]\w*$|^[A-Z][a-zA-Z]+$(?<![a-zäöü])|^[a-z-]+ [a-z-]+$|svg/.test(x)) o.add(x); } };
  const geh = n => { if (!n || typeof n !== 'object') return; if (Array.isArray(n)) return n.forEach(geh); if (n.type === 'Literal' && typeof n.value === 'string') nimm(n.value); else if (n.type === 'TemplateLiteral') nimm(n.quasis.map(q => q.value.cooked).join('{}')); for (const k in n) if (k !== 'type') geh(n[k]); };
  geh(acorn.parse(code, { ecmaVersion: 'latest', sourceType: 'script' })); if (seite) nimm(seite); return [...o].sort(); };
const skripte = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join('\n;\n'); if (!skripte) throw new Error('Skript der App nicht gefunden');
out.texte = { AppDesign: sichtbar(ui), Reiselogbuch: sichtbar(skripte, html.replace(/<(script|style)[\s\S]*?<\/\1>/g, '')) };
const n1 = skripte.slice(skripte.indexOf('function normalizeTrip'), skripte.indexOf('\n}', skripte.indexOf('function normalize(data)')));
out.datenfelder = [...new Set([...n1.matchAll(/\b(?:t|e|data|settings)\.([a-zA-Z]\w*)\s*(?:\?\?=|\|\|=|=(?!=))/g)].map(m => m[1]).concat([...n1.matchAll(/\[((?:'\w+',? ?)+)\]/g)].flatMap(m => m[1].match(/\w+/g)), ['id', 'start', 'end', 'metaAt', 'dayAt', 'changedAt', 'changedOn', 'deleted', 'savedAt', 'savedOn', 'price', 'km', 'sameQuarter', 'noMap', 'locked', 'kosten']))].sort();

// ---------- offene Themen und Regeln der Zusammenarbeit ----------
const offen = (t, r) => [...t.slice(0, t.indexOf('\n## Erledigt')).matchAll(/^\| ((?:APD|RLB|RLI|P)-\d+) \| (?:(\d) \| )?(.*)$/gm)].filter(m => m[2]).map(m => ({ nr: m[1], repo: r, titel: m[3].replace(/\*\*/g, '').split(/ \(|:|\. /)[0].slice(0, 80) }));
out.offen = [...offen(lies(`${AD}BACKLOG.md`), 'AppDesign'), ...offen(lies(`${app}BACKLOG.md`), 'ReiseLogBuch')];
const z = lies(`${AD}README - Zusammenarbeit allgemein.md`);
out.zusammenarbeit = [...[...z.slice(z.indexOf('## 0. '), z.indexOf('## 1. ')).matchAll(/^(\d+)\. \*\*([^*]+)\*\*/gm)].map(m => [`0 Nr. ${m[1]}`, m[2].replace(/:$/, '')]).sort((a, b) => a[0].slice(6) - b[0].slice(6)), ['1', 'Sprache und Ton'], ...[...z.matchAll(/^### (2\.\d) (.+)$/gm)].map(m => [m[1], m[2]])];
writeFileSync(`${AD}arbeit/umbau/eingefroren.json`, JSON.stringify(out, null, 1) + '\n');
const l = x => Array.isArray(x) ? x.length : Object.values(x).reduce((n, v) => n + (Array.isArray(v) ? v.length : 1), 0);
console.log(Object.entries(out).filter(([, v]) => typeof v === 'object').map(([n, v]) => `${n} ${l(v)}`).join(' · '));
