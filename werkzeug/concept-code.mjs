// AppDesign · werkzeug/concept-code.mjs – Code in der Zentralkern-Architektur (21.2): jeder Block kommt aus einer geprüften Datei in arbeit/umbau/code/
//   node werkzeug/concept-code.mjs           Übersicht: was steht noch im Konzept, was ist gebaut
//   node werkzeug/concept-code.mjs --write   Blöcke im Konzept aus den Dateien erneuern (danach Version und PDF)
//   node werkzeug/concept-code.mjs --check   Rückgabewert 1 bei einem Fehler; läuft auch in architektur.mjs --check und damit in doku-regeln
// Ein Block beginnt mit ```js container.js. Liste: arbeit/umbau/code/index.json
//   example  zeigt, wie man etwas benutzt, und bleibt im Konzept. Gibt es die echte Datei, nennt source: '<Pfad>' sie, und der Block kommt von dort
//   sign     Stelle, an der man den gebauten Code erkennt. Taucht sie in v6/, tools/, template/ (oder heute werkzeug/, vorlage/) auf, muss der Block aus dem Konzept heraus.
//            Danach steht im Eintrag built: '<Pfad>', die Datei hier ist gelöscht, und das Konzept nennt den Pfad. Vorher darf der Block nicht fehlen.
//   text     im Konzept nur in Worten beschrieben, ohne Block
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const AD = new URL('../', import.meta.url), CODE = new URL('arbeit/umbau/code/', AD), DOC = new URL('README - Zentralkern-Architektur.md', AD), FENCE = /^```(js|json|css|html|mjs)(?: (\S+))?\n([\s\S]*?)^```$/gm;
const fileOf = e => new URL(e?.source ?? `arbeit/umbau/code/${e?.file}`, AD);
const read = u => readFileSync(u, 'utf8');
const built = () => ['v6/', 'tools/', 'template/', 'werkzeug/', 'vorlage/'].filter(d => existsSync(new URL(d, AD))).flatMap(d => readdirSync(new URL(d, AD), { recursive: true })
  .filter(f => /\.(m?js|html)$/.test(f) && f !== 'concept-code.mjs').map(f => ({ path: d + f, text: read(new URL(d + f.split('/').map(encodeURIComponent).join('/'), AD)) })));

export function checkCode({ doc = read(DOC), list = JSON.parse(read(new URL('index.json', CODE))), sources = built(), run = true } = {}) {
  const errors = [], blocks = new Map(), known = new Map(list.map(e => [e.file, e])), has = f => existsSync(new URL(f, CODE));
  for (const [, , file, text] of doc.matchAll(FENCE)) {
    if (!file) { if (text.trim().includes('\n')) errors.push(`Block ohne Datei: ‚${text.split('\n')[0].slice(0, 50)}‘`); continue; }
    if (!known.has(file)) errors.push(`${file} fehlt in arbeit/umbau/code/index.json`);
    else if (blocks.has(file)) errors.push(`${file} steht zweimal im Konzept`);
    blocks.set(file, text);
  }
  for (const e of list) {
    const block = blocks.get(e.file), where = `${e.file} (Kapitel ${e.chapter})`;
    if (e.built) {
      if (!sources.some(s => s.path === e.built && s.text.includes(e.sign))) errors.push(`${where}: gebaut laut Liste in ${e.built}, dort ist es nicht`);
      if (block !== undefined || has(e.file)) errors.push(`${where}: ist gebaut – Block aus dem Konzept nehmen und arbeit/umbau/code/${e.file} löschen`);
      if (!doc.includes(e.built.replace(/^(v6|tools|werkzeug)\//, ''))) errors.push(`${where}: das Konzept nennt ${e.built} nicht`);
      continue;
    }
    const found = e.sign && sources.find(s => s.text.includes(e.sign));
    if (found) errors.push(`${where}: ist gebaut in ${found.path}, steht aber noch im Konzept – im Text die Datei nennen, Block herausnehmen, in der Liste built eintragen`);
    if (!existsSync(fileOf(e))) { errors.push(`${where}: ${e.source ?? `arbeit/umbau/code/${e.file}`} fehlt`); continue; }
    if (e.sign && !read(new URL(e.file, CODE)).includes(e.sign)) errors.push(`${where}: ‚${e.sign}‘ kommt in der Datei nicht vor`);
    if (e.text) continue;
    if (block === undefined) errors.push(`${where}: fehlt im Konzept, ist aber noch nicht gebaut`);
    else if (block.trimEnd() !== read(fileOf(e)).trimEnd()) errors.push(`${where}: Konzept und Datei sind verschieden – node werkzeug/concept-code.mjs --write`);
  }
  if (run) { const r = spawnSync(process.execPath, [fileURLToPath(new URL('check.mjs', CODE))], { encoding: 'utf8' }); if (r.status) errors.push(...(r.stdout + r.stderr).split('\n').filter(l => l.startsWith('✗')).map(l => l.slice(2)), ...(r.stdout.includes('✗') ? [] : ['arbeit/umbau/code/check.mjs läuft nicht'])); }
  return errors;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--write')) {
    const all = JSON.parse(read(new URL('index.json', CODE))), doc = read(DOC), next = doc.replace(FENCE, (m, lang, file) => file ? `\`\`\`${lang} ${file}\n${read(fileOf(all.find(e => e.file === file))).trimEnd()}\n\`\`\`` : m);
    if (next !== doc) writeFileSync(DOC, next); console.log(next === doc ? '✓ Code: nichts zu erneuern' : '✓ Code: Blöcke erneuert – jetzt Version, Änderungsverlauf und PDF');
  }
  const errors = checkCode(), list = JSON.parse(read(new URL('index.json', CODE))), inner = list.filter(e => e.sign);
  if (!process.argv.includes('--check')) for (const e of inner) console.log(`${e.built ? '✓' : '·'} ${e.step}  ${e.file.padEnd(16)} Kapitel ${e.chapter.padEnd(5)} ${e.built ? `gebaut in ${e.built}` : e.text ? 'offen, im Konzept nur in Worten' : 'offen, Code im Konzept'}`);
  if (errors.length) { console.error(errors.map(e => `✗ Code: ${e}`).join('\n')); process.exit(1); }
  console.log(`✓ Code: ${list.length - inner.length} Beispiele, ${inner.length} innere Teile, davon ${inner.filter(e => e.built).length} gebaut und aus dem Konzept genommen`);
}
