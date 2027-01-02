// APD-80: Bildschirmfotos aller Szenen einer Variante. Aufruf: node bilder.mjs <variante> [more]  → PRUEF_OUT/<gerät>-<szene>-<variante>[-more].png
import { mkdirSync } from 'node:fs';
import { pw, seite, szene, SZENEN, GERAETE } from './szenen.mjs';
const [id = 'heute', m] = process.argv.slice(2), more = m === 'more', out = process.env.PRUEF_OUT; mkdirSync(out, { recursive: true });
const b = await pw[process.env.PRUEF_BROWSER || 'chromium'].launch();
await Promise.all(Object.keys(GERAETE).map(async g => { for (const [i, s] of SZENEN.entries()) { const p = await seite(b, g, { variante: id, more });
  await szene(p, s, g); await p.screenshot({ path: `${out}/${g.split(' ')[0]}-${i + 1}-${id}${more ? '-more' : ''}.png` }); if (p.fehler.length) console.log(id, g, s, p.fehler); await p.close(); } }));
await b.close();
