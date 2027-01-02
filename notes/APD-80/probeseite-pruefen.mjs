// APD-80: prüft die Probeseite in Chromium oder WebKit (PRUEF_BROWSER): Speicher des Geräts unberührt, kein Netz, Varianten wirken – auch bei offenem Fenster –, Bild je Gerät
import http from 'node:http'; import { readFileSync } from 'node:fs';
import { pw, GERAETE, WEITERE_GERAETE } from './szenen.mjs'; import { VARIANTEN } from './varianten.mjs';
const srv = http.createServer((q, r) => { r.setHeader('content-type', 'text/html; charset=utf-8'); r.end(q.url === '/' ? readFileSync(new URL('Probeseite Kontrast dunkel.html', import.meta.url)) : 'leer'); }).listen(0);
await new Promise(r => srv.on('listening', r)); const U = `http://127.0.0.1:${srv.address().port}/`, B = process.env.PRUEF_BROWSER || 'chromium', b = await pw[B].launch(); let rot = 0; const ALLE = { ...GERAETE, 'iPhone quer': WEITERE_GERAETE['iPhone quer'] };
const soll = (n, ist, s) => { if (JSON.stringify(ist) !== JSON.stringify(s)) { rot++; console.log('ROT', B, n, 'ist', ist, 'soll', s); } };
await Promise.all(Object.keys(ALLE).map(async g => {
  const p = await b.newPage({ hasTouch: true, ...ALLE[g] }), netz = [], fehler = []; p.on('request', r => { if (/^https?:/.test(r.url()) && r.url() !== U) netz.push(r.url()); }); p.on('pageerror', e => fehler.push(e.message));
  p.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.text())) fehler.push(m.text()); });
  await p.goto(U + 'x'); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('reiselogbuch.v1', 'ECHT'); });
  await p.goto(U); const f = p.frameLocator('#app'); await f.locator('.side-row, .irow').first().waitFor(); await p.waitForTimeout(500);
  // jede Schaltfläche der Leiste ganz im Bild und mindestens 44 px hoch, der App bleiben mindestens 340 px
  soll(`${g} Leiste`, await p.evaluate(() => [...document.querySelectorAll('.leiste button')].filter(b => { const r = b.getBoundingClientRect(); return r.left < 0 || r.right > innerWidth || r.height < 44; }).map(b => b.textContent)), []);
  soll(`${g} Platz der App`, await p.evaluate(() => document.getElementById('app').clientHeight >= 340), true);
  const fr = p.frames().find(x => x !== p.mainFrame()); const wert = v => fr.evaluate(v => getComputedStyle(document.documentElement).getPropertyValue(v).trim(), v);
  await fr.evaluate(() => { showTrip('a'); }); await p.waitForTimeout(700); await fr.evaluate(() => { openDayDialog(getTrip('a'), '2026-05-05'); }); await p.waitForTimeout(700);
  for (const [id, x] of Object.entries(VARIANTEN)) { await p.locator(`[data-v=${id}]`).click(); await p.waitForTimeout(80); soll(`${g} ${id} Kachel`, await wert('--card'), x.v['--card'] || '#1c1c1e'); soll(`${g} ${id} Seite`, await wert('--bg'), x.v['--bg'] || '#000000');
    await p.click('#mehr'); await p.waitForTimeout(80); soll(`${g} ${id} Kontrast erhöhen Linie`, await wert('--line'), x.more['--line'] || '#636366'); soll(`${g} ${id} Kontrast erhöhen Grau`, await wert('--muted'), '#c7c7cc'); await p.click('#mehr'); }
  await p.locator('[data-v=b]').click(); await p.click('#kante'); await p.waitForTimeout(80); soll(`${g} B mit Kante`, /\.27\)/.test(await wert('--shadow-line')), true); await p.click('#kante');
  await p.locator('[data-v=d]').click(); await fr.evaluate(() => { const t = document.querySelector('dialog textarea'); t.value += ' Neu'; t.dispatchEvent(new Event('input', { bubbles: true })); }); await p.waitForTimeout(1500);
  if (process.env.PRUEF_OUT) await p.screenshot({ path: `${process.env.PRUEF_OUT}/probe-${B}-${g.replace(' ', '-')}.png` });
  soll(`${g} gespeichert`, await fr.evaluate(() => AD.storage.save()), true);   // ausdrücklich: das automatische Speichern kommt später als die Prüfung
  soll(`${g} Speicher des Geräts`, await p.evaluate(() => JSON.stringify(localStorage)), '{"reiselogbuch.v1":"ECHT"}'); soll(`${g} Netz`, netz.filter(u => !/favicon|\/x$/.test(u)), []); soll(`${g} Skriptfehler`, fehler, []);
}));
// Vorschau im Chat: eigener Rahmen ohne gleichen Ursprung (sandbox allow-scripts) – Umschalten muss auch dort wirken
{ const p = await b.newPage({ ...GERAETE['iPhone hoch'] }); await p.goto(U + 'x'); await p.evaluate(u => { document.head.innerHTML = '<meta name="viewport" content="width=device-width">'; document.body.innerHTML = `<iframe sandbox="allow-scripts" src="${u}" style="position:fixed;inset:0;width:100%;height:100%;border:0"></iframe>`; }, U);
  const f = p.frameLocator('iframe'); await f.frameLocator('#app').locator('.side-row, .irow').first().waitFor({ timeout: 8000 }); const w = () => p.frames().at(-1).evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--card').trim());
  await p.waitForTimeout(300); soll('Vorschau: Start mit D', await w(), '#242426'); await f.locator('[data-v=heute]').click(); await p.waitForTimeout(100); soll('Vorschau: Heute', await w(), '#1c1c1e'); }
await b.close(); srv.close(); console.log(B, rot ? `${rot} rot` : 'grün'); process.exit(rot ? 1 : 0);
