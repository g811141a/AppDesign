// AppDesign · werkzeug/bean-aenderungen.mjs – schreibt katalog/bean-changes.js, das Änderungslog aller AD-Beans im Bean-Katalog (seit 5.26.0, Zentralkern-Architektur 13.3).
//   node werkzeug/bean-aenderungen.mjs           Datei schreiben (nach dem CHANGELOG und nach … fassung)
//   node werkzeug/bean-aenderungen.mjs --check   Rückgabewert 1, wenn die Datei nicht mehr passt oder eine geänderte Bean im CHANGELOG der neuesten Version fehlt
// Zwei Quellen, damit nichts fehlt: die Themen im CHANGELOG mit ihrer Zeile ‚- AD-Bean: …‘ und der Vergleich des Codes jeder Bean mit der vorigen festen Fassung.
// Prüfung: checkKatalog (tests/doku.mjs), Gegenprobe BEAN_CHANGES_GEGENPROBE=1 (eine Bean gilt als geändert, steht aber nicht im CHANGELOG).
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';

const AD = new URL('../', import.meta.url), read = f => readFileSync(new URL(f, AD), 'utf8'), out = new URL('katalog/bean-changes.js', AD);
const num = v => v.split('.').reduce((a, x) => a * 1000 + +x, 0);

// Code je Bean aus ui.js bzw. serviceworker.js, ohne Kommentare und Versionsnummern
function beans(version) {
  const lines = read(`fassung/${version}/ui.js`).split('\n'), map = new Map(); let id = null;
  const plain = l => l.replace(/(^|\s)\/\/.*$/, '$1').replace(/\d+\.\d+\.\d+/g, 'V').trim();
  for (const l of lines) {
    if (/^\s*\/\* -+ .* -+ \*\//.test(l)) { id = /\/\* -+ AD-Beans? (\w+)/.exec(l)?.[1] || null; continue; }
    const p = id && plain(l); if (p) map.set(id, (map.get(id) || '') + p + '\n');
  }
  if (existsSync(new URL(`fassung/${version}/serviceworker.js`, AD))) map.set('serviceworker', read(`fassung/${version}/serviceworker.js`).split('\n').map(plain).filter(Boolean).join('\n'));
  return map;
}

const known = new Set(readdirSync(new URL('katalog/', AD)).filter(f => /^[a-z]+\.js$/.test(f)).map(f => f.slice(0, -3)));
// Titel stehen im Katalog sichtbar da: ohne Nummer und Code-Zeichen, ‚Tipp‘ statt ‚Klick‘ (R-10.6)
const topicsOf = text => [...text.matchAll(/^\*\*(.+?)\*\*[^\n]*\n([\s\S]*?)(?=^\*\*[^\n]+\*\*|$(?![\s\S]))/gm)].map(([, title, body]) => {
  const line = /^- AD-Beans?: ([\s\S]*?)(?=\n- |\n\n|$(?![\s\S]))/m.exec(body)?.[1] || '';
  return { title: title.replace(/^.*? – /, '').replace(/`/g, '').replace(/\bKlick(s?)\b/g, 'Tipp$1').replace(/\bklick/g, 'tipp'), beans: [...line.matchAll(/`([a-z]+)`/g)].map(m => m[1]).filter(b => known.has(b)) };
}).filter(t => t.beans.length);
const versions = [...read('CHANGELOG.md').matchAll(/^## (\d+\.\d+\.\d+) – (\d\d\.\d\d\.\d{4})\n([\s\S]*?)(?=^## |$(?![\s\S]))/gm)].map(([, version, date, text]) => ({ version, date, topics: topicsOf(text) }));
const fixed = readdirSync(new URL('fassung/', AD)).filter(v => /^\d+\.\d+\.\d+$/.test(v)).sort((a, b) => num(a) - num(b));
const errors = [];
for (const v of versions) {
  const i = fixed.indexOf(v.version), named = new Set(v.topics.flatMap(t => t.beans)); v.inner = [];
  if (i < 1) continue;
  const now = beans(v.version), before = beans(fixed[i - 1]);
  if (process.env.BEAN_CHANGES_GEGENPROBE && i === fixed.length - 1) before.set('datepicker', '');
  v.inner = [...now.keys()].filter(b => known.has(b) && before.has(b) && before.get(b) !== now.get(b) && !named.has(b)).sort();
  if (i === fixed.length - 1 && v.inner.length) errors.push(`CHANGELOG ${v.version}: geändert, aber in keiner Zeile ‚- AD-Bean: …‘ genannt: ${v.inner.join(', ')}`);
}
// die neueste Version steht immer da, auch ohne geänderte Bean (seit 5.27.0) – sonst sähe das Änderungslog veraltet aus
const list = versions.filter((v, i) => !i || v.topics.length || v.inner.length);
const text = `// Änderungslog der AD-Beans – erzeugt von werkzeug/bean-aenderungen.mjs, nicht von Hand ändern\nconst BEAN_CHANGES = [\n${list.map(v => '  ' + JSON.stringify(v)).join(',\n')}\n];\n`;
if (process.argv.includes('--check')) {
  if (!existsSync(out) || readFileSync(out, 'utf8') !== text) errors.push('katalog/bean-changes.js passt nicht mehr zu CHANGELOG und Fassungen – node werkzeug/bean-aenderungen.mjs');
  if (errors.length) { console.log(errors.join('\n')); process.exit(1); }
} else { writeFileSync(out, text); errors.forEach(e => console.log(`⚠ ${e}`)); }
console.log(`✓ Änderungslog: ${list.length} Versionen, ${list.reduce((n, v) => n + v.topics.length, 0)} Themen, neueste ${list[0]?.version}`);
