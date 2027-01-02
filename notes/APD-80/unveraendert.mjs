// APD-80: hell bleibt bei jeder Variante Bildpunkt für Bildpunkt gleich (alle Szenen); Ausgabe (.rt) bleibt auch dunkel gleich (R-6.2). Gegenprobe: dunkel muss sich unterscheiden.
import { pw, seite, szene, variantenSetzen, SZENEN, GERAETE, ruhe } from './szenen.mjs';
const b = await pw.chromium.launch(); let rot = 0, n = 0; const VS = ['a', 'b', 'c', 'd'];
// Chromium zeichnet eine Kante gelegentlich um 1 Farbstufe anders, auch ‚heute gegen heute‘. Darum gilt als gleich, was einem Foto von ‚heute‘ unmittelbar davor oder danach gleicht.
const vergleich = async (p, name, foto, gleich) => { const mit = async v => { await variantenSetzen(p, v); await p.waitForTimeout(250); return foto(); };
  const heute = [await mit('heute'), await mit('heute')];
  for (const v of VS) { const f = await mit(v); heute.push(await mit('heute')); n++; if (heute.some(h => h.equals(f)) !== gleich) { rot++; console.log('ROT', name, v, gleich ? 'verändert' : 'unverändert'); } } };
await Promise.all(Object.keys(GERAETE).map(async g => {
  for (const s of SZENEN) { const p = await seite(b, g, { dark: false, scale: 1 }); await szene(p, s, g); await vergleich(p, `hell ${g} ${s}`, () => p.screenshot({ caret: 'hide' }), true); await p.close(); }
  const p = await seite(b, g, { scale: 1 }); await szene(p, 'Reiselogbuch', g); await vergleich(p, `Gegenprobe dunkel ${g}`, () => p.screenshot(), false);
  await p.click('#shareBtn'); await ruhe(p); console.log(g, 'Teilen-Menü:', (await p.locator('.menu .mi').allTextContents()).join(' | '));
  await p.locator('.menu .mi', { hasText: process.env.PUNKT || 'Vorschau' }).first().click(); await ruhe(p); const e = p.locator('.rt').first(); await e.waitFor({ timeout: 5000 });
  await vergleich(p, `Ausgabe dunkel ${g}`, () => p.evaluate(() => { const E = ['color', 'backgroundColor', 'backgroundImage', 'borderTopColor', 'borderBottomColor']; return JSON.stringify([...document.querySelectorAll('.rt, .rt *')].map(x => { const c = getComputedStyle(x); return E.map(k => c[k]); })); }).then(x => Buffer.from(x)), true);
}));
await b.close(); console.log(rot ? `${rot} rot` : `grün (${n} Vergleiche)`); process.exit(rot ? 1 : 0);
