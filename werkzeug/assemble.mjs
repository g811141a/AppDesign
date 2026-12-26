// AppDesign · werkzeug/assemble.mjs – setzt ui.js, design.css und serviceworker.js aus den Stücken in v6/ zusammen (Umsetzungsplan Schritt 1.1, APD-149; Erklärung in v6/README.md).
//   node werkzeug/assemble.mjs --check          Rückgabewert 1, wenn das Ergebnis nicht Zeichen für Zeichen der Fassung in v6/order.json (source) gleicht,
//                                               ein Stück fehlt oder übrig ist oder eine Datei in v6/ nicht genannt wird
//   node werkzeug/assemble.mjs --out <Ordner>   schreibt die zusammengesetzten Dateien nach <Ordner>
//   dazu --root <Ordner>                        anderes AppDesign statt dieses (für die Prüfung tests/assemble.mjs)
// Prüfung: node tests/assemble.mjs (mit Gegenproben)
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Marke zwischen zwei Stücken derselben Datei, gültig in JavaScript und CSS
export const PART = '/* ===== part ===== */\n';
// Dateien in v6/, die kein Stück sind
const OTHER = f => ['README.md', 'order.json', 'base/sources.json'].includes(f) || /^beans\/[a-z]+\/(bean\.json|test\.mjs|handle\.mjs)$/.test(f);

// Liefert je Ergebnisdatei ihre Stücke in Reihenfolge: { source, outputs: { 'ui.js': [{ path, text }] }, errors }
export function readParts(v6) {
  const { source, files } = JSON.parse(readFileSync(join(v6, 'order.json'), 'utf8')), errors = [], pieces = new Map(), used = new Map(), outputs = {};
  for (const f of readdirSync(v6, { recursive: true }).map(f => f.replaceAll('\\', '/')).sort()) if (statSync(join(v6, f)).isFile() && !OTHER(f)) pieces.set(f, readFileSync(join(v6, f), 'utf8').split(PART));
  for (const [name, order] of Object.entries(files)) {
    outputs[name] = [];
    for (const path of order) {
      const n = used.get(path) ?? 0, text = pieces.get(path)?.[n]; used.set(path, n + 1);
      if (text === undefined) errors.push(pieces.has(path) ? `${path}: Stück ${n + 1} fehlt, die Datei hat nur ${pieces.get(path).length}` : `${path} steht in order.json, fehlt aber`);
      else outputs[name].push({ path, text });
    }
  }
  for (const [path, list] of pieces) {
    const n = used.get(path) ?? 0;
    if (!n) errors.push(`${path} steht nicht in order.json`); else if (n < list.length) errors.push(`${path}: ${list.length} Stücke, in order.json nur ${n}`);
    if (list.some(t => !t)) errors.push(`${path}: ein Stück ist leer`);
  }
  return { source, outputs, errors };
}
export const assemble = parts => parts.map(p => p.text).join('');

// Erste Abweichung mit Datei und Zeile, damit man sie findet
function difference(name, parts, expected) {
  const text = assemble(parts); if (Buffer.from(text).equals(Buffer.from(expected))) return null;
  let i = 0; while (i < text.length && text[i] === expected[i]) i++;
  let end = 0; const at = parts.find(p => (end += p.text.length) > i) ?? parts.at(-1), line = expected.slice(0, i).split('\n').length;
  return `${name} weicht ab Zeile ${line} ab (Stück aus ${at?.path}): ${JSON.stringify(text.slice(i, i + 50))} statt ${JSON.stringify(expected.slice(i, i + 50))}`;
}

function main() {
  const argv = process.argv.slice(2), arg = n => { const i = argv.indexOf(n); return i < 0 ? null : argv[i + 1]; };
  const root = arg('--root') ? resolve(arg('--root')) : fileURLToPath(new URL('../', import.meta.url)), out = arg('--out');
  if (!argv.includes('--check') && !out) { console.error('Aufruf: node werkzeug/assemble.mjs --check | --out <Ordner>'); return 1; }
  const { source, outputs, errors } = readParts(join(root, 'v6')), names = Object.keys(outputs);
  if (argv.includes('--check')) {
    for (const f of ['ui.js', 'design.css', 'serviceworker.js']) if (!names.includes(f)) errors.push(`${f} fehlt in order.json`);
    for (const f of names) {
      const file = join(root, source, f); if (!existsSync(file)) { errors.push(`${source}/${f} fehlt`); continue; }
      const d = difference(f, outputs[f], readFileSync(file, 'utf8')); if (d) errors.push(d);
    }
  }
  if (errors.length) { console.error(errors.map(e => `✗ Zusammensetzen: ${e}`).join('\n')); return 1; }
  if (out) { mkdirSync(out, { recursive: true }); for (const f of names) writeFileSync(join(out, f), assemble(outputs[f])); }
  const count = names.reduce((n, f) => n + outputs[f].length, 0), paths = new Set(names.flatMap(f => outputs[f].map(p => p.path)));
  console.log(`✓ Zusammensetzen: ${names.join(', ')} aus ${count} Stücken in ${paths.size} Dateien${argv.includes('--check') ? `, Zeichen für Zeichen gleich wie ${source}` : ''}`);
  return 0;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exitCode = main();
