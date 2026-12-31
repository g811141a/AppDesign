// AppDesign · tools/sentences.mjs – jeder Satz der Regeln und Anleitungen findet sich nach dem Umbau wieder (Zusammenarbeitsmodell 0 Nr. 36, Zentralkern-Architektur 21.7, Umsetzungsplan 2 und 4.5)
//   node tools/sentences.mjs                    Übersicht je Dokument
//   node tools/sentences.mjs --check            Rückgabewert 1, sobald ein Satz ohne Nachweis fehlt; läuft in bestand.mjs --check und damit in doku-regeln
//   node tools/sentences.mjs --final            zusätzlich darf kein Satz mehr nur am alten Ort stehen (Abschluss, Schritt 4.5)
//   node tools/sentences.mjs --compare [Teil]   Alt und Neu nebeneinander für die Freigabe, [Teil] z. B. ‚Zusammenarbeit‘ oder ‚R-3.1‘
//   node tools/sentences.mjs --add              neue Sätze der lebenden Dokumente aufnehmen (nach einer freigegebenen Änderung)
//   node tools/sentences.mjs --freeze --app <ReiseLogBuch>   einmal zu Beginn: notes/rebuild/sentences.json
// Ein Satz ist nachgewiesen, wenn er wörtlich in einem lebenden Dokument oder in v6/ steht, oder durch einen Eintrag in notes/rebuild/sentences-proof.json:
//   "<Kennung>": { "to": "<Datei>", "as": "<neuer Wortlaut, steht genau so dort>" }
//   "<Kennung>": { "obsolete": "<Grund, warum der Anlass weggefallen ist>", "yes": "Nutzer TT.MM.JJJJ" }
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { newPath, renameLine } from './rename-paths.mjs';

const AD = fileURLToPath(new URL('../', import.meta.url)), LIST = 'notes/rebuild/sentences.json', PROOF = 'notes/rebuild/sentences-proof.json';
const OWN = ['Designmodell.md', 'Zusammenarbeitsmodell.md', 'CLAUDE.md', 'README.md', 'tests/README.md', 'references/README.md'];
const APP = ['PROMPT.md', 'README - Designrichtlinie Reiselogbuch.md', 'CLAUDE.md', 'README.md', 'tests/README.md'];
// Kopfzeile ‚Version X.Y.Z · Stand TT.MM.JJJJ‘: muss dastehen, Nummer und Datum ändern sich mit jeder Version
const STAMP = /^Version \d+\.\d+\.\d+ · Stand \d\d\.\d\d\.\d{4}$/;
const read = p => readFileSync(p, 'utf8'), words = t => t.match(/[\p{L}\p{N}]+/gu) ?? [], key = t => STAMP.test(t) ? 'Version Stand' : words(t).join(' ');
const plain = t => t.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/<br\s*\/?>/g, ' ').replace(/\*\*|`/g, '').replace(/\s+/g, ' ').trim();
const SHORT = /(?:^|[\s(])(?:z\. ?B|d\. ?h|u\. ?a|bzw|usw|ca|vgl|Nr|Abs|Kap|S|max|min|evtl|ggf|inkl|sog|[A-Za-z]|\d+)\.$/;

// Text in Sätze teilen, auch am Strichpunkt, damit jede Aussage für sich steht; Bruchstücke unter drei Wörtern gehören zum Satz davor
export function split(text) {
  const out = []; let now = '';
  for (const piece of plain(text).split(/(?<=[.!?][)‘“]?|;) +/)) { now = now ? `${now} ${piece}` : piece; if (!SHORT.test(now) || !/[.]$/.test(now)) { if (words(now).length < 3 && out.length) out[out.length - 1] += ` ${now}`; else out.push(now); now = ''; } }
  if (now) out.push(now);
  return out.filter(s => words(s).length);
}
// Dokument in Sätze mit ihrem Teil (Überschrift, Nummer der Regel oder des Punkts)
export function sentences(doc) {
  const out = []; let part = 'Kopf', item = '', block = [], code = false;
  const put = (t, p = item || part) => split(t).forEach(s => out.push({ part: p, text: s })), flush = () => { if (block.length) put(block.join(' ')); block = []; };
  for (const line of doc.split('\n')) {
    if (/^\s*(?:> ?)?```/.test(line)) { flush(); code = !code; continue; }
    if (code) { if (words(line).length) out.push({ part: item || part, text: line.trim() }); continue; }
    const l = line.replace(/^\s*(?:> ?)+/, ''), head = /^#{1,6} (.+)$/.exec(l), row = /^\s*\|(.+)\|\s*$/.exec(l), list = /^\s*(?:[-*]|(\d+)\.) +(.*)$/.exec(l);
    if (head) { flush(); part = plain(head[1]); item = ''; out.push({ part, text: part }); }
    else if (row) {
      flush(); const cells = row[1].split(/(?<!\\)\|/).map(plain); if (cells.every(c => /^:?-*:?$/.test(c))) continue;
      const id = /^((?:R-\d+\.\d+)|(?:G-\d+))$/.exec(cells[0])?.[1] ?? (item || part), small = cells.filter((c, i) => !i || words(c).length < 4);
      out.push({ part: id, text: small.join(' · ') }); cells.forEach((c, i) => { if (i && words(c).length >= 4) put(c, id); });
    } else if (!l.trim() || /^---+$/.test(l.trim())) flush();
    else if (list) { flush(); if (list[1] && /^\d/.test(line)) item = `${part.split(' ')[0]} Nr. ${list[1]}`; block.push(list[2]); }
    else block.push(l.trim());
  }
  flush(); return out.filter(s => words(s.text).length);
}
const count = list => list.reduce((m, s) => m.set(key(s.text), (m.get(key(s.text)) ?? 0) + 1), new Map());
// Kennung: Prüfsumme aus Dokument und Text, bei gleichen Sätzen mit laufender Nummer
const tag = (doc, list, seen = new Map()) => list.map(s => { const h = createHash('sha256').update(`${doc}\n${key(s.text)}`).digest('hex').slice(0, 10), n = (seen.get(h) ?? 0) + 1; seen.set(h, n); return { id: n > 1 ? `${h}-${n}` : h, doc, ...s }; });
const strings = v => typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : [];
const tree = d => existsSync(AD + d) ? readdirSync(AD + d, { recursive: true }).map(f => d + f) : [];

// Die Liste hält Dokument und Wortlaut vom Beginn des Umbaus fest und bleibt so. Beim Vergleichen bekommen Dokument und Satz auf beiden Seiten die neuen Namen (Schritt 1.6):
// Damit zählt ein Satz als unverändert, wenn sich in ihm nur solche Namen geändert haben, und nur dann. Alte Namen in lebenden Dateien meldet tools/rename-paths.mjs --check
export const storedSentences = () => JSON.parse(read(AD + LIST));
export const translated = list => list.map(s => { const doc = s.app ? s.doc : newPath(s.doc); return { ...s, doc, text: renamed(doc, s.text) }; });
const renamed = (doc, text) => renameLine(doc, text).text, now = (f, text) => sentences(text).map(s => ({ ...s, text: renamed(f, s.text) }));
export function checkSentences({ final = false, list = translated(storedSentences()), proof = existsSync(AD + PROOF) ? JSON.parse(read(AD + PROOF)) : {}, live = f => existsSync(AD + f) ? read(AD + f) : '' } = {}) {
  const errors = [], state = new Map(), docs = Object.fromEntries(OWN.map(f => [f, count(now(f, live(f)))])), fresh = new Set(), code = [];
  // neuer Stand: jeder Satz in den Dokumenten, Steckbriefen und Texten von v6/
  for (const f of [...tree('v6/'), ...tree('template/'), 'Zentralkern-Architektur.md']) {
    if (/\.md$/.test(f)) sentences(live(f)).forEach(s => fresh.add(key(s.text)));
    else if (/\.json$/.test(f)) strings(JSON.parse(live(f))).flatMap(split).forEach(s => fresh.add(key(s)));
  }
  const elsewhere = (k, own) => fresh.has(k) || (words(k).length > 4 && OWN.some(f => f !== own && docs[f].has(k))), used = new Map();
  for (const s of list) {
    const k = key(s.text), p = proof[s.id], where = `${s.doc} › ${s.part}: ‚${s.text.slice(0, 90)}‘ (${s.id})`;
    if (p) {
      if (p.obsolete !== undefined) { if (words(p.obsolete).length < 3) errors.push(`${where}: obsolet ohne Grund`); if (!/^Nutzer \d\d\.\d\d\.\d{4}/.test(p.yes ?? '')) errors.push(`${where}: obsolet, es fehlt das Ja des Nutzers mit Datum`); state.set(s.id, 'obsolet'); }
      else { if (!p.to || !p.as || /^(?:arbeit|notes|fassung|releases|v[45])\//.test(p.to) || !existsSync(AD + p.to) || !key(live(p.to)).includes(key(p.as)) || words(p.as).length < 3) errors.push(`${where}: neuer Wortlaut steht nicht in ${p.to}`); state.set(s.id, 'neu gefasst'); }
      continue;
    }
    if (docs[s.doc] && !s.app) { const n = (used.get(s.doc + k) ?? 0) + 1; used.set(s.doc + k, n); if (n <= (docs[s.doc].get(k) ?? 0)) { state.set(s.id, 'unverändert'); continue; } }
    if (elsewhere(k, s.app ? '' : s.doc)) { state.set(s.id, 'umgezogen'); continue; }
    state.set(s.id, s.app ? 'wartet' : 'fehlt');
    if (!s.app) errors.push(`${where}: steht nirgends mehr – neuen Wortlaut oder ‚obsolet‘ mit Ja in ${PROOF} eintragen`);
    else if (final) errors.push(`${where}: Satz des Reiselogbuchs noch ohne neuen Ort`);
  }
  for (const id of Object.keys(proof)) if (!list.some(s => s.id === id)) errors.push(`${PROOF}: ‚${id}‘ gehört zu keinem Satz`);
  // Was neu dazukommt, wird mit gesichert
  const known = new Map(OWN.map(f => [f, count(list.filter(s => !s.app && s.doc === f))]));
  const added = OWN.flatMap(f => now(f, live(f)).filter(s => !known.get(f).has(key(s.text))).map(s => ({ doc: f, ...s }))).filter(s => !Object.values(proof).some(p => p.to === s.doc && key(s.text).includes(key(p.as ?? '\n'))));
  const moved = new Set(list.filter(s => proof[s.id] || fresh.has(key(s.text))).map(s => s.id));   // schon im neuen Stand, auch wenn der alte Ort noch steht
  return { errors, state, added, list, proof, moved };
}

const argv = process.argv.slice(2);
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const save = list => writeFileSync(AD + LIST, `[\n${list.map(s => JSON.stringify(s)).join(',\n')}\n]\n`);
  if (argv.includes('--freeze')) {
    if (existsSync(AD + LIST)) { console.error(`✗ Sätze: ${LIST} gibt es schon – neue Sätze mit --add`); process.exit(1); }
    const app = resolve(argv[argv.indexOf('--app') + 1]) + '/', base = f => read(AD + (existsSync(`${AD}fassung/5.27.0/${f}`) ? `fassung/5.27.0/${f}` : f));
    save([...OWN.flatMap(f => tag(f, sentences(base(f)))), ...APP.flatMap(f => tag(`ReiseLogBuch/${f}`, sentences(read(app + f))).map(s => ({ ...s, app: true })))]);
  }
  if (argv.includes('--add')) { const { added } = checkSentences(), all = storedSentences(); for (const s of added) { const n = tag(s.doc, [s])[0]; let id = n.id; for (let i = 2; all.some(x => x.id === id); i++) id = `${n.id}-${i}`; all.push({ ...n, id }); } save(all); console.log(`✓ Sätze: ${added.length} aufgenommen`); }
  const { errors, state, added, list, proof } = checkSentences({ final: argv.includes('--final') }), before = new Map(storedSentences().map(s => [s.id, s.text]));
  if (argv.includes('--compare')) {
    const part = argv[argv.indexOf('--compare') + 1] ?? '', cell = t => t.replace(/\|/g, '\\|');
    console.log(`| Teil | Alt | Neu |\n|---|---|---|\n${list.filter(s => proof[s.id] && `${s.doc} ${s.part}`.includes(part)).map(s => { const p = proof[s.id]; return `| ${cell(s.part)} | ${cell(before.get(s.id))} | ${cell(p.as ? `${p.as} (${p.to})` : `**obsolet:** ${p.obsolete} (${p.yes ?? 'noch ohne Ja'})`)} |`; }).join('\n')}`); process.exit(0);
  }
  if (!argv.includes('--check')) for (const d of new Set(list.map(s => s.doc))) { const n = {}; for (const s of list) if (s.doc === d) n[state.get(s.id)] = (n[state.get(s.id)] ?? 0) + 1; console.log(`  ${d}: ${Object.entries(n).map(([k, v]) => `${v} ${k}`).join(', ')}`); }
  if (added.length) errors.push(`${added.length} neue Sätze sind noch nicht gesichert, z. B. ‚${added[0].text.slice(0, 70)}‘ in ${added[0].doc} – node tools/sentences.mjs --add`);
  if (errors.length) { console.error(errors.slice(0, 40).map(e => `✗ Sätze: ${e}`).join('\n') + (errors.length > 40 ? `\n✗ Sätze: … und ${errors.length - 40} weitere` : '')); process.exit(1); }
  const n = {}; for (const v of state.values()) n[v] = (n[v] ?? 0) + 1;
  console.log(`✓ Sätze: ${list.length} gesichert (${Object.entries(n).map(([k, v]) => `${v} ${k}`).join(', ')})`);
}
