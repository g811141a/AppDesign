// APD-80: Messung je Variante. 1. Paare aus den Farbtabellen der laufenden App (WCAG-Verhältnis und Helligkeit L*), 2. Kontrastprüfung R-10.2 und R-1.9 aus hig.mjs in allen
// Szenen, 3. Bildpunkte: Kachel gegen Seite im Bildschirmfoto. Aufruf: node messen.mjs <variante> [more]  → out/<variante>[-more].json. Browser: PRUEF_BROWSER
import { writeFileSync, mkdirSync } from 'node:fs';
import { pw, seite, szene, SZENEN, GERAETE } from './szenen.mjs';
import { createCheck } from '../../fassung/5.24.0/tests/hig.mjs';
const [id = 'heute', m] = process.argv.slice(2), more = m === 'more', out = process.env.PRUEF_OUT || new URL('out/', import.meta.url).pathname; mkdirSync(out, { recursive: true });
const b = await pw[process.env.PRUEF_BROWSER || 'chromium'].launch();
const erg = { id, more, paare: null, hig: [], fehler: [] };
await Promise.all(Object.keys(GERAETE).map(async g => {
  const p = await seite(b, g, { variante: id, more, scale: 1 });
  if (g === 'iPhone hoch') erg.paare = await p.evaluate(() => {
    const cs = getComputedStyle(document.documentElement), h = document.createElement('i'); document.body.append(h);
    const rgb = v => { h.style.backgroundColor = ''; h.style.backgroundColor = v.startsWith('--') ? `var(${v})` : v; return getComputedStyle(h).backgroundColor.match(/[\d.]+/g).map(Number); };
    const ueber = (f, g) => f.slice(0, 3).map((x, i) => x * (f[3] ?? 1) + g[i] * (1 - (f[3] ?? 1)));
    const lum = c => { const l = c.slice(0, 3).map(x => (x /= 255) <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * l[0] + .7152 * l[1] + .0722 * l[2]; };
    const L = c => { const y = lum(c); return y > .008856 ? 116 * Math.cbrt(y) - 16 : 903.3 * y; };
    const k = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((a, b) => b - a); return (x + .05) / (y + .05); };
    const hex = c => '#' + c.slice(0, 3).map(x => Math.round(x).toString(16).padStart(2, '0')).join('');
    const linie = cs.getPropertyValue('--shadow-line').match(/rgba?\([^)]*\)|#\w+/)[0];
    const pop = document.createElement('div'); pop.className = 'pop'; document.body.append(pop); const menu = getComputedStyle(pop).backgroundColor; pop.remove();
    const P = [['Kachel / Seite', '--card', '--bg'], ['Kante der Kachel / Seite', linie, '--bg'], ['Kante der Kachel / Kachel', linie, '--card', '--bg'], ['Trennlinie / Kachel', '--line', '--card'], ['Bezeichnung (Verlauf Ende) / Kachel', '--th-bg', '--card'],
      ['Fenster / Seite', '--dlg-bg', '--bg'], ['Fenster / Kachel der Seite', '--dlg-bg', '--card'], ['Kasten im Fenster / Fenster', '--dlg-card', '--dlg-bg'], ['Feld / Kasten im Fenster', '--dlg-field', '--dlg-card'],
      ['Schaltfläche / Seite (Leiste)', '--btn', '--bg'], ['Schaltfläche / Kasten im Fenster', '--btn', '--dlg-card'], ['Menü / Seite', menu, '--bg'], ['Menü / Kachel', menu, '--card'], ['Kante des Menüs / Seite', linie, '--bg'],
      ['Schatten / Seite', 'rgba(0,0,0,.8)', '--bg'], ['Text / Kachel', '--ink', '--card'], ['Grauer Text / Seite', '--muted', '--bg'], ['Grauer Text / Kachel', '--muted', '--card'], ['Grauer Text / Kasten im Fenster', '--muted', '--dlg-card'],
      ['Grauer Text / Menü', '--muted', menu], ['Grauer Text / Schaltfläche', '--muted', '--btn'], ['Blau / Kachel', '--accent', '--card'], ['Blau / Kasten im Fenster', '--accent', '--dlg-card'], ['Blau / Menü', '--accent', menu],
      ['Weiß / blaue Fläche', '--accent-ink', '--accent-fill'], ['Rot / Kasten im Fenster', '--danger', '--dlg-card'], ['Rot / Menü', '--danger', menu], ['Orange / Kachel', '--warn', '--card']];
    const r = P.map(([n, f, g, unter]) => { const gr = rgb(g), fv = rgb(f), fa = ueber(fv, unter ? rgb(unter) : gr); return { n, f: hex(fa), g: hex(gr), k: +k(fa, gr).toFixed(2), dL: +Math.abs(L(fa) - L(gr)).toFixed(1) }; });
    h.remove(); return r;
  });
  for (const s of SZENEN) {
    const hig = createCheck({ skipTargets: ['.box.day .ln:not(.q) a', '.ilist .ln.q a', '.irow .ln.q a'] });
    await szene(p, s, g);
    try { await hig.measure(p, `${s} (${g})`, { schnell: true }); } catch (e) { erg.fehler.push(`${g} ${s}: ${e.message.split('\n')[0]}`); }
    const alt = console.log, zeilen = []; console.log = (...a) => zeilen.push(a.join(' ')); let n; try { n = hig.report(); } finally { console.log = alt; }
    erg.hig.push({ g, s, n, zeilen });
    await p.reload(); await p.waitForTimeout(300); const { variantenSetzen } = await import('./szenen.mjs'); await variantenSetzen(p, id);
  }
  erg.fehler.push(...p.fehler); await p.close();
}));
await b.close();
writeFileSync(`${out}/${id}${more ? '-more' : ''}.json`, JSON.stringify(erg, null, 1));
console.log(id, more ? 'more' : '', 'hig', erg.hig.map(x => x.n).join(' '), 'Fehler', erg.fehler.length, erg.fehler[0] || '');
