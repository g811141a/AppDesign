// APD-80 Kontrast dunkel – Varianten als Farbtabellen (nur Muster, nichts davon steht in v5/). Jede Variante nennt nur, was sich gegenüber heute ändert.
// Gilt nur für dunkel; more = zusätzlich bei ‚Kontrast erhöhen‘ des Geräts. menu = Fläche von Menü, Sprechblase, Erklärung (heute fest #2c2c2e in design.css).
const heller = { '--card': '#2c2c2e', '--th-bg': '#3a3a3c', '--th-line': '#636366', '--zebra': '#242426', '--line': '#48484a', '--field-line': '#636366', '--row-hover': '#3a3a3c',
  '--dlg-bg': '#2c2c2e', '--dlg-card': '#3a3a3c', '--dlg-field': '#2c2c2e', '--btn': '#48484a', '--beruehrt': '#48484a', '--heben': '#7c7c80', '--gross-bg': 'rgba(58,58,60,.94)',
  '--sw-off': '#545456', '--muted': '#aeaeb2', '--danger': '#ff8a82', '--glas-knopf': 'rgba(72,72,74,.75)', '--glas-karte': 'rgba(58,58,60,.75)' };
export const VARIANTEN = {
  heute: { name: 'Heute', kurz: 'Seite schwarz, Kachel #1c1c1e, Kante kaum sichtbar', menu: '#2c2c2e', v: {}, more: {} },
  a: { name: 'A – Hellere Kante', kurz: 'Flächen wie heute, feine Kante deutlich heller', menu: '#2c2c2e',
    v: { '--shadow-line': '0 0 0 .5px rgba(255,255,255,.27)', '--line': '#48484a' }, more: { '--line': '#636366', '--shadow-line': '0 0 0 .5px rgba(255,255,255,.5)' } },
  b: { name: 'B – Hellere Kachel', kurz: 'Seite schwarz, alle Flächen eine Stufe heller', menu: '#3a3a3c', v: heller, more: { '--accent': '#5cb8ff', '--line': '#7c7c80', '--th-line': '#7c7c80', '--field-line': '#7c7c80' } },
  c: { name: 'C – Dunkelgraue Seite', kurz: 'Seite #1c1c1e statt schwarz, Kachel #2c2c2e', menu: '#3a3a3c', v: { '--bg': '#1c1c1e', ...heller },
    more: { '--accent': '#5cb8ff', '--line': '#7c7c80', '--th-line': '#7c7c80', '--field-line': '#7c7c80' } },
  d: { name: 'D – Halbe Stufe und Kante', kurz: 'Seite schwarz, Kachel #242426, dazu hellere Kante', menu: '#363638',
    v: { '--card': '#242426', '--th-bg': '#363638', '--th-line': '#545456', '--zebra': '#1c1c1e', '--line': '#444446', '--field-line': '#545456', '--row-hover': '#363638',
      '--dlg-bg': '#242426', '--dlg-card': '#363638', '--dlg-field': '#242426', '--btn': '#444446', '--beruehrt': '#444446', '--heben': '#6c6c70', '--gross-bg': 'rgba(54,54,56,.94)',
      '--sw-off': '#48484a', '--muted': '#aeaeb2', '--danger': '#ff8a82', '--shadow-line': '0 0 0 .5px rgba(255,255,255,.27)', '--glas-knopf': 'rgba(68,68,70,.75)', '--glas-karte': 'rgba(54,54,56,.75)' },
    more: { '--accent': '#5cb8ff', '--line': '#7c7c80', '--th-line': '#7c7c80', '--field-line': '#7c7c80', '--shadow-line': '0 0 0 .5px rgba(255,255,255,.5)' } },
};
// D2 (Wunsch von 0063): D mit hellerem Blau nur für Text und Icons; gefüllte blaue Flächen behalten Apples #0a84ff. zusatz: zwei Flächen, die heute --accent statt --accent-fill nehmen
VARIANTEN.d2 = { ...VARIANTEN.d, name: 'D2 – wie D, Blau heller', kurz: 'wie D, blauer Text und blaue Icons heller, blaue Flächen gleich', v: { ...VARIANTEN.d.v, '--accent': '#54aaff', '--accent-fill': '#0a84ff' },
  zusatz: ':root.ad-appearance-dark .check input { accent-color: var(--accent-fill); } :root.ad-appearance-dark .ad-guidedform-bar i.on { background: var(--accent-fill); }' };
const block = o => Object.entries(o).map(([k, w]) => `${k}: ${w};`).join(' ');
// wurzel: ':root' in der App; menu-Regeln genau an den Stellen, an denen design.css heute #2c2c2e fest einträgt
export function css(id) {
  const x = VARIANTEN[id]; if (id === 'heute') return '';
  const R = ':root.ad-appearance-dark';
  return `${R} { ${block(x.v)} } ${x.zusatz || ''}
${R} :is(.pop, .ad-expansiontooltip) { background: ${x.menu}; }
${R}.ad-appearance-reduced-transparency .menu { background: ${x.menu}; }
@media (prefers-reduced-transparency: reduce) { ${R} .menu { background: ${x.menu}; } }
@media (prefers-contrast: more) { ${R} { --accent: #409cff; --accent-fill: #0060df; --muted: #c7c7cc; ${block(x.more)} } }`;
}
